'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { IngredientsTab } from '@/components/IngredientsTab';
import { IngredientModal } from '@/components/IngredientModal';
import { DeleteModal } from '@/components/DeleteModal';
import { useToast } from '@/components/Toast';
import { useTranslation } from 'react-i18next';
import type { Ingredient } from '@/lib/types';

export default function IngredientsPage() {
  const { t } = useTranslation();
  const { showToast } = useToast();

  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [ingredientsTotal, setIngredientsTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [stapleFilter, setStapleFilter] = useState('all');
  const [isLoading, setIsLoading] = useState(false);

  // Modals State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingIngredient, setEditingIngredient] = useState<Ingredient | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [ingredientToDelete, setIngredientToDelete] = useState<{ id: string; name: string } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchIngredients = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: '30',
        search,
        category,
        staple: stapleFilter,
      });
      const res = await fetch(`/api/ingredients?${params.toString()}`);
      const data = await res.json();
      if (data.success) {
        setIngredients(data.data || []);
        setCategories(data.categories || []);
        setIngredientsTotal(data.total || 0);
        setTotalPages(data.totalPages || 1);
      } else {
        showToast('error', data.error || t('উপকরণ লোড করতে সমস্যা হয়েছে'));
      }
    } catch (e: any) {
      showToast('error', e.message || t('নেটওয়ার্ক ত্রুটি'));
    } finally {
      setIsLoading(false);
    }
  }, [page, search, category, stapleFilter, t, showToast]);

  useEffect(() => {
    fetchIngredients();
  }, [fetchIngredients]);

  // Global refresh listener from shell
  useEffect(() => {
    const onRefresh = () => {
      fetchIngredients();
    };
    window.addEventListener('recipeon:refresh', onRefresh);
    return () => window.removeEventListener('recipeon:refresh', onRefresh);
  }, [fetchIngredients]);

  const handleSaveIngredient = async (ingredientData: Partial<Ingredient>) => {
    setIsSaving(true);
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
        setModalOpen(false);
        setEditingIngredient(null);
        fetchIngredients();
      } else {
        throw new Error(t('উপকরণ সংরক্ষণ ব্যর্থ হয়েছে'));
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!ingredientToDelete) return;
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/ingredients/${encodeURIComponent(ingredientToDelete.id)}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (data.success) {
        showToast('success', t('Deleted: {{name}}', { name: ingredientToDelete.name }));
        setDeleteModalOpen(false);
        setIngredientToDelete(null);
        fetchIngredients();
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
      <IngredientsTab
        ingredients={ingredients}
        categories={categories}
        total={ingredientsTotal}
        page={page}
        totalPages={totalPages}
        onPageChange={setPage}
        search={search}
        onSearchChange={setSearch}
        selectedCategory={category}
        onCategoryChange={setCategory}
        stapleFilter={stapleFilter}
        onStapleFilterChange={setStapleFilter}
        onOpenCreateModal={() => {
          setEditingIngredient(null);
          setModalOpen(true);
        }}
        onOpenEditModal={(ing) => {
          setEditingIngredient(ing);
          setModalOpen(true);
        }}
        onOpenDeleteModal={(ing) => {
          setIngredientToDelete({
            id: ing.slug || ing.id || ing._id || '',
            name: ing.nameBn,
          });
          setDeleteModalOpen(true);
        }}
        isLoading={isLoading}
      />

      <IngredientModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingIngredient(null);
        }}
        onSave={handleSaveIngredient}
        initialIngredient={editingIngredient}
        categories={categories}
        isSaving={isSaving}
      />

      <DeleteModal
        isOpen={deleteModalOpen}
        onClose={() => {
          setDeleteModalOpen(false);
          setIngredientToDelete(null);
        }}
        onConfirm={handleConfirmDelete}
        itemType="ingredient"
        itemName={ingredientToDelete?.name || ''}
        isDeleting={isDeleting}
      />
    </div>
  );
}
