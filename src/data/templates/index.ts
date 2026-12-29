import { PromptTemplate, TemplateCategory } from '../../types';
import { BATCH_1_TEMPLATES } from './batch1';

export const TEMPLATE_CATEGORIES: TemplateCategory[] = [
  'Writing & Storytelling',
  'Coding & Architecture',
  'Marketing & Growth',
  'Video & Cinema',
  'Image & Art Direction',
  'Music & Audio',
  'Productivity & Strategy',
  'Education & Research',
];

export const BUILTIN_TEMPLATES: PromptTemplate[] = [...BATCH_1_TEMPLATES];

export const TARGET_TOTAL_TEMPLATES = 512;

export function extractTemplateVariables(text: string): string[] {
  const matches = text.matchAll(/\{\{\s*([a-zA-Z0-9_.-]+)\s*\}\}/g);
  const seen = new Set<string>();
  for (const m of matches) {
    if (m[1]) seen.add(m[1]);
  }
  return Array.from(seen);
}

export function fillTemplate(text: string, values: Record<string, string>): string {
  return text.replace(/\{\{\s*([a-zA-Z0-9_.-]+)\s*\}\}/g, (full, key: string) => {
    const val = values[key]?.trim();
    return val ? val : full;
  });
}
