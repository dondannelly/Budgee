-- Indexes for performance optimization

-- User profiles
CREATE INDEX IF NOT EXISTS idx_user_profiles_user_id ON user_profiles(id);

-- Categories
CREATE INDEX IF NOT EXISTS idx_categories_user_id ON categories(user_id);
CREATE INDEX IF NOT EXISTS idx_categories_display_order ON categories(user_id, display_order);

-- Subcategories
CREATE INDEX IF NOT EXISTS idx_subcategories_category_id ON subcategories(category_id);
CREATE INDEX IF NOT EXISTS idx_subcategories_user_id ON subcategories(user_id);
CREATE INDEX IF NOT EXISTS idx_subcategories_display_order ON subcategories(category_id, display_order);

-- Income entries
CREATE INDEX IF NOT EXISTS idx_income_entries_user_id ON income_entries(user_id);
CREATE INDEX IF NOT EXISTS idx_income_entries_date ON income_entries(user_id, date DESC);
CREATE INDEX IF NOT EXISTS idx_income_entries_period_type ON income_entries(user_id, period_type, date DESC);

-- Expense entries
CREATE INDEX IF NOT EXISTS idx_expense_entries_user_id ON expense_entries(user_id);
CREATE INDEX IF NOT EXISTS idx_expense_entries_date ON expense_entries(user_id, date DESC);
CREATE INDEX IF NOT EXISTS idx_expense_entries_category_id ON expense_entries(category_id);
CREATE INDEX IF NOT EXISTS idx_expense_entries_period_type ON expense_entries(user_id, period_type, date DESC);
CREATE INDEX IF NOT EXISTS idx_expense_entries_merchant ON expense_entries(user_id, merchant) WHERE merchant IS NOT NULL;

-- Recurring rules
CREATE INDEX IF NOT EXISTS idx_recurring_rules_user_id ON recurring_rules(user_id);
CREATE INDEX IF NOT EXISTS idx_recurring_rules_active ON recurring_rules(user_id, is_active) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_recurring_rules_type ON recurring_rules(user_id, type);

