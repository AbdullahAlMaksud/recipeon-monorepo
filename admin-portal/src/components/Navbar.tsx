'use client';

import React from 'react';
import {
  ChefHat,
  Sparkles,
  Carrot,
  LayoutDashboard,
  Database,
  RefreshCw,
  Languages,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export type TabType = 'overview' | 'recipes' | 'ai-lab' | 'ingredients';

interface NavbarProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  aiDraftsCount: number;
  onRefresh: () => void;
  isRefreshing: boolean;
}

const navItems: Array<{ id: TabType; label: string; icon: React.ElementType }> = [
  { id: 'overview', label: 'ড্যাশবোর্ড', icon: LayoutDashboard },
  { id: 'recipes', label: 'রেসিপি', icon: ChefHat },
  { id: 'ai-lab', label: 'এআই ল্যাব', icon: Sparkles },
  { id: 'ingredients', label: 'উপকরণ', icon: Carrot },
];

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  aiDraftsCount,
  onRefresh,
  isRefreshing,
}) => {
  const { t, i18n } = useTranslation();
  const currentLanguage = i18n.resolvedLanguage === 'bn' ? 'bn' : 'en';

  const changeLanguage = (language: 'en' | 'bn') => {
    window.localStorage.setItem('recipeon-language', language);
    void i18n.changeLanguage(language);
  };

  const renderNavItem = (item: (typeof navItems)[number], mobile = false) => {
    const Icon = item.icon;
    const active = activeTab === item.id;
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => setActiveTab(item.id)}
        aria-current={active ? 'page' : undefined}
        data-active={active}
        className={mobile
          ? `inline-flex shrink-0 items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors ${active ? 'bg-zinc-900 text-white' : 'text-zinc-600 hover:bg-zinc-100'}`
          : 'dashboard-nav-button'}
      >
        <Icon className="h-4 w-4 shrink-0" />
        <span>{t(item.label)}</span>
        {item.id === 'ai-lab' && aiDraftsCount > 0 && (
          <Badge variant={active ? 'secondary' : 'outline'} className="ml-auto h-5 min-w-5 justify-center px-1 text-[10px]">
            {aiDraftsCount}
          </Badge>
        )}
      </button>
    );
  };

  const languageControl = (
    <div className="flex items-center gap-1 rounded-lg border border-zinc-200 bg-zinc-50 p-1" aria-label={t('Language')}>
      <Languages className="ml-1.5 h-3.5 w-3.5 text-zinc-500" />
      <button
        type="button"
        onClick={() => changeLanguage('en')}
        aria-pressed={currentLanguage === 'en'}
        className={`rounded-md px-2 py-1 text-xs font-medium transition-colors ${currentLanguage === 'en' ? 'bg-white text-zinc-950 shadow-sm' : 'text-zinc-500 hover:text-zinc-900'}`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => changeLanguage('bn')}
        aria-pressed={currentLanguage === 'bn'}
        className={`rounded-md px-2 py-1 text-xs font-medium transition-colors ${currentLanguage === 'bn' ? 'bg-white text-zinc-950 shadow-sm' : 'text-zinc-500 hover:text-zinc-900'}`}
      >
        {t("বাংলা")}</button>
    </div>
  );

  const refreshButton = (
    <Button
      type="button"
      variant="outline"
      size="icon"
      onClick={onRefresh}
      disabled={isRefreshing}
      title={t('রিফ্রেশ ডাটা')}
      aria-label={t('রিফ্রেশ ডাটা')}
      className="h-9 w-9 bg-white"
    >
      <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
    </Button>
  );

  return (
    <>
      <aside className="dashboard-sidebar" aria-label={t('Main navigation')}>
        <div className="flex items-center gap-3 px-2">
          <div className="dashboard-brand-mark">
            <span className="text-xl" aria-hidden="true">🍲</span>
          </div>
          <div className="min-w-0">
            <div className="text-base font-semibold tracking-tight text-zinc-950">Recipeon</div>
            <div className="mt-0.5 text-xs text-zinc-500">{t('Admin portal')}</div>
          </div>
        </div>

        <div className="mb-3 mt-9 px-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-400">
          {t('Workspace')}
        </div>
        <nav className="flex flex-col gap-1" aria-label={t('Workspace navigation')}>
          {navItems.map((item) => renderNavItem(item))}
        </nav>

        <div className="mt-auto space-y-4">
          <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-3">
            <div className="flex items-center gap-2 text-xs font-medium text-zinc-700">
              <span className="h-2 w-2 rounded-full bg-zinc-900" />
              <Database className="h-3.5 w-3.5 text-zinc-500" />
              {t('MongoDB connection')}
            </div>
            <p className="mt-1.5 pl-[22px] text-[11px] leading-relaxed text-zinc-500">{t('Live status · synced catalog')}</p>
          </div>

          <div className="flex items-center justify-between gap-2">
            {languageControl}
            {refreshButton}
          </div>
          <div className="border-t border-zinc-200 px-2 pt-3 text-[11px] text-zinc-400">
            Recipeon Admin · v1.0
          </div>
        </div>
      </aside>

      <header className="dashboard-mobile-header">
        <div className="flex items-center justify-between gap-3 pb-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="dashboard-brand-mark h-9 w-9 rounded-lg"><span aria-hidden="true">🍲</span></div>
            <div className="min-w-0">
              <div className="text-sm font-semibold text-zinc-950">Recipeon</div>
              <div className="text-[11px] text-zinc-500">{t('Admin portal')}</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {languageControl}
            {refreshButton}
          </div>
        </div>
        <nav className="dashboard-mobile-tabs" aria-label="Mobile navigation">
          {navItems.map((item) => renderNavItem(item, true))}
        </nav>
      </header>
    </>
  );
};
