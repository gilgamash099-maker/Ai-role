import {
  AppSettings,
  CommunityPrompt,
  DailyUsage,
  EnhancementStyle,
  HistoryItem,
  PromptTemplate,
} from '../types';

const KEYS = {
  settings: 'peas_settings_v1',
  history: 'peas_history_v1',
  customStyles: 'peas_custom_styles_v1',
  customTemplates: 'peas_custom_templates_v1',
  templateFavorites: 'peas_template_favorites_v1',
  community: 'peas_community_v1',
  dailyUsage: 'peas_daily_usage_v1',
};

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'dark',
  defaultModel: 'gemini-helium',
  customModelId: '',
  defaultStyleId: 'cinematic-visual',
  thinkingLevel: 'high',
  detailLevel: 'comprehensive',
  autoSaveHistory: true,
};

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function getTodayKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const storage = {
  getSettings(): AppSettings {
    return { ...DEFAULT_SETTINGS, ...safeRead<Partial<AppSettings>>(KEYS.settings, {}) };
  },
  saveSettings(settings: AppSettings): boolean {
    return safeWrite(KEYS.settings, settings);
  },
  resetSettings(): AppSettings {
    safeWrite(KEYS.settings, DEFAULT_SETTINGS);
    return DEFAULT_SETTINGS;
  },

  getHistory(): HistoryItem[] {
    return safeRead<HistoryItem[]>(KEYS.history, []);
  },
  saveHistory(items: HistoryItem[]): boolean {
    return safeWrite(KEYS.history, items);
  },

  getCustomStyles(): EnhancementStyle[] {
    return safeRead<EnhancementStyle[]>(KEYS.customStyles, []);
  },
  saveCustomStyles(styles: EnhancementStyle[]): boolean {
    return safeWrite(KEYS.customStyles, styles);
  },

  getCustomTemplates(): PromptTemplate[] {
    return safeRead<PromptTemplate[]>(KEYS.customTemplates, []);
  },
  saveCustomTemplates(templates: PromptTemplate[]): boolean {
    return safeWrite(KEYS.customTemplates, templates);
  },

  getTemplateFavorites(): string[] {
    return safeRead<string[]>(KEYS.templateFavorites, []);
  },
  saveTemplateFavorites(ids: string[]): boolean {
    return safeWrite(KEYS.templateFavorites, ids);
  },

  getCommunityPrompts(): CommunityPrompt[] {
    return safeRead<CommunityPrompt[]>(KEYS.community, []);
  },
  saveCommunityPrompts(items: CommunityPrompt[]): boolean {
    return safeWrite(KEYS.community, items);
  },

  getDailyUsage(): DailyUsage {
    return safeRead<DailyUsage>(KEYS.dailyUsage, {});
  },
  incrementTodayUsage(): DailyUsage {
    const usage = safeRead<DailyUsage>(KEYS.dailyUsage, {});
    const today = getTodayKey();
    usage[today] = (usage[today] ?? 0) + 1;
    safeWrite(KEYS.dailyUsage, usage);
    return usage;
  },

  getStorageStats(): { bytes: number; formatted: string } {
    let total = 0;
    try {
      for (const key of Object.values(KEYS)) {
        const val = localStorage.getItem(key);
        if (val) total += new Blob([val]).size;
      }
    } catch {
      total = 0;
    }
    const kb = total / 1024;
    return {
      bytes: total,
      formatted: kb < 1024 ? `${kb.toFixed(1)} KB` : `${(kb / 1024).toFixed(2)} MB`,
    };
  },

  exportAllBackup(): string {
    return JSON.stringify(
      {
        version: 1,
        exportedAt: new Date().toISOString(),
        settings: this.getSettings(),
        history: this.getHistory(),
        customStyles: this.getCustomStyles(),
        customTemplates: this.getCustomTemplates(),
        templateFavorites: this.getTemplateFavorites(),
        community: this.getCommunityPrompts(),
        dailyUsage: this.getDailyUsage(),
      },
      null,
      2
    );
  },

  importAllBackup(jsonText: string): void {
    const parsed = JSON.parse(jsonText) as Record<string, unknown>;
    if (parsed.settings && typeof parsed.settings === 'object') {
      this.saveSettings({ ...DEFAULT_SETTINGS, ...(parsed.settings as Partial<AppSettings>) });
    }
    if (Array.isArray(parsed.history)) this.saveHistory(parsed.history as HistoryItem[]);
    if (Array.isArray(parsed.customStyles)) {
      this.saveCustomStyles(parsed.customStyles as EnhancementStyle[]);
    }
    if (Array.isArray(parsed.customTemplates)) {
      this.saveCustomTemplates(parsed.customTemplates as PromptTemplate[]);
    }
    if (Array.isArray(parsed.templateFavorites)) {
      this.saveTemplateFavorites(parsed.templateFavorites as string[]);
    }
    if (Array.isArray(parsed.community)) {
      this.saveCommunityPrompts(parsed.community as CommunityPrompt[]);
    }
    if (parsed.dailyUsage && typeof parsed.dailyUsage === 'object') {
      safeWrite(KEYS.dailyUsage, parsed.dailyUsage as DailyUsage);
    }
  },

  clearAllLocalData(): void {
    Object.values(KEYS).forEach((k) => {
      try {
        localStorage.removeItem(k);
      } catch {
        // ignore storage errors
      }
    });
  },
};
