'use client'

import { formatDate } from '@/lib/utils/date'
import { formatCurrency } from '@/lib/utils/currency'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'

interface ExpenseEntry {
  id: string
  date: string
  amount: number
  category_id: string
  subcategory_id: string | null
  merchant: string | null
  payment_method: 'cash' | 'debit' | 'credit' | null
  notes: string | null
  period_type: 'weekly' | 'biweekly' | 'monthly'
  categories: { name: string; color: string } | null
  subcategories: { name: string } | null
}

interface ExpenseListProps {
  entries: ExpenseEntry[]
}

export function ExpenseList({ entries }: ExpenseListProps) {
  if (entries.length === 0) {
    return (
      <Card>
        <div className="text-center py-12">
          <p className="text-gray-500">No expense entries yet.</p>
          <p className="mt-2 text-sm text-gray-400">Add your first expense to get started!</p>
        </div>
      </Card>
    )
  }

  return (
    <Card>
      <div className="space-y-3">
        {entries.map((entry) => (
          <div
            key={entry.id}
            className="flex items-center justify-between rounded-lg border border-gray-200 bg-white p-4 hover:bg-gray-50"
          >
            <div className="flex-1">
              <div className="flex items-center gap-3">
                <div
                  className="flex h-10 w-10 items-center justify-center rounded-full"
                  style={{
                    backgroundColor: entry.categories?.color ? `${entry.categories.color}20` : '#F3F4F6',
                  }}
                >
                  <span className="text-lg">💸</span>
                </div>
                <div>
                  <p className="font-medium text-gray-900">
                    {entry.categories?.name || 'Uncategorized'}
                    {entry.subcategories && ` - ${entry.subcategories.name}`}
                  </p>
                  <p className="text-sm text-gray-500">
                    {formatDate(entry.date)}
                    {entry.merchant && ` • ${entry.merchant}`}
                    {entry.payment_method && ` • ${entry.payment_method}`}
                  </p>
                </div>
              </div>
              {entry.notes && (
                <p className="mt-2 text-sm text-gray-600">{entry.notes}</p>
              )}
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-lg font-semibold text-red-600">
                  {formatCurrency(Number(entry.amount))}
                </p>
                <p className="text-xs text-gray-500 capitalize">{entry.period_type}</p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  // TODO: Implement edit functionality
                  console.log('Edit', entry.id)
                }}
              >
                Edit
              </Button>
            </div>
          </div>
        ))}
      </div>
    </Card>
  )
}

