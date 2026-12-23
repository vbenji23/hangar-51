// Hangar 51 — rendu 3D réaliste (three.js) : campus à visiter, façades et décors des salles.
// Source du paquet js/h3d.min.js (construit avec scripts/build-3d.sh).
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Sky } from 'three/examples/jsm/objects/Sky.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EXRLoader } from 'three/examples/jsm/loaders/EXRLoader.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import hdrVille from '@pmndrs/assets/hdri/city.exr.js';
import hdrNuit from '@pmndrs/assets/hdri/night.exr.js';
import hdrLabo from '@pmndrs/assets/hdri/lab.exr.js';

/* H : objet global du hangar, défini dans js/core.js */
const webgl = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } })();
const nuit = () => H.theme?.mode?.() !== 'jour';
const mobile = () => innerWidth < 700;
const rnd = seed => { let s = 2166136261; for (const c of String(seed)) s = Math.imul(s ^ c.charCodeAt(0), 16777619) >>> 0; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); };

/* ---------------------------------------------------------------- textures procédurales */
const TX = new Map();
const tex = (key, w, h, draw, { rep = [1, 1], srgb = true } = {}) => {
  const k = key + '|' + rep.join('x');
  if (TX.has(k)) return TX.get(k);
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); t.anisotropy = 8; TX.set(k, t); return t;
};
// carte de normales calculée à partir d'une carte de hauteur dessinée sur un canvas
const normale = (key, w, h, draw, { rep = [1, 1], force = 2 } = {}) => {
  const k = 'n-' + key + '|' + rep.join('x'); if (TX.has(k)) return TX.get(k);
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h);
  const src = g.getImageData(0, 0, w, h).data, out = g.createImageData(w, h), o = out.data, H2 = (x, y) => src[(((y + h) % h) * w + ((x + w) % w)) * 4] / 255;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const dx = (H2(x - 1, y) - H2(x + 1, y)) * force, dy = (H2(x, y - 1) - H2(x, y + 1)) * force, l = Math.hypot(dx, dy, 1), i = (y * w + x) * 4; o[i] = (dx / l * .5 + .5) * 255; o[i + 1] = (-dy / l * .5 + .5) * 255; o[i + 2] = (1 / l * .5 + .5) * 255; o[i + 3] = 255; }
  g.putImageData(out, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); t.anisotropy = 8; TX.set(k, t); return t;
};
const grain = (g, w, h, r, amp, n, taille = 2) => { for (let i = 0; i < n; i++) { const v = (r() - .5) * amp; g.fillStyle = v > 0 ? `rgba(255,255,255,${v})` : `rgba(0,0,0,${-v})`; const s = 1 + r() * taille; g.fillRect(r() * w, r() * h, s, s); } };
const T = {
  herbe: rep => tex('herbe', 512, 512, (g, w, h) => { const r = rnd('h'); g.fillStyle = '#5b7438'; g.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { g.strokeStyle = `hsl(${80 + r() * 22},${30 + r() * 22}%,${25 + r() * 20}%)`; g.lineWidth = 1; const x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - .5) * 3, y - 2 - r() * 5); g.stroke(); } grain(g, w, h, r, .08, 3000, 6); }, { rep }),
  asphalte: rep => tex('asph', 512, 512, (g, w, h) => { const r = rnd('a'); g.fillStyle = '#3b3e43'; g.fillRect(0, 0, w, h); grain(g, w, h, r, .22, 26000, 1.5); for (let i = 0; i < 6; i++) { g.fillStyle = `rgba(0,0,0,${.05 + r() * .06})`; g.beginPath(); g.ellipse(r() * w, r() * h, 20 + r() * 60, 10 + r() * 30, r() * 3, 0, 7); g.fill(); } }, { rep }),
  route: rep => tex('route', 256, 512, (g, w, h) => { const r = rnd('r'); g.fillStyle = '#383b40'; g.fillRect(0, 0, w, h); grain(g, w, h, r, .2, 14000, 1.5); g.fillStyle = '#e9e4d4'; for (let y = 0; y < h; y += 128) g.fillRect(w / 2 - 3, y + 20, 6, 70); g.fillStyle = '#d9d4c6'; g.fillRect(8, 0, 4, h); g.fillRect(w - 12, 0, 4, h); }, { rep }),
  trottoir: rep => tex('trot', 256, 256, (g, w, h) => { const r = rnd('t'); g.fillStyle = '#a9a59d'; g.fillRect(0, 0, w, h); grain(g, w, h, r, .14, 7000); g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 2; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.stroke(); } }, { rep }),
  beton: (rep, teinte = '#b8b4ab') => tex('beton' + teinte, 512, 512, (g, w, h) => { const r = rnd('b' + teinte); g.fillStyle = teinte; g.fillRect(0, 0, w, h); grain(g, w, h, r, .16, 16000, 2); for (let i = 0; i < 10; i++) { const x = r() * w; const gr = g.createLinearGradient(x, 0, x, h); gr.addColorStop(0, 'rgba(0,0,0,.08)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x, 0, 8 + r() * 20, h * r()); } g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 2; for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(0, i * 128); g.lineTo(w, i * 128); g.stroke(); g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, h); g.stroke(); } }, { rep }),
  tole: (rep, teinte = '#8d969e') => tex('tole' + teinte, 256, 256, (g, w, h) => { const r = rnd('to'); for (let x = 0; x < w; x++) { const v = Math.sin(x / w * Math.PI * 16); g.fillStyle = `rgba(${v > 0 ? 255 : 0},${v > 0 ? 255 : 0},${v > 0 ? 255 : 0},${Math.abs(v) * .16})`; } g.fillStyle = teinte; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x++) { const v = Math.sin(x / w * Math.PI * 32); g.fillStyle = v > 0 ? `rgba(255,255,255,${v * .18})` : `rgba(0,0,0,${-v * .25})`; g.fillRect(x, 0, 1, h); } grain(g, w, h, r, .1, 3000); for (let i = 0; i < 5; i++) { g.fillStyle = `rgba(90,60,30,${r() * .08})`; g.fillRect(r() * w, r() * h, 30, 80); } }, { rep }),
  gravier: rep => tex('grav', 256, 256, (g, w, h) => { const r = rnd('g'); g.fillStyle = '#6b6862'; g.fillRect(0, 0, w, h); grain(g, w, h, r, .3, 9000, 2.5); }, { rep }),
  brique: rep => tex('briq', 512, 512, (g, w, h) => { const r = rnd('br'); g.fillStyle = '#8b8378'; g.fillRect(0, 0, w, h); const bw = 64, bh = 24; for (let y = 0; y < h; y += bh) for (let x = -(y / bh % 2) * bw / 2; x < w; x += bw) { g.fillStyle = `hsl(${12 + r() * 10},${38 + r() * 15}%,${30 + r() * 12}%)`; g.fillRect(x + 2, y + 2, bw - 4, bh - 4); } grain(g, w, h, r, .12, 8000); }, { rep }),
  bois: rep => tex('bois', 512, 512, (g, w, h) => { const r = rnd('w'); for (let y = 0; y < h; y += 64) { g.fillStyle = `hsl(${28 + r() * 8},${35 + r() * 10}%,${34 + r() * 10}%)`; g.fillRect(0, y, w, 64); for (let i = 0; i < 40; i++) { g.strokeStyle = `rgba(60,35,15,${.08 + r() * .1})`; g.beginPath(); const yy = y + r() * 64; g.moveTo(0, yy); g.bezierCurveTo(w / 3, yy + (r() - .5) * 10, w * 2 / 3, yy + (r() - .5) * 10, w, yy); g.stroke(); } g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, y, w, 2); g.fillRect((r() * w) | 0, y, 2, 64); } }, { rep }),
  sol: rep => tex('sol', 512, 512, (g, w, h) => { const r = rnd('s'); g.fillStyle = '#6f747a'; g.fillRect(0, 0, w, h); grain(g, w, h, r, .08, 9000, 3); g.strokeStyle = 'rgba(0,0,0,.22)'; g.lineWidth = 2; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(0, i * 128); g.lineTo(w, i * 128); g.stroke(); g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, h); g.stroke(); } }, { rep }),
};
// façade avec fenêtres : renvoie la texture de couleur et celle des fenêtres allumées
const facadeTex = (fond, cols, rows, n, seed, vitre = false) => {
  const w = Math.min(1024, cols * 96), h = Math.min(1024, rows * 128), r0 = rnd(seed), allume = Array.from({ length: cols * rows }, () => r0() < .4);
  const k = `fac-${fond}-${cols}-${rows}-${seed}-${vitre}`;
  const map = tex(k, w, h, (g) => {
    const r = rnd(seed + 'm'); const cw = w / cols, ch = h / rows;
    if (vitre) { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5d7489'); gr.addColorStop(.5, '#9fb4c4'); gr.addColorStop(1, '#3c4d5d'); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let i = 0; i < cols; i++) { g.fillStyle = 'rgba(255,255,255,.06)'; g.fillRect(i * cw + cw * .1, 0, cw * .25, h); } g.fillStyle = '#2b3138'; for (let i = 0; i <= cols; i++) g.fillRect(i * cw - 2, 0, 4, h); for (let j = 0; j <= rows; j++) g.fillRect(0, j * ch - 3, w, 6); return; }
    g.fillStyle = fond; g.fillRect(0, 0, w, h); grain(g, w, h, r, .12, w * h / 40, 2);
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const x = i * cw + cw * .18, y = j * ch + ch * .22, ww = cw * .64, hh = ch * .55;
      g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x - 3, y - 3, ww + 6, hh + 8);
      const gr = g.createLinearGradient(x, y, x + ww, y + hh); gr.addColorStop(0, '#7f97ab'); gr.addColorStop(.45, '#b7c8d4'); gr.addColorStop(1, '#43566a'); g.fillStyle = gr; g.fillRect(x, y, ww, hh);
      g.fillStyle = 'rgba(30,35,40,.85)'; g.fillRect(x + ww / 2 - 1.5, y, 3, hh); g.fillStyle = 'rgba(230,230,225,.9)'; g.fillRect(x - 3, y + hh + 2, ww + 6, 4);
      const reflet = g.createLinearGradient(x, y, x + ww * .6, y + hh); reflet.addColorStop(0, 'rgba(255,255,255,.22)'); reflet.addColorStop(.35, 'rgba(255,255,255,0)'); g.fillStyle = reflet; g.fillRect(x, y, ww, hh);
      const st = r(); if (st < .35) { const bas = hh * (.25 + r() * .6); g.fillStyle = '#d9d6cf'; g.fillRect(x, y, ww, bas); g.fillStyle = 'rgba(0,0,0,.12)'; for (let k = 3; k < bas; k += 4) g.fillRect(x, y + k, ww, 1); } else if (st < .5) { g.fillStyle = 'rgba(240,236,228,.75)'; g.fillRect(x, y, ww * .22, hh); g.fillRect(x + ww * .78, y, ww * .22, hh); }
      g.strokeStyle = 'rgba(55,60,66,.9)'; g.lineWidth = 2.5; g.strokeRect(x, y, ww, hh);
    }
    for (let j = 1; j < rows; j++) { g.fillStyle = 'rgba(0,0,0,.09)'; g.fillRect(0, j * ch - 3, w, 6); g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(0, j * ch + 3, w, 2); }
    const sale = g.createLinearGradient(0, h * .7, 0, h); sale.addColorStop(0, 'rgba(0,0,0,0)'); sale.addColorStop(1, 'rgba(40,35,30,.18)'); g.fillStyle = sale; g.fillRect(0, 0, w, h);
  });
  const rects = (g, cb) => { const cw = w / cols, ch = h / rows; for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) cb(i * cw + cw * .18, j * ch + ch * .22, cw * .64, ch * .55, cw, ch, i, j); };
  const nrm = normale(k, w, h, (g) => { if (vitre) { const cw = w / cols, ch = h / rows; g.fillStyle = '#707070'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; for (let i = 0; i <= cols; i++) g.fillRect(i * cw - 3, 0, 6, h); for (let j = 0; j <= rows; j++) g.fillRect(0, j * ch - 4, w, 8); return; } g.fillStyle = '#c8c8c8'; g.fillRect(0, 0, w, h); grain(g, w, h, rnd(seed + 'n'), .25, w * h / 30, 2); rects(g, (x, y, ww, hh) => { g.fillStyle = '#e6e6e6'; g.fillRect(x - 5, y - 5, ww + 10, hh + 12); g.fillStyle = '#303030'; g.fillRect(x, y, ww, hh); g.fillStyle = '#6a6a6a'; g.fillRect(x + ww / 2 - 2, y, 4, hh); g.fillStyle = '#ffffff'; g.fillRect(x - 6, y + hh + 2, ww + 12, 6); }); }, { force: 3 });
  const rough = tex(k + '-r', w, h, (g) => { if (vitre) { const cw = w / cols, ch = h / rows; g.fillStyle = '#141414'; g.fillRect(0, 0, w, h); g.fillStyle = '#8a8a8a'; for (let i = 0; i <= cols; i++) g.fillRect(i * cw - 3, 0, 6, h); for (let j = 0; j <= rows; j++) g.fillRect(0, j * ch - 4, w, 8); return; } g.fillStyle = '#e8e8e8'; g.fillRect(0, 0, w, h); rects(g, (x, y, ww, hh) => { g.fillStyle = '#9a9a9a'; g.fillRect(x - 3, y - 3, ww + 6, hh + 8); g.fillStyle = '#1a1a1a'; g.fillRect(x, y, ww, hh); }); }, { srgb: false });
  const em = tex(k + '-e', w, h, (g) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); const cw = w / cols, ch = h / rows; const r = rnd(seed + 'e'); for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { if (!allume[j * cols + i]) continue; const x = i * cw + cw * (vitre ? .05 : .18), y = j * ch + ch * (vitre ? .1 : .22), ww = cw * (vitre ? .9 : .64), hh = ch * (vitre ? .8 : .55); g.fillStyle = `hsl(${32 + r() * 20},${60 + r() * 30}%,${55 + r() * 20}%)`; g.fillRect(x, y, ww, hh); } });
  return { map, em, nrm, rough };
};
const texte = (txt, col, w = 512, h = 112) => tex(`txt-${txt}-${col}`, w, h, (g) => { g.fillStyle = '#1b1f24'; g.fillRect(0, 0, w, h); g.fillStyle = col; g.fillRect(0, 0, 18, h); g.fillStyle = '#f4f1ea'; let fs = 52; g.font = `600 ${fs}px Inter, system-ui, sans-serif`; while (g.measureText(txt).width > w - 60 && fs > 20) { fs -= 2; g.font = `600 ${fs}px Inter, system-ui, sans-serif`; } g.textBaseline = 'middle'; g.fillText(txt, 40, h / 2 + 2); });
const ecran = (seed, teinte = '#38bdf8') => tex('ecr' + seed + teinte, 512, 288, (g, w, h) => {
  const r = rnd(seed); g.fillStyle = '#0a0f16'; g.fillRect(0, 0, w, h); g.fillStyle = '#131b26'; g.fillRect(0, 0, w, 26); g.fillStyle = teinte; g.fillRect(10, 9, 60, 8); g.fillStyle = '#5b6b7d'; g.fillRect(80, 9, 40, 8);
  const k = Math.floor(r() * 3);
  if (k === 0) { g.strokeStyle = teinte; g.lineWidth = 3; g.beginPath(); for (let x = 0; x < w - 20; x += 8) { const y = 160 + Math.sin(x / 40 + r()) * 40 + (r() - .5) * 30; x ? g.lineTo(x + 10, y) : g.moveTo(10, y); } g.stroke(); g.strokeStyle = '#f59e0b'; g.lineWidth = 2; g.beginPath(); for (let x = 0; x < w - 20; x += 8) { const y = 210 + Math.cos(x / 30) * 20 + (r() - .5) * 20; x ? g.lineTo(x + 10, y) : g.moveTo(10, y); } g.stroke(); }
  else if (k === 1) { for (let i = 0; i < 14; i++) { const hh = 30 + r() * 180; g.fillStyle = i % 4 ? teinte : '#f87171'; g.fillRect(16 + i * 34, h - 20 - hh, 24, hh); } }
  else { g.font = '15px monospace'; for (let j = 0; j < 14; j++) { g.fillStyle = ['#34d399', '#93c5fd', '#e5e7eb', '#fbbf24'][Math.floor(r() * 4)]; g.fillText('> ' + Array.from({ length: 8 + Math.floor(r() * 30) }, () => 'abcdef0123456789 '[Math.floor(r() * 17)]).join(''), 12, 48 + j * 17); } }
});

