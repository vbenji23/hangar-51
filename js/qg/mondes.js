// Mondes impossibles (1/2) : 01. The Impossible Tower, 02. Black Sun, 06. Ocean in the Sky.
(() => {
  const { lire, ecrire, bulle } = H.kit;
  const C = '#7e22ce', tete = H.kit.tete('Mondes impossibles', '🌌', C), K$ = H.kit.caisse('h51-mondes-gains');
  const log = t => H.journal?.log('monde', t), earn = b => H.journal?.earn(b);
  const garde = (v, id) => { const j = {}; v._jeton = j; return () => v._jeton === j && H.current === id; };
  const liens = (v, l) => `<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px">${l.map(([id, t]) => `<button class="btn" data-go="${id}">${t}</button>`).join('')}</div>`;
  const go = v => H.$$('[data-go]', v).forEach(b => b.onclick = () => { location.hash = b.dataset.go; });
  const LISTE = ['sommet-impossible', 'soleil-noir', 'ocean-suspendu', 'penseur-collectif', 'forge-lunaire', 'imprimeur-galactique', 'republique-robot'];
  H.mondes = { gains: () => K$.total() + (H.mondes2?.gains?.() || 0), fin: () => { const b = H.journal?.data?.badges || {}; if (LISTE.every(x => b[x])) earn('mondes-impossibles'); } };

  /* ======================= 01. THE IMPOSSIBLE TOWER ======================= */
  H.view('impossible-tower', {
    title: 'The Impossible Tower', icon: 'impossible-tower', sub: 'Plus grande dedans que dehors', zone: 'Mondes impossibles',
    render(v) {
      const st = () => Object.assign({ etage: 1, pas: [], record: null }, lire('h51-tour', {}));
      const sv = s => ecrire('h51-tour', s);
      const draw = msg => {
        const s = st(), n = s.pas.length, haut = Math.min(100, s.etage / 51 * 100);
        v.innerHTML = tete('impossible-tower', '🗼 The Impossible Tower', 'Vue de dehors, la tour fait trois étages : neuf mètres de haut. Pourtant, à l\'intérieur, les étages n\'en finissent pas. Elle a deux escaliers : l\'escalier normal monte d\'un étage, l\'escalier impossible double le numéro de l\'étage. Le sommet est au 51e. Arriveras-tu en haut avec le moins de marches possible ?') + bulle(msg) + `
          <div class="gz-cadre"><div class="card it-vue"><div class="it-dehors"><b>Dehors</b><div class="it-tour">${'<i></i>'.repeat(3)}</div><small>3 étages · 9 m</small></div><div class="it-dedans"><b>Dedans</b><div class="it-jauge"><i style="height:${haut}%"></i><span style="bottom:${haut}%">${s.etage}</span></div><small>${s.etage} étages · ${s.etage * 3} m</small></div></div>
          <div class="card"><h3>Étage ${s.etage}${s.etage === 51 ? ' — le sommet' : ''}</h3><p>Escaliers empruntés : <b>${n}</b>${s.record ? ` · ton record : ${s.record}` : ''}</p>
            <div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn primary" id="it-p1" ${s.etage >= 51 ? 'disabled' : ''}>🪜 Escalier normal (+1 → ${s.etage + 1})</button><button class="btn primary" id="it-x2" ${s.etage * 2 > 51 || s.etage >= 51 ? 'disabled' : ''}>🌀 Escalier impossible (×2 → ${s.etage * 2})</button></div>
            <p class="it-chemin">${[1, ...s.pas.map(p => p[1])].join(' → ')}</p>
            <button class="btn" id="it-re">↺ Redescendre au rez-de-chaussée</button>
            ${s.record && s.record <= 8 ? `<div class="rc-fin">💡 Le secret de la tour : écris 51 en binaire, <b>110011</b>. Chaque chiffre après le premier, c'est un escalier impossible (×2, on décale d'un cran) ; chaque « 1 » après le premier, c'est un escalier normal en plus (+1). 5 + 3 = 8 escaliers : on ne peut pas faire moins. C'est le même principe que l'exponentiation rapide, utilisée en cryptographie RSA pour calculer d'énormes puissances.</div>` : '<p class="hint">Astuce : il est plus facile de raisonner en partant du sommet et en redescendant.</p>'}</div></div>` + liens(v, [['infinite-corridor', '♾️ The Infinite Corridor'], ['dimension-51', '🌀 Dimension 51'], ['com-cryptees', '🔐 Communications cryptées']]);
        go(v);
        const monte = (f, t) => { const s2 = st(); s2.etage = f(s2.etage); s2.pas.push([t, s2.etage]); if (s2.etage === 51) { const n2 = s2.pas.length; s2.record = Math.min(s2.record || 99, n2); sv(s2); K$.gagner('it-haut', 2); if (n2 <= 8) { earn('sommet-impossible'); K$.gagner('it-opt', 4); log('Impossible Tower : sommet atteint en 8 escaliers'); H.mondes.fin(); return draw(['ok', '🏁 Sommet atteint en 8 escaliers : c\'est le minimum possible.']); } return draw(['faute', `Sommet atteint, mais en ${n2} escaliers. On peut le faire en 8.`]); } sv(s2); draw(); };
        const p = H.$('#it-p1', v), x = H.$('#it-x2', v); p.onclick = () => monte(e => e + 1, '+1'); x.onclick = () => monte(e => e * 2, '×2');
        H.$('#it-re', v).onclick = () => { const s2 = st(); s2.etage = 1; s2.pas = []; sv(s2); draw(); };
      };
      draw();
    },
  });

  /* ======================= 02. BLACK SUN ======================= */
  H.view('black-sun', {
    title: 'Black Sun', icon: 'black-sun', sub: 'Un mini-univers autour d\'un soleil noir', zone: 'Mondes impossibles',
    render(v) {
      const ok = garde(v, 'black-sun'); const GM = 4000, RS = 14, LIM = 300;
      let planetes = [], r = 90, f = 1, t = 0, fini = false, raf = 0;
      v.innerHTML = tete('black-sun', '🕳️ Black Sun', 'Au centre de ce mini-univers, un soleil noir artificiel : un trou noir qui n\'émet aucune lumière. Lance des planètes autour de lui. Trop lentes, elles tombent dans l\'horizon des événements. Trop rapides, elles s\'échappent. Mets trois planètes en orbite stable en même temps.') + `
        <div class="bulle-zone"></div><div class="gz-cadre"><div class="card bs-scene"><canvas id="bs-c" width="640" height="640"></canvas></div>
        <div class="card"><h3>🚀 Lancer une planète</h3><label class="ex-param">Distance : <b id="bs-rl">${r}</b> unités<input type="range" id="bs-r" min="30" max="200" value="${r}"></label>
          <label class="ex-param">Vitesse : <b id="bs-fl">100 %</b> de la vitesse circulaire<input type="range" id="bs-f" min="40" max="160" value="100"></label>
          <p class="hint" id="bs-info"></p><div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn primary" id="bs-go">🚀 Lancer</button><button class="btn" id="bs-vide">↺ Vider l'univers</button></div>
          <div id="bs-etat"></div>
          <p class="hint">À 100 %, l'orbite est un cercle. Au-delà de √2 ≈ 141 %, c'est la vitesse de libération : la planète s'en va pour toujours. Près de l'horizon, le temps ralentit : une horloge posée là tourne moins vite qu'une horloge lointaine.</p></div></div>` + liens(v, [['gravity-zero', '🪐 Gravity Zero'], ['universe-forge', '🌌 Universe Forge'], ['planetarium', '🔭 Planétarium']]);
      go(v);
      const cv = H.$('#bs-c', v), cx = cv.getContext('2d'), W = 640, M = W / 2;
      const info = () => { const vc = Math.sqrt(GM / r), dil = Math.sqrt(Math.max(0, 1 - RS / r)); H.$('#bs-info', v).innerHTML = `Vitesse circulaire à cette distance : <b>${vc.toFixed(1)}</b> · une seconde là-bas = <b>${dil.toFixed(2)}</b> seconde ici`; };
      H.$('#bs-r', v).oninput = e => { r = +e.target.value; H.$('#bs-rl', v).textContent = r; info(); };
      H.$('#bs-f', v).oninput = e => { f = e.target.value / 100; H.$('#bs-fl', v).textContent = e.target.value + ' %'; };
      info();
      const COUL = ['#38bdf8', '#f472b6', '#a3e635', '#facc15', '#fb923c', '#c084fc'];
      H.$('#bs-go', v).onclick = () => { if (planetes.filter(p => p.vie).length >= 6) return; const a = Math.random() * Math.PI * 2, vc = Math.sqrt(GM / r) * f; planetes.push({ x: Math.cos(a) * r, y: Math.sin(a) * r, vx: -Math.sin(a) * vc, vy: Math.cos(a) * vc, vie: true, age: 0, trace: [], c: COUL[planetes.length % 6] }); };
      H.$('#bs-vide', v).onclick = () => { planetes = []; };
      const etat = () => { const st = planetes.filter(p => p.vie && p.tours >= 1), enCours = planetes.filter(p => p.vie && !(p.tours >= 1)).length; H.$('#bs-etat', v).innerHTML = `<p>Planètes en orbite stable (au moins un tour complet) : <b>${st.length} / 3</b> · premier tour en cours : ${enCours} · tombées : ${planetes.filter(p => p.fin === 'trou').length} · échappées : ${planetes.filter(p => p.fin === 'fuite').length}</p>`;
        if (st.length >= 3 && !fini) { fini = true; earn('soleil-noir'); K$.gagner('bs', 4); log('Black Sun : trois planètes en orbite'); H.mondes.fin(); const z = H.$('.bulle-zone', v); z.innerHTML = bulle(['ok', '🪐 Trois mondes tournent autour du soleil noir. Ce mini-univers est stable.']); } };
      const pas = () => { for (const p of planetes) { if (!p.vie) continue; const a0 = Math.atan2(p.y, p.x); for (let k = 0; k < 12; k++) { const d2 = p.x * p.x + p.y * p.y, d = Math.sqrt(d2), a = GM / d2; p.vx -= a * p.x / d * .02; p.vy -= a * p.y / d * .02; p.x += p.vx * .02; p.y += p.vy * .02; } p.age++; let da = Math.atan2(p.y, p.x) - a0; if (da > Math.PI) da -= 2 * Math.PI; if (da < -Math.PI) da += 2 * Math.PI; p.tours = (p.tours || 0) + Math.abs(da) / (2 * Math.PI); const d = Math.hypot(p.x, p.y); if (p.age % 3 === 0) { p.trace.push([p.x, p.y]); if (p.trace.length > 260) p.trace.shift(); } if (d < RS) { p.vie = false; p.fin = 'trou'; } else if (d > LIM) { p.vie = false; p.fin = 'fuite'; } } };
      const dessine = () => {
        cx.fillStyle = '#05010d'; cx.fillRect(0, 0, W, W); const r0 = rngEtoiles(); cx.fillStyle = '#fff'; r0.forEach(([x, y, s]) => { cx.globalAlpha = s; cx.fillRect(x, y, 1.5, 1.5); }); cx.globalAlpha = 1;
        const g = cx.createRadialGradient(M, M, RS, M, M, RS * 4); g.addColorStop(0, 'rgba(251,146,60,.9)'); g.addColorStop(.4, 'rgba(192,38,211,.35)'); g.addColorStop(1, 'rgba(0,0,0,0)'); cx.fillStyle = g; cx.beginPath(); cx.arc(M, M, RS * 4, 0, 7); cx.fill();
        cx.fillStyle = '#000'; cx.beginPath(); cx.arc(M, M, RS, 0, 7); cx.fill(); cx.strokeStyle = 'rgba(255,255,255,.15)'; cx.setLineDash([4, 6]); cx.beginPath(); cx.arc(M, M, r, 0, 7); cx.stroke(); cx.setLineDash([]);
        for (const p of planetes) { if (!p.vie && p.fin) continue; cx.strokeStyle = p.c; cx.globalAlpha = .45; cx.beginPath(); p.trace.forEach(([x, y], i) => i ? cx.lineTo(M + x, M + y) : cx.moveTo(M + x, M + y)); cx.stroke(); cx.globalAlpha = 1; cx.fillStyle = p.c; cx.beginPath(); cx.arc(M + p.x, M + p.y, 6, 0, 7); cx.fill(); }
      };
      let etoiles = null; const rngEtoiles = () => etoiles || (etoiles = Array.from({ length: 160 }, (_, i) => { const q = H.kit.rng('bs' + i); return [q() * W, q() * W, .2 + q() * .7]; }));
      let n = 0; const boucle = () => { if (!ok()) return cancelAnimationFrame(raf); pas(); dessine(); if (++n % 20 === 0) etat(); raf = requestAnimationFrame(boucle); }; boucle();
    },
  });

  /* ======================= 06. OCEAN IN THE SKY ======================= */
  const QUARTIERS = [['🌾', 'Les jardins', 30], ['🏙️', 'La ville haute', 40], ['🏭', 'Les ateliers', 20]];
  H.view('ocean-sky', {
    title: 'Ocean in the Sky', icon: 'ocean-sky', sub: 'Un océan flottant au-dessus d\'une ville', zone: 'Mondes impossibles',
    render(v) {
      const neuf = () => ({ jour: 1, niveau: 60, retour: 0, vannes: [30, 40, 20], champ: 70, histo: [], perdu: 0, fini: 0 });
      const st = () => Object.assign(neuf(), lire('h51-ocean', {})); const sv = s => ecrire('h51-ocean', s);
      const draw = msg => {
        const s = st(), pluie = s.vannes.reduce((a, b) => a + b, 0) / 10, besoinChamp = Math.round(s.niveau * 1.1);
        v.innerHTML = tete('ocean-sky', '🌊 Ocean in the Sky', 'Au-dessus d\'une ville artificielle flotte un océan entier, tenu par un champ antigravité. Chaque jour, tu ouvres des vannes pour faire pleuvoir sur trois quartiers. L\'essentiel de cette eau s\'évapore et remonte le lendemain. Garde l\'océan entre 40 et 80 %, nourris les trois quartiers, et règle le champ : plus l\'océan est lourd, plus il faut d\'énergie pour le porter. Tiens 7 jours.') + bulle(msg) + `
          <div class="card os-scene"><div class="os-ciel"><div class="os-mer" style="height:${s.niveau}%"></div><span>${s.niveau.toFixed(0)} %</span><div class="os-champ" style="opacity:${s.champ / 100}"></div></div><div class="os-pluie">${QUARTIERS.map((q, i) => `<i style="opacity:${Math.min(1, s.vannes[i] / 50)}"></i>`).join('')}</div><div class="os-ville">${QUARTIERS.map(q => `<span>${q[0]}</span>`).join('')}</div></div>
          ${s.fini ? `<div class="card rc-fin">✔ Sept jours sans pénurie ni effondrement. Le cycle de l'eau du ciel est stable : ce qui tombe finit par remonter, et rien ne se perd. <button class="btn" id="os-re">↺ Rejouer</button></div>` : s.perdu ? `<div class="card rc-fin"><b class="rc-rouge">✖ ${s.perdu}</b> <button class="btn primary" id="os-re">↺ Recommencer</button></div>` : `
          <div class="card"><h3>☀️ Jour ${s.jour} / 7</h3><p>Eau qui remonte par évaporation aujourd'hui : <b>+${s.retour.toFixed(1)} %</b> · énergie minimale du champ pour porter l'océan : <b>${besoinChamp} %</b></p>
            ${QUARTIERS.map(([e, n, b], i) => `<label class="ex-param">${e} ${n} (besoin : ${b}) : <b>${s.vannes[i]}</b><input type="range" data-v="${i}" min="0" max="80" step="5" value="${s.vannes[i]}"></label>`).join('')}
            <label class="ex-param">🧲 Champ antigravité : <b>${s.champ} %</b><input type="range" id="os-c" min="30" max="100" step="5" value="${s.champ}"></label>
            <p class="hint">Pluie totale prévue : −${pluie.toFixed(1)} % d'océan. Le lendemain, 80 % de cette pluie remonte en vapeur, et les nuages apportent 2 % de plus. Chaque point d'énergie au-delà du nécessaire est gaspillé.</p>
            <button class="btn primary" id="os-jour">⏭️ Passer la journée</button></div>`}
          ${s.histo.length ? `<div class="card"><h3>📈 Journal de bord</h3><table class="tw-table"><tr><th>Jour</th><th>Océan</th><th>Pluie</th><th>Énergie gaspillée</th></tr>${s.histo.map(h => `<tr><td>${h[0]}</td><td>${h[1]} %</td><td>${h[2]}</td><td>${h[3]}</td></tr>`).join('')}</table></div>` : ''}` + liens(v, [['climat', '🌍 Simulation climatique'], ['meteo', '🌦️ Station météo'], ['gravity-zero', '🪐 Gravity Zero']]);
        go(v);
        H.$$('[data-v]', v).forEach(i => { i.oninput = () => { i.previousElementSibling.textContent = i.value; }; i.onchange = () => { const s2 = st(); s2.vannes[+i.dataset.v] = +i.value; sv(s2); draw(); }; });
        const c = H.$('#os-c', v); if (c) { c.oninput = () => { c.previousElementSibling.textContent = c.value + ' %'; }; c.onchange = () => { const s2 = st(); s2.champ = +c.value; sv(s2); draw(); }; }
        const re = H.$('#os-re', v); if (re) re.onclick = () => { sv(neuf()); draw(); };
        const j = H.$('#os-jour', v); if (j) j.onclick = () => {
          const s2 = st(), pl = s2.vannes.reduce((a, b) => a + b, 0) / 10, besoin = Math.round(s2.niveau * 1.1);
          if (s2.champ < besoin) { s2.perdu = `Jour ${s2.jour} : le champ (${s2.champ} %) ne pouvait pas porter un océan aussi lourd (il fallait ${besoin} %). Une vague s'est abattue sur la ville.`; sv(s2); return draw(); }
          const manque = QUARTIERS.filter((q, i) => s2.vannes[i] < q[2]).map(q => q[1]);
          if (manque.length) { s2.perdu = `Jour ${s2.jour} : pénurie d'eau pour ${manque.join(', ')}.`; sv(s2); return draw(); }
          s2.niveau = +(s2.niveau - pl + s2.retour).toFixed(1); s2.histo.push([s2.jour, s2.niveau, '−' + pl.toFixed(1) + ' %', s2.champ - besoin]); s2.retour = pl * .8 + 2;
          if (s2.niveau < 40 || s2.niveau > 80) { s2.perdu = `Jour ${s2.jour} : l'océan est à ${s2.niveau} %, hors de la zone sûre (40 à 80 %).`; sv(s2); return draw(); }
          if (s2.histo.reduce((a, h) => a + h[3], 0) > 60) { s2.perdu = `Jour ${s2.jour} : trop d'énergie gaspillée dans le champ (plus de 60 points). La centrale a coupé l'alimentation.`; sv(s2); return draw(); }
          if (s2.jour >= 7) { s2.fini = Date.now(); sv(s2); earn('ocean-suspendu'); K$.gagner('os', 5); log('Ocean in the Sky : 7 jours tenus'); H.mondes.fin(); return draw(['ok', '🌊 Sept jours tenus.']); }
          s2.jour++; sv(s2); draw(['ok', `Jour ${s2.jour - 1} terminé : l'océan est à ${s2.niveau} %.`]);
        };
      };
      draw();
    },
  });
})();
