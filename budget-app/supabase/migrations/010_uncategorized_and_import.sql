-- Add Uncategorized category to default seed and provide helper for import
-- 1. Replace seed_default_categories to insert Uncategorized first (display_order 0)
-- 2. Add function to get or create Uncategorized for a user (for imports)

CREATE OR REPLACE FUNCTION seed_default_categories(p_user_id UUID)
RETURNS void AS $$
DECLARE
  v_category_id UUID;
BEGIN
  -- Uncategorized (for imports and uncategorized expenses)
  INSERT INTO categories (user_id, name, color, icon, display_order)
  VALUES (p_user_id, 'Uncategorized', '#9CA3AF', 'help-circle', 0);

  -- Housing
  INSERT INTO categories (user_id, name, color, icon, display_order)
  VALUES (p_user_id, 'Housing', '#EF4444', 'home', 1)
  RETURNING id INTO v_category_id;
  
  INSERT INTO subcategories (category_id, user_id, name, display_order)
  VALUES
    (v_category_id, p_user_id, 'Rent/Mortgage', 1),
    (v_category_id, p_user_id, 'Utilities', 2),
    (v_category_id, p_user_id, 'Maintenance', 3),
    (v_category_id, p_user_id, 'Insurance', 4);

  -- Transportation
  INSERT INTO categories (user_id, name, color, icon, display_order)
  VALUES (p_user_id, 'Transportation', '#F59E0B', 'car', 2)
  RETURNING id INTO v_category_id;
  
  INSERT INTO subcategories (category_id, user_id, name, display_order)
  VALUES
    (v_category_id, p_user_id, 'Gas', 1),
    (v_category_id, p_user_id, 'Public Transit', 2),
    (v_category_id, p_user_id, 'Parking', 3),
    (v_category_id, p_user_id, 'Maintenance', 4),
    (v_category_id, p_user_id, 'Insurance', 5);

  -- Food
  INSERT INTO categories (user_id, name, color, icon, display_order)
  VALUES (p_user_id, 'Food', '#10B981', 'utensils', 3)
  RETURNING id INTO v_category_id;
  
  INSERT INTO subcategories (category_id, user_id, name, display_order)
  VALUES
    (v_category_id, p_user_id, 'Groceries', 1),
    (v_category_id, p_user_id, 'Restaurants', 2),
    (v_category_id, p_user_id, 'Coffee/Tea', 3),
    (v_category_id, p_user_id, 'Alcohol', 4);

  -- Healthcare
  INSERT INTO categories (user_id, name, color, icon, display_order)
  VALUES (p_user_id, 'Healthcare', '#3B82F6', 'heart', 4)
  RETURNING id INTO v_category_id;
  
  INSERT INTO subcategories (category_id, user_id, name, display_order)
  VALUES
    (v_category_id, p_user_id, 'Doctor Visits', 1),
    (v_category_id, p_user_id, 'Medications', 2),
    (v_category_id, p_user_id, 'Insurance', 3),
    (v_category_id, p_user_id, 'Dental', 4);

  -- Entertainment
  INSERT INTO categories (user_id, name, color, icon, display_order)
  VALUES (p_user_id, 'Entertainment', '#8B5CF6', 'film', 5)
  RETURNING id INTO v_category_id;
  
  INSERT INTO subcategories (category_id, user_id, name, display_order)
  VALUES
    (v_category_id, p_user_id, 'Movies', 1),
    (v_category_id, p_user_id, 'Streaming Services', 2),
    (v_category_id, p_user_id, 'Events', 3),
    (v_category_id, p_user_id, 'Hobbies', 4);

  -- Shopping
  INSERT INTO categories (user_id, name, color, icon, display_order)
  VALUES (p_user_id, 'Shopping', '#EC4899', 'shopping-bag', 6)
  RETURNING id INTO v_category_id;
  
  INSERT INTO subcategories (category_id, user_id, name, display_order)
  VALUES
    (v_category_id, p_user_id, 'Clothing', 1),
    (v_category_id, p_user_id, 'Electronics', 2),
    (v_category_id, p_user_id, 'Household Items', 3),
    (v_category_id, p_user_id, 'Other', 4);

  -- Personal Care
  INSERT INTO categories (user_id, name, color, icon, display_order)
  VALUES (p_user_id, 'Personal Care', '#06B6D4', 'user', 7)
  RETURNING id INTO v_category_id;
  
  INSERT INTO subcategories (category_id, user_id, name, display_order)
  VALUES
    (v_category_id, p_user_id, 'Haircut', 1),
    (v_category_id, p_user_id, 'Skincare', 2),
    (v_category_id, p_user_id, 'Gym', 3),
    (v_category_id, p_user_id, 'Other', 4);

  -- Education
  INSERT INTO categories (user_id, name, color, icon, display_order)
  VALUES (p_user_id, 'Education', '#6366F1', 'book', 8)
  RETURNING id INTO v_category_id;
  
  INSERT INTO subcategories (category_id, user_id, name, display_order)
  VALUES
    (v_category_id, p_user_id, 'Tuition', 1),
    (v_category_id, p_user_id, 'Books', 2),
    (v_category_id, p_user_id, 'Courses', 3),
    (v_category_id, p_user_id, 'Supplies', 4);

  -- Miscellaneous
  INSERT INTO categories (user_id, name, color, icon, display_order)
  VALUES (p_user_id, 'Miscellaneous', '#6B7280', 'more-horizontal', 9)
  RETURNING id INTO v_category_id;
  
  INSERT INTO subcategories (category_id, user_id, name, display_order)
  VALUES
    (v_category_id, p_user_id, 'Other', 1);
END;
$$ LANGUAGE plpgsql;

-- Get or create Uncategorized category for a user (for imports)
CREATE OR REPLACE FUNCTION get_or_create_uncategorized_category(p_user_id UUID)
RETURNS UUID AS $$
DECLARE
  v_category_id UUID;
BEGIN
  SELECT id INTO v_category_id
  FROM categories
  WHERE user_id = p_user_id AND LOWER(TRIM(name)) = 'uncategorized'
  LIMIT 1;
  
  IF v_category_id IS NULL THEN
    INSERT INTO categories (user_id, name, color, icon, display_order)
    VALUES (p_user_id, 'Uncategorized', '#9CA3AF', 'help-circle', 0)
    RETURNING id INTO v_category_id;
  END IF;
  
  RETURN v_category_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
