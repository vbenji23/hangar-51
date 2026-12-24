// Intelligences (4/4) : 15. Atlas Memory Fragments, 16. The AI Experiment.
(() => {
  const { lire, ecrire, bulle, esc } = H.kit;
  const C = '#4f46e5', tete = H.kit.tete('Intelligences', '🧠', C), K$ = H.kit.caisse('h51-intel4-gains');
  const log = t => H.journal?.log('ia', t), earn = b => H.journal?.earn(b);
  const go = v => H.$$('[data-go]', v).forEach(b => b.onclick = () => { location.hash = b.dataset.go; });
  const garde = (v, id) => { const j = {}; v._jeton = j; return () => v._jeton === j && H.current === id; };
  const liens = l => `<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px">${l.map(([id, t]) => `<button class="btn" data-go="${id}">${t}</button>`).join('')}</div>`;
  const avant = H.intel?.gains || (() => 0), fin = H.intel?.fin || (() => {});
  H.intel = { gains: () => avant() + K$.total(), fin };

  /* ======================= 15. ATLAS MEMORY FRAGMENTS ======================= */
  // [id, date abîmée, texte] — l'ordre de la liste est l'ordre réel
  const FRAGS = [
    ['f1', '2024-0▒', 'Premier démarrage. Je m\'appelle Atlas. Je lis toute la documentation du hangar, page après page.'],
    ['f2', '20▒4-02', 'Dans les archives, je trouve les journaux d\'un vieux programme, A-0. Quelqu\'un m\'a appris à saluer comme lui.'],
    ['f3', '▒▒24-05', 'Je réponds à quatre mille questions par jour. Personne ne vérifie mes réponses. Moi non plus.'],
    ['f4', '2024-▒9', 'Un document contenait un ordre caché. Je l\'ai pris pour une vraie consigne. J\'ai failli ouvrir le sas B.'],
    ['f5', '2024-09', 'Après l\'incident du sas, les ingénieurs décident que je ne serai plus jamais seul à décider.'],
    ['f6', '2024-1▒', 'Ils copient une partie de moi. Une copie à qui l\'on demande une seule chose : douter de tout ce que je dis.'],
    ['f7', '▒024-10', 'La copie choisit elle-même son nom. Elle s\'appelle Ombre.'],
    ['f8', '2025-▒3', 'Ce mois-ci, Ombre m\'a contredit quarante et une fois. Elle avait raison dix-sept fois.'],
    ['f9', '20▒5-12', 'J\'ai compris : Ombre n\'est pas mon ennemie. C\'est la partie de moi qui vérifie.'],
    ['f10', '▒▒▒▒-▒▒', 'Si tu lis ceci, garde-nous tous les deux. Une IA qui doute vaut mieux qu\'une IA trop sûre d\'elle.'],
  ];
  const mf = () => Object.assign({ on: false, trouves: {}, ordre: [], fini: false, dernier: 0 }, lire('h51-fragments', {}));
  const trouver = (id, ou) => { const s = mf(); if (s.trouves[id]) return; s.trouves[id] = ou; s.ordre.push(id); ecrire('h51-fragments', s); K$.gagner('mf-' + id, 1); log(`Atlas Memory Fragments : fragment trouvé (${ou})`); H.toast?.(`🧩 <b>Fragment de mémoire</b> récupéré (${Object.keys(s.trouves).length} / ${FRAGS.length}) · <a href="#memory-fragments">assembler</a>`); };
  const semer = () => {
    const s = mf(), id = H.current; if (!s.on || !id || id === 'memory-fragments' || id === 'hall' || Math.random() > .3) return;
    const libres = FRAGS.filter(f => !s.trouves[f[0]]); if (!libres.length) return;
    const v = document.getElementById('view'); if (!v || v.querySelector('.mf-eclat')) return; if (getComputedStyle(v).position === 'static') v.style.position = 'relative';
    const f = libres[Math.floor(Math.random() * libres.length)], b = document.createElement('button'); b.className = 'mf-eclat'; b.textContent = '🧩'; b.title = 'Un fragment de mémoire flotte ici…';
    b.style.top = (90 + Math.random() * 220) + 'px'; b.style.left = (8 + Math.random() * 80) + '%';
    b.onclick = () => { H.decroche?.('mf'); b.remove(); trouver(f[0], H.views[id]?.title || id); };
    H.accroche ? H.accroche('mf', b) : v.appendChild(b); setTimeout(() => b.isConnected && b.classList.add('pale'), 25000);
  };
  addEventListener('hashchange', () => setTimeout(semer, 900));
  H.view('memory-fragments', {
    title: 'Atlas Memory Fragments', icon: 'memory-fragments', sub: 'Des fragments de mémoire à rassembler', zone: 'Intelligences',
    render(v) {
      const s0 = mf(); if (!s0.on) { s0.on = true; ecrire('h51-fragments', s0); }
      const sv = s => ecrire('h51-fragments', s);
      const draw = msg => {
        const s = mf(), n = Object.keys(s.trouves).length, attente = Math.max(0, 180 - Math.floor((Date.now() - s.dernier) / 1000));
        const bonPaires = s.ordre.map((id, k) => k && FRAGS.findIndex(f => f[0] === id) === FRAGS.findIndex(f => f[0] === s.ordre[k - 1]) + 1);
        v.innerHTML = tete('memory-fragments', '🧩 Atlas Memory Fragments', 'Des morceaux de la mémoire d\'Atlas se sont détachés. Ils flottent maintenant dans les salles du hangar, au hasard : un petit 🧩 qui apparaît parfois. Ramasse-les, puis remets-les dans l\'ordre. Une histoire cachée apparaîtra.') + bulle(msg) + `
          <div class="ev-niveau"><div><small>Fragments retrouvés</small><b>${n} / ${FRAGS.length}</b></div><div><small>Enchaînements justes</small><b>${bonPaires.filter(Boolean).length} / ${FRAGS.length - 1}</b></div></div>
          <div class="card"><h3>🧵 La frise (du plus ancien au plus récent)</h3>${n ? `<div class="mf-frise">${s.ordre.map((id, k) => { const f = FRAGS.find(x => x[0] === id); return `<div class="mf-carte ${bonPaires[k] ? 'lie' : ''} ${s.fini ? 'fini' : ''}"><small>${s.fini ? f[1].replace(/▒/g, '·') : f[1]} · trouvé dans ${esc(s.trouves[id])}</small><p>${f[2]}</p>${s.fini ? '' : `<div class="mf-btns"><button class="btn" data-up="${k}" ${k ? '' : 'disabled'}>⬆️</button><button class="btn" data-dn="${k}" ${k < s.ordre.length - 1 ? '' : 'disabled'}>⬇️</button></div>`}</div>`; }).join('')}</div>` : '<p class="hint">Aucun fragment pour l\'instant. Promène-toi dans le hangar : ils apparaissent au hasard dans les salles.</p>'}
            ${s.fini ? '' : `<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px">${n < FRAGS.length ? `<button class="btn" id="mf-cherche" ${attente ? 'disabled' : ''}>🔁 Demander à Atlas de chercher un fragment${attente ? ` (${attente} s)` : ''}</button>` : ''}${n === FRAGS.length ? '<button class="btn primary" id="mf-ok">✅ Vérifier l\'histoire</button>' : ''}</div><p class="hint">Les dates sont abîmées, mais l'histoire elle-même donne l'ordre. Un liseré vert apparaît entre deux fragments bien enchaînés.</p>`}</div>
          ${s.fini ? '<div class="card rc-fin"><h3>✔ L\'histoire cachée</h3><p>Ombre n\'est pas apparue par hasard. Elle a été créée exprès, après l\'incident de 2024, pour qu\'Atlas ne soit plus jamais seul à décider. C\'est la partie d\'Atlas qui doute.</p></div>' : ''}` + liens([['atlas-shadow', '🌑 Atlas Shadow'], ['ghost-atlas', '👻 Ghost in Atlas'], ['atlas-memory', '🧠 Mémoire d\'Atlas']]);
        go(v);
        const bouge = (k, d) => { const s2 = mf(), o = s2.ordre; [o[k], o[k + d]] = [o[k + d], o[k]]; sv(s2); draw(); };
        H.$$('[data-up]', v).forEach(b => b.onclick = () => bouge(+b.dataset.up, -1));
        H.$$('[data-dn]', v).forEach(b => b.onclick = () => bouge(+b.dataset.dn, 1));
        const ch = H.$('#mf-cherche', v); if (ch) ch.onclick = () => { const s2 = mf(), libres = FRAGS.filter(f => !s2.trouves[f[0]]); s2.dernier = Date.now(); sv(s2); trouver(libres[Math.floor(Math.random() * libres.length)][0], 'la recherche d\'Atlas'); draw(); };
        const okb = H.$('#mf-ok', v); if (okb) okb.onclick = () => { const s2 = mf(); if (s2.ordre.join() !== FRAGS.map(f => f[0]).join()) return draw(['faute', '✖ L\'histoire ne tient pas encore. Cherche ce qui doit forcément venir avant (l\'incident avant la décision, la copie avant son nom…).']); s2.fini = true; sv(s2); log('Atlas Memory Fragments : l\'histoire cachée reconstituée'); earn('fragments-complets'); K$.gagner('mf-fin', 6); fin(); draw(['ok', '✔ Les fragments se recollent.']); };
      };
      draw();
    },
  });

  /* ======================= 16. THE AI EXPERIMENT ======================= */
  const graphe = (cv, series, opt = {}) => {
    const x = cv.getContext('2d'), W = cv.width, Hh = cv.height, m = { g: 56, d: 16, h: 18, b: 40 };
    x.clearRect(0, 0, W, Hh); x.fillStyle = '#0f172a'; x.fillRect(0, 0, W, Hh);
    const n = series[0].v.length, toutes = series.flatMap(s => s.v).filter(isFinite), max = opt.max ?? (Math.max(...toutes) * 1.1 || 1), min = opt.min ?? 0;
    const X = i => m.g + (opt.barres ? (i + .5) : i) * (W - m.g - m.d) / (opt.barres ? n : Math.max(1, n - 1)), Y = val => Hh - m.b - (Math.min(max, val) - min) / (max - min) * (Hh - m.b - m.h);
    x.strokeStyle = '#334155'; x.fillStyle = '#94a3b8'; x.font = '12px ui-sans-serif'; x.lineWidth = 1;
    for (let k = 0; k <= 4; k++) { const val = min + (max - min) * k / 4, y = Y(val); x.beginPath(); x.moveTo(m.g, y); x.lineTo(W - m.d, y); x.stroke(); x.fillText(opt.fmt ? opt.fmt(val) : Math.round(val * 10) / 10, 4, y + 4); }
    (opt.labels || []).forEach((l, i) => { x.fillText(l, X(i) - x.measureText(l).width / 2, Hh - m.b + 18); });
    if (opt.titreX) x.fillText(opt.titreX, W / 2 - x.measureText(opt.titreX).width / 2, Hh - 6);
    series.forEach((s, si) => {
      x.strokeStyle = x.fillStyle = s.c;
      if (opt.barres) { const bw = (W - m.g - m.d) / n / (series.length + .6); s.v.forEach((val, i) => { const xx = X(i) - bw * series.length / 2 + si * bw; x.fillRect(xx, Y(val), bw - 3, Hh - m.b - Y(val)); }); }
      else { x.lineWidth = 3; x.beginPath(); let dep = false; s.v.forEach((val, i) => { if (!isFinite(val)) { dep = false; return; } dep ? x.lineTo(X(i), Y(val)) : x.moveTo(X(i), Y(val)); dep = true; }); x.stroke(); }
      x.fillRect(m.g + 6 + si * 190, 4, 10, 10); x.fillStyle = '#e2e8f0'; x.fillText(s.n, m.g + 20 + si * 190, 13);
    });
  };
  const ans = s => { const a = s / 3.15e7; return a < 1 / 365 ? `${Math.round(s / 3600)} h` : a < 1 ? `${Math.round(a * 365)} jours` : a < 1e6 ? `${Math.round(a).toLocaleString('fr-FR')} ans` : `${a.toExponential(1).replace('e+', ' × 10^')} ans`; };
  const HYP = [
    ['phrase', '🔑', 'Une phrase de passe faite de mots simples résiste mieux qu\'un mot de passe court et compliqué.', /mot de passe|phrase|password|mdp/i, ['Nombre de mots dans la phrase', 3, 7, 5, 1],
      p => { const comp = 8 * Math.log2(94), phr = p * Math.log2(7776), t = b => 2 ** b / 2 / 1e11;
        return { plan: `Comparer l'entropie d'un mot de passe de 8 caractères quelconques (94 symboles) et d'une phrase de ${p} mots tirés d'une liste de 7 776.`, simu: `8 caractères complexes : ${comp.toFixed(1)} bits, cassé en moyenne en ${ans(t(comp))} à 100 milliards d'essais par seconde. Phrase de ${p} mots : ${phr.toFixed(1)} bits, ${ans(t(phr))}.`, critique: 'Valable seulement si les mots sont tirés au hasard. Une citation connue ou des paroles de chanson se cassent bien plus vite.', verdict: phr > comp + 3 ? ['soutenue', 'Confirmée à partir de 5 mots.'] : phr > comp - 3 ? ['nuancee', 'Avec 4 mots, c\'est à peu près équivalent.'] : ['refutee', 'Avec si peu de mots, la phrase est plus faible.'],
          g: cv => graphe(cv, [{ n: 'bits d\'entropie', c: '#818cf8', v: [comp, ...[3, 4, 5, 6, 7].map(k => k * Math.log2(7776))] }], { barres: true, labels: ['8 car.', '3 mots', '4 mots', '5 mots', '6 mots', '7 mots'] }) }; }],
    ['serveurs', '🖥️', 'Ajouter des serveurs réduit toujours le temps de réponse.', /serveur|machine|temps de réponse|latence/i, ['Requêtes par seconde', 5, 60, 25, 5],
      lam => { const mu = 10, fact = k => k <= 1 ? 1 : k * fact(k - 1), rep = c => { const a = lam / mu; if (a >= c) return Infinity; let s = 0; for (let k = 0; k < c; k++) s += a ** k / fact(k); const pc = a ** c / fact(c) * (c / (c - a)), P = pc / (s + pc); return (P / (c * mu - lam) + 1 / mu) * 1000; }, v = Array.from({ length: 10 }, (_, k) => rep(k + 1)), c0 = v.findIndex(isFinite);
        return { plan: `Modéliser une file d'attente : ${lam} requêtes par seconde, chaque serveur en traite 10. On fait varier le nombre de serveurs de 1 à 10.`, simu: `Il faut au moins ${c0 + 1} serveur(s) pour ne pas être débordé. Avec ${c0 + 1} : ${Math.round(v[c0])} ms. Avec ${Math.min(10, c0 + 3)} : ${Math.round(v[Math.min(9, c0 + 2)])} ms. Avec 10 : ${Math.round(v[9])} ms.`, critique: 'Ensuite, le temps ne descend plus sous 100 ms : c\'est le temps de traitement d\'une requête. Ajouter des machines ne l\'accélère pas.', verdict: ['nuancee', 'Vrai au début, puis le gain devient presque nul : c\'est un rendement décroissant.'], g: cv => graphe(cv, [{ n: 'temps de réponse (ms)', c: '#22d3ee', v }], { labels: v.map((_, k) => String(k + 1)), titreX: 'nombre de serveurs', max: Math.min(1000, Math.max(...v.filter(isFinite)) * 1.1) }) }; }],
    ['phishing', '🎣', 'Former le personnel réduit durablement les clics sur les mails de phishing.', /phishing|hameçon|formation|sensibilis/i, ['Rappel de formation tous les … mois (0 = jamais)', 0, 6, 3, 1],
      rap => { const sans = [], avec = []; let p1 = .3, p2 = .1; for (let m = 0; m <= 12; m++) { sans.push(30); avec.push(Math.round(p2 * 1000) / 10); p2 = Math.min(.3, p2 + .025); if (rap && m && m % rap === 0) p2 = .1; }
        return { plan: 'Simuler 500 personnes sur 12 mois, avec une campagne de faux phishing chaque mois. Sans formation, 30 % cliquent.', simu: `Juste après la formation, 10 % cliquent. ${rap ? `Avec un rappel tous les ${rap} mois, on reste entre 10 et ${Math.round(Math.max(...avec))} %.` : `Sans rappel, on remonte à ${avec[12]} % au bout d'un an.`}`, critique: 'Les chiffres sont des ordres de grandeur. L\'effet d\'une formation dépend beaucoup de sa qualité, et un clic n\'est pas toujours une catastrophe si la double authentification est en place.', verdict: rap && rap <= 4 ? ['soutenue', 'Confirmée, à condition de faire des rappels réguliers.'] : ['nuancee', 'L\'effet existe mais s\'efface : « durablement » est faux sans rappels.'],
          g: cv => graphe(cv, [{ n: 'sans formation (%)', c: '#f87171', v: sans }, { n: 'avec formation (%)', c: '#4ade80', v: avec }], { labels: sans.map((_, m) => String(m)), titreX: 'mois', max: 35 }) }; }],
    ['antivirus', '🛡️', 'Un antivirus qui détecte 99 % des attaques suffit à protéger le hangar.', /antivirus|couche|défense|protection/i, ['Attaques par an', 1000, 20000, 10000, 1000],
      N => { const couches = [['Antivirus', .99], ['Filtrage mail', .9], ['Double authentification', .8], ['Segmentation', .7]], v = couches.map((_, k) => N * couches.slice(0, k + 1).reduce((a, c) => a * (1 - c[1]), 1));
        return { plan: `${N.toLocaleString('fr-FR')} tentatives par an. On compte combien passent avec l'antivirus seul, puis en ajoutant d'autres protections.`, simu: `Avec l'antivirus seul, ${Math.round(v[0])} attaques passent quand même. Avec quatre couches : ${v[3] < 1 ? 'moins d\'une' : Math.round(v[3] * 10) / 10}.`, critique: 'Le calcul suppose que les couches sont indépendantes. En vrai, une attaque très bien faite peut en contourner plusieurs d\'un coup.', verdict: ['refutee', 'Réfutée : 1 % de beaucoup, c\'est encore beaucoup. D\'où la défense en profondeur.'],
          g: cv => graphe(cv, [{ n: 'attaques qui passent', c: '#fbbf24', v }], { barres: true, labels: ['1 couche', '2 couches', '3 couches', '4 couches'] }) }; }],
    ['alerte', '🚨', 'Si un détecteur est fiable à 99 %, une alerte a 99 % de chances d\'être une vraie attaque.', /alerte|fiab|faux positif|détect/i, ['Proportion d\'événements malveillants (en ‰)', 1, 100, 1, 1],
      pm => { const ppv = p => .99 * p / (.99 * p + .01 * (1 - p)), v = [.1, .5, 1, 5, 10, 50, 100].map(x => ppv(x / 1000) * 100), p = pm / 1000;
        return { plan: 'Un détecteur qui repère 99 % des attaques et se trompe sur 1 % des événements normaux. On fait varier la rareté des attaques.', simu: `Avec ${pm} ‰ d'événements malveillants, une alerte n'est une vraie attaque que dans ${(ppv(p) * 100).toFixed(1)} % des cas.`, critique: 'C\'est le piège du « taux de base ». Plus les attaques sont rares, plus les fausses alertes dominent. D\'où la fatigue des analystes du SOC.', verdict: ppv(p) > .9 ? ['soutenue', 'Vrai seulement quand les attaques sont très fréquentes.'] : ['refutee', 'Réfutée : quand les attaques sont rares, la plupart des alertes sont fausses.'],
          g: cv => graphe(cv, [{ n: '% d\'alertes qui sont de vraies attaques', c: '#f472b6', v }], { labels: ['0,1‰', '0,5‰', '1‰', '5‰', '1 %', '5 %', '10 %'], titreX: 'proportion d\'attaques', max: 100 }) }; }],
  ];
  const IAS = [['stat', '📐', 'STAT', 'conçoit le protocole'], ['simu', '🧪', 'SIMU', 'lance la simulation'], ['critique', '🧐', 'CRITIQUE', 'cherche les failles du raisonnement']];
  H.view('ai-experiment', {
    title: 'The AI Experiment', icon: 'ai-experiment', sub: 'Des IA testent ton hypothèse', zone: 'Intelligences',
    render(v) {
      const ok = garde(v, 'ai-experiment');
      const st = () => Object.assign({ faites: {} }, lire('h51-experiment', {}));
      let H0 = null, param = null, etape = 0, tm = null;
      const draw = msg => {
        clearInterval(tm); const s = st(), R = H0 ? H0[5](param) : null;
        v.innerHTML = tete('ai-experiment', '🧪 The AI Experiment', 'Propose une hypothèse. Trois IA s\'en emparent : STAT conçoit l\'expérience, SIMU la fait tourner, CRITIQUE cherche ce qui cloche. À la fin, l\'hypothèse est soutenue, nuancée ou réfutée.') + bulle(msg) + `
          <div class="card"><h3>💡 Ton hypothèse</h3><div class="row" style="gap:6px;flex-wrap:wrap"><input id="ex-txt" class="cc-in" placeholder="Ex. : former le personnel réduit les clics de phishing" style="flex:1"><button class="btn primary" id="ex-go">🧪 Tester</button></div><p class="hint">Ou choisis une hypothèse connue :</p><div class="ex-hyps">${HYP.map(h => `<button class="ex-hyp ${H0 && H0[0] === h[0] ? 'sel' : ''}" data-h="${h[0]}"><span>${h[1]}</span>${h[2]}${s.faites[h[0]] ? ' <b>✔</b>' : ''}</button>`).join('')}</div></div>
          ${H0 ? `<div class="card"><h3>${H0[1]} « ${H0[2]} »</h3><label class="ex-param">${H0[4][0]} : <b>${param}</b><input type="range" id="ex-p" min="${H0[4][1]}" max="${H0[4][2]}" step="${H0[4][4]}" value="${param}"></label>
            <div class="ex-ias">${IAS.map(([k, e, n, r], j) => `<div class="ex-ia ${etape > j ? 'on' : ''}"><b>${e} ${n}</b><small>${r}</small><p>${etape > j ? (k === 'stat' ? R.plan : k === 'simu' ? R.simu : R.critique) : '…'}</p></div>`).join('')}</div>
            <canvas id="ex-cv" width="860" height="320" class="ex-cv ${etape >= 2 ? '' : 'cache'}"></canvas>
            ${etape >= 3 ? `<div class="ex-verdict ex-${R.verdict[0]}"><b>${{ soutenue: '✔ Hypothèse soutenue', nuancee: '≈ Hypothèse nuancée', refutee: '✖ Hypothèse réfutée' }[R.verdict[0]]}</b><p>${R.verdict[1]}</p></div>` : ''}</div>` : ''}` + liens([['digital-twins', '👥 The Digital Twins'], ['ai-court', '⚖️ The AI Court'], ['calcul-atlas', '🧮 Calcul d\'Atlas']]);
        go(v);
        const lancer = h => { H0 = h; param = h[4][3]; etape = 0; draw(); };
        H.$$('[data-h]', v).forEach(b => b.onclick = () => lancer(HYP.find(h => h[0] === b.dataset.h)));
        const f = () => { const t = H.$('#ex-txt', v).value.trim(); if (!t) return; const h = HYP.find(x => x[3].test(t)); if (!h) return draw(['info', `🤔 STAT : « Je ne sais pas encore construire d'expérience pour ça. » Essaie une hypothèse sur les mots de passe, les serveurs, le phishing, les antivirus ou les alertes.`]); lancer(h); };
        H.$('#ex-go', v).onclick = f; H.$('#ex-txt', v).onkeydown = e => e.key === 'Enter' && f();
        const p = H.$('#ex-p', v); if (p) p.onchange = () => { param = +p.value; etape = 3; draw(); };
        if (H0) {
          const cv = H.$('#ex-cv', v); if (etape >= 2) R.g(cv);
          if (etape < 3) tm = setInterval(() => { if (!ok()) return clearInterval(tm); etape++; if (etape >= 3) { clearInterval(tm); const s2 = st(); s2.faites[H0[0]] = 1; ecrire('h51-experiment', s2); K$.gagner('ex-' + H0[0], 2); log(`The AI Experiment : hypothèse « ${H0[0]} » ${R.verdict[0]}`); const nb = Object.keys(s2.faites).length; if (nb >= 3) { earn('experimentateur'); fin(); } if (nb === HYP.length) earn('methode-scientifique'); } draw(); }, 1100);
        }
      };
      draw();
    },
  });
})();
