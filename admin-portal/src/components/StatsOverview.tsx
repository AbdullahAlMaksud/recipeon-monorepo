'use client';

import React from 'react';
import { ChefHat, CheckCircle2, Clock, Sparkles, Carrot, Layers, ArrowUpRight } from 'lucide-react';
import type { PortalStats } from '@/lib/types';
import type { TabType } from './Navbar';

interface StatsOverviewProps {
  stats: PortalStats | null;
  onNavigateTab: (tab: TabType) => void;
}

export const StatsOverview: React.FC<StatsOverviewProps> = ({ stats, onNavigateTab }) => {
  return (
    <div className="space-y-6">
      {/* Hero Welcome banner */}
      <div className="relative overflow-hidden rounded-2xl p-6 sm:p-8 bg-gradient-to-r from-slate-900 via-slate-800/80 to-slate-900 border border-white/10 shadow-2xl">
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-medium mb-3">
            <span>✨ Recipeon অ্যাডমিন হাব</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white mb-2">
            রেসিপি ও উপকরণ ম্যানেজমেন্ট কন্ট্রোল
          </h1>
          <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
            এখানে সহজেই রেসিপি ও উপকরণ যোগ, এডিট বা ডিলিট করতে পারবেন। এআই দ্বারা তৈরি নতুন নতুন রেসিপি আইডিয়াগুলো রিভিউ করে ১-ক্লিকেই ভেরিফাই ও পাবলিশ করতে পারবেন।
          </p>
        </div>

        <div className="absolute right-0 bottom-0 translate-x-8 translate-y-8 opacity-10 pointer-events-none text-9xl">
          🍲
        </div>
      </div>

      {/* 4 Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Recipes */}
        <div
          onClick={() => onNavigateTab('recipes')}
          className="glass-card rounded-2xl p-5 cursor-pointer group hover:border-amber-500/40"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="h-11 w-11 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 group-hover:scale-105 transition-transform">
              <ChefHat className="w-5 h-5" />
            </div>
            <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-amber-400 transition-colors" />
          </div>
          <span className="text-xs font-medium text-slate-400">মোট রেসিপি (Total)</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-3xl font-bold text-white tracking-tight font-sans">
              {stats?.totalRecipes ?? '...'}
            </span>
            <span className="text-xs text-slate-400">টি কালেকশন</span>
          </div>
          <div className="flex items-center gap-3 mt-3 pt-3 border-t border-white/5 text-xs text-slate-400">
            <span className="flex items-center gap-1 text-emerald-400">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {stats?.verifiedRecipes ?? 0} ভেরিফাইড
            </span>
            <span>•</span>
            <span className="flex items-center gap-1 text-amber-400">
              <Clock className="w-3.5 h-3.5" />
              {stats?.unverifiedRecipes ?? 0} পেন্ডিং
            </span>
          </div>
        </div>

        {/* AI Lab Drafts */}
        <div
          onClick={() => onNavigateTab('ai-lab')}
          className="glass-card rounded-2xl p-5 cursor-pointer group hover:border-violet-500/40 bg-gradient-to-br from-violet-950/20 to-transparent"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="h-11 w-11 rounded-xl bg-violet-500/15 border border-violet-500/30 flex items-center justify-center text-violet-400 group-hover:scale-105 transition-transform">
              <Sparkles className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-violet-500/20 text-violet-300 border border-violet-500/30">
              ভেরিফিকেশন প্রয়োজন
            </span>
          </div>
          <span className="text-xs font-medium text-slate-400">এআই রেসিপি ড্রাফট</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-3xl font-bold text-violet-200 tracking-tight font-sans">
              {stats?.aiDraftsCount ?? '...'}
            </span>
            <span className="text-xs text-slate-400">টি আইডিয়া</span>
          </div>
          <div className="mt-3 pt-3 border-t border-white/5 text-xs text-slate-400 flex items-center justify-between">
            <span>ভেরিফাই ও এডিট করুন</span>
            <span className="text-violet-400 font-medium group-hover:underline flex items-center gap-0.5">
              ল্যাবে যান &rarr;
            </span>
          </div>
        </div>

        {/* Total Ingredients */}
        <div
          onClick={() => onNavigateTab('ingredients')}
          className="glass-card rounded-2xl p-5 cursor-pointer group hover:border-cyan-500/40"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="h-11 w-11 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400 group-hover:scale-105 transition-transform">
              <Carrot className="w-5 h-5" />
            </div>
            <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-cyan-400 transition-colors" />
          </div>
          <span className="text-xs font-medium text-slate-400">মোট উপকরণ (Ingredients)</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-3xl font-bold text-white tracking-tight font-sans">
              {stats?.totalIngredients ?? '...'}
            </span>
            <span className="text-xs text-slate-400">টি আইটেম</span>
          </div>
          <div className="mt-3 pt-3 border-t border-white/5 text-xs text-slate-400 flex items-center justify-between">
            <span className="text-cyan-400 font-medium">
              ★ {stats?.stapleIngredients ?? 0} নিত্যপ্রয়োজনীয়
            </span>
            <span className="text-slate-400">ক্যাটালগ রেডি</span>
          </div>
        </div>

        {/* Database & Sync Status */}
        <div className="glass-card rounded-2xl p-5 border-emerald-500/20 bg-gradient-to-br from-emerald-950/20 to-transparent">
          <div className="flex items-center justify-between mb-3">
            <div className="h-11 w-11 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Layers className="w-5 h-5" />
            </div>
            <span className="flex items-center gap-1.5 text-[11px] font-mono text-emerald-400 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping" />
              Active
            </span>
          </div>
          <span className="text-xs font-medium text-slate-400">অফলাইন সিঙ্ক ইঞ্জিন</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-xl font-bold text-white tracking-tight">
              স্বয়ংক্রিয় সিঙ্ক
            </span>
          </div>
          <div className="mt-3 pt-3 border-t border-white/5 text-xs text-slate-400">
            <p className="line-clamp-1">যেকোনো পরিবর্তন মোবাইল অ্যাপে সাথে সাথে সিঙ্ক হবে</p>
          </div>
        </div>
      </div>
    </div>
  );
};
