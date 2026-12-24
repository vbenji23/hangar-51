// Zones scellées (2/2) : 11. Secteur Cryos, 12. Secteur Zéro.
(() => {
  const { lire, ecrire, bulle, esc, rng } = H.kit;
  const C = '#0369a1', tete = H.kit.tete('Zones scellées', '🔒', C), K$ = H.kit.caisse('h51-scelles2-gains');
  const log = t => H.journal?.log('scelle', t), earn = b => H.journal?.earn(b);
  const go = v => H.$$('[data-go]', v).forEach(b => b.onclick = () => { location.hash = b.dataset.go; });
  const garde = (v, id) => { const j = {}; v._jeton = j; return () => v._jeton === j && H.current === id; };
  const liens = l => `<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px">${l.map(([id, t]) => `<button class="btn" data-go="${id}">${t}</button>`).join('')}</div>`;
  const avant = H.scelles?.gains || (() => 0);
  H.scelles = Object.assign(H.scelles || {}, { gains: () => avant() + K$.total(), fin: () => { const b = H.journal?.data?.badges || {}; if (['provenance-vault', 'lois-de-l-objet', 'dix-millikelvins', 'cold-boot', 'secteur-zero'].every(x => b[x])) earn('zones-descellees'); } });

  /* ======================= 11. SECTEUR CRYOS ======================= */
  const ETAGES = [['vide', '🌀 Faire le vide dans l\'enceinte', 300, 'Sans vide, l\'air gèle sur les pièces froides et bouche tout.'], ['tube', '❄️ Démarrer le tube pulsé', 4, 'Le premier étage descend de 300 K à environ 4 K.'], ['he4', '💧 Condenser l\'hélium-4', 1.2, 'En pompant sur l\'hélium-4 liquide, on descend vers 1 K.'], ['melange', '🔄 Faire circuler le mélange hélium-3 / hélium-4', .01, 'Dans la chambre de mélange, la dilution de l\'hélium-3 dans l\'hélium-4 absorbe de la chaleur : on atteint quelques millikelvins.']];
  const MOT = 'CLE:SAPIN-51';
  const bitsDe = t => [...t].flatMap(c => [...c.charCodeAt(0).toString(2).padStart(8, '0')].map(Number));
  const texteDe = b => { let s = ''; for (let i = 0; i + 7 < b.length; i += 8) { const c = parseInt(b.slice(i, i + 8).join(''), 2); s += c >= 32 && c < 127 ? String.fromCharCode(c) : '▒'; } return s; };
  H.view('secteur-cryos', {
    title: 'Secteur Cryos', icon: 'secteur-cryos', sub: 'Conservation et simulation cryogénique', zone: 'Zones scellées',
    render(v) {
      const ok = garde(v, 'secteur-cryos');
      const st = () => Object.assign({ etapes: [], tK: 300, cold: null, vitri: null }, lire('h51-cryos', {}));
      const sv = s => ecrire('h51-cryos', s); let tm = null, anim = null, ram = { temp: 20, delai: 5 }, vit = { vitesse: 10, cryo: 20 };
      const draw = msg => {
        clearInterval(tm); const s = st(), T = s.tK, coh = T < .05 ? Math.round(80 / (1 + T * 200)) : T < 1.5 ? 2 : 0;
        const cb = s.cold, bits = bitsDe(MOT);
        const remanence = (tC, d) => { const tau = tC <= -150 ? 600 : tC <= -40 ? 40 : 2.5; return Math.exp(-d / tau); };
        const lu = (() => { const r = rng('cb' + ram.temp + '-' + ram.delai), p = remanence(ram.temp, ram.delai); return bits.map(b => r() < p ? b : (r() < .5 ? 0 : 1)); })(), juste = Math.round(lu.filter((b, i) => b === bits[i]).length / bits.length * 100);
        const survie = Math.max(0, Math.min(100, Math.round(100 - Math.abs(vit.cryo - 40) * 1.6 - (vit.vitesse < 50 ? (50 - vit.vitesse) * 1.2 : 0) - (vit.cryo > 55 ? (vit.cryo - 55) * 3 : 0))));
        v.innerHTML = tete('secteur-cryos', '🧊 Secteur Cryos', 'Le secteur le plus froid du hangar. Ici, on ne se contente pas de conserver des prototypes : on simule ce que fait le froid extrême. Refroidir un processeur quantique jusqu\'à quelques millikelvins, lire une mémoire congelée comme un attaquant, ou vitrifier un échantillon sans l\'abîmer.') + bulle(msg) + `
          <div class="card"><h3>🔬 Expérience 1 — Le réfrigérateur à dilution</h3><div class="gz-cadre"><div><div class="cr-thermo"><b id="cr-t">${T >= 1 ? T.toFixed(T > 10 ? 0 : 1) + ' K' : Math.round(T * 1000) + ' mK'}</b><small>température de la chambre de mélange</small><div class="cr-barre"><i style="width:${Math.max(2, 100 - Math.log10(T * 1000) / Math.log10(300000) * 100)}%"></i></div></div><p>Cohérence des qubits : <b>${coh ? coh + ' µs' : 'nulle'}</b>${coh > 50 ? ' · ✔ assez pour calculer' : ''}</p></div>
            <div>${ETAGES.map(([k, t], i) => `<button class="eco-carte ${s.etapes.includes(k) ? 'ok' : ''}" data-et="${k}" ${s.etapes.includes(k) ? 'disabled' : ''}><b>${s.etapes.includes(k) ? '✔ ' : ''}${t}</b></button>`).join('')}<button class="btn" id="cr-reset">↺ Réchauffer et recommencer</button></div></div><p class="hint">Les étages doivent être lancés dans le bon ordre. Les qubits supraconducteurs ne fonctionnent qu'à quelques millikelvins : plus froid que l'espace intersidéral (2,7 K).</p></div>
          <div class="card"><h3>🧠 Expérience 2 — L'attaque « cold boot »</h3><p>Un ordinateur vient d'être éteint. Sa mémoire vive contenait un secret. On croit souvent qu'elle s'efface aussitôt… mais elle met un peu de temps, et le froid ralentit beaucoup cet effacement. C'est une vraie attaque, démontrée par des chercheurs en 2008.</p>
            <div class="row" style="gap:14px;flex-wrap:wrap"><label class="ex-param">🌡️ Refroidir la barrette à <select id="cr-ram-t" class="cc-in">${[[20, '20 °C (rien)'], [-50, '−50 °C (bombe réfrigérante)'], [-196, '−196 °C (azote liquide)']].map(([t, n]) => `<option value="${t}" ${ram.temp === t ? 'selected' : ''}>${n}</option>`).join('')}</select></label><label class="ex-param">⏱️ Lire après <select id="cr-ram-d" class="cc-in">${[[1, '1 s'], [5, '5 s'], [30, '30 s'], [120, '2 min']].map(([d, n]) => `<option value="${d}" ${ram.delai === d ? 'selected' : ''}>${n}</option>`).join('')}</select></label></div>
            <div class="cr-ram">${lu.map((b, i) => `<i class="${b ? 'un' : ''} ${b !== bits[i] ? 'faux' : ''}"></i>`).join('')}</div><p>Ce qu'on relit : <code class="cr-lu">${esc(texteDe(lu))}</code> · bits justes : <b>${juste} %</b></p>
            ${cb ? `<div class="rc-fin">✔ Secret récupéré : <b>${MOT}</b>. Parade : chiffrer la mémoire vive, effacer les clés à l'extinction, et ne jamais laisser une machine sensible en veille sans surveillance.</div>` : '<button class="btn primary" id="cr-cb">🔑 Lire le secret</button>'}</div>
          <div class="card"><h3>🧬 Expérience 3 — Vitrifier sans abîmer</h3><p>Pour conserver un échantillon vivant, il faut éviter les cristaux de glace qui déchirent les cellules : on le refroidit très vite, avec un cryoprotecteur… mais trop de cryoprotecteur devient toxique.</p>
            <label class="ex-param">❄️ Vitesse de refroidissement : <b>${vit.vitesse} °C/min</b><input type="range" id="cr-v" min="1" max="200" value="${vit.vitesse}"></label><label class="ex-param">🧪 Cryoprotecteur : <b>${vit.cryo} %</b><input type="range" id="cr-c" min="0" max="80" value="${vit.cryo}"></label>
            <p>Survie estimée de l'échantillon : <b class="${survie >= 90 ? 'tw-mieux' : survie < 50 ? 'rc-rouge' : ''}">${survie} %</b> ${survie >= 90 ? '— vitrification réussie, sans cristaux.' : survie < 50 ? (vit.vitesse < 50 ? '— des cristaux de glace se forment.' : '— le cryoprotecteur abîme les cellules.') : ''}</p>
            ${s.vitri ? '<div class="rc-fin">✔ Échantillon vitrifié et rangé au <b>Laboratoire cryogénique</b>.</div>' : `<button class="btn primary" id="cr-vit" ${survie >= 90 ? '' : 'disabled'}>🧊 Vitrifier</button>`}</div>` + liens([['labo-cryo', '❄️ Laboratoire cryogénique'], ['quantum-gate', '⚛️ Quantum Gate'], ['refroidissement', '🌬️ Refroidissement']]);
        go(v);
        H.$$('[data-et]', v).forEach(b => b.onclick = () => {
          const s2 = st(), k = b.dataset.et, i = ETAGES.findIndex(e => e[0] === k);
          if (i !== s2.etapes.length) { const prec = ETAGES[s2.etapes.length]; s2.etapes = []; s2.tK = 300; sv(s2); return draw(['faute', `✖ Mauvais ordre : il fallait d'abord « ${prec[1].slice(2)} ». ${prec[3]} Le cryostat se réchauffe.`]); }
          s2.etapes.push(k); sv(s2); const cible = ETAGES[i][2], dep = s2.tK; let n = 0; clearInterval(anim);
          anim = setInterval(() => { if (!ok()) return clearInterval(anim); n++; const t = Math.exp(Math.log(dep) + (Math.log(cible) - Math.log(dep)) * Math.min(1, n / 25)); const el = H.$('#cr-t', v); if (el) el.textContent = t >= 1 ? t.toFixed(t > 10 ? 0 : 1) + ' K' : Math.round(t * 1000) + ' mK'; if (n >= 25) { clearInterval(anim); const s3 = st(); s3.tK = cible; sv(s3); if (k === 'melange') { earn('dix-millikelvins'); K$.gagner('cr-mk', 4); log('Secteur Cryos : 10 mK atteints'); H.scelles.fin(); } draw(['ok', ETAGES[i][3]]); } }, 60);
        });
        H.$('#cr-reset', v).onclick = () => { const s2 = st(); s2.etapes = []; s2.tK = 300; sv(s2); draw(); };
        H.$('#cr-ram-t', v).onchange = e => { ram.temp = +e.target.value; draw(); };
        H.$('#cr-ram-d', v).onchange = e => { ram.delai = +e.target.value; draw(); };
        const c = H.$('#cr-cb', v); if (c) c.onclick = () => { if (juste < 95) return draw(['faute', `✖ ${juste} % des bits seulement : le texte est illisible. Plus froid, ou plus vite.`]); const s2 = st(); s2.cold = Date.now(); sv(s2); earn('cold-boot'); K$.gagner('cr-cb', 4); log('Secteur Cryos : secret récupéré par attaque cold boot (en simulation)'); H.scelles.fin(); draw(['ok', '🔑 Secret récupéré.']); };
        H.$('#cr-v', v).onchange = e => { vit.vitesse = +e.target.value; draw(); };
        H.$('#cr-c', v).onchange = e => { vit.cryo = +e.target.value; draw(); };
        const vb = H.$('#cr-vit', v); if (vb) vb.onclick = () => { const s2 = st(); s2.vitri = Date.now(); sv(s2); earn('vitrification'); K$.gagner('cr-vit', 3); draw(['ok', '🧊 Vitrifié.']); };
      };
      draw();
    },
  });

  /* ======================= 12. SECTEUR ZÉRO ======================= */
  const CLES = [
    ['descente-51', 'the-descent', '🛗', 'La Salle Zéro', 'Au niveau −51, la pièce d\'origine du hangar, allumée depuis 1963.'],
    ['eveil-a0', 'the-awakening', '🌅', 'Le réveil d\'A-0', 'Le premier assistant du hangar, réveillé avec précaution.'],
    ['fragments-complets', 'memory-fragments', '🧩', 'La mémoire d\'Atlas', 'Ombre a été créée pour qu\'Atlas ne décide jamais seul.'],
    ['initie', 'secret-society', '⟁', 'Le cercle', 'Une société qui garde la mémoire du hangar.'],
    ['visiteur-invisible', 'unseen-visitor', '😺', 'Octet', 'Une chatte entrée par une fenêtre laissée ouverte en 1994.'],
    ['langue-machines', 'machine-language', '📡', 'La langue des machines', 'Les descendants des habitants de Néo-Véra parlent encore.'],
    ['notre-monde', 'butterfly-effect', '🦋', 'Notre branche', 'Café, fenêtre ouverte, document non relu : le chemin qui mène à nous.'],
    ['provenance-vault', 'vault-000', '🗃️', 'L\'archive de 2087', 'Envoyée par le futur, elle désigne le Secteur Zéro.'],
  ];
  const RE = [['prison', 'Une prison pour les IA dangereuses'], ['sauvegarde', 'Une simple copie de sauvegarde du hangar'], ['noeud', 'Le point où toutes les versions du hangar se séparent et se rejoignent'], ['militaire', 'Une base militaire secrète']];
  H.view('secteur-zero', {
    title: 'Secteur Zéro', icon: 'secteur-zero', sub: 'Une zone interdite, au bout d\'une longue enquête', zone: 'Zones scellées',
    render(v) {
      const st = () => Object.assign({ rep: null, ouvert: false }, lire('h51-secteur0', {}));
      const draw = msg => {
        const s = st(), b = H.journal?.data?.badges || {}, n = CLES.filter(c => b[c[0]]).length;
        v.innerHTML = tete('secteur-zero', '⛔ Secteur Zéro', 'Une porte blindée, sans poignée, au fond du niveau −51. Elle ne réagit à aucun badge. Pour l\'ouvrir, il faut rassembler huit preuves, éparpillées dans tout le hangar, et comprendre ce qu\'elles ont en commun. C\'est la plus longue enquête du hangar.') + bulle(msg) + `
          <div class="sz-porte ${s.ouvert ? 'ouverte' : ''}"><div class="sz-verrous">${CLES.map(c => `<span class="${b[c[0]] ? 'on' : ''}" title="${esc(c[3])}">${b[c[0]] ? c[2] : '🔒'}</span>`).join('')}</div><b>${s.ouvert ? 'OUVERT' : `${n} / ${CLES.length} VERROUS`}</b></div>
          <div class="card"><h3>📁 Le dossier d'enquête</h3><div class="sz-dossier">${CLES.map(([k, salle, e, t, d]) => `<div class="sz-piece ${b[k] ? 'ok' : ''}"><span>${b[k] ? e : '❔'}</span><div><b>${b[k] ? t : 'Pièce manquante'}</b><p>${b[k] ? d : `Elle se trouve quelque part dans « ${esc(H.views[salle]?.title || salle)} ».`}</p>${b[k] ? '' : `<button class="btn" data-go="${salle}">➡️ Aller enquêter</button>`}</div></div>`).join('')}</div></div>
          ${n === CLES.length ? `<div class="card"><h3>🧠 Ce que les huit preuves ont en commun</h3>${s.ouvert ? `<div class="rc-fin sz-fin"><p>La porte glisse. Derrière : une salle ronde, blanche, avec huit portes. Chacune donne sur une version du hangar : l'abandonnée, celle de 2087, l'engloutie, la sauvage, celle du miroir, celle sans Octet, celle sans Ombre… et la nôtre.</p><p>Au centre, un vieux terminal vert. Trois voix s'y relaient : A-0, Atlas et Ombre.</p><p class="dx-tem">« Le Secteur Zéro n'est pas un endroit. C'est le moment où tout aurait pu tourner autrement. Chaque petit choix ouvre une porte ici. Tu as suivi le fil jusqu'au bout : tu sais maintenant que le hangar n'est pas fait que de machines. Il est fait de toutes les décisions de ceux qui l'ont gardé. Bienvenue au Secteur Zéro. »</p></div>` : `<div class="seg" style="flex-wrap:wrap">${RE.map(([k, t]) => `<button data-r="${k}">${t}</button>`).join('')}</div>`}</div>` : `<p class="hint">Encore ${CLES.length - n} preuve(s). Chaque pièce manquante indique la salle où enquêter.</p>`}` + liens([['the-descent', '🛗 The Descent'], ['vault-000', '🗃️ Vault 000'], ['hangar-multiverse', '🌐 The Hangar Multiverse'], ['the-last-door', '🚪 The Last Door']]);
        go(v);
        H.$$('[data-r]', v).forEach(bt => bt.onclick = () => { if (bt.dataset.r !== 'noeud') return draw(['faute', '✖ Relis les preuves : le multivers, l\'effet papillon, l\'archive de 2087… elles parlent toutes de versions et de choix.']); const s2 = st(); s2.ouvert = true; ecrire('h51-secteur0', s2); earn('secteur-zero'); K$.gagner('sz-fin', 10); log('Secteur Zéro : la porte s\'est ouverte'); H.scelles.fin(); draw(['ok', '⛔ → 🚪 Le Secteur Zéro s\'ouvre.']); });
      };
      draw();
    },
  });
})();
