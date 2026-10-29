'use client';

import React from 'react';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import {
  ChefHat,
  Clock,
  CheckCircle2,
  Plus,
  Eye,
  Edit,
  ArrowRight,
  Loader2,
} from 'lucide-react';
import type { Recipe } from '@/lib/types';
import { resolveImageUrl } from '@/lib/image';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export interface OverviewRecipesTableProps {
  recipes: Recipe[];
  recipesTotal: number;
  isLoading: boolean;
  onOpenCreateRecipe: () => void;
  onToggleRecipeVerify: (recipe: Recipe) => void;
  onOpenRecipeDetail: (recipe: Recipe) => void;
  onOpenEditRecipe: (recipe: Recipe) => void;
}

export function OverviewRecipesTable({
  recipes,
  recipesTotal,
  isLoading,
  onOpenCreateRecipe,
  onToggleRecipeVerify,
  onOpenRecipeDetail,
  onOpenEditRecipe,
}: OverviewRecipesTableProps) {
  const { t, i18n } = useTranslation();
  const isEnglish = i18n.language === 'en';
  const recentRecipes = recipes.slice(0, 6);

  return (
    <div className="flex flex-col rounded-xl border border-border bg-card shadow-xs overflow-hidden">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/80 px-4 py-3.5 bg-muted/30">
        <div className="flex items-center gap-2">
          <div className="flex size-8 items-center justify-center rounded-lg bg-black/10 text-emerald-600 dark:text-emerald-400">
            <ChefHat className="size-4" />
          </div>
          <div>
            <div className="flex items-start flex-col">
              <h3 className="text-sm font-semibold text-foreground">{t("latest-recipes")}</h3>
              <p className="text-xs text-muted-foreground">{recipesTotal} Items</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <Button
            variant="outline"
            size="sm"
            onClick={onOpenCreateRecipe}
            className="h-8 gap-1 px-2.5 text-xs cursor-pointer"
          >
            <Plus className="size-3.5" />
            <span>{t("new")}</span>
          </Button>
        </div>
      </div>

      {/* Table Content */}
      <div className="flex-1 overflow-x-auto">
        {isLoading ? (
          <div className="flex items-center justify-center py-16 text-muted-foreground">
            <Loader2 className="size-6 animate-spin text-primary" />
            <span className="ml-2 text-xs">{t("loading-recipes")}</span>
          </div>
        ) : recentRecipes.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground">
            <ChefHat className="size-8 text-muted-foreground/40 mb-2" />
            <p className="text-sm font-medium text-foreground">{t("no-recipes")}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{t("add-new-recipes-to-get-started")}</p>
          </div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-border/60 text-muted-foreground text-[11px]">
                <th className="py-2.5 pl-4 pr-3 font-medium">{t("recipes")}</th>
                <th className="py-2.5 px-3 font-medium">{t("time-2")}</th>
                <th className="py-2.5 px-3 font-medium">{t("status")}</th>
                <th className="py-2.5 pl-3 pr-4 text-right font-medium">{t("actions")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {recentRecipes.map((recipe) => {
                const cover = recipe.image || (recipe.coverImages && recipe.coverImages[0]);
                const isVerified = Boolean(recipe.isVerified);
                const primaryName = isEnglish && recipe.nameEn ? recipe.nameEn : recipe.nameBn;
                const secondaryName = isEnglish ? recipe.nameBn : recipe.nameEn;

                return (
                  <tr
                    key={recipe.slug || recipe.id || recipe._id}
                    className="group hover:bg-muted/40 transition-colors"
                  >
                    <td className="py-2.5 pl-4 pr-3">
                      <div className="flex items-center gap-2.5 min-w-[140px]">
                        <div className="size-9 rounded-lg bg-muted flex items-center justify-center overflow-hidden border border-border/60 shrink-0 relative">
                          {cover ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={resolveImageUrl(cover)}
                              alt={primaryName}
                              className="size-full object-cover"
                              onError={(e) => {
                                const target = e.currentTarget;
                                target.style.display = 'none';
                                const parent = target.parentElement;
                                const fallback = parent?.querySelector('.recipe-fallback-icon');
                                if (fallback) fallback.classList.remove('hidden');
                              }}
                            />
                          ) : null}
                          <div
                            className={`recipe-fallback-icon size-full flex items-center justify-center ${cover ? 'hidden' : ''}`}
                          >
                            <ChefHat className="size-4 text-muted-foreground/60" />
                          </div>
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-foreground truncate max-w-[160px] sm:max-w-[200px]">
                            {primaryName}
                          </p>
                          {secondaryName && (
                            <p className="text-[11px] text-muted-foreground truncate max-w-[160px] sm:max-w-[200px]">
                              {secondaryName}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>

                    <td className="py-2.5 px-3 text-muted-foreground whitespace-nowrap">
                      {recipe.cookTimeMin ? (
                        <span className="inline-flex items-center gap-1 rounded-smm bg-muted px-2 py-0.5 text-[11px]">
                          <Clock className="size-3 text-muted-foreground" />
                          <span>{recipe.cookTimeMin} {t("min")}</span>
                        </span>
                      ) : (
                        <span className="text-[11px] text-muted-foreground/70">—</span>
                      )}
                    </td>

                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <Button
                        type="button"
                        variant={isVerified ? "default" : "outline"}
                        onClick={() => onToggleRecipeVerify(recipe)}
                        className="cursor-pointer h-7 px-3 rounded-sm"
                        title={t("click-to-toggle-verification-status")}
                      >
                        {isVerified ? (
                          <>
                            <CheckCircle2 className="size-3" />
                            <span>{t("verified")}</span>
                          </>

                        ) : (
                          <div className="flex items-center gap-1">
                            <Clock className="size-3" />
                            <span className="leading-none">{t("pending")}</span>
                          </div>
                        )}
                      </Button>
                    </td>

                    <td className="py-2.5 pl-3 pr-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => onOpenRecipeDetail(recipe)}
                          title={t("view-details")}
                          className="size-7 text-muted-foreground hover:text-foreground cursor-pointer"
                        >
                          <Eye className="size-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => onOpenEditRecipe(recipe)}
                          title={t("edit")}
                          className="size-7 text-muted-foreground hover:text-foreground cursor-pointer"
                        >
                          <Edit className="size-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Footer */}
      {recentRecipes.length > 0 && (
        <div className="border-t border-border/60 px-4 py-2 bg-muted/20 text-center">
          <Link
            href="/recipes"
            className="text-xs font-medium text-muted-foreground hover:text-foreground cursor-pointer inline-flex items-center gap-1"
          >
            <span>{t("view-all-recipes")}</span>
            <ArrowRight className="size-3" />
          </Link>
        </div>
      )}
    </div>
  );
}

export default OverviewRecipesTable;
