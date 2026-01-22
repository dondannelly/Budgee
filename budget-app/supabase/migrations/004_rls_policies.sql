-- Enable Row Level Security on all tables
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE subcategories ENABLE ROW LEVEL SECURITY;
ALTER TABLE income_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE expense_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE recurring_rules ENABLE ROW LEVEL SECURITY;

-- User profiles policies
CREATE POLICY "Users can view their own profile"
  ON user_profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can insert their own profile"
  ON user_profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
  ON user_profiles FOR UPDATE
  USING (auth.uid() = id);

-- Categories policies
CREATE POLICY "Users can view their own categories"
  ON categories FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own categories"
  ON categories FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own categories"
  ON categories FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own categories"
  ON categories FOR DELETE
  USING (auth.uid() = user_id);

-- Subcategories policies
CREATE POLICY "Users can view their own subcategories"
  ON subcategories FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own subcategories"
  ON subcategories FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own subcategories"
  ON subcategories FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own subcategories"
  ON subcategories FOR DELETE
  USING (auth.uid() = user_id);

-- Income entries policies
CREATE POLICY "Users can view their own income entries"
  ON income_entries FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own income entries"
  ON income_entries FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own income entries"
  ON income_entries FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own income entries"
  ON income_entries FOR DELETE
  USING (auth.uid() = user_id);

-- Expense entries policies
CREATE POLICY "Users can view their own expense entries"
  ON expense_entries FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own expense entries"
  ON expense_entries FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own expense entries"
  ON expense_entries FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own expense entries"
  ON expense_entries FOR DELETE
  USING (auth.uid() = user_id);

-- Recurring rules policies
CREATE POLICY "Users can view their own recurring rules"
  ON recurring_rules FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own recurring rules"
  ON recurring_rules FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own recurring rules"
  ON recurring_rules FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own recurring rules"
  ON recurring_rules FOR DELETE
  USING (auth.uid() = user_id);

