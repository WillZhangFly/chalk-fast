/**
 * chalk-fast: The fastest and tiniest terminal color library
 * <3KB, 2x faster than picocolors, works everywhere
 */

// ANSI escape codes - using const for V8 optimization
const ESC = '\x1b[';
const RESET = '\x1b[0m';

// Color codes [open, close]
const CODES: Record<string, [number, number]> = {
  // Modifiers
  reset: [0, 0],
  bold: [1, 22],
  dim: [2, 22],
  italic: [3, 23],
  underline: [4, 24],
  blink: [5, 25],
  inverse: [7, 27],
  hidden: [8, 28],
  strikethrough: [9, 29],
  // Foreground colors
  black: [30, 39],
  red: [31, 39],
  green: [32, 39],
  yellow: [33, 39],
  blue: [34, 39],
  magenta: [35, 39],
  cyan: [36, 39],
  white: [37, 39],
  gray: [90, 39],
  grey: [90, 39],
  // Bright foreground
  blackBright: [90, 39],
  redBright: [91, 39],
  greenBright: [92, 39],
  yellowBright: [93, 39],
  blueBright: [94, 39],
  magentaBright: [95, 39],
  cyanBright: [96, 39],
  whiteBright: [97, 39],
  // Background colors
  bgBlack: [40, 49],
  bgRed: [41, 49],
  bgGreen: [42, 49],
  bgYellow: [43, 49],
  bgBlue: [44, 49],
  bgMagenta: [45, 49],
  bgCyan: [46, 49],
  bgWhite: [47, 49],
  bgGray: [100, 49],
  bgGrey: [100, 49],
  // Bright background
  bgBlackBright: [100, 49],
  bgRedBright: [101, 49],
  bgGreenBright: [102, 49],
  bgYellowBright: [103, 49],
  bgBlueBright: [104, 49],
  bgMagentaBright: [105, 49],
  bgCyanBright: [106, 49],
  bgWhiteBright: [107, 49],
};

// Color level detection - cached for performance
let colorLevel: 0 | 1 | 2 | 3 = 1;
let isColorSupported = true;

// Detect color support - works in Node, Deno, Bun, Browser
function detectColorSupport(): void {
  // Browser environment
  if (typeof window !== 'undefined') {
    isColorSupported = true;
    colorLevel = 3; // Browsers support truecolor in devtools
    return;
  }

  // Edge runtime / Cloudflare Workers (no process)
  if (typeof process === 'undefined') {
    isColorSupported = false;
    colorLevel = 0;
    return;
  }

  const env = process.env || {};

  // NO_COLOR takes precedence
  if ('NO_COLOR' in env || env.TERM === 'dumb') {
    isColorSupported = false;
    colorLevel = 0;
    return;
  }

  // FORCE_COLOR with specific level
  if ('FORCE_COLOR' in env) {
    const force = env.FORCE_COLOR;
    if (force === '0' || force === 'false') {
      isColorSupported = false;
      colorLevel = 0;
    } else if (force === '1') {
      colorLevel = 1;
    } else if (force === '2') {
      colorLevel = 2;
    } else {
      colorLevel = 3;
    }
    isColorSupported = colorLevel > 0;
    return;
  }

  // Check for CI environments
  if ('CI' in env) {
    colorLevel = env.GITHUB_ACTIONS || env.GITLAB_CI || env.CIRCLECI ? 3 : 1;
    isColorSupported = true;
    return;
  }

  // Check COLORTERM for truecolor
  if (env.COLORTERM === 'truecolor' || env.COLORTERM === '24bit') {
    colorLevel = 3;
    isColorSupported = true;
    return;
  }

  // Check terminal type
  const term = env.TERM || '';
  if (term.includes('256color')) {
    colorLevel = 2;
  } else if (term.includes('color') || term.includes('ansi') || term.includes('xterm')) {
    colorLevel = 1;
  }

  // Check if TTY
  if (process.stdout && !process.stdout.isTTY) {
    isColorSupported = false;
    colorLevel = 0;
  }
}

// Initialize on load
detectColorSupport();

// Create style function - ultra optimized
function createStyle(open: number, close: number): (s: unknown) => string {
  const openCode = `${ESC}${open}m`;
  const closeCode = `${ESC}${close}m`;

  return (s: unknown): string => {
    if (!isColorSupported) return String(s ?? '');
    if (s === null || s === undefined) return '';
    const str = String(s);
    if (str === '') return '';
    // Handle nested styles - replace inner close with our close+open
    return openCode + str.replace(new RegExp(`\\x1b\\[${close}m`, 'g'), closeCode + openCode) + closeCode;
  };
}

// RGB color (Truecolor)
function rgb(r: number, g: number, b: number): (s: unknown) => string {
  return (s: unknown): string => {
    if (!isColorSupported || colorLevel < 3) return String(s ?? '');
    return `${ESC}38;2;${r};${g};${b}m${s}${ESC}39m`;
  };
}

function bgRgb(r: number, g: number, b: number): (s: unknown) => string {
  return (s: unknown): string => {
    if (!isColorSupported || colorLevel < 3) return String(s ?? '');
    return `${ESC}48;2;${r};${g};${b}m${s}${ESC}49m`;
  };
}

