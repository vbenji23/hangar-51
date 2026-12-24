// Visite guidée du hall et mini-carte des zones
(() => {
  const KEY = 'h51-visite';
  const ETAPES = [
    ['.facade', '🛬 Bienvenue au Hangar 51', 'Voici l\'extérieur : la piste, la tour de contrôle et le parking. Le ciel suit l\'heure et la météo. Clique sur la tour, la porte, le garde ou la station météo pour voir ce qui se passe.'],
    ['.pa', '📢 Le haut-parleur', 'Il est relié à l\'horloge : il annonce les heures, les livraisons, les pannes et les alertes. À droite, il affiche le moment de la journée.'],
    ['.wing-nord', '🧪 Les ailes du hangar', 'Le hangar compte 24 salles, réparties en ailes. Chacune est une vraie boîte à outils : crypto, forensic, réseau, web, OSINT, SOC… Clique sur une salle pour l\'ouvrir.'],
    ['.qg', '🎖️ Le Quartier général', 'Ton journal de bord, les missions, les quêtes de la semaine, tes trophées, ton badge d\'employé et la Régie pour les réglages. Le bureau du directeur s\'ouvre au grade Expert.'],
    ['.quai-zone', '📦 Le quai de chargement', 'Toutes les 30 minutes, un camion livre un colis par salle. Ouvre-les et livre-les, mais signale au SOC les colis piégés ! Le Foyer, juste à côté, est le mur de messages de tous les visiteurs.'],
    ['.annexes', '☕ Les annexes', 'Le toit et son héliport, le garage des véhicules, la cafétéria et sa borne d\'arcade, et l\'atelier où tu assembles des montages électroniques.'],
    ['.soussol', '⚡ Le sous-sol', 'Data center, groupe électrogène et archives. Toutes les deux heures, une panne s\'y déclare : à toi de la réparer.'],
    ['.labos', '🧬 Les laboratoires avancés', 'Threat Intelligence, analyse de malware et enquêtes réseau sur des captures PCAP : les outils des analystes.'],
    ['.restreinte', '🚧 La zone restreinte', 'Le centre de commandement et sa carte de tout le hangar, les caméras, l\'interphone, l\'ascenseur, le terminal central, la maintenance, le cœur informatique, un laboratoire abandonné depuis 1989 et un bunker fermé par un code secret.'],
    ['.gestion', '🏗️ Infrastructure et gestion', 'Supervision, serveurs, refroidissement, énergie, entrepôt, accès, briefing, incidents, planification, personnel, projets et budget : tout ce qu\'il faut pour piloter le hangar.'],
    ['.cabinet', '💼 Le cabinet pro', 'Les outils du métier : CV, rapport de pentest, CVE et CVSS, règles YARA et Sigma, MITRE ATT&CK, logs, preuves, PCA/PRA, conformité, diagrammes réseau, coffre de mots de passe, comparateur de configurations, procédures et portfolio.'],
    ['.speciales', '🛰️ Les installations spéciales', 'Commandement naval, station satellite, coffre-fort numérique, laboratoire robotique, centre de renseignement et centre de secours.'],
    ['.atlasint', '◉ Atlas Intelligence', 'Les systèmes intelligents d\'Atlas : radar des événements, prédictions, traduction, commande vocale, mémoire, laboratoire de modèles IA, agents spécialisés et pilote automatique.'],
    ['.vie', '🏡 La vie quotidienne', 'Calendrier, messagerie entre Atlas et les employés, annonces, courrier, journal météo, salle de détente, photomaton, atelier de personnalisation, livre d\'or et la chronique du hangar.'],
    ['.progression', '🏆 La progression', 'Défis du jour et de la semaine, passe de saison, arbre technologique, certifications, collection de logiciels, Hall of Fame, records, grades secrets et mode expert.'],
    ['.vivant', '🌐 Le hangar vivant', 'Le monde connecté (les événements se propagent d\'une installation à l\'autre), l\'écosystème autonome (employés, machines et Atlas vivent leur vie) et le multivers cyber (six univers de simulation).'],
    ['.techniques', '🏭 Les bâtiments techniques', 'Sous-station électrique, traitement des eaux, ventilation, centrale de secours, quai, centre de recyclage, tunnel technique, centre anti-incendie, station des ascenseurs et garage.'],
    ['.sciences', '🔬 Les installations scientifiques', 'Physique quantique, calcul, nanotechnologie, microscopie, climat, robotique médicale, matériaux, biotechnologie, énergie et observatoire.'],
    ['.secu', '🛡️ Les installations de sécurité', 'Biométrie, badges, périmètre, contrôle d\'accès réseau, visiteurs, alarmes, incidents physiques, confinement, vérification du matériel et protection des données.'],
    ['.infoav', '🖥️ L\'informatique avancée', 'Virtualisation, ferme GPU, bandes magnétiques, sauvegarde hors ligne, réplication, conteneurs, systèmes embarqués, tests de compatibilité, compilation et systèmes distribués.'],
    ['.jeux', '🕹️ La salle de jeux cyber', 'Terminal Challenge, Code Breaker, Escape Room, Packet Defender, Memory Forensics et le duel contre Atlas.'],
    ['.explo', '🗺️ L\'exploration du hangar', 'La carte du monde, l\'arbre de compétences, le musée, les passages cachés, le cycle de vie et le jumeau numérique.'],
    ['.comms', '📡 Les installations de communication', 'Radio longue portée, communications chiffrées, satellite, antennes, studio, traduction, télécoms, réception des signaux, urgence et messagerie.'],
    ['.forma', '🎓 Les installations de formation', 'Amphithéâtre, examen, formation des analystes, simulation d\'entreprise, certification, réseau, Linux, code, conférences et évaluation des compétences.'],
    ['.logi', '📦 Les installations logistiques', 'Inventaire, réparation électronique, stockage, commandes, dépôt de matériel, fabrication de circuits, calibrage, contrôle qualité, transport interne et drones.'],
    ['.myst', '🕯️ Les installations secrètes', 'Huit salles mystérieuses cachent chacune un fragment. Réunis-les pour ouvrir le niveau inaccessible… et l\'installation numéro 0.'],
    ['.confort', '🛋️ Vie et confort', 'Restaurant, cafétéria automatisée, salle de repos, infirmerie, vestiaires, sport, bibliothèque, coworking, jardin intérieur et dortoir.'],
    ['.futur', '🚀 Les installations futuristes', 'Hologramme, réalité augmentée, ville numérique, gestion des IA, jumeaux numériques, simulation temporelle, robots, surveillance orbitale, calcul Atlas et noyau central.'],
    ['.aero', '✈️ L\'aile aérospatiale', 'Hangar aéronautique, atelier spatial, station orbitale, simulateur de vol, tour de contrôle, météo, propulsion, navigation, cartographie orbitale et contrôle des missions.'],
    ['.strat', '🎖️ Stratégie et commandement', 'Salle de stratégie, bunker de commandement, renseignement, cartes tactiques, coordination, PC mobile, préparation des missions, ressources, débriefing et simulation géopolitique.'],
    ['.mega', '🌌 Les méga-installations', 'Réacteur à fusion, chambre du cerveau d\'Atlas, base sous-marine, centre orbital, laboratoire cryogénique et gare souterraine.'],
    ['.immersif', '🥽 Les installations immersives', 'Salle holographique 360°, simulateur VR, planétarium, table de commandement, musée du futur et ascenseur mystérieux.'],
    ['.cyberlabs', '🧪 Les nouveaux laboratoires cyber', 'Malware Museum, Forensics, SOC Command, Network Observatory, Blockchain, AI Security, Cloud Arena et Digital Identity.'],
    ['.terr', '🌍 Territoires étendus', 'Cyber City, Bunker Alpha, World Control, Robot Factory, Deep Ocean Lab et Spaceport 51.'],
    ['.evts', '🚨 Événements spéciaux', 'Code Red, Blackout Protocol, Unknown Transmission et Ghost in Atlas : des événements qui touchent tout le hangar.'],
    ['.ident', '🪪 Identité du hangar', 'La bourse interne, l\'annuaire du personnel, la réputation, la guerre des départements, le classement global, le musée des technologies, la chaîne HNN, ton passeport, les succès secrets et le hangar vivant.'],
    ['.cmd51', '🎖️ Commandement des opérations', 'COMMANDER 51 supervise tout ; on y briefe, planifie, autorise et rejoue les opérations, on s\'entraîne aux crises, et la direction décide de l\'avenir du hangar.'],
    ['.avtech', '🔮 Technologies avancées', 'Un système d\'exploitation holographique, un portail de simulations, des exosquelettes, des IA, des chimères, une interface neuronale, des matériaux, de la lumière, des capsules temporelles et le registre des inventions.'],
    ['.dpx', '🗄️ Départements spéciaux', 'Phénomènes inexpliqués, anomalies, diplomatie, comportements, affaires internes, prospective, équipements rares, archives noires et contrôle des projets.'],
    ['.genq', '🔦 Grandes enquêtes', 'Une affaire de 1994 à rouvrir, une porte introuvable, un projet caché dans d\'autres salles et l\'histoire de la fondation du hangar.'],
    ['.ecoadm', '🏦 Économie et administration', 'La trésorerie de l\'organisation, la recherche, les achats, les contrats, les budgets, les assurances, les licences, l\'entretien et le rapport annuel d\'Atlas.'],
    ['.recits', '📖 Grands récits', 'Quatre histoires en chapitres : un ancien programme qui se réveille, un étage inconnu, un opérateur mystérieux et un secteur devenu silencieux.'],
    ['.anomal', '🌀 Anomalies', 'Des salles où la réalité déraille : un couloir infini, une pièce sans gravité, trois époques mélangées, des objets impossibles, un hangar miroir, une pièce qui se souvient, des univers générés et des murs qui bougent.'],
    ['.intel', '🧠 Intelligences', 'Ombre, la deuxième IA qui conteste Atlas, le tribunal des IA, les rêves d\'Atlas, les jumeaux numériques, ses nouvelles capacités, une voix inconnue, des fragments de mémoire, des expériences sur tes hypothèses, et quatre machines de création : univers, matière, portails et réalité.'],
    ['.mvivant', '💓 Monde vivant', 'Le hangar respire : un pouls qui change avec les incidents, une ville où les employés vivent leur soirée, une société secrète, un visiteur invisible, des départements qui dépendent les uns des autres et des anomalies qui n\'arrivent que si tu ne regardes pas.'],
    ['.epreuves', '🗝️ Épreuves', 'Quatre épreuves où il faut comprendre plutôt qu\'obéir : un test aux règles changeantes, des artefacts cachés, un labyrinthe neuf à chaque visite et la langue d\'une civilisation numérique.'],
    ['.horizons', '🔭 Horizons', 'D\'autres versions du hangar, une histoire qui bifurque à chaque petit choix, une carte qui se dessine en explorant, un registre qui se réécrit et des enchères d\'objets rares.'],
    ['.scelles', '🔒 Zones scellées', 'Une archive venue d\'ailleurs, un objet aux lois cachées, le secteur le plus froid du hangar, et une porte qui ne s\'ouvre qu\'au bout de la plus longue enquête.'],
    ['.mondesimp', '🌌 Mondes impossibles', 'Une tour plus grande dedans que dehors, un soleil noir, un océan dans le ciel, une usine à lunes, une imprimante à galaxies, une intelligence collective et une république de robots.'],
    ['.frontieres', '🚀 Frontières', 'Une station en orbite, une ville sous la glace d\'Europe, une planète vierge, un ascenseur spatial, un monde creux et une flotte à composer.'],
    ['#atlas-toggle', '◉ Atlas, l\'assistant', 'Une question ? Atlas te suit partout et connaît chaque salle. Et Ctrl K ouvre la recherche pour trouver n\'importe quel outil. Bonne visite !'],
  ];
  let i = 0, ov = null;
  function fermer(fini) {
    ov?.remove(); ov = null; removeEventListener('resize', placer); removeEventListener('scroll', placer, true); document.removeEventListener('keydown', clavier);
    try { localStorage.setItem(KEY, fini ? 'finie' : 'vue'); } catch {}
    if (fini) { H.journal?.earn('guide'); H.journal?.log('visite', 'Visite guidée du hangar terminée'); }
  }
  function clavier(e) { if (e.key === 'Escape') fermer(false); if (e.key === 'ArrowRight') suivant(1); if (e.key === 'ArrowLeft') suivant(-1); }
  function cible() { H.carteHall?.montrer?.(ETAPES[i][0]); return document.querySelector(ETAPES[i][0]); }
  function placer() {
    if (!ov) return; const el = cible(); if (!el) return;
    const r = el.getBoundingClientRect(), pad = 8, spot = ov.querySelector('.vg-spot'), bulle = ov.querySelector('.vg-bulle');
    Object.assign(spot.style, { top: r.top - pad + 'px', left: r.left - pad + 'px', width: r.width + pad * 2 + 'px', height: Math.min(r.height, innerHeight * .7) + pad * 2 + 'px' });
    const bw = Math.min(380, innerWidth - 24), bas = r.top + Math.min(r.height, innerHeight * .7) + pad * 2 + 12;
    const bh = (bulle.offsetHeight || 200) + 12;
    let top = bas + bh < innerHeight ? bas : Math.max(12, r.top - bh);
    if (top < 12 || top + bh > innerHeight) top = Math.max(8, innerHeight - bh);
    Object.assign(bulle.style, { width: bw + 'px', left: Math.max(12, Math.min(innerWidth - bw - 12, r.left)) + 'px', top: top + 'px' });
  }
  function montrer() {
    const [, titre, texte] = ETAPES[i], el = cible();
    if (!el) return suivant(1);
    el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
    const b = ov.querySelector('.vg-bulle');
    b.querySelector('.vg-n').textContent = `${i + 1} / ${ETAPES.length}`; b.querySelector('h3').textContent = titre; b.querySelector('p').textContent = texte;
    b.querySelector('[data-vg="prec"]').disabled = i === 0; b.querySelector('[data-vg="suiv"]').textContent = i === ETAPES.length - 1 ? 'Terminer ✓' : 'Suivant →';
    placer(); setTimeout(placer, 450); setTimeout(placer, 900);
    b.querySelector('[data-vg="suiv"]').focus({ preventScroll: true });
  }
  function suivant(d) { i += d; if (i >= ETAPES.length) return fermer(true); if (i < 0) i = 0; montrer(); }
  function demarrer() {
    if (H.current !== 'hall') { location.hash = ''; setTimeout(demarrer, 600); return; }
    if (ov) return; i = 0;
    ov = document.createElement('div'); ov.className = 'vg'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'Visite guidée du hangar');
    ov.innerHTML = '<div class="vg-spot"></div><div class="vg-bulle"><span class="vg-n"></span><h3></h3><p></p><div class="row"><button class="btn" data-vg="fin">Passer</button><span style="flex:1"></span><button class="btn" data-vg="prec">← Précédent</button><button class="btn primary" data-vg="suiv">Suivant →</button></div></div>';
    document.body.appendChild(ov);
    ov.querySelector('[data-vg="fin"]').onclick = () => fermer(false);
    ov.querySelector('[data-vg="prec"]').onclick = () => suivant(-1);
    ov.querySelector('[data-vg="suiv"]').onclick = () => suivant(1);
    addEventListener('resize', placer); addEventListener('scroll', placer, true); document.addEventListener('keydown', clavier);
    montrer();
  }

  /* ---------- mini-carte des zones du hall ---------- */
  const ZONES = [['.facade', '🛬', 'Extérieur'], ['.wing-nord', '🧪', 'Nord'], ['.wing-ouest', '🖥️', 'Ouest'], ['.qg', '🎖️', 'QG'], ['.wing-est', '🌐', 'Est'], ['.wing-sud', '🛰️', 'Sud'], ['.wing-formation', '🎓', 'Formation'], ['.quai-zone', '📦', 'Quai'], ['.annexes', '☕', 'Annexes'], ['.soussol', '⚡', 'Sous-sol'], ['.labos', '🧬', 'Labos'], ['.restreinte', '🚧', 'Restreinte'], ['.gestion', '🏗️', 'Gestion'], ['.cabinet', '💼', 'Cabinet'], ['.speciales', '🛰️', 'Spéciales'], ['.atlasint', '◉', 'Atlas'], ['.vie', '🏡', 'Vie'], ['.progression', '🏆', 'Progrès'], ['.vivant', '🌐', 'Vivant'], ['.techniques', '🏭', 'Technique'], ['.sciences', '🔬', 'Sciences'], ['.secu', '🛡️', 'Sécurité'], ['.infoav', '🖥️', 'Informatique'], ['.jeux', '🕹️', 'Jeux'], ['.explo', '🗺️', 'Exploration'], ['.comms', '📡', 'Communication'], ['.forma', '🎓', 'Formation'], ['.logi', '📦', 'Logistique'], ['.myst', '🕯️', 'Secret'], ['.confort', '🛋️', 'Confort'], ['.futur', '🚀', 'Futur'], ['.aero', '✈️', 'Aéro'], ['.strat', '🎖️', 'Stratégie'], ['.mega', '🌌', 'Méga'], ['.immersif', '🥽', 'Immersion'], ['.cyberlabs', '🧪', 'Labos cyber'], ['.terr', '🌍', 'Territoires'], ['.evts', '🚨', 'Événements'], ['.ident', '🪪', 'Identité'], ['.cmd51', '🎖️', 'Opérations'], ['.avtech', '🔮', 'Avancé'], ['.dpx', '🗄️', 'Départements'], ['.genq', '🔦', 'Enquêtes'], ['.ecoadm', '🏦', 'Admin'], ['.recits', '📖', 'Récits'], ['.anomal', '🌀', 'Anomalies'], ['.intel', '🧠', 'IA'], ['.mvivant', '💓', 'Vivant'], ['.epreuves', '🗝️', 'Épreuves'], ['.horizons', '🔭', 'Horizons'], ['.scelles', '🔒', 'Scellé'], ['.mondesimp', '🌌', 'Mondes'], ['.frontieres', '🚀', 'Frontières']];
  let obs = null;
  function carte(host) {
    document.querySelector('.minicarte')?.remove(); obs?.disconnect();
    if (!host) return;
    const nav = document.createElement('nav'); nav.className = 'minicarte'; nav.setAttribute('aria-label', 'Plan du hall');
    nav.innerHTML = ZONES.map(([sel, ic, nom]) => { const extra = sel === '.quai-zone' && H.quai?.waiting() ? `<i>${H.quai.waiting()}</i>` : sel === '.soussol' && H.soussol?.active() ? '<i class="alerte">!</i>' : ''; return `<button data-z="${sel}" title="${nom}"><span>${ic}</span><small>${nom}</small>${extra}</button>`; }).join('') + '<button data-z="visite" title="Visite guidée"><span>🧭</span><small>Visite</small></button>';
    document.body.appendChild(nav);
    nav.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.z === 'visite') return demarrer(); H.carteHall?.montrer?.(b.dataset.z); document.querySelector(b.dataset.z)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
    obs = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { const sel = ZONES.find(([s]) => en.target.matches(s))?.[0]; nav.querySelectorAll('button').forEach(b => b.classList.toggle('ici', b.dataset.z === sel)); } }), { rootMargin: '-45% 0px -50% 0px' });
    ZONES.forEach(([s]) => { const el = document.querySelector(s); if (el) obs.observe(el); });
  }

  // la visite ne s'arrête que si l'on quitte le hall (un simple rafraîchissement du hall la laisse ouverte)
  addEventListener('hashchange', () => { if (ov && location.hash.replace('#', '')) fermer(false); });

  H.visite = {
    demarrer, carte,
    // appelé à chaque affichage du hall : mini-carte, et visite automatique la toute première fois
    hall(host) { carte(host); let vu = null; try { vu = localStorage.getItem(KEY); } catch {} if (!vu && !navigator.webdriver) setTimeout(() => H.current === 'hall' && demarrer(), 2500); },
    stop() { carte(null); },
  };
})();
