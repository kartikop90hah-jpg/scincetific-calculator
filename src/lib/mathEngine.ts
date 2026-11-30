export type AngleMode = 'DEG' | 'RAD' | 'GRAD';
export type DisplayFormat = 'AUTO' | 'SCI' | 'ENG' | 'FIX';

export interface EvalResult {
  ok: true;
  value: number;
  formatted: string;
  normalizedExpression: string;
}

export interface EvalError {
  ok: false;
  error: string;
}

export type EvalOutcome = EvalResult | EvalError;

type Token =
  | { type: 'number'; value: number; raw: string }
  | { type: 'ident'; value: string }
  | { type: 'op'; value: string }
  | { type: 'lparen' }
  | { type: 'rparen' }
  | { type: 'comma' };

const CONSTANTS: Record<string, number> = {
  pi: Math.PI,
  π: Math.PI,
  e: Math.E,
  phi: (1 + Math.sqrt(5)) / 2,
  φ: (1 + Math.sqrt(5)) / 2,
  tau: 2 * Math.PI,
  τ: 2 * Math.PI,
};

const FUNCTIONS = new Set([
  'sin',
  'cos',
  'tan',
  'csc',
  'sec',
  'cot',
  'asin',
  'acos',
  'atan',
  'acsc',
  'asec',
  'acot',
  'sinh',
  'cosh',
  'tanh',
  'csch',
  'sech',
  'coth',
  'asinh',
  'acosh',
  'atanh',
  'acsch',
  'asech',
  'acoth',
  'log',
  'ln',
  'log2',
  'exp',
  'sqrt',
  'cbrt',
  'abs',
  'floor',
  'ceil',
  'round',
  'ncr',
  'npr',
  'mod',
]);

function toRadians(val: number, mode: AngleMode): number {
  if (mode === 'DEG') return (val * Math.PI) / 180;
  if (mode === 'GRAD') return (val * Math.PI) / 200;
  return val;
}

function fromRadians(rad: number, mode: AngleMode): number {
  if (mode === 'DEG') return (rad * 180) / Math.PI;
  if (mode === 'GRAD') return (rad * 200) / Math.PI;
  return rad;
}

function cleanTrigValue(v: number): number {
  if (Math.abs(v) < 1e-14) return 0;
  if (Math.abs(v - 1) < 1e-14) return 1;
  if (Math.abs(v + 1) < 1e-14) return -1;
  if (Math.abs(v - 0.5) < 1e-14) return 0.5;
  if (Math.abs(v + 0.5) < 1e-14) return -0.5;
  return v;
}

function factorial(n: number): number {
  if (!Number.isFinite(n) || n < 0) {
    throw new Error('Domain error: factorial requires n ≥ 0');
  }
  const rounded = Math.round(n);
  if (Math.abs(n - rounded) > 1e-11) {
    throw new Error('Domain error: factorial requires an integer');
  }
  if (rounded > 170) {
    throw new Error('Overflow: result exceeds 170!');
  }
  let res = 1;
  for (let i = 2; i <= rounded; i++) {
    res *= i;
  }
  return res;
}

