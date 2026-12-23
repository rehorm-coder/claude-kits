// Instagram through Meta's official API. No packages needed, Node 22 or newer.
// node insta.mjs connect | status | mode [ask|auto] | trends name name … | mine | comments | publish video.mp4 caption.txt [--yes] | reply <commentId> "text" [--yes]
// Your key is stored in your home folder (~/.instagram-autopilot), never in the project and never in the chat.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import readline from 'node:readline';
import { spawnSync } from 'node:child_process';

const HOME = process.env.IG_AUTOPILOT_HOME || path.join(os.homedir(), '.instagram-autopilot'), FILE = path.join(HOME, 'account.json'), POSTS = path.join(HOME, 'posts.json');
const TEST = /^http:\/\/127\.0\.0\.1:\d+$/.test(process.env.IG_TEST_SERVER || '') ? process.env.IG_TEST_SERVER : ''; // only a server on this computer
const API = (TEST || 'https://graph.facebook.com') + '/v27.0';
const NEED = ['pages_show_list', 'pages_read_engagement', 'instagram_basic', 'instagram_content_publish'], EXTRA = { instagram_manage_insights: 'trends and numbers', instagram_manage_comments: 'reading and answering comments' };
const read = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return d; } };
const write = (f, x) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, JSON.stringify(x, null, 1), { mode: 0o600 }); };
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), stop = (m) => { throw new Error(m); };
const [cmd = 'status', ...rest] = process.argv.slice(2), yes = rest.includes('--yes'), args = rest.filter((a) => a !== '--yes');

async function api(p, token, body) {
  let r; try { r = await fetch(API + p, { ...(body ? { method: 'POST', body: new URLSearchParams(body) } : {}), headers: token ? { authorization: 'Bearer ' + token } : {}, signal: AbortSignal.timeout(90000) }); } catch { stop('Meta did not answer. Check the internet and try again.'); }
  const j = await r.json().catch(() => ({})); if (!r.ok || j.error) { const e = new Error('Meta says: ' + (j.error?.message || 'error ' + r.status)); e.code = j.error?.code; throw e; } return j;
}
const me = () => read(FILE, null) || stop('Instagram is not connected yet. Follow SETUP.md, then run "node insta.mjs connect" in your own terminal.');
const terminal = () => process.stdin.isTTY || stop('Run this one yourself, in your own terminal window. It is not for the chat.');
const ask = (q, hide) => new Promise((done) => { const r = readline.createInterface({ input: process.stdin, output: process.stdout }); r.question(q, (a) => { r.close(); if (hide) process.stdout.write('\n'); done(a.trim()); }); if (hide) r._writeToOutput = () => {}; });

