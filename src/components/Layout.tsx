import React, { useState } from 'react';
import {
  BookOpen,
  Clapperboard,
  Film,
  Globe,
  History,
  LayoutDashboard,
  Menu,
  Moon,
  Music,
  Settings,
  Sun,
  Wand2,
  WifiOff,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PageId } from '../types';
import { PWAInstallButton } from './PWAInstallButton';

interface NavItem {
  id: PageId;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', shortLabel: 'Home', icon: LayoutDashboard },
  { id: 'enhancer', label: 'Prompt Studio', shortLabel: 'Enhance', icon: Wand2 },
  { id: 'video', label: 'Video Studio', shortLabel: 'Video', icon: Clapperboard },
  { id: 'shorts', label: 'YouTube Shorts', shortLabel: 'Shorts', icon: Film },
  { id: 'music', label: 'Music Studio', shortLabel: 'Music', icon: Music },
  { id: 'templates', label: 'Templates', shortLabel: 'Templates', icon: BookOpen },
  { id: 'community', label: 'Community Vault', shortLabel: 'Vault', icon: Globe },
  { id: 'history', label: 'History', shortLabel: 'History', icon: History },
  { id: 'settings', label: 'Settings', shortLabel: 'Settings', icon: Settings },
];

const MOBILE_PRIMARY_IDS: PageId[] = ['dashboard', 'enhancer', 'video', 'templates', 'history'];

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { page, setPage, settings, updateSettings, isOnline } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const toggleTheme = () => {
    updateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' });
  };

  return (
    <div className="flex min-h-[100dvh] w-full overflow-x-hidden bg-slate-50 text-slate-900 dark:bg-obsidian dark:text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-white dark:border-white/10 dark:bg-charcoal md:flex">
        <div className="flex h-16 items-center border-b border-slate-200 px-5 dark:border-white/10">
          <button
            type="button"
            onClick={() => setPage('dashboard')}
            className="whitespace-nowrap shrink-0 text-base font-bold tracking-tight text-slate-900 dark:text-white"
          >
            Prompt Studio
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = page === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setPage(item.id)}
                className={`flex w-full min-h-[40px] items-center gap-3 whitespace-nowrap shrink-0 rounded-xl px-3 py-2 text-left text-sm font-medium transition ${
                  active
                    ? 'bg-violet-600/12 text-violet-700 dark:bg-white/10 dark:text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/5 dark:hover:text-slate-200'
                }`}
              >
                <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-violet-600 dark:text-cyan-400' : ''}`} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="space-y-2 border-t border-slate-200 p-4 dark:border-white/10">
          <PWAInstallButton />
          <button
            type="button"
            onClick={toggleTheme}
            className="btn-secondary w-full justify-between text-xs"
          >
            <span>{settings.theme === 'dark' ? 'Dark Mode' : 'Light Mode'}</span>
            {settings.theme === 'dark' ? (
              <Moon className="h-4 w-4 text-violet-400" />
            ) : (
              <Sun className="h-4 w-4 text-amber-500" />
            )}
          </button>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile Top Bar */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-slate-200 bg-white/90 px-4 pt-[env(safe-area-inset-top)] backdrop-blur-xl dark:border-white/10 dark:bg-obsidian/90 md:hidden">
          <button
            type="button"
            onClick={() => setPage('dashboard')}
            className="whitespace-nowrap shrink-0 text-sm font-bold tracking-tight text-slate-900 dark:text-white"
          >
            Prompt Studio
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 dark:border-white/10 dark:bg-white/5"
            >
              {settings.theme === 'dark' ? (
                <Moon className="h-4 w-4 text-violet-400" />
              ) : (
                <Sun className="h-4 w-4 text-amber-500" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Open navigation menu"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 dark:border-white/10 dark:bg-white/5"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </header>

        {/* Mobile Menu Drawer */}
        {mobileMenuOpen && (
          <div className="border-b border-slate-200 bg-white px-4 py-3 dark:border-white/10 dark:bg-charcoal md:hidden">
            <div className="grid grid-cols-2 gap-2">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = page === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setPage(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-xl border px-3 py-2 text-xs font-medium ${
                      active
                        ? 'border-violet-500/50 bg-violet-500/10 text-violet-700 dark:text-white'
                        : 'border-slate-200 text-slate-600 dark:border-white/10 dark:text-slate-300'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Offline Banner */}
        {!isOnline && (
          <div className="flex items-center justify-center gap-2 border-b border-amber-500/30 bg-amber-500/15 px-4 py-2 text-xs font-medium text-amber-800 dark:text-amber-200">
            <WifiOff className="h-4 w-4 shrink-0" />
            <span>Offline — Saved templates, history, and vault prompts remain available.</span>
          </div>
        )}

        {/* Page Container */}
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-24 pt-6 sm:px-6 md:pb-10 md:pt-8">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile bottom navigation"
        className="fixed bottom-0 left-0 right-0 z-30 flex h-16 items-center justify-around border-t border-slate-200 bg-white/95 px-1 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl dark:border-white/10 dark:bg-obsidian/95 md:hidden"
      >
        {NAV_ITEMS.filter((i) => MOBILE_PRIMARY_IDS.includes(i.id)).map((item) => {
          const Icon = item.icon;
          const active = page === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setPage(item.id)}
              className={`flex min-h-[44px] min-w-[56px] flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-1 text-[11px] font-medium transition ${
                active
                  ? 'text-violet-600 dark:text-cyan-400'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span className="whitespace-nowrap">{item.shortLabel}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
