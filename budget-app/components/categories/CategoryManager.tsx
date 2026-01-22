'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import toast from 'react-hot-toast'

interface Subcategory {
  id: string
  name: string
  category_id: string
  display_order: number
}

interface Category {
  id: string
  name: string
  color: string
  icon: string | null
  display_order: number
  subcategories: Subcategory[]
}

interface CategoryManagerProps {
  initialCategories: Category[]
}

const DEFAULT_COLORS = [
  '#EF4444', // red
  '#F59E0B', // orange
  '#10B981', // green
  '#3B82F6', // blue
  '#8B5CF6', // purple
  '#EC4899', // pink
  '#06B6D4', // cyan
  '#6366F1', // indigo
  '#6B7280', // gray
]

export function CategoryManager({ initialCategories }: CategoryManagerProps) {
  const [categories, setCategories] = useState(initialCategories)
  const [editingCategory, setEditingCategory] = useState<string | null>(null)
  const [isAddingCategory, setIsAddingCategory] = useState(false)
  const [newCategoryName, setNewCategoryName] = useState('')
  const [newCategoryColor, setNewCategoryColor] = useState(DEFAULT_COLORS[0])
  const [newCategoryIcon, setNewCategoryIcon] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set())
  const [addingSubcategoryTo, setAddingSubcategoryTo] = useState<string | null>(null)
  const [editingSubcategory, setEditingSubcategory] = useState<string | null>(null)
  const [newSubcategoryName, setNewSubcategoryName] = useState('')
  const supabase = createClient()

  const toggleCategoryExpansion = (categoryId: string) => {
    setExpandedCategories((prev) => {
      const newSet = new Set(prev)
      if (newSet.has(categoryId)) {
        newSet.delete(categoryId)
      } else {
        newSet.add(categoryId)
      }
      return newSet
    })
  }

  const handleDeleteCategory = async (categoryId: string) => {
    if (!confirm('Are you sure you want to delete this category? This will also delete all subcategories.')) {
      return
    }

    const { error } = await supabase.from('categories').delete().eq('id', categoryId)

    if (error) {
      toast.error('Failed to delete category')
    } else {
      toast.success('Category deleted successfully')
      setCategories(categories.filter((c) => c.id !== categoryId))
    }
  }

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        throw new Error('Not authenticated')
      }

      if (!newCategoryName.trim()) {
        throw new Error('Category name is required')
      }

      // Get the max display_order to add new category at the end
      const maxOrder = categories.length > 0 
        ? Math.max(...categories.map(c => c.display_order)) 
        : 0

      const { data, error } = await supabase
        .from('categories')
        .insert({
          user_id: user.id,
          name: newCategoryName.trim(),
          color: newCategoryColor,
          icon: newCategoryIcon || null,
          display_order: maxOrder + 1,
        })
        .select()
        .single()

      if (error) throw error

      // Add the new category to the list
      setCategories([...categories, { ...data, subcategories: [] }])
      toast.success('Category created successfully!')
      
      // Reset form
      setNewCategoryName('')
      setNewCategoryColor(DEFAULT_COLORS[0])
      setNewCategoryIcon('')
      setIsAddingCategory(false)
    } catch (error: any) {
      toast.error(error.message || 'Failed to create category')
    } finally {
      setIsLoading(false)
    }
  }

  const handleSeedDefaultCategories = async () => {
    if (!confirm('This will create default categories if they don\'t already exist. Continue?')) {
      return
    }

    setIsLoading(true)
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        throw new Error('Not authenticated')
      }

      // Call the seed function via RPC
      const { error } = await supabase.rpc('seed_default_categories', {
        p_user_id: user.id,
      })

      if (error) throw error

      toast.success('Default categories created! Refreshing...')
      
      // Reload the page to show new categories
      window.location.reload()
    } catch (error: any) {
      toast.error(error.message || 'Failed to seed default categories')
    } finally {
      setIsLoading(false)
    }
  }

  const handleAddSubcategory = async (e: React.FormEvent, categoryId: string) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        throw new Error('Not authenticated')
      }

      if (!newSubcategoryName.trim()) {
        throw new Error('Subcategory name is required')
      }

      const category = categories.find((c) => c.id === categoryId)
      if (!category) {
        throw new Error('Category not found')
      }

      // Get the max display_order for subcategories in this category
      const maxOrder = category.subcategories.length > 0
        ? Math.max(...category.subcategories.map((s) => s.display_order))
        : 0

      const { data, error } = await supabase
        .from('subcategories')
        .insert({
          category_id: categoryId,
          user_id: user.id,
          name: newSubcategoryName.trim(),
          display_order: maxOrder + 1,
        })
        .select()
        .single()

      if (error) throw error

      // Update the category in the list
      setCategories(
        categories.map((c) =>
          c.id === categoryId
            ? { ...c, subcategories: [...c.subcategories, data] }
            : c
        )
      )

      toast.success('Subcategory created successfully!')
      setNewSubcategoryName('')
      setAddingSubcategoryTo(null)
      
      // Auto-expand the category to show the new subcategory
      setExpandedCategories((prev) => new Set(prev).add(categoryId))
    } catch (error: any) {
      toast.error(error.message || 'Failed to create subcategory')
    } finally {
      setIsLoading(false)
    }
  }

  const handleEditSubcategory = async (subcategoryId: string, categoryId: string) => {
    if (!newSubcategoryName.trim()) {
      toast.error('Subcategory name is required')
      return
    }

    setIsLoading(true)
    try {
      const { error } = await supabase
        .from('subcategories')
        .update({ name: newSubcategoryName.trim() })
        .eq('id', subcategoryId)

      if (error) throw error

      // Update the subcategory in the list
      setCategories(
        categories.map((c) =>
          c.id === categoryId
            ? {
                ...c,
                subcategories: c.subcategories.map((s) =>
                  s.id === subcategoryId ? { ...s, name: newSubcategoryName.trim() } : s
                ),
              }
            : c
        )
      )

      toast.success('Subcategory updated successfully!')
      setEditingSubcategory(null)
      setNewSubcategoryName('')
    } catch (error: any) {
      toast.error(error.message || 'Failed to update subcategory')
    } finally {
      setIsLoading(false)
    }
  }

  const handleDeleteSubcategory = async (subcategoryId: string, categoryId: string) => {
    if (!confirm('Are you sure you want to delete this subcategory?')) {
      return
    }

    setIsLoading(true)
    try {
      const { error } = await supabase
        .from('subcategories')
        .delete()
        .eq('id', subcategoryId)

      if (error) throw error

      // Remove the subcategory from the list
      setCategories(
        categories.map((c) =>
          c.id === categoryId
            ? {
                ...c,
                subcategories: c.subcategories.filter((s) => s.id !== subcategoryId),
              }
            : c
        )
      )

      toast.success('Subcategory deleted successfully!')
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete subcategory')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold text-gray-900">Categories</h2>
        <div className="flex gap-2">
          {categories.length === 0 && (
            <Button 
              variant="outline" 
              onClick={handleSeedDefaultCategories}
              isLoading={isLoading}
            >
              Create Default Categories
            </Button>
          )}
          <Button onClick={() => setIsAddingCategory(true)}>
            Add Category
          </Button>
        </div>
      </div>

      {isAddingCategory && (
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Add New Category</h3>
          <form onSubmit={handleAddCategory} className="space-y-4">
            <Input
              label="Category Name"
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              placeholder="e.g., Travel, Insurance"
              required
            />
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Color
              </label>
              <div className="flex gap-2 flex-wrap">
                {DEFAULT_COLORS.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setNewCategoryColor(color)}
                    className={`w-10 h-10 rounded-lg border-2 ${
                      newCategoryColor === color ? 'border-gray-900' : 'border-gray-300'
                    }`}
                    style={{ backgroundColor: color }}
                    aria-label={`Select color ${color}`}
                  />
                ))}
              </div>
              <input
                type="color"
                value={newCategoryColor}
                onChange={(e) => setNewCategoryColor(e.target.value)}
                className="mt-2 h-10 w-full rounded-lg border border-gray-300 cursor-pointer"
              />
            </div>
            <Input
              label="Icon (optional)"
              value={newCategoryIcon}
              onChange={(e) => setNewCategoryIcon(e.target.value)}
              placeholder="e.g., 🏠, 🚗, 🍔"
            />
            <div className="flex gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={() => {
                  setIsAddingCategory(false)
                  setNewCategoryName('')
                  setNewCategoryColor(DEFAULT_COLORS[0])
                  setNewCategoryIcon('')
                }}
              >
                Cancel
              </Button>
              <Button type="submit" className="flex-1" isLoading={isLoading}>
                Create Category
              </Button>
            </div>
          </form>
        </Card>
      )}

      {categories.map((category) => {
        const isExpanded = expandedCategories.has(category.id)
        const hasSubcategories = category.subcategories.length > 0

        return (
          <Card key={category.id} className="p-6">
            <div className="flex items-center justify-between">
              <div 
                className="flex items-center gap-3 flex-1"
              >
                <div
                  className="flex h-12 w-12 items-center justify-center rounded-lg"
                  style={{ backgroundColor: category.color }}
                >
                  <span className="text-xl">{category.icon || '📁'}</span>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{category.name}</h3>
                  {hasSubcategories && (
                    <p className="text-sm text-gray-500">
                      {category.subcategories.length} subcategor{category.subcategories.length === 1 ? 'y' : 'ies'}
                      <span className="ml-2">
                        {isExpanded ? '▼' : '▶'}
                      </span>
                    </p>
                  )}
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setEditingCategory(category.id)}
                >
                  Edit
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => handleDeleteCategory(category.id)}
                >
                  Delete
                </Button>
              </div>
            </div>
            <div className="mt-4 space-y-3">
              {isExpanded && (
                <>
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-medium text-gray-700">Subcategories:</h4>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setAddingSubcategoryTo(category.id)
                        setNewSubcategoryName('')
                      }}
                    >
                      Add Subcategory
                    </Button>
                  </div>
                  {addingSubcategoryTo === category.id && (
                    <Card className="p-4 bg-gray-50">
                      <form onSubmit={(e) => handleAddSubcategory(e, category.id)} className="space-y-3">
                        <Input
                          label="Subcategory Name"
                          value={newSubcategoryName}
                          onChange={(e) => setNewSubcategoryName(e.target.value)}
                          placeholder="e.g., Car Insurance, Home Insurance"
                          required
                          autoFocus
                        />
                        <div className="flex gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setAddingSubcategoryTo(null)
                              setNewSubcategoryName('')
                            }}
                          >
                            Cancel
                          </Button>
                          <Button type="submit" size="sm" isLoading={isLoading}>
                            Create
                          </Button>
                        </div>
                      </form>
                    </Card>
                  )}
                  <div className="flex flex-wrap gap-2">
                    {category.subcategories.map((subcat) => (
                      <div
                        key={subcat.id}
                        className="inline-flex items-center gap-2 rounded-full bg-gray-100 px-3 py-1 text-sm text-gray-700"
                      >
                        {editingSubcategory === subcat.id ? (
                          <form
                            onSubmit={(e) => {
                              e.preventDefault()
                              handleEditSubcategory(subcat.id, category.id)
                            }}
                            className="flex items-center gap-2"
                          >
                            <input
                              type="text"
                              value={newSubcategoryName}
                              onChange={(e) => setNewSubcategoryName(e.target.value)}
                              className="px-2 py-1 text-sm border border-gray-300 rounded"
                              autoFocus
                              onBlur={() => {
                                setEditingSubcategory(null)
                                setNewSubcategoryName('')
                              }}
                            />
                            <button
                              type="submit"
                              className="text-green-600 hover:text-green-700"
                              title="Save"
                            >
                              ✓
                            </button>
                          </form>
                        ) : (
                          <>
                            <span>{subcat.name}</span>
                            <button
                              onClick={() => {
                                setEditingSubcategory(subcat.id)
                                setNewSubcategoryName(subcat.name)
                              }}
                              className="text-blue-600 hover:text-blue-700"
                              title="Edit"
                            >
                              ✏️
                            </button>
                            <button
                              onClick={() => handleDeleteSubcategory(subcat.id, category.id)}
                              className="text-red-600 hover:text-red-700"
                              title="Delete"
                            >
                              ×
                            </button>
                          </>
                        )}
                      </div>
                    ))}
                  </div>
                </>
              )}
              {!isExpanded && (
                <div className="flex items-center justify-between">
                  <p className="text-sm text-gray-500">
                    {category.subcategories.length === 0
                      ? 'No subcategories yet'
                      : `${category.subcategories.length} subcategor${category.subcategories.length === 1 ? 'y' : 'ies'}`}
                  </p>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setAddingSubcategoryTo(category.id)
                        setNewSubcategoryName('')
                        setExpandedCategories((prev) => new Set(prev).add(category.id))
                      }}
                    >
                      Add Subcategory
                    </Button>
                    {category.subcategories.length > 0 && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => toggleCategoryExpansion(category.id)}
                      >
                        View Subcategories
                      </Button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </Card>
        )
      })}
      {categories.length === 0 && (
        <Card>
          <div className="text-center py-12">
            <p className="text-gray-500">No categories yet.</p>
            <p className="mt-2 text-sm text-gray-400">
              Default categories should have been created when you signed up.
            </p>
          </div>
        </Card>
      )}
    </div>
  )
}

