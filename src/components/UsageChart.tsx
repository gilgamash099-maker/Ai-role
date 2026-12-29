import React from 'react';
import { DailyUsage } from '../types';
import { getTodayKey } from '../services/storage';

interface UsageChartProps {
  usage: DailyUsage;
}

export const UsageChart: React.FC<UsageChartProps> = ({ usage }) => {
  const days = Array.from({ length: 7 }, (_, idx) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - idx));
    const key = getTodayKey(d);
    return {
      key,
      label: d.toLocaleDateString(undefined, { weekday: 'short' }),
      count: usage[key] ?? 0,
    };
  });

  const max = Math.max(1, ...days.map((d) => d.count));

  return (
    <div className="grid grid-cols-7 items-end gap-2 pt-4">
      {days.map((day) => {
        const pct = Math.max(8, Math.round((day.count / max) * 100));
        return (
          <div key={day.key} className="flex flex-col items-center gap-1.5">
            <span className="font-mono text-[11px] font-medium tabular-nums text-slate-500 dark:text-slate-400">
              {day.count}
            </span>
            <div className="flex h-24 w-full items-end rounded-lg bg-slate-100 p-1 dark:bg-white/5">
              <div
                className="w-full rounded-md bg-gradient-to-t from-violet-600 to-indigo-400 transition-all duration-300"
                style={{
                  height: `${day.count === 0 ? 6 : pct}%`,
                  opacity: day.count === 0 ? 0.25 : 1,
                }}
              />
            </div>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">{day.label}</span>
          </div>
        );
      })}
    </div>
  );
};
