import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  AppSettings,
  CommunityPrompt,
  DailyUsage,
  EnhancementStyle,
  HistoryItem,
  PageId,
  PromptTemplate,
  StudioType,
} from '../types';
import { BUILTIN_STYLES } from '../data/styles';
import { BUILTIN_TEMPLATES } from '../data/templates';
import { GEMINI_MODELS } from '../data/models';
import { DEFAULT_SETTINGS, storage } from '../services/storage';

interface PendingTransfer {
  prompt: string;
  title?: string;
}

interface ToastMessage {
  id: number;
  text: string;
  tone: 'info' | 'success' | 'error';
}

interface AppContextValue {
  page: PageId;
  setPage: (p: PageId) => void;
  settings: AppSettings;
  updateSettings: (patch: Partial<AppSettings>) => void;
  resetSettings: () => void;
  activeModel: string;
  allModels: { id: string; label: string; tier: string; description: string }[];
  styles: EnhancementStyle[];
  addCustomStyle: (style: Omit<EnhancementStyle, 'id' | 'isCustom'>) => void;
  deleteCustomStyle: (id: string) => void;
  templates: PromptTemplate[];
  templateFavorites: string[];
  toggleTemplateFavorite: (id: string) => void;
  addCustomTemplate: (tpl: Omit<PromptTemplate, 'id' | 'isCustom'>) => void;
  deleteCustomTemplate: (id: string) => void;
  history: HistoryItem[];
  recordGeneration: (entry: {
    studio: StudioType;
    title: string;
    originalInput: string;
    output: string;
    model: string;
    styleName?: string;
    metadata?: Record<string, string>;
    forceSave?: boolean;
  }) => HistoryItem | null;
  toggleHistoryFavorite: (id: string) => void;
  deleteHistoryItem: (id: string) => void;
  clearHistory: () => void;
  community: CommunityPrompt[];
  addCommunityPrompt: (item: Omit<CommunityPrompt, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateCommunityPrompt: (id: string, patch: Partial<CommunityPrompt>) => void;
  deleteCommunityPrompt: (id: string) => void;
  replaceCommunityPrompts: (items: CommunityPrompt[], mode: 'merge' | 'replace') => void;
  dailyUsage: DailyUsage;
  isOnline: boolean;
  pendingTransfer: PendingTransfer | null;
  sendToEnhancer: (prompt: string, title?: string) => void;
  consumePendingTransfer: () => void;
  reopenHistoryItem: (item: HistoryItem) => void;
  toast: ToastMessage | null;
  showToast: (text: string, tone?: ToastMessage['tone']) => void;
  refreshFromStorage: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [page, setPage] = useState<PageId>('dashboard');
  const [settings, setSettings] = useState<AppSettings>(() => storage.getSettings());
  const [customStyles, setCustomStyles] = useState<EnhancementStyle[]>(() =>
    storage.getCustomStyles()
  );
  const [customTemplates, setCustomTemplates] = useState<PromptTemplate[]>(() =>
    storage.getCustomTemplates()
  );
  const [templateFavorites, setTemplateFavorites] = useState<string[]>(() =>
    storage.getTemplateFavorites()
  );
  const [history, setHistory] = useState<HistoryItem[]>(() => storage.getHistory());
  const [community, setCommunity] = useState<CommunityPrompt[]>(() =>
    storage.getCommunityPrompts()
  );
  const [dailyUsage, setDailyUsage] = useState<DailyUsage>(() => storage.getDailyUsage());
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [pendingTransfer, setPendingTransfer] = useState<PendingTransfer | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = useCallback((text: string, tone: ToastMessage['tone'] = 'info') => {
    setToast({ id: Date.now(), text, tone });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', settings.theme === 'dark' ? '#07080f' : '#f8fafc');
    }
  }, [settings.theme]);

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);

    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      storage.saveSettings(next);
      return next;
    });
  }, []);

  const resetSettings = useCallback(() => {
    const next = storage.resetSettings();
    setSettings(next);
    showToast('Settings reset to defaults.', 'success');
  }, [showToast]);

  const activeModel = useMemo(() => {
    if (settings.defaultModel === 'custom' && settings.customModelId.trim()) {
      return settings.customModelId.trim();
    }
    return settings.defaultModel || DEFAULT_SETTINGS.defaultModel;
  }, [settings.defaultModel, settings.customModelId]);

  const allModels = useMemo(() => {
    if (settings.customModelId.trim()) {
      return [
        ...GEMINI_MODELS,
        {
          id: settings.customModelId.trim(),
          label: `Custom (${settings.customModelId.trim()})`,
          tier: 'Custom',
          description: 'User-specified model identifier.',
        },
      ];
    }
    return GEMINI_MODELS;
  }, [settings.customModelId]);

  const styles = useMemo(() => [...BUILTIN_STYLES, ...customStyles], [customStyles]);

  const addCustomStyle = useCallback(
    (style: Omit<EnhancementStyle, 'id' | 'isCustom'>) => {
      const nextItem: EnhancementStyle = {
        ...style,
        id: `custom-style-${Date.now()}`,
        isCustom: true,
      };
      setCustomStyles((prev) => {
        const next = [nextItem, ...prev];
        storage.saveCustomStyles(next);
        return next;
      });
      showToast(`Custom style "${style.name}" saved.`, 'success');
    },
    [showToast]
  );

  const deleteCustomStyle = useCallback(
    (id: string) => {
      setCustomStyles((prev) => {
        const next = prev.filter((s) => s.id !== id);
        storage.saveCustomStyles(next);
        return next;
      });
      showToast('Custom style removed.', 'info');
    },
    [showToast]
  );

  const templates = useMemo(() => [...customTemplates, ...BUILTIN_TEMPLATES], [customTemplates]);

  const toggleTemplateFavorite = useCallback((id: string) => {
    setTemplateFavorites((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      storage.saveTemplateFavorites(next);
      return next;
    });
  }, []);

  const addCustomTemplate = useCallback(
    (tpl: Omit<PromptTemplate, 'id' | 'isCustom'>) => {
      const item: PromptTemplate = {
        ...tpl,
        id: `custom-tpl-${Date.now()}`,
        isCustom: true,
      };
      setCustomTemplates((prev) => {
        const next = [item, ...prev];
        storage.saveCustomTemplates(next);
        return next;
      });
      showToast(`Template "${tpl.title}" added.`, 'success');
    },
    [showToast]
  );

  const deleteCustomTemplate = useCallback(
    (id: string) => {
      setCustomTemplates((prev) => {
        const next = prev.filter((t) => t.id !== id);
        storage.saveCustomTemplates(next);
        return next;
      });
      showToast('Custom template deleted.', 'info');
    },
    [showToast]
  );

  const recordGeneration = useCallback(
    (entry: {
      studio: StudioType;
      title: string;
      originalInput: string;
      output: string;
      model: string;
      styleName?: string;
      metadata?: Record<string, string>;
      forceSave?: boolean;
    }): HistoryItem | null => {
      const nextUsage = storage.incrementTodayUsage();
      setDailyUsage({ ...nextUsage });

      if (!settings.autoSaveHistory && !entry.forceSave) {
        return null;
      }

      const item: HistoryItem = {
        id: `hist-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        studio: entry.studio,
        title: entry.title,
        originalInput: entry.originalInput,
        output: entry.output,
        model: entry.model,
        styleName: entry.styleName,
        favorite: Boolean(entry.forceSave),
        createdAt: new Date().toISOString(),
        metadata: entry.metadata,
      };

      setHistory((prev) => {
        const next = [item, ...prev].slice(0, 250);
        storage.saveHistory(next);
        return next;
      });
      return item;
    },
    [settings.autoSaveHistory]
  );

  const toggleHistoryFavorite = useCallback((id: string) => {
    setHistory((prev) => {
      const next = prev.map((item) =>
        item.id === id ? { ...item, favorite: !item.favorite } : item
      );
      storage.saveHistory(next);
      return next;
    });
  }, []);

  const deleteHistoryItem = useCallback(
    (id: string) => {
      setHistory((prev) => {
        const next = prev.filter((item) => item.id !== id);
        storage.saveHistory(next);
        return next;
      });
      showToast('History entry deleted.', 'info');
    },
    [showToast]
  );

  const clearHistory = useCallback(() => {
    setHistory([]);
    storage.saveHistory([]);
    showToast('History cleared.', 'info');
  }, [showToast]);

  const addCommunityPrompt = useCallback(
    (item: Omit<CommunityPrompt, 'id' | 'createdAt' | 'updatedAt'>) => {
      const now = new Date().toISOString();
      const entry: CommunityPrompt = {
        ...item,
        id: `comm-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        createdAt: now,
        updatedAt: now,
      };
      setCommunity((prev) => {
        const next = [entry, ...prev];
        storage.saveCommunityPrompts(next);
        return next;
      });
      showToast('Saved to Community Vault.', 'success');
    },
    [showToast]
  );

  const updateCommunityPrompt = useCallback(
    (id: string, patch: Partial<CommunityPrompt>) => {
      setCommunity((prev) => {
        const next = prev.map((c) =>
          c.id === id ? { ...c, ...patch, updatedAt: new Date().toISOString() } : c
        );
        storage.saveCommunityPrompts(next);
        return next;
      });
      showToast('Prompt updated.', 'success');
    },
    [showToast]
  );

  const deleteCommunityPrompt = useCallback(
    (id: string) => {
      setCommunity((prev) => {
        const next = prev.filter((c) => c.id !== id);
        storage.saveCommunityPrompts(next);
        return next;
      });
      showToast('Prompt removed from Community Vault.', 'info');
    },
    [showToast]
  );

  const replaceCommunityPrompts = useCallback(
    (items: CommunityPrompt[], mode: 'merge' | 'replace') => {
      setCommunity((prev) => {
        const next =
          mode === 'replace'
            ? items
            : [
                ...items.filter((inc) => !prev.some((p) => p.id === inc.id)),
                ...prev,
              ];
        storage.saveCommunityPrompts(next);
        return next;
      });
    },
    []
  );

  const sendToEnhancer = useCallback((prompt: string, title?: string) => {
    setPendingTransfer({ prompt, title });
    setPage('enhancer');
  }, []);

  const consumePendingTransfer = useCallback(() => {
    setPendingTransfer(null);
  }, []);

  const reopenHistoryItem = useCallback(
    (item: HistoryItem) => {
      sendToEnhancer(item.output || item.originalInput, item.title);
      showToast('Loaded prompt into Prompt Studio.', 'info');
    },
    [sendToEnhancer, showToast]
  );

  const refreshFromStorage = useCallback(() => {
    setSettings(storage.getSettings());
    setCustomStyles(storage.getCustomStyles());
    setCustomTemplates(storage.getCustomTemplates());
    setTemplateFavorites(storage.getTemplateFavorites());
    setHistory(storage.getHistory());
    setCommunity(storage.getCommunityPrompts());
    setDailyUsage(storage.getDailyUsage());
  }, []);

  const value: AppContextValue = {
    page,
    setPage,
    settings,
    updateSettings,
    resetSettings,
    activeModel,
    allModels,
    styles,
    addCustomStyle,
    deleteCustomStyle,
    templates,
    templateFavorites,
    toggleTemplateFavorite,
    addCustomTemplate,
    deleteCustomTemplate,
    history,
    recordGeneration,
    toggleHistoryFavorite,
    deleteHistoryItem,
    clearHistory,
    community,
    addCommunityPrompt,
    updateCommunityPrompt,
    deleteCommunityPrompt,
    replaceCommunityPrompts,
    dailyUsage,
    isOnline,
    pendingTransfer,
    sendToEnhancer,
    consumePendingTransfer,
    reopenHistoryItem,
    toast,
    showToast,
    refreshFromStorage,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
