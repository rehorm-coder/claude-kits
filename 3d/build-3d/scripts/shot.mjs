// Takes three pictures of a page with the browser already on this computer. No packages needed.
// node shot.mjs index.html [width height] [yaw,yaw,yaw]
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const [page = 'index.html', w = '900', h = '1200', yaws = '30,150,270'] = process.argv.slice(2);
const file = path.resolve(page);
if (!fs.existsSync(file)) { console.error('Page not found: ' + file); process.exit(1); }

const env = process.env, pf = [env.PROGRAMFILES, env['PROGRAMFILES(X86)'], env.LOCALAPPDATA].filter(Boolean);
const places = [
  env.CHROME_PATH,
  ...pf.flatMap((d) => [path.join(d, 'Google/Chrome/Application/chrome.exe'), path.join(d, 'Microsoft/Edge/Application/msedge.exe')]),
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge', '/Applications/Chromium.app/Contents/MacOS/Chromium',
  ...(env.PATH || '').split(path.delimiter).flatMap((d) => ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'microsoft-edge'].map((n) => path.join(d, n))),
].filter(Boolean);
const browser = places.find((p) => fs.existsSync(p));
if (!browser) { console.error('No Chrome, Edge or Chromium found. Set CHROME_PATH, or ask the person for a screenshot.'); process.exit(2); }

const errors = new Set();
async function shoot(yaw, i) {
  const out = path.join(path.dirname(file), `shot-${i + 1}.png`), profile = fs.mkdtempSync(path.join(os.tmpdir(), 'shot-'));
  fs.rmSync(out, { force: true });
  const args = ['--headless=new', `--user-data-dir=${profile}`, '--no-first-run', '--no-default-browser-check', '--hide-scrollbars', '--mute-audio', '--enable-unsafe-swiftshader', '--enable-logging=stderr',
    `--window-size=${w},${h}`, '--virtual-time-budget=6000', `--screenshot=${out}`, pathToFileURL(file).href + '#yaw=' + yaw];
  await new Promise((done) => {
    const p = spawn(browser, args, { stdio: ['ignore', 'ignore', 'pipe'] }); let log = '';
    const stop = setTimeout(() => { errors.add('The page took longer than 60 seconds. It is probably too heavy.'); p.kill(); }, 60000);
    p.stderr.on('data', (d) => { log += d; });
    p.on('error', (e) => { errors.add(String(e)); clearTimeout(stop); done(); });
    p.on('close', () => { clearTimeout(stop); for (const m of log.matchAll(/CONSOLE[^\]]*\] "([\s\S]*?)", source:/g)) if (/error|warn|fail|invalid|not defined|undefined/i.test(m[1])) errors.add(m[1].slice(0, 700)); done(); });
  });
  try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch { /* the system cleans its temp folder */ }
  console.log(fs.existsSync(out) ? 'Saved ' + out : 'No picture for yaw ' + yaw);
}
for (const [i, y] of yaws.split(',').entries()) await shoot(y, i); // one after another, so a weak computer keeps up
console.log(errors.size ? '\nMessages from the page:\n- ' + [...errors].join('\n- ') : '\nNo errors from the page.');
console.log('Now open the pictures and look at them.');
