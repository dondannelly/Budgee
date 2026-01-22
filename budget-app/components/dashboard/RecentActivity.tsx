'use client'

import { formatDate } from '@/lib/utils/date'
import { formatCurrency } from '@/lib/utils/currency'

interface RecentActivityProps {
  incomeEntries: Array<{ amount: number; date: string }>
  expenseEntries: Array<{ amount: number; date: string; category_id: string }>
}

export function RecentActivity({ incomeEntries, expenseEntries }: RecentActivityProps) {
  // Combine and sort by date
  const allEntries = [
    ...incomeEntries.map((entry) => ({
      type: 'income' as const,
      amount: entry.amount,
      date: entry.date,
      category_id: null,
    })),
    ...expenseEntries.map((entry) => ({
      type: 'expense' as const,
      amount: entry.amount,
      date: entry.date,
      category_id: entry.category_id,
    })),
  ]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 10)

  if (allEntries.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        No recent activity. Start by adding income or expenses!
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {allEntries.map((entry, index) => (
        <div
          key={index}
          className="flex items-center justify-between rounded-lg border border-gray-200 bg-white p-4"
        >
          <div className="flex items-center gap-3">
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-full ${
                entry.type === 'income' ? 'bg-green-100' : 'bg-red-100'
              }`}
            >
              <span className="text-lg">{entry.type === 'income' ? '💰' : '💸'}</span>
            </div>
            <div>
              <p className="font-medium text-gray-900">
                {entry.type === 'income' ? 'Income' : 'Expense'}
              </p>
              <p className="text-sm text-gray-500">{formatDate(entry.date)}</p>
            </div>
          </div>
          <div
            className={`text-lg font-semibold ${
              entry.type === 'income' ? 'text-green-600' : 'text-red-600'
            }`}
          >
            {entry.type === 'income' ? '+' : '-'}
            {formatCurrency(Number(entry.amount))}
          </div>
        </div>
      ))}
    </div>
  )
}

