# Budget App

A personal budgeting web application built with Next.js, Supabase, and TypeScript.

## Features

- **User Authentication**: Sign up, login, and password reset
- **Income Tracking**: Add and manage income entries with weekly/biweekly/monthly periods
- **Expense Tracking**: Categorize expenses with subcategories, merchants, and payment methods
- **Dashboard**: View income vs expenses, category breakdowns, and recent activity
- **Category Management**: Organize expenses with custom categories and subcategories
- **Settings**: Configure currency, pay frequency, and week start day

## Tech Stack

- **Frontend/Backend**: Next.js 16+ (App Router) with TypeScript
- **UI Framework**: Ionic React (web-native, mobile-first)
- **Database & Auth**: Supabase (PostgreSQL + built-in authentication)
- **Styling**: Tailwind CSS + Ionic CSS
- **Charts**: Recharts
- **Animations**: Framer Motion
- **Notifications**: React Hot Toast

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- A Supabase account (free tier available)

### Setup

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd budget-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up Supabase**
   - Create a new project at [supabase.com](https://supabase.com)
   - Go to Settings > API and copy your project URL and anon key
   - Go to SQL Editor and run the migrations in order:
     - `supabase/migrations/001_initial_schema.sql`
     - `supabase/migrations/002_add_indexes.sql`
     - `supabase/migrations/003_seed_default_categories.sql`
     - `supabase/migrations/004_rls_policies.sql`

4. **Configure environment variables**
   Create a `.env.local` file in the root directory:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   ```

5. **Run the development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## Project Structure

```
budget-app/
├── app/                    # Next.js App Router
│   ├── (auth)/            # Auth routes (login, signup, reset)
│   ├── (dashboard)/       # Protected routes
│   └── api/               # API routes
├── components/            # React components
│   ├── ui/               # Base UI components
│   ├── charts/           # Chart components
│   ├── forms/            # Form components
│   └── layout/           # Layout components
├── lib/                   # Utilities
│   ├── supabase/         # Supabase client setup
│   ├── utils/            # Helper functions
│   └── types/            # TypeScript types
└── supabase/             # Database migrations
    └── migrations/       # SQL migration files
```

## Database Schema

The app uses the following main tables:
- `user_profiles` - Extended user data
- `categories` - Expense categories
- `subcategories` - Category subcategories
- `income_entries` - Income transactions
- `expense_entries` - Expense transactions
- `recurring_rules` - Recurring entry definitions

All tables have Row Level Security (RLS) enabled to ensure users can only access their own data.

## Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import your repository in [Vercel](https://vercel.com)
3. Add your environment variables
4. Deploy!

The app will automatically deploy on every push to your main branch.

## Future Enhancements (vNext)

- Email ingestion for bank alerts
- Unified transactions ledger view
- Bulk categorize/delete actions
- Advanced analytics and reports
- Budget goals per category
- Shared household budgets

## License

MIT
