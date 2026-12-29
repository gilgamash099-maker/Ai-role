import { EnhancementStyle } from '../types';

export const BUILTIN_STYLES: EnhancementStyle[] = [
  {
    id: 'cinematic-visual',
    name: 'Cinematic Visual',
    badge: 'Film & Photo',
    description: 'Transforms brief concepts into richly lit, lens-accurate visual scenes.',
    systemPrompt:
      'Rewrite the user prompt into an evocative cinematic visual prompt. Specify subject framing, camera lens, focal depth, lighting direction, color grading, atmosphere, texture, and motion cues while preserving core intent.',
  },
  {
    id: 'technical-architect',
    name: 'Technical & Engineering',
    badge: 'Code & Systems',
    description: 'Adds strict specs, edge cases, architecture constraints, and testability.',
    systemPrompt:
      'Transform the user request into a rigorous software engineering prompt. Define role, tech stack constraints, input/output contracts, edge cases, security considerations, error handling, and verifiable acceptance criteria.',
  },
  {
    id: 'creative-fiction',
    name: 'Creative Fiction',
    badge: 'Narrative',
    description: 'Deepens sensory detail, subtext, character voice, pacing, and tension.',
    systemPrompt:
      'Enhance the user idea into a compelling creative writing prompt. Establish narrative POV, tone, character motivation, sensory atmosphere, conflict escalation, and structural pacing without writing the full story unless asked.',
  },
  {
    id: 'executive-concise',
    name: 'Executive Concise',
    badge: 'Leadership',
    description: 'Distills prompts for decision-ready summaries, KPIs, and crisp formatting.',
    systemPrompt:
      'Optimize the prompt for executive clarity. Instruct the AI to deliver bottom-line-up-front conclusions, quantified trade-offs, risks, next actions, and scannable bullet structure with zero fluff.',
  },
  {
    id: 'marketing-persuasion',
    name: 'Marketing & Persuasion',
    badge: 'Conversion',
    description: 'Builds audience pain points, proof hooks, brand voice, and strong CTAs.',
    systemPrompt:
      'Upgrade the prompt into a high-converting marketing brief. Specify target persona, core pain point, unique value proposition, emotional angle, objection handling, brand tone, and clear call to action.',
  },
  {
    id: 'academic-analytical',
    name: 'Academic & Analytical',
    badge: 'Research',
    description: 'Enforces evidence framing, methodology, counterarguments, and rigor.',
    systemPrompt:
      'Refine the prompt for scholarly and analytical precision. Require clear definitions, methodological framing, primary assumptions, counterarguments, limitations, and structured logical synthesis.',
  },
  {
    id: 'product-ux-spec',
    name: 'UI/UX & Product Spec',
    badge: 'Product',
    description: 'Expands feature ideas into user flows, states, accessibility, and metrics.',
    systemPrompt:
      'Convert the user idea into a product and UX design prompt. Include target user persona, core user journey, empty/loading/error states, WCAG accessibility needs, responsive behavior, and success metrics.',
  },
  {
    id: 'socratic-tutor',
    name: 'Socratic Tutor',
    badge: 'Learning',
    description: 'Shapes prompts for step-by-step mastery, analogies, and self-checks.',
    systemPrompt:
      'Rewrite the prompt so the AI acts as an adaptive Socratic tutor. Request intuitive mental models, concrete analogies, progressive difficulty scaffolding, common misconception checks, and practice questions.',
  },
  {
    id: 'image-art-direction',
    name: 'AI Art Direction',
    badge: 'Image Gen',
    description: 'Crafts token-dense prompts for photorealistic and editorial aesthetics.',
    systemPrompt:
      'Convert the user concept into a precision AI image-generation prompt. Layer subject pose, medium/render style, art movement references, lighting setup, composition ratio, material textures, and clean negative exclusions.',
  },
  {
    id: 'persona-roleplay',
    name: 'Expert Persona',
    badge: 'Roleplay',
    description: 'Anchors domain authority, mental models, tone boundaries, and workflow.',
    systemPrompt:
      'Elevate the prompt with a rich expert persona framework. Define the persona’s domain mastery, decision heuristics, communication tone, strict guardrails against generic advice, and expected output format.',
  },
  {
    id: 'structured-json',
    name: 'Structured Data & Schema',
    badge: 'JSON / API',
    description: 'Locks output into deterministic schemas, field types, and validation rules.',
    systemPrompt:
      'Refactor the prompt for deterministic structured output. Specify exact field names, data types, enum constraints, nullability rules, example schema shape, and strict instruction to omit unrequested prose.',
  },
  {
    id: 'viral-social',
    name: 'Viral Social Copy',
    badge: 'Social',
    description: 'Injects pattern-interrupt hooks, rhythm, curiosity loops, and shareability.',
    systemPrompt:
      'Transform the prompt for high-retention social media content. Emphasize thumb-stopping first-line hooks, punchy short sentences, tension/payoff loops, platform-native pacing, and engagement triggers.',
  },
  {
    id: 'minimalist-clarity',
    name: 'Minimalist Clarity',
    badge: 'Ultra-Clean',
    description: 'Strips ambiguity while keeping the enhanced prompt tight and direct.',
    systemPrompt:
      'Rewrite the prompt for maximum signal-to-noise ratio. Eliminate ambiguity, state exact task, audience, constraints, and output format in tight, crystal-clear language with no unnecessary verbosity.',
  },
];
