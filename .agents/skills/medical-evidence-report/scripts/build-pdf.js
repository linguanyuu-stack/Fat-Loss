#!/usr/bin/env node
/**
 * build-pdf.js — Print a self-contained HTML clinical evidence report to A4 PDF via Chrome DevTools Protocol (CDP).
 * Zero external npm dependencies required (uses Node 22+ built-in WebSocket / child_process / fs).
 *
 * Usage:
 *   node build-pdf.js <input.html> <output.pdf> [--chrome /path/to/chrome]
 */

const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawn } = require('child_process');
const { pathToFileURL } = require('url');

function parseArgs(argv) {
  const args = argv.slice(2);
  let inputHtml = null;
  let outputPdf = null;
  let chromePath = null;

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--chrome' && i + 1 < args.length) {
      chromePath = args[++i];
    } else if (!inputHtml) {
      inputHtml = args[i];
    } else if (!outputPdf) {
      outputPdf = args[i];
    }
  }

  if (!inputHtml || !outputPdf) {
    console.error('Usage: node scripts/build-pdf.js <report.html> <output.pdf> [--chrome <path>]');
    process.exit(1);
  }
  return {
    inputHtml: path.resolve(inputHtml),
    outputPdf: path.resolve(outputPdf),
    chromePath,
  };
}

function findChrome(explicitPath) {
  if (explicitPath) {
    if (fs.existsSync(explicitPath)) return explicitPath;
    throw new Error(`Specified Chrome binary not found: ${explicitPath}`);
  }

  const candidates = [
    process.env.CHROME_PATH,
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/opt/google/chrome/chrome',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
  ].filter(Boolean);

  // Also scan Playwright cache directories
  const pwRoots = [
    '/opt/ms-playwright',
    path.join(os.homedir(), '.cache', 'ms-playwright'),
    path.join(os.homedir(), 'Library', 'Caches', 'ms-playwright'),
  ];
  for (const root of pwRoots) {
    if (fs.existsSync(root)) {
      for (const entry of fs.readdirSync(root).sort().reverse()) {
        if (entry.startsWith('chromium-')) {
          candidates.push(
            path.join(root, entry, 'chrome-linux64', 'chrome'),
            path.join(root, entry, 'chrome-linux', 'chrome'),
            path.join(root, entry, 'chrome-mac', 'Chromium.app', 'Contents', 'MacOS', 'Chromium')
          );
        }
      }
    }
  }

  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }

  throw new Error(
    'Could not locate Chrome/Chromium. Pass --chrome /path/to/chrome or set CHROME_PATH.'
  );
}

class CDPClient {
  constructor(wsUrl) {
    this.wsUrl = wsUrl;
    this.ws = null;
    this.nextId = 1;
    this.pending = new Map();
    this.events = new Map();
  }

  async connect() {
    if (typeof WebSocket === 'undefined') {
      throw new Error('Node 22+ with global WebSocket is required.');
    }
    await new Promise((resolve, reject) => {
      const ws = new WebSocket(this.wsUrl);
      this.ws = ws;
      ws.addEventListener('open', () => resolve());
      ws.addEventListener('error', (err) => reject(err));
      ws.addEventListener('message', (ev) => {
        const msg = JSON.parse(typeof ev.data === 'string' ? ev.data : ev.data.toString());
        if (msg.id && this.pending.has(msg.id)) {
          const { resolve: res, reject: rej } = this.pending.get(msg.id);
          this.pending.delete(msg.id);
          if (msg.error) rej(new Error(JSON.stringify(msg.error)));
          else res(msg.result);
        } else if (msg.method && this.events.has(msg.method)) {
          for (const cb of this.events.get(msg.method)) cb(msg.params || {});
        }
      });
    });
  }

  send(method, params = {}, sessionId = undefined) {
    const id = this.nextId++;
    const payload = { id, method, params };
    if (sessionId) payload.sessionId = sessionId;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify(payload));
    });
  }

  on(method, cb) {
    if (!this.events.has(method)) this.events.set(method, []);
    this.events.get(method).push(cb);
  }

  close() {
    if (this.ws) this.ws.close();
  }
}

