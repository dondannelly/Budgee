import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Card } from '@/components/ui/Card'
import { DashboardStats } from '@/components/dashboard/DashboardStats'
import { CategoryBreakdown } from '@/components/charts/CategoryBreakdown'
import { IncomeExpenseTrend } from '@/components/charts/IncomeExpenseTrend'
import { RecentActivity } from '@/components/dashboard/RecentActivity'

export default async function DashboardPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Get current month
  const now = new Date()
  const year = now.getFullYear()
  const month = now.getMonth() + 1
  const monthStart = new Date(year, month - 1, 1).toISOString().split('T')[0]
  const monthEnd = new Date(year, month, 0).toISOString().split('T')[0]

  // Fetch income entries for the month
  const { data: incomeEntries } = await supabase
    .from('income_entries')
    .select('amount, date')
    .eq('user_id', user.id)
    .gte('date', monthStart)
    .lte('date', monthEnd)

  // Fetch expense entries for the month
  const { data: expenseEntries } = await supabase
    .from('expense_entries')
    .select('amount, date, category_id')
    .eq('user_id', user.id)
    .gte('date', monthStart)
    .lte('date', monthEnd)

  // Get categories for breakdown
  const { data: categories } = await supabase
    .from('categories')
    .select('id, name, color')
    .eq('user_id', user.id)

  const totalIncome = incomeEntries?.reduce((sum, entry) => sum + Number(entry.amount), 0) || 0
  const totalExpenses = expenseEntries?.reduce((sum, entry) => sum + Number(entry.amount), 0) || 0
  const net = totalIncome - totalExpenses

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-1 text-sm text-gray-500">
          Overview of your budget for {new Date(year, month - 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
        </p>
      </div>

      <DashboardStats
        totalIncome={totalIncome}
        totalExpenses={totalExpenses}
        net={net}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card title="Income vs Expenses">
          <IncomeExpenseTrend
            incomeEntries={incomeEntries || []}
            expenseEntries={expenseEntries || []}
          />
        </Card>
        <Card title="Category Breakdown">
          <CategoryBreakdown
            expenseEntries={expenseEntries || []}
            categories={categories || []}
          />
        </Card>
      </div>

      <Card title="Recent Activity">
        <RecentActivity
          incomeEntries={incomeEntries || []}
          expenseEntries={expenseEntries || []}
        />
      </Card>
    </div>
  )
}

