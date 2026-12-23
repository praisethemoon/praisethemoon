#!/usr/bin/env node
// Checks the diagrams on a page of the site and photographs each one.
//
//   node check-diagrams.mjs <url> [--out <dir>] [--selector <css>]
//
//   <url>        the page to check, e.g. http://localhost:3000/blog/my-post
//                (the dev server has to be running)
//   --out        where to put the screenshots and report.json
//                (default: a new folder in the system temp directory)
//   --selector   what counts as a diagram (default: .diagram)
//
// For every diagram it reports:
//   - text that sticks out of the drawing
//   - labels that overlap each other
//   - a line or arrow that runs through a label
//   - text that renders too small to read
//   - colours written into the drawing instead of taken from the theme
//   - a missing title, description or caption
// and for the page: sideways overflow at phone width, and console errors.
//
// It saves a screenshot of each diagram in the dark and the light theme at
// desktop width, and one of each at phone width. LOOK AT THEM: the checks find
// mechanical faults, not a picture that is merely confusing or ugly.
//
// Exit code: 0 when nothing was found, 1 when there are problems, 2 when the
// check could not run. Needs Node 22 or newer and Chrome, Chromium or Edge
// (set CHROME_PATH if it is somewhere unusual). No other dependencies.

import { spawn, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const DESKTOP = { name: 'desktop', width: 1280, height: 900 };
const PHONE = { name: 'phone', width: 390, height: 800 };

function fail(message) {
  console.error(`check-diagrams: ${message}`);
  process.exit(2);
}

// ---- arguments
const args = process.argv.slice(2);
const url = args.find((a) => /^(https?|file):\/\//.test(a));
const option = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};
if (!url) fail('give the page to check, e.g. http://localhost:3000/blog/my-post');
if (typeof WebSocket === 'undefined') fail('this needs Node 22 or newer');
const selector = option('--selector', '.diagram');
const outDir = path.resolve(option('--out', fs.mkdtempSync(path.join(os.tmpdir(), 'post-diagrams-'))));
fs.mkdirSync(outDir, { recursive: true });

// ---- find a browser
function findChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  ].filter(Boolean);
  for (const candidate of candidates) if (fs.existsSync(candidate)) return candidate;
  for (const name of ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'microsoft-edge']) {
    try {
      return execFileSync('which', [name], { encoding: 'utf8' }).trim();
    } catch {
      // not on the PATH, try the next
    }
  }
  return null;
}
const chromePath = findChrome();
if (!chromePath) fail('no Chrome, Chromium or Edge found; set CHROME_PATH to the browser to use');

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const slug = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'diagram';

