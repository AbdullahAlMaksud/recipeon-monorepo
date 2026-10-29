'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import {
  ChefHat,
  CpuAi,
  Carrot,
  Clock,
  CheckCircle2,
  Plus,
  Eye,
  Edit,
  Star,
  LayoutGrid,
  Table as TableIcon,
  ArrowRight,
  Loader2,
} from 'lucide-react';
import type { Recipe, Ingredient, AiRecipeDoc } from '@/lib/types';
import { resolveImageUrl } from '@/lib/image';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface OverviewWidgetsProps {
  recipes: Recipe[];
  recipesTotal: number;
  aiRecipes: (AiRecipeDoc & { isPromoted?: boolean; isVerified?: boolean })[];
  aiRecipesTotal: number;
  ingredients: Ingredient[];
  ingredientsTotal: number;
  isLoadingRecipes: boolean;
  isLoadingAi: boolean;
  isLoadingIngredients: boolean;
  onOpenRecipeDetail: (recipe: Recipe) => void;
  onOpenEditRecipe: (recipe: Recipe) => void;
  onToggleRecipeVerify: (recipe: Recipe) => void;
  onPromoteAiRecipe: (aiRecipe: AiRecipeDoc) => Promise<void>;
  onEditAiRecipe: (aiRecipe: AiRecipeDoc) => void;
  isProcessingAiId: string | null;
  onOpenEditIngredient: (ingredient: Ingredient) => void;
  onOpenCreateIngredient: () => void;
  onOpenCreateRecipe: () => void;
}

const CATEGORY_NAMES_BN: Record<string, string> = {
  all: 'সব উপকরণ',
  vegetable: 'শাকসবজি',
  protein: 'প্রোটিন ও মাংস',
  spice: 'মশলাপাতি',
  dairy: 'দুগ্ধজাত',
  grain: 'শস্য ও চাল',
  oil: 'তেল ও ঘি',
  oil_fat: 'তেল ও ঘি',
  fruit: 'ফলমূল',
  staple: 'নিত্যপ্রয়োজনীয়',
  other: 'অন্যান্য',
};

