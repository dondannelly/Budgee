'use client'

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { formatDate } from '@/lib/utils/date'
import { formatCurrency } from '@/lib/utils/currency'

interface IncomeExpenseTrendProps {
  incomeEntries: Array<{ amount: number; date: string }>
  expenseEntries: Array<{ amount: number; date: string }>
}

export function IncomeExpenseTrend({ incomeEntries, expenseEntries }: IncomeExpenseTrendProps) {
  // Group by week
  const weeklyData: Record<string, { income: number; expenses: number; week: string }> = {}

  incomeEntries.forEach((entry) => {
    const date = new Date(entry.date)
    const weekStart = new Date(date)
    weekStart.setDate(date.getDate() - date.getDay())
    const weekKey = weekStart.toISOString().split('T')[0]
    
    if (!weeklyData[weekKey]) {
      weeklyData[weekKey] = { income: 0, expenses: 0, week: formatDate(weekStart, 'MMM d') }
    }
    weeklyData[weekKey].income += Number(entry.amount)
  })

  expenseEntries.forEach((entry) => {
    const date = new Date(entry.date)
    const weekStart = new Date(date)
    weekStart.setDate(date.getDate() - date.getDay())
    const weekKey = weekStart.toISOString().split('T')[0]
    
    if (!weeklyData[weekKey]) {
      weeklyData[weekKey] = { income: 0, expenses: 0, week: formatDate(weekStart, 'MMM d') }
    }
    weeklyData[weekKey].expenses += Number(entry.amount)
  })

  const data = Object.values(weeklyData).sort((a, b) => 
    new Date(a.week).getTime() - new Date(b.week).getTime()
  )

  if (data.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center text-gray-500">
        No data available for this period
      </div>
    )
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="week" />
        <YAxis />
        <Tooltip
          formatter={(value: number) => formatCurrency(value)}
          contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }}
        />
        <Legend />
        <Line
          type="monotone"
          dataKey="income"
          stroke="#10B981"
          strokeWidth={2}
          name="Income"
        />
        <Line
          type="monotone"
          dataKey="expenses"
          stroke="#EF4444"
          strokeWidth={2}
          name="Expenses"
        />
      </LineChart>
    </ResponsiveContainer>
  )
}

