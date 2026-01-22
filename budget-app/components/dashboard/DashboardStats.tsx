'use client'

import { Card } from '@/components/ui/Card'
import { formatCurrency } from '@/lib/utils/currency'

interface DashboardStatsProps {
  totalIncome: number
  totalExpenses: number
  net: number
}

export function DashboardStats({ totalIncome, totalExpenses, net }: DashboardStatsProps) {
  const savingsRate = totalIncome > 0 ? ((net / totalIncome) * 100).toFixed(1) : '0.0'

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <Card className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-500">Total Income</p>
            <p className="mt-2 text-3xl font-bold text-gray-900">
              {formatCurrency(totalIncome)}
            </p>
          </div>
          <div className="rounded-full bg-green-100 p-3">
            <span className="text-2xl">💰</span>
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-500">Total Expenses</p>
            <p className="mt-2 text-3xl font-bold text-gray-900">
              {formatCurrency(totalExpenses)}
            </p>
          </div>
          <div className="rounded-full bg-red-100 p-3">
            <span className="text-2xl">💸</span>
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-500">Net</p>
            <p
              className={`mt-2 text-3xl font-bold ${
                net >= 0 ? 'text-green-600' : 'text-red-600'
              }`}
            >
              {formatCurrency(net)}
            </p>
          </div>
          <div className={`rounded-full p-3 ${net >= 0 ? 'bg-green-100' : 'bg-red-100'}`}>
            <span className="text-2xl">{net >= 0 ? '📈' : '📉'}</span>
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-500">Savings Rate</p>
            <p
              className={`mt-2 text-3xl font-bold ${
                parseFloat(savingsRate) >= 0 ? 'text-green-600' : 'text-red-600'
              }`}
            >
              {savingsRate}%
            </p>
          </div>
          <div className="rounded-full bg-blue-100 p-3">
            <span className="text-2xl">💾</span>
          </div>
        </div>
      </Card>
    </div>
  )
}

