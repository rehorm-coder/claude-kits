// Example film, 12 seconds. Copy it, then change the words, the pictures on the screens and the places.
import { THREE, RoundedBoxGeometry, col, clamp, lerp, seg, out, inn, io, back, rnd, studio, shadow, pic, rr, card, portal, roundPlane, laptop, screenGeo, folder, phone } from './kit/sky.js';
const BLUE = '#1f5bff', INK = '#16172a';
const text = (c, s, x, y, size, color = INK, weight = 700, align = 'left') => { c.fillStyle = color; c.font = `${weight} ${size}px Manrope`; c.textAlign = align; c.letterSpacing = `${-0.03 * size}px`; c.fillText(s, x, y); };
const fill = (c, w, h, a, b) => { const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, w, h); };
const screen = (p) => new THREE.Mesh(screenGeo(), new THREE.MeshBasicMaterial({ map: p.t, color: col('#fff', 1.75) })); // UI pictures need about 1.7 to look white
const gloss = (c) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.25, clearcoat: 1 });
const ringOfClouds = (k, a, b) => { for (let i = a; i < b; i++) { const w = i * 2.39996, r = lerp(54, 140, rnd(i)); k.put(i, Math.cos(w) * r, lerp(-12, 36, rnd(i + 11)), Math.sin(w) * r, 36 * (0.6 + rnd(i + 5) * 0.8), 1, Math.floor(rnd(i + 3) * 16)); } };