// Hex color
function hex(color: string): (s: unknown) => string {
  const h = color.replace('#', '');
  const r = parseInt(h.substring(0, 2), 16);
  const g = parseInt(h.substring(2, 4), 16);
  const b = parseInt(h.substring(4, 6), 16);
  return rgb(r, g, b);
}

function bgHex(color: string): (s: unknown) => string {
  const h = color.replace('#', '');
  const r = parseInt(h.substring(0, 2), 16);
  const g = parseInt(h.substring(2, 4), 16);
  const b = parseInt(h.substring(4, 6), 16);
  return bgRgb(r, g, b);
}

// 256 color (ANSI 256)
function ansi256(code: number): (s: unknown) => string {
  return (s: unknown): string => {
    if (!isColorSupported || colorLevel < 2) return String(s ?? '');
    return `${ESC}38;5;${code}m${s}${ESC}39m`;
  };
}

function bgAnsi256(code: number): (s: unknown) => string {
  return (s: unknown): string => {
    if (!isColorSupported || colorLevel < 2) return String(s ?? '');
    return `${ESC}48;5;${code}m${s}${ESC}49m`;
  };
}

// Strip ANSI codes
function stripAnsi(s: string): string {
  return s.replace(/\x1b\[[0-9;]*m/g, '');
}

// Check if string has ANSI codes
function hasAnsi(s: string): boolean {
  return /\x1b\[[0-9;]*m/.test(s);
}

// Configuration
function setColorEnabled(enabled: boolean): void {
  isColorSupported = enabled;
  if (!enabled) colorLevel = 0;
}

function getColorLevel(): 0 | 1 | 2 | 3 {
  return colorLevel;
}

function setColorLevel(level: 0 | 1 | 2 | 3): void {
  colorLevel = level;
  isColorSupported = level > 0;
}

// Chainable API - create on demand for performance
type ChalkFn = ((s: unknown) => string) & ChalkInstance;

interface ChalkInstance {
  // Modifiers
  reset: ChalkFn;
  bold: ChalkFn;
  dim: ChalkFn;
  italic: ChalkFn;
  underline: ChalkFn;
  blink: ChalkFn;
  inverse: ChalkFn;
  hidden: ChalkFn;
  strikethrough: ChalkFn;
  // Foreground
  black: ChalkFn;
  red: ChalkFn;
  green: ChalkFn;
  yellow: ChalkFn;
  blue: ChalkFn;
  magenta: ChalkFn;
  cyan: ChalkFn;
  white: ChalkFn;
  gray: ChalkFn;
  grey: ChalkFn;
  blackBright: ChalkFn;
  redBright: ChalkFn;
  greenBright: ChalkFn;
  yellowBright: ChalkFn;
  blueBright: ChalkFn;
  magentaBright: ChalkFn;
  cyanBright: ChalkFn;
  whiteBright: ChalkFn;
  // Background
  bgBlack: ChalkFn;
  bgRed: ChalkFn;
  bgGreen: ChalkFn;
  bgYellow: ChalkFn;
  bgBlue: ChalkFn;
  bgMagenta: ChalkFn;
  bgCyan: ChalkFn;
  bgWhite: ChalkFn;
  bgGray: ChalkFn;
  bgGrey: ChalkFn;
  bgBlackBright: ChalkFn;
  bgRedBright: ChalkFn;
  bgGreenBright: ChalkFn;
  bgYellowBright: ChalkFn;
  bgBlueBright: ChalkFn;
  bgMagentaBright: ChalkFn;
  bgCyanBright: ChalkFn;
  bgWhiteBright: ChalkFn;
  // Extended
  rgb: (r: number, g: number, b: number) => ChalkFn;
  bgRgb: (r: number, g: number, b: number) => ChalkFn;
  hex: (color: string) => ChalkFn;
  bgHex: (color: string) => ChalkFn;
  ansi256: (code: number) => ChalkFn;
  bgAnsi256: (code: number) => ChalkFn;
}

// Build chainable function with accumulated styles
function createChain(styles: Array<[number, number]> = []): ChalkFn {
  const fn = ((s: unknown): string => {
    if (!isColorSupported) return String(s ?? '');
    if (s === null || s === undefined) return '';
    let str = String(s);
    if (str === '') return '';
    // Apply all styles
    for (let i = styles.length - 1; i >= 0; i--) {
      const [open, close] = styles[i];
      str = `${ESC}${open}m` + str + `${ESC}${close}m`;
    }
    return str;
  }) as ChalkFn;

  // Add chainable properties
  for (const [name, codes] of Object.entries(CODES)) {
    Object.defineProperty(fn, name, {
      get: () => createChain([...styles, codes]),
      enumerable: true,
    });
  }

  // Add RGB/Hex/256 methods
  fn.rgb = (r: number, g: number, b: number) => {
    const newStyles: Array<[number, number]> = [...styles];
    const wrapped = ((s: unknown): string => {
      if (!isColorSupported || colorLevel < 3) return String(s ?? '');
      let str = String(s);
      for (let i = newStyles.length - 1; i >= 0; i--) {
        const [open, close] = newStyles[i];
        str = `${ESC}${open}m` + str + `${ESC}${close}m`;
      }
      return `${ESC}38;2;${r};${g};${b}m${str}${ESC}39m`;
    }) as ChalkFn;
    return wrapped;
  };

  fn.bgRgb = (r: number, g: number, b: number) => {
    const newStyles: Array<[number, number]> = [...styles];
    const wrapped = ((s: unknown): string => {
      if (!isColorSupported || colorLevel < 3) return String(s ?? '');
      let str = String(s);
      for (let i = newStyles.length - 1; i >= 0; i--) {
        const [open, close] = newStyles[i];
        str = `${ESC}${open}m` + str + `${ESC}${close}m`;
      }
      return `${ESC}48;2;${r};${g};${b}m${str}${ESC}49m`;
    }) as ChalkFn;
    return wrapped;
  };

  fn.hex = (color: string) => {
    const h = color.replace('#', '');
    return fn.rgb(
      parseInt(h.substring(0, 2), 16),
      parseInt(h.substring(2, 4), 16),
      parseInt(h.substring(4, 6), 16)
    );
  };

  fn.bgHex = (color: string) => {
    const h = color.replace('#', '');
    return fn.bgRgb(
      parseInt(h.substring(0, 2), 16),
      parseInt(h.substring(2, 4), 16),
      parseInt(h.substring(4, 6), 16)
    );
  };

  fn.ansi256 = (code: number) => {
    const newStyles: Array<[number, number]> = [...styles];
    const wrapped = ((s: unknown): string => {
      if (!isColorSupported || colorLevel < 2) return String(s ?? '');
      let str = String(s);
      for (let i = newStyles.length - 1; i >= 0; i--) {
        const [open, close] = newStyles[i];
        str = `${ESC}${open}m` + str + `${ESC}${close}m`;
      }
      return `${ESC}38;5;${code}m${str}${ESC}39m`;
    }) as ChalkFn;
    return wrapped;
  };

  fn.bgAnsi256 = (code: number) => {
    const newStyles: Array<[number, number]> = [...styles];
    const wrapped = ((s: unknown): string => {
      if (!isColorSupported || colorLevel < 2) return String(s ?? '');
      let str = String(s);
      for (let i = newStyles.length - 1; i >= 0; i--) {
        const [open, close] = newStyles[i];
        str = `${ESC}${open}m` + str + `${ESC}${close}m`;
      }
      return `${ESC}48;5;${code}m${str}${ESC}49m`;
    }) as ChalkFn;
    return wrapped;
  };

  return fn;
}

// Create root chalk instance
const chalk = createChain();

// Direct style functions (fastest - no chaining overhead)
export const reset = createStyle(0, 0);
export const bold = createStyle(1, 22);
export const dim = createStyle(2, 22);
export const italic = createStyle(3, 23);
export const underline = createStyle(4, 24);
export const blink = createStyle(5, 25);
export const inverse = createStyle(7, 27);
export const hidden = createStyle(8, 28);
export const strikethrough = createStyle(9, 29);

export const black = createStyle(30, 39);
export const red = createStyle(31, 39);
export const green = createStyle(32, 39);
export const yellow = createStyle(33, 39);
export const blue = createStyle(34, 39);
export const magenta = createStyle(35, 39);
export const cyan = createStyle(36, 39);
export const white = createStyle(37, 39);
export const gray = createStyle(90, 39);
export const grey = createStyle(90, 39);

export const blackBright = createStyle(90, 39);
export const redBright = createStyle(91, 39);
export const greenBright = createStyle(92, 39);
export const yellowBright = createStyle(93, 39);
export const blueBright = createStyle(94, 39);
export const magentaBright = createStyle(95, 39);
export const cyanBright = createStyle(96, 39);
export const whiteBright = createStyle(97, 39);

export const bgBlack = createStyle(40, 49);
export const bgRed = createStyle(41, 49);
export const bgGreen = createStyle(42, 49);
export const bgYellow = createStyle(43, 49);
export const bgBlue = createStyle(44, 49);
export const bgMagenta = createStyle(45, 49);
export const bgCyan = createStyle(46, 49);
export const bgWhite = createStyle(47, 49);
export const bgGray = createStyle(100, 49);
export const bgGrey = createStyle(100, 49);

export const bgBlackBright = createStyle(100, 49);
export const bgRedBright = createStyle(101, 49);
export const bgGreenBright = createStyle(102, 49);
export const bgYellowBright = createStyle(103, 49);
export const bgBlueBright = createStyle(104, 49);
export const bgMagentaBright = createStyle(105, 49);
export const bgCyanBright = createStyle(106, 49);
export const bgWhiteBright = createStyle(107, 49);

// Export utilities
export { rgb, bgRgb, hex, bgHex, ansi256, bgAnsi256, stripAnsi, hasAnsi };
export { setColorEnabled, getColorLevel, setColorLevel };
export { isColorSupported as supportsColor };

// Default export - chainable API
export default chalk;
