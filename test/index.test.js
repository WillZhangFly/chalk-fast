const { describe, it, before } = require('node:test');
const assert = require('node:assert');

const chalkFast = require('../dist/index.js');
const chalk = chalkFast.default;
const { red, green, blue, bold, underline, rgb, hex, ansi256, stripAnsi, hasAnsi, setColorEnabled, setColorLevel } = chalkFast;

// Force colors on for testing
before(() => {
  setColorEnabled(true);
  setColorLevel(3);
});

describe('chalk-fast', () => {
  describe('basic colors', () => {
    it('should apply red color', () => {
      const result = red('hello');
      assert.ok(result.includes('\x1b[31m'));
      assert.ok(result.includes('hello'));
      assert.ok(result.includes('\x1b[39m'));
    });

    it('should apply green color', () => {
      const result = green('hello');
      assert.ok(result.includes('\x1b[32m'));
    });

    it('should apply blue color', () => {
      const result = blue('hello');
      assert.ok(result.includes('\x1b[34m'));
    });
  });

  describe('modifiers', () => {
    it('should apply bold', () => {
      const result = bold('hello');
      assert.ok(result.includes('\x1b[1m'));
    });

    it('should apply underline', () => {
      const result = underline('hello');
      assert.ok(result.includes('\x1b[4m'));
    });
  });

  describe('chainable API', () => {
    it('should chain colors', () => {
      const result = chalk.red.bold('hello');
      assert.ok(result.includes('hello'));
    });

    it('should chain multiple styles', () => {
      const result = chalk.red.bold.underline('hello');
      assert.ok(result.includes('hello'));
    });

    it('should chain background', () => {
      const result = chalk.bgRed.white('hello');
      assert.ok(result.includes('hello'));
    });
  });

  describe('RGB/Hex/256 colors', () => {
    it('should apply RGB color', () => {
      const result = rgb(255, 100, 50)('hello');
      assert.ok(result.includes('38;2;255;100;50'));
    });

    it('should apply hex color', () => {
      const result = hex('#ff6432')('hello');
      assert.ok(result.includes('38;2;255;100;50'));
    });

    it('should apply 256 color', () => {
      const result = ansi256(196)('hello');
      assert.ok(result.includes('38;5;196'));
    });
  });

  describe('utilities', () => {
    it('should strip ANSI codes', () => {
      const colored = red('hello');
      const stripped = stripAnsi(colored);
      assert.strictEqual(stripped, 'hello');
    });

    it('should detect ANSI codes', () => {
      assert.strictEqual(hasAnsi(red('hello')), true);
      assert.strictEqual(hasAnsi('hello'), false);
    });
  });

  describe('edge cases', () => {
    it('should handle empty string', () => {
      assert.strictEqual(red(''), '');
    });

    it('should handle null', () => {
      assert.strictEqual(red(null), '');
    });

    it('should handle undefined', () => {
      assert.strictEqual(red(undefined), '');
    });

    it('should handle numbers', () => {
      const result = red(42);
      assert.ok(result.includes('42'));
    });
  });
});

console.log('All tests defined. Run with: node --test');
