/**
 * Parse CSV and JSON import files; support bank statement format (split by sign).
 */

import Papa from 'papaparse'
import {
  type ImportRow,
  type ExpenseImportRow,
  type IncomeImportRow,
  type BankImportResult,
  type TemplateImportResult,
  BANK_CSV_HEADERS,
} from '@/lib/types/import'
import { parse, isValid, format } from 'date-fns'

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024 // 5MB

/** Normalize date string to YYYY-MM-DD. Supports M/D/YYYY, M/D/YY, YYYY-MM-DD, etc. */
export function normalizeDate(dateStr: string | number | null | undefined): string | null {
  if (dateStr == null || String(dateStr).trim() === '') return null
  const s = String(dateStr).trim()
  const formats = ['M/d/yyyy', 'M/d/yy', 'yyyy-MM-dd', 'MM/dd/yyyy', 'dd/MM/yyyy', 'M-d-yyyy', 'yyyy-M-d']
  for (const fmt of formats) {
    try {
      const d = parse(s, fmt, new Date())
      if (isValid(d)) return format(d, 'yyyy-MM-dd')
    } catch {
      continue
    }
  }
  return null
}

/** Parse amount: strip $, commas, spaces; return number (can be negative). */
export function parseAmount(val: string | number | null | undefined): number | null {
  if (val == null) return null
  if (typeof val === 'number') return isNaN(val) ? null : val
  const s = String(val).replace(/[$,\s]/g, '')
  if (s === '') return null
  const n = parseFloat(s)
  return isNaN(n) ? null : n
}

/** Find CSV column name (case-insensitive, trim) from list of possible headers */
function findColumn(row: ImportRow, possibleNames: readonly string[]): string | null {
  const keys = Object.keys(row)
  for (const key of keys) {
    const k = key.trim()
    for (const name of possibleNames) {
      if (k.toLowerCase() === name.toLowerCase()) return key
    }
  }
  return null
}

/** Detect if CSV looks like bank statement (has Transaction Date, CAD$ or USD$, Description 1) */
export function isBankCsvFormat(rows: ImportRow[]): boolean {
  if (!rows.length) return false
  const first = rows[0]
  const hasDate = findColumn(first, BANK_CSV_HEADERS.transactionDate) != null
  const hasAmount =
    findColumn(first, BANK_CSV_HEADERS.amountCad) != null ||
    findColumn(first, BANK_CSV_HEADERS.amountUsd) != null
  const hasDesc = findColumn(first, BANK_CSV_HEADERS.description1) != null
  return !!(hasDate && hasAmount && hasDesc)
}

/** Parse bank CSV: one row -> expense (negative) or income (positive). */
export function parseBankCsvRows(rows: ImportRow[]): BankImportResult {
  const expenses: ExpenseImportRow[] = []
  const incomes: IncomeImportRow[] = []
  const firstRow = rows[0]
  const dateKey = findColumn(firstRow, BANK_CSV_HEADERS.transactionDate)!
  const cadKey = findColumn(firstRow, BANK_CSV_HEADERS.amountCad)
  const usdKey = findColumn(firstRow, BANK_CSV_HEADERS.amountUsd)
  const amountKey = cadKey || usdKey || 'CAD$'
  const desc1Key = findColumn(firstRow, BANK_CSV_HEADERS.description1)!
  const desc2Key = findColumn(firstRow, BANK_CSV_HEADERS.description2)
  const accountTypeKey = findColumn(firstRow, BANK_CSV_HEADERS.accountType)
  const accountNumberKey = findColumn(firstRow, BANK_CSV_HEADERS.accountNumber)

  const sourceAccountType = accountTypeKey && firstRow[accountTypeKey] != null
    ? String(firstRow[accountTypeKey]).trim() || null
    : null
  const sourceAccountNumber = accountNumberKey && firstRow[accountNumberKey] != null
    ? String(firstRow[accountNumberKey]).trim() || null
    : null

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i]
    const dateStr = row[dateKey] != null ? String(row[dateKey]) : ''
    const date = normalizeDate(dateStr)
    const rawAmount = parseAmount(row[amountKey] ?? row['CAD$'] ?? row['USD$'])
    const desc1 = row[desc1Key] != null ? String(row[desc1Key]).trim() : ''
    const desc2 = desc2Key && row[desc2Key] != null ? String(row[desc2Key]).trim() : ''
    const notes = desc2 ? `${desc1}\n${desc2}`.trim() : desc1 || undefined

    if (date == null || rawAmount == null || rawAmount === 0) continue

    const amount = Math.abs(rawAmount)
    const sourceRow = { date, amount, _sourceRowIndex: i + 1, _raw: row }

    if (rawAmount < 0) {
      expenses.push({
        ...sourceRow,
        categoryName: 'Uncategorized',
        merchant: desc1 || undefined,
        notes: notes || undefined,
        periodType: 'monthly',
      })
    } else {
      incomes.push({
        ...sourceRow,
        source: desc1 || 'Imported',
        notes: notes || undefined,
        periodType: 'monthly',
      })
    }
  }

  return {
    expenses,
    incomes,
    format: 'bank',
    sourceAccountNumber: sourceAccountNumber || undefined,
    sourceAccountType: sourceAccountType || undefined,
  }
}

