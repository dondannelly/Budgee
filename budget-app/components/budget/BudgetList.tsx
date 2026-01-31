'use client'

import { formatDate } from '@/lib/utils/date'
import { formatCurrency } from '@/lib/utils/currency'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { createClient } from '@/lib/supabase/client'
import toast from 'react-hot-toast'
import { 
  IonItem, 
  IonItemSliding, 
  IonItemOptions, 
  IonItemOption, 
  IonLabel, 
  IonIcon, 
  IonList,
  IonAvatar 
} from '@ionic/react'
import { 
  cashOutline, 
  removeCircleOutline,
  createOutline 
} from 'ionicons/icons'
import { ClientOnly } from '@/components/ClientOnly'
import type { FilterType } from './BudgetFilter'

interface Job {
  id: string
  name: string
  company: string | null
}

interface IncomeEntry {
  id: string
  date: string
  amount: number
  source: string
  notes: string | null
  period_type: 'weekly' | 'biweekly' | 'monthly'
  jobs?: Job | null
  accounts?: { name: string } | null
}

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

export type BudgetEntry = 
  | ({ type: 'income' } & IncomeEntry)
  | ({ type: 'expense' } & ExpenseEntry)

interface BudgetListProps {
  entries: BudgetEntry[]
  filterType: FilterType
  onDelete?: (id: string, type: 'income' | 'expense') => void
}

/**
 * Swipeable expense item component
 * [UPDATED - Ionic UI - 2025-01-22]
 * Uses Ionic IonItemSliding for native swipe-to-delete gesture
 */
function SwipeableExpenseItem({ 
  entry, 
  onDelete 
}: { 
  entry: ExpenseEntry
  onDelete?: (id: string, type: 'expense') => void 
}) {
  const supabase = createClient()

  const handleDelete = async () => {
    try {
      const { error } = await supabase
        .from('expense_entries')
        .delete()
        .eq('id', entry.id)

      if (error) throw error

      toast.success('Expense deleted successfully')
      onDelete?.(entry.id, 'expense')
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to delete expense'
      toast.error(errorMessage)
    }
  }

  return (
    <ClientOnly>
      <IonItemSliding>
        <IonItem lines="full">
          <IonAvatar 
            slot="start" 
            style={{
              backgroundColor: entry.categories?.color ? `${entry.categories.color}20` : '#F3F4F6',
              width: '40px',
              height: '40px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <IonIcon icon={removeCircleOutline} color="danger" />
          </IonAvatar>
          <IonLabel>
            <h2 className="font-medium text-primary">
              {entry.categories?.name || 'Uncategorized'}
              {entry.subcategories && ` - ${entry.subcategories.name}`}
            </h2>
            <p className="text-sm text-muted">
              {formatDate(entry.date)}
              {entry.merchant && ` • ${entry.merchant}`}
              {entry.payment_method && ` • ${entry.payment_method}`}
              {entry.accounts && ` • ${entry.accounts.name}`}
            </p>
            {entry.notes && (
              <p className="mt-1 text-sm text-muted">{entry.notes}</p>
            )}
          </IonLabel>
          <div slot="end" className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-lg font-semibold text-red-600">
                {formatCurrency(Number(entry.amount))}
              </p>
              <p className="text-xs text-muted capitalize">{entry.period_type}</p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                // TODO: Implement edit functionality
                console.log('Edit expense', entry.id)
              }}
              className="hidden sm:flex"
            >
              <IonIcon icon={createOutline} className="mr-1" />
              Edit
            </Button>
          </div>
        </IonItem>
        <IonItemOptions side="end">
          <IonItemOption color="danger" onClick={handleDelete}>
            Delete
          </IonItemOption>
        </IonItemOptions>
      </IonItemSliding>
    </ClientOnly>
  )
}

/**
 * Income item component
 * [UPDATED - Ionic UI - 2025-01-22]
 * Uses Ionic IonItem for native styling
 */
function IncomeItem({ entry }: { entry: IncomeEntry }) {
  return (
    <ClientOnly>
      <IonItem lines="full">
        <IonAvatar 
          slot="start" 
          style={{
            backgroundColor: '#D1FAE5',
            width: '40px',
            height: '40px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <IonIcon icon={cashOutline} color="success" />
        </IonAvatar>
        <IonLabel>
          <h2 className="font-medium text-primary">
            {entry.source}
            {entry.jobs && (
              <span className="ml-2 text-sm font-normal text-muted">
                ({entry.jobs.name}{entry.jobs.company ? ` - ${entry.jobs.company}` : ''})
              </span>
            )}
          </h2>
          <p className="text-sm text-muted">
            {formatDate(entry.date)}
            {entry.accounts && ` • ${entry.accounts.name}`}
          </p>
          {entry.notes && (
            <p className="mt-1 text-sm text-muted">{entry.notes}</p>
          )}
        </IonLabel>
        <div slot="end" className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-lg font-semibold text-green-600">
              {formatCurrency(Number(entry.amount))}
            </p>
            <p className="text-xs text-muted capitalize">{entry.period_type}</p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              // TODO: Implement edit functionality
              console.log('Edit income', entry.id)
            }}
            className="hidden sm:flex"
          >
            <IonIcon icon={createOutline} className="mr-1" />
            Edit
          </Button>
        </div>
      </IonItem>
    </ClientOnly>
  )
}

/**
 * Unified budget list component
 * [UPDATED - Unified Budget - 2025-01-22]
 * Displays both income and expenses in a single list, sorted by date
 */
export function BudgetList({ entries, filterType, onDelete }: BudgetListProps) {
  // Sort entries by date (most recent first)
  const sortedEntries = [...entries].sort((a, b) => {
    const dateA = new Date(a.date).getTime()
    const dateB = new Date(b.date).getTime()
    return dateB - dateA
  })

  if (sortedEntries.length === 0) {
    const emptyMessages = {
      all: {
        title: 'No entries yet.',
        subtitle: 'Add your first income or expense entry to get started!',
      },
      income: {
        title: 'No income entries yet.',
        subtitle: 'Add your first income entry to get started!',
      },
      expenses: {
        title: 'No expense entries yet.',
        subtitle: 'Add your first expense to get started!',
      },
    }

    const message = emptyMessages[filterType]

    return (
      <Card className="bg-surface">
        <div className="text-center py-12">
          <p className="text-muted">{message.title}</p>
          <p className="mt-2 text-sm text-muted">{message.subtitle}</p>
        </div>
      </Card>
    )
  }

  return (
    <Card className="bg-surface">
      <ClientOnly>
        <IonList lines="full" className="space-y-0">
          {sortedEntries.map((entry) => {
            if (entry.type === 'income') {
              return <IncomeItem key={entry.id} entry={entry} />
            } else {
              return (
                <SwipeableExpenseItem
                  key={entry.id}
                  entry={entry}
                  onDelete={onDelete}
                />
              )
            }
          })}
        </IonList>
      </ClientOnly>
    </Card>
  )
}




