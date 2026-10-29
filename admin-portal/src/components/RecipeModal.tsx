'use client';

import { useTranslation } from 'react-i18next';
import React, { useState, useEffect } from 'react';
import { X, Plus, Trash2, Check, CpuAi, ChefHat, Activity } from 'lucide-react';
import type { Recipe, RecipeIngredientItem, Ingredient } from '@/lib/types';
import { RecipeImagesUploader } from './RecipeImagesUploader';

interface RecipeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (recipe: Partial<Recipe>) => Promise<void>;
  initialRecipe?: Recipe | null;
  availableIngredients?: Ingredient[];
  isSaving: boolean;
}

export const RecipeModal: React.FC<RecipeModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialRecipe,
  availableIngredients = [],
  isSaving,
}) => {
  const { t } = useTranslation();
  const [nameBn, setNameBn] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [slug, setSlug] = useState('');
  const [emoji, setEmoji] = useState('🍲');
  const [descriptionBn, setDescriptionBn] = useState('');
  const [cookTimeMin, setCookTimeMin] = useState(30);
  const [servings, setServings] = useState(2);
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [sourceType, setSourceType] = useState<'manual' | 'ai'>('manual');
  const [isVerified, setIsVerified] = useState(false);
  const [coverImages, setCoverImages] = useState<string[]>([]);
  const [tipsBn, setTipsBn] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [ingredients, setIngredients] = useState<RecipeIngredientItem[]>([]);
  const [stepsBn, setStepsBn] = useState<string[]>([]);

  // Nutrition state
  const [servingSize, setServingSize] = useState('');
  const [calories, setCalories] = useState<number | ''>('');
  const [protein, setProtein] = useState<number | ''>('');
  const [carbs, setCarbs] = useState<number | ''>('');
  const [fat, setFat] = useState<number | ''>('');
  const [sodium, setSodium] = useState<number | ''>('');
  const [showNutrition, setShowNutrition] = useState(false);

  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialRecipe) {
      setNameBn(initialRecipe.nameBn || '');
      setNameEn(initialRecipe.nameEn || '');
      setSlug(initialRecipe.slug || '');
      setEmoji(initialRecipe.emoji || '🍲');
      setDescriptionBn(initialRecipe.descriptionBn || '');
      setCookTimeMin(initialRecipe.cookTimeMin || 30);
      setServings(initialRecipe.servings || 2);
      setDifficulty(initialRecipe.difficulty || 'medium');
      setSourceType(initialRecipe.sourceType === 'ai' ? 'ai' : 'manual');
      setIsVerified(Boolean(initialRecipe.isVerified));
      const existingImgs: string[] = [];
      if (Array.isArray(initialRecipe.coverImages) && initialRecipe.coverImages.length > 0) {
        existingImgs.push(...initialRecipe.coverImages.filter(Boolean));
      } else if (initialRecipe.image) {
        existingImgs.push(initialRecipe.image);
      }
      setCoverImages(existingImgs);
      setTipsBn(initialRecipe.tipsBn || '');
      setVideoUrl(initialRecipe.videoUrl || '');

      // Normalize ingredients: resolve missing nameBn from ingredientSlug using availableIngredients
      const rawIngredients =
        initialRecipe.ingredients && initialRecipe.ingredients.length > 0
          ? initialRecipe.ingredients
          : [{ nameBn: '', qtyBn: '', optional: false }];

      const normalizedIngredients = rawIngredients.map((ing: any) => {
        let name = (ing.nameBn || '').trim();
        const s = (ing.ingredientSlug || ing.itemId || ing.slug || '').trim();

        if (!name && s) {
          const found = availableIngredients?.find(
            (a) => a.slug === s || a.id === s
          );
          name = found?.nameBn || s;
        }

        return {
          ...ing,
          ingredientSlug: s,
          nameBn: name,
          nameEn: ing.nameEn || '',
          qtyBn: ing.qtyBn || '',
          optional: Boolean(ing.optional),
        };
      });

      setIngredients(normalizedIngredients);

      setStepsBn(
        initialRecipe.stepsBn && initialRecipe.stepsBn.length > 0
          ? [...initialRecipe.stepsBn]
          : ['']
      );

      // Populate nutrition if available
      setServingSize(initialRecipe.nutrition?.servingSize || '');
      setCalories(initialRecipe.nutrition?.calories ?? '');
      setProtein(initialRecipe.nutrition?.protein ?? '');
      setCarbs(initialRecipe.nutrition?.carbs ?? '');
      setFat(initialRecipe.nutrition?.fat ?? '');
      setSodium(initialRecipe.nutrition?.sodium ?? '');
      setShowNutrition(Boolean(initialRecipe.nutrition && Object.keys(initialRecipe.nutrition).length > 0));
    } else {
      setNameBn('');
      setNameEn('');
      setSlug('');
      setEmoji('🍲');
      setDescriptionBn('');
      setCookTimeMin(30);
      setServings(2);
      setDifficulty('medium');
      setSourceType('manual');
      setIsVerified(false);
      setCoverImages([]);
      setTipsBn('');
      setVideoUrl('');
      setIngredients([{ nameBn: '', qtyBn: '', optional: false }]);
      setStepsBn(['']);
      setServingSize('');
      setCalories('');
      setProtein('');
      setCarbs('');
      setFat('');
      setSodium('');
      setShowNutrition(false);
    }
    setError(null);
  }, [initialRecipe, isOpen, availableIngredients]);

  if (!isOpen) return null;

  const handleAddIngredient = () => {
    setIngredients([...ingredients, { nameBn: '', qtyBn: '', optional: false }]);
  };

  const handleRemoveIngredient = (index: number) => {
    setIngredients(ingredients.filter((_, i) => i !== index));
  };

  const handleIngredientChange = (index: number, field: keyof RecipeIngredientItem, value: any) => {
    const updated = [...ingredients];
    updated[index] = { ...updated[index], [field]: value };
    setIngredients(updated);
  };

  const handleIngredientNameChange = (index: number, value: string) => {
    const updated = [...ingredients];
    const trimmed = value.trim();
    const matched = availableIngredients.find(
      (a) =>
        a.nameBn.trim().toLowerCase() === trimmed.toLowerCase() ||
        (a.slug && a.slug.toLowerCase() === trimmed.toLowerCase())
    );

    updated[index] = {
      ...updated[index],
      nameBn: value,
      ingredientSlug: matched ? matched.slug : (updated[index].ingredientSlug || ''),
      nameEn: matched ? matched.nameEn || '' : (updated[index].nameEn || ''),
    };
    setIngredients(updated);
  };

  const handleAddStep = () => {
    setStepsBn([...stepsBn, '']);
  };

  const handleRemoveStep = (index: number) => {
    setStepsBn(stepsBn.filter((_, i) => i !== index));
  };

  const handleStepChange = (index: number, value: string) => {
    const updated = [...stepsBn];
    updated[index] = value;
    setStepsBn(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!nameBn.trim()) {
      setError(t("recipe-name-in-bengali-is-required"));
      return;
    }

    const cleanedIngredients = ingredients
      .filter((ing) => (ing.nameBn && ing.nameBn.trim()) || ing.ingredientSlug)
      .map((ing) => ({
        ingredientSlug: ing.ingredientSlug || '',
        nameBn: (ing.nameBn || ing.ingredientSlug || '').trim(),
        nameEn: (ing.nameEn || '').trim(),
        qtyBn: (ing.qtyBn || '').trim(),
        optional: Boolean(ing.optional),
      }));

    const cleanedSteps = stepsBn.filter((step) => step && step.trim());

    const hasNutrition = Boolean(
      servingSize.trim() ||
      calories !== '' ||
      protein !== '' ||
      carbs !== '' ||
      fat !== '' ||
      sodium !== ''
    );

    const nutritionPayload = hasNutrition
      ? {
          servingSize: servingSize.trim() || undefined,
          calories: calories === '' ? undefined : Number(calories),
          protein: protein === '' ? undefined : Number(protein),
          carbs: carbs === '' ? undefined : Number(carbs),
          fat: fat === '' ? undefined : Number(fat),
          sodium: sodium === '' ? undefined : Number(sodium),
        }
      : null;

    try {
      await onSave({
        nameBn: nameBn.trim(),
        nameEn: nameEn.trim(),
        slug: slug.trim(),
        emoji,
        descriptionBn: descriptionBn.trim(),
        cookTimeMin: Number(cookTimeMin),
        servings: Number(servings),
        difficulty,
        sourceType,
        isVerified,
        image: coverImages[0] ? coverImages[0].trim() : '',
        coverImages: coverImages.map((s) => s.trim()).filter(Boolean),
        ingredients: cleanedIngredients,
        stepsBn: cleanedSteps,
        tipsBn: tipsBn.trim(),
        videoUrl: videoUrl.trim(),
        nutrition: nutritionPayload || undefined,
      });
      onClose();
    } catch (err: any) {
      setError(err.message || t("recipe-save-failed"));
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative w-full max-w-3xl glass-panel rounded-2xl border border-white/10 shadow-2xl overflow-hidden my-8">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-slate-900/60">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center">
              {sourceType === 'ai' ? <CpuAi className="w-5 h-5 text-violet-400" /> : <ChefHat className="w-5 h-5" />}
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">
                {initialRecipe ? t("edit-recipe") : t("add-recipe")}
              </h2>
              <p className="text-xs text-slate-400">
                {t("recipe-modal-subtitle")}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Error message */}
        {error && (
          <div className="mx-6 mt-4 p-3 rounded-lg bg-rose-500/15 border border-rose-500/30 text-rose-400 text-sm">
            {error}
          </div>
        )}

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          {/* Row 1: Name Bn & En */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                {t("recipe-name-bn")}{' '}<span className="text-amber-400">*</span>
              </label>
              <input
                type="text"
                value={nameBn || ''}
                onChange={(e) => setNameBn(e.target.value)}
                placeholder={t("recipe-name-placeholder")}
                required
                className="w-full glass-input px-3.5 py-2 rounded-xl text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                {t("recipe-name-en")}</label>
              <input
                type="text"
                value={nameEn || ''}
                onChange={(e) => setNameEn(e.target.value)}
                placeholder="e.g. Aloo Bhorta, Egg Curry"
                className="w-full glass-input px-3.5 py-2 rounded-xl text-sm"
              />
            </div>
          </div>

          {/* Row 2: Slug, Emoji, Difficulty */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                {t("slug-unique-id")}</label>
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
                {t("emoji")}</label>
              <input
                type="text"
                value={emoji || '🍲'}
                onChange={(e) => setEmoji(e.target.value)}
                placeholder="🍲"
                className="w-full glass-input px-3.5 py-2 rounded-xl text-sm text-center"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                {t("difficulty")}</label>
              <select
                value={difficulty || 'medium'}
                onChange={(e) => setDifficulty(e.target.value as any)}
                className="w-full glass-input px-3.5 py-2 rounded-xl text-sm bg-slate-900"
              >
                <option value="easy">{t("easy")}</option>
                <option value="medium">{t("medium")}</option>
                <option value="hard">{t("hard")}</option>
              </select>
            </div>
          </div>

          {/* Row 3: Cook Time, Servings, Source Type, Verified Toggle */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-xl bg-slate-900/40 border border-white/5">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                {t("cook-time-minutes")}</label>
              <input
                type="number"
                min="1"
                value={cookTimeMin ?? 30}
                onChange={(e) => setCookTimeMin(Number(e.target.value))}
                className="w-full glass-input px-3 py-1.5 rounded-lg text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                {t("servings-people")}</label>
              <input
                type="number"
                min="1"
                value={servings ?? 2}
                onChange={(e) => setServings(Number(e.target.value))}
                className="w-full glass-input px-3 py-1.5 rounded-lg text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                {t("source-type")}</label>
              <select
                value={sourceType || 'manual'}
                onChange={(e) => setSourceType(e.target.value as any)}
                className="w-full glass-input px-2.5 py-1.5 rounded-lg text-sm bg-slate-900"
              >
                <option value="manual">{t("source-manual")}</option>
                <option value="ai">{t("source-ai")}</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                {t("verification-status")}</label>
              <button
                type="button"
                onClick={() => setIsVerified(!isVerified)}
                className={`w-full py-1.5 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                  isVerified
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 shadow-sm shadow-emerald-500/10'
                    : 'bg-slate-800 text-slate-400 border border-white/10 hover:border-white/20'
                }`}
              >
                <Check className={`w-3.5 h-3.5 ${isVerified ? 'text-emerald-400' : 'text-slate-500'}`} />
                {isVerified ? t("status-verified") : t("status-unverified")}
              </button>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              {t("recipe-description-bn")}</label>
            <textarea
              rows={2}
              value={descriptionBn || ''}
              onChange={(e) => setDescriptionBn(e.target.value)}
              placeholder={t("recipe-description-placeholder")}
              className="w-full glass-input px-3.5 py-2 rounded-xl text-sm"
            />
          </div>

          {/* Recipe Images (Cover & Additional Gallery) */}
          <RecipeImagesUploader
            images={coverImages}
            onChange={setCoverImages}
            targetId={slug || nameBn}
            label={t("recipe-cover-image-label")}
            helperText={t("recipe-cover-image-helper")}
          />

          {/* Datalist for available ingredients */}
          <datalist id="recipe-ingredients-datalist">
            {availableIngredients.map((item) => (
              <option key={item.slug || item.id} value={item.nameBn}>
                {item.nameEn ? `${item.nameEn} (${item.slug})` : item.slug}
              </option>
            ))}
          </datalist>

          {/* Ingredients Section */}
          <div className="p-4 rounded-xl bg-slate-900/50 border border-white/5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white flex items-center gap-1.5">
                <span>{t("item-2")}</span>
                <span className="text-slate-400 font-normal">({ingredients.length})</span>
              </span>
              <button
                type="button"
                onClick={handleAddIngredient}
                className="text-xs flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-400 hover:bg-amber-500/25 transition-all"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{t("add-ingredient")}</span>
              </button>
            </div>

            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {ingredients.map((ing, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    list="recipe-ingredients-datalist"
                    value={ing.nameBn || ''}
                    onChange={(e) => handleIngredientNameChange(idx, e.target.value)}
                    placeholder={t("ingredient-name-e-g-potato-lentils")}
                    className="flex-1 glass-input px-3 py-1.5 rounded-lg text-xs"
                  />
                  <input
                    type="text"
                    value={ing.qtyBn || ''}
                    onChange={(e) => handleIngredientChange(idx, 'qtyBn', e.target.value)}
                    placeholder={t("ingredient-quantity-placeholder")}
                    className="w-32 glass-input px-3 py-1.5 rounded-lg text-xs"
                  />
                  <label className="flex items-center gap-1 text-[11px] text-slate-400 cursor-pointer whitespace-nowrap">
                    <input
                      type="checkbox"
                      checked={Boolean(ing.optional)}
                      onChange={(e) => handleIngredientChange(idx, 'optional', e.target.checked)}
                      className="rounded accent-amber-500"
                    />
                    <span>{t("optional")}</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => handleRemoveIngredient(idx)}
                    className="p-1.5 text-slate-500 hover:text-rose-400 rounded transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Steps Section */}
          <div className="p-4 rounded-xl bg-slate-900/50 border border-white/5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white flex items-center gap-1.5">
                <span>{t("steps-2")}</span>
                <span className="text-slate-400 font-normal">({stepsBn.length})</span>
              </span>
              <button
                type="button"
                onClick={handleAddStep}
                className="text-xs flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-400 hover:bg-amber-500/25 transition-all"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{t("add-step")}</span>
              </button>
            </div>

            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {stepsBn.map((step, idx) => (
                <div key={idx} className="flex items-start gap-2">
                  <span className="mt-2 text-xs font-mono text-amber-400 font-bold w-5 text-right">
                    {idx + 1}.
                  </span>
                  <textarea
                    rows={1}
                    value={step || ''}
                    onChange={(e) => handleStepChange(idx, e.target.value)}
                    placeholder={t("step-details-placeholder", { number: idx + 1 })}
                    className="flex-1 glass-input px-3 py-1.5 rounded-lg text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveStep(idx)}
                    className="mt-1.5 p-1.5 text-slate-500 hover:text-rose-400 rounded transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Tips and Video */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                {t("special-tips")}</label>
              <input
                type="text"
                value={tipsBn || ''}
                onChange={(e) => setTipsBn(e.target.value)}
                placeholder={t("tips-placeholder")}
                className="w-full glass-input px-3.5 py-2 rounded-xl text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                {t("video-link-label")}</label>
              <input
                type="text"
                value={videoUrl || ''}
                onChange={(e) => setVideoUrl(e.target.value)}
                placeholder="https://youtube.com/..."
                className="w-full glass-input px-3.5 py-2 rounded-xl text-sm"
              />
            </div>
          </div>

          {/* Nutrition Section */}
          <div className="p-4 rounded-xl bg-slate-900/50 border border-white/5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-amber-400" />
                <span>{t("nutrition-info-2")}</span>
              </span>
              <button
                type="button"
                onClick={() => setShowNutrition(!showNutrition)}
                className="text-xs text-amber-400 hover:text-amber-300 underline cursor-pointer"
              >
                {showNutrition ? t("hide") : t("edit")}
              </button>
            </div>

            {showNutrition && (
              <div className="space-y-3 pt-2">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                    {t("serving-size")}</label>
                  <input
                    type="text"
                    value={servingSize}
                    onChange={(e) => setServingSize(e.target.value)}
                    placeholder={t("serving-size-placeholder")}
                    className="w-full glass-input px-3 py-1.5 rounded-lg text-xs"
                  />
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                  <div>
                    <label className="block text-[10px] text-slate-400 mb-1">{t("calories")}</label>
                    <input
                      type="number"
                      min="0"
                      value={calories}
                      onChange={(e) => setCalories(e.target.value === '' ? '' : Number(e.target.value))}
                      placeholder="e.g. 250"
                      className="w-full glass-input px-2.5 py-1.5 rounded-lg text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-400 mb-1">{t("protein")}</label>
                    <input
                      type="number"
                      min="0"
                      step="0.1"
                      value={protein}
                      onChange={(e) => setProtein(e.target.value === '' ? '' : Number(e.target.value))}
                      placeholder="e.g. 15.5"
                      className="w-full glass-input px-2.5 py-1.5 rounded-lg text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-400 mb-1">{t("carbs")}</label>
                    <input
                      type="number"
                      min="0"
                      step="0.1"
                      value={carbs}
                      onChange={(e) => setCarbs(e.target.value === '' ? '' : Number(e.target.value))}
                      placeholder="e.g. 30"
                      className="w-full glass-input px-2.5 py-1.5 rounded-lg text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-400 mb-1">{t("fat")}</label>
                    <input
                      type="number"
                      min="0"
                      step="0.1"
                      value={fat}
                      onChange={(e) => setFat(e.target.value === '' ? '' : Number(e.target.value))}
                      placeholder="e.g. 8"
                      className="w-full glass-input px-2.5 py-1.5 rounded-lg text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-400 mb-1">{t("sodium")}</label>
                    <input
                      type="number"
                      min="0"
                      value={sodium}
                      onChange={(e) => setSodium(e.target.value === '' ? '' : Number(e.target.value))}
                      placeholder="e.g. 450"
                      className="w-full glass-input px-2.5 py-1.5 rounded-lg text-xs font-mono"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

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
              className="px-6 py-2 rounded-xl text-sm font-semibold bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-lg shadow-amber-500/20 transition-all flex items-center gap-2 disabled:opacity-50"
            >
              {isSaving ? (
                <>
                  <span className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                  <span>{t("saving")}</span>
                </>
              ) : (
                <span>{initialRecipe ? t("save-changes") : t("add-recipe")}</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
