// Aérospatial (suite) : tour de contrôle, météo aéronautique, propulsion, navigation, cartographie orbitale, contrôle des missions.
(() => {
  const { lire, ecrire, rng, jour, bulle, decisions } = H.kit;
  const C = '#5b8def', tete = H.kit.tete('Aérospatial', '✈️', C), K$ = H.kit.caisse('h51-aero-gains');
  const log = t => H.journal?.log('aero', t), earn = b => H.journal?.earn(b);
  const ici = id => location.hash.slice(1) === id;
  const INK = '#2b2340';
  const toile = (v, sel, w, h) => { const cv = H.$(sel, v), r = devicePixelRatio || 1; cv.width = w * r; cv.height = h * r; const ctx = cv.getContext('2d'); ctx.scale(r, r); return ctx; };
  const liens = v => H.$$('[data-go]', v).forEach(b => b.onclick = () => { location.hash = b.dataset.go; });
  const norm = s => String(s).trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  /* ======================= 5. TOUR DE CONTRÔLE ======================= */
  // positions en milles nautiques (NM), vitesses en NM par minute, niveaux de vol (FL)
  const AVS = [['AFR123', -40, 0, 6, 0, 350], ['BAW45', 0, -40, 0, 6, 350], ['DLH9', -36, 22, 6, 0, 370], ['RYR77', 34, 34, -5, -5, 310], ['EZY12', 55, -55, -6, 0, 350]];
  const cpa = (a, b) => { const dx = b[1] - a[1], dy = b[2] - a[2], vx = b[3] - a[3], vy = b[4] - a[4], v2 = vx * vx + vy * vy, t = v2 ? Math.max(0, Math.min(15, -(dx * vx + dy * vy) / v2)) : 0; return [Math.hypot(dx + vx * t, dy + vy * t), t]; };
  const conflits = () => { const L = []; AVS.forEach((a, i) => AVS.forEach((b, j) => { if (j <= i || Math.abs(a[5] - b[5]) >= 10) return; const [d, t] = cpa(a, b); if (d < 5) L.push([a[0], b[0], d, t]); })); return L; };
  H.view('tour-controle', {
    title: 'Tour de contrôle aérienne', icon: 'tour-controle', sub: 'Repérer un conflit sur le radar', zone: 'Aérospatial',
    render(v) {
      const K = 'h51-tour', CF = conflits()[0];
      let sel = [], t = 0, tic = null;
      const draw = msg => {
        const s = lire(K, { etape: 0 });
        v.innerHTML = tete('tour-controle', '🗼 Tour de contrôle aérienne', 'Sur le scope radar, cinq avions traversent ton secteur. Deux avions au même niveau de vol ne doivent jamais passer à moins de 5 milles nautiques l\'un de l\'autre. Lance la simulation, repère les deux avions qui vont entrer en conflit, puis donne l\'instruction qui règle le problème.') + bulle(msg) +
          `<div class="grid2"><div class="card"><canvas id="tc-c" class="tc-cv"></canvas><div class="row" style="gap:6px;margin-top:6px"><button class="btn primary" id="tc-go">${tic ? '⏸ Pause' : '▶ Faire avancer le temps'}</button><button class="btn" id="tc-rz">↺ T+0</button><span class="hint" id="tc-t">T+${t.toFixed(1).replace('.', ',')} min</span></div></div>
            <div class="card"><h3>✈️ Les vols</h3>${AVS.map(a => `<label class="tc-v"><input type="checkbox" data-av="${a[0]}" ${sel.includes(a[0]) ? 'checked' : ''}> <b>${a[0]}</b> · FL${a[5]} · ${Math.round(Math.hypot(a[3], a[4]) * 60)} nœuds</label>`).join('')}
              ${s.etape === 0 ? '<button class="btn primary" id="tc-ok">⚠️ Signaler le conflit</button>' : s.etape === 1 ? `<p><b>Conflit : ${CF[0]} et ${CF[1]}.</b> Quelle instruction donnes-tu ?</p>${[['niv', `Faire monter ${CF[1]} au FL360`], ['vit', 'Demander aux deux de garder leur vitesse'], ['rien', 'Attendre de voir']].map(([k, l]) => `<button class="btn" data-ins="${k}" style="margin:3px 3px 0 0">${l}</button>`).join('')}` : '<p>✅ Conflit résolu : 1 000 pieds d\'écart vertical suffisent à séparer les deux avions.</p>'}</div></div>`;
        const cv = H.$('#tc-c', v), W = cv.clientWidth || 320, ctx = toile(v, '#tc-c', W, W), k = W / 140, X = x => W / 2 + x * k, Y = y => W / 2 + y * k;
        const peindre = () => {
          ctx.fillStyle = '#062016'; ctx.fillRect(0, 0, W, W); ctx.strokeStyle = '#2fd17a44'; ctx.lineWidth = 1;
          [20, 40, 60].forEach(r => { ctx.beginPath(); ctx.arc(W / 2, W / 2, r * k, 0, 7); ctx.stroke(); });
          ctx.beginPath(); ctx.moveTo(0, W / 2); ctx.lineTo(W, W / 2); ctx.moveTo(W / 2, 0); ctx.lineTo(W / 2, W); ctx.stroke();
          const ang = (performance.now() / 1000) % (2 * Math.PI); ctx.strokeStyle = '#2fd17a88'; ctx.beginPath(); ctx.moveTo(W / 2, W / 2); ctx.lineTo(W / 2 + Math.cos(ang) * W, W / 2 + Math.sin(ang) * W); ctx.stroke();
          ctx.font = '600 10px Fredoka,sans-serif';
          AVS.forEach(a => { const x = a[1] + a[3] * t, y = a[2] + a[4] * t, on = sel.includes(a[0]); ctx.strokeStyle = '#2fd17a55'; ctx.beginPath(); ctx.moveTo(X(x), Y(y)); ctx.lineTo(X(x + a[3] * 3), Y(y + a[4] * 3)); ctx.stroke(); ctx.fillStyle = on ? '#ffcb3b' : '#2fd17a'; ctx.fillRect(X(x) - 3, Y(y) - 3, 6, 6); ctx.fillText(`${a[0]} ${a[5]}`, X(x) + 6, Y(y) - 4); });
          const l = H.$('#tc-t', v); if (l) l.textContent = `T+${t.toFixed(1).replace('.', ',')} min`;
        };
        peindre();
        H.$('#tc-go', v).onclick = () => { if (tic) { clearInterval(tic); tic = null; } else tic = setInterval(() => { if (!v.isConnected || !ici('tour-controle')) return clearInterval(tic); t = Math.min(15, t + .1); peindre(); if (t >= 15) { clearInterval(tic); tic = null; } }, 60); H.$('#tc-go', v).textContent = tic ? '⏸ Pause' : '▶ Faire avancer le temps'; };
        H.$('#tc-rz', v).onclick = () => { t = 0; peindre(); };
        H.$$('[data-av]', v).forEach(c => c.onchange = () => { sel = c.checked ? [...sel, c.dataset.av].slice(-2) : sel.filter(x => x !== c.dataset.av); H.$$('[data-av]', v).forEach(c2 => c2.checked = sel.includes(c2.dataset.av)); peindre(); });
        const ok = H.$('#tc-ok', v); if (ok) ok.onclick = () => { if (sel.length !== 2) return draw(['faute', 'Coche deux avions.']); const a = AVS.find(x => x[0] === sel[0]), b = AVS.find(x => x[0] === sel[1]); if (Math.abs(a[5] - b[5]) >= 10) return draw(['faute', `✘ ${a[0]} et ${b[0]} ne volent pas au même niveau : ils sont déjà séparés verticalement.`]); const [d] = cpa(a, b); if (d >= 5) return draw(['faute', `✘ Même niveau, mais ils ne passeront pas à moins de ${Math.floor(d)} milles l'un de l'autre.`]); ecrire(K, { etape: 1 }); draw(['ok', `✔ Bien vu : ${a[0]} et ${b[0]} vont se croiser à ${d.toFixed(1).replace('.', ',')} mille.`]); };
        H.$$('[data-ins]', v).forEach(b => b.onclick = () => { if (b.dataset.ins !== 'niv') return draw(['faute', b.dataset.ins === 'vit' ? '✘ Même vitesse, même trajectoire : ils se rejoignent quand même.' : '✘ Attendre, c\'est laisser le conflit arriver.']); ecrire(K, { etape: 2 }); earn('aiguilleur-ciel'); K$.gagner('tour', 6); log('Tour de contrôle : conflit détecté et résolu'); draw(['ok', '✔ Instruction donnée et collationnée par le pilote.']); });
        if (s.etape === 2) H.$$('[data-av]', v).forEach(c => c.disabled = true);
        H.$('#tc-rz', v).ondblclick = () => { ecrire(K, { etape: 0 }); sel = []; draw(); };
      };
      draw();
    },
  });

  /* ======================= 6. MÉTÉO AÉRONAUTIQUE ======================= */
  const METAR = 'LFPG 181630Z 27018G32KT 2500 +RA BKN008 OVC015 08/07 Q0998';
  const QM = [['Direction du vent (en degrés) ?', '270', 'Les trois premiers chiffres de 27018G32KT.'], ['Vitesse moyenne du vent (en nœuds) ?', '18', 'Les deux chiffres suivants.'], ['Rafales maximales (en nœuds) ?', '32', 'Le nombre après la lettre G (gusts).'], ['Visibilité (en mètres) ?', '2500', 'Le nombre de quatre chiffres seul.'], ['Hauteur de la base des nuages la plus basse qui couvre au moins 5/8 du ciel (en pieds) ?', '800', 'BKN008 : nuages fragmentés (5 à 7/8) à 008 centaines de pieds, soit 800 pieds.'], ['Un vol à vue (VFR) peut-il décoller ? (oui / non)', 'non', 'Il faut au moins 5 000 m de visibilité et un plafond de 1 500 pieds : on est loin du compte.']];
  H.view('meteo-aero', {
    title: 'Centre météorologique aéronautique', icon: 'meteo-aero', sub: 'Décoder un bulletin METAR', zone: 'Aérospatial',
    render(v) {
      const K = 'h51-meteo-aero';
      const draw = msg => {
        const s = lire(K, { rep: {} }), ok = i => norm(s.rep[i] ?? '') === QM[i][1];
        v.innerHTML = tete('meteo-aero', '🌦️ Centre météorologique aéronautique', 'Les pilotes ne lisent pas la météo comme tout le monde : ils reçoivent des bulletins codés, les METAR, mis à jour chaque demi-heure pour chaque aéroport. Décode celui de Paris-Charles-de-Gaulle et décide si un petit avion peut partir à vue. La météo du campus, elle, est à la station météo.') + bulle(msg) +
          `<div class="card"><p class="ma-metar">${METAR.split(' ').map(x => `<span>${x}</span>`).join(' ')}</p><p class="hint">Aide : LFPG = l'aéroport · 181630Z = le 18 à 16 h 30 UTC · KT = nœuds · +RA = forte pluie · OVC = ciel couvert · 08/07 = température / point de rosée · Q0998 = pression en hectopascals.</p></div>
          <div class="card">${QM.map(([q, , ex], i) => `<div class="lb-q ${s.rep[i] == null ? '' : ok(i) ? 'bon' : 'faux'}"><b>${q}</b><div class="row" style="gap:6px"><input data-q="${i}" value="${H.esc(s.rep[i] ?? '')}" style="width:110px"><button class="btn" data-qv="${i}">Valider</button></div>${ok(i) ? `<small class="hint">✔ ${ex}</small>` : ''}</div>`).join('')}</div>
          <p><button class="btn" data-go="meteo">🌤️ Station météo du campus</button></p>`;
        liens(v);
        H.$$('[data-qv]', v).forEach(b => b.onclick = () => { const i = +b.dataset.qv, s2 = lire(K, { rep: {} }); s2.rep[i] = H.$(`[data-q="${i}"]`, v).value; ecrire(K, s2); if (QM.every((q, k) => norm(s2.rep[k] ?? '') === q[1])) { earn('lecteur-metar'); K$.gagner('metar', 6); log('Météo aéronautique : METAR décodé'); return draw(['ok', '✔ Bulletin décodé : vol à vue annulé, place aux instruments.']); } draw(norm(s2.rep[i]) === QM[i][1] ? null : ['faute', '✘ Relis le bulletin, morceau par morceau.']); });
      };
      draw();
    },
  });

  /* ======================= 7. LABORATOIRE DE PROPULSION ======================= */
  const MOTEURS = [['mono', 'Monoergol (hydrazine)', 220, 20, 400], ['bi', 'Biergol', 320, 40, 500], ['ion', 'Moteur ionique', 3000, 30, .2]];
  H.view('labo-propulsion', {
    title: 'Laboratoire de propulsion', icon: 'labo-propulsion', sub: 'L\'équation de la fusée', zone: 'Aérospatial',
    render(v) {
      const K = 'h51-propulsion', SEC = 500, CIBLE = 1500, MAX = 1000;
      let mot = 'mono', mp = 200, raf = 0;
      const draw = msg => {
        const s = lire(K, { ok: false }), M = MOTEURS.find(x => x[0] === mot), m0 = SEC + M[3] + mp, mf = SEC + M[3], dv = M[2] * 9.81 * Math.log(m0 / mf), duree = (m0 * dv / M[4]) / 3600;
        v.innerHTML = tete('labo-propulsion', '🔥 Laboratoire de propulsion', `Un satellite de ${SEC} kg doit changer d'orbite : il lui faut un gain de vitesse (Δv) d'au moins ${CIBLE} m/s, en moins d'une journée. Le lanceur accepte ${MAX} kg au maximum, moteur et carburant compris. Choisis le moteur et la quantité d'ergols. L'équation de Tsiolkovski fait le reste : Δv = Isp × g × ln(masse au départ / masse à vide).`) + bulle(msg) +
          `<div class="grid2"><div class="card"><canvas id="lp-c" class="lp-cv"></canvas></div>
            <div class="card"><h3>🧪 Le banc d'essai</h3><div class="row" style="gap:5px;flex-wrap:wrap">${MOTEURS.map(([k, n, isp]) => `<button class="btn ${mot === k ? 'primary' : ''}" data-m="${k}">${n} · Isp ${isp} s</button>`).join('')}</div>
              <label class="sx-l">Ergols : <b>${mp} kg</b><input type="range" min="0" max="700" step="10" value="${mp}" id="lp-mp"></label>
              <div class="stats ia-st"><div class="stat"><b style="color:${dv < CIBLE ? '#e0413c' : 'inherit'}">${Math.round(dv)} m/s</b><span>Δv / ${CIBLE}</span></div><div class="stat"><b style="color:${m0 > MAX ? '#e0413c' : 'inherit'}">${m0} kg</b><span>au décollage / ${MAX}</span></div><div class="stat"><b style="color:${duree > 24 ? '#e0413c' : 'inherit'}">${duree < 1 ? Math.round(duree * 60) + ' min' : duree < 48 ? Math.round(duree) + ' h' : Math.round(duree / 24) + ' jours'}</b><span>de poussée</span></div></div>
              <button class="btn primary" id="lp-ok">🚀 Lancer l'essai</button>${s.ok ? '<p>✅ Motorisation validée.</p>' : ''}</div></div>`;
        H.$$('[data-m]', v).forEach(b => b.onclick = () => { mot = b.dataset.m; draw(); });
        H.$('#lp-mp', v).oninput = e => { mp = +e.target.value; draw(); };
        H.$('#lp-ok', v).onclick = () => {
          if (m0 > MAX) return draw(['faute', `✘ ${m0} kg : le lanceur refuse, c'est trop lourd.`]);
          if (dv < CIBLE) return draw(['faute', `✘ ${Math.round(dv)} m/s seulement : pas assez pour changer d'orbite.`]);
          if (duree > 24) return draw(['faute', `✘ Le moteur ionique est très économe, mais sa poussée est minuscule : il lui faudrait des mois.`]);
          const s2 = lire(K, { ok: false }); s2.ok = true; ecrire(K, s2); earn('motoriste'); K$.gagner('propulsion', 6); log(`Labo propulsion : ${M[1]}, ${mp} kg d'ergols, ${Math.round(dv)} m/s`); draw(['ok', `✔ Essai réussi : ${Math.round(dv)} m/s avec ${mp} kg d'ergols.`]);
        };
        const cv = H.$('#lp-c', v), W = cv.clientWidth || 300, Hh = Math.round(W * .75), ctx = toile(v, '#lp-c', W, Hh);
        const frame = tm => { if (!v.isConnected || !ici('labo-propulsion')) return; ctx.fillStyle = '#1b1530'; ctx.fillRect(0, 0, W, Hh); const cx = W / 2, top = Hh * .12, h = Hh * .45, w = W * .16, fl = (mot === 'ion' ? .25 : mot === 'bi' ? 1 : .7) * (mp > 0 ? 1 : 0);
          ctx.fillStyle = '#e8e4f4'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx - w / 2, top + h); ctx.lineTo(cx - w / 2, top + h * .25); ctx.lineTo(cx, top); ctx.lineTo(cx + w / 2, top + h * .25); ctx.lineTo(cx + w / 2, top + h); ctx.closePath(); ctx.fill(); ctx.stroke();
          const niv = mp / 700; ctx.fillStyle = '#ff8a5b'; ctx.fillRect(cx - w / 2 + 5, top + h - 5 - (h * .6) * niv, w - 10, (h * .6) * niv);
          ctx.fillStyle = '#9aa5b1'; ctx.beginPath(); ctx.moveTo(cx - w * .3, top + h); ctx.lineTo(cx - w * .45, top + h + 18); ctx.lineTo(cx + w * .45, top + h + 18); ctx.lineTo(cx + w * .3, top + h); ctx.fill(); ctx.stroke();
          if (fl) for (let i = 0; i < 3; i++) { const L = (Hh * .3) * fl * (1 + .15 * Math.sin(tm / 60 + i)); ctx.fillStyle = mot === 'ion' ? ['#7cf0ff', '#3d8bff', '#ffffff'][i] : ['#ff5a1f', '#ffcb3b', '#fff6cc'][i]; ctx.beginPath(); ctx.moveTo(cx - w * .4 * (1 - i * .3), top + h + 18); ctx.quadraticCurveTo(cx, top + h + 18 + L * (1 - i * .25) * 1.2, cx + w * .4 * (1 - i * .3), top + h + 18); ctx.fill(); }
          raf = requestAnimationFrame(frame); };
        cancelAnimationFrame(raf); raf = requestAnimationFrame(frame);
      };
      draw();
    },
  });

  /* ======================= 8. ATELIER DE NAVIGATION ======================= */
  const BAL = [['A', 'VOR Alpha', 90, 260], ['B', 'VOR Bravo', 330, 90]];
  const relev = (b, x, y) => (Math.round(Math.atan2(x - b[2], -(y - b[3])) * 180 / Math.PI) + 360) % 360;
  const inter = (r1, r2) => { const [a, b] = BAL, d1 = [Math.sin(r1 * Math.PI / 180), -Math.cos(r1 * Math.PI / 180)], d2 = [Math.sin(r2 * Math.PI / 180), -Math.cos(r2 * Math.PI / 180)], det = d1[0] * -d2[1] - d1[1] * -d2[0]; if (Math.abs(det) < .2) return null; const tx = b[2] - a[2], ty = b[3] - a[3], t = (tx * -d2[1] - ty * -d2[0]) / det; return [a[2] + d1[0] * t, a[3] + d1[1] * t]; };
  H.view('atelier-navigation', {
    title: 'Atelier de navigation', icon: 'atelier-navigation', sub: 'Se positionner avec deux balises', zone: 'Aérospatial',
    render(v) {
      const K = 'h51-navigation';
      const exo = n => { const r = rng('nav' + jour() + n); for (;;) { const x = 60 + r() * 300, y = 40 + r() * 220, r1 = Math.round(relev(BAL[0], x, y) / 5) * 5, r2 = Math.round(relev(BAL[1], x, y) / 5) * 5, p = inter(r1, r2); if (p && p[0] > 20 && p[0] < 400 && p[1] > 20 && p[1] < 290) return { r1, r2, p }; } };
      let curseur = null;
      const draw = msg => {
        const s = lire(K, { n: 0, ok: 0 }), e = exo(s.n);
        v.innerHTML = tete('atelier-navigation', '🧭 Atelier de navigation', 'Avant le GPS (et quand il est brouillé), les pilotes se repèrent avec des balises radio au sol, les VOR. Chaque balise indique sur quel « radial » tu te trouves : la direction, en degrés, qui va de la balise jusqu\'à toi (0 = nord, 90 = est). Deux radials qui se croisent donnent ta position. Clique où tu te trouves.') + bulle(msg) +
          `<div class="card"><p><b>📻 Radial ${String(e.r1).padStart(3, '0')}° de ${BAL[0][1]} · radial ${String(e.r2).padStart(3, '0')}° de ${BAL[1][1]}</b></p><svg viewBox="0 0 420 310" class="an-svg" id="an-z"><rect width="420" height="310" rx="10" fill="#cfe9c4"/><path d="M0 200q120 -40 200 10t220 -30V310H0z" fill="#a9d6f5"/><path d="M60 0q30 80 -10 160t30 150" fill="none" stroke="#e6c46e" stroke-width="6"/>${BAL.map(b => `<g><circle cx="${b[2]}" cy="${b[3]}" r="30" fill="none" stroke="${INK}" stroke-width="1.5" stroke-dasharray="3 3"/>${[0, 90, 180, 270].map(a => `<text x="${b[2] + Math.sin(a * Math.PI / 180) * 40}" y="${b[3] - Math.cos(a * Math.PI / 180) * 40 + 4}" text-anchor="middle" font-size="10" font-family="Fredoka,sans-serif" fill="${INK}">${a}</text>`).join('')}<path d="M${b[2]} ${b[3] - 9}l8 14h-16z" fill="#5b8def" stroke="${INK}" stroke-width="2"/><text x="${b[2] + 12}" y="${b[3] + 18}" font-size="12" font-family="Fredoka,sans-serif" font-weight="600" fill="${INK}">${b[0]}</text></g>`).join('')}
              <text x="405" y="22" text-anchor="end" font-size="14" font-family="Fredoka,sans-serif" font-weight="700" fill="${INK}">N ↑</text>${curseur ? BAL.map(b => `<line x1="${b[2]}" y1="${b[3]}" x2="${curseur[0]}" y2="${curseur[1]}" stroke="#5b8def" stroke-width="1.5" stroke-dasharray="4 3"/>`).join('') + `<circle cx="${curseur[0]}" cy="${curseur[1]}" r="5" fill="#ffcb3b" stroke="${INK}" stroke-width="2"/>` : ''}</svg>
            <p class="hint" id="an-l">${curseur ? `Depuis A : ${relev(BAL[0], ...curseur)}° · depuis B : ${relev(BAL[1], ...curseur)}°` : 'Survole la carte : les radials du point visé s\'affichent ici.'}</p><p class="hint">Positions trouvées : ${s.ok} / 3</p></div>`;
        const z = H.$('#an-z', v), pt = ev => { const m = z.getScreenCTM().inverse(), p = z.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; const q = p.matrixTransform(m); return [q.x, q.y]; };
        z.onpointermove = ev => { const [x, y] = pt(ev); H.$('#an-l', v).textContent = `Depuis A : ${relev(BAL[0], x, y)}° · depuis B : ${relev(BAL[1], x, y)}°`; };
        z.onclick = ev => { curseur = pt(ev); const d = Math.hypot(curseur[0] - e.p[0], curseur[1] - e.p[1]); if (d > 18) return draw(['faute', `✘ Pas tout à fait : vérifie le radial de chaque balise.`]); const s2 = lire(K, { n: 0, ok: 0 }); s2.n++; s2.ok = Math.min(3, s2.ok + 1); ecrire(K, s2); curseur = null; if (s2.ok >= 3) { earn('navigateur-vor'); K$.gagner('navigation', 6); log('Atelier de navigation : trois positions trouvées aux VOR'); } draw(['ok', s2.ok >= 3 ? '✔ Trois positions sur trois : tu sais naviguer sans GPS.' : '✔ Position trouvée ! Nouvelle position à retrouver.']); };
      };
      draw();
    },
  });

  /* ======================= 9. CARTOGRAPHIE ORBITALE ======================= */
  const ZC = [['z1', 'Delta du fleuve', 60, 60], ['z2', 'Volcan', 160, 40], ['z3', 'Glacier', 270, 55], ['z4', 'Forêt', 340, 150], ['z5', 'Port', 230, 200], ['z6', 'Désert', 90, 190]];
  const PASS = [['P1', 'Passage de 08 h 12', ['z1', 'z2', 'z3']], ['P2', 'Passage de 09 h 47', ['z3', 'z4']], ['P3', 'Passage de 11 h 21', ['z4', 'z5', 'z6']], ['P4', 'Passage de 12 h 55', ['z1', 'z6']], ['P5', 'Passage de 14 h 30', ['z2', 'z5']]];
  H.view('cartographie-orbitale', {
    title: 'Centre de cartographie orbitale', icon: 'cartographie-orbitale', sub: 'Couvrir toutes les zones en un minimum de passages', zone: 'Aérospatial',
    render(v) {
      const K = 'h51-carto-orb';
      let pris = new Set();
      const draw = msg => {
        const s = lire(K, { ok: false }), cou = new Set([...pris].flatMap(p => PASS.find(x => x[0] === p)[2]));
        v.innerHTML = tete('cartographie-orbitale', '🗺️ Centre de cartographie orbitale', 'Le satellite d\'observation prend des images en bandes, à chaque passage au-dessus de la région. Chaque passage coûte du temps d\'antenne et de la mémoire à bord. Il faut photographier les six zones de la commande avec le moins de passages possible.') + bulle(msg) +
          `<div class="grid2"><div class="card"><svg viewBox="0 0 420 260" class="co-svg"><rect width="420" height="260" rx="10" fill="#d9ecc9"/>${[...pris].map(p => { const z = PASS.find(x => x[0] === p)[2].map(id => ZC.find(x => x[0] === id)); return `<polyline points="${z.map(x => x[2] + ',' + x[3]).join(' ')}" fill="none" stroke="#5b8def55" stroke-width="44" stroke-linecap="round" stroke-linejoin="round"/>`; }).join('')}${ZC.map(([id, n, x, y]) => `<g><circle cx="${x}" cy="${y}" r="16" fill="${cou.has(id) ? '#5ed38a' : '#fff'}" stroke="${INK}" stroke-width="3"/><text x="${x}" y="${y + 5}" text-anchor="middle" font-size="13" font-family="Fredoka,sans-serif" font-weight="700" fill="${INK}">${id.slice(1)}</text><text x="${x}" y="${y + 32}" text-anchor="middle" font-size="11" font-family="Fredoka,sans-serif" fill="${INK}">${n}</text></g>`).join('')}</svg></div>
            <div class="card"><h3>🛰️ Passages du jour</h3>${PASS.map(([id, n, z]) => `<label class="tc-v"><input type="checkbox" data-pa="${id}" ${pris.has(id) ? 'checked' : ''}> <b>${n}</b> · zones ${z.map(x => x.slice(1)).join(', ')}</label>`).join('')}<p>Zones couvertes : <b>${cou.size} / 6</b> · passages : <b>${pris.size}</b></p><button class="btn primary" id="co-ok">📤 Envoyer le plan au satellite</button>${s.ok ? '<p>✅ Plan optimal envoyé.</p>' : ''}</div></div>`;
        H.$$('[data-pa]', v).forEach(c => c.onchange = () => { c.checked ? pris.add(c.dataset.pa) : pris.delete(c.dataset.pa); draw(); });
        H.$('#co-ok', v).onclick = () => { if (cou.size < 6) return draw(['faute', `✘ Il manque ${6 - cou.size} zone(s).`]); if (pris.size > 2) return draw(['faute', `✘ Tout est couvert, mais avec ${pris.size} passages. On peut faire mieux.`]); ecrire(K, { ok: true }); earn('cartographe-orbital'); K$.gagner('carto', 6); log('Cartographie orbitale : six zones en deux passages'); draw(['ok', '✔ Deux passages suffisent. C\'est un problème de « couverture d\'ensemble », un classique de l\'optimisation.']); };
      };
      draw();
    },
  });

  /* ======================= 10. CONTRÔLE DES MISSIONS ======================= */
  const CONSOLES = [['c0', '🌬️ <b>Météo</b> : vent en altitude 45 nœuds, limite du lanceur 50 nœuds.', 'go', 'Sous la limite : GO.'], ['c1', '🔥 <b>Propulsion</b> : pressions des réservoirs nominales.', 'go', 'Tout est nominal : GO.'], ['c2', '🔐 <b>Sécurité informatique</b> : le certificat de la liaison de télécommande a expiré cette nuit. Sans lui, les ordres envoyés au lanceur ne peuvent pas être authentifiés.', 'nogo', 'Sans authentification des commandes, pas de lancement : NO-GO jusqu\'au renouvellement.'], ['c3', '🚢 <b>Sauvegarde</b> : un bateau de pêche est entré dans la zone d\'exclusion maritime.', 'nogo', 'Des débris pourraient retomber sur lui : NO-GO tant qu\'il n\'est pas sorti.'], ['c4', '🧭 <b>Guidage</b> : centrales inertielles alignées.', 'go', 'GO.']];
  H.view('controle-missions', {
    title: 'Salle de contrôle des missions spatiales', icon: 'controle-missions', sub: 'Le tour de table GO / NO-GO', zone: 'Aérospatial',
    render(v) {
      const K = 'h51-missions-sp';
      const draw = msg => {
        const s = lire(K, { fin: '' }), dec = lire('h51-missions-sp-go', { rep: {} }), tout = CONSOLES.every(c => dec.rep[c[0]] === c[2]);
        const d = decisions(v, 'h51-missions-sp-go', CONSOLES, [['go', '🟢 GO'], ['nogo', '🔴 NO-GO']], () => {});
        v.innerHTML = tete('controle-missions', '🎛️ Salle de contrôle des missions spatiales', 'T-10 minutes avant le lancement de la mission HÉLIX-1. Le directeur de vol fait le tour des consoles : chacune répond GO (prête) ou NO-GO (problème). Un seul NO-GO suffit pour arrêter le compte à rebours. Écoute chaque console, puis prends la décision finale.') + bulle(msg) +
          `<div class="card mc-ecran"><b class="mc-t">T-00:10:00 · HÉLIX-1</b></div><div class="card"><h3>🎧 Tour de table</h3>${d.html}</div>
          <div class="card"><h3>📢 Décision du directeur de vol</h3>${s.fin ? `<p>✅ ${s.fin}</p>` : `<div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn" data-fin="go">🚀 Lancement autorisé</button><button class="btn" data-fin="hold">⏸️ Lancement reporté</button></div>${tout ? '' : '<p class="hint">Fais d\'abord le tour de toutes les consoles sans erreur.</p>'}`}</div>
          <p><button class="btn" data-go="station-orbitale">🛰️ Station orbitale</button> <button class="btn" data-go="atelier-spatial">🔩 Atelier spatial</button></p>`;
        d.lier(draw); liens(v);
        H.$$('[data-fin]', v).forEach(b => b.onclick = () => { if (!tout) return draw(['faute', 'Pas avant d\'avoir entendu toutes les consoles.']); if (b.dataset.fin === 'go') return draw(['faute', '✘ Deux consoles sont NO-GO : on ne lance pas.']); ecrire(K, { fin: 'Lancement reporté : nouveau certificat et zone dégagée avant la prochaine fenêtre de tir.' }); earn('directeur-de-vol'); K$.gagner('missions-sp', 8); log('Contrôle des missions : lancement reporté à bon escient'); draw(['ok', '✔ « Hold, hold, hold. » Bonne décision : mieux vaut un lancement reporté qu\'une mission perdue.']); });
      };
      draw();
    },
  });
})();
