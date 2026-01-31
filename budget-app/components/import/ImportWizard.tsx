'use client'

import { useState, useCallback, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { IonModal, IonHeader, IonToolbar, IonTitle, IonContent, IonButton, IonIcon } from '@ionic/react'
import { closeOutline, arrowBack } from 'ionicons/icons'
import { ClientOnly } from '@/components/ClientOnly'
import { Button } from '@/components/ui/Button'
import { ImportUploader } from './ImportUploader'
import { ImportPreviewTable } from './ImportPreviewTable'
import type { BankImportResult, TemplateImportResult, ExpenseImportRow, IncomeImportRow } from '@/lib/types/import'
import { validateExpenseRows, validateIncomeRows } from '@/lib/utils/import-validator'
import toast from 'react-hot-toast'

type Step = 'upload' | 'preview' | 'result'

interface ImportWizardProps {
  isOpen: boolean
  onClose: () => void
  /** Called when an account is created during import (e.g. "Create account from import") - use to refresh parent data */
  onAccountCreated?: () => void
}

/** Normalize account number for matching (strip spaces, dashes, lowercase) */
function normalizeAccountNumber(num: string | null | undefined): string {
  if (!num || typeof num !== 'string') return ''
  return num.replace(/[\s\-]/g, '').toLowerCase()
}

/** Map bank account type string to app type */
function mapBankAccountType(type: string | null | undefined): 'checking' | 'saving' | 'visa' | 'mastercard' | 'cash' | 'other' {
  if (!type || typeof type !== 'string') return 'other'
  const t = type.toLowerCase().trim()
  if (t.includes('chequ') || t.includes('check')) return 'checking'
  if (t.includes('sav')) return 'saving'
  if (t.includes('visa')) return 'visa'
  if (t.includes('master')) return 'mastercard'
  if (t.includes('cash')) return 'cash'
  return 'other'
}

export function ImportWizard({ isOpen, onClose, onAccountCreated }: ImportWizardProps) {
  const [step, setStep] = useState<Step>('upload')
  const [expenses, setExpenses] = useState<ExpenseImportRow[]>([])
  const [incomes, setIncomes] = useState<IncomeImportRow[]>([])
  const [sourceAccountNumber, setSourceAccountNumber] = useState<string | null>(null)
  const [sourceAccountType, setSourceAccountType] = useState<string | null>(null)
  const [accounts, setAccounts] = useState<Array<{ id: string; name: string; type: string; account_number: string | null }>>([])
  const [accountId, setAccountId] = useState('')
  const [parseError, setParseError] = useState<string | null>(null)
  const [importResult, setImportResult] = useState<{ success: number; failed: number; errors: { rowIndex?: number; message: string }[] } | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isCreatingAccount, setIsCreatingAccount] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    if (isOpen && step === 'preview') {
      ;(async () => {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) return
        const { data } = await supabase
          .from('accounts')
          .select('id, name, type, account_number')
          .eq('user_id', user.id)
          .order('display_order')
        if (data) {
          setAccounts(data)
          setAccountId((prev) => {
            if (prev) return prev
            const norm = normalizeAccountNumber(sourceAccountNumber)
            const match = data.find(
              (a) => a.account_number && normalizeAccountNumber(a.account_number) === norm
            )
            if (match) return match.id
            if (data.length === 1) return data[0].id
            return ''
          })
        }
      })()
    }
  }, [isOpen, step, supabase, sourceAccountNumber])

  const handleParsed = useCallback((result: BankImportResult | TemplateImportResult) => {
    setParseError(null)
    setExpenses(result.expenses ?? [])
    setIncomes(result.incomes ?? [])
    if (result.format === 'bank') {
      setSourceAccountNumber(result.sourceAccountNumber ?? null)
      setSourceAccountType(result.sourceAccountType ?? null)
    } else {
      setSourceAccountNumber(null)
      setSourceAccountType(null)
    }
    setStep('preview')
  }, [])

  const handleParseError = useCallback((message: string) => {
    setParseError(message)
    toast.error(message)
  }, [])

  const handleBack = useCallback(() => {
    if (step === 'preview') {
      setStep('upload')
      setExpenses([])
      setIncomes([])
      setSourceAccountNumber(null)
      setSourceAccountType(null)
    } else if (step === 'result') {
      setStep('preview')
      setImportResult(null)
    }
  }, [step])

  const handleCreateAccountFromImport = useCallback(async () => {
    if (!sourceAccountNumber) return
    setIsCreatingAccount(true)
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')
      const type = mapBankAccountType(sourceAccountType)
      const name = sourceAccountType
        ? `${sourceAccountType} (••••${sourceAccountNumber.replace(/\D/g, '').slice(-4)})`
        : `Account (••••${sourceAccountNumber.replace(/\D/g, '').slice(-4)})`
      const maxOrder = accounts.length
      const { data: newAccount, error } = await supabase
        .from('accounts')
        .insert({
          user_id: user.id,
          name,
          type,
          account_number: sourceAccountNumber,
          display_order: maxOrder + 1,
        })
        .select()
        .single()
      if (error) throw error
      setAccounts((prev) => [...prev, newAccount])
      setAccountId(newAccount.id)
      onAccountCreated?.()
      toast.success(`Created account "${newAccount.name}" - future imports from this account will auto-link`)
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to create account')
    } finally {
      setIsCreatingAccount(false)
    }
  }, [sourceAccountNumber, sourceAccountType, accounts, supabase, onAccountCreated])

  const validExpenseCount = expenses.length - validateExpenseRows(expenses).size
  const validIncomeCount = incomes.length - validateIncomeRows(incomes).size
  const canImport = validExpenseCount > 0 || validIncomeCount > 0

  const handleImport = useCallback(async () => {
    if (!canImport) return
    setIsSubmitting(true)
    try {
      const res = await fetch('/api/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ expenses, incomes, accountId: accountId || null }),
      })
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error ?? 'Import failed')
      }
      setImportResult(data)
      setStep('result')
      toast.success(`Imported ${data.success} entries`)
      if (data.failed > 0) {
        toast.error(`${data.failed} rows failed`)
      }
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Import failed')
    } finally {
      setIsSubmitting(false)
    }
  }, [expenses, incomes, accountId, canImport])

  const handleClose = useCallback(() => {
    setStep('upload')
    setExpenses([])
    setIncomes([])
    setSourceAccountNumber(null)
    setSourceAccountType(null)
    setParseError(null)
    setImportResult(null)
    onClose()
  }, [onClose])

  return (
    <ClientOnly>
      <IonModal
        isOpen={isOpen}
        onDidDismiss={handleClose}
        initialBreakpoint={0.95}
        breakpoints={[0, 0.95]}
        handleBehavior="cycle"
        className="import-wizard-modal"
        suppressHydrationWarning
      >
        <IonHeader suppressHydrationWarning>
          <IonToolbar suppressHydrationWarning>
            {step !== 'upload' && (
              <IonButton slot="start" fill="clear" onClick={handleBack} aria-label="Back" suppressHydrationWarning>
                <IonIcon icon={arrowBack} />
              </IonButton>
            )}
            <IonTitle suppressHydrationWarning>
              {step === 'upload' && 'Import data'}
              {step === 'preview' && 'Review & edit'}
              {step === 'result' && 'Import result'}
            </IonTitle>
            <IonButton slot="end" fill="clear" onClick={handleClose} aria-label="Close" suppressHydrationWarning>
              <IonIcon icon={closeOutline} />
            </IonButton>
          </IonToolbar>
        </IonHeader>
        <IonContent className="ion-padding safe-area-inset-bottom" suppressHydrationWarning>
          {step === 'upload' && (
            <div className="space-y-4">
              <ImportUploader onParsed={handleParsed} onError={handleParseError} />
              {parseError && <p className="text-sm text-red-600">{parseError}</p>}
            </div>
          )}

          {step === 'preview' && (
            <div className="space-y-6">
              {(sourceAccountNumber || sourceAccountType) && (
                <div className="rounded-lg border border-gray-200 bg-gray-50 p-3 text-sm">
                  <p className="font-medium text-gray-700">Detected from file</p>
                  <p className="text-gray-600">
                    {[sourceAccountType, sourceAccountNumber ? `••••${sourceAccountNumber.replace(/\D/g, '').slice(-4)}` : null]
                      .filter(Boolean)
                      .join(' · ') || 'Account info'}
                  </p>
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Assign to account
                </label>
                <div className="flex flex-col gap-2">
                  {accounts.length > 0 && (
                    <select
                      value={accountId}
                      onChange={(e) => setAccountId(e.target.value)}
                      className="flex min-h-[48px] h-12 w-full rounded-lg border-2 border-gray-300 bg-white px-4 py-2 text-base"
                    >
                      <option value="">None</option>
                      {accounts.map((acc) => (
                        <option key={acc.id} value={acc.id}>
                          {acc.name} ({acc.type})
                          {acc.account_number ? ` · ••••${acc.account_number.replace(/\D/g, '').slice(-4)}` : ''}
                        </option>
                      ))}
                    </select>
                  )}
                  {sourceAccountNumber && !accounts.some(
                    (a) => a.account_number && normalizeAccountNumber(a.account_number) === normalizeAccountNumber(sourceAccountNumber)
                  ) && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleCreateAccountFromImport}
                      disabled={isCreatingAccount}
                    >
                      {isCreatingAccount ? 'Creating...' : 'Create account from import (for future auto-linking)'}
                    </Button>
                  )}
                </div>
              </div>
              <ImportPreviewTable
                expenses={expenses}
                incomes={incomes}
                onExpensesChange={setExpenses}
                onIncomesChange={setIncomes}
              />
              <div className="flex gap-3 pt-4">
                <Button variant="outline" onClick={handleBack} className="flex-1">
                  Back
                </Button>
                <Button
                  onClick={handleImport}
                  disabled={!canImport || isSubmitting}
                  isLoading={isSubmitting}
                  className="flex-1"
                >
                  Import {validExpenseCount + validIncomeCount} rows
                </Button>
              </div>
            </div>
          )}

          {step === 'result' && importResult && (
            <div className="space-y-4">
              <p className="text-gray-700">
                Successfully imported <strong>{importResult.success}</strong> entries.
                {importResult.failed > 0 && (
                  <> {importResult.failed} rows failed.</>
                )}
              </p>
              {importResult.errors.length > 0 && (
                <div className="rounded-lg border border-gray-200 bg-gray-50 p-3 text-sm">
                  <p className="font-medium text-gray-700 mb-2">Errors:</p>
                  <ul className="list-disc list-inside space-y-1 text-gray-600">
                    {importResult.errors.slice(0, 10).map((e, i) => (
                      <li key={i}>
                        {e.rowIndex != null ? `Row ${e.rowIndex}: ` : ''}{e.message}
                      </li>
                    ))}
                    {importResult.errors.length > 10 && (
                      <li>… and {importResult.errors.length - 10} more</li>
                    )}
                  </ul>
                </div>
              )}
              <div className="flex gap-3 pt-4">
                <Button variant="outline" onClick={handleBack} className="flex-1">
                  Edit & retry
                </Button>
                <Button onClick={handleClose} className="flex-1">
                  Done
                </Button>
              </div>
            </div>
          )}
        </IonContent>
      </IonModal>
    </ClientOnly>
  )
}
