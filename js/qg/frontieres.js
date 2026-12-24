// Frontières (1/2) : 23. Orbital 51, 24. Abyss City, 26. Sky Bridge.
(() => {
  const { lire, ecrire, bulle } = H.kit;
  const C = '#0e7490', tete = H.kit.tete('Frontières', '🚀', C), K$ = H.kit.caisse('h51-frontieres-gains');
  const log = t => H.journal?.log('frontiere', t), earn = b => H.journal?.earn(b);
  const liens = l => `<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px">${l.map(([id, t]) => `<button class="btn" data-go="${id}">${t}</button>`).join('')}</div>`;
  const go = v => H.$$('[data-go]', v).forEach(b => b.onclick = () => { location.hash = b.dataset.go; });
  const LISTE = ['station-tenue', 'cite-abyssale', 'ascenseur-spatial', 'taxonomiste', 'monde-creux', 'flotte-reussie'];
  H.frontieres = { gains: () => K$.total() + (H.frontieres2?.gains?.() || 0), fin: () => { const b = H.journal?.data?.badges || {}; if (LISTE.every(x => b[x])) earn('frontieres'); } };
  const fin = () => H.frontieres.fin();

  /* ======================= 23. ORBITAL 51 ======================= */
  const neufO = () => ({ orbite: 0, alt: 410, o2: 21, co2: .2, carbu: 6, science: 0, alloc: { e: 2, c: 2, b: 0 }, histo: [], perdu: '', fini: 0 });
  H.view('orbital-51', {
    title: 'Orbital 51', icon: 'orbital-51', sub: 'Une station spatiale géante en orbite', zone: 'Frontières',
    render(v) {
      const st = () => Object.assign(neufO(), lire('h51-orbital', {})), sv = s => ecrire('h51-orbital', s);
      const draw = msg => {
        const s = st(), a = s.alloc, sci = 10 - a.e - a.c - a.b;
        v.innerHTML = tete('orbital-51', '🛰️ Orbital 51', 'La station Orbital 51 tourne à 410 km au-dessus de la Terre, à 7,7 km/s : un tour en 92 minutes, seize levers de soleil par jour. Six personnes vivent à bord. À chaque orbite, tu répartis 10 unités d\'énergie entre l\'oxygène, l\'épuration du CO₂, les moteurs et la science. Tiens 8 orbites et fais un maximum de science (objectif : 50).') + bulle(msg) + `
          <div class="card or-jauges">${[['🫁 Oxygène', s.o2.toFixed(2) + ' %', s.o2 < 19.5 || s.o2 > 22.5, 'entre 19 et 23 %'], ['💨 CO₂', s.co2.toFixed(2) + ' %', s.co2 > .45, 'max 0,5 %'], ['📉 Altitude', s.alt + ' km', s.alt < 398, 'min 395 km, 400 à la fin'], ['⛽ Carburant', s.carbu + ' u.', s.carbu < 2, ''], ['🔬 Science', s.science + ' / 50', false, '']].map(([n, val, al, lim]) => `<div class="${al ? 'al' : ''}"><small>${n}</small><b>${val}</b><small>${lim}</small></div>`).join('')}</div>
          ${s.fini || s.perdu ? `<div class="card rc-fin">${s.perdu ? `<b class="rc-rouge">✖ ${s.perdu}</b>` : `✔ Huit orbites, équipage en bonne santé, <b>${s.science}</b> unités de science.${s.science >= 50 ? '' : ' Il en fallait 50 pour l\'objectif : on peut serrer davantage l\'oxygène et l\'épuration.'}`} <button class="btn primary" id="or-re">↺ Nouvelle mission</button></div>` : `
          <div class="card"><h3>🔋 Orbite ${s.orbite + 1} / 8 — répartition de l'énergie</h3>
            ${[['e', '🫁 Électrolyse (eau → oxygène)', '+0,25 % d\'O₂ par unité ; l\'équipage en respire 0,5 % par orbite'], ['c', '💨 Épurateur de CO₂', '−0,05 % de CO₂ par unité ; l\'équipage en rejette 0,12 %'], ['b', '🔥 Moteurs (remonter l\'orbite)', '+3 km par unité, consomme 1 carburant ; le frottement de l\'air fait perdre 2 km par orbite']].map(([k, n, d]) => `<div class="or-ligne"><div><b>${n}</b><small>${d}</small></div><div class="row" style="gap:4px"><button class="btn" data-m="${k}">−</button><b>${a[k]}</b><button class="btn" data-p="${k}">+</button></div></div>`).join('')}
            <div class="or-ligne"><div><b>🔬 Science</b><small>Tout le reste va aux expériences</small></div><b>${sci}</b></div>
            <button class="btn primary" id="or-go">🌍 Faire une orbite</button></div>`}
          ${s.histo.length ? `<div class="card"><h3>📋 Journal de bord</h3><table class="tw-table"><tr><th>Orbite</th><th>O₂</th><th>CO₂</th><th>Alt.</th><th>Science</th></tr>${s.histo.map(h => `<tr>${h.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</table></div>` : ''}` + liens([['station-orbitale', '🪐 Station orbitale'], ['surveillance-orbitale', '🛰️ Surveillance orbitale'], ['sky-bridge', '🛗 Sky Bridge']]);
        go(v);
        H.$$('[data-p]', v).forEach(b => b.onclick = () => { const s2 = st(), k = b.dataset.p; if (10 - s2.alloc.e - s2.alloc.c - s2.alloc.b <= 0) return; if (k === 'b' && s2.alloc.b >= s2.carbu) return draw(['faute', 'Plus assez de carburant.']); s2.alloc[k]++; sv(s2); draw(); });
        H.$$('[data-m]', v).forEach(b => b.onclick = () => { const s2 = st(), k = b.dataset.m; if (s2.alloc[k] > 0) s2.alloc[k]--; sv(s2); draw(); });
        const re = H.$('#or-re', v); if (re) re.onclick = () => { sv(neufO()); draw(); };
        const g = H.$('#or-go', v); if (g) g.onclick = () => {
          const s2 = st(), A2 = s2.alloc, sc = 10 - A2.e - A2.c - A2.b;
          s2.o2 = +(s2.o2 + .25 * A2.e - .5).toFixed(2); s2.co2 = +(s2.co2 + .12 - .05 * A2.c).toFixed(2); s2.co2 = Math.max(.04, s2.co2); s2.alt = s2.alt - 2 + 3 * A2.b; s2.carbu -= A2.b; s2.science += sc; s2.orbite++;
          s2.histo.push([s2.orbite, s2.o2.toFixed(2), s2.co2.toFixed(2), s2.alt, s2.science]); if (A2.b > s2.carbu) A2.b = s2.carbu;
          if (s2.o2 < 19 || s2.o2 > 23) s2.perdu = `Orbite ${s2.orbite} : oxygène à ${s2.o2} %, hors des limites. L'équipage passe en combinaison.`;
          else if (s2.co2 > .5) s2.perdu = `Orbite ${s2.orbite} : CO₂ à ${s2.co2} %. Maux de tête, puis alarme.`;
          else if (s2.alt < 395) s2.perdu = `Orbite ${s2.orbite} : la station est descendue à ${s2.alt} km. Rentrée d'urgence.`;
          else if (s2.orbite >= 8) { if (s2.alt < 400) s2.perdu = `Fin de mission à ${s2.alt} km : il fallait finir au-dessus de 400 km.`; else { s2.fini = Date.now(); K$.gagner('or', 2); if (s2.science >= 50) { earn('station-tenue'); K$.gagner('or-50', 4); log('Orbital 51 : 8 orbites, ' + s2.science + ' de science'); fin(); } } }
          sv(s2); draw(s2.fini && s2.science >= 50 ? ['ok', '🛰️ Mission parfaite.'] : null);
        };
      };
      draw();
    },
  });

  /* ======================= 24. ABYSS CITY ======================= */
  const G_EUROPE = 1.315;
  const COQUES = [['verre', '🔷 Verre renforcé', 300, 1], ['acier', '⚙️ Acier', 700, 2], ['titane', '🛡️ Titane', 1200, 4], ['ceram', '💎 Céramique composite', 2000, 6]];
  const QUART = [['hotel', '🏨 Hôtel des sources', 12], ['port', '⚓ Port des sous-marins', 30], ['marche', '🐚 Marché des abysses', 55], ['cheminees', '🌋 Station des cheminées', 95]];
  const bar = km => km * 1000 * 1000 * G_EUROPE / 1e5;
  H.view('abyss-city', {
    title: 'Abyss City', icon: 'abyss-city', sub: 'Une métropole au fond d\'un océan extraterrestre', zone: 'Frontières',
    render(v) {
      let q = 0;
      const draw = msg => {
        const s = Object.assign({ coques: {}, energie: null }, lire('h51-abyss', {})), Q = QUART[q], P = bar(Q[2]);
        v.innerHTML = tete('abyss-city', '🌊 Abyss City', 'Sur Europe, une lune de Jupiter, un océan de 100 km de profondeur dort sous la glace. Abyss City y est construite en quatre quartiers, de plus en plus profonds. Pour chacun, choisis la coque la moins chère qui résiste à la pression, avec une marge de sécurité de 1,5. Puis trouve comment alimenter une ville où le soleil n\'arrive jamais.') + bulle(msg) + `
          <div class="gz-cadre"><div class="card ab-coupe">${QUART.map(([k, n, km], i) => `<button class="ab-q ${i === q ? 'sel' : ''} ${s.coques[k] ? 'ok' : ''}" data-q="${i}" style="top:${8 + km * .82}%"><span>${n.split(' ')[0]}</span><small>${km} km</small></button>`).join('')}<div class="ab-glace">❄️ glace</div></div>
          <div class="card"><h3>${Q[1]} — ${Q[2]} km</h3><p>Pression : <b>${Math.round(P)} bar</b> · avec la marge ×1,5 : <b>${Math.round(P * 1.5)} bar</b></p><p class="hint">Pression = densité de l'eau × gravité × profondeur. Sur Europe, la gravité n'est que de 1,315 m/s² (7 fois moins que sur Terre) : à profondeur égale, sur Terre ce serait ${Math.round(P * 9.81 / G_EUROPE)} bar.</p>
            ${s.coques[Q[0]] ? `<div class="rc-fin">✔ Coque en ${COQUES.find(c => c[0] === s.coques[Q[0]])[1].slice(3).toLowerCase()} installée.</div>` : COQUES.map(([k, n, max, cout]) => `<button class="btn sf-ch" data-c="${k}">${n} — résiste à ${max} bar · coût ${cout}</button>`).join('')}</div></div>
          ${Object.keys(s.coques).length === 4 ? `<div class="card"><h3>⚡ Alimenter la ville</h3>${s.energie ? '<div class="rc-fin">✔ La ville vit de la chaleur des cheminées hydrothermales, comme les écosystèmes des abysses terrestres, qui n\'ont jamais vu le soleil.</div>' : `<p>À 100 km sous la glace, aucune lumière. D'où vient l'énergie ?</p>${[['solaire', '☀️ Des panneaux solaires sur la glace, avec un câble de 100 km'], ['geo', '🌋 La chaleur des cheminées hydrothermales du fond'], ['vent', '🌬️ Des éoliennes sur la surface glacée']].map(([k, t]) => `<button class="btn sf-ch" data-e="${k}">${t}</button>`).join('')}`}</div>` : ''}` + liens([['base-sous-marine', '🌊 Base sous-marine'], ['deep-ocean', '🤿 Deep Ocean Lab'], ['planet-zero', '🪐 Planet Zero']]);
        go(v);
        H.$$('[data-q]', v).forEach(b => b.onclick = () => { q = +b.dataset.q; draw(); });
        H.$$('[data-c]', v).forEach(b => b.onclick = () => {
          const Cq = COQUES.find(c => c[0] === b.dataset.c), besoin = P * 1.5, bonne = COQUES.find(c => c[2] >= besoin);
          if (Cq[2] < besoin) return draw(['faute', `💥 ${Cq[1].slice(3)} : ${Cq[2]} bar, il en faut ${Math.round(besoin)}. La coque se fissure.`]);
          if (Cq !== bonne) return draw(['faute', `Elle tient, mais c'est trop cher : une coque moins coûteuse suffit ici.`]);
          const s2 = Object.assign({ coques: {} }, lire('h51-abyss', {})); s2.coques[Q[0]] = Cq[0]; ecrire('h51-abyss', s2); K$.gagner('ab-' + Q[0], 1); const n = QUART.findIndex(x => !s2.coques[x[0]]); if (n >= 0) q = n; draw(['ok', `✔ ${Q[1]} : coque installée.`]);
        });
        H.$$('[data-e]', v).forEach(b => b.onclick = () => { if (b.dataset.e !== 'geo') return draw(['faute', b.dataset.e === 'solaire' ? 'Jupiter est cinq fois plus loin du Soleil que la Terre : la lumière y est 25 fois plus faible, et le câble serait immense.' : 'Europe n\'a presque pas d\'atmosphère : pas de vent.']); const s2 = Object.assign({ coques: {} }, lire('h51-abyss', {})); s2.energie = 'geo'; ecrire('h51-abyss', s2); earn('cite-abyssale'); K$.gagner('ab-fin', 4); log('Abyss City : la ville est construite'); fin(); draw(['ok', '🌋 Abyss City est allumée.']); });
      };
      draw();
    },
  });

  /* ======================= 26. SKY BRIDGE ======================= */
  const GMt = 3.986e14, RT = 6.371e6, W = 7.2921e-5;
  const gEff = h => GMt / (RT + h * 1000) ** 2 - W * W * (RT + h * 1000);
  const ARRETS = [
    ['iss', '🛰️ Arrêt « altitude de l\'ISS » (400 km)', h => Math.abs(h - 400) < 40, 'Dans l\'ascenseur, à 400 km, flottes-tu comme les astronautes de l\'ISS ?', [['oui', 'Oui, c\'est l\'espace'], ['non', 'Non, je pèse encore presque autant qu\'au sol']], 'non', 'Exact : la gravité y vaut encore 88 % de celle du sol. Les astronautes flottent parce que l\'ISS tombe en permanence autour de la Terre à 7,7 km/s. L\'ascenseur, lui, monte doucement.'],
    ['geo', '🛸 Arrêt « station géostationnaire »', h => Math.abs(h - 35786) < 600, 'Ici, la cabine tourne avec la Terre exactement à la vitesse d\'une orbite. Que ressens-tu ?', [['flotte', 'Je flotte : le poids et la force centrifuge s\'annulent'], ['lourd', 'Je suis écrasé au plafond']], 'flotte', 'Oui : à 35 786 km, un tour par jour, c\'est la vitesse orbitale. Vraie apesanteur.'],
    ['contre', '⚓ Arrêt « contrepoids » (au-delà)', h => h > 60000, 'Au-delà de la station géostationnaire, si tu lâches une clé à molette, que fait-elle ?', [['tombe', 'Elle tombe vers la Terre'], ['part', 'Elle s\'éloigne vers l\'espace']], 'part', 'Elle s\'envole vers l\'extérieur : là-haut, la force centrifuge l\'emporte. C\'est ce contrepoids qui tend le câble, comme une fronde.'],
  ];
  H.view('sky-bridge', {
    title: 'Sky Bridge', icon: 'sky-bridge', sub: 'Un ascenseur spatial jusqu\'à une station orbitale', zone: 'Frontières',
    render(v) {
      let h = 0;
      const draw = msg => {
        const s = Object.assign({ arrets: [] }, lire('h51-skybridge', {})), g = gEff(h), A = ARRETS.find(a => a[2](h) && !s.arrets.includes(a[0])), jours = h / 200 / 24;
        const pos = Math.log10(1 + h) / Math.log10(100001) * 100;
        v.innerHTML = tete('sky-bridge', '🛗 Sky Bridge', 'Un câble de 100 000 km part du toit du hangar et monte jusqu\'au-delà de l\'orbite géostationnaire. Une cabine y grimpe à 200 km/h. Arrête-toi aux trois stations et réponds aux questions des passagers.') + bulle(msg) + `
          <div class="gz-cadre"><div class="card sb-cable"><div class="sb-fil"></div>${[[400, 'ISS'], [35786, 'GEO'], [100000, 'contrepoids']].map(([a, n]) => `<span class="sb-rep" style="top:${4 + (1 - Math.log10(1 + a) / Math.log10(100001)) * 78}%">${n}</span>`).join('')}<div class="sb-cabine" style="top:${4 + (1 - pos / 100) * 78}%">🚡</div><div class="sb-terre">🌍</div></div>
          <div class="card"><h3>📟 Cabine</h3><p>Altitude : <b>${Math.round(h).toLocaleString('fr-FR')} km</b> · temps de montée : <b>${jours < 1 ? Math.round(h / 200) + ' h' : jours.toFixed(1) + ' jours'}</b></p>
            <p>Gravité ressentie : <b>${g >= 0 ? (g / 9.81 * 100).toFixed(1) + ' % du poids au sol' : 'vers le haut ! (' + (g / 9.81 * 100).toFixed(1) + ' %)'}</b></p>
            <label class="ex-param">Altitude cible<input type="range" id="sb-h" min="0" max="1000" value="${Math.round(Math.log10(1 + h) / Math.log10(100001) * 1000)}"></label>
            ${A ? `<div class="card fc-ecran"><b>${A[1]}</b><p>${A[3]}</p>${A[4].map(([k, t]) => `<button class="btn sf-ch" data-r="${k}">${t}</button>`).join('')}</div>` : ''}
            <h3>🚏 Stations</h3>${ARRETS.map(a => `<div class="mf-cmd ${s.arrets.includes(a[0]) ? 'ok' : ''}">${s.arrets.includes(a[0]) ? '✔' : '○'} ${a[1]}</div>`).join('')}</div></div>` + liens([['orbital-51', '🛰️ Orbital 51'], ['moon-forge', '🌕 Moon Forge'], ['ascenseur', '🛗 Ascenseur du hangar']]);
        go(v);
        const sl = H.$('#sb-h', v); sl.onchange = () => { h = Math.round(10 ** (sl.value / 1000 * Math.log10(100001)) - 1); draw(); };
        H.$$('[data-r]', v).forEach(b => b.onclick = () => { if (b.dataset.r !== A[5]) return draw(['faute', '✖ Pas tout à fait. Regarde la gravité ressentie affichée dans la cabine.']); const s2 = Object.assign({ arrets: [] }, lire('h51-skybridge', {})); s2.arrets.push(A[0]); ecrire('h51-skybridge', s2); K$.gagner('sb-' + A[0], 2); if (s2.arrets.length === 3) { earn('ascenseur-spatial'); log('Sky Bridge : trois stations visitées'); fin(); } draw(['ok', '✔ ' + A[6]]); });
      };
      draw();
    },
  });
})();
