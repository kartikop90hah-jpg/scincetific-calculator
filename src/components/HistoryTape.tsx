import React from 'react';
import { Trash2, ArrowUpLeft } from 'lucide-react';
import type { AngleMode } from '../lib/mathEngine';

export interface HistoryEntry {
  id: string;
  expression: string;
  result: string;
  numericValue: number;
  angleMode: AngleMode;
  timestamp: string;
}

interface HistoryTapeProps {
  entries: HistoryEntry[];
  onRecallExpression: (expr: string) => void;
  onRecallResult: (val: string) => void;
  onClearHistory: () => void;
}

export const HistoryTape: React.FC<HistoryTapeProps> = ({
  entries,
  onRecallExpression,
  onRecallResult,
  onClearHistory,
}) => {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
      <div className="flex items-center justify-between gap-4 mb-3">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">Calculation Tape</h2>
          <p className="text-xs text-slate-500">
            Click any entry to reload the expression or insert its result
          </p>
        </div>
        {entries.length > 0 && (
          <button
            type="button"
            onClick={onClearHistory}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-rose-600 px-2.5 py-1.5 rounded-md hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear
          </button>
        )}
      </div>

      {entries.length === 0 ? (
        <div className="border border-dashed border-slate-200 rounded-lg py-8 px-4 text-center">
          <p className="text-sm text-slate-500">No saved calculations yet.</p>
          <p className="text-xs text-slate-400 mt-1">
            Press <span className="font-mono font-medium text-slate-600">=</span> or Enter to record expressions here.
          </p>
        </div>
      ) : (
        <div className="border border-slate-200 rounded-lg divide-y divide-slate-100 max-h-64 overflow-y-auto thin-scrollbar">
          {entries.map((entry) => (
            <div
              key={entry.id}
              className="flex items-center justify-between gap-3 px-3.5 py-2.5 hover:bg-slate-50 transition-colors"
            >
              <button
                type="button"
                onClick={() => onRecallExpression(entry.expression)}
                className="text-left min-w-0 flex-1 group"
                title="Load expression into calculator"
              >
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span className="font-mono">{entry.angleMode}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{entry.timestamp}</span>
                </div>
                <div className="font-mono text-xs text-slate-600 truncate group-hover:text-blue-600 transition-colors mt-0.5">
                  {entry.expression}
                </div>
              </button>

              <button
                type="button"
                onClick={() => onRecallResult(entry.result)}
                className="inline-flex items-center gap-1 font-mono tabular-nums text-sm font-semibold text-slate-900 hover:text-blue-600 px-2 py-1 rounded hover:bg-blue-50 transition-colors whitespace-nowrap shrink-0"
                title="Insert result into current expression"
              >
                <span>= {entry.result}</span>
                <ArrowUpLeft className="w-3.5 h-3.5 text-slate-400" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
