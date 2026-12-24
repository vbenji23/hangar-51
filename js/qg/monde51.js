// Monde vivant (1/2) : 25. Hangar Pulse, 26. The Autonomous City, 27. The Secret Society.
(() => {
  const { lire, ecrire, bulle, esc, hash } = H.kit;
  const hh = x => Math.abs(hash(x));
  const C = '#e11d48', tete = H.kit.tete('Monde vivant', '💓', C), K$ = H.kit.caisse('h51-mvivant-gains');
  const log = t => H.journal?.log('vivant', t), earn = b => H.journal?.earn(b);
  const go = v => H.$$('[data-go]', v).forEach(b => b.onclick = () => { location.hash = b.dataset.go; });
  const garde = (v, id) => { const j = {}; v._jeton = j; return () => v._jeton === j && H.current === id; };
  const liens = l => `<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px">${l.map(([id, t]) => `<button class="btn" data-go="${id}">${t}</button>`).join('')}</div>`;
  const EMP = () => H.employes?.EMP || [];
  // Accroche un élément à la salle courante et le remet en place si la salle redessine son contenu.
  const ACCROCHES = new Map();
  H.accroche = (cle, el) => { ACCROCHES.set(cle, { salle: H.current, el }); const v = document.getElementById('view'); if (v) { if (getComputedStyle(v).position === 'static') v.style.position = 'relative'; v.appendChild(el); } };
  setInterval(() => { const v = document.getElementById('view'); if (!v) return; ACCROCHES.forEach((a, cle) => { if (a.salle !== H.current || a.fini) { ACCROCHES.delete(cle); a.el.remove(); return; } if (!a.el.isConnected) v.appendChild(a.el); }); }, 700);
  H.decroche = cle => { const a = ACCROCHES.get(cle); if (a) { a.fini = true; a.el.remove(); ACCROCHES.delete(cle); } };
  H.mvivant = { gains: () => K$.total(), fin: () => { const b = H.journal?.data?.badges || {}; if (['pouls-retabli', 'ville-autonome', 'societe-secrete', 'visiteur-invisible', 'ecosysteme-equilibre', 'effet-observateur'].every(x => b[x])) earn('monde-vivant'); } };

  /* ======================= 25. HANGAR PULSE ======================= */
  const crise = () => { const c = lire('h51-pouls', { crise: 0 }); return c.crise && Date.now() - c.crise < 6e5 ? c : null; };
  const pouls = () => {
    const h = new Date().getHours(), base = h < 6 ? 54 : h < 10 ? 66 : h < 19 ? 72 : 63;
    const evts = (H.centreEvenements?.EVS || []).filter(e => { try { return H.centreEvenements.etat(e) === 'actif'; } catch { return false; } }).length;
    const recents = (H.journal?.data?.events || []).filter(e => Date.now() - (e.t || e.time || 0) < 3e5).length;
    const c = crise(), parts = [['🕐 Heure de la journée', base], ['🎪 Événements en cours', Math.min(45, evts * 12)], ['🧭 Ton activité récente', Math.min(10, recents)], ['🚨 Incident', c ? ({ ddos: 55, panne: -24, pic: 30 }[c.type] || 0) : 0]];
    const bpm = Math.max(36, parts.reduce((a, p) => a + p[1], 0));
    return { bpm, parts, c, etat: c ? 'alerte' : bpm > 95 ? 'vif' : bpm < 58 ? 'repos' : 'normal', irregulier: c?.type === 'ddos' };
  };
  const appliquerPouls = () => { const off = lire('h51-pouls', {}).off, p = pouls(), r = document.documentElement; r.style.setProperty('--pouls', (60 / p.bpm).toFixed(2) + 's'); r.dataset.pouls = off ? 'off' : p.etat; H.pouls = p; const hi = lire('h51-pouls-hist', { l: [] }); const now = Math.floor(Date.now() / 6e4); if (!hi.l.length || hi.l[hi.l.length - 1][0] !== now) { hi.l.push([now, p.bpm]); hi.l = hi.l.slice(-90); ecrire('h51-pouls-hist', hi); } };
  setTimeout(appliquerPouls, 1500); setInterval(appliquerPouls, 1e4);
  const DIAG = { ddos: ['Rythme très rapide et irrégulier, les liens réseau saturent', 'Une attaque par déni de service sature les entrées'], panne: ['Rythme lent et faible, plusieurs installations passent sur batterie', 'Une panne électrique partielle'], pic: ['Rythme rapide mais régulier, tout fonctionne', 'Un simple pic d\'activité (une visite de groupe)'] };
  H.view('hangar-pulse', {
    title: 'Hangar Pulse', icon: 'hangar-pulse', sub: 'Le battement cardiaque du hangar', zone: 'Monde vivant',
    render(v) {
      const ok = garde(v, 'hangar-pulse'); let tm = null, t0 = performance.now(), x0 = 0, derY = 0, prochain = 0, mode = 0;
      earn('pouls-ecoute');
      const draw = msg => {
        clearInterval(tm); appliquerPouls(); const p = H.pouls, s = lire('h51-pouls', {}), hi = lire('h51-pouls-hist', { l: [] }).l;
        v.innerHTML = tete('hangar-pulse', '💓 Hangar Pulse', 'Le hangar a un cœur. Son rythme dépend de l\'heure, des événements en cours, de ton activité… et des incidents. Ce battement ne reste pas ici : il fait respirer la ligne lumineuse en haut de chaque page et les voyants des installations.') + bulle(msg) + `
          <div class="pu-cadre pu-${p.etat}"><canvas id="pu-ecg" width="900" height="220"></canvas><div class="pu-bpm"><b>${p.bpm}</b><small>battements / min</small><span>${{ repos: '😴 Au repos', normal: '💚 Normal', vif: '⚡ Rythme vif', alerte: '🚨 Incident' }[p.etat]}</span></div></div>
          <div class="rc-grille"><div class="card"><h3>🧩 Ce qui fait battre le cœur</h3><table class="rc-tab">${p.parts.map(([n, val]) => `<tr><td>${n}</td><td><b>${val > 0 && n[0] !== '🕐' ? '+' : ''}${val}</b></td></tr>`).join('')}</table>
            <h3 style="margin-top:10px">📈 Dernière heure et demie</h3><svg viewBox="0 0 300 70" class="pu-hist">${hi.length > 1 ? `<polyline fill="none" stroke="#e11d48" stroke-width="2" points="${hi.map(([, b], i) => `${i / (hi.length - 1) * 300},${68 - Math.min(140, b) / 140 * 64}`).join(' ')}"/>` : '<text x="10" y="40" font-size="10" fill="#94a3b8">Reviens dans quelques minutes…</text>'}</svg>
            <label class="ex-param"><input type="checkbox" id="pu-off" ${s.off ? '' : 'checked'}> Faire battre la ligne lumineuse sur toutes les pages</label></div>
          <div class="card"><h3>🏭 Installations synchronisées</h3><div class="pu-inst">${[['⚡', 'Électricité'], ['🗄️', 'Data center'], ['🛡️', 'SOC'], ['📦', 'Quai'], ['🔀', 'Réseau'], ['🧪', 'Labos']].map(([e, n], i) => `<div class="pu-led" style="--d:${i * .07}s"><span>${e}</span><i></i><small>${n}</small></div>`).join('')}</div>
            ${p.c ? `<h3 style="margin-top:10px">🩺 Diagnostic</h3><p>Symptôme : <b>${DIAG[p.c.type][0]}</b>.</p><p>Qu'est-ce qui arrive au hangar ?</p><div class="seg" style="flex-wrap:wrap">${Object.entries(DIAG).map(([k, d]) => `<button data-dg="${k}">${d[1]}</button>`).join('')}</div>` : `<p class="hint">Tout va bien. Pour t'entraîner, tu peux simuler un incident : le rythme change, et il faudra le diagnostiquer pour le rétablir.</p><button class="btn" id="pu-inc">🚨 Simuler un incident</button>`}</div></div>` + liens([['coeur', '❤️ Le cœur du hangar'], ['living-hangar', '🌿 Living Hangar'], ['global-status-wall', '🌐 Global Status Wall']]);
        go(v);
        H.$('#pu-off', v).onchange = e => { const s2 = lire('h51-pouls', {}); s2.off = !e.target.checked; ecrire('h51-pouls', s2); appliquerPouls(); };
        const inc = H.$('#pu-inc', v); if (inc) inc.onclick = () => { const types = Object.keys(DIAG), s2 = lire('h51-pouls', {}); s2.crise = Date.now(); s2.type = types[Math.floor(Math.random() * types.length)]; ecrire('h51-pouls', s2); log('Hangar Pulse : incident simulé'); draw(['faute', '🚨 Le rythme du hangar vient de changer. Observe-le.']); };
        H.$$('[data-dg]', v).forEach(b => b.onclick = () => { const c = crise(); if (!c) return draw(); if (b.dataset.dg !== c.type) return draw(['faute', '✖ Ce diagnostic ne colle pas au rythme. Rapide ou lent ? Régulier ou non ?']); const s2 = lire('h51-pouls', {}); s2.crise = 0; ecrire('h51-pouls', s2); earn('pouls-retabli'); K$.gagner('pu-' + c.type, 3); log(`Hangar Pulse : incident diagnostiqué (${DIAG[c.type][1].toLowerCase()})`); H.mvivant.fin(); draw(['ok', '✔ Bon diagnostic. Le rythme revient à la normale.']); });
        const cv = H.$('#pu-ecg', v), x = cv.getContext('2d'), W = cv.width, Hh = cv.height; x.fillStyle = '#0b0f1a'; x.fillRect(0, 0, W, Hh); x0 = 0; derY = Hh * .6;
        const onde = ph => { if (ph < .04) return -Math.sin(ph / .04 * Math.PI) * 10; if (ph < .1) return 0; if (ph < .12) return 12; if (ph < .15) return -90; if (ph < .18) return 30; if (ph < .3) return 0; if (ph < .42) return -Math.sin((ph - .3) / .12 * Math.PI) * 18; return 0; };
        let ph = 1;
        tm = setInterval(() => { if (!ok()) return clearInterval(tm); const P = H.pouls, amp = P.c?.type === 'panne' ? .45 : 1;
          for (let k = 0; k < 4; k++) { const dt = .016; ph += dt * P.bpm / 60 * (P.irregulier && Math.random() < .03 ? 2.5 : 1); if (ph >= 1) { ph = 0; if (P.irregulier && Math.random() < .25) ph = .3; }
            const y = Hh * .6 + onde(ph) * amp; x.fillStyle = '#0b0f1a'; x.fillRect(x0 + 1, 0, 14, Hh); x.strokeStyle = { alerte: '#f43f5e', vif: '#fbbf24', repos: '#60a5fa', normal: '#4ade80' }[P.etat]; x.lineWidth = 2.5; x.beginPath(); x.moveTo(x0, derY); x.lineTo(x0 + 3, y); x.stroke(); derY = y; x0 += 3; if (x0 >= W) { x0 = 0; } }
        }, 16 * 4);
      };
      draw(crise() ? ['faute', '🚨 Un incident est en cours.'] : null);
    },
  });

  /* ======================= 26. THE AUTONOMOUS CITY ======================= */
  const LIEUX = [['maison', '🏠', 'Chez soi', null], ['cafe', '☕', 'Le café du port', [430, 90]], ['marche', '🎄', 'Le marché de Noël', [300, 200]], ['parc', '🌳', 'Le parc', [130, 230]], ['sport', '🏋️', 'La salle de sport', [520, 230]], ['biblio', '📚', 'La médiathèque', [200, 90]], ['resto', '🍜', 'Le petit restaurant', [420, 300]], ['hangar', '🏭', 'Le Hangar 51', [320, 40]]];
  const EFFETS = { maison: { energie: 16, faim: 8 }, cafe: { social: 14, faim: 5 }, marche: { faim: 12, loisir: 8, social: 5 }, parc: { loisir: 12, social: 4, energie: 2 }, sport: { loisir: 9, energie: -6 }, biblio: { loisir: 11 }, resto: { faim: 24, social: 8 }, hangar: { energie: -2 } };
  const RAISON = { faim: 'besoin de manger', energie: 'besoin de repos', social: 'envie de voir du monde', loisir: 'envie de se changer les idées' };
  const SUJETS = ['le dernier incident du SOC', 'le marché de Noël', 'un vieux jeu d\'arcade', 'la météo de demain', 'un livre sur Alan Turing', 'les rêves d\'Atlas', 'la meilleure façon de ranger des câbles', 'un film de science-fiction'];
  H.view('autonomous-city', {
    title: 'The Autonomous City', icon: 'autonomous-city', sub: 'Les employés vivent leur vie en ville', zone: 'Monde vivant',
    render(v) {
      const ok = garde(v, 'autonomous-city'); let tm = null, suivi = null, vitesse = 1;
      const E = EMP(); if (!E.length) { v.innerHTML = tete('autonomous-city', '🏙️ The Autonomous City', 'Les employés ne sont pas encore arrivés.'); return; }
      const sv0 = lire('h51-ville-auto', { rel: {}, heures: 0, amis: [] });
      const maisons = {}; E.forEach((e, i) => { maisons[e[0]] = [40 + (i % 5) * 120 + (i > 4 ? 60 : 0), i > 4 ? 345 : 150 + (i % 2) * 6]; });
      const now = new Date(); let minute = now.getHours() * 60 + now.getMinutes();
      const P = E.map(e => ({ e, lieu: 'maison', besoins: { faim: 60 + hh(e[0]) % 30, energie: 70, social: 50 + hh(e[0] + 's') % 40, loisir: 55 }, raison: 'début de journée', x: 0, y: 0 }));
      const rel = (a, b) => { const k = [a, b].sort().join('|'); return sv0.rel[k] ?? 30 + hh(k) % 20; };
      const setRel = (a, b, val) => { sv0.rel[[a, b].sort().join('|')] = Math.max(0, Math.min(100, val)); };
      let flux = [], evt = null;
      const heureTxt = m => `${String(Math.floor(m / 60) % 24).padStart(2, '0')} h ${String(m % 60).padStart(2, '0')}`;
      const auTravail = (p, h) => { const [d, f] = p.e[7] || [9, 17]; return d < f ? h >= d && h < f : h >= d || h < f; };
      const pos = p => { const L = p.lieu === 'maison' ? maisons[p.e[0]] : LIEUX.find(l => l[0] === p.lieu)[3]; const i = E.indexOf(p.e); return [L[0] + (p.lieu === 'maison' ? 0 : ((i % 3) - 1) * 16), L[1] + (p.lieu === 'maison' ? 0 : (Math.floor(i / 3) - 1) * 14)]; };
      const decider = (p, h) => {
        if (auTravail(p, h) && !evt) { if (p.lieu !== 'hangar') { p.lieu = 'hangar'; p.raison = 'heure du service'; return [p.e[1].split(' ')[0], 'part travailler au hangar']; } return null; }
        if (evt?.type === 'panne') { if (p.lieu !== 'maison') { p.lieu = 'maison'; p.raison = 'la ville est dans le noir'; return [p.e[1].split(' ')[0], 'rentre chez soi à cause de la panne']; } return null; }
        if (h >= 23 || h < 6) { if (p.lieu !== 'maison') { p.lieu = 'maison'; p.raison = 'il est tard'; return [p.e[1].split(' ')[0], 'rentre dormir']; } return null; }
        const manque = Object.entries(p.besoins).sort((a, b) => a[1] - b[1])[0];
        let best = null, bv = -1e9;
        LIEUX.filter(l => l[0] !== 'hangar').forEach(([k]) => { const ef = EFFETS[k]; let u = Object.entries(ef).reduce((a, [b, g]) => a + g * (100 - p.besoins[b]) / 100, 0); u += P.filter(q => q !== p && q.lieu === k).reduce((a, q) => a + (rel(p.e[0], q.e[0]) - 40) / 20, 0); if (evt?.type === 'fete' && k === 'parc') u += 12; if (evt?.type === 'marche' && k === 'marche') u += 10; if (k === p.lieu) u += 1.5; if (u > bv) { bv = u; best = k; } });
        if (best && best !== p.lieu) { p.lieu = best; p.raison = evt?.type === 'fete' && best === 'parc' ? 'la fête au parc' : RAISON[manque[0]]; return [p.e[1].split(' ')[0], `va ${{ maison: 'chez soi', cafe: 'au café', marche: 'au marché de Noël', parc: 'au parc', sport: 'à la salle de sport', biblio: 'à la médiathèque', resto: 'au restaurant' }[best]}` + ` (${p.raison}, ${({ faim: 'faim', energie: 'énergie', social: 'social', loisir: 'loisir' })[manque[0]]} ${Math.round(manque[1])} %)`]; }
        return null;
      };
      const heure = () => {
        minute += 60; const h = Math.floor(minute / 60) % 24; sv0.heures++;
        if (evt && --evt.reste <= 0) { flux.unshift([heureTxt(minute), '📣', `Fin de l'événement : ${evt.nom}.`]); evt = null; }
        P.forEach(p => { Object.keys(p.besoins).forEach(b => { p.besoins[b] = Math.max(0, p.besoins[b] - ({ faim: 5, energie: 3, social: 4, loisir: 3 }[b])); }); const ef = EFFETS[p.lieu] || {}; Object.entries(ef).forEach(([b, g]) => { if (b === 'energie' && p.lieu === 'maison' && !(h >= 22 || h < 7)) g = 6; p.besoins[b] = Math.max(0, Math.min(100, p.besoins[b] + g)); }); const d = decider(p, h); if (d) flux.unshift([heureTxt(minute), '🧭', `<b>${esc(d[0])}</b> ${esc(d[1])}.`]); });
        const groupes = {}; P.forEach(p => { if (p.lieu !== 'maison') (groupes[p.lieu] = groupes[p.lieu] || []).push(p); });
        Object.entries(groupes).forEach(([l, g]) => { for (let i = 0; i < g.length; i++) for (let j = i + 1; j < g.length; j++) { const a = g[i].e, b = g[j].e, r0 = rel(a[0], b[0]), rr = Math.random(); if (rr < .35) { setRel(a[0], b[0], r0 + 3); if (Math.random() < .3) flux.unshift([heureTxt(minute), '💬', `<b>${a[1].split(' ')[0]}</b> et <b>${b[1].split(' ')[0]}</b> discutent de ${SUJETS[Math.floor(Math.random() * SUJETS.length)]} (${LIEUX.find(x => x[0] === l)[2].toLowerCase()}).`]); const k = [a[0], b[0]].sort().join('|'); if (r0 + 3 >= 80 && !sv0.amis.includes(k)) { sv0.amis.push(k); flux.unshift([heureTxt(minute), '🤝', `<b>${a[1].split(' ')[0]}</b> et <b>${b[1].split(' ')[0]}</b> sont devenus amis.`]); earn('amitie-nee'); } } else if (rr > .97) { setRel(a[0], b[0], r0 - 6); flux.unshift([heureTxt(minute), '⚡', `<b>${a[1].split(' ')[0]}</b> et <b>${b[1].split(' ')[0]}</b> ne sont pas d'accord sur ${SUJETS[Math.floor(Math.random() * SUJETS.length)]}.`]); } } });
        flux = flux.slice(0, 40); if (sv0.heures % 6 === 0) ecrire('h51-ville-auto', sv0);
        if (sv0.heures >= 24 && !sv0.jour) { sv0.jour = 1; ecrire('h51-ville-auto', sv0); earn('ville-autonome'); K$.gagner('ac-jour', 4); log('The Autonomous City : une journée complète observée'); H.mvivant.fin(); }
        rendu();
      };
      const rendu = () => {
        P.forEach(p => { const el = H.$(`[data-av="${p.e[0]}"]`, v), [x, y] = pos(p); if (el) el.setAttribute('transform', `translate(${x},${y})`); });
        const f = H.$('#ac-flux', v); if (f) f.innerHTML = flux.map(([h, e, t]) => `<li><small>${h}</small> ${e} ${t}</li>`).join('');
        const hh = H.$('#ac-h', v); if (hh) hh.textContent = heureTxt(minute) + (evt ? ` · 📣 ${evt.nom}` : '');
        const sp = H.$('#ac-suivi', v); if (sp) sp.innerHTML = suivi ? fiche(P.find(p => p.e[0] === suivi)) : '<p class="hint">Touche un habitant sur la carte pour le suivre.</p>';
      };
      const fiche = p => { const amis = E.filter(e => e !== p.e).map(e => [e, rel(p.e[0], e[0])]).sort((a, b) => b[1] - a[1]).slice(0, 3); return `<div class="ac-fiche"><b style="color:${p.e[5]}">${esc(p.e[1])}</b><small>${esc(p.e[2])} · ${esc(p.e[3])}</small><p>📍 ${LIEUX.find(l => l[0] === p.lieu)[1]} ${p.lieu === 'maison' ? 'Chez soi' : LIEUX.find(l => l[0] === p.lieu)[2]} — ${p.raison}.</p>${Object.entries(p.besoins).map(([b, val]) => `<div class="ac-besoin"><span>${{ faim: '🍽️ Faim', energie: '🔋 Énergie', social: '💬 Social', loisir: '🎈 Loisir' }[b]}</span><div class="tw-div"><i style="width:${val}%;background:${val < 30 ? '#ef4444' : val < 60 ? '#f59e0b' : '#22c55e'}"></i></div></div>`).join('')}<p class="hint">Proches : ${amis.map(([e, r]) => `${e[1].split(' ')[0]} (${r})`).join(', ')}</p></div>`; };
      const draw = msg => {
        v.innerHTML = tete('autonomous-city', '🏙️ The Autonomous City', 'Après le travail, les employés rentrent dans leur petite ville. Personne ne les dirige : chacun décide selon sa faim, sa fatigue, son envie de voir du monde ou de se distraire, et selon les personnes qu\'il apprécie. Les liens se font et se défont tout seuls.') + bulle(msg) + `
          <div class="gz-cadre"><div class="card ac-carte"><div class="ac-haut"><b id="ac-h"></b><label>⏩ <input type="range" id="ac-v" min="1" max="6" value="${vitesse}"></label></div><svg viewBox="0 0 640 380" class="ac-svg">
            <rect width="640" height="380" fill="#dbeafe"/><path d="M0 190 H640 M320 0 V380 M0 300 H640" stroke="#cbd5e1" stroke-width="14"/>
            ${LIEUX.filter(l => l[3]).map(([k, e, n, [x, y]]) => `<g class="ac-lieu" transform="translate(${x},${y})"><rect x="-38" y="-24" width="76" height="48" rx="10"/><text y="-2" text-anchor="middle" font-size="20">${e}</text><text y="17" text-anchor="middle" font-size="8.5">${n}</text></g>`).join('')}
            ${E.map(e => { const [x, y] = maisons[e[0]]; return `<g transform="translate(${x},${y})"><text text-anchor="middle" font-size="14" y="-12">🏠</text></g>`; }).join('')}
            ${P.map(p => { const [x, y] = pos(p); return `<g class="ac-av" data-av="${p.e[0]}" transform="translate(${x},${y})"><circle r="8" fill="${p.e[5]}" stroke="#fff" stroke-width="2"/><text y="3" text-anchor="middle" font-size="8" fill="#0f172a" font-weight="700">${p.e[1][0]}</text></g>`; }).join('')}</svg>
            <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px"><button class="btn" data-ev="fete">🎉 Organiser une fête au parc</button><button class="btn" data-ev="marche">🎄 Grande soirée au marché de Noël</button><button class="btn" data-ev="panne">💡 Panne de courant en ville</button></div></div>
          <div class="card"><h3>🔎 Habitant suivi</h3><div id="ac-suivi"></div><h3 style="margin-top:10px">📰 Ce qui se passe en ville</h3><ul class="uf-ev" id="ac-flux" style="max-height:260px"></ul></div></div>` + liens([['vie-personnel', '👥 Employés autonomes'], ['ecosysteme', '🌐 Écosystème vivant'], ['personnel', '🪪 Personnel']]);
        go(v);
        H.$$('[data-av]', v).forEach(g => g.onclick = () => { suivi = g.dataset.av; rendu(); });
        H.$('#ac-v', v).oninput = e => { vitesse = +e.target.value; lancer(); };
        H.$$('[data-ev]', v).forEach(b => b.onclick = () => { const n = { fete: 'une fête au parc', marche: 'la grande soirée du marché de Noël', panne: 'une panne de courant' }[b.dataset.ev]; evt = { type: b.dataset.ev, nom: n, reste: 3 }; flux.unshift([heureTxt(minute), '📣', `Événement : ${n}.`]); K$.gagner('ac-' + b.dataset.ev, 1); heure(); });
        rendu();
      };
      const lancer = () => { clearInterval(tm); tm = setInterval(() => { if (!ok()) { ecrire('h51-ville-auto', sv0); return clearInterval(tm); } heure(); }, 3000 / vitesse); };
      draw(); lancer(); for (let k = 0; k < 2; k++) heure();
    },
  });

  /* ======================= 27. THE SECRET SOCIETY ======================= */
  const morse = { A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..', J: '.---', K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..' };
  const cesar = (t, k) => t.replace(/[A-Z]/g, c => String.fromCharCode((c.charCodeAt(0) - 65 + k + 26) % 26 + 65));
  const atbash = t => t.replace(/[A-Z]/g, c => String.fromCharCode(90 - (c.charCodeAt(0) - 65)));
  const SYMBOLES = [
    ['archives', 'cesar', 'LE CERCLE SE REUNIT LA NUIT', t => cesar(t, 3), 'Les lettres ont avancé de quelques pas dans l\'alphabet.'],
    ['bunker', 'atbash', 'UN MEMBRE REPARE CE QUI EST CASSE', atbash, 'L\'alphabet a été retourné comme un miroir : A devient Z.'],
    ['cafeteria', 'base64', 'ELLE TRAVAILLE QUAND LE HANGAR DORT', t => btoa(t), 'Des lettres, des chiffres et parfois un « = » à la fin.'],
    ['datacenter', 'binaire', 'RESEAU', t => [...t].map(c => c.charCodeAt(0).toString(2).padStart(8, '0')).join(' '), 'Huit chiffres par lettre, seulement des 0 et des 1.'],
    ['quai', 'inverse', 'ELLE LIT LES TRACES QUE LES AUTRES EFFACENT', t => [...t].reverse().join(''), 'Il faut lire comme dans un rétroviseur.'],
    ['observatoire', 'morse', 'SOUS LA LUNE', t => t.split(' ').map(w => [...w].map(c => morse[c]).join(' ')).join(' / '), 'Des points et des traits, comme les signaux d\'autrefois.'],
    ['foyer', 'rot13', 'LE MOT DE PASSE EST TREIZE', t => cesar(t, 13), 'Treize pas dans l\'alphabet. Ni plus, ni moins.'],
  ];
  const METHODES = { cesar: 'César (décalage)', atbash: 'Atbash (miroir)', base64: 'Base64', binaire: 'Binaire → texte', inverse: 'Lire à l\'envers', morse: 'Morse' };
  const decode = (m, t, k) => { try { if (m === 'cesar') return cesar(t.toUpperCase(), -k); if (m === 'atbash') return atbash(t.toUpperCase()); if (m === 'base64') return atob(t.trim()); if (m === 'binaire') return t.trim().split(/\s+/).map(b => String.fromCharCode(parseInt(b, 2))).join(''); if (m === 'inverse') return [...t].reverse().join(''); if (m === 'morse') { const inv = Object.fromEntries(Object.entries(morse).map(([a, b]) => [b, a])); return t.trim().split(' / ').map(w => w.split(' ').map(c => inv[c] || '?').join('')).join(' '); } } catch { return '✖ illisible'; } return t; };
  const MEMBRES = ['karim', 'margot', 'lea', 'sofia'];
  const ss = () => Object.assign({ trouves: {}, dechiffres: {}, choix: [], membres: false, initie: false }, lire('h51-societe', {}));
  addEventListener('hashchange', () => setTimeout(() => {
    const id = H.current, S = SYMBOLES.find(x => x[0] === id), v = document.getElementById('view'); if (!S || !v || v.querySelector('.ss-sym')) return; if (getComputedStyle(v).position === 'static') v.style.position = 'relative';
    const b = document.createElement('button'); b.className = 'ss-sym'; b.textContent = '⟁'; b.title = 'Un symbole gravé, presque effacé…';
    b.onclick = () => { const s = ss(); if (!s.trouves[id]) { s.trouves[id] = Date.now(); ecrire('h51-societe', s); earn('premier-symbole'); K$.gagner('ss-' + id, 1); log(`The Secret Society : symbole ⟁ trouvé (${H.views[id]?.title || id})`); } H.toast?.(`⟁ <b>Un symbole et un message codé</b> : <code>${esc(S[3](S[2]).slice(0, 60))}${S[3](S[2]).length > 60 ? '…' : ''}</code> · <a href="#secret-society">déchiffrer</a>`); };
    H.accroche('ss', b);
  }, 800));
  H.view('secret-society', {
    title: 'The Secret Society', icon: 'secret-society', sub: 'Une organisation cachée dans le hangar', zone: 'Monde vivant',
    render(v) {
      let sel = null, meth = 'cesar', cle = 3;
      const draw = msg => {
        const s = ss(), nT = Object.keys(s.trouves).length, nD = Object.keys(s.dechiffres).length, S = SYMBOLES.find(x => x[0] === sel);
        const code = S ? S[3](S[2]) : '', sortie = S ? decode(meth, code, cle) : '';
        v.innerHTML = tete('secret-society', '⟁ The Secret Society', 'Dans certaines installations, un petit symbole ⟁ est gravé, presque effacé. Il signe les messages d\'une organisation que personne n\'est censé connaître. Trouve les symboles, déchiffre les messages, et découvre qui en fait partie.') + bulle(msg) + `
          <div class="ev-niveau"><div><small>Symboles trouvés</small><b>${nT} / ${SYMBOLES.length}</b></div><div><small>Messages déchiffrés</small><b>${nD} / ${SYMBOLES.length}</b></div><div><small>Membres identifiés</small><b>${s.membres ? '4 / 4' : '?'}</b></div></div>
          <div class="card"><h3>🗺️ Les symboles</h3><div class="rc-zones">${SYMBOLES.map(([id, , , , ind]) => s.trouves[id] ? `<button class="cc-item ${s.dechiffres[id] ? 'ok' : ''} ${sel === id ? 'sel' : ''}" data-s="${id}"><span>⟁</span><b>${esc(H.views[id]?.title || id)}</b><small>${s.dechiffres[id] ? '✔ déchiffré' : 'à déchiffrer'}</small></button>` : `<div class="cc-item ss-vide"><span>?</span><b>…</b><small>pas encore trouvé</small></div>`).join('')}</div><p class="hint">Les symboles ⟁ sont gravés dans sept installations du hangar. Cherche-les dans un coin des salles.</p></div>
          ${S ? `<div class="card"><h3>🔐 Atelier de déchiffrement</h3><p class="hint">Indice gravé à côté : ${S[4]}</p><pre class="rc-hex" style="white-space:pre-wrap">${esc(code)}</pre>${s.dechiffres[sel] ? `<div class="rc-fin">✔ <b>${esc(S[2])}</b></div>` : `<div class="row" style="gap:6px;flex-wrap:wrap;align-items:center"><select id="ss-m" class="cc-in">${Object.entries(METHODES).map(([k, t]) => `<option value="${k}" ${k === meth ? 'selected' : ''}>${t}</option>`).join('')}</select>${meth === 'cesar' ? `<label>décalage <input type="number" id="ss-k" class="rc-reg" value="${cle}" min="0" max="25"></label>` : ''}</div><pre class="rc-hex" style="white-space:pre-wrap">${esc(sortie)}</pre><button class="btn primary" id="ss-ok">✅ C'est lisible !</button>`}</div>` : ''}
          ${nD >= 5 ? `<div class="card"><h3>🕵️ Qui sont les membres ?</h3><p class="hint">Les messages décrivent quatre membres. Relis-les et coche les bonnes personnes.</p><div class="ss-emp">${EMP().map(e => `<label class="ss-carte ${s.membres && MEMBRES.includes(e[0]) ? 'ok' : ''}"><input type="checkbox" data-m="${e[0]}" ${s.choix.includes(e[0]) ? 'checked' : ''} ${s.membres ? 'disabled' : ''}><b style="color:${e[5]}">${esc(e[1])}</b><small>${esc(e[2])} · ${esc(e[4])} · ${e[7][0]} h – ${e[7][1]} h</small></label>`).join('')}</div>${s.membres ? '' : '<button class="btn primary" id="ss-mem">🕵️ Démasquer</button>'}</div>` : ''}
          ${s.membres ? `<div class="card ss-porte"><h3>🚪 La porte du cercle</h3>${s.initie ? '<div class="rc-fin"><p>Une petite salle ronde, sous la lune peinte du plafond. Les quatre membres t\'attendent.</p><p class="dx-tem">« Nous ne cachons rien de mal. Nous gardons la mémoire du hangar : ce qu\'on répare, ce qu\'on surveille la nuit, les câbles que personne ne regarde, les traces que d\'autres effaceraient. Bienvenue parmi nous. »</p></div>' : '<p>Une porte sans poignée, avec un clavier. Un des messages donnait le mot de passe.</p><div class="row" style="gap:6px"><input id="ss-mdp" class="cc-in" placeholder="mot de passe" style="flex:1"><button class="btn primary" id="ss-entrer">⟁ Entrer</button></div>'}</div>` : ''}` + liens([['room-remembers', '🕯️ The Room That Remembers'], ['grades-secrets', '🎖️ Grades secrets'], ['atlas-secrets', '🗝️ Secrets d\'Atlas']]);
        go(v);
        H.$$('[data-s]', v).forEach(b => b.onclick = () => { sel = b.dataset.s; draw(); });
        const m = H.$('#ss-m', v); if (m) m.onchange = () => { meth = m.value; draw(); };
        const k = H.$('#ss-k', v); if (k) k.onchange = () => { cle = +k.value || 0; draw(); };
        const okb = H.$('#ss-ok', v); if (okb) okb.onclick = () => { if (sortie.replace(/\s+/g, ' ').trim().toUpperCase() !== S[2]) return draw(['faute', '✖ Le texte n\'est pas encore lisible. Essaie une autre méthode, ou un autre décalage.']); const s2 = ss(); s2.dechiffres[sel] = 1; ecrire('h51-societe', s2); K$.gagner('ssd-' + sel, 2); draw(['ok', `✔ « ${S[2]} »`]); };
        H.$$('[data-m]', v).forEach(c => c.onchange = () => { const s2 = ss(); s2.choix = H.$$('[data-m]', v).filter(x => x.checked).map(x => x.dataset.m); ecrire('h51-societe', s2); });
        const mem = H.$('#ss-mem', v); if (mem) mem.onclick = () => { const s2 = ss(); if (s2.choix.sort().join() !== [...MEMBRES].sort().join()) return draw(['faute', `✖ ${s2.choix.length} personne(s) cochée(s), mais ce n'est pas le bon groupe. Une répare, une travaille la nuit, une s'occupe du réseau, une lit les traces.`]); s2.membres = true; ecrire('h51-societe', s2); earn('societe-secrete'); K$.gagner('ss-mem', 5); log('The Secret Society : les quatre membres démasqués'); H.mvivant.fin(); draw(['ok', '✔ Les quatre membres sont démasqués.']); };
        const en = H.$('#ss-entrer', v); if (en) en.onclick = () => { if (H.$('#ss-mdp', v).value.trim().toUpperCase() !== 'TREIZE') return draw(['faute', '✖ Le clavier reste muet.']); const s2 = ss(); s2.initie = true; ecrire('h51-societe', s2); earn('initie'); K$.gagner('ss-init', 4); log('The Secret Society : initié au cercle'); draw(['ok', '⟁ La porte s\'ouvre.']); };
      };
      draw();
    },
  });
})();
