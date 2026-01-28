# Budgeting Web App — Feature & Page Spec (MVP + vNext)

## Product goals
- Let users create an account and manage a personal budget.
- Provide fast income/expense entry at monthly + weekly/biweekly granularity.
- Show a dashboard with clear totals and helpful analytics.
- Optional automation: ingest "transaction alert" emails and convert them into draft expenses for user review.

## Product goals [UPDATED - Mobile-First - 2025-01-22]
- **MOBILE-FIRST DESIGN**: Design and build for phones and tablets first, desktop second
- **NATIVE APP EXPERIENCE**: App should feel like a native mobile app with native-like transitions and animations
- **TOUCH-OPTIMIZED**: All interactions optimized for touch input (larger tap targets, swipe gestures)
- **PERFORMANCE**: Fast load times and smooth 60fps animations on mobile devices
- Let users create an account and manage a personal budget.
- Provide fast income/expense entry at monthly + weekly/biweekly granularity.
- Show a dashboard with clear totals and helpful analytics.
- Optional automation: ingest "transaction alert" emails and convert them into draft expenses for user review.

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

### App shell (common) [UPDATED - Mobile-First - 2025-01-22]
- **MOBILE NAVIGATION**: Bottom navigation bar for primary actions (mobile-first)
- **DRAWER/SIDE NAV**: Slide-out drawer for secondary navigation (mobile-first)
- **TOUCH GESTURES**: Swipe to navigate, pull-to-refresh, swipe-to-delete
- **NATIVE TRANSITIONS**: Page transitions with native app feel (slide, fade, scale)
- **TOUCH TARGETS**: Minimum 44x44px tap targets for all interactive elements
- Top nav / side nav (desktop fallback)
- Global date selector (year / month) - optimized for mobile pickers
- Global category selector (optional) - mobile-friendly dropdown/sheet
- Notifications / toasts - native-style notifications
- Empty states + loading states - mobile-optimized layouts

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

### Budget (Unified Income & Expenses) [UPDATED - Unified View - 2025-01-22]
- **UNIFIED VIEW**: Single page displaying both income and expenses in one table/list
- **FILTERING**: Easy filter to show All, Income only, or Expenses only
- Month/week/biweekly/year view toggle
- Combined totals display:
  - Total income (month-to-date)
  - Total expenses (month-to-date)
  - Net (income - expenses)
- Unified entry list:
  - Income entries (green styling, income icon)
  - Expense entries (red styling, expense icon)
  - Sorted by date (most recent first)
  - Visual distinction between types
- Add/edit/delete entries:
  - Add Income button
  - Add Expense button
  - Edit/delete actions per entry
- Income entry details:
  - Source (salary, freelance, etc.)
  - Job/company (if linked)
  - Notes, tags (optional)
- Expense entry details:
  - Category/subcategory
  - Merchant (optional)
  - Payment method (cash/debit/credit)
  - Notes
  - Flags: Recurring, Reimbursable (optional)
- **Imported / Draft expenses** section:
  - "Needs review" list (from email ingestion)
  - User assigns category/subcategory and confirms

### Transactions (Optional unified ledger) [DEPRECATED - Replaced by Budget page]
- Combined timeline of income + expenses (now part of Budget page)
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
- Advanced anomaly detection ("unusual spend")

## Nice-to-have (vNext) [UPDATED - Mobile-First - 2025-01-22]
- Budgets per category (planned vs actual)
- Goals (save X/month)
- Shared household (multi-user budgets)
- Receipt upload + OCR
- **PWA + OFFLINE**: Progressive Web App with offline entry capability (mobile-first)
- Advanced anomaly detection ("unusual spend")
- **NATIVE FEATURES**: Haptic feedback, native share, camera integration

---

## Mobile-First Technical Requirements [UPDATED - Mobile-First - 2025-01-22]

### Design Philosophy
- **Mobile-First Approach**: Design and develop for mobile devices (phones and tablets) first, then adapt for desktop
- **Native App Feel**: User experience should feel like a native iOS/Android app, not a web page
- **Touch-Optimized**: All interactions designed for touch input with appropriate target sizes and gestures
- **Performance-First**: Optimize for fast load times and smooth 60fps animations on mobile devices

### Animation & Transition Specifications

#### Library: Framer Motion
- Use Framer Motion for all animations and transitions
- Standard transition presets:
  - **Page Transitions**: Slide left/right (300ms, ease-in-out)
  - **Modal/Drawer**: Slide up from bottom (400ms, ease-out)
  - **Fade**: Fade in/out (200ms, ease-in-out)
  - **Scale**: Scale up on appear (250ms, spring physics)
  - **Stagger**: List items stagger in (50ms delay between items)