async function connect() {
  terminal(); console.log('Nothing you paste here is shown or sent anywhere except to Meta.\n');
  const id = await ask('App ID: '); process.stdout.write('App secret (stays hidden): '); const secret = await ask('', true); process.stdout.write('Access token (stays hidden): '); const token = await ask('', true);
  if (!/^\d{8,20}$/.test(id)) stop('The App ID is just a long number.'); if (!/^[a-f0-9]{32}$/i.test(secret)) stop('The app secret has 32 characters. Press Show next to it first.'); if (token.length < 60) stop('That does not look like a full access token.');
  const long = (await api('/oauth/access_token?' + new URLSearchParams({ grant_type: 'fb_exchange_token', client_id: id, client_secret: secret, fb_exchange_token: token }))).access_token;
  const have = ((await api('/me/permissions', long)).data || []).filter((p) => p.status === 'granted').map((p) => p.permission), no = NEED.filter((n) => !have.includes(n)); if (no.length) stop('The token is missing: ' + no.join(', ') + '. Add them and generate it again.');
  const pages = ((await api('/me/accounts?limit=100&fields=name,access_token,instagram_business_account{id,username}', long)).data || []).filter((p) => p.instagram_business_account && p.access_token);
  if (!pages.length) stop('No Facebook Page with a professional Instagram account is visible. Link them, then generate the token again and tick that Page.');
  let p = pages[0]; if (pages.length > 1) { pages.forEach((x, i) => console.log(i + 1 + '. @' + x.instagram_business_account.username)); p = pages[+(await ask('Which one? ')) - 1] || stop('Pick a number from the list.'); }
  write(FILE, { id: p.instagram_business_account.id, username: p.instagram_business_account.username, have, token: p.access_token, mode: 'ask', perDay: 1 }); console.log('Connected: @' + p.instagram_business_account.username + '. Mode: ask before every post.');
  for (const [k, v] of Object.entries(EXTRA)) if (!have.includes(k)) console.log('Without ' + k + ' there is no ' + v + '.');
}
async function status() {
  const s = read(FILE, null); if (!s) return console.log('Not connected.'); await api(`/${s.id}?fields=username`, s.token);
  console.log(JSON.stringify({ account: '@' + s.username, mode: s.mode, postsPerDay: s.perDay, trends: s.have.includes('instagram_manage_insights'), comments: s.have.includes('instagram_manage_comments'), posted: read(POSTS, []).slice(-5) }, null, 1));
}
async function mode() {
  const s = me(), m = args[0]; if (!m) return console.log(s.mode); if (m === 'ask') { write(FILE, { ...s, mode: 'ask' }); return console.log('Every post waits for your yes.'); } if (m !== 'auto') stop('Use: mode ask, or mode auto');
  terminal(); console.log('In auto mode videos go public on @' + s.username + ' without asking you.'); const n = Math.floor(+(await ask('How many posts a day at most (1 to 3)? '))); if (!(n >= 1 && n <= 3)) stop('Pick 1, 2 or 3.'); if ((await ask('Type AUTO to switch it on: ')) !== 'AUTO') stop('Nothing changed.');
  write(FILE, { ...s, mode: 'auto', perDay: n }); console.log('Auto mode is on. Stop it any time: node insta.mjs mode ask');
}
// Public numbers of other professional accounts, through Meta's Business Discovery. "times" = how many times above that account's own normal.
async function trends() {
  const s = me(), out = [], days = 14; if (!args.length) stop('Name some accounts: trends name name name');
  if (!s.have.includes('instagram_manage_insights')) stop('This needs the instagram_manage_insights permission. Find trends another way (see SKILL.md, step 1).');
  for (const raw of args.slice(0, 20)) { const u = raw.replace(/^@/, ''); if (!/^[\w.]{1,30}$/.test(u)) { console.log('Skipped, not a username: ' + raw); continue; }
    try { const d = (await api(`/${s.id}?fields=` + encodeURIComponent(`business_discovery.username(${u}){followers_count,media.limit(30){caption,media_product_type,like_count,comments_count,view_count,timestamp,permalink}}`), s.token)).business_discovery, M = (d.media?.data || []).filter((m) => m.media_product_type === 'REELS'), val = (m) => m.view_count || (m.like_count || 0) + 5 * (m.comments_count || 0), v = M.map(val).sort((a, b) => a - b), mid = v[Math.floor(v.length / 2)] || 1;
      for (const m of M) { const age = (Date.now() - new Date(m.timestamp)) / 864e5; if (age <= days) out.push({ account: '@' + u, times: +(val(m) / mid).toFixed(1), views: m.view_count ?? null, likes: m.like_count ?? null, comments: m.comments_count ?? null, days: +age.toFixed(1), link: m.permalink, caption: (m.caption || '').slice(0, 160) }); } } catch (e) { console.log(u + ': ' + e.message); } }
  console.log(JSON.stringify(out.sort((a, b) => b.times - a.times).slice(0, 15), null, 1));
}
async function mine() {
  const s = me(), M = (await api(`/${s.id}/media?limit=15&fields=caption,permalink,timestamp,like_count,comments_count,media_product_type`, s.token)).data || [], out = [];
  for (const m of M) { const x = { link: m.permalink, at: m.timestamp, likes: m.like_count, comments: m.comments_count, caption: (m.caption || '').slice(0, 80) }; if (s.have.includes('instagram_manage_insights') && m.media_product_type === 'REELS') try { for (const q of (await api(`/${m.id}/insights?metric=views,reach,saved,shares,ig_reels_avg_watch_time`, s.token)).data) x[q.name] = q.values?.[0]?.value; } catch {} out.push(x); }
  console.log(JSON.stringify(out, null, 1));
}
async function comments() { const s = me(), M = (await api(`/${s.id}/media?limit=5&fields=permalink,comments.limit(30){id,text,username,timestamp,replies{username}}`, s.token)).data || []; console.log(JSON.stringify(M.flatMap((m) => (m.comments?.data || []).filter((c) => c.username !== s.username && !(c.replies?.data || []).some((r) => r.username === s.username)).map((c) => ({ id: c.id, from: c.username, text: c.text, post: m.permalink }))), null, 1)); }
const gate = (s, what) => { if (s.mode !== 'auto' && !yes) stop('Mode is "ask". Show the person ' + what + ' first. Only after a clear yes run it again with --yes.'); };
async function reply() { const s = me(), [id, text] = args; if (!/^\d+$/.test(id || '') || !text || text.length > 300) stop('Use: reply <commentId> "text up to 300 characters"'); gate(s, 'the exact reply'); await api(`/${id}/replies`, s.token, { message: text }); console.log('Replied.'); }

