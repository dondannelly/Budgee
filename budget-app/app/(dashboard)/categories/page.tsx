import { redirect } from 'next/navigation'

/**
 * Categories are now managed inside the Account modal (Account → Categories & Jobs).
 * Redirect legacy /categories links to dashboard.
 */
export default function CategoriesPage() {
  redirect('/dashboard')
}