// ---- this function runs inside the page
const inspect = (sel) => {
  const results = [];
  const inside = (r, by) => ({ left: r.left + by, right: r.right - by, top: r.top + by, bottom: r.bottom - by });
  const literalColour = /^(#|rgb|hsl)/i;
  document.querySelectorAll(sel).forEach((figure, index) => {
    const svg = figure.querySelector('svg');
    if (!svg) {
      results.push({ index, title: `diagram ${index + 1}`, problems: ['there is no drawing (svg) inside it'] });
      return;
    }
    const problems = [];
    const titleEl = svg.querySelector('title');
    const title = (titleEl && titleEl.textContent.trim()) || `diagram ${index + 1}`;
    if (!titleEl) problems.push('no <title>: screen readers get no name for the picture');
    if (!svg.querySelector('desc')) problems.push('no <desc>: nothing describes the picture in words');
    if (!figure.querySelector('figcaption')) problems.push('no caption under the picture');

    const frame = svg.getBoundingClientRect();
    const viewBox = svg.viewBox.baseVal;
    const scale = viewBox && viewBox.width ? frame.width / viewBox.width : 1;
    const labels = Array.from(svg.querySelectorAll('text'))
      .filter((t) => t.textContent.trim())
      .map((t) => ({ el: t, rect: t.getBoundingClientRect(), text: t.textContent.trim().replace(/\s+/g, ' ').slice(0, 44) }));

    for (const label of labels) {
      const r = label.rect;
      if (r.left < frame.left - 1 || r.right > frame.right + 1 || r.top < frame.top - 1 || r.bottom > frame.bottom + 1) {
        problems.push(`text sticks out of the drawing: "${label.text}"`);
      }
      const size = parseFloat(getComputedStyle(label.el).fontSize) * scale;
      if (size < 9.5) problems.push(`text is only ${size.toFixed(1)}px tall on screen: "${label.text}"`);
    }

    for (let a = 0; a < labels.length; a++) {
      for (let b = a + 1; b < labels.length; b++) {
        const p = inside(labels[a].rect, 1.5);
        const q = inside(labels[b].rect, 1.5);
        if (p.left < q.right && q.left < p.right && p.top < q.bottom && q.top < p.bottom) {
          problems.push(`labels overlap: "${labels[a].text}" and "${labels[b].text}"`);
        }
      }
    }

    const strokes = Array.from(svg.querySelectorAll('path, line, polyline')).filter(
      (el) => !el.closest('defs') && getComputedStyle(el).stroke !== 'none' && typeof el.getTotalLength === 'function',
    );
    const crossed = new Set();
    for (const stroke of strokes) {
      let length = 0;
      try {
        length = stroke.getTotalLength();
      } catch {
        continue;
      }
      const m = stroke.getScreenCTM();
      if (!m || !length) continue;
      const step = Math.max(1.5, length / 500);
      for (let at = 0; at <= length; at += step) {
        const point = stroke.getPointAtLength(at);
        const x = point.x * m.a + point.y * m.c + m.e;
        const y = point.x * m.b + point.y * m.d + m.f;
        for (const label of labels) {
          const r = label.rect;
          if (x > r.left + 1 && x < r.right - 1 && y > r.top + 2.5 && y < r.bottom - 2.5) crossed.add(label.text);
        }
      }
    }
    crossed.forEach((text) => problems.push(`a line runs through the label "${text}"`));

    const hardCoded = new Set();
    svg.querySelectorAll('*').forEach((el) => {
      for (const attribute of ['fill', 'stroke', 'stop-color']) {
        const value = el.getAttribute(attribute);
        if (value && literalColour.test(value.trim())) hardCoded.add(value.trim());
      }
      const inline = el.getAttribute('style') || '';
      const found = inline.match(/(?:fill|stroke|color)\s*:\s*(#[0-9a-f]{3,8}|rgb[^;]+|hsl[^;]+)/i);
      if (found) hardCoded.add(found[1].trim());
    });
    if (hardCoded.size) {
      problems.push(`colours written into the drawing, so they will not follow the theme: ${Array.from(hardCoded).join(', ')}`);
    }

    const box = figure.getBoundingClientRect();
    results.push({
      index,
      title,
      problems,
      clip: {
        x: Math.max(0, box.left + window.scrollX - 12),
        y: Math.max(0, box.top + window.scrollY - 12),
        width: Math.min(box.width + 24, document.documentElement.clientWidth),
        height: box.height + 24,
      },
    });
  });
  return {
    diagrams: results,
    pageWidth: document.documentElement.scrollWidth,
    viewWidth: document.documentElement.clientWidth,
  };
};

// ---- drive the browser
const port = 9400 + Math.floor(Math.random() * 500);
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'post-diagrams-chrome-'));
const chrome = spawn(
  chromePath,
  ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--hide-scrollbars', '--no-first-run', 'about:blank'],
  { stdio: 'ignore' },
);
const cleanUp = () => {
  try {
    chrome.kill();
  } catch {
    // already gone
  }
  try {
    // The browser may still be writing as it shuts down; a leftover temp folder is harmless.
    fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  } catch {
    // leave it to the system's temp cleanup
  }
};
process.on('exit', cleanUp);

let target = null;
for (let attempt = 0; attempt < 50 && !target; attempt++) {
  await sleep(200);
  try {
    const targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
    target = targets.find((t) => t.type === 'page');
  } catch {
    // the browser is still starting
  }
}
if (!target) fail('the browser did not start');

const socket = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve, reject) => {
  socket.addEventListener('open', resolve);
  socket.addEventListener('error', () => reject(new Error('could not connect to the browser')));
});
let nextId = 0;
const waiting = new Map();
const consoleProblems = new Set();
socket.addEventListener('message', (event) => {
  const message = JSON.parse(event.data);
  if (message.id && waiting.has(message.id)) {
    waiting.get(message.id)(message);
    waiting.delete(message.id);
  }
  if (message.method === 'Runtime.consoleAPICalled' && message.params.type === 'error') {
    consoleProblems.add(message.params.args.map((a) => a.value ?? a.description ?? '').join(' ').slice(0, 300));
  }
  if (message.method === 'Runtime.exceptionThrown') {
    const details = message.params.exceptionDetails;
    consoleProblems.add(((details.exception && details.exception.description) || details.text || 'exception').slice(0, 300));
  }
});
const send = (method, params = {}) =>
  new Promise((resolve) => {
    const id = ++nextId;
    waiting.set(id, resolve);
    socket.send(JSON.stringify({ id, method, params }));
  });
