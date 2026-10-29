"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  IconDashboard,
  IconChefHat,
  IconCarrot,
  IconDatabase,
  IconBrandGithub,
  IconRefresh,
} from "@tabler/icons-react"
import { CpuAi } from "lucide-react"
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
import { RecipeonLogo } from "@/components/icons/recipeon-logo"
import { useTranslation } from "react-i18next"

interface AppSidebarProps extends React.ComponentProps<typeof Sidebar> {
  aiDraftsCount?: number
  onRefresh?: () => void
  isRefreshing?: boolean
}

export function AppSidebar({
  aiDraftsCount = 0,
  onRefresh,
  isRefreshing,
  ...props
}: AppSidebarProps) {
  const { t } = useTranslation()
  const pathname = usePathname()

  const navItems = [
    {
      id: "overview",
      title: t("ড্যাশবোর্ড"),
      icon: IconDashboard,
      href: "/",
    },
    {
      id: "recipes",
      title: t("রেসিপি"),
      icon: IconChefHat,
      href: "/recipes",
    },
    {
      id: "ai-lab",
      title: t("এআই ল্যাব"),
      icon: CpuAi,
      badge: aiDraftsCount > 0 ? aiDraftsCount : undefined,
      href: "/ai-lab",
    },
    {
      id: "ingredients",
      title: t("উপকরণ"),
      icon: IconCarrot,
      href: "/ingredients",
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
              asChild
            >
              <Link href="/">
                <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                  <RecipeonLogo className="size-5" />
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-semibold tracking-tight text-foreground">Recipeon</span>
                  <span className="truncate text-xs text-muted-foreground">{t("Admin portal")}</span>
                </div>
              </Link>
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
                const isActive = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href)
                return (
                  <SidebarMenuItem key={item.id}>
                    <SidebarMenuButton
                      asChild
                      tooltip={item.title}
                      isActive={isActive}
                      className="cursor-pointer"
                    >
                      <Link href={item.href}>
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
                      </Link>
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
                <SidebarMenuButton asChild tooltip={t("MongoDB Atlas")}>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <IconDatabase className="size-4 text-emerald-500" />
                    <span>{t("MongoDB Atlas")}</span>
                    <span className="ml-auto size-2 rounded-full bg-emerald-500" />
                  </div>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild tooltip={t("GitHub Assets")}>
                  <a
                    href="https://github.com/AbdullahAlMaksud/recipeon-monorepo"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-xs text-muted-foreground"
                  >
                    <IconBrandGithub className="size-4" />
                    <span>{t("GitHub Assets")}</span>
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
