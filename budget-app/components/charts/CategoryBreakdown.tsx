'use client'

import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts'

interface CategoryBreakdownProps {
  expenseEntries: Array<{ amount: number; category_id: string }>
  categories: Array<{ id: string; name: string; color: string }>
}

export function CategoryBreakdown({ expenseEntries, categories }: CategoryBreakdownProps) {
  // Calculate totals per category
  const categoryTotals = expenseEntries.reduce((acc, entry) => {
    const category = categories.find((c) => c.id === entry.category_id)
    if (category) {
      acc[category.id] = (acc[category.id] || 0) + Number(entry.amount)
    }
    return acc
  }, {} as Record<string, number>)

  const data = Object.entries(categoryTotals).map(([categoryId, amount]) => {
    const category = categories.find((c) => c.id === categoryId)
    return {
      name: category?.name || 'Unknown',
      value: amount,
      color: category?.color || '#6B7280',
    }
  })

  if (data.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center text-gray-500">
        No expense data available
      </div>
    )
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          labelLine={false}
          label={({ name, percent }) => `${name} ${percent ? (percent * 100).toFixed(0) : 0}%`}
          outerRadius={80}
          fill="#8884d8"
          dataKey="value"
        >
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={entry.color} />
          ))}
        </Pie>
        <Tooltip
          formatter={(value: number) => `$${value.toFixed(2)}`}
          contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }}
        />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  )
}

