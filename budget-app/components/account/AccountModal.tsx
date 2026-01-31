'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import toast from 'react-hot-toast'
import {
  IonModal,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButton,
  IonIcon,
  IonButtons,
} from '@ionic/react'
import { closeOutline, chevronBack } from 'ionicons/icons'
import { ClientOnly } from '@/components/ClientOnly'
import { AccountMenu, type AccountView } from '@/components/account/AccountMenu'
import { AccountManager, type AccountType } from '@/components/accounts/AccountManager'
import { PreferencesView } from '@/components/account/PreferencesView'
import { DataImportView } from '@/components/account/DataImportView'
import { ProfileView } from '@/components/account/ProfileView'
import { CategoriesView } from './CategoriesView'
import { useAccountModal } from '@/components/account/AccountModalContext'

const VIEW_TITLES: Record<AccountView, string> = {
  accounts: 'Your Accounts',
  preferences: 'Preferences',
  'data-import': 'Data Import',
  profile: 'Profile',
  categories: 'Categories & Jobs',
}

export function AccountModal() {
  const router = useRouter()
  const { isOpen, closeAccountModal } = useAccountModal()
  const [view, setView] = useState<AccountView | 'menu'>('menu')
  const [user, setUser] = useState<{ id: string; email?: string } | null>(null)
  const [profile, setProfile] = useState<{
    currency: string
    pay_frequency: 'weekly' | 'biweekly' | 'monthly'
    week_start_day: number
  } | null>(null)
  const [accounts, setAccounts] = useState<
    Array<{ id: string; name: string; type: AccountType; account_number: string | null; display_order: number }>
  >([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!isOpen) return

    setView('menu')
    let cancelled = false
    setLoading(true)

    async function fetchData() {
      const client = createClient()
      const {
        data: { user: u },
      } = await client.auth.getUser()
      if (cancelled || !u) {
        setLoading(false)
        return
      }

      const [profileRes, accountsRes] = await Promise.all([
        client.from('user_profiles').select('*').eq('id', u.id).single(),
        client.from('accounts').select('*').eq('user_id', u.id).order('display_order'),
      ])

      if (cancelled) {
        setLoading(false)
        return
      }

      setUser({ id: u.id, email: u.email })
      setProfile(profileRes.data ?? null)
      setAccounts((accountsRes.data ?? []) as Array<{ id: string; name: string; type: AccountType; account_number: string | null; display_order: number }>)
      setLoading(false)
    }

    fetchData()
    return () => {
      cancelled = true
    }
  }, [isOpen])

  const handleDismiss = () => {
    setView('menu')
    closeAccountModal()
  }

  const handleBack = () => {
    setView('menu')
  }

  const handleLogout = async () => {
    const client = createClient()
    const { error } = await client.auth.signOut()
    if (error) {
      toast.error('Failed to log out')
    } else {
      toast.success('Logged out successfully')
      closeAccountModal()
      router.push('/login')
      router.refresh()
    }
  }

  const isMenu = view === 'menu'
  const headerTitle = isMenu ? 'Account' : VIEW_TITLES[view as AccountView]

  return (
    <ClientOnly>
      <IonModal
        isOpen={isOpen}
        onDidDismiss={handleDismiss}
        suppressHydrationWarning
      >
        <IonHeader suppressHydrationWarning>
          <IonToolbar suppressHydrationWarning>
            {!isMenu && (
              <IonButtons slot="start" suppressHydrationWarning>
                <IonButton onClick={handleBack} aria-label="Back" suppressHydrationWarning>
                  <IonIcon icon={chevronBack} />
                </IonButton>
              </IonButtons>
            )}
            <IonTitle suppressHydrationWarning>{headerTitle}</IonTitle>
            <IonButtons slot="end" suppressHydrationWarning>
              <IonButton
                fill="clear"
                onClick={handleDismiss}
                aria-label="Close"
                suppressHydrationWarning
              >
                <IonIcon icon={closeOutline} />
              </IonButton>
            </IonButtons>
          </IonToolbar>
        </IonHeader>
        <IonContent className="ion-padding safe-area-inset-bottom" suppressHydrationWarning>
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <p className="text-muted-foreground">Loading...</p>
            </div>
          ) : user ? (
            <>
              {view === 'menu' && <AccountMenu onSelectView={(v) => setView(v)} onLogout={handleLogout} />}
              {view === 'accounts' && <AccountManager initialAccounts={accounts} />}
              {view === 'preferences' && (
                <PreferencesView user={user} profile={profile} />
              )}
              {view === 'data-import' && <DataImportView />}
              {view === 'profile' && <ProfileView user={user} />}
              {view === 'categories' && <CategoriesView />}
            </>
          ) : (
            <div className="py-12 text-center text-muted-foreground">
              Please sign in to manage your account.
            </div>
          )}
        </IonContent>
      </IonModal>
    </ClientOnly>
  )
}
