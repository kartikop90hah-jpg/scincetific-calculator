export interface UnitDef {
  id: string;
  name: string;
  symbol: string;
  /** Factor to convert 1 unit into category's base unit (for linear units) */
  factor?: number;
  /** Custom conversion to base unit (used for affine units like temperature) */
  toBase?: (v: number) => number;
  /** Custom conversion from base unit */
  fromBase?: (v: number) => number;
}

export interface UnitCategory {
  id: string;
  name: string;
  baseUnitId: string;
  units: UnitDef[];
}

export const UNIT_CATEGORIES: UnitCategory[] = [
  {
    id: 'length',
    name: 'Length',
    baseUnitId: 'm',
    units: [
      { id: 'm', name: 'Meter', symbol: 'm', factor: 1 },
      { id: 'km', name: 'Kilometer', symbol: 'km', factor: 1000 },
      { id: 'cm', name: 'Centimeter', symbol: 'cm', factor: 0.01 },
      { id: 'mm', name: 'Millimeter', symbol: 'mm', factor: 0.001 },
      { id: 'um', name: 'Micrometer', symbol: 'μm', factor: 1e-6 },
      { id: 'nm', name: 'Nanometer', symbol: 'nm', factor: 1e-9 },
      { id: 'mi', name: 'Mile', symbol: 'mi', factor: 1609.344 },
      { id: 'yd', name: 'Yard', symbol: 'yd', factor: 0.9144 },
      { id: 'ft', name: 'Foot', symbol: 'ft', factor: 0.3048 },
      { id: 'in', name: 'Inch', symbol: 'in', factor: 0.0254 },
      { id: 'nmi', name: 'Nautical Mile', symbol: 'nmi', factor: 1852 },
      { id: 'au', name: 'Astronomical Unit', symbol: 'AU', factor: 149597870700 },
      { id: 'ly', name: 'Light Year', symbol: 'ly', factor: 9.4607304725808e15 },
    ],
  },
  {
    id: 'angle',
    name: 'Angle',
    baseUnitId: 'rad',
    units: [
      { id: 'deg', name: 'Degree', symbol: '°', factor: Math.PI / 180 },
      { id: 'rad', name: 'Radian', symbol: 'rad', factor: 1 },
      { id: 'grad', name: 'Gradian', symbol: 'grad', factor: Math.PI / 200 },
      { id: 'arcmin', name: 'Arcminute', symbol: '′', factor: Math.PI / (180 * 60) },
      { id: 'arcsec', name: 'Arcsecond', symbol: '″', factor: Math.PI / (180 * 3600) },
      { id: 'rev', name: 'Revolution', symbol: 'rev', factor: 2 * Math.PI },
    ],
  },
  {
    id: 'temperature',
    name: 'Temperature',
    baseUnitId: 'k',
    units: [
      {
        id: 'c',
        name: 'Celsius',
        symbol: '°C',
        toBase: (v) => v + 273.15,
        fromBase: (v) => v - 273.15,
      },
      {
        id: 'f',
        name: 'Fahrenheit',
        symbol: '°F',
        toBase: (v) => ((v - 32) * 5) / 9 + 273.15,
        fromBase: (v) => ((v - 273.15) * 9) / 5 + 32,
      },
      {
        id: 'k',
        name: 'Kelvin',
        symbol: 'K',
        toBase: (v) => v,
        fromBase: (v) => v,
      },
      {
        id: 'r',
        name: 'Rankine',
        symbol: '°R',
        toBase: (v) => (v * 5) / 9,
        fromBase: (v) => (v * 9) / 5,
      },
    ],
  },
  {
    id: 'mass',
    name: 'Mass',
    baseUnitId: 'kg',
    units: [
      { id: 'kg', name: 'Kilogram', symbol: 'kg', factor: 1 },
      { id: 'g', name: 'Gram', symbol: 'g', factor: 0.001 },
      { id: 'mg', name: 'Milligram', symbol: 'mg', factor: 1e-6 },
      { id: 'ug', name: 'Microgram', symbol: 'μg', factor: 1e-9 },
      { id: 't', name: 'Metric Ton', symbol: 't', factor: 1000 },
      { id: 'lb', name: 'Pound', symbol: 'lb', factor: 0.45359237 },
      { id: 'oz', name: 'Ounce', symbol: 'oz', factor: 0.028349523125 },
      { id: 'st', name: 'Stone', symbol: 'st', factor: 6.35029318 },
      { id: 'u', name: 'Atomic Mass Unit', symbol: 'u', factor: 1.6605390666e-27 },
    ],
  },
  {
    id: 'area',
    name: 'Area',
    baseUnitId: 'm2',
    units: [
      { id: 'm2', name: 'Square Meter', symbol: 'm²', factor: 1 },
      { id: 'km2', name: 'Square Kilometer', symbol: 'km²', factor: 1e6 },
      { id: 'cm2', name: 'Square Centimeter', symbol: 'cm²', factor: 1e-4 },
      { id: 'mm2', name: 'Square Millimeter', symbol: 'mm²', factor: 1e-6 },
      { id: 'ha', name: 'Hectare', symbol: 'ha', factor: 10000 },
      { id: 'ac', name: 'Acre', symbol: 'ac', factor: 4046.8564224 },
      { id: 'ft2', name: 'Square Foot', symbol: 'ft²', factor: 0.09290304 },
      { id: 'in2', name: 'Square Inch', symbol: 'in²', factor: 0.00064516 },
      { id: 'mi2', name: 'Square Mile', symbol: 'mi²', factor: 2589988.110336 },
    ],
  },
  {
    id: 'volume',
    name: 'Volume',
    baseUnitId: 'm3',
    units: [
      { id: 'm3', name: 'Cubic Meter', symbol: 'm³', factor: 1 },
      { id: 'l', name: 'Liter', symbol: 'L', factor: 0.001 },
      { id: 'ml', name: 'Milliliter', symbol: 'mL', factor: 1e-6 },
      { id: 'cm3', name: 'Cubic Centimeter', symbol: 'cm³', factor: 1e-6 },
      { id: 'gal', name: 'US Gallon', symbol: 'gal', factor: 0.003785411784 },
      { id: 'qt', name: 'US Quart', symbol: 'qt', factor: 0.000946352946 },
      { id: 'pt', name: 'US Pint', symbol: 'pt', factor: 0.000473176473 },
      { id: 'floz', name: 'US Fluid Ounce', symbol: 'fl oz', factor: 2.95735295625e-5 },
      { id: 'ft3', name: 'Cubic Foot', symbol: 'ft³', factor: 0.028316846592 },
      { id: 'in3', name: 'Cubic Inch', symbol: 'in³', factor: 1.6387064e-5 },
    ],
  },
  {
    id: 'time',
    name: 'Time',
    baseUnitId: 's',
    units: [
      { id: 's', name: 'Second', symbol: 's', factor: 1 },
      { id: 'ms', name: 'Millisecond', symbol: 'ms', factor: 0.001 },
      { id: 'us', name: 'Microsecond', symbol: 'μs', factor: 1e-6 },
      { id: 'ns', name: 'Nanosecond', symbol: 'ns', factor: 1e-9 },
      { id: 'min', name: 'Minute', symbol: 'min', factor: 60 },
      { id: 'h', name: 'Hour', symbol: 'h', factor: 3600 },
      { id: 'd', name: 'Day', symbol: 'd', factor: 86400 },
      { id: 'wk', name: 'Week', symbol: 'wk', factor: 604800 },
      { id: 'yr', name: 'Julian Year', symbol: 'yr', factor: 31557600 },
    ],
  },
  {
    id: 'speed',
    name: 'Speed',
    baseUnitId: 'ms',
    units: [
      { id: 'ms', name: 'Meters per Second', symbol: 'm/s', factor: 1 },
      { id: 'kmh', name: 'Kilometers per Hour', symbol: 'km/h', factor: 1 / 3.6 },
      { id: 'mph', name: 'Miles per Hour', symbol: 'mph', factor: 0.44704 },
      { id: 'kn', name: 'Knot', symbol: 'kn', factor: 1852 / 3600 },
      { id: 'fts', name: 'Feet per Second', symbol: 'ft/s', factor: 0.3048 },
      { id: 'mach', name: 'Mach (ISA Sea Level)', symbol: 'Ma', factor: 340.29 },
      { id: 'c', name: 'Speed of Light', symbol: 'c', factor: 299792458 },
    ],
  },
  {
    id: 'force',
    name: 'Force',
    baseUnitId: 'n',
    units: [
      { id: 'n', name: 'Newton', symbol: 'N', factor: 1 },
      { id: 'kn', name: 'Kilonewton', symbol: 'kN', factor: 1000 },
      { id: 'mn', name: 'Meganewton', symbol: 'MN', factor: 1e6 },
      { id: 'dyn', name: 'Dyne', symbol: 'dyn', factor: 1e-5 },
      { id: 'lbf', name: 'Pound-force', symbol: 'lbf', factor: 4.4482216152605 },
      { id: 'kgf', name: 'Kilogram-force', symbol: 'kgf', factor: 9.80665 },
    ],
  },
  {
    id: 'pressure',
    name: 'Pressure',
    baseUnitId: 'pa',
    units: [
      { id: 'pa', name: 'Pascal', symbol: 'Pa', factor: 1 },
      { id: 'kpa', name: 'Kilopascal', symbol: 'kPa', factor: 1000 },
      { id: 'mpa', name: 'Megapascal', symbol: 'MPa', factor: 1e6 },
      { id: 'bar', name: 'Bar', symbol: 'bar', factor: 100000 },
      { id: 'mbar', name: 'Millibar', symbol: 'mbar', factor: 100 },
      { id: 'atm', name: 'Standard Atmosphere', symbol: 'atm', factor: 101325 },
      { id: 'torr', name: 'Torr (mmHg)', symbol: 'Torr', factor: 101325 / 760 },
      { id: 'psi', name: 'Pounds per Sq Inch', symbol: 'psi', factor: 6894.757293168 },
    ],
  },
  {
    id: 'energy',
    name: 'Energy',
    baseUnitId: 'j',
    units: [
      { id: 'j', name: 'Joule', symbol: 'J', factor: 1 },
      { id: 'kj', name: 'Kilojoule', symbol: 'kJ', factor: 1000 },
      { id: 'mj', name: 'Megajoule', symbol: 'MJ', factor: 1e6 },
      { id: 'cal', name: 'Calorie (th)', symbol: 'cal', factor: 4.184 },
      { id: 'kcal', name: 'Kilocalorie', symbol: 'kcal', factor: 4184 },
      { id: 'wh', name: 'Watt-hour', symbol: 'Wh', factor: 3600 },
      { id: 'kwh', name: 'Kilowatt-hour', symbol: 'kWh', factor: 3.6e6 },
      { id: 'ev', name: 'Electronvolt', symbol: 'eV', factor: 1.602176634e-19 },
      { id: 'btu', name: 'British Thermal Unit', symbol: 'BTU', factor: 1055.05585262 },
    ],
  },
  {
    id: 'power',
    name: 'Power',
    baseUnitId: 'w',
    units: [
      { id: 'w', name: 'Watt', symbol: 'W', factor: 1 },
      { id: 'kw', name: 'Kilowatt', symbol: 'kW', factor: 1000 },
      { id: 'mw', name: 'Megawatt', symbol: 'MW', factor: 1e6 },
      { id: 'hp', name: 'Mechanical Horsepower', symbol: 'hp', factor: 745.6998715822702 },
      { id: 'btuh', name: 'BTU per Hour', symbol: 'BTU/h', factor: 1055.05585262 / 3600 },
    ],
  },
  {
    id: 'frequency',
    name: 'Frequency',
    baseUnitId: 'hz',
    units: [
      { id: 'hz', name: 'Hertz', symbol: 'Hz', factor: 1 },
      { id: 'khz', name: 'Kilohertz', symbol: 'kHz', factor: 1e3 },
      { id: 'mhz', name: 'Megahertz', symbol: 'MHz', factor: 1e6 },
      { id: 'ghz', name: 'Gigahertz', symbol: 'GHz', factor: 1e9 },
      { id: 'rpm', name: 'Revolutions / Min', symbol: 'rpm', factor: 1 / 60 },
    ],
  },
  {
    id: 'data',
    name: 'Digital Data',
    baseUnitId: 'b',
    units: [
      { id: 'bit', name: 'Bit', symbol: 'b', factor: 0.125 },
      { id: 'b', name: 'Byte', symbol: 'B', factor: 1 },
      { id: 'kb', name: 'Kilobyte (10³)', symbol: 'KB', factor: 1e3 },
      { id: 'mb', name: 'Megabyte (10⁶)', symbol: 'MB', factor: 1e6 },
      { id: 'gb', name: 'Gigabyte (10⁹)', symbol: 'GB', factor: 1e9 },
      { id: 'tb', name: 'Terabyte (10¹²)', symbol: 'TB', factor: 1e12 },
      { id: 'kib', name: 'Kibibyte (2¹⁰)', symbol: 'KiB', factor: 1024 },
      { id: 'mib', name: 'Mebibyte (2²⁰)', symbol: 'MiB', factor: 1048576 },
      { id: 'gib', name: 'Gibibyte (2³⁰)', symbol: 'GiB', factor: 1073741824 },
    ],
  },
];

