"use client"

import * as React from "react"
import {
  IconDashboard,
  IconChefHat,
  IconSparkles,
  IconCarrot,
  IconDatabase,
  IconBrandGithub,
  IconRefresh,
} from "@tabler/icons-react"
import { Badge } from "@/components/ui/badge"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
} from "@/components/ui/sidebar"
import { NavUser } from "@/components/nav-user"
import type { TabType } from "@/components/Navbar"
import { useTranslation } from "react-i18next"

interface AppSidebarProps extends React.ComponentProps<typeof Sidebar> {
  activeTab?: TabType
  onTabChange?: (tab: TabType) => void
  aiDraftsCount?: number
  onRefresh?: () => void
  isRefreshing?: boolean
}

export function AppSidebar({
  activeTab = "overview",
  onTabChange = () => {},
  aiDraftsCount = 0,
  onRefresh,
  isRefreshing,
  ...props
}: AppSidebarProps) {
  const { t } = useTranslation()

  const navItems = [
    {
      id: "overview" as TabType,
      title: t("ড্যাশবোর্ড"),
      icon: IconDashboard,
    },
    {
      id: "recipes" as TabType,
      title: t("রেসিপি"),
      icon: IconChefHat,
    },
    {
      id: "ai-lab" as TabType,
      title: t("এআই ল্যাব"),
      icon: IconSparkles,
      badge: aiDraftsCount > 0 ? aiDraftsCount : undefined,
    },
    {
      id: "ingredients" as TabType,
      title: t("উপকরণ"),
      icon: IconCarrot,
    },
  ]

  const user = {
    name: "Recipeon Admin",
    email: "admin@recipeon.app",
    avatar: "",
  }

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              className="data-[slot=sidebar-menu-button]:p-2"
              onClick={() => onTabChange("overview")}
            >
              <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <span className="text-lg">🍲</span>
              </div>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-semibold tracking-tight text-foreground">Recipeon</span>
                <span className="truncate text-xs text-muted-foreground">{t("Admin portal")}</span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        {/* Workspace Nav */}
        <SidebarGroup>
          <SidebarGroupLabel>{t("Workspace")}</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => {
                const Icon = item.icon
                const isActive = activeTab === item.id
                return (
                  <SidebarMenuItem key={item.id}>
                    <SidebarMenuButton
                      tooltip={item.title}
                      isActive={isActive}
                      onClick={() => onTabChange(item.id)}
                      className="cursor-pointer"
                    >
                      <Icon className="size-4 shrink-0" />
                      <span>{item.title}</span>
                      {item.badge !== undefined && (
                        <Badge
                          variant="secondary"
                          className="ml-auto flex size-5 shrink-0 items-center justify-center rounded-full p-0 text-[10px]"
                        >
                          {item.badge}
                        </Badge>
                      )}
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* System & Telemetry */}
        <SidebarGroup className="mt-auto">
          <SidebarGroupLabel>{t("System")}</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild tooltip="MongoDB Atlas">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <IconDatabase className="size-4 text-emerald-500" />
                    <span>MongoDB Atlas</span>
                    <span className="ml-auto size-2 rounded-full bg-emerald-500" />
                  </div>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild tooltip="GitHub Storage">
                  <a
                    href="https://github.com/AbdullahAlMaksud/recipeon-monorepo"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-xs text-muted-foreground"
                  >
                    <IconBrandGithub className="size-4" />
                    <span>GitHub Assets</span>
                  </a>
                </SidebarMenuButton>
              </SidebarMenuItem>
              {onRefresh && (
                <SidebarMenuItem>
                  <SidebarMenuButton
                    onClick={onRefresh}
                    disabled={isRefreshing}
                    tooltip={t("রিফ্রেশ")}
                    className="cursor-pointer text-xs text-muted-foreground"
                  >
                    <IconRefresh className={`size-4 ${isRefreshing ? "animate-spin" : ""}`} />
                    <span>{t("রিফ্রেশ")}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              )}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>
    </Sidebar>
  )
}
