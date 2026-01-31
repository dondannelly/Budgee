'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { MobileCurrencyInput } from '@/components/forms/MobileCurrencyInput'
import toast from 'react-hot-toast'
import { formatDateForInput } from '@/lib/utils/date'

/**
 * Expense form content component (shared between mobile and desktop)
 * [UPDATED - Mobile-First - 2025-01-22]
 */
interface ExpenseFormContentProps {
  onClose: () => void
  onSuccess: () => void
  entryId?: string
}

export function ExpenseFormContent({ onClose, onSuccess, entryId }: ExpenseFormContentProps) {
  const [date, setDate] = useState(formatDateForInput(new Date()))
  const [amount, setAmount] = useState(0)
  const [categoryId, setCategoryId] = useState('')
  const [subcategoryId, setSubcategoryId] = useState('')
  const [merchant, setMerchant] = useState('')
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'debit' | 'credit' | ''>('')
  const [notes, setNotes] = useState('')
  const [periodType, setPeriodType] = useState<'weekly' | 'biweekly' | 'monthly'>('monthly')
  const [isOneTime, setIsOneTime] = useState(false)
  const [categories, setCategories] = useState<Array<{ id: string; name: string }>>([])
  const [subcategories, setSubcategories] = useState<Array<{ id: string; name: string; category_id: string }>>([])
  const [accounts, setAccounts] = useState<Array<{ id: string; name: string; type: string }>>([])
  const [accountId, setAccountId] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    loadCategories()
    loadAccounts()
  }, [])

  const loadAccounts = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const { data } = await supabase
      .from('accounts')
      .select('id, name, type')
      .eq('user_id', user.id)
      .order('display_order')
    if (data) setAccounts(data)
  }

  useEffect(() => {
    if (categoryId) {
      loadSubcategories(categoryId)
    } else {
      setSubcategories([])
      setSubcategoryId('')
    }
  }, [categoryId])

  const loadCategories = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) return

    const { data } = await supabase
      .from('categories')
      .select('id, name')
      .eq('user_id', user.id)
      .order('display_order')

    if (data) {
      setCategories(data)
      if (data.length > 0 && !categoryId) {
        setCategoryId(data[0].id)
      }
    }
  }

  const loadSubcategories = async (catId: string) => {
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) return

    const { data } = await supabase
      .from('subcategories')
      .select('id, name, category_id')
      .eq('category_id', catId)
      .eq('user_id', user.id)
      .order('display_order')

    if (data) {
      setSubcategories(data)
      setSubcategoryId('')
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        throw new Error('Not authenticated')
      }

      if (!categoryId) {
        throw new Error('Please select a category')
      }

      const { error } = await supabase.from('expense_entries').insert({
        user_id: user.id,
        date,
        amount,
        category_id: categoryId,
        subcategory_id: subcategoryId || null,
        merchant: merchant || null,
        payment_method: paymentMethod || null,
        notes: notes || null,
        period_type: periodType,
        is_one_time: isOneTime,
        account_id: accountId || null,
      })

      if (error) throw error

      toast.success('Expense entry added successfully!')
      onSuccess()
    } catch (error: any) {
      toast.error(error.message || 'Failed to add expense entry')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Input
        label="Date"
        type="date"
        value={date}
        onChange={(e) => setDate(e.target.value)}
        required
      />
      <MobileCurrencyInput
        label="Amount"
        value={amount}
        onChange={setAmount}
        required
      />
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Category *
        </label>
        <select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          className="flex min-h-[48px] h-12 w-full rounded-lg border-2 border-gray-300 bg-white px-4 py-2 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:border-blue-500 transition-colors"
          required
        >
          <option value="">Select a category</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>
      {subcategories.length > 0 && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Subcategory (optional)
          </label>
          <select
            value={subcategoryId}
            onChange={(e) => setSubcategoryId(e.target.value)}
            className="flex min-h-[48px] h-12 w-full rounded-lg border-2 border-gray-300 bg-white px-4 py-2 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:border-blue-500 transition-colors"
          >
            <option value="">None</option>
            {subcategories.map((subcat) => (
              <option key={subcat.id} value={subcat.id}>
                {subcat.name}
              </option>
            ))}
          </select>
        </div>
      )}
      <Input
        label="Merchant (optional)"
        value={merchant}
        onChange={(e) => setMerchant(e.target.value)}
        placeholder="e.g., Walmart, Amazon"
      />
      {accounts.length > 0 && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Account (optional)
          </label>
          <select
            value={accountId}
            onChange={(e) => setAccountId(e.target.value)}
            className="flex min-h-[48px] h-12 w-full rounded-lg border-2 border-gray-300 bg-white px-4 py-2 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:border-blue-500 transition-colors"
          >
            <option value="">None</option>
            {accounts.map((acc) => (
              <option key={acc.id} value={acc.id}>
                {acc.name} ({acc.type})
              </option>
            ))}
          </select>
        </div>
      )}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Payment Method (optional)
        </label>
        <select
          value={paymentMethod}
          onChange={(e) => setPaymentMethod(e.target.value as 'cash' | 'debit' | 'credit' | '')}
          className="flex min-h-[48px] h-12 w-full rounded-lg border-2 border-gray-300 bg-white px-4 py-2 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:border-blue-500 transition-colors"
        >
          <option value="">None</option>
          <option value="cash">Cash</option>
          <option value="debit">Debit</option>
          <option value="credit">Credit</option>
        </select>
      </div>
      <div className="flex items-center gap-3 min-h-[44px]">
        <input
          type="checkbox"
          id="isOneTimeExpense"
          checked={isOneTime}
          onChange={(e) => setIsOneTime(e.target.checked)}
          className="h-5 w-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500 min-w-[20px] min-h-[20px]"
        />
        <label htmlFor="isOneTimeExpense" className="text-sm font-medium text-gray-700">
          One-time expense
        </label>
      </div>
      {!isOneTime && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Period Type
          </label>
          <select
            value={periodType}
            onChange={(e) => setPeriodType(e.target.value as 'weekly' | 'biweekly' | 'monthly')}
            className="flex min-h-[48px] h-12 w-full rounded-lg border-2 border-gray-300 bg-white px-4 py-2 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:border-blue-500 transition-colors"
          >
            <option value="weekly">Weekly</option>
            <option value="biweekly">Biweekly</option>
            <option value="monthly">Monthly</option>
          </select>
        </div>
      )}
      <Input
        label="Notes (optional)"
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="Additional notes..."
      />
      <div className="flex gap-3 pt-4">
        <Button type="button" variant="outline" className="flex-1" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" className="flex-1" isLoading={isLoading}>
          Add Expense
        </Button>
      </div>
    </form>
  )
}



