import React, { useRef, useState } from 'react';
import {
  Download,
  Moon,
  RotateCcw,
  Sun,
  Trash2,
  Upload,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { GEMINI_MODELS } from '../data/models';
import { storage } from '../services/storage';
import { downloadTextFile } from '../services/ai';
import { DetailLevel } from '../types';
import { Modal } from '../components/Modal';
import { PWAInstallButton } from '../components/PWAInstallButton';

export const SettingsPage: React.FC = () => {
  const {
    settings,
    updateSettings,
    resetSettings,
    styles,
    refreshFromStorage,
    showToast,
  } = useApp();

  const [confirmWipe, setConfirmWipe] = useState(false);
  const backupInputRef = useRef<HTMLInputElement | null>(null);
  const storageStats = storage.getStorageStats();

  const handleBackupExport = () => {
    downloadTextFile(
      `prompt-enhancer-studio-backup-${new Date().toISOString().slice(0, 10)}.json`,
      storage.exportAllBackup(),
      'application/json'
    );
    showToast('Studio backup downloaded.', 'success');
  };

  const handleBackupImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        storage.importAllBackup(String(reader.result || '{}'));
        refreshFromStorage();
        showToast('Backup restored successfully.', 'success');
      } catch {
        showToast('Failed to parse backup JSON file.', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleWipeAll = () => {
    storage.clearAllLocalData();
    refreshFromStorage();
    setConfirmWipe(false);
    showToast('All local browser data cleared.', 'info');
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Settings & Data
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Customize workspace theme, model defaults, output preferences, and local backups.
        </p>
      </div>

      {/* Appearance & Model Defaults */}
      <div className="studio-surface space-y-5 p-5">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">Appearance</h2>
          <div className="mt-3 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => updateSettings({ theme: 'dark' })}
              className={`btn-secondary text-xs ${
                settings.theme === 'dark'
                  ? '!border-violet-500 !bg-violet-600/12 !text-violet-700 dark:!border-cyan-400/60 dark:!bg-white/10 dark:!text-white'
                  : ''
              }`}
            >
              <Moon className="h-4 w-4" />
              Dark Mode
            </button>
            <button
              type="button"
              onClick={() => updateSettings({ theme: 'light' })}
              className={`btn-secondary text-xs ${
                settings.theme === 'light'
                  ? '!border-violet-500 !bg-violet-600/12 !text-violet-700 dark:!text-white'
                  : ''
              }`}
            >
              <Sun className="h-4 w-4" />
              Light Mode
            </button>
          </div>
          <div className="mt-3 max-w-[200px]">
            <PWAInstallButton />
          </div>
        </div>

        <div className="grid gap-4 border-t border-slate-200 pt-5 dark:border-white/10 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Default Model
            </label>
            <select
              value={settings.defaultModel}
              onChange={(e) => updateSettings({ defaultModel: e.target.value })}
              className="studio-input"
            >
              {GEMINI_MODELS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label} ({m.tier})
                </option>
              ))}
              <option value="custom">Custom Model ID</option>
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Custom Model ID (Optional)
            </label>
            <input
              type="text"
              value={settings.customModelId}
              onChange={(e) => updateSettings({ customModelId: e.target.value })}
              placeholder="e.g., gemini-helium"
              className="studio-input font-mono text-xs"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Default Enhancement Style
            </label>
            <select
              value={settings.defaultStyleId}
              onChange={(e) => updateSettings({ defaultStyleId: e.target.value })}
              className="studio-input"
            >
              {styles.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Output Detail Level
            </label>
            <select
              value={settings.detailLevel}
              onChange={(e) => updateSettings({ detailLevel: e.target.value as DetailLevel })}
              className="studio-input"
            >
              <option value="concise">Concise</option>
              <option value="balanced">Balanced</option>
              <option value="comprehensive">Comprehensive</option>
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Reasoning Depth
            </label>
            <select
              value={settings.thinkingLevel}
              onChange={(e) =>
                updateSettings({
                  thinkingLevel: e.target.value as 'minimal' | 'low' | 'medium' | 'high',
                })
              }
              className="studio-input"
            >
              <option value="minimal">Minimal (Fastest)</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High (Deepest)</option>
            </select>
          </div>

          <div className="flex items-center justify-between gap-3 pt-4 sm:pt-6">
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-white">
                Auto-Save History
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Save generated prompts locally after each run
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.autoSaveHistory}
              onClick={() => updateSettings({ autoSaveHistory: !settings.autoSaveHistory })}
              className={`relative h-7 w-12 shrink-0 rounded-full transition ${
                settings.autoSaveHistory ? 'bg-violet-600' : 'bg-slate-300 dark:bg-white/15'
              }`}
            >
              <span
                className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow-sm transition ${
                  settings.autoSaveHistory ? 'left-6' : 'left-1'
                }`}
              />
            </button>
          </div>
        </div>
      </div>

      {/* Backup & Storage */}
      <div className="studio-surface space-y-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Local Backup & Storage
            </h2>
            <p className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
              Currently using {storageStats.formatted} in browser storage
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button type="button" onClick={handleBackupExport} className="btn-secondary text-xs">
            <Download className="h-4 w-4" />
            Export Full Backup
          </button>
          <button
            type="button"
            onClick={() => backupInputRef.current?.click()}
            className="btn-secondary text-xs"
          >
            <Upload className="h-4 w-4" />
            Restore Backup
          </button>
          <input
            ref={backupInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleBackupImport}
            className="hidden"
          />
          <button type="button" onClick={resetSettings} className="btn-secondary text-xs">
            <RotateCcw className="h-4 w-4" />
            Reset Preferences
          </button>
          <button
            type="button"
            onClick={() => setConfirmWipe(true)}
            className="btn-secondary !border-rose-500/40 !text-rose-500 dark:!text-rose-300 text-xs"
          >
            <Trash2 className="h-4 w-4" />
            Clear All Data
          </button>
        </div>
      </div>

      <Modal
        open={confirmWipe}
        onClose={() => setConfirmWipe(false)}
        title="Clear All Local Data"
        maxWidthClass="max-w-md"
      >
        <p className="text-sm text-slate-600 dark:text-slate-300">
          This permanently removes saved history, favorites, custom styles, custom templates, community vault prompts, and preferences from this browser.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" onClick={() => setConfirmWipe(false)} className="btn-secondary">
            Cancel
          </button>
          <button
            type="button"
            onClick={handleWipeAll}
            className="inline-flex min-h-[42px] items-center rounded-xl bg-rose-600 px-4 text-sm font-semibold text-white hover:bg-rose-500"
          >
            Erase Everything
          </button>
        </div>
      </Modal>
    </div>
  );
};
