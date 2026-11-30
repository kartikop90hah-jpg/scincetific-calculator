import { useEffect, useMemo, useState, useCallback } from 'react';
import {
  AngleMode,
  DisplayFormat,
  evaluateExpression,
  extractLastAngleArgument,
  formatCalcNumber,
} from './lib/mathEngine';
import { ScientificCalculator } from './components/ScientificCalculator';
import { UnitCirclePreview } from './components/UnitCirclePreview';
import { UnitConverterPanel } from './components/UnitConverterPanel';
import { HistoryTape, HistoryEntry } from './components/HistoryTape';

const HISTORY_STORAGE_KEY = 'axiom_scientific_history_v1';

export default function App() {
  // Calculator state
  const [expression, setExpression] = useState<string>('sin(30) + cos(60)');
  const [angleMode, setAngleMode] = useState<AngleMode>('DEG');
  const [displayFormat, setDisplayFormat] = useState<DisplayFormat>('AUTO');
  const [fixDigits, setFixDigits] = useState<number>(4);
  const [ans, setAns] = useState<number>(1);
  const [memory, setMemory] = useState<number>(0);
  const [justEvaluated, setJustEvaluated] = useState<boolean>(false);

  // Trig unit circle state
  const [unitCircleAngle, setUnitCircleAngle] = useState<number>(30);

  // Unit converter state
  const [converterCategoryId, setConverterCategoryId] = useState<string>('length');
  const [fromUnitId, setFromUnitId] = useState<string>('km');
  const [toUnitId, setToUnitId] = useState<string>('mi');
  const [fromValueStr, setFromValueStr] = useState<string>('10');

  // Mobile workspace tab ('calc' | 'converter')
  const [mobilePanel, setMobilePanel] = useState<'calc' | 'converter'>('calc');

  // History tape
  const [history, setHistory] = useState<HistoryEntry[]>(() => {
    try {
      const saved = localStorage.getItem(HISTORY_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage errors
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history.slice(0, 40)));
    } catch {
      // Ignore storage errors
    }
  }, [history]);

  // Live expression evaluation
  const evalOutcome = useMemo(
    () => evaluateExpression(expression, angleMode, ans, displayFormat, fixDigits),
    [expression, angleMode, ans, displayFormat, fixDigits]
  );

  // Sync unit circle angle when user types a trig function like sin(45)
  useEffect(() => {
    const detected = extractLastAngleArgument(expression, angleMode);
    if (detected && Number.isFinite(detected.angle)) {
      setUnitCircleAngle(detected.angle);
    }
  }, [expression, angleMode]);

  const handleExpressionChange = useCallback((next: string) => {
    setExpression(next);
    setJustEvaluated(false);
  }, []);

  const handleEvaluate = useCallback(() => {
    if (!expression.trim()) return;
    if (!evalOutcome.ok) return;

    setAns(evalOutcome.value);
    setJustEvaluated(true);

    const now = new Date();
    const timestamp = now.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });

    const entry: HistoryEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      expression: evalOutcome.normalizedExpression,
      result: evalOutcome.formatted,
      numericValue: evalOutcome.value,
      angleMode,
      timestamp,
    };

    setHistory((prev) => [entry, ...prev].slice(0, 40));
  }, [expression, evalOutcome, angleMode]);

  const handleClearAll = useCallback(() => {
    setExpression('');
    setJustEvaluated(false);
  }, []);

  const handleResetWorkspace = () => {
    setExpression('');
    setAns(0);
    setMemory(0);
    setJustEvaluated(false);
    setUnitCircleAngle(angleMode === 'DEG' ? 45 : angleMode === 'GRAD' ? 50 : Number((Math.PI / 4).toFixed(4)));
  };

  const handleMemoryAction = useCallback(
    (action: 'MC' | 'MR' | 'M+' | 'M-' | 'MS') => {
      if (action === 'MC') {
        setMemory(0);
        return;
      }
      if (action === 'MR') {
        const memStr = formatCalcNumber(memory, 'AUTO');
        setExpression((prev) => (justEvaluated ? memStr : prev + memStr));
        setJustEvaluated(false);
        return;
      }
      if (!evalOutcome.ok) return;
      if (action === 'MS') {
        setMemory(evalOutcome.value);
      } else if (action === 'M+') {
        setMemory((m) => m + evalOutcome.value);
      } else if (action === 'M-') {
        setMemory((m) => m - evalOutcome.value);
      }
    },
    [memory, evalOutcome, justEvaluated]
  );

  const handleSendToConverter = useCallback((value: number) => {
    setFromValueStr(formatCalcNumber(value, 'AUTO'));
    setMobilePanel('converter');
  }, []);

  const handleImportFromCalc = useCallback(() => {
    const val = evalOutcome.ok ? evalOutcome.value : ans;
    setFromValueStr(formatCalcNumber(val, 'AUTO'));
  }, [evalOutcome, ans]);

  const handleSendToCalc = useCallback(
    (valStr: string) => {
      setExpression((prev) => (justEvaluated || !prev ? valStr : prev + valStr));
      setJustEvaluated(false);
      setMobilePanel('calc');
    },
    [justEvaluated]
  );

  // Physical keyboard shortcuts when not typing in form fields
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const key = e.key;

      if (/^[0-9.]$/.test(key)) {
        e.preventDefault();
        setExpression((prev) => (justEvaluated ? key : prev + key));
        setJustEvaluated(false);
        return;
      }

      if (key === '+' || key === '-' || key === '*' || key === '/' || key === '^' || key === '%' || key === '!') {
        e.preventDefault();
        const mapped =
          key === '*' ? '×' : key === '/' ? '÷' : key === '-' ? '−' : key;
        setExpression((prev) => (justEvaluated ? `Ans${mapped}` : prev + mapped));
        setJustEvaluated(false);
        return;
      }

      if (key === '(' || key === ')') {
        e.preventDefault();
        setExpression((prev) => (justEvaluated ? key : prev + key));
        setJustEvaluated(false);
        return;
      }

      if (key === 'Enter' || key === '=') {
        e.preventDefault();
        handleEvaluate();
        return;
      }

      if (key === 'Backspace') {
        e.preventDefault();
        if (justEvaluated) {
          handleClearAll();
        } else {
          setExpression((prev) => prev.slice(0, -1));
        }
        return;
      }

      if (key === 'Escape') {
        e.preventDefault();
        handleClearAll();
        return;
      }

      const lower = key.toLowerCase();
      const shortcutTokens: Record<string, string> = {
        p: 'π',
        s: 'sin(',
        c: 'cos(',
        t: 'tan(',
        l: 'ln(',
        r: 'sqrt(',
      };
      if (lower in shortcutTokens) {
        e.preventDefault();
        const tok = shortcutTokens[lower];
        setExpression((prev) => (justEvaluated ? tok : prev + tok));
        setJustEvaluated(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [justEvaluated, handleEvaluate, handleClearAll]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Three-Zone Top Bar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="text-base sm:text-lg font-semibold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            Axiom Scientific
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <a
              href="#calculator-section"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Calculator
            </a>
            <a
              href="#unit-circle-section"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Unit Circle
            </a>
            <a
              href="#converter-section"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Unit Converter
            </a>
            <a
              href="#history-section"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              History
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleResetWorkspace}
              className="px-3.5 py-1.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              Reset All
            </button>
          </div>
        </div>
      </header>

      {/* Main Scientific Workbench */}
      <main id="top" className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-5 sm:py-6">
        {/* Compact Mobile Panel Switcher */}
        <div className="lg:hidden mb-4">
          <div className="grid grid-cols-2 gap-1 p-1 bg-slate-200/70 rounded-lg">
            <button
              type="button"
              onClick={() => setMobilePanel('calc')}
              className={`py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                mobilePanel === 'calc'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600'
              }`}
            >
              Scientific Calculator
            </button>
            <button
              type="button"
              onClick={() => setMobilePanel('converter')}
              className={`py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                mobilePanel === 'converter'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600'
              }`}
            >
              Unit Converter
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Scientific Calculator & Trig Unit Circle */}
          <div
            className={`lg:col-span-7 space-y-6 ${
              mobilePanel === 'calc' ? 'block' : 'hidden lg:block'
            }`}
          >
            <section id="calculator-section" aria-label="Scientific Calculator">
              <ScientificCalculator
                expression={expression}
                onChangeExpression={handleExpressionChange}
                angleMode={angleMode}
                onChangeAngleMode={setAngleMode}
                displayFormat={displayFormat}
                onChangeDisplayFormat={setDisplayFormat}
                fixDigits={fixDigits}
                onChangeFixDigits={setFixDigits}
                ans={ans}
                memory={memory}
                onMemoryAction={handleMemoryAction}
                evalOutcome={evalOutcome}
                justEvaluated={justEvaluated}
                onEvaluate={handleEvaluate}
                onClearAll={handleClearAll}
                onSendToConverter={handleSendToConverter}
              />
            </section>

            <section id="unit-circle-section" aria-label="Trigonometric Unit Circle">
              <UnitCirclePreview
                angleMode={angleMode}
                activeAngleValue={unitCircleAngle}
                onSelectAngle={(val) => setUnitCircleAngle(val)}
                onInsertTrigExpr={(expr) => {
                  setExpression((prev) =>
                    justEvaluated || !prev ? expr : `${prev} + ${expr}`
                  );
                  setJustEvaluated(false);
                }}
              />
            </section>
          </div>

          {/* Right Column: Unit Conversion Workbench & Calculation Tape */}
          <div
            className={`lg:col-span-5 space-y-6 ${
              mobilePanel === 'converter' ? 'block' : 'hidden lg:block'
            }`}
          >
            <section id="converter-section" aria-label="Unit Converter">
              <UnitConverterPanel
                categoryId={converterCategoryId}
                onChangeCategory={setConverterCategoryId}
                fromUnitId={fromUnitId}
                onChangeFromUnit={setFromUnitId}
                toUnitId={toUnitId}
                onChangeToUnit={setToUnitId}
                fromValueStr={fromValueStr}
                onChangeFromValueStr={setFromValueStr}
                calcAnsFormatted={formatCalcNumber(
                  evalOutcome.ok ? evalOutcome.value : ans,
                  'AUTO'
                )}
                onImportFromCalc={handleImportFromCalc}
                onSendToCalc={handleSendToCalc}
              />
            </section>

            <section id="history-section" aria-label="Calculation History">
              <HistoryTape
                entries={history}
                onRecallExpression={(expr) => {
                  setExpression(expr);
                  setJustEvaluated(false);
                  setMobilePanel('calc');
                }}
                onRecallResult={(val) => {
                  setExpression((prev) =>
                    justEvaluated || !prev ? val : prev + val
                  );
                  setJustEvaluated(false);
                  setMobilePanel('calc');
                }}
                onClearHistory={() => setHistory([])}
              />
            </section>
          </div>
        </div>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200 bg-white mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <span>Axiom Scientific · Trigonometric &amp; SI Unit Workbench</span>
          <span className="font-mono">
            Keyboard: 0–9 · + − * / ^ · s/c/t (sin/cos/tan) · p (π) · Enter (=) · Esc (AC)
          </span>
        </div>
      </footer>
    </div>
  );
}
