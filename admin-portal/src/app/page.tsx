'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { AppSidebar } from '@/components/app-sidebar';
import { SiteHeader } from '@/components/site-header';
import { SectionCards } from '@/components/section-cards';
import { ChartAreaInteractive } from '@/components/chart-area-interactive';
import { DataTable } from '@/components/data-table';
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar';
import dashboardData from '@/app/dashboard/data.json';
import { type TabType } from '@/components/Navbar';
import { RecipesTab } from '@/components/RecipesTab';
import { AiRecipesTab } from '@/components/AiRecipesTab';
import { IngredientsTab } from '@/components/IngredientsTab';
import { RecipeModal } from '@/components/RecipeModal';
import { IngredientModal } from '@/components/IngredientModal';
import { RecipeDetailModal } from '@/components/RecipeDetailModal';
import { DeleteModal } from '@/components/DeleteModal';
import { Toast, type ToastMessage } from '@/components/Toast';
import type { Recipe, Ingredient, AiRecipeDoc, PortalStats } from '@/lib/types';
import { useTranslation } from 'react-i18next';

export default function AdminPortalPage() {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [stats, setStats] = useState<PortalStats | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Recipes State
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [recipesTotal, setRecipesTotal] = useState(0);
  const [recipesPage, setRecipesPage] = useState(1);
  const [recipesTotalPages, setRecipesTotalPages] = useState(1);
  const [recipesSearch, setRecipesSearch] = useState('');
  const [recipesSourceFilter, setRecipesSourceFilter] = useState('all');
  const [recipesVerifyFilter, setRecipesVerifyFilter] = useState('all');
  const [isLoadingRecipes, setIsLoadingRecipes] = useState(false);

  // AI Recipes Lab State
  const [aiRecipes, setAiRecipes] = useState<(AiRecipeDoc & { isPromoted?: boolean; isVerified?: boolean })[]>([]);
  const [aiRecipesTotal, setAiRecipesTotal] = useState(0);
  const [isLoadingAi, setIsLoadingAi] = useState(false);
  const [processingAiId, setProcessingAiId] = useState<string | null>(null);

  // Ingredients State
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [allIngredients, setAllIngredients] = useState<Ingredient[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [ingredientsTotal, setIngredientsTotal] = useState(0);
  const [ingredientsPage, setIngredientsPage] = useState(1);
  const [ingredientsTotalPages, setIngredientsTotalPages] = useState(1);
  const [ingredientsSearch, setIngredientsSearch] = useState('');
  const [ingredientsCategory, setIngredientsCategory] = useState('all');
  const [ingredientsStapleFilter, setIngredientsStapleFilter] = useState('all');
  const [isLoadingIngredients, setIsLoadingIngredients] = useState(false);

  // Modals
  const [recipeModalOpen, setRecipeModalOpen] = useState(false);
  const [editingRecipe, setEditingRecipe] = useState<Recipe | null>(null);
  const [isSavingRecipe, setIsSavingRecipe] = useState(false);

  const [ingredientModalOpen, setIngredientModalOpen] = useState(false);
  const [editingIngredient, setEditingIngredient] = useState<Ingredient | null>(null);
  const [isSavingIngredient, setIsSavingIngredient] = useState(false);

  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [viewingRecipe, setViewingRecipe] = useState<Recipe | null>(null);

  // Delete modal state
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<{
    type: 'recipe' | 'ingredient' | 'ai-recipe';
    id: string;
    name: string;
  } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Toasts
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = (type: 'success' | 'error' | 'info', message: string) => {
    const id = Date.now().toString(36) + Math.random().toString(36).slice(2);
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Fetch Stats
  const fetchStats = useCallback(async () => {
    try {
      const res = await fetch('/api/stats');
      const data = await res.json();
      if (data.success) {
        setStats(data.stats);
      }
    } catch (e: any) {
      console.warn('Stats fetch error:', e.message);
    }
  }, []);

  // Fetch Recipes
  const fetchRecipes = useCallback(async () => {
    setIsLoadingRecipes(true);
    try {
      const params = new URLSearchParams({
        page: String(recipesPage),
        limit: '18',
        search: recipesSearch,
        sourceType: recipesSourceFilter,
        isVerified: recipesVerifyFilter,
      });
      const res = await fetch(`/api/recipes?${params.toString()}`);
      const data = await res.json();
      if (data.success) {
        setRecipes(data.data || []);
        setRecipesTotal(data.total || 0);
        setRecipesTotalPages(data.totalPages || 1);
      } else {
        addToast('error', data.error || t('রেসিপি লোড করতে সমস্যা হয়েছে'));
      }
    } catch (e: any) {
      addToast('error', e.message || t('নেটওয়ার্ক ত্রুটি'));
    } finally {
      setIsLoadingRecipes(false);
    }
  }, [recipesPage, recipesSearch, recipesSourceFilter, recipesVerifyFilter, t]);

  // Fetch AI Recipes
  const fetchAiRecipes = useCallback(async () => {
    setIsLoadingAi(true);
    try {
      const res = await fetch('/api/ai-recipes');
      const data = await res.json();
      if (data.success) {
        setAiRecipes(data.data || []);
        setAiRecipesTotal(data.total || 0);
      }
    } catch (e: any) {
      console.warn('AI recipes fetch error:', e.message);
    } finally {
      setIsLoadingAi(false);
    }
  }, []);

  // Fetch Ingredients
  const fetchIngredients = useCallback(async () => {
    setIsLoadingIngredients(true);
    try {
      const params = new URLSearchParams({
        page: String(ingredientsPage),
        limit: '30',
        search: ingredientsSearch,
        category: ingredientsCategory,
        staple: ingredientsStapleFilter,
      });
      const res = await fetch(`/api/ingredients?${params.toString()}`);
      const data = await res.json();
      if (data.success) {
        setIngredients(data.data || []);
        setCategories(data.categories || []);
        setIngredientsTotal(data.total || 0);
        setIngredientsTotalPages(data.totalPages || 1);
      } else {
        addToast('error', data.error || t('উপকরণ লোড করতে সমস্যা হয়েছে'));
      }
    } catch (e: any) {
      addToast('error', e.message || t('নেটওয়ার্ক ত্রুটি'));
    } finally {
      setIsLoadingIngredients(false);
    }
  }, [ingredientsPage, ingredientsSearch, ingredientsCategory, ingredientsStapleFilter, t]);

  // Fetch All Ingredients for Autocomplete & Reference
  const fetchAllIngredientsList = useCallback(async () => {
    try {
      const res = await fetch('/api/ingredients?limit=500');
      const data = await res.json();
      if (data.success && Array.isArray(data.data)) {
        setAllIngredients(data.data);
      }
    } catch (e: any) {
      console.warn('Failed to load all ingredients:', e.message);
    }
  }, []);

  // Initial load
  useEffect(() => {
    fetchStats();
    fetchRecipes();
    fetchAiRecipes();
    fetchIngredients();
    fetchAllIngredientsList();
  }, [fetchStats, fetchRecipes, fetchAiRecipes, fetchIngredients, fetchAllIngredientsList]);

  // Handle Refresh Button
  const handleRefresh = async () => {
    setIsRefreshing(true);
    await Promise.all([
      fetchStats(),
      fetchRecipes(),
      fetchAiRecipes(),
      fetchIngredients(),
      fetchAllIngredientsList(),
    ]);
    setIsRefreshing(false);
    addToast('info', t('ডাটা রিফ্রেশ সম্পন্ন হয়েছে'));
  };

  // Open Recipe Edit Modal with complete Single Recipe API Fetch
  const handleOpenEditRecipe = async (r: Recipe) => {
    setEditingRecipe(r);
    setRecipeModalOpen(true);

    const id = r.slug || r.id || r._id;
    if (!id) return;

    try {
      const res = await fetch(`/api/recipes/${encodeURIComponent(id)}`);
      const data = await res.json();
      if (data.success && (data.recipe || data.data)) {
        setEditingRecipe(data.recipe || data.data);
      }
    } catch (err: any) {
      console.warn('Failed to fetch full recipe details:', err.message);
    }
  };

  // Open Recipe Detail Modal with complete Single Recipe API Fetch
  const handleOpenDetailModal = async (r: Recipe) => {
    setViewingRecipe(r);
    setDetailModalOpen(true);

    const id = r.slug || r.id || r._id;
    if (!id) return;

    try {
      const res = await fetch(`/api/recipes/${encodeURIComponent(id)}`);
      const data = await res.json();
      if (data.success && (data.recipe || data.data)) {
        setViewingRecipe(data.recipe || data.data);
      }
    } catch (err: any) {
      console.warn('Failed to fetch full recipe details for detail modal:', err.message);
    }
  };

  // Recipe 1-Click Verification Toggle
  const handleToggleRecipeVerify = async (recipe: Recipe) => {
    const id = recipe.slug || recipe.id || recipe._id;
    if (!id) return;

    try {
      const res = await fetch(`/api/recipes/${encodeURIComponent(id)}/verify`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isVerified: !recipe.isVerified }),
      });
      const data = await res.json();
      if (data.success) {
        addToast(
          'success',
          data.isVerified ? t('Recipe verified: {{name}}', { name: recipe.nameBn }) : t('Recipe pending: {{name}}', { name: recipe.nameBn })
        );
        // Optimistic update
        setRecipes((prev) =>
          prev.map((r) =>
            (r.slug || r.id || r._id) === id ? { ...r, isVerified: data.isVerified } : r
          )
        );
        if (viewingRecipe && (viewingRecipe.slug || viewingRecipe.id || viewingRecipe._id) === id) {
          setViewingRecipe({ ...viewingRecipe, isVerified: data.isVerified });
        }
        fetchStats();
      } else {
        addToast('error', data.error || t('ভেরিফিকেশন ব্যর্থ হয়েছে'));
      }
    } catch (e: any) {
      addToast('error', e.message || t('নেটওয়ার্ক ত্রুটি'));
    }
  };

  // Save / Update Recipe
  const handleSaveRecipe = async (recipeData: Partial<Recipe>) => {
    setIsSavingRecipe(true);
    try {
      const isEditing = Boolean(editingRecipe);
      const id = editingRecipe ? editingRecipe.slug || editingRecipe.id || editingRecipe._id : null;
      const url = isEditing ? `/api/recipes/${encodeURIComponent(id!)}` : '/api/recipes';
      const method = isEditing ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(recipeData),
      });

      const data = await res.json();
      if (data.success) {
        addToast('success', t('রেসিপি সফলভাবে সংরক্ষণ করা হয়েছে'));
        setRecipeModalOpen(false);
        setEditingRecipe(null);
        fetchRecipes();
        fetchStats();
      } else {
        throw new Error(t('সংরক্ষণ ব্যর্থ হয়েছে'));
      }
    } finally {
      setIsSavingRecipe(false);
    }
  };

  // Promote & Verify AI Recipe
  const handlePromoteAiRecipe = async (aiRecipe: AiRecipeDoc) => {
    setProcessingAiId(aiRecipe.recipeId);
    try {
      const res = await fetch(`/api/ai-recipes/${encodeURIComponent(aiRecipe.recipeId)}/promote`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(aiRecipe),
      });
      const data = await res.json();
      if (data.success) {
        addToast('success', t('AI recipe published: {{name}}', { name: aiRecipe.nameBn }));
        fetchAiRecipes();
        fetchRecipes();
        fetchStats();
      } else {
        addToast('error', data.error || t('পাবলিশ করতে ব্যর্থ হয়েছে'));
      }
    } catch (e: any) {
      addToast('error', e.message || t('নেটওয়ার্ক ত্রুটি'));
    } finally {
      setProcessingAiId(null);
    }
  };

  // Edit AI Recipe before publishing
  const handleEditAiRecipe = (aiRecipe: AiRecipeDoc) => {
    const formatted: Recipe = {
      slug: aiRecipe.recipeId,
      id: aiRecipe.recipeId,
      nameBn: aiRecipe.nameBn,
      nameEn: aiRecipe.nameEn || '',
      emoji: '✨',
      descriptionBn: aiRecipe.descriptionBn || '',
      cookTimeMin: aiRecipe.cookTimeMin || 30,
      servings: aiRecipe.servings || 2,
      difficulty: aiRecipe.difficulty || 'easy',
      sourceType: 'ai',
      isVerified: true,
      image: (aiRecipe as any).image || '',
      coverImages: (aiRecipe as any).image ? [(aiRecipe as any).image] : [],
      ingredients: (aiRecipe.ingredients || []).map((i) => ({
        nameBn: i.nameBn,
        qtyBn: i.qtyBn,
        optional: Boolean(i.optional),
        status: i.status,
      })),
      stepsBn: aiRecipe.stepsBn || [],
      tipsBn: aiRecipe.tipsBn || '',
      videoUrl: aiRecipe.videoUrl || '',
    };
    setEditingRecipe(formatted);
    setRecipeModalOpen(true);
  };

  // Save / Update Ingredient
  const handleSaveIngredient = async (ingredientData: Partial<Ingredient>) => {
    setIsSavingIngredient(true);
    try {
      const isEditing = Boolean(editingIngredient);
      const id = editingIngredient ? editingIngredient.slug || editingIngredient.id || editingIngredient._id : null;
      const url = isEditing ? `/api/ingredients/${encodeURIComponent(id!)}` : '/api/ingredients';
      const method = isEditing ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(ingredientData),
      });

      const data = await res.json();
      if (data.success) {
        addToast('success', t('উপকরণ সফলভাবে সংরক্ষণ করা হয়েছে'));
        setIngredientModalOpen(false);
        setEditingIngredient(null);
        fetchIngredients();
        fetchStats();
      } else {
        throw new Error(t('উপকরণ সংরক্ষণ ব্যর্থ হয়েছে'));
      }
    } finally {
      setIsSavingIngredient(false);
    }
  };

  // Trigger Delete confirmation
  const handleOpenDelete = (type: 'recipe' | 'ingredient' | 'ai-recipe', id: string, name: string) => {
    setItemToDelete({ type, id, name });
    setDeleteModalOpen(true);
  };

  // Execute Confirmed Delete
  const handleConfirmDelete = async () => {
    if (!itemToDelete) return;
    setIsDeleting(true);

    try {
      let url = '';
      if (itemToDelete.type === 'recipe') {
        url = `/api/recipes/${encodeURIComponent(itemToDelete.id)}`;
      } else if (itemToDelete.type === 'ingredient') {
        url = `/api/ingredients/${encodeURIComponent(itemToDelete.id)}`;
      } else if (itemToDelete.type === 'ai-recipe') {
        url = `/api/ai-recipes/${encodeURIComponent(itemToDelete.id)}`;
      }

      const res = await fetch(url, { method: 'DELETE' });
      const data = await res.json();

      if (data.success) {
        addToast('success', t('Deleted: {{name}}', { name: itemToDelete.name }));
        setDeleteModalOpen(false);
        setItemToDelete(null);

        if (itemToDelete.type === 'recipe') fetchRecipes();
        if (itemToDelete.type === 'ingredient') fetchIngredients();
        if (itemToDelete.type === 'ai-recipe') fetchAiRecipes();
        fetchStats();
      } else {
        addToast('error', data.error || t('ডিলিট করতে ব্যর্থ হয়েছে'));
      }
    } catch (e: any) {
      addToast('error', e.message || t('ডিলিট অপারেশনে ত্রুটি'));
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <SidebarProvider
      style={
        {
          "--sidebar-width": "calc(var(--spacing) * 64)",
          "--header-height": "calc(var(--spacing) * 14)",
        } as React.CSSProperties
      }
    >
      <AppSidebar
        variant="inset"
        activeTab={activeTab}
        onTabChange={setActiveTab}
        aiDraftsCount={stats?.aiDraftsCount || 0}
        onRefresh={handleRefresh}
        isRefreshing={isRefreshing}
      />
      <SidebarInset>
        <SiteHeader
          activeTab={activeTab}
          onTabChange={setActiveTab}
          onRefresh={handleRefresh}
          isRefreshing={isRefreshing}
        />
        <div className="flex flex-1 flex-col">
          <div className="@container/main flex flex-1 flex-col gap-2">
            {activeTab === 'overview' && (
              <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
                <SectionCards stats={stats} />
                <div className="px-4 lg:px-6">
                  <ChartAreaInteractive />
                </div>
                <div className="px-4 lg:px-6">
                  <div className="mb-3 flex items-center justify-between">
                    <div>
                      <h3 className="text-base font-semibold text-foreground">{t('সর্বশেষ রেসিপিসমূহ')}</h3>
                      <p className="text-xs text-muted-foreground">
                        {t('ডাটাবেসের সাম্প্রতিক রেসিপি ও ভেরিফিকেশন স্থিতি')}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab('recipes')}
                      className="text-xs font-semibold text-primary hover:underline cursor-pointer"
                    >
                      {t('সব রেসিপি দেখুন &rarr;')}
                    </button>
                  </div>
                  <DataTable data={dashboardData} />
                </div>
              </div>
            )}

            {activeTab === 'recipes' && (
              <div className="p-4 lg:p-6">
                <RecipesTab
                  recipes={recipes}
                  total={recipesTotal}
                  page={recipesPage}
                  totalPages={recipesTotalPages}
                  onPageChange={setRecipesPage}
                  search={recipesSearch}
                  onSearchChange={setRecipesSearch}
                  sourceFilter={recipesSourceFilter}
                  onSourceFilterChange={setRecipesSourceFilter}
                  verifyFilter={recipesVerifyFilter}
                  onVerifyFilterChange={setRecipesVerifyFilter}
                  onToggleVerify={handleToggleRecipeVerify}
                  onOpenCreateModal={() => {
                    setEditingRecipe(null);
                    setRecipeModalOpen(true);
                  }}
                  onOpenEditModal={handleOpenEditRecipe}
                  onOpenDetailModal={handleOpenDetailModal}
                  onOpenDeleteModal={(r) =>
                    handleOpenDelete('recipe', r.slug || r.id || r._id || '', r.nameBn)
                  }
                  isLoading={isLoadingRecipes}
                />
              </div>
            )}

            {activeTab === 'ai-lab' && (
              <div className="p-4 lg:p-6">
                <AiRecipesTab
                  aiRecipes={aiRecipes}
                  total={aiRecipesTotal}
                  onPromoteAndVerify={handlePromoteAiRecipe}
                  onEditAiRecipe={handleEditAiRecipe}
                  onDeleteAiRecipe={(ai) =>
                    handleOpenDelete('ai-recipe', ai.recipeId, ai.nameBn)
                  }
                  isLoading={isLoadingAi}
                  isProcessing={processingAiId}
                />
              </div>
            )}

            {activeTab === 'ingredients' && (
              <div className="p-4 lg:p-6">
                <IngredientsTab
                  ingredients={ingredients}
                  categories={categories}
                  total={ingredientsTotal}
                  page={ingredientsPage}
                  totalPages={ingredientsTotalPages}
                  onPageChange={setIngredientsPage}
                  search={ingredientsSearch}
                  onSearchChange={setIngredientsSearch}
                  selectedCategory={ingredientsCategory}
                  onCategoryChange={setIngredientsCategory}
                  stapleFilter={ingredientsStapleFilter}
                  onStapleFilterChange={setIngredientsStapleFilter}
                  onOpenCreateModal={() => {
                    setEditingIngredient(null);
                    setIngredientModalOpen(true);
                  }}
                  onOpenEditModal={(ing) => {
                    setEditingIngredient(ing);
                    setIngredientModalOpen(true);
                  }}
                  onOpenDeleteModal={(ing) =>
                    handleOpenDelete('ingredient', ing.slug || ing.id || ing._id || '', ing.nameBn)
                  }
                  isLoading={isLoadingIngredients}
                />
              </div>
            )}
          </div>
        </div>
      </SidebarInset>

      {/* Modals */}
      <RecipeModal
        isOpen={recipeModalOpen}
        onClose={() => {
          setRecipeModalOpen(false);
          setEditingRecipe(null);
        }}
        onSave={handleSaveRecipe}
        initialRecipe={editingRecipe}
        availableIngredients={allIngredients.length > 0 ? allIngredients : ingredients}
        isSaving={isSavingRecipe}
      />

      <IngredientModal
        isOpen={ingredientModalOpen}
        onClose={() => {
          setIngredientModalOpen(false);
          setEditingIngredient(null);
        }}
        onSave={handleSaveIngredient}
        initialIngredient={editingIngredient}
        categories={categories}
        isSaving={isSavingIngredient}
      />

      <RecipeDetailModal
        recipe={viewingRecipe}
        isOpen={detailModalOpen}
        onClose={() => {
          setDetailModalOpen(false);
          setViewingRecipe(null);
        }}
        onEdit={(r) => {
          setDetailModalOpen(false);
          handleOpenEditRecipe(r);
        }}
        onDelete={(r) =>
          handleOpenDelete('recipe', r.slug || r.id || r._id || '', r.nameBn)
        }
        onToggleVerify={handleToggleRecipeVerify}
      />

      <DeleteModal
        isOpen={deleteModalOpen}
        onClose={() => {
          setDeleteModalOpen(false);
          setItemToDelete(null);
        }}
        onConfirm={handleConfirmDelete}
        title={
          itemToDelete?.type === 'recipe'
            ? t("রেসিপি ডিলিট করুন")
            : itemToDelete?.type === 'ingredient'
            ? t("উপকরণ ডিলিট করুন")
            : t("AI রেসিপি ড্রাফট ডিলিট করুন")
        }
        itemName={itemToDelete?.name || ''}
        itemType={
          itemToDelete?.type === 'recipe'
            ? t("রেসিপি")
            : itemToDelete?.type === 'ingredient'
            ? t("উপকরণ")
            : t("AI ড্রাফট")
        }
        isDeleting={isDeleting}
      />

      {/* Toast Notifications */}
      <Toast toasts={toasts} onRemove={removeToast} />
    </SidebarProvider>
  );
}
