import React, { useMemo, useState } from 'react';
import { Copy, Download, Heart, Search, Trash2, Wand2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { downloadTextFile } from '../services/ai';
import { Modal } from '../components/Modal';

export const HistoryPage: React.FC = () => {
  const {
    history,
    toggleHistoryFavorite,
    deleteHistoryItem,
    clearHistory,
    reopenHistoryItem,
    showToast,
  } = useApp();

  const [query, setQuery] = useState('');
  const [studioFilter, setStudioFilter] = useState('all');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return history.filter((item) => {
      if (onlyFavorites && !item.favorite) return false;
      if (studioFilter !== 'all' && item.studio !== studioFilter) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.output.toLowerCase().includes(q) ||
        item.originalInput.toLowerCase().includes(q)
      );
    });
  }, [history, query, studioFilter, onlyFavorites]);

  const handleExportAll = () => {
    const text = filtered
      .map(
        (h) =>
          `=== ${h.title} (${h.studio.toUpperCase()} · ${new Date(h.createdAt).toLocaleString()} · ${h.model}) ===\n${h.output}\n`
      )
      .join('\n----------------------------------------\n\n');
    downloadTextFile('prompt-history-export.txt', text);
    showToast('History exported.', 'success');
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            History & Favorites
          </h1>
          <p className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
            {history.length} saved generations stored locally
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleExportAll}
            disabled={filtered.length === 0}
            className="btn-secondary text-xs"
          >
            <Download className="h-4 w-4" />
            Export Filtered
          </button>
          <button
            type="button"
            onClick={() => setConfirmClearOpen(true)}
            disabled={history.length === 0}
            className="btn-secondary !border-rose-500/40 !text-rose-500 dark:!text-rose-300 text-xs"
          >
            <Trash2 className="h-4 w-4" />
            Clear All
          </button>
        </div>
      </div>

      <div className="studio-surface space-y-3 p-4">
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="relative sm:col-span-2">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search prompts, outputs, or titles..."
              className="studio-input !pl-10"
            />
          </div>
          <select
            value={studioFilter}
            onChange={(e) => setStudioFilter(e.target.value)}
            className="studio-input"
          >
            <option value="all">All Studios</option>
            <option value="enhancer">Prompt Studio</option>
            <option value="video">Video Studio</option>
            <option value="shorts">YouTube Shorts</option>
            <option value="music">Music Studio</option>
          </select>
        </div>
        <div>
          <button
            type="button"
            onClick={() => setOnlyFavorites((v) => !v)}
            className={`inline-flex min-h-[36px] items-center gap-1.5 whitespace-nowrap rounded-xl border px-3 text-xs font-semibold transition ${
              onlyFavorites
                ? 'border-pink-500/50 bg-pink-500/10 text-pink-600 dark:text-pink-300'
                : 'border-slate-200 text-slate-600 dark:border-white/10 dark:text-slate-300'
            }`}
          >
            <Heart className={`h-3.5 w-3.5 ${onlyFavorites ? 'fill-pink-500' : ''}`} />
            Favorites Only ({history.filter((h) => h.favorite).length})
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="studio-surface p-10 text-center text-sm text-slate-500 dark:text-slate-400">
          No history items found.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => (
            <div key={item.id} className="studio-surface p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="capitalize">{item.studio}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {new Date(item.createdAt).toLocaleString()}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">{item.model}</span>
                  </div>
                  <h3 className="mt-1 font-semibold text-slate-900 dark:text-white">
                    {item.title}
                  </h3>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => toggleHistoryFavorite(item.id)}
                    aria-label="Toggle favorite"
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 dark:border-white/10"
                  >
                    <Heart
                      className={`h-4 w-4 ${
                        item.favorite ? 'fill-pink-500 text-pink-500' : 'text-slate-400'
                      }`}
                    />
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(item.output);
                        showToast('Output copied.', 'success');
                      } catch {
                        showToast('Copy failed.', 'error');
                      }
                    }}
                    aria-label="Copy output"
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 dark:border-white/10"
                  >
                    <Copy className="h-4 w-4 text-slate-500 dark:text-slate-300" />
                  </button>
                  <button
                    type="button"
                    onClick={() => reopenHistoryItem(item)}
                    className="btn-secondary !min-h-[36px] !px-3 text-xs"
                  >
                    <Wand2 className="h-3.5 w-3.5" />
                    Reopen
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteHistoryItem(item.id)}
                    aria-label="Delete item"
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-rose-500/30 text-rose-500 hover:bg-rose-500/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <p className="mt-3 max-h-40 overflow-y-auto whitespace-pre-wrap rounded-xl bg-slate-50 p-3 font-mono text-xs leading-relaxed text-slate-700 dark:bg-obsidian/60 dark:text-slate-300">
                {item.output}
              </p>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={confirmClearOpen}
        onClose={() => setConfirmClearOpen(false)}
        title="Clear All History"
        maxWidthClass="max-w-md"
      >
        <p className="text-sm text-slate-600 dark:text-slate-300">
          This will permanently remove all {history.length} saved generations and favorites from this browser.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => setConfirmClearOpen(false)}
            className="btn-secondary"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              clearHistory();
              setConfirmClearOpen(false);
            }}
            className="inline-flex min-h-[42px] items-center rounded-xl bg-rose-600 px-4 text-sm font-semibold text-white hover:bg-rose-500"
          >
            Delete All
          </button>
        </div>
      </Modal>
    </div>
  );
};
