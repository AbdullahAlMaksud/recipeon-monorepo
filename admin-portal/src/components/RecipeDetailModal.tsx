'use client';

import { useTranslation } from 'react-i18next';
import React from 'react';
import { X, Clock, Users, Flame, CheckCircle2, AlertCircle, Sparkles, ExternalLink, Edit3, Trash2 } from 'lucide-react';
import type { Recipe } from '@/lib/types';
import { resolveImageUrl } from '@/lib/image';

interface RecipeDetailModalProps {
  recipe: Recipe | null;
  isOpen: boolean;
  onClose: () => void;
  onEdit: (recipe: Recipe) => void;
  onDelete: (recipe: Recipe) => void;
  onToggleVerify: (recipe: Recipe) => void;
}

export const RecipeDetailModal: React.FC<RecipeDetailModalProps> = ({
  recipe,
  isOpen,
  onClose,
  onEdit,
  onDelete,
  onToggleVerify,
}) => {
  const { t } = useTranslation();
  if (!isOpen || !recipe) return null;

  const isAi = recipe.sourceType === 'ai' || (recipe.id && recipe.id.startsWith('ai-'));
  const cover = recipe.image || (recipe.coverImages && recipe.coverImages[0]);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="relative w-full max-w-2xl glass-panel rounded-2xl border border-white/10 shadow-2xl overflow-hidden my-6">
        {/* Top Cover Image if available */}
        {cover && (
          <div className="relative h-56 w-full overflow-hidden bg-slate-900">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={resolveImageUrl(cover)}
              alt={recipe.nameBn}
              className="w-full h-full object-cover"
            />
            <div className="recipe-cover-gradient absolute inset-0" />
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-2 rounded-full bg-black/60 text-zinc-100/80 hover:text-zinc-50 hover:bg-black transition-all"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        )}

        <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          {/* Header without cover */}
          {!cover && (
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2">
                <span className="text-3xl">{recipe.emoji || '🍲'}</span>
                <div>
                  <h2 className="text-xl font-bold text-white">{recipe.nameBn}</h2>
                  {recipe.nameEn && <p className="text-xs text-slate-400">{recipe.nameEn}</p>}
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          )}

          {/* Title and Badges if cover was present */}
          {cover && (
            <div>
              <div className="flex items-center gap-2 text-2xl font-bold text-white">
                <span>{recipe.emoji || '🍲'}</span>
                <span>{recipe.nameBn}</span>
              </div>
              {recipe.nameEn && <p className="text-xs text-slate-400 mt-0.5">{recipe.nameEn}</p>}
            </div>
          )}

          {/* Badges bar */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Verification Status */}
            <button
              onClick={() => onToggleVerify(recipe)}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                recipe.isVerified
                  ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/25'
                  : 'bg-amber-500/15 text-amber-400 border border-amber-500/30 hover:bg-amber-500/25'
              }`}
            >
              {recipe.isVerified ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{t("ভেরিফাইড (Verified)")}</span>
                </>
              ) : (
                <>
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>{t("পেন্ডিং (Click to Verify)")}</span>
                </>
              )}
            </button>

            {/* Source */}
            {isAi ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-violet-500/15 text-violet-300 border border-violet-500/30">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{t("এআই জেনারেটেড")}</span>
              </span>
            ) : (
              <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-slate-800 text-slate-300 border border-white/10">
                {t("ম্যানুয়াল ক্যাটালগ")}</span>
            )}

            {/* Timings & Servings */}
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-800 text-slate-300">
              <Clock className="w-3.5 h-3.5 text-amber-400" />
              <span>{recipe.cookTimeMin} {' '}{t("মিনিট")}</span>
            </span>

            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-800 text-slate-300">
              <Users className="w-3.5 h-3.5 text-cyan-400" />
              <span>{recipe.servings} {' '}{t("জন")}</span>
            </span>

            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-800 text-slate-300">
              <Flame className="w-3.5 h-3.5 text-rose-400" />
              <span className="capitalize">{recipe.difficulty}</span>
            </span>
          </div>

          {/* Description */}
          {recipe.descriptionBn && (
            <p className="text-sm text-slate-300 leading-relaxed bg-slate-900/40 p-4 rounded-xl border border-white/5">
              {recipe.descriptionBn}
            </p>
          )}

          {/* Ingredients */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400 mb-2">
              {t("প্রয়োজনীয় উপকরণসমূহ (")}{recipe.ingredients?.length || 0})
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {recipe.ingredients?.map((ing, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-2.5 rounded-lg bg-slate-900/60 border border-white/5 text-xs"
                >
                  <span className="text-white font-medium">{ing.nameBn || ing.ingredientSlug || ing.itemId}</span>
                  <div className="flex items-center gap-1.5 text-slate-400">
                    <span>{ing.qtyBn}</span>
                    {ing.optional && (
                      <span className="text-[10px] text-amber-400 bg-amber-400/10 px-1.5 py-0.5 rounded">
                        {t("অপশনাল")}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Nutrition Info */}
          {recipe.nutrition && (
            <div className="p-3.5 rounded-xl bg-slate-900/60 border border-white/5 space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400">
                {t("📊 পুষ্টি তথ্য (Nutrition)")}{' '}{recipe.nutrition.servingSize ? `• ${recipe.nutrition.servingSize}` : ''}
              </h3>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 text-center text-xs">
                {recipe.nutrition.calories !== undefined && (
                  <div className="p-2 rounded-lg bg-slate-800/60">
                    <span className="block text-[10px] text-slate-400">{t("ক্যালোরি")}</span>
                    <span className="font-bold text-amber-300">{recipe.nutrition.calories} kcal</span>
                  </div>
                )}
                {recipe.nutrition.protein !== undefined && (
                  <div className="p-2 rounded-lg bg-slate-800/60">
                    <span className="block text-[10px] text-slate-400">{t("প্রোটিন")}</span>
                    <span className="font-bold text-cyan-300">{recipe.nutrition.protein}g</span>
                  </div>
                )}
                {recipe.nutrition.carbs !== undefined && (
                  <div className="p-2 rounded-lg bg-slate-800/60">
                    <span className="block text-[10px] text-slate-400">{t("কার্বস")}</span>
                    <span className="font-bold text-emerald-300">{recipe.nutrition.carbs}g</span>
                  </div>
                )}
                {recipe.nutrition.fat !== undefined && (
                  <div className="p-2 rounded-lg bg-slate-800/60">
                    <span className="block text-[10px] text-slate-400">{t("ফ্যাট")}</span>
                    <span className="font-bold text-rose-300">{recipe.nutrition.fat}g</span>
                  </div>
                )}
                {recipe.nutrition.sodium !== undefined && (
                  <div className="p-2 rounded-lg bg-slate-800/60">
                    <span className="block text-[10px] text-slate-400">{t("সোডিয়াম")}</span>
                    <span className="font-bold text-violet-300">{recipe.nutrition.sodium}mg</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Steps */}
          {recipe.stepsBn && recipe.stepsBn.length > 0 && (
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400 mb-2">
                {t("রান্নার প্রস্তুত প্রণালী (")}{recipe.stepsBn.length}{t("টি ধাপ)")}</h3>
              <div className="space-y-2">
                {recipe.stepsBn.map((step, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-3 p-3 rounded-xl bg-slate-900/40 border border-white/5 text-xs text-slate-200"
                  >
                    <span className="h-5 w-5 rounded-full bg-amber-500/20 text-amber-400 font-bold flex items-center justify-center shrink-0 text-[11px]">
                      {idx + 1}
                    </span>
                    <p className="leading-relaxed mt-0.5">{step}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tips */}
          {recipe.tipsBn && (
            <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-200">
              <span className="font-bold">{t("💡 টিপস:")}{' '}</span>
              <span>{recipe.tipsBn}</span>
            </div>
          )}

          {/* Video Link */}
          {recipe.videoUrl && (
            <a
              href={recipe.videoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs text-rose-400 hover:text-rose-300 font-medium"
            >
              <span>{t("ভিডিও রেসিপি দেখুন (YouTube)")}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}

          {/* Footer Actions */}
          <div className="flex items-center justify-between pt-4 border-t border-white/10">
            <button
              onClick={() => {
                onDelete(recipe);
                onClose();
              }}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold text-rose-400 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 transition-all flex items-center gap-1.5"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{t("ডিলিট রেসিপি")}</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  onEdit(recipe);
                  onClose();
                }}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-950 bg-amber-500 hover:bg-amber-400 transition-all flex items-center gap-1.5 shadow-md shadow-amber-500/20"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>{t("এডিট করুন")}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
