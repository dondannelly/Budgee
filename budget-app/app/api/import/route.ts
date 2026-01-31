import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import type { ExpenseImportRow, IncomeImportRow } from '@/lib/types/import'
import { validateExpenseRow, validateIncomeRow } from '@/lib/utils/import-validator'

const BATCH_SIZE = 100

export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const expenses: ExpenseImportRow[] = Array.isArray(body.expenses) ? body.expenses : []
    const incomes: IncomeImportRow[] = Array.isArray(body.incomes) ? body.incomes : []
    const accountId: string | null = body.accountId ?? null

    if (expenses.length === 0 && incomes.length === 0) {
      return NextResponse.json({ error: 'No data to import' }, { status: 400 })
    }

    const result = { success: 0, failed: 0, errors: [] as { rowIndex?: number; message: string }[] }

    // Get or create Uncategorized category
    const { data: uncategorizedId, error: rpcError } = await supabase.rpc(
      'get_or_create_uncategorized_category',
      { p_user_id: user.id }
    )
    if (rpcError || !uncategorizedId) {
      return NextResponse.json(
        { error: 'Could not get Uncategorized category', details: rpcError?.message },
        { status: 500 }
      )
    }

    // Load user categories for name -> id mapping
    const { data: categories } = await supabase
      .from('categories')
      .select('id, name')
      .eq('user_id', user.id)
    const categoryMap = new Map<string, string>()
    categories?.forEach((c) => categoryMap.set(c.name.toLowerCase().trim(), c.id))
    if (!categoryMap.has('uncategorized')) {
      categoryMap.set('uncategorized', uncategorizedId)
    }

    const resolveCategoryId = (name: string): string => {
      const key = (name || 'Uncategorized').toLowerCase().trim()
      return categoryMap.get(key) ?? uncategorizedId
    }

    // Insert expenses
    const validExpenses: { date: string; amount: number; category_id: string; subcategory_id: null; merchant: string | null; payment_method: null; notes: string | null; period_type: 'monthly'; user_id: string; is_one_time: boolean }[] = []
    expenses.forEach((row, i) => {
      const errs = validateExpenseRow(row, i + 1)
      if (errs.length) {
        result.failed += 1
        result.errors.push(...errs.map((e) => ({ rowIndex: e.rowIndex, message: e.message })))
        return
      }
      validExpenses.push({
        user_id: user.id,
        date: row.date,
        amount: row.amount,
        category_id: resolveCategoryId(row.categoryName),
        subcategory_id: null,
        merchant: row.merchant ?? null,
        payment_method: row.paymentMethod ?? null,
        notes: row.notes ?? null,
        period_type: row.periodType ?? 'monthly',
        is_one_time: true,
        account_id: accountId,
      })
    })

    for (let i = 0; i < validExpenses.length; i += BATCH_SIZE) {
      const batch = validExpenses.slice(i, i + BATCH_SIZE)
      const { error } = await supabase.from('expense_entries').insert(batch)
      if (error) {
        result.failed += batch.length
        result.errors.push({ message: error.message })
      } else {
        result.success += batch.length
      }
    }

    // Insert incomes
    const validIncomes: { date: string; amount: number; source: string; notes: string | null; period_type: 'monthly'; user_id: string; is_one_time: boolean; job_id: null }[] = []
    incomes.forEach((row, i) => {
      const errs = validateIncomeRow(row, i + 1)
      if (errs.length) {
        result.failed += 1
        result.errors.push(...errs.map((e) => ({ rowIndex: e.rowIndex, message: e.message })))
        return
      }
      validIncomes.push({
        user_id: user.id,
        date: row.date,
        amount: row.amount,
        source: row.source,
        notes: row.notes ?? null,
        period_type: row.periodType ?? 'monthly',
        is_one_time: true,
        job_id: null,
        account_id: accountId,
      })
    })

    for (let i = 0; i < validIncomes.length; i += BATCH_SIZE) {
      const batch = validIncomes.slice(i, i + BATCH_SIZE)
      const { error } = await supabase.from('income_entries').insert(batch)
      if (error) {
        result.failed += batch.length
        result.errors.push({ message: error.message })
      } else {
        result.success += batch.length
      }
    }

    return NextResponse.json(result)
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Import failed'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
