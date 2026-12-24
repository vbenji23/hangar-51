// Épreuves (2/2) : 33. The Shifting Maze, 34. The Language of Machines.
(() => {
  const { lire, ecrire, bulle, esc, rng } = H.kit;
  const C = '#0d9488', tete = H.kit.tete('Épreuves', '🗝️', C), K$ = H.kit.caisse('h51-epreuves2-gains');
  const log = t => H.journal?.log('epreuve', t), earn = b => H.journal?.earn(b);
  const go = v => H.$$('[data-go]', v).forEach(b => b.onclick = () => { location.hash = b.dataset.go; });
  const garde = (v, id) => { const j = {}; v._jeton = j; return () => v._jeton === j && H.current === id; };
  const liens = l => `<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px">${l.map(([id, t]) => `<button class="btn" data-go="${id}">${t}</button>`).join('')}</div>`;
  const avant = H.epreuves?.gains || (() => 0), finE = () => H.epreuves?.fin?.();
  H.epreuves = Object.assign(H.epreuves || {}, { gains: () => avant() + K$.total() });

  /* ======================= 33. THE SHIFTING MAZE ======================= */
  const REGLES = [
    ['coin', '🧭', 'La sortie est toujours dans le quart du labyrinthe opposé à l\'entrée.'],
    ['statue', '🗿', 'La clé est toujours dans l\'impasse la plus proche de la statue.'],
    ['fissure', '🧱', 'Les murs fissurés ne sont pas de vrais murs : on peut passer au travers.'],
    ['fontaine', '⛲', 'L\'eau des fontaines coule toujours vers la sortie.'],
    ['portail', '🌀', 'Près de l\'entrée, un portail mène toujours près de la sortie.'],
  ];
  const N = 13;
  const generer = graine => {
    const r = rng('sm-' + graine), H2 = Array.from({ length: N - 1 }, () => Array(N).fill(1)), V2 = Array.from({ length: N }, () => Array(N - 1).fill(1)), vu = Array.from({ length: N }, () => Array(N).fill(0)), pile = [[0, 0]]; vu[0][0] = 1;
    while (pile.length) { const [x, y] = pile[pile.length - 1], vs = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [x + a, y + b, a, b]).filter(([a, b]) => a >= 0 && b >= 0 && a < N && b < N && !vu[b][a]); if (!vs.length) { pile.pop(); continue; } const [a, b, dx] = vs[Math.floor(r() * vs.length)]; if (dx) V2[y][Math.min(x, a)] = 0; else H2[Math.min(y, b)][x] = 0; vu[b][a] = 1; pile.push([a, b]); }
    for (let k = 0; k < N * N * .05; k++) { if (r() < .5) H2[Math.floor(r() * (N - 1))][Math.floor(r() * N)] = 0; else V2[Math.floor(r() * N)][Math.floor(r() * (N - 1))] = 0; }
    const fiss = new Set(); for (let k = 0; k < 10; k++) { if (r() < .5) { const y = Math.floor(r() * (N - 1)), x = Math.floor(r() * N); if (H2[y][x]) fiss.add(`h${y}_${x}`); } else { const y = Math.floor(r() * N), x = Math.floor(r() * (N - 1)); if (V2[y][x]) fiss.add(`v${y}_${x}`); } }
    const coins = [[0, 0], [N - 1, 0], [0, N - 1], [N - 1, N - 1]], ci = Math.floor(r() * 4), ent = coins[ci], opp = coins[3 - ci];
    const passe = (x, y, dx, dy) => { if (dx) { const k = `v${y}_${Math.min(x, x + dx)}`; return !V2[y][Math.min(x, x + dx)] || fiss.has(k); } const k = `h${Math.min(y, y + dy)}_${x}`; return !H2[Math.min(y, y + dy)][x] || fiss.has(k); };
    const bfs = ([sx, sy], strict) => { const d = Array.from({ length: N }, () => Array(N).fill(-1)), f = [[sx, sy]]; d[sy][sx] = 0; while (f.length) { const [x, y] = f.shift(); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { const a = x + dx, b = y + dy; if (a < 0 || b < 0 || a >= N || b >= N || d[b][a] >= 0) return; const ok = dx ? !V2[y][Math.min(x, a)] || (!strict && fiss.has(`v${y}_${Math.min(x, a)}`)) : !H2[Math.min(y, b)][x] || (!strict && fiss.has(`h${Math.min(y, b)}_${x}`)); if (ok) { d[b][a] = d[y][x] + 1; f.push([a, b]); } }); } return d; };
    const quart = ([qx, qy]) => { const L = []; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (Math.abs(x - qx) < N / 2 - 1 && Math.abs(y - qy) < N / 2 - 1) L.push([x, y]); return L; };
    const impasses = []; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const n = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => { const a = x + dx, b = y + dy; return a >= 0 && b >= 0 && a < N && b < N && (dx ? !V2[y][Math.min(x, a)] : !H2[Math.min(y, b)][x]); }).length; if (n === 1) impasses.push([x, y]); }
    const Q = quart(opp), sortie = Q[Math.floor(r() * Q.length)];
    let statue; do { statue = [Math.floor(r() * N), Math.floor(r() * N)]; } while (Math.abs(statue[0] - ent[0]) + Math.abs(statue[1] - ent[1]) < 5 || (statue[0] === sortie[0] && statue[1] === sortie[1]));
    const dS = bfs(statue, true), cands = impasses.filter(([x, y]) => !(x === ent[0] && y === ent[1]) && !(x === sortie[0] && y === sortie[1]) && !(x === statue[0] && y === statue[1]) && dS[y][x] > 0).sort((a, b) => dS[a[1]][a[0]] - dS[b[1]][b[0]]);
    const cle = cands[0] || [Math.floor(N / 2), Math.floor(N / 2)];
    const dE = bfs(sortie, false), libres = []; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) libres.push([x, y]);
    const pris = k => [ent, sortie, statue, cle].some(p => p[0] === k[0] && p[1] === k[1]);
    const fontaines = libres.filter(p => !pris(p)).sort(() => r() - .5).slice(0, 3);
    const dEnt = bfs(ent, false), p1 = libres.filter(p => !pris(p) && dEnt[p[1]][p[0]] >= 2 && dEnt[p[1]][p[0]] <= 4)[0] || [ent[0], ent[1]], p2 = libres.filter(p => !pris(p) && dE[p[1]][p[0]] >= 2 && dE[p[1]][p[0]] <= 4)[0] || sortie;
    const plan = libres.filter(p => !pris(p) && dEnt[p[1]][p[0]] > 6).sort(() => r() - .5)[0] || [Math.floor(N / 2), 1];
    return { H2, V2, fiss, ent, sortie, statue, cle, fontaines, portail: [p1, p2], plan, passe, dE, opp };
  };
  H.view('shifting-maze', {
    title: 'The Shifting Maze', icon: 'shifting-maze', sub: 'Un labyrinthe qui se reconstruit à chaque visite', zone: 'Épreuves',
    render(v) {
      const ok = garde(v, 'shifting-maze');
      const st = () => Object.assign({ visites: 0, regles: 0, plans: [], victoires: 0, record: 0 }, lire('h51-maze', {}));
      let s = st(), M = null, p, cle = false, pas = 0, vu = new Set(), planPris = false, fini = false;
      const connait = k => REGLES.findIndex(r => r[0] === k) < s.regles;
      const voir = () => { for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (Math.abs(dx) + Math.abs(dy) <= 2) vu.add((p[0] + dx) + ',' + (p[1] + dy)); };
      const entrer = () => { s = st(); s.visites++; ecrire('h51-maze', s); M = generer(s.visites + '-' + Date.now()); p = [...M.ent]; cle = false; pas = 0; vu = new Set(); planPris = false; fini = false; voir(); draw(['info', `🧩 Visite n° ${s.visites} : le labyrinthe s'est reconstruit.`]); };
      const S = 10;
      const svg = () => {
        const vis = (x, y) => vu.has(x + ',' + y), el = [];
        el.push(`<rect x="0" y="0" width="${N * S}" height="${N * S}" fill="#06201d"/>`);
        if (connait('coin')) { const [qx, qy] = M.opp; el.push(`<rect x="${(qx ? N / 2 : 0) * S}" y="${(qy ? N / 2 : 0) * S}" width="${N / 2 * S}" height="${N / 2 * S}" fill="rgba(45,212,191,.12)"/>`); }
        for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (vis(x, y)) el.push(`<rect x="${x * S + .3}" y="${y * S + .3}" width="${S - .6}" height="${S - .6}" fill="#134e4a"/>`);
        const mur = (id, x1, y1, x2, y2, cx, cy) => { if (!vis(cx, cy)) return; const f = M.fiss.has(id); el.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${f && connait('fissure') ? '#f59e0b' : '#ccfbf1'}" stroke-width="1.5" ${f && connait('fissure') ? 'stroke-dasharray="1.5 1.5"' : ''} stroke-linecap="round"/>`); };
        M.H2.forEach((l, y) => l.forEach((w, x) => { if (w) mur(`h${y}_${x}`, x * S, (y + 1) * S, (x + 1) * S, (y + 1) * S, x, y); }));
        M.V2.forEach((l, y) => l.forEach((w, x) => { if (w) mur(`v${y}_${x}`, (x + 1) * S, y * S, (x + 1) * S, (y + 1) * S, x, y); }));
        const ic = (q, t, cond = true) => { if (cond && vis(q[0], q[1])) el.push(`<text x="${q[0] * S + 5}" y="${q[1] * S + 7.5}" font-size="7" text-anchor="middle">${t}</text>`); };
        ic(M.ent, '🚪'); ic(M.sortie, '🏁'); ic(M.statue, '🗿'); ic(M.cle, '🔑', !cle); ic(M.plan, '📜', !planPris); M.portail.forEach(q => ic(q, '🌀'));
        M.fontaines.forEach(([x, y]) => { if (!vis(x, y)) return; let fl = ''; if (connait('fontaine')) { const d = M.dE, cur = d[y][x]; let best = null; [[1, 0, '→'], [-1, 0, '←'], [0, 1, '↓'], [0, -1, '↑']].forEach(([dx, dy, a]) => { const a2 = x + dx, b2 = y + dy; if (a2 >= 0 && b2 >= 0 && a2 < N && b2 < N && M.passe(x, y, dx, dy) && d[b2][a2] >= 0 && d[b2][a2] < cur) best = a; }); fl = best || ''; } el.push(`<text x="${x * S + 5}" y="${y * S + 7.5}" font-size="6.5" text-anchor="middle">⛲</text>${fl ? `<text x="${x * S + 8.6}" y="${y * S + 3.6}" font-size="4" fill="#5eead4">${fl}</text>` : ''}`); });
        el.push(`<circle cx="${p[0] * S + 5}" cy="${p[1] * S + 5}" r="3" fill="#fde047" stroke="#0f172a" stroke-width=".8"/>`);
        return `<svg viewBox="-1 -1 ${N * S + 2} ${N * S + 2}" class="lw-svg sm-svg">${el.join('')}<rect x="0" y="0" width="${N * S}" height="${N * S}" fill="none" stroke="#5eead4" stroke-width="1.5"/></svg>`;
      };
      const bouger = ([dx, dy]) => {
        if (!M || fini) return; const [x, y] = p, a = x + dx, b = y + dy; if (a < 0 || b < 0 || a >= N || b >= N || !M.passe(x, y, dx, dy)) { const sv2 = H.$('.sm-svg', v); sv2?.classList.add('choc'); setTimeout(() => sv2?.classList.remove('choc'), 200); return; }
        p = [a, b]; pas++; let msg = null;
        if (a === M.portail[0][0] && b === M.portail[0][1]) { p = [...M.portail[1]]; msg = ['info', '🌀 Le portail t\'a transporté ailleurs dans le labyrinthe.']; }
        if (!cle && p[0] === M.cle[0] && p[1] === M.cle[1]) { cle = true; msg = ['ok', '🔑 Clé ramassée.']; }
        if (!planPris && p[0] === M.plan[0] && p[1] === M.plan[1]) { planPris = true; const s2 = st(), apercu = svg(); s2.plans.unshift({ n: s2.visites, t: Date.now() }); s2.plans = s2.plans.slice(0, 12); const nouvelle = s2.regles < REGLES.length ? REGLES[s2.regles] : null; if (nouvelle) s2.regles++; ecrire('h51-maze', s2); s = s2; K$.gagner('sm-plan-' + s2.plans.length, 1); if (s2.plans.length >= 5) earn('archiviste-des-plans'); msg = ['ok', nouvelle ? `📜 Un ancien plan ! En le comparant aux autres, tu comprends une règle : ${nouvelle[1]} ${nouvelle[2]}` : '📜 Un ancien plan de plus pour ta collection.']; }
        if (p[0] === M.sortie[0] && p[1] === M.sortie[1]) { if (!cle) msg = ['faute', '🔒 La sortie est verrouillée. Il faut d\'abord trouver la clé.']; else { fini = true; const s2 = st(); s2.victoires++; s2.record = s2.record ? Math.min(s2.record, pas) : pas; ecrire('h51-maze', s2); s = s2; earn('labyrinthe-mouvant'); K$.gagner('sm-v' + Math.min(s2.victoires, 5), 3); log(`The Shifting Maze : sortie trouvée en ${pas} pas (visite ${s2.visites})`); finE(); msg = ['ok', `🏁 Sortie en ${pas} pas !`]; } }
        voir(); if (msg) return draw(msg); const z = H.$('.sm-zone', v); if (z) z.innerHTML = svg(); const hd = H.$('#sm-hud', v); if (hd) hd.innerHTML = hud();
      };
      const hud = () => `Pas : <b>${pas}</b> · ${cle ? '🔑 clé en poche' : '🔑 clé à trouver'} · ${planPris ? '📜 plan récupéré' : '📜 un plan se cache ici'}`;
      const draw = msg => {
        s = st();
        v.innerHTML = tete('shifting-maze', '🧩 The Shifting Maze', 'Ce labyrinthe se reconstruit entièrement à chaque visite. Impossible d\'apprendre son chemin… mais pas ses règles. Dans chaque version, un vieux plan est caché. En comparant les plans, tu découvres peu à peu comment le labyrinthe se fabrique, et ces règles deviennent des indices.') + bulle(msg) + `
          <div class="ev-niveau"><div><small>Visites</small><b>${s.visites}</b></div><div><small>Plans récupérés</small><b>${s.plans.length}</b></div><div><small>Sorties trouvées</small><b>${s.victoires}</b></div><div><small>Record</small><b>${s.record ? s.record + ' pas' : '—'}</b></div></div>
          ${M ? `<div class="gz-cadre"><div class="lw-cadre sm-zone">${svg()}</div><div><div class="gz-croix">${[['h', 0, -1, '⬆️'], ['g', -1, 0, '⬅️'], ['d', 1, 0, '➡️'], ['b', 0, 1, '⬇️']].map(([c, dx, dy, e]) => `<button class="btn gz-${c}" data-mv="${dx},${dy}">${e}</button>`).join('')}<span class="gz-centre">🧩</span></div><p class="hint" id="sm-hud">${hud()}</p>${fini ? '<button class="btn primary" id="sm-go">🔁 Revenir : le labyrinthe se reconstruit</button>' : '<button class="btn" id="sm-go">🔁 Abandonner et revenir plus tard</button>'}</div></div>` : `<div class="card"><p>Le labyrinthe dort. Dès que tu entres, il se reconstruit.</p><button class="btn primary" id="sm-go">🚪 Entrer dans le labyrinthe</button></div>`}
          <div class="card"><h3>📜 Ce que les plans t'ont appris (${s.regles} / ${REGLES.length})</h3><ul class="re-liste">${REGLES.map((r, i) => `<li>${i < s.regles ? `${r[1]} ${r[2]}` : '<span class="hint">❔ Règle encore inconnue. Récupère d\'autres plans.</span>'}</li>`).join('')}</ul></div>` + liens([['living-walls', '🧱 The Living Walls'], ['infinite-corridor', '🌀 Infinite Corridor'], ['impossible-test', '🌀 The Impossible Test']]);
        go(v);
        H.$('#sm-go', v).onclick = entrer;
        H.$$('[data-mv]', v).forEach(b => b.onclick = () => bouger(b.dataset.mv.split(',').map(Number)));
      };
      const k = e => { if (!ok()) return document.removeEventListener('keydown', k); const d = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key]; if (d && M && !/INPUT|TEXTAREA/.test(document.activeElement?.tagName)) { e.preventDefault(); bouger(d); } };
      document.addEventListener('keydown', k);
      draw();
    },
  });

  /* ======================= 34. THE LANGUAGE OF MACHINES ======================= */
  const LEX = [['⟡', 'serveur'], ['⌬', 'humain'], ['⏃', 'chaud'], ['⍜', 'données'], ['⎔', 'porte'], ['⏚', 'énergie'], ['⟟', 'vouloir'], ['⌇', 'donner'], ['⊹', 'négation (« ne… pas »)'], ['⍰', 'question']];
  const CHIF = ['◦', '•', '▪', '◆'];
  const CORPUS = [['⟡ ⏃', '🗄️🔥', 'Un serveur surchauffe.'], ['⟡ ⏃⊹', '🗄️❄️', 'Le serveur est froid.'], ['⌬ ⍜ ⟟', '🧑 ➜ 📊', 'Une personne cherche un fichier.'], ['⌬ ⏚ ⌇', '🧑 ➜ ⚡', 'Une personne branche un câble d\'alimentation.'], ['⟡ ⍜ ⌇', '🗄️ ➜ 📊', 'Le serveur envoie un fichier.'], ['⎔ ⏃', '🚪🔥', 'La porte du local est brûlante.'], ['•▪ ⟡', '🗄️🗄️🗄️🗄️🗄️🗄️', 'Six serveurs dans une baie.'], ['◆ ⌬', '🧑🧑🧑', 'Trois personnes devant l\'écran.'], ['•◦◦ ⍜', '📊 × 16', 'Seize fichiers d\'un coup.'], ['⟡ ⏚ ⟟ ⍰', '🗄️ ⚡ ❔', 'Le serveur clignote, comme s\'il demandait quelque chose.']];
  const NOMBRES = [['◆◦', 12], ['▪•', 9], ['•◦◆', 19]];
  const PHRASES = [['L\'humain veut de l\'énergie.', '⌬ ⏚ ⟟'], ['Le serveur ne donne pas de données.', '⟡ ⍜ ⌇⊹'], ['Deux humains.', '▪ ⌬'], ['Écris le nombre 7.', '•◆']];
  const DIALOGUE = [['⌬ ⍜ ⟟ ⍰', 'L\'humain veut-il des données ?', ['⌬ ⍜ ⟟', '⌬ ⍜ ⟟⊹'], ['⟡ ⍜ ⌇', 'Les machines t\'envoient des données. Elles ont compris !'], ['⟡ ⍜ ⌇⊹', 'Les machines n\'envoient rien. Elles respectent ton refus.']], ['⌬ ⏚ ⌇ ⍰', 'L\'humain donne-t-il de l\'énergie ?', ['⌬ ⏚ ⌇', '⌬ ⏚ ⌇⊹'], ['⟡ ⏃', 'Les serveurs s\'allument et chauffent doucement. Ils sont contents.'], ['⟡ ⏃⊹', 'Les serveurs restent froids, mais attendent patiemment.']], ['◆ ⟡ ⌬ ⟟ ⍰', 'Trois serveurs veulent l\'humain… ?', ['◆ ⟡ ⌬ ⟟', '◆ ⟡ ⌬ ⟟⊹'], ['⎔', 'Une porte s\'ouvre : les machines t\'invitent chez elles.'], ['⎔⊹', 'La porte reste fermée. Peut-être une autre fois.']]];
  const norm = t => t.replace(/\s+/g, ' ').trim();
  H.view('machine-language', {
    title: 'The Language of Machines', icon: 'machine-language', sub: 'Apprendre une langue numérique inconnue', zone: 'Épreuves',
    render(v) {
      const st = () => Object.assign({ etape: 0, lex: {}, nb: {}, ph: 0, dial: 0, rep: [] }, lire('h51-langue', {}));
      const sv = s => ecrire('h51-langue', s); let saisie = '';
      const clavier = () => `<div class="ml-saisie">${esc(saisie) || '<span class="hint">…</span>'}</div><div class="ml-clavier">${[...LEX.map(l => l[0]), ...CHIF].map(g => `<button class="btn" data-g="${g}">${g}</button>`).join('')}<button class="btn" data-g=" ">␣</button><button class="btn" data-g="⌫">⌫</button></div>`;
      const draw = msg => {
        const s = st(), E = ['Observer', 'Le lexique', 'Les nombres', 'Écrire', 'Dialoguer'];
        let corps = '';
        if (s.etape <= 1) corps = `<div class="card"><h3>👁️ Observations</h3><p>Les machines émettent des messages quand il se passe quelque chose. Voici ce qui a été enregistré :</p><table class="rc-tab ml-corpus"><tr><th>Message</th><th>Ce qu'on voyait</th></tr>${CORPUS.map(([g, e, d]) => `<tr><td class="ml-g">${g}</td><td>${e} <small class="hint">${d}</small></td></tr>`).join('')}</table></div>
          <div class="card"><h3>📖 Ton lexique</h3><p class="hint">Les messages semblent toujours construits dans le même ordre. Associe chaque signe à son sens.</p><div class="ml-lex">${LEX.map(([g]) => `<label><span class="ml-g">${g}</span><select class="cc-in" data-l="${g}"><option value="">?</option>${LEX.map(([, m]) => `<option ${s.lex[g] === m ? 'selected' : ''}>${m}</option>`).join('')}</select></label>`).join('')}</div><button class="btn primary" id="ml-lex">✅ Vérifier le lexique</button></div>`;
        if (s.etape === 2) corps = `<div class="card"><h3>🔢 Les nombres</h3><p>Les machines comptent avec quatre signes : ${CHIF.map((c, i) => `<span class="ml-g">${c}</span>`).join(' ')}. Regarde les observations : <span class="ml-g">◆</span> = 3 personnes, <span class="ml-g">•▪</span> = 6 serveurs, <span class="ml-g">•◦◦</span> = 16 fichiers. Elles comptent en base 4.</p>${NOMBRES.map(([g], i) => `<label class="ex-param"><span class="ml-g">${g}</span> = <input type="number" class="rc-reg" data-n="${i}" value="${s.nb[i] ?? ''}"></label>`).join('')}<button class="btn primary" id="ml-nb">✅ Vérifier</button></div>`;
        if (s.etape === 3) { const P = PHRASES[s.ph]; corps = `<div class="card"><h3>✍️ Écrire en langue machine (${s.ph + 1} / ${PHRASES.length})</h3><p>Traduis : <b>${P[0]}</b></p>${clavier()}<button class="btn primary" id="ml-ph">📡 Émettre</button><p class="hint">Rappel : sujet, puis objet, puis verbe. La négation se colle à la fin du verbe.</p></div>`; }
        if (s.etape === 4) { const D = DIALOGUE[s.dial]; corps = `<div class="card ml-dial"><h3>📡 Dialogue avec les machines (${Math.min(s.dial + 1, DIALOGUE.length)} / ${DIALOGUE.length})</h3><div class="rc-radio">${s.rep.map(([q, a, r, t]) => `<div class="rc-msg"><small>MACHINES</small><p class="ml-g">${q}</p></div><div class="rc-msg ml-moi"><small>TOI</small><p class="ml-g">${a}</p></div><div class="rc-msg"><small>MACHINES</small><p class="ml-g">${r}</p><p class="hint">${t}</p></div>`).join('')}${D ? `<div class="rc-msg"><small>MACHINES</small><p class="ml-g">${D[0]}</p></div>` : ''}</div>${D ? clavier() + '<button class="btn primary" id="ml-rep">📡 Répondre</button><p class="hint">Réponds par une phrase : oui (même phrase, sans le signe de question) ou non (avec la négation).</p>' : '<div class="rc-fin"><b>✔ Premier contact réussi.</b> Les machines t\'ont ajouté à leur réseau. Pour elles, tu es maintenant « ⌬⍜ » : l\'humain des données.</div>'}</div>`; }
        v.innerHTML = tete('machine-language', '📡 The Language of Machines', 'Au fond du réseau vit une civilisation numérique. Elle ne parle aucune langue humaine : seulement des signes. Personne ne t\'en donnera la traduction. Observe, déduis, puis essaie de communiquer avec elle.') + bulle(msg) + `<div class="rc-chap">${E.map((t, i) => `<span class="${i < s.etape ? 'ok' : i === s.etape ? 'cur' : ''}"><b>${i + 1}</b>${t}</span>`).join('')}</div>` + corps + liens([['ai-court', '⚖️ The AI Court'], ['secret-society', '⟁ The Secret Society'], ['atlas-shadow', '🌑 Atlas Shadow']]);
        go(v);
        H.$$('[data-l]', v).forEach(sl => sl.onchange = () => { const s2 = st(); s2.lex[sl.dataset.l] = sl.value; if (s2.etape === 0) s2.etape = 1; sv(s2); });
        const lx = H.$('#ml-lex', v); if (lx) lx.onclick = () => { const s2 = st(), bons = LEX.filter(([g, m]) => s2.lex[g] === m).length; if (bons < LEX.length) return draw(['faute', `${bons} / ${LEX.length} signes correctement compris. Compare les messages qui ne diffèrent que d'un signe.`]); s2.etape = 2; sv(s2); earn('premier-mot'); K$.gagner('ml-lex', 3); log('The Language of Machines : lexique déchiffré'); draw(['ok', '✔ Lexique complet.']); };
        const nb = H.$('#ml-nb', v); if (nb) nb.onclick = () => { const s2 = st(); H.$$('[data-n]', v).forEach(i => { s2.nb[i.dataset.n] = +i.value; }); sv(s2); const faux = NOMBRES.filter(([, n], i) => s2.nb[i] !== n).length; if (faux) return draw(['faute', `✖ ${faux} nombre(s) faux. En base 4 : chaque position vaut quatre fois plus que celle de droite.`]); s2.etape = 3; sv(s2); K$.gagner('ml-nb', 2); draw(['ok', '✔ Tu sais compter comme elles.']); };
        H.$$('[data-g]', v).forEach(b => b.onclick = () => { const g = b.dataset.g; saisie = g === '⌫' ? [...saisie].slice(0, -1).join('') : saisie + g; const z = H.$('.ml-saisie', v); if (z) z.innerHTML = esc(saisie) || '<span class="hint">…</span>'; });
        const ph = H.$('#ml-ph', v); if (ph) ph.onclick = () => { const s2 = st(), P = PHRASES[s2.ph]; if (norm(saisie) !== P[1]) return draw(['faute', '✖ Les machines ne réagissent pas. Vérifie l\'ordre des signes.']); saisie = ''; s2.ph++; if (s2.ph >= PHRASES.length) { s2.etape = 4; K$.gagner('ml-ph', 3); } sv(s2); draw(['ok', '✔ Les machines ont compris.']); };
        const rp = H.$('#ml-rep', v); if (rp) rp.onclick = () => { const s2 = st(), D = DIALOGUE[s2.dial], k = D[2].indexOf(norm(saisie)); if (k < 0) return draw(['faute', '✖ Les machines clignotent, perplexes. Reprends leur phrase.']); const R = D[3 + k]; s2.rep.push([D[0], norm(saisie), R[0], R[1]]); s2.dial++; saisie = ''; sv(s2); if (s2.dial >= DIALOGUE.length) { earn('langue-machines'); K$.gagner('ml-fin', 6); log('The Language of Machines : premier contact réussi'); finE(); } draw(['ok', '📡 Réponse reçue.']); };
      };
      draw();
    },
  });
})();
