# Budgeting Web App — Feature & Page Spec (MVP + vNext)

## Product goals
- Let users create an account and manage a personal budget.
- Provide fast income/expense entry at monthly + weekly/biweekly granularity.
- Show a dashboard with clear totals and helpful analytics.
- Optional automation: ingest “transaction alert” emails and convert them into draft expenses for user review.

---

## Pages / Screens

### Auth
- Sign up
- Log in
- Forgot password
- Email verification (optional but recommended)
- Account onboarding wizard (currency, start month, pay frequency)

### App shell (common)
- Top nav / side nav
- Global date selector (year / month)
- Global category selector (optional)
- Notifications / toasts
- Empty states + loading states

### Dashboard
- Summary cards:
  - Total income (month-to-date)
  - Total expenses (month-to-date)
  - Remaining / net (income - expenses)
  - Savings rate (optional)
- Charts:
  - Income vs expenses trend (by week or biweekly)
  - Category breakdown (pie/bar)
- Recent activity:
  - Latest transactions / entries
  - Pending “needs category” items (from email ingestion)
- Insights (optional):
  - “Top categories this month”
  - “Biggest week”
  - “Unusual spend” (vNext)

### Income (Monthly view)
- Month grid/list with totals per month
- Clicking a month opens:
  - Weekly view OR Biweekly view toggle
- Add/edit/delete income entries
- Income sources (salary, freelance, etc.)
- Notes, tags (optional)

### Expenses (Monthly view)
- Month grid/list with totals per month
- Clicking a month opens:
  - Weekly view OR Biweekly view toggle
- Add/edit/delete expense entries
- Merchant (optional)
- Payment method (cash/debit/credit)
- Flags:
  - Recurring
  - Reimbursable (optional)
- **Imported / Draft expenses** section:
  - “Needs review” list (from email ingestion)
  - User assigns category/subcategory and confirms

### Transactions (Optional unified ledger)
- Combined timeline of income + expenses
- Filters: month, category, merchant, amount range
- Bulk actions:
  - Bulk categorize
  - Bulk delete
  - Bulk mark as reviewed

### Categories & Rules
- Category manager:
  - Create/edit/delete categories
  - Create/edit/delete subcategories
  - Reorder categories
- Categorization rules (vNext):
  - “If merchant contains X → category Y”
  - “If email sender is bank A → parse template A”
  - “If amount is negative/positive…” (optional)

### Analytics / Reports
- Monthly report view
- Category report view (spend per category over time)
- Export:
  - CSV export for date range
  - Monthly export (optional)

### Settings
- Profile (name, email)
- Preferences:
  - Currency
  - Week start day
  - Pay frequency default (weekly/biweekly/monthly)
- Security:
  - Change password
  - Sessions/devices (optional)
  - 2FA (vNext)
- Data:
  - Import/export
  - Delete account

### Email / Bank Ingestion Setup (Integration)
- “Create my forwarding address” / “My unique inbox address”
- Instructions for common banks (copy/paste steps)
- Allowed senders list (whitelist)
- Toggle:
  - Enable/disable ingestion
  - Auto-create draft expenses
- Debug view (optional):
  - Last 20 ingested emails
  - Parse status + extracted fields

---

## Core Features (MVP)

### Accounts & identity
- User sign-up/login/logout
- Password reset
- Basic user profile
- Multi-tenant data isolation (each user sees only their data)

### Budget data model
- Time periods:
  - Year → Month → (Week OR Biweekly)
- Income entries:
  - date/period, amount, source, notes
- Expense entries:
  - date/period, amount, category/subcategory, merchant, notes
- Categories:
  - User-defined categories + subcategories
  - Default starter set provided at onboarding

### Entry experience
- Fast add (modal) for income/expense
- Edit + delete
- Duplicate entry (optional)
- Recurring entries (basic):
  - monthly recurring expense/income with generated instances

### Dashboard analytics (MVP)
- Totals: income, expenses, net
- Breakdown by category
- Trend line by week/biweekly within selected month
- “Remaining” calculation for the selected month

### Quality-of-life
- Search and filter expenses by category/merchant
- Bulk categorize (optional MVP, recommended)
- CSV export

---

## Integrations (MVP + Options)

### Email ingestion (bank alert emails) — MVP integration
- Provide each user a unique inbound email address (or allow connecting an inbox).
- Receive and store inbound emails.
- Parse fields:
  - Amount
  - Merchant
  - Date/time
  - Card type (debit/credit) if present
  - Last-4 (if present; store carefully or avoid storing)
- Create a **draft expense**:
  - Default category = “Uncategorized” (or “Debit charge” bucket)
  - User must confirm + categorize

### Optional: Direct bank connection (vNext)
- Plaid / MX / Yodlee style provider
- Pull transactions automatically
- De-duplication with manual entries
- Webhooks for new transactions

### Notifications (optional)
- Email reminders:
  - “You have uncategorized transactions”
  - Weekly check-in

---

## Backend / Technical Requirements

### Database entities (suggested)
- User
- Category
- Subcategory
- IncomeEntry
- ExpenseEntry
- RecurringRule
- ImportedEmail
- ImportedTransaction (draft)
- MerchantRule (vNext)
- AuditLog (optional)

### API endpoints (high level)
- Auth: signup/login/logout/reset
- CRUD: categories, income, expenses
- Reports: dashboard aggregates, analytics series
- Email ingestion: receive inbound email webhook, list drafts, mark reviewed

### Parsing pipeline (email)
- Inbound email receiver → store raw content (securely) → extract fields → create draft transaction → mark parse confidence
- Admin tools to inspect failed parses (internal)

### Security / compliance basics
- Encrypt sensitive data at rest + in transit
- Strict access control per user
- Sender whitelist + spam filtering for inbound emails
- Rate limiting on auth + ingestion endpoints
- Clear privacy policy + data retention settings

---

## Nice-to-have (vNext)
- Budgets per category (planned vs actual)
- Goals (save X/month)
- Shared household (multi-user budgets)
- Receipt upload + OCR
- Mobile-friendly PWA + offline entry
- Advanced anomaly detection (“unusual spend”)

