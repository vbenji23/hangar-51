// Anomalies (4/4) : 07. Dimension 51, 08. The Living Walls.
(() => {
  const { lire, ecrire, bulle, rng, esc } = H.kit;
  const C = '#c026d3', tete = H.kit.tete('Anomalies', '🌀', C), K$ = H.kit.caisse('h51-anomalies4-gains');
  const log = t => H.journal?.log('anomalie', t), earn = b => H.journal?.earn(b);
  const go = v => H.$$('[data-go]', v).forEach(b => b.onclick = () => { location.hash = b.dataset.go; });
  const garde = (v, id) => { const j = {}; v._jeton = j; return () => v._jeton === j && H.current === id; };
  const liens = l => `<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px">${l.map(([id, t]) => `<button class="btn" data-go="${id}">${t}</button>`).join('')}</div>`;
  const avant = H.anomalies?.gains || (() => 0), fin8 = H.anomalies?.fin8 || (() => {});
  H.anomalies = { gains: () => avant() + K$.total(), fin8 };
  const FLECHES = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
  const pad = (v, bind) => { const k = e => { if (!bind()) return document.removeEventListener('keydown', k); const d = FLECHES[e.key]; if (d && !/INPUT|TEXTAREA/.test(document.activeElement?.tagName)) { e.preventDefault(); v(d); } }; document.addEventListener('keydown', k); };
  const croix = () => `<div class="gz-croix">${[['h', 0, -1, '⬆️'], ['g', -1, 0, '⬅️'], ['d', 1, 0, '➡️'], ['b', 0, 1, '⬇️']].map(([c, dx, dy, e]) => `<button class="btn gz-${c}" data-mv="${dx},${dy}">${e}</button>`).join('')}<span class="gz-centre">🧭</span></div>`;

  /* ======================= 07. DIMENSION 51 ======================= */
  const W = 48, Hh = 30;
  const SYL = ['ka', 'zor', 'vel', 'ith', 'mu', 'rax', 'on', 'ae', 'thal', 'qui', 'dra', 'sen', 'lo', 'yr', 'bex', 'nu'];
  const BESTIAIRE = ['🦎', '🐙', '🦑', '🪼', '🦋', '🐌', '🦂', '🐞', '🦕', '🐸'];
  const monde = graine => {
    const r = rng('dim51-' + graine), nom = (n => Array.from({ length: n }, () => SYL[Math.floor(r() * SYL.length)]).join(''))(2 + Math.floor(r() * 2));
    const NOM = nom[0].toUpperCase() + nom.slice(1), teinte = Math.floor(r() * 360), mer = .36 + r() * .14;
    const bruit = (pasN, amp) => { const gw = Math.ceil(W / pasN) + 2, gh = Math.ceil(Hh / pasN) + 2, g = Array.from({ length: gh }, () => Array.from({ length: gw }, r)); return (x, y) => { const fx = x / pasN, fy = y / pasN, x0 = Math.floor(fx), y0 = Math.floor(fy), tx = fx - x0, ty = fy - y0, sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty); const a = g[y0][x0] + (g[y0][x0 + 1] - g[y0][x0]) * sx, b = g[y0 + 1][x0] + (g[y0 + 1][x0 + 1] - g[y0 + 1][x0]) * sx; return (a + (b - a) * sy) * amp; }; };
    const n1 = bruit(9, .65), n2 = bruit(4, .25), n3 = bruit(2, .1);
    const haut = Array.from({ length: Hh }, (_, y) => Array.from({ length: W }, (_, x) => { const bord = Math.min(x, y, W - 1 - x, Hh - 1 - y) / 6; return (n1(x, y) + n2(x, y) + n3(x, y)) * Math.min(1, .55 + bord * .45); }));
    const biome = h => h < mer - .08 ? 'abysse' : h < mer ? 'eau' : h < mer + .04 ? 'sable' : h < mer + .2 ? 'plaine' : h < mer + .32 ? 'foret' : h < mer + .42 ? 'roche' : 'neige';
    const carte = haut.map(l => l.map(biome)), marche = (x, y) => x >= 0 && y >= 0 && x < W && y < Hh && !['abysse', 'eau'].includes(carte[y][x]);
    let dep = null; for (let rr = 0; rr < 30 && !dep; rr++) for (let k = 0; k < 40 && !dep; k++) { const x = Math.floor(W / 2 + (r() - .5) * rr * 2), y = Math.floor(Hh / 2 + (r() - .5) * rr * 1.3); if (marche(x, y)) dep = [x, y]; }
    if (!dep) { dep = [W >> 1, Hh >> 1]; carte[dep[1]][dep[0]] = 'sable'; }
    const vu = new Set([dep.join()]), file = [dep], comp = [];
    while (file.length) { const [x, y] = file.shift(); comp.push([x, y]); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { const k = (x + dx) + ',' + (y + dy); if (!vu.has(k) && marche(x + dx, y + dy)) { vu.add(k); file.push([x + dx, y + dy]); } }); }
    const loin = comp.filter(([x, y]) => Math.abs(x - dep[0]) + Math.abs(y - dep[1]) > 6), pool = loin.length >= 3 ? loin : comp.slice(1);
    const frags = []; for (let i = 0; i < 3 && pool.length; i++) frags.push(pool.splice(Math.floor(r() * pool.length), 1)[0]);
    const betes = Array.from({ length: 3 }, () => [BESTIAIRE[Math.floor(r() * BESTIAIRE.length)], SYL[Math.floor(r() * 16)].toUpperCase() + SYL[Math.floor(r() * 16)]]);
    return { NOM, teinte, carte, marche, dep, frags, betes, lunes: Math.floor(r() * 5), grav: (.2 + r() * 2.3).toFixed(1), temp: Math.round(-60 + r() * 120), ciel: `hsl(${(teinte + 180) % 360} 60% ${25 + Math.floor(r() * 40)}%)`, terre: comp.length };
  };
  const COUL = (b, t) => ({ abysse: `hsl(${(t + 220) % 360} 60% 14%)`, eau: `hsl(${(t + 210) % 360} 60% 32%)`, sable: `hsl(${(t + 45) % 360} 50% 62%)`, plaine: `hsl(${(t + 110) % 360} 45% 42%)`, foret: `hsl(${(t + 130) % 360} 50% 25%)`, roche: `hsl(${(t + 20) % 360} 10% 42%)`, neige: `hsl(${t} 25% 92%)` })[b];
  H.view('dimension-51', {
    title: 'Dimension 51', icon: 'dimension-51', sub: 'Une porte vers un univers généré', zone: 'Anomalies',
    render(v) {
      const ok = garde(v, 'dimension-51');
      const st = () => Object.assign({ catalogue: {} }, lire('h51-dimension', {}));
      let M = null, pos = null, vus = new Set(), pris = new Set(), recontres = new Set(), graine = '';
      const reveler = () => { for (let dy = -4; dy <= 4; dy++) for (let dx = -6; dx <= 6; dx++) if (dx * dx / 36 + dy * dy / 16 <= 1.05) vus.add((pos[0] + dx) + ',' + (pos[1] + dy)); };
      const ouvrir = g => { graine = g.trim().slice(0, 30) || String(Math.floor(Math.random() * 1e6)); M = monde(graine); pos = [...M.dep]; vus = new Set(); pris = new Set(); recontres = new Set(); reveler(); draw(['info', `🌌 La porte s'ouvre sur ${M.NOM}.`]); };
      const dessiner = () => {
        const cv = H.$('#d5-cv', v); if (!cv) return; const x = cv.getContext('2d'), t = cv.width / W;
        x.fillStyle = '#05030f'; x.fillRect(0, 0, cv.width, cv.height);
        for (let j = 0; j < Hh; j++) for (let i = 0; i < W; i++) { if (!vus.has(i + ',' + j)) continue; x.fillStyle = COUL(M.carte[j][i], M.teinte); x.fillRect(i * t, j * t, t + .5, t + .5); if (M.carte[j][i] === 'foret' && (i * 7 + j * 3) % 4 === 0) { x.fillStyle = 'rgba(0,0,0,.25)'; x.beginPath(); x.arc(i * t + t / 2, j * t + t / 2, t / 3, 0, 7); x.fill(); } }
        M.frags.forEach(([i, j], k) => { if (pris.has(k) || !vus.has(i + ',' + j)) return; x.fillStyle = '#f0abfc'; x.shadowColor = '#e879f9'; x.shadowBlur = 12; x.beginPath(); x.moveTo(i * t + t / 2, j * t + 2); x.lineTo(i * t + t - 2, j * t + t / 2); x.lineTo(i * t + t / 2, j * t + t - 2); x.lineTo(i * t + 2, j * t + t / 2); x.fill(); x.shadowBlur = 0; });
        if (pris.size === 3) { const [i, j] = M.dep; x.strokeStyle = '#22d3ee'; x.lineWidth = 3; x.beginPath(); x.arc(i * t + t / 2, j * t + t / 2, t * .8, 0, 7); x.stroke(); }
        x.fillStyle = '#fff'; x.strokeStyle = '#000'; x.lineWidth = 2; x.beginPath(); x.arc(pos[0] * t + t / 2, pos[1] * t + t / 2, t * .38, 0, 7); x.fill(); x.stroke();
      };
      const bouger = ([dx, dy]) => {
        if (!M) return; const nx = pos[0] + dx, ny = pos[1] + dy; if (!M.marche(nx, ny)) { const c = H.$('#d5-cv', v); if (c) { c.classList.remove('choc'); void c.offsetWidth; c.classList.add('choc'); } const h = H.$('#d5-info', v); if (h) h.innerHTML = '🌊 Trop profond pour passer par là. ' + info(); return; }
        pos = [nx, ny]; reveler(); let msg = null;
        M.frags.forEach(([i, j], k) => { if (!pris.has(k) && i === nx && j === ny) { pris.add(k); msg = ['ok', `💠 Fragment de portail ${pris.size} / 3.`]; } });
        if (M.carte[ny][nx] === 'foret' && (nx * 13 + ny * 7) % 11 === 0) { const b = M.betes[(nx + ny) % 3]; if (!recontres.has(b[1])) { recontres.add(b[1]); msg = msg || ['info', `${b[0]} Une créature inconnue t'observe : un ${b[1]}.`]; } }
        if (pris.size === 3 && nx === M.dep[0] && ny === M.dep[1]) {
          const s = st(); s.catalogue[graine] = { nom: M.NOM, t: Date.now(), betes: [...recontres] }; ecrire('h51-dimension', s); K$.gagner('d5-' + M.NOM, 2); log(`Dimension 51 : retour de ${M.NOM}`); earn('dimension-ouverte'); if (Object.keys(s.catalogue).length >= 5) earn('cinq-dimensions'); fin8();
          M = null; return draw(['ok', '✔ Tu as traversé le portail dans l\'autre sens. Le monde est ajouté au catalogue.']);
        }
        if (msg) return draw(msg); dessiner(); const h = H.$('#d5-info', v); if (h) h.innerHTML = info();
      };
      const info = () => { const reste = M.frags.filter((_, k) => !pris.has(k)); const cible = reste.length ? null : M.dep; const [i, j] = cible || reste.sort((a, b) => Math.hypot(a[0] - pos[0], a[1] - pos[1]) - Math.hypot(b[0] - pos[0], b[1] - pos[1]))[0], dx = i - pos[0], dy = j - pos[1]; const pres = Math.abs(dx) <= 2 && Math.abs(dy) <= 2, dirn = `${dy < -2 ? 'nord' : dy > 2 ? 'sud' : ''}${Math.abs(dx) > 2 && Math.abs(dy) > 2 ? '-' : ''}${dx > 2 ? 'est' : dx < -2 ? 'ouest' : ''}`; return (cible ? '🌀 Les trois fragments sont réunis ! Le portail (cercle bleu)' : `💠 ${pris.size} / 3 fragments · Le plus proche`) + (pres ? ' est <b>tout près</b>.' : ` est vers le <b>${dirn}</b>.`); };
      const draw = msg => {
        const s = st(), cat = Object.entries(s.catalogue);
        v.innerHTML = tete('dimension-51', '🌌 Dimension 51', 'Une porte, et derrière, un univers entier fabriqué à partir d\'un simple mot. Chaque mot donne un monde différent, toujours le même pour le même mot. Ramasse trois fragments pour rouvrir le portail du retour.') + bulle(msg) + (M ? `
          <div class="d5-fiche" style="--ciel:${M.ciel}"><b>🪐 ${esc(M.NOM)}</b><span>🌙 ${M.lunes} lune(s)</span><span>⚖️ ${M.grav} g</span><span>🌡️ ${M.temp} °C</span><span>🧬 ${M.betes.map(b => b[0]).join(' ')}</span><span>graine « ${esc(graine)} »</span></div>
          <div class="gz-cadre"><canvas id="d5-cv" width="960" height="600" class="d5-cv"></canvas><div>${croix()}<p class="hint" id="d5-info">${info()}</p><button class="btn" id="d5-fuir">🚪 Abandonner et rentrer</button></div></div>` : `
          <div class="card d5-porte"><div class="d5-anneau"></div><h3>🚪 La porte de Dimension 51</h3><p>Écris un mot (ton prénom, une date, n'importe quoi). Il sert de « graine » : le même mot génère toujours le même univers.</p><div class="row" style="gap:6px;flex-wrap:wrap"><input id="d5-g" class="cc-in" maxlength="30" placeholder="un mot…" style="flex:1"><button class="btn primary" id="d5-go">🌀 Ouvrir</button><button class="btn" id="d5-hasard">🎲 Au hasard</button></div></div>
          <div class="card"><h3>📚 Catalogue des dimensions visitées (${cat.length})</h3>${cat.length ? `<div class="d5-cat">${cat.map(([g, d]) => `<button class="d5-monde" data-g="${esc(g)}"><b>🪐 ${esc(d.nom)}</b><small>« ${esc(g)} » · ${d.betes.length} créature(s)</small></button>`).join('')}</div>` : '<p class="hint">Aucun monde visité pour l\'instant.</p>'}</div>`) + liens([['quantum-gate', '⚛️ Quantum Gate'], ['infinite-corridor', '🌀 Infinite Corridor'], ['living-walls', '🧱 The Living Walls']]);
        go(v);
        if (M) { dessiner(); H.$$('[data-mv]', v).forEach(b => b.onclick = () => bouger(b.dataset.mv.split(',').map(Number))); H.$('#d5-fuir', v).onclick = () => { M = null; draw(); }; }
        else { const f = () => ouvrir(H.$('#d5-g', v).value); H.$('#d5-go', v).onclick = f; H.$('#d5-g', v).onkeydown = e => e.key === 'Enter' && f(); H.$('#d5-hasard', v).onclick = () => ouvrir(SYL[Math.floor(Math.random() * 16)] + Math.floor(Math.random() * 999)); H.$$('[data-g]', v).forEach(b => b.onclick = () => ouvrir(b.dataset.g)); }
      };
      pad(bouger, ok);
      draw();
    },
  });

  /* ======================= 08. THE LIVING WALLS ======================= */
  const TAILLES = [[9, 'Petit dédale'], [13, 'Grand dédale'], [17, 'Le cœur mouvant']];
  const PAS = 4;
  const genMaze = (n, r) => {
    const Hm = Array.from({ length: n - 1 }, () => Array(n).fill(true)), Vm = Array.from({ length: n }, () => Array(n - 1).fill(true)), vu = Array.from({ length: n }, () => Array(n).fill(false)), pile = [[0, 0]]; vu[0][0] = true;
    while (pile.length) { const [x, y] = pile[pile.length - 1], vois = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => [x + dx, y + dy, dx, dy]).filter(([a, b]) => a >= 0 && b >= 0 && a < n && b < n && !vu[b][a]);
      if (!vois.length) { pile.pop(); continue; } const [a, b, dx, dy] = vois[Math.floor(r() * vois.length)]; if (dx) Vm[y][Math.min(x, a)] = false; else Hm[Math.min(y, b)][x] = false; vu[b][a] = true; pile.push([a, b]); }
    for (let k = 0; k < n * n * .08; k++) { if (r() < .5) Hm[Math.floor(r() * (n - 1))][Math.floor(r() * n)] = false; else Vm[Math.floor(r() * n)][Math.floor(r() * (n - 1))] = false; }
    return { Hm, Vm };
  };
  const ouvert = (m, x, y, dx, dy) => dx ? !m.Vm[y][Math.min(x, x + dx)] : !m.Hm[Math.min(y, y + dy)][x];
  const dist = (m, n, [sx, sy], [tx, ty]) => { const d = Array.from({ length: n }, () => Array(n).fill(-1)), f = [[sx, sy]]; d[sy][sx] = 0; while (f.length) { const [x, y] = f.shift(); if (x === tx && y === ty) return d[y][x]; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { const a = x + dx, b = y + dy; if (a >= 0 && b >= 0 && a < n && b < n && d[b][a] < 0 && ouvert(m, x, y, dx, dy)) { d[b][a] = d[y][x] + 1; f.push([a, b]); } }); } return -1; };
  H.view('living-walls', {
    title: 'The Living Walls', icon: 'living-walls', sub: 'Des murs qui bougent et ouvrent des passages', zone: 'Anomalies',
    render(v) {
      const ok = garde(v, 'living-walls');
      const st = () => Object.assign({ etoiles: {} }, lire('h51-walls', {}));
      let niv = 0, n = 9, m = null, p = [0, 0], sortie = [8, 8], coups = 0, ideal = 0, zone = null, fini = false, r = Math.random, chang = 0;
      const nouvelleZone = () => { const t = Math.max(3, Math.round(n / 3)); zone = [Math.floor(r() * (n - t + 1)), Math.floor(r() * (n - t + 1)), t]; };
      const charger = i => { niv = i; n = TAILLES[i][0]; r = rng('walls-' + i + '-' + Date.now()); m = genMaze(n, r); p = [0, 0]; sortie = [n - 1, n - 1]; coups = 0; fini = false; chang = 0; ideal = dist(m, n, p, sortie); nouvelleZone(); draw(); };
      const respirer = () => {
        const [zx, zy, t] = zone, copie = JSON.parse(JSON.stringify(m));
        for (let essai = 0; essai < 30; essai++) {
          for (let y = zy; y < zy + t; y++) for (let x = zx; x < zx + t; x++) { if (y < zy + t - 1 && r() < .45) m.Hm[y][x] = !m.Hm[y][x]; if (x < zx + t - 1 && r() < .45) m.Vm[y][x] = !m.Vm[y][x]; }
          if (dist(m, n, p, sortie) >= 0) { chang++; nouvelleZone(); return true; }
          m = JSON.parse(JSON.stringify(copie));
        }
        nouvelleZone(); return false;
      };
      const S = 10, ligne = (id, x1, y1, x2, y2, on) => `<line id="${id}" class="lw-mur ${on ? 'on' : ''}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
      const svg = () => `<svg viewBox="-2 -2 ${n * S + 4} ${n * S + 4}" class="lw-svg"><rect x="0" y="0" width="${n * S}" height="${n * S}" class="lw-fond"/>
        <rect id="lw-zone" class="lw-zone" x="${zone[0] * S}" y="${zone[1] * S}" width="${zone[2] * S}" height="${zone[2] * S}"/>
        <rect class="lw-sortie" x="${sortie[0] * S + 1.5}" y="${sortie[1] * S + 1.5}" width="7" height="7" rx="2"/>
        ${m.Hm.map((l, y) => l.map((w, x) => ligne(`h${y}_${x}`, x * S, (y + 1) * S, (x + 1) * S, (y + 1) * S, w)).join('')).join('')}
        ${m.Vm.map((l, y) => l.map((w, x) => ligne(`v${y}_${x}`, (x + 1) * S, y * S, (x + 1) * S, (y + 1) * S, w)).join('')).join('')}
        <rect class="lw-bord" x="0" y="0" width="${n * S}" height="${n * S}"/>
        <g id="lw-j" class="lw-j" style="transform:translate(${p[0] * S + 5}px,${p[1] * S + 5}px)"><circle r="3.2"/></g></svg>`;
      const maj = () => {
        m.Hm.forEach((l, y) => l.forEach((w, x) => H.$('#h' + y + '_' + x, v)?.classList.toggle('on', w))); m.Vm.forEach((l, y) => l.forEach((w, x) => H.$('#v' + y + '_' + x, v)?.classList.toggle('on', w)));
        const j = H.$('#lw-j', v); if (j) j.style.transform = `translate(${p[0] * S + 5}px,${p[1] * S + 5}px)`;
        const z = H.$('#lw-zone', v); if (z) { z.setAttribute('x', zone[0] * S); z.setAttribute('y', zone[1] * S); z.setAttribute('width', zone[2] * S); z.setAttribute('height', zone[2] * S); z.classList.toggle('imminent', (PAS - coups % PAS) === 1); }
        const h = H.$('#lw-hud', v); if (h) h.innerHTML = hud();
      };
      const hud = () => `Pas : <b>${coups}</b> · Les murs bougent dans <b>${PAS - coups % PAS}</b> pas · Mouvements des murs : ${chang}`;
      const etoiles = () => coups <= ideal * 1.25 + 2 ? 3 : coups <= ideal * 1.7 + 4 ? 2 : 1;
      const bouger = ([dx, dy]) => {
        if (fini || !m) return; const [x, y] = p, a = x + dx, b = y + dy;
        if (a < 0 || b < 0 || a >= n || b >= n || !ouvert(m, x, y, dx, dy)) { H.$('.lw-svg', v)?.classList.add('choc'); setTimeout(() => H.$('.lw-svg', v)?.classList.remove('choc'), 200); return; }
        p = [a, b]; coups++;
        if (a === sortie[0] && b === sortie[1]) { fini = true; const s = st(), e = etoiles(); s.etoiles[niv] = Math.max(s.etoiles[niv] || 0, e); ecrire('h51-walls', s); K$.gagner('lw-' + niv, 3); log(`The Living Walls : « ${TAILLES[niv][1]} » traversé en ${coups} pas`); earn('murs-vivants'); if (TAILLES.every((_, i) => s.etoiles[i])) earn('murs-maitre'); fin8(); maj(); return setTimeout(() => ok() && draw(['ok', `✔ Le cœur est atteint en ${coups} pas (${'★'.repeat(e)}).`]), 300); }
        if (coups % PAS === 0) { respirer(); H.$('.lw-svg', v)?.classList.add('souffle'); setTimeout(() => H.$('.lw-svg', v)?.classList.remove('souffle'), 600); }
        maj();
      };
      const draw = msg => {
        const s = st();
        v.innerHTML = tete('living-walls', '🧱 The Living Walls', 'Ici, les murs respirent. Tous les quelques pas, ils changent de forme : des passages se ferment, d\'autres s\'ouvrent. La zone qui va bouger clignote à l\'avance. Atteins le cœur du dédale.') + bulle(msg) + `
          <div class="seg" style="flex-wrap:wrap">${TAILLES.map(([t, nom], i) => `<button data-n="${i}" class="${i === niv ? 'on' : ''}">${nom} (${t}×${t}) ${s.etoiles[i] ? '★'.repeat(s.etoiles[i]) : ''}</button>`).join('')}</div>
          <div class="gz-cadre"><div class="lw-cadre">${svg()}</div><div>${croix()}<p class="hint" id="lw-hud">${hud()}</p><p class="hint">🟪 Zone violette : les murs qui vont bouger. Ils ne te bloqueront jamais pour de bon : il existe toujours un chemin.</p><button class="btn" id="lw-reset">↺ Nouveau dédale</button></div></div>` + liens([['infinite-corridor', '🌀 Infinite Corridor'], ['gravity-zero', '🪐 Gravity Zero'], ['dimension-51', '🌌 Dimension 51']]);
        go(v);
        H.$$('[data-n]', v).forEach(b => b.onclick = () => charger(+b.dataset.n));
        H.$$('[data-mv]', v).forEach(b => b.onclick = () => bouger(b.dataset.mv.split(',').map(Number)));
        H.$('#lw-reset', v).onclick = () => charger(niv);
        maj();
      };
      pad(bouger, ok);
      charger(0);
    },
  });
})();
