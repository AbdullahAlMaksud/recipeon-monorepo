'use client';

import React from 'react';
import { ChefHat, CheckCircle2, Clock, Sparkles, Carrot, Layers, ArrowUpRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { PortalStats } from '@/lib/types';
import type { TabType } from './Navbar';

interface StatsOverviewProps {
  stats: PortalStats | null;
  onNavigateTab: (tab: TabType) => void;
}

export const StatsOverview: React.FC<StatsOverviewProps> = ({ stats, onNavigateTab }) => {
  const { t } = useTranslation();
  const statCards = [
    {
      label: t('মোট রেসিপি (Total)'),
      value: stats?.totalRecipes ?? '—',
      icon: ChefHat,
      detailOne: `${stats?.verifiedRecipes ?? 0} ${t('ভেরিফাইড')}`,
      detailTwo: `${stats?.unverifiedRecipes ?? 0} ${t('পেন্ডিং')}`,
      target: 'recipes' as const,
    },
    {
      label: t('এআই রেসিপি ড্রাফট'),
      value: stats?.aiDraftsCount ?? '—',
      icon: Sparkles,
      detailOne: t('ভেরিফিকেশন প্রয়োজন'),
      detailTwo: t('ল্যাবে যান &rarr;'),
      target: 'ai-lab' as const,
    },
    {
      label: t('মোট উপকরণ (Ingredients)'),
      value: stats?.totalIngredients ?? '—',
      icon: Carrot,
      detailOne: `${stats?.stapleIngredients ?? 0} ${t('নিত্যপ্রয়োজনীয়')}`,
      detailTwo: t('ক্যাটালগ রেডি'),
      target: 'ingredients' as const,
    },
    {
      label: t('অফলাইন সিঙ্ক ইঞ্জিন'),
      value: t('স্বয়ংক্রিয় সিঙ্ক'),
      icon: Layers,
      detailOne: 'MongoDB',
      detailTwo: t('লোকাল/ক্লাউড রেডি'),
      target: 'overview' as const,
    },
  ];

  return (
    <div className="space-y-7">
      <Card className="overflow-hidden rounded-xl border-zinc-200 bg-white shadow-sm">
        <CardHeader className="gap-3 p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline" className="rounded-md border-zinc-200 bg-zinc-50 px-2.5 py-1 font-medium text-zinc-600">
              {t('✨ Recipeon অ্যাডমিন হাব')}
            </Badge>
            <Badge variant="secondary" className="rounded-md px-2.5 py-1 font-medium">
              <span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-zinc-900" />
              {t('Live workspace')}
            </Badge>
          </div>
          <CardTitle className="max-w-3xl text-2xl font-semibold tracking-tight text-zinc-950 sm:text-3xl">
            {t('রেসিপি ও উপকরণ ম্যানেজমেন্ট কন্ট্রোল')}
          </CardTitle>
          <CardDescription className="max-w-3xl text-sm leading-7 text-zinc-600 sm:text-base">
            {t('এখানে সহজেই রেসিপি ও উপকরণ যোগ, এডিট বা ডিলিট করতে পারবেন। এআই দ্বারা তৈরি নতুন নতুন রেসিপি আইডিয়াগুলো রিভিউ করে ১-ক্লিকেই ভেরিফাই ও পাবলিশ করতে পারবেন।')}
          </CardDescription>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((item, index) => {
          const Icon = item.icon;
          return (
            <Card
              key={item.target + item.label}
              role="button"
              tabIndex={0}
              onClick={() => onNavigateTab(item.target)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  onNavigateTab(item.target);
                }
              }}
              className="dashboard-stat-card rounded-xl border-zinc-200 bg-white shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-zinc-400"
            >
              <CardContent className="p-5">
                <div className="mb-5 flex items-center justify-between">
                  <div className="grid h-10 w-10 place-items-center rounded-lg border border-zinc-200 bg-zinc-50 text-zinc-700">
                    <Icon className="h-5 w-5" />
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-zinc-400" />
                </div>
                <div className="text-sm font-medium text-zinc-600">{item.label}</div>
                <div className={`mt-2 font-semibold tracking-tight text-zinc-950 ${index === 3 ? 'text-xl' : 'text-3xl'}`}>
                  {item.value}
                </div>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 border-t border-zinc-100 pt-3 text-xs text-zinc-500">
                  {index === 0 ? (
                    <>
                      <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5" />{item.detailOne}</span>
                      <span className="inline-flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" />{item.detailTwo}</span>
                    </>
                  ) : (
                    <>
                      <span>{item.detailOne}</span>
                      <span className="font-medium text-zinc-700">{item.detailTwo}</span>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-zinc-200 bg-zinc-50 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="text-sm font-medium text-zinc-900">{t('ভেরিফাই ও এডিট করুন')}</div>
          <p className="mt-1 text-xs leading-5 text-zinc-500">{t('ব্যবহারকারীদের সিলেক্ট করা উপকরণের ভিত্তিতে AI-র তৈরি আইডিয়া')}</p>
        </div>
        <Button variant="outline" onClick={() => onNavigateTab('ai-lab')} className="w-full bg-white sm:w-auto">
          <Sparkles className="h-4 w-4" />
          {t('ল্যাবে যান &rarr;')}
        </Button>
      </div>
    </div>
  );
};
