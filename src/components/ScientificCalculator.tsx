import React, { useState, useRef, useEffect } from 'react';
import {
  Delete,
  Copy,
  Check,
  ArrowRightLeft,
  ChevronDown,
  AlertCircle,
} from 'lucide-react';
import type { AngleMode, DisplayFormat, EvalOutcome } from '../lib/mathEngine';
import { PHYSICAL_CONSTANTS, formatCalcNumber } from '../lib/mathEngine';

interface ScientificCalculatorProps {
  expression: string;
  onChangeExpression: (next: string) => void;
  angleMode: AngleMode;
  onChangeAngleMode: (mode: AngleMode) => void;
  displayFormat: DisplayFormat;
  onChangeDisplayFormat: (fmt: DisplayFormat) => void;
  fixDigits: number;
  onChangeFixDigits: (digits: number) => void;
  ans: number;
  memory: number;
  onMemoryAction: (action: 'MC' | 'MR' | 'M+' | 'M-' | 'MS') => void;
  evalOutcome: EvalOutcome;
  justEvaluated: boolean;
  onEvaluate: () => void;
  onClearAll: () => void;
  onSendToConverter: (value: number) => void;
}

export const ScientificCalculator: React.FC<ScientificCalculatorProps> = ({
  expression,
  onChangeExpression,
  angleMode,
  onChangeAngleMode,
  displayFormat,
  onChangeDisplayFormat,
  fixDigits,
  onChangeFixDigits,
  ans,
  memory,
  onMemoryAction,
  evalOutcome,
  justEvaluated,
  onEvaluate,
  onClearAll,
  onSendToConverter,
}) => {
  const [isSecond, setIsSecond] = useState(false);
  const [isHyp, setIsHyp] = useState(false);
  const [showConstants, setShowConstants] = useState(false);
  const [copiedResult, setCopiedResult] = useState(false);
  const constantsRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (constantsRef.current && !constantsRef.current.contains(e.target as Node)) {
        setShowConstants(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const appendToken = (token: string, isOperator = false) => {
    if (justEvaluated) {
      if (isOperator) {
        // Continue calculation using Ans
        onChangeExpression(`Ans${token}`);
        return;
      }
      // Start fresh expression on number/constant/function entry
      onChangeExpression(token);
      return;
    }
    onChangeExpression(expression + token);
  };

  const handleBackspace = () => {
    if (!expression) return;
    if (justEvaluated) {
      onClearAll();
      return;
    }
    // Remove multi-character function tokens cleanly when at the end
    const funcSuffixes = [
      'asinh(',
      'acosh(',
      'atanh(',
      'acsch(',
      'asech(',
      'acoth(',
      'asin(',
      'acos(',
      'atan(',
      'acsc(',
      'asec(',
      'acot(',
      'sinh(',
      'cosh(',
      'tanh(',
      'csch(',
      'sech(',
      'coth(',
      'sin(',
      'cos(',
      'tan(',
      'csc(',
      'sec(',
      'cot(',
      'log2(',
      'sqrt(',
      'cbrt(',
      'log(',
      'abs(',
      'exp(',
      'ln(',
      'Ans',
      ' mod ',
    ];
    for (const suffix of funcSuffixes) {
      if (expression.endsWith(suffix)) {
        onChangeExpression(expression.slice(0, -suffix.length));
        return;
      }
    }
    onChangeExpression(expression.slice(0, -1));
  };

  const handleNegate = () => {
    if (!expression) {
      onChangeExpression('−');
      return;
    }
    if (justEvaluated && evalOutcome.ok) {
      onChangeExpression(
        evalOutcome.value < 0
          ? formatCalcNumber(Math.abs(evalOutcome.value), 'AUTO')
          : `−${formatCalcNumber(evalOutcome.value, 'AUTO')}`
      );
      return;
    }
    if (expression.startsWith('−') || expression.startsWith('-')) {
      onChangeExpression(expression.slice(1));
    } else {
      onChangeExpression(`−(${expression})`);
    }
  };

  const handleCopyResult = async () => {
    if (!evalOutcome.ok) return;
    try {
      await navigator.clipboard.writeText(evalOutcome.formatted);
      setCopiedResult(true);
      setTimeout(() => setCopiedResult(false), 1600);
    } catch {
      // Clipboard blocked in some headless contexts
    }
  };

  // Determine trig function name based on 2nd and HYP state
  const getTrigFn = (base: 'sin' | 'cos' | 'tan' | 'csc' | 'sec' | 'cot') => {
    const prefix = isSecond ? 'a' : '';
    const suffix = isHyp ? 'h' : '';
    return `${prefix}${base}${suffix}`;
  };

  const getTrigLabel = (base: 'sin' | 'cos' | 'tan' | 'csc' | 'sec' | 'cot') => {
    const hyp = isHyp ? 'h' : '';
    return isSecond ? `${base}${hyp}⁻¹` : `${base}${hyp}`;
  };

  const sciBtnClass =
    'h-11 px-1.5 rounded-lg text-xs sm:text-[13px] font-medium border border-slate-200 bg-slate-50 hover:bg-slate-100 active:scale-[0.98] text-slate-800 transition-all duration-100 flex items-center justify-center whitespace-nowrap select-none focus-visible:outline-2 focus-visible:outline-blue-600';

  const numBtnClass =
    'h-12 px-2 rounded-lg text-base font-mono font-semibold border border-slate-200 bg-white hover:bg-slate-50 active:scale-[0.98] text-slate-900 transition-all duration-100 flex items-center justify-center whitespace-nowrap select-none focus-visible:outline-2 focus-visible:outline-blue-600';

  const opBtnClass =
    'h-12 px-2 rounded-lg text-base font-mono font-semibold border border-slate-200 bg-slate-100 hover:bg-slate-200/80 active:scale-[0.98] text-slate-900 transition-all duration-100 flex items-center justify-center whitespace-nowrap select-none focus-visible:outline-2 focus-visible:outline-blue-600';

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
      {/* Instrument Mode Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-100">
        {/* Angle mode */}
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg" role="group" aria-label="Angle unit">
          {(['DEG', 'RAD', 'GRAD'] as AngleMode[]).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => onChangeAngleMode(mode)}
              className={`px-2.5 py-1 text-xs font-mono font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                angleMode === mode
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>

        {/* Display notation + Constants */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg" role="group" aria-label="Number format">
            {(['AUTO', 'SCI', 'ENG', 'FIX'] as DisplayFormat[]).map((fmt) => (
              <button
                key={fmt}
                type="button"
                onClick={() => onChangeDisplayFormat(fmt)}
                className={`px-2 py-1 text-xs font-mono font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  displayFormat === fmt
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {fmt}
              </button>
            ))}
          </div>

          {displayFormat === 'FIX' && (
            <label className="inline-flex items-center gap-1 text-xs font-mono text-slate-600">
              <span>Dec</span>
              <select
                value={fixDigits}
                onChange={(e) => onChangeFixDigits(Number(e.target.value))}
                className="bg-slate-100 border border-slate-200 rounded px-1.5 py-1 text-xs font-mono text-slate-900 focus:outline-none focus:ring-1 focus:ring-blue-600"
                aria-label="Fixed decimal places"
              >
                {[0, 1, 2, 3, 4, 5, 6, 8].map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </label>
          )}

          {/* Physical constants popover */}
          <div className="relative" ref={constantsRef}>
            <button
              type="button"
              onClick={() => setShowConstants((s) => !s)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <span>Constants</span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
            </button>

            {showConstants && (
              <div className="absolute right-0 mt-1.5 w-72 bg-white border border-slate-200 rounded-xl shadow-lg z-30 p-2">
                <div className="px-2 py-1 text-xs font-medium text-slate-500 border-b border-slate-100 mb-1">
                  Insert SI Physical Constant
                </div>
                <div className="max-h-64 overflow-y-auto divide-y divide-slate-100 thin-scrollbar">
                  {PHYSICAL_CONSTANTS.map((c) => (
                    <button
                      key={c.symbol}
                      type="button"
                      onClick={() => {
                        appendToken(c.value);
                        setShowConstants(false);
                      }}
                      className="w-full text-left px-2 py-2 hover:bg-slate-50 rounded-md flex items-center justify-between gap-2 transition-colors"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-medium text-slate-900 truncate">
                          <span className="font-mono font-semibold text-blue-600 mr-1.5">
                            {c.symbol}
                          </span>
                          {c.name}
                        </div>
                        <div className="font-mono text-[11px] text-slate-500 tabular-nums">
                          {c.value} {c.unit}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* High-Contrast Instrument Display Well */}
      <div className="bg-slate-950 text-slate-50 rounded-xl p-4 sm:p-5 mb-4 border border-slate-800">
        {/* Status metadata line (no static pills, clean typographic separators) */}
        <div className="flex items-center justify-between gap-3 text-xs font-mono text-slate-400 mb-2">
          <div className="flex items-center gap-2">
            <span className="text-amber-400 font-semibold">{angleMode}</span>
            <span aria-hidden="true">·</span>
            <span>{displayFormat === 'FIX' ? `FIX(${fixDigits})` : displayFormat}</span>
            {isSecond && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-amber-300 font-semibold">2ND</span>
              </>
            )}
            {isHyp && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-cyan-300 font-semibold">HYP</span>
              </>
            )}
            {memory !== 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-emerald-400">
                  M = {formatCalcNumber(memory, 'AUTO')}
                </span>
              </>
            )}
          </div>

          <div className="text-slate-400 tabular-nums truncate">
            Ans = {formatCalcNumber(ans, 'AUTO')}
          </div>
        </div>

        {/* Expression line */}
        <div className="min-h-[28px] flex items-center justify-end overflow-x-auto thin-scrollbar mb-1">
          <span className="font-mono text-sm sm:text-base text-slate-300 whitespace-nowrap tracking-wide">
            {expression || '0'}
          </span>
        </div>

        {/* Primary Result or Domain Error */}
        <div className="min-h-[44px] flex items-center justify-end">
          {evalOutcome.ok ? (
            <div
              className={`font-mono tabular-nums font-semibold tracking-tight text-right truncate ${
                justEvaluated ? 'text-3xl sm:text-4xl text-white' : 'text-2xl sm:text-3xl text-slate-200'
              }`}
              title={evalOutcome.formatted}
            >
              {justEvaluated ? evalOutcome.formatted : `= ${evalOutcome.formatted}`}
            </div>
          ) : (
            <div className="inline-flex items-center gap-2 text-rose-400 text-sm font-medium text-right">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{evalOutcome.error}</span>
            </div>
          )}
        </div>

        {/* Readout Utility Actions */}
        <div className="flex items-center justify-end gap-3 mt-3 pt-2.5 border-t border-slate-800/80">
          <button
            type="button"
            onClick={handleCopyResult}
            disabled={!evalOutcome.ok}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white disabled:opacity-40 transition-colors whitespace-nowrap shrink-0"
          >
            {copiedResult ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-400">Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy result</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              if (evalOutcome.ok) onSendToConverter(evalOutcome.value);
            }}
            disabled={!evalOutcome.ok}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-400 hover:text-blue-300 disabled:opacity-40 transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowRightLeft className="w-3.5 h-3.5" />
            <span>Send to converter</span>
          </button>
        </div>
      </div>

      {/* Memory & Shift Control Row */}
      <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5 mb-3">
        <button
          type="button"
          onClick={() => setIsSecond((v) => !v)}
          className={`h-10 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap ${
            isSecond
              ? 'bg-amber-600 text-white border-amber-600'
              : 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
          }`}
        >
          2nd
        </button>
        <button
          type="button"
          onClick={() => setIsHyp((v) => !v)}
          className={`h-10 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap ${
            isHyp
              ? 'bg-slate-900 text-white border-slate-900'
              : 'bg-slate-100 text-slate-800 border-slate-200 hover:bg-slate-200'
          }`}
        >
          HYP
        </button>
        {(['MC', 'MR', 'M+', 'M-', 'MS'] as const).map((memOp) => (
          <button
            key={memOp}
            type="button"
            onClick={() => onMemoryAction(memOp)}
            disabled={memOp === 'MC' && memory === 0}
            className="h-10 rounded-lg text-xs font-mono font-medium border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 text-slate-700 transition-colors whitespace-nowrap"
          >
            {memOp}
          </button>
        ))}
        <button
          type="button"
          onClick={() => appendToken('Ans')}
          className="h-10 rounded-lg text-xs font-mono font-semibold border border-slate-200 bg-slate-100 hover:bg-slate-200 text-slate-800 transition-colors whitespace-nowrap"
        >
          Ans
        </button>
      </div>

      {/* Dual Keypad Layout: Scientific Deck (Left) + Numeric/Operators (Right) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {/* Scientific & Trigonometric Keys (5x5 grid) */}
        <div className="grid grid-cols-5 gap-1.5">
          {/* Row 1: Primary Trig */}
          <button type="button" onClick={() => appendToken(`${getTrigFn('sin')}(`)} className={sciBtnClass}>
            {getTrigLabel('sin')}
          </button>
          <button type="button" onClick={() => appendToken(`${getTrigFn('cos')}(`)} className={sciBtnClass}>
            {getTrigLabel('cos')}
          </button>
          <button type="button" onClick={() => appendToken(`${getTrigFn('tan')}(`)} className={sciBtnClass}>
            {getTrigLabel('tan')}
          </button>
          <button type="button" onClick={() => appendToken('π')} className={`${sciBtnClass} font-mono`}>
            π
          </button>
          <button type="button" onClick={() => appendToken('e')} className={`${sciBtnClass} font-mono`}>
            e
          </button>

          {/* Row 2: Reciprocal Trig & Logs */}
          <button type="button" onClick={() => appendToken(`${getTrigFn('csc')}(`)} className={sciBtnClass}>
            {getTrigLabel('csc')}
          </button>
          <button type="button" onClick={() => appendToken(`${getTrigFn('sec')}(`)} className={sciBtnClass}>
            {getTrigLabel('sec')}
          </button>
          <button type="button" onClick={() => appendToken(`${getTrigFn('cot')}(`)} className={sciBtnClass}>
            {getTrigLabel('cot')}
          </button>
          <button
            type="button"
            onClick={() => appendToken(isSecond ? 'exp(' : 'ln(')}
            className={sciBtnClass}
          >
            {isSecond ? 'eˣ' : 'ln'}
          </button>
          <button
            type="button"
            onClick={() => appendToken(isSecond ? '10^(' : 'log(')}
            className={sciBtnClass}
          >
            {isSecond ? '10ˣ' : 'log'}
          </button>

          {/* Row 3: Powers, Roots, Factorial */}
          <button
            type="button"
            onClick={() => appendToken(isSecond ? '^3' : '^2', true)}
            className={sciBtnClass}
          >
            {isSecond ? 'x³' : 'x²'}
          </button>
          <button
            type="button"
            onClick={() => appendToken(isSecond ? 'cbrt(' : 'sqrt(')}
            className={sciBtnClass}
          >
            {isSecond ? '∛x' : '√x'}
          </button>
          <button
            type="button"
            onClick={() => appendToken('^', true)}
            className={sciBtnClass}
          >
            xʸ
          </button>
          <button
            type="button"
            onClick={() => appendToken(isSecond ? '2^(' : '^(−1)', !isSecond)}
            className={sciBtnClass}
          >
            {isSecond ? '2ˣ' : '1/x'}
          </button>
          <button
            type="button"
            onClick={() => appendToken('!', true)}
            className={`${sciBtnClass} font-mono`}
          >
            n!
          </button>

          {/* Row 4: Grouping, Abs, Modulo, Scientific Exp */}
          <button
            type="button"
            onClick={() => appendToken(isSecond ? 'log2(' : 'abs(')}
            className={sciBtnClass}
          >
            {isSecond ? 'log₂' : '|x|'}
          </button>
          <button type="button" onClick={() => appendToken('(')} className={`${sciBtnClass} font-mono`}>
            (
          </button>
          <button type="button" onClick={() => appendToken(')')} className={`${sciBtnClass} font-mono`}>
            )
          </button>
          <button
            type="button"
            onClick={() => appendToken(' mod ', true)}
            className={sciBtnClass}
          >
            mod
          </button>
          <button
            type="button"
            onClick={() => {
              if (!justEvaluated && /[0-9.]$/.test(expression)) {
                appendToken('E');
              } else {
                appendToken('×10^', true);
              }
            }}
            className={`${sciBtnClass} font-mono`}
            title="Scientific notation exponent (E)"
          >
            EE
          </button>
        </div>

        {/* Standard Numeric & Arithmetic Keypad (5x4 grid) */}
        <div className="grid grid-cols-5 gap-1.5">
          <button type="button" onClick={() => appendToken('7')} className={numBtnClass}>
            7
          </button>
          <button type="button" onClick={() => appendToken('8')} className={numBtnClass}>
            8
          </button>
          <button type="button" onClick={() => appendToken('9')} className={numBtnClass}>
            9
          </button>
          <button
            type="button"
            onClick={handleBackspace}
            className="h-12 px-2 rounded-lg text-sm font-medium border border-slate-200 bg-slate-100 hover:bg-slate-200 active:scale-[0.98] text-slate-800 transition-all duration-100 flex items-center justify-center focus-visible:outline-2 focus-visible:outline-blue-600"
            aria-label="Backspace"
          >
            <Delete className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onClearAll}
            className="h-12 px-2 rounded-lg text-sm font-semibold border border-rose-200 bg-rose-50 hover:bg-rose-100 active:scale-[0.98] text-rose-700 transition-all duration-100 flex items-center justify-center whitespace-nowrap focus-visible:outline-2 focus-visible:outline-rose-600"
          >
            AC
          </button>

          <button type="button" onClick={() => appendToken('4')} className={numBtnClass}>
            4
          </button>
          <button type="button" onClick={() => appendToken('5')} className={numBtnClass}>
            5
          </button>
          <button type="button" onClick={() => appendToken('6')} className={numBtnClass}>
            6
          </button>
          <button type="button" onClick={() => appendToken('×', true)} className={opBtnClass}>
            ×
          </button>
          <button type="button" onClick={() => appendToken('÷', true)} className={opBtnClass}>
            ÷
          </button>

          <button type="button" onClick={() => appendToken('1')} className={numBtnClass}>
            1
          </button>
          <button type="button" onClick={() => appendToken('2')} className={numBtnClass}>
            2
          </button>
          <button type="button" onClick={() => appendToken('3')} className={numBtnClass}>
            3
          </button>
          <button type="button" onClick={() => appendToken('+', true)} className={opBtnClass}>
            +
          </button>
          <button type="button" onClick={() => appendToken('−', true)} className={opBtnClass}>
            −
          </button>

          <button type="button" onClick={handleNegate} className={opBtnClass} aria-label="Toggle sign">
            ±
          </button>
          <button type="button" onClick={() => appendToken('0')} className={numBtnClass}>
            0
          </button>
          <button type="button" onClick={() => appendToken('.')} className={numBtnClass}>
            .
          </button>
          <button type="button" onClick={() => appendToken('%', true)} className={opBtnClass}>
            %
          </button>
          <button
            type="button"
            onClick={onEvaluate}
            className="h-12 px-2 rounded-lg text-lg font-mono font-bold bg-blue-600 hover:bg-blue-700 active:scale-[0.98] text-white transition-all duration-100 flex items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            aria-label="Evaluate expression"
          >
            =
          </button>
        </div>
      </div>
    </div>
  );
};
