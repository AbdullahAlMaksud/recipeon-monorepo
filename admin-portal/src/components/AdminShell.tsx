'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { AppSidebar } from '@/components/app-sidebar';
import { SiteHeader } from '@/components/site-header';
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar';
import { useToast } from '@/components/Toast';
import { useTranslation } from 'react-i18next';

export function AdminShell({ children }: { children: React.ReactNode }) {
  const { t } = useTranslation();
  const { showToast } = useToast();
  const [aiDraftsCount, setAiDraftsCount] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchStats = useCallback(async () => {
    try {
      const res = await fetch('/api/stats');
      const data = await res.json();
      if (data.success && data.stats) {
        setAiDraftsCount(data.stats.aiDraftsCount || 0);
      }
    } catch (e: any) {
      console.warn('Stats fetch error in shell:', e.message);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchStats();
    // Dispatch global event so active sub-page can refresh its data if subscribed
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('recipeon:refresh'));
    }
    setIsRefreshing(false);
    showToast('info', t('ডাটা রিফ্রেশ সম্পন্ন হয়েছে'));
  };

  return (
    <SidebarProvider
      style={
        {
          '--sidebar-width': 'calc(var(--spacing) * 56)',
          '--header-height': 'calc(var(--spacing) * 12)',
        } as React.CSSProperties
      }
    >
      <AppSidebar
        variant="inset"
        aiDraftsCount={aiDraftsCount}
        onRefresh={handleRefresh}
        isRefreshing={isRefreshing}
      />
      <SidebarInset>
        <SiteHeader onRefresh={handleRefresh} isRefreshing={isRefreshing} />
        <div className="flex flex-1 flex-col">
          <div className="@container/main flex flex-1 flex-col gap-2">
            {children}
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