const evaluate = async (expression) => {
  const reply = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (reply.result && reply.result.exceptionDetails) throw new Error(reply.result.exceptionDetails.text || 'the check failed inside the page');
  return reply.result.result.value;
};
const setTheme = (theme) =>
  evaluate(`document.documentElement.setAttribute('data-theme', ${JSON.stringify(theme)}); 1`).then(() => sleep(350));
const settle = async () => {
  // Wait for the page's fonts and for the diagrams to stop appearing.
  let seen = -1;
  for (let i = 0; i < 40; i++) {
    await sleep(400);
    const count = await evaluate(`document.fonts.status === 'loaded' ? document.querySelectorAll(${JSON.stringify(selector)}).length : -1`);
    if (count >= 0 && count === seen) return count;
    seen = count;
  }
  return seen;
};

await send('Runtime.enable');
await send('Page.enable');

const report = { url, out: outDir, diagrams: [], page: [], screenshots: [] };
const shoot = async (clip, file) => {
  const reply = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { ...clip, scale: 1 } });
  if (reply.result && reply.result.data) {
    fs.writeFileSync(path.join(outDir, file), Buffer.from(reply.result.data, 'base64'));
    report.screenshots.push(path.join(outDir, file));
  }
};

for (const view of [DESKTOP, PHONE]) {
  await send('Emulation.setDeviceMetricsOverride', { width: view.width, height: view.height, deviceScaleFactor: 2, mobile: false });
  const loaded = await send('Page.navigate', { url });
  if (loaded.result && loaded.result.errorText) fail(`could not open ${url}: ${loaded.result.errorText}. Is the dev server running?`);
  const count = await settle();
  if (count <= 0) fail(`found nothing matching "${selector}" on ${url}`);

  for (const theme of view === DESKTOP ? ['dark', 'light'] : ['dark']) {
    await setTheme(theme);
    const found = await evaluate(`(${inspect.toString()})(${JSON.stringify(selector)})`);
    if (view === DESKTOP && theme === 'dark') report.diagrams = found.diagrams.map(({ clip, ...rest }) => rest);
    if (view === PHONE && found.pageWidth > found.viewWidth + 1) {
      report.page.push(`at phone width the page is ${found.pageWidth}px wide in a ${found.viewWidth}px window, so it scrolls sideways`);
    }
    for (const diagram of found.diagrams) {
      await shoot(diagram.clip, `${String(diagram.index + 1).padStart(2, '0')}-${slug(diagram.title)}-${view.name}-${theme}.png`);
    }
  }
}
consoleProblems.forEach((text) => report.page.push(`console error: ${text}`));
socket.close();

// ---- report
fs.writeFileSync(path.join(outDir, 'report.json'), JSON.stringify(report, null, 2));
let total = report.page.length;
console.log(`Checked ${report.diagrams.length} diagram(s) on ${url}\n`);
for (const diagram of report.diagrams) {
  total += diagram.problems.length;
  console.log(`${diagram.problems.length ? 'PROBLEMS' : 'ok      '}  ${diagram.index + 1}. ${diagram.title}`);
  for (const problem of diagram.problems) console.log(`            - ${problem}`);
}
if (report.page.length) {
  console.log('\nPage:');
  for (const problem of report.page) console.log(`  - ${problem}`);
}
console.log(`\n${total ? `${total} problem(s) found.` : 'No problems found.'}`);
console.log(`Screenshots (${report.screenshots.length}) and report.json are in:\n  ${outDir}`);
console.log('Open the screenshots and look at them before calling a diagram done.');
process.exit(total ? 1 : 0);
