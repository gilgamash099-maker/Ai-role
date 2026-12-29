import React from 'react';
import {
  BookmarkPlus,
  Check,
  Copy,
  Download,
  Heart,
  RefreshCw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { downloadTextFile } from '../services/ai';
import { useApp } from '../context/AppContext';

interface OutputPanelProps {
  title?: string;
  value: string;
  onChange: (next: string) => void;
  isGenerating?: boolean;
  onRegenerate?: () => void;
  onImproveFurther?: () => void;
  onToggleFavorite?: () => void;
  isFavorited?: boolean;
  onSaveToCommunity?: () => void;
  onClear?: () => void;
  exportFilename?: string;
  placeholder?: string;
}

export const OutputPanel: React.FC<OutputPanelProps> = ({
  title = 'Generated Output',
  value,
  onChange,
  isGenerating = false,
  onRegenerate,
  onImproveFurther,
  onToggleFavorite,
  isFavorited = false,
  onSaveToCommunity,
  onClear,
  exportFilename = 'enhanced-prompt.txt',
  placeholder = 'Your crafted prompt will appear here. You can edit it directly after generation.',
}) => {
  const { showToast } = useApp();
  const [copied, setCopied] = React.useState(false);

  const handleCopy = async () => {
    if (!value.trim()) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      showToast('Copied to clipboard.', 'success');
      setTimeout(() => setCopied(false), 1800);
    } catch {
      showToast('Clipboard access blocked. Select text and copy manually.', 'error');
    }
  };

  const wordCount = value.trim() ? value.trim().split(/\s+/).length : 0;

  return (
    <div className="studio-surface p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">{title}</h3>
          <p className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
            {wordCount} words · {value.length} chars · Editable
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            disabled={!value.trim()}
            className="btn-secondary !min-h-[36px] !px-3 !py-1.5 text-xs"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Copied' : 'Copy'}
          </button>
          <button
            type="button"
            onClick={() => value.trim() && downloadTextFile(exportFilename, value)}
            disabled={!value.trim()}
            className="btn-secondary !min-h-[36px] !px-3 !py-1.5 text-xs"
          >
            <Download className="h-3.5 w-3.5" />
            Export .txt
          </button>
          {onToggleFavorite && (
            <button
              type="button"
              onClick={onToggleFavorite}
              disabled={!value.trim()}
              className={`btn-secondary !min-h-[36px] !px-3 !py-1.5 text-xs ${
                isFavorited ? '!border-pink-500/50 !text-pink-600 dark:!text-pink-300' : ''
              }`}
            >
              <Heart className={`h-3.5 w-3.5 ${isFavorited ? 'fill-pink-500 text-pink-500' : ''}`} />
              {isFavorited ? 'Favorited' : 'Favorite'}
            </button>
          )}
          {onSaveToCommunity && (
            <button
              type="button"
              onClick={onSaveToCommunity}
              disabled={!value.trim()}
              className="btn-secondary !min-h-[36px] !px-3 !py-1.5 text-xs"
            >
              <BookmarkPlus className="h-3.5 w-3.5" />
              Save to Vault
            </button>
          )}
        </div>
      </div>

      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={10}
        className="studio-input font-mono text-[13px] leading-relaxed"
      />

      {(onRegenerate || onImproveFurther || onClear) && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {onRegenerate && (
            <button
              type="button"
              onClick={onRegenerate}
              disabled={isGenerating}
              className="btn-secondary !min-h-[38px] text-xs"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isGenerating ? 'animate-spin' : ''}`} />
              Regenerate
            </button>
          )}
          {onImproveFurther && (
            <button
              type="button"
              onClick={onImproveFurther}
              disabled={isGenerating || !value.trim()}
              className="btn-secondary !min-h-[38px] !border-violet-500/40 !text-violet-700 dark:!text-violet-300 text-xs"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Improve Further
            </button>
          )}
          {onClear && (
            <button
              type="button"
              onClick={onClear}
              disabled={!value.trim() || isGenerating}
              className="btn-secondary ml-auto !min-h-[38px] text-xs"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear Output
            </button>
          )}
        </div>
      )}
    </div>
  );
};
