'use client';

import React from 'react';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import {
  CpuAi,
  CheckCircle2,
  Edit,
  ArrowRight,
  Loader2,
} from 'lucide-react';
import type { AiRecipeDoc } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useRouter } from 'next/navigation';

export interface OverviewAiRecipesTableProps {
  aiRecipes: (AiRecipeDoc & { isPromoted?: boolean; isVerified?: boolean })[];
  aiRecipesTotal: number;
  isLoading: boolean;
  onPromoteAiRecipe: (aiRecipe: AiRecipeDoc) => Promise<void>;
  onEditAiRecipe: (aiRecipe: AiRecipeDoc) => void;
  isProcessingAiId: string | null;
}

export function OverviewAiRecipesTable({
  aiRecipes,
  aiRecipesTotal,
  isLoading,
  onPromoteAiRecipe,
  onEditAiRecipe,
  isProcessingAiId,
}: OverviewAiRecipesTableProps) {

  const router = useRouter()
  const { t, i18n } = useTranslation();
  const isEnglish = i18n.language === 'en';
  const recentAiRecipes = aiRecipes.slice(0, 6);


  const openAiLab = () => {
    router.push('/ai-lab');
  };
  return (
    <div className="flex flex-col rounded-xl border border-border bg-card shadow-xs overflow-hidden">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/80 px-4 py-3.5 bg-muted/30">
        <div className="flex items-center gap-2">
          <div className="flex size-8 items-center justify-center rounded-lg bg-black/10 text-violet-600">
            <CpuAi className="size-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-semibold text-foreground">{t("ai-recipe-drafts")}</h3>
              <Badge variant="secondary" className="h-5 px-1.5 text-[11px] font-mono">
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground">
              {aiRecipesTotal} Items</p>
          </div>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={openAiLab}
          className="h-8 gap-1 px-2.5 text-xs cursor-pointer"
        >
          <span>{t("open-lab")}</span>
          <ArrowRight className="size-3" />
        </Button>
      </div>

      {/* Table Content */}
      <div className="flex-1 overflow-x-auto">
        {isLoading ? (
          <div className="flex items-center justify-center py-16 text-muted-foreground">
            <Loader2 className="size-6 animate-spin text-violet-500" />
            <span className="ml-2 text-xs">{t("loading-ai-recipes")}</span>
          </div>
        ) : recentAiRecipes.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground">
            <CpuAi className="size-8 text-muted-foreground/40 mb-2" />
            <p className="text-sm font-medium text-foreground">{t("no-ai-drafts-saved")}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{t("new-ai-drafts-will-appear-here")}</p>
          </div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-border/60 text-muted-foreground text-[11px]">
                <th className="py-2.5 pl-4 pr-3 font-medium">{t("ai-recipes")}</th>
                <th className="py-2.5 px-3 font-medium">{t("ingredients")}</th>
                <th className="py-2.5 px-3 font-medium">{t("status")}</th>
                <th className="py-2.5 pl-3 pr-4 text-right font-medium">{t("actions")}</th>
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
                        <div className="size-8 rounded-lg bg-violet-500/10 text-violet-600 flex items-center justify-center shrink-0 border border-violet-500/20">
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
                        {ingCount} {t("items-count")}
                      </span>
                    </td>

                    <td className="py-2.5 px-3 whitespace-nowrap">
                      {isPromoted ? (
                        <Badge
                          variant="outline"
                          className="gap-1 border-emerald-500/30 bg-emerald-500/10 text-emerald-600 
                          rounded-sm
                          dark:text-emerald-400 text-[10px]"
                        >
                          <CheckCircle2 className="size-3" />
                          <span>{t("published")}</span>
                        </Badge>
                      ) : (
                        <Badge
                          variant="outline"
                          className="border-violet-500/30 bg-violet-500/10 text-violet-600 rounded-sm dark:text-violet-400 text-[10px]"
                        >
                          {t("draft")}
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
                            className="h-7 px-2 text-[11px] font-medium rounded-sm border-emerald-500/40 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/10 cursor-pointer"
                          >
                            {isProcessing ? (
                              <Loader2 className="size-3 animate-spin" />
                            ) : (
                              <span>{t("verify")}</span>
                            )}
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => onEditAiRecipe(ai)}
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
      {recentAiRecipes.length > 0 && (
        <div className="border-t border-border/60 px-4 py-2 bg-muted/20 text-center">
          <Link
            href="/ai-lab"
            className="text-xs font-medium text-muted-foreground hover:text-foreground cursor-pointer inline-flex items-center gap-1"
          >
            <span>{t("browse-all-drafts-in-ai-lab")}</span>
            <ArrowRight className="size-3" />
          </Link>
        </div>
      )}
    </div>
  );
}

export default OverviewAiRecipesTable;