function tokenize(input: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  const s = input
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/–/g, '-')
    .replace(/²/g, '^2')
    .replace(/³/g, '^3');

  while (i < s.length) {
    const ch = s[i];

    if (/\s/.test(ch)) {
      i++;
      continue;
    }

    // Numbers (including decimal and scientific notation like 1.5e-4 or 2E+8)
    if (/[0-9.]/.test(ch)) {
      let numStr = '';
      let hasDot = false;
      while (i < s.length && (/[0-9]/.test(s[i]) || (s[i] === '.' && !hasDot))) {
        if (s[i] === '.') hasDot = true;
        numStr += s[i];
        i++;
      }
      // Check for scientific notation exponent e.g. 1e-5 or 2.5E+3
      if (i < s.length && (s[i] === 'e' || s[i] === 'E')) {
        const next = s[i + 1];
        const next2 = s[i + 2];
        if (
          (next !== undefined && /[0-9]/.test(next)) ||
          ((next === '+' || next === '-') && next2 !== undefined && /[0-9]/.test(next2))
        ) {
          numStr += s[i];
          i++;
          if (s[i] === '+' || s[i] === '-') {
            numStr += s[i];
            i++;
          }
          while (i < s.length && /[0-9]/.test(s[i])) {
            numStr += s[i];
            i++;
          }
        }
      }
      const value = Number(numStr);
      if (Number.isNaN(value)) {
        throw new Error(`Invalid number "${numStr}"`);
      }
      tokens.push({ type: 'number', value, raw: numStr });
      continue;
    }

    // Unicode root symbols
    if (ch === '√') {
      tokens.push({ type: 'ident', value: 'sqrt' });
      i++;
      continue;
    }
    if (ch === '∛') {
      tokens.push({ type: 'ident', value: 'cbrt' });
      i++;
      continue;
    }

    // Unicode constants
    if (ch === 'π' || ch === 'φ' || ch === 'τ') {
      tokens.push({ type: 'ident', value: ch });
      i++;
      continue;
    }

    // Identifiers (functions, constants, Ans, mod)
    if (/[a-zA-Z_]/.test(ch)) {
      let ident = '';
      while (i < s.length && /[a-zA-Z0-9_]/.test(s[i])) {
        ident += s[i];
        i++;
      }
      const lower = ident.toLowerCase();
      if (lower === 'mod') {
        tokens.push({ type: 'op', value: 'mod' });
      } else {
        tokens.push({ type: 'ident', value: lower });
      }
      continue;
    }

    if (ch === '(') {
      tokens.push({ type: 'lparen' });
      i++;
      continue;
    }

    if (ch === ')') {
      tokens.push({ type: 'rparen' });
      i++;
      continue;
    }

    if (ch === ',') {
      tokens.push({ type: 'comma' });
      i++;
      continue;
    }

    if ('+-*/^!%'.includes(ch)) {
      tokens.push({ type: 'op', value: ch });
      i++;
      continue;
    }

    throw new Error(`Unexpected symbol "${ch}"`);
  }

  return tokens;
}

// Insert implicit multiplication tokens where mathematically standard
function insertImplicitMultiplication(tokens: Token[]): Token[] {
  const out: Token[] = [];
  for (let i = 0; i < tokens.length; i++) {
    const prev = out[out.length - 1];
    const curr = tokens[i];

    if (prev) {
      const prevEndsValue =
        prev.type === 'number' ||
        prev.type === 'rparen' ||
        (prev.type === 'op' && (prev.value === '!' || prev.value === '%')) ||
        (prev.type === 'ident' && !FUNCTIONS.has(prev.value));

      const currStartsValue =
        curr.type === 'number' ||
        curr.type === 'lparen' ||
        curr.type === 'ident';

      if (prevEndsValue && currStartsValue) {
        out.push({ type: 'op', value: '*' });
      }
    }

    out.push(curr);
  }
  return out;
}

class Parser {
  private tokens: Token[];
  private pos = 0;
  private angleMode: AngleMode;
  private ans: number;

  constructor(tokens: Token[], angleMode: AngleMode, ans: number) {
    this.tokens = tokens;
    this.angleMode = angleMode;
    this.ans = ans;
  }

  private peek(): Token | undefined {
    return this.tokens[this.pos];
  }

  private consume(): Token {
    return this.tokens[this.pos++];
  }

  public parse(): number {
    if (this.tokens.length === 0) {
      return 0;
    }
    const result = this.parseAddSub();
    if (this.pos < this.tokens.length) {
      const rem = this.tokens[this.pos];
      if (rem.type === 'rparen') {
        throw new Error('Unmatched closing parenthesis ")"');
      }
      throw new Error('Invalid expression syntax');
    }
    if (!Number.isFinite(result)) {
      throw new Error('Result is undefined or out of range');
    }
    return result;
  }

  private parseAddSub(): number {
    let left = this.parseMulDiv();
    while (true) {
      const t = this.peek();
      if (t && t.type === 'op' && (t.value === '+' || t.value === '-')) {
        this.consume();
        const right = this.parseMulDiv();
        left = t.value === '+' ? left + right : left - right;
      } else {
        break;
      }
    }
    return left;
  }

  private parseMulDiv(): number {
    let left = this.parseUnary();
    while (true) {
      const t = this.peek();
      if (t && t.type === 'op' && (t.value === '*' || t.value === '/' || t.value === 'mod')) {
        this.consume();
        const right = this.parseUnary();
        if (t.value === '*') {
          left = left * right;
        } else if (t.value === '/') {
          if (right === 0) {
            throw new Error('Math error: division by zero');
          }
          left = left / right;
        } else {
          if (right === 0) {
            throw new Error('Math error: modulo by zero');
          }
          left = left % right;
        }
      } else {
        break;
      }
    }
    return left;
  }

