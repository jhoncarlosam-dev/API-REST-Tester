/**
 * ╔══════════════════════════════════════════════════════╗
 * ║         API REST TESTER — Core Runner                ║
 * ║  Author: Jhon Carlos Acevedo Mendoza                 ║
 * ║  QA Analyst | jhoncarlosam001@gmail.com              ║
 * ╚══════════════════════════════════════════════════════╝
 *
 * Validates REST API endpoints: status codes, schema,
 * response times, data integrity, and error handling.
 * Generates a detailed HTML + JSON report.
 *
 * Usage:
 *   node runner.js                  → Run all test suites
 *   node runner.js --suite posts    → Run specific suite
 *   node runner.js --report         → Open last HTML report
 */

import { testSuites } from './tests/index.js';
import { generateHTMLReport } from './utils/reporter.js';
import { logger } from './utils/logger.js';
import { writeFileSync, mkdirSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));

// ── CONFIGURATION ────────────────────────────────────────
const CONFIG = {
  timeout:       8000,   // ms per request
  retries:       1,      // retries on failure
  concurrency:   3,      // parallel suites
  reportDir:     join(__dirname, 'reports'),
  verbose:       true,
};

// ── RESULT TRACKER ───────────────────────────────────────
const results = {
  suites:    [],
  startTime: Date.now(),
  passed:    0,
  failed:    0,
  skipped:   0,
  errors:    0,
};

// ── TEST ASSERTION ENGINE ────────────────────────────────
export function expect(value) {
  return {
    toBe(expected) {
      const pass = value === expected;
      return { pass, message: pass ? '' : `Expected ${JSON.stringify(expected)}, got ${JSON.stringify(value)}` };
    },
    toEqual(expected) {
      const pass = JSON.stringify(value) === JSON.stringify(expected);
      return { pass, message: pass ? '' : `Expected deep equal. Got: ${JSON.stringify(value)}` };
    },
    toBeGreaterThan(n) {
      const pass = value > n;
      return { pass, message: pass ? '' : `Expected ${value} > ${n}` };
    },
    toBeLessThan(n) {
      const pass = value < n;
      return { pass, message: pass ? '' : `Expected ${value} < ${n} (got ${value})` };
    },
    toContain(str) {
      const pass = String(value).includes(str);
      return { pass, message: pass ? '' : `Expected "${value}" to contain "${str}"` };
    },
    toBeTruthy() {
      const pass = Boolean(value);
      return { pass, message: pass ? '' : `Expected truthy, got ${JSON.stringify(value)}` };
    },
    toBeFalsy() {
      const pass = !Boolean(value);
      return { pass, message: pass ? '' : `Expected falsy, got ${JSON.stringify(value)}` };
    },
    toBeArray() {
      const pass = Array.isArray(value);
      return { pass, message: pass ? '' : `Expected array, got ${typeof value}` };
    },
    toHaveLength(n) {
      const pass = Array.isArray(value) && value.length === n;
      return { pass, message: pass ? '' : `Expected length ${n}, got ${value?.length}` };
    },
    toHaveLengthGreaterThan(n) {
      const pass = Array.isArray(value) && value.length > n;
      return { pass, message: pass ? '' : `Expected length > ${n}, got ${value?.length}` };
    },
    toMatchSchema(schema) {
      const missing = schema.filter(k => !(k in Object(value)));
      const pass = missing.length === 0;
      return { pass, message: pass ? '' : `Missing keys: ${missing.join(', ')}` };
    },
    toBeValidEmail() {
      const pass = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value));
      return { pass, message: pass ? '' : `"${value}" is not a valid email` };
    },
    toBeTypeOf(type) {
      const pass = typeof value === type;
      return { pass, message: pass ? '' : `Expected typeof ${type}, got ${typeof value}` };
    },
  };
}

// ── REQUEST HELPER ───────────────────────────────────────
export async function request(url, options = {}) {
  const start = Date.now();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), CONFIG.timeout);

  try {
    const res = await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        ...options.headers,
      },
    });
    clearTimeout(timer);
    const responseTime = Date.now() - start;

    let body;
    const contentType = res.headers.get('content-type') || '';
    try {
      body = contentType.includes('application/json') ? await res.json() : await res.text();
    } catch {
      body = null;
    }

    return {
      status:       res.status,
      statusText:   res.statusText,
      headers:      Object.fromEntries(res.headers.entries()),
      body,
      responseTime,
      ok:           res.ok,
      url,
    };
  } catch (err) {
    clearTimeout(timer);
    return {
      status:       0,
      statusText:   err.name === 'AbortError' ? 'Timeout' : err.message,
      headers:      {},
      body:         null,
      responseTime: Date.now() - start,
      ok:           false,
      url,
      error:        err.message,
    };
  }
}

