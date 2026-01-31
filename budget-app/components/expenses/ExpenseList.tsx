'use client'

import { useState } from 'react'
import { motion, useMotionValue, useTransform, AnimatePresence } from 'framer-motion'
import { formatDate } from '@/lib/utils/date'
import { formatCurrency } from '@/lib/utils/currency'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { createClient } from '@/lib/supabase/client'
import toast from 'react-hot-toast'

interface ExpenseEntry {
  id: string
  date: string
  amount: number
  category_id: string
  subcategory_id: string | null
  merchant: string | null
  payment_method: 'cash' | 'debit' | 'credit' | null
  notes: string | null
  period_type: 'weekly' | 'biweekly' | 'monthly'
  categories: { name: string; color: string } | null
  subcategories: { name: string } | null
  accounts?: { name: string } | null
}

interface ExpenseListProps {
  entries: ExpenseEntry[]
  onDelete?: (id: string) => void
}

/**
 * Swipeable expense list item component
 * [UPDATED - Mobile-First - 2025-01-22]
 * Supports swipe-to-delete gesture on mobile
 */
function SwipeableExpenseItem({ entry, onDelete }: { entry: ExpenseEntry; onDelete?: (id: string) => void }) {
  const [isDragging, setIsDragging] = useState(false)
  const x = useMotionValue(0)
  const opacity = useTransform(x, [-100, 0], [1, 0])
  const supabase = createClient()

  const handleDelete = async () => {
    try {
      const { error } = await supabase
        .from('expense_entries')
        .delete()
        .eq('id', entry.id)

      if (error) throw error

      toast.success('Expense deleted successfully')
      onDelete?.(entry.id)
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete expense')
    }
  }

  return (
    <div className="relative overflow-hidden rounded-lg">
      <motion.div
        drag="x"
        dragConstraints={{ left: -100, right: 0 }}
        dragElastic={0.2}
        style={{ x }}
        onDragStart={() => setIsDragging(true)}
        onDragEnd={(_, info) => {
          setIsDragging(false)
          if (info.offset.x < -50) {
            // Swiped left enough, show delete
          } else {
            // Spring back
            x.set(0)
          }
        }}
        className="relative z-10 bg-white"
      >
        <div className="flex items-center justify-between rounded-lg border border-gray-200 bg-white p-4 hover:bg-gray-50 min-h-[80px]">
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <div
                className="flex h-10 w-10 items-center justify-center rounded-full"
                style={{
                  backgroundColor: entry.categories?.color ? `${entry.categories.color}20` : '#F3F4F6',
                }}
              >
                <span className="text-lg">💸</span>
              </div>
              <div>
                <p className="font-medium text-gray-900">
                  {entry.categories?.name || 'Uncategorized'}
                  {entry.subcategories && ` - ${entry.subcategories.name}`}
                </p>
                <p className="text-sm text-gray-500">
                  {formatDate(entry.date)}
                  {entry.merchant && ` • ${entry.merchant}`}
                  {entry.payment_method && ` • ${entry.payment_method}`}
                  {entry.accounts && ` • ${entry.accounts.name}`}
                </p>
              </div>
            </div>
            {entry.notes && (
              <p className="mt-2 text-sm text-gray-600">{entry.notes}</p>
            )}
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-lg font-semibold text-red-600">
                {formatCurrency(Number(entry.amount))}
              </p>
              <p className="text-xs text-gray-500 capitalize">{entry.period_type}</p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                // TODO: Implement edit functionality
                console.log('Edit', entry.id)
              }}
              className="hidden sm:flex"
            >
              Edit
            </Button>
          </div>
        </div>
      </motion.div>
      {/* Delete action (revealed on swipe) */}
      <motion.div
        style={{ opacity }}
        className="absolute right-0 top-0 bottom-0 flex items-center bg-red-500 px-6 z-0"
      >
        <Button
          variant="danger"
          size="sm"
          onClick={handleDelete}
          className="text-white min-w-[80px]"
        >
          Delete
        </Button>
      </motion.div>
    </div>
  )
}

export function ExpenseList({ entries, onDelete }: ExpenseListProps) {
  if (entries.length === 0) {
    return (
      <Card>
        <div className="text-center py-12">
          <p className="text-gray-500">No expense entries yet.</p>
          <p className="mt-2 text-sm text-gray-400">Add your first expense to get started!</p>
        </div>
      </Card>
    )
  }

  return (
    <Card>
      <div className="space-y-3">
        {entries.map((entry) => (
          <SwipeableExpenseItem key={entry.id} entry={entry} onDelete={onDelete} />
        ))}
      </div>
    </Card>
  )
}

