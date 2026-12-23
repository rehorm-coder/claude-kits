// Turns an animated page into a finished video with music, with the browser already on this computer. No packages needed, Node 22 or newer, plus ffmpeg.
// node render.mjs video.html video.mp4 [--audio voice-or-music.mp3] [--sheet]   (--sheet = only a contact sheet, 12 moments in one picture)
// The page must offer window.renderAt(seconds) and window.DURATION, and draw into one 1080 x 1920 canvas.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const a = process.argv.slice(2), sheet = a.includes('--sheet'), ai = a.indexOf('--audio'), audio = ai >= 0 ? a[ai + 1] : '', [page, out] = a.filter((x, i) => !x.startsWith('--') && (ai < 0 || i !== ai + 1)), FPS = 30;
const die = (m) => { console.error(m); process.exit(1); };
if (!page || !fs.existsSync(page) || !out) die('Use: node render.mjs video.html video.mp4 [--audio file] [--sheet]'); if (audio && !fs.existsSync(audio)) die('Audio not found: ' + audio); if (typeof WebSocket === 'undefined') die('Please install Node 22 or newer.'); if (spawnSync('ffmpeg', ['-version']).error) die('ffmpeg is missing. Windows: winget install ffmpeg. Mac: brew install ffmpeg.');
const env = process.env, pf = [env.PROGRAMFILES, env['PROGRAMFILES(X86)'], env.LOCALAPPDATA].filter(Boolean);
const browser = [env.CHROME_PATH, ...pf.flatMap((d) => [path.join(d, 'Google/Chrome/Application/chrome.exe'), path.join(d, 'Microsoft/Edge/Application/msedge.exe')]), '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge', ...(env.PATH || '').split(path.delimiter).flatMap((d) => ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'microsoft-edge'].map((n) => path.join(d, n)))].filter(Boolean).find((p) => fs.existsSync(p));
if (!browser) die('No Chrome, Edge or Chromium found. Set CHROME_PATH.');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'reel-')), chrome = spawn(browser, ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + path.join(tmp, 'p'), '--no-first-run', '--no-default-browser-check', '--mute-audio', '--hide-scrollbars', '--window-size=1080,1920', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
let code = 0;
try {
  const port = await new Promise((ok, no) => { let s = ''; setTimeout(() => no(new Error('The browser did not start.')), 30000).unref(); chrome.stderr.on('data', (d) => { s += d; const m = s.match(/127\.0\.0\.1:(\d+)\//); if (m) ok(m[1]); }); });
  const tab = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page'), ws = new WebSocket(tab.webSocketDebuggerUrl); await new Promise((r) => ws.addEventListener('open', r));
  let n = 0; const wait = new Map(), errors = []; ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); if (m.id) { wait.get(m.id)(m); wait.delete(m.id); } if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text); });
  const call = (method, params = {}) => new Promise((r) => { wait.set(++n, r); ws.send(JSON.stringify({ id: n, method, params })); });
  const js = async (expression) => { const r = (await call('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result; if (r?.exceptionDetails) throw new Error('The page failed: ' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text)); return r?.result?.value; };
  await call('Runtime.enable'); await call('Page.enable'); await call('Page.navigate', { url: pathToFileURL(path.resolve(page)).href });
  let D; for (let i = 0; i < 40 && !D; i++) { await new Promise((r) => setTimeout(r, 250)); D = await js('typeof window.renderAt==="function"&&+window.DURATION||0').catch(() => 0); } if (!D) throw new Error('The page has no window.renderAt and window.DURATION. ' + errors.join('\n')); if (D < 3 || D > 180) throw new Error('DURATION must be 3 to 180 seconds.');
  const size = await js('(()=>{const c=document.querySelector("canvas");window.requestAnimationFrame=()=>0;return c?[c.width,c.height]:0})()'); if (!size || size[0] !== 1080 || size[1] !== 1920) throw new Error('The canvas must be 1080 x 1920.');
  const T = sheet ? Array.from({ length: 12 }, (_, i) => (D * (i + 0.5)) / 12) : Array.from({ length: Math.round(D * FPS) }, (_, i) => i / FPS), mute = path.join(tmp, 'v.mp4');
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-r', String(FPS), '-i', '-', ...(sheet ? ['-vf', 'scale=300:-2,tile=6x2', '-frames:v', '1', '-update', '1', out] : ['-vf', 'scale=in_range=pc:out_range=tv:out_color_matrix=bt709', '-c:v', 'libx264', '-preset', 'fast', '-crf', '15', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', mute])], { stdio: ['pipe', 'inherit', 'inherit'] }), end = new Promise((r) => ff.on('close', r)); ff.stdin.on('error', () => {});
  for (const [i, t] of T.entries()) { const u = await js(`window.renderAt(${t});document.querySelector("canvas").toDataURL("image/jpeg",.96)`); if (!ff.stdin.write(Buffer.from(u.slice(u.indexOf(',') + 1), 'base64'))) await Promise.race([new Promise((r) => ff.stdin.once('drain', r)), end]); if (i % 90 === 89) console.log(`${i + 1} of ${T.length} frames`); }
  ff.stdin.end(); if (await end) throw new Error('ffmpeg failed.');
  if (!sheet) { const wav = audio || path.join(tmp, 'm.wav'); if (!audio) fs.writeFileSync(wav, music(D, path.basename(path.resolve(out)))); const r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', mute, '-i', wav, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', `apad,atrim=0:${D},afade=t=out:st=${Math.max(0, D - 0.8)}:d=0.8,loudnorm=I=-14:TP=-1.5:LRA=11`, '-ar', '48000', '-c:a', 'aac', '-b:a', '160k', '-t', String(D), '-movflags', '+faststart', out], { encoding: 'utf8' }); if (r.status) throw new Error(r.stderr); }
  console.log(`Saved ${out} (${D} s)` + (errors.length ? '\nMessages from the page:\n' + errors.join('\n') : '')); ws.close();
} catch (e) { console.error(e.message); code = 1; }
await new Promise((r) => { chrome.on('close', r); chrome.kill(); setTimeout(r, 4000); }); try { fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 8, retryDelay: 250 }); } catch { /* the system cleans its temp folder */ } process.exit(code);

