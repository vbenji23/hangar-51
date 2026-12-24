// Monde vivant (2/2) : 28. The Unseen Visitor, 29. Hangar Ecosystem, 30. The Observer Effect.
(() => {
  const { lire, ecrire, bulle, esc } = H.kit;
  const C = '#e11d48', tete = H.kit.tete('Monde vivant', '💓', C), K$ = H.kit.caisse('h51-mvivant2-gains');
  const log = t => H.journal?.log('vivant', t), earn = b => H.journal?.earn(b);
  const go = v => H.$$('[data-go]', v).forEach(b => b.onclick = () => { location.hash = b.dataset.go; });
  const garde = (v, id) => { const j = {}; v._jeton = j; return () => v._jeton === j && H.current === id; };
  const liens = l => `<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px">${l.map(([id, t]) => `<button class="btn" data-go="${id}">${t}</button>`).join('')}</div>`;
  const avant = H.mvivant?.gains || (() => 0), finV = () => H.mvivant?.fin?.();
  H.mvivant = Object.assign(H.mvivant || {}, { gains: () => avant() + K$.total() });
  const hhmm = () => { const h = [22, 23, 0, 1, 2, 3, 4, 5][Math.floor(Math.random() * 8)], m = Math.floor(Math.random() * 60); return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`; };

  /* ======================= 28. THE UNSEEN VISITOR ======================= */
  const LIEUX_V = ['datacenter', 'cafeteria', 'archives', 'quai', 'foyer', 'maintenance', 'bunker', 'electricite', 'brassage', 'histoire', 'musee-technologies', 'observatoire'];
  const TRACES = [
    ['porte', '🚪', 'Porte entrouverte', h => `Le capteur de la porte s'est déclenché à ${h}. Aucun badge présenté. Le faisceau du bas, à 20 cm du sol, a été coupé ; celui du haut, non.`],
    ['objet', '🖱️', 'Objet déplacé', h => `Une souris d'ordinateur est tombée du bureau pendant la nuit (vers ${h}). Le gobelet à côté est renversé, le stylo a roulé sous le meuble.`],
    ['message', '⌨️', 'Message mystérieux', h => `Sur un terminal resté déverrouillé, saisi vers ${h} : <code>jjjjjjjjjjjhhhhhh;;;;;;;66666666</code>. Personne n'était connecté.`],
    ['chaleur', '🌡️', 'Image thermique', h => `La caméra thermique montre, à ${h}, une petite tache chaude d'environ 30 cm, roulée en boule sur le dessus d'un serveur, là où l'air est le plus chaud.`],
    ['poils', '🧶', 'Fibres grises', () => 'De fines fibres grises, très douces, sur le clavier et sur le fauteuil. Le labo dit : ce ne sont pas des fibres textiles.'],
    ['ventil', '🌀', 'Grille d\'aération', h => `Une grille d'aération au ras du sol est légèrement déboîtée. Le conduit relie plusieurs salles. Petit bruit enregistré dedans vers ${h}.`],
    ['griffes', '🪑', 'Fauteuil abîmé', () => 'Le bas du fauteuil du veilleur de nuit est lacéré de fines rayures parallèles, comme si on l\'avait gratté.'],
    ['gamelle', '🥣', 'Le pot de lait', h => `Le pot de lait de la machine à café a été renversé vers ${h}. Il ne reste rien, et de petites traces rondes s'éloignent sur le carrelage.`],
  ];
  const uv = () => Object.assign({ traces: [], rep: {}, fini: false }, lire('h51-unseen', {}));
  addEventListener('hashchange', () => setTimeout(() => {
    const id = H.current, v = document.getElementById('view'); if (!LIEUX_V.includes(id) || !v || v.querySelector('.uv-trace')) return;
    const s = uv(); if (s.fini || s.traces.some(t => t.lieu === id) || Math.random() > .45) return;
    const libres = TRACES.filter(t => !s.traces.some(x => x.type === t[0])); if (!libres.length) return;
    const T = libres[Math.floor(Math.random() * libres.length)]; if (getComputedStyle(v).position === 'static') v.style.position = 'relative';
    const b = document.createElement('button'); b.className = 'uv-trace'; b.innerHTML = `${T[1]} <span>Quelque chose a changé ici depuis cette nuit…</span>`;
    b.onclick = () => { const s2 = uv(); if (!s2.traces.some(x => x.type === T[0])) { s2.traces.push({ type: T[0], lieu: id, txt: T[3](hhmm()), t: Date.now() }); ecrire('h51-unseen', s2); K$.gagner('uv-' + T[0], 1); log(`The Unseen Visitor : trace relevée (${H.views[id]?.title || id})`); } H.decroche?.('uv'); b.remove(); H.toast?.(`${T[1]} <b>Trace relevée</b> (${s2.traces.length} / ${TRACES.length}) · <a href="#unseen-visitor">voir le dossier</a>`); };
    H.accroche ? H.accroche('uv', b) : v.appendChild(b);
  }, 900));
  const QU = [
    ['qui', 'Qui est le visiteur invisible ?', [['intrus', 'Un intrus humain très discret'], ['robot', 'Le robot de maintenance R-51'], ['fantome', 'Un fantôme'], ['chat', 'Un chat'], ['atlas', 'Atlas, qui agit en secret']], 'chat'],
    ['entree', 'Par où entre-t-il ?', [['badge', 'Avec un badge volé'], ['ventil', 'Par les conduits d\'aération'], ['quai', 'Par le quai, cachée dans un colis']], 'ventil'],
    ['action', 'Que faire ?', [['piege', 'Lui tendre un piège'], ['adopter', 'Fixer la grille, installer une chatière et un coin chaud près du data center'], ['rien', 'Ne rien changer']], 'adopter'],
  ];
  H.view('unseen-visitor', {
    title: 'The Unseen Visitor', icon: 'unseen-visitor', sub: 'Quelqu\'un d\'invisible visite les installations', zone: 'Monde vivant',
    render(v) {
      const draw = msg => {
        const s = uv(), n = s.traces.length;
        v.innerHTML = tete('unseen-visitor', '👣 The Unseen Visitor', 'Personne ne l\'a jamais vu. Pourtant, chaque matin, des portes sont entrouvertes, des objets ont bougé, et un terminal affiche des messages étranges. Le visiteur invisible passe la nuit dans les installations. Relève ses traces dans les salles, puis découvre qui il est.') + bulle(msg) + `
          <div class="ev-niveau"><div><small>Traces relevées</small><b>${n} / ${TRACES.length}</b></div><div><small>Salles touchées</small><b>${new Set(s.traces.map(t => t.lieu)).size}</b></div><div><small>Heures des traces</small><b>${n ? 'la nuit' : '?'}</b></div></div>
          <div class="card"><h3>🗺️ Plan des traces</h3><div class="uv-plan">${LIEUX_V.map(id => { const t = s.traces.find(x => x.lieu === id); return `<div class="uv-salle ${t ? 'on' : ''}"><span>${t ? TRACES.find(x => x[0] === t.type)[1] : '·'}</span><small>${esc(H.views[id]?.title || id)}</small></div>`; }).join('')}</div><p class="hint">Les traces apparaissent dans certaines salles du hangar (data center, cafétéria, archives, quai…). Visite-les : parfois, un détail a changé depuis la nuit.</p></div>
          <div class="card"><h3>📁 Dossier</h3>${n ? s.traces.map(t => { const T = TRACES.find(x => x[0] === t.type); return `<div class="rc-note"><b>${T[1]} ${T[2]}</b> · <small>${esc(H.views[t.lieu]?.title || t.lieu)}</small><div>${t.txt}</div></div>`; }).join('') : '<p class="hint">Dossier vide pour l\'instant.</p>'}</div>
          <div class="card"><h3>🧭 Conclusion</h3>${s.fini ? `<div class="rc-fin"><h3>😺 Octet</h3><p>C'était une chatte grise, arrivée par les conduits d'aération depuis le terrain vague voisin. Elle dormait sur les serveurs, renversait le lait, marchait sur les claviers. La grille est réparée, une chatière mène maintenant à un panier tiède près du data center. Le personnel l'a baptisée <b>Octet</b>.</p><p class="hint">Petite leçon de sécurité au passage : un terminal resté déverrouillé, même un chat peut s'en servir.</p></div>` : n < 5 ? '<p class="hint">Relève au moins cinq traces avant de conclure.</p>' : QU.map(([k, q, o]) => `<div class="cc-q"><b>${q}</b><div class="seg" style="flex-wrap:wrap">${o.map(([oo, t]) => `<button data-q="${k}|${oo}" class="${s.rep[k] === oo ? 'on' : ''}">${t}</button>`).join('')}</div></div>`).join('') + '<button class="btn primary" id="uv-fin">✅ Conclure</button>'}</div>` + liens([['visiteur-zero', '🌂 Le visiteur zéro'], ['cameras', '📹 Caméras'], ['observer-effect', '👁️ The Observer Effect']]);
        go(v);
        H.$$('[data-q]', v).forEach(b => b.onclick = () => { const [k, o] = b.dataset.q.split('|'), s2 = uv(); s2.rep[k] = o; ecrire('h51-unseen', s2); draw(); });
        const f = H.$('#uv-fin', v); if (f) f.onclick = () => { const s2 = uv(), faux = QU.filter(q => s2.rep[q[0]] !== q[3]); if (faux.length) return draw(['faute', `✖ ${faux.length} réponse(s) ne collent pas aux traces. Regarde la hauteur du faisceau coupé, la taille de la tache chaude, les fibres…`]); s2.fini = true; ecrire('h51-unseen', s2); earn('visiteur-invisible'); K$.gagner('uv-fin', 6); log('The Unseen Visitor : le visiteur invisible était une chatte, Octet'); finV(); draw(['ok', '😺 Mystère résolu.']); };
      };
      draw();
    },
  });

  /* ======================= 29. HANGAR ECOSYSTEM ======================= */
  const DEPS = [['energie', '⚡', 'Énergie', ['tresorerie']], ['reseau', '🔀', 'Réseau', ['energie']], ['soc', '🛡️', 'SOC', ['reseau', 'personnel']], ['datacenter', '🗄️', 'Data center', ['energie', 'reseau']], ['logistique', '📦', 'Logistique', ['personnel']], ['labo', '🧪', 'Labos', ['datacenter', 'tresorerie']], ['personnel', '👥', 'Personnel', ['tresorerie']], ['tresorerie', '🏦', 'Trésorerie', ['logistique', 'labo']]];
  const DECS = [
    ['energie', 'Couper le chauffage la nuit', { energie: 10, tresorerie: 6, personnel: -8, datacenter: -3 }], ['energie', 'Installer des panneaux solaires', { energie: 15, tresorerie: -12, labo: 4, logistique: -4 }],
    ['reseau', 'Segmenter le réseau', { reseau: 8, soc: 10, personnel: -4, tresorerie: -6 }], ['reseau', 'Ouvrir un Wi-Fi invités sans contrôle', { personnel: 8, reseau: -10, soc: -8, logistique: 4 }],
    ['soc', 'Recruter un analyste de nuit', { soc: 14, tresorerie: -10, personnel: 4, energie: -2 }], ['soc', 'Couper les alertes jugées bruyantes', { soc: -12, personnel: 6, reseau: -4, datacenter: -4 }],
    ['datacenter', 'Virtualiser les serveurs', { datacenter: 10, energie: 8, tresorerie: 4, labo: -4 }], ['datacenter', 'Ajouter dix serveurs', { datacenter: 8, energie: -12, tresorerie: -8, labo: 6 }],
    ['logistique', 'Contrôler chaque colis', { soc: 8, logistique: -8, labo: 4, personnel: -3 }], ['logistique', 'Faire livrer la nuit', { logistique: 10, personnel: -8, energie: -4, soc: -4 }],
    ['labo', 'Lancer un projet ambitieux', { labo: 14, tresorerie: -10, energie: -6, personnel: 4 }], ['labo', 'Vendre les résultats à un partenaire', { labo: 4, tresorerie: 10, soc: -6, personnel: 3 }],
    ['personnel', 'Former tout le monde à la cybersécurité', { personnel: 6, soc: 10, tresorerie: -6, logistique: -3 }], ['personnel', 'Deux jours de télétravail par semaine', { personnel: 12, energie: 6, reseau: -8, soc: -4 }],
    ['tresorerie', 'Réduire tous les budgets de 10 %', { tresorerie: 15, personnel: -8, labo: -6, soc: -4 }], ['tresorerie', 'Investir dans des sauvegardes hors ligne', { tresorerie: -10, datacenter: 10, soc: 6, labo: 3 }],
  ];
  const ALEAS = [['🌩️ Orage : une ligne électrique tombe', { energie: -12 }], ['📑 Audit surprise', { soc: -6, tresorerie: -4 }], ['🤝 Nouveau contrat client', { tresorerie: 12, logistique: -4 }], ['🤒 Épidémie de grippe', { personnel: -10 }], ['🐞 Faille critique publiée', { reseau: -8, soc: -6 }]];
  const POS = { energie: [90, 70], reseau: [250, 40], soc: [410, 70], datacenter: [170, 170], logistique: [490, 180], labo: [90, 270], personnel: [330, 260], tresorerie: [470, 300] };
  H.view('hangar-ecosystem', {
    title: 'Hangar Ecosystem', icon: 'hangar-ecosystem', sub: 'Une décision, et trois départements changent', zone: 'Monde vivant',
    render(v) {
      const nouv = () => ({ tour: 0, sante: Object.fromEntries(DEPS.map(d => [d[0], 65])), log: [], main: [], fini: false });
      let s = lire('h51-ecosys', null); if (!s || !s.sante) s = nouv();
      const sv = () => ecrire('h51-ecosys', s);
      const piocher = () => { const deck = DECS.map((d, i) => i).sort(() => Math.random() - .5), pris = new Set(), main = []; for (const i of deck) { if (!pris.has(DECS[i][0])) { pris.add(DECS[i][0]); main.push(i); } if (main.length === 3) break; } s.main = main; };
      if (!s.main.length && !s.fini) { piocher(); sv(); }
      let touches = {};
      const draw = msg => {
        const moy = Math.round(Object.values(s.sante).reduce((a, b) => a + b, 0) / DEPS.length);
        v.innerHTML = tete('hangar-ecosystem', '🕸️ Hangar Ecosystem', 'Chaque département a ses ressources et ses besoins. L\'énergie dépend du budget, le réseau dépend de l\'énergie, le SOC dépend du réseau et du personnel… Une décision prise dans un département en touche toujours trois autres. Tiens douze tours sans qu\'aucun département ne s\'effondre.') + bulle(msg) + `
          <div class="ev-niveau"><div><small>Tour</small><b>${s.tour} / 12</b></div><div><small>Santé moyenne</small><b>${moy} %</b></div><div><small>Le plus fragile</small><b>${(() => { const m = DEPS.reduce((a, d) => s.sante[d[0]] < s.sante[a[0]] ? d : a); return `${m[1]} ${s.sante[m[0]]} %`; })()}</b></div></div>
          <div class="gz-cadre"><div class="card"><svg viewBox="0 0 580 350" class="eco-svg"><defs><marker id="eco-fl" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#94a3b8"/></marker></defs>
            ${DEPS.flatMap(([k, , , besoins]) => besoins.map(b => { const [x1, y1] = POS[b], [x2, y2] = POS[k], d = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / d, uy = (y2 - y1) / d; return `<line x1="${x1 + ux * 38}" y1="${y1 + uy * 38}" x2="${x2 - ux * 40}" y2="${y2 - uy * 40}" class="eco-lien ${s.sante[b] < 40 ? 'faible' : ''}" marker-end="url(#eco-fl)"/>`; })).join('')}
            ${DEPS.map(([k, e, n]) => { const [x, y] = POS[k], val = s.sante[k], t = touches[k]; return `<g transform="translate(${x},${y})" class="eco-noeud ${t ? (t > 0 ? 'plus' : 'moins') : ''}"><circle r="34" class="eco-fond"/><circle r="34" class="eco-jauge" style="stroke:${val < 30 ? '#ef4444' : val < 55 ? '#f59e0b' : '#22c55e'};stroke-dasharray:${val / 100 * 213.6} 214"/><text y="-4" text-anchor="middle" font-size="20">${e}</text><text y="14" text-anchor="middle" font-size="10" font-weight="700">${val} %</text><text y="50" text-anchor="middle" font-size="10">${n}</text>${t ? `<text y="-40" text-anchor="middle" font-size="12" font-weight="700" class="eco-delta">${t > 0 ? '+' : ''}${t}</text>` : ''}</g>`; }).join('')}</svg><p class="hint">Une flèche A → B veut dire : B a besoin de A. Si A tombe sous 40 %, B perd des points à chaque tour.</p></div>
          <div class="card"><h3>🃏 Décisions de ce tour</h3>${s.fini ? `<div class="rc-fin"><b>${s.fini === 'ok' ? '✔ Le hangar tient debout !' : '✖ Un département s\'est effondré.'}</b> Santé moyenne finale : ${moy} %.</div><button class="btn primary" id="eco-new">↺ Nouvelle partie</button>` : s.main.map(i => { const [d, t, ef] = DECS[i], D = DEPS.find(x => x[0] === d); return `<button class="eco-carte" data-d="${i}"><b>${D[1]} ${t}</b><small>${Object.entries(ef).map(([k, val]) => `${DEPS.find(x => x[0] === k)[1]} ${val > 0 ? '+' : ''}${val}`).join(' · ')}</small></button>`; }).join('')}
            <h3 style="margin-top:10px">🧾 Effets en chaîne</h3><ul class="uf-ev">${s.log.slice(0, 10).map(l => `<li>${l}</li>`).join('') || '<li class="hint">Rien encore.</li>'}</ul></div></div>` + liens([['ecosysteme', '🌐 Écosystème vivant'], ['ville-numerique', '🏙️ Ville numérique'], ['hangar-treasury', '🏦 Hangar Treasury']]);
        go(v);
        const nw = H.$('#eco-new', v); if (nw) nw.onclick = () => { s = nouv(); piocher(); sv(); touches = {}; draw(); };
        H.$$('[data-d]', v).forEach(b => b.onclick = () => {
          const [d, t, ef] = DECS[+b.dataset.d]; touches = {}; s.tour++;
          Object.entries(ef).forEach(([k, val]) => { s.sante[k] = Math.max(0, Math.min(100, s.sante[k] + val)); touches[k] = (touches[k] || 0) + val; });
          const chaine = []; DEPS.forEach(([k, , n, besoins]) => besoins.forEach(bk => { if (s.sante[bk] < 40) { s.sante[k] = Math.max(0, s.sante[k] - 5); touches[k] = (touches[k] || 0) - 5; chaine.push(`${DEPS.find(x => x[0] === bk)[1]} faible → ${n} −5`); } }));
          Object.keys(s.sante).forEach(k => { s.sante[k] = Math.max(0, s.sante[k] - 1); });
          let alea = ''; if (s.tour % 3 === 0) { const A = ALEAS[Math.floor(Math.random() * ALEAS.length)]; Object.entries(A[1]).forEach(([k, val]) => { s.sante[k] = Math.max(0, Math.min(100, s.sante[k] + val)); touches[k] = (touches[k] || 0) + val; }); alea = ` · ${A[0]}`; }
          s.log.unshift(`<b>Tour ${s.tour}</b> : ${esc(t)}${chaine.length ? ' · effet domino : ' + chaine.join(', ') : ''}${alea}`);
          earn('effet-domino');
          const ko = DEPS.find(x => s.sante[x[0]] <= 0);
          if (ko) { s.fini = 'ko'; log(`Hangar Ecosystem : ${ko[2]} s'est effondré au tour ${s.tour}`); }
          else if (s.tour >= 12) { s.fini = DEPS.every(x => s.sante[x[0]] > 25) ? 'ok' : 'ko'; if (s.fini === 'ok') { earn('ecosysteme-equilibre'); K$.gagner('eco-fin', 6); log('Hangar Ecosystem : douze tours tenus, tous les départements debout'); finV(); } }
          if (!s.fini) piocher(); sv(); draw(s.fini ? null : ['info', `🕸️ ${Object.keys(touches).length} département(s) touché(s).`]);
        });
      };
      draw();
    },
  });

  /* ======================= 30. THE OBSERVER EFFECT ======================= */
  const ANOMS = ['la statue du hall a tourné la tête vers l\'entrée', 'toutes les horloges ont avancé d\'exactement 51 secondes', 'une plante de l\'accueil a poussé de dix centimètres', 'une chaise de la cafétéria s\'est retrouvée au plafond', 'les écrans du SOC ont affiché un œil pendant une seconde', 'la machine à café a préparé un café pour personne', 'une porte du bunker s\'est ouverte puis refermée', 'les lumières du couloir ont clignoté en morse : « VU »'];
  const ob = () => Object.assign({ absences: [], visites: [], boite: null, captures: 0, profil: null }, lire('h51-observer', {}));
  let cache = 0;
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { cache = Date.now(); return; }
    if (!cache) return; const d = Date.now() - cache; cache = 0; if (d < 15000) return;
    const s = ob(), a = ANOMS[Math.floor(Math.random() * ANOMS.length)]; s.absences.unshift({ t: Date.now(), d, a }); s.absences = s.absences.slice(0, 20); s.boite = null; ecrire('h51-observer', s);
    H.toast?.(`👁️ <b>Pendant que tu ne regardais pas</b>, ${a}. <a href="#observer-effect">enquêter</a>`); earn('effet-observateur'); finV();
  });
  addEventListener('hashchange', () => { const s = ob(); s.visites.push([H.current || location.hash.slice(1), Date.now(), new Date().getHours()]); s.visites = s.visites.slice(-200); ecrire('h51-observer', s); });
  const PROFILS = { explorateur: ['🧭', 'Explorateur', 'Tu vas partout, rarement deux fois au même endroit. Le hangar te montre plus de portes.'], fouineur: ['🔍', 'Fouineur', 'Tu restes longtemps dans chaque salle. Le hangar laisse apparaître plus de détails cachés.'], presse: ['⚡', 'Pressé', 'Tu passes vite d\'une salle à l\'autre. Le hangar raccourcit ses couloirs… et cache ses anomalies.'], revenant: ['🔁', 'Revenant', 'Tu reviens souvent aux mêmes endroits. Le hangar change ces salles pour te surprendre.'], noctambule: ['🌙', 'Noctambule', 'Tu explores surtout la nuit. Le hangar te montre son visage nocturne.'] };
  const profil = s => {
    const V = s.visites, n = V.length; if (n < 8) return null;
    const dur = V.slice(1).map((x, i) => (x[1] - V[i][1]) / 1000), dist = new Set(V.map(x => x[0])).size;
    const sc = { explorateur: dist / n * 10, fouineur: dur.filter(d => d > 60).length / dur.length * 10, presse: dur.filter(d => d < 6).length / dur.length * 10, revenant: (1 - dist / n) * 8, noctambule: V.filter(x => x[2] >= 22 || x[2] < 6).length / n * 10 };
    return Object.entries(sc).sort((a, b) => b[1] - a[1])[0][0];
  };
  const ZONES = ['Nord', 'Est', 'Sud', 'Ouest'], OPP = [2, 3, 0, 1];
  H.view('observer-effect', {
    title: 'The Observer Effect', icon: 'observer-effect', sub: 'Le monde change selon ta façon de regarder', zone: 'Monde vivant',
    render(v) {
      let cam = 0, ano = 1 + Math.floor(Math.random() * 3), vu = null;
      const draw = msg => {
        const s = ob(), P = profil(s);
        if (P && s.profil !== P) { s.profil = P; ecrire('h51-observer', s); earn('profil-revele'); }
        const chaud = ano;
        v.innerHTML = tete('observer-effect', '👁️ The Observer Effect', 'Le hangar se comporte différemment selon la façon dont tu l\'explores. Et certaines anomalies ne se produisent que lorsque personne ne regarde : quand tu changes d\'onglet, elles en profitent.') + bulle(msg) + `
          <div class="rc-grille"><div class="card"><h3>🧬 Ta façon d'explorer</h3>${P ? `<div class="ob-profil"><span>${PROFILS[P][0]}</span><div><b>${PROFILS[P][1]}</b><p>${PROFILS[P][2]}</p></div></div>` : `<p class="hint">Le hangar t'observe encore (${s.visites.length} / 8 déplacements). Continue à explorer.</p>`}<p class="hint">Calculé à partir de tes ${s.visites.length} derniers déplacements : nombre de salles différentes, temps passé, retours, heures.</p></div>
          <div class="card"><h3>📦 La boîte quantique</h3><p>Dans cette boîte, un bit n'a pas de valeur tant que personne ne la regarde.</p><div class="ob-boite ${s.boite === null ? '' : 'ouverte'}">${s.boite === null ? '❔ 0 et 1 à la fois' : `<b>${s.boite}</b>`}</div><button class="btn" id="ob-ouvre" ${s.boite === null ? '' : 'disabled'}>👁️ Regarder dedans</button><p class="hint">Une fois regardé, le bit garde sa valeur… jusqu'à ce que tu détournes les yeux : change d'onglet plus de 15 secondes, puis reviens.</p></div></div>
          <div class="card"><h3>📹 L'anomalie qui fuit les caméras</h3><p>Une silhouette se promène dans la salle des quatre zones. Dès qu'une caméra la regarde, elle file dans une autre zone. On ne peut jamais la voir en face… mais un miroir renvoie l'image de la zone opposée, et elle ne s'en méfie pas. Captures : <b>${s.captures} / 3</b>.</p>
            <div class="ob-salle">${ZONES.map((z, i) => `<div class="ob-zone ${i === cam ? 'cam' : ''} ${i === OPP[cam] ? 'miroir' : ''}"><b>${z}</b><span>${i === cam ? '📹 caméra' : i === OPP[cam] ? '🪞 miroir' : ''}</span>${vu === i ? '<em>👤 vue !</em>' : ''}</div>`).join('')}</div>
            <div class="row" style="gap:6px;flex-wrap:wrap;margin:8px 0">${ZONES.map((z, i) => `<button class="btn ${i === cam ? 'on' : ''}" data-cam="${i}">📹 ${z}</button>`).join('')}<button class="btn" id="ob-temp">🌡️ Lire le capteur de chaleur</button></div>
            <p class="hint" id="ob-th">Le capteur de chaleur, lui, ne « regarde » pas : il mesure.</p></div>
          <div class="card"><h3>🌑 Pendant que tu ne regardais pas (${s.absences.length})</h3>${s.absences.length ? `<ul class="uf-ev">${s.absences.map(x => `<li><small>${new Date(x.t).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })} · absent ${Math.round(x.d / 1000)} s</small> ${esc(x.a)}</li>`).join('')}</ul>` : '<p class="hint">Rien pour l\'instant. Essaie : change d\'onglet pendant au moins 15 secondes, puis reviens.</p>'}</div>` + liens([['unseen-visitor', '👣 The Unseen Visitor'], ['quantum-gate', '⚛️ Quantum Gate'], ['cameras', '📹 Caméras']]);
        go(v);
        const ou = H.$('#ob-ouvre', v); if (ou) ou.onclick = () => { const s2 = ob(); s2.boite = Math.random() < .5 ? 0 : 1; ecrire('h51-observer', s2); draw(['info', `👁️ En la regardant, tu as fixé sa valeur : ${s2.boite}.`]); };
        H.$$('[data-cam]', v).forEach(b => b.onclick = () => {
          cam = +b.dataset.cam; vu = null;
          if (ano === cam) { const autres = [0, 1, 2, 3].filter(i => i !== cam); ano = autres[Math.floor(Math.random() * 3)]; }
          if (ano === OPP[cam]) { vu = ano; const s2 = ob(); s2.captures = Math.min(3, s2.captures + 1); ecrire('h51-observer', s2); K$.gagner('ob-cap-' + s2.captures, 2); if (s2.captures === 3) { earn('anomalie-capturee'); log('The Observer Effect : l\'anomalie capturée trois fois par le miroir'); } const avant = ano; ano = [0, 1, 2, 3].filter(i => i !== avant && i !== cam)[Math.floor(Math.random() * 2)]; return draw(['ok', `🪞 Le miroir l'a surprise en zone ${ZONES[avant]} ! Elle a déjà filé ailleurs.`]); }
          draw(['info', `📹 Zone ${ZONES[cam]} : vide. Elle était peut-être là… avant que tu regardes.`]);
        });
        H.$('#ob-temp', v).onclick = () => { H.$('#ob-th', v).innerHTML = `🌡️ ${ZONES.map((z, i) => `${z} ${i === chaud ? '<b>23,4 °C</b>' : (19 + (i * 0.3)).toFixed(1).replace('.', ',') + ' °C'}`).join(' · ')}. Une zone est plus chaude que les autres… Place la caméra pour que le miroir la montre.`; };
      };
      draw();
    },
  });
})();
