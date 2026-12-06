#!/usr/bin/env node
/* TAYA link checker.

   At scale, links rot silently. A young person clicking a dead link at the
   moment they finally decided to ask for help is a bad failure, and nobody
   will report it. So this runs in CI on a schedule, not on a calendar
   reminder that somebody eventually stops honouring.

   No dependencies. Run: node tools/check-links.js
   Exits non zero if any link fails, so a scheduled job turns red.

   Options:
     --timeout=8000    per request, milliseconds
     --concurrency=6   parallel requests
     --quiet           only print failures
*/

'use strict';
const fs = require('fs');
const path = require('path');
const https = require('https');

const ROOT = path.join(__dirname, '..');
const args = process.argv.slice(2);
const opt = k => {
  const a = args.find(x => x.startsWith('--' + k + '='));
  return a ? a.split('=')[1] : null;
};
const TIMEOUT = Number(opt('timeout')) || 8000;
const CONCURRENCY = Number(opt('concurrency')) || 6;
const QUIET = args.indexOf('--quiet') !== -1;

/* ---------- collect every URL the tool can send someone to ---------- */
function collect() {
  const files = ['js/data.services.js', 'js/data.model.js', 'js/data.guides.js',
    'js/data.context.js', 'js/measures.js', 'index.html'];
  const found = new Map();
  files.forEach(f => {
    const src = fs.readFileSync(path.join(ROOT, f), 'utf8');
    const urls = src.match(/https:\/\/[^\s'"<>)\\]+/g) || [];
    urls.forEach(u => {
      const clean = u.replace(/[.,;]+$/, '');
      if (!found.has(clean)) found.set(clean, []);
      if (found.get(clean).indexOf(f) === -1) found.get(clean).push(f);
    });
  });
  return Array.from(found.entries()).map(([url, files]) => ({ url, files }));
}

/* ---------- check one URL ---------- */
function check(url, method) {
  return new Promise(resolve => {
    let done = false;
    const finish = r => { if (!done) { done = true; resolve(r); } };

    let req;
    try {
      req = https.request(url, {
        method: method || 'HEAD',
        timeout: TIMEOUT,
        headers: {
          // Some government sites reject requests with no user agent.
          'User-Agent': 'TAYA-link-checker/1.0 (+research prototype maintenance)',
          'Accept': 'text/html,application/xhtml+xml,*/*'
        }
      }, res => {
        const code = res.statusCode;
        res.resume();
        if (code >= 300 && code < 400 && res.headers.location) {
          return finish({ ok: true, code: code, note: 'redirects to ' + res.headers.location });
        }
        // A few sites refuse HEAD but answer GET.
        if ((code === 403 || code === 405 || code === 501) && method !== 'GET') {
          return check(url, 'GET').then(finish);
        }
        finish({ ok: code >= 200 && code < 400, code: code });
      });
    } catch (e) {
      return finish({ ok: false, code: 0, note: e.message });
    }

    req.on('timeout', () => { req.destroy(); finish({ ok: false, code: 0, note: 'timed out after ' + TIMEOUT + 'ms' }); });
    req.on('error', e => {
      if (method !== 'GET') return check(url, 'GET').then(finish);
      finish({ ok: false, code: 0, note: e.code || e.message });
    });
    req.end();
  });
}

/* ---------- run with a concurrency cap ---------- */
async function main() {
  const items = collect();
  if (!QUIET) console.log('Checking ' + items.length + ' links\n');

  const results = [];
  let index = 0;
  async function worker() {
    while (index < items.length) {
      const item = items[index++];
      const r = await check(item.url);
      results.push(Object.assign({}, item, r));
      if (!QUIET || !r.ok) {
        console.log((r.ok ? '  ok   ' : '  FAIL ') + String(r.code || '---').padEnd(4) + ' ' +
          item.url + (r.note ? '  (' + r.note + ')' : ''));
      }
    }
  }
  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, items.length) }, worker));

  const failed = results.filter(r => !r.ok);
  console.log('\n' + (results.length - failed.length) + ' of ' + results.length + ' links reachable');

  if (failed.length) {
    console.log('\nBroken links, and where they live:');
    failed.forEach(f => console.log('  ' + f.url + '\n      in ' + f.files.join(', ') +
      (f.note ? '\n      ' + f.note : '')));
    console.log('\nFix these, update VERIFIED_ON in js/data.services.js, and re-run node tests/test.js.');
    process.exit(1);
  }
  console.log('All links reachable.');
}

main().catch(e => { console.error('Checker failed:', e.message); process.exit(2); });
