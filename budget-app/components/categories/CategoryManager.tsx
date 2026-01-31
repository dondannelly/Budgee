'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useIonAlert } from '@ionic/react'
import {
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonList,
  IonListHeader,
  IonItem,
  IonLabel,
  IonInput,
  IonButton,
  IonIcon,
  IonChip,
  IonNote,
  IonButtons,
} from '@ionic/react'
import { addOutline, createOutline, trashOutline, chevronDownOutline, chevronForwardOutline } from 'ionicons/icons'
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
  '#EF4444', '#F59E0B', '#10B981', '#3B82F6', '#8B5CF6', '#EC4899', '#06B6D4', '#6366F1', '#6B7280',
]

export function CategoryManager({ initialCategories }: CategoryManagerProps) {
  const [categories, setCategories] = useState(initialCategories)
  // Sync state when parent passes loaded data (e.g. after fetch completes; initial mount often has [] then updates)
  useEffect(() => {
    setCategories(initialCategories)
  }, [initialCategories])
  // #region agent log
  fetch('http://127.0.0.1:7246/ingest/a3b8e12f-fa4e-4641-9062-a4d2ebffcd24', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ location: 'CategoryManager.tsx:render', message: 'CategoryManager render', data: { initialCategoriesLength: initialCategories?.length ?? 0 }, timestamp: Date.now(), sessionId: 'debug-session', runId: 'post-fix', hypothesisId: 'D' }) }).catch(() => {})
  // #endregion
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
  const [presentAlert] = useIonAlert()
  const supabase = createClient()

  const toggleCategoryExpansion = (categoryId: string) => {
    setExpandedCategories((prev) => {
      const next = new Set(prev)
      if (next.has(categoryId)) next.delete(categoryId)
      else next.add(categoryId)
      return next
    })
  }

  const handleDeleteCategory = (categoryId: string) => {
    presentAlert({
      header: 'Delete category?',
      message: 'This will also delete all subcategories.',
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Delete',
          role: 'destructive',
          handler: async () => {
            const { error } = await supabase.from('categories').delete().eq('id', categoryId)
            if (error) {
              toast.error('Failed to delete category')
            } else {
              toast.success('Category deleted successfully')
              setCategories((c) => c.filter((x) => x.id !== categoryId))
            }
          },
        },
      ],
    })
  }

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')
      if (!newCategoryName.trim()) throw new Error('Category name is required')
      const maxOrder =
        categories.length > 0 ? Math.max(...categories.map((c) => c.display_order)) : 0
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
      setCategories((c) => [...c, { ...data, subcategories: [] }])
      toast.success('Category created successfully!')
      setNewCategoryName('')
      setNewCategoryColor(DEFAULT_COLORS[0])
      setNewCategoryIcon('')
      setIsAddingCategory(false)
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to create category')
    } finally {
      setIsLoading(false)
    }
  }

  const handleSeedDefaultCategories = () => {
    presentAlert({
      header: 'Create default categories?',
      message: "This will create default categories if they don't already exist.",
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Create',
          handler: async () => {
            setIsLoading(true)
            try {
              const {
                data: { user },
              } = await supabase.auth.getUser()
              if (!user) throw new Error('Not authenticated')
              const { error } = await supabase.rpc('seed_default_categories', { p_user_id: user.id })
              if (error) throw error
              toast.success('Default categories created! Refreshing...')
              window.location.reload()
            } catch (err: unknown) {
              toast.error(err instanceof Error ? err.message : 'Failed to seed default categories')
            } finally {
              setIsLoading(false)
            }
          },
        },
      ],
    })
  }

  const handleAddSubcategory = async (e: React.FormEvent, categoryId: string) => {
    e.preventDefault()
    setIsLoading(true)
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')
      if (!newSubcategoryName.trim()) throw new Error('Subcategory name is required')
      const category = categories.find((c) => c.id === categoryId)
      if (!category) throw new Error('Category not found')
      const maxOrder =
        category.subcategories.length > 0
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
      setCategories((c) =>
        c.map((cat) =>
          cat.id === categoryId ? { ...cat, subcategories: [...cat.subcategories, data] } : cat
        )
      )
      toast.success('Subcategory created successfully!')
      setNewSubcategoryName('')
      setAddingSubcategoryTo(null)
      setExpandedCategories((prev) => new Set(prev).add(categoryId))
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to create subcategory')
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
      setCategories((c) =>
        c.map((cat) =>
          cat.id === categoryId
            ? {
                ...cat,
                subcategories: cat.subcategories.map((s) =>
                  s.id === subcategoryId ? { ...s, name: newSubcategoryName.trim() } : s
                ),
              }
            : cat
        )
      )
      toast.success('Subcategory updated successfully!')
      setEditingSubcategory(null)
      setNewSubcategoryName('')
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to update subcategory')
    } finally {
      setIsLoading(false)
    }
  }

  const handleDeleteSubcategory = (subcategoryId: string, categoryId: string) => {
    presentAlert({
      header: 'Delete subcategory?',
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Delete',
          role: 'destructive',
          handler: async () => {
            setIsLoading(true)
            try {
              const { error } = await supabase.from('subcategories').delete().eq('id', subcategoryId)
              if (error) throw error
              setCategories((c) =>
                c.map((cat) =>
                  cat.id === categoryId
                    ? {
                        ...cat,
                        subcategories: cat.subcategories.filter((s) => s.id !== subcategoryId),
                      }
                    : cat
                )
              )
              toast.success('Subcategory deleted successfully!')
            } catch (err: unknown) {
              toast.error(err instanceof Error ? err.message : 'Failed to delete subcategory')
            } finally {
              setIsLoading(false)
            }
          },
        },
      ],
    })
  }

  return (
    <IonList lines="full" className="ion-no-margin ion-no-padding">
      <IonListHeader className="ion-padding-bottom">
        <IonLabel>
          <h2 className="ion-text-wrap">Categories</h2>
        </IonLabel>
        <IonButtons slot="end">
          {categories.length === 0 && (
            <IonButton fill="outline" onClick={handleSeedDefaultCategories} disabled={isLoading}>
              Create Default
            </IonButton>
          )}
          <IonButton onClick={() => setIsAddingCategory(true)}>
            <IonIcon icon={addOutline} slot="start" />
            Add Category
          </IonButton>
        </IonButtons>
      </IonListHeader>

      {isAddingCategory && (
        <IonCard className="ion-no-margin ion-margin-vertical">
          <IonCardHeader>
            <IonCardTitle>Add New Category</IonCardTitle>
          </IonCardHeader>
          <IonCardContent>
            <form onSubmit={handleAddCategory}>
              <IonList lines="none" className="ion-no-margin">
                <IonItem>
                  <IonLabel position="stacked">Category Name</IonLabel>
                  <IonInput
                    value={newCategoryName}
                    onIonInput={(e) => setNewCategoryName(e.detail.value ?? '')}
                    placeholder="e.g., Travel, Insurance"
                    required
                  />
                </IonItem>
                <IonItem>
                  <IonLabel position="stacked">Color</IonLabel>
                  <div slot="end" className="ion-padding-vertical">
                    {DEFAULT_COLORS.map((color) => (
                      <IonButton
                        key={color}
                        fill={newCategoryColor === color ? 'solid' : 'clear'}
                        size="small"
                        className="ion-margin-end"
                        style={{ '--background': color, '--color': newCategoryColor === color ? 'var(--ion-color-primary-contrast)' : color } as React.CSSProperties}
                        onClick={() => setNewCategoryColor(color)}
                        aria-label={`Select ${color}`}
                      >
                        {' '}
                      </IonButton>
                    ))}
                  </div>
                </IonItem>
                <IonItem>
                  <IonLabel position="stacked">Color picker</IonLabel>
                  <input
                    slot="end"
                    type="color"
                    value={newCategoryColor}
                    onChange={(e) => setNewCategoryColor(e.target.value)}
                    aria-label="Pick color"
                    className="ion-padding-start"
                    style={{ width: 48, height: 48, border: 'none', borderRadius: 8 }}
                  />
                </IonItem>
                <IonItem>
                  <IonLabel position="stacked">Icon (optional)</IonLabel>
                  <IonInput
                    value={newCategoryIcon}
                    onIonInput={(e) => setNewCategoryIcon(e.detail.value ?? '')}
                    placeholder="e.g., 🏠, 🚗, 🍔"
                  />
                </IonItem>
              </IonList>
              <IonButtons className="ion-padding-top">
                <IonButton
                  type="button"
                  fill="outline"
                  expand="block"
                  onClick={() => {
                    setIsAddingCategory(false)
                    setNewCategoryName('')
                    setNewCategoryColor(DEFAULT_COLORS[0])
                    setNewCategoryIcon('')
                  }}
                >
                  Cancel
                </IonButton>
                <IonButton type="submit" expand="block" disabled={isLoading}>
                  Create Category
                </IonButton>
              </IonButtons>
            </form>
          </IonCardContent>
        </IonCard>
      )}

      {categories.length === 0 && !isAddingCategory && (
        <IonCard className="ion-no-margin ion-margin-vertical">
          <IonCardContent className="ion-text-center ion-padding">
            <IonLabel color="medium">No categories yet.</IonLabel>
            <IonNote className="ion-padding-top">
              Default categories should have been created when you signed up.
            </IonNote>
          </IonCardContent>
        </IonCard>
      )}

      {categories.map((category) => {
        const isExpanded = expandedCategories.has(category.id)
        const hasSubcategories = category.subcategories.length > 0
        return (
          <IonCard key={category.id} className="ion-no-margin ion-margin-vertical">
            <IonCardContent className="ion-padding">
              <IonList lines="none" className="ion-no-margin">
                <IonItem
                  button={hasSubcategories}
                  onClick={() => hasSubcategories && toggleCategoryExpansion(category.id)}
                  detail={hasSubcategories}
                  detailIcon={isExpanded ? chevronDownOutline : chevronForwardOutline}
                >
                  <div
                    slot="start"
                    className="ion-margin-end"
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: 8,
                      backgroundColor: category.color,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '1.25rem',
                    }}
                  >
                    {category.icon || '📁'}
                  </div>
                  <IonLabel>
                    <h3>{category.name}</h3>
                    {hasSubcategories && (
                      <IonNote>
                        {category.subcategories.length} subcategor
                        {category.subcategories.length === 1 ? 'y' : 'ies'}
                      </IonNote>
                    )}
                  </IonLabel>
                  <IonButtons slot="end">
                    <IonButton fill="clear" size="small" onClick={(e) => { e.stopPropagation(); setEditingCategory(category.id) }} title={editingCategory === category.id ? 'Edit (coming soon)' : 'Edit'}>
                      <IonIcon icon={createOutline} />
                    </IonButton>
                    <IonButton fill="clear" size="small" color="danger" onClick={(e) => { e.stopPropagation(); handleDeleteCategory(category.id) }}>
                      <IonIcon icon={trashOutline} />
                    </IonButton>
                  </IonButtons>
                </IonItem>

                {isExpanded && (
                  <>
                    <IonItem lines="none" className="ion-padding-top">
                      <IonLabel>
                        <h4>Subcategories</h4>
                      </IonLabel>
                      <IonButton
                        slot="end"
                        size="small"
                        fill="outline"
                        onClick={() => {
                          setAddingSubcategoryTo(category.id)
                          setNewSubcategoryName('')
                        }}
                      >
                        <IonIcon icon={addOutline} slot="start" />
                        Add
                      </IonButton>
                    </IonItem>
                    {addingSubcategoryTo === category.id && (
                      <IonItem>
                        <form
                          onSubmit={(e) => handleAddSubcategory(e, category.id)}
                          style={{ display: 'flex', flexWrap: 'wrap', gap: 8, width: '100%', alignItems: 'flex-end' }}
                        >
                          <IonItem lines="none" style={{ flex: '1 1 140px' }}>
                            <IonLabel position="stacked">Name</IonLabel>
                            <IonInput
                              value={newSubcategoryName}
                              onIonInput={(e) => setNewSubcategoryName(e.detail.value ?? '')}
                              placeholder="e.g., Car Insurance"
                              required
                            />
                          </IonItem>
                          <IonButton type="button" fill="outline" size="small" onClick={() => setAddingSubcategoryTo(null)}>
                            Cancel
                          </IonButton>
                          <IonButton type="submit" size="small" disabled={isLoading}>
                            Create
                          </IonButton>
                        </form>
                      </IonItem>
                    )}
                    {category.subcategories.map((subcat) => (
                      <IonItem key={subcat.id} lines="none" className="ion-padding-start">
                        {editingSubcategory === subcat.id ? (
                          <form
                            onSubmit={(e) => {
                              e.preventDefault()
                              handleEditSubcategory(subcat.id, category.id)
                            }}
                            style={{ display: 'flex', alignItems: 'center', gap: 4, width: '100%' }}
                          >
                            <IonInput
                              value={newSubcategoryName}
                              onIonInput={(e) => setNewSubcategoryName(e.detail.value ?? '')}
                              className="ion-flex-1"
                              style={{ minWidth: 100 }}
                            />
                            <IonButton type="submit" size="small" fill="clear">
                              ✓
                            </IonButton>
                          </form>
                        ) : (
                          <>
                            <IonChip slot="start">{subcat.name}</IonChip>
                            <IonButtons slot="end">
                              <IonButton
                                size="small"
                                fill="clear"
                                onClick={() => {
                                  setEditingSubcategory(subcat.id)
                                  setNewSubcategoryName(subcat.name)
                                }}
                              >
                                <IonIcon icon={createOutline} />
                              </IonButton>
                              <IonButton
                                size="small"
                                fill="clear"
                                color="danger"
                                onClick={() => handleDeleteSubcategory(subcat.id, category.id)}
                              >
                                <IonIcon icon={trashOutline} />
                              </IonButton>
                            </IonButtons>
                          </>
                        )}
                      </IonItem>
                    ))}
                  </>
                )}
                {!isExpanded && category.subcategories.length === 0 && (
                  <IonItem lines="none" className="ion-padding-top">
                    <IonLabel color="medium">No subcategories yet</IonLabel>
                    <IonButton
                      slot="end"
                      size="small"
                      fill="outline"
                      onClick={() => {
                        setAddingSubcategoryTo(category.id)
                        setNewSubcategoryName('')
                        setExpandedCategories((prev) => new Set(prev).add(category.id))
                      }}
                    >
                      Add Subcategory
                    </IonButton>
                  </IonItem>
                )}
                {!isExpanded && hasSubcategories && (
                  <IonItem lines="none" className="ion-padding-top">
                    <IonButton
                      size="small"
                      fill="outline"
                      onClick={() => toggleCategoryExpansion(category.id)}
                    >
                      View Subcategories
                    </IonButton>
                  </IonItem>
                )}
              </IonList>
            </IonCardContent>
          </IonCard>
        )
      })}
    </IonList>
  )
}