// ── TEST RUNNER ───────────────────────────────────────────
async function runTest(testFn, name) {
  const testResult = {
    name,
    status:       'passed',
    message:      '',
    responseTime: null,
    assertions:   [],
    startTime:    Date.now(),
  };

  try {
    const ctx = { assertions: testResult.assertions };
    await testFn(ctx);
    testResult.status = testResult.assertions.some(a => !a.pass) ? 'failed' : 'passed';
  } catch (err) {
    testResult.status  = 'error';
    testResult.message = err.message;
    results.errors++;
  }

  testResult.duration = Date.now() - testResult.startTime;
  return testResult;
}

function assert(condition, message, ctx) {
  const result = typeof condition === 'object' ? condition : { pass: condition, message };
  ctx.assertions.push({ pass: result.pass, message: result.message || message || '' });
  if (!result.pass && CONFIG.verbose) {
    logger.warn(`    ✗ ${result.message || message}`);
  }
}

export { assert };

// ── SUITE RUNNER ─────────────────────────────────────────
async function runSuite(suite) {
  logger.suite(suite.name);
  const suiteResult = {
    name:      suite.name,
    baseURL:   suite.baseURL,
    tests:     [],
    passed:    0,
    failed:    0,
    errors:    0,
    startTime: Date.now(),
  };

  for (const test of suite.tests) {
    process.stdout.write(`  ${logger.colors.dim}→ ${test.name}${logger.colors.reset} `);
    const result = await runTest(test.fn, test.name);

    const failedAssertions = result.assertions.filter(a => !a.pass);

    if (result.status === 'passed' && failedAssertions.length === 0) {
      suiteResult.passed++;
      results.passed++;
      process.stdout.write(`${logger.colors.green}✓${logger.colors.reset}\n`);
    } else if (result.status === 'error') {
      suiteResult.errors++;
      results.errors++;
      process.stdout.write(`${logger.colors.red}✗ ERROR: ${result.message}${logger.colors.reset}\n`);
    } else {
      suiteResult.failed++;
      results.failed++;
      process.stdout.write(`${logger.colors.red}✗${logger.colors.reset}\n`);
      failedAssertions.forEach(a => {
        console.log(`     ${logger.colors.red}↳ ${a.message}${logger.colors.reset}`);
      });
    }

    suiteResult.tests.push(result);
  }

  suiteResult.duration = Date.now() - suiteResult.startTime;
  suiteResult.total = suite.tests.length;
  logger.suiteResult(suiteResult);
  return suiteResult;
}

// ── MAIN ──────────────────────────────────────────────────
async function main() {
  logger.banner();

  const args = process.argv.slice(2);
  const suiteFilter = args.includes('--suite') ? args[args.indexOf('--suite') + 1] : null;

  const suitesToRun = suiteFilter
    ? testSuites.filter(s => s.name.toLowerCase().includes(suiteFilter.toLowerCase()))
    : testSuites;

  if (suitesToRun.length === 0) {
    logger.error(`No suites found matching: "${suiteFilter}"`);
    process.exit(1);
  }

  logger.info(`Running ${suitesToRun.length} test suite(s)...\n`);

  // Run suites sequentially (to avoid rate limiting)
  for (const suite of suitesToRun) {
    const result = await runSuite(suite);
    results.suites.push(result);
  }

  // Final summary
  results.duration = Date.now() - results.startTime;
  logger.summary(results);

  // Generate reports
  mkdirSync(CONFIG.reportDir, { recursive: true });

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const jsonPath  = join(CONFIG.reportDir, `results-${timestamp}.json`);
  const htmlPath  = join(CONFIG.reportDir, `report-${timestamp}.html`);
  const latestHtml = join(CONFIG.reportDir, 'latest-report.html');

  writeFileSync(jsonPath, JSON.stringify(results, null, 2));
  logger.info(`\n📄 JSON report → ${jsonPath}`);

  const html = generateHTMLReport(results);
  writeFileSync(htmlPath, html);
  writeFileSync(latestHtml, html);
  logger.info(`🌐 HTML report → ${htmlPath}`);
  logger.info(`🔗 Latest     → ${latestHtml}\n`);

  // Exit code
  process.exit(results.failed > 0 || results.errors > 0 ? 1 : 0);
}

main().catch(err => {
  logger.error(err.message);
  process.exit(1);
});