export default function ({ portalRT }) {
  const IN = 7.6; // the moment the camera goes through the screen
  return {
    dur: 12,
    cuts: [[0, 'laptop'], [3.2, 'music', 'left'], [5.6, 'dive', 'drop'], [IN, 'inside'], [9, 'end', 'drop']],
    titles: [
      { at: 0.3, end: 1.5, light: true, y: 0.12, lines: [['Your idea.', 190]] },
      { at: 1.6, end: 3.0, light: true, y: 0.1, lines: [['Now it', 120], ['flies.', 220]] },
      { at: 3.4, end: 5.4, y: 0.11, lines: [['*Music*', 220], ['made of code.', 110]] },
      { at: 5.8, end: 7.2, light: true, y: 0.12, lines: [['Look inside.', 160]] },
      { at: 9.2, end: 13, y: 0.1, lines: [['Say your idea.', 130], ['Get an _ad._', 220]] },
    ],
    places: {
      laptop: { world: 'day', build({ add, clouds }) {
        const p = pic(1300, 820), L = add(laptop(screen(p))), say = [['Is this real?', 0], ["It's only code.", 1], ['No way.', 0]];
        const bubbles = say.map(([s, me]) => { const w = 150 + s.length * 62, q = pic(w, 230, (c) => { fill(c, w, 230, me ? '#2f7bff' : '#fff', me ? '#1748ff' : '#f3f5ff'); text(c, s, w / 2, 154, 112, me ? '#fff' : INK, 700, 'center'); }); return add(card(q.t, w / 125, 1.84, { r: 0.85, depth: 0.35, edge: me ? '#1748ff' : '#ffffff', k: me ? 1.3 : 1.7 })); });
        clouds.sea(0, 130, { y: -34, r: 255, s: 58 }); ringOfClouds(clouds, 130, 220);
        return { update(t, first) { L.open(back(seg(t, 0.4, 1.2))); L.position.y = Math.sin(t * 1.6) * 0.25; if (first) p.redo((c, w, h) => { fill(c, w, h, '#7db4ff', '#ffd3ea'); c.fillStyle = '#fff'; rr(c, 170, 120, 960, 580, 40); c.fill(); text(c, 'Messages', 230, 230, 76, INK, 800); }); bubbles.forEach((m, i) => { const a = 1.5 + i * 0.25, q = out(seg(t, a, a + 0.8)), me = say[i][1]; m.visible = q > 0; m.scale.setScalar(Math.max(0.001, 0.3 + 0.7 * q)); m.position.set(lerp(0, me ? 1.8 : -1.8, q), lerp(5, 9.4 - i * 2.5, q), lerp(-4.4, 5 + t * 0.6, q)); m.rotation.set((1 - q) * 1.2, (me ? -0.16 : 0.16) * q, Math.sin(t * 1.5 + i) * 0.03); }); },
          keys: [[0, [-16, 3, 34], [0, 2, 0], -0.12], [1.1, [-7, 6, 26], [0, 5.4, 0], -0.03], [2.2, [3, 5, 29], [0, 7, 0], 0.02], [3.5, [8, 5, 30], [0, 7.4, 0], 0.05]] };
      } },
      music: { world: 'room', tint: ['#ffe6f3', '#ffe9d6', '#eadfff'], build({ add }) {
        const art = (c, w, h) => { fill(c, w, h, '#ff7ab8', '#ffb35c'); c.fillStyle = '#fff'; c.beginPath(); c.arc(w / 2, h / 2, w / 5, 0, 7); c.fill(); }, p = pic(900, 1240, (c, w, h) => { fill(c, w, h, '#fff', '#f2efff'); c.save(); rr(c, 60, 60, 780, 780, 60); c.clip(); c.translate(60, 60); art(c, 780, 780); c.restore(); text(c, 'Your song', 64, 960, 92, INK, 800); c.fillStyle = BLUE; rr(c, 64, 1046, 420, 14, 7); c.fill(); }), player = add(card(p.t, 7.4, 10.2, { r: 0.7, depth: 0.4 }));
        const bars = Array.from({ length: 36 }, (_, i) => add(new THREE.Mesh(new RoundedBoxGeometry(0.7, 1, 0.7, 4, 0.2), gloss(['#ff5fa2', '#ff8f5a', '#8a5bff', BLUE][i % 4]))));
        return { update(t) { player.rotation.y = Math.sin(t * 1.3) * 0.3; player.position.y = 0.4; bars.forEach((m, i) => { const h = (1.4 + 8 * (0.5 + 0.5 * Math.sin(t * 13 + i * 0.7) * Math.sin(t * 7.3 + i * 1.9))) * out(seg(t, 3.2 + i * 0.01, 3.8 + i * 0.01)); m.position.set((i - 17.5) * 0.9, -10 + h / 2, 4); m.scale.y = Math.max(h, 0.01); }); },
          keys: [[2.9, [-15, 5, 16], [0, 0, 0], 0.1], [3.8, [-5, 1, 27], [0, 2, 0], -0.02], [5.2, [6, 2, 28], [0, 2, 0], -0.04], [5.9, [10, 4, 16], [0, 0, 0], -0.1]] };
      } },
      dive: { world: 'gold', build({ add, clouds }) { // the screen is a real window into the place "inside"
        add(laptop(portal(screenGeo(), portalRT))); clouds.sea(0, 130, { y: -33, r: 260, s: 58 }); ringOfClouds(clouds, 130, 220);
        return { inner: 'inside', keys: [[5.3, [-22, 10, 30], [0, 3, 0], -0.16], [6.4, [-8, 7, 25], [0, 5.6, -4], -0.04], [IN - 0.3, [0, 5, 9], [0, 5, -20], 0], [IN, [0, 5, -4.51], [0, 5, -30], 0]] };
      } },
      inside: { world: 'room', tint: ['#eaf0ff', '#ffe6f3', '#e0e6ff'], build({ add }) { // everything here must stay behind z = -4.63
        const tex = [['#1f5bff', '#7fb2ff'], ['#ff5fa2', '#ffc08a'], ['#7a4dff', '#e5a4ff'], ['#12b5a5', '#b6f3c8']].map((g, j) => pic(640, 400, (c, w, h) => { fill(c, w, h, ...g); c.fillStyle = '#fff'; if (j % 2) for (let i = 0; i < 6; i++) { rr(c, 60 + i * 90, 330 - i * 42, 56, 20 + i * 42, 16); c.fill(); } else for (let i = 0; i < 3; i++) { rr(c, 50 + (i % 2) * 150, 50 + i * 108, 390, 82, 40); c.fill(); } })), cards = Array.from({ length: 50 }, (_, i) => { const m = add(card(tex[i % 4].t, 8, 5, { r: 0.55, depth: 0.3 })); m.a = i * 1.257 + Math.floor(i / 5) * 0.4; m.position.z = -11 - i * 2; return m; });
        return { update(t) { cards.forEach((m) => { const a = m.a + t * 0.9; m.position.x = Math.cos(a) * 8.6; m.position.y = 5 + Math.sin(a) * 10.7; m.rotation.set(0, -Math.cos(a) * 0.75, 0); }); }, keys: [[IN, [0, 5, -4.51], [0, 5, -30], 0], [8.4, [0, 5, -50], [0, 5, -100], 0.5, 64], [9.3, [0, 5, -92], [0, 5, -140], 0.1]] };
      } },
      end: { world: 'room', build({ add }) {
        const f = add(folder(BLUE, 'STUDIO')), s = add(shadow(26, 18, 0.45)); s.position.y = -7;
        return { update(t) { f.set(back(seg(t, 9.6, 10.2))); f.rotation.y = -0.5 + (t - 9) * 0.3; f.position.y = -1 + Math.sin(t * 2) * 0.2; }, keys: [[8.7, [-8, -2, 13], [0, 0, 0], 0.12], [9.8, [2, 1, 25], [0, 2.4, 0], -0.02], [12.1, [5, 2, 29], [0, 2.8, 0], -0.02]] };
      } },
    },
  };
}
