/**
 * HTML Report Generator
 * Produces a self-contained, professional HTML report
 * Author: Jhon Carlos Acevedo Mendoza
 */

export function generateHTMLReport(results) {
  const total    = results.passed + results.failed + results.errors;
  const passRate = total > 0 ? Math.round((results.passed / total) * 100) : 0;
  const allOk    = results.failed === 0 && results.errors === 0;
  const runDate  = new Date(results.startTime).toLocaleString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long',
    day: 'numeric', hour: '2-digit', minute: '2-digit'
  });

  const suiteCards = results.suites.map(suite => {
    const suitePass = suite.passed;
    const suiteFail = suite.failed + suite.errors;
    const suiteTotal = suite.tests.length;
    const suiteRate  = suiteTotal > 0 ? Math.round((suitePass / suiteTotal) * 100) : 0;
    const suiteOk    = suiteFail === 0;

    const testRows = suite.tests.map(test => {
      const failedAssertions = (test.assertions || []).filter(a => !a.pass);
      const isPassed = test.status === 'passed' && failedAssertions.length === 0;
      const statusClass = isPassed ? 'pass' : (test.status === 'error' ? 'error' : 'fail');
      const statusIcon  = isPassed ? '✓' : '✗';

      const assertionRows = failedAssertions.length > 0
        ? `<div class="assertion-fails">
            ${failedAssertions.map(a => `
              <div class="assertion-fail">
                <span class="af-icon">↳</span>
                <span class="af-msg">${escapeHtml(a.message)}</span>
              </div>`).join('')}
           </div>` : '';

      return `
        <tr class="test-row ${statusClass}">
          <td class="tc-status"><span class="status-pill ${statusClass}">${statusIcon}</span></td>
          <td class="tc-name">${escapeHtml(test.name)}</td>
          <td class="tc-duration">${test.duration ?? '—'}ms</td>
          <td class="tc-assertions">${(test.assertions || []).length}</td>
        </tr>
        ${assertionRows ? `<tr class="assertion-row"><td colspan="4">${assertionRows}</td></tr>` : ''}
      `;
    }).join('');

    return `
      <div class="suite-card ${suiteOk ? 'suite-ok' : 'suite-fail'}">
        <div class="suite-header">
          <div class="suite-left">
            <div class="suite-icon ${suiteOk ? 'ok' : 'fail'}">${suiteOk ? '✓' : '✗'}</div>
            <div>
              <div class="suite-name">${escapeHtml(suite.name)}</div>
              <div class="suite-url">${escapeHtml(suite.baseURL || '')}</div>
            </div>
          </div>
          <div class="suite-stats">
            <div class="suite-stat">
              <span class="ss-num pass">${suitePass}</span>
              <span class="ss-lbl">passed</span>
            </div>
            ${suiteFail > 0 ? `<div class="suite-stat">
              <span class="ss-num fail">${suiteFail}</span>
              <span class="ss-lbl">failed</span>
            </div>` : ''}
            <div class="suite-stat">
              <span class="ss-num neutral">${suite.duration}ms</span>
              <span class="ss-lbl">duration</span>
            </div>
          </div>
        </div>
        <div class="suite-progress">
          <div class="progress-bar">
            <div class="progress-fill ${suiteOk ? 'ok' : 'fail'}" style="width: ${suiteRate}%"></div>
          </div>
          <span class="progress-pct">${suiteRate}%</span>
        </div>
        <div class="tests-table-wrap">
          <table class="tests-table">
            <thead>
              <tr>
                <th class="tc-status">Status</th>
                <th class="tc-name">Test Name</th>
                <th class="tc-duration">Time</th>
                <th class="tc-assertions">Assertions</th>
              </tr>
            </thead>
            <tbody>${testRows}</tbody>
          </table>
        </div>
      </div>
    `;
  }).join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>API Test Report — ${runDate}</title>
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Sora:wght@300;400;500;600;700&display=swap" rel="stylesheet"/>
  <style>
    :root {
      --bg:        #0a0c10;
      --bg-2:      #111318;
      --bg-3:      #171b22;
      --border:    rgba(255,255,255,0.07);
      --border-2:  rgba(255,255,255,0.12);
      --text:      #c9d1d9;
      --text-muted:#8b949e;
      --text-strong:#f0f6fc;
      --pass:      #3fb950;
      --fail:      #f85149;
      --warn:      #d29922;
      --accent:    #58a6ff;
      --font-sans: 'Sora', system-ui, sans-serif;
      --font-mono: 'JetBrains Mono', monospace;
    }
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: var(--font-sans);
      background: var(--bg);
      color: var(--text);
      font-size: 14px;
      line-height: 1.6;
      min-height: 100vh;
    }

    /* HEADER */
    .report-header {
      background: var(--bg-2);
      border-bottom: 1px solid var(--border);
      padding: 2rem 2.5rem;
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      flex-wrap: wrap;
      gap: 1.5rem;
    }
    .report-brand {
      font-family: var(--font-mono);
      font-size: 1.2rem;
      font-weight: 600;
      color: var(--text-strong);
      display: flex;
      align-items: center;
      gap: 0.6rem;
      margin-bottom: 0.5rem;
    }
    .brand-dot { color: var(--accent); font-size: 1.4rem; }
    .report-brand span { color: var(--accent); }
    .report-date { font-size: 0.8rem; color: var(--text-muted); }
    .report-author { font-size: 0.8rem; color: var(--text-muted); margin-top: 0.15rem; }

    /* HERO STATS */
    .hero-stats {
      display: flex;
      gap: 1rem;
      flex-wrap: wrap;
    }
    .hero-stat {
      background: var(--bg-3);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 1rem 1.5rem;
      text-align: center;
      min-width: 100px;
    }
    .hs-num {
      display: block;
      font-family: var(--font-mono);
      font-size: 2rem;
      font-weight: 600;
      line-height: 1;
      margin-bottom: 0.3rem;
    }
    .hs-num.pass    { color: var(--pass); }
    .hs-num.fail    { color: var(--fail); }
    .hs-num.neutral { color: var(--accent); }
    .hs-lbl { font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.08em; color: var(--text-muted); }

    /* PASS RATE BANNER */
    .pass-rate-banner {
      margin: 2rem 2.5rem 0;
      background: var(--bg-2);
      border: 1px solid ${allOk ? 'rgba(63,185,80,0.3)' : 'rgba(248,81,73,0.3)'};
      border-radius: 12px;
      padding: 1.25rem 1.75rem;
      display: flex;
      align-items: center;
      gap: 1.5rem;
    }
    .prb-icon {
      font-size: 2rem;
      flex-shrink: 0;
    }
    .prb-title {
      font-size: 1.1rem;
      font-weight: 600;
      color: ${allOk ? 'var(--pass)' : 'var(--fail)'};
      margin-bottom: 0.2rem;
    }
    .prb-sub { font-size: 0.82rem; color: var(--text-muted); }
    .prb-bar-wrap {
      flex: 1;
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }
    .prb-bar {
      flex: 1;
      height: 8px;
      background: var(--bg-3);
      border-radius: 4px;
      overflow: hidden;
    }
    .prb-fill {
      height: 100%;
      border-radius: 4px;
      background: ${allOk ? 'var(--pass)' : 'var(--fail)'};
      width: ${passRate}%;
      transition: width 1s ease;
    }
    .prb-pct {
      font-family: var(--font-mono);
      font-size: 1.2rem;
      font-weight: 600;
      color: ${allOk ? 'var(--pass)' : 'var(--fail)'};
      min-width: 52px;
      text-align: right;
    }

    /* MAIN CONTENT */
    .main { padding: 2rem 2.5rem; max-width: 1100px; margin: 0 auto; }
    .section-title {
      font-size: 0.78rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.1em;
      color: var(--text-muted);
      margin-bottom: 1rem;
    }

    /* SUITE CARDS */
    .suite-card {
      background: var(--bg-2);
      border: 1px solid var(--border);
      border-radius: 12px;
      margin-bottom: 1.5rem;
      overflow: hidden;
    }
    .suite-card.suite-fail { border-color: rgba(248,81,73,0.2); }
    .suite-card.suite-ok   { border-color: rgba(63,185,80,0.12); }

    .suite-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 1.25rem 1.5rem;
      border-bottom: 1px solid var(--border);
      flex-wrap: wrap;
      gap: 1rem;
    }
    .suite-left { display: flex; align-items: center; gap: 1rem; }
    .suite-icon {
      width: 38px; height: 38px;
      border-radius: 8px;
      display: flex; align-items: center; justify-content: center;
      font-size: 1rem;
      font-weight: 700;
      flex-shrink: 0;
    }
    .suite-icon.ok   { background: rgba(63,185,80,0.12);  color: var(--pass); border: 1px solid rgba(63,185,80,0.25); }
    .suite-icon.fail { background: rgba(248,81,73,0.12);  color: var(--fail); border: 1px solid rgba(248,81,73,0.25); }
    .suite-name { font-size: 1rem; font-weight: 600; color: var(--text-strong); }
    .suite-url  { font-family: var(--font-mono); font-size: 0.75rem; color: var(--text-muted); margin-top: 2px; }

    .suite-stats { display: flex; gap: 1.25rem; }
    .suite-stat { text-align: center; }
    .ss-num { display: block; font-family: var(--font-mono); font-size: 1.3rem; font-weight: 600; line-height: 1; }
    .ss-num.pass    { color: var(--pass); }
    .ss-num.fail    { color: var(--fail); }
    .ss-num.neutral { color: var(--text-muted); }
    .ss-lbl { font-size: 0.68rem; text-transform: uppercase; letter-spacing: 0.06em; color: var(--text-muted); }

    .suite-progress {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 0.75rem 1.5rem;
      background: var(--bg-3);
      border-bottom: 1px solid var(--border);
    }
    .progress-bar { flex: 1; height: 4px; background: var(--bg); border-radius: 2px; overflow: hidden; }
    .progress-fill { height: 100%; border-radius: 2px; }
    .progress-fill.ok   { background: var(--pass); }
    .progress-fill.fail { background: var(--fail); }
    .progress-pct { font-family: var(--font-mono); font-size: 0.78rem; color: var(--text-muted); min-width: 36px; text-align: right; }

    /* TESTS TABLE */
    .tests-table-wrap { overflow: auto; }
    .tests-table { width: 100%; border-collapse: collapse; }
    .tests-table th {
      font-size: 0.7rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--text-muted);
      padding: 0.6rem 1.25rem;
      text-align: left;
      border-bottom: 1px solid var(--border);
      background: var(--bg-3);
    }
    .test-row td {
      padding: 0.65rem 1.25rem;
      border-bottom: 1px solid var(--border);
      font-size: 0.88rem;
    }
    .test-row:last-child td { border-bottom: none; }
    .test-row.pass:hover td { background: rgba(63,185,80,0.03); }
    .test-row.fail:hover td,
    .test-row.error:hover td { background: rgba(248,81,73,0.04); }

    .status-pill {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 22px; height: 22px;
      border-radius: 50%;
      font-size: 0.75rem;
      font-weight: 700;
    }
    .status-pill.pass  { background: rgba(63,185,80,0.15);  color: var(--pass); }
    .status-pill.fail  { background: rgba(248,81,73,0.15);  color: var(--fail); }
    .status-pill.error { background: rgba(210,153,34,0.15); color: var(--warn); }

    .tc-status     { width: 60px; }
    .tc-duration   { width: 80px; font-family: var(--font-mono); font-size: 0.78rem; color: var(--text-muted); }
    .tc-assertions { width: 90px; font-family: var(--font-mono); font-size: 0.78rem; color: var(--text-muted); }
    .tc-name { color: var(--text); }

    .assertion-row td { padding: 0; border-bottom: 1px solid var(--border); }
    .assertion-fails { padding: 0.5rem 1.25rem 0.75rem 3.5rem; }
    .assertion-fail {
      display: flex;
      gap: 0.5rem;
      align-items: flex-start;
      font-size: 0.8rem;
      color: var(--fail);
      line-height: 1.5;
      margin-bottom: 0.2rem;
    }
    .af-icon { flex-shrink: 0; font-family: var(--font-mono); opacity: 0.6; }
    .af-msg  { font-family: var(--font-mono); }

    /* FOOTER */
    .report-footer {
      margin: 2rem 2.5rem;
      padding-top: 1.5rem;
      border-top: 1px solid var(--border);
      display: flex;
      justify-content: space-between;
      font-size: 0.78rem;
      color: var(--text-muted);
      flex-wrap: wrap;
      gap: 0.5rem;
    }
    .footer-link { color: var(--accent); text-decoration: none; }
    .footer-link:hover { text-decoration: underline; }
  </style>
