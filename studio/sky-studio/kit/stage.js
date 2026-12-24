// Stage: renderer, motion blur, color, transitions and titles. The film only describes places, camera keys and cuts.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { TexturePass } from 'three/addons/postprocessing/TexturePass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { bake, sky, skyEnv, roomEnv, studio, path, titles, seg, io, inn, out } from './sky.js';

const VS = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', HALF = { type: THREE.HalfFloatType };

// film(S) returns { dur, places: { name: { world, build } }, cuts: [[time, name, transition]], titles: [{ at, end, lines, light, y }] }
export async function start(film) {
  const q = new URLSearchParams(location.search), wide = q.has('wide'), W = wide ? 1920 : 1080, H = wide ? 1080 : 1920, RENDER = q.has('render');
  await Promise.all(['800 40px Manrope', '700 40px Manrope', "italic 400 40px 'Instrument Serif'", "800 40px 'JetBrains Mono'"].map((f) => document.fonts.load(f)));
  const renderer = new THREE.WebGLRenderer({ preserveDrawingBuffer: true, powerPreference: 'high-performance' }); renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.LinearSRGBColorSpace; document.body.append(renderer.domElement);
  bake(renderer, 768); const env = {}, envOf = (w) => (env[w] ||= w === 'room' || w === 'night' ? roomEnv(renderer) : skyEnv(renderer, w)), portalRT = new THREE.WebGLRenderTarget(W, H, { ...HALF, samples: 4 });
  const F = await film({ W, H, wide, portalRT, renderer }), ST = {};
  for (const [name, p] of Object.entries(F.places)) {
    const s = new THREE.Scene(), w = p.world || 'day', isSky = w !== 'room' && w !== 'night'; s.environment = envOf(w); s.environmentIntensity = w === 'night' ? 0.45 : 1; const add = (...o) => { s.add(...o); return o[0]; }, sun = add(new THREE.DirectionalLight('#ffffff', 2.2)); sun.position.set(5, 9, 7); let clouds = null, mist = null;
    if (isSky) { clouds = add(sky(p.clouds || 220, w)); sun.position.copy(clouds.u.dir.value); sun.color.set(w === 'day' ? '#fff6e6' : '#ffc890'); const f = add(new THREE.DirectionalLight('#dfe8ff', 1.4)); f.position.set(2, 5, 10); }
    else if (w === 'room') mist = add(studio(p.tint)); else s.background = new THREE.Color('#000414');
    const r = await p.build({ add, clouds, scene: s }); if (!r?.keys) throw new Error('Place ' + name + ' must return { keys: [...], update(t, first) }'); ST[name] = { s, clouds, mist, at: path(r.keys), up: r.update || (() => {}), inner: r.inner, bloom: p.bloom ?? (isSky ? 0.015 : w === 'night' ? 0.1 : 0) };
  }
  // titles: every word gets its own moment, spread from at to the end of the line (or give times: [..] taken from a voice transcript)
  const words = [], TL = (F.titles || []).map((t) => { const i = words.length, n = t.lines.map((l) => l[0]).join(' ').split(' ').length, step = Math.min(0.22, ((t.end - t.at) * 0.55) / n); for (let j = 0; j < n; j++) words.push({ s: t.times?.[j] ?? t.at + j * step }); return { ...t, i }; }), HU = titles(W, H, words, TL);
  const cams = [0, 1].map(() => new THREE.PerspectiveCamera(50, W / H, 0.05, 2000));
  const look = (name, t, first, c) => { const s = ST[name], k = s.at(t); c.position.copy(k.p); c.up.set(0, 1, 0); c.lookAt(k.q); c.rotateZ(k.r); c.rotateX(Math.sin(t * 1.9) * 0.005); c.rotateY(Math.cos(t * 1.4) * 0.005); c.fov = wide ? k.v * 0.86 : k.v; if (wide) c.setViewOffset(W, H, -0.17 * W, 0.05 * H, W, H); c.updateProjectionMatrix(); c.updateMatrixWorld(true); const go = (p) => { p.up(t, first); if (p.mist) p.mist.material.uniforms.t.value = t; if (p.clouds) p.clouds.sort(c); }; go(s); if (s.inner) { const n = ST[s.inner]; go(n); renderer.setRenderTarget(portalRT); renderer.clear(); renderer.render(n.s, c); } return { scene: s.s, camera: c, bloom: s.bloom }; };
  const mk = (o) => new THREE.WebGLRenderTarget(W, H, { ...HALF, ...o }), A = mk({ samples: 4 }), B = mk({ samples: 4 }), M = mk(), acc = mk({ type: THREE.FloatType, depthBuffer: false }); for (const x of [A, B]) x.texture.wrapS = x.texture.wrapT = THREE.MirroredRepeatWrapping;
  const add = new FullScreenQuad(new THREE.ShaderMaterial({ uniforms: { t: { value: null }, k: { value: 1 } }, vertexShader: VS, fragmentShader: 'varying vec2 u;uniform sampler2D t;uniform float k;void main(){gl_FragColor=vec4(min(texture2D(t,u).rgb,vec3(24.))*k,1.);}', blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, depthTest: false, depthWrite: false }));
  const mu = { A: { value: A.texture }, B: { value: B.texture }, mode: { value: 0 }, k: { value: 0 }, asp: { value: W / H } }, mix = new FullScreenQuad(new THREE.ShaderMaterial({ uniforms: mu, depthTest: false, depthWrite: false, vertexShader: VS, fragmentShader: `varying vec2 u;uniform sampler2D A,B;uniform int mode;uniform float k,asp;void main(){vec3 o;if(mode==0){float e=k*k*k*.35+k*k*(3.-2.*k)*.65,R=e*1.25;vec2 q=vec2((u.x-.5)*asp,u.y-.5);float s=length(q)-R;float w=smoothstep(.0015,-.0015,s)*smoothstep(0.,.06,k);vec2 a=q/(1.+e*.6),b=q/(1.+.25*pow(1.-k,3.));o=mix(texture2D(A,vec2(a.x/asp,a.y)+.5).rgb,texture2D(B,vec2(b.x/asp,b.y)+.5).rgb,w);o+=vec3(.35,.75,1.9)*sin(k*3.14159)*.9*(exp(-abs(s)*160.)*1.4+exp(-abs(s)*22.)*.3);}
else{float z=k*k*(3.-2.*k);vec2 d=mode==1?vec2(1.,0.):vec2(0.,1.);vec2 t=(u-.5)*(1.+.22*sin(3.14159*z))+.5;float w=smoothstep(.09,-.09,dot(t-.5,d)+.5-z);o=mix(texture2D(A,t-d*z).rgb,texture2D(B,t-d*(z-1.)).rgb,1.-w);o=mix(texture2D(A,t-d*z).rgb,texture2D(B,t-d*(z-1.)).rgb,w);}gl_FragColor=vec4(o,1.);}` }));
  const comp = new EffectComposer(renderer, mk()); comp.addPass(new TexturePass(acc.texture)); const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0, 0.5, 1.5); comp.addPass(bloom); const grade = new ShaderPass({ uniforms: { tDiffuse: { value: null } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 u;uniform sampler2D tDiffuse;vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}void main(){vec2 d=u-.5;vec3 c=texture2D(tDiffuse,u).rgb*1.1*(1.-.1*smoothstep(.1,.75,length(d)));c=pow(aces(c*.82),vec3(1./2.2));c=clamp(mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.2),0.,1.);gl_FragColor=vec4(c,1.);}` }); comp.addPass(grade);
  const KIND = { drop: 0, left: 1, up: 2 }, hw = 0.17, cuts = F.cuts;
  const draw = (t0, sub) => { renderer.setRenderTarget(acc); renderer.setClearColor(0, 1); renderer.clear(); HU.upd(t0); let g = 0;
    for (let i = 0; i < sub; i++) { const t = Math.max(0, t0 + (sub > 1 ? ((i / sub - 0.5) * 0.5) / 30 : 0)), first = i === 0; let n = 0; while (n < cuts.length - 1 && t >= cuts[n + 1][0]) n++; const near = cuts[n + 1]?.[2] && cuts[n + 1][0] - t < hw ? n + 1 : cuts[n][2] && t - cuts[n][0] < hw ? n : 0; let src = A;
      const put = (name, rt, c) => { const s = look(name, t, first, c); renderer.setRenderTarget(rt); renderer.clear(); renderer.render(s.scene, s.camera); return s.bloom; };
      if (near) { const [c, name, kind] = cuts[near]; g = Math.max(put(cuts[near - 1][1], A, cams[0]) * 0.5, put(name, B, cams[1]) * 0.5); mu.mode.value = KIND[kind] ?? 0; mu.k.value = seg(t, c - hw, c + hw); renderer.setRenderTarget(M); mix.render(renderer); src = M; } else g = put(cuts[n][1], A, cams[0]);
      add.material.uniforms.t.value = src.texture; add.material.uniforms.k.value = 1 / sub; add.material.blending = i ? THREE.CustomBlending : THREE.NoBlending; renderer.autoClear = false; renderer.setRenderTarget(acc); add.render(renderer); renderer.autoClear = true; }
    bloom.strength = g; comp.render(); renderer.setRenderTarget(null); renderer.autoClear = false; renderer.render(HU.scene, HU.camera); renderer.autoClear = true; };
  window.DURATION = F.dur; window.renderAt = (t, sub = 8) => draw(t, sub);
  if (!RENDER) { const t0 = performance.now(); (function loop() { draw(((performance.now() - t0) / 1000) % F.dur, 1); requestAnimationFrame(loop); })(); }
}