async function main() {
  const { inputHtml, outputPdf, chromePath } = parseArgs(process.argv);
  if (!fs.existsSync(inputHtml)) {
    console.error(`Input HTML not found: ${inputHtml}`);
    process.exit(1);
  }

  const chrome = findChrome(chromePath);
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'clinic-pdf-'));

  const chromeProc = spawn(
    chrome,
    [
      '--headless=new',
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--disable-gpu',
      '--font-render-hinting=none',
      '--remote-debugging-port=0',
      `--user-data-dir=${userDataDir}`,
      'about:blank',
    ],
    { stdio: ['ignore', 'pipe', 'pipe'] }
  );

  let wsEndpoint = null;
  await new Promise((resolve, reject) => {
    let stderrBuf = '';
    const timeout = setTimeout(() => {
      reject(new Error(`Timed out waiting for Chrome DevTools endpoint. Stderr:\n${stderrBuf}`));
    }, 15000);

    chromeProc.stderr.on('data', (chunk) => {
      stderrBuf += chunk.toString();
      const match = stderrBuf.match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (match) {
        wsEndpoint = match[1];
        clearTimeout(timeout);
        resolve();
      }
    });
    chromeProc.on('exit', (code) => {
      if (!wsEndpoint) {
        clearTimeout(timeout);
        reject(new Error(`Chrome exited prematurely with code ${code}:\n${stderrBuf}`));
      }
    });
  });

  const cdp = new CDPClient(wsEndpoint);
  try {
    await cdp.connect();
    const { targetId } = await cdp.send('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await cdp.send('Target.attachToTarget', { targetId, flatten: true });

    await cdp.send('Page.enable', {}, sessionId);
    await cdp.send('Runtime.enable', {}, sessionId);

    const fileUrl = pathToFileURL(inputHtml).href;
    const loadPromise = new Promise((resolve) => {
      cdp.on('Page.loadEventFired', () => resolve());
    });

    await cdp.send('Page.navigate', { url: fileUrl }, sessionId);
    await loadPromise;

    // Wait for fonts & layout to settle
    await cdp.send(
      'Runtime.evaluate',
      {
        expression: `new Promise(r => {
          if (document.fonts && document.fonts.ready) {
            document.fonts.ready.then(() => setTimeout(r, 350));
          } else {
            setTimeout(r, 500);
          }
        })`,
        awaitPromise: true,
      },
      sessionId
    );

    const footerTemplate = `
      <div style="width:100%; font-family:'Noto Sans TC','PingFang TC',sans-serif; font-size:8pt; color:#6b7280; padding:0 16mm; display:flex; justify-content:space-between; align-items:center;">
        <span>臨床醫學實證更新報告 · Clinical Evidence Report</span>
        <span>第 <span class="pageNumber"></span> 頁 / 共 <span class="totalPages"></span> 頁</span>
      </div>`;

    const pdfRes = await cdp.send(
      'Page.printToPDF',
      {
        landscape: false,
        displayHeaderFooter: true,
        headerTemplate: '<div></div>',
        footerTemplate,
        printBackground: true,
        paperWidth: 8.27, // A4 210mm
        paperHeight: 11.69, // A4 297mm
        marginTop: 0.55, // ~14mm
        marginBottom: 0.65, // ~16.5mm (room for footer)
        marginLeft: 0.55, // ~14mm
        marginRight: 0.55, // ~14mm
        preferCSSPageSize: true,
      },
      sessionId
    );

    fs.mkdirSync(path.dirname(outputPdf), { recursive: true });
    fs.writeFileSync(outputPdf, Buffer.from(pdfRes.data, 'base64'));
    console.log(`PDF generated successfully: ${outputPdf}`);
  } finally {
    cdp.close();
    chromeProc.kill('SIGTERM');
    try {
      fs.rmSync(userDataDir, { recursive: true, force: true });
    } catch (_) {}
  }
}

main().catch((err) => {
  console.error('Failed to build PDF:', err.message || err);
  process.exit(1);
});
