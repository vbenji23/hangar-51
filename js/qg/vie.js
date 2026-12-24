// Vie quotidienne du hangar : agenda, messagerie interne, journal météo, tableau des annonces, salle de détente,
// photomaton, atelier de personnalisation, livre d'or, centre de courrier, chronique automatique.
(() => {
  const lire = (k, d) => { try { const x = JSON.parse(localStorage.getItem(k) || 'null'); return x == null ? structuredClone(d) : (Array.isArray(d) ? x : { ...structuredClone(d), ...x }); } catch { return structuredClone(d); } };
  const ecrire = (k, s) => { try { localStorage.setItem(k, JSON.stringify(s)); return true; } catch { return false; } };
  const esc = s => H.esc(String(s ?? ''));
  const C = '#e0925a';
  const tete = (id, t, p) => `<div class="room-head"><div><div class="stencil" style="color:${C}">🏡 Vie quotidienne</div><h1>${t}</h1><p>${p}</p></div>${H.banner(id, C)}</div>`;
  const bulle = m => m ? `<div class="rp-bulle rpb-${m[0]}">${m[1]}</div>` : '';
  const ev = () => H.journal?.data?.events || [];
  const jour = d => new Date(d).toISOString().slice(0, 10);
  const EMP = () => H.employes?.EMP || [];
  const KG = 'h51-vie-gains';
  const gagner = (cle, n) => { const g = lire(KG, {}); if (g[cle]) return false; g[cle] = n; ecrire(KG, g); H.toast?.(`💶 +${n} € à la boutique`); return true; };
  const VIE = H.vie = { gains: () => Object.values(lire(KG, {})).reduce((a, x) => a + x, 0) };

  /* ======================= 82. ATELIER DE PERSONNALISATION (appliqué partout) ======================= */
  const KP = 'h51-perso';
  const PDEF = { accent: '', lumiere: 'neutre', intensite: 100, enseigne: '', ecouleur: '#ff4fd8', eclign: true, epolice: 'neon', decos: [], ailes: false };
  const LUM = { neutre: ['Neutre', 'none'], chaude: ['Chaude (tungstène)', 'sepia(.25) saturate(1.1)'], froide: ['Froide (néon)', 'hue-rotate(-12deg) saturate(1.15)'], tamisee: ['Tamisée', 'brightness(.82)'], vive: ['Vive', 'brightness(1.08) contrast(1.05)'] };
  const DECOS = ['🪴', '💡', '🎏', '🏮', '🧸', '🛸', '🎈', '⭐', '🌵', '🕹️', '📻', '🐈'];
  function appliquerPerso() {
    const p = lire(KP, PDEF), r = document.documentElement;
    if (p.accent) r.style.setProperty('--accent', p.accent); else r.style.removeProperty('--accent');
    document.body.style.setProperty('--perso-filtre', `${LUM[p.lumiere]?.[1] === 'none' ? '' : LUM[p.lumiere]?.[1] || ''} brightness(${p.intensite / 100})`.trim());
    document.body.classList.toggle('perso-lum', p.lumiere !== 'neutre' || +p.intensite !== 100);
  }
  appliquerPerso();
  VIE.enseigne = () => { const p = lire(KP, PDEF); return p.enseigne || p.decos.length ? `<div class="vie-enseigne-wrap">${p.decos.length ? `<span class="vie-decos">${p.decos.map((d, i) => `<i style="--i:${i}">${d}</i>`).join('')}</span>` : ''}${p.enseigne ? `<span class="vie-enseigne ${p.epolice} ${p.eclign ? 'clignote' : ''}" style="--e:${p.ecouleur}">${esc(p.enseigne)}</span>` : ''}</div>` : ''; };
  H.view('personnalisation', {
    title: 'Atelier de personnalisation', icon: 'personnalisation', sub: 'Couleurs, éclairages, enseignes et décorations', zone: 'Vie quotidienne',
    render(v) {
      const p = lire(KP, PDEF), save = () => { ecrire(KP, p); appliquerPerso(); };
      const draw = msg => {
        v.innerHTML = tete('personnalisation', '🎨 Atelier de personnalisation', 'Change la couleur d\'accent de tout le hangar, l\'éclairage du hall et de la façade, installe une enseigne lumineuse à ton nom et accroche des décorations. Tout s\'applique tout de suite.') + bulle(msg) +
          `<div class="grid2"><div class="card"><h3>🎨 Couleur d'accent</h3><div class="row" style="gap:6px;flex-wrap:wrap">${['', '#f2c230', '#2bb3a3', '#56ccf2', '#bb6bd9', '#eb5757', '#6fcf7f', '#e0925a'].map(c => `<button class="vie-pastille ${p.accent === c ? 'on' : ''}" data-acc="${c}" style="background:${c || 'linear-gradient(135deg,#f2c230 50%,#222 50%)'}" title="${c || 'par défaut'}"></button>`).join('')}<input type="color" id="pz-acc" value="${p.accent || '#f2c230'}"></div>
              <h3>💡 Éclairage</h3><div class="row" style="gap:6px;flex-wrap:wrap">${Object.entries(LUM).map(([k, [n]]) => `<button class="btn ${p.lumiere === k ? 'primary' : ''}" data-lum="${k}">${n}</button>`).join('')}</div><label class="pro-f"><span>Intensité : ${p.intensite} %</span><input type="range" id="pz-int" min="70" max="120" value="${p.intensite}"></label>
              <h3>🪄 Décorations du hall</h3><div class="vie-deco-choix">${DECOS.map(d => `<button class="${p.decos.includes(d) ? 'on' : ''}" data-deco="${d}">${d}</button>`).join('')}</div></div>
            <div class="card"><h3>🔤 Enseigne lumineuse</h3><label class="pro-f"><span>Texte (24 caractères max)</span><input id="pz-txt" maxlength="24" value="${esc(p.enseigne)}" placeholder="ex. HANGAR DE BENJAMIN"></label>
              <div class="row" style="gap:6px;flex-wrap:wrap"><input type="color" id="pz-ec" value="${p.ecouleur}"><select id="pz-pol">${[['neon', 'Néon'], ['pixel', 'Pixel'], ['manuscrite', 'Manuscrite']].map(([k, n]) => `<option value="${k}" ${p.epolice === k ? 'selected' : ''}>${n}</option>`).join('')}</select><label class="row" style="gap:4px;margin:0"><input type="checkbox" id="pz-cl" ${p.eclign ? 'checked' : ''}> clignotement</label></div>
              <h4>Aperçu</h4><div class="vie-apercu facade-like">${VIE.enseigne() || '<p class="hint">Aucune enseigne ni décoration.</p>'}</div>
              <button class="btn" id="pz-reset">↺ Tout remettre par défaut</button></div></div>`;
        H.$$('[data-acc]', v).forEach(b => b.onclick = () => { p.accent = b.dataset.acc; save(); draw(); });
        H.$('#pz-acc', v).onchange = e => { p.accent = e.target.value; save(); H.journal?.earn('decorateur'); draw(); };
        H.$$('[data-lum]', v).forEach(b => b.onclick = () => { p.lumiere = b.dataset.lum; save(); draw(); });
        H.$('#pz-int', v).onchange = e => { p.intensite = +e.target.value; save(); draw(); };
        H.$$('[data-deco]', v).forEach(b => b.onclick = () => { const d = b.dataset.deco; p.decos = p.decos.includes(d) ? p.decos.filter(x => x !== d) : [...p.decos, d].slice(0, 8); save(); H.journal?.earn('decorateur'); draw(); });
        H.$('#pz-txt', v).onchange = e => { p.enseigne = e.target.value.trim().slice(0, 24); save(); if (p.enseigne) { H.journal?.log('vie', `Nouvelle enseigne : « ${p.enseigne} »`); H.journal?.earn('decorateur'); } draw(); };
        H.$('#pz-ec', v).onchange = e => { p.ecouleur = e.target.value; save(); draw(); };
        H.$('#pz-pol', v).onchange = e => { p.epolice = e.target.value; save(); draw(); };
        H.$('#pz-cl', v).onchange = e => { p.eclign = e.target.checked; save(); draw(); };
        H.$('#pz-reset', v).onclick = () => { Object.assign(p, structuredClone(PDEF)); save(); draw(['ok', 'Personnalisation remise par défaut.']); };
      };
      draw();
    },
  });

  /* ======================= 78. JOURNAL MÉTÉO (échantillonnage en continu) ======================= */
  const KM = 'h51-meteo-journal';
  const MET_IC = { degage: ['☀️', 'Dégagé', '#f2c230'], nuageux: ['⛅', 'Nuageux', '#9aa5b1'], pluie: ['🌧️', 'Pluie', '#56ccf2'], brouillard: ['🌫️', 'Brouillard', '#8a96a3'], neige: ['❄️', 'Neige', '#e6f4ff'], orage: ['⛈️', 'Orage', '#bb6bd9'] };
  const PH_IC = { aube: '🌅', jour: '🏙️', crepuscule: '🌇', nuit: '🌃' };
  function echantillon() {
    try {
      const s = lire(KM, { L: [] }), m = H.exterior?.orage?.() ? 'orage' : H.exterior?.meteo?.() || 'degage', ph = H.exterior?.phase?.() || '', inf = H.meteoReelle?.infos?.(), der = s.L[s.L.length - 1];
      const x = { t: Date.now(), m, ph, temp: inf?.temp ?? null, vent: inf?.vent ?? null, src: inf ? inf.ville : 'simulée' };
      if (der && Date.now() - der.t < 9 * 60000 && der.m === m && der.ph === ph) return;
      if (der && (der.m !== m || der.ph !== ph)) x.chg = [der.m !== m ? `${MET_IC[der.m]?.[1] || der.m} → ${MET_IC[m]?.[1] || m}` : '', der.ph !== ph ? `${der.ph} → ${ph}` : ''].filter(Boolean).join(' · ');
      s.L.push(x); if (s.L.length > 700) s.L = s.L.slice(-700); ecrire(KM, s);
    } catch {}
  }
  setTimeout(echantillon, 6000); setInterval(echantillon, 10 * 60000);
  H.view('journal-meteo', {
    title: 'Journal météo', icon: 'journal-meteo', sub: 'Historique des conditions et de l\'ambiance', zone: 'Vie quotidienne',
    render(v) {
      echantillon();
      let fen = 1;
      const draw = () => {
        const L = lire(KM, { L: [] }).L, lim = Date.now() - fen * 864e5, X = L.filter(x => x.t >= lim), tot = {};
        X.forEach((x, i) => { const d = ((X[i + 1]?.t || Date.now()) - x.t); tot[x.m] = (tot[x.m] || 0) + d; });
        const somme = Object.values(tot).reduce((a, x) => a + x, 0) || 1, temps = X.filter(x => x.temp != null), W = 760;
        const barres = X.map((x, i) => { const a = (x.t - lim) / (fen * 864e5) * W, b = ((X[i + 1]?.t || Date.now()) - lim) / (fen * 864e5) * W; return `<rect x="${a.toFixed(1)}" y="20" width="${Math.max(1, b - a).toFixed(1)}" height="40" fill="${MET_IC[x.m]?.[2] || '#888'}"><title>${new Date(x.t).toLocaleString('fr-FR')} · ${MET_IC[x.m]?.[1] || x.m}</title></rect>`; }).join('');
        const tmin = Math.min(...temps.map(x => x.temp), 0), tmax = Math.max(...temps.map(x => x.temp), 10), courbe = temps.map(x => `${((x.t - lim) / (fen * 864e5) * W).toFixed(1)},${(150 - (x.temp - tmin) / Math.max(1, tmax - tmin) * 70).toFixed(1)}`).join(' ');
        v.innerHTML = tete('journal-meteo', '🌦️ Journal météo', 'Le hangar note la météo et l\'ambiance toutes les 10 minutes quand il est ouvert : ciel, moment de la journée, et température si la météo réelle de ta ville est activée dans la station météo. Voici l\'historique et les changements d\'ambiance.') +
          `<div class="card row" style="gap:6px;flex-wrap:wrap">${[[1, '24 h'], [7, '7 jours'], [30, '30 jours']].map(([d, n]) => `<button class="btn ${fen === d ? 'primary' : ''}" data-f="${d}">${n}</button>`).join('')}<span class="hint" style="margin:0">${X.length} relevé(s) · <a href="#meteo">régler la station météo →</a></span></div>
          <div class="stats">${Object.entries(MET_IC).filter(([k]) => tot[k]).map(([k, [e, n]]) => `<div class="stat"><b>${e} ${Math.round(tot[k] / somme * 100)} %</b><span>${n}</span></div>`).join('') || '<div class="stat"><b>—</b><span>pas encore de relevé</span></div>'}</div>
          <div class="card"><h3>📈 Chronologie</h3><svg viewBox="0 0 ${W} 170" class="ins-svg"><rect width="${W}" height="170" fill="#0f1419"/>${barres}${temps.length > 1 ? `<polyline points="${courbe}" fill="none" stroke="#eb5757" stroke-width="2"/><text x="6" y="88" fill="#eb8a8a" font-size="10">${tmax} °C</text><text x="6" y="156" fill="#eb8a8a" font-size="10">${tmin} °C</text>` : `<text x="10" y="110" fill="#8a96a3" font-size="12">${temps.length ? '' : 'Températures : active la météo réelle de ta ville dans la station météo.'}</text>`}<text x="6" y="14" fill="#8a96a3" font-size="10">il y a ${fen === 1 ? '24 h' : fen + ' jours'}</text><text x="${W - 6}" y="14" fill="#8a96a3" font-size="10" text-anchor="end">maintenant</text></svg></div>
          <div class="card"><h3>🎭 Changements d'ambiance</h3><ul class="cm-fil">${X.filter(x => x.chg).reverse().slice(0, 25).map(x => `<li><small>${new Date(x.t).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })}</small> ${MET_IC[x.m]?.[0] || ''} ${PH_IC[x.ph] || ''} ${esc(x.chg)}${x.temp != null ? ` · ${x.temp} °C` : ''}</li>`).join('') || '<li class="hint">Aucun changement enregistré dans cette période.</li>'}</ul></div>`;
        H.$$('[data-f]', v).forEach(b => b.onclick = () => { fen = +b.dataset.f; draw(); });
      };
      draw(); H.journal?.earn('climatologue');
    },
  });

  /* ======================= 79. TABLEAU DES ANNONCES ======================= */
  const NOUVEAUTES = [
    ['v110', 'Atlas Secret Protocol', 'Six commandes cachées à taper dans la conversation avec Atlas (« protocole … »), retrouvées grâce aux indices du carnet de l’administrateur. Chacune déclenche un effet dans le hangar.'],
    ['v109', 'Laboratoires extrêmes', 'Trois salles de plus dans les Mondes impossibles : Projet Singularity (rayon de Schwarzschild, spaghettification, rayonnement de Hawking), Réacteur antimatière (E = mc² et 45 secondes de confinement dans un piège de Penning) et Quantum Vault (Shor, Grover et la migration vers ML-KEM et ML-DSA).'],
    ['v108', 'Mission Director et Secret DNA', 'Deux salles Horizons : Mission Director (un éditeur pour écrire, jouer, exporter et importer tes propres scénarios à choix) et Secret DNA (chaque visiteur reçoit un ADN unique : transcrire l’ADN en ARN puis traduire les codons pour lire un secret personnel).'],
    ['v107', 'Protocol 999 et The Black Cube', 'Deux nouvelles zones scellées : Protocol 999 (un ordre urgent d’exécuter un fichier inconnu : lire le script ligne par ligne, le tester dans un bac à sable, démasquer le rançongiciel) et The Black Cube (tourner les six faces d’un patron de cube pour raccorder les douze arêtes et révéler la carte secrète).'],
    ['v106', 'Frontières', 'Une aile de six salles : Orbital 51 (oxygène, CO₂, altitude et science pendant 8 orbites), Abyss City (la pression au fond de l’océan d’Europe), Planet Zero (explorer et classer six espèces avec une clé de détermination), Sky Bridge (la gravité dans un ascenseur spatial), Hollow World (zéro gravité dans une coquille, et la rotation qui la remplace) et Fleet Command (24 crédits, quatre missions).'],
    ['v105', 'Mondes impossibles', 'Une aile de sept mondes : The Impossible Tower (51 étages en 8 escaliers), Black Sun (orbites autour d’un trou noir), Ocean in the Sky (le cycle de l’eau d’un océan flottant), The Thinker (une intelligence collective, la diversité avant tout), Moon Forge (Roche et Kepler), Galaxy Printer (classer les galaxies comme Hubble) et Robot Republic (mêmes bulletins, quatre gagnants).'],
    ['v104', 'Atlas is Missing', 'Atlas disparaît vraiment du hangar (bouton éteint) et laisse six messages chiffrés : César, Base64, hexadécimal, Morse, Vigenère et binaire. Chaque message mène à une salle (Blackout Protocol, First Contact, The Unknown Voice, Ghost in Atlas, Atlas Shadow) où attend le suivant.'],
    ['v103', 'Zones scellées', 'Une aile de quatre salles : Vault 000 (établir l’origine d’une archive apparue de nulle part), Objet inconnu (trouver les quatre lois d’un artefact changeant), Secteur Cryos (millikelvins, attaque cold boot et vitrification) et Secteur Zéro (une porte qui exige huit preuves venues de tout le hangar).'],
    ['v102', 'Esprits et vestiges', 'Quatre salles de plus : Guerre des IA (programme ton IA contre quatre stratégies), Humain numérique (un personnage qui se souvient et change), Conscience artificielle (Graine, une expérience en cinq stades) et Ville abandonnée (les ruines de Néo-Véra, une civilisation numérique disparue).'],
    ['v101', 'Horizons', 'Une aile de cinq salles : le multivers du hangar (quatre versions alternatives, où l’on peut rester), l’effet papillon (huit histoires selon trois petits choix), la carte inconnue (qui se dessine avec tes visites), le registre vivant (qui se réécrit) et les enchères du hangar (payées avec ton porte-monnaie).'],
    ['v100', 'Épreuves', 'Pour la version 100, une aile d’épreuves : The Impossible Test (des règles qui changent en plein jeu), The Artifact Hunt (huit objets cachés et leurs secrets), The Shifting Maze (un labyrinthe neuf à chaque visite, dont les plans révèlent les règles) et The Language of Machines (apprendre une langue numérique pour dialoguer).'],
    ['v99', 'Monde vivant', 'Une nouvelle aile de six salles : le pouls du hangar (qui fait battre la ligne lumineuse en haut de chaque page), la ville autonome des employés, une société secrète et ses symboles ⟁, un visiteur invisible qui laisse des traces, l’écosystème des départements et l’effet observateur.'],
    ['v98', 'Machines de création', 'Quatre salles de plus dans l’aile Intelligences : Universe Forge (des univers avec leurs propres lois), Matter Printer (des objets en matériaux imaginaires), Portal Engine (des portails à stabiliser vers six mondes numériques) et Reality Engine (une simulation complète à partir d’une phrase).'],
    ['v97', 'Intelligences', 'Une nouvelle aile de huit salles autour des IA : Ombre, la deuxième IA qui conteste Atlas ; le tribunal de cinq IA ; les rêves d’Atlas quand tout est calme ; les jumeaux numériques qui évoluent seuls ; les capacités d’Atlas qui se débloquent vraiment ; une voix inconnue dans les haut-parleurs ; des fragments de mémoire cachés dans les salles ; des expériences pour tester tes hypothèses.'],
    ['v96', 'Anomalies, suite', 'Quatre nouvelles salles dans l’aile Anomalies : The Mirror World (le hangar inversé et ses six divergences), The Room That Remembers (une pièce qui garde tes traces et celles des visiteurs depuis 1963), Dimension 51 (un univers généré à partir d’un mot) et The Living Walls (un dédale dont les murs bougent).'],
    ['v95', 'Anomalies', 'Une nouvelle aile où la réalité déraille : The Infinite Corridor (mémoriser ce qui change pour sortir), Gravity Zero (six puzzles en basculant la gravité), Time Fracture (remonter un bug de 2051 jusqu’à son origine en 1987) et Reality Error (trouver les objets impossibles).'],
    ['v94', 'Grands récits', 'Une nouvelle aile de quatre histoires en chapitres : The Awakening (Atlas réveille A-0, un programme de 1987), The Descent (un ascenseur mène au niveau −51 et à la Salle Zéro), Unknown Operator (une alerte vraie et un message usurpé sur la fréquence de secours) et The Silent Sector (diagnostiquer trois stations devenues silencieuses).'],
    ['v93', 'Salles futuristes', 'Chaque salle a maintenant une image d’en-tête façon hangar futuriste : sol métallique brillant, mezzanine vitrée, murs d’écrans, néons cyan, plaque numérotée et un hologramme central qui change selon le thème (globe, bouclier, tour de données, ADN, fusée, atome, cerveau).'],
    ['v92', 'Économie et administration', 'Une vraie trésorerie d’organisation qui avance mois par mois, et dix salles reliées : subventions de recherche, achats (et fraude au RIB), contrats de travail, budgets des départements, assurances, licences logicielles, place de marché interne, contrats d’entretien et rapport annuel rédigé par Atlas.'],
    ['v91', 'Boutique agrandie', '72 nouveaux objets de 1 à 140 € en six rayons (snacks, bureau, gadgets, tenues, loisirs, collection), un casier pour les ranger, un objet du jour en promo, un filtre de prix et un tri. Les tenues débloquent de nouveaux avatars dans le passeport. Tous les prix de la boutique sont désormais entre 1 et 140 €.'],
    ['v90', 'Grandes enquêtes', 'Cold Case 51 (une affaire de 1994 rouverte avec les outils d’aujourd’hui), The Last Door (cinq portes, et une sixième cachée ailleurs), Project Discovery (six indices dissimulés dans d’autres salles) et Time Detective (la vraie histoire du nom « 51 »).'],
    ['v89', 'Départements spéciaux, suite', 'Department of Anomalies (surveillance de capteurs en direct), Internal Affairs (enquête complète : preuves, entretiens, chronologie, rapport), Future Studies (menace quantique, roue des conséquences, signaux faibles), Special Assets (prêts, retours, audit), Black Archives (caviardage avant déclassification) et Project Oversight (valeur acquise, projets pastèques).'],
    ['v88', 'Départements spéciaux', 'Department X (six phénomènes « inexpliqués » à élucider), Diplomatic Affairs (négociations, budget, lignes rouges et un chantage à refuser), Behavioral Analysis (analyse de comptes et d’un appel de manipulation) et Advanced Projects (classification, besoin d’en connaître, marquage).'],
    ['v87', 'Technologies avancées, suite', 'Project Chimera (fusion de technologies), Neural Interface (électrodes, calibration, pilotage, neurodroits), Matter Lab (alliages et structure atomique), Photon Engine (portes logiques avec des lasers), Time Capsule (capsules, versions, sauvegarde) et Prototype Registry (toutes les inventions avec leur TRL).'],
    ['v86', 'Technologies avancées', 'HoloOS (système holographique avec terminal, processus, fichiers et permissions), Quantum Gate (cinq simulations : jeu de la vie, gravitation, Monte-Carlo, recuit simulé, Grover), ExoTech (atelier d’exosquelettes, banc d’essai et test de cybersécurité) et Synthetic Intelligence (quatre IA qui tournent dans le navigateur).'],
    ['v85', 'Commandement des opérations, suite', 'Command Chain (organigramme et exercice d’escalade), Mission Authorization (signatures et demandes à valider), Executive Dashboard (réservé à la direction, accès temporaire tracé), Global Status Wall (toutes les installations), Operations Replay et Strategic Decisions (plan sur quatre ans). Les opérations doivent maintenant être autorisées avant le lancement.'],
    ['v84', 'Commandement des opérations', 'COMMANDER 51 (supervision et lancement), Briefing Room (réunions interactives avant chaque mission), Situation Room (exercices de crise sur carte) et Operations Board (planification multi-équipes). Cinq opérations les traversent toutes.'],
    ['v83', 'Identité du hangar', 'Dix fonctionnalités : bourse interne, annuaire du personnel, réputation auprès des organisations, guerre des départements, classement global, musée des technologies, chaîne HNN avec présentateurs, passeport du visiteur, succès secrets et hangar vivant qui change avec tes décisions.'],
    ['v82', '3D plus réaliste', 'Les images en haut des salles sont devenues de vraies pièces en perspective, avec murs, plafond, fenêtres, porte et équipements, dans cinq ambiances : datacenter, salle de contrôle, laboratoire, atelier et bureau. Le campus 3D a des façades en haute définition (stores, bandeaux d\'étage), des ombres douces, une forêt tout autour et des collines à l\'horizon.'],
    ['v81', 'Événements spéciaux améliorés', 'Un centre des événements avec le niveau de menace, l\'état de chaque événement et sa chronologie ; un mode surprises où les crises se déclenchent toutes seules pendant l\'exploration ; tous les événements peuvent être rejoués sans perdre sa progression ; des pastilles d\'état sur les tuiles du hall.'],
    ['v80', 'Six événements et le Final Protocol', 'Project Eclipse (un dossier secret partagé à tout le monde par erreur), Lost Personnel (retrouver une ingénieure grâce à ses traces), Sector Lockdown (l\'aile des labos vraiment verrouillée), First Contact (bâtir un langage avec une intelligence inconnue), Time Anomaly (une boucle temporelle qui cache une attaque par rejeu) et The Final Protocol, la mission ultime qui mobilise tout le hangar.'],
    ['v79', 'Événements spéciaux', 'Quatre événements qui débordent sur tout le hangar : Code Red (exercice d\'alerte générale contre un rançongiciel, avec bandeau rouge partout), Blackout Protocol (le site plonge dans le noir, à la lampe torche), Unknown Transmission (capter, démoduler, décoder et localiser un signal venu du ciel) et Ghost in Atlas (Atlas déraille, à cause d\'une injection de consignes cachée).'],
    ['v78', 'Enquêtes et simulations', 'Quatre salles immersives : la Detective Room (trois affaires à résoudre avec indices, alibis et accusation), l\'Escape Sector (trois pièces en point-and-click, mêlant cadenas, disjoncteurs, câbles et ordinateurs), le City Simulator (une ville qui pousse selon les zones, les impôts et la pollution) et le Time Observatory (six moments réels de l\'histoire informatique à manipuler, dont une vraie Enigma).'],
    ['v77', 'Territoires étendus', 'Six grands territoires : Cyber City (une ville à bâtir et protéger), Bunker Alpha (sas, empreinte et autonomie), World Control (la vraie carte jour/nuit du monde avec avions, navires et alertes), Robot Factory (robots sur mesure en mission), Deep Ocean Lab (piloter un robot jusqu\'aux abysses) et Spaceport 51 (quais et lancement).'],
    ['v76', 'La légende et le hangar vivant', 'Le journal d\'Aurèle, la fondatrice, qui se libère page par page ; un serveur fantôme qui parle à Atlas ; un mystérieux visiteur zéro qui traverse les salles. Et le hangar vit : employés qui se déplacent et se parlent, cycle jour/nuit sur le hall, économie interne avec énergie et chantiers, bâtiment qui grandit, journal cinématique avec narration et musique.'],
    ['v75', 'Zone classifiée', 'Quatre nouvelles salles dans l\'aile secrète : le fonds secret des archives interdites (huit dossiers scellés par des chiffrements), le projet Genesis (les origines d\'Atlas), le secteur 13 (absent des plans, à trouver au marteau de sondage) et la chambre Omega, qui ne s\'ouvre qu\'avec les trois sceaux.'],
    ['v74', 'Le Foyer amélioré', 'Le Foyer devient une vraie salle commune en 3D : canapés, tapis, mur en liège couvert de post-it, coin café avec une machine qui fume, télé, borne d\'arcade et baie vitrée sur la ville. Question du jour, recherche, tri et filtre par humeur sur le mur, chiffres du Foyer et fil de ce qui se passe dans le hangar.'],
    ['v73', 'Le quai de chargement amélioré', 'Le quai passe en 3D : un camion se met à quai, le rideau se lève, un chariot élévateur fait ses allers-retours entre les rayonnages. Les colis s\'inspectent avant d\'être ouverts (pesée, rayons X, étiquette), on peut tout livrer d\'un coup, et un registre garde la trace de chaque geste.'],
    ['v72', 'Nouveaux laboratoires cyber', 'Huit labos : Malware Museum, Digital Forensics Room, SOC Command Simulator en temps réel, Network Observatory, Blockchain Laboratory (minage SHA-256 en vrai), AI Security Lab, Cloud Security Arena et Digital Identity Lab.'],
    ['v71', 'Installations immersives', 'Six installations : salle holographique 360°, simulateur VR pour visiter les couloirs, planétarium (le vrai ciel de Paris), table de commandement, musée du futur et un ascenseur aux étages secrets.'],
    ['v70', 'Atlas, nouvelles capacités', 'Dix capacités de plus pour Atlas : Vision (caméras), Architect (plans d\'installations), Director (programme du jour), Security (accès), Historian (l\'histoire du hangar), Personality, Emergency (exercices d\'urgence), World Builder (mondes générés), Companion et Secrets (symboles cachés et une zone secrète).'],
    ['v69', 'Méga-installations', 'Six installations hors normes : réacteur à fusion, chambre du cerveau d\'Atlas, base sous-marine, centre orbital, laboratoire cryogénique et gare souterraine avec son métro.'],
    ['v68', 'Le hall s\'anime', 'Des dizaines de personnes circulent dans le grand hall : sur le sol, les passerelles, autour du globe, dans les labos et la logistique, à la bonne taille selon la distance. Le globe tourne, les écrans scintillent, les voyants clignotent et un drone traverse le hall.'],
    ['v67', 'Encore plus réaliste', 'Le grand hall devient une photo en profondeur : la vue bouge avec la souris comme si on regardait dans le hangar, avec brume, rayons de lumière et globe vivants. Chaque aile visible dans le hall s\'ouvre sur sa vraie vue, le campus 3D gagne passages piétons, bancs et panneaux solaires, et les salles prennent un style de logiciel professionnel.'],
    ['v66', 'Le grand hall en grand', 'Le hall prend toute la largeur de l\'écran, avec un bouton plein écran. L\'image est agrandie deux fois et nettoyée (plus nette, moins de grain), et de nouveaux effets animent les écrans, les baies de serveurs et les reflets.'],
    ['v65', 'Le grand hall', 'L\'accueil s\'ouvre sur le grand hall du Hangar 51 : une vue réaliste sur tous les étages, avec des zones à toucher pour entrer dans les ailes, un globe holographique qui pulse et une caméra qui suit la souris. Le campus 3D reste à un clic, avec un rendu plus réaliste (lumière HDR, occlusion ambiante, halos).'],
    ['v64', 'Graphismes réalistes', 'Le campus devient une vraie ville en 3D à visiter (lumière du jour ou de nuit, ombres, routes, voitures), chaque aile a sa photo de façade, chaque salle son décor 3D, et tout le site passe à un style sobre et réaliste.'],
    ['v63', 'Stratégie et commandement', 'Une nouvelle aile qui regroupe la salle de stratégie et le bunker, plus huit installations : renseignement, cartes tactiques, coordination des équipes, PC mobile, préparation des missions, ressources, débriefing et simulation géopolitique.'],
    ['v62', 'Stratégie et crise', 'Deux installations : salle de stratégie (planifier une opération, chemin critique) et bunker de commandement (diriger une cellule de crise, main courante).'],
    ['v61', 'Aérospatial, suite', 'Six installations : tour de contrôle, météo aéronautique (METAR), laboratoire de propulsion, atelier de navigation (VOR), cartographie orbitale et contrôle des missions.'],
    ['v60', 'Aérospatial', 'Quatre installations : hangar aéronautique, atelier spatial (assembler un satellite), station orbitale (suivre les passages) et simulateur de vol.'],
    ['v59', 'Installations futuristes', 'Dix installations : hologramme 3D, réalité augmentée, ville numérique, gestion des IA, jumeaux numériques, simulation temporelle, robots autonomes, orbite, réseau de neurones et noyau central.'],
    ['v58', 'Vie et confort', 'Dix installations : restaurant, cafétéria automatisée, salle de repos, infirmerie, vestiaires, salle de sport, bibliothèque, coworking, jardin intérieur et dortoir de nuit.'],
    ['v57', 'Nouveau look dessin animé', 'Le hall devient un plan illustré du campus : un bâtiment par aile, des rues, des passants. Nouvelles polices, contours épais et salles redessinées.'],
    ['v56', 'Installations secrètes', 'Dix salles mystérieuses : archives interdites, chambre forte, labo abandonné, station souterraine… et une installation qui n\'existe sur aucun plan.'],
    ['v55', 'Logistique', 'Dix installations : inventaire, réparation électronique, stockage, commandes, prêts, fabrication de circuits, calibrage, contrôle qualité, transport interne et drones.'],
    ['v54', 'Formation', 'Dix installations : amphithéâtre, examen noté, formation des analystes, simulation d\'entreprise, certificats imprimables, réseau, Linux, code, conférences et évaluation.'],
    ['v53', 'Communication', 'Dix installations : radio longue portée, chiffrement, satellite, antennes, studio, traduction, télécoms, signaux, urgence et messagerie.'],
    ['v52', 'Labos, jeux et exploration', 'Six nouveaux laboratoires (mobile, ICS, PKI, code, IAM, supply chain), une salle de jeux cyber et une aile d\'exploration avec carte du monde, musée et passages cachés.'],
    ['v51', 'Informatique avancée', 'Dix installations : virtualisation, ferme GPU, bandes magnétiques, sauvegarde hors ligne, réplication, conteneurs, embarqué, compatibilité, compilation et systèmes distribués.'],
    ['v50', 'Sciences et sécurité', 'Dix installations scientifiques (quantique, calcul, nano, microscopie, climat, robotique médicale, matériaux, ADN, énergie, observatoire) et dix installations de sécurité.'],
    ['v49', 'Bâtiments techniques', 'Sous-station, traitement des eaux, ventilation, centrale de secours, centre de récupération, tunnel technique, anti-incendie et station des ascenseurs.'],
    ['v48', 'Le hangar vivant', 'Le monde connecté, l\'écosystème autonome et le multivers cyber : six univers de simulation.'],
    ['v47', 'Progression avancée', 'Défis quotidiens et hebdomadaires, passe de saison, arbre technologique, certifications, collection de logiciels, Hall of Fame, records, grades secrets et mode expert.'],
    ['v46', 'Vie quotidienne', 'Agenda, messagerie interne, journal météo, tableau des annonces, salle de détente, photomaton, atelier de personnalisation, livre d\'or, centre de courrier et chronique du hangar.'],
    ['v45', 'Installations spéciales et Atlas Intelligence', 'Commandement naval, station satellite, coffre-fort, robotique, renseignement, secours ; Atlas Radar, Predict, Translator, Voice Control, Memory Core, Laboratory, Agents et Autopilot.'],
    ['v44', 'Saisons, H51 OS et réseau', 'Le hangar suit les saisons, possède son système d\'exploitation et son propre réseau avec VLAN et pare-feu.'],
    ['v43', 'Cabinet pro', '16 outils professionnels : CV, rapport de pentest, CVE, CVSS, YARA, Sigma, MITRE, logs, PCA/PRA…'],
    ['v41', 'Infrastructure et gestion', 'Supervision, serveurs, refroidissement, énergie, entrepôt, accès, incidents, finances.'],
  ]; VIE.nouveautes = NOUVEAUTES;
  const KA = 'h51-annonces';
  function annonces() {
    const s = lire(KA, { lu: {}, perso: [] }), A = [];
    (H.incidents?.ouverts() || []).filter(i => i.prio === 'P1').forEach(i => A.push({ id: 'inc-' + i.num, cat: '🚨 Important', titre: i.titre, txt: `Incident ${i.num}, priorité critique.`, lien: 'incidents', c: '#eb5757' }));
    const ri = H.reseau?.incident(); if (ri) A.push({ id: 'res-' + ri.t0, cat: '🚨 Important', titre: ri.nom, txt: 'Incident réseau en cours.', lien: 'reseau-hangar', c: '#eb5757' });
    (H.saisons?.actifs() || []).forEach(e => A.push({ id: 'ev-' + e[0] + new Date().getFullYear(), cat: '📅 Événement', titre: `${e[2]} ${e[1]}`, txt: e[5], lien: 'saisons', c: '#f2c230' }));
    (H.maintenance?.pannes() || []).forEach(m => A.push({ id: 'pan-' + m[0] + jour(Date.now()), cat: '🔧 Maintenance', titre: `${m[1]} ${m[2]} en panne`, txt: m[5], lien: 'maintenance', c: '#f2994a' }));
    NOUVEAUTES.forEach(n => A.push({ id: 'nv-' + n[0], cat: '✨ Nouveauté', titre: `${n[0]} · ${n[1]}`, txt: n[2], lien: null, c: '#2bb3a3' }));
    s.perso.forEach(p => A.push({ id: p.id, cat: '📌 Mes annonces', titre: p.titre, txt: p.txt, lien: null, c: p.c, perso: 1, epingle: p.epingle }));
    return A.map(a => ({ ...a, lu: !!s.lu[a.id] }));
  }
  VIE.nonLues = () => annonces().filter(a => !a.lu).length;
  H.view('annonces', {
    title: 'Tableau des annonces', icon: 'annonces', sub: 'Informations importantes et nouveautés', zone: 'Vie quotidienne',
    render(v) {
      const draw = msg => {
        const A = annonces().sort((a, b) => (b.epingle ? 1 : 0) - (a.epingle ? 1 : 0)), s = lire(KA, { lu: {}, perso: [] });
        v.innerHTML = tete('annonces', '📌 Tableau des annonces', 'Le panneau de liège du hall : les informations importantes (incidents graves, pannes), les événements du moment, les nouveautés du hangar et tes propres annonces. Les annonces non lues sont signalées dans le hall.') + bulle(msg) +
          `<div class="card row" style="gap:6px;flex-wrap:wrap"><b>${A.filter(a => !a.lu).length} non lue(s)</b><button class="btn" id="an-tout">✔ Tout marquer comme lu</button></div>
          <div class="vie-liege">${A.map(a => `<div class="vie-postit ${a.lu ? 'lu' : ''}" style="--c:${a.c}" data-a="${esc(a.id)}"><small>${a.cat}${a.epingle ? ' · 📍' : ''}</small><b>${esc(a.titre)}</b><p>${esc(a.txt)}</p><div>${a.lien ? `<a href="#${a.lien}">Voir →</a>` : ''}${a.perso ? `<button class="icon-btn" data-ep="${esc(a.id)}" title="Épingler">📍</button><button class="icon-btn" data-sup="${esc(a.id)}">🗑️</button>` : ''}</div></div>`).join('')}</div>
          <div class="card"><h3>✍️ Afficher une annonce</h3><div class="row" style="gap:6px;flex-wrap:wrap"><input id="an-t" placeholder="Titre" style="flex:1"><select id="an-c">${[['#f2c230', 'Jaune'], ['#6fcf7f', 'Vert'], ['#56ccf2', 'Bleu'], ['#f5a9c8', 'Rose']].map(([c, n]) => `<option value="${c}">${n}</option>`).join('')}</select></div><textarea id="an-x" rows="2" placeholder="Message"></textarea><button class="btn primary" id="an-add">📌 Punaiser</button></div>`;
        H.$$('[data-a]', v).forEach(x => x.onclick = e => { if (e.target.closest('a,button')) return; s.lu[x.dataset.a] = 1; ecrire(KA, s); draw(); });
        H.$('#an-tout', v).onclick = () => { A.forEach(a => s.lu[a.id] = 1); ecrire(KA, s); draw(); };
        H.$('#an-add', v).onclick = () => { const t = H.$('#an-t', v).value.trim(); if (!t) return draw(['faute', 'Donne un titre à ton annonce.']); s.perso.unshift({ id: 'p' + Date.now(), titre: t, txt: H.$('#an-x', v).value.trim(), c: H.$('#an-c', v).value }); ecrire(KA, s); H.journal?.log('vie', `Annonce punaisée : « ${t} »`); H.journal?.earn('crieur'); draw(); };
        H.$$('[data-ep]', v).forEach(b => b.onclick = () => { const p = s.perso.find(x => x.id === b.dataset.ep); p.epingle = !p.epingle; ecrire(KA, s); draw(); });
        H.$$('[data-sup]', v).forEach(b => b.onclick = () => { s.perso = s.perso.filter(x => x.id !== b.dataset.sup); ecrire(KA, s); draw(); });
      };
      draw();
    },
  });

  /* ======================= 77. MESSAGERIE INTERNE ======================= */
  const KMSG = 'h51-messagerie';
  function sujets() {
    const S = [], E = id => EMP().find(e => e[0] === id);
    const ouv = H.incidents?.ouverts() || [];
    if (ouv.length) S.push(['ines', `Atlas, j'ai ${ouv.length} incident(s) ouvert(s) au centre. Le plus urgent : « ${ouv[0].titre} ». Tu peux m'aider à prioriser ?`, `Bien reçu Inès. Je propose de traiter d'abord les priorités P1, puis de regrouper les incidents de même catégorie. Le centre des incidents est à jour.`]);
    const pan = H.maintenance?.pannes() || []; if (pan.length) S.push(['karim', `${pan[0][2]} est encore en panne. Je descends avec la caisse à outils.`, `Merci Karim. La procédure est dans la salle de maintenance ; vérifie qu'il reste des pièces à l'entrepôt.`]);
    const ri = H.reseau?.incident(); if (ri) S.push(['hugo', `Je vois passer de drôles de paquets : ${ri.nom}. On isole ?`, `Oui Hugo, la console réseau du hangar est prête. Je laisse la décision à l'équipe.`]);
    const P = H.atlasPredict?.().filter(p => p.score >= 70) || []; if (P.length) S.push(['lea', `Les températures montent, ça m'inquiète un peu.`, `Atlas Predict estime : ${P[0].titre}, ${P[0].quand}. À surveiller.`]);
    S.push(['margot', 'J\'ai retrouvé une vieille bande magnétique aux archives. Elle parle d\'un certain projet ECHO…', 'Intéressant, Margot. Le laboratoire abandonné et le terminal de 1989 en savent sans doute plus.']);
    S.push(['tom', 'Le quai attend encore des colis aujourd\'hui. Qui m\'aide à décharger ?', 'Je préviens l\'équipe, Tom. Chaque colis traité rapporte à la boutique.']);
    S.push(['agnes', 'Point budget : pensez à regarder les dépenses du mois à la direction financière.', 'Noté, Agnès. Je mettrai le budget dans le prochain rapport de situation.']);
    return S.filter(x => E(x[0]));
  }
  function synchroMsg() {
    const s = lire(KMSG, { fils: {}, vu: {} }), j = jour(Date.now());
    sujets().forEach(([id, q, r]) => { const f = s.fils[id] ||= []; const cle = j + q.slice(0, 40); if (f.some(m => m.cle === cle)) return; f.push({ cle, t: Date.now(), de: id, txt: q }); f.push({ cle: cle + 'r', t: Date.now() + 1, de: 'atlas', txt: r }); if (f.length > 60) f.splice(0, f.length - 60); });
    ecrire(KMSG, s); return s;
  }
  VIE.msgNonLus = () => { const s = synchroMsg(); return Object.entries(s.fils).reduce((a, [id, f]) => a + f.filter(m => m.t > (s.vu[id] || 0) && m.de !== 'moi').length, 0); };
  function reponseEmploye(e, txt) {
    const t = txt.toLowerCase();
    if (/merci/.test(t)) return 'Avec plaisir, c\'est le travail d\'équipe !';
    if (/où|ou es|tu es/.test(t)) { let l = null; try { l = H.employes?.lieu?.(e); } catch {} return l ? `Je suis en ce moment : ${H.views?.[l]?.title || H.rooms?.[l]?.name || l}.` : 'Je ne suis pas au hangar en ce moment, je réponds de chez moi.'; }
    if (/aide|conseil|astuce/.test(t)) return e[8]?.[Math.floor(Math.random() * e[8].length)] || 'Commence toujours par comprendre avant d\'agir.';
    if (/incident|alerte/.test(t)) return `Il y a ${(H.incidents?.ouverts() || []).length} incident(s) ouvert(s). On s'en occupe.`;
    return e[8]?.[Math.floor(Math.random() * e[8].length)] || 'Bien noté !';
  }
  H.view('messagerie', {
    title: 'Messagerie interne', icon: 'messagerie', sub: 'Atlas et les employés échangent', zone: 'Vie quotidienne',
    render(v) {
      let sel = null;
      const draw = () => {
        const s = synchroMsg(), L = EMP().map(e => { const f = s.fils[e[0]] || [], nl = f.filter(m => m.t > (s.vu[e[0]] || 0) && m.de !== 'moi').length; return [e, f, nl]; }).sort((a, b) => (b[1].at(-1)?.t || 0) - (a[1].at(-1)?.t || 0));
        sel ||= L[0]?.[0][0]; const cur = L.find(x => x[0][0] === sel); if (cur) { s.vu[sel] = Date.now(); ecrire(KMSG, s); }
        const nom = id => id === 'atlas' ? '◉ Atlas' : id === 'moi' ? 'Moi' : EMP().find(e => e[0] === id)?.[1] || id;
        v.innerHTML = tete('messagerie', '💬 Messagerie interne', 'Les conversations entre Atlas et les employés virtuels, nourries par ce qui se passe vraiment dans le hangar (incidents, pannes, réseau, prévisions). Tu peux aussi écrire à chacun.') +
          `<div class="vie-msg"><div class="vie-contacts">${L.map(([e, f, nl]) => `<button class="${e[0] === sel ? 'on' : ''}" data-c="${e[0]}" style="--c:${e[5]}"><span class="vie-av">${e[1][0]}</span><span><b>${esc(e[1])}</b><small>${esc((f.at(-1)?.txt || e[2]).slice(0, 42))}</small></span>${nl ? `<em>${nl}</em>` : ''}</button>`).join('')}</div>
            <div class="vie-fil card">${cur ? `<h3 style="color:${cur[0][5]}">${esc(cur[0][1])} <small class="hint">${esc(cur[0][2])}</small></h3><div class="vie-bulles">${cur[1].map(m => `<div class="vie-b ${m.de === 'atlas' ? 'atlas' : m.de === 'moi' ? 'moi' : 'emp'}"><small>${esc(nom(m.de))} · ${new Date(m.t).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</small>${esc(m.txt)}</div>`).join('') || '<p class="hint">Pas encore de message.</p>'}</div><form class="row" id="ms-f" style="gap:6px;margin:0"><input id="ms-t" placeholder="Écrire à ${esc(cur[0][1].split(' ')[0])}…" style="flex:1"><button class="btn primary">Envoyer</button></form>` : ''}</div></div>`;
        H.$$('[data-c]', v).forEach(b => b.onclick = () => { sel = b.dataset.c; draw(); });
        const f = H.$('#ms-f', v); if (f) f.onsubmit = e => { e.preventDefault(); const t = H.$('#ms-t', v).value.trim(); if (!t) return; const s2 = lire(KMSG, { fils: {}, vu: {} }), fil = s2.fils[sel] ||= []; fil.push({ cle: 'm' + Date.now(), t: Date.now(), de: 'moi', txt: t }); ecrire(KMSG, s2); draw(); H.journal?.earn('messager-interne'); setTimeout(() => { const s3 = lire(KMSG, { fils: {}, vu: {} }); s3.fils[sel].push({ cle: 'e' + Date.now(), t: Date.now(), de: sel, txt: reponseEmploye(cur[0], t) }); ecrire(KMSG, s3); if (location.hash === '#messagerie') draw(); }, 1100); };
        const b = H.$('.vie-bulles', v); if (b) b.scrollTop = b.scrollHeight;
      };
      draw();
    },
  });

  /* ======================= 76. AGENDA DU HANGAR ======================= */
  const KAG = 'h51-agenda';
  function entrees(an, mois) {
    const E = {}, add = (d, x) => { const k = jour(d); (E[k] ||= []).push(x); };
    const s = lire(KAG, { rdv: [] });
    s.rdv.forEach(r => add(new Date(r.date + 'T12:00'), { ic: '📍', t: `${r.heure ? r.heure + ' · ' : ''}${r.titre}`, c: '#56ccf2', perso: r.id }));
    for (let j = 1; j <= 31; j++) { const d = new Date(an, mois, j); if (d.getMonth() !== mois) break; (H.saisons?.EVENTS || []).forEach(e => { const p = new Date(an, mois, j - 1); if (e[3](d) && !e[3](p)) add(d, { ic: e[2], t: e[1], c: '#f2c230' }); }); }
    const parJour = {}; ev().forEach(e => { const d = new Date(e.t); if (d.getFullYear() === an && d.getMonth() === mois) { const k = jour(d); parJour[k] ||= { n: 0, m: 0 }; parJour[k].n++; if (e.type === 'mission' || e.type === 'badge') parJour[k].m++; } });
    Object.entries(parJour).forEach(([k, x]) => (E[k] ||= []).push({ ic: '📒', t: `${x.n} événement(s)${x.m ? `, ${x.m} succès ou mission(s)` : ''}`, c: '#8a96a3', lien: 'chronique' }));
    (H.atlasPredict?.() || []).filter(p => p.cat.includes('Maintenance') && /dans (\d+) h/.test(p.quand)).forEach(p => { const h = +p.quand.match(/dans (\d+) h/)[1]; add(Date.now() + h * 3600e3, { ic: '🔧', t: `Échéance maintenance : ${p.titre}`, c: '#f2994a', lien: 'maintenance' }); });
    try { (lire('h51-planification', { ops: [] }).ops || []).forEach(o => { if (o.date) add(new Date(o.date), { ic: '🗺️', t: `Opération : ${o.nom || o.titre}`, c: '#bb6bd9', lien: 'planification' }); }); } catch {}
    return E;
  }
  H.view('agenda', {
    title: 'Calendrier du hangar', icon: 'agenda', sub: 'Événements, missions, rendez-vous et échéances', zone: 'Vie quotidienne',
    render(v) {
      const n = new Date(); let an = n.getFullYear(), mois = n.getMonth(), sel = jour(n);
      const draw = msg => {
        const E = entrees(an, mois), prem = new Date(an, mois, 1), dec = (prem.getDay() + 6) % 7, nb = new Date(an, mois + 1, 0).getDate(), J = E[sel] || [];
        v.innerHTML = tete('agenda', '📆 Calendrier du hangar', 'Le calendrier rassemble les événements des saisons, l\'activité de chaque jour, les échéances de maintenance prévues par Atlas, les opérations planifiées et tes propres rendez-vous.') + bulle(msg) +
          `<div class="grid2"><div class="card"><div class="row" style="justify-content:space-between"><button class="btn" data-m="-1">◀</button><h3 style="margin:0">${prem.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}</h3><button class="btn" data-m="1">▶</button></div>
              <div class="vie-cal">${['L', 'M', 'M', 'J', 'V', 'S', 'D'].map(x => `<b>${x}</b>`).join('')}${'<span></span>'.repeat(dec)}${Array.from({ length: nb }, (_, i) => { const k = jour(new Date(an, mois, i + 1)), L = E[k] || []; return `<button class="${k === sel ? 'sel' : ''} ${k === jour(n) ? 'auj' : ''}" data-j="${k}"><span>${i + 1}</span><i>${L.slice(0, 3).map(x => `<u style="background:${x.c}"></u>`).join('')}</i></button>`; }).join('')}</div></div>
            <div class="card"><h3>${new Date(sel + 'T12:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}</h3><ul class="cm-fil">${J.map(x => `<li style="border-left:3px solid ${x.c};padding-left:8px">${x.ic} ${esc(x.t)} ${x.lien ? `<a href="#${x.lien}">→</a>` : ''}${x.perso ? `<button class="icon-btn" data-sup="${x.perso}">🗑️</button>` : ''}</li>`).join('') || '<li class="hint">Rien ce jour-là.</li>'}</ul>
              <h4>➕ Rendez-vous</h4><div class="row" style="gap:6px;flex-wrap:wrap"><input id="ag-t" placeholder="Titre (révision, réunion…)" style="flex:1;min-width:140px"><input type="time" id="ag-h"></div><button class="btn primary" id="ag-add" style="margin-top:6px">Ajouter le ${new Date(sel + 'T12:00').toLocaleDateString('fr-FR')}</button></div></div>`;
        H.$$('[data-m]', v).forEach(b => b.onclick = () => { mois += +b.dataset.m; if (mois < 0) { mois = 11; an--; } if (mois > 11) { mois = 0; an++; } draw(); });
        H.$$('[data-j]', v).forEach(b => b.onclick = () => { sel = b.dataset.j; draw(); });
        H.$('#ag-add', v).onclick = () => { const t = H.$('#ag-t', v).value.trim(); if (!t) return draw(['faute', 'Donne un titre au rendez-vous.']); const s = lire(KAG, { rdv: [] }); s.rdv.push({ id: 'r' + Date.now(), date: sel, heure: H.$('#ag-h', v).value, titre: t }); ecrire(KAG, s); H.journal?.log('vie', `Rendez-vous ajouté : ${t} (${sel})`); H.journal?.earn('organise'); draw(['ok', '✔ Rendez-vous ajouté.']); };
        H.$$('[data-sup]', v).forEach(b => b.onclick = () => { const s = lire(KAG, { rdv: [] }); s.rdv = s.rdv.filter(r => r.id !== b.dataset.sup); ecrire(KAG, s); draw(); });
      };
      draw();
    },
  });
  VIE.rdvDuJour = () => lire(KAG, { rdv: [] }).rdv.filter(r => r.date === jour(Date.now()));

  /* ======================= 80. SALLE DE DÉTENTE ======================= */
  let audio = null;
  function ambiance(type) {
    if (audio) { try { audio.ctx.close(); } catch {} audio = null; } if (!type) return;
    const ctx = new (window.AudioContext || window.webkitAudioContext)(), g = ctx.createGain(); g.gain.value = .12; g.connect(ctx.destination); audio = { ctx, type };
    if (type === 'pluie' || type === 'serveurs') { const n = ctx.createBufferSource(), b = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; n.buffer = b; n.loop = true; const f = ctx.createBiquadFilter(); f.type = type === 'pluie' ? 'highpass' : 'lowpass'; f.frequency.value = type === 'pluie' ? 900 : 300; n.connect(f); f.connect(g); n.start(); if (type === 'serveurs') { const o = ctx.createOscillator(); o.frequency.value = 60; const g2 = ctx.createGain(); g2.gain.value = .35; o.connect(g2); g2.connect(g); o.start(); } }
    if (type === 'lofi') { const acc = [[220, 277.2, 329.6], [196, 246.9, 293.7], [174.6, 220, 261.6], [196, 246.9, 311.1]]; let i = 0; const jouer = () => { if (!audio || audio.ctx !== ctx) return; acc[i++ % 4].forEach(fq => { const o = ctx.createOscillator(), e = ctx.createGain(); o.type = 'triangle'; o.frequency.value = fq; e.gain.setValueAtTime(0, ctx.currentTime); e.gain.linearRampToValueAtTime(.18, ctx.currentTime + .6); e.gain.linearRampToValueAtTime(0, ctx.currentTime + 3.8); o.connect(e); e.connect(g); o.start(); o.stop(ctx.currentTime + 4); }); setTimeout(jouer, 4000); }; jouer(); }
  }
  window.addEventListener('hashchange', () => { if (location.hash !== '#detente' && audio && !lire('h51-detente', {}).garder) ambiance(null); });
  const MOTS_DACTYLO = ['pare-feu', 'chiffrement', 'authentification', 'vulnérabilité', 'sauvegarde', 'hameçonnage', 'journalisation', 'segmentation', 'correctif', 'empreinte', 'certificat', 'rançongiciel', 'supervision', 'intégrité', 'confidentialité', 'disponibilité', 'mot de passe', 'double facteur', 'moindre privilège', 'réponse à incident'];
  H.view('detente', {
    title: 'Salle de détente', icon: 'detente', sub: 'Mini-jeux, musique d\'ambiance et repos', zone: 'Vie quotidienne',
    render(v) {
      const s = lire('h51-detente', { record: {}, garder: false });
      let jeu = null, tmr = [];
      let clav = null; const stop = () => { tmr.forEach(clearInterval); tmr = []; if (clav) document.removeEventListener('keydown', clav); clav = null; };
      const draw = msg => {
        stop();
        v.innerHTML = tete('detente', '🛋️ Salle de détente', 'Un coin pour souffler entre deux missions : de la musique d\'ambiance générée en direct, un exercice de respiration, un minuteur de pause et deux mini-jeux. D\'autres jeux t\'attendent à la cafétéria et dans H51 OS.') + bulle(msg) +
          `<div class="grid2"><div class="card"><h3>🎵 Ambiance sonore</h3><div class="row" style="gap:6px;flex-wrap:wrap">${[['lofi', '🎹 Accords lo-fi'], ['pluie', '🌧️ Pluie'], ['serveurs', '🖥️ Ronron des serveurs']].map(([k, n]) => `<button class="btn ${audio?.type === k ? 'primary' : ''}" data-son="${k}">${n}</button>`).join('')}<button class="btn" data-son="">🔇 Silence</button></div><label class="row" style="gap:4px;margin:8px 0 0"><input type="checkbox" id="dt-garder" ${s.garder ? 'checked' : ''}> continuer quand je quitte la salle</label>
              <h3>🫁 Respiration carrée</h3><div class="vie-resp" id="dt-resp"><i></i><span>Clique pour commencer</span></div>
              <h3>⏱️ Pause</h3><div class="row" style="gap:6px">${[5, 10, 15].map(m => `<button class="btn" data-pause="${m}">${m} min</button>`).join('')}<span id="dt-pause" class="hint" style="margin:0"></span></div></div>
            <div class="card"><h3>🎮 Mini-jeux</h3><div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn ${jeu === 'snake' ? 'primary' : ''}" data-jeu="snake">🐍 Serpent du réseau${s.record.snake ? ` · record ${s.record.snake}` : ''}</button><button class="btn ${jeu === 'dactylo' ? 'primary' : ''}" data-jeu="dactylo">⌨️ Dactylo cyber${s.record.dactylo ? ` · record ${s.record.dactylo}` : ''}</button></div><div id="dt-jeu" class="vie-jeu"><p class="hint">Choisis un jeu. Ailleurs : <a href="#cafeteria">borne d'arcade</a>, <a href="#motdujour">mot du jour</a>, <a href="#quiz">quiz</a>, démineur dans <a href="#h51os">H51 OS</a>.</p></div></div></div>`;
        H.$$('[data-son]', v).forEach(b => b.onclick = () => { ambiance(b.dataset.son || null); if (b.dataset.son) H.journal?.earn('zen'); draw(); });
        H.$('#dt-garder', v).onchange = e => { s.garder = e.target.checked; ecrire('h51-detente', s); };
        H.$('#dt-resp', v).onclick = e => { const z = e.currentTarget; if (z.classList.contains('on')) { z.classList.remove('on'); z.querySelector('span').textContent = 'Clique pour commencer'; return; } z.classList.add('on'); const P = ['Inspire', 'Retiens', 'Expire', 'Retiens']; let i = 0; const f = () => { if (!z.isConnected || !z.classList.contains('on')) return clearInterval(t); z.querySelector('span').textContent = P[i++ % 4] + '…'; }; f(); const t = setInterval(f, 4000); tmr.push(t); H.journal?.earn('zen'); };
        H.$$('[data-pause]', v).forEach(b => b.onclick = () => { const fin = Date.now() + b.dataset.pause * 60000, el = H.$('#dt-pause', v); const t = setInterval(() => { if (!el.isConnected) return clearInterval(t); const r = Math.max(0, fin - Date.now()); el.textContent = `${Math.floor(r / 60000)}:${String(Math.floor(r / 1000) % 60).padStart(2, '0')}`; if (!r) { clearInterval(t); H.toast?.('⏱️ Fin de la pause, au travail !'); H.interphone?.annoncer?.('Fin de la pause.'); } }, 500); tmr.push(t); });
        H.$$('[data-jeu]', v).forEach(b => b.onclick = () => { jeu = b.dataset.jeu; draw(); });
        const zone = H.$('#dt-jeu', v);
        if (jeu === 'snake') {
          zone.innerHTML = `<canvas id="dt-c" width="300" height="300"></canvas><p class="hint">Flèches ou boutons. Mange les paquets 📦, évite les murs et ta propre file. <span id="dt-sc">0</span></p><div class="vie-pad"><button data-d="0,-1">▲</button><button data-d="-1,0">◀</button><button data-d="1,0">▶</button><button data-d="0,1">▼</button></div>`;
          const cv = H.$('#dt-c', zone), x = cv.getContext('2d'), N = 15; let S = [[7, 7]], d = [1, 0], f = [3, 3], sc = 0, fin = false;
          const dir = (a, b) => { if (a !== -d[0] || b !== -d[1]) d = [a, b]; };
          clav = e => { const m = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key]; if (m && location.hash === '#detente' && cv.isConnected) { e.preventDefault(); dir(...m); } }; document.addEventListener('keydown', clav);
          H.$$('[data-d]', zone).forEach(b => b.onclick = () => dir(...b.dataset.d.split(',').map(Number)));
          const t = setInterval(() => {
            if (fin || !cv.isConnected) return clearInterval(t);
            const h = [S[0][0] + d[0], S[0][1] + d[1]];
            if (h[0] < 0 || h[1] < 0 || h[0] >= N || h[1] >= N || S.some(p => p[0] === h[0] && p[1] === h[1])) { fin = true; if (sc > (s.record.snake || 0)) { s.record.snake = sc; ecrire('h51-detente', s); } if (sc >= 10) gagner('snake10', 10); H.journal?.log('vie', `Serpent du réseau : ${sc} paquets`); H.$('#dt-sc', zone).textContent = `Fin : ${sc} paquets. Clique sur le jeu pour rejouer.`; return; }
            S.unshift(h); if (h[0] === f[0] && h[1] === f[1]) { sc++; H.$('#dt-sc', zone).textContent = sc; do f = [Math.floor(Math.random() * N), Math.floor(Math.random() * N)]; while (S.some(p => p[0] === f[0] && p[1] === f[1])); } else S.pop();
            x.fillStyle = '#0d1218'; x.fillRect(0, 0, 300, 300); x.font = '16px sans-serif'; x.fillText('📦', f[0] * 20 + 1, f[1] * 20 + 16);
            S.forEach((p, i) => { x.fillStyle = i ? '#2bb3a3' : '#6fcf7f'; x.fillRect(p[0] * 20 + 1, p[1] * 20 + 1, 18, 18); });
          }, 140); tmr.push(t);
        }
        if (jeu === 'dactylo') {
          let sc = 0, mot = '', fin = Date.now() + 45000;
          zone.innerHTML = `<div class="vie-dactylo"><div id="dt-mot"></div><input id="dt-in" autocomplete="off" spellcheck="false" placeholder="tape le mot puis Entrée"><p><span id="dt-t">45</span> s · <b id="dt-s">0</b> mot(s)</p></div>`;
          const nouv = () => { mot = MOTS_DACTYLO[Math.floor(Math.random() * MOTS_DACTYLO.length)]; H.$('#dt-mot', zone).textContent = mot; };
          nouv(); const inp = H.$('#dt-in', zone); inp.focus();
          inp.onkeydown = e => { if (e.key !== 'Enter') return; if (inp.value.trim().toLowerCase() === mot) { sc++; H.$('#dt-s', zone).textContent = sc; } inp.value = ''; nouv(); };
          const t = setInterval(() => { const r = Math.max(0, Math.ceil((fin - Date.now()) / 1000)), el = H.$('#dt-t', zone); if (!el) return clearInterval(t); el.textContent = r; if (!r) { clearInterval(t); inp.disabled = true; if (sc > (s.record.dactylo || 0)) { s.record.dactylo = sc; ecrire('h51-detente', s); } if (sc >= 12) gagner('dactylo12', 10); H.journal?.log('vie', `Dactylo cyber : ${sc} mots en 45 s`); H.$('#dt-mot', zone).textContent = `Terminé : ${sc} mots !`; } }, 250); tmr.push(t);
        }
      };
      draw();
    },
  });

  /* ======================= 81. PHOTOMATON ======================= */
  const KPH = 'h51-photomaton';
  const FILTRES = { aucun: ['Naturel', 'none'], sepia: ['Sépia', 'sepia(.85)'], nb: ['Noir et blanc', 'grayscale(1) contrast(1.15)'], neon: ['Néon', 'saturate(1.8) hue-rotate(-25deg) contrast(1.1)'], nuit: ['Vision nocturne', 'grayscale(1) sepia(1) hue-rotate(70deg) saturate(3) brightness(.9)'], froid: ['Givre', 'hue-rotate(160deg) saturate(.7) brightness(1.1)'] };
  const CADRES = { aucun: 'Sans cadre', polaroid: 'Polaroïd', hazard: 'Rubalise jaune et noire', ecran: 'Écran de contrôle' };
  async function scene(nom) {
    let el = null;
    if (nom === 'facade') el = document.querySelector('.facade');
    if (!el) { const tmp = document.createElement('div'); tmp.style.cssText = 'position:fixed;left:-9999px;top:0;width:1200px'; tmp.innerHTML = H.facade?.() || ''; document.body.appendChild(tmp); el = tmp.querySelector('.facade') || tmp.querySelector('svg'); setTimeout(() => tmp.remove(), 2000); }
    if (!el) throw new Error('Scène indisponible');
    const c = el.cloneNode(true); c.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); c.setAttribute('width', 1200); c.setAttribute('height', 230);
    const img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(c)); await img.decode(); return img;
  }
  H.view('photomaton', {
    title: 'Photomaton du hangar', icon: 'photomaton', sub: 'Captures de ton univers et galerie', zone: 'Vie quotidienne',
    render(v) {
      const s = lire(KPH, { photos: [], filtre: 'aucun', cadre: 'polaroid', legende: '', sticker: '' });
      const draw = msg => {
        v.innerHTML = tete('photomaton', '📸 Photomaton du hangar', 'Prends une photo du hangar tel qu\'il est maintenant (heure, météo, saison, décorations), choisis un filtre, un cadre, une légende et un autocollant, puis range-la dans ta galerie. Pour une carte postale classique, il y a aussi le bouton du hall.') + bulle(msg) +
          `<div class="grid2"><div class="card"><h3>🎛️ Réglages</h3><label class="pro-f"><span>Filtre</span><select id="ph-f">${Object.entries(FILTRES).map(([k, [n]]) => `<option value="${k}" ${s.filtre === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label><label class="pro-f"><span>Cadre</span><select id="ph-c">${Object.entries(CADRES).map(([k, n]) => `<option value="${k}" ${s.cadre === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label><label class="pro-f"><span>Légende</span><input id="ph-l" maxlength="60" value="${esc(s.legende)}" placeholder="ex. Premier soir de neige"></label><div class="vie-deco-choix">${['', '😎', '🛸', '🎄', '🔐', '🐈', '🚀', '❤️'].map(x => `<button class="${s.sticker === x ? 'on' : ''}" data-st="${x}">${x || '∅'}</button>`).join('')}</div><button class="btn primary" id="ph-go">📸 Clic-clac !</button></div>
            <div class="card"><h3>🖼️ Dernière photo</h3><div class="vie-photo">${s.photos[0] ? `<img src="${s.photos[0].src}" alt="Dernière photo du hangar">` : '<p class="hint">Pas encore de photo.</p>'}</div></div></div>
          <div class="card"><h3>📚 Galerie (${s.photos.length}/12)</h3><div class="vie-galerie">${s.photos.map((p, i) => `<figure><img src="${p.src}" alt="${esc(p.legende || 'photo du hangar')}"><figcaption>${esc(p.legende || new Date(p.t).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' }))}</figcaption><div><button class="icon-btn" data-dl="${i}">⬇</button><button class="icon-btn" data-sup="${i}">🗑️</button></div></figure>`).join('') || '<p class="hint">La galerie est vide.</p>'}</div></div>`;
        const maj = () => { s.filtre = H.$('#ph-f', v).value; s.cadre = H.$('#ph-c', v).value; s.legende = H.$('#ph-l', v).value; ecrire(KPH, s); };
        ['#ph-f', '#ph-c', '#ph-l'].forEach(q => H.$(q, v).onchange = maj);
        H.$$('[data-st]', v).forEach(b => b.onclick = () => { s.sticker = b.dataset.st; ecrire(KPH, s); draw(); });
        H.$('#ph-go', v).onclick = async () => {
          maj(); let img; try { img = await scene('facade'); } catch { return draw(['faute', 'Impossible de photographier la scène sur ce navigateur.']); }
          const W = 960, Hh = 184, m = s.cadre === 'polaroid' ? 30 : s.cadre === 'aucun' ? 0 : 22, bas = s.cadre === 'polaroid' ? 90 : s.legende ? 50 : 0, cv = document.createElement('canvas'); cv.width = W + m * 2; cv.height = Hh + m * 2 + bas; const x = cv.getContext('2d');
          x.fillStyle = s.cadre === 'ecran' ? '#0b1117' : s.cadre === 'polaroid' ? '#fbf8f0' : '#15181c'; x.fillRect(0, 0, cv.width, cv.height);
          if (s.cadre === 'hazard') for (let i = -cv.height; i < cv.width; i += 28) { x.fillStyle = '#f2c230'; x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 14, 0); x.lineTo(i + 14 + cv.height, cv.height); x.lineTo(i + cv.height, cv.height); x.fill(); }
          x.filter = FILTRES[s.filtre][1]; x.drawImage(img, m, m, W, Hh); x.filter = 'none';
          if (s.cadre === 'ecran') { x.strokeStyle = '#2bb3a3'; x.lineWidth = 3; x.strokeRect(m - 4, m - 4, W + 8, Hh + 8); x.fillStyle = '#2bb3a3'; x.font = '14px monospace'; x.fillText(`REC ● ${new Date().toLocaleString('fr-FR')}`, m + 8, m + 20); }
          if (s.sticker) { x.font = '64px serif'; x.fillText(s.sticker, m + W - 80, m + Hh - 16); }
          x.fillStyle = s.cadre === 'polaroid' ? '#2b2b2b' : '#e6edf3'; x.font = s.cadre === 'polaroid' ? '30px "Segoe Print", "Comic Sans MS", cursive' : '20px system-ui'; x.textAlign = 'center';
          if (s.legende || s.cadre === 'polaroid') x.fillText(s.legende || `Hangar 51 · ${new Date().toLocaleDateString('fr-FR')}`, cv.width / 2, Hh + m * 2 + (s.cadre === 'polaroid' ? 50 : 32));
          const src = cv.toDataURL('image/jpeg', .72);
          s.photos.unshift({ t: Date.now(), src, legende: s.legende }); s.photos = s.photos.slice(0, 12);
          while (!ecrire(KPH, s) && s.photos.length > 1) s.photos.pop();
          H.journal?.log('vie', 'Photomaton : nouvelle photo du hangar'); H.journal?.earn('photomaton'); draw(['ok', '📸 Photo rangée dans la galerie.']);
        };
        H.$$('[data-dl]', v).forEach(b => b.onclick = () => { const a = document.createElement('a'); a.href = s.photos[+b.dataset.dl].src; a.download = `hangar-51-photo-${+b.dataset.dl + 1}.jpg`; a.click(); });
        H.$$('[data-sup]', v).forEach(b => b.onclick = () => { s.photos.splice(+b.dataset.sup, 1); ecrire(KPH, s); draw(); });
      };
      draw();
    },
  });

  /* ======================= 83. LIVRE D'OR ======================= */
  const KLO = 'h51-livre-or';
  H.view('livre-or', {
    title: 'Livre d\'or', icon: 'livre-or', sub: 'Les visiteurs laissent un message', zone: 'Vie quotidienne',
    render(v) {
      const s = lire(KLO, { pages: [] });
      const draw = msg => {
        v.innerHTML = tete('livre-or', '📖 Livre d\'or', 'Posé sur un pupitre à l\'entrée : chaque visiteur de ce hangar (toi, un ami à qui tu le montres, un camarade de promo) peut y laisser un mot et une note. Le livre reste sur cet appareil ; pour les messages partagés avec tout le monde, il y a le Foyer.') + bulle(msg) +
          `<div class="grid2"><div class="card vie-plume"><h3>✒️ Signer le livre</h3><label class="pro-f"><span>Nom ou pseudo</span><input id="lo-n" maxlength="30"></label><label class="pro-f"><span>Message</span><textarea id="lo-m" rows="4" maxlength="400"></textarea></label><div class="row" style="gap:6px;flex-wrap:wrap"><span>Note :</span>${[1, 2, 3, 4, 5].map(n => `<label class="row" style="gap:2px;margin:0"><input type="radio" name="lo-e" value="${n}" ${n === 5 ? 'checked' : ''}>${'⭐'.repeat(n)}</label>`).join('')}</div><button class="btn primary" id="lo-go">Signer</button>
              <p class="hint"><a href="#foyer">Le Foyer →</a> · <a href="#" id="lo-exp">⬇ Exporter le livre</a> · <label style="display:inline;cursor:pointer;color:var(--accent)">⬆ Fusionner un livre exporté<input type="file" id="lo-imp" accept=".json" hidden></label></p></div>
            <div class="card"><h3>📊 ${s.pages.length} signature(s)</h3>${s.pages.length ? `<p>Note moyenne : <b>${(s.pages.reduce((a, p) => a + p.etoiles, 0) / s.pages.length).toFixed(1)} / 5</b></p>` : ''}</div></div>
          <div class="vie-livre">${s.pages.map((p, i) => `<div class="vie-page"><p>« ${esc(p.msg)} »</p><b>— ${esc(p.nom)}</b><small>${'⭐'.repeat(p.etoiles)} · ${new Date(p.t).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</small><button class="icon-btn" data-sup="${i}" title="Retirer">✕</button></div>`).join('') || '<p class="hint">Personne n\'a encore signé. Sois le premier !</p>'}</div>`;
        H.$('#lo-go', v).onclick = () => { const nom = H.$('#lo-n', v).value.trim(), m = H.$('#lo-m', v).value.trim(); if (!nom || !m) return draw(['faute', 'Il faut un nom et un message.']); s.pages.unshift({ t: Date.now(), nom, msg: m, etoiles: +(H.$('[name=lo-e]:checked', v)?.value || 5) }); ecrire(KLO, s); H.journal?.log('vie', `Livre d'or signé par ${nom}`); H.journal?.earn('livre-or'); draw(['ok', '✔ Merci pour ce mot !']); };
        H.$$('[data-sup]', v).forEach(b => b.onclick = () => { if (!confirm('Retirer cette signature ?')) return; s.pages.splice(+b.dataset.sup, 1); ecrire(KLO, s); draw(); });
        H.$('#lo-exp', v).onclick = e => { e.preventDefault(); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(s.pages, null, 2)], { type: 'application/json' })); a.download = 'livre-d-or-hangar-51.json'; a.click(); };
        H.$('#lo-imp', v).onchange = async e => { try { const L = JSON.parse(await e.target.files[0].text()); if (!Array.isArray(L)) throw 0; const k = new Set(s.pages.map(p => p.t + p.nom)); let n = 0; L.forEach(p => { if (p && p.nom && p.msg && !k.has(p.t + p.nom)) { s.pages.push({ t: +p.t || Date.now(), nom: String(p.nom).slice(0, 30), msg: String(p.msg).slice(0, 400), etoiles: Math.max(1, Math.min(5, +p.etoiles || 5)) }); n++; } }); s.pages.sort((a, b) => b.t - a.t); ecrire(KLO, s); draw(['ok', `✔ ${n} signature(s) ajoutée(s).`]); } catch { draw(['faute', 'Fichier non reconnu.']); } };
      };
      draw();
    },
  });

  /* ======================= 84. CENTRE DE COURRIER ======================= */
  const KCO = 'h51-courrier-centre';
  function courriers() {
    const s = lire(KCO, { lus: {}, recus: {} }), L = [], j = jour(Date.now());
    (H.maintenance?.pannes() || []).forEach(m => L.push({ id: `int-${m[0]}-${j}`, type: 'intervention', de: 'Karim (maintenance)', titre: `Demande d'intervention : ${m[2]}`, txt: `${m[5]} Merci de passer à la salle de maintenance.`, lien: 'maintenance', fait: () => !H.maintenance.enPanne(m[0]) }));
    (H.incidents?.ouverts() || []).slice(0, 4).forEach(i => L.push({ id: `inc-${i.num}`, type: 'intervention', de: 'Centre des incidents', titre: `${i.num} vous est signalé`, txt: `${i.titre} (priorité ${i.prio}).`, lien: i.lieu || 'incidents', fait: () => !(H.incidents.ouverts() || []).some(x => x.num === i.num) }));
    const ri = H.reseau?.incident(); if (ri) L.push({ id: `res-${ri.t0}`, type: 'intervention', de: 'Inès (SOC)', titre: 'Intervention réseau demandée', txt: `${ri.nom} : peux-tu contenir l'incident ?`, lien: 'reseau-hangar', fait: () => !H.reseau.incident() });
    const sem = Math.floor(Date.now() / (7 * 864e5)); L.push({ id: `prime-${sem}`, type: 'recompense', de: 'Agnès (direction financière)', titre: 'Prime de la semaine', txt: 'Merci pour ton travail au hangar. Une prime t\'attend.', gain: 20 });
    const nb = Object.keys(H.journal?.data?.badges || {}).length; [10, 25, 50, 100, 150].filter(x => nb >= x).forEach(x => L.push({ id: `palier-${x}`, type: 'recompense', de: 'Atlas', titre: `Félicitations : ${x} succès !`, txt: `Tu as franchi le cap des ${x} succès. Voici une récompense.`, gain: x >= 100 ? 50 : 25 }));
    const r = VIE.rdvDuJour(); r.forEach(x => L.push({ id: `rdv-${x.id}`, type: 'message', de: 'Calendrier du hangar', titre: `Rappel : ${x.titre}`, txt: `Aujourd'hui${x.heure ? ' à ' + x.heure : ''}.`, lien: 'agenda' }));
    L.push({ id: `lettre-${j}`, type: 'message', de: 'La boîte aux lettres', titre: 'La lettre du jour est arrivée', txt: 'Un habitant du hangar t\'a écrit.', lien: 'boiteauxlettres' });
    return L.map(c => ({ ...c, lu: !!s.lus[c.id], recu: !!s.recus[c.id], ok: c.fait ? c.fait() : null }));
  }
  VIE.courrierNonLu = () => courriers().filter(c => !c.lu).length;
  H.view('centre-courrier', {
    title: 'Centre de courrier', icon: 'centre-courrier', sub: 'Messages, demandes d\'intervention et récompenses', zone: 'Vie quotidienne',
    render(v) {
      let filtre = '';
      const draw = msg => {
        const s = lire(KCO, { lus: {}, recus: {} }), L = courriers().filter(c => !filtre || c.type === filtre), T = { message: '✉️ Message', intervention: '🛠️ Intervention', recompense: '🎁 Récompense' };
        v.innerHTML = tete('centre-courrier', '📬 Centre de courrier', 'Tout ce qui t\'est adressé arrive ici : messages, demandes d\'intervention (pannes, incidents, réseau) qui se ferment quand le problème est réglé, et récompenses à réclamer. La lettre du jour de la boîte aux lettres y est signalée aussi.') + bulle(msg) +
          `<div class="card row" style="gap:6px;flex-wrap:wrap">${[['', 'Tout'], ...Object.entries(T)].map(([k, n]) => `<button class="btn ${filtre === k ? 'primary' : ''}" data-f="${k}">${n}</button>`).join('')}<span class="hint" style="margin:0">${courriers().filter(c => !c.lu).length} non lu(s)</span></div>
          <div class="vie-courrier">${L.map(c => `<div class="vie-lettre ${c.lu ? 'lu' : ''} ${c.type}" data-l="${c.id}"><div><small>${T[c.type]} · de ${esc(c.de)}</small><b>${esc(c.titre)}</b><p>${esc(c.txt)}</p></div><div class="vie-lettre-act">${c.type === 'intervention' ? (c.ok ? '<span class="tag" style="background:#6fcf7f33;color:#6fcf7f">✔ réglé</span>' : `<a class="btn" href="#${c.lien}">Intervenir →</a>`) : c.type === 'recompense' ? (c.recu ? '<span class="tag">✔ reçue</span>' : `<button class="btn primary" data-rec="${c.id}">🎁 ${c.gain} €</button>`) : c.lien ? `<a class="btn" href="#${c.lien}">Ouvrir →</a>` : ''}</div></div>`).join('') || '<p class="hint">Aucun courrier.</p>'}</div>`;
        H.$$('[data-f]', v).forEach(b => b.onclick = () => { filtre = b.dataset.f; draw(); });
        H.$$('[data-l]', v).forEach(x => x.onclick = e => { s.lus[x.dataset.l] = 1; ecrire(KCO, s); if (!e.target.closest('a,button')) draw(); });
        H.$$('[data-rec]', v).forEach(b => b.onclick = e => { e.stopPropagation(); const c = courriers().find(x => x.id === b.dataset.rec); s.recus[c.id] = 1; s.lus[c.id] = 1; ecrire(KCO, s); gagner('courrier-' + c.id, c.gain); H.journal?.log('vie', `Courrier : récompense « ${c.titre} » reçue`); H.journal?.earn('facteur-h51'); draw(['ok', `🎁 +${c.gain} €`]); });
      };
      draw();
    },
  });

  /* ======================= 85. CHRONIQUE DU HANGAR ======================= */
  const IMPORTANTS = ['badge', 'mission', 'reseau', 'incident', 'saison', 'installation', 'h51os', 'pro', 'panne', 'reparation', 'vie', 'securite', 'directeur', 'atlas'];
  function phraseDe(e) {
    const t = e.text || '';
    if (e.type === 'badge') return `un nouveau succès est venu s'ajouter à la collection (${t.replace(/^Succès débloqué : /, '')})`;
    if (e.type === 'mission') return `une enquête s'est conclue : ${t.toLowerCase()}`;
    if (e.type === 'incident') return `la supervision a sonné l'alerte (${t.replace(/^Incident ouvert : /, '').toLowerCase()})`;
    if (e.type === 'reseau') return /maîtrisé/.test(t) ? `l'équipe a repris la main sur le réseau (${t.replace(/^Réseau : /, '')})` : `le réseau a connu des remous (${t.replace(/^Réseau : /, '')})`;
    return t.charAt(0).toLowerCase() + t.slice(1);
  }
  function chronique(d) {
    const E = ev().filter(e => jour(e.t) === d), I = E.filter(e => IMPORTANTS.includes(e.type)), V = E.filter(e => e.type === 'visite');
    if (!E.length) return null;
    const date = new Date(d + 'T12:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    const meteo = lire(KM, { L: [] }).L.filter(x => jour(x.t) === d), mm = meteo.length ? MET_IC[meteo[Math.floor(meteo.length / 2)].m] : null;
    const titre = I.some(e => e.type === 'incident' || /Incident/.test(e.text)) ? 'Journée agitée au hangar' : I.filter(e => e.type === 'badge').length >= 3 ? 'Une pluie de succès' : V.length >= 10 ? 'Grand tour du propriétaire' : 'Une journée au Hangar 51';
    const par = [];
    par.push(`${date.charAt(0).toUpperCase() + date.slice(1)}${mm ? `, ${({ degage: 'sous un ciel dégagé', nuageux: 'sous un ciel nuageux', pluie: 'sous la pluie', brouillard: 'dans le brouillard', neige: 'sous la neige', orage: 'sous l\'orage' })[meteo[Math.floor(meteo.length / 2)].m] || 'sous un ciel changeant'} ${mm[0]}` : ''}. ${V.length ? `${new Set(V.map(e => e.room)).size} lieu(x) ont reçu ta visite` : 'Le hangar était calme'}, pour ${E.length} événement(s) consigné(s) au journal.`);
    const vus = new Set(); I.slice().reverse().forEach(e => { const p = phraseDe(e); if (!vus.has(p) && vus.size < 8) { vus.add(p); } });
    const L = [...vus]; if (L.length) par.push(`Au fil de la journée, ${L.slice(0, -1).join(' ; ')}${L.length > 1 ? ' ; enfin, ' : ''}${L.at(-1)}.`);
    const b = E.filter(e => e.type === 'badge').length; if (b) par.push(`Bilan : ${b} succès débloqué${b > 1 ? 's' : ''}.`);
    return { d, date, titre, par, n: E.length };
  }
  H.view('chronique', {
    title: 'Chronique du hangar', icon: 'chronique', sub: 'Le journal automatique de ton installation', zone: 'Vie quotidienne',
    render(v) {
      const jours = [...new Set(ev().map(e => jour(e.t)))].sort().reverse();
      let page = 0;
      const draw = () => {
        const C2 = jours.slice(page * 5, page * 5 + 5).map(chronique).filter(Boolean);
        v.innerHTML = tete('chronique', '📰 Chronique du hangar', 'Chaque jour, Atlas rédige une chronique à partir du journal de bord : les visites, les incidents, les missions, les succès, la météo. Une gazette automatique de ton installation, à relire ou à télécharger.') +
          `<div class="card row" style="gap:6px;flex-wrap:wrap"><button class="btn" id="ch-prec" ${page ? '' : 'disabled'}>◀ Plus récent</button><button class="btn" id="ch-suiv" ${(page + 1) * 5 < jours.length ? '' : 'disabled'}>Plus ancien ▶</button><button class="btn" id="ch-dl">⬇ Télécharger la chronique</button><span class="hint" style="margin:0">${jours.length} jour(s) raconté(s)</span></div>
          <div class="vie-gazette">${C2.map(c => `<article><header><small>LA GAZETTE DU HANGAR 51 · ${esc(c.date)}</small><h2>${esc(c.titre)}</h2></header>${c.par.map(p => `<p>${esc(p)}</p>`).join('')}</article>`).join('') || '<p class="hint">Le journal est encore vide : explore le hangar et reviens demain.</p>'}</div>`;
        H.$('#ch-prec', v).onclick = () => { page--; draw(); }; H.$('#ch-suiv', v).onclick = () => { page++; draw(); };
        H.$('#ch-dl', v).onclick = () => { const md = '# La Gazette du Hangar 51\n\n' + jours.map(chronique).filter(Boolean).map(c => `## ${c.titre}\n\n*${c.date}*\n\n${c.par.join('\n\n')}\n`).join('\n'); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([md], { type: 'text/markdown' })); a.download = 'chronique-hangar-51.md'; a.click(); H.journal?.earn('lecteur-gazette'); };
      };
      draw(); H.journal?.earn('lecteur-gazette');
    },
  });
})();
