/**
 * Logger — Colored terminal output
 * Author: Jhon Carlos Acevedo Mendoza
 */

const colors = {
  reset:   '\x1b[0m',
  bright:  '\x1b[1m',
  dim:     '\x1b[2m',
  red:     '\x1b[31m',
  green:   '\x1b[32m',
  yellow:  '\x1b[33m',
  blue:    '\x1b[34m',
  magenta: '\x1b[35m',
  cyan:    '\x1b[36m',
  white:   '\x1b[37m',
  bgRed:   '\x1b[41m',
  bgGreen: '\x1b[42m',
};

export const logger = {
  colors,

  banner() {
    console.log(`
${colors.cyan}${colors.bright}╔══════════════════════════════════════════════════╗
║        API REST TESTER  v1.0.0                   ║
║        Author: Jhon Carlos Acevedo Mendoza        ║
║        QA Analyst — jhoncarlosam001@gmail.com     ║
╚══════════════════════════════════════════════════╝${colors.reset}
`);
  },

  suite(name) {
    console.log(`\n${colors.bright}${colors.blue}▶ ${name}${colors.reset}`);
    console.log(`${colors.dim}${'─'.repeat(50)}${colors.reset}`);
  },

  suiteResult(suite) {
    const icon   = suite.failed + suite.errors > 0 ? `${colors.red}✗` : `${colors.green}✓`;
    const passed = `${colors.green}${suite.passed} passed${colors.reset}`;
    const failed = suite.failed ? ` ${colors.red}${suite.failed} failed${colors.reset}` : '';
    const errors = suite.errors ? ` ${colors.red}${suite.errors} errors${colors.reset}` : '';
    console.log(`  ${icon}${colors.reset} ${passed}${failed}${errors} ${colors.dim}(${suite.duration}ms)${colors.reset}`);
  },

  summary(results) {
    const total  = results.passed + results.failed + results.errors;
    const allOk  = results.failed === 0 && results.errors === 0;
    const color  = allOk ? colors.green : colors.red;
    const icon   = allOk ? '✅' : '❌';

    console.log(`\n${colors.bright}${'═'.repeat(50)}${colors.reset}`);
    console.log(`${icon}  ${color}${colors.bright}Test Run Complete${colors.reset}`);
    console.log(`${colors.bright}${'═'.repeat(50)}${colors.reset}`);
    console.log(`  Total:    ${colors.bright}${total}${colors.reset}`);
    console.log(`  Passed:   ${colors.green}${colors.bright}${results.passed}${colors.reset}`);
    console.log(`  Failed:   ${results.failed > 0 ? colors.red : colors.dim}${results.failed}${colors.reset}`);
    console.log(`  Errors:   ${results.errors > 0 ? colors.red : colors.dim}${results.errors}${colors.reset}`);
    console.log(`  Duration: ${colors.dim}${results.duration}ms${colors.reset}`);
    console.log(`${colors.dim}${'─'.repeat(50)}${colors.reset}\n`);
  },

  info(msg)  { console.log(`${colors.cyan}ℹ${colors.reset}  ${msg}`); },
  warn(msg)  { console.log(`${colors.yellow}⚠${colors.reset}  ${msg}`); },
  error(msg) { console.log(`${colors.red}✗${colors.reset}  ${msg}`); },
  ok(msg)    { console.log(`${colors.green}✓${colors.reset}  ${msg}`); },
};