/** Parse CSV file (string or File). */
export function parseCSV(content: string): ImportRow[] {
  const result = Papa.parse<ImportRow>(content, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (h) => h.trim(),
  })
  if (result.errors.length && result.errors.some((e) => e.type === 'Quote')) {
    // retry without header transform if needed
    return Papa.parse<ImportRow>(content, { header: true, skipEmptyLines: true }).data
  }
  return result.data
}

/** Parse CSV from File (async). */
export async function parseCSVFile(file: File): Promise<ImportRow[]> {
  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new Error('File is too large (max 5MB)')
  }
  const text = await file.text()
  return parseCSV(text)
}

/** Parse JSON file. Expect array of objects. */
export async function parseJSONFile(file: File): Promise<ImportRow[]> {
  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new Error('File is too large (max 5MB)')
  }
  const text = await file.text()
  const data = JSON.parse(text)
  if (!Array.isArray(data)) {
    throw new Error('JSON must be an array of transaction objects')
  }
  return data as ImportRow[]
}

/** Main entry: parse file and return bank result if bank format, else template (expenses or incomes from array). */
export async function parseImportFile(
  file: File,
  options: { type: 'expenses' | 'incomes' | 'auto' } = { type: 'auto' }
): Promise<BankImportResult | TemplateImportResult> {
  const isCsv = file.name.toLowerCase().endsWith('.csv')
  const rows: ImportRow[] = isCsv ? await parseCSVFile(file) : await parseJSONFile(file)

  if (!rows.length) {
    throw new Error('File has no data rows')
  }

  if (isCsv && options.type === 'auto' && isBankCsvFormat(rows)) {
    return parseBankCsvRows(rows)
  }

  // Template/generic: map common column names to expense or income rows
  const expenses: ExpenseImportRow[] = []
  const incomes: IncomeImportRow[] = []
  const dateCol = findColumn(rows[0], ['date', 'Transaction Date', 'transaction_date'])
  const amountCol = findColumn(rows[0], ['amount', 'Amount', 'CAD$', 'USD$'])
  const categoryCol = findColumn(rows[0], ['category', 'Category', 'category_name'])
  const sourceCol = findColumn(rows[0], ['source', 'Source', 'Description 1', 'description'])
  const merchantCol = findColumn(rows[0], ['merchant', 'Merchant', 'Description 1', 'description'])
  const notesCol = findColumn(rows[0], ['notes', 'Notes', 'Description 2'])

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i]
    const date = normalizeDate(row[dateCol ?? 'date'] ?? row['date'])
    const rawAmount = parseAmount(row[amountCol ?? 'amount'] ?? row['amount'] ?? row['CAD$'] ?? row['USD$'])
    if (!date || rawAmount == null || rawAmount <= 0) continue

    const amount = Math.abs(rawAmount)
    const notes = notesCol && row[notesCol] != null ? String(row[notesCol]).trim() : undefined

    if (options.type === 'incomes' || (options.type === 'auto' && sourceCol && !categoryCol)) {
      incomes.push({
        date,
        amount,
        source: String(row[sourceCol ?? 'source'] ?? 'Imported').trim() || 'Imported',
        notes: notes || undefined,
        periodType: 'monthly',
        _sourceRowIndex: i + 1,
        _raw: row,
      })
    } else {
      expenses.push({
        date,
        amount,
        categoryName: String(row[categoryCol ?? 'category'] ?? 'Uncategorized').trim() || 'Uncategorized',
        merchant: merchantCol && row[merchantCol] != null ? String(row[merchantCol]).trim() : undefined,
        notes: notes || undefined,
        periodType: 'monthly',
        _sourceRowIndex: i + 1,
        _raw: row,
      })
    }
  }

  return { expenses, incomes, format: 'template' }
}
