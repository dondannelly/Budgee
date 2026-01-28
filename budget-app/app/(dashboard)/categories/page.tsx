import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { CategoryManager } from '@/components/categories/CategoryManager'
import { JobManager } from '@/components/categories/JobManager'
import { PageTransition } from '@/components/layout/PageTransition'

export default async function CategoriesPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Fetch categories
  const { data: categories, error: categoriesError } = await supabase
    .from('categories')
    .select('*')
    .eq('user_id', user.id)
    .order('display_order')

  // Fetch subcategories separately
  const { data: subcategories, error: subcategoriesError } = await supabase
    .from('subcategories')
    .select('*')
    .eq('user_id', user.id)
    .order('display_order')

  // Fetch jobs
  const { data: jobs, error: jobsError } = await supabase
    .from('jobs')
    .select('*')
    .eq('user_id', user.id)
    .order('name')

  // Join the data
  const categoriesWithSubcategories = categories?.map((category) => ({
    ...category,
    subcategories: subcategories?.filter((s) => s.category_id === category.id) || [],
  }))

  return (
    <PageTransition>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Categories & Jobs</h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage your income and expense categories, and set up jobs for automatic income tracking
          </p>
        </div>

        <CategoryManager initialCategories={categoriesWithSubcategories || []} />
        
        <div className="border-t border-gray-200 pt-8">
          <JobManager initialJobs={jobs || []} />
        </div>
      </div>
    </PageTransition>
  )
}

