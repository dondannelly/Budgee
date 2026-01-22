# Environment Variables Setup

Create a `.env.local` file in the root directory with the following variables:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

# App Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Resend Configuration (optional - for email features)
RESEND_API_KEY=your_resend_api_key
```

## Getting Supabase Credentials

1. Go to [supabase.com](https://supabase.com) and create a new project
2. Once your project is created, go to **Settings** > **API**
3. Copy the following:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon/public key** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

## Setting up the Database

After creating your Supabase project, run the migrations in order:

1. Go to **SQL Editor** in your Supabase dashboard
2. Run each migration file in order:
   - `supabase/migrations/001_initial_schema.sql`
   - `supabase/migrations/002_add_indexes.sql`
   - `supabase/migrations/003_seed_default_categories.sql`
   - `supabase/migrations/004_rls_policies.sql`
   - `supabase/migrations/005_auto_create_profile.sql` (creates automatic profile on signup)

## Resend Setup (Optional)

Resend is used for sending emails (password reset, notifications). To set it up:

1. Go to [resend.com](https://resend.com) and create an account
2. Create an API key
3. Add it to your `.env.local` file as `RESEND_API_KEY`

Note: The free tier includes 3,000 emails per month.

