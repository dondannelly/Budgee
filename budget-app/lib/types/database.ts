export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      user_profiles: {
        Row: {
          id: string
          currency: string
          pay_frequency: 'weekly' | 'biweekly' | 'monthly'
          week_start_day: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          currency?: string
          pay_frequency?: 'weekly' | 'biweekly' | 'monthly'
          week_start_day?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          currency?: string
          pay_frequency?: 'weekly' | 'biweekly' | 'monthly'
          week_start_day?: number
          created_at?: string
          updated_at?: string
        }
      }
      categories: {
        Row: {
          id: string
          user_id: string
          name: string
          color: string
          icon: string | null
          display_order: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          color?: string
          icon?: string | null
          display_order?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          color?: string
          icon?: string | null
          display_order?: number
          created_at?: string
          updated_at?: string
        }
      }
      accounts: {
        Row: {
          id: string
          user_id: string
          name: string
          type: 'checking' | 'saving' | 'visa' | 'mastercard' | 'cash' | 'other'
          account_number: string | null
          display_order: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          type: 'checking' | 'saving' | 'visa' | 'mastercard' | 'cash' | 'other'
          account_number?: string | null
          display_order?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          type?: 'checking' | 'saving' | 'visa' | 'mastercard' | 'cash' | 'other'
          account_number?: string | null
          display_order?: number
          created_at?: string
          updated_at?: string
        }
      }
      subcategories: {
        Row: {
          id: string
          category_id: string
          user_id: string
          name: string
          display_order: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          category_id: string
          user_id: string
          name: string
          display_order?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          category_id?: string
          user_id?: string
          name?: string
          display_order?: number
          created_at?: string
          updated_at?: string
        }
      }
      income_entries: {
        Row: {
          id: string
          user_id: string
          date: string
          amount: number
          source: string
          notes: string | null
          period_type: 'weekly' | 'biweekly' | 'monthly'
          account_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          date: string
          amount: number
          source: string
          notes?: string | null
          period_type?: 'weekly' | 'biweekly' | 'monthly'
          account_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          date?: string
          amount?: number
          source?: string
          notes?: string | null
          period_type?: 'weekly' | 'biweekly' | 'monthly'
          account_id?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      expense_entries: {
        Row: {
          id: string
          user_id: string
          date: string
          amount: number
          category_id: string
          subcategory_id: string | null
          merchant: string | null
          payment_method: 'cash' | 'debit' | 'credit' | null
          notes: string | null
          period_type: 'weekly' | 'biweekly' | 'monthly'
          account_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          date: string
          amount: number
          category_id: string
          subcategory_id?: string | null
          merchant?: string | null
          payment_method?: 'cash' | 'debit' | 'credit' | null
          notes?: string | null
          period_type?: 'weekly' | 'biweekly' | 'monthly'
          account_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          date?: string
          amount?: number
          category_id?: string
          subcategory_id?: string | null
          merchant?: string | null
          payment_method?: 'cash' | 'debit' | 'credit' | null
          notes?: string | null
          period_type?: 'weekly' | 'biweekly' | 'monthly'
          account_id?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      recurring_rules: {
        Row: {
          id: string
          user_id: string
          type: 'income' | 'expense'
          frequency: 'weekly' | 'biweekly' | 'monthly'
          amount: number
          source: string | null
          category_id: string | null
          subcategory_id: string | null
          merchant: string | null
          payment_method: 'cash' | 'debit' | 'credit' | null
          notes: string | null
          start_date: string
          end_date: string | null
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          type: 'income' | 'expense'
          frequency?: 'weekly' | 'biweekly' | 'monthly'
          amount: number
          source?: string | null
          category_id?: string | null
          subcategory_id?: string | null
          merchant?: string | null
          payment_method?: 'cash' | 'debit' | 'credit' | null
          notes?: string | null
          start_date: string
          end_date?: string | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          type?: 'income' | 'expense'
          frequency?: 'weekly' | 'biweekly' | 'monthly'
          amount?: number
          source?: string | null
          category_id?: string | null
          subcategory_id?: string | null
          merchant?: string | null
          payment_method?: 'cash' | 'debit' | 'credit' | null
          notes?: string | null
          start_date?: string
          end_date?: string | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      seed_default_categories: {
        Args: {
          p_user_id: string
        }
        Returns: void
      }
      get_or_create_uncategorized_category: {
        Args: {
          p_user_id: string
        }
        Returns: string
      }
    }
    Enums: {
      [_ in never]: never
    }
  }
}

