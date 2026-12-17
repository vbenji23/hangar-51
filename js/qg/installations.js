// Installations spéciales : centre de commandement naval, station satellite, coffre-fort numérique,
// laboratoire robotique, centre de renseignement, centre de secours. Tout est fictif.
(() => {
  const lire = (k, d) => { try { return { ...structuredClone(d), ...JSON.parse(localStorage.getItem(k) || '{}') }; } catch { return structuredClone(d); } };
  const ecrire = (k, s) => { try { localStorage.setItem(k, JSON.stringify(s)); } catch {} };
  const esc = s => H.esc(String(s ?? ''));
  const tete = (id, c, t, p) => `<div class="room-head"><div><div class="stencil" style="color:${c}">🛰️ Installations spéciales</div><h1>${t}</h1><p>${p}</p></div>${H.banner(id, c)}</div>`;
  const bulle = m => m ? `<div class="rp-bulle rpb-${m[0]}">${m[1]}</div>` : '';
  const KG = 'h51-installations-gains';
  const gagner = (cle, n) => { const g = lire(KG, {}); if (g[cle]) return false; g[cle] = n; ecrire(KG, g); H.toast?.(`💶 +${n} € à la boutique`); return true; };
  H.installations = { gains: () => Object.values(lire(KG, {})).reduce((a, x) => a + x, 0) };

  // situations à décision : [id, titre, contexte, [[choix, bon?, explication]...]]
  function decisions(v, K, L, gain, badge, journalType) {
    const s = lire(K, { rep: {} });
    return `<div class="ins-dec">${L.map(([id, t, ctx, C]) => { const r = s.rep[id]; return `<div class="ins-op ${r != null ? (C[r][1] ? 'ok' : 'ko') : ''}"><h4>${t}</h4><p>${ctx}</p><div class="ins-ch">${C.map(([c, b], j) => `<button class="btn ${r != null ? (b ? 'bon' : r === j ? 'faux' : '') : ''}" data-dec="${id}:${j}" ${r != null ? 'disabled' : ''}>${esc(c)}</button>`).join('')}</div>${r != null ? `<p class="hint">${C[r][1] ? '✔' : '✘'} ${C[r][2]}${C[r][1] ? '' : ' La bonne réponse : ' + C.find(x => x[1])[0] + '.'}</p>` : ''}</div>`; }).join('')}<button class="btn" data-dec-rz>↺ Rejouer les situations</button></div>`;
  }
  function lierDecisions(v, K, L, gain, badge, redraw) {
    H.$$('[data-dec]', v).forEach(b => b.onclick = () => { const [id, j] = b.dataset.dec.split(':'), s = lire(K, { rep: {} }); s.rep[id] = +j; ecrire(K, s); const op = L.find(x => x[0] === id); if (op[3][+j][1]) { gagner(K + '-' + id, gain); H.journal?.log('installation', `${op[1]} : bonne décision`); } if (L.every(x => s.rep[x[0]] != null && x[3][s.rep[x[0]]][1])) H.journal?.earn(badge); redraw(); });
    const rz = H.$('[data-dec-rz]', v); if (rz) rz.onclick = () => { ecrire(K, { rep: {} }); redraw(); };
  }

  /* ======================= 56. CENTRE DE COMMANDEMENT NAVAL ======================= */
  const NAVIRES = [
    ['albatros', 'Albatros', 'patrouilleur de surveillance', '#56ccf2', [[90, 300], [260, 220], [420, 250], [600, 180], [420, 250], [260, 220]]],
    ['mistral', 'Mistral', 'navire de ravitaillement', '#6fcf7f', [[120, 120], [330, 110], [520, 90], [700, 120], [520, 90], [330, 110]]],
    ['goeland', 'Goéland', 'navire hydrographique', '#f2c230', [[540, 330], [640, 300], [720, 360], [640, 380]]],
    ['sirocco', 'Sirocco', 'remorqueur de haute mer', '#f2994a', [[180, 360], [300, 330], [380, 370], [300, 395]]],
    ['nereide', 'Néréide', 'drone de recherche sous-marine', '#bb6bd9', [[470, 160], [560, 230], [470, 300], [380, 230]]],
  ];
  const OPS_NAV = [
    ['ais', '📡 Albatros : position impossible', 'L\'AIS d\'Albatros le place soudain 40 milles plus au nord, à terre. Le radar de bord, lui, montre la côte au même endroit qu\'avant.', [['Faire confiance à l\'AIS et changer de cap', 0, 'L\'AIS et le GNSS peuvent être usurpés : changer de cap sur une donnée fausse met le navire en danger.'], ['Recouper avec le radar et la navigation à l\'estime, signaler une usurpation GNSS', 1, 'Bonne réaction : on croise plusieurs sources indépendantes et on signale le brouillage ou l\'usurpation.'], ['Couper toutes les communications du bord', 0, 'Couper tout isole le navire sans régler le problème de position.']]],
    ['ecdis', '🗺️ Mistral : carte électronique infectée', 'Après la mise à jour des cartes par clé USB, l\'ECDIS (carte électronique) de Mistral redémarre en boucle.', [['Continuer la mise à jour avec une autre clé', 0, 'La clé ou le poste de préparation est sans doute contaminé : on propage le problème.'], ['Basculer sur l\'ECDIS de secours ou les cartes papier, isoler le poste et analyser la clé', 1, 'Exact : on assure la navigation par un moyen de secours, puis on enquête sur la clé.'], ['Ignorer, l\'équipage connaît la route', 0, 'Naviguer sans carte fiable près des côtes est une faute de sécurité.']]],
    ['port', '⚓ Port de Valdorne : terminal paralysé', 'Le terminal à conteneurs du port est touché par un rançongiciel. Trois navires de la flotte doivent y accoster ce soir.', [['Accoster quand même et décharger à la main', 0, 'Sans système de gestion, le terminal ne peut pas suivre les conteneurs : chaos garanti.'], ['Dérouter les navires vers le port secondaire et coordonner avec la capitainerie', 1, 'Bonne décision : on assure la continuité ailleurs pendant que le port se rétablit.'], ['Payer la rançon pour aller plus vite', 0, 'Payer ne garantit rien et finance les attaquants ; les autorités le déconseillent.']]],
    ['brouillage', '📶 Zone de brouillage GNSS', 'Plusieurs navires perdent leur position satellite en traversant le couloir est.', [['Déclarer la zone, diffuser un avis aux navigateurs et naviguer au radar', 1, 'C\'est la procédure : on prévient tout le monde et on utilise des moyens indépendants du satellite.'], ['Accélérer pour sortir vite de la zone', 0, 'Aller plus vite sans position fiable augmente le risque de collision.'], ['Redémarrer les récepteurs GNSS en boucle', 0, 'Le problème vient de l\'extérieur : redémarrer ne change rien.']]],
    ['phishing', '✉️ Ordre de déroutement par courriel', 'Le commandant de Goéland reçoit un courriel « urgent » de l\'armateur demandant de changer de destination et de couper l\'AIS.', [['Exécuter, l\'adresse ressemble à celle de l\'armateur', 0, 'Une adresse qui « ressemble » est le piège classique de l\'hameçonnage.'], ['Vérifier l\'ordre par un canal connu (radio ou téléphone enregistré)', 1, 'Toujours confirmer un ordre inhabituel par un second canal de confiance.'], ['Répondre au courriel pour demander confirmation', 0, 'Répondre au courriel, c\'est demander confirmation… à l\'attaquant.']]],
  ];
  const posNav = (n, t) => { const P = n[4], per = 240000, f = ((t / per) % 1) * P.length, i = Math.floor(f), k = f - i, a = P[i], b = P[(i + 1) % P.length]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; };
  H.view('naval', {
    title: 'Centre de commandement naval', icon: 'naval', sub: 'Opérations et cartes tactiques fictives', zone: 'Installations spéciales',
    render(v) {
      let sel = null;
      const carte = () => { const t = Date.now(); return `<svg viewBox="0 0 800 420" class="ins-svg"><defs><pattern id="nv-g" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="#12324a" stroke-width="1"/></pattern></defs><rect width="800" height="420" fill="#08213a"/><rect width="800" height="420" fill="url(#nv-g)"/>
        <path d="M0 0H800V40C700 60 640 30 560 55S420 30 340 50 160 20 0 60Z" fill="#2c3b2a" stroke="#4a6b46"/><path d="M0 420V380C60 370 90 400 140 410Z" fill="#2c3b2a"/>
        <circle cx="480" cy="52" r="6" fill="#f2c230"/><text x="490" y="40" fill="#f2c230" font-size="11">Port de Valdorne</text><circle cx="140" cy="58" r="5" fill="#f2c230"/><text x="150" y="80" fill="#f2c230" font-size="11">Port secondaire</text>
        <rect x="600" y="140" width="170" height="110" fill="#eb575718" stroke="#eb5757" stroke-dasharray="6 4"/><text x="608" y="156" fill="#eb8a8a" font-size="10">couloir est · brouillage signalé</text>
        <path d="M60 200C250 160 500 170 780 230" stroke="#56ccf255" stroke-width="18" fill="none"/><text x="300" y="186" fill="#56ccf2aa" font-size="10">rail de navigation</text>
        ${NAVIRES.map(n => { const [x, y] = posNav(n, t); return `<g data-nv="${n[0]}" style="cursor:pointer" transform="translate(${x.toFixed(1)},${y.toFixed(1)})"><circle r="${sel === n[0] ? 14 : 10}" fill="${n[3]}33" stroke="${n[3]}" stroke-width="2"/><path d="M-4 3L0 -6 4 3Z" fill="${n[3]}"/><text x="14" y="4" fill="#e6edf3" font-size="11">${n[1]}</text></g>`; }).join('')}
        <g font-size="10" fill="#9fb7c9"><text x="12" y="408">◎ Échelle : 50 milles · données fictives</text></g></svg>`; };
      const draw = () => {
        const n = NAVIRES.find(x => x[0] === sel), [x, y] = n ? posNav(n, Date.now()) : [0, 0];
        v.innerHTML = tete('naval', '#56ccf2', '⚓ Centre de commandement naval', 'Une salle de contrôle inspirée des centres d\'opérations maritimes : une flotte fictive de surveillance et de secours, sa carte tactique en temps réel et des situations de cybersécurité maritime à trancher (usurpation GNSS, carte électronique infectée, port paralysé…).') +
          `<div class="ins-wrap"><div class="ins-carte">${carte()}</div><div class="card">${n ? `<h3 style="color:${n[3]}">🚢 ${n[1]}</h3><p>${n[2]}</p><p>Position : ${(43 + y / 400).toFixed(3)}° N, ${(4 + x / 300).toFixed(3)}° E<br>Cap : ${Math.round((Date.now() / 1000) % 360)}° · Vitesse : ${8 + n[0].length} nœuds</p><p class="hint">Liaisons : radio VHF ✔ · satellite ✔ · AIS ✔</p>` : '<h3>🚢 Flotte</h3><p class="hint">Clique sur un navire de la carte.</p>'}<ul class="cm-fil">${NAVIRES.map(n2 => `<li style="color:${n2[3]}">● <b>${n2[1]}</b> <small>${n2[2]}</small></li>`).join('')}</ul></div></div>
          <div class="card"><h3>🎯 Opérations en cours</h3><p class="hint">20 € par bonne décision, la première fois.</p>${decisions(v, 'h51-naval', OPS_NAV)}</div>`;
        H.$$('[data-nv]', v).forEach(g => g.onclick = () => { sel = g.dataset.nv; draw(); });
        lierDecisions(v, 'h51-naval', OPS_NAV, 20, 'amiral', draw);
      };
      draw();
      const t = setInterval(() => { if (location.hash !== '#naval') return clearInterval(t); const c = H.$('.ins-carte', v); if (c) { c.innerHTML = carte(); H.$$('[data-nv]', v).forEach(g => g.onclick = () => { sel = g.dataset.nv; draw(); }); } }, 1000);
    },
  });

  /* ======================= 57. STATION SATELLITE ======================= */
  const SATS = [['orion', 'H51-ORION', 'observation de la Terre', 'LEO · 550 km', 96, '#56ccf2', 95], ['vega', 'H51-VEGA', 'relais de communications', 'MEO · 8 000 km', 300, '#6fcf7f', 130], ['lyra', 'H51-LYRA', 'météo spatiale', 'LEO · 800 km', 110, '#f2c230', 108], ['atlas-g', 'H51-ATLAS-G', 'télécommunications géostationnaires', 'GEO · 35 786 km', 1436, '#bb6bd9', 175]];
  const STATIONS = [['Hangar 51', 200], ['Kourou (fictive)', 320], ['Svalbard (fictive)', 90]];
  const INC_SAT = [
    ['solaire', '☀️ Éruption solaire', 'Lyra détecte une éruption solaire majeure : un flux de particules va frapper les satellites en orbite basse dans 20 minutes.', [['Passer Orion et Lyra en mode sûr (charges utiles éteintes, orientation protégée)', 1, 'C\'est la procédure : on limite les dégâts des particules sur l\'électronique sensible.'], ['Ne rien faire, les satellites sont blindés', 0, 'Le blindage ne protège pas de tout : les événements singuliers peuvent corrompre la mémoire.'], ['Rallumer toutes les charges utiles pour mesurer l\'éruption', 0, 'Exposer toute l\'électronique au pic du flux est risqué.']]],
    ['brouillage', '📡 Brouillage de la liaison montante', 'Les télécommandes vers Vega n\'arrivent plus : un signal parasite puissant occupe la fréquence montante.', [['Augmenter la puissance jusqu\'à couvrir le brouilleur', 0, 'Une escalade de puissance a ses limites et perturbe les autres utilisateurs.'], ['Basculer sur la fréquence de secours, localiser la source et prévenir l\'autorité des fréquences', 1, 'Bonne réponse : on rétablit le service et on traite la cause.'], ['Abandonner le satellite', 0, 'Un brouillage est en général temporaire et localisable.']]],
    ['debris', '🪨 Risque de collision avec un débris', 'Une alerte de conjonction annonce qu\'un débris passera à 180 m d\'Orion dans 6 heures (probabilité 1 sur 3 000).', [['Préparer une manœuvre d\'évitement et la valider avec les données orbitales mises à jour', 1, 'Au-dessus du seuil d\'alerte, on prépare la manœuvre et on la confirme avec des données fraîches.'], ['Ignorer, 180 m c\'est loin', 0, 'À 7 km/s, l\'incertitude sur la position du débris est souvent supérieure à 180 m.'], ['Manœuvrer tout de suite au hasard', 0, 'Une manœuvre non calculée peut créer un nouveau risque de collision.']]],
    ['commande', '🔐 Télécommande non authentifiée', 'Atlas-G a reçu une commande de changement d\'orbite qui ne vient d\'aucune station du réseau.', [['L\'exécuter, elle est bien formée', 0, 'Une commande bien formée n\'est pas une commande légitime.'], ['La rejeter, passer en mode sûr et exiger l\'authentification cryptographique des télécommandes', 1, 'Exact : les télécommandes doivent être authentifiées et chiffrées, comme le recommandent les standards spatiaux.'], ['Couper définitivement la liaison', 0, 'Le satellite deviendrait incontrôlable.']]],
  ];
  H.view('satellite', {
    title: 'Station satellite', icon: 'satellite', sub: 'Satellites, communications et incidents spatiaux', zone: 'Installations spéciales',
    render(v) {
      let sel = 'orion';
      const angle = (s, t) => ((t / 60000) / s[4] * 360 + s[0].length * 40) % 360;
      const vis = (s, st, t) => { const a = angle(s, t), d = Math.abs(((a - st[1]) + 540) % 360 - 180); return d < (s[6] > 150 ? 70 : 22); };
      const sch = () => { const t = Date.now(); return `<svg viewBox="0 0 420 420" class="ins-svg ins-sat"><rect width="420" height="420" fill="#04060c"/>${Array.from({ length: 40 }, (_, i) => `<circle cx="${(i * 97) % 420}" cy="${(i * 53) % 420}" r="${i % 3 ? .6 : 1.1}" fill="#fff" opacity=".6"/>`).join('')}
        <circle cx="210" cy="210" r="70" fill="#1b4f7a"/><path d="M160 180c20-10 40 5 50-5s30-15 40 0-10 30 5 40-20 30-35 15-30 10-45-5-25-30-15-45z" fill="#2f7d4a" opacity=".9"/>
        ${STATIONS.map(st => { const a = st[1] * Math.PI / 180; return `<g transform="translate(${210 + Math.cos(a) * 72},${210 + Math.sin(a) * 72})"><rect x="-4" y="-4" width="8" height="8" fill="#f2c230"/><title>${st[0]}</title></g>`; }).join('')}
        ${SATS.map(s => { const r = s[6], a = angle(s, t) * Math.PI / 180, x = 210 + Math.cos(a) * r, y = 210 + Math.sin(a) * r, lk = STATIONS.filter(st => vis(s, st, t)); return `<circle cx="210" cy="210" r="${r}" fill="none" stroke="${s[5]}44" stroke-dasharray="3 4"/>${lk.map(st => { const b = st[1] * Math.PI / 180; return `<line x1="${x}" y1="${y}" x2="${210 + Math.cos(b) * 72}" y2="${210 + Math.sin(b) * 72}" stroke="${s[5]}" stroke-width="1" opacity=".7"/>`; }).join('')}<g data-sat="${s[0]}" style="cursor:pointer" transform="translate(${x},${y})"><rect x="-5" y="-3" width="10" height="6" fill="${s[5]}"/><rect x="-14" y="-1.5" width="7" height="3" fill="#8fb3d9"/><rect x="7" y="-1.5" width="7" height="3" fill="#8fb3d9"/>${sel === s[0] ? `<circle r="11" fill="none" stroke="#fff"/>` : ''}<text x="10" y="-8" fill="${s[5]}" font-size="9">${s[1]}</text></g>`; }).join('')}</svg>`; };
      const tele = s => { const t = Date.now() / 1000, n = s[0].length; return { batt: Math.round(70 + 25 * Math.sin(t / 300 + n)), temp: Math.round(-5 + 30 * Math.sin(t / 200 + n * 2)), debit: vis(s, STATIONS[0], Date.now()) || vis(s, STATIONS[1], Date.now()) || vis(s, STATIONS[2], Date.now()) ? (5 + n * 3) + ' Mbit/s' : 'pas de contact' }; };
      const draw = () => {
        const s = SATS.find(x => x[0] === sel), T = tele(s);
        v.innerHTML = tete('satellite', '#bb6bd9', '🛰️ Station satellite', 'Quatre satellites fictifs tournent autour de la Terre à des altitudes différentes. Un trait apparaît quand un satellite est en contact avec une station au sol : c\'est seulement à ce moment qu\'on peut lui envoyer des commandes. Gère les incidents spatiaux.') +
          `<div class="ins-wrap"><div class="ins-carte">${sch()}</div><div class="card"><h3 style="color:${s[5]}">🛰️ ${s[1]}</h3><p>${s[2]} · ${s[3]} · une orbite en ${s[4] >= 1400 ? '24 h (immobile vu du sol)' : s[4] + ' min'}</p>
            <div class="ba-dom"><span>🔋 Batterie</span><div class="meter"><i style="width:${T.batt}%;background:#6fcf7f"></i></div><b>${T.batt} %</b></div><p>🌡️ ${T.temp} °C · 📶 ${T.debit}</p>
            <h4>Fenêtres de contact</h4><ul class="cm-fil">${STATIONS.map(st => `<li>${vis(s, st, Date.now()) ? '🟢' : '⚪'} ${st[0]}</li>`).join('')}</ul>
            <div class="row" style="gap:5px;flex-wrap:wrap">${SATS.map(x => `<button class="btn ${x[0] === sel ? 'primary' : ''}" data-sel="${x[0]}">${x[1].replace('H51-', '')}</button>`).join('')}</div></div></div>
          <div class="card"><h3>🚨 Incidents spatiaux</h3><p class="hint">20 € par bonne décision, la première fois.</p>${decisions(v, 'h51-satellite', INC_SAT)}</div>`;
        const clic = () => { H.$$('[data-sat]', v).forEach(g => g.onclick = () => { sel = g.dataset.sat; draw(); }); }; clic();
        H.$$('[data-sel]', v).forEach(b => b.onclick = () => { sel = b.dataset.sel; draw(); });
        lierDecisions(v, 'h51-satellite', INC_SAT, 20, 'controleur-spatial', draw);
      };
      draw();
      const t = setInterval(() => { if (location.hash !== '#satellite') return clearInterval(t); const c = H.$('.ins-carte', v); if (c) { c.innerHTML = sch(); H.$$('[data-sat]', v).forEach(g => g.onclick = () => { sel = g.dataset.sat; draw(); }); } }, 1500);
    },
  });

  /* ======================= 58. COFFRE-FORT NUMÉRIQUE ======================= */
  const KCF = 'h51-coffre-fort', ITER = 310000;
  const b64 = u => { let s = ''; const a = new Uint8Array(u); for (let i = 0; i < a.length; i += 32768) s += String.fromCharCode(...a.subarray(i, i + 32768)); return btoa(s); };
  const deb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const sha = async b => [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].map(x => x.toString(16).padStart(2, '0')).join('');
  async function cle(m, sel) { const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(m), 'PBKDF2', false, ['deriveKey']); return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: sel, iterations: ITER, hash: 'SHA-256' }, k, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']); }
  const IMPORTS = [['h51-rapport', '📝 Rapport de pentest', 'Rapport'], ['h51-preuves', '🔖 Registre des preuves', 'Preuves'], ['h51-pca', '♻️ PCA / PRA', 'Plan'], ['h51-procedures', '📋 Procédures', 'Procédures'], ['h51-cv', '🧾 CV cyber', 'Document'], ['h51-journal', '📒 Journal du hangar', 'Journal'], ['h51-os', '🖥️ Sauvegarde H51 OS', 'Sauvegarde']];
  let CK = null, DOCS = null, dernier = 0;
  H.view('coffre-fort', {
    title: 'Coffre-fort numérique', icon: 'coffre-fort', sub: 'Preuves, rapports et documents des missions', zone: 'Installations spéciales',
    render(v) {
      const c = () => lire(KCF, {}), filtre = { q: '', m: '' };
      const sauver = async () => { const iv = crypto.getRandomValues(new Uint8Array(12)), ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, CK, new TextEncoder().encode(JSON.stringify(DOCS))); const s = c(); s.iv = b64(iv); s.ct = b64(ct); ecrire(KCF, s); };
      if (CK && Date.now() - dernier > 5 * 60000) { CK = null; DOCS = null; }
      const draw = msg => {
        const s = c(); dernier = Date.now();
        let corps;
        if (!s.sel) corps = `<div class="card"><h3>🔐 Créer le coffre-fort</h3><p>Choisis une phrase secrète. Tout ce que tu y déposes est chiffré avec AES-256-GCM, avec une clé dérivée de cette phrase (PBKDF2, ${ITER.toLocaleString('fr-FR')} itérations). Sans elle, personne ne peut rien lire, pas même toi.</p><input type="password" id="cf-p1" placeholder="Phrase secrète (12 caractères minimum)" style="width:100%;margin:4px 0"><input type="password" id="cf-p2" placeholder="Confirmation" style="width:100%;margin:4px 0"><button class="btn primary" id="cf-cree">Créer</button></div>`;
        else if (!CK) corps = `<div class="card"><h3>🔒 Coffre verrouillé</h3><input type="password" id="cf-p" placeholder="Phrase secrète" style="width:100%;margin:6px 0"><button class="btn primary" id="cf-ouv">Ouvrir</button> <span class="hint">Le coffre se reverrouille après 5 minutes d'inactivité.</span></div>`;
        else {
          const missions = [...new Set(DOCS.map(d => d.mission).filter(Boolean))], L = DOCS.filter(d => (!filtre.m || d.mission === filtre.m) && (!filtre.q || (d.nom + d.type + d.mission + (d.tags || '')).toLowerCase().includes(filtre.q.toLowerCase())));
          const total = DOCS.reduce((a, d) => a + d.taille, 0);
          corps = `<div class="stats"><div class="stat"><b>${DOCS.length}</b><span>documents</span></div><div class="stat"><b>${missions.length}</b><span>missions</span></div><div class="stat"><b>${(total / 1024).toFixed(0)} ko</b><span>chiffrés</span></div></div>
            <div class="grid2"><div class="card"><div class="row" style="gap:6px;flex-wrap:wrap"><input id="cf-q" placeholder="🔎 Rechercher" value="${esc(filtre.q)}" style="flex:1"><select id="cf-m"><option value="">Toutes les missions</option>${missions.map(m => `<option ${filtre.m === m ? 'selected' : ''}>${esc(m)}</option>`).join('')}</select><button class="btn" id="cf-ferme">🔒 Verrouiller</button></div>
              <div class="cfn-liste">${L.map(d => `<div class="cfn-it"><span>${d.type === 'Fichier' ? '📎' : '📄'}</span><div><b>${esc(d.nom)}</b><small>${esc(d.type)} · ${esc(d.mission || 'sans mission')} · ${new Date(d.t).toLocaleDateString('fr-FR')} · ${(d.taille / 1024).toFixed(1)} ko</small><code>${d.sha.slice(0, 24)}…</code></div><button class="icon-btn" data-dl="${d.id}" title="Télécharger">⬇</button><button class="icon-btn" data-sup="${d.id}" title="Supprimer">🗑️</button></div>`).join('') || '<p class="hint">Le coffre est vide.</p>'}</div></div>
            <div class="card"><h3>📥 Déposer</h3><label class="pro-f"><span>Mission</span><input id="cf-mis" placeholder="ex. Incident Valdorne" value="${esc(filtre.m)}"></label>
              <div class="pv-depot" id="cf-depot">📎 Dépose un fichier (500 ko max) ou clique<input type="file" id="cf-file" hidden></div>
              <h4>Ou archiver un document du hangar</h4><div class="cfn-imp">${IMPORTS.map(([k, n]) => `<button class="btn" data-imp="${k}" ${localStorage.getItem(k) ? '' : 'disabled'}>${n}</button>`).join('')}</div>
              <p class="hint">Chaque dépôt enregistre l'empreinte SHA-256 du contenu : au téléchargement, elle est recalculée pour prouver que rien n'a changé.</p></div></div>`;
        }
        v.innerHTML = tete('coffre-fort', '#c9a227', '🗄️ Coffre-fort numérique', 'Un espace chiffré pour garder les preuves, les rapports et les documents de tes missions, classés par mission, avec contrôle d\'intégrité. Le chiffrement se fait dans ton navigateur : rien n\'est envoyé ailleurs.') + bulle(msg) + corps;
        const cr = H.$('#cf-cree', v); if (cr) cr.onclick = async () => { const a = H.$('#cf-p1', v).value, b = H.$('#cf-p2', v).value; if (a.length < 12) return draw(['faute', 'Au moins 12 caractères.']); if (a !== b) return draw(['faute', 'Les deux saisies diffèrent.']); cr.disabled = true; cr.textContent = '⏳…'; const sel = crypto.getRandomValues(new Uint8Array(16)); ecrire(KCF, { sel: b64(sel) }); CK = await cle(a, sel); DOCS = []; await sauver(); H.journal?.log('installation', 'Coffre-fort numérique créé'); H.journal?.earn('gardien-coffre'); draw(['ok', '✔ Coffre-fort créé et ouvert.']); };
        const ou = H.$('#cf-ouv', v), pp = H.$('#cf-p', v); if (pp) pp.onkeydown = e => { if (e.key === 'Enter') ou.click(); };
        if (ou) ou.onclick = async () => { ou.disabled = true; ou.textContent = '⏳…'; try { const k = await cle(pp.value, deb64(s.sel)); DOCS = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: deb64(s.iv) }, k, deb64(s.ct)))); CK = k; draw(); } catch { draw(['faute', '✘ Phrase secrète incorrecte.']); } };
        if (!CK) return;
        const q = H.$('#cf-q', v); q.oninput = () => { filtre.q = q.value; clearTimeout(q._t); q._t = setTimeout(() => { draw(); const n = H.$('#cf-q', v); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }, 300); };
        H.$('#cf-m', v).onchange = e => { filtre.m = e.target.value; draw(); };
        H.$('#cf-ferme', v).onclick = () => { CK = null; DOCS = null; draw(); };
        const ajout = async (nom, type, octets) => { if (octets.length > 512000) return draw(['faute', 'Fichier trop gros (500 ko maximum).']); DOCS.push({ id: Math.random().toString(36).slice(2, 9), nom, type, mission: H.$('#cf-mis', v).value.trim(), t: Date.now(), taille: octets.length, sha: await sha(octets), data: b64(octets) }); await sauver(); H.journal?.log('installation', `Coffre-fort : « ${nom} » déposé`); draw(['ok', `✔ « ${esc(nom)} » chiffré et rangé.`]); };
        const dep = H.$('#cf-depot', v), fi = H.$('#cf-file', v); dep.onclick = () => fi.click(); fi.onchange = async () => { const f = fi.files[0]; if (f) ajout(f.name, 'Fichier', new Uint8Array(await f.arrayBuffer())); };
        dep.ondragover = e => { e.preventDefault(); dep.classList.add('sur'); }; dep.ondragleave = () => dep.classList.remove('sur'); dep.ondrop = async e => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) ajout(f.name, 'Fichier', new Uint8Array(await f.arrayBuffer())); };
        H.$$('[data-imp]', v).forEach(b => b.onclick = () => { const [k, n, t] = IMPORTS.find(x => x[0] === b.dataset.imp); ajout(`${n.replace(/^\S+\s/, '')} (${new Date().toLocaleDateString('fr-FR')}).json`, t, new TextEncoder().encode(localStorage.getItem(k) || '')); });
        H.$$('[data-dl]', v).forEach(b => b.onclick = async () => { const d = DOCS.find(x => x.id === b.dataset.dl), o = deb64(d.data), h = await sha(o); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([o])); a.download = d.nom; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 800); draw(h === d.sha ? ['ok', '✔ Intégrité vérifiée : l\'empreinte correspond.'] : ['faute', '✘ Empreinte différente : document altéré !']); });
        H.$$('[data-sup]', v).forEach(b => b.onclick = async () => { if (!confirm('Supprimer ce document du coffre ?')) return; DOCS = DOCS.filter(x => x.id !== b.dataset.sup); await sauver(); draw(); });
      };
      draw();
    },
  });

  /* ======================= 59. LABORATOIRE ROBOTIQUE ======================= */
  const NIVEAUX = [
    ['Livraison', 'Amène le robot jusqu\'à la case 🏁.', ['R....#..', '.##..#..', '....##..', '.#......', '.#.###..', '.......F'], {}],
    ['Le colis', 'Prends le colis 📦 puis dépose-le sur la zone 🟩. Il faut la pince.', ['R...#...', '.##.#.C.', '....#...', '###...##', 'D.......', '........'], { pince: 1 }],
    ['La ronde', 'Passe par les 4 points de contrôle 🔵 (dans n\'importe quel ordre).', ['P......P', '.######.', '.#R...#.', '.#....#.', '.###.##.', 'P......P'], {}],
    ['Le couloir', 'Avance jusqu\'au mur sans connaître la distance : utilise « tantque libre ». Il faut le capteur.', ['........', 'R......F', '########', '........', '........', '........'], { capteur: 1 }],
    ['Les pièces', 'Ramasse les 3 pièces ⭐ avec une seule charge de batterie (petite batterie : 40 pas).', ['R.*.....', '.####.#.', '.....*#.', '.####.#.', '.......*', '........'], { pince: 1, batterie: 40 }],
  ];
  const MODULES = [['pince', '🦾 Pince', 'pour prendre et déposer'], ['capteur', '📡 Capteur de proximité', 'pour « tantque libre »'], ['grosse', '🔋 Grosse batterie', '80 pas au lieu de 40']];
  function compiler(src) {
    const L = src.split('\n').map(l => l.trim().toLowerCase()).filter(l => l && !l.startsWith('#'));
    let i = 0;
    const bloc = () => { const out = []; while (i < L.length) { const l = L[i++]; let m;
      if (l === 'fin') return out;
      if ((m = l.match(/^r[ée]p[ée]ter (\d+)$/))) out.push({ rep: +m[1], corps: bloc() });
      else if (l === 'tantque libre') out.push({ tq: 1, corps: bloc() });
      else if ((m = l.match(/^avancer(?: (\d+))?$/))) for (let k = 0; k < +(m[1] || 1); k++) out.push({ op: 'av' });
      else if (['gauche', 'droite', 'prendre', 'déposer', 'deposer'].includes(l)) out.push({ op: l.replace('é', 'e') });
      else throw new Error(`Ligne ${i} non comprise : « ${l} »`); } return out; };
    return bloc();
  }
  H.view('robotique', {
    title: 'Laboratoire robotique', icon: 'robotique', sub: 'Construire et programmer des robots', zone: 'Installations spéciales',
    render(v) {
      const K = 'h51-robotique', s = lire(K, { niv: 0, mod: { pince: 0, capteur: 0, grosse: 0 }, prog: {}, reussis: {} }), save = () => ecrire(K, s);
      let anim = null, etat = null;
      const DIR = [[1, 0], [0, 1], [-1, 0], [0, -1]];
      const init = () => { const G = NIVEAUX[s.niv][2].map(r => r.split('')); let r = null; G.forEach((row, y) => row.forEach((c, x) => { if (c === 'R') { r = { x, y, d: 0 }; G[y][x] = '.'; } })); return { G, r, porte: 0, depose: 0, pieces: 0, vus: {}, pas: 0, msg: null }; };
      const grille = e => `<div class="rb-g" style="grid-template-columns:repeat(${e.G[0].length},1fr)">${e.G.map((row, y) => row.map((c, x) => { const ici = e.r.x === x && e.r.y === y; return `<div class="rb-c ${c === '#' ? 'mur' : ''} ${e.vus[x + ',' + y] ? 'vu' : ''}">${ici ? `<span class="rb-r" style="transform:rotate(${e.r.d * 90}deg)">🤖</span>` : { F: '🏁', C: '📦', D: '🟩', P: '🔵', '*': '⭐' }[c] || ''}${ici && e.porte ? '<small>📦</small>' : ''}</div>`; }).join('')).join('')}</div>`;
      const draw = msg => {
        const N = NIVEAUX[s.niv]; etat = init();
        v.innerHTML = tete('robotique', '#6fcf7f', '🤖 Laboratoire robotique', 'Équipe ton robot de modules, puis programme-le avec un petit langage : il exécute tes instructions pas à pas sur la grille. Cinq épreuves de plus en plus difficiles.') + bulle(msg) +
          `<div class="row" style="gap:5px;flex-wrap:wrap">${NIVEAUX.map((n, i) => `<button class="btn ${i === s.niv ? 'primary' : ''}" data-niv="${i}">${s.reussis[i] ? '✅' : i + 1} ${n[0]}</button>`).join('')}</div>
          <div class="grid2"><div class="card"><h3>${N[0]}</h3><p>${N[1]}</p><div id="rb-zone">${grille(etat)}</div><p class="hint" id="rb-stat">Batterie : ${N[3].batterie || (s.mod.grosse ? 80 : 40)} pas</p></div>
            <div class="card"><h3>🔧 Modules</h3><div class="pca-sc">${MODULES.map(([k, n, d]) => `<label title="${d}"><input type="checkbox" data-mod="${k}" ${s.mod[k] ? 'checked' : ''}> ${n} <small class="hint" style="margin:0">${d}</small></label>`).join('')}</div>
              <h3>⌨️ Programme</h3><textarea id="rb-prog" rows="10" spellcheck="false">${esc(s.prog[s.niv] ?? '# une instruction par ligne\navancer 2\ndroite\navancer')}</textarea>
              <p class="hint">Instructions : <code>avancer [n]</code> · <code>gauche</code> · <code>droite</code> · <code>prendre</code> · <code>déposer</code> · <code>répéter n</code> … <code>fin</code> · <code>tantque libre</code> … <code>fin</code></p>
              <div class="row" style="gap:6px"><button class="btn primary" id="rb-go">▶ Exécuter</button><button class="btn" id="rb-stop">⏹ Réinitialiser</button></div></div></div>`;
        H.$$('[data-niv]', v).forEach(b => b.onclick = () => { s.niv = +b.dataset.niv; save(); clearInterval(anim); draw(); });
        H.$$('[data-mod]', v).forEach(c => c.onchange = () => { s.mod[c.dataset.mod] = c.checked ? 1 : 0; save(); });
        const ta = H.$('#rb-prog', v); ta.oninput = () => { s.prog[s.niv] = ta.value; save(); };
        H.$('#rb-stop', v).onclick = () => { clearInterval(anim); draw(); };
        H.$('#rb-go', v).onclick = () => {
          clearInterval(anim); etat = init(); const req = N[3];
          if (req.pince && !s.mod.pince) return draw(['faute', 'Il manque la pince à ton robot pour cette épreuve.']);
          if (req.capteur && !s.mod.capteur) return draw(['faute', 'Il faut le capteur de proximité pour « tantque libre ».']);
          let P; try { P = compiler(ta.value); } catch (e) { return draw(['faute', esc(e.message)]); }
          const max = req.batterie || (s.mod.grosse ? 80 : 40), e = etat, G = e.G;
          const libre = () => { const [dx, dy] = DIR[e.r.d], x = e.r.x + dx, y = e.r.y + dy; return G[y] && G[y][x] && G[y][x] !== '#'; };
          const pile = [{ L: P, i: 0, n: 1 }]; let err = null, garde = 0;
          const pas = () => {
            let k = 0; while (pile.length) { if (++k > 3000) { err = 'Boucle sans fin : le corps de la boucle ne fait rien.'; return null; } const f = pile[pile.length - 1]; if (f.i >= f.L.length) { if (f.tq && libre()) { f.i = 0; continue; } if (f.n > 1) { f.n--; f.i = 0; continue; } pile.pop(); continue; }
              const ins = f.L[f.i++]; if (ins.rep) { pile.push({ L: ins.corps, i: 0, n: ins.rep }); continue; } if (ins.tq) { if (libre()) pile.push({ L: ins.corps, i: 0, n: 1, tq: 1 }); continue; } return ins; }
            return null; };
          const fini = () => { const N3 = NIVEAUX[s.niv][2].join(''); const ok = (N3.includes('F') && G[e.r.y][e.r.x] === 'F') || (N3.includes('D') && e.depose) || (N3.includes('P') && Object.keys(e.vus).filter(k => { const [x, y] = k.split(',').map(Number); return G[y][x] === 'P'; }).length === 4) || (N3.includes('*') && e.pieces === 3); return ok; };
          anim = setInterval(() => {
            if (++garde > 400) err = 'Le programme semble tourner en rond.';
            const ins = err ? null : pas();
            if (!ins || err) { clearInterval(anim); const ok = !err && fini(); if (ok) { const neuf = !s.reussis[s.niv]; s.reussis[s.niv] = 1; save(); if (neuf) { gagner('robot-' + s.niv, 15); H.journal?.log('installation', `Robotique : épreuve « ${N[0]} » réussie en ${e.pas} pas`); } if (Object.keys(s.reussis).length === NIVEAUX.length) H.journal?.earn('roboticien'); } H.$('#rb-stat', v).innerHTML = ok ? `<b style="color:#6fcf7f">✔ Épreuve réussie en ${e.pas} pas !</b>` : `<b style="color:#eb5757">✘ ${err || 'Programme terminé sans atteindre l\'objectif.'}</b>`; return; }
            if (ins.op === 'av') { if (!libre()) { err = 'Le robot a heurté un mur.'; return; } e.r.x += DIR[e.r.d][0]; e.r.y += DIR[e.r.d][1]; e.pas++; e.vus[e.r.x + ',' + e.r.y] = 1; if (e.pas > max) { err = 'Batterie vide !'; return; } }
            if (ins.op === 'gauche') e.r.d = (e.r.d + 3) % 4; if (ins.op === 'droite') e.r.d = (e.r.d + 1) % 4;
            const c = G[e.r.y][e.r.x];
            if (ins.op === 'prendre') { if (c === 'C') { e.porte = 1; G[e.r.y][e.r.x] = '.'; } else if (c === '*') { e.pieces++; G[e.r.y][e.r.x] = '.'; } else err = 'Rien à prendre ici.'; }
            if (ins.op === 'deposer') { if (!e.porte) err = 'Le robot ne porte rien.'; else if (c === 'D') { e.porte = 0; e.depose = 1; } else err = 'Ce n\'est pas la zone de dépôt.'; }
            H.$('#rb-zone', v).innerHTML = grille(e); H.$('#rb-stat', v).textContent = `Pas : ${e.pas}/${max}${e.pieces ? ` · pièces : ${e.pieces}/3` : ''}`;
          }, 220);
        };
      };
      draw();
    },
  });

  /* ======================= 60. CENTRE DE RENSEIGNEMENT ======================= */
  const RAPPORTS = [
    ['RENS-01', 'Note du CERT fictif sur Renard Gris', ['203.0.113.66', 'svch0st.exe', 'Renard Gris', 'facture_2026.pdf.exe'], 'Le groupe utilise une fausse facture puis une balise HTTPS vers 203.0.113.66.'],
    ['RENS-02', 'Signalement d\'un hébergeur', ['198.51.100.23', 'sqlmap', 'Nikto'], 'Le serveur 198.51.100.23 loué la semaine dernière sert à scanner des sites web.'],
    ['RENS-03', 'Partage d\'un partenaire SOC', ['203.0.113.99', 'deploy', 'force brute SSH'], 'Campagne de force brute SSH depuis 203.0.113.99, ciblant les comptes de déploiement.'],
    ['RENS-04', 'Alerte capitainerie (fictive)', ['Port de Valdorne', 'Brume Noire', 'rançongiciel'], 'Le terminal à conteneurs de Valdorne a été chiffré ; revendication de Brume Noire.'],
  ];
  const TYPE_ENT = e => /^\d+\.\d+\.\d+\.\d+$/.test(e) ? ['IP', '#eb5757'] : /\.(exe|ps1|docm|pdf)/i.test(e) ? ['Fichier', '#f2994a'] : /Gris|Noire|Bleu|Tisserand/.test(e) ? ['Groupe', '#bb6bd9'] : /^(pc|srv|cam|dc|web|tel|esp)-|deploy/.test(e) ? ['Hôte/compte', '#56ccf2'] : ['Autre', '#9aa5b1'];
  function collecte() {
    const S = {}; const add = (e, src) => { (S[e] ||= new Set()).add(src); };
    RAPPORTS.forEach(r => r[2].forEach(e => add(e, r[0])));
    try { const os = JSON.parse(localStorage.getItem('h51-os') || '{}'); if (os.mission?.valdorne?.fait?.c2) { add('203.0.113.66', 'H51 OS (mission compta)'); add('svch0st.exe', 'H51 OS (mission compta)'); } if (os.mission?.valdorne?.fait?.fichier) add('facture_2026.pdf.exe', 'H51 OS (mission compta)'); } catch {}
    try { const lg = JSON.parse(localStorage.getItem('h51-logs') || '{}'); (lg.txt || '').match(/\b\d{1,3}(?:\.\d{1,3}){3}\b/g)?.forEach(ip => { if (/^(198\.51\.100\.23|203\.0\.113\.99|203\.0\.113\.50)$/.test(ip)) add(ip, 'Analyseur de logs'); }); if (/sqlmap/i.test(lg.txt || '')) add('sqlmap', 'Analyseur de logs'); if (/Accepted password for deploy/.test(lg.txt || '')) add('deploy', 'Analyseur de logs'); } catch {}
    (H.reseau?.hotes() || []).filter(h => h.comp).forEach(h => add(h.nom, 'Réseau du hangar'));
    try { (H.incidents?.load().liste || []).slice(0, 30).forEach(i => { if (/Réseau/.test(i.titre)) add(i.titre.replace('Réseau : ', ''), 'Centre des incidents'); }); } catch {}
    try { const nv = JSON.parse(localStorage.getItem('h51-naval') || '{}'); if (nv.rep?.port != null) add('Port de Valdorne', 'Commandement naval'); } catch {}
    Object.values(H.threatintel?.GROUPES || {}).forEach(g => add(g.nom, 'Threat Intelligence'));
    const s = lire('h51-renseignement', { notes: [] }); s.notes.forEach(n => n.ents.forEach(e => add(e, 'Note : ' + n.titre)));
    return S;
  }
  H.view('renseignement', {
    title: 'Centre de renseignement', icon: 'renseignement', sub: 'Relier les informations et les événements', zone: 'Installations spéciales',
    render(v) {
      let sel = null;
      const draw = msg => {
        const S = collecte(), ents = Object.keys(S), corr = ents.filter(e => S[e].size >= 2).sort((a, b) => S[b].size - S[a].size), st = lire('h51-renseignement', { notes: [] });
        const src = [...new Set(ents.flatMap(e => [...S[e]]))];
        const W = 760, Hh = 440, pos = {};
        src.forEach((x, i) => { const a = i / src.length * Math.PI * 2; pos['s:' + x] = [380 + Math.cos(a) * 320, 220 + Math.sin(a) * 180]; });
        const vis = ents.filter(e => S[e].size >= 2 || sel === e);
        vis.forEach((e, i) => { const a = i / Math.max(1, vis.length) * Math.PI * 2 + .3; pos[e] = [380 + Math.cos(a) * 160, 220 + Math.sin(a) * 90]; });
        const svg = `<svg viewBox="0 0 ${W} ${Hh}" class="ins-svg"><rect width="${W}" height="${Hh}" fill="#0f1419"/>${vis.flatMap(e => [...S[e]].map(x => `<line x1="${pos[e][0]}" y1="${pos[e][1]}" x2="${pos['s:' + x][0]}" y2="${pos['s:' + x][1]}" stroke="${sel === e ? '#f2c94c' : '#3a4756'}" stroke-width="${sel === e ? 2 : 1}"/>`)).join('')}
          ${src.map(x => `<g transform="translate(${pos['s:' + x]})"><rect x="-6" y="-6" width="12" height="12" fill="#26313d" stroke="#8a96a3"/><text y="20" text-anchor="middle" fill="#9aa5b1" font-size="9">${esc(x.length > 26 ? x.slice(0, 25) + '…' : x)}</text></g>`).join('')}
          ${vis.map(e => { const [t, c] = TYPE_ENT(e); return `<g data-e="${esc(e)}" style="cursor:pointer" transform="translate(${pos[e]})"><circle r="${8 + S[e].size * 2}" fill="${c}33" stroke="${c}" stroke-width="${sel === e ? 3 : 1.5}"/><text y="4" text-anchor="middle" fill="#fff" font-size="9">${S[e].size}</text><text y="${-12 - S[e].size * 2}" text-anchor="middle" fill="${c}" font-size="10">${esc(e)}</text></g>`; }).join('')}</svg>`;
        v.innerHTML = tete('renseignement', '#bb6bd9', '🕵️ Centre de renseignement', 'Toutes les informations collectées dans le hangar se retrouvent ici : rapports de renseignement, Threat Intel, analyseur de logs, réseau, missions de H51 OS, centre des incidents, commandement naval. Quand une même entité (IP, fichier, groupe, compte) apparaît dans plusieurs sources, le centre établit le lien.') + bulle(msg) +
          `<div class="stats"><div class="stat"><b>${src.length}</b><span>sources</span></div><div class="stat"><b>${ents.length}</b><span>entités</span></div><div class="stat"><b style="color:#f2c94c">${corr.length}</b><span>corrélations</span></div></div>
          <div class="card"><h3>🕸️ Graphe des liens <small class="hint">ronds : entités vues par au moins deux sources · carrés : sources</small></h3>${svg}</div>
          <div class="grid2"><div class="card"><h3>🔗 Corrélations</h3>${corr.map(e => `<button class="lg-d ${sel === e ? 'on' : ''}" data-e="${esc(e)}" style="--c:${TYPE_ENT(e)[1]}"><b>${esc(e)}</b><small>${TYPE_ENT(e)[0]} · ${[...S[e]].map(esc).join(' · ')}</small></button>`).join('') || '<p class="hint">Aucune corrélation encore. Fais la mission compta de H51 OS ou analyse les logs d\'exemple pour en créer.</p>'}
              <h4>📄 Rapports de renseignement</h4>${RAPPORTS.map(r => `<p><b>${r[0]}</b> ${esc(r[1])}<br><small class="hint" style="margin:0">${esc(r[3])}</small></p>`).join('')}</div>
            <div class="card"><h3>📝 Ajouter une note</h3><p class="hint">Une note relie les entités que tu cites (une par ligne) : elles deviennent une source de plus.</p><label class="pro-f"><span>Titre</span><input id="rn-t" placeholder="ex. Mes constats du jour"></label><label class="pro-f"><span>Entités (une par ligne)</span><textarea id="rn-e" rows="4" placeholder="203.0.113.66&#10;pc-compta-07"></textarea></label><button class="btn primary" id="rn-add">Ajouter</button>
              ${st.notes.length ? `<h4>Mes notes</h4><ul class="cm-fil">${st.notes.map((n, i) => `<li><b>${esc(n.titre)}</b> : ${n.ents.map(esc).join(', ')} <button class="icon-btn" data-rn="${i}">🗑️</button></li>`).join('')}</ul>` : ''}</div></div>`;
        H.$$('[data-e]', v).forEach(g => g.onclick = () => { sel = sel === g.dataset.e ? null : g.dataset.e; draw(); });
        H.$('#rn-add', v).onclick = () => { const titre = H.$('#rn-t', v).value.trim() || 'Note', ents2 = H.$('#rn-e', v).value.split('\n').map(x => x.trim()).filter(Boolean); if (!ents2.length) return draw(['faute', 'Cite au moins une entité.']); st.notes.push({ titre, ents: ents2 }); ecrire('h51-renseignement', st); const S2 = collecte(); if (ents2.some(e => S2[e].size >= 2)) H.journal?.earn('analyste-rens'); H.journal?.log('installation', `Renseignement : note « ${titre} »`); draw(['ok', '✔ Note ajoutée au graphe.']); };
        H.$$('[data-rn]', v).forEach(b => b.onclick = () => { st.notes.splice(+b.dataset.rn, 1); ecrire('h51-renseignement', st); draw(); });
      };
      draw();
    },
  });

  /* ======================= 61. CENTRE DE SECOURS ======================= */
  const URG = [
    ['feu', '🔥 Départ de feu dans la salle serveurs', 'Le détecteur de fumée de la baie 4 se déclenche.', ['Déclencher l\'alarme et appeler les secours', 'Évacuer la salle', 'Vérifier que l\'extinction automatique (gaz inerte) s\'est déclenchée, portes fermées', 'Couper l\'alimentation de la zone si possible', 'Attendre l\'autorisation des pompiers avant de rentrer'], 'karim'],
    ['eau', '💧 Fuite d\'eau au sous-sol', 'Une flaque s\'étend sous les baies du niveau -1.', ['Couper l\'arrivée d\'eau', 'Couper l\'électricité des prises au sol de la zone', 'Protéger ou déplacer le matériel menacé', 'Aspirer l\'eau et sécher', 'Rechercher la cause de la fuite'], 'karim'],
    ['ascenseur', '🛗 Personne bloquée dans l\'ascenseur', 'L\'interphone de la cabine sonne : quelqu\'un est coincé entre deux étages.', ['Rassurer la personne par l\'interphone', 'Appeler l\'ascensoriste ou les secours', 'Consigner l\'ascenseur (couper et étiqueter)', 'Ne pas forcer les portes soi-même', 'Noter l\'incident dans le registre'], 'tom'],
    ['courant', '⚡ Coupure générale', 'Tout le hangar passe sur onduleurs.', ['Vérifier le démarrage du groupe électrogène', 'Délester les circuits non essentiels', 'Prévenir l\'équipe et le fournisseur d\'énergie', 'Surveiller l\'autonomie en carburant', 'Remettre les circuits dans l\'ordre au retour du courant'], 'karim'],
    ['malaise', '🩺 Malaise d\'un collègue', 'Un collègue s\'effondre à la cafétéria.', ['Protéger : sécuriser la zone', 'Alerter le 15 ou le 112', 'Secourir selon sa formation (position, massage cardiaque si besoin)', 'Envoyer quelqu\'un chercher le défibrillateur', 'Guider les secours jusqu\'à la victime'], 'ines'],
  ];
  const EQUIP = [['extincteurs', '🧯 Extincteurs (12)', 365], ['dae', '❤️ Défibrillateur', 180], ['trousse', '🩹 Trousses de secours', 180], ['issues', '🚪 Issues de secours', 30], ['gaz', '💨 Extinction automatique salle serveurs', 365], ['alarme', '🔔 Alarme incendie', 90]];
  H.view('secours', {
    title: 'Centre de secours', icon: 'secours', sub: 'Incidents techniques et urgences internes', zone: 'Installations spéciales',
    render(v) {
      const K = 'h51-secours', s = lire(K, { verif: {}, faites: {}, meilleur: {} }), save = () => ecrire(K, s);
      let cours = null;
      const draw = msg => {
        const ouverts = (H.incidents?.ouverts() || []).filter(i => i.prio === 'P1' || i.prio === 'P2');
        const auj = Date.now(), eq = EQUIP.map(([k, n, j]) => { const d = s.verif[k], ret = d ? Math.round((d + j * 864e5 - auj) / 864e5) : -1; return [k, n, j, ret]; });
        const u = cours && URG.find(x => x[0] === cours.id);
        v.innerHTML = tete('secours', '#eb5757', '🚑 Centre de secours', 'Le poste de secours du hangar : il suit les incidents graves en cours, vérifie le matériel de secours et entraîne l\'équipe aux urgences internes. Dans un exercice, choisis les actions dans le bon ordre, le plus vite possible.') + bulle(msg) +
          `<div class="grid2"><div class="card"><h3>🚨 Urgences en cours</h3>${ouverts.length ? ouverts.map(i => `<div class="lg-d" style="--c:${i.prio === 'P1' ? '#eb5757' : '#f2994a'}"><b>${esc(i.num)} · ${esc(i.titre)}</b><small>${i.prio} · responsable : ${esc(H.employes?.trouver(i.resp)?.[1] || i.resp)} · <a href="#${esc(i.lieu)}">aller sur place</a></small></div>`).join('') : '<p class="hint">✅ Aucune urgence technique grave en ce moment.</p>'}<p><a href="#incidents">Centre des incidents →</a></p></div>
            <div class="card"><h3>🧰 Matériel de secours</h3>${eq.map(([k, n, j, r]) => `<div class="cf-m"><span>${n}<small class="hint" style="margin:0;display:block">${r < 0 ? '⚠️ jamais vérifié' : r < 7 ? `⚠️ à revérifier dans ${r} j` : `✔ prochaine vérification dans ${r} j`}</small></span><button class="btn" data-ver="${k}">Vérifier</button></div>`).join('')}</div></div>
          <div class="card"><h3>🎯 Exercices d'urgence</h3>${u ? `<h4>${u[1]}</h4><p>${u[2]}</p><ol class="sc-ordre">${cours.fait.map(i => `<li>✔ ${esc(u[3][i])}</li>`).join('')}</ol><p class="hint">Action suivante ? ${cours.err ? `(${cours.err} erreur${cours.err > 1 ? 's' : ''})` : ''}</p><div class="ins-ch">${cours.melange.filter(i => !cours.fait.includes(i)).map(i => `<button class="btn" data-act="${i}">${esc(u[3][i])}</button>`).join('')}</div><button class="btn" data-abandon>Abandonner</button>`
            : `<div class="ins-ch">${URG.map(x => `<button class="btn" data-urg="${x[0]}">${x[1]}${s.meilleur[x[0]] ? ` · record ${s.meilleur[x[0]]} s` : ''}</button>`).join('')}</div>`}</div>`;
        H.$$('[data-ver]', v).forEach(b => b.onclick = () => { s.verif[b.dataset.ver] = Date.now(); save(); H.journal?.log('installation', `Secours : ${EQUIP.find(x => x[0] === b.dataset.ver)[1]} vérifié`); if (EQUIP.every(x => s.verif[x[0]])) H.journal?.earn('materiel-secours'); draw(); });
        H.$$('[data-urg]', v).forEach(b => b.onclick = () => { const x = URG.find(y => y[0] === b.dataset.urg); cours = { id: x[0], t0: Date.now(), fait: [], err: 0, melange: x[3].map((_, i) => i).sort(() => Math.random() - .5) }; H.interphone?.annoncer?.(`Exercice. ${x[1].replace(/^\S+\s/, '')}.`); draw(); });
        const ab = H.$('[data-abandon]', v); if (ab) ab.onclick = () => { cours = null; draw(); };
        H.$$('[data-act]', v).forEach(b => b.onclick = () => {
          const i = +b.dataset.act; if (i !== cours.fait.length) { cours.err++; return draw(['faute', '✘ Pas encore : réfléchis à ce qui doit passer en premier.']); }
          cours.fait.push(i);
          if (cours.fait.length === u[3].length) { const d = Math.round((Date.now() - cours.t0) / 1000), id = cours.id, e = cours.err; cours = null; if (!s.meilleur[id] || d < s.meilleur[id]) s.meilleur[id] = d; s.faites[id] = 1; save(); if (!e) gagner('secours-' + id, 15); H.journal?.log('installation', `Secours : exercice « ${u[1].replace(/^\S+\s/, '')} » réussi en ${d} s`); if (URG.every(x => s.faites[x[0]])) H.journal?.earn('secouriste'); return draw(['ok', `✔ Exercice terminé en ${d} s avec ${e} erreur(s).${e ? '' : ' Sans faute : +15 €.'}`]); }
          draw();
        });
      };
      draw();
    },
  });
})();
