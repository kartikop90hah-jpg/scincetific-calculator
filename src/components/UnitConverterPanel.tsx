import React, { useMemo, useState } from 'react';
import { ArrowUpDown, Copy, Check, ArrowLeft, Calculator } from 'lucide-react';
import {
  UNIT_CATEGORIES,
  convertUnitValue,
  formatUnitNumber,
  getConversionFormulaText,
} from '../lib/unitConverter';

interface UnitConverterPanelProps {
  categoryId: string;
  onChangeCategory: (id: string) => void;
  fromUnitId: string;
  onChangeFromUnit: (id: string) => void;
  toUnitId: string;
  onChangeToUnit: (id: string) => void;
  fromValueStr: string;
  onChangeFromValueStr: (val: string) => void;
  calcAnsFormatted: string;
  onImportFromCalc: () => void;
  onSendToCalc: (valStr: string) => void;
}

export const UnitConverterPanel: React.FC<UnitConverterPanelProps> = ({
  categoryId,
  onChangeCategory,
  fromUnitId,
  onChangeFromUnit,
  toUnitId,
  onChangeToUnit,
  fromValueStr,
  onChangeFromValueStr,
  calcAnsFormatted,
  onImportFromCalc,
  onSendToCalc,
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const category = useMemo(
    () => UNIT_CATEGORIES.find((c) => c.id === categoryId) ?? UNIT_CATEGORIES[0],
    [categoryId]
  );

  const fromUnit = useMemo(
    () => category.units.find((u) => u.id === fromUnitId) ?? category.units[0],
    [category, fromUnitId]
  );

  const toUnit = useMemo(
    () => category.units.find((u) => u.id === toUnitId) ?? category.units[1] ?? category.units[0],
    [category, toUnitId]
  );

  const parsedFrom = fromValueStr.trim() === '' || fromValueStr === '-' ? NaN : Number(fromValueStr);
  const convertedVal = Number.isFinite(parsedFrom)
    ? convertUnitValue(parsedFrom, fromUnit.id, toUnit.id, category.id)
    : NaN;
  const toValueStr = Number.isFinite(convertedVal) ? formatUnitNumber(convertedVal) : '';

  const handleToValueEdit = (nextToStr: string) => {
    if (nextToStr.trim() === '' || nextToStr === '-') {
      onChangeFromValueStr('');
      return;
    }
    const parsedTo = Number(nextToStr);
    if (!Number.isFinite(parsedTo)) return;
    const backVal = convertUnitValue(parsedTo, toUnit.id, fromUnit.id, category.id);
    onChangeFromValueStr(formatUnitNumber(backVal));
  };

  const handleSwapUnits = () => {
    const prevFrom = fromUnit.id;
    const prevTo = toUnit.id;
    onChangeFromUnit(prevTo);
    onChangeToUnit(prevFrom);
  };

  const handleCategorySelect = (nextCatId: string) => {
    const nextCat = UNIT_CATEGORIES.find((c) => c.id === nextCatId);
    if (!nextCat) return;
    onChangeCategory(nextCatId);
    onChangeFromUnit(nextCat.units[0].id);
    onChangeToUnit((nextCat.units[1] ?? nextCat.units[0]).id);
  };

  const copyValue = async (text: string, id: string) => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // Ignore clipboard failures
    }
  };

  const formulaText = getConversionFormulaText(fromUnit, toUnit, category.id);

  const allCategoryConversions = useMemo(() => {
    if (!Number.isFinite(parsedFrom)) return [];
    return category.units
      .filter((u) => u.id !== fromUnit.id)
      .map((u) => ({
        unit: u,
        formatted: formatUnitNumber(
          convertUnitValue(parsedFrom, fromUnit.id, u.id, category.id)
        ),
      }));
  }, [parsedFrom, category, fromUnit.id]);

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">Unit Conversion Workbench</h2>
          <p className="text-xs text-slate-500">
            Bidirectional conversion across {UNIT_CATEGORIES.length} scientific categories
          </p>
        </div>

        <button
          type="button"
          onClick={onImportFromCalc}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
          title="Load current calculator Ans into converter"
        >
          <Calculator className="w-3.5 h-3.5 text-blue-600" />
          <span>Use Ans ({calcAnsFormatted})</span>
        </button>
      </div>

      {/* Category Selection Grid */}
      <div className="flex flex-wrap gap-1.5 pb-4 mb-4 border-b border-slate-100">
        {UNIT_CATEGORIES.map((cat) => {
          const active = cat.id === category.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => handleCategorySelect(cat.id)}
              className={`px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {cat.name}
            </button>
          );
        })}
      </div>

      {/* Bidirectional Converter Fields */}
      <div className="space-y-3">
        {/* From Box */}
        <div className="border border-slate-200 rounded-lg p-3 bg-slate-50/70">
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <label htmlFor="unit-from-input" className="text-xs font-medium text-slate-500">
              From
            </label>
            <select
              value={fromUnit.id}
              onChange={(e) => onChangeFromUnit(e.target.value)}
              aria-label="From unit"
              className="text-xs font-medium text-slate-900 bg-white border border-slate-200 rounded-md px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              {category.units.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} ({u.symbol})
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-baseline gap-2">
            <input
              id="unit-from-input"
              type="number"
              step="any"
              value={fromValueStr}
              onChange={(e) => onChangeFromValueStr(e.target.value)}
              placeholder="0"
              className="w-full bg-transparent font-mono tabular-nums text-2xl font-semibold text-slate-900 focus:outline-none"
            />
            <span className="font-mono text-xs font-medium text-slate-500 whitespace-nowrap shrink-0">
              {fromUnit.symbol}
            </span>
          </div>
        </div>

        {/* Swap & Formula Strip */}
        <div className="flex items-center justify-between gap-3 px-1">
          <span className="font-mono text-xs text-slate-500 truncate">{formulaText}</span>
          <button
            type="button"
            onClick={handleSwapUnits}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors whitespace-nowrap shrink-0"
            title="Swap units"
          >
            <ArrowUpDown className="w-3.5 h-3.5" />
            <span>Swap</span>
          </button>
        </div>

        {/* To Box */}
        <div className="border border-slate-200 rounded-lg p-3 bg-white">
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <label htmlFor="unit-to-input" className="text-xs font-medium text-slate-500">
              To
            </label>
            <select
              value={toUnit.id}
              onChange={(e) => onChangeToUnit(e.target.value)}
              aria-label="To unit"
              className="text-xs font-medium text-slate-900 bg-slate-50 border border-slate-200 rounded-md px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              {category.units.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} ({u.symbol})
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-baseline gap-2">
            <input
              id="unit-to-input"
              type="number"
              step="any"
              value={toValueStr}
              onChange={(e) => handleToValueEdit(e.target.value)}
              placeholder="0"
              className="w-full bg-transparent font-mono tabular-nums text-2xl font-semibold text-blue-700 focus:outline-none"
            />
            <span className="font-mono text-xs font-medium text-slate-500 whitespace-nowrap shrink-0">
              {toUnit.symbol}
            </span>
          </div>

          <div className="flex items-center justify-end gap-3 mt-2.5 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => copyValue(toValueStr, 'primary')}
              disabled={!toValueStr}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900 disabled:opacity-40 whitespace-nowrap shrink-0"
            >
              {copiedId === 'primary' ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-emerald-600">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                if (toValueStr) onSendToCalc(toValueStr);
              }}
              disabled={!toValueStr}
              className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700 disabled:opacity-40 whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Send to calculator</span>
            </button>
          </div>
        </div>
      </div>

      {/* All Equivalents Table */}
      <div className="mt-4 pt-4 border-t border-slate-100">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-xs font-semibold text-slate-700">
            All {category.name} Equivalents
          </h3>
          <span className="text-xs text-slate-400">Click row to copy</span>
        </div>

        {allCategoryConversions.length === 0 ? (
          <div className="text-xs text-slate-400 py-3">Enter a numeric value above to view equivalents.</div>
        ) : (
          <div className="border border-slate-200 rounded-lg divide-y divide-slate-100 max-h-60 overflow-y-auto thin-scrollbar">
            {allCategoryConversions.map(({ unit, formatted }) => (
              <button
                key={unit.id}
                type="button"
                onClick={() => copyValue(formatted, unit.id)}
                className="w-full flex items-center justify-between gap-3 px-3 py-2 text-left hover:bg-slate-50 transition-colors"
              >
                <span className="text-xs text-slate-600 truncate">
                  {unit.name} <span className="font-mono text-slate-400">({unit.symbol})</span>
                </span>
                <span className="font-mono tabular-nums text-xs font-semibold text-slate-900 whitespace-nowrap shrink-0">
                  {copiedId === unit.id ? (
                    <span className="text-emerald-600">Copied</span>
                  ) : (
                    `${formatted} ${unit.symbol}`
                  )}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