async function publish() {
  const s = me(), [file, capFile] = args; if (!file || !fs.existsSync(file)) stop('Video not found: ' + file); if (!capFile || !fs.existsSync(capFile)) stop('Caption file not found.'); const caption = fs.readFileSync(capFile, 'utf8').trim(), posts = read(POSTS, []), name = path.resolve(file);
  if (!caption || caption.length > 2200) stop('The caption needs 1 to 2200 characters.'); if ((caption.match(/#[^\s#]+/g) || []).length > 30) stop('At most 30 hashtags.'); if (posts.some((p) => p.file === name)) stop('This video is already posted.');
  gate(s, 'the video and the caption'); if (s.mode === 'auto' && !yes && posts.filter((p) => Date.now() - new Date(p.at) < 864e5).length >= s.perDay) stop('Daily limit reached (' + s.perDay + '). Nothing was posted.');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ig-')), ready = path.join(dir, 'reel.mp4');
  try {
    const f = spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', file, '-map', '0:v:0', '-map', '0:a:0?', '-vf', 'scale=1080:-2:flags=lanczos', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-maxrate', '10M', '-bufsize', '16M', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '128k', '-ar', '48000', '-movflags', '+faststart', ready], { encoding: 'utf8' }); if (f.error) stop('ffmpeg is missing. Install it first.'); if (f.status) stop('ffmpeg could not read the video: ' + f.stderr.slice(-300));
    const b = fs.readFileSync(ready), c = await api(`/${s.id}/media`, s.token, { media_type: 'REELS', upload_type: 'resumable', caption, share_to_feed: 'true', is_ai_generated: 'true' });
    const up = new URL(c.uri || 'https://rupload.facebook.com/ig-api-upload/v27.0/' + c.id); if (!(TEST && up.origin === TEST) && (up.protocol !== 'https:' || up.hostname !== 'rupload.facebook.com')) stop('Meta returned an unknown upload address.');
    console.log('Uploading…'); const r = await fetch(up, { method: 'POST', headers: { authorization: 'OAuth ' + s.token, offset: '0', file_size: String(b.length) }, body: b, signal: AbortSignal.timeout(900000) }), j = await r.json().catch(() => ({})); if (!r.ok || j.success === false) stop('Meta did not accept the video: ' + (j.debug_info?.message || j.error?.message || r.status) + '. Nothing was posted.');
    console.log('Instagram is processing it…'); let st; for (let i = 0; i < 150; i++) { st = await api(`/${c.id}?fields=status_code,status`, s.token); if (st.status_code !== 'IN_PROGRESS') break; await wait(TEST ? 50 : 4000); } if (st.status_code !== 'FINISHED') stop('Instagram could not process it (' + (st.status || st.status_code) + '). Nothing was posted.');
    let m; try { m = await api(`/${s.id}/media_publish`, s.token, { creation_id: c.id }); } catch (e) { stop(e.message + ' Look at Instagram before you try again, it may be there already.'); }
    const post = { file: name, id: m.id, at: new Date().toISOString(), link: '' }; posts.push(post); write(POSTS, posts); try { post.link = (await api(`/${m.id}?fields=permalink`, s.token)).permalink; write(POSTS, posts); } catch {} console.log('Posted: ' + (post.link || post.id));
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}
const run = { connect, status, mode, trends, mine, comments, reply, publish }[cmd];
try { if (!run) stop('Commands: connect, status, mode, trends, mine, comments, reply, publish'); await run(); } catch (e) { console.error(e.message); process.exitCode = 1; }
