'use client';

import { useTranslation } from 'react-i18next';
import React, { useState } from 'react';
import {
  Sparkles,
  Search,
  CheckCircle2,
  Trash2,
  Edit3,
  Clock,
  Users,
  ExternalLink,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import type { AiRecipeDoc } from '@/lib/types';

interface AiRecipesTabProps {
  aiRecipes: (AiRecipeDoc & { isPromoted?: boolean; isVerified?: boolean })[];
  total: number;
  onPromoteAndVerify: (aiRecipe: AiRecipeDoc) => Promise<void>;
  onEditAiRecipe: (aiRecipe: AiRecipeDoc) => void;
  onDeleteAiRecipe: (aiRecipe: AiRecipeDoc) => void | Promise<void>;
  isLoading: boolean;
  isProcessing: string | null;
}

export const AiRecipesTab: React.FC<AiRecipesTabProps> = ({
  aiRecipes,
  total,
  onPromoteAndVerify,
  onEditAiRecipe,
  onDeleteAiRecipe,
  isLoading,
  isProcessing,
}) => {
  const { t } = useTranslation();
  const [search, setSearch] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filtered = aiRecipes.filter((r) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      r.nameBn?.toLowerCase().includes(q) ||
      r.nameEn?.toLowerCase().includes(q) ||
      r.recipeId?.toLowerCase().includes(q)
    );
  });

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-violet-950/60 via-slate-900 to-slate-900 border border-violet-500/20 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-violet-400 font-semibold text-xs mb-1">
            <Sparkles className="w-4 h-4" />
            <span>{t("এআই রেসিপি ল্যাব ও ভেরিফিকেশন কন্ট্রোল")}</span>
          </div>
          <h2 className="text-xl font-bold text-white">
            {t("ব্যবহারকারীদের সিলেক্ট করা উপকরণের ভিত্তিতে AI-র তৈরি আইডিয়া")}</h2>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl leading-relaxed">
            {t("এখানে ব্যবহারকারীদের জন্য তৈরি হওয়া নতুন AI রেসিপিগুলো দেখা যাবে। আপনি রেসিপিটির প্রস্তুত প্রণালী পরীক্ষা করে &quot;ভেরিফাই ও পাবলিশ&quot; বাটনে ক্লিক করলেই এটি মূল অ্যাপের অফিসিয়াল রেসিপি তালিকায় যুক্ত হয়ে যাবে।")}</p>
        </div>

        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-violet-500/10 border border-violet-500/20 text-violet-300 text-xs font-mono shrink-0">
          <Sparkles className="w-3.5 h-3.5 text-violet-400" />
          <span>{total} {' '}{t("টি AI ড্রাফট সংরক্ষিত")}</span>
        </div>
      </div>

      {/* Search Input */}
      <div className="flex items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={search || ''}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("AI রেসিপির নাম দিয়ে খুঁজুন...")}
            className="w-full glass-input pl-10 pr-4 py-2.5 rounded-xl text-sm"
          />
        </div>

        <span className="text-xs text-slate-400">
          {t("দেখাচ্ছে")}{' '}<strong className="text-white font-mono">{filtered.length}</strong> / {total}
        </span>
      </div>

      {/* Grid of AI Recipes */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 text-slate-400 space-y-3">
          <div className="w-8 h-8 border-3 border-violet-500/30 border-t-violet-400 rounded-full animate-spin" />
          <p className="text-sm">{t("এআই রেসিপিসমূহ লোড হচ্ছে...")}</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 glass-card rounded-2xl border border-white/5 space-y-3">
          <div className="text-4xl">✨</div>
          <p className="text-base font-semibold text-white">{t("কোনো এআই রেসিপি পাওয়া যায়নি")}</p>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            {t("মোবাইল অ্যাপ বা সার্ভার থেকে ইউজাররা যখন ইনগ্রিডিয়েন্ট সিলেক্ট করে AI সাজেস্ট চাইবে, সেগুলো এখানে জমা হবে।")}</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((item) => {
            const isExpanded = expandedId === item.recipeId;
            const isWorking = isProcessing === item.recipeId;

            return (
              <div
                key={item.recipeId}
                className={`glass-card rounded-2xl p-5 border transition-all ${
                  item.isPromoted
                    ? 'border-emerald-500/30 bg-emerald-950/10'
                    : 'border-violet-500/20 hover:border-violet-500/40'
                }`}
              >
                {/* Header row */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="h-12 w-12 rounded-xl bg-violet-500/15 border border-violet-500/30 flex items-center justify-center text-2xl shrink-0">
                      ✨
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-[10px] text-violet-400 bg-violet-500/15 px-2 py-0.5 rounded">
                          {item.recipeId}
                        </span>

                        {item.isPromoted ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>{t("মেইন রেসিপিতে পাবলিশড")}</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
                            <Clock className="w-3 h-3" />
                            <span>{t("রিভিউয়ের অপেক্ষায়")}</span>
                          </span>
                        )}

                        <span className="text-[11px] text-slate-400 flex items-center gap-1">
                          <Clock className="w-3 h-3 text-amber-400" />
                          <span>{item.cookTimeMin} {' '}{t("মিনিট")}</span>
                        </span>

                        <span className="text-[11px] text-slate-400 flex items-center gap-1">
                          <Users className="w-3 h-3 text-cyan-400" />
                          <span>{item.servings} {' '}{t("পরিবেশন")}</span>
                        </span>
                      </div>

                      <h3 className="text-lg font-bold text-white mt-1">
                        {item.nameBn}
                        {item.nameEn && (
                          <span className="text-xs text-slate-400 font-normal ml-2">
                            ({item.nameEn})
                          </span>
                        )}
                      </h3>
                    </div>
                  </div>

                  {/* Primary Action Buttons */}
                  <div className="flex items-center gap-2 shrink-0">
                    {/* Verify & Publish Button */}
                    <button
                      onClick={() => onPromoteAndVerify(item)}
                      disabled={isWorking}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all shadow-md cursor-pointer ${
                        item.isPromoted
                          ? 'bg-slate-800 text-slate-300 hover:bg-slate-700 border border-white/10'
                          : 'bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 hover:brightness-110 shadow-emerald-500/20'
                      } disabled:opacity-50`}
                    >
                      {isWorking ? (
                        <>
                          <span className="w-3 h-3 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                          <span>{t("প্রক্রিয়াকরণ...")}</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>
                            {item.isPromoted ? t("পুনরায় ভেরিফাই ও আপডেট") : t("ভেরিফাই ও পাবলিশ করুন")}
                          </span>
                        </>
                      )}
                    </button>

                    {/* Edit button */}
                    <button
                      onClick={() => onEditAiRecipe(item)}
                      className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-amber-400 border border-white/5 transition-all"
                      title={t("রেসিপিটি এডিট করে সংরক্ষণ করুন")}
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>

                    {/* Delete Draft button */}
                    <button
                      onClick={() => onDeleteAiRecipe(item)}
                      className="p-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 transition-all"
                      title={t("এই AI ড্রাফট ডিলিট করুন")}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>

                    {/* Expand/Collapse Toggle */}
                    <button
                      onClick={() => toggleExpand(item.recipeId)}
                      className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-all"
                      title={t("বিস্তারিত দেখুন")}
                    >
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Description and Match note */}
                <p className="text-xs text-slate-300 mt-3 leading-relaxed">
                  {item.descriptionBn}
                </p>

                {/* Ingredients Pill previews */}
                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-semibold text-slate-400 mr-1">{t("উপকরণ:")}</span>
                  {item.ingredients?.map((ing, i) => (
                    <span
                      key={i}
                      className="text-[11px] px-2 py-0.5 rounded-md bg-slate-900/80 border border-white/5 text-slate-200"
                    >
                      {ing.nameBn} <span className="text-amber-400">({ing.qtyBn})</span>
                    </span>
                  ))}
                </div>

                {/* Expanded Details Drawer */}
                {isExpanded && (
                  <div className="mt-4 pt-4 border-t border-white/10 space-y-4">
                    {/* Steps */}
                    <div>
                      <h4 className="text-xs font-bold text-amber-400 mb-2 uppercase tracking-wider">
                        {t("প্রস্তুত প্রণালী (Steps)")}</h4>
                      <div className="space-y-1.5">
                        {item.stepsBn?.map((step, idx) => (
                          <div
                            key={idx}
                            className="flex items-start gap-2 text-xs text-slate-300 p-2 rounded-lg bg-slate-900/40"
                          >
                            <span className="font-bold text-amber-400 font-mono w-4 shrink-0">
                              {idx + 1}.
                            </span>
                            <span className="leading-relaxed">{step}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Tips and Video */}
                    <div className="flex flex-wrap items-center justify-between gap-3 text-xs pt-1">
                      {item.tipsBn && (
                        <div className="text-amber-200 bg-amber-500/10 p-2 rounded-lg border border-amber-500/20 flex-1 min-w-[200px]">
                          <strong>{t("টিপস:")}{' '}</strong> {item.tipsBn}
                        </div>
                      )}

                      {item.videoUrl && (
                        <a
                          href={item.videoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-rose-400 hover:text-rose-300 font-medium"
                        >
                          <span>{t("ইউটিউব রেসিপি সার্চ")}</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