  private parseUnary(): number {
    const t = this.peek();
    if (t && t.type === 'op' && (t.value === '+' || t.value === '-')) {
      this.consume();
      const val = this.parseUnary();
      return t.value === '-' ? -val : val;
    }
    return this.parsePower();
  }

  private parsePower(): number {
    const base = this.parsePostfix();
    const t = this.peek();
    if (t && t.type === 'op' && t.value === '^') {
      this.consume();
      // Right-associative exponentiation, unary allowed on exponent
      const exp = this.parseUnary();
      const res = Math.pow(base, exp);
      if (Number.isNaN(res)) {
        throw new Error('Domain error: invalid power operation');
      }
      return res;
    }
    return base;
  }

  private parsePostfix(): number {
    let val = this.parsePrimary();
    while (true) {
      const t = this.peek();
      if (t && t.type === 'op' && t.value === '!') {
        this.consume();
        val = factorial(val);
      } else if (t && t.type === 'op' && t.value === '%') {
        this.consume();
        val = val / 100;
      } else {
        break;
      }
    }
    return val;
  }

  private parsePrimary(): number {
    const t = this.peek();
    if (!t) {
      throw new Error('Incomplete expression');
    }

    if (t.type === 'number') {
      this.consume();
      return t.value;
    }

    if (t.type === 'lparen') {
      this.consume();
      const val = this.parseAddSub();
      const next = this.peek();
      if (next && next.type === 'rparen') {
        this.consume();
      }
      return val;
    }

    if (t.type === 'ident') {
      this.consume();
      const name = t.value;

      if (name === 'ans') {
        return this.ans;
      }
      if (name in CONSTANTS) {
        return CONSTANTS[name];
      }

      if (FUNCTIONS.has(name)) {
        const next = this.peek();
        const args: number[] = [];
        if (next && next.type === 'lparen') {
          this.consume();
          const maybeClose = this.peek();
          if (maybeClose && maybeClose.type === 'rparen') {
            throw new Error(`Function "${name}" requires an argument`);
          }
          args.push(this.parseAddSub());
          while (this.peek()?.type === 'comma') {
            this.consume();
            args.push(this.parseAddSub());
          }
          if (this.peek()?.type === 'rparen') {
            this.consume();
          }
        } else {
          // Allow shorthand like √9 or sin30
          args.push(this.parseUnary());
        }

        return this.evalFunction(name, args);
      }

      throw new Error(`Unknown identifier "${name}"`);
    }

    throw new Error('Unexpected token in expression');
  }

