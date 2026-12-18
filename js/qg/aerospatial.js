// Aérospatial : hangar aéronautique, atelier spatial, station orbitale, simulateur de vol.
(() => {
  const { lire, ecrire, hash, rng, jour, bulle, ordre, decisions } = H.kit;
  const C = '#5b8def', tete = H.kit.tete('Aérospatial', '✈️', C), K$ = H.kit.caisse('h51-aero-gains');
  H.aero = { gains: K$.total };
  const log = t => H.journal?.log('aero', t), earn = b => H.journal?.earn(b);
  const ici = id => location.hash.slice(1) === id;
  const INK = '#2b2340';
  const toile = (v, sel, w, h) => { const cv = H.$(sel, v), r = devicePixelRatio || 1; cv.width = w * r; cv.height = h * r; const ctx = cv.getContext('2d'); ctx.scale(r, r); return ctx; };
  const liens = v => H.$$('[data-go]', v).forEach(b => b.onclick = () => { location.hash = b.dataset.go; });

  /* ======================= 1. HANGAR AÉRONAUTIQUE ======================= */
  const BAIES = [['A', 'Baie A', 40], ['B', 'Baie B', 30], ['C', 'Baie C', 20], ['D', 'Baie D', 12], ['M', '🔧 Zone maintenance', 38]];
  const AVIONS = [['a320', 'Airbus A320', 36, 'Visite des 600 heures faite il y a 120 heures.', false], ['atr', 'ATR 72', 27, 'Visite des 600 heures dépassée de 14 heures.', true], ['falcon', 'Falcon 900', 19, 'Carnet à jour.', false], ['h135', 'Hélicoptère H135', 10, 'Carnet à jour (diamètre du rotor).', false], ['cessna', 'Cessna 172', 11, 'Carnet à jour.', false]];
  H.view('hangar-aero', {
    title: 'Hangar aéronautique', icon: 'hangar-aero', sub: 'Ranger les appareils au bon endroit', zone: 'Aérospatial',
    render(v) {
      const K = 'h51-hangar-aero';
      const draw = msg => {
        const s = lire(K, { place: {}, ok: 0 });
        const occ = b => AVIONS.find(a => s.place[a[0]] === b);
        v.innerHTML = tete('hangar-aero', '🛩️ Hangar aéronautique', 'Cinq appareils arrivent pour la nuit. Chaque baie a une largeur maximale, et un appareil ne rentre que si son envergure tient dedans. Lis aussi les carnets de route : un appareil dont la visite obligatoire est dépassée n\'a plus le droit de voler, il part en zone maintenance.') + bulle(msg) +
          `<div class="card"><svg viewBox="0 0 520 190" class="ha-svg"><rect width="520" height="190" rx="12" fill="#d9dde8" stroke="${INK}" stroke-width="3"/>${BAIES.map(([id, n, w], i) => { const x = 10 + i * 102, a = occ(id); return `<rect x="${x}" y="30" width="96" height="150" rx="8" fill="${id === 'M' ? '#ffe2b8' : '#eef1f8'}" stroke="${INK}" stroke-width="2.5" stroke-dasharray="${a ? '0' : '6 4'}"/><text x="${x + 48}" y="22" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="15" font-weight="600" fill="${INK}">${id === 'M' ? '🔧' : id} · ${w} m</text>${a ? `<text x="${x + 48}" y="${105 + a[2] * .4}" text-anchor="middle" font-size="${22 + a[2] * 1.4}">${a[0] === 'h135' ? '🚁' : '✈️'}</text><text x="${x + 48}" y="172" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="11" fill="${INK}">${a[1]}</text>` : ''}`; }).join('')}</svg></div>
          <div class="card"><h3>📋 Les arrivées</h3><table class="sc-tab"><tr><th>Appareil</th><th>Envergure</th><th>Carnet de route</th><th>Place</th></tr>${AVIONS.map(([id, n, e, carnet]) => `<tr><td><b>${n}</b></td><td>${e} m</td><td>${carnet}</td><td><select data-av="${id}"><option value="">—</option>${BAIES.map(([b, nb]) => `<option value="${b}" ${s.place[id] === b ? 'selected' : ''}>${nb}</option>`).join('')}</select></td></tr>`).join('')}</table>
            <div class="row" style="gap:6px;margin-top:8px"><button class="btn primary" id="ha-ok">✅ Fermer le hangar pour la nuit</button><button class="btn" id="ha-rz">↺ Tout vider</button></div><p class="hint">Nuits réussies : ${s.ok}. Le suivi des avions en vol, lui, passe par la tour de contrôle et les transpondeurs.</p></div>`;
        H.$$('[data-av]', v).forEach(sel => sel.onchange = () => { const s2 = lire(K, { place: {}, ok: 0 }); for (const k in s2.place) if (s2.place[k] === sel.value && k !== sel.dataset.av) delete s2.place[k]; if (sel.value) s2.place[sel.dataset.av] = sel.value; else delete s2.place[sel.dataset.av]; ecrire(K, s2); draw(); });
        H.$('#ha-rz', v).onclick = () => { const s2 = lire(K, { place: {}, ok: 0 }); s2.place = {}; ecrire(K, s2); draw(); };
        H.$('#ha-ok', v).onclick = () => {
          const s2 = lire(K, { place: {}, ok: 0 });
          for (const [id, n, e, , panne] of AVIONS) {
            const b = BAIES.find(x => x[0] === s2.place[id]);
            if (!b) return draw(['faute', `✘ ${n} n'a pas de place.`]);
            if (e > b[2]) return draw(['faute', `✘ ${n} (${e} m) ne rentre pas dans ${b[1]} (${b[2]} m).`]);
            if (panne && b[0] !== 'M') return draw(['faute', `✘ ${n} a dépassé sa visite obligatoire : il doit aller en zone maintenance.`]);
            if (!panne && b[0] === 'M') return draw(['faute', `✘ ${n} est en règle : garde la zone maintenance pour l'appareil qui en a besoin.`]);
          }
          s2.ok++; ecrire(K, s2); earn('chef-de-hangar'); K$.gagner('hangar-' + jour(), 6); log('Hangar aéronautique : cinq appareils rangés'); draw(['ok', '✔ Tout le monde est rangé, et l\'ATR 72 passera sa visite demain matin.']);
        };
      };
      draw();
    },
  });

  /* ======================= 2. ATELIER SPATIAL ======================= */
  const PIECES = [
    ['energie', '☀️ Panneaux solaires', [['p20', 'Petits panneaux · 4 kg · produisent 20 W', 4, -20], ['p40', 'Grands panneaux · 9 kg · produisent 40 W', 9, -40]]],
    ['batterie', '🔋 Batterie', [['b20', 'Batterie 20 Wh · 2 kg', 2, 0], ['b60', 'Batterie 60 Wh · 5 kg', 5, 0]]],
    ['charge', '📷 Charge utile', [['cam', 'Caméra d\'observation · 8 kg · 15 W', 8, 15], ['radar', 'Radar · 25 kg · 45 W', 25, 45]]],
    ['radio', '📡 Radio', [['uhf', 'Radio UHF non chiffrée · 1 kg · 5 W', 1, 5, 'clair'], ['bs', 'Radio bande S chiffrée · 3 kg · 10 W', 3, 10]]],
    ['obc', '🧠 Ordinateur de bord', [['std', 'Standard · 2 kg · 5 W', 2, 5, 'nonsigne'], ['sb', 'Avec démarrage sécurisé · 2 kg · 6 W', 2, 6]]]];
  const ETAPES_AS = ['Contrôler les pièces à leur réception', 'Monter la structure et l\'énergie', 'Câbler l\'ordinateur de bord et la radio', 'Installer le logiciel signé', 'Essais de vibrations (simulation du décollage)', 'Essais en vide thermique', 'Mettre en conteneur pour le lancement'];
  H.view('atelier-spatial', {
    title: 'Atelier spatial', icon: 'atelier-spatial', sub: 'Assembler un satellite', zone: 'Aérospatial',
    render(v) {
      const K = 'h51-atelier-spatial', D = { choix: {}, conf: false };
      const fin = () => { const s2 = lire(K, D); if (s2.conf) { earn('assembleur-satellite'); K$.gagner('satellite', 8); log('Atelier spatial : satellite conçu et assemblé'); } };
      const draw = msg => {
        const s = lire(K, D), ch = PIECES.map(([k, , opts]) => opts.find(o => o[0] === s.choix[k])).filter(Boolean);
        const masse = 6 + ch.reduce((a, o) => a + o[2], 0), conso = ch.filter(o => o[3] > 0).reduce((a, o) => a + o[3], 0), prod = -ch.filter(o => o[3] < 0).reduce((a, o) => a + o[3], 0);
        const o = ordre(v, 'h51-atelier-ordre', ETAPES_AS, fin);
        const grand = s.choix.energie === 'p40';
        v.innerHTML = tete('atelier-spatial', '🛰️ Atelier spatial', 'Dans la salle blanche, on assemble un petit satellite d\'observation. Le cahier des charges est strict : 30 kg au maximum (la structure en pèse déjà 6), les panneaux doivent produire au moins ce que les équipements consomment, et la sécurité impose une liaison radio chiffrée et un ordinateur qui ne démarre qu\'un logiciel signé.') + bulle(msg) +
          `<div class="grid2"><div class="card"><svg viewBox="0 0 300 170" class="as-sat"><rect width="300" height="170" rx="12" fill="#0b1020"/><rect x="${grand ? 10 : 40}" y="70" width="${grand ? 95 : 65}" height="30" fill="${s.choix.energie ? '#3d6cff' : '#333'}" stroke="#fff" stroke-width="2"/><rect x="195" y="70" width="${grand ? 95 : 65}" height="30" fill="${s.choix.energie ? '#3d6cff' : '#333'}" stroke="#fff" stroke-width="2"/><path d="M105 85h20M175 85h20" stroke="#fff" stroke-width="3"/><rect x="125" y="55" width="50" height="60" rx="5" fill="#ffcb3b" stroke="${INK}" stroke-width="3"/>${s.choix.charge ? `<circle cx="150" cy="125" r="${s.choix.charge === 'radar' ? 16 : 9}" fill="#9aa5b1" stroke="#fff" stroke-width="2"/>` : ''}${s.choix.radio ? `<path d="M150 55v-20" stroke="#fff" stroke-width="3"/><circle cx="150" cy="32" r="5" fill="${s.choix.radio === 'bs' ? '#5ed38a' : '#ff8a5b'}"/>` : ''}${s.choix.obc ? `<rect x="138" y="75" width="24" height="18" rx="3" fill="${INK}"/><text x="150" y="88" text-anchor="middle" font-size="10">${s.choix.obc === 'sb' ? '🔒' : '⚙️'}</text>` : ''}</svg>
              <div class="stats ia-st"><div class="stat"><b style="color:${masse > 30 ? '#e0413c' : 'inherit'}">${masse} kg</b><span>masse / 30</span></div><div class="stat"><b style="color:${conso > prod ? '#e0413c' : 'inherit'}">${prod} W</b><span>produits</span></div><div class="stat"><b>${conso} W</b><span>consommés</span></div></div></div>
            <div class="card"><h3>🧩 Les pièces</h3>${PIECES.map(([k, n, opts]) => `<p><b>${n}</b><br>${opts.map(([id, l]) => `<button class="btn ${s.choix[k] === id ? 'primary' : ''}" data-p="${k}|${id}" style="margin:3px 3px 0 0">${l}</button>`).join('')}</p>`).join('')}<button class="btn primary" id="as-ok">✅ Valider la conception</button></div></div>
          <div class="card"><h3>🔩 Assemblage et essais</h3>${s.conf ? o.html : '<p class="hint">Valide d\'abord une conception conforme au cahier des charges.</p>'}</div>
          <p><button class="btn" data-go="station-orbitale">🛰️ Station orbitale</button> <button class="btn" data-go="surveillance-orbitale">🌍 Surveillance orbitale</button></p>`;
        if (s.conf) o.lier(draw);
        liens(v);
        H.$$('[data-p]', v).forEach(b => b.onclick = () => { const [k, id] = b.dataset.p.split('|'), s2 = lire(K, D); s2.choix[k] = id; s2.conf = false; ecrire(K, s2); ecrire('h51-atelier-ordre', { fait: [] }); draw(); });
        H.$('#as-ok', v).onclick = () => {
          const s2 = lire(K, D), c2 = PIECES.map(([k, , opts]) => opts.find(o2 => o2[0] === s2.choix[k]));
          if (c2.some(x => !x)) return draw(['faute', '✘ Il manque des pièces.']);
          if (c2.some(x => x[4] === 'clair')) return draw(['faute', '✘ La radio UHF n\'est pas chiffrée : n\'importe qui pourrait écouter ou envoyer des ordres au satellite.']);
          if (c2.some(x => x[4] === 'nonsigne')) return draw(['faute', '✘ L\'ordinateur standard démarre n\'importe quel logiciel : il faut le démarrage sécurisé.']);
          if (masse > 30) return draw(['faute', `✘ ${masse} kg : trop lourd pour le lanceur.`]);
          if (conso > prod) return draw(['faute', `✘ Les équipements consomment ${conso} W, les panneaux n'en produisent que ${prod}.`]);
          s2.conf = true; ecrire(K, s2); draw(['ok', `✔ Conception validée : ${masse} kg, ${prod} W produits pour ${conso} W consommés. Passe à l'assemblage.`]);
        };
      };
      draw();
    },
  });

  /* ======================= 3. STATION ORBITALE ======================= */
  const PARIS = [48.85, 2.35], RAYON = 22, DUREE = 720;
  const rad = d => d * Math.PI / 180, deg = r => r * 180 / Math.PI;
  const SATS = () => { const r = rng('orb' + jour()); return [['ALCYON-3', 97.4, 95, '#00c2ff'], ['MÉTÉO-9', 51.6, 92, '#ffcb3b'], ['VEGA-2', 65, 101, '#ff8a5b']].map(([n, inc, P, c]) => ({ n, inc, P, c, u0: r() * 6.28, l0: r() * 360 - 180 })); };
  const pos = (s, t) => { const u = s.u0 + 2 * Math.PI * t / s.P, i = rad(s.inc), lat = deg(Math.asin(Math.sin(i) * Math.sin(u))); let lon = s.l0 + deg(Math.atan2(Math.cos(i) * Math.sin(u), Math.cos(u))) - 360 * t / 1436; lon = ((lon + 540) % 360) - 180; return [lat, lon]; };
  const ecart = ([a, b], [c, d]) => deg(Math.acos(Math.min(1, Math.sin(rad(a)) * Math.sin(rad(c)) + Math.cos(rad(a)) * Math.cos(rad(c)) * Math.cos(rad(b - d)))));
  H.view('station-orbitale', {
    title: 'Station orbitale', icon: 'station-orbitale', sub: 'Suivre le passage des satellites', zone: 'Aérospatial',
    render(v) {
      const K = 'h51-station-orb', S = SATS();
      const premier = (() => { for (let t = 0; t <= DUREE; t++) for (const s of S) if (ecart(pos(s, t), PARIS) < RAYON) return [s.n, t]; return null; })();
      let t = 0;
      const draw = msg => {
        const st = lire(K, { fait: '' }), fait = st.fait === jour();
        v.innerHTML = tete('station-orbitale', '🛰️ Station orbitale', 'Réplique du module de suivi d\'une station spatiale. Trois satellites font le tour de la Terre en une heure et demie environ, pendant que la Terre tourne en dessous : leur trace au sol se décale à chaque tour. Une liaison avec l\'antenne de Paris n\'est possible que lorsqu\'un satellite passe dans le cercle de visibilité. Les alertes de collision sont traitées en Surveillance orbitale.') + bulle(msg) +
          `<div class="card"><canvas id="so2-c" class="so2-cv"></canvas><input type="range" min="0" max="${DUREE}" value="${t}" id="so2-t" style="width:100%"><p class="hint" id="so2-l"></p></div>
          <div class="card"><h3>📡 Prochaine liaison</h3>${fait ? `<p>✅ Liaison planifiée : ${premier[0]} à T+${premier[1]} min.</p>` : premier ? `<p>Quel satellite passera le premier au-dessus de Paris, et à quelle minute entre-t-il dans le cercle ?</p><div class="row" style="gap:6px;flex-wrap:wrap">${S.map(s => `<label><input type="radio" name="so2-s" value="${s.n}"> <b style="color:${s.c}">●</b> ${s.n}</label>`).join('')}</div><div class="row" style="gap:6px;margin-top:6px"><input type="number" id="so2-m" min="0" max="${DUREE}" placeholder="minute" style="width:110px"><button class="btn primary" id="so2-ok">Planifier la liaison</button></div><p class="hint">Fais glisser le curseur du temps et regarde quand un point entre dans le cercle (à 3 minutes près).</p>` : '<p class="hint">Aucun passage sur les 12 prochaines heures.</p>'}</div>
          <p><button class="btn" data-go="satellite">📡 Station satellite</button> <button class="btn" data-go="surveillance-orbitale">🌍 Surveillance orbitale</button> <button class="btn" data-go="atelier-spatial">🔩 Atelier spatial</button></p>`;
        liens(v);
        const cv = H.$('#so2-c', v), W = cv.clientWidth || 600, Hh = Math.round(W / 2), ctx = toile(v, '#so2-c', W, Hh);
        const X = lon => (lon + 180) / 360 * W, Y = lat => (90 - lat) / 180 * Hh;
        const peindre = () => {
          ctx.fillStyle = '#123a52'; ctx.fillRect(0, 0, W, Hh); ctx.strokeStyle = '#ffffff22'; ctx.lineWidth = 1;
          for (let l = -180; l <= 180; l += 30) { ctx.beginPath(); ctx.moveTo(X(l), 0); ctx.lineTo(X(l), Hh); ctx.stroke(); }
          for (let l = -90; l <= 90; l += 30) { ctx.beginPath(); ctx.moveTo(0, Y(l)); ctx.lineTo(W, Y(l)); ctx.stroke(); }
          ctx.fillStyle = '#ffffff55'; ctx.beginPath(); for (let a = 0; a <= 360; a += 5) { let la = PARIS[0], lo = PARIS[1]; const b = rad(a), d = rad(RAYON), p1 = rad(la); const lat2 = Math.asin(Math.sin(p1) * Math.cos(d) + Math.cos(p1) * Math.sin(d) * Math.cos(b)); const lon2 = lo + deg(Math.atan2(Math.sin(b) * Math.sin(d) * Math.cos(p1), Math.cos(d) - Math.sin(p1) * Math.sin(lat2))); a ? ctx.lineTo(X(lon2), Y(deg(lat2))) : ctx.moveTo(X(lon2), Y(deg(lat2))); } ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(X(PARIS[1]), Y(PARIS[0]), 4, 0, 7); ctx.fill(); ctx.font = '600 11px Fredoka,sans-serif'; ctx.fillText('Paris', X(PARIS[1]) + 6, Y(PARIS[0]) - 4);
          const vis = [];
          S.forEach(s => { ctx.fillStyle = s.c; for (let k = t - 60; k <= t; k += 2) { if (k < 0) continue; const [la, lo] = pos(s, k); ctx.globalAlpha = .2 + .6 * (k - t + 60) / 60; ctx.fillRect(X(lo) - 1, Y(la) - 1, 2.5, 2.5); } ctx.globalAlpha = 1; const p = pos(s, t); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(X(p[1]), Y(p[0]), 6, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.fillText(s.n, X(p[1]) + 8, Y(p[0]) + 4); if (ecart(p, PARIS) < RAYON) vis.push(s.n); });
          H.$('#so2-l', v).textContent = `T+${t} min (${Math.floor(t / 60)} h ${String(t % 60).padStart(2, '0')}) · ${vis.length ? '📶 En visibilité : ' + vis.join(', ') : 'Aucun satellite en visibilité'}`;
        };
        peindre();
        H.$('#so2-t', v).oninput = e => { t = +e.target.value; peindre(); };
        const ok = H.$('#so2-ok', v); if (ok) ok.onclick = () => { const n = H.$('[name=so2-s]:checked', v)?.value, m = +H.$('#so2-m', v).value; if (!n) return draw(['faute', 'Choisis un satellite.']); if (n !== premier[0]) return draw(['faute', `✘ ${n} n'est pas le premier à passer. Rejoue le temps depuis T+0.`]); if (Math.abs(m - premier[1]) > 3) return draw(['faute', `✘ Le bon satellite, mais pas la bonne minute.`]); ecrire(K, { fait: jour() }); earn('suiveur-orbital'); K$.gagner('station-' + jour(), 6); log(`Station orbitale : liaison planifiée avec ${n}`); draw(['ok', `✔ Liaison planifiée avec ${n} à T+${premier[1]} min.`]); };
      };
      draw();
    },
  });

  /* ======================= 4. SIMULATEUR DE VOL ======================= */
  const PANNES = [['v0', '🛰️ Le GPS place l\'avion 40 km à l\'est, alors que la centrale inertielle et les balises radio sont d\'accord entre elles. Une zone de brouillage est signalée.', 'croiser', 'Brouillage ou leurre GPS : on se fie aux autres moyens de navigation qui concordent, et on le signale au contrôle.'], ['v1', '✈️ L\'écran de trafic montre un avion en approche face à vous, mais le contrôleur aérien ne le voit pas sur son radar.', 'verifier', 'Les messages ADS-B ne sont pas authentifiés et peuvent être falsifiés : on demande confirmation au contrôle avant de manœuvrer.'], ['v2', '💾 Une clé USB « Mise à jour cartes 2027 » traîne dans le cockpit. Il faudrait la brancher sur la tablette de vol.', 'refuser', 'Une mise à jour ne vient que du canal officiel de la compagnie, jamais d\'une clé trouvée.']];
  H.view('simulateur-vol', {
    title: 'Simulateur de vol', icon: 'simulateur-vol', sub: 'Tenir l\'altitude puis gérer les instruments', zone: 'Aérospatial',
    render(v) {
      const K = 'h51-simvol';
      let alt = 1000, vs = 0, pitch = 0, tenue = 0, tic = null, temps = 0;
      const CIBLE = 3000, MARGE = 150, BUT = 30;
      let peindre = () => {};
      const step = () => {
        if (!v.isConnected || !ici('simulateur-vol')) { clearInterval(tic); tic = null; return; }
        const dt = .4; temps += dt;
        const turb = Math.sin(temps * .7) * 80 + Math.sin(temps * 2.3) * 40;
        vs += ((pitch * 250 + turb) - vs) * .25; alt = Math.max(0, alt + vs / 60 * dt);
        if (Math.abs(alt - CIBLE) <= MARGE) tenue += dt; else tenue = 0;
        peindre();
        if (tenue >= BUT) { clearInterval(tic); tic = null; const s2 = lire(K, { record: 0 }); s2.record = 1; ecrire(K, s2); earn('pilote-virtuel'); K$.gagner('simvol-' + jour(), 6); log('Simulateur de vol : altitude tenue 30 secondes'); draw(['ok', '✔ Altitude tenue. Bel atterrissage en douceur… dans le simulateur.']); }
      };
      const draw = msg => {
        const s = lire(K, { record: 0 });
        const d = decisions(v, 'h51-simvol-pannes', PANNES, [['croiser', '🧭 Croiser avec les autres instruments'], ['verifier', '📻 Demander confirmation au contrôle'], ['refuser', '⛔ Refuser'], ['suivre', '➡️ Suivre l\'indication']], () => { earn('instruments-croises'); K$.gagner('simvol-pannes', 6); log('Simulateur de vol : pannes d\'instruments bien gérées'); });
        v.innerHTML = tete('simulateur-vol', '🕹️ Simulateur de vol', 'Une cabine de simulateur, comme celles où s\'entraînent les pilotes. Première épreuve : monter de 1 000 à 3 000 pieds, puis tenir l\'altitude à 150 pieds près pendant 30 secondes malgré les turbulences (le temps est accéléré). Deuxième épreuve : des instruments qui mentent.') + bulle(msg) +
          `<div class="grid2"><div class="card"><canvas id="sv-c" class="sv-cv"></canvas><label class="sx-l">Assiette (cabrer / piquer) : <b id="sv-pv">${pitch}°</b><input type="range" min="-8" max="8" step="1" value="${pitch}" id="sv-p"></label><div class="row" style="gap:6px"><button class="btn primary" id="sv-go">${tic ? '⏸ Pause' : '▶ Décoller'}</button><button class="btn" id="sv-rz">↺ Recommencer</button></div><p class="hint">Clavier : flèches ↑ et ↓. ${s.record ? '✅ Épreuve réussie.' : ''}</p></div>
            <div class="card"><h3>⚠️ Instruments qui mentent</h3>${d.html}</div></div>`;
        d.lier(draw);
        const cv = H.$('#sv-c', v), W = cv.clientWidth || 300, Hh = Math.round(W * .7), ctx = toile(v, '#sv-c', W, Hh);
        peindre = () => {
          const cx = W * .42, cy = Hh / 2, R = Math.min(W * .36, Hh * .45), dy = pitch * R / 12;
          ctx.fillStyle = '#1b1530'; ctx.fillRect(0, 0, W, Hh);
          ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.clip(); ctx.fillStyle = '#3d8bff'; ctx.fillRect(cx - R, cy - R, 2 * R, 2 * R); ctx.fillStyle = '#b5743a'; ctx.fillRect(cx - R, cy + dy, 2 * R, 2 * R);
          ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx - R, cy + dy); ctx.lineTo(cx + R, cy + dy); ctx.stroke(); ctx.restore();
          ctx.strokeStyle = '#ffcb3b'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(cx - R * .5, cy); ctx.lineTo(cx - R * .15, cy); ctx.lineTo(cx, cy + 8); ctx.lineTo(cx + R * .15, cy); ctx.lineTo(cx + R * .5, cy); ctx.stroke();
          ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke();
          const bx = W * .82, bw = W * .15; ctx.fillStyle = '#0d0a1a'; ctx.fillRect(bx, 10, bw, Hh - 20); const ech = (Hh - 20) / 2000, yA = a => Hh / 2 - (a - alt) * ech;
          ctx.fillStyle = '#5ed38a44'; ctx.fillRect(bx, yA(CIBLE + MARGE), bw, (2 * MARGE) * ech);
          ctx.fillStyle = '#fff'; ctx.font = '10px Nunito,sans-serif'; ctx.textAlign = 'left'; for (let a = Math.ceil((alt - 1000) / 500) * 500; a <= alt + 1000; a += 500) { const y = yA(a); if (y > 12 && y < Hh - 12) ctx.fillText(a, bx + 3, y + 3); }
          ctx.fillStyle = '#ffcb3b'; ctx.fillRect(bx - 4, Hh / 2 - 9, bw + 8, 18); ctx.fillStyle = INK; ctx.font = 'bold 11px Fredoka,sans-serif'; ctx.fillText(Math.round(alt), bx + 2, Hh / 2 + 4);
          ctx.fillStyle = '#fff'; ctx.font = '600 12px Fredoka,sans-serif'; ctx.fillText(`Vario ${vs > 0 ? '+' : ''}${Math.round(vs)} ft/min`, 10, 18); ctx.fillText(`Tenue : ${Math.min(BUT, Math.floor(tenue))} / ${BUT} s`, 10, Hh - 10);
        };
        peindre();
        const setP = p => { pitch = Math.max(-8, Math.min(8, p)); const r = H.$('#sv-p', v); if (r) r.value = pitch; const t = H.$('#sv-pv', v); if (t) t.textContent = pitch + '°'; };
        H.$('#sv-p', v).oninput = e => setP(+e.target.value);
        H.$('#sv-go', v).onclick = () => { if (tic) { clearInterval(tic); tic = null; } else tic = setInterval(step, 100); draw(); };
        H.$('#sv-rz', v).onclick = () => { clearInterval(tic); tic = null; alt = 1000; vs = 0; tenue = 0; temps = 0; setP(0); draw(); };
        if (!v.dataset.svKey) { v.dataset.svKey = 1; document.addEventListener('keydown', e => { if (!ici('simulateur-vol') || !tic) return; if (e.key === 'ArrowUp') { setP(pitch + 1); e.preventDefault(); } if (e.key === 'ArrowDown') { setP(pitch - 1); e.preventDefault(); } }); }
      };
      draw();
    },
  });
})();
