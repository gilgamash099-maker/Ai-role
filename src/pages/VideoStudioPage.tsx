import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Clapperboard,
  ImagePlus,
  Loader2,
  Square,
  Trash2,
} from 'lucide-react';
import {
  VIDEO_ASPECT_RATIOS,
  VIDEO_CAMERA_MOVEMENTS,
  VIDEO_DURATIONS,
  VIDEO_LIGHTING,
  VIDEO_STYLES,
} from '../data/presets';
import { useApp } from '../context/AppContext';
import { AIServiceError, generateWithGemini } from '../services/ai';
import { OutputPanel } from '../components/OutputPanel';

export const VideoStudioPage: React.FC = () => {
  const {
    activeModel,
    allModels,
    settings,
    recordGeneration,
    toggleHistoryFavorite,
    addCommunityPrompt,
    showToast,
  } = useApp();

  const [mode, setMode] = useState<'text-to-video' | 'image-to-video'>('text-to-video');
  const [model, setModel] = useState(activeModel);
  const [concept, setConcept] = useState('');
  const [camera, setCamera] = useState(VIDEO_CAMERA_MOVEMENTS[0]);
  const [lighting, setLighting] = useState(VIDEO_LIGHTING[0]);
  const [visualStyle, setVisualStyle] = useState(VIDEO_STYLES[0]);
  const [aspectRatio, setAspectRatio] = useState(VIDEO_ASPECT_RATIOS[0]);
  const [duration, setDuration] = useState(VIDEO_DURATIONS[2]);
  const [mood, setMood] = useState('Awe-inspiring, tense, cinematic');
  const [soundscape, setSoundscape] = useState('Low atmospheric sub-bass drone, distant wind, subtle foley');
  const [character, setCharacter] = useState('');
  const [environment, setEnvironment] = useState('');
  const [negativePrompt, setNegativePrompt] = useState(
    'blurry faces, morphed limbs, jittery camera, watermark, compression artifacts, oversaturated'
  );

  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [imagePayload, setImagePayload] = useState<{ mimeType: string; data: string } | null>(null);

  const [output, setOutput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [historyId, setHistoryId] = useState<string | null>(null);
  const [favorited, setFavorited] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => setModel(activeModel), [activeModel]);
  useEffect(() => () => abortRef.current?.abort(), []);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('Please select a valid image file (PNG, JPG, WebP).', 'error');
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      showToast('Image must be under 8 MB.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      setImagePreviewUrl(result);
      const base64 = result.split(',')[1] || '';
      setImagePayload({ mimeType: file.type, data: base64 });
    };
    reader.readAsDataURL(file);
  };

  const generateVideoPrompt = async (improve = false) => {
    if (!concept.trim() && !imagePayload) {
      showToast('Describe your scene concept or upload a reference image.', 'error');
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setIsGenerating(true);
    setErrorMsg(null);

    const brief = [
      `Mode: ${mode === 'image-to-video' ? 'Image-to-Video (animate the attached reference frame faithfully)' : 'Text-to-Video'}`,
      `Core Scene Concept: ${concept || 'Analyze attached image and create natural cinematic motion'}`,
      character ? `Character / Subject Details: ${character}` : '',
      environment ? `Environment / Set Design: ${environment}` : '',
      `Camera Movement: ${camera}`,
      `Lighting: ${lighting}`,
      `Visual Style: ${visualStyle}`,
      `Aspect Ratio: ${aspectRatio}`,
      `Target Duration: ${duration}`,
      `Mood: ${mood}`,
      `Soundscape / Audio Cues: ${soundscape}`,
      `Negative Constraints (Avoid): ${negativePrompt}`,
    ]
      .filter(Boolean)
      .join('\n');

    const systemInstruction = improve
      ? 'You are an expert AI cinematographer and video prompt director. Refine the video prompt below for richer motion choreography, temporal continuity, lens realism, and lighting precision.'
      : 'You are an expert AI cinematographer. Convert the production brief (and attached reference image if provided) into a comprehensive, production-grade AI video prompt. Structure output clearly with: 1) Master Single-Paragraph Video Prompt, 2) Motion & Timing Beats (0s to end), 3) Camera & Lighting Technical Specs, 4) Sound Design Cue, and 5) Negative Prompt.';

    try {
      const res = await generateWithGemini(
        {
          model,
          prompt: improve ? `Refine and elevate this video prompt:\n\n${output}` : brief,
          systemInstruction,
          thinkingLevel: settings.thinkingLevel,
          image: mode === 'image-to-video' && imagePayload ? imagePayload : undefined,
        },
        controller.signal
      );

      setOutput(res.text);
      setFavorited(false);
      const saved = recordGeneration({
        studio: 'video',
        title: `Video (${mode}): ${concept.slice(0, 42) || 'Reference Frame Motion'}`,
        originalInput: brief,
        output: res.text,
        model: res.modelUsed,
        styleName: visualStyle,
      });
      setHistoryId(saved?.id ?? null);
      showToast('Video prompt generated.', 'success');
    } catch (err: unknown) {
      if (err instanceof AIServiceError && err.code === 'CANCELLED') {
        showToast('Cancelled video prompt generation.', 'info');
      } else {
        setErrorMsg(err instanceof Error ? err.message : 'Failed to generate video prompt.');
      }
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Video Prompt Studio
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Generate cinematic text-to-video and image-to-video production prompts.
          </p>
        </div>
        <div className="flex rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-white/10 dark:bg-charcoal">
          {(['text-to-video', 'image-to-video'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`min-h-[36px] whitespace-nowrap rounded-lg px-3.5 text-xs font-semibold transition ${
                mode === m
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-violet-600 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              {m === 'text-to-video' ? 'Text-to-Video' : 'Image-to-Video'}
            </button>
          ))}
        </div>
      </div>

      <div className="studio-surface space-y-4 p-5">
        {mode === 'image-to-video' && (
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 dark:border-white/20 dark:bg-obsidian/50">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <label className="btn-secondary cursor-pointer self-start text-xs">
                <ImagePlus className="h-4 w-4 text-violet-500 dark:text-cyan-400" />
                {imagePreviewUrl ? 'Change Reference Frame' : 'Upload Reference Image'}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
              {imagePreviewUrl ? (
                <div className="flex items-center gap-3">
                  <img
                    src={imagePreviewUrl}
                    alt="Video reference preview"
                    className="h-24 w-36 rounded-lg border border-slate-200 object-cover dark:border-white/15"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setImagePreviewUrl(null);
                      setImagePayload(null);
                    }}
                    className="btn-secondary !min-h-[36px] text-xs text-rose-500"
                  >
                    <Trash2 className="h-4 w-4" />
                    Remove
                  </button>
                </div>
              ) : (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Upload a still frame to choreograph faithful motion, lighting, and camera physics.
                </p>
              )}
            </div>
          </div>
        )}

        <div>
          <label className="mb-1.5 block text-sm font-semibold text-slate-900 dark:text-white">
            Scene Action & Concept
          </label>
          <textarea
            rows={3}
            value={concept}
            onChange={(e) => setConcept(e.target.value)}
            placeholder="e.g., A lone astronaut stands on an obsidian cliff watching twin ringed moons rise over liquid methane waves..."
            className="studio-input"
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Camera Movement
            </label>
            <select value={camera} onChange={(e) => setCamera(e.target.value)} className="studio-input">
              {VIDEO_CAMERA_MOVEMENTS.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Lighting
            </label>
            <select value={lighting} onChange={(e) => setLighting(e.target.value)} className="studio-input">
              {VIDEO_LIGHTING.map((l) => (
                <option key={l} value={l}>{l}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Visual Style
            </label>
            <select value={visualStyle} onChange={(e) => setVisualStyle(e.target.value)} className="studio-input">
              {VIDEO_STYLES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Aspect Ratio
            </label>
            <select value={aspectRatio} onChange={(e) => setAspectRatio(e.target.value)} className="studio-input">
              {VIDEO_ASPECT_RATIOS.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Scene Duration
            </label>
            <select value={duration} onChange={(e) => setDuration(e.target.value)} className="studio-input">
              {VIDEO_DURATIONS.map((d) => (
                <option key={d} value={d}>{d}</option>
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

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Character Description
            </label>
            <input
              type="text"
              value={character}
              onChange={(e) => setCharacter(e.target.value)}
              placeholder="Wardrobe, expression, posture, age..."
              className="studio-input"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Environment & Set Details
            </label>
            <input
              type="text"
              value={environment}
              onChange={(e) => setEnvironment(e.target.value)}
              placeholder="Architecture, weather particles, surface materials..."
              className="studio-input"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Mood & Atmosphere
            </label>
            <input
              type="text"
              value={mood}
              onChange={(e) => setMood(e.target.value)}
              className="studio-input"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Soundscape
            </label>
            <input
              type="text"
              value={soundscape}
              onChange={(e) => setSoundscape(e.target.value)}
              className="studio-input"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Negative Prompts (Exclusions)
          </label>
          <input
            type="text"
            value={negativePrompt}
            onChange={(e) => setNegativePrompt(e.target.value)}
            className="studio-input"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => generateVideoPrompt(false)}
            disabled={isGenerating}
            className="btn-primary"
          >
            {isGenerating ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Clapperboard className="h-4 w-4" />
            )}
            {isGenerating ? 'Generating...' : 'Generate Video Prompt'}
          </button>

          {isGenerating && (
            <button
              type="button"
              onClick={() => {
                abortRef.current?.abort();
                setIsGenerating(false);
              }}
              className="btn-secondary !border-rose-500/40 !text-rose-500 dark:!text-rose-300"
            >
              <Square className="h-3.5 w-3.5 fill-current" />
              Cancel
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

      <OutputPanel
        title="Video Generation Prompt Brief"
        value={output}
        onChange={setOutput}
        isGenerating={isGenerating}
        onRegenerate={() => generateVideoPrompt(false)}
        onImproveFurther={() => generateVideoPrompt(true)}
        isFavorited={favorited}
        onToggleFavorite={() => {
          if (!historyId) return;
          toggleHistoryFavorite(historyId);
          setFavorited((v) => !v);
        }}
        onSaveToCommunity={() =>
          addCommunityPrompt({
            title: `Video: ${concept.slice(0, 40) || 'Cinematic Prompt'}`,
            category: 'Video & Cinema',
            prompt: output,
            notes: `${visualStyle} · ${camera} · ${aspectRatio}`,
            tags: ['video', mode, aspectRatio],
          })
        }
        onClear={() => setOutput('')}
        exportFilename="video-prompt.txt"
      />
    </div>
  );
};