  private evalFunction(name: string, args: number[]): number {
    const x = args[0];
    switch (name) {
      case 'sin': {
        return cleanTrigValue(Math.sin(toRadians(x, this.angleMode)));
      }
      case 'cos': {
        return cleanTrigValue(Math.cos(toRadians(x, this.angleMode)));
      }
      case 'tan': {
        const rad = toRadians(x, this.angleMode);
        const c = cleanTrigValue(Math.cos(rad));
        if (c === 0) {
          throw new Error('Domain error: tan asymptote (undefined)');
        }
        return cleanTrigValue(Math.sin(rad)) / c;
      }
      case 'csc': {
        const s = cleanTrigValue(Math.sin(toRadians(x, this.angleMode)));
        if (s === 0) {
          throw new Error('Domain error: csc asymptote (undefined)');
        }
        return 1 / s;
      }
      case 'sec': {
        const c = cleanTrigValue(Math.cos(toRadians(x, this.angleMode)));
        if (c === 0) {
          throw new Error('Domain error: sec asymptote (undefined)');
        }
        return 1 / c;
      }
      case 'cot': {
        const rad = toRadians(x, this.angleMode);
        const s = cleanTrigValue(Math.sin(rad));
        if (s === 0) {
          throw new Error('Domain error: cot asymptote (undefined)');
        }
        return cleanTrigValue(Math.cos(rad)) / s;
      }
      case 'asin': {
        if (x < -1 || x > 1) {
          throw new Error('Domain error: asin requires −1 ≤ x ≤ 1');
        }
        return fromRadians(Math.asin(x), this.angleMode);
      }
      case 'acos': {
        if (x < -1 || x > 1) {
          throw new Error('Domain error: acos requires −1 ≤ x ≤ 1');
        }
        return fromRadians(Math.acos(x), this.angleMode);
      }
      case 'atan': {
        return fromRadians(Math.atan(x), this.angleMode);
      }
      case 'acsc': {
        if (Math.abs(x) < 1) {
          throw new Error('Domain error: acsc requires |x| ≥ 1');
        }
        return fromRadians(Math.asin(1 / x), this.angleMode);
      }
      case 'asec': {
        if (Math.abs(x) < 1) {
          throw new Error('Domain error: asec requires |x| ≥ 1');
        }
        return fromRadians(Math.acos(1 / x), this.angleMode);
      }
      case 'acot': {
        if (x === 0) {
          return fromRadians(Math.PI / 2, this.angleMode);
        }
        const rad = x > 0 ? Math.atan(1 / x) : Math.atan(1 / x) + Math.PI;
        return fromRadians(rad, this.angleMode);
      }
      case 'sinh':
        return Math.sinh(x);
      case 'cosh':
        return Math.cosh(x);
      case 'tanh':
        return Math.tanh(x);
      case 'csch': {
        const s = Math.sinh(x);
        if (s === 0) throw new Error('Domain error: csch(0) is undefined');
        return 1 / s;
      }
      case 'sech':
        return 1 / Math.cosh(x);
      case 'coth': {
        const s = Math.sinh(x);
        if (s === 0) throw new Error('Domain error: coth(0) is undefined');
        return Math.cosh(x) / s;
      }
      case 'asinh':
        return Math.asinh(x);
      case 'acosh': {
        if (x < 1) throw new Error('Domain error: acosh requires x ≥ 1');
        return Math.acosh(x);
      }
      case 'atanh': {
        if (x <= -1 || x >= 1) throw new Error('Domain error: atanh requires −1 < x < 1');
        return Math.atanh(x);
      }
      case 'acsch': {
        if (x === 0) throw new Error('Domain error: acsch(0) is undefined');
        return Math.asinh(1 / x);
      }
      case 'asech': {
        if (x <= 0 || x > 1) throw new Error('Domain error: asech requires 0 < x ≤ 1');
        return Math.acosh(1 / x);
      }
      case 'acoth': {
        if (Math.abs(x) <= 1) throw new Error('Domain error: acoth requires |x| > 1');
        return Math.atanh(1 / x);
      }
      case 'log': {
        if (x <= 0) throw new Error('Domain error: log requires x > 0');
        return Math.log10(x);
      }
      case 'ln': {
        if (x <= 0) throw new Error('Domain error: ln requires x > 0');
        return Math.log(x);
      }
      case 'log2': {
        if (x <= 0) throw new Error('Domain error: log2 requires x > 0');
        return Math.log2(x);
      }
      case 'exp':
        return Math.exp(x);
      case 'sqrt': {
        if (x < 0) throw new Error('Domain error: √x requires x ≥ 0');
        return Math.sqrt(x);
      }
      case 'cbrt':
        return Math.cbrt(x);
      case 'abs':
        return Math.abs(x);
      case 'floor':
        return Math.floor(x);
      case 'ceil':
        return Math.ceil(x);
      case 'round':
        return Math.round(x);
      case 'ncr': {
        if (args.length < 2) throw new Error('nCr requires 2 arguments: nCr(n, r)');
        const n = args[0];
        const r = args[1];
        if (r < 0 || r > n || Math.abs(n - Math.round(n)) > 1e-11 || Math.abs(r - Math.round(r)) > 1e-11) {
          throw new Error('Domain error: nCr requires integers 0 ≤ r ≤ n');
        }
        return factorial(n) / (factorial(r) * factorial(n - r));
      }
      case 'npr': {
        if (args.length < 2) throw new Error('nPr requires 2 arguments: nPr(n, r)');
        const n = args[0];
        const r = args[1];
        if (r < 0 || r > n || Math.abs(n - Math.round(n)) > 1e-11 || Math.abs(r - Math.round(r)) > 1e-11) {
          throw new Error('Domain error: nPr requires integers 0 ≤ r ≤ n');
        }
        return factorial(n) / factorial(n - r);
      }
      case 'mod': {
        if (args.length < 2) throw new Error('mod requires 2 arguments');
        if (args[1] === 0) throw new Error('Math error: modulo by zero');
        return args[0] % args[1];
      }
      default:
        throw new Error(`Unsupported function "${name}"`);
    }
  }
}