export function convertUnitValue(
  value: number,
  fromUnitId: string,
  toUnitId: string,
  categoryId: string
): number {
  if (!Number.isFinite(value)) return NaN;
  const category = UNIT_CATEGORIES.find((c) => c.id === categoryId);
  if (!category) return NaN;

  const from = category.units.find((u) => u.id === fromUnitId);
  const to = category.units.find((u) => u.id === toUnitId);
  if (!from || !to) return NaN;
  if (from.id === to.id) return value;

  let baseValue: number;
  if (from.toBase) {
    baseValue = from.toBase(value);
  } else if (from.factor !== undefined) {
    baseValue = value * from.factor;
  } else {
    return NaN;
  }

  if (to.fromBase) {
    return to.fromBase(baseValue);
  } else if (to.factor !== undefined) {
    return baseValue / to.factor;
  }
  return NaN;
}

export function formatUnitNumber(value: number): string {
  if (!Number.isFinite(value)) return '—';
  const clean = Math.abs(value) < 1e-15 ? 0 : value;
  if (clean === 0) return '0';
  const abs = Math.abs(clean);
  if (abs >= 1e10 || abs < 1e-6) {
    return Number(clean.toPrecision(8)).toExponential().replace('e+', 'e');
  }
  return Number(clean.toPrecision(10)).toString();
}

