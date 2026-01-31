'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { IonSpinner } from '@ionic/react'
import { ClientOnly } from '@/components/ClientOnly'
import { CategoryManager } from '@/components/categories/CategoryManager'
import { JobManager } from '@/components/categories/JobManager'

interface Subcategory {
  id: string
  name: string
  category_id: string
  display_order: number
}

interface Category {
  id: string
  name: string
  color: string
  icon: string | null
  display_order: number
  subcategories: Subcategory[]
}

interface Job {
  id: string
  name: string
  company: string | null
  notes: string | null
  wage_amount: number | null
  payment_schedule: 'weekly' | 'biweekly' | 'monthly' | null
  pay_day: number | null
  starting_date: string | null
  end_date: string | null
}

export function CategoriesView() {
  const [categories, setCategories] = useState<Category[]>([])
  const [jobs, setJobs] = useState<Job[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const supabase = createClient()

  useEffect(() => {
    let cancelled = false
    // #region agent log
    fetch('http://127.0.0.1:7246/ingest/a3b8e12f-fa4e-4641-9062-a4d2ebffcd24', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ location: 'CategoriesView.tsx:useEffect', message: 'CategoriesView fetch effect started', data: { cancelled }, timestamp: Date.now(), sessionId: 'debug-session', hypothesisId: 'B,C' }) }).catch(() => {})
    // #endregion

    async function fetchData() {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      // #region agent log
      fetch('http://127.0.0.1:7246/ingest/a3b8e12f-fa4e-4641-9062-a4d2ebffcd24', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ location: 'CategoriesView.tsx:getUser', message: 'getUser result', data: { hasUser: !!user, userId: user?.id ?? null, cancelled }, timestamp: Date.now(), sessionId: 'debug-session', hypothesisId: 'A,B' }) }).catch(() => {})
      // #endregion
      if (!user || cancelled) {
        setLoading(false)
        return
      }

      const [categoriesRes, subcategoriesRes, jobsRes] = await Promise.all([
        supabase.from('categories').select('*').eq('user_id', user.id).order('display_order'),
        supabase.from('subcategories').select('*').eq('user_id', user.id).order('display_order'),
        supabase.from('jobs').select('*').eq('user_id', user.id).order('name'),
      ])

      // #region agent log
      fetch('http://127.0.0.1:7246/ingest/a3b8e12f-fa4e-4641-9062-a4d2ebffcd24', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ location: 'CategoriesView.tsx:afterFetch', message: 'Supabase fetch result', data: { categoriesCount: categoriesRes.data?.length ?? 0, categoriesError: categoriesRes.error?.message ?? null, subcategoriesCount: subcategoriesRes.data?.length ?? 0, jobsCount: jobsRes.data?.length ?? 0, cancelled }, timestamp: Date.now(), sessionId: 'debug-session', hypothesisId: 'A,E' }) }).catch(() => {})
      // #endregion
      if (cancelled) return

      if (categoriesRes.error || subcategoriesRes.error || jobsRes.error) {
        setError(categoriesRes.error?.message || subcategoriesRes.error?.message || jobsRes.error?.message || 'Failed to load')
        setLoading(false)
        return
      }

      const categoriesWithSubcategories = (categoriesRes.data || []).map((category) => ({
        ...category,
        subcategories: (subcategoriesRes.data || []).filter((s) => s.category_id === category.id),
      }))
      // #region agent log
      fetch('http://127.0.0.1:7246/ingest/a3b8e12f-fa4e-4641-9062-a4d2ebffcd24', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ location: 'CategoriesView.tsx:beforeSetState', message: 'About to set categories state', data: { categoriesWithSubcategoriesLength: categoriesWithSubcategories.length }, timestamp: Date.now(), sessionId: 'debug-session', hypothesisId: 'C,D,E' }) }).catch(() => {})
      // #endregion
      setCategories(categoriesWithSubcategories)
      setJobs(jobsRes.data || [])
      setLoading(false)
    }

    fetchData()
    return () => {
      cancelled = true
    }
  }, [supabase])

  if (loading) {
    return (
      <ClientOnly>
        <div className="flex flex-col items-center justify-center py-12">
          <IonSpinner name="crescent" />
          <p className="mt-4 text-sm text-muted-foreground">Loading categories & jobs...</p>
        </div>
      </ClientOnly>
    )
  }

  if (error) {
    return (
      <ClientOnly>
        <p className="py-4 text-center text-destructive">{error}</p>
      </ClientOnly>
    )
  }

  return (
    <ClientOnly>
      <div className="space-y-6">
        <CategoryManager initialCategories={categories} />
        <div className="border-t border-border pt-6">
          <JobManager initialJobs={jobs} />
        </div>
      </div>
    </ClientOnly>
  )
}