#### Animation Requirements
- All page transitions must use native-like slide animations
- Modals and drawers must slide in from appropriate edges
- List items should use stagger animations when loading
- Form fields should have smooth focus transitions
- Buttons should have subtle press animations
- Loading states should use smooth spinners/ Skeletons
- All animations must maintain 60fps on mid-range mobile devices

#### Transition Patterns
- **Navigation**: Slide left for forward, slide right for back
- **Modal Open**: Slide up from bottom with backdrop fade
- **Drawer Open**: Slide in from side (left for menu, right for filters)
- **List Load**: Stagger fade-in from bottom
- **Form Submit**: Subtle scale animation on button press

### Touch Gesture Standards

#### Supported Gestures
- **Tap**: Primary interaction (minimum 44x44px target)
- **Swipe Left/Right**: Navigation between pages/sections
- **Swipe to Delete**: Swipe left on list items to reveal delete action
- **Pull to Refresh**: Pull down on lists to refresh data
- **Long Press**: Context menu or additional actions
- **Pinch to Zoom**: For charts and detailed views (if applicable)

#### Touch Target Requirements
- **Minimum Size**: 44x44px for all interactive elements (iOS/Android standard)
- **Spacing**: Minimum 8px spacing between touch targets
- **Primary Actions**: Larger targets (48-56px) for critical actions
- **Secondary Actions**: Can be smaller (40-44px) but must be clearly tappable
- **Edge Cases**: Account for safe areas (notches, home indicators)

### Mobile Navigation Patterns

#### Primary Navigation: Bottom Navigation Bar
- Fixed bottom navigation bar on mobile (hidden on scroll down, shown on scroll up)
- 4-5 primary navigation items (Dashboard, Budget, Categories, Settings) [UPDATED - Unified Budget - 2025-01-22]
- Budget replaces separate Income and Expenses links
- Active state clearly indicated with icon + label
- Icons should be clear and recognizable
- Desktop fallback: Top navigation bar or sidebar

#### Secondary Navigation: Drawer/Sidebar
- Slide-out drawer from left for secondary navigation
- Overlay backdrop when open
- Smooth slide animation (300-400ms)
- Close on backdrop tap or swipe left
- Contains: Profile, Settings, Help, Logout

#### Page-Level Navigation
- Back button in top-left (native-style)
- Breadcrumbs for deep navigation (optional)
- Swipe gestures for navigation where appropriate

### Performance Requirements for Mobile

#### Load Time Targets
- **First Contentful Paint**: < 1.5s on 4G
- **Time to Interactive**: < 3s on 4G
- **Largest Contentful Paint**: < 2.5s on 4G

#### Animation Performance
- All animations must run at 60fps on mid-range devices
- Use `will-change` CSS property for animated elements
- Prefer transform and opacity for animations (GPU-accelerated)
- Avoid animating layout properties (width, height, top, left)

#### Bundle Size Optimization
- Code split by route (Next.js automatic)
- Lazy load heavy components (charts, modals)
- Optimize images (WebP format, responsive sizes)
- Minimize JavaScript bundle size
- Use dynamic imports for non-critical features

#### Mobile-Specific Optimizations
- Optimize images for mobile viewports
- Use appropriate image formats (WebP with fallbacks)
- Implement lazy loading for images below fold
- Minimize re-renders with React.memo and useMemo
- Use virtual scrolling for long lists

### Responsive Breakpoint Strategy

#### Mobile-First Breakpoints
- **Base (Mobile)**: 0-639px (default, no prefix)
- **Tablet**: 640px+ (`sm:` prefix)
- **Desktop**: 1024px+ (`lg:` prefix)
- **Large Desktop**: 1280px+ (`xl:` prefix)

#### Design Approach
- Start with mobile layout (base styles)
- Enhance for larger screens with `sm:`, `lg:`, `xl:` modifiers
- Never hide mobile-essential content on larger screens
- Progressive enhancement, not graceful degradation

### Mobile-Specific UI Patterns

#### Forms
- Full-width inputs on mobile
- Large, easy-to-tap buttons
- Native date/time pickers where possible
- Keyboard-optimized input types
- Clear error states with adequate spacing

#### Lists
- Card-based list items (easier to tap)
- Swipe actions for quick actions
- Pull-to-refresh functionality
- Infinite scroll or pagination
- Empty states with clear CTAs

#### Modals & Sheets
- Bottom sheet pattern for mobile (slides up from bottom)
- Full-screen modals on small screens
- Easy-to-reach close buttons
- Backdrop tap to close
- Smooth animations

#### Charts & Visualizations
- Touch-friendly chart interactions
- Responsive chart sizing
- Horizontal scroll for detailed views
- Tap to see details
- Optimized for mobile viewport sizes

