'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import {
  Carrot,
  Plus,
  Edit,
  Star,
  LayoutGrid,
  Table as TableIcon,
  ArrowRight,
  Loader2,
} from 'lucide-react';
import type { Ingredient } from '@/lib/types';
import { resolveImageUrl } from '@/lib/image';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { IngredientCard, CATEGORY_I18N_KEYS } from '@/components/IngredientCard';

export interface OverviewIngredientsTableProps {
  ingredients: Ingredient[];
  ingredientsTotal: number;
  isLoading: boolean;
  onOpenCreateIngredient: () => void;
  onOpenEditIngredient: (ingredient: Ingredient) => void;
}

export function OverviewIngredientsTable({
  ingredients,
  ingredientsTotal,
  isLoading,
  onOpenCreateIngredient,
  onOpenEditIngredient,
}: OverviewIngredientsTableProps) {
  const { t, i18n } = useTranslation();
  const isEnglish = i18n.language === 'en';
  const [ingredientViewMode, setIngredientViewMode] = useState<'grid' | 'table'>('grid');
  const recentIngredients = ingredients.slice(0, 12);

  return (
    <div className="w-full rounded-xl border border-border bg-card shadow-xs overflow-hidden">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/80 px-4 py-3.5 bg-muted/30">
        <div className="flex items-center gap-2">
          <div className="flex size-8 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
            <Carrot className="size-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-semibold text-foreground">{t("ingredients-catalog")}</h3>
              <Badge variant="secondary" className="h-5 px-1.5 text-[11px] font-mono">
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground">
              {ingredientsTotal} Items
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* View Mode Switcher Toggle */}
          <div className="inline-flex rounded-lg border border-border bg-muted/50 p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setIngredientViewMode('grid')}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${ingredientViewMode === 'grid'
                ? 'bg-background text-foreground shadow-xs'
                : 'text-muted-foreground hover:text-foreground'
                }`}
              title={t("grid-card-view")}
            >
              <LayoutGrid className="size-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setIngredientViewMode('table')}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${ingredientViewMode === 'table'
                ? 'bg-background text-foreground shadow-xs'
                : 'text-muted-foreground hover:text-foreground'
                }`}
              title={t("table-view")}
            >
              <TableIcon className="size-3.5" />
            </button>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={onOpenCreateIngredient}
            className="h-8 gap-1 px-2.5 text-xs cursor-pointer"
          >
            <Plus className="size-3.5" />
            <span>{t("new-ingredient")}</span>
          </Button>

        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20 text-muted-foreground">
          <Loader2 className="size-6 animate-spin text-amber-500" />
          <span className="ml-2 text-xs">{t("loading-ingredients")}</span>
        </div>
      ) : recentIngredients.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-14 text-center text-muted-foreground">
          <Carrot className="size-8 text-muted-foreground/40 mb-2" />
          <p className="text-sm font-medium text-foreground">{t("no-ingredients")}</p>
          <p className="text-xs text-muted-foreground mt-0.5">{t("add-new-ingredients-to-get-started")}</p>
        </div>
      ) : ingredientViewMode === 'grid' ? (
        /* Card / Grid View */
        <div className="p-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {recentIngredients.map((ing) => (
              <IngredientCard
                key={ing.slug || ing.id || ing._id}
                ingredient={ing}
                onEdit={onOpenEditIngredient}
              />
            ))}
          </div>
        </div>
      ) : (
        /* Table View */
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-border/60 text-muted-foreground text-[11px]">
                <th className="py-2.5 pl-4 pr-3 font-medium">{t("ingredients")}</th>
                <th className="py-2.5 px-3 font-medium">{t("category")}</th>
                <th className="py-2.5 px-3 font-medium">{t("staple")}</th>
                <th className="py-2.5 pl-3 pr-4 text-right font-medium">{t("actions")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {recentIngredients.map((ing) => {
                const isStaple = ing.staple !== undefined ? Boolean(ing.staple) : ing.category === 'staple';
                const catName = ing.category ? (CATEGORY_I18N_KEYS[ing.category] ? t(CATEGORY_I18N_KEYS[ing.category] as any) : ing.category) : '';
                const primaryName = isEnglish && ing.nameEn ? ing.nameEn : ing.nameBn;
                const secondaryName = isEnglish ? ing.nameBn : ing.nameEn;

                return (
                  <tr
                    key={ing.slug || ing.id || ing._id}
                    className="group hover:bg-muted/40 transition-colors"
                  >
                    <td className="py-2.5 pl-4 pr-3">
                      <div className="flex items-center gap-2.5 min-w-[140px]">
                        <div className="size-8 rounded-lg bg-muted flex items-center justify-center overflow-hidden border border-border/60 shrink-0">
                          {ing.image ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={resolveImageUrl(ing.image)}
                              alt={primaryName}
                              className="size-full object-cover"
                              onError={(e) => {
                                (e.target as HTMLElement).style.display = 'none';
                              }}
                            />
                          ) : (
                            <Carrot className="size-4 text-muted-foreground/60" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-foreground truncate">{primaryName}</p>
                          {secondaryName && (
                            <p className="text-[11px] text-muted-foreground truncate">{secondaryName}</p>
                          )}
                        </div>
                      </div>
                    </td>

                    <td className="py-2.5 px-3 text-muted-foreground whitespace-nowrap">
                      <span className="inline-block rounded-md bg-muted px-2 py-0.5 text-[11px]">
                        {catName}
                      </span>
                    </td>

                    <td className="py-2.5 px-3 whitespace-nowrap">
                      {isStaple ? (
                        <span className="inline-flex items-center gap-1 text-[11px] text-amber-600 dark:text-amber-400 font-medium">
                          <Star className="size-3 fill-amber-400 text-amber-400" />
                          <span>{t("yes")}</span>
                        </span>
                      ) : (
                        <span className="text-[11px] text-muted-foreground/70">—</span>
                      )}
                    </td>

                    <td className="py-2.5 pl-3 pr-4 text-right whitespace-nowrap">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => onOpenEditIngredient(ing)}
                        title={t("edit")}
                        className="size-7 text-muted-foreground hover:text-foreground cursor-pointer"
                      >
                        <Edit className="size-3.5" />
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Footer */}
      {recentIngredients.length > 0 && (
        <div className="border-t border-border/60 px-4 py-2 bg-muted/20 text-center">
          <Link
            href="/ingredients"
            className="text-xs font-medium text-muted-foreground hover:text-foreground cursor-pointer inline-flex items-center gap-1"
          >
            <span>{t("view-complete-ingredients-catalog")}</span>
            <ArrowRight className="size-3" />
          </Link>
        </div>
      )}
    </div>
  );
}

export { IngredientCard } from '@/components/IngredientCard';
export default OverviewIngredientsTable;
