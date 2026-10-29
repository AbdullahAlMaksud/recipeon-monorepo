'use client';

import { useTranslation } from 'react-i18next';
import React, { useState, useEffect } from 'react';
import { X, Carrot, Star } from 'lucide-react';
import type { Ingredient } from '@/lib/types';
import { ImageUploader } from './ImageUploader';

interface IngredientModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (ingredient: Partial<Ingredient>) => Promise<void>;
  initialIngredient?: Ingredient | null;
  categories: string[];
  isSaving: boolean;
}

export const IngredientModal: React.FC<IngredientModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialIngredient,
  categories,
  isSaving,
}) => {
  const { t } = useTranslation();
  const [nameBn, setNameBn] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [slug, setSlug] = useState('');
  const [category, setCategory] = useState('vegetable');
  const [emoji, setEmoji] = useState('🥕');
  const [image, setImage] = useState('');
  const [staple, setStaple] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialIngredient) {
      setNameBn(initialIngredient.nameBn || '');
      setNameEn(initialIngredient.nameEn || '');
      setSlug(initialIngredient.slug || '');
      const initialIsStaple = initialIngredient.staple !== undefined
        ? Boolean(initialIngredient.staple)
        : initialIngredient.category === 'staple';
      const initialCat = (initialIngredient.category === 'staple' && !initialIsStaple)
        ? 'other'
        : (initialIngredient.category || 'vegetable');
      setCategory(initialCat);
      setEmoji(initialIngredient.emoji || '🥕');
      setImage(initialIngredient.image || '');
      setStaple(initialIsStaple);
    } else {
      setNameBn('');
      setNameEn('');
      setSlug('');
      setCategory('vegetable');
      setEmoji('🥕');
      setImage('');
      setStaple(false);
    }
    setError(null);
  }, [initialIngredient, isOpen]);

  if (!isOpen) return null;

  const handleToggleStaple = () => {
    const nextStaple = !staple;
    setStaple(nextStaple);
    if (!nextStaple && category === 'staple') {
      setCategory('other');
    }
  };

  const handleCategoryChange = (newCat: string) => {
    setCategory(newCat);
    if (newCat === 'staple') {
      setStaple(true);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!nameBn.trim()) {
      setError(t("ingredient-bn-name-required"));
      return;
    }

    const finalCategory = (!staple && category.trim() === 'staple') ? 'other' : category.trim();

    try {
      await onSave({
        nameBn: nameBn.trim(),
        nameEn: nameEn.trim(),
        slug: slug.trim(),
        category: finalCategory,
        emoji: emoji.trim(),
        image: image.trim(),
        staple,
      });
      onClose();
    } catch (err: any) {
      setError(err.message || t("ingredient-save-failed"));
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative w-full max-w-lg glass-panel rounded-2xl border border-white/10 shadow-2xl overflow-hidden my-8">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-slate-900/60">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg bg-cyan-500/20 text-cyan-400 flex items-center justify-center">
              <Carrot className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">
                {initialIngredient ? t("edit-ingredient") : t("add-ingredient")}
              </h2>
              <p className="text-xs text-slate-400">
                {t("ingredient-modal-subtitle")}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Error notice */}
        {error && (
          <div className="mx-6 mt-4 p-3 rounded-lg bg-rose-500/15 border border-rose-500/30 text-rose-400 text-sm">
            {error}
          </div>
        )}

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Row 1: Bengali & English Name */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                {t("ingredient-name-bn")}{' '}<span className="text-amber-400">*</span>
              </label>
              <input
                type="text"
                value={nameBn || ''}
                onChange={(e) => setNameBn(e.target.value)}
                placeholder={t("ingredient-placeholder-examples")}
                required
                className="w-full glass-input px-3.5 py-2 rounded-xl text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                {t("ingredient-name-en")}</label>
              <input
                type="text"
                value={nameEn || ''}
                onChange={(e) => setNameEn(e.target.value)}
                placeholder="e.g. Potato, Onion, Egg"
                className="w-full glass-input px-3.5 py-2 rounded-xl text-sm"
              />
            </div>
          </div>

          {/* Row 2: Slug and Category */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                {t("slug-unique-code")}</label>
              <input
                type="text"
                value={slug || ''}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="auto-generated-if-empty"
                className="w-full glass-input px-3.5 py-2 rounded-xl text-sm font-mono text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                {t("category")}</label>
              <select
                value={category || 'vegetable'}
                onChange={(e) => handleCategoryChange(e.target.value)}
                className="w-full glass-input px-3.5 py-2 rounded-xl text-sm bg-slate-900"
              >
                <option value="vegetable">{t("category-vegetable")}</option>
                <option value="protein">{t("category-protein")}</option>
                <option value="spice">{t("category-spice")}</option>
                <option value="dairy">{t("category-dairy")}</option>
                <option value="grain">{t("category-grain-dal")}</option>
                <option value="oil">{t("category-oil-ghee")}</option>
                <option value="staple">{t("category-staple")}</option>
                <option value="other">{t("category-other")}</option>
                {categories
                  .filter(
                    (c) =>
                      ![
                        'vegetable',
                        'protein',
                        'spice',
                        'dairy',
                        'grain',
                        'oil',
                        'staple',
                        'other',
                      ].includes(c)
                  )
                  .map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
              </select>
            </div>
          </div>

          {/* Row 3: Emoji and Staple Toggle */}
          <div className="grid grid-cols-2 gap-4 p-3 rounded-xl bg-slate-900/40 border border-white/5 items-center">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                {t("emoji")}</label>
              <input
                type="text"
                value={emoji || '🥕'}
                onChange={(e) => setEmoji(e.target.value)}
                placeholder="🥕"
                className="w-full glass-input px-3 py-1.5 rounded-lg text-sm text-center"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                {t("staple-ingredient-2")}</label>
              <button
                type="button"
                onClick={handleToggleStaple}
                className={`w-full py-1.5 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                  staple
                    ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                    : 'bg-slate-800 text-slate-400 border border-white/10'
                }`}
              >
                <Star className={`w-3.5 h-3.5 ${staple ? 'text-amber-400 fill-amber-400' : 'text-slate-500'}`} />
                {staple ? t("staple-yes") : t("staple-no")}
              </button>
            </div>
          </div>

          {/* Image Upload */}
          <ImageUploader
            value={image || ''}
            onChange={setImage}
            type="ingredient"
            targetId={slug || nameEn || nameBn}
            label={t("ingredient-image-label")}
            helperText={t("ingredient-image-helper")}
          />

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="px-4 py-2 rounded-xl text-sm text-slate-400 hover:text-white hover:bg-white/5 transition-all"
            >
              {t("cancel")}</button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-6 py-2 rounded-xl text-sm font-semibold bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-lg shadow-cyan-500/20 transition-all flex items-center gap-2 disabled:opacity-50"
            >
              {isSaving ? (
                <>
                  <span className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                  <span>{t("saving")}</span>
                </>
              ) : (
                <span>{initialIngredient ? t("save-changes") : t("add-ingredient")}</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
