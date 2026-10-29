'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { SectionCards } from '@/components/section-cards';
import { OverviewWidgets } from '@/components/OverviewWidgets';
import { RecipeModal } from '@/components/RecipeModal';
import { IngredientModal } from '@/components/IngredientModal';
import { RecipeDetailModal } from '@/components/RecipeDetailModal';
import { DeleteModal } from '@/components/DeleteModal';
import { useToast } from '@/components/Toast';
import { useTranslation } from 'react-i18next';
import type { Recipe, Ingredient, AiRecipeDoc, PortalStats } from '@/lib/types';

export default function OverviewPage() {
  const { t } = useTranslation();
  const { showToast } = useToast();

  const [stats, setStats] = useState<PortalStats | null>(null);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [recipesTotal, setRecipesTotal] = useState(0);
  const [isLoadingRecipes, setIsLoadingRecipes] = useState(false);

  const [aiRecipes, setAiRecipes] = useState<(AiRecipeDoc & { isPromoted?: boolean; isVerified?: boolean })[]>([]);
  const [aiRecipesTotal, setAiRecipesTotal] = useState(0);
  const [isLoadingAi, setIsLoadingAi] = useState(false);
  const [processingAiId, setProcessingAiId] = useState<string | null>(null);

  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [allIngredients, setAllIngredients] = useState<Ingredient[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [ingredientsTotal, setIngredientsTotal] = useState(0);
  const [isLoadingIngredients, setIsLoadingIngredients] = useState(false);

  // Modals state for overview quick actions
  const [recipeModalOpen, setRecipeModalOpen] = useState(false);
  const [editingRecipe, setEditingRecipe] = useState<Recipe | null>(null);
  const [isSavingRecipe, setIsSavingRecipe] = useState(false);

  const [ingredientModalOpen, setIngredientModalOpen] = useState(false);
  const [editingIngredient, setEditingIngredient] = useState<Ingredient | null>(null);
  const [isSavingIngredient, setIsSavingIngredient] = useState(false);

  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [viewingRecipe, setViewingRecipe] = useState<Recipe | null>(null);

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<{
    type: 'recipe' | 'ingredient' | 'ai-recipe';
    id: string;
    name: string;
  } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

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

  // Fetch Recent Recipes (Overview limit 6)
  const fetchRecentRecipes = useCallback(async () => {
    setIsLoadingRecipes(true);
    try {
      const res = await fetch('/api/recipes?page=1&limit=6');
      const data = await res.json();
      if (data.success) {
        setRecipes(data.data || []);
        setRecipesTotal(data.total || 0);
      }
    } catch (e: any) {
      console.warn('Recent recipes fetch error:', e.message);
    } finally {
      setIsLoadingRecipes(false);
    }
  }, []);

  // Fetch Recent AI Drafts (Overview limit 6)
  const fetchRecentAi = useCallback(async () => {
    setIsLoadingAi(true);
    try {
      const res = await fetch('/api/ai-recipes');
      const data = await res.json();
      if (data.success) {
        setAiRecipes(data.data || []);
        setAiRecipesTotal(data.total || 0);
      }
    } catch (e: any) {
      console.warn('AI drafts fetch error:', e.message);
    } finally {
      setIsLoadingAi(false);
    }
  }, []);

  // Fetch Recent Ingredients (Overview limit 12)
  const fetchRecentIngredients = useCallback(async () => {
    setIsLoadingIngredients(true);
    try {
      const res = await fetch('/api/ingredients?page=1&limit=12');
      const data = await res.json();
      if (data.success) {
        setIngredients(data.data || []);
        setCategories(data.categories || []);
        setIngredientsTotal(data.total || 0);
      }
    } catch (e: any) {
      console.warn('Recent ingredients fetch error:', e.message);
    } finally {
      setIsLoadingIngredients(false);
    }
  }, []);

  // Fetch All Ingredients for Recipe Autocomplete
  const fetchAllIngredientsList = useCallback(async () => {
    try {
      const res = await fetch('/api/ingredients?limit=500');
      const data = await res.json();
      if (data.success && Array.isArray(data.data)) {
        setAllIngredients(data.data);
      }
    } catch (e: any) {
      console.warn('All ingredients fetch error:', e.message);
    }
  }, []);

  const refreshAll = useCallback(() => {
    fetchStats();
    fetchRecentRecipes();
    fetchRecentAi();
    fetchRecentIngredients();
    fetchAllIngredientsList();
  }, [fetchStats, fetchRecentRecipes, fetchRecentAi, fetchRecentIngredients, fetchAllIngredientsList]);

  useEffect(() => {
    refreshAll();
  }, [refreshAll]);

  // Global refresh event listener
  useEffect(() => {
    window.addEventListener('recipeon:refresh', refreshAll);
    return () => window.removeEventListener('recipeon:refresh', refreshAll);
  }, [refreshAll]);

  // Modal & Action Handlers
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
        showToast(
          'success',
          data.isVerified
            ? t('Recipe verified: {{name}}', { name: recipe.nameBn })
            : t('Recipe pending: {{name}}', { name: recipe.nameBn })
        );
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
        showToast('error', data.error || t('ভেরিফিকেশন ব্যর্থ হয়েছে'));
      }
    } catch (e: any) {
      showToast('error', e.message || t('নেটওয়ার্ক ত্রুটি'));
    }
  };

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
      console.warn('Failed to fetch recipe detail:', err.message);
    }
  };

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
        showToast('success', t('রেসিপি সফলভাবে সংরক্ষণ করা হয়েছে'));
        setRecipeModalOpen(false);
        setEditingRecipe(null);
        fetchRecentRecipes();
        fetchStats();
      } else {
        throw new Error(t('সংরক্ষণ ব্যর্থ হয়েছে'));
      }
    } finally {
      setIsSavingRecipe(false);
    }
  };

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
        showToast('success', t('AI recipe published: {{name}}', { name: aiRecipe.nameBn }));
        fetchRecentAi();
        fetchRecentRecipes();
        fetchStats();
      } else {
        showToast('error', data.error || t('পাবলিশ করতে ব্যর্থ হয়েছে'));
      }
    } catch (e: any) {
      showToast('error', e.message || t('নেটওয়ার্ক ত্রুটি'));
    } finally {
      setProcessingAiId(null);
    }
  };

  const handleEditAiRecipe = (aiRecipe: AiRecipeDoc) => {
    const formatted: Recipe = {
      slug: aiRecipe.recipeId,
      id: aiRecipe.recipeId,
      nameBn: aiRecipe.nameBn,
      nameEn: aiRecipe.nameEn || '',
      emoji: '',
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
        showToast('success', t('উপকরণ সফলভাবে সংরক্ষণ করা হয়েছে'));
        setIngredientModalOpen(false);
        setEditingIngredient(null);
        fetchRecentIngredients();
        fetchStats();
      } else {
        throw new Error(t('উপকরণ সংরক্ষণ ব্যর্থ হয়েছে'));
      }
    } finally {
      setIsSavingIngredient(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!itemToDelete) return;
    setIsDeleting(true);
    try {
      const endpoint =
        itemToDelete.type === 'recipe'
          ? `/api/recipes/${encodeURIComponent(itemToDelete.id)}`
          : itemToDelete.type === 'ingredient'
          ? `/api/ingredients/${encodeURIComponent(itemToDelete.id)}`
          : `/api/ai-recipes/${encodeURIComponent(itemToDelete.id)}`;

      const res = await fetch(endpoint, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        showToast('success', t('Deleted: {{name}}', { name: itemToDelete.name }));
        setDeleteModalOpen(false);
        setItemToDelete(null);
        refreshAll();
      } else {
        showToast('error', data.error || t('ডিলিট করতে ব্যর্থ হয়েছে'));
      }
    } catch (e: any) {
      showToast('error', e.message || t('ডিলিট অপারেশনে ত্রুটি'));
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 py-4 md:py-6">
      <SectionCards stats={stats} />
      <OverviewWidgets
        recipes={recipes}
        recipesTotal={recipesTotal}
        aiRecipes={aiRecipes}
        aiRecipesTotal={aiRecipesTotal}
        ingredients={ingredients}
        ingredientsTotal={ingredientsTotal}
        isLoadingRecipes={isLoadingRecipes}
        isLoadingAi={isLoadingAi}
        isLoadingIngredients={isLoadingIngredients}
        onOpenRecipeDetail={handleOpenDetailModal}
        onOpenEditRecipe={handleOpenEditRecipe}
        onToggleRecipeVerify={handleToggleRecipeVerify}
        onPromoteAiRecipe={handlePromoteAiRecipe}
        onEditAiRecipe={handleEditAiRecipe}
        isProcessingAiId={processingAiId}
        onOpenEditIngredient={(ing) => {
          setEditingIngredient(ing);
          setIngredientModalOpen(true);
        }}
        onOpenCreateIngredient={() => {
          setEditingIngredient(null);
          setIngredientModalOpen(true);
        }}
        onOpenCreateRecipe={() => {
          setEditingRecipe(null);
          setRecipeModalOpen(true);
        }}
      />

      {/* Overview Quick Modals */}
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
        onDelete={(r) => {
          setItemToDelete({
            type: 'recipe',
            id: r.slug || r.id || r._id || '',
            name: r.nameBn,
          });
          setDeleteModalOpen(true);
        }}
        onToggleVerify={handleToggleRecipeVerify}
      />

      <DeleteModal
        isOpen={deleteModalOpen}
        onClose={() => {
          setDeleteModalOpen(false);
          setItemToDelete(null);
        }}
        onConfirm={handleConfirmDelete}
        itemType={itemToDelete?.type}
        itemName={itemToDelete?.name || ''}
        isDeleting={isDeleting}
      />
    </div>
  );
}