</head>
<body>

  <!-- HEADER -->
  <div class="report-header">
    <div>
      <div class="report-brand">
        <span class="brand-dot">◈</span>
        API<span>Tester</span>
      </div>
      <div class="report-date">📅 ${runDate}</div>
      <div class="report-author">👤 Jhon Carlos Acevedo Mendoza — QA Analyst</div>
    </div>
    <div class="hero-stats">
      <div class="hero-stat">
        <span class="hs-num neutral">${total}</span>
        <span class="hs-lbl">Total</span>
      </div>
      <div class="hero-stat">
        <span class="hs-num pass">${results.passed}</span>
        <span class="hs-lbl">Passed</span>
      </div>
      <div class="hero-stat">
        <span class="hs-num fail">${results.failed + results.errors}</span>
        <span class="hs-lbl">Failed</span>
      </div>
      <div class="hero-stat">
        <span class="hs-num neutral">${results.duration}ms</span>
        <span class="hs-lbl">Duration</span>
      </div>
    </div>
  </div>

  <!-- PASS RATE BANNER -->
  <div style="padding: 0 2.5rem;">
    <div class="pass-rate-banner">
      <div class="prb-icon">${allOk ? '✅' : '❌'}</div>
      <div>
        <div class="prb-title">${allOk ? 'All tests passed' : 'Some tests failed'}</div>
        <div class="prb-sub">${results.suites.length} suite(s) · ${total} tests · ${results.duration}ms total</div>
      </div>
      <div class="prb-bar-wrap">
        <div class="prb-bar"><div class="prb-fill"></div></div>
        <div class="prb-pct">${passRate}%</div>
      </div>
    </div>
  </div>

  <!-- SUITES -->
  <div class="main">
    <div class="section-title">Test Suites (${results.suites.length})</div>
    ${suiteCards}
  </div>

  <!-- FOOTER -->
  <div class="report-footer">
    <span>Generated by <strong>api-rest-tester</strong> v1.0.0</span>
    <span>
      <a href="https://github.com/jhonacevedo" class="footer-link" target="_blank">GitHub</a>
      ·
      <a href="https://www.linkedin.com/in/jhon-carlos-acevedo-mendoza/" class="footer-link" target="_blank">LinkedIn</a>
    </span>
  </div>

</body>
</html>`;
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