export function OverviewWidgets({
  recipes,
  recipesTotal,
  aiRecipes,
  aiRecipesTotal,
  ingredients,
  ingredientsTotal,
  isLoadingRecipes,
  isLoadingAi,
  isLoadingIngredients,
  onOpenRecipeDetail,
  onOpenEditRecipe,
  onToggleRecipeVerify,
  onPromoteAiRecipe,
  onEditAiRecipe,
  isProcessingAiId,
  onOpenEditIngredient,
  onOpenCreateIngredient,
  onOpenCreateRecipe,
}: OverviewWidgetsProps) {
  const { t, i18n } = useTranslation();
  const isEnglish = i18n.language === 'en';
  const [ingredientViewMode, setIngredientViewMode] = useState<'grid' | 'table'>('grid');

  const recentRecipes = recipes.slice(0, 6);
  const recentAiRecipes = aiRecipes.slice(0, 6);
  const recentIngredients = ingredients.slice(0, 12);

  return (
    <div className="space-y-6 px-4 lg:px-6">
      {/* Top Section: 2 Columns (Recipes Table + AI Recipes Table) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Column 1: Recent Recipes Table */}
        <div className="flex flex-col rounded-xl border border-border bg-card shadow-xs overflow-hidden">
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/80 px-4 py-3.5 bg-muted/30">
            <div className="flex items-center gap-2">
              <div className="flex size-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                <ChefHat className="size-4" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-semibold text-foreground">{t('সর্বশেষ রেসিপিসমূহ')}</h3>
                  <Badge variant="secondary" className="h-5 px-1.5 text-[11px] font-mono">
                    {recipesTotal}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground">{t('ডাটাবেসের সাম্প্রতিক রেসিপি তালিকা')}</p>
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
                <span>{t('নতুন')}</span>
              </Button>
              <Button
                variant="ghost"
                size="sm"
                asChild
                className="h-8 gap-1 px-2.5 text-xs text-primary cursor-pointer hover:bg-primary/5"
              >
                <Link href="/recipes">
                  <span>{t('সব দেখুন')}</span>
                  <ArrowRight className="size-3" />
                </Link>
              </Button>
            </div>
          </div>

          {/* Table Content */}
          <div className="flex-1 overflow-x-auto">
            {isLoadingRecipes ? (
              <div className="flex items-center justify-center py-16 text-muted-foreground">
                <Loader2 className="size-6 animate-spin text-primary" />
                <span className="ml-2 text-xs">{t('রেসিপি লোড হচ্ছে...')}</span>
              </div>
            ) : recentRecipes.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground">
                <ChefHat className="size-8 text-muted-foreground/40 mb-2" />
                <p className="text-sm font-medium text-foreground">{t('কোনো রেসিপি নেই')}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{t('নতুন রেসিপি যোগ করে শুরু করুন।')}</p>
              </div>
            ) : (
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-border/60 text-muted-foreground text-[11px]">
                    <th className="py-2.5 pl-4 pr-3 font-medium">{t('রেসিপি')}</th>
                    <th className="py-2.5 px-3 font-medium">{t('সময়')}</th>
                    <th className="py-2.5 px-3 font-medium">{t('স্ট্যাটাস')}</th>
                    <th className="py-2.5 pl-3 pr-4 text-right font-medium">{t('অ্যাকশন')}</th>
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
                            <div className="size-9 rounded-lg bg-muted flex items-center justify-center overflow-hidden border border-border/60 shrink-0">
                              {cover ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={resolveImageUrl(cover)}
                                  alt={primaryName}
                                  className="size-full object-cover"
                                  onError={(e) => {
                                    (e.target as HTMLElement).style.display = 'none';
                                  }}
                                />
                              ) : (
                                <ChefHat className="size-4 text-muted-foreground/60" />
                              )}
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
                            <span className="inline-flex items-center gap-1 rounded-md bg-muted px-2 py-0.5 text-[11px]">
                              <Clock className="size-3 text-muted-foreground" />
                              <span>{recipe.cookTimeMin} {t('মি.')}</span>
                            </span>
                          ) : (
                            <span className="text-[11px] text-muted-foreground/70">—</span>
                          )}
                        </td>

                        <td className="py-2.5 px-3 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => onToggleRecipeVerify(recipe)}
                            className="cursor-pointer"
                            title={t('ভেরিফিকেশন স্ট্যাটাস পরিবর্তন করতে ক্লিক করুন')}
                          >
                            {isVerified ? (
                              <Badge
                                variant="outline"
                                className="gap-1 border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-medium"
                              >
                                <CheckCircle2 className="size-3" />
                                <span>{t('ভেরিফাইড')}</span>
                              </Badge>
                            ) : (
                              <Badge
                                variant="outline"
                                className="gap-1 border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400 text-[10px] font-medium"
                              >
                                <Clock className="size-3" />
                                <span>{t('পেন্ডিং')}</span>
                              </Badge>
                            )}
                          </button>
                        </td>

                        <td className="py-2.5 pl-3 pr-4 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => onOpenRecipeDetail(recipe)}
                              title={t('বিস্তারিত দেখুন')}
                              className="size-7 text-muted-foreground hover:text-foreground cursor-pointer"
                            >
                              <Eye className="size-3.5" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => onOpenEditRecipe(recipe)}
                              title={t('এডিট করুন')}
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
                <span>{t('সব রেসিপি দেখতে ক্লিক করুন')}</span>
                <ArrowRight className="size-3" />
              </Link>
            </div>
          )}
        </div>

        {/* Column 2: AI Recipes Drafts Table */}
        <div className="flex flex-col rounded-xl border border-border bg-card shadow-xs overflow-hidden">
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/80 px-4 py-3.5 bg-muted/30">
            <div className="flex items-center gap-2">
              <div className="flex size-8 items-center justify-center rounded-lg bg-violet-500/10 text-violet-600 dark:text-violet-400">
                <CpuAi className="size-4" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-semibold text-foreground">{t('এআই রেসিপি ড্রাফট')}</h3>
                  <Badge variant="secondary" className="h-5 px-1.5 text-[11px] font-mono">
                    {aiRecipesTotal}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground">{t('ব্যবহারকারীদের সিলেক্ট করা উপকরণের এআই আইডিয়া')}</p>
              </div>
            </div>

            <Button
              variant="ghost"
              size="sm"
              asChild
              className="h-8 gap-1 px-2.5 text-xs text-violet-600 dark:text-violet-400 cursor-pointer hover:bg-violet-500/10"
            >
              <Link href="/ai-lab">
                <span>{t('ল্যাবে যান')}</span>
                <ArrowRight className="size-3" />
              </Link>
            </Button>
          </div>

          {/* Table Content */}
          <div className="flex-1 overflow-x-auto">
            {isLoadingAi ? (
              <div className="flex items-center justify-center py-16 text-muted-foreground">
                <Loader2 className="size-6 animate-spin text-violet-500" />
                <span className="ml-2 text-xs">{t('এআই রেসিপি লোড হচ্ছে...')}</span>
              </div>
            ) : recentAiRecipes.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground">
                <CpuAi className="size-8 text-muted-foreground/40 mb-2" />
                <p className="text-sm font-medium text-foreground">{t('কোনো এআই ড্রাফট সংরক্ষিত নেই')}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{t('নতুন এআই ড্রাফট তৈরি হলে এখানে প্রদর্শিত হবে।')}</p>
              </div>
            ) : (
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-border/60 text-muted-foreground text-[11px]">
                    <th className="py-2.5 pl-4 pr-3 font-medium">{t('এআই রেসিপি')}</th>
                    <th className="py-2.5 px-3 font-medium">{t('উপকরণ')}</th>
                    <th className="py-2.5 px-3 font-medium">{t('স্ট্যাটাস')}</th>
                    <th className="py-2.5 pl-3 pr-4 text-right font-medium">{t('অ্যাকশন')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/40">
                  {recentAiRecipes.map((ai) => {
                    const isProcessing = isProcessingAiId === ai.recipeId;
                    const ingCount = ai.ingredients?.length ?? 0;
                    const isPromoted = Boolean(ai.isPromoted);
                    const primaryName = isEnglish && ai.nameEn ? ai.nameEn : ai.nameBn;
                    const secondaryName = isEnglish ? ai.nameBn : ai.nameEn;

                    return (
                      <tr
                        key={ai.recipeId || ai._id}
                        className="group hover:bg-muted/40 transition-colors"
                      >
                        <td className="py-2.5 pl-4 pr-3">
                          <div className="flex items-center gap-2 min-w-[140px]">
                            <div className="size-8 rounded-lg bg-violet-500/10 text-violet-600 dark:text-violet-400 flex items-center justify-center shrink-0 border border-violet-500/20">
                              <CpuAi className="size-3.5" />
                            </div>
                            <div className="min-w-0">
                              <p className="font-medium text-foreground truncate max-w-[150px] sm:max-w-[180px]">
                                {primaryName}
                              </p>
                              {secondaryName && (
                                <p className="text-[11px] text-muted-foreground truncate max-w-[150px] sm:max-w-[180px]">
                                  {secondaryName}
                                </p>
                              )}
                            </div>
                          </div>
                        </td>

                        <td className="py-2.5 px-3 text-muted-foreground whitespace-nowrap">
                          <span className="text-[11px]">
                            {ingCount} {t('টি')}
                          </span>
                        </td>

                        <td className="py-2.5 px-3 whitespace-nowrap">
                          {isPromoted ? (
                            <Badge
                              variant="outline"
                              className="gap-1 border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px]"
                            >
                              <CheckCircle2 className="size-3" />
                              <span>{t('পাবলিশড')}</span>
                            </Badge>
                          ) : (
                            <Badge
                              variant="outline"
                              className="border-violet-500/30 bg-violet-500/10 text-violet-600 dark:text-violet-400 text-[10px]"
                            >
                              {t('ড্রাফট')}
                            </Badge>
                          )}
                        </td>

                        <td className="py-2.5 pl-3 pr-4 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1.5">
                            {!isPromoted && (
                              <Button
                                variant="outline"
                                size="sm"
                                disabled={isProcessing}
                                onClick={() => onPromoteAiRecipe(ai)}
                                className="h-7 px-2 text-[11px] font-medium border-emerald-500/40 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/10 cursor-pointer"
                              >
                                {isProcessing ? (
                                  <Loader2 className="size-3 animate-spin" />
                                ) : (
                                  <span>{t('ভেরিফাই')}</span>
                                )}
                              </Button>
                            )}
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => onEditAiRecipe(ai)}
                              title={t('এডিট করুন')}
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
          {recentAiRecipes.length > 0 && (
            <div className="border-t border-border/60 px-4 py-2 bg-muted/20 text-center">
              <Link
                href="/ai-lab"
                className="text-xs font-medium text-muted-foreground hover:text-foreground cursor-pointer inline-flex items-center gap-1"
              >
                <span>{t('এআই ল্যাবে সব ড্রাফট ব্রাউজ করুন')}</span>
                <ArrowRight className="size-3" />
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Section: 1 Column (Ingredients in Grid/Card View with Toggle) */}
      <div className="w-full rounded-xl border border-border bg-card shadow-xs overflow-hidden">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/80 px-4 py-3.5 bg-muted/30">
          <div className="flex items-center gap-2">
            <div className="flex size-8 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <Carrot className="size-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-semibold text-foreground">{t('উপকরণ ক্যাটালগ')}</h3>
                <Badge variant="secondary" className="h-5 px-1.5 text-[11px] font-mono">
                  {ingredientsTotal}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground">{t('স্মার্ট ফ্রিজ ও রেসিপি তৈরির উপকরণ ডাটাবেস')}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* View Mode Switcher Toggle */}
            <div className="inline-flex rounded-lg border border-border bg-muted/50 p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setIngredientViewMode('grid')}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  ingredientViewMode === 'grid'
                    ? 'bg-background text-foreground shadow-xs'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
                title={t('গ্রিড/কার্ড ভিউ')}
              >
                <LayoutGrid className="size-3.5" />
                <span>{t('কার্ড ভিউ')}</span>
              </button>
              <button
                type="button"
                onClick={() => setIngredientViewMode('table')}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  ingredientViewMode === 'table'
                    ? 'bg-background text-foreground shadow-xs'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
                title={t('টেবিল ভিউ')}
              >
                <TableIcon className="size-3.5" />
                <span>{t('টেবিল ভিউ')}</span>
              </button>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={onOpenCreateIngredient}
              className="h-8 gap-1 px-2.5 text-xs cursor-pointer"
            >
              <Plus className="size-3.5" />
              <span>{t('নতুন উপকরণ')}</span>
            </Button>

            <Button
              variant="ghost"
              size="sm"
              asChild
              className="h-8 gap-1 px-2.5 text-xs text-primary cursor-pointer hover:bg-primary/5"
            >
              <Link href="/ingredients">
                <span>{t('সব দেখুন')}</span>
                <ArrowRight className="size-3" />
              </Link>
            </Button>
          </div>
        </div>

        {/* Content */}
        {isLoadingIngredients ? (
          <div className="flex items-center justify-center py-20 text-muted-foreground">
            <Loader2 className="size-6 animate-spin text-amber-500" />
            <span className="ml-2 text-xs">{t('উপকরণ লোড হচ্ছে...')}</span>
          </div>
        ) : recentIngredients.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-14 text-center text-muted-foreground">
            <Carrot className="size-8 text-muted-foreground/40 mb-2" />
            <p className="text-sm font-medium text-foreground">{t('কোনো উপকরণ নেই')}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{t('নতুন উপকরণ যোগ করে শুরু করুন।')}</p>
          </div>
        ) : ingredientViewMode === 'grid' ? (
          /* 1 Column Container -> Card / Grid View */
          <div className="p-4">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
              {recentIngredients.map((ing) => {
                const isStaple = Boolean(ing.staple || ing.category === 'staple');
                const catName = ing.category ? t(CATEGORY_NAMES_BN[ing.category] || ing.category) : '';
                const primaryName = isEnglish && ing.nameEn ? ing.nameEn : ing.nameBn;
                const secondaryName = isEnglish ? ing.nameBn : ing.nameEn;

                return (
                  <div
                    key={ing.slug || ing.id || ing._id}
                    onClick={() => onOpenEditIngredient(ing)}
                    className="group relative flex flex-col justify-between rounded-xl border border-border/70 bg-card p-3 transition-all hover:border-primary/40 hover:shadow-xs cursor-pointer"
                  >
                    {isStaple && (
                      <div
                        className="absolute right-2 top-2 text-amber-500"
                        title={t('নিত্যপ্রয়োজনীয়')}
                      >
                        <Star className="size-3.5 fill-amber-400 text-amber-400" />
                      </div>
                    )}

                    <div>
                      {/* Image Thumbnail */}
                      <div className="mb-2.5 flex h-20 w-full items-center justify-center overflow-hidden rounded-lg bg-muted border border-border/50">
                        {ing.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={resolveImageUrl(ing.image)}
                            alt={primaryName}
                            className="size-full object-cover transition-transform group-hover:scale-105"
                            onError={(e) => {
                              (e.target as HTMLElement).style.display = 'none';
                            }}
                          />
                        ) : (
                          <Carrot className="size-6 text-muted-foreground/60 transition-transform group-hover:scale-105" />
                        )}
                      </div>

                      {/* Name */}
                      <p className="font-semibold text-xs text-foreground truncate group-hover:text-primary transition-colors">
                        {primaryName}
                      </p>
                      {secondaryName && (
                        <p className="text-[11px] text-muted-foreground truncate">
                          {secondaryName}
                        </p>
                      )}
                    </div>

                    {/* Category pill */}
                    <div className="mt-2.5 flex items-center justify-between pt-1 border-t border-border/40">
                      <span className="text-[10px] text-muted-foreground truncate">
                        {catName}
                      </span>
                      <Edit className="size-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          /* Table View */
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-border/60 text-muted-foreground text-[11px]">
                  <th className="py-2.5 pl-4 pr-3 font-medium">{t('উপকরণ')}</th>
                  <th className="py-2.5 px-3 font-medium">{t('ক্যাটাগরি')}</th>
                  <th className="py-2.5 px-3 font-medium">{t('স্ট্যাপল')}</th>
                  <th className="py-2.5 pl-3 pr-4 text-right font-medium">{t('অ্যাকশন')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/40">
                {recentIngredients.map((ing) => {
                  const isStaple = Boolean(ing.staple || ing.category === 'staple');
                  const catName = ing.category ? t(CATEGORY_NAMES_BN[ing.category] || ing.category) : '';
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
                            <span>{t('হ্যাঁ')}</span>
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
                          title={t('এডিট করুন')}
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
              <span>{t('সব উপকরণ ক্যাটালগ দেখতে ক্লিক করুন')}</span>
              <ArrowRight className="size-3" />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default OverviewWidgets;
