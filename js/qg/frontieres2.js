// Frontières (2/2) : 25. Planet Zero, 27. Hollow World, 28. Fleet Command.
(() => {
  const { lire, ecrire, bulle } = H.kit;
  const C = '#0e7490', tete = H.kit.tete('Frontières', '🚀', C), K$ = H.kit.caisse('h51-frontieres2-gains');
  const log = t => H.journal?.log('frontiere', t), earn = b => H.journal?.earn(b);
  const liens = l => `<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px">${l.map(([id, t]) => `<button class="btn" data-go="${id}">${t}</button>`).join('')}</div>`;
  const go = v => H.$$('[data-go]', v).forEach(b => b.onclick = () => { location.hash = b.dataset.go; });
  H.frontieres2 = { gains: () => K$.total() };
  const fin = () => H.frontieres?.fin?.();

  /* ======================= 25. PLANET ZERO ======================= */
  const BIOMES = { m: ['🌊', 'Mer violette'], f: ['🌳', 'Forêt bleue'], d: ['🏜️', 'Désert de cuivre'], v: ['🌋', 'Plaine volcanique'], g: ['🧊', 'Glacier'], p: ['🍄', 'Marais lumineux'] };
  const CARTE = ['mmffgg', 'mpffdg', 'ppvddg', 'pvvdmm'];
  const ESP = [
    [[0, 3], '🌿', 'Lumivore', 'Grandes feuilles bleues tournées vers les deux soleils. Ne bouge pas. Fabrique sa nourriture avec la lumière.', 'flore'],
    [[1, 1], '🦠', 'Tapis luisant', 'Une couche gluante qui couvre les rochers. Au microscope : des milliards de cellules toutes séparées, invisibles une à une.', 'microbes'],
    [[2, 2], '🪨', 'Mangeur de soufre', 'Ressemble à une pierre. Vit près des sources chaudes et se nourrit des minéraux qu\'elles rejettent, sans lumière.', 'chimio'],
    [[1, 4], '🦂', 'Rampeur à six pattes', 'Corps protégé par une carapace dure à l\'extérieur. Six pattes articulées. Chasse la nuit.', 'arthro'],
    [[0, 0], '🐟', 'Nageur à branchies', 'Nage en banc. À la radiographie : une colonne et un squelette à l\'intérieur du corps.', 'vertebro'],
    [[3, 5], '🦇', 'Planeur des falaises', 'Plane grâce à des membranes tendues entre ses doigts. Squelette interne, sang chaud.', 'vertebro'],
  ];
  const CLE = [['La photosynthèse : fabrique-t-il sa nourriture avec la lumière ?', 'flore', 1], ['Se nourrit-il de minéraux ou de réactions chimiques, sans lumière ?', 'chimio', 2], ['Voit-on des individus séparés à l\'œil nu ?', 3, 'microbes'], ['A-t-il un squelette à l\'intérieur du corps ?', 'vertebro', 'arthro']];
  const GROUPES = { flore: 'Flore zéro (photosynthétiques)', chimio: 'Chimiotrophes', microbes: 'Microbes', vertebro: 'Vertébroïdes', arthro: 'Arthropoïdes' };
  H.view('planet-zero', {
    title: 'Planet Zero', icon: 'planet-zero', sub: 'Une planète entière à explorer, avec ses espèces', zone: 'Frontières',
    render(v) {
      let pas = null, sel = null;
      const neuf = () => ({ pos: [0, 2], vus: ['0,2'], energie: 16, trouves: [], classes: {} });
      const st = () => Object.assign(neuf(), lire('h51-planetzero', {})), sv = s => ecrire('h51-planetzero', s);
      const draw = msg => {
        const s = st(), E = sel !== null ? ESP[sel] : null;
        v.innerHTML = tete('planet-zero', '🪐 Planet Zero', 'Une planète jamais visitée, autour de deux soleils. Ton rover se déplace case par case avec 16 unités d\'énergie. Trouve les six espèces de la planète, puis classe chacune avec la clé de détermination : une suite de questions oui / non, comme le font les biologistes sur Terre.') + bulle(msg) + `
          <div class="gz-cadre"><div class="card pz-carte">${CARTE.map((l, y) => [...l].map((b, x) => { const k = x + ',' + y, vu = s.vus.includes(k), ici = s.pos[0] === x && s.pos[1] === y, adj = Math.abs(s.pos[0] - x) + Math.abs(s.pos[1] - y) === 1, e = ESP.find(e => e[0][0] === y && e[0][1] === x); return `<button class="pz-c ${vu ? 'vu' : ''} ${ici ? 'ici' : ''}" data-x="${x}" data-y="${y}" ${adj && s.energie > 0 ? '' : 'disabled'}>${vu ? BIOMES[b][0] : '❔'}${ici ? '<i>🚙</i>' : vu && e && s.trouves.includes(ESP.indexOf(e)) ? `<em>${e[1]}</em>` : ''}</button>`; }).join('')).join('')}</div>
          <div class="card"><p>🔋 Énergie : <b>${s.energie}</b> · espèces trouvées : <b>${s.trouves.length} / 6</b> · classées : <b>${Object.keys(s.classes).length} / 6</b></p>
            <div class="row" style="gap:6px;flex-wrap:wrap">${s.trouves.map(i => `<button class="btn ${sel === i ? 'primary' : ''}" data-e="${i}">${ESP[i][1]} ${ESP[i][2]}${s.classes[i] ? ' ✔' : ''}</button>`).join('')}</div>
            ${E ? `<div class="card fc-ecran"><h3>${E[1]} ${E[2]}</h3><p>${E[3]}</p>${s.classes[sel] ? `<p>✔ Classé : <b>${GROUPES[E[4]]}</b></p>` : `<p class="hint">Question ${pas + 1} de la clé</p><p><b>${CLE[pas][0]}</b></p><div class="row" style="gap:6px"><button class="btn primary" data-k="1">Oui</button><button class="btn" data-k="2">Non</button></div>`}</div>` : ''}
            ${s.energie <= 0 && s.trouves.length < 6 ? '<p class="rc-rouge">🔋 Batterie vide. <button class="btn" id="pz-re">↺ Recommencer l\'exploration</button></p>' : ''}
            <p class="hint">La carte est la même pour tout le monde : explore intelligemment, l'énergie est juste suffisante.</p></div></div>` + liens([['abyss-city', '🌊 Abyss City'], ['serre', '🌱 Serre du toit'], ['hangar-ecosystem', '🌿 Hangar Ecosystem']]);
        go(v);
        H.$$('[data-x]', v).forEach(b => b.onclick = () => { const s2 = st(), x = +b.dataset.x, y = +b.dataset.y; s2.pos = [x, y]; s2.energie--; const k = x + ',' + y; if (!s2.vus.includes(k)) s2.vus.push(k); const e = ESP.findIndex(e => e[0][0] === y && e[0][1] === x); let m = null; if (e >= 0 && !s2.trouves.includes(e)) { s2.trouves.push(e); K$.gagner('pz-e' + e, 1); m = ['ok', `🔭 Nouvelle espèce : ${ESP[e][1]} ${ESP[e][2]}`]; sel = e; pas = 0; } sv(s2); draw(m); });
        H.$$('[data-e]', v).forEach(b => b.onclick = () => { sel = +b.dataset.e; pas = 0; draw(); });
        H.$$('[data-k]', v).forEach(b => b.onclick = () => { const r = CLE[pas][+b.dataset.k]; if (typeof r === 'number') { pas = r; return draw(); } if (r !== E[4]) { pas = 0; return draw(['faute', `✖ La clé t'a mené vers « ${GROUPES[r]} ». Relis bien la description et recommence la clé.`]); } const s2 = st(); s2.classes[sel] = r; sv(s2); K$.gagner('pz-c' + sel, 1); if (Object.keys(s2.classes).length === 6) { earn('taxonomiste'); K$.gagner('pz', 3); log('Planet Zero : six espèces classées'); fin(); } draw(['ok', `✔ ${E[2]} : ${GROUPES[r]}.`]); });
        const re = H.$('#pz-re', v); if (re) re.onclick = () => { const s2 = st(), n = neuf(); n.classes = s2.classes; n.trouves = s2.trouves; sv(n); draw(); };
      };
      draw();
    },
  });

  /* ======================= 27. HOLLOW WORLD ======================= */
  H.view('hollow-world', {
    title: 'Hollow World', icon: 'hollow-world', sub: 'Un monde construit à l\'intérieur d\'une planète creuse', zone: 'Frontières',
    render(v) {
      let T = 60, R = 2000, rmin = 100;
      const draw = msg => {
        const s = Object.assign({ etape: 0 }, lire('h51-hollow', {})), w = 2 * Math.PI / T, g = w * w * R, rpm = 60 / T, gmin = (2 * Math.PI / 30) ** 2 * rmin;
        v.innerHTML = tete('hollow-world', '🌐 Hollow World', 'Les habitants de Hollow World vivent à l\'intérieur d\'une sphère creuse, la tête vers le centre, sous un petit soleil artificiel. Mais qu\'est-ce qui les tient au sol ? Trois questions pour comprendre, et faire tourner ce monde à la bonne vitesse.') + bulle(msg) + `
          <div class="gz-cadre"><div class="card hw-scene"><svg viewBox="0 0 300 300" class="oi-svg"><circle cx="150" cy="150" r="130" fill="#0f172a" stroke="#64748b" stroke-width="10"/><circle cx="150" cy="150" r="16" fill="#fde047"><animate attributeName="r" values="15;18;15" dur="3s" repeatCount="indefinite"/></circle><g style="transform-origin:150px 150px;animation:hwTourne ${Math.max(2, T / 6)}s linear infinite">${Array.from({ length: 10 }, (_, i) => `<text x="150" y="38" font-size="20" text-anchor="middle" transform="rotate(${i * 36} 150 150)">${['🏠', '🌲', '🏢', '🌳', '🏘️'][i % 5]}</text>`).join('')}</g></svg></div>
          <div class="card">${s.etape === 0 ? `<h3>1. La planète creuse naturelle</h3><p>Imagine une planète creuse, immobile, avec une coquille de roche épaisse. Si tu te tiens sur la face intérieure de la coquille, quelle gravité ressens-tu ?</p>${[['sol', 'Je suis attiré contre le sol, comme sur Terre'], ['zero', 'Aucune : la coquille m\'attire autant de tous les côtés'], ['centre', 'Je suis attiré vers le centre']].map(([k, t]) => `<button class="btn sf-ch" data-q="${k}">${t}</button>`).join('')}`
            : s.etape === 1 ? `<h3>2. Faire tourner le monde</h3><p>Pour recréer un poids, on fait tourner la sphère : la force centrifuge plaque les habitants contre la paroi. Rayon : <b>2 km</b>. Règle la période de rotation pour obtenir une gravité entre 0,95 et 1,05 g.</p>
              <label class="ex-param">Un tour en <b>${T} s</b> (${rpm.toFixed(2)} tour/min)<input type="range" id="hw-t" min="20" max="200" value="${T}"></label><p>Gravité sur la paroi : <b class="${Math.abs(g / 9.81 - 1) <= .05 ? 'tw-mieux' : ''}">${(g / 9.81).toFixed(2)} g</b></p><button class="btn primary" id="hw-ok">🌀 Valider la rotation</button>`
            : s.etape === 2 ? `<h3>3. Le plus petit monde creux</h3><p>Au-delà de 2 tours par minute, l'oreille interne se dérègle : nausées. Quel est le plus petit rayon qui donne 1 g à 2 tours/min maximum ?</p><label class="ex-param">Rayon : <b>${rmin} m</b><input type="range" id="hw-r" min="50" max="600" step="5" value="${rmin}"></label><p>À 2 tours/min, gravité sur la paroi : <b class="${Math.abs(gmin / 9.81 - 1) <= .03 ? 'tw-mieux' : ''}">${(gmin / 9.81).toFixed(2)} g</b></p><button class="btn primary" id="hw-r-ok">📐 Valider ce rayon</button>`
            : `<div class="rc-fin">✔ Hollow World tourne : un tour toutes les 90 secondes pour 2 km de rayon. Et le plus petit monde confortable mesure environ 225 m de rayon. Ce sont exactement les calculs des projets de stations spatiales tournantes, comme les cylindres d'O'Neill imaginés dans les années 1970.</div>`}</div></div>` + liens([['gravity-zero', '🪐 Gravity Zero'], ['sky-bridge', '🛗 Sky Bridge'], ['impossible-tower', '🗼 The Impossible Tower']]);
        go(v);
        const sv = e => { const s2 = Object.assign({ etape: 0 }, lire('h51-hollow', {})); s2.etape = e; ecrire('h51-hollow', s2); };
        H.$$('[data-q]', v).forEach(b => b.onclick = () => { if (b.dataset.q !== 'zero') return draw(['faute', '✖ Newton l\'a démontré : à l\'intérieur d\'une coquille, les attractions de toutes les parois s\'annulent exactement. On flotterait.']); sv(1); K$.gagner('hw1', 1); draw(['ok', '✔ Théorème de la coquille : zéro gravité à l\'intérieur. Il faut donc une autre astuce.']); });
        const t = H.$('#hw-t', v); if (t) { t.oninput = () => { t.previousElementSibling.textContent = t.value + ' s'; }; t.onchange = () => { T = +t.value; draw(); }; }
        const ok = H.$('#hw-ok', v); if (ok) ok.onclick = () => { if (Math.abs(g / 9.81 - 1) > .05) return draw(['faute', g / 9.81 > 1 ? 'Trop vite : tout le monde est écrasé.' : 'Trop lent : les habitants rebondissent comme sur la Lune.']); sv(2); K$.gagner('hw2', 2); draw(['ok', '✔ ' + (g / 9.81).toFixed(2) + ' g : on marche normalement.']); };
        const r = H.$('#hw-r', v); if (r) { r.oninput = () => { r.previousElementSibling.textContent = r.value + ' m'; }; r.onchange = () => { rmin = +r.value; draw(); }; }
        const rk = H.$('#hw-r-ok', v); if (rk) rk.onclick = () => { if (Math.abs(gmin / 9.81 - 1) > .03) return draw(['faute', gmin / 9.81 < 1 ? 'Trop petit : à 2 tours/min, la gravité est trop faible. Il faudrait tourner plus vite… donc nausées.' : 'Ça marche, mais on peut faire plus petit.']); sv(3); earn('monde-creux'); K$.gagner('hw3', 3); log('Hollow World : le monde creux tourne'); fin(); draw(['ok', '✔ Environ 225 m : le plus petit monde creux confortable.']); };
      };
      draw();
    },
  });

  /* ======================= 28. FLEET COMMAND ======================= */
  const TYPES = { eclaireur: ['🛩️', 'Éclaireur', 2, { vit: 3, cap: 2, car: 0, bou: 1, soin: 0 }], cargo: ['🚚', 'Cargo', 3, { vit: 1, cap: 0, car: 4, bou: 1, soin: 0 }], remorqueur: ['🛡️', 'Remorqueur blindé', 3, { vit: 1, cap: 0, car: 2, bou: 3, soin: 0 }], sonde: ['📡', 'Sonde', 2, { vit: 2, cap: 4, car: 0, bou: 0, soin: 0 }], hopital: ['🏥', 'Vaisseau-hôpital', 4, { vit: 1, cap: 0, car: 1, bou: 2, soin: 3 }] };
  const STATS = { vit: '⚡ vitesse', cap: '🔭 capteurs', car: '📦 cargaison', bou: '🛡️ bouclier', soin: '❤️ soins' };
  const MISSIONS = [['ravit', '📦 Ravitailler Orbital 51', { car: 5 }], ['carto', '🗺️ Cartographier la ceinture d\'astéroïdes', { cap: 5, vit: 4 }], ['secours', '🆘 Secourir un équipage pendant une tempête solaire', { bou: 4, soin: 3 }], ['escorte', '⛏️ Rapatrier le minerai de la Lune', { car: 3, bou: 3 }]];
  const BUDGET = 24;
  H.view('fleet-command', {
    title: 'Fleet Command', icon: 'fleet-command', sub: 'Construire et commander une flotte de vaisseaux', zone: 'Frontières',
    render(v) {
      const neuf = () => ({ flotte: [], affect: {}, ok: 0 });
      const st = () => Object.assign(neuf(), lire('h51-flotte', {})), sv = s => ecrire('h51-flotte', s);
      const draw = msg => {
        const s = st(), depense = s.flotte.reduce((a, t) => a + TYPES[t][2], 0);
        const total = m => { const t = { vit: 0, cap: 0, car: 0, bou: 0, soin: 0 }; s.flotte.forEach((ty, i) => { if (s.affect[i] === m) Object.entries(TYPES[ty][3]).forEach(([k, x]) => t[k] += x); }); return t; };
        v.innerHTML = tete('fleet-command', '🚀 Fleet Command', 'Quatre missions civiles partent en même temps, et tu as 24 crédits pour construire la flotte. Chaque vaisseau ne peut partir que sur une seule mission. Construis au chantier spatial, affecte chaque vaisseau, puis donne l\'ordre de départ.') + bulle(msg) + `
          <div class="card"><h3>🏗️ Chantier spatial — budget ${BUDGET - depense} / ${BUDGET}</h3><div class="fl-types">${Object.entries(TYPES).map(([k, [e, n, c, st2]]) => `<button class="fl-t" data-b="${k}" ${depense + c > BUDGET || s.ok ? 'disabled' : ''}><span>${e}</span><b>${n}</b><small>${Object.entries(st2).filter(([, x]) => x).map(([q, x]) => STATS[q].split(' ')[0] + x).join(' ')}</small><em>${c} crédits</em></button>`).join('')}</div></div>
          <div class="card"><h3>🛸 Ta flotte (${s.flotte.length})</h3>${s.flotte.length ? `<div class="fl-flotte">${s.flotte.map((t, i) => `<div class="fl-v"><span>${TYPES[t][0]} ${TYPES[t][1]}</span><select data-a="${i}" class="cc-in" ${s.ok ? 'disabled' : ''}><option value="">— au hangar —</option>${MISSIONS.map(([k, n]) => `<option value="${k}" ${s.affect[i] === k ? 'selected' : ''}>${n}</option>`).join('')}</select>${s.ok ? '' : `<button class="btn" data-x="${i}" title="Démonter">✖</button>`}</div>`).join('')}</div>` : '<p>Aucun vaisseau pour l\'instant.</p>'}</div>
          <div class="card"><h3>📋 Missions</h3><div class="fl-missions">${MISSIONS.map(([k, n, req]) => { const t = total(k), okm = Object.entries(req).every(([q, x]) => t[q] >= x); return `<div class="fl-m ${okm ? 'ok' : ''}"><b>${n}</b>${Object.entries(req).map(([q, x]) => `<small class="${t[q] >= x ? 'tw-mieux' : ''}">${STATS[q]} ${t[q]} / ${x}</small>`).join('')}</div>`; }).join('')}</div>
            ${s.ok ? '<div class="rc-fin">✔ Les quatre missions sont réussies. Commander, c\'est d\'abord combiner : aucun vaisseau ne sait tout faire, mais une flotte bien composée, si.</div> <button class="btn" id="fl-re">↺ Nouvelle flotte</button>' : '<button class="btn primary" id="fl-go">🚀 Ordre de départ</button>'}</div>` + liens([['orbital-51', '🛰️ Orbital 51'], ['garage', '🚗 Le garage'], ['robots-autonomes', '🤖 Robots autonomes']]);
        go(v);
        H.$$('[data-b]', v).forEach(b => b.onclick = () => { const s2 = st(); s2.flotte.push(b.dataset.b); sv(s2); draw(); });
        H.$$('[data-x]', v).forEach(b => b.onclick = () => { const s2 = st(), i = +b.dataset.x; s2.flotte.splice(i, 1); const a = {}; Object.entries(s2.affect).forEach(([j, m]) => { j = +j; if (j < i) a[j] = m; else if (j > i) a[j - 1] = m; }); s2.affect = a; sv(s2); draw(); });
        H.$$('[data-a]', v).forEach(se => se.onchange = () => { const s2 = st(); if (se.value) s2.affect[se.dataset.a] = se.value; else delete s2.affect[se.dataset.a]; sv(s2); draw(); });
        const re = H.$('#fl-re', v); if (re) re.onclick = () => { sv(neuf()); draw(); };
        const g = H.$('#fl-go', v); if (g) g.onclick = () => { const rate = MISSIONS.filter(([k, , req]) => !Object.entries(req).every(([q, x]) => total(k)[q] >= x)); if (rate.length) return draw(['faute', `✖ Échec : ${rate.map(m => m[1]).join(', ')}. Le budget est serré, mais il suffit.`]); const s2 = st(); s2.ok = Date.now(); sv(s2); earn('flotte-reussie'); K$.gagner('fl', 5); log('Fleet Command : quatre missions réussies'); fin(); draw(['ok', '🚀 Toute la flotte est rentrée.']); };
      };
      draw();
    },
  });
})();
