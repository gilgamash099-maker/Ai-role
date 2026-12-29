import React from 'react';
import { AlertCircle, CheckCircle2, Info } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const Toast: React.FC = () => {
  const { toast } = useApp();
  if (!toast) return null;

  const styles =
    toast.tone === 'success'
      ? 'border-emerald-500/40 bg-emerald-950/95 text-emerald-100'
      : toast.tone === 'error'
      ? 'border-rose-500/40 bg-rose-950/95 text-rose-100'
      : 'border-slate-700 bg-slate-900/95 text-slate-100';

  const Icon =
    toast.tone === 'success' ? CheckCircle2 : toast.tone === 'error' ? AlertCircle : Info;

  return (
    <div
      role="status"
      className={`fixed bottom-24 left-1/2 z-50 flex max-w-[92vw] -translate-x-1/2 items-center gap-2.5 rounded-xl border px-4 py-3 text-sm font-medium shadow-xl backdrop-blur-md md:bottom-6 ${styles}`}
    >
      <Icon className="h-4 w-4 shrink-0" />
      <span>{toast.text}</span>
    </div>
  );
};
