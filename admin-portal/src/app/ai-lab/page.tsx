'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { AiRecipesTab } from '@/components/AiRecipesTab';
import { RecipeModal } from '@/components/RecipeModal';
import { DeleteModal } from '@/components/DeleteModal';
import { useToast } from '@/components/Toast';
import { useTranslation } from 'react-i18next';
import type { Recipe, Ingredient, AiRecipeDoc } from '@/lib/types';

export default function AiLabPage() {
  const { t } = useTranslation();
  const { showToast } = useToast();

  const [aiRecipes, setAiRecipes] = useState<(AiRecipeDoc & { isPromoted?: boolean; isVerified?: boolean })[]>([]);
  const [aiRecipesTotal, setAiRecipesTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [processingAiId, setProcessingAiId] = useState<string | null>(null);
  const [availableIngredients, setAvailableIngredients] = useState<Ingredient[]>([]);

  // Modal states
  const [recipeModalOpen, setRecipeModalOpen] = useState(false);
  const [editingRecipe, setEditingRecipe] = useState<Recipe | null>(null);
  const [isSavingRecipe, setIsSavingRecipe] = useState(false);

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [draftToDelete, setDraftToDelete] = useState<{ id: string; name: string } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchAiRecipes = useCallback(async () => {
    setIsLoading(true);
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
      setIsLoading(false);
    }
  }, []);

  const fetchIngredientsList = useCallback(async () => {
    try {
      const res = await fetch('/api/ingredients?limit=500');
      const data = await res.json();
      if (data.success && Array.isArray(data.data)) {
        setAvailableIngredients(data.data);
      }
    } catch (e: any) {
      console.warn('Failed to load ingredients:', e.message);
    }
  }, []);

  useEffect(() => {
    fetchAiRecipes();
    fetchIngredientsList();
  }, [fetchAiRecipes, fetchIngredientsList]);

  // Global refresh listener from shell
  useEffect(() => {
    const onRefresh = () => {
      fetchAiRecipes();
    };
    window.addEventListener('recipeon:refresh', onRefresh);
    return () => window.removeEventListener('recipeon:refresh', onRefresh);
  }, [fetchAiRecipes]);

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
        fetchAiRecipes();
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

  const handleSaveRecipe = async (recipeData: Partial<Recipe>) => {
    setIsSavingRecipe(true);
    try {
      const res = await fetch('/api/recipes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(recipeData),
      });

      const data = await res.json();
      if (data.success) {
        showToast('success', t('রেসিপি সফলভাবে সংরক্ষণ করা হয়েছে'));
        setRecipeModalOpen(false);
        setEditingRecipe(null);
        fetchAiRecipes();
      } else {
        throw new Error(t('সংরক্ষণ ব্যর্থ হয়েছে'));
      }
    } finally {
      setIsSavingRecipe(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!draftToDelete) return;
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/ai-recipes/${encodeURIComponent(draftToDelete.id)}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (data.success) {
        showToast('success', t('Deleted: {{name}}', { name: draftToDelete.name }));
        setDeleteModalOpen(false);
        setDraftToDelete(null);
        fetchAiRecipes();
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
      <AiRecipesTab
        aiRecipes={aiRecipes}
        total={aiRecipesTotal}
        onPromoteAndVerify={handlePromoteAiRecipe}
        onEditAiRecipe={handleEditAiRecipe}
        onDeleteAiRecipe={(ai) => {
          setDraftToDelete({
            id: ai.recipeId,
            name: ai.nameBn,
          });
          setDeleteModalOpen(true);
        }}
        isLoading={isLoading}
        isProcessing={processingAiId}
      />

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

      <DeleteModal
        isOpen={deleteModalOpen}
        onClose={() => {
          setDeleteModalOpen(false);
          setDraftToDelete(null);
        }}
        onConfirm={handleConfirmDelete}
        itemType="ai-recipe"
        itemName={draftToDelete?.name || ''}
        isDeleting={isDeleting}
      />
    </div>
  );
}