/* ---------------------------------------------------------------- matériaux */
const N = {
  beton: (rep = [1, 1]) => normale('beton', 512, 512, (g, w, h) => { g.fillStyle = '#b0b0b0'; g.fillRect(0, 0, w, h); grain(g, w, h, rnd('nb'), .5, 30000, 2.5); g.fillStyle = '#404040'; for (let i = 1; i < 4; i++) { g.fillRect(0, i * 128 - 2, w, 4); g.fillRect(i * 128 - 2, 0, 4, h); } }, { rep, force: 2.5 }),
  herbe: rep => normale('herbe', 256, 256, (g, w, h) => { g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); grain(g, w, h, rnd('nh'), .9, 20000, 2); }, { rep, force: 4 }),
  asph: rep => normale('asph', 256, 256, (g, w, h) => { g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); grain(g, w, h, rnd('na'), .9, 24000, 1.5); }, { rep, force: 3 }),
};
const MAT = new Map();
const mat = (k, f) => { if (!MAT.has(k)) MAT.set(k, f()); return MAT.get(k); };
const std = (o) => new THREE.MeshStandardMaterial(o);
const M = {
  beton: (t = '#b8b4ab') => mat('beton' + t, () => std({ map: T.beton([1, 1], t), normalMap: N.beton(), roughness: .92 })),
  toit: () => mat('toit', () => std({ map: T.gravier([3, 3]), roughness: 1 })),
  tole: (t = '#8d969e') => mat('tole' + t, () => std({ map: T.tole([4, 1], t), normalMap: normale('tole', 256, 64, (g, w, h) => { for (let x = 0; x < w; x++) { const v = (Math.sin(x / w * Math.PI * 32) * .5 + .5) * 255 | 0; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x, 0, 1, h); } }, { rep: [4, 1], force: 6 }), metalness: .6, roughness: .42 })),
  metal: (c = '#9aa3ab', ro = .35) => mat('met' + c + ro, () => std({ color: c, metalness: .8, roughness: ro })),
  noir: () => mat('noir', () => std({ color: '#1d2126', metalness: .5, roughness: .45 })),
  vitre: () => mat('vitre', () => std({ color: '#5b7487', metalness: .9, roughness: .08 })),
  verre: () => mat('verre', () => new THREE.MeshPhysicalMaterial({ color: '#d8eef2', metalness: 0, roughness: .05, transmission: .85, transparent: true, opacity: .55, thickness: .2 })),
  peint: (c, ro = .6) => mat('p' + c + ro, () => std({ color: c, roughness: ro })),
  lum: (c, i = 2) => mat('l' + c + i, () => std({ color: c, emissive: c, emissiveIntensity: i })),
};
const box = (w, h, d, m, x = 0, y = 0, z = 0, ombre = true) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = ombre; o.receiveShadow = true; return o; };
const cyl = (rt, rb, h, m, seg = 24, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };

// un volume de bâtiment avec fenêtres sur les quatre faces
const volume = (w, h, d, { fond = '#c9c4ba', etages = 3, vitre = false, seed = 'v', toit = true, sans = false } = {}) => {
  const n = nuit(), cols = Math.max(2, Math.round(w / 2.6)), colsC = Math.max(2, Math.round(d / 2.6));
  const face = (c) => { if (sans) return M.beton(fond); const f = facadeTex(fond, c, etages, n, seed + c, vitre); return std({ map: f.map, normalMap: f.nrm, normalScale: new THREE.Vector2(1.3, 1.3), roughnessMap: f.rough, roughness: 1, emissive: '#ffd9a0', emissiveMap: f.em, emissiveIntensity: n ? .75 : 0, metalness: vitre ? .55 : .05 }); };
  const fF = face(cols), fC = face(colsC);
  const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [fC, fC, toit ? M.toit() : M.beton(fond), M.beton(fond), fF, fF]);
  o.position.y = h / 2; o.castShadow = o.receiveShadow = true;
  const g = new THREE.Group(); g.add(o);
  if (toit) { const ep = .25; [[w + ep, .5, ep, 0, h + .25, d / 2], [w + ep, .5, ep, 0, h + .25, -d / 2], [ep, .5, d, w / 2, h + .25, 0], [ep, .5, d, -w / 2, h + .25, 0]].forEach(([a, b, c, x, y, z]) => g.add(box(a, b, c, M.beton('#9e9a92'), x, y, z))); }
  return g;
};
const clim = (g, w, d, h, r) => { for (let i = 0; i < 2 + Math.floor(r() * 3); i++) { const u = box(1.4, .9, 1.2, M.metal('#c3c8cc', .5), (r() - .5) * (w - 3), h + .45, (r() - .5) * (d - 3)); g.add(u); g.add(cyl(.45, .45, .12, M.noir(), 20, u.position.x, h + .95, u.position.z)); } };
const solaire = (g, w, d, h, r) => { const m = mat('pv', () => std({ map: tex('pv', 128, 128, (c, W, H2) => { c.fillStyle = '#16243a'; c.fillRect(0, 0, W, H2); c.strokeStyle = '#6f7f95'; c.lineWidth = 2; for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(i * 32, 0); c.lineTo(i * 32, H2); c.stroke(); c.beginPath(); c.moveTo(0, i * 32); c.lineTo(W, i * 32); c.stroke(); } }), metalness: .6, roughness: .2 })); const n = 2 + Math.floor(r() * 3); for (let i = 0; i < n; i++) { const p = box(2.4, .08, 1.4, m, -w / 2 + 2 + i * 2.7, h + .9, -d / 2 + 2); p.rotation.x = -.45; g.add(p); g.add(box(.08, .7, .08, M.metal('#888'), p.position.x, h + .4, p.position.z + .4)); } };
const banc = () => { const g = new THREE.Group(), bois = std({ map: T.bois([1, 1]), roughness: .7 }); g.add(box(2, .1, .5, bois, 0, .5, 0)); g.add(box(2, .5, .08, bois, 0, .85, -.25)); [-.85, .85].forEach(x => g.add(box(.08, .5, .5, M.metal('#333'), x, .25, 0))); return g; };
const enseigne = (g, nom, col, w, y, z) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(w * .8, 9), Math.min(w * .8, 9) * 112 / 512), std({ map: texte(nom, col), emissive: '#ffffff', emissiveMap: texte(nom, col), emissiveIntensity: nuit() ? .7 : .05, roughness: .4 })); p.position.set(0, y, z + .06); g.add(p); };
const porte = (g, w, h, z, x = 0) => { g.add(box(w, h, .15, M.vitre(), x, h / 2, z + .05, false)); g.add(box(w + .6, .25, 1.4, M.metal('#6b7178', .4), x, h + .2, z + .6)); };
const antenne = (g, x, y, z, haut = 5) => { g.add(cyl(.06, .1, haut, M.metal('#cfd4d8'), 8, x, y + haut / 2, z)); g.add(box(.25, .25, .25, M.lum(nuit() ? '#ff3b30' : '#c0392b', nuit() ? 4 : .5), x, y + haut, z)); };
const parabole = (g, x, y, z, r = 1) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 12, 0, Math.PI * 2, 0, Math.PI / 3), M.metal('#e5e7ea', .4)); m.material.side = THREE.DoubleSide; m.rotation.x = -Math.PI / 2.6; m.position.set(x, y + r * .8, z); m.castShadow = true; g.add(m); g.add(cyl(.08, .08, r, M.metal(), 8, x, y + r * .4, z)); };
const arbre = (r) => { const g = new THREE.Group(), h = 2 + r() * 1.5; g.add(cyl(.18, .28, h, M.peint('#5a4330', .95), 8, 0, h / 2, 0)); const feu = M.peint(['#3f6b2a', '#4a7a30', '#365c25', '#557f35'][Math.floor(r() * 4)], .95); for (let i = 0; i < 3; i++) { const geo = new THREE.SphereGeometry(1.2 + r() * .7, 18, 12); const p = geo.attributes.position, ph = r() * 9; for (let k = 0; k < p.count; k++) { const x = p.getX(k), y = p.getY(k), z = p.getZ(k), f = 1 + .14 * Math.sin(x * 2.3 + ph) * Math.cos(z * 2.1 + y * 1.7 + ph); p.setXYZ(k, x * f, y * f * .88, z * f); } geo.computeVertexNormals(); const m = new THREE.Mesh(geo, feu); m.position.set((r() - .5) * 1.4, h + .8 + r() * 1.2, (r() - .5) * 1.4); m.castShadow = m.receiveShadow = true; g.add(m); } return g; };
const buisson = (r) => { const g = new THREE.Group(), m = M.peint(['#2f5a24', '#3a6a2a', '#2a4f20'][Math.floor(r() * 3)], .95); for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(.5 + r() * .35, 12, 8), m); b.position.set((r() - .5) * 1.4, .35, (r() - .5) * .6); b.scale.y = .75; b.castShadow = b.receiveShadow = true; g.add(b); } return g; };
const voiture = (c, r) => { const g = new THREE.Group(), carr = std({ color: c, metalness: .6, roughness: .3 }); g.add(box(2, .6, 4.2, carr, 0, .55, 0)); g.add(box(1.7, .55, 2.2, M.vitre(), 0, 1.1, -.2)); [[-.95, 1.3], [.95, 1.3], [-.95, -1.3], [.95, -1.3]].forEach(([x, z]) => { const w = cyl(.36, .36, .28, M.noir(), 16, x, .36, z); w.rotation.z = Math.PI / 2; g.add(w); }); g.add(box(1.6, .12, .05, M.lum(nuit() ? '#fff6d8' : '#ddd', nuit() ? 3 : .2), 0, .6, 2.11, false)); g.add(box(1.6, .12, .05, M.lum('#d11', nuit() ? 3 : .6), 0, .6, -2.11, false)); return g; };
const lampadaire = () => { const g = new THREE.Group(); g.add(cyl(.07, .1, 5, M.metal('#4b5157', .5), 8, 0, 2.5, 0)); g.add(box(.12, .12, 1.4, M.metal('#4b5157', .5), 0, 5, .6)); g.add(box(.5, .15, .8, M.lum(nuit() ? '#ffe3a3' : '#e9e9e9', nuit() ? 6 : .2), 0, 4.9, 1.2, false)); return g; };
const avion = () => { const g = new THREE.Group(), b = M.peint('#eef1f4', .35); const f = cyl(.9, .9, 12, b, 24); f.rotation.x = Math.PI / 2; g.add(f); const nez = new THREE.Mesh(new THREE.SphereGeometry(.9, 24, 12), b); nez.position.z = 6; nez.scale.z = 1.8; g.add(nez); g.add(box(14, .2, 2.4, b, 0, -.2, .5)); g.add(box(.2, 2.6, 1.6, b, 0, 1.4, -5.4)); g.add(box(4.5, .15, 1.2, b, 0, .3, -5.4)); g.children.forEach(m => { m.castShadow = true; }); g.position.y = 1.6; return g; };

