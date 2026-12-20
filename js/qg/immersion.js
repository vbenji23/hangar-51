// Installations immersives (17-22) : salle holographique 360°, simulateur VR, planétarium numérique,
// table de commandement, musée du futur, ascenseur mystérieux.
(() => {
  const { lire, ecrire, rng, jour, bulle, esc } = H.kit;
  const C = '#06b6d4', tete = H.kit.tete('Installations immersives', '🥽', C), K$ = H.kit.caisse('h51-immersion-gains');
  H.immersion = { gains: K$.total };
  const log = t => H.journal?.log('immersion', t), earn = b => H.journal?.earn(b);
  const ici = id => location.hash.slice(1) === id;
  const liens = v => H.$$('[data-go]', v).forEach(b => b.onclick = () => { location.hash = b.dataset.go; });
  const boutons = L => `<p>${L.map(([id, n]) => `<button class="btn" data-go="${id}" style="margin:3px 3px 0 0">${n}</button>`).join('')}</p>`;
  const toile = (cv, w, h) => { const r = devicePixelRatio || 1; cv.width = w * r; cv.height = h * r; const ctx = cv.getContext('2d'); ctx.scale(r, r); return ctx; };

  /* ======================= 17. SALLE HOLOGRAPHIQUE 360° ======================= */
  const cube = (sx, sy, sz, ox = 0, oy = 0, oz = 0) => { const v = []; for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) v.push([x * sx + ox, y * sy + oy, z * sz + oz]); return { v, e: [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]] }; };
  const fusion = (...ms) => { const v = [], e = []; ms.forEach(m => { const o = v.length; v.push(...m.v); e.push(...m.e.map(([a, b]) => [a + o, b + o])); }); return { v, e }; };
  const MODELES = {
    rack: ['🗄️ Baie de serveurs', fusion(cube(.5, 1, .45), ...[-.6, -.2, .2, .6].map(y => cube(.46, .12, .02, 0, y, .46)))],
    satellite: ['🛰️ Satellite', fusion(cube(.35, .35, .35), cube(1.1, .02, .3, -1.45), cube(1.1, .02, .3, 1.45), cube(.05, .4, .05, 0, .75))],
    hangar: ['🏭 Hangar 51', (() => { const v = [], e = []; const n = 10; for (let i = 0; i <= n; i++) { const a = Math.PI * i / n; v.push([Math.cos(a), Math.sin(a) * .8 - .3, -1], [Math.cos(a), Math.sin(a) * .8 - .3, 1]); const k = i * 2; e.push([k, k + 1]); if (i) e.push([k - 2, k], [k - 1, k + 1]); } const o = v.length; v.push([-1, -.6, -1], [1, -.6, -1], [-1, -.6, 1], [1, -.6, 1]); e.push([o, o + 1], [o + 2, o + 3], [o, o + 2], [o + 1, o + 3], [o, 2 * n], [o + 2, 2 * n + 1], [o + 1, 0], [o + 3, 1]); return { v, e }; })()],
    molecule: ['⚛️ Molécule', (() => { const v = [[0, 0, 0], [1, 0, 0], [-.5, .87, 0], [-.5, -.87, 0], [0, 0, 1.1], [0, 0, -1.1]], e = [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [1, 4], [2, 5]]; return { v, e }; })()],
  };
  const CIBLES = [['rack', .6, -.5], ['satellite', -.9, .35], ['hangar', 2.2, .25]];
  H.view('salle-holo-360', {
    title: 'Salle holographique 360°', icon: 'salle-holo-360', sub: 'Manipuler des objets en 3D', zone: 'Immersion',
    render(v) {
      const K = 'h51-holo360';
      let modele = 'rack', rx = 0, ry = 0, zoom = 1, drag = null, raf = 0;
      const draw = msg => {
        const s = lire(K, { faits: {} }), c = CIBLES.find(x => x[0] === modele);
        v.innerHTML = tete('salle-holo-360', '🌀 Salle holographique 360°', 'Une pièce ronde où les objets apparaissent en hologramme au centre. Tu les fais tourner du doigt ou à la souris, et tu zoomes. Défi : oriente chaque hologramme exactement comme le modèle de référence affiché à droite (à 10° près).') + bulle(msg) +
          `<div class="grid2"><div class="card mg-ecran"><canvas id="h3-c" class="h3-cv"></canvas><div class="row h3-rot" style="gap:6px;justify-content:center;margin:8px 0">${[['y|-1', '⟲'], ['y|1', '⟳'], ['x|-1', '⤒'], ['x|1', '⤓']].map(([k, n]) => `<button class="btn" data-r="${k}" aria-label="Tourner">${n}</button>`).join('')}</div><div class="row" style="gap:6px;flex-wrap:wrap;justify-content:center">${Object.entries(MODELES).map(([k, [n]]) => `<button class="btn ${modele === k ? 'primary' : ''}" data-mo="${k}">${n}${s.faits[k] ? ' ✅' : ''}</button>`).join('')}</div></div>
            <div class="card mg-ecran"><h3 style="color:#a5f3fc">🎯 Référence</h3><canvas id="h3-r" class="h3-cv h3-ref"></canvas>${c ? `<p style="color:#cffafe">Écart : <b id="h3-e">—</b></p><button class="btn primary" id="h3-ok">✅ Valider l'orientation</button>` : '<p class="hint" style="color:#cffafe">Pas de défi pour ce modèle : manipule-le librement.</p>'}<p class="hint" style="color:#a5f3fc">Défis réussis : ${Object.keys(s.faits).length} / ${CIBLES.length}</p></div></div>` + boutons([['holo', '🔷 Contrôle holographique'], ['realite-augmentee', '🥽 Réalité augmentée']]);
        liens(v);
        H.$$('[data-mo]', v).forEach(b => b.onclick = () => { modele = b.dataset.mo; rx = ry = 0; zoom = 1; draw(); });
        const cv = H.$('#h3-c', v), W = cv.clientWidth || 320, Hh = Math.round(W * .8), ctx = toile(cv, W, Hh);
        const rc = H.$('#h3-r', v), Wr = rc.clientWidth || 200, Hr = Math.round(Wr * .8), cr = toile(rc, Wr, Hr);
        const proj = (p, ax, ay, z, w, h) => { let [x, y, zz] = p; const cy = Math.cos(ay), sy = Math.sin(ay), cx = Math.cos(ax), sx = Math.sin(ax); [x, zz] = [x * cy + zz * sy, -x * sy + zz * cy]; [y, zz] = [y * cx - zz * sx, y * sx + zz * cx]; const f = 3.2 / (3.2 + zz); return [w / 2 + x * f * w * .26 * z, h / 2 - y * f * w * .26 * z, zz]; };
        const dessin = (g, w, h, ax, ay, z, t, ref) => { g.fillStyle = '#020b10'; g.fillRect(0, 0, w, h); const gr = g.createRadialGradient(w / 2, h * .92, 4, w / 2, h * .92, w * .5); gr.addColorStop(0, 'rgba(34,211,238,.35)'); gr.addColorStop(1, 'rgba(34,211,238,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(34,211,238,.25)'; g.beginPath(); g.ellipse(w / 2, h * .92, w * .32, h * .05, 0, 0, 7); g.stroke();
          const m = MODELES[modele][1], P = m.v.map(p => proj(p, ax, ay, z, w, h)); g.lineWidth = ref ? 1.5 : 2; g.shadowColor = '#22d3ee'; g.shadowBlur = ref ? 4 : 10;
          m.e.forEach(([a, b]) => { const d = (P[a][2] + P[b][2]) / 2; g.strokeStyle = `rgba(103,232,249,${.45 + (1 - d) * .3})`; g.beginPath(); g.moveTo(P[a][0], P[a][1]); g.lineTo(P[b][0], P[b][1]); g.stroke(); });
          g.shadowBlur = 0; P.forEach(([x, y]) => { g.fillStyle = '#cffafe'; g.fillRect(x - 1.5, y - 1.5, 3, 3); });
          if (!ref) { g.fillStyle = 'rgba(34,211,238,.06)'; for (let y = (t * 30) % 4; y < h; y += 4) g.fillRect(0, y, w, 1); } };
        const t0 = performance.now();
        const frame = now => { if (!v.isConnected || !ici('salle-holo-360')) return; const t = (now - t0) / 1000;
          dessin(ctx, W, Hh, rx, ry, zoom, t, false); if (c) { dessin(cr, Wr, Hr, c[2], c[1], 1, t, true); const d = Math.round(Math.hypot(((ry - c[1]) % 6.283 + 9.42) % 6.283 - 3.14, ((rx - c[2]) % 6.283 + 9.42) % 6.283 - 3.14) * 57.3); const e = H.$('#h3-e', v); if (e) e.textContent = d + '°'; } else dessin(cr, Wr, Hr, t * .5, t * .3, 1, t, true);
          raf = requestAnimationFrame(frame); };
        cancelAnimationFrame(raf); raf = requestAnimationFrame(frame);
        H.$$('[data-r]', v).forEach(b => b.onclick = () => { const [a, d] = b.dataset.r.split('|'); if (a === 'y') ry += d * .087; else rx += d * .087; });
        cv.style.touchAction = 'none';
        cv.onpointerdown = e => { drag = [e.clientX, e.clientY, rx, ry]; cv.setPointerCapture(e.pointerId); };
        cv.onpointermove = e => { if (!drag) return; ry = drag[3] + (e.clientX - drag[0]) / 90; rx = drag[2] + (e.clientY - drag[1]) / 90; };
        cv.onpointerup = cv.onpointercancel = () => { drag = null; };
        cv.onwheel = e => { e.preventDefault(); zoom = Math.max(.5, Math.min(2, zoom - e.deltaY / 800)); };
        const ok = H.$('#h3-ok', v); if (ok) ok.onclick = () => { const d = Math.hypot(((ry - c[1]) % 6.283 + 9.42) % 6.283 - 3.14, ((rx - c[2]) % 6.283 + 9.42) % 6.283 - 3.14) * 57.3; if (d > 10) return draw(['faute', `✘ Encore ${Math.round(d)}° d'écart.`]); const s2 = lire(K, { faits: {} }); s2.faits[modele] = 1; ecrire(K, s2); K$.gagner('holo-' + modele, 3); if (Object.keys(s2.faits).length >= CIBLES.length) { earn('holomanipulateur'); log('Salle holographique : trois hologrammes orientés'); } draw(['ok', '✔ Orientation parfaite.']); };
        H.$$('[data-mo]', v).forEach(b => b.onclick = () => { modele = b.dataset.mo; rx = ry = 0; zoom = 1; draw(); });
      };
      draw();
    },
  });

  /* ======================= 18. SIMULATEUR VR ======================= */
  // plan du hangar virtuel : # mur, lettres = portes vers une aile
  const PLAN = ['###########################', '#.......#.....A.....#.....#', '#.......#...........#.....#', '#...B.......###.........C.#', '#.......#...###.....#.....#', '####.####...#S#.....##.####', '#.......#...........#.....#', '#.D.....#.....E.....#...F.#', '#.......####.....####.....#', '#.........................#', '#....G.........H........I.#', '###########################'];
  const PORTES = { A: ['🛰️ Station satellite', 'satellite', '#5b8def'], B: ['🔬 Sciences', 'quantique', '#22c55e'], C: ['🛡️ Sécurité', 'biometrie', '#ef4444'], D: ['📦 Logistique', 'inventaire-it', '#f59e0b'], E: ['◉ Atlas', 'atlas-radar', '#f2c230'], F: ['🎓 Formation', 'amphitheatre', '#a855f7'], G: ['🌌 Méga', 'reacteur-fusion', '#8b5cf6'], H: ['✈️ Aérospatial', 'hangar-aero', '#38bdf8'], I: ['🎖️ Stratégie', 'salle-strategie', '#d1495b'], S: ['🕯️ ???', 'installation-0', '#64748b'] };
  H.view('simulateur-vr', {
    title: 'Simulateur VR', icon: 'simulateur-vr', sub: 'Visiter le hangar en réalité virtuelle', zone: 'Immersion',
    render(v) {
      const K = 'h51-vr';
      let px = 1.6, py = 9.5, ang = -.35, stereo = false, keys = {}, raf = 0, face = null;
      const mur = (x, y) => (PLAN[Math.floor(y)] || '#')[Math.floor(x)] || '#';
      const draw = msg => {
        const s = lire(K, { portes: {} });
        v.innerHTML = tete('simulateur-vr', '🥽 Simulateur VR', 'Enfile le casque : tu es dans une version virtuelle des couloirs du hangar. Avance avec les flèches ou Z Q S D (ou les boutons sur mobile). Les portes colorées mènent aux ailes : approche-toi et appuie sur Entrée (ou « Entrer ») pour y aller pour de vrai. Le mode casque sépare l\'image pour chaque œil.') + bulle(msg) +
          `<div class="card mg-ecran vr-wrap"><canvas id="vr-c" class="vr-cv" tabindex="0" aria-label="Vue en réalité virtuelle"></canvas><canvas id="vr-m" class="vr-mini"></canvas><div class="vr-hud" id="vr-hud"></div>
            <div class="vr-pad"><button class="btn" data-k="g">↺</button><button class="btn" data-k="h">▲</button><button class="btn" data-k="d">↻</button><button class="btn" data-k="b">▼</button><button class="btn primary" id="vr-in">Entrer</button></div>
            <div class="row" style="gap:6px;margin-top:8px"><button class="btn" id="vr-st">${stereo ? '🖥️ Vue simple' : '🥽 Mode casque'}</button><span class="hint" style="color:#cffafe">Portes trouvées : ${Object.keys(s.portes).length} / ${Object.keys(PORTES).length}</span></div></div>`;
        const cv = H.$('#vr-c', v), W = cv.clientWidth || 640, Hh = Math.round(W * (innerWidth < 700 ? .75 : .5)), ctx = toile(cv, W, Hh);
        const mc = H.$('#vr-m', v), mctx = toile(mc, 108, 48);
        const rendu = (g, ox, w, h, eye) => {
          const sol = g.createLinearGradient(0, h / 2, 0, h); sol.addColorStop(0, '#1b2430'); sol.addColorStop(1, '#3a4656'); g.fillStyle = '#0c1220'; g.fillRect(ox, 0, w, h / 2); g.fillStyle = sol; g.fillRect(ox, h / 2, w, h / 2);
          for (let i = 0; i < 8; i++) { g.fillStyle = `rgba(160,220,255,${.05})`; g.fillRect(ox + w * (i / 8) + w / 16 - 6, h * .05, 12, 3); }
          const fov = 1.05, ex = px + Math.cos(ang + Math.PI / 2) * eye, ey = py + Math.sin(ang + Math.PI / 2) * eye; let f = null;
          for (let col = 0; col < w; col += 2) {
            const a = ang - fov / 2 + fov * col / w, dx = Math.cos(a), dy = Math.sin(a); let d = 0, c = '#';
            for (; d < 16; d += .03) { c = mur(ex + dx * d, ey + dy * d); if (c !== '.') break; }
            const corr = d * Math.cos(a - ang), hw = Math.min(h * 2, h / corr), x0 = ox + col;
            const hx = ex + dx * d, hy = ey + dy * d, bord = Math.min(Math.abs(hx - Math.round(hx)), Math.abs(hy - Math.round(hy))) < .03;
            const p = PORTES[c]; const lum = Math.max(.18, 1 - corr / 11);
            if (p) { const n = parseInt(p[2].slice(1), 16); g.fillStyle = `rgb(${(n >> 16) * lum | 0},${(n >> 8 & 255) * lum | 0},${(n & 255) * lum | 0})`; if (Math.abs(col - w / 2) < 3 && corr < 2.2) f = c; }
            else g.fillStyle = `rgb(${110 * lum | 0},${122 * lum | 0},${138 * lum | 0})`;
            g.fillRect(x0, h / 2 - hw / 2, 2, hw);
            if (!p && ((hx * 4 | 0) + (hy * 4 | 0)) % 2 === 0) { g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(x0, h / 2 - hw / 2, 2, hw); }
            if (bord) { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x0, h / 2 - hw / 2, 2, hw); }
            g.fillStyle = 'rgba(34,211,238,.55)'; g.fillRect(x0, h / 2 - hw * .18, 2, Math.max(1, hw * .012));
          }
          return f;
        };
        const t0 = performance.now(); let tp = t0;
        const frame = now => { if (!v.isConnected || !ici('simulateur-vr')) return; const dt = Math.min(.05, (now - tp) / 1000); tp = now;
          const sp = 2.4 * dt, rot = 2 * dt; if (keys.g) ang -= rot; if (keys.d) ang += rot; let nx = px, ny = py; if (keys.h) { nx += Math.cos(ang) * sp; ny += Math.sin(ang) * sp; } if (keys.b) { nx -= Math.cos(ang) * sp; ny -= Math.sin(ang) * sp; } if (mur(nx, py) === '.') px = nx; if (mur(px, ny) === '.') py = ny;
          if (stereo) { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, Hh); face = rendu(ctx, 0, W / 2 - 2, Hh, -.04); rendu(ctx, W / 2 + 2, W / 2 - 2, Hh, .04); ['', ''].forEach((_, k) => { ctx.strokeStyle = '#000'; ctx.lineWidth = 14; ctx.beginPath(); ctx.ellipse(W / 4 + k * W / 2, Hh / 2, W / 4 + 4, Hh / 2 + 4, 0, 0, 7); ctx.stroke(); }); }
          else face = rendu(ctx, 0, W, Hh, 0);
          const hud = H.$('#vr-hud', v); if (hud) hud.innerHTML = face ? `🚪 <b>${PORTES[face][0]}</b> · Entrée pour y aller` : '';
          mctx.fillStyle = '#020b10'; mctx.fillRect(0, 0, 108, 48); PLAN.forEach((l, y) => [...l].forEach((c, x) => { if (c !== '.') { mctx.fillStyle = PORTES[c]?.[2] || '#334155'; mctx.fillRect(x * 4, y * 4, 4, 4); } })); mctx.fillStyle = '#facc15'; mctx.beginPath(); mctx.arc(px * 4, py * 4, 2.4, 0, 7); mctx.fill(); mctx.strokeStyle = '#facc15'; mctx.beginPath(); mctx.moveTo(px * 4, py * 4); mctx.lineTo(px * 4 + Math.cos(ang) * 7, py * 4 + Math.sin(ang) * 7); mctx.stroke();
          raf = requestAnimationFrame(frame); };
        cancelAnimationFrame(raf); raf = requestAnimationFrame(frame);
        const entrer = () => { if (!face) return draw(['faute', 'Aucune porte devant toi. Approche-toi d\'une porte colorée.']); const s2 = lire(K, { portes: {} }); s2.portes[face] = 1; ecrire(K, s2); K$.gagner('vr-' + face, 1); if (Object.keys(s2.portes).length >= 5) earn('explorateur-vr'); log(`Simulateur VR : porte ${PORTES[face][0]}`); location.hash = PORTES[face][1]; };
        const map = { ArrowUp: 'h', z: 'h', w: 'h', ArrowDown: 'b', s: 'b', ArrowLeft: 'g', q: 'g', a: 'g', ArrowRight: 'd', d: 'd' };
        cv.onkeydown = e => { if (map[e.key]) { keys[map[e.key]] = true; e.preventDefault(); } if (e.key === 'Enter') entrer(); }; cv.onkeyup = e => { if (map[e.key]) keys[map[e.key]] = false; };
        cv.onclick = () => cv.focus();
        H.$$('[data-k]', v).forEach(b => { const k = b.dataset.k; b.onpointerdown = e => { e.preventDefault(); keys[k] = true; }; b.onpointerup = b.onpointerleave = b.onpointercancel = () => { keys[k] = false; }; });
        H.$('#vr-in', v).onclick = entrer;
        H.$('#vr-st', v).onclick = () => { stereo = !stereo; draw(); };
        setTimeout(() => cv.focus({ preventScroll: true }), 100);
      };
      draw();
    },
  });

  /* ======================= 19. PLANÉTARIUM NUMÉRIQUE ======================= */
  // étoiles brillantes : [nom, ascension droite (heures), déclinaison (degrés), magnitude]
  const ETOILES = [['Polaris (l\'étoile Polaire)', 2.53, 89.26, 2], ['Véga', 18.62, 38.78, 0], ['Altaïr', 19.85, 8.87, .8], ['Deneb', 20.69, 45.28, 1.3], ['Sirius', 6.75, -16.72, -1.5], ['Bételgeuse', 5.92, 7.41, .5], ['Rigel', 5.24, -8.2, .1], ['Arcturus', 14.26, 19.18, -.05], ['Capella', 5.28, 46, .1], ['Aldébaran', 4.6, 16.51, .9], ['Antarès', 16.49, -26.43, 1], ['Spica', 13.42, -11.16, 1], ['Procyon', 7.65, 5.22, .4], ['Pollux', 7.76, 28.03, 1.1], ['Régulus', 10.14, 11.97, 1.4], ['Fomalhaut', 22.96, -29.62, 1.2]];
  const LAT = 48.85, LON = 2.35;
  const altaz = (ra, dec, date) => { const jd = date / 86400000 + 2440587.5, d = jd - 2451545, gmst = (280.46061837 + 360.98564736629 * d) % 360, lst = (gmst + LON + 360) % 360, H2 = (lst - ra * 15) * Math.PI / 180, de = dec * Math.PI / 180, la = LAT * Math.PI / 180; const alt = Math.asin(Math.sin(de) * Math.sin(la) + Math.cos(de) * Math.cos(la) * Math.cos(H2)); const az = Math.atan2(-Math.sin(H2) * Math.cos(de), Math.cos(la) * Math.sin(de) - Math.sin(la) * Math.cos(de) * Math.cos(H2)); return [alt, (az + 2 * Math.PI) % (2 * Math.PI)]; };
  const PLANETES = [['Mercure', .39, .24, '#b8b2a7'], ['Vénus', .72, .62, '#e8cf9a'], ['Terre', 1, 1, '#3b82f6'], ['Mars', 1.52, 1.88, '#d0573c'], ['Jupiter', 5.2, 11.86, '#d9a066'], ['Saturne', 9.58, 29.46, '#e3cf8f']];
  H.view('planetarium', {
    title: 'Planétarium numérique', icon: 'planetarium', sub: 'Explorer la Terre et l\'espace', zone: 'Immersion',
    render(v) {
      const K = 'h51-planetarium';
      let mode = 'ciel', decal = 0, raf = 0, cible = null;
      const draw = msg => {
        const s = lire(K, { trouves: {} }), date = new Date(Date.now() + decal * 3600000), vis = ETOILES.filter(e => altaz(e[1], e[2], +date)[0] > .05);
        if (!cible || !vis.includes(cible)) cible = vis.filter(e => !s.trouves[e[0]])[0] || vis[0];
        v.innerHTML = tete('planetarium', '🔭 Planétarium numérique', 'Sous la coupole, deux voyages : le ciel de Paris tel qu\'il est en ce moment (positions calculées à partir de la date et de l\'heure), ou le système solaire, avec les vraies durées de révolution des planètes. Le curseur fait avancer le temps.') + bulle(msg) +
          `<div class="card mg-ecran"><div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn ${mode === 'ciel' ? 'primary' : ''}" data-mo="ciel">✨ Ciel de Paris</button><button class="btn ${mode === 'solaire' ? 'primary' : ''}" data-mo="solaire">🪐 Système solaire</button></div>
            <canvas id="pl-c" class="pl-cv"></canvas><label class="sx-l" style="color:#cffafe">${mode === 'ciel' ? `Heure : <b>${date.toLocaleString('fr-FR', { weekday: 'short', hour: '2-digit', minute: '2-digit' })}</b>` : 'Vitesse du temps'}<input type="range" min="-12" max="12" step="1" value="${decal}" id="pl-t"></label>
            ${mode === 'ciel' && cible ? `<p style="color:#cffafe">🎯 Trouve <b>${cible[0]}</b> dans le ciel et clique dessus. (${Object.keys(s.trouves).length} étoiles trouvées)</p>` : ''}</div>` + boutons([['observatoire', '🔭 Observatoire'], ['surveillance-orbitale', '🌍 Surveillance orbitale']]);
        liens(v);
        H.$$('[data-mo]', v).forEach(b => b.onclick = () => { mode = b.dataset.mo; decal = 0; draw(); });
        H.$('#pl-t', v).onchange = e => { decal = +e.target.value; draw(); };
        const cv = H.$('#pl-c', v), W = cv.clientWidth || 360, Hh = Math.round(W * (mode === 'ciel' ? .62 : .62)), ctx = toile(cv, W, Hh);
        const fond = Array.from({ length: 260 }, (_, i) => { const r = rng('f' + i); return [r(), r(), r()]; });
        const ciel = () => { const pos = []; const g = ctx.createLinearGradient(0, 0, 0, Hh); g.addColorStop(0, '#02040d'); g.addColorStop(1, '#13264a'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, Hh);
          fond.forEach(([a, b, c]) => { ctx.fillStyle = `rgba(255,255,255,${.15 + c * .35})`; ctx.fillRect(a * W, b * (Hh - 20), 1.2, 1.2); });
          ctx.fillStyle = '#05080f'; ctx.beginPath(); ctx.moveTo(0, Hh - 14); for (let x = 0; x <= W; x += 12) ctx.lineTo(x, Hh - 16 - Math.abs(Math.sin(x * .05)) * 6 - (x % 96 < 30 ? 10 : 0)); ctx.lineTo(W, Hh); ctx.lineTo(0, Hh); ctx.fill();
          ETOILES.forEach(e => { const [alt, az] = altaz(e[1], e[2], +date); if (alt <= .05) return; const px2 = az / (2 * Math.PI) * W, py2 = Hh - 18 - alt / (Math.PI / 2) * (Hh - 30); const sz = Math.max(1.6, 4.2 - e[3] * 1.2); ctx.fillStyle = '#fff'; ctx.shadowColor = '#bfe0ff'; ctx.shadowBlur = 10; ctx.beginPath(); ctx.arc(px2, py2, sz, 0, 7); ctx.fill(); ctx.shadowBlur = 0; if (s.trouves[e[0]]) { ctx.fillStyle = '#a5f3fc'; ctx.font = '11px Inter,sans-serif'; ctx.fillText(e[0].split(' ')[0], px2 + 6, py2 - 4); } pos.push([e, px2, py2]); });
          ctx.fillStyle = '#0b1220'; ctx.fillRect(0, Hh - 14, W, 14); ctx.fillStyle = '#94a3b8'; ctx.font = '600 11px Inter,sans-serif'; [['N', 0], ['E', .25], ['S', .5], ['O', .75], ['N', .985]].forEach(([n, k]) => ctx.fillText(n, W * k + 4, Hh - 3)); return pos; };
        let pos = [];
        const t0 = performance.now();
        const frame = now => { if (!v.isConnected || !ici('planetarium')) return; const t = (now - t0) / 1000;
          if (mode === 'ciel') pos = ciel();
          else { ctx.fillStyle = '#02030a'; ctx.fillRect(0, 0, W, Hh); fond.forEach(([a, b, c]) => { ctx.fillStyle = `rgba(255,255,255,${.1 + c * .3})`; ctx.fillRect(a * W, b * Hh, 1, 1); }); const cx = W / 2, cy = Hh / 2, k = Math.min(W, Hh) * .46 / Math.sqrt(9.6); ctx.fillStyle = '#ffd24a'; ctx.shadowColor = '#ffb300'; ctx.shadowBlur = 30; ctx.beginPath(); ctx.arc(cx, cy, 9, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
            const ans = t * (1 + Math.abs(decal)) * .15; PLANETES.forEach(([n, a, per, col]) => { const r = Math.sqrt(a) * k; ctx.strokeStyle = 'rgba(148,163,184,.25)'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke(); const an = ans / per * Math.PI * 2; const x = cx + Math.cos(an) * r, y = cy + Math.sin(an) * r * .55; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, n === 'Jupiter' || n === 'Saturne' ? 6 : 4, 0, 7); ctx.fill(); if (n === 'Saturne') { ctx.strokeStyle = '#e3cf8f'; ctx.beginPath(); ctx.ellipse(x, y, 10, 3, -.3, 0, 7); ctx.stroke(); } ctx.fillStyle = '#cbd5e1'; ctx.font = '10.5px Inter,sans-serif'; ctx.fillText(n, x + 8, y - 6); });
            ctx.fillStyle = '#94a3b8'; ctx.font = '11px Inter,sans-serif'; ctx.fillText(`${(ans).toFixed(1).replace('.', ',')} années terrestres écoulées · distances compressées`, 10, Hh - 10); }
          raf = requestAnimationFrame(frame); };
        cancelAnimationFrame(raf); raf = requestAnimationFrame(frame);
        cv.onclick = e => { if (mode !== 'ciel' || !cible) return; const b = cv.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; const p = pos.find(([, px2, py2]) => Math.hypot(px2 - x, py2 - y) < 14); if (!p) return; if (p[0] !== cible) return draw(['faute', `Ça, c'est ${p[0]}. Cherche encore.`]); const s2 = lire(K, { trouves: {} }); s2.trouves[p[0][0]] = 1; ecrire(K, s2); K$.gagner('etoile-' + p[0][0], 1); if (Object.keys(s2.trouves).length >= 3) earn('astronome-h51'); log(`Planétarium : ${p[0][0]} trouvée`); cible = null; draw(['ok', `✔ ${p[0][0]} !`]); };
      };
      draw();
    },
  });

  /* ======================= 20. TABLE DE COMMANDEMENT ======================= */
  const SYS = [['eclairage', '💡 Éclairage', ['jour', 'veille', 'éteint']], ['portes', '🚪 Portes extérieures', ['ouvertes', 'badge', 'verrouillées']], ['alarme', '🚨 Alarme intrusion', ['désarmée', 'armée']], ['clim', '❄️ Climatisation data center', ['normale', 'renforcée']], ['sauvegarde', '💾 Sauvegardes', ['en pause', 'en cours']], ['cameras', '📹 Caméras', ['enregistrement', 'détection de mouvement']], ['vpn', '🔐 Accès VPN', ['tout le monde', 'astreinte seulement']]];
  const MISSIONS = [['Mode nuit', 'Le hangar ferme pour la nuit. Il reste seulement l\'équipe d\'astreinte, et les sauvegardes nocturnes tournent.', { eclairage: 'veille', portes: 'verrouillées', alarme: 'armée', clim: 'normale', sauvegarde: 'en cours', cameras: 'détection de mouvement', vpn: 'astreinte seulement' }], ['Canicule', 'Il fait 39 °C dehors, journée de travail normale.', { eclairage: 'jour', portes: 'badge', alarme: 'désarmée', clim: 'renforcée', sauvegarde: 'en pause', cameras: 'enregistrement', vpn: 'tout le monde' }]];
  H.view('table-commandement', {
    title: 'Table de commandement', icon: 'table-commandement', sub: 'Tous les systèmes, une seule interface', zone: 'Immersion',
    render(v) {
      const K = 'h51-table', D = { m: 0, etat: {}, faits: {} };
      const draw = msg => {
        const s = lire(K, D), M = MISSIONS[s.m % MISSIONS.length], et = { eclairage: 'jour', portes: 'badge', alarme: 'désarmée', clim: 'normale', sauvegarde: 'en pause', cameras: 'enregistrement', vpn: 'tout le monde', ...s.etat };
        v.innerHTML = tete('table-commandement', '🕹️ Table de commandement', 'Une grande table tactile qui pilote tous les systèmes du hangar à la fois. Lis la consigne, règle chaque système, puis applique la configuration.') + bulle(msg) +
          `<div class="card tc-table"><div class="tc-consigne"><b>📋 ${M[0]}</b><p>${M[1]}</p></div><div class="tc-grille">${SYS.map(([k, n, ops]) => `<div class="tc-sys"><b>${n}</b><div class="tc-ops">${ops.map(o => `<button class="btn ${et[k] === o ? 'primary' : ''}" data-s="${k}|${o}">${o}</button>`).join('')}</div></div>`).join('')}</div><div class="row" style="gap:6px"><button class="btn primary" id="tc-app">⚡ Appliquer</button><span class="hint">Scénarios réussis : ${Object.keys(s.faits).length} / ${MISSIONS.length}</span></div></div>` + boutons([['commandement', '🎖️ Centre de commandement'], ['holo', '🔷 Contrôle holographique']]);
        liens(v);
        H.$$('[data-s]', v).forEach(b => b.onclick = () => { const [k, o] = b.dataset.s.split('|'), s2 = lire(K, D); s2.etat[k] = o; ecrire(K, s2); draw(); });
        H.$('#tc-app', v).onclick = () => { const faux = SYS.filter(([k]) => et[k] !== M[2][k]); if (faux.length) return draw(['faute', `✘ ${faux.length} système(s) mal réglé(s) : ${faux.map(f => f[1]).join(', ')}.`]); const s2 = lire(K, D); s2.faits[M[0]] = 1; s2.m++; s2.etat = {}; ecrire(K, s2); K$.gagner('table-' + M[0], 4); if (Object.keys(s2.faits).length >= MISSIONS.length) earn('commandant-table'); log(`Table de commandement : ${M[0]} appliqué`); draw(['ok', `✔ Configuration « ${M[0]} » appliquée à tout le hangar.`]); };
      };
      draw();
    },
  });

  /* ======================= 21. MUSÉE DU FUTUR ======================= */
  const EXPOS = [['🧊', 'La 3D dans le navigateur', 'Le campus en 3D utilise WebGL, qui fait calculer l\'image par la carte graphique, comme dans un jeu vidéo.', 'hall'], ['🔐', 'Le chiffrement', 'De César aux algorithmes modernes : transformer un message pour que seul le destinataire puisse le lire.', 'crypto'], ['🧠', 'Les modèles de langage', 'Atlas prédit le mot suivant le plus probable, des milliers de fois par réponse.', 'chambre-cerveau'], ['🛰️', 'Les satellites', 'Des relais au-dessus de nos têtes, qu\'il faut aussi protéger contre les ordres falsifiés.', 'station-orbitale'], ['⚛️', 'L\'informatique quantique', 'Des qubits qui peuvent un jour casser certains chiffrements actuels : d\'où la cryptographie post-quantique.', 'quantique'], ['🌊', 'Les câbles sous-marins', 'Ils transportent l\'essentiel d\'Internet entre les continents.', 'base-sous-marine'], ['🤖', 'Les robots autonomes', 'Utiles, mais seulement s\'ils n\'obéissent qu\'à des ordres signés.', 'robots-autonomes'], ['🪪', 'La biométrie', 'Visage, empreinte : pratique, mais on ne change pas d\'empreinte si elle fuit.', 'biometrie']];
  H.view('musee-futur', {
    title: 'Musée du futur', icon: 'musee-futur', sub: 'Les technologies du hangar', zone: 'Immersion',
    render(v) {
      const K = 'h51-musee-futur';
      const draw = msg => {
        const s = lire(K, { vus: {} });
        v.innerHTML = tete('musee-futur', '🏛️ Musée du futur', 'Huit vitrines présentent les technologies qui font tourner le hangar. Examine chaque objet, écoute l\'audioguide, puis va voir la salle où la technologie sert vraiment.') + bulle(msg) +
          `<div class="mf-salle">${EXPOS.map(([ic, t, d, go], i) => `<article class="mf-vitrine ${s.vus[i] ? 'vu' : ''}"><div class="mf-objet"><span>${ic}</span></div><h3>${t}</h3><p>${d}</p><div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn" data-ex="${i}">${s.vus[i] ? '✓ Examiné' : '🔍 Examiner'}</button><button class="btn" data-au="${i}">🎧 Audioguide</button><button class="btn" data-go="${go === 'hall' ? '' : go}">➜ Voir</button></div></article>`).join('')}</div>` + boutons([['musee-decouvertes', '🏛️ Musée des découvertes']]);
        liens(v);
        H.$$('[data-ex]', v).forEach(b => b.onclick = () => { const s2 = lire(K, { vus: {} }); s2.vus[b.dataset.ex] = 1; ecrire(K, s2); if (Object.keys(s2.vus).length >= EXPOS.length) { earn('conservateur-futur'); K$.gagner('musee', 6); log('Musée du futur : toutes les vitrines examinées'); return draw(['ok', '✔ Tu as fait le tour du musée.']); } draw(); });
        H.$$('[data-au]', v).forEach(b => b.onclick = () => { if (!('speechSynthesis' in window)) return; speechSynthesis.cancel(); const [, t, d] = EXPOS[+b.dataset.au]; const u = new SpeechSynthesisUtterance(t + '. ' + d); u.lang = 'fr-FR'; speechSynthesis.speak(u); });
      };
      draw();
    },
  });

  /* ======================= 22. ASCENSEUR MYSTÉRIEUX ======================= */
  const ETAGES_S = [
    ['-7', 'Étage −7 · La salle des serveurs oubliés', 'Des baies couvertes de poussière clignotent encore. Sur l\'une d\'elles, une étiquette : « NE PAS ÉTEINDRE — 1998 ».', 'Le nom du hangar, chiffre par chiffre, puis l\'étoile.', s => s.join('') === '51★'],
    ['13', 'Étage 13 · Le bureau qui n\'existe pas', 'Un bureau impeccable, une plante verte, et un écran qui affiche : « Tu ne devrais pas être là. Bienvenue quand même. »', 'Il n\'existe pas, mais on peut l\'appeler : appuie sur 1 puis 3, en tenant compte du fait que les ascenseurs sautent souvent ce numéro.', s => s.join('') === '13'],
    ['∞', 'Étage ∞ · Le toit du monde', 'Les portes s\'ouvrent sur le vide étoilé. Tout le campus brille en contrebas. Une voix : « Tu as trouvé tous les étages. » ', 'Il ne s\'ouvre qu\'à ceux qui ont déjà visité les deux autres étages secrets… et qui appuient sur l\'étoile trois fois.', (s, faits) => faits['-7'] && faits['13'] && s.join('') === '★★★']];
  H.view('ascenseur-mysterieux', {
    title: 'Ascenseur mystérieux', icon: 'ascenseur-mysterieux', sub: 'Des étages qui n\'existent pas', zone: 'Immersion',
    render(v) {
      const K = 'h51-asc-myst', D = { faits: {} };
      let saisie = [], etage = '0', ouvert = false, tim = null;
      const draw = msg => {
        const s = lire(K, D), E = ETAGES_S.find(e => e[0] === etage);
        v.innerHTML = tete('ascenseur-mysterieux', '🛗 Ascenseur mystérieux', 'Au fond du hall, un vieil ascenseur en laiton que personne n\'utilise. Son tableau a des boutons normaux… et un bouton ★ sans étiquette. Certaines combinaisons mènent à des étages qui ne figurent sur aucun plan. Les indices sont à droite.') + bulle(msg) +
          `<div class="grid2"><div class="card am-cabine"><div class="am-ecran">${etage}</div><div class="am-portes ${ouvert ? 'ouvert' : ''}"><div class="am-vue">${E ? `<h3>${E[1]}</h3><p>${E[2]}</p>` : etage === '0' ? '<h3>Rez-de-chaussée</h3><p>Le hall, ses lumières bleues et le globe.</p>' : `<h3>Étage ${etage}</h3><p>Un couloir ordinaire. Rien de mystérieux ici.</p>`}</div><i></i><i></i></div>
              <div class="am-pad">${['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '★', '⏎'].map(k => `<button class="am-b ${k === '⏎' ? 'go' : ''}" data-k="${k}">${k}</button>`).join('')}</div><p class="am-saisie">${saisie.join(' ') || '…'}</p></div>
            <div class="card"><h3>🗝️ Indices gravés dans la cabine</h3><ol>${ETAGES_S.map(([n, t, , ind]) => `<li>${s.faits[n] ? `✔ <b>${t}</b>` : esc(ind)}</li>`).join('')}</ol><p class="hint">Étages secrets trouvés : ${Object.keys(s.faits).length} / ${ETAGES_S.length}</p></div></div>` + boutons([['ascenseur', '🛗 L\'ascenseur principal'], ['niveau-inaccessible', '🚫 Le niveau inaccessible']]);
        liens(v);
        H.$$('[data-k]', v).forEach(b => b.onclick = () => { const k = b.dataset.k; if (k !== '⏎') { saisie = [...saisie, k].slice(-4); return draw(); }
          const s2 = lire(K, D), E2 = ETAGES_S.find(e => e[4](saisie, s2.faits)); const dest = E2 ? E2[0] : (saisie.filter(c => /\d/.test(c)).join('').slice(0, 2) || '0'); saisie = []; ouvert = false; draw();
          clearTimeout(tim); const ec = H.$('.am-ecran', v); let n = 0; const anim = setInterval(() => { if (!ec?.isConnected) return clearInterval(anim); ec.textContent = n % 2 ? '…' : '⇅'; n++; }, 220);
          tim = setTimeout(() => { clearInterval(anim); etage = dest; ouvert = true; if (E2 && !s2.faits[E2[0]]) { s2.faits[E2[0]] = 1; ecrire(K, s2); K$.gagner('etage-' + E2[0], 4); log(`Ascenseur mystérieux : ${E2[1]}`); if (Object.keys(s2.faits).length >= ETAGES_S.length) earn('etage-secret'); } draw(E2 ? ['ok', `✨ ${E2[1]}`] : null); }, 1400); });
      };
      draw();
    },
  });
})();
