import React from 'react';
import {
  ArrowRight,
  BookOpen,
  Clapperboard,
  Film,
  Music,
  Wand2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getTodayKey } from '../services/storage';
import { UsageChart } from '../components/UsageChart';
import { TARGET_TOTAL_TEMPLATES } from '../data/templates';

export const DashboardPage: React.FC = () => {
  const {
    history,
    templates,
    dailyUsage,
    setPage,
    sendToEnhancer,
    reopenHistoryItem,
  } = useApp();

  const favoriteCount = history.filter((h) => h.favorite).length;
  const todayCount = dailyUsage[getTodayKey()] ?? 0;
  const recentItems = history.slice(0, 4);
  const featuredTemplates = templates.filter((t) => t.featured).slice(0, 4);

  const quickTools = [
    {
      id: 'enhancer' as const,
      title: 'Prompt Enhancer',
      desc: '13 built-in styles, custom personas, and side-by-side compare',
      icon: Wand2,
    },
    {
      id: 'video' as const,
      title: 'Video Studio',
      desc: 'Text-to-video and reference image-to-video scene briefs',
      icon: Clapperboard,
    },
    {
      id: 'shorts' as const,
      title: 'YouTube Shorts',
      desc: 'Structured hooks, scene beats, voiceover, and thumbnail prompts',
      icon: Film,
    },
    {
      id: 'music' as const,
      title: 'Music Studio',
      desc: 'Original lyrics, BPM/key arrangements, and audio prompts',
      icon: Music,
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Hero Banner */}
      <section className="studio-surface p-6 sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl space-y-2.5">
            <h1 className="text-balance text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              Craft precision prompts across text, cinema, shorts, and sound.
            </h1>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400 sm:text-base">
              A focused creative workspace with offline-ready template storage, iterative refinement studios, and structured exports.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setPage('enhancer')}
              className="btn-primary"
            >
              <Wand2 className="h-4 w-4" />
              Open Prompt Studio
            </button>
            <button
              type="button"
              onClick={() => setPage('templates')}
              className="btn-secondary"
            >
              <BookOpen className="h-4 w-4" />
              Browse Templates
            </button>
          </div>
        </div>
      </section>

      {/* Metrics Row */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        <div className="studio-surface p-4">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Total Prompts</p>
          <p className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {history.length}
          </p>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">Saved locally</p>
        </div>

        <div className="studio-surface p-4">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Favorites</p>
          <p className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {favoriteCount}
          </p>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">Starred outputs</p>
        </div>

        <div className="studio-surface p-4">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Generated Today</p>
          <p className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {todayCount}
          </p>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">Studio runs</p>
        </div>

        <div className="studio-surface p-4">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Templates</p>
          <p className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {templates.length}
            <span className="ml-1 text-xs font-normal text-slate-400">/ {TARGET_TOTAL_TEMPLATES}</span>
          </p>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">Batch 1 ready</p>
        </div>
      </section>

      {/* Studios & Usage Chart */}
      <section className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-3 lg:col-span-2">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Creative Studios</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {quickTools.map((tool) => {
              const Icon = tool.icon;
              return (
                <button
                  key={tool.id}
                  type="button"
                  onClick={() => setPage(tool.id)}
                  className="studio-surface group flex items-center gap-4 p-4 text-left transition hover:border-violet-500/40 dark:hover:border-cyan-400/40"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-600/10 text-violet-600 dark:bg-white/8 dark:text-cyan-400">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-slate-900 dark:text-white">{tool.title}</p>
                    <p className="mt-0.5 line-clamp-1 text-xs text-slate-500 dark:text-slate-400">
                      {tool.desc}
                    </p>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-violet-500 dark:group-hover:text-cyan-400" />
                </button>
              );
            })}
          </div>
        </div>

        <div className="studio-surface p-5">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Weekly Activity
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Generations over the last 7 days</p>
          </div>
          <UsageChart usage={dailyUsage} />
        </div>
      </section>

      {/* Recent Prompts & Featured Templates */}
      <section className="grid gap-5 lg:grid-cols-2">
        <div className="studio-surface p-5">
          <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3 dark:border-white/10">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">Recent Prompts</h2>
            <button
              type="button"
              onClick={() => setPage('history')}
              className="whitespace-nowrap text-xs font-semibold text-violet-600 hover:underline dark:text-cyan-400"
            >
              View All
            </button>
          </div>
          {recentItems.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                No generations yet. Open any studio to craft your first prompt.
              </p>
              <button
                type="button"
                onClick={() => setPage('enhancer')}
                className="btn-secondary mt-4 text-xs"
              >
                Start Enhancing
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-200/80 dark:divide-white/8">
              {recentItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => reopenHistoryItem(item)}
                  className="block w-full py-3 text-left transition hover:opacity-80 first:pt-0 last:pb-0"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                      {item.title}
                    </span>
                    <span className="shrink-0 text-xs capitalize text-slate-500 dark:text-slate-400">
                      {item.studio}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">
                    {item.output}
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="studio-surface p-5">
          <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3 dark:border-white/10">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Featured Templates
            </h2>
            <button
              type="button"
              onClick={() => setPage('templates')}
              className="whitespace-nowrap text-xs font-semibold text-violet-600 hover:underline dark:text-cyan-400"
            >
              Open Library
            </button>
          </div>
          <div className="divide-y divide-slate-200/80 dark:divide-white/8">
            {featuredTemplates.map((tpl) => (
              <div
                key={tpl.id}
                className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                    {tpl.title}
                  </p>
                  <p className="mt-0.5 line-clamp-1 text-xs text-slate-500 dark:text-slate-400">
                    {tpl.description}
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {tpl.category}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => sendToEnhancer(tpl.template, tpl.title)}
                  className="btn-secondary shrink-0 !min-h-[34px] !px-3 !py-1 text-xs"
                >
                  Use
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