// A dark, driving beat made from scratch, so there are no music rights to worry about. The file name picks the key and the tempo.
function music(D, seed) {
  let h = 7; for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0; const sr = 48000, N = Math.floor(D * sr), L = new Float32Array(N), bpm = 96 + (h % 5) * 8, beat = 60 / bpm, root = 33 + ((h >> 4) % 6), chords = [[0, 3, 7], [-4, 0, 3], [3, 7, 10], [-2, 2, 5]], hz = (m) => 440 * 2 ** ((m - 69) / 12); let q = h || 1; const noise = () => ((q = (q * 1664525 + 1013904223) >>> 0) / 2 ** 31 - 1);
  const add = (t, d, f) => { const s = Math.floor(t * sr), e = Math.min(N, s + Math.floor(d * sr)); for (let i = s; i < e; i++) L[i] += f((i - s) / sr); };
  for (let b = 0; b * beat < D; b++) { const t = b * beat, bar = Math.floor(b / 4), ch = chords[bar % 4], drop = bar === 0;
    if (!drop) add(t, 0.35, (x) => Math.sin(6.283 * (46 * x + 3.6 * (1 - Math.exp(-30 * x)))) * Math.exp(-9 * x) * 0.8); if (!drop && b % 4 === 2) add(t, 0.2, (x) => noise() * Math.exp(-24 * x) * 0.22);
    for (let k = 0; k < 4; k++) { const s = t + (k * beat) / 4; if (!drop) add(s, 0.04, (x) => noise() * Math.exp(-120 * x) * (k === 2 ? 0.14 : 0.06)); const f = hz(root + ch[0]); add(s, beat / 4, (x) => Math.tanh(2 * Math.sin(6.283 * f * x)) * Math.min(1, x * 200) * Math.exp(-7 * x) * 0.2); const g = hz(root + 36 + ch[(b * 4 + k) % 3] + ((b + k) % 5 === 0 ? 12 : 0)); add(s, 0.4, (x) => Math.sin(6.283 * g * x + Math.sin(6.283 * g * 2 * x) * Math.exp(-12 * x)) * Math.exp(-9 * x) * 0.09); }
    if (b % 4 === 0) for (const m of ch) { const f = hz(root + 24 + m); add(t, beat * 4, (x) => (Math.sin(6.283 * f * x) + Math.sin(6.283 * f * 1.004 * x)) * Math.min(1, x * 2) * Math.min(1, (beat * 4 - x) * 4) * 0.045); } }
  const w = Buffer.alloc(44 + N * 2); w.write('RIFF', 0); w.writeUInt32LE(36 + N * 2, 4); w.write('WAVEfmt ', 8); w.writeUInt32LE(16, 16); w.writeUInt16LE(1, 20); w.writeUInt16LE(1, 22); w.writeUInt32LE(sr, 24); w.writeUInt32LE(sr * 2, 28); w.writeUInt16LE(2, 32); w.writeUInt16LE(16, 34); w.write('data', 36); w.writeUInt32LE(N * 2, 40); for (let i = 0; i < N; i++) w.writeInt16LE(Math.round(Math.tanh(L[i]) * 30000), 44 + i * 2); return w;
}
