'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { AccountManager } from '@/components/accounts/AccountManager'
import { ImportWizard } from '@/components/import/ImportWizard'
import toast from 'react-hot-toast'

interface Account {
  id: string
  name: string
  type: string
  account_number: string | null
  display_order: number
}

interface SettingsFormProps {
  user: { id: string; email?: string }
  profile: {
    currency: string
    pay_frequency: 'weekly' | 'biweekly' | 'monthly'
    week_start_day: number
  } | null
  initialAccounts: Account[]
}

export function SettingsForm({ user, profile, initialAccounts }: SettingsFormProps) {
  const router = useRouter()
  const [currency, setCurrency] = useState(profile?.currency || 'USD')
  const [payFrequency, setPayFrequency] = useState(profile?.pay_frequency || 'monthly')
  const [weekStartDay, setWeekStartDay] = useState(profile?.week_start_day || 0)
  const [isLoading, setIsLoading] = useState(false)
  const [importOpen, setImportOpen] = useState(false)
  const supabase = createClient()

  const handleSave = async () => {
    setIsLoading(true)

    try {
      const { error } = await supabase
        .from('user_profiles')
        .upsert({
          id: user.id,
          currency,
          pay_frequency: payFrequency,
          week_start_day: weekStartDay,
        })

      if (error) throw error

      toast.success('Settings saved successfully!')
    } catch (error: any) {
      toast.error(error.message || 'Failed to save settings')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <AccountManager initialAccounts={initialAccounts} />

      <Card title="Preferences">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Currency
            </label>
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="flex h-10 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
              <option value="GBP">GBP (£)</option>
              <option value="CAD">CAD ($)</option>
              <option value="AUD">AUD ($)</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Pay Frequency
            </label>
            <select
              value={payFrequency}
              onChange={(e) => setPayFrequency(e.target.value as 'weekly' | 'biweekly' | 'monthly')}
              className="flex h-10 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              <option value="weekly">Weekly</option>
              <option value="biweekly">Biweekly</option>
              <option value="monthly">Monthly</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Week Start Day
            </label>
            <select
              value={weekStartDay}
              onChange={(e) => setWeekStartDay(parseInt(e.target.value))}
              className="flex h-10 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              <option value="0">Sunday</option>
              <option value="1">Monday</option>
              <option value="2">Tuesday</option>
              <option value="3">Wednesday</option>
              <option value="4">Thursday</option>
              <option value="5">Friday</option>
              <option value="6">Saturday</option>
            </select>
          </div>

          <div className="pt-4">
            <Button onClick={handleSave} isLoading={isLoading}>
              Save Settings
            </Button>
          </div>
        </div>
      </Card>

      <Card title="Data Import">
        <p className="text-sm text-gray-600 mb-4">
          Import past expenses and income from a CSV or JSON file. Bank statement CSVs (e.g. Transaction Date, CAD$) are auto-detected and split into expenses and income by amount sign.
        </p>
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => setImportOpen(true)} variant="outline">
            Import from file
          </Button>
          <a
            href="/templates/expenses-sample.csv"
            download
            className="inline-flex items-center justify-center rounded-lg border-2 border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Download expense template
          </a>
          <a
            href="/templates/income-sample.csv"
            download
            className="inline-flex items-center justify-center rounded-lg border-2 border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Download income template
          </a>
        </div>
      </Card>

      <Card title="Profile">
        <div className="space-y-2">
          <p className="text-sm text-gray-500">Email</p>
          <p className="text-base font-medium text-gray-900">{user.email}</p>
        </div>
      </Card>

      <ImportWizard
        isOpen={importOpen}
        onClose={() => setImportOpen(false)}
        onAccountCreated={() => router.refresh()}
      />
    </div>
  )
}