export function getConversionFormulaText(
  fromUnit: UnitDef,
  toUnit: UnitDef,
  categoryId: string
): string {
  if (fromUnit.id === toUnit.id) {
    return `1 ${fromUnit.symbol} = 1 ${toUnit.symbol}`;
  }
  if (categoryId === 'temperature') {
    const key = `${fromUnit.id}->${toUnit.id}`;
    const tempFormulas: Record<string, string> = {
      'c->f': '°F = (°C × 9/5) + 32',
      'f->c': '°C = (°F − 32) × 5/9',
      'c->k': 'K = °C + 273.15',
      'k->c': '°C = K − 273.15',
      'f->k': 'K = (°F − 32) × 5/9 + 273.15',
      'k->f': '°F = (K − 273.15) × 9/5 + 32',
      'c->r': '°R = (°C + 273.15) × 9/5',
      'r->c': '°C = (°R × 5/9) − 273.15',
      'f->r': '°R = °F + 459.67',
      'r->f': '°F = °R − 459.67',
      'k->r': '°R = K × 9/5',
      'r->k': 'K = °R × 5/9',
    };
    return tempFormulas[key] ?? `${fromUnit.symbol} → ${toUnit.symbol}`;
  }

  const ratio = convertUnitValue(1, fromUnit.id, toUnit.id, categoryId);
  return `1 ${fromUnit.symbol} = ${formatUnitNumber(ratio)} ${toUnit.symbol}`;
}
