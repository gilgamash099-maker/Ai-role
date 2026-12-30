import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Copy,
  Download,
  Film,
  Image as ImageIcon,
  Loader2,
  Mic,
  Square,
  Subtitles,
} from 'lucide-react';
import {
  SHORTS_DURATIONS,
  SHORTS_HOOK_STRATEGIES,
  SHORTS_SHOT_TYPES,
  SHORTS_VISUAL_STYLES,
} from '../data/presets';
import { useApp } from '../context/AppContext';
import { AIServiceError, downloadTextFile, generateWithGemini } from '../services/ai';
import { ShortsOutput } from '../types';

const SHORTS_SCHEMA = {
  type: 'object',
  properties: {
    titles: { type: 'array', items: { type: 'string' } },
    hashtags: { type: 'array', items: { type: 'string' } },
    scenes: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          timeRange: { type: 'string' },
          shotType: { type: 'string' },
          visualAction: { type: 'string' },
          voiceover: { type: 'string' },
          caption: { type: 'string' },
        },
        required: ['timeRange', 'shotType', 'visualAction', 'voiceover', 'caption'],
      },
    },
    fullVoiceover: { type: 'string' },
    captionsList: { type: 'array', items: { type: 'string' } },
    thumbnailPrompt: { type: 'string' },
  },
  required: ['titles', 'hashtags', 'scenes', 'fullVoiceover', 'captionsList', 'thumbnailPrompt'],
};

