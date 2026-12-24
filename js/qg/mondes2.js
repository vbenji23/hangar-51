// Mondes impossibles (2/2) : 09. The Thinker, 11. Moon Forge, 12. Galaxy Printer, 15. Robot Republic.
(() => {
  const { lire, ecrire, bulle, rng } = H.kit;
  const C = '#7e22ce', tete = H.kit.tete('Mondes impossibles', '🌌', C), K$ = H.kit.caisse('h51-mondes2-gains');
  const log = t => H.journal?.log('monde', t), earn = b => H.journal?.earn(b);
  const liens = l => `<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px">${l.map(([id, t]) => `<button class="btn" data-go="${id}">${t}</button>`).join('')}</div>`;
  const go = v => H.$$('[data-go]', v).forEach(b => b.onclick = () => { location.hash = b.dataset.go; });
  H.mondes2 = { gains: () => K$.total() };
  const fin = () => H.mondes?.fin?.();

  /* ======================= 09. THE THINKER ======================= */
  const IA = [['Alpha-1', .9, 'Alpha'], ['Alpha-2', .89, 'Alpha'], ['Alpha-3', .88, 'Alpha'], ['Beta-1', .82, 'Beta'], ['Beta-2', .8, 'Beta'], ['Beta-3', .79, 'Beta'], ['Gamma', .74, 'Gamma'], ['Delta', .72, 'Delta'], ['Epsilon', .73, 'Epsilon']];
  const FAM = { Alpha: '#6366f1', Beta: '#0ea5e9', Gamma: '#f59e0b', Delta: '#10b981', Epsilon: '#ec4899' };
  const precision = sel => { let s = 51; const r = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; let ok = 0; const N = 4000; for (let q = 0; q < N; q++) { const fam = {}; let vt = 0; for (const i of sel) { const [, p, f] = IA[i]; if (!(f in fam)) fam[f] = r(); const u = r() < .85 && (f === 'Alpha' || f === 'Beta') ? fam[f] : r(); vt += u < p ? 1 : -1; } if (vt > 0) ok++; } return ok / N; };
  H.view('the-thinker', {
    title: 'The Thinker', icon: 'the-thinker', sub: 'Une intelligence collective faite de toutes les IA', zone: 'Mondes impossibles',
    render(v) {
      let sel = [];
      const draw = msg => {
        const s = lire('h51-thinker', { ok: 0, essais: 0 }), p = sel.length === 5 ? precision(sel) : null, fams = new Set(sel.map(i => IA[i][2])).size;
        v.innerHTML = tete('the-thinker', '🧠 The Thinker', 'Le Penseur est une intelligence collective : cinq IA répondent à chaque question, et la majorité l\'emporte. Choisis ses cinq membres. La meilleure IA seule a raison 90 % du temps : le Penseur doit faire mieux, au moins 92,5 %. Attention : les IA d\'une même famille ont été entraînées sur les mêmes données, et elles se trompent souvent ensemble.') + bulle(msg) + `
          <div class="card"><h3>🤖 Les candidates (${sel.length} / 5)</h3><div class="th-grille">${IA.map(([n, pr, f], i) => `<button class="th-ia ${sel.includes(i) ? 'sel' : ''}" data-i="${i}" style="--c:${FAM[f]}"><b>${n}</b><small>famille ${f}</small><span>${Math.round(pr * 100)} %</span></button>`).join('')}</div></div>
          <div class="card"><h3>🧪 Test sur 4 000 questions</h3>${p === null ? '<p>Choisis exactement cinq IA.</p>' : `<div class="th-barre"><i style="width:${p * 100}%"></i><em style="left:92.5%"></em></div><p>Précision du Penseur : <b class="${p >= .925 ? 'tw-mieux' : 'rc-rouge'}">${(p * 100).toFixed(1)} %</b> · familles différentes : ${fams}</p>`}
            ${s.ok ? `<div class="rc-fin">💡 Un groupe n'est sage que s'il est <b>divers</b>. Cinq IA qui font les mêmes erreurs ne valent pas mieux qu'une seule. Des IA un peu moins bonnes mais indépendantes corrigent les erreurs des autres : c'est le théorème du jury de Condorcet, et le principe des « ensembles » en apprentissage automatique (comme les forêts aléatoires).</div>` : ''}</div>` + liens([['ai-court', '⚖️ The AI Court'], ['guerre-ia', '⚔️ Guerre des IA'], ['gestion-ia', '🗂️ Gestion des IA']]);
        go(v);
        H.$$('[data-i]', v).forEach(b => b.onclick = () => { const i = +b.dataset.i; sel = sel.includes(i) ? sel.filter(x => x !== i) : sel.length < 5 ? [...sel, i] : sel; if (sel.length < 5) return draw(); const p2 = precision(sel), s2 = lire('h51-thinker', { ok: 0, essais: 0 }); s2.essais++; if (p2 >= .925 && !s2.ok) { s2.ok = Date.now(); ecrire('h51-thinker', s2); earn('penseur-collectif'); K$.gagner('th', 4); log('The Thinker : intelligence collective à ' + (p2 * 100).toFixed(1) + ' %'); fin(); return draw(['ok', '🧠 Le Penseur dépasse la meilleure IA seule.']); } ecrire('h51-thinker', s2); draw(p2 < .925 ? ['faute', sel.every(i => IA[i][2] === 'Alpha' || IA[i][2] === 'Beta') ? 'Tu as pris les meilleures… mais elles se trompent ensemble. Mélange les familles.' : 'Pas encore assez.'] : null); });
      };
      draw();
    },
  });

  /* ======================= 11. MOON FORGE ======================= */
  const GM = 398600, R = 6371, ROCHE = 2.44;
  const periode = a => 2 * Math.PI * Math.sqrt((a * R) ** 3 / GM);
  const dureeTxt = s => s < 3600 * 48 ? (s / 3600).toFixed(1) + ' h' : (s / 86400).toFixed(1) + ' jours';
  const COMMANDES = [
    ['geo', '📡 Un satellite qui reste toujours au-dessus du même point', a => Math.abs(a - 6.62) < .25, 'Il faut que sa période soit exactement d\'un jour : la Terre et lui tournent alors ensemble.'],
    ['anneau', '💍 Un anneau, comme Saturne', a => a < ROCHE, 'Sous la limite de Roche, la gravité de la planète arrache la matière de la lune.'],
    ['rapide', '⚡ Une lune qui fait le tour de la planète en moins d\'une journée', a => a >= ROCHE && periode(a) < 86164 && a < 6.37, 'Plus une lune est proche, plus elle tourne vite (troisième loi de Kepler) : mais pas trop près.'],
    ['lune', '🌕 Une copie de notre Lune (un tour en environ 27 jours)', a => Math.abs(periode(a) / 86400 - 27.3) < 1.5, 'La Lune est à environ 60 rayons terrestres.'],
  ];
  H.view('moon-forge', {
    title: 'Moon Forge', icon: 'moon-forge', sub: 'Une usine qui fabrique des lunes et des satellites', zone: 'Mondes impossibles',
    render(v) {
      let a = 10;
      const draw = msg => {
        const s = Object.assign({ faites: [] }, lire('h51-moonforge', {})), T = periode(a), brise = a < ROCHE, maree = (60.3 / a) ** 3;
        const ech = x => 32 + Math.log(x) / Math.log(70) * 118;
        v.innerHTML = tete('moon-forge', '🌕 Moon Forge', 'L\'usine à lunes du hangar. Les commandes arrivent : un satellite immobile dans le ciel, un anneau, une lune ultra-rapide, une copie de notre Lune. Tu ne choisis qu\'une chose : la distance à la planète. La physique fait le reste.') + bulle(msg) + `
          <div class="gz-cadre"><div class="card mf-scene"><svg viewBox="0 0 320 320" class="oi-svg"><defs><radialGradient id="mf-g"><stop offset="0" stop-color="#60a5fa"/><stop offset="1" stop-color="#1e3a8a"/></radialGradient></defs><rect width="320" height="320" fill="#020617"/>
            <circle cx="160" cy="160" r="${ech(ROCHE)}" fill="none" stroke="#f43f5e" stroke-dasharray="3 4" opacity=".6"/><circle cx="160" cy="160" r="${ech(6.62)}" fill="none" stroke="#22c55e" stroke-dasharray="3 4" opacity=".5"/>
            <circle cx="160" cy="160" r="30" fill="url(#mf-g)"/>${brise ? `<circle cx="160" cy="160" r="${ech(a)}" fill="none" stroke="#e2e8f0" stroke-width="5" opacity=".6"/>` : `<circle cx="160" cy="160" r="${ech(a)}" fill="none" stroke="#64748b" opacity=".5"/><circle cx="${160 + ech(a)}" cy="160" r="7" fill="#e2e8f0"><animateTransform attributeName="transform" type="rotate" from="0 160 160" to="360 160 160" dur="${Math.min(30, Math.max(1.5, T / 20000)).toFixed(1)}s" repeatCount="indefinite"/></circle>`}
            <text x="8" y="312" fill="#f43f5e" font-size="10">limite de Roche</text><text x="200" y="312" fill="#22c55e" font-size="10">orbite géostationnaire</text></svg></div>
          <div class="card"><h3>⚙️ Distance de fabrication</h3><label class="ex-param">Distance : <b>${a.toFixed(2)}</b> rayons terrestres (${Math.round(a * R).toLocaleString('fr-FR')} km)<input type="range" id="mf-a" min="0" max="1000" value="${Math.round(Math.log(a / 1.2) / Math.log(70 / 1.2) * 1000)}"></label>
            <p>${brise ? '💥 <b>La lune se brise et forme un anneau</b> : elle est sous la limite de Roche.' : `⏱️ Un tour en <b>${dureeTxt(T)}</b> · 🌊 marées : <b>${maree < 10 ? maree.toFixed(2) : Math.round(maree)}×</b> celles de notre Lune (à masse égale)`}</p>
            <button class="btn primary" id="mf-go">🏭 Fabriquer</button>
            <h3 style="margin-top:12px">📋 Commandes</h3>${COMMANDES.map(([k, t, , ind]) => `<div class="mf-cmd ${s.faites.includes(k) ? 'ok' : ''}">${s.faites.includes(k) ? '✔' : '○'} ${t}${s.faites.includes(k) ? '' : `<small>${ind}</small>`}</div>`).join('')}</div></div>` + liens([['atelier-spatial', '🛰️ Atelier spatial'], ['station-orbitale', '🪐 Station orbitale'], ['transmission-satellite', '📡 Transmission satellite']]);
        go(v);
        const sl = H.$('#mf-a', v); sl.onchange = () => { a = 1.2 * (70 / 1.2) ** (sl.value / 1000); draw(); };
        H.$('#mf-go', v).onclick = () => { const s2 = Object.assign({ faites: [] }, lire('h51-moonforge', {})), C2 = COMMANDES.find(c => !s2.faites.includes(c[0]) && c[2](a)); if (!C2) return draw(['faute', brise ? 'Un anneau de plus… aucune commande ne le demande.' : `Fabriquée (un tour en ${dureeTxt(T)}), mais elle ne correspond à aucune commande en attente.`]); s2.faites.push(C2[0]); ecrire('h51-moonforge', s2); K$.gagner('mf-' + C2[0], 2); log('Moon Forge : ' + C2[1]); if (s2.faites.length === COMMANDES.length) { earn('forge-lunaire'); fin(); } draw(['ok', `✔ Commande livrée : ${C2[1]}`]); };
      };
      draw();
    },
  });

  /* ======================= 12. GALAXY PRINTER ======================= */
  const TYPES = [['E', 'Elliptique', 'Une boule lisse d\'étoiles âgées, sans bras.'], ['S', 'Spirale', 'Un bulbe central et des bras qui s\'enroulent.'], ['SB', 'Spirale barrée', 'Les bras partent des extrémités d\'une barre centrale. La Voie lactée en est une.'], ['Irr', 'Irrégulière', 'Aucune forme nette, souvent déformée par une voisine.']];
  const dessineGalaxie = (cv, g) => {
    const cx = cv.getContext('2d'), W = cv.width, M = W / 2, r = rng('gal' + g.seed); cx.fillStyle = '#030014'; cx.fillRect(0, 0, W, W);
    const pt = (x, y, s, c) => { cx.fillStyle = c; cx.globalAlpha = s; cx.fillRect(M + x, M + y, 1.6, 1.6); };
    const gauss = () => (r() + r() + r() - 1.5) / 1.5;
    for (let i = 0; i < g.n; i++) {
      let x, y, c = r() < .5 ? '#fde68a' : '#bfdbfe';
      if (g.type === 'E') { const k = gauss() * W * .3; const t = r() * 7; x = Math.cos(t) * k * g.ell; y = Math.sin(t) * k; c = '#fcd34d'; }
      else if (g.type === 'Irr') { const b = Math.floor(r() * 4), cxs = [[-40, -20], [30, 10], [-10, 40], [50, -40]][b]; x = cxs[0] + gauss() * 50; y = cxs[1] + gauss() * 45; }
      else { const bulbe = r() < g.bulbe; if (bulbe) { x = gauss() * 30; y = gauss() * 30; c = '#fde68a'; } else { const bras = Math.floor(r() * g.bras), d = 18 + r() * W * .4, t0 = g.type === 'SB' ? 0 : 0, th = bras * 2 * Math.PI / g.bras + d * g.enroul / 40 + gauss() * .35; const off = g.type === 'SB' ? 40 : 0; x = Math.cos(th) * (d + off) ; y = Math.sin(th) * (d + off); if (g.type === 'SB' && r() < .18) { x = (r() * 2 - 1) * 48; y = gauss() * 7; c = '#fde68a'; } } }
      pt(x, y, .35 + r() * .65, c);
    }
    cx.globalAlpha = 1;
  };
  H.view('galaxy-printer', {
    title: 'Galaxy Printer', icon: 'galaxy-printer', sub: 'Une imprimante cosmique qui fabrique des galaxies', zone: 'Mondes impossibles',
    render(v) {
      let g = { type: 'S', bras: 2, enroul: 3, bulbe: .25, n: 3000, ell: 1, seed: 1 }, quiz = null;
      const draw = msg => {
        const s = Object.assign({ bonnes: 0, serie: 0 }, lire('h51-galaxies', {}));
        v.innerHTML = tete('galaxy-printer', '🌀 Galaxy Printer', 'L\'imprimante cosmique du hangar : règle les paramètres et elle imprime une galaxie, étoile par étoile. Ensuite, passe au contrôle qualité : l\'imprimante sort des galaxies au hasard, à toi de les classer comme le faisait l\'astronome Edwin Hubble.') + bulle(msg) + `
          <div class="gz-cadre"><div class="card bs-scene"><canvas id="gp-c" width="420" height="420"></canvas></div>
          <div class="card">${quiz ? `<h3>🔍 Contrôle qualité — quel type ?</h3><p>Série : <b>${s.serie} / 5</b> bonnes réponses d'affilée</p>${TYPES.map(([k, n]) => `<button class="btn sf-ch" data-t="${k}">${k} — ${n}</button>`).join('')}<button class="btn" id="gp-stop">⬅️ Revenir à l'impression</button>`
            : `<h3>🖨️ Paramètres d'impression</h3><div class="seg" style="flex-wrap:wrap">${TYPES.map(([k, n]) => `<button data-ty="${k}" class="${g.type === k ? 'on' : ''}">${n}</button>`).join('')}</div>
            ${g.type === 'S' || g.type === 'SB' ? `<label class="ex-param">Bras : <b>${g.bras}</b><input type="range" id="gp-b" min="2" max="6" value="${g.bras}"></label><label class="ex-param">Enroulement : <b>${g.enroul}</b><input type="range" id="gp-e" min="1" max="8" value="${g.enroul}"></label><label class="ex-param">Bulbe : <b>${Math.round(g.bulbe * 100)} %</b><input type="range" id="gp-u" min="5" max="60" value="${Math.round(g.bulbe * 100)}"></label>` : g.type === 'E' ? `<label class="ex-param">Aplatissement : <b>E${Math.round((1 - 1 / g.ell) * 10)}</b><input type="range" id="gp-l" min="10" max="25" value="${Math.round(g.ell * 10)}"></label>` : ''}
            <label class="ex-param">Étoiles : <b>${g.n}</b><input type="range" id="gp-n" min="500" max="8000" step="500" value="${g.n}"></label>
            <p class="hint">${TYPES.find(t => t[0] === g.type)[2]} Une vraie galaxie compte des centaines de milliards d'étoiles.</p>
            <div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn" id="gp-alea">🎲 Autre graine</button><button class="btn primary" id="gp-quiz">🔍 Contrôle qualité</button></div>`}
            ${s.ok ? '<div class="rc-fin">✔ Contrôleur galactique certifié.</div>' : ''}</div></div>` + liens([['universe-forge', '🌌 Universe Forge'], ['planetarium', '🔭 Planétarium'], ['observatoire', '🔭 Observatoire']]);
        go(v); dessineGalaxie(H.$('#gp-c', v), quiz || g);
        H.$$('[data-ty]', v).forEach(b => b.onclick = () => { g.type = b.dataset.ty; draw(); });
        [['#gp-b', 'bras', 1], ['#gp-e', 'enroul', 1], ['#gp-u', 'bulbe', .01], ['#gp-n', 'n', 1], ['#gp-l', 'ell', .1]].forEach(([id, k, f]) => { const i = H.$(id, v); if (i) i.onchange = () => { g[k] = +i.value * f; draw(); }; });
        const al = H.$('#gp-alea', v); if (al) al.onclick = () => { g.seed++; draw(); };
        const qz = H.$('#gp-quiz', v); if (qz) qz.onclick = () => { nouveau(); draw(); };
        const sp = H.$('#gp-stop', v); if (sp) sp.onclick = () => { quiz = null; draw(); };
        H.$$('[data-t]', v).forEach(b => b.onclick = () => { const s2 = Object.assign({ bonnes: 0, serie: 0 }, lire('h51-galaxies', {})), bon = b.dataset.t === quiz.type, rep = TYPES.find(t => t[0] === quiz.type); s2.serie = bon ? s2.serie + 1 : 0; s2.bonnes += bon; if (s2.serie >= 5 && !s2.ok) { s2.ok = Date.now(); earn('imprimeur-galactique'); K$.gagner('gp', 4); log('Galaxy Printer : 5 galaxies classées'); fin(); } ecrire('h51-galaxies', s2); nouveau(); draw(bon ? ['ok', `✔ ${rep[1]}.`] : ['faute', `✖ C'était une ${rep[1].toLowerCase()} : ${rep[2]}`]); });
      };
      const nouveau = () => { const r = Math.random, t = TYPES[Math.floor(r() * 4)][0]; quiz = { type: t, bras: 2 + Math.floor(r() * 3), enroul: 2 + Math.floor(r() * 5), bulbe: .1 + r() * .3, n: 3500, ell: 1 + r() * 1.2, seed: Math.floor(r() * 1e6) }; };
      draw();
    },
  });

  /* ======================= 15. ROBOT REPUBLIC ======================= */
  const CAND = { A: ['⚡', 'Accélérer', 'Plus de calcul, tout de suite.'], B: ['🏗️', 'Bâtir', 'Construire de nouveaux ateliers.'], C: ['🤝', 'Coopérer', 'Partager les ressources entre toutes les IA.'], D: ['🔋', 'Durer', 'Économiser l\'énergie pour l\'avenir.'] };
  const PROFIL = [[8, 'ACDB'], [7, 'BCDA'], [5, 'DCBA'], [4, 'CDBA']];
  const prefere = (x, y) => PROFIL.reduce((n, [k, o]) => n + (o.indexOf(x) < o.indexOf(y) ? k : 0), 0);
  const premiers = elim => { const c = {}; Object.keys(CAND).filter(x => !elim.includes(x)).forEach(x => c[x] = 0); PROFIL.forEach(([k, o]) => { const t = [...o].find(x => !elim.includes(x)); c[t] += k; }); return c; };
  const SYST = {
    un: ['🗳️ Majorité à un tour', 'Chaque robot vote pour son candidat préféré. Le plus de voix gagne.', () => { const c = premiers([]); const w = Object.keys(c).sort((a, b) => c[b] - c[a])[0]; return [w, Object.entries(c).map(([x, n]) => `${CAND[x][1]} ${n}`).join(' · ')]; }],
    deux: ['🔁 Deux tours', 'Les deux premiers s\'affrontent au second tour.', () => { const c = premiers([]), [x, y] = Object.keys(c).sort((a, b) => c[b] - c[a]); const nx = prefere(x, y), ny = prefere(y, x); return [nx > ny ? x : y, `1er tour : ${CAND[x][1]} ${c[x]}, ${CAND[y][1]} ${c[y]} · 2nd tour : ${CAND[x][1]} ${nx} – ${ny} ${CAND[y][1]}`]; }],
    alt: ['🪜 Vote alternatif', 'On élimine le dernier, ses voix vont au choix suivant, et on recommence.', () => { const elim = [], etapes = []; for (;;) { const c = premiers(elim), k = Object.keys(c); const tot = Object.values(c).reduce((a, b) => a + b, 0), t = k.sort((a, b) => c[b] - c[a]); if (c[t[0]] * 2 > tot) { etapes.push(`${CAND[t[0]][1]} a la majorité (${c[t[0]]})`); return [t[0], etapes.join(' → ')]; } const der = t[t.length - 1]; etapes.push(`élimine ${CAND[der][1]} (${c[der]})`); elim.push(der); } }],
    borda: ['🔢 Méthode de Borda', 'Chaque robot classe tout le monde : 3 points au premier, 2, 1, 0.', () => { const p = {}; Object.keys(CAND).forEach(x => p[x] = 0); PROFIL.forEach(([k, o]) => [...o].forEach((x, i) => p[x] += k * (3 - i))); const w = Object.keys(p).sort((a, b) => p[b] - p[a])[0]; return [w, Object.entries(p).map(([x, n]) => `${CAND[x][1]} ${n}`).join(' · ')]; }],
  };
  H.view('robot-republic', {
    title: 'Robot Republic', icon: 'robot-republic', sub: 'Une république d\'IA, ses lois et ses élections', zone: 'Mondes impossibles',
    render(v) {
      const draw = msg => {
        const s = Object.assign({ faits: [], q: null, ok: 0 }, lire('h51-republique', {}));
        v.innerHTML = tete('robot-republic', '🤖 Robot Republic', 'Vingt-quatre IA citoyennes doivent élire le programme de leur république. Avant le vote, il faut écrire la constitution, et surtout choisir le mode de scrutin. Les bulletins ne changeront pas… mais le gagnant, peut-être.') + bulle(msg) + `
          <div class="card"><h3>📋 Les programmes</h3><div class="rr-cand">${Object.entries(CAND).map(([k, [e, n, d]]) => `<div><span>${e}</span><b>${n}</b><small>${d}</small></div>`).join('')}</div>
            <h3 style="margin-top:12px">🗂️ Les bulletins (classements complets)</h3><table class="tw-table">${PROFIL.map(([k, o]) => `<tr><td><b>${k}</b> robots</td><td>${[...o].map(x => CAND[x][0] + ' ' + CAND[x][1]).join(' › ')}</td></tr>`).join('')}</table></div>
          <div class="card"><h3>🧮 Dépouiller selon la constitution choisie</h3><div class="rr-syst">${Object.entries(SYST).map(([k, [n, d, f]]) => { const fait = s.faits.includes(k), [w, det] = fait ? f() : []; return `<div class="rr-s ${fait ? 'ok' : ''}"><b>${n}</b><small>${d}</small>${fait ? `<p>🏆 <b>${CAND[w][0]} ${CAND[w][1]}</b></p><small class="rr-det">${det}</small>` : `<button class="btn primary" data-s="${k}">Dépouiller</button>`}</div>`; }).join('')}</div>
            ${s.faits.length === 4 ? `<p>Quatre modes de scrutin… et ${new Set(Object.values(SYST).map(x => x[2]()[0])).size} gagnants différents, avec exactement les mêmes bulletins.</p>
              ${s.ok ? `<div class="rc-fin">✔ <b>Coopérer</b> bat chacun des autres en duel (contre Accélérer 16 à 8, contre Bâtir 17 à 7, contre Durer 19 à 5) : c'est le « vainqueur de Condorcet ». Pourtant, à un tour, il finit dernier ! Aucun mode de scrutin n'est parfait (c'est le théorème d'Arrow) : choisir la règle, c'est déjà un choix politique. Les IA de la république ont inscrit le duel dans leur constitution.</div>` : `<p><b>Dernière question : quel programme gagnerait un duel contre chacun des trois autres ?</b></p><div class="seg" style="flex-wrap:wrap">${Object.entries(CAND).map(([k, [e, n]]) => `<button data-q="${k}">${e} ${n}</button>`).join('')}</div>`}` : ''}</div>` + liens([['ai-court', '⚖️ The AI Court'], ['distribues', '🖧 Systèmes distribués'], ['autonomous-city', '🏙️ The Autonomous City']]);
        go(v);
        H.$$('[data-s]', v).forEach(b => b.onclick = () => { const s2 = Object.assign({ faits: [] }, lire('h51-republique', {})); s2.faits.push(b.dataset.s); ecrire('h51-republique', s2); K$.gagner('rr-' + b.dataset.s, 1); const [w] = SYST[b.dataset.s][2](); draw(['ok', `${SYST[b.dataset.s][0]} : ${CAND[w][1]} l'emporte.`]); });
        H.$$('[data-q]', v).forEach(b => b.onclick = () => { if (b.dataset.q !== 'C') { const x = b.dataset.q, perd = Object.keys(CAND).find(y => y !== x && prefere(y, x) > prefere(x, y)); return draw(['faute', `✖ ${CAND[x][1]} perd son duel contre ${CAND[perd][1]} (${prefere(perd, x)} à ${prefere(x, perd)}).`]); } const s2 = Object.assign({ faits: [] }, lire('h51-republique', {})); s2.ok = Date.now(); ecrire('h51-republique', s2); earn('republique-robot'); K$.gagner('rr-fin', 4); log('Robot Republic : vainqueur de Condorcet trouvé'); fin(); draw(['ok', '🤝 Coopérer : le vainqueur de Condorcet.']); });
      };
      draw();
    },
  });
})();
