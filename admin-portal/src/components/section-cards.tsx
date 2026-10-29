"use client"

import { IconChefHat, IconCarrot, IconCircleCheck, IconTrendingUp } from "@tabler/icons-react"
import { CpuAi } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import type { PortalStats } from "@/lib/types"
import { useTranslation } from "react-i18next"

interface SectionCardsProps {
  stats?: PortalStats | null
}

export function SectionCards({ stats }: SectionCardsProps) {
  const { t } = useTranslation()

  const totalRecipes = stats?.totalRecipes ?? 0
  const verifiedRecipes = stats?.verifiedRecipes ?? 0
  const aiDrafts = stats?.aiDraftsCount ?? 0
  const totalIngredients = stats?.totalIngredients ?? 0
  const stapleIngredients = stats?.stapleIngredients ?? 0
  const verifiedPercent = totalRecipes > 0 ? Math.round((verifiedRecipes / totalRecipes) * 100) : 100

  return (
    <div className="grid grid-cols-1 gap-4 px-4 *:data-[slot=card]:bg-gradient-to-t *:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card *:data-[slot=card]:shadow-xs lg:px-6 @xl/main:grid-cols-2 @5xl/main:grid-cols-4 dark:*:data-[slot=card]:bg-card">
      <Card className="@container/card">
        <CardHeader>
          <CardDescription>{t("stat-total-recipes")}</CardDescription>
          <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
            {totalRecipes}
          </CardTitle>
          <CardAction>
            <Badge variant="outline" className="gap-1 text-emerald-600 dark:text-emerald-400">
              <IconChefHat className="size-3.5" />
              {t("catalog")}
            </Badge>
          </CardAction>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1.5 text-sm">
          <div className="line-clamp-1 flex gap-2 font-medium">
            {verifiedRecipes} {t("stat-verified-recipes")} <IconTrendingUp className="size-4 text-emerald-600" />
          </div>
          <div className="text-muted-foreground">
            {t("offline-sync-library")}
          </div>
        </CardFooter>
      </Card>

      <Card className="@container/card">
        <CardHeader>
          <CardDescription>{t("ai-recipe-drafts")}</CardDescription>
          <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
            {aiDrafts}
          </CardTitle>
          <CardAction>
            <Badge variant={aiDrafts > 0 ? "secondary" : "outline"} className="gap-1">
              <CpuAi className="size-3.5 text-violet-500" />
              {aiDrafts > 0 ? t("review-needed") : t("all-reviewed")}
            </Badge>
          </CardAction>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1.5 text-sm">
          <div className="line-clamp-1 flex gap-2 font-medium">
            {aiDrafts > 0 ? `${aiDrafts} ${t("drafts-pending")}` : t("all-drafts-verified")}
          </div>
          <div className="text-muted-foreground">
            {t("1-click-publish-from-ai-lab")}
          </div>
        </CardFooter>
      </Card>

      <Card className="@container/card">
        <CardHeader>
          <CardDescription>{t("verification-rate")}</CardDescription>
          <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
            {verifiedPercent}%
          </CardTitle>
          <CardAction>
            <Badge variant="outline" className="gap-1 text-blue-600 dark:text-blue-400">
              <IconCircleCheck className="size-3.5" />
              {t("quality")}
            </Badge>
          </CardAction>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1.5 text-sm">
          <div className="line-clamp-1 flex gap-2 font-medium">
            {verifiedRecipes} / {totalRecipes} {t("verified")}
          </div>
          <div className="text-muted-foreground">
            {t("verified-cooking-instructions")}
          </div>
        </CardFooter>
      </Card>

      <Card className="@container/card">
        <CardHeader>
          <CardDescription>{t("stat-total-ingredients")}</CardDescription>
          <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
            {totalIngredients}
          </CardTitle>
          <CardAction>
            <Badge variant="outline" className="gap-1 text-amber-600 dark:text-amber-400">
              <IconCarrot className="size-3.5" />
              {stapleIngredients} {t("stat-staple-ingredients")}
            </Badge>
          </CardAction>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1.5 text-sm">
          <div className="line-clamp-1 flex gap-2 font-medium">
            {t("smart-fridge-ingredient-taxonomy")}
          </div>
          <div className="text-muted-foreground">
            {t("with-bengali-english-names")}
          </div>
        </CardFooter>
      </Card>
    </div>
  )
}
