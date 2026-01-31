/**
 * Validate import rows before sending to API.
 */

import type { ExpenseImportRow, IncomeImportRow, ImportValidationError } from '@/lib/types/import'
import { normalizeDate } from './import-parser'

export function validateExpenseRow(row: ExpenseImportRow, index: number): ImportValidationError[] {
  const errors: ImportValidationError[] = []
  const date = normalizeDate(row.date)
  if (!date) {
    errors.push({ rowIndex: index, field: 'date', message: 'Invalid or missing date' })
  }
  if (typeof row.amount !== 'number' || row.amount <= 0 || isNaN(row.amount)) {
    errors.push({ rowIndex: index, field: 'amount', message: 'Amount must be a positive number' })
  }
  if (!row.categoryName?.trim()) {
    errors.push({ rowIndex: index, field: 'categoryName', message: 'Category is required' })
  }
  return errors
}

export function validateIncomeRow(row: IncomeImportRow, index: number): ImportValidationError[] {
  const errors: ImportValidationError[] = []
  const date = normalizeDate(row.date)
  if (!date) {
    errors.push({ rowIndex: index, field: 'date', message: 'Invalid or missing date' })
  }
  if (typeof row.amount !== 'number' || row.amount <= 0 || isNaN(row.amount)) {
    errors.push({ rowIndex: index, field: 'amount', message: 'Amount must be a positive number' })
  }
  if (!row.source?.trim()) {
    errors.push({ rowIndex: index, field: 'source', message: 'Source is required' })
  }
  return errors
}

export function validateExpenseRows(rows: ExpenseImportRow[]): Map<number, ImportValidationError[]> {
  const map = new Map<number, ImportValidationError[]>()
  rows.forEach((row, i) => {
    const errs = validateExpenseRow(row, i + 1)
    if (errs.length) map.set(i, errs)
  })
  return map
}

export function validateIncomeRows(rows: IncomeImportRow[]): Map<number, ImportValidationError[]> {
  const map = new Map<number, ImportValidationError[]>()
  rows.forEach((row, i) => {
    const errs = validateIncomeRow(row, i + 1)
    if (errs.length) map.set(i, errs)
  })
  return map
}
