import React, { useMemo, useRef, useState } from 'react';
import {
  Copy,
  Download,
  Edit3,
  Plus,
  Search,
  Trash2,
  Upload,
  Wand2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CommunityPrompt } from '../types';
import { Modal } from '../components/Modal';
import { downloadTextFile } from '../services/ai';

export const CommunityPage: React.FC = () => {
  const {
    community,
    addCommunityPrompt,
    updateCommunityPrompt,
    deleteCommunityPrompt,
    replaceCommunityPrompts,
    sendToEnhancer,
    showToast,
  } = useApp();

  const [query, setQuery] = useState('');
  const [catFilter, setCatFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('General');
  const [prompt, setPrompt] = useState('');
  const [notes, setNotes] = useState('');
  const [tagsText, setTagsText] = useState('');

  const fileRef = useRef<HTMLInputElement | null>(null);

  const categories = useMemo(() => {
    const set = new Set<string>(['All']);
    community.forEach((c) => set.add(c.category));
    return Array.from(set);
  }, [community]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return community.filter((c) => {
      if (catFilter !== 'All' && c.category !== catFilter) return false;
      if (!q) return true;
      return (
        c.title.toLowerCase().includes(q) ||
        c.prompt.toLowerCase().includes(q) ||
        c.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [community, query, catFilter]);

  const openNew = () => {
    setEditingId(null);
    setTitle('');
    setCategory('General');
    setPrompt('');
    setNotes('');
    setTagsText('');
    setModalOpen(true);
  };

  const openEdit = (item: CommunityPrompt) => {
    setEditingId(item.id);
    setTitle(item.title);
    setCategory(item.category);
    setPrompt(item.prompt);
    setNotes(item.notes);
    setTagsText(item.tags.join(', '));
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !prompt.trim()) {
      showToast('Title and prompt text are required.', 'error');
      return;
    }
    const tags = tagsText
      .split(',')
      .map((x) => x.trim().toLowerCase())
      .filter(Boolean);

    if (editingId) {
      updateCommunityPrompt(editingId, {
        title: title.trim(),
        category: category.trim() || 'General',
        prompt: prompt.trim(),
        notes: notes.trim(),
        tags,
      });
    } else {
      addCommunityPrompt({
        title: title.trim(),
        category: category.trim() || 'General',
        prompt: prompt.trim(),
        notes: notes.trim(),
        tags,
      });
    }
    setModalOpen(false);
  };

  const handleExportJson = () => {
    downloadTextFile(
      `prompt-studio-vault-${new Date().toISOString().slice(0, 10)}.json`,
      JSON.stringify(community, null, 2),
      'application/json'
    );
    showToast('Vault exported as JSON.', 'success');
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '[]')) as unknown;
        if (!Array.isArray(parsed)) throw new Error('Expected a JSON array.');
        const valid: CommunityPrompt[] = parsed
          .filter(
            (x): x is Record<string, unknown> =>
              Boolean(x) &&
              typeof x === 'object' &&
              typeof (x as Record<string, unknown>).prompt === 'string'
          )
          .map((x, idx) => ({
            id: typeof x.id === 'string' ? x.id : `imported-${Date.now()}-${idx}`,
            title: typeof x.title === 'string' ? x.title : 'Imported Prompt',
            category: typeof x.category === 'string' ? x.category : 'Imported',
            prompt: String(x.prompt),
            notes: typeof x.notes === 'string' ? x.notes : '',
            tags: Array.isArray(x.tags) ? x.tags.map(String) : [],
            createdAt: typeof x.createdAt === 'string' ? x.createdAt : new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          }));

        if (valid.length === 0) {
          showToast('No valid prompts found in JSON file.', 'error');
          return;
        }
        replaceCommunityPrompts(valid, 'merge');
        showToast(`Imported ${valid.length} prompt(s).`, 'success');
      } catch {
        showToast('Invalid JSON file format.', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Community Vault
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Local prompt collection for curating, editing, and sharing JSON prompt packs.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => fileRef.current?.click()} className="btn-secondary text-xs">
            <Upload className="h-4 w-4" />
            Import JSON
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportJson}
            className="hidden"
          />
          <button
            type="button"
            onClick={handleExportJson}
            disabled={community.length === 0}
            className="btn-secondary text-xs"
          >
            <Download className="h-4 w-4" />
            Export JSON
          </button>
          <button type="button" onClick={openNew} className="btn-primary text-xs">
            <Plus className="h-4 w-4" />
            Add Prompt
          </button>
        </div>
      </div>

      <div className="studio-surface grid gap-3 p-4 sm:grid-cols-3">
        <div className="relative sm:col-span-2">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search saved vault prompts..."
            className="studio-input !pl-10"
          />
        </div>
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="studio-input"
        >
          {categories.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="studio-surface p-10 text-center">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Your vault is empty. Save prompts from any studio, add a prompt, or import a JSON pack.
          </p>
          <button type="button" onClick={openNew} className="btn-primary mt-4 text-xs">
            Add First Prompt
          </button>
        </div>
      ) : (
        <div className="grid gap-3.5 md:grid-cols-2">
          {filtered.map((item) => (
            <div key={item.id} className="studio-surface flex flex-col justify-between p-4">
              <div>
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {item.category}
                    {item.tags.length > 0 ? ` · ${item.tags.slice(0, 3).join(', ')}` : ''}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(item)}
                      aria-label="Edit prompt"
                      className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-white/10"
                    >
                      <Edit3 className="h-4 w-4 text-slate-400" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteCommunityPrompt(item.id)}
                      aria-label="Delete prompt"
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-rose-500 hover:bg-rose-500/10"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <h3 className="font-semibold text-slate-900 dark:text-white">{item.title}</h3>
                <p className="mt-2 line-clamp-4 whitespace-pre-wrap font-mono text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {item.prompt}
                </p>
                {item.notes && (
                  <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{item.notes}</p>
                )}
              </div>
              <div className="mt-4 flex gap-2 border-t border-slate-200/80 pt-3 dark:border-white/8">
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(item.prompt);
                      showToast('Prompt copied.', 'success');
                    } catch {
                      showToast('Copy failed.', 'error');
                    }
                  }}
                  className="btn-secondary flex-1 !min-h-[36px] text-xs"
                >
                  <Copy className="h-3.5 w-3.5" />
                  Copy
                </button>
                <button
                  type="button"
                  onClick={() => sendToEnhancer(item.prompt, item.title)}
                  className="btn-primary flex-1 !min-h-[36px] text-xs"
                >
                  <Wand2 className="h-3.5 w-3.5" />
                  Enhance
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Prompt' : 'Add Prompt to Vault'}
      >
        <form onSubmit={handleSave} className="space-y-3.5">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Title
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="studio-input"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Category
            </label>
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="studio-input"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Prompt Content
            </label>
            <textarea
              required
              rows={6}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="studio-input font-mono text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Notes (Optional)
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="studio-input"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Tags (comma separated)
            </label>
            <input
              type="text"
              value={tagsText}
              onChange={(e) => setTagsText(e.target.value)}
              placeholder="coding, react, design"
              className="studio-input"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              {editingId ? 'Update Prompt' : 'Save Prompt'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
