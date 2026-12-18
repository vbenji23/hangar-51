// Exploration du hangar : carte du monde extérieur, arbre de compétences, musée des découvertes,
// passages cachés (+ la porte 42), cycle de vie du hangar, jumeau numérique.
(() => {
  const { lire, ecrire, hash, jour, bulle, esc } = H.kit;
  const C = '#d4a72c', tete = H.kit.tete('Exploration du hangar', '🗺️', C), K$ = H.kit.caisse('h51-explo-gains');
  H.exploration = { gains: K$.total, branches: () => BRANCHES };
  const log = t => H.journal?.log('exploration', t), earn = b => H.journal?.earn(b);
  const ici = id => location.hash.slice(1) === id;
  const badges = () => H.journal?.data?.badges || {};
  const go = id => { location.hash = id; };

  /* ======================= CARTE DU MONDE EXTÉRIEUR ======================= */
  const TERRES = [[[-168, 65], [-140, 70], [-95, 72], [-80, 63], [-60, 55], [-52, 47], [-66, 44], [-76, 35], [-81, 25], [-97, 26], [-105, 20], [-95, 16], [-83, 9], [-78, 8], [-90, 15], [-105, 22], [-117, 32], [-124, 40], [-125, 49], [-135, 58], [-150, 60], [-165, 60]],
    [[-45, 60], [-20, 70], [-20, 82], [-60, 82], [-70, 76], [-55, 68]], [[-80, 10], [-60, 11], [-50, 0], [-35, -7], [-40, -22], [-48, -28], [-58, -38], [-65, -55], [-73, -50], [-72, -30], [-71, -18], [-81, -5]],
    [[-10, 36], [-9, 43], [-2, 48], [-5, 48], [2, 51], [8, 54], [10, 58], [5, 62], [15, 69], [28, 71], [40, 67], [45, 60], [50, 47], [40, 42], [29, 41], [26, 38], [22, 36], [18, 40], [12, 44], [8, 44], [3, 42], [0, 38], [-6, 36]],
    [[-17, 15], [-17, 21], [-10, 30], [-6, 36], [10, 37], [20, 32], [32, 31], [35, 28], [43, 12], [51, 12], [40, -2], [40, -15], [33, -26], [20, -35], [17, -29], [12, -18], [9, -1], [9, 4], [-5, 5], [-13, 8]],
    [[28, 41], [36, 36], [35, 32], [43, 13], [52, 16], [58, 23], [62, 25], [67, 24], [73, 20], [78, 8], [83, 17], [90, 22], [94, 16], [98, 8], [104, 1], [104, 10], [108, 12], [107, 21], [118, 24], [122, 30], [120, 38], [122, 40], [129, 35], [130, 43], [140, 47], [142, 55], [160, 60], [178, 65], [180, 69], [140, 73], [110, 77], [80, 73], [60, 70], [45, 67], [40, 67], [45, 60], [50, 47], [40, 42]],
    [[130, 31], [140, 35], [142, 40], [141, 45], [139, 38], [132, 34]], [[114, -22], [122, -18], [130, -12], [137, -12], [142, -11], [146, -19], [153, -25], [150, -37], [141, -38], [131, -31], [115, -34]], [[-5, 50], [1, 51], [0, 53], [-3, 56], [-5, 58], [-6, 56], [-3, 54], [-5, 52]], [[95, -5], [105, -6], [115, -8], [120, -9], [110, -3], [100, 2]]];
  const XY = (lon, lat) => [(lon + 180) / 360 * 720, (90 - lat) / 180 * 360];
  const SITES = [['hangar', 'Hangar 51', 'Chatou, France', 2.16, 48.89, 0, '', ''],
    ['marseille', 'Site de réplication', 'Marseille', 5.4, 43.3, 6, 'Vérifier la réplication et tester une bascule', 'La bascule de test a fonctionné en 4 minutes. Marseille est aussi le point d\'arrivée de nombreux câbles sous-marins.'],
    ['francfort', 'Région cloud', 'Francfort', 8.7, 50.1, 5, 'Auditer les comptes cloud', 'Deux buckets publics trouvés et refermés. Francfort accueille l\'un des plus grands points d\'échange Internet du monde.'],
    ['dublin', 'Partenaire SOC', 'Dublin', -6.3, 53.3, 6, 'Exercice commun de réponse à incident', 'Exercice réussi : les deux SOC se sont transmis l\'alerte en 12 minutes.'],
    ['reykjavik', 'Stockage à froid', 'Reykjavik', -21.9, 64.1, 8, 'Déposer les bandes mensuelles au coffre', 'Bandes déposées. Le climat froid y refroidit les data centers presque gratuitement.'],
    ['ashburn', 'Hébergeur', 'Ashburn, États-Unis', -77.5, 39.0, 10, 'Négocier le contrat d\'hébergement', 'Contrat signé. Ashburn concentre une part énorme du trafic Internet mondial.'],
    ['saopaulo', 'Conférence', 'São Paulo', -46.6, -23.5, 10, 'Présenter Hangar 51 à une conférence cyber', 'Ta présentation a attiré trois futurs stagiaires.'],
    ['singapour', 'Bureau Asie', 'Singapour', 103.8, 1.35, 12, 'Former l\'équipe locale au phishing', 'Campagne de sensibilisation réussie : le taux de clic est tombé à 3 %.'],
    ['tokyo', 'Laboratoire partenaire', 'Tokyo', 139.7, 35.7, 12, 'Échanger des règles de détection', '40 nouvelles règles YARA échangées.'],
    ['sydney', 'Client', 'Sydney', 151.2, -33.9, 14, 'Audit de sécurité chez un client', 'Audit terminé : rapport livré, client satisfait.']];
  H.view('carte-monde', {
    title: 'Carte du monde extérieur', icon: 'carte-monde', sub: 'Sites partenaires et expéditions', zone: 'Exploration',
    render(v) {
      const K = 'h51-carte-monde', D = { exp: null, faits: {}, attaques: false };
      let sel = null, tic = null;
      const draw = msg => {
        const s = lire(K, D), now = Date.now(), exp = s.exp, h = XY(2.16, 48.89);
        if (exp && now >= exp.fin && !exp.vu) { exp.vu = true; s.faits[exp.id] = (s.faits[exp.id] || 0) + 1; ecrire(K, s); const S = SITES.find(x => x[0] === exp.id); K$.gagner('exp-' + exp.id, 6); log(`Expédition terminée : ${S[2]}`); if (Object.keys(s.faits).length >= 5) earn('globe-trotter'); if (Object.keys(s.faits).length === SITES.length - 1) earn('tour-du-monde'); msg = ['ok', `✈️ Retour de ${S[2]} : ${S[7]}`]; }
        const S = sel && SITES.find(x => x[0] === sel), enCours = exp && !exp.vu;
        const att = s.attaques ? Array.from({ length: 6 }, (_, i) => { const o = SITES[1 + (hash('a' + i + Math.floor(now / 6e4)) % 9)], p = XY(o[3] + ((hash('x' + i) % 40) - 20), o[4] + ((hash('y' + i) % 20) - 10)); return `<path d="M${p[0]} ${p[1]} Q${(p[0] + h[0]) / 2} ${Math.min(p[1], h[1]) - 60} ${h[0]} ${h[1]}" fill="none" stroke="#eb5757" stroke-width="1.5" stroke-dasharray="5 5" class="ex-att" style="animation-delay:${i * .3}s"/>`; }).join('') : '';
        v.innerHTML = tete('carte-monde', '🌍 Carte du monde extérieur', 'Le hangar n\'est pas seul : il travaille avec des sites partenaires dans le monde entier. Envoie une équipe en expédition (elle dure quelques minutes réelles) pour accomplir une mission sur place.') + bulle(msg) +
          `<div class="card ex-carte"><svg viewBox="0 20 720 300" class="ex-svg"><rect x="0" y="20" width="720" height="300" fill="#0b1a2a"/>${[-60, -30, 0, 30, 60].map(l => `<line x1="0" x2="720" y1="${XY(0, l)[1]}" y2="${XY(0, l)[1]}" stroke="#14283d"/>`).join('')}${TERRES.map(p => `<polygon points="${p.map(c => XY(...c).join(',')).join(' ')}" fill="#1f3a4f" stroke="#2c5470"/>`).join('')}${att}
              ${enCours ? (() => { const d = SITES.find(x => x[0] === exp.id), p = XY(d[3], d[4]), k = Math.min(1, (now - exp.debut) / (exp.fin - exp.debut)); return `<line x1="${h[0]}" y1="${h[1]}" x2="${p[0]}" y2="${p[1]}" stroke="${C}" stroke-dasharray="3 3"/><text x="${h[0] + (p[0] - h[0]) * k}" y="${h[1] + (p[1] - h[1]) * k}" font-size="14" text-anchor="middle">✈️</text>`; })() : ''}
              ${SITES.map(([id, n, ville, lon, lat]) => { const [x, y] = XY(lon, lat); return `<g data-site="${id}" style="cursor:pointer"><circle cx="${x}" cy="${y}" r="${id === 'hangar' ? 7 : 5}" fill="${id === 'hangar' ? C : s.faits[id] ? '#6fcf7f' : '#56ccf2'}" stroke="#fff" stroke-width="${sel === id ? 3 : 1}"/>${id === 'hangar' ? `<text x="${x + 9}" y="${y - 6}" fill="#fff" font-size="11">H51</text>` : ''}</g>`; }).join('')}</svg>
            <label class="rc-l"><input type="checkbox" id="ex-att" ${s.attaques ? 'checked' : ''}> Afficher les tentatives d'attaque vers le hangar (simulées)</label></div>
          <div class="grid2"><div class="card">${S ? `<h3>📍 ${S[2]}</h3><p><b>${S[1]}</b></p>${S[0] === 'hangar' ? '<p>C\'est chez nous.</p>' : `<p>Mission : ${S[6]}<br>Durée : ${S[5]} minutes · réalisée ${s.faits[S[0]] || 0} fois</p>${enCours ? '<p class="hint">Une équipe est déjà en mission.</p>' : `<button class="btn primary" data-exp="${S[0]}">✈️ Envoyer une équipe</button>`}`}` : '<p>Clique sur un point de la carte.</p>'}</div>
            <div class="card"><h3>🧳 Expédition en cours</h3>${enCours ? `<p>Destination : <b>${SITES.find(x => x[0] === exp.id)[2]}</b></p><p class="ex-chrono">⏳ ${Math.max(0, Math.ceil((exp.fin - now) / 1000))} s</p>` : '<p class="hint">Aucune.</p>'}<p class="hint">Sites visités : ${Object.keys(s.faits).length} / ${SITES.length - 1}</p></div></div>`;
        H.$$('[data-site]', v).forEach(g => g.onclick = () => { sel = g.dataset.site; draw(); });
        H.$('#ex-att', v).onchange = e => { const s2 = lire(K, D); s2.attaques = e.target.checked; ecrire(K, s2); draw(); };
        H.$$('[data-exp]', v).forEach(b => b.onclick = () => { const S2 = SITES.find(x => x[0] === b.dataset.exp), s2 = lire(K, D); s2.exp = { id: S2[0], debut: Date.now(), fin: Date.now() + S2[5] * 60e3, vu: false }; ecrire(K, s2); log(`Expédition vers ${S2[2]}`); draw(['ok', `✈️ L'équipe décolle pour ${S2[2]}. Retour dans ${S2[5]} minutes.`]); });
        clearInterval(tic); if (enCours) tic = setInterval(() => { if (!ici('carte-monde') || !v.isConnected) return clearInterval(tic); const s3 = lire(K, D); if (s3.exp && Date.now() >= s3.exp.fin) { clearInterval(tic); return draw(); } const c = H.$('.ex-chrono', v); if (c) c.textContent = `⏳ ${Math.max(0, Math.ceil((s3.exp.fin - Date.now()) / 1000))} s`; }, 1000);
      };
      draw();
    },
  });

  /* ======================= ARBRE DE COMPÉTENCES ======================= */
  const BRANCHES = [['reseau', '🌐 Réseau', '#56ccf2', ['cableur', 'vlan-master', 'firewall', 'pcap-detective', 'architecte-reseau', 'reseau-segmente', 'portier-reseau', 'portier-nac', 'replication', 'quorum', 'partition', 'anti-ddos', 'testeur-flux']],
    ['defense', '🛡️ Blue team', '#6fcf7f', ['vigilant', 'analyste-ti', 'lecteur-logs', 'ingenieur-detection', 'chasseur-yara', 'yara-maitre', 'endiguement', 'operateur-alarmes', 'vigie-perimetre', 'gestionnaire-incidents', 'cloud-detect', 'chasseur-intrus']],
    ['forensic', '🔍 Forensic', '#bb6bd9', ['enqueteur-dfir', 'chronologiste', 'rapport-dfir', 'malware-analyste', 'gardien-preuves', 'integrite', 'confinement', 'mobile-forensics', 'memoire-vive', 'implant', 'sherlock', 'detective']],
    ['offensif', '⚔️ Audit et pentest', '#eb5757', ['redacteur-pentest', 'evaluateur-cvss', 'cvss-entraine', 'ad-audit', 'kerberos', 'cloud-audit', 'relecteur-code', 'dockerfile', 'sbom', 'lockfile', 'terminal-maitre', 'evade']],
    ['crypto', '🔐 Crypto et identités', '#f2c230', ['hygiene-mdp', 'coffre-fort', 'qubit', 'bb84', 'pki', 'autorite', 'revue-acces', 'eer', 'adn', 'cesar', 'casseur-code', 'moindre-privilege']],
    ['infra', '🏗️ Infrastructure', '#3fb6c6', ['sysadmin', 'admin-serveurs', 'electricien', 'consignateur', 'hyperviseur', 'haute-dispo', 'gpu', 'auto-reparation', 'air-gap', 'rpo-rto', 'purdue', 'modbus']]];
  const PALIERS = [[1, 'Novice'], [3, 'Apprenti'], [6, 'Confirmé'], [9, 'Expert'], [12, 'Maître']];
  H.view('arbre-competences', {
    title: 'Arbre de compétences', icon: 'arbre-competences', sub: 'Six branches qui grandissent avec tes succès', zone: 'Exploration',
    render(v) {
      const B = H.journal?.BADGES || [], nom = id => B.find(b => b[0] === id);
      let ouverte = null;
      const draw = () => {
        const b = badges(), stats = BRANCHES.map(([id, n, col, L]) => { const ok = L.filter(x => b[x] && nom(x)).length, tot = L.filter(x => nom(x)).length, pal = PALIERS.filter(p => ok >= p[0]).pop(); return { id, n, col, L, ok, tot, pal }; });
        const total = stats.reduce((a, x) => a + x.ok, 0);
        if (stats.every(x => x.ok >= 3)) earn('polyvalent'); if (stats.some(x => x.ok >= 12)) earn('maitre-branche');
        v.innerHTML = tete('arbre-competences', '🌳 Arbre de compétences', 'Chaque succès gagné dans le hangar fait pousser une branche. Cinq paliers par branche, de Novice à Maître. Ce n\'est pas l\'arbre technologique (qui débloque des améliorations) : celui-ci montre ce que tu sais faire.') +
          `<div class="card"><svg viewBox="0 0 600 330" class="ex-arbre"><rect width="600" height="330" fill="transparent"/><path d="M300 330 L300 240" stroke="#7a5a3a" stroke-width="18" stroke-linecap="round"/>
              ${stats.map((x, i) => { const a = (-165 + i * 30) * Math.PI / 180, L = 100 + x.ok * 5, ex = 300 + Math.cos(a) * L * 1.35, ey = 240 + Math.sin(a) * L * 1.2; return `<path d="M300 240 Q${300 + Math.cos(a) * 50} ${240 + Math.sin(a) * 60} ${ex} ${ey}" stroke="#7a5a3a" stroke-width="${4 + x.ok}" fill="none" stroke-linecap="round"/>${Array.from({ length: x.ok }, (_, k) => `<circle cx="${ex + Math.cos(k * 2.4) * (8 + k * 2)}" cy="${ey + Math.sin(k * 2.4) * (8 + k * 2)}" r="7" fill="${x.col}" opacity=".85"/>`).join('')}<g data-br="${x.id}" style="cursor:pointer"><circle cx="${ex}" cy="${ey}" r="22" fill="#1b1f26" stroke="${x.col}" stroke-width="3"/><text x="${ex}" y="${ey + 6}" text-anchor="middle" font-size="18">${x.n.split(' ')[0]}</text></g>`; }).join('')}</svg>
            <p class="hint">${total} compétences acquises. Clique une branche pour voir le détail.</p></div>
          <div class="ex-br-grille">${stats.map(x => `<button class="card ex-br ${ouverte === x.id ? 'ouverte' : ''}" data-br="${x.id}" style="--c:${x.col}"><b>${x.n}</b><span>${x.pal ? x.pal[1] : 'Pas encore commencé'}</span><div class="ia-j"><div><i style="width:${x.ok / Math.max(1, x.tot) * 100}%;background:${x.col}"></i></div><small>${x.ok} / ${x.tot}</small></div></button>`).join('')}</div>
          ${ouverte ? (() => { const x = stats.find(y => y.id === ouverte); return `<div class="card"><h3>${x.n}</h3><div class="ex-comp">${x.L.filter(nom).map(id => { const bd = nom(id); return `<div class="${b[id] ? 'ok' : ''}"><span>${b[id] ? bd[1] : '🔒'}</span><b>${bd[2]}</b><small>${bd[3]}</small></div>`; }).join('')}</div></div>`; })() : ''}`;
        H.$$('[data-br]', v).forEach(g => g.onclick = () => { ouverte = ouverte === g.dataset.br ? null : g.dataset.br; draw(); });
      };
      draw();
    },
  });

  /* ======================= MUSÉE DES DÉCOUVERTES ======================= */
  H.view('musee-decouvertes', {
    title: 'Musée des découvertes', icon: 'musee-decouvertes', sub: 'Trophées, premières fois et objets trouvés', zone: 'Exploration',
    render(v) {
      let salle = 'trophees';
      const draw = () => {
        const B = H.journal?.BADGES || [], b = badges(), ev = H.journal?.data?.events || [], gagnes = B.filter(x => b[x[0]]);
        const premieres = Object.values([...ev].reverse().reduce((a, e) => { if (!a[e.type]) a[e.type] = e; return a; }, {}));
        const pass = lire('h51-passages', { trouves: {} }).trouves, flags = lire('h51-termchal', { flags: [] }).flags.length, exp = Object.keys(lire('h51-carte-monde', { faits: {} }).faits).length;
        const OBJ = [['🗝️', 'Passages secrets découverts', Object.keys(pass).length + ' / 6'], ['🚩', 'Drapeaux du Terminal Challenge', flags + ' / 5'], ['✈️', 'Sites visités en expédition', exp + ' / 9'], ['📼', 'Bandes chargées par le robot', lire('h51-bandotheque', {}).trouve ? 'au moins une' : 'aucune'], ['🧬', 'Messages ADN décodés', lire('h51-biotech', { total: 0 }).total || 0], ['🔬', 'Implants matériels trouvés', lire('h51-microscopie', { total: 0 }).total || 0]];
        if (gagnes.length >= 100) earn('conservateur');
        v.innerHTML = tete('musee-decouvertes', '🏛️ Musée des découvertes', 'Le musée garde la mémoire de ton parcours dans le hangar : chaque succès y a sa vitrine, les « premières fois » sont exposées comme des pièces historiques, et les objets trouvés dans les recoins ont leur salle.') +
          `<div class="stats ia-st"><div class="stat"><b>${gagnes.length}</b><span>vitrines remplies</span></div><div class="stat"><b>${B.length - gagnes.length}</b><span>vitrines encore vides</span></div><div class="stat"><b>${Math.round(gagnes.length / Math.max(1, B.length) * 100)} %</b><span>de la collection</span></div></div>
          <div class="row" style="gap:6px;flex-wrap:wrap;margin:10px 0">${[['trophees', '🏆 Galerie des trophées'], ['premieres', '📜 Premières fois'], ['objets', '🧺 Objets trouvés'], ['vides', '❔ Vitrines vides']].map(([k, n]) => `<button class="btn ${salle === k ? 'primary' : ''}" data-s="${k}">${n}</button>`).join('')}</div>
          <div class="card">${salle === 'trophees' ? `<div class="ex-vitrines">${gagnes.sort((x, y) => String(b[y[0]]).localeCompare(String(b[x[0]]))).map(x => `<div class="ex-v"><span>${x[1]}</span><b>${x[2]}</b><small>${x[3]}</small><i>${esc(b[x[0]])}</i></div>`).join('') || '<p class="hint">Aucun trophée pour l\'instant.</p>'}</div>`
            : salle === 'premieres' ? `<ul class="cm-fil">${premieres.map(e => `<li><b>${esc(e.at)}</b> · ${H.journal?.TYPE_ICON?.[e.type] || '•'} première activité « ${esc(e.type)} » : ${esc(e.text)}</li>`).join('') || '<li class="hint">Le journal est vide.</li>'}</ul>`
            : salle === 'objets' ? `<div class="ex-vitrines">${OBJ.map(([i, n, x]) => `<div class="ex-v"><span>${i}</span><b>${n}</b><small>${x}</small></div>`).join('')}</div>`
            : `<p class="hint">Quelques vitrines qui attendent leur pièce :</p><div class="ex-vitrines">${B.filter(x => !b[x[0]]).sort((x, y) => hash(jour() + x[0]) - hash(jour() + y[0])).slice(0, 12).map(x => `<div class="ex-v vide"><span>❔</span><b>${x[2]}</b><small>${x[3]}</small></div>`).join('')}</div>`}</div>`;
        H.$$('[data-s]', v).forEach(b2 => b2.onclick = () => { salle = b2.dataset.s; draw(); });
      };
      draw();
    },
  });

  /* ======================= PASSAGES CACHÉS ======================= */
  const PASSAGES = [['logo', '🔺 Le logo qui s\'enfonce', 'Le logo H51 en haut à gauche n\'aime pas qu\'on le tapote… cinq fois de suite, vite.'], ['konami', '🎮 Le vieux code des salles d\'arcade', 'Sur un clavier : ↑ ↑ ↓ ↓ ← → ← → B A, n\'importe où dans le hangar.'], ['xyzzy', '🪄 Le mot magique', 'Dans les tout premiers jeux d\'aventure sur ordinateur, un mot de cinq lettres téléportait le joueur. Tape-le n\'importe où (hors d\'une zone de saisie).'],
    ['nuit', '🌙 La ronde de nuit', 'Certaines portes ne s\'ouvrent qu\'entre minuit et 5 h du matin. Passe dans le hall à ces heures-là.'], ['pixel', '🔎 Le pixel de trop', 'Dans cette salle même, un minuscule élément ne ressemble à rien. Cherche dans le coin en bas à droite.'], ['porte42', '🚪 La porte 42', 'Elle n\'a pas de poignée et n\'est sur aucun plan : il faut l\'appeler par son adresse, en ajoutant #porte-42 à l\'adresse de la page.']];
  const trouver = id => { const s = lire('h51-passages', { trouves: {} }); if (s.trouves[id]) return false; s.trouves[id] = new Date().toLocaleString('fr-FR'); ecrire('h51-passages', s); const p = PASSAGES.find(x => x[0] === id); H.toast?.(`🗝️ Passage secret découvert : <b>${p[1]}</b>`); log(`Passage secret : ${p[1]}`); K$.gagner('pass-' + id, 5); earn('passage-secret'); if (Object.keys(s.trouves).length === PASSAGES.length) earn('passe-muraille'); if (ici('passages-caches') && id !== 'pixel') window.dispatchEvent(new HashChangeEvent('hashchange')); return true; };
  // déclencheurs globaux
  (() => {
    let clics = [];
    document.addEventListener('click', e => { if (!e.target.closest?.('.brand')) return; const t = Date.now(); clics = clics.filter(x => t - x < 3000); clics.push(t); if (clics.length >= 5) { clics = []; trouver('logo'); } }, true);
    const KON = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a']; let kb = [], txt = '';
    document.addEventListener('keydown', e => { const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; kb = [...kb, k].slice(-10); if (KON.every((x, i) => kb[i] === x)) trouver('konami'); if (e.target.closest?.('input,textarea,select,[contenteditable]')) return; if (k.length === 1) { txt = (txt + k).slice(-5); if (txt === 'xyzzy') trouver('xyzzy'); } });
    const nuit = () => { const h = new Date().getHours(); if (h < 5 && (location.hash === '' || location.hash === '#' || location.hash === '#hall')) trouver('nuit'); };
    window.addEventListener('hashchange', nuit); setTimeout(nuit, 1500);
  })();
  H.view('passages-caches', {
    title: 'Passages cachés', icon: 'passages-caches', sub: 'Six secrets dissimulés dans le hangar', zone: 'Exploration',
    render(v) {
      const draw = () => {
        const s = lire('h51-passages', { trouves: {} }), n = Object.keys(s.trouves).length;
        v.innerHTML = tete('passages-caches', '🗝️ Passages cachés', 'Le hangar cache six passages secrets. Personne ne les signale : il faut les chercher. Voici le carnet d\'un ancien agent, avec ses indices.') +
          `<div class="stats ia-st"><div class="stat"><b>${n} / 6</b><span>passages découverts</span></div></div>
          <div class="ex-pass">${PASSAGES.map(([id, nom, ind]) => `<div class="card ${s.trouves[id] ? 'ok' : ''}"><b>${s.trouves[id] ? nom : '🔒 Passage inconnu'}</b><p>${ind}</p>${s.trouves[id] ? `<small class="hint">Découvert le ${esc(s.trouves[id])}</small>` : ''}</div>`).join('')}</div>
          ${s.trouves.porte42 ? '<button class="btn" data-go="porte-42">🚪 Retourner à la porte 42</button>' : ''}<div class="ex-pixel-zone"><button class="ex-pixel" aria-label="." title=""></button></div>`;
        H.$('.ex-pixel', v).onclick = () => { trouver('pixel'); draw(); };
        H.$$('[data-go]', v).forEach(b => b.onclick = () => go(b.dataset.go));
      };
      draw();
    },
  });
  H.view('porte-42', {
    title: 'La porte 42', icon: 'passages-caches', sub: 'Une salle qui n\'existe pas', zone: 'Exploration',
    render(v) {
      trouver('porte42');
      const draw = msg => {
        const s = lire('h51-porte42', { lu: 0 });
        const PAGES = ['« Si tu lis ceci, c\'est que tu as trouvé la salle qui n\'est sur aucun plan. Elle a été construite par le premier administrateur du hangar, qui ne faisait confiance à personne, pas même aux plans. »', '« Ici, il gardait trois choses : une copie de chaque clé de chiffrement sur papier, dans une enveloppe scellée ; la liste des numéros de téléphone à appeler si tout le réseau tombait ; et une note : la meilleure sécurité, ce sont des gens qui se parlent. »', '« Il paraît qu\'il a aussi caché quelque chose dans l\'arcade de la cafétéria. Mais ça, c\'est une autre histoire. » Signé : A.'];
        v.innerHTML = tete('porte-42', '🚪 La porte 42', 'Une petite pièce poussiéreuse, sans fenêtre. Un bureau, une lampe de bureau verte et un carnet ouvert.') + bulle(msg) +
          `<div class="card ex-carnet"><p>${PAGES[s.lu % PAGES.length]}</p><div class="row" style="gap:6px"><button class="btn" id="p42-n">📖 Tourner la page (${s.lu % PAGES.length + 1} / 3)</button><button class="btn" data-go="passages-caches">🗝️ Carnet des passages</button></div></div>`;
        H.$('#p42-n', v).onclick = () => { const s2 = lire('h51-porte42', { lu: 0 }); s2.lu++; ecrire('h51-porte42', s2); if (s2.lu >= 3) earn('archiviste-secret'); draw(); };
        H.$$('[data-go]', v).forEach(b => b.onclick = () => go(b.dataset.go));
      };
      draw();
    },
  });

  /* ======================= CYCLE DE VIE DU HANGAR ======================= */
  const PHASES = [['🏗️', 'Construction', 0, 0, 'Les murs sont montés, les premières baies arrivent. Tout reste à faire.'], ['🚪', 'Ouverture', 1, 5, 'Le hangar ouvre ses portes : les premières salles sont utilisées.'], ['📈', 'Expansion', 7, 30, 'De nouvelles ailes s\'ajoutent, l\'équipe s\'agrandit.'], ['🏛️', 'Maturité', 30, 80, 'Le hangar tourne comme une horloge : procédures rodées, équipe soudée.'], ['🌟', 'Légende', 90, 150, 'Le hangar est connu dans tout le milieu de la cybersécurité.']];
  H.view('cycle-vie', {
    title: 'Cycle de vie du hangar', icon: 'cycle-vie', sub: 'De la construction à la légende', zone: 'Exploration',
    render(v) {
      const s = lire('h51-naissance', { t: 0 }); if (!s.t) { const ev = H.journal?.data?.events || []; s.t = ev.length ? Math.min(...ev.map(e => e.t || Date.now())) : Date.now(); ecrire('h51-naissance', s); }
      const nb = Object.keys(badges()).length, age = Math.floor((Date.now() - s.t) / 864e5);
      const k = PHASES.reduce((a, p, i) => age >= p[2] || nb >= p[3] ? i : a, 0), P = PHASES[k], N = PHASES[k + 1];
      if (k >= 2) earn('hangar-grandit'); if (k >= 4) earn('hangar-legende');
      const ev = H.journal?.data?.events || [], jours = Array.from({ length: 14 }, (_, i) => { const d = new Date(Date.now() - (13 - i) * 864e5), j = d.toISOString().slice(0, 10); return [d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' }), ev.filter(e => e.t && new Date(e.t).toISOString().slice(0, 10) === j).length]; }), mx = Math.max(1, ...jours.map(j => j[1]));
      const jalons = ev.filter(e => e.type === 'badge').slice(-1).concat(ev.filter(e => e.type === 'badge').filter((e, i, a) => [1, 10, 25, 50, 100, 150, 200].includes(a.length - i))).reverse();
      v.innerHTML = tete('cycle-vie', '⏳ Cycle de vie du hangar', 'Comme tout bâtiment, le hangar a une histoire : il est né le jour de ta première visite et grandit avec le temps passé et les succès accumulés. Il passe par cinq âges.') +
        `<div class="stats ia-st"><div class="stat"><b>${age} j</b><span>depuis la première visite (${new Date(s.t).toLocaleDateString('fr-FR')})</span></div><div class="stat"><b>${nb}</b><span>succès</span></div><div class="stat"><b>${P[0]} ${P[1]}</b><span>âge actuel</span></div></div>
        <div class="card"><div class="ex-frise">${PHASES.map((p, i) => `<div class="${i < k ? 'passe' : i === k ? 'actuel' : ''}"><span>${p[0]}</span><b>${p[1]}</b><small>${p[2]} j ou ${p[3]} succès</small></div>`).join('')}</div><p>${P[4]}</p>
          ${N ? `<p class="hint">Prochain âge, ${N[0]} ${N[1]} : encore ${Math.max(0, N[2] - age)} jour(s) <b>ou</b> ${Math.max(0, N[3] - nb)} succès.</p>${(() => { const pr = Math.max(age / Math.max(1, N[2]), nb / N[3]); return `<div class="ia-j"><div><i style="width:${Math.min(100, pr * 100)}%;background:${C}"></i></div></div>`; })()}` : '<p>✨ Le hangar a atteint son âge ultime.</p>'}</div>
        <div class="grid2"><div class="card"><h3>📊 Activité des 14 derniers jours</h3><svg viewBox="0 0 420 150" class="ins-svg"><rect width="420" height="150" fill="#0d1218"/>${jours.map(([d, n], i) => `<rect x="${12 + i * 29}" y="${125 - n / mx * 105}" width="20" height="${n / mx * 105}" fill="${C}" rx="2"/><text x="${22 + i * 29}" y="142" text-anchor="middle" fill="#9aa5b1" font-size="8">${d}</text>`).join('')}</svg><p class="hint">Nombre d'événements du journal par jour.</p></div>
          <div class="card"><h3>🏁 Jalons</h3><ul class="cm-fil">${jalons.map(e => `<li><b>${esc(e.at)}</b> ${esc(e.text)}</li>`).join('') || '<li class="hint">Pas encore de jalon : gagne ton premier succès.</li>'}</ul></div></div>`;
    },
  });

  /* ======================= JUMEAU NUMÉRIQUE ======================= */
  const ZONES = [['qg', 'QG', 20, 20, 160, 90, 'hall'], ['datacenter', 'Data center', 200, 20, 180, 90, 'datacenter'], ['soc', 'SOC', 400, 20, 140, 90, 'serveurs-gestion'], ['labos', 'Laboratoires', 20, 130, 200, 80, 'malware'], ['tech', 'Bâtiments techniques', 240, 130, 150, 80, 'sous-station'], ['securite', 'Sécurité', 410, 130, 130, 80, 'centrale-alarmes'], ['quai', 'Quai', 20, 230, 120, 60, 'quai'], ['exterieur', 'Extérieur', 160, 230, 380, 60, 'carte-monde']];
  H.view('jumeau-numerique', {
    title: 'Jumeau numérique', icon: 'jumeau-numerique', sub: 'Le hangar en direct, et ses simulations', zone: 'Exploration',
    render(v) {
      let scen = null, tic = null;
      const essai = f => { try { return f(); } catch { return null; } };
      const etat = () => {
        const pannes = essai(() => H.maintenance.pannes()) || [], inc = essai(() => H.incidents.ouverts()) || [], en = essai(() => H.infra.energie()), al = essai(() => H.infra.alertes()) || [], rez = essai(() => H.reseau.anomalies()) || [], met = essai(() => H.exterior.meteo()) || 'degage', pres = (H.employes?.EMP || []).filter(e => essai(() => H.employes.present(e)));
        const temps = essai(() => H.infra.SERVEURS.map(([id]) => H.infra.serveur(id).temp)) || [];
        return { pannes, inc, en, al, rez, met, pres, tmax: temps.length ? Math.max(...temps) : null };
      };
      const draw = () => {
        const E = etat();
        let pue = E.en?.pue ?? 1.6, tmax = E.tmax ?? 35, rezKo = E.rez.length, alertes = E.al.length;
        const S = { coupure: { t: 'Coupure du réseau électrique', d: 'Les onduleurs tiennent 10 minutes, puis les groupes démarrent. Le jumeau prévoit : tout reste en marche si la cuve est pleine ; la climatisation passe en mode réduit.', tm: 4, pu: .1, z: ['tech'] }, canicule: { t: 'Canicule à 40 °C', d: 'Les groupes froids peinent : les serveurs chauffent de 6 à 8 °C, le PUE grimpe. Il faudrait décaler les gros calculs la nuit.', tm: 7, pu: .35, z: ['datacenter'] }, attaque: { t: 'Rançongiciel sur le réseau bureautique', d: 'Le jumeau montre que le SOC, le réseau et les sauvegardes en ligne sont touchés ; seules les copies hors ligne restent sûres.', tm: 0, pu: 0, z: ['soc', 'labos'] } }[scen];
        if (S) { tmax += S.tm; pue += S.pu; }
        const zoneEtat = z => { if (S?.z.includes(z)) return 'sim'; if (z === 'datacenter' && (alertes || tmax >= 45)) return 'alerte'; if (z === 'tech' && E.pannes.length) return 'alerte'; if (z === 'soc' && (E.inc.length || rezKo)) return 'alerte'; return 'ok'; };
        const COL = { ok: '#1f6f3f', alerte: '#b8542a', sim: '#7a3fb6' };
        v.innerHTML = tete('jumeau-numerique', '🪞 Jumeau numérique', 'Une copie virtuelle du hangar, alimentée en direct par ses capteurs : énergie, températures, pannes, incidents, présence de l\'équipe, météo. Elle sert aussi à essayer un scénario « et si… ? » sans rien risquer dans le vrai bâtiment.') +
          `<div class="stats ia-st"><div class="stat"><b>${E.en ? E.en.total.toLocaleString('fr-FR') + ' kW' : '—'}</b><span>puissance consommée</span></div><div class="stat"><b>${String(pue.toFixed(2)).replace('.', ',')}</b><span>PUE${S ? ' simulé' : ''}</span></div><div class="stat"><b>${tmax.toFixed(1).replace('.', ',')} °C</b><span>serveur le plus chaud${S ? ' (simulé)' : ''}</span></div><div class="stat"><b>${E.pres.length}</b><span>personnes présentes</span></div><div class="stat"><b>${E.pannes.length}</b><span>panne(s) d'équipement</span></div><div class="stat"><b>${E.inc.length}</b><span>incident(s) ouvert(s)</span></div></div>
          <div class="card"><svg viewBox="0 0 560 300" class="ex-jumeau">${ZONES.map(([id, n, x, y, w, h]) => `<g data-z="${id}" style="cursor:pointer"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${COL[zoneEtat(id)]}" fill-opacity=".35" stroke="${COL[zoneEtat(id)]}" stroke-width="2"/><text x="${x + 10}" y="${y + 22}" fill="#e6edf3" font-size="13" font-weight="700">${n}</text><text x="${x + 10}" y="${y + 40}" fill="#cfd8dc" font-size="10">${{ ok: '● nominal', alerte: '● à surveiller', sim: '● impacté (simulation)' }[zoneEtat(id)]}</text></g>`).join('')}
              ${E.pres.slice(0, 9).map((e, i) => `<circle cx="${40 + (i % 3) * 22}" cy="${75 + Math.floor(i / 3) * 14}" r="5" fill="${e[5] || '#fff'}"><title>${esc(e[1])}</title></circle>`).join('')}<text x="530" y="270" text-anchor="end" font-size="20">${{ degage: '☀️', nuageux: '⛅', pluie: '🌧️', brouillard: '🌫️', neige: '🌨️', orage: '⛈️' }[E.met] || '☁️'}</text></svg><p class="hint">Clique une zone pour y aller. Mise à jour toutes les 5 secondes.</p></div>
          <div class="card"><h3>🧪 Et si… ?</h3><div class="row" style="gap:6px;flex-wrap:wrap">${[['coupure', '⚡ Coupure électrique'], ['canicule', '🔥 Canicule'], ['attaque', '🦠 Rançongiciel']].map(([k, n]) => `<button class="btn ${scen === k ? 'primary' : ''}" data-sc="${k}">${n}</button>`).join('')}${scen ? '<button class="btn" data-sc="">↺ Retour au réel</button>' : ''}</div>${S ? `<p><b>${S.t}</b> : ${S.d}</p>` : '<p class="hint">Choisis un scénario : seul le jumeau est modifié, le vrai hangar ne bouge pas.</p>'}</div>`;
        H.$$('[data-z]', v).forEach(g => g.onclick = () => go(ZONES.find(z => z[0] === g.dataset.z)[6]));
        H.$$('[data-sc]', v).forEach(b => b.onclick = () => { scen = b.dataset.sc || null; if (scen && K$.gagner('jumeau-' + scen, 3)) { const s = lire('h51-jumeau', { sc: {} }); s.sc[scen] = 1; ecrire('h51-jumeau', s); if (Object.keys(s.sc).length === 3) earn('jumeau'); } draw(); });
      };
      draw();
      clearInterval(tic); tic = setInterval(() => { if (!ici('jumeau-numerique') || !v.isConnected) return clearInterval(tic); draw(); }, 5000);
    },
  });
})();
