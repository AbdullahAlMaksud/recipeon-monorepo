'use client';

import { useTranslation } from 'react-i18next';
import React from 'react';
import {
  Search,
  Plus,
  Filter,
  CheckCircle2,
  Clock,
  CpuAi,
  Edit,
  Trash2,
  Eye,
  ChevronLeft,
  ChevronRight,
  Flame,
  Users,
} from 'lucide-react';
import type { Recipe } from '@/lib/types';
import { resolveImageUrl } from '@/lib/image';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface RecipesTabProps {
  recipes: Recipe[];
  total: number;
  page: number;
  totalPages: number;
  onPageChange: (newPage: number) => void;
  search: string;
  onSearchChange: (search: string) => void;
  sourceFilter: string;
  onSourceFilterChange: (source: string) => void;
  verifyFilter: string;
  onVerifyFilterChange: (verify: string) => void;
  onToggleVerify: (recipe: Recipe) => void;
  onOpenCreateModal: () => void;
  onOpenEditModal: (recipe: Recipe) => void;
  onOpenDetailModal: (recipe: Recipe) => void;
  onOpenDeleteModal: (recipe: Recipe) => void;
  isLoading: boolean;
}

export const RecipesTab: React.FC<RecipesTabProps> = ({
  recipes,
  total,
  page,
  totalPages,
  onPageChange,
  search,
  onSearchChange,
  sourceFilter,
  onSourceFilterChange,
  verifyFilter,
  onVerifyFilterChange,
  onToggleVerify,
  onOpenCreateModal,
  onOpenEditModal,
  onOpenDetailModal,
  onOpenDeleteModal,
  isLoading,
}) => {
  const { t } = useTranslation();
  return (
    <div className="space-y-5">
      {/* Search and Action Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input
            type="text"
            value={search || ''}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t("search-recipes-by-name-or-ingredient")}
            className="h-10 w-full rounded-lg pl-10 pr-4 text-sm"
          />
        </div>

        {/* Right action button */}
        <div className="flex items-center gap-2">
          <Button onClick={onOpenCreateModal} className="h-10 rounded-lg px-4 text-sm font-semibold">
            <Plus className="h-4 w-4" />
            <span>{t("add-recipe")}</span>
          </Button>
        </div>
      </div>

      {/* Filter Chips Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        {/* Filter Pills */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-400 flex items-center gap-1 mr-1">
            <Filter className="w-3.5 h-3.5" />
            <span>{t("filters")}</span>
          </span>

          {/* Source filters */}
          <div className="flex rounded-lg bg-slate-900/60 p-0.5 border border-white/5 text-xs">
            <button
              onClick={() => onSourceFilterChange('all')}
              className={`px-2.5 py-1 rounded-md transition-all ${
                sourceFilter === 'all' ? 'bg-amber-500/20 text-amber-300 font-semibold' : 'text-slate-400 hover:text-white'
              }`}
            >
              {t("all-sources")}</button>
            <button
              onClick={() => onSourceFilterChange('manual')}
              className={`px-2.5 py-1 rounded-md transition-all ${
                sourceFilter === 'manual' ? 'bg-amber-500/20 text-amber-300 font-semibold' : 'text-slate-400 hover:text-white'
              }`}
            >
              {t("manual")}</button>
            <button
              onClick={() => onSourceFilterChange('ai')}
              className={`px-2.5 py-1 rounded-md transition-all flex items-center gap-1 ${
                sourceFilter === 'ai' ? 'bg-violet-500/25 text-violet-300 font-semibold' : 'text-slate-400 hover:text-white'
              }`}
            >
              <CpuAi className="w-3 h-3" />
              <span>{t("ai-recipes")}</span>
            </button>
          </div>

          {/* Verification filters */}
          <div className="flex rounded-lg bg-slate-900/60 p-0.5 border border-white/5 text-xs">
            <button
              onClick={() => onVerifyFilterChange('all')}
              className={`px-2.5 py-1 rounded-md transition-all ${
                verifyFilter === 'all' ? 'bg-amber-500/20 text-amber-300 font-semibold' : 'text-slate-400 hover:text-white'
              }`}
            >
              {t("all-statuses")}</button>
            <button
              onClick={() => onVerifyFilterChange('true')}
              className={`px-2.5 py-1 rounded-md transition-all flex items-center gap-1 ${
                verifyFilter === 'true' ? 'bg-emerald-500/25 text-emerald-300 font-semibold' : 'text-slate-400 hover:text-white'
              }`}
            >
              <CheckCircle2 className="w-3 h-3 text-emerald-400" />
              <span>{t("verified")}</span>
            </button>
            <button
              onClick={() => onVerifyFilterChange('false')}
              className={`px-2.5 py-1 rounded-md transition-all flex items-center gap-1 ${
                verifyFilter === 'false' ? 'bg-amber-500/25 text-amber-300 font-semibold' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Clock className="w-3 h-3 text-amber-400" />
              <span>{t("pending")}</span>
            </button>
          </div>
        </div>

        {/* Count summary */}
        <span className="text-xs text-slate-400">
          {t("total")}{' '}<strong className="text-white font-mono">{total}</strong> {' '}{t("recipes-found-suffix")}</span>
      </div>

      {/* Recipes Cards Grid */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 text-slate-400 space-y-3">
          <div className="w-8 h-8 border-3 border-amber-500/30 border-t-amber-400 rounded-full animate-spin" />
          <p className="text-sm">{t("loading-recipes")}</p>
        </div>
      ) : recipes.length === 0 ? (
        <div className="text-center py-16 glass-card rounded-2xl border border-white/5 space-y-3">
          <div className="text-4xl">🍲</div>
          <p className="text-base font-semibold text-white">{t("no-recipes-found")}</p>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            {t("no-recipes-description")}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {recipes.map((recipe) => {
            const isAi = recipe.sourceType === 'ai' || (recipe.id && recipe.id.startsWith('ai-'));
            const cover = recipe.image || (recipe.coverImages && recipe.coverImages[0]);

            return (
              <div
                key={recipe.id || recipe.slug || recipe._id}
                className="glass-card rounded-2xl p-4 flex flex-col justify-between group hover:border-amber-500/30 transition-all"
              >
                <div>
                  {/* Thumbnail / Header */}
                  <div className="flex items-start gap-3 mb-3">
                    <div className="w-16 h-16 rounded-xl bg-slate-800/80 border border-white/5 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform overflow-hidden relative">
                      {cover ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={resolveImageUrl(cover)}
                          alt={recipe.nameBn}
                          className="size-full object-cover"
                          onError={(e) => {
                            const target = e.currentTarget;
                            target.style.display = 'none';
                            const parent = target.parentElement;
                            const fallback = parent?.querySelector('.recipe-card-fallback');
                            if (fallback) fallback.classList.remove('hidden');
                          }}
                        />
                      ) : null}
                      <div className={`recipe-card-fallback size-full flex items-center justify-center text-3xl ${cover ? 'hidden' : ''}`}>
                        {recipe.emoji || '🍲'}
                      </div>
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {isAi ? (
                          <span className="inline-flex items-center gap-0.5 text-[10px] font-bold px-1.5 py-0.5 rounded bg-violet-500/20 text-violet-300 border border-violet-500/30">
                            <CpuAi className="w-2.5 h-2.5" /> AI
                          </span>
                        ) : (
                          <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 border border-white/5">
                            {t("manual")}</span>
                        )}

                        {/* 1-Click Verification Toggle Button */}
                        <button
                          onClick={() => onToggleVerify(recipe)}
                          className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full transition-all cursor-pointer ${
                            recipe.isVerified
                              ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/30 shadow-sm shadow-emerald-500/10'
                              : 'bg-amber-500/15 text-amber-400 border border-amber-500/30 hover:bg-amber-500/30'
                          }`}
                          title={t("click-to-toggle-verification")}
                        >
                          {recipe.isVerified ? (
                            <>
                              <CheckCircle2 className="w-3 h-3" />
                              <span>{t("verified")}</span>
                            </>
                          ) : (
                            <>
                              <Clock className="w-3 h-3" />
                              <span>{t("pending")}</span>
                            </>
                          )}
                        </button>
                      </div>

                      <h3
                        onClick={() => onOpenDetailModal(recipe)}
                        className="text-base font-bold text-white truncate hover:text-amber-400 transition-colors cursor-pointer mt-1"
                        title={recipe.nameBn}
                      >
                        {recipe.nameBn}
                      </h3>
                      {recipe.nameEn && (
                        <p className="text-[11px] text-slate-400 truncate">{recipe.nameEn}</p>
                      )}
                    </div>
                  </div>

                  {/* Description preview */}
                  {recipe.descriptionBn && (
                    <p className="text-xs text-slate-300 line-clamp-2 mb-3 leading-relaxed">
                      {recipe.descriptionBn}
                    </p>
                  )}

                  {/* Meta Pills */}
                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-400 mb-3">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-900/60 border border-white/5">
                      <Clock className="w-3 h-3 text-amber-400" />
                      <span>{recipe.cookTimeMin} {' '}{t("min")}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-900/60 border border-white/5">
                      <Users className="w-3 h-3 text-cyan-400" />
                      <span>{recipe.servings} {' '}{t("servings-unit")}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-900/60 border border-white/5">
                      <Flame className="w-3 h-3 text-rose-400" />
                      <span className="capitalize">{recipe.difficulty}</span>
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {recipe.ingredients?.length || 0} {' '}{t("ingredients")}</span>
                  </div>
                </div>

                {/* Card Actions Footer */}
                <div className="flex items-center justify-between pt-3 border-t border-white/5 text-xs">
                  <button
                    onClick={() => onOpenDetailModal(recipe)}
                    className="flex items-center gap-1 text-slate-400 hover:text-white transition-colors"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>{t("details")}</span>
                  </button>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => onOpenEditModal(recipe)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-amber-400 hover:bg-white/5 transition-colors"
                      title={t("edit")}
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => onOpenDeleteModal(recipe)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-white/5 transition-colors"
                      title={t("delete")}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-4 border-t border-white/5">
          <span className="text-xs text-slate-400">
            {t("page")}{' '}<strong className="text-white font-mono">{page}</strong> {' '}{t("of")}{' '}
            <strong className="text-white font-mono">{totalPages}</strong>
          </span>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onPageChange(page - 1)}
              disabled={page <= 1 || isLoading}
              className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-medium glass-panel border border-white/10 hover:border-white/20 text-slate-300 disabled:opacity-30 disabled:pointer-events-none transition-all"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>{t("previous")}</span>
            </button>
            <button
              onClick={() => onPageChange(page + 1)}
              disabled={page >= totalPages || isLoading}
              className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-medium glass-panel border border-white/10 hover:border-white/20 text-slate-300 disabled:opacity-30 disabled:pointer-events-none transition-all"
            >
              <span>{t("next")}</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
