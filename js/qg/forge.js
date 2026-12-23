// Intelligences (5/6) : 17. Universe Forge, 18. Matter Printer.
(() => {
  const { lire, ecrire, bulle, rng, esc } = H.kit;
  const C = '#4f46e5', tete = H.kit.tete('Intelligences', '🧠', C), K$ = H.kit.caisse('h51-forge-gains');
  const log = t => H.journal?.log('ia', t), earn = b => H.journal?.earn(b);
  const go = v => H.$$('[data-go]', v).forEach(b => b.onclick = () => { location.hash = b.dataset.go; });
  const garde = (v, id) => { const j = {}; v._jeton = j; return () => v._jeton === j && H.current === id; };
  const liens = l => `<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px">${l.map(([id, t]) => `<button class="btn" data-go="${id}">${t}</button>`).join('')}</div>`;
  const avant = H.intel?.gains || (() => 0), fin = H.intel?.fin || (() => {});
  H.intel = { gains: () => avant() + K$.total(), fin };
  H.forge = { fin: () => { const b = H.journal?.data?.badges || {}; if (['forge-univers', 'premiere-impression', 'portail-stable', 'realite-construite'].every(x => b[x])) earn('forgeron-du-reel'); } };

  /* ======================= 17. UNIVERSE FORGE ======================= */
  const LOIS = [['aucune', 'Aucune loi spéciale'], ['jour', 'Jour éternel (il ne fait jamais nuit)'], ['montagnes', 'Les montagnes poussent avec le temps'], ['lumiere', 'La vie naît dans les rayons de lumière'], ['chaos', 'Le chaos : les catastrophes sont fréquentes']];
  const GW = 72, GH = 40;
  const SYL = ['ae', 'lor', 'vex', 'ith', 'mon', 'zar', 'ul', 'ka', 'ra', 'tel', 'ion', 'py'];
  H.view('universe-forge', {
    title: 'Universe Forge', icon: 'universe-forge', sub: 'Fabriquer des mini-univers avec leurs propres règles', zone: 'Intelligences',
    render(v) {
      const ok = garde(v, 'universe-forge');
      const cat = () => { const c = lire('h51-univers', { liste: [] }); return c.liste || []; };
      let R = { grav: 1, soleils: 1, vitesse: 2, vie: 22, loi: 'aucune' }, U = null, raf = 0;
      const nouveau = () => {
        const graine = Date.now() + '', r = rng('uf' + graine), nom = (SYL[Math.floor(r() * 12)] + SYL[Math.floor(r() * 12)] + SYL[Math.floor(r() * 12)]).replace(/^./, c => c.toUpperCase());
        const haut = []; for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) haut.push((Math.sin(x / 7 + r() * .2) + Math.cos(y / 5) + Math.sin((x + y) / 11)) / 3 * .5 + .5 + (r() - .5) * .08);
        const vie = new Uint8Array(GW * GH); for (let i = 0; i < vie.length; i++) vie[i] = r() < R.vie / 100 ? 1 : 0;
        U = { nom, graine, r, haut, vie, t: 0, pop: [], froid: 0, pic: 0, evts: [], teinte: Math.floor(r() * 360), fini: false };
      };
      const temp = () => -25 + R.soleils * 38 + (R.loi === 'jour' ? 15 : 0) - (U.froid > 0 ? 30 : 0);
      const pas = () => {
        const T = temp(), n = new Uint8Array(GW * GH), r = U.r, dur = R.grav > 2 ? .55 : R.grav < .5 ? 1 : .85, chaud = T > 45, froid = T < -5;
        const mont = R.loi === 'montagnes' ? Math.min(.35, U.t / 2500) : 0;
        for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
          let k = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (dx || dy) k += U.vie[((y + dy + GH) % GH) * GW + (x + dx + GW) % GW];
          const i = y * GW + x, h = U.haut[i] + mont, vivable = h < .88 && !(froid && h > .6);
          if (U.vie[i]) n[i] = vivable && (k === 2 || k === 3) && !(chaud && r() < .08) && !(froid && r() < .02) ? 1 : 0;
          else n[i] = vivable && (k === 3 || (R.grav < .5 && k === 6)) && r() < dur ? 1 : 0;
          if (R.loi === 'lumiere' && !n[i] && vivable && (x + U.t) % 17 === 0 && r() < .05) n[i] = 1;
        }
        U.vie = n; U.t++; if (U.froid > 0) U.froid--;
        const evt = (R.loi === 'chaos' ? .02 : .004) * (R.grav > 2 ? 1.5 : 1);
        if (r() < evt) { const cx = Math.floor(r() * GW), cy = Math.floor(r() * GH), rr = 3 + Math.floor(r() * 5); for (let y = -rr; y <= rr; y++) for (let x = -rr; x <= rr; x++) if (x * x + y * y <= rr * rr) U.vie[((cy + y + GH) % GH) * GW + (cx + x + GW) % GW] = 0; U.evts.unshift([U.t, '☄️ Une météorite frappe la surface.']); }
        if (r() < evt * .25 && !U.froid) { U.froid = 60; U.evts.unshift([U.t, '❄️ Une ère glaciaire commence.']); }
        if (r() < .004) { const cx = Math.floor(r() * GW), cy = Math.floor(r() * GH); for (let k = 0; k < 40; k++) U.vie[((cy + Math.floor((r() - .5) * 8) + GH) % GH) * GW + (cx + Math.floor((r() - .5) * 8) + GW) % GW] = 1; U.evts.unshift([U.t, '🌱 Une floraison soudaine.']); }
        const p = U.vie.reduce((a, b) => a + b, 0); U.pop.push(p); if (U.pop.length > 300) U.pop.shift(); U.pic = Math.max(U.pic, p); U.evts = U.evts.slice(0, 8);
        if (!p && !U.fini) { U.fini = true; U.evts.unshift([U.t, '💀 Toute vie a disparu.']); sauver(); }
        if (U.t === 300 && p > 20) { earn('univers-stable'); U.evts.unshift([U.t, '✨ La vie tient depuis 300 cycles : univers stable.']); sauver(); }
      };
      const sauver = () => { const c = lire('h51-univers', { liste: [] }), L = (c.liste || []).filter(u => u.graine !== U.graine); L.unshift({ nom: U.nom, graine: U.graine, regles: { ...R }, age: U.t, pic: U.pic, mort: U.fini }); c.liste = L.slice(0, 20); ecrire('h51-univers', c); if (c.liste.length >= 5) earn('cinq-univers'); };
      const peindre = () => {
        const cv = H.$('#uf-cv', v); if (!cv || !U) return; const x = cv.getContext('2d'), s = cv.width / GW, T = temp(), mont = R.loi === 'montagnes' ? Math.min(.35, U.t / 2500) : 0, nuit = R.loi !== 'jour' && Math.sin(U.t / 40) < -.4;
        for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) { const h = U.haut[j * GW + i] + mont, k = j * GW + i;
          let c = h < .3 ? `hsl(${(U.teinte + 200) % 360} 55% ${20 + h * 50}%)` : h > .88 ? `hsl(${U.teinte} 10% ${70 + (h - .88) * 100}%)` : T < -5 ? `hsl(200 20% ${70 + h * 15}%)` : T > 45 ? `hsl(30 60% ${30 + h * 30}%)` : `hsl(${(U.teinte + 90) % 360} 35% ${18 + h * 30}%)`;
          x.fillStyle = c; x.fillRect(i * s, j * s, s + .5, s + .5);
          if (U.vie[k]) { x.fillStyle = `hsl(${U.teinte} 90% 65%)`; x.fillRect(i * s + s * .15, j * s + s * .15, s * .7, s * .7); } }
        if (nuit) { x.fillStyle = 'rgba(2,6,23,.45)'; x.fillRect(0, 0, cv.width, cv.height); }
        if (R.loi === 'lumiere') { x.fillStyle = 'rgba(253,224,71,.12)'; for (let i = 0; i < GW; i++) if ((i + U.t) % 17 === 0) x.fillRect(i * s, 0, s, cv.height); }
        const g = H.$('#uf-g', v); if (g) { const gx = g.getContext('2d'), m = Math.max(10, ...U.pop); gx.clearRect(0, 0, g.width, g.height); gx.strokeStyle = `hsl(${U.teinte} 90% 60%)`; gx.lineWidth = 2; gx.beginPath(); U.pop.forEach((p, k) => { const xx = k / 299 * g.width, yy = g.height - p / m * (g.height - 6) - 3; k ? gx.lineTo(xx, yy) : gx.moveTo(xx, yy); }); gx.stroke(); }
        const st = H.$('#uf-st', v); if (st) st.innerHTML = `<b>🪐 ${esc(U.nom)}</b> · cycle <b>${U.t}</b> · vie <b>${U.pop[U.pop.length - 1] || 0}</b> (record ${U.pic}) · 🌡️ ${Math.round(T)} °C${U.froid ? ' ❄️' : ''}${nuit ? ' 🌙' : ''}`;
        const ev = H.$('#uf-ev', v); if (ev) ev.innerHTML = U.evts.map(([t, e]) => `<li><small>cycle ${t}</small> ${e}</li>`).join('') || '<li class="hint">Rien encore.</li>';
      };
      const boucle = () => { if (!ok()) return; if (U && !U.fini) for (let k = 0; k < R.vitesse; k++) pas(); peindre(); raf = requestAnimationFrame(() => setTimeout(boucle, 60)); };
      const draw = msg => {
        const C2 = cat();
        v.innerHTML = tete('universe-forge', '🪐 Universe Forge', 'Ici, tu fabriques des mini-univers. Choisis leurs lois : gravité, nombre de soleils, vitesse du temps, abondance de la vie… et une loi spéciale qui n\'existe pas chez nous. Puis regarde ce que ton univers devient.') + bulle(msg) + `
          <div class="gz-cadre"><div><canvas id="uf-cv" width="864" height="480" class="d5-cv"></canvas><p class="hint" id="uf-st">Règle les lois, puis allume ton univers.</p><canvas id="uf-g" width="864" height="70" class="uf-g"></canvas></div>
          <div class="card"><h3>⚙️ Les lois de ton univers</h3>
            ${[['grav', 'Gravité', .2, 3, .1, 'g'], ['soleils', 'Soleils', 0, 3, 1, ''], ['vitesse', 'Vitesse du temps', 1, 6, 1, '×'], ['vie', 'Vie au départ', 0, 45, 1, '%']].map(([k, n, a, b, p, u]) => `<label class="ex-param">${n} : <b id="uf-${k}">${R[k]}${u}</b><input type="range" data-r="${k}" min="${a}" max="${b}" step="${p}" value="${R[k]}"></label>`).join('')}
            <label class="ex-param">Loi spéciale<select id="uf-loi" class="cc-in">${LOIS.map(([k, t]) => `<option value="${k}" ${R.loi === k ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
            <button class="btn primary" id="uf-go">✨ Allumer un nouvel univers</button>
            <h3 style="margin-top:12px">📜 Événements</h3><ul class="uf-ev" id="uf-ev"></ul></div></div>
          <div class="card"><h3>📚 Univers forgés (${C2.length})</h3>${C2.length ? `<div class="d5-cat">${C2.map(u => `<div class="d5-monde"><b>🪐 ${esc(u.nom)}</b><small>${u.age} cycles · record ${u.pic} · ${u.mort ? '💀 éteint' : '🌱 vivant'} · ${u.regles.soleils} soleil(s), ${u.regles.grav} g, ${LOIS.find(l => l[0] === u.regles.loi)[1].toLowerCase()}</small></div>`).join('')}</div>` : '<p class="hint">Aucun univers pour l\'instant.</p>'}<p class="hint">Astuce : trop de soleils, la vie brûle ; aucun, elle gèle. Une gravité forte la rend fragile. Vise 300 cycles avec de la vie.</p></div>` + liens([['dimension-51', '🌌 Dimension 51'], ['atlas-worldbuilder', '🌍 Atlas Worldbuilder'], ['reality-engine', '🧪 Reality Engine']]);
        go(v);
        H.$$('[data-r]', v).forEach(i => i.oninput = () => { R[i.dataset.r] = +i.value; H.$('#uf-' + i.dataset.r, v).textContent = i.value + ({ grav: 'g', vitesse: '×', vie: '%' }[i.dataset.r] || ''); });
        H.$('#uf-loi', v).onchange = e => { R.loi = e.target.value; };
        H.$('#uf-go', v).onclick = () => { if (U && !U.fini && U.t > 10) sauver(); nouveau(); log(`Universe Forge : univers « ${U.nom} » allumé`); earn('forge-univers'); K$.gagner('uf-' + Math.min(cat().length, 6), 2); fin(); H.forge.fin(); const ev = H.$('#uf-ev', v); if (ev) ev.innerHTML = ''; };
      };
      draw(); cancelAnimationFrame(raf); boucle();
    },
  });

  /* ======================= 18. MATTER PRINTER ======================= */
  const PROPS = [['res', 'Résistance'], ['leg', 'Légèreté'], ['cond', 'Conductivité'], ['trans', 'Transparence'], ['flex', 'Souplesse']];
  const MAT = [['lumium', 'Lumium', '#fde047', [30, 70, 80, 60, 20], 'un métal qui brille tout seul'], ['ferrogel', 'Ferrogel', '#64748b', [85, 20, 60, 0, 40], 'du fer qui a la texture d\'un gel'], ['vitrene', 'Vitrène', '#a5f3fc', [40, 50, 5, 95, 10], 'un verre presque invisible'], ['aerobois', 'Aérobois', '#d6b48a', [35, 95, 5, 5, 60], 'un bois plus léger que l\'air'], ['plasmarbre', 'Plasmarbre', '#e2e8f0', [95, 10, 20, 20, 5], 'un marbre de plasma figé'], ['cryolithe', 'Cryolithe', '#60a5fa', [60, 40, 95, 40, 15], 'un cristal glacé qui conduit tout'], ['soieflex', 'Soieflex', '#f0abfc', [50, 80, 10, 30, 95], 'une soie qui ne se déchire jamais'], ['neoplomb', 'Néoplomb', '#334155', [70, 5, 40, 0, 30], 'un plomb lourd et sombre']];
  const PLANS = [
    ['drone', '🛸', 'Drone de livraison', { leg: 70, res: 45, cond: 40 }, 'M50 40 h100 v14 h-100z M20 32 h50 v6 h-50z M130 32 h50 v6 h-50z M90 54 h20 v20 h-20z'],
    ['bouclier', '🛡️', 'Bouclier à visière', { res: 70, trans: 45 }, 'M100 10 L170 30 L160 110 L100 150 L40 110 L30 30 Z'],
    ['lampe', '💡', 'Lampe sans fil', { trans: 64, cond: 64 }, 'M100 15 a45 45 0 0 1 30 80 v20 h-60 v-20 a45 45 0 0 1 30 -80z M75 120 h50 v15 h-50z'],
    ['pont', '🌉', 'Pont suspendu', { res: 65, flex: 55 }, 'M10 110 h180 v10 h-180z M40 30 v80 h8 v-80z M152 30 v80 h8 v-80z M44 30 Q100 100 156 30 l0 6 Q100 108 44 36z'],
    ['cle', '🗝️', 'Clé passe-partout', { res: 72, cond: 72 }, 'M40 70 a28 28 0 1 1 0 1z M68 64 h110 v12 h-12 v16 h-12 v-16 h-14 v12 h-12 v-12 h-60z'],
    ['aile', '🪽', 'Aile de planeur', { leg: 84, flex: 72 }, 'M10 90 Q100 0 190 40 Q120 60 10 100 Z'],
  ];
  const melange = q => { const t = Object.values(q).reduce((a, b) => a + b, 0) || 1; return PROPS.map((_, i) => Math.round(MAT.reduce((a, m) => a + m[3][i] * (q[m[0]] || 0), 0) / t)); };
  const couleur = q => { const t = Object.values(q).reduce((a, b) => a + b, 0) || 1; const rgb = [0, 0, 0]; MAT.forEach(m => { const w = (q[m[0]] || 0) / t, h = m[2].slice(1); [0, 2, 4].forEach((k, j) => { rgb[j] += parseInt(h.slice(k, k + 2), 16) * w; }); }); return `rgb(${rgb.map(Math.round).join(',')})`; };
  H.view('matter-printer', {
    title: 'Matter Printer', icon: 'matter-printer', sub: 'Imprimer des objets avec des matériaux imaginaires', zone: 'Intelligences',
    render(v) {
      const st = () => Object.assign({ imprimes: {} }, lire('h51-printer', {}));
      let plan = PLANS[0], q = {}, impression = null;
      const draw = msg => {
        const s = st(), pr = melange(q), nb = Object.values(q).filter(Boolean).length, tot = Object.values(q).reduce((a, b) => a + b, 0);
        const manques = Object.entries(plan[3]).filter(([p, m]) => pr[PROPS.findIndex(x => x[0] === p)] < m);
        v.innerHTML = tete('matter-printer', '🖨️ Matter Printer', 'Une imprimante à matière. Choisis un plan, puis mélange jusqu\'à trois matériaux imaginaires. Leurs propriétés se combinent : si le mélange atteint ce que demande le plan, l\'objet s\'imprime parfaitement. Sinon… il sort fragile, ou se fissure.') + bulle(msg) + `
          <div class="seg" style="flex-wrap:wrap">${PLANS.map(p => `<button data-p="${p[0]}" class="${p === plan ? 'on' : ''}">${p[1]} ${p[2]} ${s.imprimes[p[0]] ? (s.imprimes[p[0]] >= 100 ? '★' : '☆') : ''}</button>`).join('')}</div>
          <div class="gz-cadre"><div class="card mp-plateau"><svg viewBox="0 0 200 160" class="mp-svg"><defs><clipPath id="mp-clip"><rect id="mp-rect" x="0" y="0" width="200" height="160" style="transform:translateY(${impression ? 0 : 160}px)"/></clipPath><pattern id="mp-grille" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M8 0H0V8" fill="none" stroke="rgba(99,102,241,.25)"/></pattern></defs><rect width="200" height="160" fill="url(#mp-grille)"/><path d="${plan[4]}" fill="none" stroke="rgba(99,102,241,.6)" stroke-dasharray="3 3" fill-rule="evenodd"/><path d="${plan[4]}" fill="${impression ? impression.coul : '#888'}" clip-path="url(#mp-clip)" class="${impression && impression.score < 100 ? 'mp-fissure' : ''}" fill-rule="evenodd"/></svg>
            ${impression ? `<div class="mp-res ${impression.score >= 100 ? 'ok' : ''}"><b>${impression.score >= 100 ? '✔ Impression parfaite' : impression.score >= 70 ? '⚠️ Objet fragile' : '✖ L\'objet se fissure'}</b> · qualité ${impression.score} %</div>` : '<p class="hint">Le plan est en pointillés. La buse attend.</p>'}</div>
          <div class="card"><h3>${plan[1]} Ce que demande le plan</h3><table class="rc-tab"><tr><th>Propriété</th><th>Demandé</th><th>Ton mélange</th></tr>${PROPS.map(([k, n], i) => `<tr class="${plan[3][k] ? (pr[i] >= plan[3][k] ? 'mp-ok' : 'mp-ko') : ''}"><td>${n}</td><td>${plan[3][k] ? '≥ ' + plan[3][k] : '—'}</td><td><div class="mp-barre"><i style="width:${pr[i]}%"></i>${plan[3][k] ? `<em style="left:${plan[3][k]}%"></em>` : ''}</div> ${tot ? pr[i] : '–'}</td></tr>`).join('')}</table>
            <button class="btn primary" id="mp-go" ${tot ? '' : 'disabled'}>🖨️ Imprimer</button> <button class="btn" id="mp-vide">🧹 Vider</button></div></div>
          <div class="card"><h3>🧪 Matériaux (jusqu'à trois · ${nb} / 3)</h3><div class="mp-mats">${MAT.map(m => `<div class="mp-mat ${q[m[0]] ? 'on' : ''}" style="--mc:${m[2]}"><b><i></i>${m[1]}</b><small>${m[4]}</small><small class="mp-props">${PROPS.map(([, n], i) => `${n.slice(0, 4)}. ${m[3][i]}`).join(' · ')}</small><input type="range" data-m="${m[0]}" min="0" max="10" value="${q[m[0]] || 0}" ${!q[m[0]] && nb >= 3 ? 'disabled' : ''}> <span>${q[m[0]] ? Math.round(q[m[0]] / tot * 100) + ' %' : ''}</span></div>`).join('')}</div></div>
          <div class="card"><h3>📦 Objets imprimés</h3><p>${PLANS.map(p => `${p[1]} ${s.imprimes[p[0]] ? `${s.imprimes[p[0]]} %` : '—'}`).join(' · ')}</p></div>` + liens([['matter-lab', '🧪 Matter Lab'], ['prototype-registry', '🗂️ Prototype Registry'], ['universe-forge', '🪐 Universe Forge']]);
        go(v);
        H.$$('[data-p]', v).forEach(b => b.onclick = () => { plan = PLANS.find(p => p[0] === b.dataset.p); impression = null; draw(); });
        H.$$('[data-m]', v).forEach(r => r.onchange = () => { q[r.dataset.m] = +r.value; if (!q[r.dataset.m]) delete q[r.dataset.m]; impression = null; draw(); });
        H.$('#mp-vide', v).onclick = () => { q = {}; impression = null; draw(); };
        const g = H.$('#mp-go', v); if (g) g.onclick = () => {
          const score = Math.max(0, Math.round(100 - Object.entries(plan[3]).reduce((a, [p, m]) => a + Math.max(0, m - pr[PROPS.findIndex(x => x[0] === p)]) * 2, 0)));
          impression = { score, coul: couleur(q) }; draw(); requestAnimationFrame(() => requestAnimationFrame(() => { const r = H.$('#mp-rect', v); if (r) { r.style.transition = 'none'; r.style.transform = 'translateY(160px)'; r.getBoundingClientRect(); requestAnimationFrame(() => { r.style.transition = 'transform 2.2s linear'; r.style.transform = 'translateY(0)'; }); } }));
          const s2 = st(); s2.imprimes[plan[0]] = Math.max(s2.imprimes[plan[0]] || 0, score); ecrire('h51-printer', s2); K$.gagner(`mp-${plan[0]}-${score >= 100 ? 'p' : 'i'}`, score >= 100 ? 3 : 1);
          log(`Matter Printer : ${plan[2]} imprimé (${score} %)`); earn('premiere-impression'); if (PLANS.every(p => s2.imprimes[p[0]] >= 100)) earn('imprimeur-parfait'); fin(); H.forge.fin();
          if (manques.length) H.toast?.(`🖨️ Il manque : ${manques.map(([p]) => PROPS.find(x => x[0] === p)[1].toLowerCase()).join(', ')}.`);
        };
      };
      draw();
    },
  });
})();
