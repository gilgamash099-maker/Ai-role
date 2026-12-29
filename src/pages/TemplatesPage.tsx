import React, { useMemo, useState } from 'react';
import { Copy, Heart, Plus, Search, Sparkles, Trash2, Wand2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  extractTemplateVariables,
  fillTemplate,
  TARGET_TOTAL_TEMPLATES,
  TEMPLATE_CATEGORIES,
} from '../data/templates';
import { PromptTemplate, TemplateCategory } from '../types';
import { Modal } from '../components/Modal';

export const TemplatesPage: React.FC = () => {
  const {
    templates,
    templateFavorites,
    toggleTemplateFavorite,
    addCustomTemplate,
    deleteCustomTemplate,
    sendToEnhancer,
    showToast,
  } = useApp();

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>('All');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [sourceFilter, setSourceFilter] = useState<'all' | 'builtin' | 'custom'>('all');

  const [activeTemplate, setActiveTemplate] = useState<PromptTemplate | null>(null);
  const [varValues, setVarValues] = useState<Record<string, string>>({});

  const [createOpen, setCreateOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<TemplateCategory>(TEMPLATE_CATEGORIES[0]);
  const [newDesc, setNewDesc] = useState('');
  const [newBody, setNewBody] = useState('');
  const [newTags, setNewTags] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return templates.filter((t) => {
      if (category !== 'All' && t.category !== category) return false;
      if (onlyFavorites && !templateFavorites.includes(t.id)) return false;
      if (sourceFilter === 'builtin' && t.isCustom) return false;
      if (sourceFilter === 'custom' && !t.isCustom) return false;
      if (!q) return true;
      return (
        t.title.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.tags.some((tag) => tag.toLowerCase().includes(q))
      );
    });
  }, [templates, category, onlyFavorites, sourceFilter, query, templateFavorites]);

  const openPreview = (tpl: PromptTemplate) => {
    setActiveTemplate(tpl);
    const initial: Record<string, string> = {};
    const vars = tpl.variables.length ? tpl.variables : extractTemplateVariables(tpl.template);
    vars.forEach((v) => {
      initial[v] = '';
    });
    setVarValues(initial);
  };

  const resolvedPreview = useMemo(() => {
    if (!activeTemplate) return '';
    return fillTemplate(activeTemplate.template, varValues);
  }, [activeTemplate, varValues]);

  const handleCreateTemplate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newBody.trim()) {
      showToast('Title and template text are required.', 'error');
      return;
    }
    const vars = extractTemplateVariables(newBody);
    addCustomTemplate({
      title: newTitle.trim(),
      category: newCategory,
      description: newDesc.trim() || 'Custom user template.',
      template: newBody.trim(),
      variables: vars,
      tags: newTags
        .split(',')
        .map((x) => x.trim().toLowerCase())
        .filter(Boolean),
    });
    setNewTitle('');
    setNewDesc('');
    setNewBody('');
    setNewTags('');
    setCreateOpen(false);
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Template Library
          </h1>
          <p className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
            {templates.length} of {TARGET_TOTAL_TEMPLATES} target templates · Batch 1 loaded
          </p>
        </div>
        <button type="button" onClick={() => setCreateOpen(true)} className="btn-primary text-xs">
          <Plus className="h-4 w-4" />
          New Template
        </button>
      </div>

      {/* Filters */}
      <div className="studio-surface space-y-3 p-4">
        <div className="grid gap-3 md:grid-cols-3">
          <div className="relative md:col-span-2">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search templates by title, skill, or tag..."
              className="studio-input !pl-10"
            />
          </div>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="studio-input"
          >
            <option value="All">All Categories ({templates.length})</option>
            {TEMPLATE_CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-white/10 dark:bg-obsidian/60">
            {(['all', 'builtin', 'custom'] as const).map((src) => (
              <button
                key={src}
                type="button"
                onClick={() => setSourceFilter(src)}
                className={`min-h-[32px] whitespace-nowrap rounded-lg px-3 text-xs font-semibold capitalize transition ${
                  sourceFilter === src
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-white/15 dark:text-white'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {src === 'builtin' ? 'Built-in' : src}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setOnlyFavorites((v) => !v)}
            className={`inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-xl border px-3 text-xs font-semibold transition ${
              onlyFavorites
                ? 'border-pink-500/50 bg-pink-500/10 text-pink-600 dark:text-pink-300'
                : 'border-slate-200 text-slate-600 dark:border-white/10 dark:text-slate-300'
            }`}
          >
            <Heart className={`h-3.5 w-3.5 ${onlyFavorites ? 'fill-pink-500' : ''}`} />
            Favorites ({templateFavorites.length})
          </button>
          <span className="ml-auto font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
            {filtered.length} results
          </span>
        </div>
      </div>

      {/* Template Grid */}
      {filtered.length === 0 ? (
        <div className="studio-surface p-10 text-center text-sm text-slate-500 dark:text-slate-400">
          No templates matched your search or filter.
        </div>
      ) : (
        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((tpl) => {
            const fav = templateFavorites.includes(tpl.id);
            const vars = tpl.variables.length ? tpl.variables : extractTemplateVariables(tpl.template);
            return (
              <div
                key={tpl.id}
                className="studio-surface flex flex-col justify-between p-4 transition hover:border-violet-500/40 dark:hover:border-cyan-400/40"
              >
                <div>
                  <div className="mb-1.5 flex items-start justify-between gap-2">
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {tpl.category}
                      {tpl.isCustom ? ' · Custom' : ''}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => toggleTemplateFavorite(tpl.id)}
                        aria-label="Favorite template"
                        className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-white/10"
                      >
                        <Heart
                          className={`h-4 w-4 ${
                            fav ? 'fill-pink-500 text-pink-500' : 'text-slate-400'
                          }`}
                        />
                      </button>
                      {tpl.isCustom && (
                        <button
                          type="button"
                          onClick={() => deleteCustomTemplate(tpl.id)}
                          aria-label="Delete custom template"
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-rose-500 hover:bg-rose-500/10"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                  <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                    {tpl.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                    {tpl.description}
                  </p>
                  {vars.length > 0 && (
                    <p className="mt-2.5 truncate font-mono text-[11px] text-slate-500 dark:text-slate-400">
                      Fields: {vars.slice(0, 3).join(' · ')}
                      {vars.length > 3 ? ` +${vars.length - 3}` : ''}
                    </p>
                  )}
                </div>

                <div className="mt-4 flex items-center gap-2 border-t border-slate-200/80 pt-3 dark:border-white/8">
                  <button
                    type="button"
                    onClick={() => openPreview(tpl)}
                    className="btn-secondary flex-1 !min-h-[36px] text-xs"
                  >
                    Fill & Preview
                  </button>
                  <button
                    type="button"
                    onClick={() => sendToEnhancer(tpl.template, tpl.title)}
                    className="btn-primary !min-h-[36px] !px-3.5 text-xs"
                  >
                    <Wand2 className="h-3.5 w-3.5" />
                    Use
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Template Variable Preview Modal */}
      <Modal
        open={Boolean(activeTemplate)}
        onClose={() => setActiveTemplate(null)}
        title={activeTemplate?.title || 'Template Preview'}
      >
        {activeTemplate && (
          <div className="space-y-4">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {activeTemplate.description}
            </p>

            {(activeTemplate.variables.length > 0
              ? activeTemplate.variables
              : extractTemplateVariables(activeTemplate.template)
            ).length > 0 && (
              <div className="space-y-2.5 border-y border-slate-200 py-4 dark:border-white/10">
                <p className="text-xs font-semibold text-violet-600 dark:text-cyan-400">
                  Template Variables
                </p>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {(activeTemplate.variables.length > 0
                    ? activeTemplate.variables
                    : extractTemplateVariables(activeTemplate.template)
                  ).map((variable) => (
                    <div key={variable}>
                      <label className="mb-1 block font-mono text-[11px] font-medium text-slate-700 dark:text-slate-300">
                        {variable}
                      </label>
                      <input
                        type="text"
                        value={varValues[variable] || ''}
                        onChange={(e) =>
                          setVarValues((prev) => ({ ...prev, [variable]: e.target.value }))
                        }
                        placeholder={`Enter ${variable.replace(/_/g, ' ')}...`}
                        className="studio-input !py-2 text-xs"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Resolved Prompt Preview
              </label>
              <textarea
                readOnly
                rows={7}
                value={resolvedPreview}
                className="studio-input font-mono text-xs leading-relaxed"
              />
            </div>

            <div className="flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(resolvedPreview);
                    showToast('Filled prompt copied.', 'success');
                  } catch {
                    showToast('Copy failed.', 'error');
                  }
                }}
                className="btn-secondary text-xs"
              >
                <Copy className="h-4 w-4" />
                Copy Prompt
              </button>
              <button
                type="button"
                onClick={() => {
                  sendToEnhancer(resolvedPreview, activeTemplate.title);
                  setActiveTemplate(null);
                }}
                className="btn-primary text-xs"
              >
                <Sparkles className="h-4 w-4" />
                Open in Studio
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Create Custom Template Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Custom Template"
      >
        <form onSubmit={handleCreateTemplate} className="space-y-3.5">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Title
            </label>
            <input
              type="text"
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="e.g., Weekly Product Changelog Writer"
              className="studio-input"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Category
            </label>
            <select
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value as TemplateCategory)}
              className="studio-input"
            >
              {TEMPLATE_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Description
            </label>
            <input
              type="text"
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="Brief summary of when to use this template"
              className="studio-input"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Template Prompt (use {'{{variable_name}}'} for fill-in fields)
            </label>
            <textarea
              required
              rows={5}
              value={newBody}
              onChange={(e) => setNewBody(e.target.value)}
              placeholder="Write a release announcement for {{product_name}} highlighting {{key_feature}}..."
              className="studio-input font-mono text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Tags (comma separated)
            </label>
            <input
              type="text"
              value={newTags}
              onChange={(e) => setNewTags(e.target.value)}
              placeholder="product, release, changelog"
              className="studio-input"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setCreateOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Save Template
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
