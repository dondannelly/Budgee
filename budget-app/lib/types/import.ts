/**
 * Types for data import (expenses, incomes, bank CSV)
 */

export type PeriodType = 'weekly' | 'biweekly' | 'monthly'
export type PaymentMethod = 'cash' | 'debit' | 'credit'

/** Single row from a generic import file (CSV/JSON) */
export interface ImportRow {
  [key: string]: string | number | null | undefined
}

/** Parsed expense row ready for preview/DB */
export interface ExpenseImportRow {
  date: string // YYYY-MM-DD
  amount: number // positive
  categoryName: string
  subcategoryName?: string | null
  merchant?: string | null
  paymentMethod?: PaymentMethod | null
  notes?: string | null
  periodType?: PeriodType
  _sourceRowIndex?: number
  _raw?: ImportRow
}

/** Parsed income row ready for preview/DB */
export interface IncomeImportRow {
  date: string
  amount: number
  source: string
  notes?: string | null
  periodType?: PeriodType
  _sourceRowIndex?: number
  _raw?: ImportRow
}

/** Result of parsing a bank CSV: split by sign into expenses and incomes */
export interface BankImportResult {
  expenses: ExpenseImportRow[]
  incomes: IncomeImportRow[]
  format: 'bank'
  /** Account number from CSV (e.g. 03465-5097563) for matching to app accounts */
  sourceAccountNumber?: string | null
  /** Account type from CSV (e.g. Chequing, Savings) for matching/creating accounts */
  sourceAccountType?: string | null
}

/** Result of parsing a Budgee-template or generic CSV/JSON */
export interface TemplateImportResult {
  expenses?: ExpenseImportRow[]
  incomes?: IncomeImportRow[]
  format: 'template'
}

export type ImportParseResult = BankImportResult | TemplateImportResult

export interface ImportValidationError {
  rowIndex: number
  field?: string
  message: string
}

export interface ImportResult {
  success: number
  failed: number
  errors: { rowIndex?: number; message: string }[]
}

/** Column mapping for bank CSV (header name -> our field) */
export const BANK_CSV_HEADERS = {
  accountType: ['Account Type', 'account_type', 'AccountType', 'type'],
  accountNumber: ['Account Number', 'account_number', 'AccountNumber', 'Account No'],
  transactionDate: ['Transaction Date', 'Date', 'transaction_date', 'date'],
  amountCad: ['CAD$', 'CAD', 'Amount (CAD)', 'amount_cad'],
  amountUsd: ['USD$', 'USD', 'Amount (USD)', 'amount_usd'],
  description1: ['Description 1', 'Description', 'description_1', 'description'],
  description2: ['Description 2', 'description_2', 'notes'],
} as const