export function formatCalcNumber(
  value: number,
  format: DisplayFormat = 'AUTO',
  fixDigits = 4
): string {
  if (!Number.isFinite(value)) {
    return 'Undefined';
  }
  const cleanZero = Math.abs(value) < 1e-15 ? 0 : value;

  if (format === 'FIX') {
    return cleanZero.toFixed(fixDigits);
  }

  if (format === 'SCI') {
    if (cleanZero === 0) return '0';
    return cleanZero.toExponential(6).replace('e+', 'e');
  }

  if (format === 'ENG') {
    if (cleanZero === 0) return '0';
    const exp = Math.floor(Math.log10(Math.abs(cleanZero)));
    const engExp = Math.floor(exp / 3) * 3;
    const mantissa = cleanZero / Math.pow(10, engExp);
    const mantissaStr = Number(mantissa.toPrecision(8)).toString();
    return engExp === 0 ? mantissaStr : `${mantissaStr}e${engExp}`;
  }

  // AUTO formatting
  if (cleanZero === 0) return '0';
  const abs = Math.abs(cleanZero);
  if (abs >= 1e12 || abs < 1e-7) {
    return Number(cleanZero.toPrecision(10)).toExponential().replace('e+', 'e');
  }
  // Eliminate trailing IEEE-754 noise like 0.30000000000000004
  const rounded = Number(cleanZero.toPrecision(12));
  return rounded.toString();
}

export function balanceParentheses(expr: string): string {
  let open = 0;
  for (const ch of expr) {
    if (ch === '(') open++;
    else if (ch === ')' && open > 0) open--;
  }
  return open > 0 ? expr + ')'.repeat(open) : expr;
}

export function evaluateExpression(
  expression: string,
  angleMode: AngleMode,
  ans = 0,
  displayFormat: DisplayFormat = 'AUTO',
  fixDigits = 4
): EvalOutcome {
  const trimmed = expression.trim();
  if (!trimmed) {
    return {
      ok: true,
      value: 0,
      formatted: '0',
      normalizedExpression: '0',
    };
  }

  try {
    const balanced = balanceParentheses(trimmed);
    const rawTokens = tokenize(balanced);
    const tokens = insertImplicitMultiplication(rawTokens);
    const parser = new Parser(tokens, angleMode, ans);
    const value = parser.parse();
    const formatted = formatCalcNumber(value, displayFormat, fixDigits);
    return {
      ok: true,
      value,
      formatted,
      normalizedExpression: balanced,
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Syntax error',
    };
  }
}

export function extractLastAngleArgument(
  expression: string,
  angleMode: AngleMode = 'DEG'
): { fn: string; angle: number } | null {
  // Detect if expression currently evaluates or ends in a trig call like sin(45) or cos(π/3)
  const match = expression.match(/(sin|cos|tan|csc|sec|cot)\s*\(([^()]+)\)?$/i);
  if (!match) return null;
  const fn = match[1].toLowerCase();
  const inner = match[2];
  const innerEval = evaluateExpression(inner, angleMode, 0);
  if (!innerEval.ok) return null;
  return { fn, angle: innerEval.value };
}

export const PHYSICAL_CONSTANTS = [
  { symbol: 'c', name: 'Speed of light in vacuum', value: '299792458', unit: 'm/s' },
  { symbol: 'g₀', name: 'Standard gravity', value: '9.80665', unit: 'm/s²' },
  { symbol: 'h', name: 'Planck constant', value: '6.62607015e-34', unit: 'J·s' },
  { symbol: 'G', name: 'Gravitational constant', value: '6.67430e-11', unit: 'm³/(kg·s²)' },
  { symbol: 'Nₐ', name: 'Avogadro constant', value: '6.02214076e23', unit: 'mol⁻¹' },
  { symbol: 'R', name: 'Molar gas constant', value: '8.314462618', unit: 'J/(mol·K)' },
  { symbol: 'k_B', name: 'Boltzmann constant', value: '1.380649e-23', unit: 'J/K' },
  { symbol: 'e₀', name: 'Elementary charge', value: '1.602176634e-19', unit: 'C' },
];
