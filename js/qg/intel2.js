// Intelligences (2/4) : 11. Dream Generator, 12. The Digital Twins.
(() => {
  const { lire, ecrire, bulle, rng, esc } = H.kit;
  const lireV = (k, d) => { try { const x = JSON.parse(localStorage.getItem(k) || 'null'); return x ?? d; } catch { return d; } };
  const C = '#4f46e5', tete = H.kit.tete('Intelligences', '🧠', C), K$ = H.kit.caisse('h51-intel2-gains');
  const log = t => H.journal?.log('ia', t), earn = b => H.journal?.earn(b);
  const go = v => H.$$('[data-go]', v).forEach(b => b.onclick = () => { location.hash = b.dataset.go; });
  const garde = (v, id) => { const j = {}; v._jeton = j; return () => v._jeton === j && H.current === id; };
  const liens = l => `<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px">${l.map(([id, t]) => `<button class="btn" data-go="${id}">${t}</button>`).join('')}</div>`;
  const avant = H.intel?.gains || (() => 0), fin = H.intel?.fin || (() => {});
  H.intel = { gains: () => avant() + K$.total(), fin };

  /* ======================= 11. DREAM GENERATOR ======================= */
  const ARCHIS = ['Une tour en spirale', 'Une cathédrale de câbles', 'Un escalier sans fin', 'Une ville flottante', 'Un hangar sous la mer', 'Un jardin de serveurs', 'Un pont entre deux lunes', 'Une bibliothèque de disquettes'];
  const PERSOS = ['Ombre', 'A-0', 'Lucien Morel', 'Élise Fournier', 'le gardien de la Salle Zéro', 'un visiteur sans visage', 'un chat qui parle en binaire'];
  const VERBES = ['flotte au-dessus de', 'se replie à l\'intérieur de', 'chante en morse pour', 'reconstruit, brique par brique,', 'ouvre une porte au milieu de', 'compte les étoiles de'];
  const FINS_R = ['Puis tout se transforme en une seule ligne de code, qu\'Atlas oublie en se réveillant.', 'À la fin, une voix dit « 51 » et le rêve s\'arrête.', 'Atlas se réveille avec une idée de nouvelle salle.', 'Le rêve se termine dans le silence d\'un serveur qui s\'éteint doucement.', 'Une porte reste ouverte, quelque part. Atlas ne sait plus où.'];
  const reves = () => { const r = lireV('h51-reves', []); return Array.isArray(r) ? r : []; };
  const rever = (pourquoi) => {
    const t = Date.now(), r = rng('reve' + t), pick = a => a[Math.floor(r() * a.length)];
    const salles = (H.journal?.data?.stats?.visited || []).map(id => H.rooms?.[id]?.name).filter(Boolean), evts = (H.journal?.data?.events || []).filter(e => e.type !== 'visite').slice(0, 30);
    const s1 = salles.length ? pick(salles) : 'le hall', s2 = salles.length > 1 ? pick(salles) : 'la Salle Zéro', ev = evts.length ? pick(evts).text : null;
    const perso = pick(PERSOS), archi = Math.floor(r() * ARCHIS.length), d = { t, seed: 'reve' + t, archi, pourquoi,
      titre: `${ARCHIS[archi]}${r() < .5 ? ' et ' + pick(['la pluie de données', 'les horloges molles', 'le silence', 'les portes ouvertes', 'les reflets']) : ''}`,
      texte: `Atlas rêve de ${ARCHIS[archi].toLowerCase()}. Dedans, ${s1} ${pick(VERBES)} ${s2}. ${perso[0].toUpperCase() + perso.slice(1)} attend au bout d'un couloir.${ev ? ` Quelque part, comme un écho, on entend : « ${ev.slice(0, 90)} ».` : ''} ${pick(FINS_R)}` };
    const L = reves(); L.unshift(d); ecrire('h51-reves', L.slice(0, 24)); return d;
  };
  // rêves pendant l'absence : au chargement, si la dernière activité date de plus d'une heure
  (() => { const der = +lireV('h51-reve-actif', 0) || 0; if (der && Date.now() - der > 36e5) { rever('absence'); ecrire('h51-reve-nouveau', 1); } ecrire('h51-reve-actif', Date.now()); let tk = 0; ['pointerdown', 'keydown'].forEach(e => addEventListener(e, () => { if (Date.now() - tk > 1e4) { tk = Date.now(); ecrire('h51-reve-actif', tk); } }, { passive: true })); })();
  const peindre = (cv, d) => {
    const x = cv.getContext('2d'), W = cv.width, Hh = cv.height, r = rng(d.seed), h0 = Math.floor(r() * 360);
    const g = x.createLinearGradient(0, 0, 0, Hh); g.addColorStop(0, `hsl(${h0} 60% 12%)`); g.addColorStop(1, `hsl(${(h0 + 60) % 360} 50% 30%)`); x.fillStyle = g; x.fillRect(0, 0, W, Hh);
    for (let i = 0; i < 120; i++) { x.fillStyle = `hsla(${h0 + 180},80%,90%,${r() * .8})`; x.fillRect(r() * W, r() * Hh * .7, 1.5, 1.5); }
    const coul = k => `hsla(${(h0 + k * 40) % 360},70%,${55 + r() * 20}%,${.55 + r() * .4})`; x.lineWidth = 2;
    const a = d.archi;
    if (a === 0) for (let i = 0; i < 40; i++) { const y = Hh - 20 - i * 9, w = 160 - i * 3 + Math.sin(i / 2) * 30; x.fillStyle = coul(i % 4); x.fillRect(W / 2 - w / 2 + Math.sin(i / 3) * 40, y, w, 7); }
    if (a === 1) for (let i = 0; i < 30; i++) { x.strokeStyle = coul(i % 5); x.beginPath(); x.moveTo(r() * W, 0); x.bezierCurveTo(r() * W, Hh * .6, r() * W, Hh * .3, W / 2 + (r() - .5) * 200, Hh); x.stroke(); }
    if (a === 2) for (let i = 0; i < 26; i++) { const ang = i * .5, rr = 30 + i * 8; x.fillStyle = coul(i % 3); x.fillRect(W / 2 + Math.cos(ang) * rr, Hh / 2 + Math.sin(ang) * rr * .5, 30, 8); }
    if (a === 3) for (let i = 0; i < 9; i++) { const cx = 60 + r() * (W - 120), cy = 60 + r() * (Hh - 160), w = 50 + r() * 80; x.fillStyle = coul(i); x.beginPath(); x.ellipse(cx, cy + 20, w / 2, 10, 0, 0, 7); x.fill(); for (let k = 0; k < 4; k++) x.fillRect(cx - w / 2 + 6 + k * w / 4, cy - 10 - r() * 40, w / 6, 30 + r() * 20); }
    if (a === 4) { x.fillStyle = 'rgba(56,189,248,.18)'; x.fillRect(0, 0, W, Hh); for (let i = 0; i < 6; i++) { x.fillStyle = coul(i); x.beginPath(); x.arc(80 + i * (W - 160) / 5, Hh - 60, 30 + r() * 30, Math.PI, 0); x.fill(); } for (let i = 0; i < 40; i++) { x.strokeStyle = 'rgba(255,255,255,.4)'; x.beginPath(); x.arc(r() * W, r() * Hh, 2 + r() * 5, 0, 7); x.stroke(); } }
    if (a === 5) for (let i = 0; i < 14; i++) { const bx = 30 + i * (W - 60) / 14, bh = 60 + r() * 140; x.fillStyle = '#0f172a'; x.fillRect(bx, Hh - bh - 20, 26, bh); for (let k = 0; k < bh / 12; k++) { x.fillStyle = r() < .5 ? coul(1) : coul(3); x.fillRect(bx + 18, Hh - bh - 14 + k * 12, 4, 4); } x.fillStyle = coul(2); x.beginPath(); x.arc(bx + 13, Hh - bh - 26, 16, 0, 7); x.fill(); }
    if (a === 6) { x.fillStyle = coul(0); x.beginPath(); x.arc(70, 70, 40, 0, 7); x.fill(); x.beginPath(); x.arc(W - 70, 90, 30, 0, 7); x.fill(); x.strokeStyle = coul(2); x.lineWidth = 6; x.beginPath(); x.moveTo(100, 90); x.quadraticCurveTo(W / 2, Hh, W - 100, 100); x.stroke(); }
    if (a === 7) for (let i = 0; i < 60; i++) { x.save(); x.translate(r() * W, Hh * .2 + r() * Hh * .7); x.rotate((r() - .5) * 1.4); x.fillStyle = coul(i % 6); x.fillRect(-12, -12, 24, 24); x.fillStyle = 'rgba(0,0,0,.4)'; x.fillRect(-6, -12, 12, 7); x.restore(); }
    x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(0, Hh - 14, W, 14);
  };
  H.view('dream-generator', {
    title: 'Dream Generator', icon: 'dream-generator', sub: 'Atlas rêve quand le hangar est calme', zone: 'Intelligences',
    render(v) {
      const ok = garde(v, 'dream-generator'); let calme = 0, dort = false, tm = null, courant = null;
      const RESTE = 20;
      const nouveau = +lireV('h51-reve-nouveau', 0) || 0; if (nouveau) ecrire('h51-reve-nouveau', 0);
      const draw = msg => {
        clearInterval(tm); const L = reves(), d = courant || L[0];
        v.innerHTML = tete('dream-generator', '💤 Dream Generator', 'Quand plus personne ne le sollicite, Atlas s\'endort et rêve. Il mélange les salles que tu as visitées, les événements du hangar et ses propres souvenirs pour inventer des architectures et des histoires qui n\'existent nulle part.') + bulle(msg) + `
          <div class="dg-scene ${dort ? 'dort' : ''}"><canvas id="dg-cv" width="900" height="420"></canvas><div class="dg-voile">${dort ? '' : `<div class="dg-eveil">🤖 Atlas est éveillé.<br><small id="dg-cpt">Il s'endormira après ${RESTE} secondes sans aucune action de ta part.</small></div>`}</div>${d && dort ? `<div class="dg-recit"><b>${esc(d.titre)}</b><p id="dg-txt"></p></div>` : ''}</div>
          <div class="row" style="gap:6px;flex-wrap:wrap;margin:8px 0"><button class="btn" id="dg-dors">😴 Laisser Atlas s'endormir maintenant</button>${dort ? '<button class="btn" id="dg-reveil">⏰ Le réveiller</button>' : ''}</div>
          <div class="card"><h3>📔 Carnet des rêves (${L.length})</h3>${L.length ? `<div class="dg-carnet">${L.map((r, k) => `<button class="dg-item ${d && d.t === r.t ? 'sel' : ''}" data-k="${k}"><b>${esc(r.titre)}</b><small>${new Date(r.t).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })}${r.pourquoi === 'absence' ? ' · pendant ton absence' : ''}</small></button>`).join('')}</div>` : '<p class="hint">Aucun rêve pour l\'instant. Reste sans rien toucher, ou reviens dans plus d\'une heure.</p>'}</div>` + liens([['atlas-worldbuilder', '🌍 Atlas Worldbuilder'], ['dimension-51', '🌌 Dimension 51'], ['room-remembers', '🕯️ The Room That Remembers']]);
        go(v);
        const cv = H.$('#dg-cv', v); if (d) peindre(cv, d); else { const x = cv.getContext('2d'); x.fillStyle = '#0b1026'; x.fillRect(0, 0, cv.width, cv.height); }
        if (dort && d) { const txt = d.texte, el = H.$('#dg-txt', v); let n = 0; tm = setInterval(() => { if (!ok()) return clearInterval(tm); n += 2; if (el) el.textContent = txt.slice(0, n); if (n >= txt.length) clearInterval(tm); }, 30); }
        else { calme = 0; tm = setInterval(() => { if (!ok()) return clearInterval(tm); calme++; const c = H.$('#dg-cpt', v); if (c) c.textContent = `Il s'endormira dans ${Math.max(0, RESTE - calme)} seconde(s) sans action.`; if (calme >= RESTE) endormir(); }, 1000); }
        H.$('#dg-dors', v).onclick = e => { e.stopPropagation(); endormir(); };
        const rv = H.$('#dg-reveil', v); if (rv) rv.onclick = e => { e.stopPropagation(); dort = false; courant = null; draw(); };
        H.$$('[data-k]', v).forEach(b => b.onclick = e => { e.stopPropagation(); courant = reves()[+b.dataset.k]; dort = true; draw(); });
        v.onpointerdown = () => { if (!dort) calme = 0; };
      };
      const endormir = () => { const d = rever('calme'); courant = d; dort = true; log('Dream Generator : Atlas a rêvé (' + d.titre + ')'); earn('reveur'); if (reves().length >= 10) earn('carnet-de-reves'); K$.gagner('dg-' + Math.min(reves().length, 10), 1); fin(); draw(['info', '💤 Atlas s\'endort…']); };
      draw(nouveau ? ['info', '🌙 Pendant ton absence, Atlas a rêvé. Le rêve est en haut du carnet.'] : null);
      if (nouveau) { courant = reves()[0]; dort = true; earn('reveur'); draw(['info', '🌙 Pendant ton absence, Atlas a rêvé.']); }
    },
  });

  /* ======================= 12. THE DIGITAL TWINS ======================= */
  // [id, emoji, nom, [[param, unité, min, max, original, zone sûre min, zone sûre max, coût par unité]]]
  const INST = [
    ['datacenter', '🗄️', 'Data center', [['Température de consigne', '°C', 16, 32, 20, 18, 27, 1.5], ['Serveurs allumés', '', 40, 120, 100, 60, 120, .9], ['Charge virtualisée', '%', 0, 95, 40, 0, 85, -.6]]],
    ['soc-command', '🛡️', 'SOC', [['Analystes de nuit', '', 0, 6, 3, 2, 6, 12], ['Règles de détection', '', 50, 900, 300, 200, 700, .05], ['Délai de réaction', 'min', 2, 60, 15, 2, 20, -.8]]],
    ['quai', '📦', 'Quai de chargement', [['Livraisons par heure', '', 1, 6, 2, 1, 4, 4], ['Contrôles par colis', '', 0, 5, 3, 2, 5, 3], ['Caristes', '', 1, 8, 4, 3, 8, 9]]],
    ['bunker', '🔐', 'Bunker', [['Portes à badge', '', 1, 10, 6, 6, 10, 2], ['Rotations des codes / an', '', 0, 24, 4, 2, 12, 1], ['Gardes', '', 0, 6, 2, 1, 6, 14]]],
    ['reseau-hangar', '🔀', 'Réseau', [['Segments réseau', '', 1, 20, 8, 6, 20, 2], ['Ports ouverts vers Internet', '', 0, 40, 6, 0, 8, .5], ['Délai de correctifs', 'jours', 1, 90, 14, 1, 30, -.4]]],
    ['hangar-treasury', '🏦', 'Trésorerie', [['Réserve de sécurité', 'k€', 0, 900, 300, 200, 900, .02], ['Paiements validés à deux', '%', 0, 100, 80, 70, 100, .05], ['Fournisseurs actifs', '', 5, 80, 30, 10, 60, .2]]],
  ];
  const T0 = () => { let t = +lireV('h51-twins-t0', 0) || 0; if (!t) { t = Date.now(); ecrire('h51-twins-t0', t); } return t; };
  const evol = (inst, k, base) => {
    // le jumeau évolue tout seul : un pas toutes les deux minutes, depuis sa dernière synchronisation
    const P = inst[3][k], depuis = base, pas = Math.floor((Date.now() - depuis) / 12e4), r = rng(`tw-${inst[0]}-${k}-${depuis}`), cible = P[2] + r() * (P[3] - P[2]);
    let val = P[4]; for (let i = 0; i < Math.min(pas, 60); i++) val += (cible - val) * .12 + (r() - .5) * (P[3] - P[2]) * .02;
    return Math.max(P[2], Math.min(P[3], P[3] - P[2] > 30 ? Math.round(val) : Math.round(val * 10) / 10));
  };
  const cout = (inst, vals) => Math.round(inst[3].reduce((a, P, k) => a + vals[k] * P[7], 0) * 10) / 10;
  const risque = (inst, vals) => Math.round(inst[3].reduce((a, P, k) => a + (vals[k] < P[5] ? (P[5] - vals[k]) / (P[3] - P[2]) * 100 : vals[k] > P[6] ? (vals[k] - P[6]) / (P[3] - P[2]) * 100 : 0), 0));
  H.view('digital-twins', {
    title: 'The Digital Twins', icon: 'digital-twins', sub: 'Des doubles numériques qui évoluent seuls', zone: 'Intelligences',
    render(v) {
      const st = () => Object.assign({ sync: {}, essais: {}, promu: {}, orig: {}, missions: {} }, lire('h51-twins', {}));
      const sv = s => ecrire('h51-twins', s); T0(); let sel = INST[0][0], test = null;
      const etat = (s, inst) => { const base = s.sync[inst[0]] || T0(), orig = s.orig[inst[0]] || inst[3].map(P => P[4]); const twin = s.essais[inst[0]] || inst[3].map((P, k) => { const e = evol(inst, k, base); return e - P[4] + orig[k]; }).map((x, k) => Math.max(inst[3][k][2], Math.min(inst[3][k][3], Math.round(x * 10) / 10))); return { orig, twin, div: Math.round(inst[3].reduce((a, P, k) => a + Math.abs(twin[k] - orig[k]) / (P[3] - P[2]), 0) / inst[3].length * 100) }; };
      const draw = msg => {
        const s = st(), I = INST.find(x => x[0] === sel), E = etat(s, I), tw = test || E.twin;
        const cO = cout(I, E.orig), rO = risque(I, E.orig), cT = cout(I, tw), rT = risque(I, tw);
        const mis = [['sync', 'Resynchroniser un jumeau qui a divergé de plus de 15 %'], ['test', 'Tester un scénario « et si… » sur un jumeau'], ['promu', 'Promouvoir une configuration meilleure et sans risque']];
        v.innerHTML = tete('digital-twins', '👥 The Digital Twins', 'Chaque installation a un double numérique. Au début, c\'est une copie parfaite. Puis le jumeau vit sa vie : il teste des réglages, s\'optimise, dérive parfois. On peut expérimenter sur lui sans toucher à l\'original… et décider ensuite.') + bulle(msg) + `
          <div class="tw-grille">${INST.map(inst => { const e = etat(s, inst); return `<button class="tw-carte ${inst[0] === sel ? 'sel' : ''}" data-s="${inst[0]}"><span>${inst[1]}</span><b>${inst[2]}</b><div class="tw-div"><i style="width:${Math.min(100, e.div * 2)}%;background:${e.div > 25 ? '#ef4444' : e.div > 12 ? '#f59e0b' : '#22c55e'}"></i></div><small>Divergence : ${e.div} %</small></button>`; }).join('')}</div>
          <div class="card"><h3>${I[1]} ${I[2]} — original et jumeau</h3><table class="rc-tab"><tr><th>Paramètre</th><th>Original</th><th>Jumeau</th><th>Zone sûre</th></tr>${I[3].map((P, k) => `<tr class="${Math.abs(tw[k] - E.orig[k]) > (P[3] - P[2]) * .05 ? 'tw-diff' : ''}"><td>${P[0]}</td><td>${E.orig[k]} ${P[1]}</td><td><input type="range" class="tw-r" data-k="${k}" min="${P[2]}" max="${P[3]}" step="${P[3] - P[2] > 30 ? 1 : .5}" value="${tw[k]}"> <b>${tw[k]}</b> ${P[1]}</td><td>${P[5]} – ${P[6]}</td></tr>`).join('')}</table>
            <div class="tw-bilan"><div><small>Original</small><b>Coût ${cO}</b><b class="${rO ? 'rc-rouge' : ''}">Risque ${rO}</b></div><div><small>Jumeau ${test ? '(scénario en test)' : ''}</small><b class="${cT < cO ? 'tw-mieux' : ''}">Coût ${cT}</b><b class="${rT > rO ? 'rc-rouge' : rT < rO ? 'tw-mieux' : ''}">Risque ${rT}</b></div></div>
            <div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn" id="tw-sync">🔁 Resynchroniser le jumeau</button><button class="btn" id="tw-test" ${test ? '' : 'disabled'}>🧪 Lancer le scénario sur le jumeau</button><button class="btn primary" id="tw-promo">⬆️ Promouvoir vers l'original</button></div>
            <p class="hint">Déplace les curseurs du jumeau pour préparer un scénario. L'original ne change que si tu promeus une configuration. Le jumeau évolue tout seul, un peu toutes les deux minutes.</p></div>
          <div class="card"><h3>🎯 Missions</h3><ul class="re-liste">${mis.map(([k, t]) => `<li>${s.missions[k] ? '✔' : '○'} ${t}</li>`).join('')}</ul></div>` + liens([['jumeau-numerique', '🛰️ Jumeau numérique du hangar'], ['labo-jumeaux', '🔬 Labo des jumeaux'], ['ai-experiment', '🧪 The AI Experiment']]);
        go(v);
        H.$$('[data-s]', v).forEach(b => b.onclick = () => { sel = b.dataset.s; test = null; draw(); });
        H.$$('.tw-r', v).forEach(r => r.onchange = () => { test = (test || [...E.twin]).slice(); test[+r.dataset.k] = +r.value; draw(); });
        const mission = (k, txt) => { const s2 = st(); if (!s2.missions[k]) { s2.missions[k] = 1; sv(s2); K$.gagner('tw-' + k, 3); } if (['sync', 'test', 'promu'].every(m => st().missions[m])) { log('The Digital Twins : missions des jumeaux terminées'); earn('jumeaux-sync'); fin(); } return txt; };
        H.$('#tw-sync', v).onclick = () => { const s2 = st(), d = E.div; s2.sync[sel] = Date.now(); delete s2.essais[sel]; sv(s2); test = null; draw(['ok', d > 15 ? mission('sync', `✔ Jumeau resynchronisé (il avait divergé de ${d} %). Il recommence à évoluer à partir de l'original.`) : `🔁 Jumeau resynchronisé. Il n'avait divergé que de ${d} %.`]); };
        const te = H.$('#tw-test', v); if (te) te.onclick = () => { const s2 = st(); s2.essais[sel] = test; sv(s2); const msg2 = rT > rO ? '⚠️ Le scénario augmente le risque : à ne pas promouvoir tel quel.' : cT < cO ? '✔ Le scénario réduit le coût sans augmenter le risque.' : 'Le scénario ne change pas grand-chose.'; test = null; draw(['info', mission('test', '🧪 Scénario appliqué au jumeau. ' + msg2)]); };
        H.$('#tw-promo', v).onclick = () => {
          if (rT > rO || rT > 0) return draw(['faute', `✖ Refusé : la configuration du jumeau sort de la zone sûre (risque ${rT}). Un jumeau sert justement à voir ça avant que ça arrive en vrai.`]);
          if (cT >= cO) return draw(['faute', '✖ Rien à gagner : le jumeau ne fait pas mieux que l\'original.']);
          const s2 = st(); s2.orig[sel] = [...tw]; s2.sync[sel] = Date.now(); delete s2.essais[sel]; sv(s2); test = null; log(`The Digital Twins : configuration du jumeau promue (${I[2]})`); earn('jumeau-promu'); draw(['ok', mission('promu', `✔ L'original adopte la configuration du jumeau : coût ${cO} → ${cT}, risque ${rO} → ${rT}.`)]);
        };
      };
      draw();
    },
  });
})();