export const ShortsStudioPage: React.FC = () => {
  const { activeModel, allModels, settings, recordGeneration, showToast } = useApp();

  const [topic, setTopic] = useState('');
  const [audience, setAudience] = useState('Tech-curious creators & solo builders');
  const [duration, setDuration] = useState(SHORTS_DURATIONS[1]);
  const [hookStrategy, setHookStrategy] = useState(SHORTS_HOOK_STRATEGIES[0]);
  const [visualStyle, setVisualStyle] = useState(SHORTS_VISUAL_STYLES[0]);
  const [shotType, setShotType] = useState(SHORTS_SHOT_TYPES[0]);
  const [cta, setCta] = useState('Comment "BLUEPRINT" and subscribe for Part 2');
  const [model, setModel] = useState(activeModel);

  const [structured, setStructured] = useState<ShortsOutput | null>(null);
  const [rawFallback, setRawFallback] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  useEffect(() => setModel(activeModel), [activeModel]);
  useEffect(() => () => abortRef.current?.abort(), []);

  const copyText = async (txt: string, label: string) => {
    try {
      await navigator.clipboard.writeText(txt);
      showToast(`${label} copied.`, 'success');
    } catch {
      showToast('Copy failed.', 'error');
    }
  };

  const formatShortsMarkdown = (data: ShortsOutput): string => {
    return [
      'VIRAL TITLES',
      data.titles.map((t, i) => `${i + 1}. ${t}`).join('\n'),
      '',
      'HASHTAGS',
      data.hashtags.join(' '),
      '',
      'SCENE-BY-SCENE BREAKDOWN',
      data.scenes
        .map(
          (s) =>
            `[${s.timeRange}] ${s.shotType}\nVisual: ${s.visualAction}\nVoiceover: ${s.voiceover}\nOn-Screen Caption: ${s.caption}`
        )
        .join('\n\n'),
      '',
      'FULL VOICEOVER SCRIPT',
      data.fullVoiceover,
      '',
      'THUMBNAIL PROMPT',
      data.thumbnailPrompt,
    ].join('\n');
  };

  const generateShorts = async () => {
    if (!topic.trim()) {
      showToast('Enter a topic for your YouTube Short.', 'error');
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setIsGenerating(true);
    setErrorMsg(null);

    const prompt = `Create a complete YouTube Shorts production package:
Topic: ${topic}
Target Audience: ${audience}
Duration: ${duration}
Hook Strategy: ${hookStrategy}
Visual Style: ${visualStyle}
Primary Shot Type: ${shotType}
Call to Action: ${cta}

Include 3 punchy title options under 65 chars, 6 relevant hashtags starting with #, scene-by-scene timing beats covering the full duration, a seamless fullVoiceover script, ordered short captionsList beats, and a detailed thumbnailPrompt.`;

    try {
      const res = await generateWithGemini(
        {
          model,
          prompt,
          systemInstruction:
            'You are a viral YouTube Shorts strategist and director. Return strictly structured JSON matching the requested schema.',
          thinkingLevel: settings.thinkingLevel,
          responseMimeType: 'application/json',
          responseSchema: SHORTS_SCHEMA,
        },
        controller.signal
      );

      if (controller.signal.aborted) {
        return;
      }

      let parsed: ShortsOutput | null = null;
      try {
        const cleaned = res.text.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
        parsed = JSON.parse(cleaned) as ShortsOutput;
      } catch {
        parsed = null;
      }

      if (parsed && Array.isArray(parsed.scenes)) {
        setStructured(parsed);
        setRawFallback('');
        recordGeneration({
          studio: 'shorts',
          title: `Short: ${topic.slice(0, 48)}`,
          originalInput: prompt,
          output: formatShortsMarkdown(parsed),
          model: res.modelUsed,
          styleName: hookStrategy,
        });
      } else {
        setStructured(null);
        setRawFallback(res.text);
        recordGeneration({
          studio: 'shorts',
          title: `Short: ${topic.slice(0, 48)}`,
          originalInput: prompt,
          output: res.text,
          model: res.modelUsed,
          styleName: hookStrategy,
        });
      }
      showToast('YouTube Shorts package generated.', 'success');
    } catch (err: unknown) {
      if (abortRef.current !== controller) {
        return;
      }
      if (err instanceof AIServiceError && err.code === 'CANCELLED') {
        showToast('Cancelled.', 'info');
      } else {
        setErrorMsg(err instanceof Error ? err.message : 'Failed to generate Shorts blueprint.');
      }
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
        setIsGenerating(false);
      }
    }
  };

  const handleCancel = () => {
    const active = abortRef.current;
    abortRef.current = null;
    active?.abort();
    setIsGenerating(false);
    showToast('Generation cancelled.', 'info');
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          YouTube Shorts Generator
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Build retention-focused Shorts with titles, scene beats, voiceover, captions, and thumbnail prompts.
        </p>
      </div>

      <div className="studio-surface space-y-4 p-5">
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-slate-900 dark:text-white">
            Video Topic / Core Idea
          </label>
          <textarea
            rows={2}
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="e.g., 3 hidden iPhone camera settings professionals turn off immediately"
            className="studio-input"
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Target Audience
            </label>
            <input
              type="text"
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
              className="studio-input"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Video Duration
            </label>
            <select value={duration} onChange={(e) => setDuration(e.target.value)} className="studio-input">
              {SHORTS_DURATIONS.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Hook Strategy
            </label>
            <select value={hookStrategy} onChange={(e) => setHookStrategy(e.target.value)} className="studio-input">
              {SHORTS_HOOK_STRATEGIES.map((h) => (
                <option key={h} value={h}>{h}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Visual Style
            </label>
            <select value={visualStyle} onChange={(e) => setVisualStyle(e.target.value)} className="studio-input">
              {SHORTS_VISUAL_STYLES.map((v) => (
                <option key={v} value={v}>{v}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Shot Type
            </label>
            <select value={shotType} onChange={(e) => setShotType(e.target.value)} className="studio-input">
              {SHORTS_SHOT_TYPES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Model
            </label>
            <select value={model} onChange={(e) => setModel(e.target.value)} className="studio-input">
              {allModels.map((m) => (
                <option key={m.id} value={m.id}>{m.label}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Call to Action (CTA)
          </label>
          <input
            type="text"
            value={cta}
            onChange={(e) => setCta(e.target.value)}
            className="studio-input"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={generateShorts}
            disabled={isGenerating || !topic.trim()}
            className="btn-primary"
          >
            {isGenerating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Film className="h-4 w-4" />}
            {isGenerating ? 'Scripting Short...' : 'Generate Blueprint'}
          </button>

          {isGenerating && (
            <button
              type="button"
              onClick={handleCancel}
              className="btn-secondary !border-rose-500/40 !text-rose-500 dark:!text-rose-300"
            >
              <Square className="h-3.5 w-3.5 fill-current" />
              Cancel
            </button>
          )}

          {structured && (
            <button
              type="button"
              onClick={() => downloadTextFile('youtube-short-script.txt', formatShortsMarkdown(structured))}
              className="btn-secondary ml-auto text-xs"
            >
              <Download className="h-4 w-4" />
              Export Package
            </button>
          )}
        </div>

        {errorMsg && (
          <div className="flex items-start gap-2 rounded-xl border border-rose-500/35 bg-rose-500/10 p-3 text-sm text-rose-700 dark:text-rose-200">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}
      </div>

      {structured && (
        <div className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="studio-surface p-5">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Title Suggestions
                </h3>
                <button
                  type="button"
                  onClick={() => copyText(structured.titles.join('\n'), 'Titles')}
                  className="text-xs font-medium text-violet-600 hover:underline dark:text-cyan-400"
                >
                  Copy all
                </button>
              </div>
              <ul className="divide-y divide-slate-200/80 text-sm dark:divide-white/8">
                {structured.titles.map((t, i) => (
                  <li key={i} className="py-2 first:pt-0 last:pb-0 text-slate-800 dark:text-slate-100">
                    {t}
                  </li>
                ))}
              </ul>
            </div>

            <div className="studio-surface p-5">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Hashtags</h3>
                <button
                  type="button"
                  onClick={() => copyText(structured.hashtags.join(' '), 'Hashtags')}
                  className="text-xs font-medium text-violet-600 hover:underline dark:text-cyan-400"
                >
                  Copy
                </button>
              </div>
              <p className="font-mono text-sm leading-relaxed text-violet-700 dark:text-cyan-300">
                {structured.hashtags.join('  ')}
              </p>
            </div>
          </div>

          <div className="studio-surface p-5">
            <h3 className="mb-3 text-sm font-semibold text-slate-900 dark:text-white">
              Scene-by-Scene Breakdown
            </h3>
            <div className="divide-y divide-slate-200/80 dark:divide-white/8">
              {structured.scenes.map((scene, idx) => (
                <div key={idx} className="py-3.5 first:pt-0 last:pb-0">
                  <div className="mb-1.5 flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-mono font-semibold tabular-nums text-violet-600 dark:text-cyan-400">
                      {scene.timeRange}
                    </span>
                    <span aria-hidden="true" className="text-slate-400">·</span>
                    <span className="text-slate-500 dark:text-slate-400">{scene.shotType}</span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    <strong className="text-slate-900 dark:text-white">Visual:</strong> {scene.visualAction}
                  </p>
                  <p className="mt-1 text-sm text-slate-900 dark:text-white">
                    <strong>Voiceover:</strong> {scene.voiceover}
                  </p>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                    <strong className="text-slate-800 dark:text-slate-200">Caption:</strong> {scene.caption}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="studio-surface p-5">
              <div className="mb-2 flex items-center justify-between">
                <h3 className="flex items-center gap-1.5 text-sm font-semibold text-slate-900 dark:text-white">
                  <Mic className="h-4 w-4 text-violet-500 dark:text-cyan-400" />
                  Voiceover Script
                </h3>
                <button
                  type="button"
                  onClick={() => copyText(structured.fullVoiceover, 'Voiceover script')}
                  className="inline-flex items-center gap-1 text-xs font-medium text-violet-600 hover:underline dark:text-cyan-400"
                >
                  <Copy className="h-3.5 w-3.5" />
                  Copy
                </button>
              </div>
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                {structured.fullVoiceover}
              </p>
            </div>

            <div className="studio-surface p-5">
              <div className="mb-2 flex items-center justify-between">
                <h3 className="flex items-center gap-1.5 text-sm font-semibold text-slate-900 dark:text-white">
                  <Subtitles className="h-4 w-4 text-violet-500 dark:text-cyan-400" />
                  On-Screen Captions
                </h3>
                <button
                  type="button"
                  onClick={() => copyText(structured.captionsList.join('\n'), 'Captions')}
                  className="inline-flex items-center gap-1 text-xs font-medium text-violet-600 hover:underline dark:text-cyan-400"
                >
                  <Copy className="h-3.5 w-3.5" />
                  Copy
                </button>
              </div>
              <ul className="divide-y divide-slate-200/80 text-sm dark:divide-white/8">
                {structured.captionsList.map((c, i) => (
                  <li key={i} className="py-1.5 first:pt-0 last:pb-0 text-slate-700 dark:text-slate-200">
                    {c}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="studio-surface p-5">
            <div className="mb-2 flex items-center justify-between">
              <h3 className="flex items-center gap-1.5 text-sm font-semibold text-slate-900 dark:text-white">
                <ImageIcon className="h-4 w-4 text-violet-500 dark:text-cyan-400" />
                Thumbnail Prompt
              </h3>
              <button
                type="button"
                onClick={() => copyText(structured.thumbnailPrompt, 'Thumbnail prompt')}
                className="inline-flex items-center gap-1 text-xs font-medium text-violet-600 hover:underline dark:text-cyan-400"
              >
                <Copy className="h-3.5 w-3.5" />
                Copy
              </button>
            </div>
            <p className="font-mono text-xs leading-relaxed text-slate-700 dark:text-slate-300">
              {structured.thumbnailPrompt}
            </p>
          </div>
        </div>
      )}

      {rawFallback && (
        <div className="studio-surface p-5">
          <h3 className="mb-2 text-sm font-semibold text-slate-900 dark:text-white">
            Generated Shorts Output
          </h3>
          <pre className="whitespace-pre-wrap font-mono text-xs leading-relaxed text-slate-700 dark:text-slate-200">
            {rawFallback}
          </pre>
        </div>
      )}
    </div>
  );
};
