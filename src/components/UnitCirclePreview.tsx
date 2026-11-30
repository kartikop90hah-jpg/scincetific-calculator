import React, { useMemo, useRef, useState } from 'react';
import type { AngleMode } from '../lib/mathEngine';
import { formatCalcNumber } from '../lib/mathEngine';

interface UnitCirclePreviewProps {
  angleMode: AngleMode;
  activeAngleValue: number;
  onSelectAngle: (angleInCurrentMode: number) => void;
  onInsertTrigExpr: (expr: string) => void;
}

const BENCHMARK_DEGREES = [0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330];

export const UnitCirclePreview: React.FC<UnitCirclePreviewProps> = ({
  angleMode,
  activeAngleValue,
  onSelectAngle,
  onInsertTrigExpr,
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const radians = useMemo(() => {
    if (angleMode === 'DEG') return (activeAngleValue * Math.PI) / 180;
    if (angleMode === 'GRAD') return (activeAngleValue * Math.PI) / 200;
    return activeAngleValue;
  }, [activeAngleValue, angleMode]);

  const cosVal = Math.abs(Math.cos(radians)) < 1e-14 ? 0 : Math.cos(radians);
  const sinVal = Math.abs(Math.sin(radians)) < 1e-14 ? 0 : Math.sin(radians);
  const tanVal = Math.abs(cosVal) < 1e-13 ? null : sinVal / cosVal;

  // SVG coordinate system: 220x220, center (110, 110), radius 82
  const cx = 110;
  const cy = 110;
  const r = 82;
  const px = cx + r * cosVal;
  const py = cy - r * sinVal;

  // Normalized angle in [0, 2π) for arc drawing
  const normRad = ((radians % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
  const arcR = 24;
  const arcEndX = cx + arcR * Math.cos(normRad);
  const arcEndY = cy - arcR * Math.sin(normRad);
  const largeArcFlag = normRad > Math.PI ? 1 : 0;

  const updateAngleFromPointer = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * 220 - cx;
    const y = cy - ((clientY - rect.top) / rect.height) * 220;
    let deg = (Math.atan2(y, x) * 180) / Math.PI;
    if (deg < 0) deg += 360;
    // Snap to 1-degree increments for clean lab usability
    const snappedDeg = Math.round(deg);
    if (angleMode === 'DEG') {
      onSelectAngle(snappedDeg);
    } else if (angleMode === 'GRAD') {
      onSelectAngle(Number(((snappedDeg * 200) / 180).toFixed(2)));
    } else {
      onSelectAngle(Number(((snappedDeg * Math.PI) / 180).toFixed(4)));
    }
  };

  const quickPresets = [
    { label: '0°', deg: 0 },
    { label: '30°', deg: 30 },
    { label: '45°', deg: 45 },
    { label: '60°', deg: 60 },
    { label: '90°', deg: 90 },
    { label: '180°', deg: 180 },
  ];

  const handlePresetClick = (deg: number) => {
    if (angleMode === 'DEG') onSelectAngle(deg);
    else if (angleMode === 'GRAD') onSelectAngle(Number(((deg * 200) / 180).toFixed(4)));
    else onSelectAngle(Number(((deg * Math.PI) / 180).toFixed(6)));
  };

  const displayAngle = formatCalcNumber(activeAngleValue, 'AUTO');
  const unitSuffix = angleMode === 'DEG' ? '°' : angleMode === 'RAD' ? ' rad' : ' grad';

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
      <div className="flex items-center justify-between gap-4 mb-3">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">Trigonometric Unit Circle</h2>
          <p className="text-xs text-slate-500">
            Drag point or select angle to inspect sin, cos, and tan projections
          </p>
        </div>
        <span className="font-mono tabular-nums text-sm font-semibold text-slate-900 whitespace-nowrap shrink-0">
          θ = {displayAngle}
          {unitSuffix}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
        <div className="sm:col-span-5 flex justify-center">
          <svg
            ref={svgRef}
            viewBox="0 0 220 220"
            className="w-48 h-48 select-none cursor-crosshair touch-none"
            onPointerDown={(e) => {
              setIsDragging(true);
              (e.target as Element).setPointerCapture(e.pointerId);
              updateAngleFromPointer(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (isDragging) updateAngleFromPointer(e.clientX, e.clientY);
            }}
            onPointerUp={() => setIsDragging(false)}
            onPointerCancel={() => setIsDragging(false)}
            role="img"
            aria-label={`Unit circle showing angle ${displayAngle} ${angleMode}`}
          >
            {/* Subtle coordinate grid */}
            <line x1="16" y1={cy} x2="204" y2={cy} stroke="#CBD5E1" strokeWidth="1" />
            <line x1={cx} y1="16" x2={cx} y2="204" stroke="#CBD5E1" strokeWidth="1" />

            {/* Unit Circle */}
            <circle cx={cx} cy={cy} r={r} fill="#F8FAFC" fillOpacity="0.6" stroke="#94A3B8" strokeWidth="1.25" />

            {/* Benchmark ticks */}
            {BENCHMARK_DEGREES.map((d) => {
              const rad = (d * Math.PI) / 180;
              const tx1 = cx + (r - 3) * Math.cos(rad);
              const ty1 = cy - (r - 3) * Math.sin(rad);
              const tx2 = cx + (r + 3) * Math.cos(rad);
              const ty2 = cy - (r + 3) * Math.sin(rad);
              return (
                <line
                  key={d}
                  x1={tx1}
                  y1={ty1}
                  x2={tx2}
                  y2={ty2}
                  stroke="#CBD5E1"
                  strokeWidth="1"
                />
              );
            })}

            {/* Angle sweep arc */}
            {normRad > 0.01 && normRad < 2 * Math.PI - 0.01 && (
              <path
                d={`M ${cx + arcR} ${cy} A ${arcR} ${arcR} 0 ${largeArcFlag} 0 ${arcEndX} ${arcEndY}`}
                fill="none"
                stroke="#D97706"
                strokeWidth="1.75"
              />
            )}

            {/* Cosine horizontal projection */}
            <line
              x1={cx}
              y1={cy}
              x2={px}
              y2={cy}
              stroke="#0F766E"
              strokeWidth="2.25"
            />
            {/* Sine vertical projection */}
            <line
              x1={px}
              y1={cy}
              x2={px}
              y2={py}
              stroke="#2563EB"
              strokeWidth="2.25"
            />

            {/* Terminal ray */}
            <line
              x1={cx}
              y1={cy}
              x2={px}
              y2={py}
              stroke="#0F172A"
              strokeWidth="1.75"
            />

            {/* Origin & Terminal Point */}
            <circle cx={cx} cy={cy} r="2.5" fill="#475569" />
            <circle cx={px} cy={py} r="5.5" fill="#2563EB" stroke="#FFFFFF" strokeWidth="1.75" />

            {/* Axis labels */}
            <text x="196" y={cy - 6} fontSize="9" fill="#64748B" fontFamily="JetBrains Mono, monospace">
              +1
            </text>
            <text x="14" y={cy - 6} fontSize="9" fill="#64748B" fontFamily="JetBrains Mono, monospace">
              -1
            </text>
            <text x={cx + 5} y="22" fontSize="9" fill="#64748B" fontFamily="JetBrains Mono, monospace">
              +1
            </text>
            <text x={cx + 5} y="204" fontSize="9" fill="#64748B" fontFamily="JetBrains Mono, monospace">
              -1
            </text>
          </svg>
        </div>

        <div className="sm:col-span-7 space-y-3">
          {/* Readout table */}
          <div className="border border-slate-200 rounded-lg divide-y divide-slate-100">
            <div className="flex items-center justify-between px-3 py-2">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-0.5 bg-blue-600 inline-block" aria-hidden="true" />
                <span className="text-xs font-medium text-slate-600">sin(θ)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-mono tabular-nums text-sm font-semibold text-slate-900">
                  {formatCalcNumber(sinVal, 'AUTO')}
                </span>
                <button
                  type="button"
                  onClick={() => onInsertTrigExpr(`sin(${displayAngle})`)}
                  className="text-xs font-medium text-blue-600 hover:text-blue-700 px-1.5 py-0.5 rounded hover:bg-blue-50 transition-colors whitespace-nowrap shrink-0"
                  title="Insert sin expression into calculator"
                >
                  Insert
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between px-3 py-2">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-0.5 bg-teal-700 inline-block" aria-hidden="true" />
                <span className="text-xs font-medium text-slate-600">cos(θ)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-mono tabular-nums text-sm font-semibold text-slate-900">
                  {formatCalcNumber(cosVal, 'AUTO')}
                </span>
                <button
                  type="button"
                  onClick={() => onInsertTrigExpr(`cos(${displayAngle})`)}
                  className="text-xs font-medium text-blue-600 hover:text-blue-700 px-1.5 py-0.5 rounded hover:bg-blue-50 transition-colors whitespace-nowrap shrink-0"
                  title="Insert cos expression into calculator"
                >
                  Insert
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between px-3 py-2">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-0.5 bg-amber-600 inline-block" aria-hidden="true" />
                <span className="text-xs font-medium text-slate-600">tan(θ)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-mono tabular-nums text-sm font-semibold text-slate-900">
                  {tanVal === null ? 'Undefined' : formatCalcNumber(tanVal, 'AUTO')}
                </span>
                <button
                  type="button"
                  onClick={() => onInsertTrigExpr(`tan(${displayAngle})`)}
                  className="text-xs font-medium text-blue-600 hover:text-blue-700 px-1.5 py-0.5 rounded hover:bg-blue-50 transition-colors whitespace-nowrap shrink-0"
                  title="Insert tan expression into calculator"
                >
                  Insert
                </button>
              </div>
            </div>
          </div>

          {/* Benchmark angles */}
          <div>
            <div className="text-xs text-slate-500 mb-1.5">Standard angles</div>
            <div className="grid grid-cols-6 gap-1.5">
              {quickPresets.map((p) => (
                <button
                  key={p.deg}
                  type="button"
                  onClick={() => handlePresetClick(p.deg)}
                  className="py-1.5 px-1 text-xs font-mono tabular-nums font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors whitespace-nowrap shrink-0"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
