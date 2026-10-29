"use client"

import React from "react"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { SidebarTrigger } from "@/components/ui/sidebar"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { RefreshCw, Database, Languages } from "lucide-react"
import { useTranslation } from "react-i18next"
import type { TabType } from "@/components/Navbar"

interface SiteHeaderProps {
  activeTab?: TabType
  onTabChange?: (tab: TabType) => void
  onRefresh?: () => void
  isRefreshing?: boolean
}

export function SiteHeader({
  activeTab = "overview",
  onTabChange = () => {},
  onRefresh,
  isRefreshing,
}: SiteHeaderProps) {
  const { t, i18n } = useTranslation()
  const currentLanguage = i18n.language || "en"

  const changeLanguage = (lang: string) => {
    if (typeof window !== "undefined") {
      window.localStorage.setItem("recipeon-language", lang)
    }
    void i18n.changeLanguage(lang)
  }

  const getTabLabel = (tab: TabType) => {
    switch (tab) {
      case "overview":
        return t("ড্যাশবোর্ড")
      case "recipes":
        return t("রেসিপি")
      case "ai-lab":
        return t("এআই ল্যাব")
      case "ingredients":
        return t("উপকরণ")
      default:
        return t("ড্যাশবোর্ড")
    }
  }

  return (
    <header className="flex h-(--header-height) shrink-0 items-center gap-2 border-b transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-(--header-height) bg-background/95 backdrop-blur-sm sticky top-0 z-40">
      <div className="flex w-full items-center gap-1 px-4 lg:gap-2 lg:px-6">
        <SidebarTrigger className="-ml-1" />
        <Separator
          orientation="vertical"
          className="mx-2 data-[orientation=vertical]:h-4"
        />
        
        {/* Breadcrumb */}
        <Breadcrumb className="hidden sm:flex">
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink
                href="#"
                onClick={(e) => {
                  e.preventDefault()
                  onTabChange("overview")
                }}
              >
                Recipeon
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>{getTabLabel(activeTab)}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        {/* Right Action Controls */}
        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          {/* MongoDB Live Status */}
          <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-medium bg-muted/50 text-muted-foreground">
            <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
            <Database className="size-3.5" />
            <span>MongoDB Live</span>
          </div>

          {/* Language Switcher */}
          <div className="flex items-center gap-1 rounded-md border bg-muted/40 p-0.5 text-xs">
            <Languages className="ml-1 size-3.5 text-muted-foreground" />
            <button
              type="button"
              onClick={() => changeLanguage("en")}
              className={`rounded px-1.5 py-0.5 font-medium transition-colors ${
                currentLanguage === "en"
                  ? "bg-background text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => changeLanguage("bn")}
              className={`rounded px-1.5 py-0.5 font-medium transition-colors ${
                currentLanguage === "bn"
                  ? "bg-background text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              বাংলা
            </button>
          </div>

          {/* Refresh Button */}
          {onRefresh && (
            <Button
              variant="outline"
              size="icon"
              onClick={onRefresh}
              disabled={isRefreshing}
              title={t("রিফ্রেশ ডাটা")}
              className="size-8"
            >
              <RefreshCw
                className={`size-3.5 ${isRefreshing ? "animate-spin" : ""}`}
              />
            </Button>
          )}
        </div>
      </div>
    </header>
  )
}