const voute = (r, l, k, m, fermer = true) => { const g = new THREE.Group(), geo = new THREE.CylinderGeometry(r, r, l, 40, 1, true, 0, Math.PI); geo.rotateX(Math.PI / 2); geo.rotateZ(Math.PI / 2); geo.scale(1, k, 1); const v = new THREE.Mesh(geo, m); v.castShadow = v.receiveShadow = true; m.side = THREE.DoubleSide; g.add(v); if (fermer) { const sh = new THREE.Shape(); sh.absellipse(0, 0, r, r * k, 0, Math.PI, false); sh.lineTo(-r, 0); [l / 2, -l / 2].forEach(z => { const f = new THREE.Mesh(new THREE.ShapeGeometry(sh, 24), m); f.position.z = z; f.castShadow = f.receiveShadow = true; g.add(f); }); } return g; };
/* ---------------------------------------------------------------- bâtiments par type */
const B = {
  hangar: (c, r, nom) => { const g = new THREE.Group(), w = 14, d = 12; g.add(volume(w, 3, d, { fond: '#a8adb2', etages: 1, sans: true, toit: false })); const v = voute(w / 2, d, .62, M.tole()); v.position.y = 3; g.add(v); g.add(box(7, 4.5, .2, M.tole('#6f777e'), 0, 2.25, d / 2 + .02)); [[-3.6], [3.6]].forEach(([x]) => g.add(box(.2, 4.6, .3, M.peint('#e3b505', .5), x, 2.3, d / 2 + .1))); enseigne(g, nom, c, w, 5.5, d / 2 + .2); g.userData.h = 7.5; return g; },
  aero: (c, r, nom) => { const g = B.hangar(c, r, nom); g.scale.set(1.08, 1.08, 1.08); const a = avion(); a.position.set(0, 1.6, 9); a.rotation.y = Math.PI; a.scale.setScalar(.55); g.add(a); return g; },
  labo: (c, r, nom) => { const g = new THREE.Group(); g.add(volume(13, 7, 10, { fond: '#e4e2dc', etages: 2, seed: 'labo' + nom })); g.add(box(13.1, .5, 10.1, M.peint(c, .5), 0, 3.6, 0)); clim(g, 13, 10, 7.3, r); solaire(g, 13, 10, 7, r); porte(g, 3, 2.8, 5); enseigne(g, nom, c, 13, 6.1, 5.02); g.userData.h = 8; return g; },
  tour: (c, r, nom) => { const g = new THREE.Group(); g.add(volume(8, 16, 8, { fond: '#bfc3c7', etages: 6, vitre: true, seed: 'tour' + nom })); antenne(g, 0, 16.3, 0, 7); parabole(g, 2.4, 16.3, 2, 1.2); parabole(g, -2.2, 16.3, -1.8, .9); porte(g, 2.6, 2.6, 4); enseigne(g, nom, c, 8, 3.6, 4.02); g.userData.h = 23; return g; },
  bunker: (c, r, nom) => { const g = new THREE.Group(); g.add(volume(13, 3.4, 10, { fond: '#8f8b83', etages: 1, sans: true })); [[0, 1.2, -6.2, 13, 2.6, 3, .5], [-7.4, 1.2, 0, 3, 2.6, 10, 0], [7.4, 1.2, 0, 3, 2.6, 10, 0]].forEach(([x, y, z, w, h, d]) => { const t = box(w, h, d, M.peint('#5b6b3a', .98), x, y - .6, z); t.rotation.set(x ? 0 : -.35, 0, x ? (x > 0 ? .35 : -.35) : 0); g.add(t); }); g.add(box(4, 2.8, .4, M.metal('#5e6368', .6), 0, 1.4, 5.1)); [-1, 1].forEach(k => g.add(box(.3, 2.6, .5, M.peint('#e3b505', .6), k * 2.3, 1.3, 5.2))); for (let i = 0; i < 3; i++) g.add(cyl(.3, .3, 1.2, M.metal('#7d8287'), 12, -4 + i * 4, 4, -1)); enseigne(g, nom, c, 13, 3.1, 5.4); g.userData.h = 5; return g; },
  ecole: (c, r, nom) => { const g = new THREE.Group(); const v = volume(15, 9, 10, { fond: '#9c5a45', etages: 3, seed: 'ecole' + nom }); v.children[0].material[4] = v.children[0].material[5] = std({ map: facadeTex('#8d4d3a', 6, 3, nuit(), 'ec' + nom).map, emissive: '#ffd9a0', emissiveMap: facadeTex('#8d4d3a', 6, 3, nuit(), 'ec' + nom).em, emissiveIntensity: nuit() ? 1.4 : 0, roughness: .9 }); g.add(v); porte(g, 3.4, 2.8, 5); enseigne(g, nom, c, 15, 8.3, 5.02); g.add(cyl(.06, .06, 7, M.metal('#ddd'), 8, 6, 3.5, 7)); g.add(box(1.6, 1, .04, M.peint(c, .7), 6.8, 6.4, 7)); g.userData.h = 10; return g; },
  arcade: (c, r, nom) => { const g = new THREE.Group(); g.add(volume(13, 6, 10, { fond: '#2b2a33', etages: 2, seed: 'arc' + nom })); [1.2, 5.2].forEach(y => g.add(box(13.2, .18, .2, M.lum(c, nuit() ? 5 : 1.5), 0, y, 5.05, false))); [-6.55, 6.55].forEach(x => g.add(box(.2, 6, .2, M.lum('#ff2bd6', nuit() ? 5 : 1.2), x, 3, 5.05, false))); porte(g, 3, 2.6, 5); enseigne(g, nom, c, 13, 3.8, 5.05); g.userData.h = 7; return g; },
  usine: (c, r, nom) => { const g = new THREE.Group(); g.add(volume(15, 5, 11, { fond: '#a99f92', etages: 1, seed: 'us' + nom, toit: false })); for (let i = 0; i < 4; i++) { const s = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.9, 11, 3, 1, false), M.tole('#9aa1a8')); s.rotation.x = Math.PI / 2; s.rotation.y = Math.PI / 2; s.position.set(-5.6 + i * 3.75, 5.9, 0); s.scale.set(.6, 1, 1); s.castShadow = s.receiveShadow = true; g.add(s); } g.add(cyl(.7, .9, 9, M.beton('#9a8f85'), 16, 6, 4.5, -3.5)); g.add(box(5, 4, .2, M.tole('#6f777e'), -3, 2, 5.55)); enseigne(g, nom, c, 15, 4.4, 5.6); g.userData.h = 10; return g; },
  serveurs: (c, r, nom) => { const g = new THREE.Group(); g.add(volume(14, 6, 11, { fond: '#6d757c', etages: 1, sans: true })); const bard = box(14.05, 5.4, 11.05, M.tole('#55606a'), 0, 3, 0); g.add(bard); for (let i = 0; i < 6; i++) { const u = box(1.8, 1, 1.8, M.metal('#c9ced2', .5), -5.5 + (i % 3) * 2.6, 6.5, -2 + Math.floor(i / 3) * 3); g.add(u); g.add(cyl(.7, .7, .1, M.noir(), 20, u.position.x, 7.05, u.position.z)); } for (let i = 0; i < 5; i++) g.add(box(1.4, .8, .1, M.noir(), -5 + i * 2.5, 4.6, 5.56)); g.add(box(1.4, 2.6, .12, M.metal('#3d434a'), 4.8, 1.3, 5.56)); g.add(box(.25, .25, .1, M.lum('#22c55e', 3), 4.2, 2.9, 5.6, false)); enseigne(g, nom, c, 14, 3.2, 5.58); g.userData.h = 7.5; return g; },
  maison: (c, r, nom) => { const g = new THREE.Group(); [[-3.6, 0], [3.6, .4]].forEach(([x, rot], k) => { const m = volume(6, 4.5, 7, { fond: ['#e8dcc6', '#d9e0e6'][k], etages: 2, seed: 'ma' + k + nom, toit: false }); m.position.x = x; g.add(m); const t = new THREE.Mesh(new THREE.ConeGeometry(5, 2.6, 4), M.peint('#6e3b2f', .8)); t.rotation.y = Math.PI / 4; t.scale.set(1, 1, 1.15); t.position.set(x, 5.8, 0); t.castShadow = true; g.add(t); porte(g, 1.2, 2.2, 3.5, x); }); enseigne(g, nom, c, 10, 5.4, 4.6); g.children.at(-1).position.y = .9; g.children.at(-1).position.z = 6.2; g.userData.h = 8; return g; },
  observatoire: (c, r, nom) => { const g = new THREE.Group(); g.add(cyl(5, 5, 6, M.beton('#d9d6cf'), 40, 0, 3, 0)); const d = new THREE.Mesh(new THREE.SphereGeometry(5, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), M.metal('#d7dbde', .3)); d.position.y = 6; d.castShadow = true; g.add(d); g.add(box(1.2, 4.6, .4, M.noir(), 0, 8.3, 3.4)); porte(g, 2, 2.6, 5); enseigne(g, nom, c, 10, 4.6, 5.02); g.userData.h = 11; return g; },
  qg: (c, r, nom) => { const g = new THREE.Group(); g.add(volume(14, 12, 11, { fond: '#c2c6ca', etages: 4, vitre: true, seed: 'qg' + nom })); g.add(box(14.4, .5, 11.4, M.beton('#cfcac2'), 0, .25, 0)); antenne(g, -4, 12.3, -3, 4); clim(g, 14, 11, 12.3, r); porte(g, 4, 3, 5.5); g.add(box(6, .3, 3, M.beton('#d8d4cc'), 0, 3.4, 6.7)); enseigne(g, nom, c, 14, 3.9, 5.6); [-5, 5].forEach(x => { g.add(cyl(.07, .07, 8, M.metal('#ddd'), 8, x, 4, 8)); g.add(box(.05, 1, 1.6, M.peint(c, .7), x, 7.4, 8.8)); }); g.userData.h = 13; return g; },
  bureau: (c, r, nom) => { const g = new THREE.Group(); g.add(volume(14, 9, 10, { fond: '#d6d1c7', etages: 3, seed: 'bu' + nom })); clim(g, 14, 10, 9.3, r); solaire(g, 14, 10, 9, r); porte(g, 3, 2.8, 5); enseigne(g, nom, c, 14, 8.2, 5.02); g.userData.h = 10; return g; },
  atlas: (c, r, nom) => { const g = new THREE.Group(); g.add(volume(11, 11, 11, { fond: '#bfc3c7', etages: 4, vitre: true, seed: 'atlas' })); const s = new THREE.Mesh(new THREE.IcosahedronGeometry(2.2, 3), M.lum('#7c5cff', nuit() ? 3 : 1.4)); s.position.y = 13.8; g.add(s); g.add(cyl(.4, 1, 2, M.metal('#cfd4d8'), 16, 0, 12, 0)); porte(g, 3, 3, 5.5); enseigne(g, nom, c, 11, 3.9, 5.52); g.userData.h = 16.5; return g; },
  quai: (c, r, nom) => { const g = new THREE.Group(); g.add(volume(16, 6, 10, { fond: '#b4ada2', etages: 1, sans: true })); g.add(box(16.1, 5.4, 10.1, M.tole('#7d868d'), 0, 3, 0)); for (let i = 0; i < 4; i++) { g.add(box(2.8, 3.4, .2, M.tole('#4f5a63'), -5.4 + i * 3.6, 2.4, 5.1)); g.add(box(3.4, .9, 1.2, M.noir(), -5.4 + i * 3.6, .45, 5.6)); } const cam = new THREE.Group(); cam.add(box(2.4, 3, 7, M.peint('#e8e8e8', .5), 0, 2, -1)); cam.add(box(2.4, 2.3, 2, M.peint(c, .4), 0, 1.6, 3.6)); cam.position.set(-1.8, 0, 10); g.add(cam); enseigne(g, nom, c, 16, 5.6, 5.12); g.userData.h = 7; return g; },
  annexes: (c, r, nom) => { const g = new THREE.Group(); g.add(volume(13, 4.5, 9, { fond: '#e1d6c3', etages: 1, seed: 'an' + nom })); const store = box(13, .15, 2.4, M.peint(c, .7), 0, 3.6, 5.6); store.rotation.x = .18; g.add(store); for (let i = 0; i < 3; i++) { const t = new THREE.Group(); t.add(cyl(.6, .6, .06, M.metal('#ddd'), 16, 0, 1, 0)); t.add(cyl(.05, .05, 1, M.metal('#999'), 6, 0, .5, 0)); t.add(cyl(.05, .05, 2.6, M.metal('#999'), 6, 0, 1.3, 0)); const p = new THREE.Mesh(new THREE.ConeGeometry(1.4, .6, 8), M.peint(i % 2 ? '#f2f2f2' : c, .8)); p.position.y = 2.7; t.add(p); t.position.set(-4 + i * 4, 0, 8.5); g.add(t); } porte(g, 2.4, 2.6, 4.5); enseigne(g, nom, c, 13, 4.1, 4.52); g.userData.h = 5.5; return g; },
  serre: (c, r, nom) => { const g = new THREE.Group(); const v = voute(6, 13, 1, M.verre(), true); v.rotation.y = Math.PI / 2; v.position.y = 1; g.add(v); for (let i = 0; i < 6; i++) { const a = new THREE.Mesh(new THREE.TorusGeometry(6, .07, 6, 24, Math.PI), M.metal('#e8e8e8')); a.position.set(-6.5 + i * 2.6, 1, 0); a.rotation.y = Math.PI / 2; g.add(a); } g.add(box(13, 1, 12, M.beton('#cfc9be'), 0, .5, 0)); const rr = rnd('serre'); for (let i = 0; i < 14; i++) { const p = arbre(rr); p.scale.setScalar(.45 + rr() * .3); p.position.set((rr() - .5) * 11, 1, (rr() - .5) * 8); g.add(p); } enseigne(g, nom, c, 12, 1.5, 6.3); g.userData.h = 7.5; return g; },
  confort: (c, r, nom) => { const g = new THREE.Group(); g.add(volume(14, 7, 10, { fond: '#e7ddd0', etages: 2, seed: 'co' + nom })); g.add(box(14, .3, 4, std({ map: T.bois([3, 1]), roughness: .7 }), 0, .15, 7)); for (let i = 0; i < 3; i++) { const p = new THREE.Mesh(new THREE.ConeGeometry(1.6, .7, 10), M.peint(c, .8)); p.position.set(-4.5 + i * 4.5, 2.9, 7.5); g.add(p); g.add(cyl(.05, .05, 2.8, M.metal('#888'), 6, -4.5 + i * 4.5, 1.4, 7.5)); } porte(g, 3, 2.7, 5); enseigne(g, nom, c, 14, 6.2, 5.02); g.userData.h = 8; return g; },
  secret: (c, r, nom) => { const g = new THREE.Group(); g.add(volume(12, 5, 10, { fond: '#4a4d52', etages: 1, sans: true })); g.add(box(3, 3, .3, M.metal('#2f3338', .5), 0, 1.5, 5.05)); g.add(box(.3, .3, .1, M.lum('#ef4444', nuit() ? 5 : 2), 1.8, 3.4, 5.15, false)); for (let i = 0; i < 9; i++) g.add(cyl(.05, .05, 2.4, M.metal('#777'), 6, -8 + i * 2, 1.2, 8)); g.add(box(16, 2.2, .02, mat('grill', () => std({ color: '#8a8f94', metalness: .7, roughness: .5, transparent: true, opacity: .35 })), 0, 1.2, 8, false)); enseigne(g, '???', c, 12, 4.2, 5.06); g.userData.h = 6; return g; },
  reacteur: (c, r, nom) => { const g = new THREE.Group(); const pts = []; for (let i = 0; i <= 20; i++) { const y = i / 20 * 16; pts.push(new THREE.Vector2(5.2 - 2.4 * Math.sin(i / 20 * Math.PI * .85) + (i > 17 ? (i - 17) * .15 : 0), y)); } const tour = new THREE.Mesh(new THREE.LatheGeometry(pts, 48), std({ map: T.beton([6, 2], '#cdc8bf'), normalMap: N.beton([6, 2]), roughness: .95, side: THREE.DoubleSide })); tour.position.set(-3.5, 0, -1); tour.castShadow = tour.receiveShadow = true; g.add(tour); const vap = new THREE.Mesh(new THREE.SphereGeometry(4, 16, 10), mat('vapeur', () => std({ color: '#f2f4f6', transparent: true, opacity: .35, roughness: 1, depthWrite: false }))); vap.scale.set(1.2, .7, 1.2); vap.position.set(-3.5, 18.5, -1); g.add(vap); g.add(volume(8, 4, 8, { fond: '#d9d6cf', etages: 1, seed: 'rea' + nom })); g.children.at(-1).position.set(4, 0, 1); const d = new THREE.Mesh(new THREE.SphereGeometry(4, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), M.metal('#c9ced3', .35)); d.position.set(4, 4, 1); d.castShadow = true; g.add(d); g.add(new THREE.Mesh(new THREE.TorusGeometry(4.3, .18, 8, 48), M.lum(c, nuit() ? 4 : 1.5))).rotation.x = Math.PI / 2; g.children.at(-1).position.set(4, 4.2, 1); porte(g, 2.4, 2.6, 5, 4); enseigne(g, nom, c, 10, 1.6, 7); g.userData.h = 17; return g; },
  futur: (c, r, nom) => { const g = new THREE.Group(); const t = cyl(4, 5, 17, M.vitre(), 40, 0, 8.5, 0); g.add(t); for (let i = 1; i < 6; i++) g.add(cyl(5.1 - i * .17, 5.1 - i * .17, .25, M.metal('#e6eaee', .3), 40, 0, i * 3, 0)); const a = new THREE.Mesh(new THREE.TorusGeometry(6.5, .25, 12, 64), M.lum(c, nuit() ? 4 : 1.6)); a.rotation.x = Math.PI / 2; a.position.y = 18.5; a.userData.tourne = true; g.add(a); porte(g, 2.6, 2.8, 4.9); enseigne(g, nom, c, 9, 4.2, 5.3); g.userData.h = 20; return g; },
};
B.hangar.defaut = true;

/* ---------------------------------------------------------------- environnements HDR (Poly Haven, CC0) */
const HDR = {}; let hdrPret = Promise.resolve();
if (webgl) { const L = new EXRLoader(); hdrPret = Promise.all(Object.entries({ ville: hdrVille, nuit: hdrNuit, labo: hdrLabo }).map(([k, u]) => new Promise(ok => L.load(u, t => { t.mapping = THREE.EquirectangularReflectionMapping; HDR[k] = t; ok(); }, undefined, () => ok())))); }
const ENV = new WeakMap();
const envHDR = (renderer, k) => { if (!HDR[k]) return null; let m = ENV.get(renderer); if (!m) ENV.set(renderer, m = {}); if (!m[k]) { const pm = new THREE.PMREMGenerator(renderer); m[k] = pm.fromEquirectangular(HDR[k]).texture; pm.dispose(); } return m[k]; };
/* ---------------------------------------------------------------- post-traitement : occlusion ambiante, halo des lumières */
const effets = (renderer, scene, cam, w, h, { ao = true, n = false, bloom = null } = {}) => {
  const rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: renderer.capabilities.isWebGL2 ? 4 : 0 });
  const c = new EffectComposer(renderer, rt); c.setPixelRatio(renderer.getPixelRatio()); c.setSize(w, h);
  c.addPass(new RenderPass(scene, cam));
  if (ao) { const g = new GTAOPass(scene, cam, w, h); g.updateGtaoMaterial({ radius: 1.6, distanceExponent: 1.6, thickness: 2.5, scale: 1.1, samples: 16, distanceFallOff: 1 }); g.blendIntensity = .95; c.addPass(g); }
  const [f, th] = bloom || (n ? [.75, .78] : [.18, .96]); c.addPass(new UnrealBloomPass(new THREE.Vector2(w / 2, h / 2), f, .55, th));
  c.addPass(new OutputPass()); return c;
};
/* ---------------------------------------------------------------- éclairage et ciel communs */
const ambiance = (scene, renderer, n, { ombre = 1024, etendue = 80 } = {}) => {
  const sky = new Sky(); sky.scale.setScalar(4000); const u = sky.material.uniforms;
  u.turbidity.value = n ? 1.2 : 2.4; u.rayleigh.value = n ? .25 : 2.2; u.mieCoefficient.value = .005; u.mieDirectionalG.value = .82;
  const soleil = new THREE.Vector3().setFromSphericalCoords(1, THREE.MathUtils.degToRad(n ? 94 : 52), THREE.MathUtils.degToRad(n ? 200 : 145)); u.sunPosition.value.copy(soleil);
  scene.add(sky);
  const pm = new THREE.PMREMGenerator(renderer);
  const env = envHDR(renderer, n ? 'nuit' : 'ville') || (n ? pm.fromScene(new RoomEnvironment(), .04).texture : pm.fromScene((() => { const s = new THREE.Scene(); const k = new Sky(); k.scale.setScalar(1000); k.material.uniforms.sunPosition.value.copy(soleil); k.material.uniforms.rayleigh.value = 1.6; k.material.uniforms.turbidity.value = 6; s.add(k); return s; })()).texture);
  scene.environment = env; scene.environmentIntensity = n ? .35 : .7;
  const hemi = new THREE.HemisphereLight(n ? '#2a3a5a' : '#cfe6ff', n ? '#0b0d10' : '#5b5a4f', n ? .35 : .7); scene.add(hemi);
  const sun = new THREE.DirectionalLight(n ? '#9db4ff' : '#ffeacc', n ? .55 : 3.1);
  const pos = n ? new THREE.Vector3(-.6, .9, .4) : soleil.clone(); sun.position.copy(pos.multiplyScalar(120));
  sun.castShadow = true; sun.shadow.mapSize.set(ombre, ombre); const sc = sun.shadow.camera; sc.left = sc.bottom = -etendue; sc.right = sc.top = etendue; sc.near = 10; sc.far = 400; sun.shadow.bias = -.0004; sun.shadow.normalBias = .04; sun.shadow.radius = n ? 2 : 3.5; sun.shadow.blurSamples = 12; scene.add(sun);
  if (n) { const st = new THREE.BufferGeometry(), p = [], r = rnd('etoiles'); for (let i = 0; i < 1500; i++) { const v = new THREE.Vector3().setFromSphericalCoords(1500, Math.acos(r() * .9), r() * Math.PI * 2); p.push(v.x, v.y, v.z); } st.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); scene.add(new THREE.Points(st, new THREE.PointsMaterial({ color: '#fff', size: 2.2, sizeAttenuation: false }))); }
  scene.fog = new THREE.Fog(n ? '#0d1526' : '#c2d3e2', etendue * 4.5, etendue * 18);
  renderer.toneMappingExposure = n ? .9 : .95;
  return { sun };
};
const nouveauRendu = (canvas, opts = {}) => { const r = new THREE.WebGLRenderer({ canvas, antialias: true, ...opts }); r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; return r; };

