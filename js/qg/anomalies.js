// Anomalies (1/2) : 01. The Infinite Corridor, 02. Gravity Zero.
(() => {
  const { lire, ecrire, bulle } = H.kit;
  const C = '#c026d3', tete = H.kit.tete('Anomalies', '🌀', C), K$ = H.kit.caisse('h51-anomalies-gains');
  const log = t => H.journal?.log('anomalie', t), earn = b => H.journal?.earn(b);
  const go = v => H.$$('[data-go]', v).forEach(b => b.onclick = () => { location.hash = b.dataset.go; });
  const garde = (v, id) => { const j = {}; v._jeton = j; return () => v._jeton === j && H.current === id; };
  const liens = l => `<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px">${l.map(([id, t]) => `<button class="btn" data-go="${id}">${t}</button>`).join('')}</div>`;
  H.anomalies = { gains: () => K$.total() };

  /* ======================= 01. THE INFINITE CORRIDOR ======================= */
  const SLOTS = ['g0', 'g1', 'g2', 'g3', 'd0', 'd1', 'd2', 'd3', 'f0', 'f1'];
  const COULS = [['#ef4444', 'rouge'], ['#22c55e', 'vert'], ['#3b82f6', 'bleu'], ['#eab308', 'jaune'], ['#a855f7', 'violet'], ['#f97316', 'orange']];
  const SYMS = ['◆', '●', '▲', '■', '★', '✚'];
  const SEGMENTS = 8;
  const TYPES = { ajout: 'Une porte est apparue', retrait: 'Une porte a disparu', couleur: 'Une porte a changé de couleur', symbole: 'Une porte a changé de symbole' };
  H.view('infinite-corridor', {
    title: 'The Infinite Corridor', icon: 'infinite-corridor', sub: 'Un couloir qui change à chaque passage', zone: 'Anomalies',
    render(v) {
      const ok = garde(v, 'infinite-corridor');
      let seg = 1, vies = 3, phase = 'accueil', A = {}, B = {}, change = null, tms = [], erreurs = 0, geo = {};
      const st = () => Object.assign({ record: 0, sorties: 0 }, lire('h51-corridor', {}));
      const plus = (f, ms) => tms.push(setTimeout(() => ok() && f(), ms));
      const stop = () => { tms.forEach(clearTimeout); tms = []; };
      const tirage = () => {
        const r = Math.random, n = Math.min(3 + seg, 9), libres = [...SLOTS].sort(() => r() - .5);
        A = {}; libres.slice(0, n).forEach(s => { A[s] = [Math.floor(r() * COULS.length), Math.floor(r() * SYMS.length)]; });
        B = JSON.parse(JSON.stringify(A));
        const pleins = Object.keys(A), vides = SLOTS.filter(s => !A[s]);
        const types = ['ajout', 'retrait', 'couleur', 'symbole'].filter(t => t !== 'ajout' || vides.length);
        const t = types[Math.floor(r() * types.length)];
        if (t === 'ajout') { const s = vides[Math.floor(r() * vides.length)]; B[s] = [Math.floor(r() * COULS.length), Math.floor(r() * SYMS.length)]; change = [s, t]; }
        else { const s = pleins[Math.floor(r() * pleins.length)]; change = [s, t];
          if (t === 'retrait') delete B[s];
          if (t === 'couleur') B[s] = [(A[s][0] + 1 + Math.floor(r() * (COULS.length - 1))) % COULS.length, A[s][1]];
          if (t === 'symbole') B[s] = [A[s][0], (A[s][1] + 1 + Math.floor(r() * (SYMS.length - 1))) % SYMS.length]; }
        geo = { h: Math.floor(r() * 360), D: 700 + Math.floor(r() * 500), tilt: ((r() - .5) * 4).toFixed(1), lum: (.75 + r() * .3).toFixed(2) };
      };
      const porte = (s, cfg, cliquable) => { const p = cfg[s]; return `<button class="ic-slot ${p ? 'ic-porte' : 'ic-vide'} ${cliquable ? 'clic' : ''}" data-s="${s}" ${cliquable ? '' : 'tabindex="-1"'} style="${p ? `--pc:${COULS[p[0]][0]}` : ''}">${p ? `<span>${SYMS[p[1]]}</span>` : ''}</button>`; };
      const scene = (cfg, cliquable) => `<div class="ic-scene ${phase === 'noir' ? 'noir' : ''}" style="--ich:${geo.h || 210};--icd:${geo.D || 900}px;--ict:${geo.tilt || 0}deg;--icl:${geo.lum || 1}"><div class="ic-couloir">
        <div class="ic-mur ic-g">${['g0', 'g1', 'g2', 'g3'].map(s => porte(s, cfg, cliquable)).join('')}</div>
        <div class="ic-mur ic-d">${['d0', 'd1', 'd2', 'd3'].map(s => porte(s, cfg, cliquable)).join('')}</div>
        <div class="ic-sol"></div><div class="ic-plafond"></div>
        <div class="ic-fond">${['f0', 'f1'].map(s => porte(s, cfg, cliquable)).join('')}</div></div><div class="ic-hud">Segment ${seg} / ${SEGMENTS} · ${'❤️'.repeat(vies)}${'🖤'.repeat(3 - vies)}</div>${phase === 'memo' ? '<div class="ic-barre"><i></i></div>' : ''}</div>`;
      const draw = msg => {
        const s = st();
        let corps = '';
        if (phase === 'accueil') corps = `<div class="card"><h3>🚪 Comment sortir</h3><p>Le couloir se montre quelques secondes. Puis les lumières clignotent, et <b>une seule chose change</b> : une porte apparaît, disparaît, change de couleur ou de symbole. Clique l'endroit qui a changé pour passer au segment suivant. ${SEGMENTS} segments à traverser, 3 vies.</p><p class="hint">Record : segment ${s.record} · Sorties trouvées : ${s.sorties}</p><button class="btn primary" id="ic-go">▶️ Entrer dans le couloir</button></div>`;
        else if (phase === 'fin') corps = `<div class="card rc-fin"><h3>${seg > SEGMENTS ? '🌅 La sortie !' : '🌀 Le couloir t\'a perdu'}</h3><p>${seg > SEGMENTS ? `Une dernière porte, et c'est la lumière du jour. ${erreurs ? erreurs + ' erreur(s) en route.' : 'Sans une seule erreur.'}` : `Tu t'es arrêté au segment ${seg}. Le couloir te ramène au début… comme toujours.`}</p><button class="btn primary" id="ic-go">↺ Recommencer</button></div>`;
        else corps = scene(phase === 'memo' ? A : B, phase === 'cherche') + `<p class="hint ic-consigne">${phase === 'memo' ? '👁️ Mémorise les portes…' : phase === 'noir' ? '⚡ Les lumières vacillent…' : '❓ Qu\'est-ce qui a changé ? Clique l\'endroit (une porte, ou un mur où il y en avait une).'}</p>`;
        v.innerHTML = tete('infinite-corridor', '🌀 The Infinite Corridor', 'Un couloir numérique qui semble ne jamais finir. À chaque passage, sa géométrie change, et des portes apparaissent ou disparaissent. Seule la mémoire permet d\'en sortir.') + bulle(msg) + corps + liens([['ascenseur-mysterieux', '🛗 Ascenseur mystérieux'], ['the-descent', '🛗 The Descent'], ['department-anomalies', '🧿 Department of Anomalies']]);
        go(v);
        const g = H.$('#ic-go', v); if (g) g.onclick = () => { seg = 1; vies = 3; erreurs = 0; segment(); };
        if (phase === 'cherche') H.$$('.ic-slot', v).forEach(b => b.onclick = () => juger(b.dataset.s));
      };
      const segment = () => {
        stop(); tirage(); phase = 'memo'; draw();
        const t = Math.max(1600, 3600 - seg * 230), barre = H.$('.ic-barre i', v); if (barre) { barre.style.transition = `width ${t}ms linear`; requestAnimationFrame(() => requestAnimationFrame(() => { barre.style.width = '0%'; })); }
        plus(() => { phase = 'noir'; draw(); plus(() => { phase = 'cherche'; draw(); }, 650); }, t);
      };
      const juger = s => {
        if (phase !== 'cherche') return; phase = 'verdict';
        const bon = s === change[0], el = H.$(`.ic-slot[data-s="${change[0]}"]`, v);
        if (el) el.classList.add('ic-bon'); if (!bon) H.$(`.ic-slot[data-s="${s}"]`, v)?.classList.add('ic-faux');
        H.$('.ic-consigne', v).textContent = (bon ? '✔ ' : '✖ ') + TYPES[change[1]] + '.';
        if (!bon) { vies--; erreurs++; }
        plus(() => {
          if (bon) { seg++; K$.gagner('ic-seg-' + seg, 1); }
          const s2 = st(); s2.record = Math.max(s2.record, Math.min(seg, SEGMENTS)); ecrire('h51-corridor', s2);
          if (seg > SEGMENTS) { s2.sorties++; ecrire('h51-corridor', s2); phase = 'fin'; log('The Infinite Corridor : sortie trouvée'); earn('couloir-sorti'); if (!erreurs) earn('couloir-parfait'); K$.gagner('ic-sortie', 6); draw(['ok', '✔ Tu es sorti du couloir infini.']); return; }
          if (vies <= 0) { phase = 'fin'; draw(['faute', 'Plus de vies.']); return; }
          const sc = H.$('.ic-couloir', v); if (bon && sc) sc.classList.add('ic-avance');
          plus(segment, bon ? 550 : 200);
        }, 1200);
      };
      draw();
    },
  });

  /* ======================= 02. GRAVITY ZERO ======================= */
  const NIVEAUX = [
    ['Premier vol', ['o....#', '......', '..#...', '......', '#.....', '....x.']],
    ['Caisse flottante', ['.#...#.*', '..#..#..', '.....##.', '.#...b..', 'x....#o.', '........', '........', '.#......']],
    ['Pointes', ['..##....', '.*...*..', '..b.o...', '#.......', '#...#...', '....*...', '..#.....', '..#x...#']],
    ['Couloir tordu', ['.#..o...', '..##.*.#', '.....#..', '......#.', '.*......', '...#..#*', '..#.#...', '#x..#...']],
    ['Deux caisses', ['*..#b...', '...*....', '#.......', 'o.#.x...', '##.b....', '##.....#', '........', '..#....#']],
    ['Le labyrinthe renversé', ['.....#..', '.*##...#', '...#.x..', '#.......', '...##..#', '....##.#', '..#....#', '....o.b.']],
  ];
  const PAR = [2, 6, 7, 7, 8, 14];
  const DIRS = { h: [-1, 0, '⬆️', 'haut'], b: [1, 0, '⬇️', 'bas'], g: [0, -1, '⬅️', 'gauche'], d: [0, 1, '➡️', 'droite'] };
  const pas = (map, W, Hh, objs, dir) => {
    const [dy, dx] = DIRS[dir]; objs = objs.map(o => ({ ...o })).sort((a, b) => (b.y - a.y) * dy + (b.x - a.x) * dx);
    const occ = new Set(objs.map(o => o.y * W + o.x)); let res = null;
    for (const o of objs) { occ.delete(o.y * W + o.x);
      for (;;) { const ny = o.y + dy, nx = o.x + dx; if (ny < 0 || nx < 0 || ny >= Hh || nx >= W) break; const c = map[ny][nx]; if (c === '#' || occ.has(ny * W + nx)) break; o.y = ny; o.x = nx;
        if (o.t === 'o' && c === '*') { res = 'mort'; break; } if (o.t === 'o' && c === 'x') { res = 'gagne'; break; } }
      occ.add(o.y * W + o.x); }
    return [objs, res];
  };
  H.view('gravity-zero', {
    title: 'Gravity Zero', icon: 'gravity-zero', sub: 'Résoudre des puzzles en changeant la gravité', zone: 'Anomalies',
    render(v) {
      const ok = garde(v, 'gravity-zero');
      const st = () => Object.assign({ etoiles: {} }, lire('h51-gravity', {}));
      let n = 0, objs = [], hist = [], coups = 0, grav = 'b', fini = null, bloque = false;
      const niv = () => NIVEAUX[n][1], dims = () => [niv()[0].length, niv().length];
      const charger = i => { n = i; const m = niv(); objs = []; m.forEach((r, y) => r.split('').forEach((c, x) => { if ('ob'.includes(c)) objs.push({ t: c, y, x, id: c + y + x }); })); hist = []; coups = 0; grav = 'b'; fini = null; bloque = false; draw(); };
      const carte = () => niv().map(r => r.split('').map(c => 'ob'.includes(c) ? '.' : c));
      const etoiles = c => c <= PAR[n] ? 3 : c <= PAR[n] + 3 ? 2 : 1;
      const draw = msg => {
        const s = st(), [W, Hh] = dims(), m = carte(), cs = 100 / W;
        v.innerHTML = tete('gravity-zero', '🪐 Gravity Zero', 'Dans cette salle, la gravité obéit à un levier. Tout ce qui n\'est pas fixé glisse jusqu\'à heurter quelque chose. Amène l\'orbe lumineuse jusqu\'au portail, sans toucher les pointes.') + bulle(msg) + `
          <div class="gz-flotte" aria-hidden="true">${['🖥️', '📎', '☕', '📄', '🔧', '💾'].map((e, i) => `<span style="--i:${i}">${e}</span>`).join('')}</div>
          <div class="seg gz-niv" style="flex-wrap:wrap">${NIVEAUX.map(([t], i) => `<button data-n="${i}" class="${i === n ? 'on' : ''}" ${i > 0 && !s.etoiles[i - 1] ? 'disabled' : ''}>${i + 1}. ${t} ${s.etoiles[i] ? '★'.repeat(s.etoiles[i]) : i > 0 && !s.etoiles[i - 1] ? '🔒' : ''}</button>`).join('')}</div>
          <div class="gz-cadre"><div class="gz-plateau gz-${grav}" style="aspect-ratio:${W}/${Hh}">
            ${m.map((r, y) => r.map((c, x) => c === '.' ? '' : `<div class="gz-case gz-${c === '#' ? 'mur' : c === '*' ? 'pic' : 'sortie'}" style="left:${x * cs}%;top:${y * 100 / Hh}%;width:${cs}%;height:${100 / Hh}%">${c === '*' ? '▲' : c === 'x' ? '◎' : ''}</div>`).join('')).join('')}
            ${objs.map(o => `<div class="gz-obj gz-${o.t}" data-id="${o.id}" style="left:${o.x * cs}%;top:${o.y * 100 / Hh}%;width:${cs}%;height:${100 / Hh}%"></div>`).join('')}
            ${fini ? `<div class="gz-voile"><b>${fini === 'gagne' ? '✨ Portail atteint !' : '💥 L\'orbe a touché les pointes'}</b>${fini === 'gagne' ? `<span>${'★'.repeat(etoiles(coups))}${'☆'.repeat(3 - etoiles(coups))} · ${coups} bascule(s) (record visé : ${PAR[n]})</span>` : ''}</div>` : ''}
          </div>
          <div class="gz-cmd"><div class="gz-croix">${Object.entries(DIRS).map(([k, [, , e, t]]) => `<button class="btn gz-${k} ${grav === k ? 'on' : ''}" data-g="${k}" aria-label="Gravité vers le ${t}">${e}</button>`).join('')}<span class="gz-centre">🧲</span></div>
            <p class="hint">Gravité : <b>${DIRS[grav][3]}</b> · Bascules : <b>${coups}</b><br>Clavier : flèches.</p>
            <div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn" id="gz-annul" ${hist.length ? '' : 'disabled'}>↶ Annuler</button><button class="btn" id="gz-reset">↺ Recommencer</button>${fini === 'gagne' && n < NIVEAUX.length - 1 ? '<button class="btn primary" id="gz-suiv">➡️ Niveau suivant</button>' : ''}</div></div></div>
          <p class="hint">Les caisses 📦 glissent aussi, et peuvent servir d'appui. L'orbe passe à travers le portail ◎ dès qu'elle le touche.</p>` + liens([['salle-holo-360', '🌐 Salle holo 360'], ['quantum-gate', '⚛️ Quantum Gate'], ['matter-lab', '🧪 Matter Lab']]);
        go(v);
        H.$$('[data-n]', v).forEach(b => b.onclick = () => charger(+b.dataset.n));
        H.$$('[data-g]', v).forEach(b => b.onclick = () => basculer(b.dataset.g));
        H.$('#gz-annul', v).onclick = () => { if (!hist.length) return; [objs, coups] = hist.pop(); fini = null; draw(); };
        H.$('#gz-reset', v).onclick = () => charger(n);
        const su = H.$('#gz-suiv', v); if (su) su.onclick = () => charger(n + 1);
      };
      const basculer = d => {
        if (fini || bloque) return; const [W, Hh] = dims(), [nv, res] = pas(carte(), W, Hh, objs, d);
        hist.push([objs, coups]); grav = d; coups++; bloque = true;
        const cs = 100 / W; draw();
        H.$$('.gz-obj', v).forEach(el => { const o = hist[hist.length - 1][0].find(x => x.id === el.dataset.id); el.style.left = o.x * cs + '%'; el.style.top = o.y * 100 / Hh + '%'; });
        requestAnimationFrame(() => requestAnimationFrame(() => { H.$$('.gz-obj', v).forEach(el => { const o = nv.find(x => x.id === el.dataset.id); el.style.left = o.x * cs + '%'; el.style.top = o.y * 100 / Hh + '%'; }); }));
        objs = nv;
        setTimeout(() => {
          if (!ok()) return; bloque = false;
          if (res === 'gagne') { fini = 'gagne'; const s = st(), e = etoiles(coups); s.etoiles[n] = Math.max(s.etoiles[n] || 0, e); ecrire('h51-gravity', s); K$.gagner('gz-' + n, 2); if (e === 3) K$.gagner('gz3-' + n, 1);
            log(`Gravity Zero : niveau ${n + 1} réussi (${'★'.repeat(e)})`);
            if (NIVEAUX.every((_, i) => s.etoiles[i])) earn('gravite-zero'); if (NIVEAUX.every((_, i) => s.etoiles[i] === 3)) earn('gravite-parfaite'); draw(['ok', '✔ Portail atteint.']); }
          else if (res === 'mort') { fini = 'mort'; draw(['faute', 'Annule la dernière bascule, ou recommence.']); }
          else draw();
        }, 420);
      };
      const clav = e => { if (!ok()) return document.removeEventListener('keydown', clav); const k = { ArrowUp: 'h', ArrowDown: 'b', ArrowLeft: 'g', ArrowRight: 'd' }[e.key]; if (k && !/INPUT|TEXTAREA/.test(document.activeElement?.tagName)) { e.preventDefault(); basculer(k); } };
      document.addEventListener('keydown', clav);
      const s0 = st(); charger(Math.min(Object.keys(s0.etoiles).length, NIVEAUX.length - 1));
    },
  });
})();
