'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import {
  IonItem,
  IonLabel,
  IonSelect,
  IonSelectOption,
  IonButton,
  IonListHeader,
  IonInput,
  IonButtons,
} from '@ionic/react'
import { ClientOnly } from '@/components/ClientOnly'
import toast from 'react-hot-toast'

export type AccountType = 'checking' | 'saving' | 'visa' | 'mastercard' | 'cash' | 'other'

interface Account {
  id: string
  name: string
  type: AccountType
  account_number: string | null
  display_order: number
}

interface AccountManagerProps {
  initialAccounts: Account[]
}

const ACCOUNT_TYPES: { value: AccountType; label: string }[] = [
  { value: 'checking', label: 'Checking' },
  { value: 'saving', label: 'Saving' },
  { value: 'visa', label: 'Visa' },
  { value: 'mastercard', label: 'Mastercard' },
  { value: 'cash', label: 'Cash' },
  { value: 'other', label: 'Other' },
]

function maskAccountNumber(num: string | null): string {
  if (!num || num.trim() === '') return ''
  const s = num.replace(/\D/g, '')
  if (s.length <= 4) return s
  return '••••' + s.slice(-4)
}

export function AccountManager({ initialAccounts }: AccountManagerProps) {
  const [accounts, setAccounts] = useState<Account[]>(initialAccounts)
  useEffect(() => {
    setAccounts(initialAccounts)
  }, [initialAccounts])
  const [isAdding, setIsAdding] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [newName, setNewName] = useState('')
  const [newType, setNewType] = useState<AccountType>('checking')
  const [newAccountNumber, setNewAccountNumber] = useState('')
  const [editName, setEditName] = useState('')
  const [editType, setEditType] = useState<AccountType>('checking')
  const [editAccountNumber, setEditAccountNumber] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const supabase = createClient()

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')
      if (!newName.trim()) throw new Error('Account name is required')

      const maxOrder = accounts.length > 0 ? Math.max(...accounts.map((a) => a.display_order)) : 0

      const { data, error } = await supabase
        .from('accounts')
        .insert({
          user_id: user.id,
          name: newName.trim(),
          type: newType,
          account_number: newAccountNumber.trim() || null,
          display_order: maxOrder + 1,
        })
        .select()
        .single()

      if (error) throw error

      setAccounts([...accounts, data])
      toast.success('Account added')
      setNewName('')
      setNewType('checking')
      setNewAccountNumber('')
      setIsAdding(false)
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to add account')
    } finally {
      setIsLoading(false)
    }
  }

  const handleEdit = (account: Account) => {
    setEditingId(account.id)
    setEditName(account.name)
    setEditType(account.type)
    setEditAccountNumber(account.account_number || '')
  }

  const handleSaveEdit = async (e: React.FormEvent, id: string) => {
    e.preventDefault()
    setIsLoading(true)
    try {
      if (!editName.trim()) throw new Error('Account name is required')

      const { error } = await supabase
        .from('accounts')
        .update({
          name: editName.trim(),
          type: editType,
          account_number: editAccountNumber.trim() || null,
        })
        .eq('id', id)

      if (error) throw error

      setAccounts(
        accounts.map((a) =>
          a.id === id
            ? { ...a, name: editName.trim(), type: editType, account_number: editAccountNumber.trim() || null }
            : a
        )
      )
      toast.success('Account updated')
      setEditingId(null)
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to update account')
    } finally {
      setIsLoading(false)
    }
  }

  const handleCancelEdit = () => {
    setEditingId(null)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this account? Transactions will keep their data but the account link will be removed.')) return

    const { error } = await supabase.from('accounts').delete().eq('id', id)
    if (error) {
      toast.error('Failed to delete account')
    } else {
      setAccounts(accounts.filter((a) => a.id !== id))
      toast.success('Account deleted')
      setEditingId(null)
    }
  }

  return (
    <ClientOnly>
      <IonListHeader>
        <IonLabel>Your Accounts</IonLabel>
      </IonListHeader>
      <IonItem lines="none" className="ion-padding-bottom">
        <IonLabel className="ion-text-wrap" color="medium">
          <p className="ion-no-margin">
            Manage your financial accounts. Link them to expenses and income for better tracking.
          </p>
        </IonLabel>
      </IonItem>

      {accounts.map((account) => (
          <IonItem key={account.id} lines="full" suppressHydrationWarning>
            {editingId === account.id ? (
              <form
                onSubmit={(e) => handleSaveEdit(e, account.id)}
                className="ion-no-padding ion-margin-vertical"
                style={{ width: '100%' }}
              >
                <IonItem lines="none" suppressHydrationWarning>
                  <IonLabel position="stacked">Name</IonLabel>
                  <IonInput
                    value={editName}
                    onIonInput={(e) => setEditName(e.detail.value ?? '')}
                    placeholder="Account name"
                    required
                    suppressHydrationWarning
                  />
                </IonItem>
                <IonItem lines="none" suppressHydrationWarning>
                  <IonLabel position="stacked">Type</IonLabel>
                  <IonSelect
                    value={editType}
                    onIonChange={(e) => setEditType(e.detail.value as AccountType)}
                    interface="action-sheet"
                    placeholder="Type"
                    suppressHydrationWarning
                  >
                    {ACCOUNT_TYPES.map((t) => (
                      <IonSelectOption key={t.value} value={t.value}>
                        {t.label}
                      </IonSelectOption>
                    ))}
                  </IonSelect>
                </IonItem>
                <IonItem lines="none" suppressHydrationWarning>
                  <IonLabel position="stacked">Account number (optional)</IonLabel>
                  <IonInput
                    value={editAccountNumber}
                    onIonInput={(e) => setEditAccountNumber(e.detail.value ?? '')}
                    placeholder="Optional"
                    suppressHydrationWarning
                  />
                </IonItem>
                <IonItem lines="none" className="ion-padding-top">
                  <IonButtons slot="end">
                    <IonButton type="button" fill="clear" onClick={handleCancelEdit}>
                      Cancel
                    </IonButton>
                    <IonButton type="submit" disabled={isLoading}>
                      Save
                    </IonButton>
                  </IonButtons>
                </IonItem>
              </form>
            ) : (
              <>
                <IonLabel>
                  <h2 className="ion-no-margin">{account.name}</h2>
                  <p className="ion-no-margin ion-margin-top" style={{ opacity: 0.7 }}>
                    {ACCOUNT_TYPES.find((t) => t.value === account.type)?.label}
                    {account.account_number && (
                      <> · {maskAccountNumber(account.account_number)}</>
                    )}
                  </p>
                </IonLabel>
                <IonButtons slot="end">
                  <IonButton fill="clear" onClick={() => handleEdit(account)}>
                    Edit
                  </IonButton>
                  <IonButton fill="clear" color="danger" onClick={() => handleDelete(account.id)}>
                    Delete
                  </IonButton>
                </IonButtons>
              </>
            )}
          </IonItem>
        ))}

      {isAdding ? (
          <form onSubmit={handleAdd} style={{ width: '100%' }}>
            <IonItem lines="full" suppressHydrationWarning>
              <IonLabel position="stacked">Account name</IonLabel>
              <IonInput
                value={newName}
                onIonInput={(e) => setNewName(e.detail.value ?? '')}
                placeholder="e.g. Main Chequing"
                required
                suppressHydrationWarning
              />
            </IonItem>
            <IonItem lines="full" suppressHydrationWarning>
              <IonLabel position="stacked">Type</IonLabel>
              <IonSelect
                value={newType}
                onIonChange={(e) => setNewType(e.detail.value as AccountType)}
                interface="action-sheet"
                placeholder="Select type"
                suppressHydrationWarning
              >
                {ACCOUNT_TYPES.map((t) => (
                  <IonSelectOption key={t.value} value={t.value}>
                    {t.label}
                  </IonSelectOption>
                ))}
              </IonSelect>
            </IonItem>
            <IonItem lines="full" suppressHydrationWarning>
              <IonLabel position="stacked">Account number (optional)</IonLabel>
              <IonInput
                value={newAccountNumber}
                onIonInput={(e) => setNewAccountNumber(e.detail.value ?? '')}
                placeholder="For matching bank imports"
                suppressHydrationWarning
              />
            </IonItem>
            <IonItem lines="none" className="ion-padding-vertical">
              <IonButton expand="block" type="submit" disabled={isLoading}>
                Add Account
              </IonButton>
            </IonItem>
            <IonItem lines="none">
              <IonButton expand="block" fill="clear" type="button" onClick={() => setIsAdding(false)}>
                Cancel
              </IonButton>
            </IonItem>
          </form>
        ) : (
          <IonItem button onClick={() => setIsAdding(true)} detail>
            <IonLabel>Add Account</IonLabel>
          </IonItem>
        )}
    </ClientOnly>
  )
}
