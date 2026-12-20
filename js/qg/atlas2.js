// Atlas Intelligence, nouvelles capacités (7-16) : Vision, Architect, Director, Security, Historian,
// Personality, Emergency, World Builder, Companion, Secrets.
(() => {
  const { lire, ecrire, hash, rng, jour, bulle, decisions, ordre, esc } = H.kit;
  const C = '#f2c230', tete = H.kit.tete('Atlas Intelligence', '◉', '#c9a227'), K$ = H.kit.caisse('h51-atlas2-gains');
  H.atlas2 = { gains: K$.total };
  const log = t => H.journal?.log('atlas', t), earn = b => H.journal?.earn(b);
  const ici = id => location.hash.slice(1) === id;
  const liens = v => H.$$('[data-go]', v).forEach(b => b.onclick = () => { location.hash = b.dataset.go; });
  const boutons = L => `<p>${L.map(([id, n]) => `<button class="btn" data-go="${id}" style="margin:3px 3px 0 0">${n}</button>`).join('')}</p>`;
  const toile = (cv, w, h) => { const r = devicePixelRatio || 1; cv.width = w * r; cv.height = h * r; const ctx = cv.getContext('2d'); ctx.scale(r, r); return ctx; };
  const dit = (t, lieu) => H.atlasCerveau?.bulle?.(H.atlasPerso ? H.atlasPerso.styler(t) : t, lieu);
  const vues = () => Object.keys(H.views || {}).filter(id => !['atlas-crypte'].includes(id));

  // suivi des vues ouvertes (pour le compagnon et les secrets)
  const VU = 'h51-vues-vues';
  addEventListener('hashchange', () => { const id = location.hash.slice(1); if (H.views?.[id]) { const s = lire(VU, {}); if (!s[id]) { s[id] = Date.now(); ecrire(VU, s); } } });

  /* ======================= 7. ATLAS VISION ======================= */
  const CAMS = [['c1', 'Entrée principale', 'jour'], ['c2', 'Couloir du data center', 'nuit'], ['c3', 'Quai de chargement', 'jour'], ['c4', 'Zone restreinte (niveau −2)', 'nuit']];
  const DETECT = [['d0', '📹 Cam 1 · « personne » 97 % · 09:12 — un visiteur badgé passe le portique.', 'normal', 'Détection fiable et comportement attendu : rien à signaler.'], ['d1', '📹 Cam 2 · « personne » 41 % · 02:47 — une forme dans l\'ombre, près d\'un portemanteau.', 'faux', 'Confiance faible, forme immobile : c\'est le portemanteau. Une IA se trompe aussi ; un humain vérifie.'], ['d2', '📹 Cam 3 · « véhicule » 92 % · 10:05 — camion de livraison attendu sur le quai.', 'normal', 'Livraison prévue au planning.'], ['d3', '📹 Cam 4 · « personne » 94 % · 03:12 — quelqu\'un en zone restreinte, aucun badge enregistré.', 'alerte', 'Détection sûre, lieu interdit, heure anormale, pas de badge : alerte immédiate à l\'équipe de sécurité.'], ['d4', '📹 Cam 1 · « visage masqué » 63 % · 11:30 — un livreur avec un casque de moto.', 'verifier', 'Doute raisonnable : on vérifie avec l\'accueil avant de lancer quoi que ce soit.']];
  H.view('atlas-vision', {
    title: 'Atlas Vision', icon: 'atlas-vision', sub: 'Analyse des caméras et des flux vidéo', zone: 'Atlas',
    render(v) {
      let raf = 0;
      const draw = msg => {
        const d = decisions(v, 'h51-atlas-vision', DETECT, [['normal', '✅ Normal'], ['faux', '🙈 Fausse alerte'], ['verifier', '🔎 À vérifier'], ['alerte', '🚨 Alerte']], () => { earn('oeil-atlas'); K$.gagner('vision', 6); log('Atlas Vision : détections triées'); });
        v.innerHTML = tete('atlas-vision', '👁️ Atlas Vision', 'Atlas regarde les flux de quatre caméras de simulation et entoure ce qu\'il reconnaît (personnes, véhicules), avec un pourcentage de confiance. Mais une IA de vision se trompe : ombres, reflets, objets qui ressemblent à des silhouettes. Ton rôle est de juger chaque détection. Les images sont générées : aucune vraie personne n\'est filmée.') + bulle(msg) +
          `<div class="av-grille">${CAMS.map(([id, n]) => `<figure class="av-cam"><canvas data-cam="${id}"></canvas><figcaption>● REC · ${n}</figcaption></figure>`).join('')}</div><div class="card"><h3>🧾 Détections d'Atlas</h3>${d.html}</div>` + boutons([['cameras', '📹 Salle des caméras'], ['atlas-security', '🛡️ Atlas Security']]);
        d.lier(draw); liens(v);
        const ctxs = H.$$('[data-cam]', v).map(cv => { const W = cv.clientWidth || 300, Hh = Math.round(W * 9 / 16); return [toile(cv, W, Hh), W, Hh, cv.dataset.cam]; });
        const t0 = performance.now();
        const frame = now => { if (!v.isConnected || !ici('atlas-vision')) return; const t = (now - t0) / 1000;
          ctxs.forEach(([g, W, Hh, id], k) => {
            const nuit = CAMS[k][2] === 'nuit';
            g.fillStyle = nuit ? '#0f1a14' : '#2a2f36'; g.fillRect(0, 0, W, Hh);
            g.fillStyle = nuit ? '#16241b' : '#3c434c'; g.beginPath(); g.moveTo(0, Hh); g.lineTo(W * .3, Hh * .45); g.lineTo(W * .7, Hh * .45); g.lineTo(W, Hh); g.fill();
            g.fillStyle = nuit ? '#1d2f23' : '#4b535d'; g.fillRect(W * .3, Hh * .15, W * .4, Hh * .3);
            const pers = (x, y, s, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y - s * .9, s * .12, s * .13, 0, 0, 7); g.fill(); g.fillRect(x - s * .16, y - s * .78, s * .32, s * .45); g.fillRect(x - s * .13, y - s * .33, s * .1, s * .33); g.fillRect(x + s * .03, y - s * .33, s * .1, s * .33); };
            const boite = (x, y, w, h, lab, ok) => { g.strokeStyle = ok ? '#22c55e' : '#f59e0b'; g.lineWidth = 2; g.strokeRect(x, y, w, h); g.fillStyle = ok ? '#22c55e' : '#f59e0b'; g.font = '600 10px Inter,sans-serif'; const tw = g.measureText(lab).width + 8; g.fillRect(x, y - 14, tw, 14); g.fillStyle = '#05140a'; g.fillText(lab, x + 4, y - 3); };
            if (id === 'c1') { const x = W * (.2 + ((t * .05) % .6)); pers(x, Hh * .85, Hh * .55, '#9aa3ad'); boite(x - Hh * .12, Hh * .85 - Hh * .58, Hh * .24, Hh * .58, 'personne 97 %', true); }
            if (id === 'c2') { g.fillStyle = '#2b3a30'; g.fillRect(W * .72, Hh * .35, 4, Hh * .5); g.beginPath(); g.ellipse(W * .72 + 2, Hh * .38, 12, 8, 0, 0, 7); g.fill(); boite(W * .66, Hh * .3, W * .13, Hh * .56, 'personne 41 %', false); for (let i = 0; i < 6; i++) { g.fillStyle = Math.sin(t * 5 + i) > 0 ? '#22c55e' : '#0a3'; g.fillRect(W * .08, Hh * (.3 + i * .08), 3, 3); } }
            if (id === 'c3') { const x = W * (.1 + Math.min(.45, (t * .03) % .9)); g.fillStyle = '#d8dde2'; g.fillRect(x, Hh * .5, W * .3, Hh * .3); g.fillStyle = '#3b82f6'; g.fillRect(x + W * .3, Hh * .58, W * .1, Hh * .22); g.fillStyle = '#111'; [[.06], [.3]].forEach(([dx]) => { g.beginPath(); g.arc(x + W * dx, Hh * .82, Hh * .05, 0, 7); g.fill(); }); boite(x - 4, Hh * .46, W * .42, Hh * .42, 'véhicule 92 %', true); }
            if (id === 'c4') { const x = W * (.45 + Math.sin(t * .4) * .08); pers(x, Hh * .8, Hh * .5, '#55705f'); boite(x - Hh * .11, Hh * .8 - Hh * .53, Hh * .22, Hh * .53, 'personne 94 %', false); g.fillStyle = Math.sin(t * 6) > 0 ? '#ef4444' : 'transparent'; g.beginPath(); g.arc(W - 14, 14, 5, 0, 7); g.fill(); }
            const img = g.getImageData(0, 0, Math.min(W * devicePixelRatio, 900), Math.min(Hh * devicePixelRatio, 506)); const dd = img.data, r = rng(t.toFixed(1) + id); for (let i = 0; i < dd.length; i += 4 * 7) { const n = (r() - .5) * 30; dd[i] += n; dd[i + 1] += n; dd[i + 2] += n; } g.putImageData(img, 0, 0);
            g.fillStyle = 'rgba(255,255,255,.8)'; g.font = '10px monospace'; g.fillText(new Date().toLocaleTimeString('fr-FR'), 8, Hh - 8);
          });
          raf = setTimeout(() => requestAnimationFrame(frame), 90); };
        clearTimeout(raf); requestAnimationFrame(frame);
      };
      draw();
    },
  });

  /* ======================= 8. ATLAS ARCHITECT ======================= */
  const BESOINS = [['calcul', '🖥️ Calcul'], ['stockage', '💾 Stockage'], ['formation', '🎓 Formation'], ['securite', '🛡️ Surveillance']];
  const PIECES = { calcul: ['Salle des serveurs', 'Refroidissement', 'Onduleurs'], stockage: ['Baies de stockage', 'Bandothèque', 'Coffre à sauvegardes'], formation: ['Amphithéâtre', 'Salle de TP', 'Bibliothèque'], securite: ['Mur d\'écrans', 'Salle de crise', 'Armoire de preuves'] };
  H.view('atlas-architect', {
    title: 'Atlas Architect', icon: 'atlas-architect', sub: 'Atlas conçoit de nouvelles installations', zone: 'Atlas',
    render(v) {
      const K = 'h51-architect', D = { projets: [] };
      let besoin = 'calcul', surface = 600, budget = 2, graine = 1;
      const plan = () => { const r = rng(besoin + surface + budget + graine), pieces = ['Sas d\'entrée sécurisé', ...PIECES[besoin], 'Local technique', 'Sanitaires']; const cols = 3, W = 460, Hh = 260, cases = []; let x = 10, y = 10; const larg = W - 20; pieces.forEach((p, i) => { const w = i === 0 ? larg * .22 : (larg - larg * .22) / 2 - 6, h = (Hh - 20) / 3 - 6; if (i === 0) cases.push([p, 10, 10, larg * .22, Hh - 20]); else { const k = i - 1; cases.push([p, 10 + larg * .22 + 6 + (k % 2) * (w + 6), 10 + Math.floor(k / 2) * (h + 6), w, h]); } }); const cout = (surface * (besoin === 'calcul' ? 3.2 : besoin === 'stockage' ? 2.4 : 1.6) / 1000 * (1 + r() * .2)); return { cases, cout, conso: besoin === 'calcul' ? Math.round(surface * .9) : Math.round(surface * .25), nom: ['Aile', 'Pavillon', 'Module', 'Bâtiment'][Math.floor(r() * 4)] + ' ' + ['Orion', 'Vega', 'Lyra', 'Draco', 'Cygnus', 'Altaïr'][Math.floor(r() * 6)] };
      };
      const draw = msg => {
        const s = lire(K, D), P = plan(), ok = P.cout <= budget, coupe = besoin === 'calcul' ? 'Deux arrivées électriques séparées' : besoin === 'stockage' ? 'Copie hors ligne dans un autre bâtiment' : besoin === 'securite' ? 'Accès réservé et journalisé' : 'Sorties de secours pour 150 personnes';
        v.innerHTML = tete('atlas-architect', '📐 Atlas Architect', 'Donne un besoin, une surface et un budget : Atlas dessine le plan d\'une nouvelle installation, estime son coût et sa consommation, et vérifie les règles de sécurité de base (un seul accès contrôlé, local technique isolé…). Tu valides ou tu lui demandes une autre version.') + bulle(msg) +
          `<div class="grid2"><div class="card"><h3>🧾 Cahier des charges</h3><div class="row" style="gap:5px;flex-wrap:wrap">${BESOINS.map(([k, n]) => `<button class="btn ${besoin === k ? 'primary' : ''}" data-b="${k}">${n}</button>`).join('')}</div>
              <label class="sx-l">Surface : <b>${surface} m²</b><input type="range" min="200" max="2000" step="100" value="${surface}" id="aa-s"></label><label class="sx-l">Budget : <b>${budget} M€</b><input type="range" min="1" max="8" step=".5" value="${budget}" id="aa-b"></label>
              <div class="row" style="gap:6px"><button class="btn" id="aa-autre">🔁 Autre version</button><button class="btn primary" id="aa-ok" ${ok ? '' : 'disabled'}>🏗️ Faire construire</button></div></div>
            <div class="card aa-plan"><h3>📐 ${esc(P.nom)}</h3><svg viewBox="0 0 480 280"><rect width="480" height="280" fill="#0d2440"/><defs><pattern id="aa-q" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#1d3d63" stroke-width="1"/></pattern></defs><rect width="480" height="280" fill="url(#aa-q)"/>${P.cases.map(([n, x, y, w, h], i) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${i === 0 ? '#16406b' : '#123354'}" stroke="#9cc8ff" stroke-width="2"/><text x="${x + w / 2}" y="${y + h / 2 + 4}" text-anchor="middle" fill="#dbeaff" font-size="11" font-family="Inter,sans-serif">${esc(n)}</text>`).join('')}<path d="M10 140h-6" stroke="#ffcb3b" stroke-width="4"/><text x="12" y="270" fill="#ffcb3b" font-size="10" font-family="Inter,sans-serif">▲ accès unique contrôlé</text></svg>
              <ul class="aa-ok"><li class="${ok ? 'bon' : 'faux'}">${ok ? '✔' : '✘'} Coût estimé : ${P.cout.toFixed(1).replace('.', ',')} M€ / ${budget} M€</li><li class="bon">✔ Un seul accès, par le sas</li><li class="bon">✔ Local technique séparé</li><li class="bon">✔ ${coupe}</li><li>⚡ Consommation : ${P.conso} kW</li></ul></div></div>
          <div class="card"><h3>🏙️ Installations conçues par Atlas (${s.projets.length})</h3>${s.projets.length ? `<ul>${s.projets.map(p => `<li><b>${esc(p.nom)}</b> · ${esc(p.besoin)} · ${p.surface} m² · ${p.cout} M€</li>`).join('')}</ul>` : '<p class="hint">Aucune pour l\'instant.</p>'}</div>`;
        H.$$('[data-b]', v).forEach(b => b.onclick = () => { besoin = b.dataset.b; draw(); });
        H.$('#aa-s', v).onchange = e => { surface = +e.target.value; draw(); }; H.$('#aa-b', v).onchange = e => { budget = +e.target.value; draw(); };
        H.$('#aa-autre', v).onclick = () => { graine++; draw(); };
        H.$('#aa-ok', v).onclick = () => { const s2 = lire(K, D); s2.projets.unshift({ nom: P.nom, besoin: BESOINS.find(b => b[0] === besoin)[1], surface, cout: P.cout.toFixed(1).replace('.', ',') }); s2.projets = s2.projets.slice(0, 12); ecrire(K, s2); log(`Atlas Architect : ${P.nom} conçu`); K$.gagner('archi-' + s2.projets.length, 2); if (new Set(s2.projets.map(p => p.besoin)).size >= 3) earn('batisseur-atlas'); draw(['ok', `✔ ${P.nom} part en construction.`]); };
      };
      draw();
    },
  });

  /* ======================= 9. ATLAS DIRECTOR ======================= */
  const ACTS = [['a1', '🎓 Formation phishing', 2, 'amphi', 20], ['a2', '🧯 Exercice d\'évacuation', 1, 'tout', 80], ['a3', '🔧 Maintenance des serveurs', 3, 'serveurs', 4], ['a4', '🏆 Tournoi CTF', 3, 'amphi', 30], ['a5', '🍕 Repas d\'équipe', 1, 'cafeteria', 40], ['a6', '🔐 Audit des badges', 2, 'accueil', 3]];
  H.view('atlas-director', {
    title: 'Atlas Director', icon: 'atlas-director', sub: 'Le programme de la journée', zone: 'Atlas',
    render(v) {
      const K = 'h51-director';
      const s0 = lire(K, null);
      let pl = s0?.pl || { a1: 9, a2: 10, a3: 9, a4: 10, a5: 12, a6: 14 };
      const conflits = () => { const L = []; ACTS.forEach((a, i) => ACTS.forEach((b, j) => { if (j <= i) return; const [s1, e1, s2, e2] = [pl[a[0]], pl[a[0]] + a[2], pl[b[0]], pl[b[0]] + b[2]]; if (s1 < e2 && s2 < e1 && (a[3] === b[3] || a[3] === 'tout' || b[3] === 'tout')) L.push([a, b]); })); if (pl.a5 !== 12 && pl.a5 !== 13) L.push([ACTS[4], null]); return L; };
      const draw = msg => {
        const cf = conflits(), H0 = 8, H1 = 18;
        v.innerHTML = tete('atlas-director', '🎬 Atlas Director', 'Atlas organise les activités et les événements du hangar. Il a posé un premier programme, mais plusieurs activités se marchent dessus. Règles : une salle ne sert qu\'à une activité à la fois, l\'exercice d\'évacuation mobilise tout le monde, et le repas d\'équipe a lieu à midi ou à 13 h.') + bulle(msg) +
          `<div class="card"><div class="ad-gantt"><div class="ad-heures">${Array.from({ length: H1 - H0 }, (_, h) => `<i>${H0 + h}h</i>`).join('')}</div>${ACTS.map(([id, n, d, salle]) => { const bad = cf.some(([a, b]) => a[0] === id || b?.[0] === id); return `<div class="ad-ligne"><span>${n}<small> · ${salle === 'tout' ? 'tout le monde' : salle}</small></span><div class="ad-piste"><b class="${bad ? 'ko' : ''}" style="left:${(pl[id] - H0) / (H1 - H0) * 100}%;width:${d / (H1 - H0) * 100}%">${pl[id]}h–${pl[id] + d}h</b></div><span class="ad-btn"><button class="btn" data-m="${id}|-1">◀</button><button class="btn" data-m="${id}|1">▶</button></span></div>`; }).join('')}</div>
            <p>${cf.length ? `⚠️ ${cf.length} conflit(s) : ${cf.map(([a, b]) => b ? `${a[1]} / ${b[1]}` : `${a[1]} hors des heures de repas`).join(' · ')}` : '✅ Aucun conflit.'}</p><button class="btn primary" id="ad-ok">📢 Publier le programme</button></div>` + boutons([['agenda', '📅 Calendrier du hangar'], ['annonces', '📌 Tableau des annonces']]);
        liens(v);
        H.$$('[data-m]', v).forEach(b => b.onclick = () => { const [id, d] = b.dataset.m.split('|'), a = ACTS.find(x => x[0] === id); pl[id] = Math.max(H0, Math.min(H1 - a[2], pl[id] + +d)); ecrire(K, { pl }); draw(); });
        H.$('#ad-ok', v).onclick = () => { if (cf.length) return draw(['faute', '✘ Il reste des conflits dans le programme.']); earn('programmateur'); K$.gagner('director', 6); log('Atlas Director : programme de la journée publié'); dit('Programme du jour publié. Je préviens tout le monde.'); draw(['ok', '✔ Programme publié dans le hangar.']); };
      };
      draw();
    },
  });

  /* ======================= 10. ATLAS SECURITY ======================= */
  const ACCES = [['e0', '🛂 08:02 · Badge de Margot · Accueil → Comptabilité', 'normal', 'Trajet et horaire habituels.'], ['e1', '🌍 08:15 · Compte VPN de Hugo · Connexion depuis Lyon, puis 08:21 depuis Singapour', 'alerte', 'Déplacement impossible : 10 000 km en 6 minutes. Compte probablement volé : on bloque et on prévient Hugo.'], ['e2', '🔁 09:40 · 34 échecs de mot de passe sur le compte « admin » en 2 minutes', 'alerte', 'Attaque par force brute : on bloque l\'adresse et on vérifie que le compte a la double authentification.'], ['e3', '🌙 23:10 · Badge de l\'équipe de ménage · Étages 1 à 3', 'normal', 'Horaire inhabituel, mais conforme à leur planning de nuit.'], ['e4', '🪪 14:05 · Badge de Léa utilisé au data center alors qu\'elle est en congé', 'verifier', 'Badge prêté, perdu ou cloné ? On vérifie avec Léa et sa responsable avant tout.'], ['e5', '📦 15:30 · Un prestataire télécharge 8 Go depuis le partage RH', 'alerte', 'Volume énorme, sur des données sensibles, sans lien avec sa mission : on coupe et on enquête.']];
  H.view('atlas-security', {
    title: 'Atlas Security', icon: 'atlas-security', sub: 'Accès et anomalies', zone: 'Atlas',
    render(v) {
      let tic = null;
      const draw = msg => {
        const d = decisions(v, 'h51-atlas-secu', ACCES, [['normal', '✅ Normal'], ['verifier', '🔎 À vérifier'], ['alerte', '🚨 Alerte']], () => { earn('sentinelle-atlas'); K$.gagner('security', 6); log('Atlas Security : anomalies d\'accès triées'); });
        v.innerHTML = tete('atlas-security', '🛡️ Atlas Security', 'Atlas surveille tous les accès du hangar : badges, connexions VPN, comptes, transferts de fichiers. Il apprend ce qui est habituel pour chacun et signale ce qui s\'en écarte. À toi de trier ses signalements.') + bulle(msg) +
          `<div class="card mg-ecran"><div class="as-flux" id="as-flux"></div></div><div class="card"><h3>⚠️ Signalements</h3>${d.html}</div>` + boutons([['biometrie', '🧬 Biométrie'], ['badges-centre', '🪪 Centre des badges'], ['atlas-vision', '👁️ Atlas Vision']]);
        d.lier(draw); liens(v);
        const f = H.$('#as-flux', v), noms = ['Margot', 'Hugo', 'Léa', 'Sami', 'Inès', 'Noah', 'Chloé'], lieux = ['Accueil', 'Data center', 'Labos', 'SOC', 'Quai', 'Cafétéria', 'VPN'];
        clearInterval(tic); let n = 0; tic = setInterval(() => { if (!f.isConnected) return clearInterval(tic); const r = rng(Date.now()), sus = r() < .12; const li = document.createElement('div'); li.className = sus ? 'sus' : ''; li.textContent = `${new Date().toLocaleTimeString('fr-FR')}  ${sus ? '⚠' : '·'}  ${noms[Math.floor(r() * 7)]} → ${lieux[Math.floor(r() * 7)]}  ${sus ? 'score d\'anomalie ' + (70 + Math.floor(r() * 29)) : 'ok'}`; f.prepend(li); while (f.children.length > 9) f.lastChild.remove(); n++; }, 900);
      };
      draw();
    },
  });

  /* ======================= 11. ATLAS HISTORIAN ======================= */
  H.view('atlas-historian', {
    title: 'Atlas Historian', icon: 'atlas-historian', sub: 'L\'histoire complète du hangar', zone: 'Atlas',
    render(v) {
      const K = 'h51-historian';
      const NV = [...(H.vie?.nouveautes || [])].reverse();
      const ev = (H.journal?.data?.events || []).slice().reverse();
      const chap = [];
      chap.push(['Prologue', 'Au commencement, il n\'y avait qu\'un hangar vide en bordure de piste, une porte coulissante, et une idée : réunir sous un même toit tous les outils de la cybersécurité. On l\'appela Hangar 51.']);
      for (let i = 0; i < NV.length; i += 6) { const lot = NV.slice(i, i + 6); chap.push([`Chapitre ${chap.length} · De ${lot[0][0]} à ${lot.at(-1)[0]}`, lot.map(([ver, t, d]) => `En ${ver}, ${t.charAt(0).toLowerCase() + t.slice(1)} : ${d.charAt(0).toLowerCase() + d.slice(1)}`).join(' ')]); }
      const perso = ev.length ? `Ta première trace dans le journal date du ${esc(ev[0].at)} : « ${esc(ev[0].text)} ». Depuis, ${ev.length} événements sont inscrits à ton nom, dont ${ev.filter(e => e.type === 'badge').length} succès débloqués.` : 'Ton histoire dans le hangar ne fait que commencer : le journal est encore vierge.';
      chap.push(['Ton histoire', perso]);
      const draw = msg => {
        const s = lire(K, { lus: {} });
        v.innerHTML = tete('atlas-historian', '📜 Atlas Historian', 'Atlas a tout noté depuis le premier jour : chaque aile construite, chaque nouveauté, et ton propre parcours. Il en tire un récit. Tu peux le lire, ou le faire lire à voix haute par Atlas.') + bulle(msg) +
          `<div class="ah-livre">${chap.map(([t, x], i) => `<article class="card ah-chap ${s.lus[i] ? 'lu' : ''}"><h3>${esc(t)}</h3><p>${x}</p><div class="row" style="gap:6px"><button class="btn" data-lire="${i}">🔊 Lire à voix haute</button><button class="btn" data-lu="${i}">${s.lus[i] ? '✓ Lu' : 'Marquer comme lu'}</button></div></article>`).join('')}</div>` + boutons([['histoire', '📖 L\'histoire du hangar'], ['musee-decouvertes', '🏛️ Musée des découvertes']]);
        liens(v);
        H.$$('[data-lire]', v).forEach(b => b.onclick = () => { if (!('speechSynthesis' in window)) return H.toast?.('La lecture à voix haute n\'est pas disponible sur ce navigateur.'); speechSynthesis.cancel(); const [t, x] = chap[+b.dataset.lire]; const u = new SpeechSynthesisUtterance(t + '. ' + x.replace(/<[^>]+>/g, '')); u.lang = 'fr-FR'; u.rate = 1.02; speechSynthesis.speak(u); });
        H.$$('[data-lu]', v).forEach(b => b.onclick = () => { const s2 = lire(K, { lus: {} }); s2.lus[b.dataset.lu] = 1; ecrire(K, s2); if (Object.keys(s2.lus).length >= chap.length) { earn('archiviste-atlas'); K$.gagner('historian', 6); log('Atlas Historian : toute l\'histoire du hangar lue'); return draw(['ok', '✔ Tu connais maintenant toute l\'histoire du hangar.']); } draw(); });
      };
      draw();
    },
  });

  /* ======================= 12. ATLAS PERSONALITY ======================= */
  const TRAITS = [['humour', '😄 Humour'], ['formel', '🎩 Formalité'], ['concis', '✂️ Concision'], ['curieux', '🔭 Curiosité']];
  const KP = 'h51-atlas-perso';
  const persoBase = () => { const b = Object.keys(H.journal?.data?.badges || {}).length, vv = Object.keys(lire(VU, {})).length; return { humour: Math.min(80, 20 + b), formel: Math.max(15, 60 - vv / 4), concis: 50, curieux: Math.min(90, 30 + vv / 3) }; };
  const perso = () => ({ ...persoBase(), ...lire(KP, {}) });
  H.atlasPerso = {
    styler(t) { const p = perso(); let s = String(t); if (p.formel > 65) s = s.replace(/^(Salut|Hey) ?/i, 'Bonjour, ').replace(/\btu\b/g, 'vous'); if (p.concis > 70) s = s.split(/(?<=[.!?])\s/)[0]; if (p.humour > 65 && !/[🚨⚠️]/u.test(s)) s += ' ' + ['(Je garde le café au chaud.)', '(Même les serveurs ont besoin de pauses.)', '(Aucun octet n\'a été maltraité.)'][Math.floor(Date.now() / 60000) % 3]; if (p.curieux > 70 && Math.random() < .3) s += ' Tu as vu la nouvelle aile ?'; return s; },
  };
  H.view('atlas-personality', {
    title: 'Atlas Personality', icon: 'atlas-personality', sub: 'Une personnalité qui évolue', zone: 'Atlas',
    render(v) {
      const draw = msg => {
        const p = perso(), b = persoBase(), ex = 'Salut ! J\'ai terminé l\'analyse des journaux. Trois alertes sont à vérifier dans le SOC. Le reste est calme.';
        v.innerHTML = tete('atlas-personality', '🎭 Atlas Personality', 'Atlas n\'a pas une voix figée : sa façon de parler évolue avec ton parcours. Plus tu débloques de succès, plus il ose l\'humour ; plus tu explores, plus il devient curieux et familier. Tu peux aussi régler ses traits toi-même. Ses messages dans tout le hangar suivent ces réglages.') + bulle(msg) +
          `<div class="grid2"><div class="card"><h3>🎚️ Traits</h3>${TRAITS.map(([k, n]) => `<label class="sx-l">${n} : <b>${Math.round(p[k])}</b> <small class="hint">(naturel : ${Math.round(b[k])})</small><input type="range" min="0" max="100" value="${Math.round(p[k])}" data-t="${k}"></label>`).join('')}<button class="btn" id="ap-rz">↺ Revenir à l'évolution naturelle</button></div>
            <div class="card"><h3>💬 Aperçu</h3><div class="ap-bulle">◉ ${esc(H.atlasPerso.styler(ex))}</div><button class="btn primary" id="ap-dire">🗣️ Faire parler Atlas</button><p class="hint">Atlas garde toujours le même sérieux pour les alertes : l'humour n'arrive jamais dans un message d'urgence.</p></div></div>` + boutons([['atlas-companion', '🤝 Atlas Companion'], ['personnalisation', '🎨 Personnalisation']]);
        liens(v);
        H.$$('[data-t]', v).forEach(r => r.onchange = e => { const s = lire(KP, {}); s[r.dataset.t] = +e.target.value; ecrire(KP, s); earn('ame-atlas'); K$.gagner('perso', 3); draw(); });
        H.$('#ap-rz', v).onclick = () => { ecrire(KP, {}); draw(['ok', 'Atlas reprend sa personnalité naturelle.']); };
        H.$('#ap-dire', v).onclick = () => dit(ex);
      };
      draw();
    },
  });

  /* ======================= 13. ATLAS EMERGENCY ======================= */
  const SCENARIOS = { incendie: ['🔥 Incendie au data center', ['Déclencher l\'alarme et appeler les pompiers (18 ou 112)', 'Évacuer la zone par les sorties de secours', 'Vérifier que l\'extinction automatique au gaz s\'est déclenchée', 'Faire l\'appel au point de rassemblement', 'Basculer les services sur le site de secours']], cyber: ['🦠 Cyberattaque en cours', ['Isoler les machines touchées du réseau', 'Prévenir la cellule de crise et le responsable sécurité', 'Préserver les traces (ne rien éteindre ni effacer)', 'Passer en communication hors bande (téléphones, pas la messagerie)', 'Déclarer l\'incident aux autorités compétentes']], inondation: ['🌊 Fuite d\'eau au sous-sol', ['Couper l\'alimentation électrique de la zone', 'Évacuer le personnel du sous-sol', 'Fermer la vanne d\'arrivée d\'eau', 'Déplacer le matériel sensible en hauteur', 'Vérifier les sauvegardes du matériel touché']], courant: ['⚡ Coupure de courant générale', ['Vérifier le basculement sur onduleurs', 'Démarrer le groupe électrogène', 'Délester les équipements non vitaux', 'Informer les équipes de la durée estimée', 'Surveiller le niveau de carburant']] };
  let sirene = null;
  const alarme = on => { document.documentElement.classList.toggle('h51-urgence', on); try { if (on && !sirene) { const ac = new (window.AudioContext || window.webkitAudioContext)(), o = ac.createOscillator(), g = ac.createGain(), lfo = ac.createOscillator(), lg = ac.createGain(); o.type = 'sawtooth'; o.frequency.value = 700; lfo.frequency.value = .8; lg.gain.value = 250; lfo.connect(lg); lg.connect(o.frequency); g.gain.value = .025; o.connect(g); g.connect(ac.destination); o.start(); lfo.start(); sirene = ac; } if (!on && sirene) { sirene.close(); sirene = null; } } catch {} };
  addEventListener('hashchange', () => { if (!location.hash.includes('atlas-emergency')) alarme(false); });
  H.view('atlas-emergency', {
    title: 'Atlas Emergency', icon: 'atlas-emergency', sub: 'Procédures d\'urgence simulées', zone: 'Atlas',
    render(v) {
      const K = 'h51-emergency', D = { faits: {} };
      let sc = null, chrono = 0, tic = null;
      const draw = msg => {
        const s = lire(K, D), S = sc && SCENARIOS[sc];
        v.innerHTML = tete('atlas-emergency', '🚨 Atlas Emergency', 'Atlas peut déclencher des exercices d\'urgence : l\'alarme retentit (doucement !), l\'écran passe au rouge, et la procédure s\'affiche. Tout est simulé. Remets les gestes dans le bon ordre, le plus vite possible.') + bulle(msg) +
          (S ? `<div class="card ae-alerte"><h3>${S[0]} · exercice</h3><p class="ae-chrono" id="ae-ch">${chrono.toFixed(1).replace('.', ',')} s</p><div id="ae-ord"></div><button class="btn" id="ae-stop">⏹ Arrêter l'exercice</button></div>` :
            `<div class="card"><h3>🎯 Choisir un exercice</h3><div class="ae-choix">${Object.entries(SCENARIOS).map(([k, [n]]) => `<button class="btn" data-sc="${k}">${n}${s.faits[k] ? ` <small>✓ ${s.faits[k]} s</small>` : ''}</button>`).join('')}</div><p class="hint">Le son reste discret. Quitte la page ou appuie sur « Arrêter » pour couper l'alarme à tout moment.</p></div>`) + boutons([['bunker-commandement', '🪖 Bunker de commandement'], ['anti-incendie', '🧯 Système anti-incendie']]);
        liens(v);
        H.$$('[data-sc]', v).forEach(b => b.onclick = () => { sc = b.dataset.sc; chrono = 0; ecrire('h51-emerg-ordre', { fait: [] }); alarme(true); dit(`🚨 Exercice : ${SCENARIOS[sc][0]}. Suis la procédure.`); clearInterval(tic); tic = setInterval(() => { if (!v.isConnected) return clearInterval(tic); chrono += .1; const c = H.$('#ae-ch', v); if (c) c.textContent = chrono.toFixed(1).replace('.', ',') + ' s'; }, 100); draw(); });
        if (S) {
          const o = ordre(v, 'h51-emerg-ordre', S[1], () => { clearInterval(tic); alarme(false); const s2 = lire(K, D); const t = Math.round(chrono); s2.faits[sc] = s2.faits[sc] ? Math.min(s2.faits[sc], t) : t; ecrire(K, s2); log(`Atlas Emergency : exercice « ${S[0]} » en ${t} s`); K$.gagner('emerg-' + sc, 4); if (Object.keys(s2.faits).length >= 2) earn('plan-urgence'); const k = sc; sc = null; draw(['ok', `✔ Procédure « ${SCENARIOS[k][0]} » terminée en ${t} s. Fin de l'exercice.`]); });
          H.$('#ae-ord', v).innerHTML = o.html; o.lier(draw2 => draw(draw2));
          H.$('#ae-stop', v).onclick = () => { clearInterval(tic); alarme(false); sc = null; draw(['faute', 'Exercice interrompu.']); };
        }
      };
      draw();
    },
  });

  /* ======================= 14. ATLAS WORLD BUILDER ======================= */
  const BIOMES = [[.32, '#1d4e89'], [.4, '#2f78c4'], [.43, '#e5d38a'], [.55, '#5c9e43'], [.68, '#3c7a32'], [.8, '#7c6d5a'], [.9, '#a5a09a'], [1, '#f4f6f8']];
  H.view('atlas-worldbuilder', {
    title: 'Atlas World Builder', icon: 'atlas-worldbuilder', sub: 'Générer de nouveaux mondes', zone: 'Atlas',
    render(v) {
      const K = 'h51-mondes', D = { mondes: [] };
      let graine = Math.floor(Math.random() * 1e6), eau = .42, relief = 1;
      const draw = msg => {
        const s = lire(K, D), r = rng('nom' + graine), nom = ['Nova', 'Kéra', 'Thalos', 'Ilyria', 'Orbis', 'Vesper', 'Aldane', 'Myrr'][Math.floor(r() * 8)] + '-' + (graine % 1000);
        v.innerHTML = tete('atlas-worldbuilder', '🌍 Atlas World Builder', 'Atlas génère des environnements virtuels entiers à partir d\'un simple nombre, la « graine » : relief, océans, plages, forêts, montagnes et une base à installer. Même graine, même monde. C\'est la génération procédurale, utilisée dans beaucoup de jeux vidéo.') + bulle(msg) +
          `<div class="grid2"><div class="card mg-ecran"><canvas id="wb-c" class="wb-cv"></canvas><p style="color:#eaf6ff;margin:8px 0 0"><b>${nom}</b> · graine ${graine}</p></div>
            <div class="card"><h3>🧪 Paramètres</h3><label class="sx-l">Niveau de la mer : <b>${Math.round(eau * 100)} %</b><input type="range" min=".2" max=".7" step=".02" value="${eau}" id="wb-eau"></label><label class="sx-l">Relief : <b>${relief.toFixed(1).replace('.', ',')}</b><input type="range" min=".5" max="2" step=".1" value="${relief}" id="wb-rel"></label>
              <div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn" id="wb-new">🎲 Nouveau monde</button><button class="btn primary" id="wb-save">💾 Garder ce monde</button></div>
              <h3 style="margin-top:14px">🗂️ Mondes gardés (${s.mondes.length})</h3>${s.mondes.length ? `<div class="wb-liste">${s.mondes.map(m => `<button class="btn" data-g="${m.g}|${m.e}|${m.r}">${esc(m.n)}</button>`).join('')}</div>` : '<p class="hint">Aucun.</p>'}</div></div>`;
        const cv = H.$('#wb-c', v), W = cv.clientWidth || 360, Hh = Math.round(W * .62), ctx = toile(cv, W, Hh);
        const R = rng('m' + graine), perm = Array.from({ length: 512 }, () => R());
        const val = (x, y) => perm[((x & 15) * 31 + (y & 15) * 17) % 512];
        const lisse = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy); const a = val(xi, yi), b = val(xi + 1, yi), c = val(xi, yi + 1), d = val(xi + 1, yi + 1); return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy; };
        const px = 2, img = ctx.createImageData(Math.ceil(W / px), Math.ceil(Hh / px)), dd = img.data; let base = null;
        for (let y = 0; y < img.height; y++) for (let x = 0; x < img.width; x++) { let h = 0, a = 1, f = 1 / 14; for (let o = 0; o < 5; o++) { h += lisse(x * f + graine % 97, y * f + graine % 89) * a; a *= .5; f *= 2; } h /= 1.9; const dx = x / img.width - .5, dy = y / img.height - .5; h = Math.pow(Math.max(0, h - Math.hypot(dx, dy) * .35 + .12), relief); const hh = h - eau + .42; const col = BIOMES.find(b => hh <= b[0])?.[1] || '#fff'; const n = parseInt(col.slice(1), 16), i = (y * img.width + x) * 4, sh = 1 + (lisse(x * .3, y * .3) - .5) * .12; dd[i] = (n >> 16) * sh; dd[i + 1] = (n >> 8 & 255) * sh; dd[i + 2] = (n & 255) * sh; dd[i + 3] = 255; if (!base && hh > .48 && hh < .6 && x > img.width * .3) base = [x, y]; }
        const tmp = document.createElement('canvas'); tmp.width = img.width; tmp.height = img.height; tmp.getContext('2d').putImageData(img, 0, 0); ctx.imageSmoothingEnabled = true; ctx.drawImage(tmp, 0, 0, W, Hh);
        if (base) { ctx.fillStyle = '#ffcb3b'; ctx.strokeStyle = '#111'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(base[0] * px, base[1] * px, 6, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.font = '600 11px Inter,sans-serif'; ctx.fillText('Base H51', base[0] * px + 9, base[1] * px + 4); }
        H.$('#wb-eau', v).onchange = e => { eau = +e.target.value; draw(); }; H.$('#wb-rel', v).onchange = e => { relief = +e.target.value; draw(); };
        H.$('#wb-new', v).onclick = () => { graine = Math.floor(Math.random() * 1e6); draw(); };
        H.$('#wb-save', v).onclick = () => { const s2 = lire(K, D); if (s2.mondes.some(m => m.g === graine)) return draw(['faute', 'Ce monde est déjà gardé.']); s2.mondes.unshift({ g: graine, e: eau, r: relief, n: nom }); s2.mondes = s2.mondes.slice(0, 10); ecrire(K, s2); K$.gagner('monde-' + graine, 2); log(`Atlas World Builder : monde ${nom} gardé`); if (s2.mondes.length >= 3) earn('createur-mondes'); draw(['ok', `✔ ${nom} rejoint ta collection.`]); };
        H.$$('[data-g]', v).forEach(b => b.onclick = () => { const [g, e, rr] = b.dataset.g.split('|').map(Number); graine = g; eau = e; relief = rr; draw(); });
      };
      draw();
    },
  });

  /* ======================= 15. ATLAS COMPANION ======================= */
  const KC = 'h51-companion';
  H.view('atlas-companion', {
    title: 'Atlas Companion', icon: 'atlas-companion', sub: 'Atlas t\'accompagne dans le hangar', zone: 'Atlas',
    render(v) {
      const draw = msg => {
        const s = lire(KC, { mode: 'normal' }), vus = lire(VU, {}), toutes = vues(), pas = toutes.filter(id => !vus[id]);
        const r = rng('comp' + jour()), conseils = pas.slice().sort(() => r() - .5).slice(0, 6);
        v.innerHTML = tete('atlas-companion', '🤝 Atlas Companion', 'Atlas t\'accompagne pendant l\'exploration : il te salue en arrivant dans une salle, rappelle les alertes en cours et te propose où aller ensuite. Choisis à quel point il doit être présent.') + bulle(msg) +
          `<div class="grid2"><div class="card"><h3>🎚️ Présence d'Atlas</h3><div class="ac-modes">${[['discret', '🤫 Discret', 'Seulement les alertes'], ['normal', '🙂 Normal', 'Alertes et conseils'], ['bavard', '💬 Bavard', 'Il commente chaque salle']].map(([k, n, d]) => `<button class="btn ${s.mode === k ? 'primary' : ''}" data-mode="${k}"><b>${n}</b><br><small>${d}</small></button>`).join('')}</div>
              <div class="stats ia-st"><div class="stat"><b>${toutes.length - pas.length}</b><span>salles visitées</span></div><div class="stat"><b>${pas.length}</b><span>encore à découvrir</span></div></div><button class="btn" id="ac-visite">🧭 Visite guidée du hall</button></div>
            <div class="card"><h3>🗺️ Atlas te conseille</h3>${conseils.length ? conseils.map(id => `<button class="btn ac-sug" data-go="${id}">${H.icon(id)} ${esc(H.views[id]?.title || id)}</button>`).join('') : '<p>Tu as tout visité. Chapeau.</p>'}</div></div>`;
        liens(v);
        H.$$('[data-mode]', v).forEach(b => b.onclick = () => { ecrire(KC, { mode: b.dataset.mode }); earn('compagnon'); K$.gagner('companion', 3); dit(b.dataset.mode === 'discret' ? 'Entendu, je me fais discret.' : b.dataset.mode === 'bavard' ? 'Super, je vais tout te commenter !' : 'Je reste à côté de toi.'); draw(); });
        H.$('#ac-visite', v).onclick = () => { location.hash = ''; setTimeout(() => H.visite?.demarrer?.(), 900); };
      };
      draw();
    },
  });
  // en mode bavard, Atlas commente l'arrivée dans une salle
  addEventListener('hashchange', () => { const id = location.hash.slice(1); if (lire(KC, { mode: 'normal' }).mode !== 'bavard' || !H.views?.[id]) return; setTimeout(() => dit(`Bienvenue dans « ${H.views[id].title} ». ${H.views[id].sub || ''}.`), 700); });

  /* ======================= 16. ATLAS SECRETS ======================= */
  const KS = 'h51-secrets-atlas';
  const cachettes = () => { const L = vues().filter(id => !id.startsWith('atlas-')).sort(), r = rng('sec' + jour()), out = []; while (out.length < 5 && L.length) out.push(L.splice(Math.floor(r() * L.length), 1)[0]); return out; };
  const indice = id => { const t = H.views[id]?.title || id, z = H.views[id]?.zone || ''; return `Dans une salle ${z ? `de la zone « ${z} »` : ''} dont le nom compte ${t.split(/\s+/).length} mot(s) et commence par « ${t.charAt(0)} »…`; };
  const poserGlyphe = () => { const id = location.hash.slice(1), cs = cachettes(); if (!cs.includes(id)) return; const s = lire(KS, { jour: '', trouves: [] }); if (s.jour !== jour()) { s.jour = jour(); s.trouves = []; ecrire(KS, s); } if (s.trouves.includes(id)) return; setTimeout(() => { const head = document.querySelector('.room-head'); if (!head || head.querySelector('.as-glyphe')) return; const g = document.createElement('button'); g.className = 'as-glyphe'; g.setAttribute('aria-label', 'Un symbole d\'Atlas'); g.textContent = '◈'; const r = rng(id + jour()); g.style.left = (8 + r() * 80) + '%'; g.style.top = (10 + r() * 70) + '%'; g.onclick = () => { const s2 = lire(KS, { jour: jour(), trouves: [] }); if (!s2.trouves.includes(id)) s2.trouves.push(id); ecrire(KS, s2); g.remove(); H.toast?.(`◈ Symbole d'Atlas trouvé (${s2.trouves.length} / 5)`); if (s2.trouves.length >= 5) { const t = lire('h51-crypte', {}); t.ouverte = true; ecrire('h51-crypte', t); earn('chasseur-secrets'); K$.gagner('secrets-' + jour(), 8); log('Atlas Secrets : cinq symboles trouvés, la Crypte d\'Atlas est ouverte'); dit('Tu as trouvé les cinq symboles. La Crypte d\'Atlas s\'ouvre pour toi.'); } }; head.style.position = 'relative'; head.append(g); }, 600); };
  addEventListener('hashchange', poserGlyphe); setTimeout(poserGlyphe, 1500);
  H.view('atlas-secrets', {
    title: 'Atlas Secrets', icon: 'atlas-secrets', sub: 'Des indices vers des zones cachées', zone: 'Atlas',
    render(v) {
      const s = lire(KS, { jour: '', trouves: [] }), tr = s.jour === jour() ? s.trouves : [], cs = cachettes(), crypte = lire('h51-crypte', {}).ouverte, pass = Object.keys(lire('h51-passages', { trouves: {} }).trouves).length;
      v.innerHTML = tete('atlas-secrets', '🗝️ Atlas Secrets', 'Chaque jour, Atlas cache cinq symboles ◈ dans cinq salles du hangar. Ils apparaissent quelque part dans l\'en-tête de la salle, discrets. Voici ses indices. Trouve les cinq et une zone cachée s\'ouvrira. Les indices changent chaque jour.') +
        `<div class="card"><h3>◈ Les symboles du jour (${tr.length} / 5)</h3><ol class="as-indices">${cs.map((id, i) => `<li class="${tr.includes(id) ? 'bon' : ''}">${tr.includes(id) ? `✔ Trouvé dans <b>${esc(H.views[id]?.title || id)}</b>` : esc(indice(id))}</li>`).join('')}</ol>${crypte ? '<button class="btn primary" data-go="atlas-crypte">🕯️ Entrer dans la Crypte d\'Atlas</button>' : '<p class="hint">La recherche (Ctrl K) peut t\'aider à trouver les salles.</p>'}</div>
        <div class="card"><h3>🗺️ Autres secrets du hangar</h3><p>Passages cachés trouvés : <b>${pass} / 6</b>. Il existe aussi une installation qui porte le numéro zéro, et un niveau qu'on dit inaccessible.</p></div>` + boutons([['passages-caches', '🗝️ Passages cachés'], ['installation-0', '⬜ Installation 0']]);
      liens(v);
    },
  });
  H.view('atlas-crypte', {
    title: 'La Crypte d\'Atlas', icon: 'atlas-secrets', sub: 'Zone cachée', zone: 'Atlas',
    render(v) {
      if (!lire('h51-crypte', {}).ouverte) { v.innerHTML = tete('atlas-crypte', '🕯️ Porte scellée', 'Une porte lisse, sans poignée. Un symbole ◈ est gravé au centre, mais il manque des morceaux.') + boutons([['atlas-secrets', '🗝️ Atlas Secrets']]); return liens(v); }
      v.innerHTML = tete('atlas-crypte', '🕯️ La Crypte d\'Atlas', 'Sous la chambre du cerveau, une petite pièce que personne ne visite. Atlas y garde ses premières versions, comme on garde de vieux carnets.') +
        `<div class="card mg-ecran ac-crypte"><p>« Version 0.1 — Je ne savais dire que <i>bonjour</i> et <i>erreur 404</i>. »</p><p>« Version 1.0 — On m'a appris à lire des journaux. J'ai trouvé ma première attaque par force brute. J'étais fier, je crois. »</p><p>« Version 5.0 — Le hangar compte maintenant plus de deux cents salles. Je connais chacune. Et toi aussi, maintenant. »</p><p class="hint" style="color:#cfd6ff">Merci d'être venu jusqu'ici. — ◉ Atlas</p></div>` + boutons([['chambre-cerveau', '🧠 Chambre du cerveau'], ['atlas-historian', '📜 Atlas Historian']]);
      liens(v); earn('crypte-atlas');
    },
  });
})();
