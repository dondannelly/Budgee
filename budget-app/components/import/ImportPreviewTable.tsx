'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { validateExpenseRows, validateIncomeRows } from '@/lib/utils/import-validator'
import type { ExpenseImportRow, IncomeImportRow } from '@/lib/types/import'
import { ClientOnly } from '@/components/ClientOnly'

interface ImportPreviewTableProps {
  expenses: ExpenseImportRow[]
  incomes: IncomeImportRow[]
  onExpensesChange: (rows: ExpenseImportRow[]) => void
  onIncomesChange: (rows: IncomeImportRow[]) => void
}

export function ImportPreviewTable({
  expenses,
  incomes,
  onExpensesChange,
  onIncomesChange,
}: ImportPreviewTableProps) {
  const [categories, setCategories] = useState<{ id: string; name: string }[]>([])
  const supabase = createClient()

  useEffect(() => {
    ;(async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const { data } = await supabase
        .from('categories')
        .select('id, name')
        .eq('user_id', user.id)
        .order('display_order')
      if (data) setCategories(data)
    })()
  }, [supabase])

  const expenseErrors = validateExpenseRows(expenses)
  const incomeErrors = validateIncomeRows(incomes)
  const validExpenseCount = expenses.length - expenseErrors.size
  const validIncomeCount = incomes.length - incomeErrors.size

  const updateExpense = (index: number, updates: Partial<ExpenseImportRow>) => {
    const next = [...expenses]
    next[index] = { ...next[index], ...updates }
    onExpensesChange(next)
  }

  const updateIncome = (index: number, updates: Partial<IncomeImportRow>) => {
    const next = [...incomes]
    next[index] = { ...next[index], ...updates }
    onIncomesChange(next)
  }

  const removeExpense = (index: number) => {
    onExpensesChange(expenses.filter((_, i) => i !== index))
  }

  const removeIncome = (index: number) => {
    onIncomesChange(incomes.filter((_, i) => i !== index))
  }

  return (
    <ClientOnly>
      <div className="space-y-6">
        {expenses.length > 0 && (
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Expenses ({validExpenseCount} valid / {expenses.length} total)
            </h3>
            <div className="overflow-x-auto rounded-lg border border-gray-200">
              <table className="min-w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-3 py-2 text-left font-medium text-gray-700">Date</th>
                    <th className="px-3 py-2 text-left font-medium text-gray-700">Amount</th>
                    <th className="px-3 py-2 text-left font-medium text-gray-700">Category</th>
                    <th className="px-3 py-2 text-left font-medium text-gray-700">Merchant</th>
                    <th className="w-10" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {expenses.map((row, i) => (
                    <tr
                      key={i}
                      className={expenseErrors.has(i) ? 'bg-red-50' : 'bg-white'}
                    >
                      <td className="px-3 py-2">
                        <input
                          type="date"
                          value={row.date}
                          onChange={(e) => updateExpense(i, { date: e.target.value })}
                          className="w-full rounded border border-gray-300 px-2 py-1 text-sm"
                        />
                      </td>
                      <td className="px-3 py-2">
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          value={row.amount || ''}
                          onChange={(e) => updateExpense(i, { amount: parseFloat(e.target.value) || 0 })}
                          className="w-24 rounded border border-gray-300 px-2 py-1 text-sm"
                        />
                      </td>
                      <td className="px-3 py-2">
                        <select
                          value={row.categoryName}
                          onChange={(e) => updateExpense(i, { categoryName: e.target.value })}
                          className="w-full rounded border border-gray-300 px-2 py-1 text-sm"
                        >
                          {categories.map((c) => (
                            <option key={c.id} value={c.name}>{c.name}</option>
                          ))}
                          {!categories.some((c) => c.name === row.categoryName) && (
                            <option value={row.categoryName}>{row.categoryName}</option>
                          )}
                        </select>
                      </td>
                      <td className="px-3 py-2">
                        <input
                          type="text"
                          value={row.merchant ?? ''}
                          onChange={(e) => updateExpense(i, { merchant: e.target.value || undefined })}
                          placeholder="Merchant"
                          className="w-full rounded border border-gray-300 px-2 py-1 text-sm"
                        />
                      </td>
                      <td className="px-2 py-1">
                        <button
                          type="button"
                          onClick={() => removeExpense(i)}
                          className="text-red-600 hover:text-red-800 text-sm"
                          aria-label="Remove row"
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {incomes.length > 0 && (
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Incomes ({validIncomeCount} valid / {incomes.length} total)
            </h3>
            <div className="overflow-x-auto rounded-lg border border-gray-200">
              <table className="min-w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-3 py-2 text-left font-medium text-gray-700">Date</th>
                    <th className="px-3 py-2 text-left font-medium text-gray-700">Amount</th>
                    <th className="px-3 py-2 text-left font-medium text-gray-700">Source</th>
                    <th className="w-10" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {incomes.map((row, i) => (
                    <tr
                      key={i}
                      className={incomeErrors.has(i) ? 'bg-red-50' : 'bg-white'}
                    >
                      <td className="px-3 py-2">
                        <input
                          type="date"
                          value={row.date}
                          onChange={(e) => updateIncome(i, { date: e.target.value })}
                          className="w-full rounded border border-gray-300 px-2 py-1 text-sm"
                        />
                      </td>
                      <td className="px-3 py-2">
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          value={row.amount || ''}
                          onChange={(e) => updateIncome(i, { amount: parseFloat(e.target.value) || 0 })}
                          className="w-24 rounded border border-gray-300 px-2 py-1 text-sm"
                        />
                      </td>
                      <td className="px-3 py-2">
                        <input
                          type="text"
                          value={row.source ?? ''}
                          onChange={(e) => updateIncome(i, { source: e.target.value })}
                          placeholder="Source"
                          className="w-full rounded border border-gray-300 px-2 py-1 text-sm"
                        />
                      </td>
                      <td className="px-2 py-1">
                        <button
                          type="button"
                          onClick={() => removeIncome(i)}
                          className="text-red-600 hover:text-red-800 text-sm"
                          aria-label="Remove row"
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {expenses.length === 0 && incomes.length === 0 && (
          <p className="text-gray-500 text-sm">No rows to preview. Upload a file first.</p>
        )}
      </div>
    </ClientOnly>
  )
}
