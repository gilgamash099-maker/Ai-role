import { GeminiModelOption } from '../types';

export const GEMINI_MODELS: GeminiModelOption[] = [
  {
    id: 'gemini-helium',
    label: 'Gemini Helium',
    tier: 'Recommended',
    description: 'Best balance of intelligence, speed, and efficiency for prompt studios.',
  },
  {
    id: 'gemini-4-hydrogen',
    label: 'Gemini 4 Hydrogen',
    tier: 'Balanced',
    description: 'Strong creative structure, script pacing, and detailed technical prompts.',
  },
  {
    id: 'gemini-3.5-flash-lite',
    label: 'Gemini 3.5 Flash-Lite',
    tier: 'Ultra-Fast',
    description: 'Lowest latency for rapid variations and iterative prompt polishing.',
  },
];