/* ---------------------------------------------------------------- le campus */
let campusCourant = null;
const campus = (conteneur, ailes, ouvrir) => {
  if (!webgl) return false;
  campusCourant?.detruire?.();
  const n = nuit(), cols = 6, rows = Math.ceil(ailes.length / cols), pas = 30;
  const wrap = document.createElement('div'); wrap.className = 'h3d-campus';
  wrap.innerHTML = `<canvas aria-hidden="true"></canvas><div class="h3d-etiquettes"></div><div class="h3d-aide">Glisse pour tourner · zoome · touche un bâtiment pour entrer</div><div class="h3d-titre"><b>Hangar 51</b><span>Le campus · ${ailes.length} bâtiments</span></div>`;
  conteneur.prepend(wrap); conteneur.classList.add('h3d-on');
  const canvas = wrap.querySelector('canvas'), etiq = wrap.querySelector('.h3d-etiquettes');
  const renderer = nouveauRendu(canvas); renderer.setPixelRatio(Math.min(devicePixelRatio, mobile() ? 1.5 : 2));
  const scene = new THREE.Scene(), W = cols * pas, D = rows * pas;
  ambiance(scene, renderer, n, { ombre: mobile() ? 2048 : 4096, etendue: Math.max(W, D) * .62 });
  const cam = new THREE.PerspectiveCamera(40, 1, .5, 3000);
  // sol, routes, trottoirs
  const sol = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), std({ map: T.herbe([4000 / 14, 4000 / 14]), normalMap: N.herbe([4000 / 6, 4000 / 6]), roughness: 1 })); const tache = new THREE.Mesh(new THREE.PlaneGeometry(W + 160, D + 160), std({ map: tex('macro', 256, 256, (g, w, h) => { g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); const r = rnd('macro'); for (let i = 0; i < 120; i++) { g.fillStyle = r() < .5 ? `rgba(120,140,40,${r() * .25})` : `rgba(30,50,20,${r() * .25})`; g.beginPath(); g.ellipse(r() * w, r() * h, 6 + r() * 30, 4 + r() * 20, r() * 3, 0, 7); g.fill(); } }), transparent: true, opacity: .55, depthWrite: false, roughness: 1 })); tache.rotation.x = -Math.PI / 2; tache.position.y = .01; scene.add(tache); sol.rotation.x = -Math.PI / 2; sol.receiveShadow = true; scene.add(sol);
  const route = (x, z, w, l, rot) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, l), std({ map: T.route([1, l / 16]), normalMap: N.asph([1, l / 8]), roughness: .85 })); m.rotation.x = -Math.PI / 2; m.rotation.z = rot; m.position.set(x, .03, z); m.receiveShadow = true; scene.add(m); };
  const trot = (x, z, w, l) => { const m = box(w, .2, l, std({ map: T.trottoir([w / 4, l / 4]), roughness: .95 }), x, .1, z, false); scene.add(m); };
  for (let rr = 0; rr <= rows; rr++) { const z = -D / 2 + rr * pas + (rr === rows ? 0 : 0); route(0, z + 2, 7, W + 40, Math.PI / 2); trot(0, z + 2 - 4.2, W + 40, 1.4); trot(0, z + 2 + 4.2, W + 40, 1.4); }
  for (let cc = 0; cc <= cols; cc++) { const x = -W / 2 + cc * pas; route(x, 0, 7, D + 40, 0); for (let rr = 0; rr < rows; rr++) { const z0 = -D / 2 + rr * pas + 2 + 5, z1 = z0 + pas - 10; [-4.2, 4.2].forEach(dx => trot(x + dx, (z0 + z1) / 2, 1.4, z1 - z0)); } }
  // passages piétons aux carrefours
  const zebra = mat('zebra', () => std({ color: '#e9e4d4', roughness: .8 }));
  for (let rr = 0; rr <= rows; rr++) for (let cc = 0; cc <= cols; cc++) { const x = -W / 2 + cc * pas, z = -D / 2 + rr * pas + 2; for (let k = 0; k < 6; k++) { scene.add(box(.5, .04, 6, zebra, x + 4.6 + k * .9, .05, z, false)); } }
  // bâtiments
  const cliquables = [], ancres = [], r = rnd('campus');
  ailes.forEach((a, i) => {
    const cc = i % cols, rr = Math.floor(i / cols), x = -W / 2 + cc * pas + pas / 2, z = -D / 2 + rr * pas + pas / 2 + 1.5;
    const f = B[a.type] || B.hangar, g = f(a.col, r, a.nom.length > 26 ? a.nom.slice(0, 25) + '…' : a.nom);
    g.position.set(x, 0, z - 1); g.traverse(o => { if (o.isMesh) o.userData.i = i; }); scene.add(g); cliquables.push(g);
    for (let k = 0; k < 6; k++) { const bu = buisson(r); bu.position.set(x - 7 + k * 2.8 + (r() - .5), 0, z + 6.8); if (Math.abs(bu.position.x - x) > 2.5) scene.add(bu); }
    { const bc = banc(); bc.position.set(x - 3.5, .12, z + 10.6); bc.rotation.y = Math.PI; scene.add(bc); const bc2 = banc(); bc2.position.set(x + 3.5, .12, z + 10.6); bc2.rotation.y = Math.PI; scene.add(bc2); }
    // parvis et arbres
    const pv = box(10, .12, 4, M.beton('#c9c4ba'), x, .06, z + 9.2, false); scene.add(pv);
    [[-11, 9], [11, 9], [-11, -9], [11, -9]].forEach(([dx, dz], k) => { if (r() < .75) { const t = arbre(r); t.position.set(x + dx + (r() - .5) * 2, 0, z + dz + (r() - .5) * 2); t.rotation.y = r() * 6; scene.add(t); } });
    if (r() < .6) { const v = voiture(['#e8e8e8', '#1f2328', '#8d939a', '#1e3a5f', '#7a1f1f', '#c9b28a'][Math.floor(r() * 6)], r); v.position.set(x + 8 + (r() - .5) * 2, 0, z + 9.5); v.rotation.y = Math.PI / 2; scene.add(v); }
    ancres.push(new THREE.Vector3(x, (g.userData.h || 8) * g.scale.y + 2.2, z - 1));
    const b = document.createElement('button'); b.className = 'h3d-et'; b.dataset.cv = i; b.style.setProperty('--c', a.col); b.setAttribute('aria-label', `${a.nom} : ${a.n} salles`);
    b.innerHTML = `<span class="h3d-em">${a.em}</span><span class="h3d-nom">${H.esc(a.court || a.nom)}</span><span class="h3d-n">${a.n}</span>`; b.onclick = () => ouvrir(i); etiq.append(b);
  });
  // ceinture d'arbres autour du campus et collines lointaines
  { const nb = mobile() ? 260 : 520, feu = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), std({ color: '#fff', roughness: .95 }), nb), tr = new THREE.InstancedMesh(new THREE.CylinderGeometry(.15, .25, 1, 6), M.peint('#4a3a2a', .95), nb), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), cc = new THREE.Color(), rr2 = rnd('foret');
    for (let i = 0; i < nb; i++) { let x, z; do { x = (rr2() - .5) * (W + 260); z = (rr2() - .5) * (D + 260); } while (Math.abs(x) < W / 2 + 18 && Math.abs(z) < D / 2 + 18); const h = 3 + rr2() * 4, s = 1.6 + rr2() * 1.8;
      m4.compose(new THREE.Vector3(x, h + s * .6, z), q.setFromEuler(new THREE.Euler(0, rr2() * 6, 0)), new THREE.Vector3(s, s * (1.1 + rr2() * .5), s)); feu.setMatrixAt(i, m4); feu.setColorAt(i, cc.setHSL(.24 + rr2() * .06, .32 + rr2() * .15, .2 + rr2() * .1));
      m4.compose(new THREE.Vector3(x, h / 2, z), q.identity(), new THREE.Vector3(1, h, 1)); tr.setMatrixAt(i, m4); }
    feu.castShadow = feu.receiveShadow = true; tr.castShadow = true; scene.add(feu, tr);
    const cl = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 96, 1, true), new THREE.MeshBasicMaterial({ color: n ? '#0e1622' : '#6f8676', side: THREE.BackSide, fog: false })), pos = cl.geometry.attributes.position, rr3 = rnd('collines');
    const amp = Array.from({ length: 6 }, () => [rr3() * 6, 1 + Math.floor(rr3() * 5)]);
    for (let i = 0; i < pos.count; i++) { if (pos.getY(i) < 0) { pos.setY(i, -.5); continue; } const a = Math.atan2(pos.getZ(i), pos.getX(i)); pos.setY(i, .5 + amp.reduce((t, [ph, f]) => t + Math.sin(a * f + ph) * .12, 0)); }
    cl.geometry.computeVertexNormals(); cl.scale.set(1500, 110, 1500); cl.position.y = 10; scene.add(cl);
    const cl2 = cl.clone(); cl2.material = new THREE.MeshBasicMaterial({ color: n ? '#0b1320' : '#93a9bb', side: THREE.BackSide, fog: false }); cl2.scale.set(2200, 200, 2200); cl2.position.y = 20; cl2.renderOrder = -1; cl2.rotation.y = 1.3; scene.add(cl2); }
  // lampadaires le long des routes
  for (let rr = 0; rr <= rows; rr++) for (let cc = 0; cc < cols; cc++) { const l = lampadaire(); l.position.set(-W / 2 + cc * pas + pas / 2, 0, -D / 2 + rr * pas + 2 - 5); scene.add(l); if (n) { const p = new THREE.Mesh(new THREE.CircleGeometry(4, 24), mat('halo', () => new THREE.MeshBasicMaterial({ color: '#ffcf7a', map: tex('halo', 128, 128, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }), transparent: true, opacity: .5, depthWrite: false }))); p.rotation.x = -Math.PI / 2; p.position.set(l.position.x, .06, l.position.z + 1.6); scene.add(p); } }
  // voitures qui roulent
  const roulantes = Array.from({ length: Math.min(8, rows * 2) }, (_, k) => { const v = voiture(['#e8e8e8', '#2a2f36', '#9aa1a8', '#264a73', '#8b2323'][k % 5], r); const rr = k % (rows + 1); v.userData = { z: -D / 2 + rr * pas + 2 + (k % 2 ? 1.8 : -1.8), sens: k % 2 ? 1 : -1, x: (r() - .5) * W, v: 6 + r() * 5 }; v.rotation.y = v.userData.sens > 0 ? Math.PI / 2 : -Math.PI / 2; v.position.set(v.userData.x, 0, v.userData.z); scene.add(v); return v; });
  // caméra et contrôles
  const ctl = new OrbitControls(cam, canvas); ctl.enableDamping = true; ctl.dampingFactor = .08; ctl.maxPolarAngle = Math.PI / 2.25; ctl.minPolarAngle = .25; ctl.minDistance = 25; ctl.maxDistance = Math.max(W, D) * 2.2; ctl.target.set(0, 0, 4); ctl.autoRotate = false; ctl.screenSpacePanning = false;
  cam.fov = mobile() ? 55 : 38; const dist = Math.max(W, D) * (mobile() ? 1.05 : .95); cam.position.set(dist * (mobile() ? .35 : .64), dist * (mobile() ? .7 : .3), dist * (mobile() ? .75 : .86));
  ctl.addEventListener('start', () => { ctl.autoRotate = false; });
  // clic / survol
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(); let bas = null, survol = -1;
  const viser = e => { const b = canvas.getBoundingClientRect(); ptr.set((e.clientX - b.left) / b.width * 2 - 1, -(e.clientY - b.top) / b.height * 2 + 1); ray.setFromCamera(ptr, cam); const h = ray.intersectObjects(cliquables, true)[0]; return h ? h.object.userData.i : -1; };
  canvas.addEventListener('pointerdown', e => { bas = [e.clientX, e.clientY]; });
  canvas.addEventListener('pointerup', e => { if (bas && Math.hypot(e.clientX - bas[0], e.clientY - bas[1]) < 6) { const i = viser(e); if (i >= 0) ouvrir(i); } bas = null; });
  canvas.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const i = viser(e); if (i !== survol) { survol = i; canvas.style.cursor = i >= 0 ? 'pointer' : ''; etiq.querySelectorAll('.h3d-et').forEach((b, k) => b.classList.toggle('on', k === i)); } });
  // boucle
  const v3 = new THREE.Vector3(); let vivant = true, dernier = performance.now(), vu = true;
  let compo = null, rapide = null, sale = true, actif = false, tHQ = 0;
  const taille = () => { const w = wrap.clientWidth || 800, h = wrap.clientHeight || 500; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); compo?.dispose?.(); rapide?.dispose?.(); compo = effets(renderer, scene, cam, w, h, { ao: true, n, bloom: n ? null : [.05, .99] }); rapide = effets(renderer, scene, cam, w, h, { ao: false, n, bloom: n ? null : [.05, .99] }); sale = true; };
  ctl.addEventListener('change', () => { sale = true; actif = true; });
  hdrPret.then(() => { if (vivant) { const e = envHDR(renderer, n ? 'nuit' : 'ville'); if (e) { scene.environment = e; sale = true; } } });
  const ro = new ResizeObserver(taille); ro.observe(wrap); taille();
  const io = new IntersectionObserver(([e]) => { vu = e.isIntersecting; }); io.observe(wrap);
  const tourne = []; scene.traverse(o => { if (o.userData.tourne) tourne.push(o); });
  const boucle = t => {
    if (!vivant) return;
    if (!wrap.isConnected) return detruire();
    requestAnimationFrame(boucle);
    if (!vu || document.hidden) { dernier = t; return; }
    const dt = Math.min(.05, (t - dernier) / 1000); dernier = t;
    const bouge = ctl.update();
    if (!sale && !bouge) return;
    sale = false; const hq = !actif && !bouge; (hq ? compo : rapide).render(); if (!hq) clearTimeout(tHQ), tHQ = setTimeout(() => { sale = true; actif = false; }, 220);
    const bw = wrap.clientWidth, bh = wrap.clientHeight, bs = etiq.children;
    const pts = []; for (let i = 0; i < ancres.length; i++) { v3.copy(ancres[i]).project(cam); pts.push([i, (v3.x * .5 + .5) * bw, (-v3.y * .5 + .5) * bh, v3.z]); }
    pts.sort((a, b) => a[3] - b[3]); const places = [];
    for (const [i, x, y, z] of pts) { const el = bs[i]; if (!el._w || el._w < 2) { el._w = el.offsetWidth; el._h = el.offsetHeight; }
      const L = x - el._w / 2, T = y - el._h, chevauche = places.some(([l, t, w, h]) => L < l + w + 4 && L + el._w + 4 > l && T < t + h + 2 && T + el._h + 2 > t);
      const cache = z > 1 || x < -40 || x > bw + 40 || y < 0 || y > bh + 20 || (chevauche && !el.classList.contains('on') && el !== document.activeElement);
      el.style.opacity = cache ? 0 : ''; el.style.pointerEvents = cache ? 'none' : ''; el.tabIndex = cache ? -1 : 0;
      if (!cache) places.push([L, T, el._w, el._h]);
      el.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`; el.style.zIndex = String(1000 - Math.round(z * 1000)); }
  };
  const detruire = () => { if (!vivant) return; vivant = false; ro.disconnect(); io.disconnect(); ctl.dispose(); compo?.dispose?.(); rapide?.dispose?.(); renderer.dispose(); if (campusCourant?.detruire === detruire) campusCourant = null; };
  requestAnimationFrame(boucle);
  campusCourant = { detruire, scene, cam };
  return true;
};

/* ---------------------------------------------------------------- rendus fixes (façades, salles) */
let R2 = null;
const rendu2 = (w, h) => { if (!R2) { R2 = nouveauRendu(document.createElement('canvas'), { preserveDrawingBuffer: true }); } R2.setPixelRatio(1); R2.setSize(w, h, false); return R2; };
const IMG = new Map();
const facade = (a) => {
  if (!webgl) return null;
  const n = nuit(), k = `fa-${a.type}-${a.col}-${a.nom}-${n}`; if (IMG.has(k)) return IMG.get(k);
  const R = rendu2(1280, 440), scene = new THREE.Scene(); ambiance(scene, R, n, { ombre: 2048, etendue: 30 }); scene.fog = new THREE.Fog(n ? '#0d1526' : '#c9d6e2', 120, 600);
  const sol = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), std({ map: T.herbe([30, 30]), roughness: 1 })); sol.rotation.x = -Math.PI / 2; sol.receiveShadow = true; scene.add(sol);
  const rt = new THREE.Mesh(new THREE.PlaneGeometry(7, 200), std({ map: T.route([1, 12]), roughness: .9 })); rt.rotation.x = -Math.PI / 2; rt.rotation.z = Math.PI / 2; rt.position.set(0, .03, 14); rt.receiveShadow = true; scene.add(rt);
  scene.add(box(200, .2, 1.4, std({ map: T.trottoir([50, 1]) }), 0, .1, 9.8, false));
  const r = rnd(a.nom); const g = (B[a.type] || B.hangar)(a.col, r, a.nom.length > 26 ? a.nom.slice(0, 25) + '…' : a.nom); scene.add(g);
  [[-13, 2], [13, 1], [-19, -6], [18, -7], [-24, 4], [25, 3]].forEach(([x, z]) => { const t = arbre(r); t.position.set(x, 0, z); scene.add(t); });
  const v = voiture('#2a2f36', r); v.position.set(9, 0, 7.2); v.rotation.y = Math.PI / 2; scene.add(v);
  const l = lampadaire(); l.position.set(-8, 0, 9); scene.add(l);
  const h = g.userData.h || 8, cam = new THREE.PerspectiveCamera(32, 1280 / 440, .5, 3000); cam.position.set(11, h * .45 + 2.5, 17 + h * .75); cam.lookAt(0, h * .4, 0);
  const fx = effets(R, scene, cam, 1280, 440, { ao: true, n }); fx.render(); const url = R.domElement.toDataURL('image/jpeg', .88); fx.dispose(); IMG.set(k, url); libere(scene); return url;
};

// décors intérieurs : un élément par type d'accessoire
const PROPS = {
  racks: (c, r) => { const g = new THREE.Group(); for (let i = 0; i < 3; i++) { const x = i * 1.35; g.add(box(1.25, 4.4, 2, M.noir(), x, 2.2, 0)); const f = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 4.1), std({ map: rackTex(i), emissive: '#fff', emissiveMap: rackTex(i, true), emissiveIntensity: 1.6, roughness: .4, metalness: .5 })); f.position.set(x, 2.2, 1.01); g.add(f); } g.userData.w = 4.2; return g; },
  screens: (c, r) => { const g = new THREE.Group(); for (let i = 0; i < 3; i++) { g.add(box(2.6, 1.55, .1, M.noir(), i * 2.75, 4.2, 0)); const s = new THREE.Mesh(new THREE.PlaneGeometry(2.45, 1.4), std({ color: '#000', emissive: '#fff', emissiveMap: ecran('s' + i + c, c), emissiveIntensity: 1.1 })); s.position.set(i * 2.75, 4.2, .06); g.add(s); } g.add(box(7.5, .9, 1.4, M.peint('#3d4148', .6), 2.75, .45, .4)); g.userData.w = 8; return g; },
  wall: (c, r) => { const g = new THREE.Group(); for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { g.add(box(2.3, 1.35, .1, M.noir(), i * 2.35, 3.2 + j * 1.4, 0)); const s = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.25), std({ color: '#000', emissive: '#fff', emissiveMap: ecran('w' + i + j + c, j ? c : '#22c55e'), emissiveIntensity: 1 })); s.position.set(i * 2.35, 3.2 + j * 1.4, .06); g.add(s); } g.userData.w = 9.4; return g; },
  desk: (c, r) => { const g = new THREE.Group(); g.add(box(4, .12, 1.8, std({ map: T.bois([1, 1]), roughness: .6 }), 1.8, 1.5, .6)); [[0, 0], [3.6, 0], [0, 1.2], [3.6, 1.2]].forEach(([x, z]) => g.add(box(.08, 1.5, .08, M.metal('#555'), x, .75, z))); [0, 1].forEach(k => { g.add(box(1.3, .8, .06, M.noir(), 1.1 + k * 1.4, 2.15, .1)); const s = new THREE.Mesh(new THREE.PlaneGeometry(1.2, .7), std({ color: '#000', emissive: '#fff', emissiveMap: ecran('d' + k + c, c), emissiveIntensity: 1 })); s.position.set(1.1 + k * 1.4, 2.15, .14); g.add(s); g.add(box(.1, .5, .1, M.noir(), 1.1 + k * 1.4, 1.75, .1)); }); g.add(box(1, .05, .35, M.noir(), 1.8, 1.58, .9)); const ch = new THREE.Group(); ch.add(box(1, .15, 1, M.peint('#222', .7), 0, .95, 0)); ch.add(box(1, 1.2, .15, M.peint('#222', .7), 0, 1.6, .5)); ch.add(cyl(.06, .06, .9, M.metal(), 8, 0, .45, 0)); ch.position.set(1.8, 0, 2.2); ch.rotation.y = .3; g.add(ch); g.userData.w = 4.6; return g; },
  bench: (c, r) => { const g = new THREE.Group(); g.add(box(5.5, 1.4, 1.8, M.peint('#e8e8e8', .5), 2.6, .7, .4)); g.add(box(5.7, .1, 2, M.peint('#2d3035', .3), 2.6, 1.45, .4)); const liq = ['#22c55e', '#3b82f6', '#f59e0b', '#ef4444']; for (let i = 0; i < 6; i++) { const x = .6 + i * .8; g.add(cyl(.18, .22, .7, M.verre(), 16, x, 1.85, .3)); g.add(cyl(.17, .21, .3, M.lum(liq[i % 4], .6), 16, x, 1.65, .3)); } g.add(box(.6, .9, .5, M.peint('#f2f2f2', .4), 4.6, 1.95, .2)); g.add(cyl(.08, .08, .6, M.noir(), 8, 4.6, 2.6, .35)); g.userData.w = 5.8; return g; },
  beacon: (c, r) => { const g = new THREE.Group(); g.add(box(2.6, 3.2, .3, M.peint('#d9dde1', .5), 1.3, 2.6, 0)); g.add(box(1.8, 1.1, .05, std({ color: '#000', emissive: '#fff', emissiveMap: ecran('b' + c, '#ef4444'), emissiveIntensity: 1 }), 1.3, 3, .17)); g.add(cyl(.3, .35, .5, M.lum('#ef4444', 4), 16, 1.3, 4.5, .1)); const p = new THREE.PointLight('#ff3b30', 6, 8); p.position.set(1.3, 4.6, .8); g.add(p); g.userData.w = 3; return g; },
  board: (c, r) => { const g = new THREE.Group(); g.add(box(4.4, 2.6, .08, M.metal('#c7ccd1', .4), 2.2, 3.4, 0)); const s = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 2.4), std({ map: tableauTex(c), roughness: .35 })); s.position.set(2.2, 3.4, .05); g.add(s); g.userData.w = 4.6; return g; },
  conveyor: (c, r) => { const g = new THREE.Group(); g.add(box(8, .25, 1.4, M.noir(), 4, 1.3, .6)); for (let i = 0; i < 6; i++) g.add(box(.12, 1.2, 1.4, M.metal('#5b6168'), .3 + i * 1.5, .6, .6)); const ca = M.peint('#b08a5a', .9); for (let i = 0; i < 4; i++) { const s = .6 + r() * .5; g.add(box(s, s * .8, s, ca, 1 + i * 2, 1.42 + s * .4, .6)); } g.userData.w = 8.2; return g; },
  safe: (c, r) => { const g = new THREE.Group(); const d = cyl(1.6, 1.6, .5, M.metal('#9aa3ab', .25), 48, 1.6, 2.6, 0); d.rotation.x = Math.PI / 2; g.add(d); const v = new THREE.Mesh(new THREE.TorusGeometry(.7, .08, 8, 6), M.metal('#d0d5da', .2)); v.position.set(1.6, 2.6, .3); g.add(v); g.add(cyl(.18, .18, .3, M.metal('#ddd'), 16, 1.6, 2.6, .35)); g.children.at(-1).rotation.x = Math.PI / 2; g.userData.w = 3.4; return g; },
  shelves: (c, r) => { const g = new THREE.Group(); [0, 2.6].forEach(x => { [0, 1.25].forEach(z => g.add(box(.08, 4.4, .08, M.metal('#5b6168'), x, 2.2, z))); }); for (let j = 0; j < 4; j++) { g.add(box(2.7, .06, 1.3, M.metal('#7d848b'), 1.3, .4 + j * 1.25, .62)); for (let i = 0; i < 3; i++) if (r() < .8) { const s = .5 + r() * .3; g.add(box(s * 1.2, s, .9, M.peint(['#b08a5a', '#9c7b52', '#5b6b7a', c][Math.floor(r() * 4)], .85), .45 + i * .85, .43 + j * 1.25 + s / 2, .62)); } } g.userData.w = 2.8; return g; },
  plant: (c, r) => { const g = new THREE.Group(); g.add(cyl(.45, .35, .9, M.peint('#e9e4dc', .6), 20, 0, .45, 0)); const feu = M.peint('#3f7a35', .8); for (let i = 0; i < 14; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(.45, 10, 6), feu); f.scale.set(.4, 1, .15); f.position.set((r() - .5) * .7, 1.3 + r() * 1.1, (r() - .5) * .5); f.rotation.set((r() - .5) * 1.2, r() * 6, (r() - .5) * 1.2); f.castShadow = true; g.add(f); } g.userData.w = 1; return g; },
};
const rackTex = (k, em = false) => tex('rack' + k + em, 128, 512, (g, w, h) => { const r = rnd('rk' + k); g.fillStyle = em ? '#000' : '#15181c'; g.fillRect(0, 0, w, h); for (let y = 8; y < h - 8; y += 22) { if (!em) { g.fillStyle = '#262b31'; g.fillRect(6, y, w - 12, 18); g.fillStyle = '#0d0f12'; for (let x = 30; x < w - 12; x += 6) g.fillRect(x, y + 4, 3, 10); } for (let i = 0; i < 3; i++) if (r() < .7) { g.fillStyle = ['#22c55e', '#22c55e', '#38bdf8', '#f59e0b'][Math.floor(r() * 4)]; g.fillRect(10 + i * 6, y + 6, 3, 3); } } });
const tableauTex = c => tex('tab' + c, 512, 300, (g, w, h) => { const r = rnd('tab' + c); g.fillStyle = '#f4f5f2'; g.fillRect(0, 0, w, h); g.strokeStyle = '#1f3b70'; g.lineWidth = 3; for (let i = 0; i < 4; i++) { const x = 40 + i * 110, y = 60 + (i % 2) * 70; g.strokeRect(x, y, 80, 46); if (i < 3) { g.beginPath(); g.moveTo(x + 80, y + 23); g.lineTo(x + 110, y + 23 + (i % 2 ? -70 : 70) * .5); g.stroke(); } } g.font = '20px sans-serif'; g.fillStyle = '#b91c1c'; g.fillText('→ priorité !', 300, 250); ['#fde047', '#f9a8d4', '#86efac', '#93c5fd'].forEach((cc, i) => { g.fillStyle = cc; g.save(); g.translate(40 + i * 60 + r() * 20, 200 + r() * 30); g.rotate((r() - .5) * .2); g.fillRect(0, 0, 50, 50); g.restore(); }); });

// textures d'intérieur supplémentaires
const TI = {
  faux: rep => tex('fauxplancher', 512, 512, (g, w, h) => { const r = rnd('fp'); g.fillStyle = '#c9ccd0'; g.fillRect(0, 0, w, h); grain(g, w, h, r, .06, 6000, 2); g.strokeStyle = '#8d9298'; g.lineWidth = 4; for (let i = 0; i <= 2; i++) { g.beginPath(); g.moveTo(0, i * 256); g.lineTo(w, i * 256); g.stroke(); g.beginPath(); g.moveTo(i * 256, 0); g.lineTo(i * 256, h); g.stroke(); } g.fillStyle = '#9aa0a6'; for (let y = 286; y < 480; y += 12) for (let x = 30; x < 226; x += 12) { g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); } }, { rep }),
  moquette: (rep, c = '#3a3f47') => tex('moq' + c, 256, 256, (g, w, h) => { const r = rnd('mq'); g.fillStyle = c; g.fillRect(0, 0, w, h); grain(g, w, h, r, .18, 24000, 1.2); g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 2; g.strokeRect(0, 0, w, h); }, { rep }),
  resine: (rep, c = '#d5d8da') => tex('res' + c, 512, 512, (g, w, h) => { const r = rnd('rs'); g.fillStyle = c; g.fillRect(0, 0, w, h); grain(g, w, h, r, .05, 5000, 3); for (let i = 0; i < 14; i++) { g.fillStyle = `rgba(255,255,255,${.03 + r() * .04})`; g.beginPath(); g.ellipse(r() * w, r() * h, 40 + r() * 90, 20 + r() * 40, r() * 3, 0, 7); g.fill(); } }, { rep }),
  carrelage: rep => tex('carrel', 256, 256, (g, w, h) => { const r = rnd('cr'); g.fillStyle = '#d9dcdc'; g.fillRect(0, 0, w, h); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { g.fillStyle = `hsl(180,4%,${92 + r() * 4}%)`; g.fillRect(i * 64 + 2, j * 64 + 2, 60, 60); } }, { rep }),
  lames: (rep, c = '#2b3038') => tex('lames' + c, 256, 256, (g, w, h) => { g.fillStyle = '#15181c'; g.fillRect(0, 0, w, h); const r = rnd('lm'); for (let x = 0; x < w; x += 16) { g.fillStyle = c; g.fillRect(x + 2, 0, 11, h); g.fillStyle = `rgba(255,255,255,${.03 + r() * .03})`; g.fillRect(x + 2, 0, 2, h); } }, { rep }),
  panneau: (rep, c = '#eceeef') => tex('pan' + c, 256, 256, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); grain(g, w, h, rnd('pn'), .04, 3000, 2); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(0, 0, w, 3); g.fillRect(0, 0, 3, h); }, { rep }),
  dalles: rep => tex('dalles', 256, 256, (g, w, h) => { g.fillStyle = '#f1f1ee'; g.fillRect(0, 0, w, h); grain(g, w, h, rnd('dl'), .05, 4000, 1.5); g.strokeStyle = '#c4c6c4'; g.lineWidth = 6; g.strokeRect(0, 0, w, h); }, { rep }),
};
const THEMES = {
  dc: { sol: () => std({ map: TI.faux([12, 8]), roughness: .35, metalness: .15 }), mur: () => std({ map: TI.panneau([10, 3], '#e9ecee'), roughness: .7 }), plafond: '#2a2d31', lumiere: '#e8f1ff', ambiance: .55, poutres: false, chemin: '#f2c230' },
  ctrl: { sol: () => std({ map: TI.moquette([14, 9], '#2b3038'), roughness: .95 }), mur: () => std({ map: TI.lames([18, 3], '#3a4049'), roughness: .8 }), plafond: '#15181c', lumiere: '#cfe2ff', ambiance: .35, poutres: false, chemin: null, cove: true },
  labo: { sol: () => std({ map: TI.resine([6, 4], '#dfe3e4'), roughness: .18, metalness: .05 }), mur: () => std({ map: TI.carrelage([24, 7]), roughness: .3 }), plafond: '#f3f3f0', lumiere: '#ffffff', ambiance: .75, poutres: false, chemin: null },
  indus: { sol: () => std({ map: T.beton([6, 4], '#9d9a94'), normalMap: N.beton([6, 4]), roughness: .55 }), mur: () => std({ map: T.brique([10, 2.5]), roughness: .95 }), plafond: '#3b3f44', lumiere: '#fff1d6', ambiance: .5, poutres: true, chemin: null, marquage: true },
  bureau: { sol: () => std({ map: T.bois([10, 6]), roughness: .4 }), mur: () => std({ map: TI.panneau([10, 3], '#ecebe7'), roughness: .85 }), plafond: '#f2f2ef', lumiere: '#fff6e8', ambiance: .7, poutres: false, chemin: null, verriere: true },
};
// style « hangar futuriste » : sol métal brillant, mezzanine, murs d'écrans, hologramme central, néons cyan
const SF = {
  sol: () => tex('sf-sol', 1024, 1024, (g, w, h) => { const r = rnd('sfs'); g.fillStyle = '#0a1120'; g.fillRect(0, 0, w, h); grain(g, w, h, r, .08, 20000, 2); g.strokeStyle = 'rgba(90,160,255,.28)'; g.lineWidth = 3; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(0, i * 256); g.lineTo(w, i * 256); g.stroke(); g.beginPath(); g.moveTo(i * 256, 0); g.lineTo(i * 256, h); g.stroke(); } g.strokeStyle = 'rgba(255,255,255,.05)'; g.lineWidth = 1; for (let i = 0; i < 16; i++) { g.beginPath(); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); } }, { rep: [6, 4] }),
  mur: () => tex('sf-mur', 512, 512, (g, w, h) => { const r = rnd('sfm'); g.fillStyle = '#0d1628'; g.fillRect(0, 0, w, h); grain(g, w, h, r, .06, 6000, 2); g.fillStyle = '#121d33'; for (let x = 0; x < w; x += 128) g.fillRect(x + 6, 10, 116, h - 20); g.strokeStyle = 'rgba(120,180,255,.18)'; g.lineWidth = 2; for (let x = 0; x < w; x += 128) g.strokeRect(x + 6, 10, 116, h - 20); g.fillStyle = 'rgba(60,170,255,.55)'; for (let x = 0; x < w; x += 128) g.fillRect(x + 62, 40, 4, h - 80); }, { rep: [8, 2] }),
  ecran: (seed, col) => tex('sf-ecr-' + seed + col, 512, 288, (g, w, h) => { const r = rnd(seed); const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#04122b'); gr.addColorStop(1, '#0a2a55'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const type = Math.floor(r() * 4); g.strokeStyle = 'rgba(90,200,255,.25)'; g.lineWidth = 1; for (let x = 0; x < w; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y < h; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    if (type === 0) { g.fillStyle = '#38bdf8'; for (let i = 0; i < 900; i++) { const a = r() * Math.PI * 2, x = w / 2 + Math.cos(a) * r() * 200, y = h / 2 + Math.sin(a) * r() * 110; if (Math.abs(Math.sin(x / 40) * Math.cos(y / 30)) > .3) g.fillRect(x, y, 2, 2); } g.strokeStyle = col; g.lineWidth = 2; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(r() * w, r() * h); g.quadraticCurveTo(w / 2, 0, r() * w, r() * h); g.stroke(); } }
    else if (type === 1) { g.strokeStyle = '#22d3ee'; g.lineWidth = 3; g.beginPath(); let y = h * .6; for (let x = 0; x < w; x += 8) { y = Math.max(30, Math.min(h - 20, y + (r() - .5) * 30)); x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.fillStyle = col; for (let i = 0; i < 12; i++) { const bh = 20 + r() * 90; g.fillRect(20 + i * 40, h - bh, 24, bh); } }
    else if (type === 2) { g.font = '14px monospace'; for (let i = 0; i < 16; i++) { g.fillStyle = r() < .2 ? col : r() < .5 ? '#7dd3fc' : '#e0f2fe'; g.fillText(['ALERTE', 'OK', 'SCAN', 'ACCÈS', 'FLUX', 'NOEUD', 'SYNC'][Math.floor(r() * 7)] + ' ' + Math.floor(r() * 99999).toString(16).toUpperCase() + ' ' + '█'.repeat(Math.floor(r() * 12)), 16, 22 + i * 16); } }
    else { for (let i = 0; i < 4; i++) { const cx = 70 + i * 120, cy = h / 2; g.strokeStyle = '#1e3a5f'; g.lineWidth = 10; g.beginPath(); g.arc(cx, cy, 40, 0, 7); g.stroke(); g.strokeStyle = i % 2 ? col : '#22d3ee'; g.beginPath(); g.arc(cx, cy, 40, -1.57, -1.57 + r() * 6); g.stroke(); g.fillStyle = '#e0f2fe'; g.font = 'bold 18px sans-serif'; g.textAlign = 'center'; g.fillText(Math.floor(r() * 100) + '%', cx, cy + 6); } }
    g.fillStyle = 'rgba(255,255,255,.06)'; g.fillRect(0, 0, w, 18); g.fillStyle = col; g.fillRect(0, 0, 90, 4); }),
  plaque: (num, nom, col) => tex(`sf-pl-${num}-${nom}-${col}`, 1024, 128, (g, w, h) => { g.fillStyle = '#060d1c'; g.fillRect(0, 0, w, h); g.strokeStyle = '#38bdf8'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6); g.fillStyle = '#0b1d3a'; g.fillRect(14, 14, 120, h - 28); g.strokeStyle = col; g.lineWidth = 4; g.strokeRect(14, 14, 120, h - 28); g.fillStyle = '#f0f9ff'; g.font = 'bold 64px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(num, 74, h / 2 + 3); g.textAlign = 'left'; let fs = 58; g.font = `bold ${fs}px sans-serif`; while (g.measureText(nom).width > w - 190 && fs > 24) { fs -= 2; g.font = `bold ${fs}px sans-serif`; } g.fillText(nom, 160, h / 2 + 3); }),
};
const salle = (id, props, col) => {
  if (!webgl) return null;
  const k = `sf1-${id}-${props.join(',')}-${col}`; if (IMG.has(k)) return IMG.get(k);
  const LW = 1260, LH = 450, R = rendu2(LW, LH), scene = new THREE.Scene(), r = rnd(id);
  const titre = (H.views?.[id]?.title || H.rooms?.[id]?.name || id), tl = (titre + ' ' + (H.views?.[id]?.zone || '')).toLowerCase();
  const num = String(H.rooms?.[id]?.num || (Object.keys(H.views || {}).indexOf(id) % 99) + 1).padStart(2, '0');
  scene.background = new THREE.Color('#030814'); scene.fog = new THREE.Fog('#040c1e', 30, 80);
  if (!SF.env) SF.env = new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(), .04).texture; scene.environment = SF.env; scene.environmentIntensity = .15;
  const LX = 18, HT = 13, ZF = -9, ZA = 14, MZ = 5.4;
  const lum = (c, i = 3) => M.lum(c, i), cyan = '#38bdf8';
  // sol brillant, murs, plafond
  const sol = new THREE.Mesh(new THREE.PlaneGeometry(LX * 2, ZA - ZF), std({ map: SF.sol(), roughness: .18, metalness: .7, envMapIntensity: 1.4 })); sol.rotation.x = -Math.PI / 2; sol.position.z = (ZF + ZA) / 2; scene.add(sol);
  const murM = std({ map: SF.mur(), roughness: .5, metalness: .4 });
  const fond = new THREE.Mesh(new THREE.PlaneGeometry(LX * 2, HT), murM); fond.position.set(0, HT / 2, ZF); scene.add(fond);
  [-1, 1].forEach(s => { const m = new THREE.Mesh(new THREE.PlaneGeometry(ZA - ZF, HT), murM); m.rotation.y = -s * Math.PI / 2; m.position.set(s * LX, HT / 2, (ZF + ZA) / 2); scene.add(m); });
  const plaf = new THREE.Mesh(new THREE.PlaneGeometry(LX * 2, ZA - ZF), M.peint('#050a16', .8)); plaf.rotation.x = Math.PI / 2; plaf.position.set(0, HT, (ZF + ZA) / 2); scene.add(plaf);
  // plafond : grand anneau lumineux, poutres rayonnantes, spots
  const ring = new THREE.Mesh(new THREE.TorusGeometry(5.5, .18, 12, 80), lum(cyan, 2.2)); ring.rotation.x = Math.PI / 2; ring.position.set(0, HT - .8, 1); scene.add(ring);
  const ring2 = ring.clone(); ring2.scale.setScalar(.6); ring2.position.y = HT - 1.3; scene.add(ring2);
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, b = box(.35, .35, 14, M.metal('#1e293b', .4), Math.cos(a) * 7, HT - .5, 1 + Math.sin(a) * 7, false); b.rotation.y = -a + Math.PI / 2; scene.add(b); }
  for (let x = -LX + 2; x < LX; x += 3) for (let z = ZF + 2; z < ZA; z += 4) if (Math.hypot(x, z - 1) > 8) scene.add(box(.9, .06, .5, lum('#dbeafe', 1.1), x, HT - .05, z, false));
  // mur du fond : grand mur d'écrans au rez-de-chaussée et à l'étage
  const ecran = (w, h, x, y, z, ry = 0, s = 'e') => { const g = new THREE.Group(); g.add(box(w + .3, h + .3, .2, M.noir(), 0, 0, -.12, false)); const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: SF.ecran(id + s, col), toneMapped: false })); g.add(p); g.position.set(x, y, z); g.rotation.y = ry; scene.add(g); };
  ecran(7.5, 3.6, -9.5, 2.9, ZF + .3, 0, 'a'); ecran(7.5, 3.6, 9.5, 2.9, ZF + .3, 0, 'b'); ecran(5, 2.6, 0, 9.6, ZF + .3, 0, 'c');
  [-11, -5.5, 5.5, 11].forEach((x, i) => ecran(4.4, 2.4, x, 9.4, ZF + .3, 0, 'd' + i));
  // mezzanine sur trois côtés, avec garde-corps vitré et liseré lumineux
  const dalle = M.metal('#111c30', .35), liseret = lum(cyan, 2.6), verreGC = new THREE.MeshPhysicalMaterial({ color: '#7dd3fc', transparent: true, opacity: .14, roughness: .05, metalness: 0 });
  const mezz = (w, d, x, z) => { scene.add(box(w, .45, d, dalle, x, MZ, z)); };
  mezz(LX * 2, 4, 0, ZF + 2); mezz(6, ZA - ZF - 6, -LX + 3, (ZF + ZA) / 2 + 1); mezz(6, ZA - ZF - 6, LX - 3, (ZF + ZA) / 2 + 1);
  const garde = (l, x, z, ry) => { const g = new THREE.Group(); g.add(box(l, .08, .08, liseret, 0, -.22, 0, false)); const v = new THREE.Mesh(new THREE.PlaneGeometry(l, 1.1), verreGC); v.position.y = .55; g.add(v); g.add(box(l, .06, .1, lum('#93c5fd', 1.2), 0, 1.12, 0, false)); g.position.set(x, MZ + .22, z); g.rotation.y = ry; scene.add(g); };
  garde(LX * 2 - 12, 0, ZF + 4, 0); garde(ZA - ZF - 8, -LX + 6, (ZF + ZA) / 2 + 2, Math.PI / 2); garde(ZA - ZF - 8, LX - 6, (ZF + ZA) / 2 + 2, Math.PI / 2);
  // piliers avec bandes lumineuses
  [[-12, 4], [12, 4], [-12, ZA - 2], [12, ZA - 2]].forEach(([x, z]) => { scene.add(box(.8, MZ, .8, M.metal('#1a2438', .3), x, MZ / 2, z)); scene.add(box(.1, MZ - .6, .82, lum(col, 2.5), x, MZ / 2, z, false)); });
  // hologramme central adapté au thème de la salle
  const holo = new THREE.Group(), hm = c => new THREE.MeshBasicMaterial({ color: c, wireframe: true, transparent: true, opacity: .85, toneMapped: false }), hp = c => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: .35, toneMapped: false });
  const forme = /\bsoc\b|sécur|défens|bouclier|bunker|crise|alerte|pare-feu|red team|blue team|incident|menace/.test(tl) ? 'bouclier' : /data|serveur|centre de donn|cloud|stockage|réplication|conteneur/.test(tl) || props.includes('racks') ? 'tour' : /spati|orbit|satell|fusée|navette|aéro|spaceport|lune/.test(tl) ? 'fusee' : /quant|atome|photon|énergie|électr/.test(tl) ? 'atome' : /\bia\b|atlas|neur|intellig|cerveau|synthet/.test(tl) ? 'cerveau' : /labo|chimi|bio|adn|matter|matér|scien|chimera/.test(tl) || props.includes('bench') ? 'adn' : 'globe';
  if (forme === 'globe') { holo.add(new THREE.Mesh(new THREE.SphereGeometry(2.2, 28, 18), hm('#7dd3fc'))); holo.add(new THREE.Mesh(new THREE.SphereGeometry(2.1, 32, 24), hp('#0ea5e9'))); const o = new THREE.Mesh(new THREE.TorusGeometry(3, .03, 6, 80), hm(col)); o.rotation.x = 1.2; holo.add(o); }
  if (forme === 'tour') for (let i = 0; i < 6; i++) { const c = new THREE.Mesh(new THREE.BoxGeometry(2.2 - i * .15, .6, 2.2 - i * .15), i % 2 ? hm('#7dd3fc') : hp(col)); c.position.y = -1.8 + i * .75; holo.add(c); }
  if (forme === 'adn') for (let i = 0; i < 26; i++) { const a = i * .5, y = -2.4 + i * .19; [0, Math.PI].forEach((d, j) => { const s = new THREE.Mesh(new THREE.SphereGeometry(.16, 10, 8), hp(j ? col : '#7dd3fc')); s.material.opacity = .9; s.position.set(Math.cos(a + d) * 1.2, y, Math.sin(a + d) * 1.2); holo.add(s); }); if (i % 2 === 0) { const b = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, 2.4, 4), hm('#e0f2fe')); b.rotation.z = Math.PI / 2; b.rotation.y = -a; b.position.y = y; holo.add(b); } }
  if (forme === 'fusee') { const c1 = new THREE.Mesh(new THREE.CylinderGeometry(.7, .7, 3.2, 16, 4), hm('#7dd3fc')); holo.add(c1); const c2 = new THREE.Mesh(new THREE.ConeGeometry(.7, 1.4, 16), hm(col)); c2.position.y = 2.3; holo.add(c2); [0, 2.1, 4.2].forEach(a => { const f = new THREE.Mesh(new THREE.BoxGeometry(.05, 1, .8), hp('#7dd3fc')); f.position.set(Math.cos(a) * .8, -1.3, Math.sin(a) * .8); f.rotation.y = -a; holo.add(f); }); }
  if (forme === 'bouclier') { const s = new THREE.Mesh(new THREE.IcosahedronGeometry(2.2, 1), hm('#7dd3fc')); holo.add(s); holo.add(new THREE.Mesh(new THREE.IcosahedronGeometry(1.2, 0), hp(col))); }
  if (forme === 'atome') { holo.add(new THREE.Mesh(new THREE.SphereGeometry(.6, 16, 12), hp(col))); [0, 1.05, 2.1].forEach(a => { const o = new THREE.Mesh(new THREE.TorusGeometry(2.2, .04, 6, 80), hm('#7dd3fc')); o.rotation.set(Math.PI / 2 + .3, a, 0); holo.add(o); }); }
  if (forme === 'cerveau') { const s = new THREE.Mesh(new THREE.IcosahedronGeometry(2, 2), hm('#7dd3fc')); s.scale.set(1.2, .9, 1); holo.add(s); for (let i = 0; i < 30; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(.09, 6, 4), hp(col)); p.material.opacity = 1; p.position.set((r() - .5) * 4, (r() - .5) * 3, (r() - .5) * 3); holo.add(p); } }
  holo.position.set(0, 3.6, 1.5); holo.rotation.y = r() * 3; scene.add(holo);
  // socle, faisceau lumineux du plafond, anneaux au sol
  scene.add(cyl(3.2, 3.6, .5, M.metal('#0f1a2e', .3), 48, 0, .25, 1.5)); const rs = new THREE.Mesh(new THREE.TorusGeometry(3.25, .07, 8, 96), lum(cyan, 6)); rs.rotation.x = Math.PI / 2; rs.position.set(0, .52, 1.5); scene.add(rs);
  const rs2 = new THREE.Mesh(new THREE.TorusGeometry(4.6, .04, 8, 96), lum(col, 3)); rs2.rotation.x = Math.PI / 2; rs2.position.set(0, .03, 1.5); scene.add(rs2);
  const faisceau = new THREE.Mesh(new THREE.CylinderGeometry(.5, 1.6, HT - 1, 32, 1, true), new THREE.MeshBasicMaterial({ color: '#38bdf8', transparent: true, opacity: .07, side: THREE.DoubleSide, depthWrite: false, toneMapped: false })); faisceau.position.set(0, (HT - 1) / 2 + .5, 1.5); scene.add(faisceau);
  // postes de travail en arc autour de l'hologramme, écrans allumés
  const poste = (x, z, ry, s) => { const g = new THREE.Group(); g.add(box(2.2, .1, 1, M.metal('#1e293b', .4), 0, 1.4, 0)); g.add(box(.12, 1.4, .8, M.metal('#0f172a', .4), 0, .7, 0)); [-0.55, .55].forEach((dx, j) => { const e = new THREE.Mesh(new THREE.PlaneGeometry(.95, .6), new THREE.MeshBasicMaterial({ map: SF.ecran(id + s + j, col), toneMapped: false })); e.position.set(dx, 2.05, -.3); e.rotation.x = -.1; g.add(e); g.add(box(1, .65, .05, M.noir(), dx, 2.05, -.34, false)); }); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); };
  for (let i = 0; i < 7; i++) { const a = -1.15 + i * .38, R2_ = 7; poste(Math.sin(a) * R2_, 1.5 + Math.cos(a) * R2_ * .55 + 1.5, a + Math.PI, 'p' + i); }
  // l'équipement propre à la salle, dans des alcôves vitrées à gauche et à droite
  const alc = (p, x, rot, s) => { const f = PROPS[p] || PROPS.desk, o = f(col, rnd(id + s)); o.scale.setScalar(Math.min(1.1, 7 / (o.userData.w || 4))); o.rotation.y = rot; o.position.set(x, 0, ZF + 5.5); scene.add(o); scene.add(box(9, .12, .12, lum(col, 3), x > 0 ? x - 3 : x + 3, MZ - .3, ZF + 9.2, false)); };
  alc(props[0] || 'desk', -LX + 2.2, Math.PI / 2, 'a'); alc(props[1] || props[0] || 'shelves', LX - 2.2, -Math.PI / 2, 'b');
  // personnes : au rez-de-chaussée et sur la mezzanine
  const perso = (x, y, z, c) => { const g = new THREE.Group(), t = M.peint(c, .7); g.add(cyl(.28, .24, 1.3, t, 10, 0, y + .95, 0)); g.add(new THREE.Mesh(new THREE.SphereGeometry(.24, 12, 10), M.peint('#c9a27e', .6))); g.children[1].position.y = y + 1.85; g.add(cyl(.1, .1, .8, M.peint('#111827', .7), 6, -.12, y + .4, 0)); g.add(cyl(.1, .1, .8, M.peint('#111827', .7), 6, .12, y + .4, 0)); g.position.set(x, 0, z); scene.add(g); };
  const COLS = ['#2f4f8f', '#55657d', '#3a4660', '#6b7a90', '#41506a'];
  for (let i = 0; i < 7; i++) perso(-10 + r() * 20, 0, 5 + r() * 6, COLS[i % 5]);
  for (let i = 0; i < 6; i++) perso(-15 + r() * 30, MZ + .22, ZF + 1 + r() * 2.2, COLS[(i + 2) % 5]);
  // plaque : numéro et nom de la salle, en haut du mur du fond
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(14, 1.75), new THREE.MeshBasicMaterial({ map: SF.plaque(num, titre.toUpperCase().slice(0, 34), col), toneMapped: false })); pl.position.set(0, HT - 2.1, ZF + .35); scene.add(pl);
  // lumières : bleu nuit, néons, cœur lumineux de l'hologramme
  scene.add(new THREE.HemisphereLight('#2563eb', '#020617', .3));
  const pc = new THREE.PointLight('#38bdf8', 28, 18, 1.8); pc.position.set(0, 3.6, 1.5); scene.add(pc);
  const pa = new THREE.PointLight(col, 18, 16, 1.8); pa.position.set(0, MZ + 3, ZF + 3); scene.add(pa);
  [-12, 12].forEach(x => { const s = new THREE.SpotLight('#93c5fd', 40, 30, .6, .6, 1.5); s.position.set(x, HT - .5, 6); s.target.position.set(x * .4, 0, 0); scene.add(s, s.target); });
  const d = new THREE.DirectionalLight('#bfdbfe', .25); d.position.set(5, 20, 15); scene.add(d);
  // caméra : depuis l'entrée, légèrement en hauteur, pour voir les deux niveaux
  const cam = new THREE.PerspectiveCamera(52, LW / LH, .3, 200); const dx = (r() - .5) * 2; cam.position.set(dx, 4.8, ZA - .5); cam.lookAt(dx * .2, 5.2, ZF);
  R.toneMappingExposure = .95; const pp = effets(R, scene, cam, LW, LH, { ao: true, bloom: [.55, .8] }); pp.render(); const url = R.domElement.toDataURL('image/jpeg', .9); pp.dispose(); IMG.set(k, url); libere(scene); return url;
};
const libere = scene => { scene.traverse(o => { if (o.isMesh && o.geometry) o.geometry.dispose(); }); };


/* ---------------------------------------------------------------- le quai de chargement en 3D */
let quaiCourant = null;
const quai3d = (conteneur, { attente = 0, arrivee = false, nuitForce } = {}) => {
  if (!webgl) return false;
  quaiCourant?.();
  const n = nuitForce ?? nuit(), r = rnd('quai');
  const wrap = document.createElement('div'); wrap.className = 'h3d-quai'; wrap.innerHTML = '<canvas aria-hidden="true"></canvas><div class="h3d-quai-leg"></div>'; conteneur.prepend(wrap);
  const cv = wrap.querySelector('canvas'), leg = wrap.querySelector('.h3d-quai-leg');
  const R = nouveauRendu(cv); R.setPixelRatio(Math.min(devicePixelRatio, mobile() ? 1.5 : 2)); R.toneMappingExposure = 1;
  const scene = new THREE.Scene(); scene.background = new THREE.Color(n ? '#0a0e16' : '#1b2129'); scene.fog = new THREE.Fog(scene.background, 40, 90);
  scene.environment = envHDR(R, 'labo') || new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .55;
  hdrPret.then(() => { const e = envHDR(R, 'labo'); if (e) scene.environment = e; });
  // sol en béton ciré avec marquages
  const sol = new THREE.Mesh(new THREE.PlaneGeometry(70, 40), std({ map: T.sol([8, 5]), normalMap: N.beton([8, 5]), roughness: .4, metalness: 0 })); sol.rotation.x = -Math.PI / 2; sol.receiveShadow = true; scene.add(sol);
  const jaune = mat('jauneSol', () => std({ color: '#e3b505', roughness: .6 }));
  [-9, 9].forEach(z => scene.add(box(46, .02, .18, jaune, 0, .01, z, false)));
  for (let i = -3; i <= 3; i++) scene.add(box(.18, .02, 6, jaune, i * 6.5, .01, -12, false));
  // murs en bardage, portes de quai
  const murFond = box(70, 12, .4, M.tole('#59636c'), 0, 6, -16); scene.add(murFond);
  scene.add(box(.4, 12, 32, M.tole('#59636c'), -24, 6, 0), box(.4, 12, 32, M.tole('#59636c'), 24, 6, 0));
  const portes = [];
  [-13, 0, 13].forEach((x, k) => {
    scene.add(box(6.4, .5, .6, M.metal('#3a4047', .5), x, 5.2, -15.6)); scene.add(box(.35, 5.2, .6, M.metal('#e3b505', .5), x - 3.2, 2.6, -15.6), box(.35, 5.2, .6, M.metal('#e3b505', .5), x + 3.2, 2.6, -15.6));
    const rideau = box(6, 4.8, .12, M.tole('#7f8a93'), x, 2.6, -15.7); scene.add(rideau); portes.push(rideau);
    scene.add(box(6, .25, 2.2, M.metal('#4a5057', .5), x, .12, -14.4));
    [-2.6, 2.6].forEach(dx => scene.add(box(.5, .9, .4, M.noir(), x + dx, 1.1, -15.4)));
    scene.add(box(.5, .5, .15, M.lum(k === 1 ? '#22c55e' : '#ef4444', n ? 4 : 2), x + 3.9, 4.2, -15.7, false));
  });
  // dehors : camion (visible quand le rideau est levé)
  const camion = new THREE.Group(); const remorque = box(5.6, 4.4, 16, M.peint('#e8eaed', .5), 0, 2.9, 0); camion.add(remorque); camion.add(box(5.6, .3, 16, M.noir(), 0, .55, 0)); for (let i = 0; i < 3; i++) [-2.4, 2.4].forEach(dx => { const w = cyl(.6, .6, .5, M.noir(), 16, dx, .6, 5 + i * 1.5); w.rotation.z = Math.PI / 2; camion.add(w); });
  camion.add(box(5.62, 1, 16.02, M.peint('#f2c230', .5), 0, 4.2, 0)); camion.add(box(5.4, 4.2, .1, M.peint('#9aa1a8', .6), 0, 2.9, -8.02));
  const fondCam = box(4.8, 3.6, .05, M.lum('#ffefc8', n ? .6 : .3), 0, 2.9, -7.9, false); camion.add(fondCam);
  camion.position.set(0, 0, -24.5); scene.add(camion);
  // rayonnages
  const etag = (x, z, rot) => { const g = new THREE.Group(); const bleu = M.peint('#1f4e9c', .5), orange = M.peint('#e8731c', .5); for (const dx of [0, 2.8, 5.6]) for (const dz of [0, 1.3]) g.add(box(.12, 6.2, .12, bleu, dx, 3.1, dz)); for (let j = 0; j < 4; j++) { [0, 1.3].forEach(dz => g.add(box(5.7, .14, .1, orange, 2.8, .6 + j * 1.75, dz))); for (let i = 0; i < 2; i++) { const pal = box(2.4, .15, 1.2, M.peint('#b9935e', .9), 1.4 + i * 2.8, .72 + j * 1.75, .65); g.add(pal); for (let b = 0; b < 4; b++) if (r() < .85) { const h2 = .5 + r() * .5; g.add(box(1.05, h2, .55, M.peint(['#b08a5a', '#a07a4c', '#c09a68', '#8c6c44'][b], .9), .85 + i * 2.8 + (b % 2) * 1.15, .8 + j * 1.75 + h2 / 2, .35 + Math.floor(b / 2) * .6)); } } } g.position.set(x, 0, z); g.rotation.y = rot; g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); scene.add(g); };
  etag(-21, -4, Math.PI / 2); etag(-21, 4, Math.PI / 2); etag(19.7, -4, -Math.PI / 2); etag(19.7, 4, -Math.PI / 2);
  // colis en attente sur palettes près des portes
  const pile = new THREE.Group(); scene.add(pile);
  for (let i = 0; i < Math.min(24, attente); i++) { const p = Math.floor(i / 8), k = i % 8, h2 = .45 + r() * .25; const c = box(.9, h2, .7, M.peint(['#b08a5a', '#a07a4c', '#c09a68'][i % 3], .9), -14 + p * 1.6 + (k % 2) * .95, .3 + Math.floor(k / 2) * .55 + h2 / 2, -10 + (k % 4 > 1 ? .75 : 0)); pile.add(c); }
  for (let p = 0; p < 3; p++) pile.add(box(1.9, .25, 1.5, M.peint('#b9935e', .9), -13.5 + p * 1.6, .13, -9.6));
  // chariot élévateur
  const fen = new THREE.Group(), corps = M.peint('#e3b505', .45);
  fen.add(box(1.4, 1, 2.2, corps, 0, .8, 0)); fen.add(box(1.4, .9, .9, M.noir(), 0, .75, -1.1)); fen.add(box(1.2, .1, 1.3, M.noir(), 0, 2.4, .1));
  [[-.6, .7], [.6, .7], [-.6, -.7], [.6, -.7]].forEach(([dx, dz]) => fen.add(box(.06, 1.2, .06, M.noir(), dx, 1.8, dz)));
  [[-.7, .8], [.7, .8], [-.7, -.6], [.7, -.6]].forEach(([dx, dz]) => { const w = cyl(.38, .38, .3, M.noir(), 14, dx, .38, dz); w.rotation.z = Math.PI / 2; fen.add(w); });
  const mat2 = new THREE.Group(); mat2.add(box(.12, 2.8, .12, M.metal('#3a4047'), -.45, 1.4, 0), box(.12, 2.8, .12, M.metal('#3a4047'), .45, 1.4, 0)); const fourche = new THREE.Group(); fourche.add(box(.12, .06, 1.2, M.metal('#555'), -.3, 0, .6), box(.12, .06, 1.2, M.metal('#555'), .3, 0, .6)); const charge = new THREE.Group(); charge.add(box(1.2, .14, 1.1, M.peint('#b9935e', .9), 0, .1, .6)); for (let b = 0; b < 4; b++) charge.add(box(.55, .45, .5, M.peint(['#b08a5a', '#a07a4c'][b % 2], .9), -.28 + (b % 2) * .56, .4, .35 + Math.floor(b / 2) * .52)); fourche.add(charge); fourche.position.y = .25; mat2.add(fourche); mat2.position.z = 1.2; fen.add(mat2);
  const gyro = box(.2, .2, .2, M.lum('#ff9f1c', 4), 0, 2.55, .1, false); fen.add(gyro);
  fen.traverse(o => { if (o.isMesh) o.castShadow = true; }); scene.add(fen);
  // ouvriers (silhouettes avec gilet)
  const ouvrier = (x, z) => { const g = new THREE.Group(), tissu = M.peint('#2b3340', .8); g.add(box(.18, .85, .2, tissu, -.12, .45, 0), box(.18, .85, .2, tissu, .12, .45, 0)); g.add(box(.55, .7, .3, M.peint('#ff7a00', .6), 0, 1.25, 0)); g.add(box(.56, .08, .31, M.lum('#e5e7eb', 1.2), 0, 1.3, 0, false)); const tete = new THREE.Mesh(new THREE.SphereGeometry(.17, 14, 10), M.peint('#c9a27e', .7)); tete.position.y = 1.78; g.add(tete); const casque = new THREE.Mesh(new THREE.SphereGeometry(.19, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), M.peint('#f2c230', .4)); casque.position.y = 1.82; g.add(casque); g.position.set(x, 0, z); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); scene.add(g); return g; };
  const gens = [ouvrier(-6, -9), ouvrier(5, -11), ouvrier(-15, 2)];
  // éclairage : lampes de grande hauteur
  scene.add(new THREE.HemisphereLight('#e8eef5', '#2a2a26', n ? .5 : .8));
  const sun = new THREE.DirectionalLight('#fff3df', n ? .6 : 1.4); sun.position.set(10, 30, 18); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); const sc = sun.shadow.camera; sc.left = -30; sc.right = 30; sc.top = 20; sc.bottom = -20; sc.near = 5; sc.far = 80; sun.shadow.bias = -.0005; scene.add(sun);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const x = -15 + i * 10, z = -6 + j * 10; scene.add(cyl(.8, 1.1, .5, M.metal('#9aa3ab', .4), 16, x, 11.4, z)); scene.add(box(1.3, .05, 1.3, M.lum('#fff6e0', 4), x, 11.15, z, false)); const sp = new THREE.SpotLight('#fff1d6', 260, 30, .9, .5, 1.6); sp.position.set(x, 11, z); sp.target.position.set(x, 0, z); scene.add(sp, sp.target); }
  scene.add(box(70, .4, 32, M.tole('#4a525a'), 0, 12, 0, false));
  // caméra
  const cam = new THREE.PerspectiveCamera(mobile() ? 58 : 42, 2, .5, 200); cam.position.set(14, 9, 20); const cible = new THREE.Vector3(-1, 2.5, -6); cam.lookAt(cible);
  const ctl = new OrbitControls(cam, cv); ctl.target.copy(cible); ctl.enableDamping = true; ctl.minDistance = 10; ctl.maxDistance = 40; ctl.maxPolarAngle = Math.PI / 2.15; ctl.minAzimuthAngle = -1.1; ctl.maxAzimuthAngle = 1.1; ctl.enablePan = false;
  let compo = null; const taille = () => { const w = wrap.clientWidth || 800, h = wrap.clientHeight || 360; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); compo?.dispose?.(); compo = effets(R, scene, cam, w, h, { ao: !mobile(), bloom: n ? [.5, .8] : [.18, .95] }); };
  const ro = new ResizeObserver(taille); ro.observe(wrap); taille();
  let vu = true; const io = new IntersectionObserver(([e]) => { vu = e.isIntersecting; }); io.observe(wrap);
  // trajet du chariot : de la porte centrale aux rayonnages et retour
  const P = [[0, -11], [-6, -4], [-15, -4], [-6, 4], [8, 4], [14, -4], [6, -10]]; let seg = 0, u = 0, levee = 0;
  let vivant = true, t0 = performance.now(), dern = t0;
  const anim = { camion: arrivee ? 0 : 1 };
  const boucle = now => {
    if (!vivant) return; if (!wrap.isConnected) return fin(); requestAnimationFrame(boucle); if (!vu || document.hidden) { dern = now; return; }
    const dt = Math.min(.05, (now - dern) / 1000), t = (now - t0) / 1000; dern = now;
    anim.camion = Math.min(1, anim.camion + dt / 9);
    const ac = anim.camion, ease = 1 - Math.pow(1 - ac, 3); camion.position.z = -48 + (-24.5 + 48) * ease;
    const ouvre = Math.max(0, Math.min(1, (ac - .75) * 4)); portes[1].position.y = 2.6 + ouvre * 4.4; portes[1].scale.y = 1 - ouvre * .85;
    leg.textContent = ac < 1 ? '🚚 Un camion se met à quai…' : `📦 ${attente} colis à traiter · chariot en service`;
    const [ax, az] = P[seg], [bx, bz] = P[(seg + 1) % P.length], L = Math.hypot(bx - ax, bz - az); u += dt * 3.2 / L;
    if (u >= 1) { u = 0; seg = (seg + 1) % P.length; }
    fen.position.set(ax + (bx - ax) * u, 0, az + (bz - az) * u); const cibleRot = Math.atan2(bx - ax, bz - az); fen.rotation.y += ((cibleRot - fen.rotation.y + Math.PI * 3) % (Math.PI * 2) - Math.PI) * Math.min(1, dt * 4);
    levee += ((seg === 2 || seg === 5 ? 1.6 : .25) - levee) * dt * 1.5; fourche.position.y = levee; charge.visible = seg < 3 || seg > 4;
    gyro.material.emissiveIntensity = Math.sin(t * 10) > 0 ? 5 : .5;
    gens.forEach((g, k) => { g.position.x += Math.sin(t * .4 + k * 2) * dt * .8; g.rotation.y = Math.sin(t * .4 + k * 2) > 0 ? Math.PI / 2 : -Math.PI / 2; g.children[0].rotation.x = Math.sin(t * 6 + k) * .4; g.children[1].rotation.x = -Math.sin(t * 6 + k) * .4; });
    ctl.update(); compo.render();
  };
  const fin = () => { vivant = false; ro.disconnect(); io.disconnect(); ctl.dispose(); compo?.dispose?.(); R.dispose(); if (quaiCourant === fin) quaiCourant = null; };
  quaiCourant = fin; requestAnimationFrame(boucle);
  return true;
};


/* ---------------------------------------------------------------- le Foyer en 3D */
let foyerCourant = null;
const foyer3d = (conteneur, { postits = 0, cafe = null } = {}) => {
  if (!webgl) return null;
  foyerCourant?.();
  const n = nuit(), r = rnd('foyer');
  const wrap = document.createElement('div'); wrap.className = 'h3d-quai h3d-foyer'; wrap.innerHTML = '<canvas aria-hidden="true"></canvas><div class="h3d-quai-leg">☕ Clique la machine à café · glisse pour regarder autour</div>'; conteneur.prepend(wrap);
  const cv = wrap.querySelector('canvas');
  const R = nouveauRendu(cv); R.setPixelRatio(Math.min(devicePixelRatio, mobile() ? 1.5 : 2)); R.toneMappingExposure = 1.05;
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#14110e');
  scene.environment = envHDR(R, 'labo') || new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .45;
  hdrPret.then(() => { const e = envHDR(R, 'labo'); if (e) scene.environment = e; });
  // pièce : parquet, murs en brique et béton, grande baie vitrée
  const sol = new THREE.Mesh(new THREE.PlaneGeometry(30, 20), std({ map: T.bois([6, 4]), roughness: .55 })); sol.rotation.x = -Math.PI / 2; sol.receiveShadow = true; scene.add(sol);
  const tapis = box(7, .03, 4.6, std({ map: tex('tapis', 256, 256, (g, w, h) => { g.fillStyle = '#7b3f2a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d8b07a'; g.lineWidth = 6; g.strokeRect(14, 14, w - 28, h - 28); g.strokeStyle = 'rgba(216,176,122,.5)'; g.lineWidth = 2; g.strokeRect(30, 30, w - 60, h - 60); grain(g, w, h, rnd('t'), .15, 4000); }), roughness: 1 }), 0, .02, 1.2, false); scene.add(tapis);
  const murB = new THREE.Mesh(new THREE.PlaneGeometry(30, 9), std({ map: T.brique([6, 2]), roughness: .95 })); murB.position.set(0, 4.5, -6); murB.receiveShadow = true; scene.add(murB);
  const murG = new THREE.Mesh(new THREE.PlaneGeometry(20, 9), std({ map: T.beton([3, 1.4], '#bdb6aa'), roughness: .9 })); murG.rotation.y = Math.PI / 2; murG.position.set(-11, 4.5, 2); scene.add(murG);
  // baie vitrée à droite, avec la ville
  const dehors = tex('foyer-dehors' + n, 512, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, n ? '#0b1530' : '#8ec5f0'); gr.addColorStop(1, n ? '#26355a' : '#dcecf7'); g.fillStyle = gr; g.fillRect(0, 0, w, h); const rr = rnd('ville'); for (let i = 0; i < 22; i++) { const bw = 14 + rr() * 30, bh = 40 + rr() * 140, x = rr() * w; g.fillStyle = n ? '#0a0f1a' : '#7d8b96'; g.fillRect(x, h - bh, bw, bh); if (n) { g.fillStyle = '#ffd98a'; for (let k = 0; k < 10; k++) g.fillRect(x + 2 + rr() * (bw - 4), h - bh + 4 + rr() * (bh - 8), 2, 3); } } });
  const baie = new THREE.Mesh(new THREE.PlaneGeometry(14, 6), new THREE.MeshBasicMaterial({ map: dehors })); baie.rotation.y = -Math.PI / 2; baie.position.set(11, 4, 1); scene.add(baie);
  for (let i = 0; i <= 4; i++) scene.add(box(.15, 6.2, .15, M.metal('#2b2f35', .4), 10.95, 4, -6 + i * 3.5));
  // canapés
  const canape = (x, z, rot, c) => { const g = new THREE.Group(), tissu = M.peint(c, .95); g.add(box(4.2, .6, 1.7, tissu, 0, .55, 0)); g.add(box(4.2, 1.1, .45, tissu, 0, 1.15, -.65)); g.add(box(.45, .9, 1.7, tissu, -1.9, .85, 0), box(.45, .9, 1.7, tissu, 1.9, .85, 0)); for (let k = 0; k < 2; k++) g.add(box(1.7, .3, 1.3, M.peint(c, .9), -.9 + k * 1.8, .95, .1)); [[-1.9, -.7], [1.9, -.7], [-1.9, .7], [1.9, .7]].forEach(([a, b]) => g.add(box(.12, .25, .12, M.peint('#2a1d12', .6), a, .12, b))); g.position.set(x, 0, z); g.rotation.y = rot; g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); scene.add(g); return g; };
  canape(-1, -2.2, 0, '#3d5a73'); canape(-5.6, 1.6, Math.PI / 2, '#8a4b32'); canape(3.6, 4.2, Math.PI, '#4e5b3a');
  const table = new THREE.Group(); table.add(box(3, .12, 1.6, std({ map: T.bois([1, 1]), roughness: .4 }), 0, .55, 0)); [[-1.3, -.65], [1.3, -.65], [-1.3, .65], [1.3, .65]].forEach(([a, b]) => table.add(box(.1, .5, .1, M.metal('#222'), a, .27, b))); [[-.6, 0], [.5, .2]].forEach(([a, b]) => { table.add(cyl(.11, .09, .2, M.peint('#f4f1ea', .3), 16, a, .72, b)); }); table.position.set(-.5, 0, 1.2); table.traverse(o => { if (o.isMesh) o.castShadow = true; }); scene.add(table);
  // mur à messages (liège) avec post-it
  const liege = box(6.5, 3.4, .12, std({ map: tex('liege', 256, 256, (g, w, h) => { g.fillStyle = '#b98b55'; g.fillRect(0, 0, w, h); grain(g, w, h, rnd('l'), .4, 16000, 2); }), roughness: 1 }), 2.5, 4, -5.9); scene.add(liege); scene.add(box(6.8, 3.7, .08, M.peint('#3b2a1a', .6), 2.5, 4, -5.95));
  const coul = ['#fff6b3', '#d9f0ff', '#ffd9d0', '#e1f2e5', '#f2e3ff'];
  for (let i = 0; i < Math.min(30, Math.max(3, postits)); i++) { const p = box(.55, .55, .02, M.peint(coul[i % 5], .8), -.4 + (i % 10) * .62 + (r() - .5) * .1, 5.3 - Math.floor(i / 10) * .95 + (r() - .5) * .1, -5.82, false); p.rotation.z = (r() - .5) * .3; scene.add(p); scene.add(box(.06, .06, .04, M.peint('#d33', .4), p.position.x, p.position.y + .2, -5.79, false)); }
  // coin café : comptoir et machine
  const comptoir = box(4, 1.1, 1, std({ map: T.bois([2, 1]), roughness: .5 }), -7.6, .55, -5.2); scene.add(comptoir); scene.add(box(4.1, .08, 1.1, M.peint('#e6e2da', .2), -7.6, 1.14, -5.2));
  const machine = new THREE.Group(); machine.add(box(1, 1.3, .8, M.metal('#c7ccd1', .25), 0, .65, 0)); machine.add(box(.8, .25, .05, M.lum('#22c55e', 1.5), 0, 1.05, .41, false)); machine.add(box(.5, .08, .4, M.noir(), 0, .25, .25)); const tasse = cyl(.1, .08, .18, M.peint('#f4f1ea', .3), 14, 0, .38, .25); tasse.visible = false; machine.add(tasse); machine.position.set(-8.6, 1.18, -5.3); machine.traverse(o => { if (o.isMesh) { o.castShadow = true; o.userData.cafe = true; } }); scene.add(machine);
  const vapeur = Array.from({ length: 6 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(.08, 8, 6), mat('vap2', () => std({ color: '#fff', transparent: true, opacity: .4, depthWrite: false }))); m.visible = false; scene.add(m); return m; });
  // lampe sur pied, plantes, borne d'arcade, écran
  const lampe = new THREE.Group(); lampe.add(cyl(.05, .05, 2.6, M.metal('#222'), 8, 0, 1.3, 0)); lampe.add(cyl(.3, .45, .45, M.lum('#ffd9a0', 1.2), 18, 0, 2.7, 0)); lampe.position.set(-8.6, 0, 3.8); scene.add(lampe);
  const lampL = new THREE.PointLight('#ffcf8a', 14, 10, 1.6); lampL.position.set(-8.6, 2.5, 3.8); scene.add(lampL);
  [[-9.6, -2.5], [9.4, 5.5], [6.8, -5]].forEach(([x, z]) => { const p = PROPS.plant('#3f7a35', r); p.scale.setScalar(1.4); p.position.set(x, 0, z); scene.add(p); });
  const borne = new THREE.Group(); borne.add(box(1.1, 2.4, 1, M.peint('#1e1b4b', .5), 0, 1.2, 0)); borne.add(box(.9, .7, .05, std({ color: '#000', emissive: '#fff', emissiveMap: ecran('arcade', '#f472b6'), emissiveIntensity: 1.1 }), 0, 1.75, .51, false)); borne.add(box(1, .12, .4, M.peint('#f472b6', .4), 0, 1.2, .55)); borne.position.set(8.8, 0, -4.2); borne.rotation.y = -.5; scene.add(borne);
  const tv = box(3.2, 1.8, .08, std({ color: '#000', emissive: '#fff', emissiveMap: ecran('foyer-tv', '#38bdf8'), emissiveIntensity: 1 }), -10.9, 3.6, 1.2, false); tv.rotation.y = Math.PI / 2; scene.add(tv);
  // personnes assises et debout
  const perso = (x, y, z, rot, c, assis) => { const g = new THREE.Group(), t = M.peint(c, .8); g.add(box(.55, .7, .32, t, 0, assis ? .95 : 1.25, 0)); const tete = new THREE.Mesh(new THREE.SphereGeometry(.17, 14, 10), M.peint('#c9a27e', .7)); tete.position.y = assis ? 1.48 : 1.78; g.add(tete); if (assis) { g.add(box(.5, .18, .6, M.peint('#2b3340', .8), 0, .62, .25)); g.add(box(.5, .55, .15, M.peint('#2b3340', .8), 0, .35, .55)); } else g.add(box(.45, .9, .25, M.peint('#2b3340', .8), 0, .45, 0)); g.position.set(x, y, z); g.rotation.y = rot; g.traverse(o => { if (o.isMesh) o.castShadow = true; }); scene.add(g); return g; };
  perso(-1.8, 0, -2.1, 0, '#9b2c2c', true); perso(.2, 0, -2.1, 0, '#2c5282', true); perso(-5.5, 0, .9, Math.PI / 2, '#276749', true); const debout = perso(-7, 0, -3.8, Math.PI, '#6b46c1', false);
  // éclairage chaleureux
  scene.add(new THREE.HemisphereLight('#ffe9d0', '#2a2118', .55));
  const key = new THREE.DirectionalLight(n ? '#9db4ff' : '#fff4e0', n ? .5 : 1.4); key.position.set(12, 10, 4); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); const sc = key.shadow.camera; sc.left = -14; sc.right = 14; sc.top = 10; sc.bottom = -10; key.shadow.bias = -.0005; scene.add(key);
  for (let i = 0; i < 3; i++) { const x = -6 + i * 6; scene.add(cyl(.35, .5, .5, M.peint('#1c1c1c', .5), 16, x, 7.6, 0)); scene.add(cyl(.32, .32, .02, M.lum('#ffdca8', 3), 16, x, 7.34, 0)); const sp = new THREE.SpotLight('#ffd7a0', 70, 14, .9, .6, 1.5); sp.position.set(x, 7.3, 0); sp.target.position.set(x, 0, 0); scene.add(sp, sp.target); scene.add(cyl(.02, .02, 1.2, M.noir(), 6, x, 8.4, 0)); }
  const cam = new THREE.PerspectiveCamera(mobile() ? 60 : 45, 2, .3, 100); cam.position.set(7, 5.5, 11); const cible = new THREE.Vector3(-1.5, 2, -1.5); cam.lookAt(cible);
  const ctl = new OrbitControls(cam, cv); ctl.target.copy(cible); ctl.enableDamping = true; ctl.enablePan = false; ctl.minDistance = 6; ctl.maxDistance = 18; ctl.maxPolarAngle = Math.PI / 2.1; ctl.minAzimuthAngle = -.4; ctl.maxAzimuthAngle = 1.2;
  let compo = null; const taille = () => { const w = wrap.clientWidth || 800, h = wrap.clientHeight || 360; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); compo?.dispose?.(); compo = effets(R, scene, cam, w, h, { ao: !mobile(), bloom: [.35, .85] }); };
  const ro = new ResizeObserver(taille); ro.observe(wrap); taille();
  let vu = true; const io = new IntersectionObserver(([e]) => { vu = e.isIntersecting; }); io.observe(wrap);
  let tCafe = -99, vivant = true; const t0 = performance.now();
  const servir = () => { tCafe = (performance.now() - t0) / 1000; tasse.visible = false; cafe?.(); };
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(); let bas = null;
  cv.addEventListener('pointerdown', e => { bas = [e.clientX, e.clientY]; });
  cv.addEventListener('pointerup', e => { if (!bas || Math.hypot(e.clientX - bas[0], e.clientY - bas[1]) > 6) return; const b = cv.getBoundingClientRect(); ptr.set((e.clientX - b.left) / b.width * 2 - 1, -(e.clientY - b.top) / b.height * 2 + 1); ray.setFromCamera(ptr, cam); const h = ray.intersectObject(machine, true)[0]; if (h) servir(); });
  const boucle = now => {
    if (!vivant) return; if (!wrap.isConnected) return fin(); requestAnimationFrame(boucle); if (!vu || document.hidden) return;
    const t = (now - t0) / 1000, dc = t - tCafe;
    tasse.visible = dc > 1.2 && dc < 9; vapeur.forEach((m, k) => { const a = (t * .6 + k / 6) % 1; m.visible = dc > 1 && dc < 9; m.position.set(-8.6 + Math.sin(t * 2 + k) * .05, 1.75 + a * .9, -5.05); m.scale.setScalar(.6 + a * 1.4); m.material.opacity = .35 * (1 - a); });
    machine.children[1].material.emissiveIntensity = dc < 1.2 ? (Math.sin(t * 20) > 0 ? 3 : .3) : 1.5;
    debout.rotation.y = Math.PI + Math.sin(t * .3) * .4; lampL.intensity = 14 + Math.sin(t * 3) * .3;
    ctl.update(); compo.render();
  };
  const fin = () => { vivant = false; ro.disconnect(); io.disconnect(); ctl.dispose(); compo?.dispose?.(); R.dispose(); if (foyerCourant === fin) foyerCourant = null; };
  foyerCourant = fin; requestAnimationFrame(boucle);
  return { servir };
};

/* ---------------------------------------------------------------- branchement */
const peindreBannieres = racine => {
  if (!webgl) return;
  racine.querySelectorAll?.('.room-banner[data-rb]:not(.h3d-ok)').forEach(el => {
    el.classList.add('h3d-ok');
    const id = el.dataset.rb, col = getComputedStyle(el).getPropertyValue('--w').trim() || '#f2c230';
    const go = () => { try { const url = salle(id, H.bannerProps?.(id) || ['desk', 'screens'], col); if (url) { el.style.setProperty('--rb-img', `url(${url})`); el.classList.add('h3d-img'); } } catch (e) { console.warn('3D salle', e); } };
    hdrPret.then(() => window.requestIdleCallback ? requestIdleCallback(go, { timeout: 1200 }) : setTimeout(go, 50));
  });
};
if (webgl) {
  document.documentElement.classList.add('h3d');
  new MutationObserver(ms => { for (const m of ms) m.addedNodes.forEach(nd => { if (nd.nodeType === 1) peindreBannieres(nd.matches?.('.room-banner') ? nd.parentElement : nd); }); }).observe(document.body || document.documentElement, { childList: true, subtree: true });
  addEventListener('load', () => peindreBannieres(document));
  new MutationObserver(() => { IMG.clear(); document.querySelectorAll('.room-banner.h3d-ok').forEach(el => el.classList.remove('h3d-ok')); peindreBannieres(document); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-mode'] });
}
H.h3d = { ok: webgl, campus, facade, salle, quai: quai3d, foyer: foyer3d };
