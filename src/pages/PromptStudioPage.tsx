import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Columns2,
  Loader2,
  Plus,
  Square,
  Trash2,
  Wand2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AIServiceError, generateWithGemini } from '../services/ai';
import { OutputPanel } from '../components/OutputPanel';
import { Modal } from '../components/Modal';

export const PromptStudioPage: React.FC = () => {
  const {
    styles,
    addCustomStyle,
    deleteCustomStyle,
    allModels,
    activeModel,
    settings,
    recordGeneration,
    toggleHistoryFavorite,
    addCommunityPrompt,
    pendingTransfer,
    consumePendingTransfer,
    showToast,
  } = useApp();

  const [inputPrompt, setInputPrompt] = useState('');
  const [selectedStyleId, setSelectedStyleId] = useState(
    () => settings.defaultStyleId || styles[0]?.id || 'cinematic-visual'
  );
  const [model, setModel] = useState(activeModel);
  const [output, setOutput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lastHistoryId, setLastHistoryId] = useState<string | null>(null);
  const [isFavorited, setIsFavorited] = useState(false);
  const [showCompare, setShowCompare] = useState(false);

  const [styleModalOpen, setStyleModalOpen] = useState(false);
  const [newStyleName, setNewStyleName] = useState('');
  const [newStyleBadge, setNewStyleBadge] = useState('Custom');
  const [newStyleDesc, setNewStyleDesc] = useState('');
  const [newStyleInstruction, setNewStyleInstruction] = useState('');

  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (pendingTransfer) {
      setInputPrompt(pendingTransfer.prompt);
      consumePendingTransfer();
    }
  }, [pendingTransfer, consumePendingTransfer]);

  useEffect(() => {
    setModel(activeModel);
  }, [activeModel]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const currentStyle = styles.find((s) => s.id === selectedStyleId) || styles[0];

  const runGeneration = async (mode: 'enhance' | 'improve') => {
    const source = mode === 'improve' ? output.trim() : inputPrompt.trim();
    if (!source) {
      showToast(
        mode === 'improve' ? 'Generate an output first before improving.' : 'Enter a prompt to enhance.',
        'error'
      );
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setIsGenerating(true);
    setErrorMsg(null);

    const detailDirective =
      settings.detailLevel === 'concise'
        ? 'Keep the final prompt crisp and compact.'
        : settings.detailLevel === 'balanced'
        ? 'Balance clarity with rich actionable detail.'
        : 'Deliver maximum depth, specificity, constraints, and clarity.';

    const systemInstruction =
      mode === 'improve'
        ? `You are an elite prompt engineer. Take the provided enhanced prompt and elevate it even further—tighten ambiguity, sharpen constraints, enrich specificity, and maximize output quality under the "${currentStyle.name}" style (${currentStyle.systemPrompt}). ${detailDirective} Output ONLY the improved prompt text.`
        : `You are an elite prompt engineer. Enhance the user's draft prompt using the "${currentStyle.name}" style. Style directive: ${currentStyle.systemPrompt} ${detailDirective} Preserve any {{variables}} if present. Output ONLY the enhanced prompt ready to paste and use.`;

    try {
      const res = await generateWithGemini(
        {
          model,
          prompt:
            mode === 'improve'
              ? `Improve and refine this prompt further:\n\n${source}`
              : `Original prompt to enhance:\n\n${source}`,
          systemInstruction,
          thinkingLevel: settings.thinkingLevel,
        },
        controller.signal
      );

      setOutput(res.text);
      setIsFavorited(false);

      const saved = recordGeneration({
        studio: 'enhancer',
        title: `${currentStyle.name}: ${inputPrompt.trim().slice(0, 46) || 'Enhanced Prompt'}`,
        originalInput: inputPrompt.trim(),
        output: res.text,
        model: res.modelUsed,
        styleName: currentStyle.name,
      });
      setLastHistoryId(saved?.id ?? null);
      showToast(
        mode === 'improve' ? 'Prompt improved further.' : 'Prompt enhanced.',
        'success'
      );
    } catch (err: unknown) {
      if (err instanceof AIServiceError && err.code === 'CANCELLED') {
        showToast('Generation cancelled.', 'info');
      } else {
        setErrorMsg(err instanceof Error ? err.message : 'Failed to generate enhanced prompt.');
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCancel = () => {
    abortRef.current?.abort();
    setIsGenerating(false);
  };

  const handleToggleFavorite = () => {
    if (!output.trim()) return;
    if (lastHistoryId) {
      toggleHistoryFavorite(lastHistoryId);
      setIsFavorited((v) => !v);
      showToast(!isFavorited ? 'Added to favorites.' : 'Removed from favorites.', 'success');
    } else {
      const saved = recordGeneration({
        studio: 'enhancer',
        title: `${currentStyle.name}: ${inputPrompt.trim().slice(0, 46) || 'Saved Prompt'}`,
        originalInput: inputPrompt.trim(),
        output,
        model,
        styleName: currentStyle.name,
        forceSave: true,
      });
      setLastHistoryId(saved?.id ?? null);
      setIsFavorited(true);
      showToast('Saved to History & Favorites.', 'success');
    }
  };

  const handleCreateCustomStyle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStyleName.trim() || !newStyleInstruction.trim()) {
      showToast('Style name and instruction are required.', 'error');
      return;
    }
    addCustomStyle({
      name: newStyleName.trim(),
      badge: newStyleBadge.trim() || 'Custom',
      description: newStyleDesc.trim() || 'User-defined custom enhancement style.',
      systemPrompt: newStyleInstruction.trim(),
    });
    setNewStyleName('');
    setNewStyleBadge('Custom');
    setNewStyleDesc('');
    setNewStyleInstruction('');
    setStyleModalOpen(false);
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Prompt Enhancement Studio
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Transform rough drafts into precision prompts across {styles.length} styles.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setStyleModalOpen(true)}
          className="btn-secondary text-xs"
        >
          <Plus className="h-4 w-4" />
          New Custom Style
        </button>
      </div>

      {/* Style Selector */}
      <div className="studio-surface p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-semibold text-slate-900 dark:text-white">
            Enhancement Style
          </span>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {currentStyle.badge} · {styles.length} available
          </span>
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2">
          {styles.map((style) => {
            const active = style.id === currentStyle.id;
            return (
              <button
                key={style.id}
                type="button"
                onClick={() => setSelectedStyleId(style.id)}
                className={`min-h-[40px] shrink-0 whitespace-nowrap rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                  active
                    ? 'border-violet-600 bg-violet-600/12 text-violet-700 dark:border-cyan-400/60 dark:bg-cyan-400/10 dark:text-white'
                    : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10'
                }`}
              >
                {style.name}
                {style.isCustom ? ' (Custom)' : ''}
              </button>
            );
          })}
        </div>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <p>{currentStyle.description}</p>
          {currentStyle.isCustom && (
            <button
              type="button"
              onClick={() => {
                deleteCustomStyle(currentStyle.id);
                setSelectedStyleId(styles[0].id);
              }}
              className="inline-flex shrink-0 items-center gap-1 font-medium text-rose-500 hover:underline"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete Style
            </button>
          )}
        </div>
      </div>

      {/* Input Panel */}
      <div className="studio-surface p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <label htmlFor="prompt-input" className="text-sm font-semibold text-slate-900 dark:text-white">
            Original Draft Prompt
          </label>
          <div className="flex items-center gap-2">
            <label htmlFor="enhancer-model" className="text-xs text-slate-500 dark:text-slate-400">
              Model
            </label>
            <select
              id="enhancer-model"
              value={model}
              onChange={(e) => setModel(e.target.value)}
              className="studio-input !w-auto !py-1.5 text-xs"
            >
              {allModels.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <textarea
          id="prompt-input"
          value={inputPrompt}
          onChange={(e) => setInputPrompt(e.target.value)}
          rows={6}
          placeholder="Describe what you want to generate (e.g., 'Write a launch plan for a minimalist habit tracker iOS app targeting busy designers')..."
          className="studio-input text-sm leading-relaxed"
        />

        <div className="mt-4 flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => runGeneration('enhance')}
            disabled={isGenerating || !inputPrompt.trim()}
            className="btn-primary"
          >
            {isGenerating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4" />}
            {isGenerating ? 'Enhancing...' : 'Enhance Prompt'}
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

          <button
            type="button"
            onClick={() => {
              setInputPrompt('');
              setErrorMsg(null);
            }}
            disabled={!inputPrompt || isGenerating}
            className="btn-secondary"
          >
            Clear
          </button>

          <button
            type="button"
            onClick={() => setShowCompare((v) => !v)}
            disabled={!output.trim()}
            className={`btn-secondary ml-auto text-xs ${
              showCompare ? '!border-violet-500/50 !text-violet-700 dark:!text-cyan-300' : ''
            }`}
          >
            <Columns2 className="h-4 w-4" />
            {showCompare ? 'Hide Compare' : 'Compare'}
          </button>
        </div>

        {errorMsg && (
          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-rose-500/35 bg-rose-500/10 p-3.5 text-sm text-rose-700 dark:text-rose-200">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}
      </div>

      {/* Side-by-side Compare */}
      {showCompare && output.trim() && (
        <div className="studio-surface p-5">
          <h3 className="mb-3 text-sm font-semibold text-slate-900 dark:text-white">
            Original vs. Enhanced
          </h3>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-1.5 border-b border-slate-200 pb-4 dark:border-white/10 md:border-b-0 md:border-r md:pb-0 md:pr-4">
              <p className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                Original · {inputPrompt.length} chars
              </p>
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {inputPrompt || '—'}
              </p>
            </div>
            <div className="space-y-1.5">
              <p className="font-mono text-xs tabular-nums text-violet-600 dark:text-cyan-400">
                Enhanced · {output.length} chars · {currentStyle.name}
              </p>
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-900 dark:text-slate-100">
                {output}
              </p>
            </div>
          </div>
        </div>
      )}

      <OutputPanel
        title="Enhanced Prompt Output"
        value={output}
        onChange={setOutput}
        isGenerating={isGenerating}
        onRegenerate={() => runGeneration('enhance')}
        onImproveFurther={() => runGeneration('improve')}
        onToggleFavorite={handleToggleFavorite}
        isFavorited={isFavorited}
        onSaveToCommunity={() =>
          addCommunityPrompt({
            title: `${currentStyle.name} Prompt`,
            category: currentStyle.name,
            prompt: output,
            notes: `Enhanced from: ${inputPrompt.slice(0, 100)}`,
            tags: [currentStyle.badge.toLowerCase(), 'enhanced'],
          })
        }
        onClear={() => setOutput('')}
        exportFilename="enhanced-prompt.txt"
      />

      <Modal
        open={styleModalOpen}
        onClose={() => setStyleModalOpen(false)}
        title="Create Custom Enhancement Style"
      >
        <form onSubmit={handleCreateCustomStyle} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Style Name
            </label>
            <input
              type="text"
              required
              value={newStyleName}
              onChange={(e) => setNewStyleName(e.target.value)}
              placeholder="e.g., Legal Contract Reviewer"
              className="studio-input"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Category Label
            </label>
            <input
              type="text"
              value={newStyleBadge}
              onChange={(e) => setNewStyleBadge(e.target.value)}
              placeholder="e.g., Compliance"
              className="studio-input"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Short Description
            </label>
            <input
              type="text"
              value={newStyleDesc}
              onChange={(e) => setNewStyleDesc(e.target.value)}
              placeholder="What does this style optimize for?"
              className="studio-input"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Enhancement Instruction
            </label>
            <textarea
              required
              rows={4}
              value={newStyleInstruction}
              onChange={(e) => setNewStyleInstruction(e.target.value)}
              placeholder="Describe how prompts should be rewritten using this style..."
              className="studio-input"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setStyleModalOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Save Style
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
