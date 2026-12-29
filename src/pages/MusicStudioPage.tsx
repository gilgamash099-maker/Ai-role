import React, { useEffect, useRef, useState } from 'react';
import { AlertTriangle, Loader2, Music, Square } from 'lucide-react';
import {
  MUSIC_GENRES,
  MUSIC_KEYS,
  MUSIC_STRUCTURES,
  MUSIC_VOCAL_STYLES,
} from '../data/presets';
import { useApp } from '../context/AppContext';
import { AIServiceError, generateWithGemini } from '../services/ai';
import { OutputPanel } from '../components/OutputPanel';

export const MusicStudioPage: React.FC = () => {
  const {
    activeModel,
    allModels,
    settings,
    recordGeneration,
    toggleHistoryFavorite,
    addCommunityPrompt,
    showToast,
  } = useApp();

  const [genre, setGenre] = useState(MUSIC_GENRES[0]);
  const [mood, setMood] = useState('Nostalgic, euphoric, midnight neon drive');
  const [bpm, setBpm] = useState(118);
  const [musicalKey, setMusicalKey] = useState(MUSIC_KEYS[1]);
  const [vocalStyle, setVocalStyle] = useState(MUSIC_VOCAL_STYLES[1]);
  const [instrumentation, setInstrumentation] = useState(
    'Analog Juno-106 pads, arpeggiated Moog bass, gated-reverb snare, shimmering electric guitar'
  );
  const [duration, setDuration] = useState('3:15');
  const [structure, setStructure] = useState(MUSIC_STRUCTURES[0]);
  const [productionStyle, setProductionStyle] = useState(
    'Warm analog tape saturation, wide stereo chorus, crisp modern streaming master'
  );
  const [lyricTheme, setLyricTheme] = useState('');
  const [model, setModel] = useState(activeModel);

  const [output, setOutput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [historyId, setHistoryId] = useState<string | null>(null);
  const [favorited, setFavorited] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => setModel(activeModel), [activeModel]);
  useEffect(() => () => abortRef.current?.abort(), []);

  const generateMusicBrief = async (improve = false) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setIsGenerating(true);
    setErrorMsg(null);

    const brief = [
      `Genre: ${genre}`,
      `Mood: ${mood}`,
      `Tempo: ${bpm} BPM`,
      `Musical Key: ${musicalKey}`,
      `Vocal Style: ${vocalStyle}`,
      `Instrumentation: ${instrumentation}`,
      `Target Duration: ${duration}`,
      `Song Structure: ${structure}`,
      `Production & Mixing Style: ${productionStyle}`,
      `Theme / Seed Lyrics: ${lyricTheme || 'Original compelling concept fitting the mood and genre'}`,
    ].join('\n');

    const systemInstruction = improve
      ? 'You are a veteran songwriter and music producer. Polish the lyrics for stronger rhyme rhythm, singability, and sharpen the AI music-generation tags and mix notes.'
      : 'You are an expert songwriter, arranger, and AI music prompt engineer. Given the musical brief, produce:\n1) AI MUSIC GENERATOR PROMPT (concise comma-separated style tags under 200 chars + extended prompt)\n2) PRODUCTION & ARRANGEMENT BRIEF (chord progression feel, mix dynamics, instrumentation cues per section)\n3) ORIGINAL SONG LYRICS formatted cleanly with [Intro], [Verse 1], [Chorus], etc. (or detailed instrumental movement notes if Instrumental Only is selected).';

    try {
      const res = await generateWithGemini(
        {
          model,
          prompt: improve ? `Refine this music brief & lyrics:\n\n${output}` : brief,
          systemInstruction,
          thinkingLevel: settings.thinkingLevel,
        },
        controller.signal
      );

      setOutput(res.text);
      setFavorited(false);
      const saved = recordGeneration({
        studio: 'music',
        title: `Music: ${genre} (${bpm} BPM · ${musicalKey})`,
        originalInput: brief,
        output: res.text,
        model: res.modelUsed,
        styleName: genre,
      });
      setHistoryId(saved?.id ?? null);
      showToast('Lyrics & music production brief ready.', 'success');
    } catch (err: unknown) {
      if (err instanceof AIServiceError && err.code === 'CANCELLED') {
        showToast('Generation cancelled.', 'info');
      } else {
        setErrorMsg(err instanceof Error ? err.message : 'Music generation failed.');
      }
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Music Maker Studio
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Craft original lyrics, arrangement briefs, and precision AI music-generation prompts.
        </p>
      </div>

      <div className="studio-surface space-y-4 p-5">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Genre
            </label>
            <select value={genre} onChange={(e) => setGenre(e.target.value)} className="studio-input">
              {MUSIC_GENRES.map((g) => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold tabular-nums text-slate-700 dark:text-slate-300">
              BPM ({bpm})
            </label>
            <input
              type="number"
              min={50}
              max={200}
              value={bpm}
              onChange={(e) => setBpm(Number(e.target.value) || 120)}
              className="studio-input font-mono tabular-nums"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Musical Key
            </label>
            <select value={musicalKey} onChange={(e) => setMusicalKey(e.target.value)} className="studio-input">
              {MUSIC_KEYS.map((k) => (
                <option key={k} value={k}>{k}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Vocal Style
            </label>
            <select value={vocalStyle} onChange={(e) => setVocalStyle(e.target.value)} className="studio-input">
              {MUSIC_VOCAL_STYLES.map((v) => (
                <option key={v} value={v}>{v}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Song Duration
            </label>
            <input
              type="text"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              placeholder="e.g., 3:15"
              className="studio-input font-mono tabular-nums"
            />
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
              Mood & Emotion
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
              Song Structure
            </label>
            <select value={structure} onChange={(e) => setStructure(e.target.value)} className="studio-input">
              {MUSIC_STRUCTURES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Instrumentation
            </label>
            <input
              type="text"
              value={instrumentation}
              onChange={(e) => setInstrumentation(e.target.value)}
              className="studio-input"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Production & Mix Style
            </label>
            <input
              type="text"
              value={productionStyle}
              onChange={(e) => setProductionStyle(e.target.value)}
              className="studio-input"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Lyric Theme / Seed Lines (Optional)
          </label>
          <textarea
            rows={3}
            value={lyricTheme}
            onChange={(e) => setLyricTheme(e.target.value)}
            placeholder="Describe the story, chorus hook idea, or paste rough lyric lines to expand..."
            className="studio-input"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => generateMusicBrief(false)}
            disabled={isGenerating}
            className="btn-primary"
          >
            {isGenerating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Music className="h-4 w-4" />}
            {isGenerating ? 'Composing...' : 'Generate Music Brief'}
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
        title="Lyrics, Production Brief & Music Prompt"
        value={output}
        onChange={setOutput}
        isGenerating={isGenerating}
        onRegenerate={() => generateMusicBrief(false)}
        onImproveFurther={() => generateMusicBrief(true)}
        isFavorited={favorited}
        onToggleFavorite={() => {
          if (!historyId) return;
          toggleHistoryFavorite(historyId);
          setFavorited((v) => !v);
        }}
        onSaveToCommunity={() =>
          addCommunityPrompt({
            title: `${genre} (${bpm} BPM)`,
            category: 'Music & Audio',
            prompt: output,
            notes: `${musicalKey} · ${vocalStyle}`,
            tags: ['music', genre.toLowerCase().split(' ')[0]],
          })
        }
        onClear={() => setOutput('')}
        exportFilename="music-brief-lyrics.txt"
      />
    </div>
  );
};
