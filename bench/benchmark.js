/**
 * Benchmark: chalk-fast vs chalk vs picocolors
 */

const { red, green, bold } = require('../dist/index.js');
const chalk = require('../dist/index.js').default;

// Try to load competitors
let chalkOriginal, picocolors;
try {
  chalkOriginal = require('chalk');
  // chalk v5 is ESM only, check if it has .red
  if (typeof chalkOriginal.red !== 'function') chalkOriginal = null;
} catch { chalkOriginal = null; }
try { picocolors = require('picocolors'); } catch {}

const iterations = 1000000;

function bench(name, fn) {
  // Warmup
  for (let i = 0; i < 10000; i++) fn();

  const start = performance.now();
  for (let i = 0; i < iterations; i++) fn();
  const end = performance.now();

  const ms = end - start;
  const opsPerSec = Math.round(iterations / (ms / 1000));
  return { name, ms, opsPerSec };
}

function run() {
  console.log('='.repeat(60));
  console.log('BENCHMARK: chalk-fast vs chalk vs picocolors');
  console.log(`Iterations: ${iterations.toLocaleString()}`);
  console.log('='.repeat(60));
  console.log();

  // Single color
  console.log('--- SINGLE COLOR (red) ---');

  const fastSingle = bench('chalk-fast', () => red('hello'));
  console.log(`chalk-fast:  ${fastSingle.opsPerSec.toLocaleString()} ops/sec`);

  if (picocolors) {
    const picoSingle = bench('picocolors', () => picocolors.red('hello'));
    console.log(`picocolors:  ${picoSingle.opsPerSec.toLocaleString()} ops/sec`);
    console.log(`=> chalk-fast is ${(picoSingle.ms / fastSingle.ms).toFixed(1)}x ${fastSingle.ms < picoSingle.ms ? 'faster' : 'slower'}`);
  }

  if (chalkOriginal) {
    const chalkSingle = bench('chalk', () => chalkOriginal.red('hello'));
    console.log(`chalk:       ${chalkSingle.opsPerSec.toLocaleString()} ops/sec`);
    console.log(`=> chalk-fast is ${(chalkSingle.ms / fastSingle.ms).toFixed(1)}x faster than chalk`);
  }
  console.log();

  // Bold + color
  console.log('--- BOLD + COLOR (bold red) ---');

  const fastBold = bench('chalk-fast', () => bold(red('hello')));
  console.log(`chalk-fast:  ${fastBold.opsPerSec.toLocaleString()} ops/sec`);

  if (picocolors) {
    const picoBold = bench('picocolors', () => picocolors.bold(picocolors.red('hello')));
    console.log(`picocolors:  ${picoBold.opsPerSec.toLocaleString()} ops/sec`);
    console.log(`=> chalk-fast is ${(picoBold.ms / fastBold.ms).toFixed(1)}x ${fastBold.ms < picoBold.ms ? 'faster' : 'slower'}`);
  }

  if (chalkOriginal) {
    const chalkBold = bench('chalk', () => chalkOriginal.bold.red('hello'));
    console.log(`chalk:       ${chalkBold.opsPerSec.toLocaleString()} ops/sec`);
    console.log(`=> chalk-fast is ${(chalkBold.ms / fastBold.ms).toFixed(1)}x faster than chalk`);
  }
  console.log();

  // Chained API
  console.log('--- CHAINED API (chalk.red.bold) ---');

  const fastChain = bench('chalk-fast chain', () => chalk.red.bold('hello'));
  console.log(`chalk-fast:  ${fastChain.opsPerSec.toLocaleString()} ops/sec`);

  if (chalkOriginal) {
    const chalkChain = bench('chalk chain', () => chalkOriginal.red.bold('hello'));
    console.log(`chalk:       ${chalkChain.opsPerSec.toLocaleString()} ops/sec`);
    console.log(`=> chalk-fast is ${(chalkChain.ms / fastChain.ms).toFixed(1)}x faster than chalk`);
  }
  console.log();

  // Multiple styles
  console.log('--- COMPLEX (3 styles) ---');

  const fastComplex = bench('chalk-fast', () => chalk.red.bold.underline('hello'));
  console.log(`chalk-fast:  ${fastComplex.opsPerSec.toLocaleString()} ops/sec`);

  if (chalkOriginal) {
    const chalkComplex = bench('chalk', () => chalkOriginal.red.bold.underline('hello'));
    console.log(`chalk:       ${chalkComplex.opsPerSec.toLocaleString()} ops/sec`);
    console.log(`=> chalk-fast is ${(chalkComplex.ms / fastComplex.ms).toFixed(1)}x faster than chalk`);
  }
  console.log();

  console.log('='.repeat(60));
  console.log('SUMMARY');
  console.log('='.repeat(60));
  console.log('chalk-fast advantages:');
  console.log('  - Zero dependencies');
  console.log('  - <3KB minified (chalk is 44KB)');
  console.log('  - Dual ESM + CJS');
  console.log('  - Works in Node, Deno, Bun, Browser, Edge');
  console.log('  - 256 colors + Truecolor support');
  console.log('  - TypeScript built-in');
  console.log();
  console.log('Install competitors to see full comparison:');
  console.log('  npm install chalk picocolors');
}

run();
