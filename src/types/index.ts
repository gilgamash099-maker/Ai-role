export type PageId =
  | 'dashboard'
  | 'enhancer'
  | 'video'
  | 'shorts'
  | 'music'
  | 'templates'
  | 'community'
  | 'history'
  | 'settings';

export type StudioType = 'enhancer' | 'video' | 'shorts' | 'music' | 'template';

export interface EnhancementStyle {
  id: string;
  name: string;
  badge: string;
  description: string;
  systemPrompt: string;
  isCustom?: boolean;
}

export interface GeminiModelOption {
  id: string;
  label: string;
  tier: string;
  description: string;
}

export type TemplateCategory =
  | 'Writing & Storytelling'
  | 'Coding & Architecture'
  | 'Marketing & Growth'
  | 'Video & Cinema'
  | 'Image & Art Direction'
  | 'Music & Audio'
  | 'Productivity & Strategy'
  | 'Education & Research';

export interface PromptTemplate {
  id: string;
  title: string;
  category: TemplateCategory;
  description: string;
  template: string;
  variables: string[];
  tags: string[];
  featured?: boolean;
  isCustom?: boolean;
}

export interface HistoryItem {
  id: string;
  studio: StudioType;
  title: string;
  originalInput: string;
  output: string;
  model: string;
  styleName?: string;
  favorite: boolean;
  createdAt: string;
  metadata?: Record<string, string>;
}

export interface CommunityPrompt {
  id: string;
  title: string;
  category: string;
  prompt: string;
  notes: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export type DetailLevel = 'concise' | 'balanced' | 'comprehensive';

export interface AppSettings {
  theme: 'dark' | 'light';
  defaultModel: string;
  customModelId: string;
  defaultStyleId: string;
  thinkingLevel: 'minimal' | 'low' | 'medium' | 'high';
  detailLevel: DetailLevel;
  autoSaveHistory: boolean;
}

export interface DailyUsage {
  [dateYYYYMMDD: string]: number;
}

export interface ShortsOutput {
  titles: string[];
  hashtags: string[];
  scenes: Array<{
    timeRange: string;
    shotType: string;
    visualAction: string;
    voiceover: string;
    caption: string;
  }>;
  fullVoiceover: string;
  captionsList: string[];
  thumbnailPrompt: string;
}
