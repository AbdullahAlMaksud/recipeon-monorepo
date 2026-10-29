'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { RecipesTab } from '@/components/RecipesTab';
import { RecipeModal } from '@/components/RecipeModal';
import { RecipeDetailModal } from '@/components/RecipeDetailModal';
import { DeleteModal } from '@/components/DeleteModal';
import { useToast } from '@/components/Toast';
import { useTranslation } from 'react-i18next';
import type { Recipe, Ingredient } from '@/lib/types';

export default function RecipesPage() {
  const { t } = useTranslation();
  const { showToast } = useToast();

  // State
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [recipesTotal, setRecipesTotal] = useState(0);
  const [recipesPage, setRecipesPage] = useState(1);
  const [recipesTotalPages, setRecipesTotalPages] = useState(1);
  const [recipesSearch, setRecipesSearch] = useState('');
  const [recipesSourceFilter, setRecipesSourceFilter] = useState('all');
  const [recipesVerifyFilter, setRecipesVerifyFilter] = useState('all');
  const [isLoading, setIsLoading] = useState(false);
  const [availableIngredients, setAvailableIngredients] = useState<Ingredient[]>([]);

  // Modals State
  const [recipeModalOpen, setRecipeModalOpen] = useState(false);
  const [editingRecipe, setEditingRecipe] = useState<Recipe | null>(null);
  const [isSavingRecipe, setIsSavingRecipe] = useState(false);

  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [viewingRecipe, setViewingRecipe] = useState<Recipe | null>(null);

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [recipeToDelete, setRecipeToDelete] = useState<{ id: string; name: string } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Fetch Recipes
  const fetchRecipes = useCallback(async () => {
    setIsLoading(true);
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
        showToast('error', data.error || t('রেসিপি লোড করতে সমস্যা হয়েছে'));
      }
    } catch (e: any) {
      showToast('error', e.message || t('নেটওয়ার্ক ত্রুটি'));
    } finally {
      setIsLoading(false);
    }
  }, [recipesPage, recipesSearch, recipesSourceFilter, recipesVerifyFilter, t, showToast]);

  // Fetch Ingredients for Recipe autocomplete
  const fetchIngredientsList = useCallback(async () => {
    try {
      const res = await fetch('/api/ingredients?limit=500');
      const data = await res.json();
      if (data.success && Array.isArray(data.data)) {
        setAvailableIngredients(data.data);
      }
    } catch (e: any) {
      console.warn('Failed to load ingredients for autocomplete:', e.message);
    }
  }, []);

  useEffect(() => {
    fetchRecipes();
  }, [fetchRecipes]);

  useEffect(() => {
    fetchIngredientsList();
  }, [fetchIngredientsList]);

  // Global refresh listener from shell
  useEffect(() => {
    const onRefresh = () => {
      fetchRecipes();
      fetchIngredientsList();
    };
    window.addEventListener('recipeon:refresh', onRefresh);
    return () => window.removeEventListener('recipeon:refresh', onRefresh);
  }, [fetchRecipes, fetchIngredientsList]);

  // Handlers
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
      console.warn('Failed to fetch full recipe details for detail modal:', err.message);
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
        fetchRecipes();
      } else {
        throw new Error(t('সংরক্ষণ ব্যর্থ হয়েছে'));
      }
    } finally {
      setIsSavingRecipe(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!recipeToDelete) return;
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/recipes/${encodeURIComponent(recipeToDelete.id)}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (data.success) {
        showToast('success', t('Deleted: {{name}}', { name: recipeToDelete.name }));
        setDeleteModalOpen(false);
        setRecipeToDelete(null);
        fetchRecipes();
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
        onOpenDeleteModal={(r) => {
          setRecipeToDelete({
            id: r.slug || r.id || r._id || '',
            name: r.nameBn,
          });
          setDeleteModalOpen(true);
        }}
        isLoading={isLoading}
      />

      {/* Modals */}
      <RecipeModal
        isOpen={recipeModalOpen}
        onClose={() => {
          setRecipeModalOpen(false);
          setEditingRecipe(null);
        }}
        onSave={handleSaveRecipe}
        initialRecipe={editingRecipe}
        availableIngredients={availableIngredients}
        isSaving={isSavingRecipe}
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
          setRecipeToDelete({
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
          setRecipeToDelete(null);
        }}
        onConfirm={handleConfirmDelete}
        itemType="recipe"
        itemName={recipeToDelete?.name || ''}
        isDeleting={isDeleting}
      />
    </div>
  );
}
