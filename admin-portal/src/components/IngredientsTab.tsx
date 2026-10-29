'use client';

import { useTranslation } from 'react-i18next';
import React from 'react';
import {
  Search,
  Plus,
  Filter,
  Edit,
  Trash2,
  Star,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import type { Ingredient } from '@/lib/types';
import { resolveImageUrl } from '@/lib/image';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface IngredientsTabProps {
  ingredients: Ingredient[];
  categories: string[];
  total: number;
  page: number;
  totalPages: number;
  onPageChange: (newPage: number) => void;
  search: string;
  onSearchChange: (search: string) => void;
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
  stapleFilter: string; // 'all', 'true', 'false'
  onStapleFilterChange: (staple: string) => void;
  onOpenCreateModal: () => void;
  onOpenEditModal: (ingredient: Ingredient) => void;
  onOpenDeleteModal: (ingredient: Ingredient) => void;
  isLoading: boolean;
}

const CATEGORY_I18N_KEYS: Record<string, string> = {
  all: 'all-ingredients',
  vegetable: 'category-vegetable',
  protein: 'category-protein-meat',
  spice: 'category-spice',
  dairy: 'category-dairy',
  grain: 'category-grain-rice',
  oil: 'category-oil-ghee',
  oil_fat: 'category-oil-ghee',
  fruit: 'category-fruit',
  staple: 'category-staple',
  other: 'category-other',
};

export const IngredientsTab: React.FC<IngredientsTabProps> = ({
  ingredients,
  categories,
  total,
  page,
  totalPages,
  onPageChange,
  search,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  stapleFilter,
  onStapleFilterChange,
  onOpenCreateModal,
  onOpenEditModal,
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
            placeholder={t("search-ingredients-placeholder")}
            className="h-10 w-full rounded-lg pl-10 pr-4 text-sm"
          />
        </div>

        {/* Add Button */}
        <Button onClick={onOpenCreateModal} className="h-10 shrink-0 rounded-lg px-4 text-sm font-semibold">
          <Plus className="h-4 w-4" />
          <span>{t("add-ingredient")}</span>
        </Button>
      </div>

      {/* Filter Chips Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-400 flex items-center gap-1 mr-1">
            <Filter className="w-3.5 h-3.5" />
            <span>{t("category")}</span>
          </span>

          {/* Category Tabs */}
          <div className="flex flex-wrap rounded-lg bg-slate-900/60 p-0.5 border border-white/5 text-xs">
            <button
              onClick={() => onCategoryChange('all')}
              className={`px-2.5 py-1 rounded-md transition-all ${
                selectedCategory === 'all'
                  ? 'bg-cyan-500/20 text-cyan-300 font-semibold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {t("all-count-prefix")}{total})
            </button>
            {categories.slice(0, 7).map((cat) => (
              <button
                key={cat}
                onClick={() => onCategoryChange(cat)}
                className={`px-2.5 py-1 rounded-md transition-all capitalize ${
                  selectedCategory === cat
                    ? 'bg-cyan-500/20 text-cyan-300 font-semibold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {CATEGORY_I18N_KEYS[cat] ? t(CATEGORY_I18N_KEYS[cat] as any) : cat}
              </button>
            ))}
          </div>

          {/* Staple Filter */}
          <div className="flex rounded-lg bg-slate-900/60 p-0.5 border border-white/5 text-xs">
            <button
              onClick={() => onStapleFilterChange('all')}
              className={`px-2 py-1 rounded-md transition-all ${
                stapleFilter === 'all' ? 'bg-amber-500/20 text-amber-300 font-semibold' : 'text-slate-400 hover:text-white'
              }`}
            >
              {t("all")}</button>
            <button
              onClick={() => onStapleFilterChange('true')}
              className={`px-2 py-1 rounded-md transition-all flex items-center gap-1 ${
                stapleFilter === 'true' ? 'bg-amber-500/25 text-amber-300 font-semibold' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
              <span>{t("staple")}</span>
            </button>
          </div>
        </div>

        <span className="text-xs text-slate-400">
          {t("total")}{' '}<strong className="text-white font-mono">{total}</strong> {' '}{t("ingredients-found-suffix")}</span>
      </div>

      {/* Grid of Ingredients */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 text-slate-400 space-y-3">
          <div className="w-8 h-8 border-3 border-cyan-500/30 border-t-cyan-400 rounded-full animate-spin" />
          <p className="text-sm">{t("loading-ingredients")}</p>
        </div>
      ) : ingredients.length === 0 ? (
        <div className="text-center py-16 glass-card rounded-2xl border border-white/5 space-y-3">
          <div className="text-4xl">🥕</div>
          <p className="text-base font-semibold text-white">{t("no-ingredients-found")}</p>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            {t("no-ingredients-description")}</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
          {ingredients.map((ing) => {
            const isStaple = ing.staple !== undefined ? Boolean(ing.staple) : ing.category === 'staple';

            return (
              <div
                key={ing.slug || ing.id || ing._id}
                className="glass-card rounded-xl p-3 flex flex-col justify-between group hover:border-cyan-500/30 transition-all relative overflow-hidden"
              >
                {/* Staple Badge */}
                {isStaple && (
                  <div
                    className="absolute top-2 right-2 text-amber-400"
                    title={t("staple-ingredient")}
                  >
                    <Star className="w-3.5 h-3.5 fill-amber-400" />
                  </div>
                )}

                <div>
                  {/* Thumbnail */}
                  <div className="h-20 w-full rounded-lg bg-slate-900/80 flex items-center justify-center mb-2 overflow-hidden border border-white/5">
                    {ing.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={resolveImageUrl(ing.image)}
                        alt={ing.nameBn}
                        className="h-full w-full object-cover group-hover:scale-105 transition-transform"
                        onError={(e) => {
                          (e.target as any).style.display = 'none';
                        }}
                      />
                    ) : (
                      <span className="text-3xl">{ing.emoji || '🌿'}</span>
                    )}
                  </div>

                  {/* Name */}
                  <h4 className="text-sm font-bold text-white truncate" title={ing.nameBn}>
                    {ing.nameBn}
                  </h4>
                  {ing.nameEn && (
                    <p className="text-[11px] text-slate-400 truncate">{ing.nameEn}</p>
                  )}

                  {/* Category Pill */}
                  <div className="mt-1.5 flex items-center justify-between">
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-cyan-300 font-mono border border-white/5 capitalize truncate">
                      {CATEGORY_I18N_KEYS[ing.category] ? t(CATEGORY_I18N_KEYS[ing.category] as any) : ing.category}
                    </span>
                    <span className="text-[10px] text-slate-500 font-mono truncate max-w-[60px]" title={ing.slug}>
                      {ing.slug}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center justify-end gap-1 mt-2.5 pt-2 border-t border-white/5">
                  <button
                    onClick={() => onOpenEditModal(ing)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-cyan-400 hover:bg-white/5 transition-colors"
                    title={t("edit")}
                  >
                    <Edit className="w-3 h-3" />
                  </button>
                  <button
                    onClick={() => onOpenDeleteModal(ing)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-white/5 transition-colors"
                    title={t("delete")}
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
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
