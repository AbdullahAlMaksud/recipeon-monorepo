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
      setCategory(initialIngredient.category || 'vegetable');
      setEmoji(initialIngredient.emoji || '🥕');
      setImage(initialIngredient.image || '');
      setStaple(Boolean(initialIngredient.staple));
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!nameBn.trim()) {
      setError(t('উপকরণের বাংলা নাম দেওয়া আবশ্যক'));
      return;
    }

    try {
      await onSave({
        nameBn: nameBn.trim(),
        nameEn: nameEn.trim(),
        slug: slug.trim(),
        category: category.trim(),
        emoji: emoji.trim(),
        image: image.trim(),
        staple,
      });
      onClose();
    } catch (err: any) {
      setError(err.message || t('উপকরণ সংরক্ষণ করতে ব্যর্থ হয়েছে'));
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
                {initialIngredient ? t("উপকরণ এডিট করুন") : t("নতুন উপকরণ যোগ করুন")}
              </h2>
              <p className="text-xs text-slate-400">
                {t("উপকরণের বিবরণ ও ক্যাটাগরি নির্ধারণ করুন")}</p>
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
                {t("উপকরণের নাম (বাংলায়)")}{' '}<span className="text-amber-400">*</span>
              </label>
              <input
                type="text"
                value={nameBn || ''}
                onChange={(e) => setNameBn(e.target.value)}
                placeholder={t("যেমন: আলু, পেঁয়াজ, ডিম")}
                required
                className="w-full glass-input px-3.5 py-2 rounded-xl text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                {t("উপকরণের নাম (ইংরেজিতে)")}</label>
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
                {t("Slug (ইউনিক কোড)")}</label>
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
                {t("ক্যাটাগরি (Category)")}</label>
              <select
                value={category || 'vegetable'}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full glass-input px-3.5 py-2 rounded-xl text-sm bg-slate-900"
              >
                <option value="vegetable">{t("শাকসবজি (vegetable)")}</option>
                <option value="protein">{t("প্রোটিন (protein)")}</option>
                <option value="spice">{t("মশলা (spice)")}</option>
                <option value="dairy">{t("দুগ্ধজাত (dairy)")}</option>
                <option value="grain">{t("শস্য ও ডাল (grain)")}</option>
                <option value="oil">{t("তেল ও ঘি (oil)")}</option>
                <option value="staple">{t("নিত্যপ্রয়োজনীয় (staple)")}</option>
                <option value="other">{t("অন্যান্য (other)")}</option>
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
                {t("ইমোজি (Emoji)")}</label>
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
                {t("নিত্যপ্রয়োজনীয় (Staple)")}</label>
              <button
                type="button"
                onClick={() => setStaple(!staple)}
                className={`w-full py-1.5 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                  staple
                    ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                    : 'bg-slate-800 text-slate-400 border border-white/10'
                }`}
              >
                <Star className={`w-3.5 h-3.5 ${staple ? 'text-amber-400 fill-amber-400' : 'text-slate-500'}`} />
                {staple ? t("হ্যাঁ (Staple)") : t("না (Regular)")}
              </button>
            </div>
          </div>

          {/* Image Upload */}
          <ImageUploader
            value={image || ''}
            onChange={setImage}
            type="ingredient"
            targetId={slug || nameEn || nameBn}
            label={t("উপকরণের ছবি (GitHub / Cloud Storage)")}
            helperText={t("ছবি আপলোড করলে স্বয়ংক্রিয়ভাবে ingredient/{id}.webp ফরম্যাটে ইমেজ কী তৈরি হবে।")}
          />

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="px-4 py-2 rounded-xl text-sm text-slate-400 hover:text-white hover:bg-white/5 transition-all"
            >
              {t("বাতিল (Cancel)")}</button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-6 py-2 rounded-xl text-sm font-semibold bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-lg shadow-cyan-500/20 transition-all flex items-center gap-2 disabled:opacity-50"
            >
              {isSaving ? (
                <>
                  <span className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                  <span>{t("সংরক্ষণ হচ্ছে...")}</span>
                </>
              ) : (
                <span>{initialIngredient ? t("পরিবর্তন সংরক্ষণ করুন") : t("উপকরণ যোগ করুন")}</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
