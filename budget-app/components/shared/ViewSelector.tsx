'use client'

import { Button } from '@/components/ui/Button'

export type ViewType = 'year' | 'month' | 'week' | 'biweekly'

interface ViewSelectorProps {
  viewType: ViewType
  onViewChange: (view: ViewType) => void
}

export function ViewSelector({ viewType, onViewChange }: ViewSelectorProps) {
  return (
    <div className="flex gap-2 rounded-lg border border-default bg-surface p-1">
      <Button
        variant={viewType === 'year' ? 'primary' : 'ghost'}
        size="sm"
        onClick={() => onViewChange('year')}
        className="flex-1"
      >
        Year
      </Button>
      <Button
        variant={viewType === 'month' ? 'primary' : 'ghost'}
        size="sm"
        onClick={() => onViewChange('month')}
        className="flex-1"
      >
        Month
      </Button>
      <Button
        variant={viewType === 'week' ? 'primary' : 'ghost'}
        size="sm"
        onClick={() => onViewChange('week')}
        className="flex-1"
      >
        Week
      </Button>
      <Button
        variant={viewType === 'biweekly' ? 'primary' : 'ghost'}
        size="sm"
        onClick={() => onViewChange('biweekly')}
        className="flex-1"
      >
        Biweekly
      </Button>
    </div>
  )
}

