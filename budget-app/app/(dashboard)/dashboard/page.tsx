import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Card } from '@/components/ui/Card'
import { DashboardStats } from '@/components/dashboard/DashboardStats'
import { CategoryBreakdown } from '@/components/charts/CategoryBreakdown'
import { IncomeExpenseTrend } from '@/components/charts/IncomeExpenseTrend'
import { RecentActivity } from '@/components/dashboard/RecentActivity'
import { PageTransition } from '@/components/layout/PageTransition'
import { DashboardGrid, DashboardGridItem } from '@/components/dashboard/DashboardGrid'
import { appendFileSync } from 'fs'
import { join } from 'path'

export default async function DashboardPage() {
  // #region agent log
  const pageStartTime = Date.now();
  // #endregion
  const supabase = await createClient()
  // #region agent log
  const clientCreatedTime = Date.now();
  // #endregion
  const {
    data: { user },
  } = await supabase.auth.getUser()
  // #region agent log
  const userCheckTime = Date.now();
  // #endregion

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
  const incomeStartTime = Date.now();
  const { data: incomeEntries } = await supabase
    .from('income_entries')
    .select('amount, date')
    .eq('user_id', user.id)
    .gte('date', monthStart)
    .lte('date', monthEnd)
  // #region agent log
  const incomeEndTime = Date.now();
  // #endregion

  // Fetch expense entries for the month
  const expenseStartTime = Date.now();
  const { data: expenseEntries } = await supabase
    .from('expense_entries')
    .select('amount, date, category_id')
    .eq('user_id', user.id)
    .gte('date', monthStart)
    .lte('date', monthEnd)
  // #region agent log
  const expenseEndTime = Date.now();
  // #endregion

  // Get categories for breakdown
  const categoriesStartTime = Date.now();
  const { data: categories } = await supabase
    .from('categories')
    .select('id, name, color')
    .eq('user_id', user.id)
  // #region agent log
  const categoriesEndTime = Date.now();
  const pageEndTime = Date.now();
  // #endregion

  const totalIncome = incomeEntries?.reduce((sum, entry) => sum + Number(entry.amount), 0) || 0
  const totalExpenses = expenseEntries?.reduce((sum, entry) => sum + Number(entry.amount), 0) || 0
  const net = totalIncome - totalExpenses

  // #region agent log
  try {
    const logData = {
      totalTime: pageEndTime - pageStartTime,
      clientCreateTime: clientCreatedTime - pageStartTime,
      userCheckTime: userCheckTime - clientCreatedTime,
      incomeQueryTime: incomeEndTime - incomeStartTime,
      expenseQueryTime: expenseEndTime - expenseStartTime,
      categoriesQueryTime: categoriesEndTime - categoriesStartTime,
      incomeCount: incomeEntries?.length || 0,
      expenseCount: expenseEntries?.length || 0,
      categoriesCount: categories?.length || 0
    };
    const logEntry = JSON.stringify({location:'app/(dashboard)/dashboard/page.tsx:data-fetch-complete',message:'Dashboard page data fetching complete',data:logData,timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'D'}) + '\n';
    appendFileSync(join(process.cwd(), '.cursor', 'debug.log'), logEntry);
  } catch {}
  // #endregion

  return (
    <PageTransition>
      <div className="ion-padding">
        <div className="ion-margin-bottom">
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="mt-1 text-sm text-gray-500">
            Overview of your budget for {new Date(year, month - 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </p>
        </div>

        <div className="ion-margin-bottom">
          <DashboardStats
            totalIncome={totalIncome}
            totalExpenses={totalExpenses}
            net={net}
          />
        </div>

        <DashboardGrid>
          <DashboardGridItem>
            <Card title="Income vs Expenses">
              <IncomeExpenseTrend
                incomeEntries={incomeEntries || []}
                expenseEntries={expenseEntries || []}
              />
            </Card>
          </DashboardGridItem>
          <DashboardGridItem>
            <Card title="Category Breakdown">
              <CategoryBreakdown
                expenseEntries={expenseEntries || []}
                categories={categories || []}
              />
            </Card>
          </DashboardGridItem>
        </DashboardGrid>

        <Card title="Recent Activity">
          <RecentActivity
            incomeEntries={incomeEntries || []}
            expenseEntries={expenseEntries || []}
          />
        </Card>
      </div>
    </PageTransition>
  )
}

