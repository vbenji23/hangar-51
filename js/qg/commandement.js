// Le centre de commandement : la carte interactive de toutes les installations du hangar,
// avec leur état en direct (alertes, choses à faire, lieux verrouillés, salles visitées) et le fil d'activité.
(() => {
  // groupes de la carte : [clé, nom, niveau, couleur, ids]
  const GROUPES = () => [
    ['salles', '🏭 Les 24 salles d\'outils', 'Surface', '#4f7fe0', Object.keys(H.rooms || {})],
    ['qg', '🎖️ Quartier général', 'Surface', '#f2c230', ['journal', 'missions', 'quetes', 'calendrier', 'trophees', 'classement', 'badge', 'securite', 'directeur', 'bureau-atlas', 'equipe-hangar', 'inconnu', 'regie']],
    ['quai', '📦 Quai et accueil', 'Surface', '#f2994a', ['quai', 'foyer', 'boiteauxlettres']],
    ['annexes', '☕ Annexes', 'Surface', '#56ccf2', ['toit', 'serre', 'garage', 'cafeteria', 'atelier', 'reparation', 'boutique', 'pneumatique', 'conduits', 'meteo', 'histoire', 'quiz', 'motdujour', 'recyclage', 'reconnaissance', 'fabrication']],
    ['labos', '🧬 Laboratoires avancés', 'Surface', '#eb5757', ['threatintel', 'malware', 'pcaplab', 'dfir', 'cloudlab', 'adlab', 'mobile-forensics', 'ics-scada', 'pki', 'code-security', 'iam-academy', 'supply-chain']],
    ['restreinte', '🚧 Zone restreinte', 'Surface', '#f2994a', ['commandement', 'h51os', 'cameras', 'interphone', 'ascenseur', 'terminal', 'maintenance']],
    ['gestion', '🏗️ Infrastructure et gestion', 'Surface', '#4f7fe0', ['supervision', 'reseau-hangar', 'serveurs-gestion', 'refroidissement', 'centrale', 'entrepot', 'acces-centre', 'briefing', 'incidents', 'planification', 'personnel', 'projets', 'finances']],
    ['cabinet', '💼 Cabinet pro', 'Surface', '#2bb3a3', ['cv-cyber', 'rapport-pentest', 'cve', 'cvss', 'yara-gen', 'mitre-navigator', 'sigma-gen', 'logs', 'preuves', 'pca-pra', 'conformite', 'diagramme', 'coffre', 'comparateur', 'procedures', 'portfolio']],
    ['speciales', '🛰️ Installations spéciales', 'Surface', '#56ccf2', ['naval', 'satellite', 'coffre-fort', 'robotique', 'renseignement', 'secours']],
    ['atlasint', '◉ Atlas Intelligence', 'Surface', '#f2c230', ['atlas-radar', 'atlas-predict', 'atlas-translator', 'atlas-voice', 'atlas-memory', 'atlas-lab', 'atlas-agents', 'atlas-autopilot', 'atlas-vision', 'atlas-architect', 'atlas-director', 'atlas-security', 'atlas-historian', 'atlas-personality', 'atlas-emergency', 'atlas-worldbuilder', 'atlas-companion', 'atlas-secrets']],
    ['vie', '🏡 Vie quotidienne', 'Surface', '#e0925a', ['agenda', 'messagerie', 'annonces', 'centre-courrier', 'journal-meteo', 'detente', 'photomaton', 'personnalisation', 'livre-or', 'chronique']],
    ['progression', '🏆 Progression', 'Surface', '#9b6bff', ['defis', 'passe-saison', 'arbre-techno', 'certifications', 'collection-logiciels', 'hall-of-fame', 'records', 'grades-secrets', 'mode-expert']],
    ['vivant', '🌐 Hangar vivant', 'Surface', '#00d4c8', ['monde-connecte', 'ecosysteme', 'multivers', 'vie-personnel', 'cycle-jour-nuit', 'economie', 'evolution', 'journal-cinema']],
    ['techniques', '🏭 Bâtiments techniques', 'Surface', '#e8a33d', ['sous-station', 'traitement-eaux', 'ventilation', 'centrale-secours', 'recup-composants', 'tunnel', 'anti-incendie', 'machinerie-ascenseurs']],
    ['sciences', '🔬 Installations scientifiques', 'Surface', '#9b7bf0', ['quantique', 'calcul-scientifique', 'nanotech', 'microscopie', 'climat', 'robotique-medicale', 'materiaux', 'biotech', 'energie-labo', 'observatoire']],
    ['secu', '🛡️ Installations de sécurité', 'Surface', '#e0565b', ['biometrie', 'badges-centre', 'perimetre', 'nac', 'poste-visiteurs', 'centrale-alarmes', 'incidents-physiques', 'confinement', 'verif-equipements', 'protection-donnees']],
    ['infoav', '🖥️ Informatique avancée', 'Surface', '#3fb6c6', ['virtualisation', 'ferme-gpu', 'bandotheque', 'sauvegarde-hors-ligne', 'replication', 'conteneurs', 'embarque', 'compatibilite', 'compilation', 'distribues']],
    ['jeux', '🕹️ Salle de jeux cyber', 'Surface', '#f06ab0', ['terminal-challenge', 'code-breaker', 'escape-room-cyber', 'cyber-arcade', 'memory-forensics', 'duel-atlas']],
    ['explo', '🗺️ Exploration du hangar', 'Surface', '#d4a72c', ['carte-monde', 'arbre-competences', 'musee-decouvertes', 'passages-caches', 'cycle-vie', 'jumeau-numerique']],
    ['comms', '📡 Communication', 'Surface', '#5b8def', ['radio-longue-portee', 'com-cryptees', 'transmission-satellite', 'antennes', 'studio-diffusion', 'traduction-auto', 'telecom', 'reception-signaux', 'com-urgence', 'centre-messagerie']],
    ['forma', '🎓 Formation', 'Surface', '#a77bf0', ['amphitheatre', 'examen', 'formation-analystes', 'simulation-entreprise', 'certification', 'formation-reseau', 'linux-pedago', 'apprentissage-code', 'conferences', 'evaluation-competences']],
    ['logi', '📦 Logistique', 'Surface', '#c98a3d', ['inventaire-it', 'reparation-electronique', 'stockage-pieces', 'commandes', 'depot-materiel', 'fabrication-circuits', 'calibrage', 'controle-qualite', 'transport-interne', 'maintenance-drones']],
    ['myst', '🕯️ Installations secrètes', 'Niveau -2', '#9d4edd', ['archives-interdites', 'chambre-forte', 'labo-abandonne', 'station-souterraine', 'prototypes-confidentiels', 'recherche-classifiee', 'confinement-atlas', 'projets-annules', 'niveau-inaccessible', 'installation-0', 'fonds-archives', 'projet-genesis', 'secteur-13', 'chambre-omega', 'journal-fondateur', 'serveur-fantome', 'visiteur-zero']],
    ['confort', '🛋️ Vie et confort', 'Surface', '#ff8a5b', ['restaurant', 'cafeteria-auto', 'salle-repos', 'infirmerie', 'vestiaires', 'salle-sport', 'bibliotheque', 'coworking', 'jardin-interieur', 'dortoir']],
    ['futur', '🚀 Futuristes', 'Surface', '#00c2ff', ['holo', 'realite-augmentee', 'ville-numerique', 'gestion-ia', 'labo-jumeaux', 'simulation-temporelle', 'robots-autonomes', 'surveillance-orbitale', 'calcul-atlas', 'noyau-central']],
    ['aero', '✈️ Aérospatial', 'Surface', '#5b8def', ['hangar-aero', 'atelier-spatial', 'station-orbitale', 'simulateur-vol', 'tour-controle', 'meteo-aero', 'labo-propulsion', 'atelier-navigation', 'cartographie-orbitale', 'controle-missions']],
    ['strat', '🎖️ Stratégie', 'Niveau -1', '#d1495b', ['salle-strategie', 'bunker-commandement', 'renseignement-strategique', 'cartes-tactiques', 'coordination-equipes', 'pc-mobile', 'preparation-missions', 'gestion-ressources', 'debriefing', 'simulation-geopolitique']],
    ['mega', '🌌 Méga', 'Niveau -2', '#8b5cf6', ['reacteur-fusion', 'chambre-cerveau', 'base-sous-marine', 'centre-orbital', 'labo-cryo', 'gare-souterraine']],
    ['immersif', '🥽 Immersion', 'Surface', '#06b6d4', ['salle-holo-360', 'simulateur-vr', 'planetarium', 'table-commandement', 'musee-futur', 'ascenseur-mysterieux', 'detective-room', 'escape-sector', 'city-simulator', 'time-observatory']],
    ['cyberlabs', '🧪 Labos cyber', 'Niveau -1', '#10b981', ['malware-museum', 'forensics-room', 'soc-command', 'network-observatory', 'blockchain-lab', 'ai-security-lab', 'cloud-arena', 'identity-lab']],
    ['terr', '🌍 Territoires étendus', 'Surface', '#0ea5e9', ['cyber-city', 'bunker-alpha', 'world-control', 'robot-factory', 'deep-ocean', 'spaceport-51']],
    ['evts', '🚨 Événements spéciaux', 'Surface', '#ef4444', ['centre-evenements', 'code-red', 'blackout', 'transmission', 'ghost-atlas', 'project-eclipse', 'lost-personnel', 'sector-lockdown', 'first-contact', 'time-anomaly', 'final-protocol']],
    ['ident', '🪪 Identité du hangar', 'Surface', '#eab308', ['bourse', 'annuaire', 'reputation', 'guerre-departements', 'classement-global', 'musee-technologies', 'hnn', 'passeport', 'succes-secrets', 'living-hangar']],
    ['cmd51', '🎖️ Commandement des opérations', 'Surface', '#dc2626', ['commander-51', 'briefing-room', 'situation-room', 'operations-board', 'command-chain', 'mission-authorization', 'executive-dashboard', 'global-status-wall', 'operations-replay', 'strategic-decisions']],
    ['avtech', '🔮 Technologies avancées', 'Surface', '#06b6d4', ['holoos', 'quantum-gate', 'exotech', 'synthetic-intelligence', 'project-chimera', 'neural-interface', 'matter-lab', 'photon-engine', 'time-capsule', 'prototype-registry']],
    ['dpx', '🗄️ Départements spéciaux', 'Surface', '#7c3aed', ['department-x', 'diplomatic-affairs', 'behavioral-analysis', 'advanced-projects', 'department-anomalies', 'internal-affairs', 'future-studies', 'special-assets', 'black-archives', 'project-oversight']],
    ['genq', '🔦 Grandes enquêtes', 'Surface', '#b45309', ['cold-case-51', 'the-last-door', 'project-discovery', 'time-detective']],
    ['ecoadm', '🏦 Économie et administration', 'Surface', '#0f766e', ['hangar-treasury', 'research-grants', 'procurement-center', 'staff-contracts', 'department-budgets', 'asset-insurance', 'technology-licensing', 'project-marketplace', 'maintenance-contracts', 'annual-report']],
    ['recits', '📖 Grands récits', 'Surface', '#0284c7', ['the-awakening', 'the-descent', 'unknown-operator', 'silent-sector']],
    ['anomal', '🌀 Anomalies', 'Surface', '#c026d3', ['infinite-corridor', 'gravity-zero', 'time-fracture', 'reality-error', 'mirror-world', 'room-remembers', 'dimension-51', 'living-walls']],
    ['intel', '🧠 Intelligences', 'Surface', '#4f46e5', ['atlas-shadow', 'ai-court', 'dream-generator', 'digital-twins', 'ai-evolution', 'unknown-voice', 'memory-fragments', 'ai-experiment', 'universe-forge', 'matter-printer', 'portal-engine', 'reality-engine', 'guerre-ia', 'humain-numerique', 'conscience-artificielle', 'atlas-missing', 'atlas-secret-protocol']],
    ['mvivant', '💓 Monde vivant', 'Surface', '#e11d48', ['hangar-pulse', 'autonomous-city', 'secret-society', 'unseen-visitor', 'hangar-ecosystem', 'observer-effect']],
    ['epreuves', '🗝️ Épreuves', 'Surface', '#0d9488', ['impossible-test', 'artifact-hunt', 'shifting-maze', 'machine-language']],
    ['horizons', '🔭 Horizons', 'Surface', '#b45309', ['hangar-multiverse', 'butterfly-effect', 'unknown-map', 'living-document', 'hangar-auction', 'ville-abandonnee', 'mission-director', 'secret-dna']],
    ['scelles', '🔒 Zones scellées', 'Sous-sol', '#0369a1', ['vault-000', 'objet-inconnu', 'secteur-cryos', 'secteur-zero', 'protocol-999', 'black-cube']],
    ['mondesimp', '🌌 Mondes impossibles', 'Surface', '#7e22ce', ['impossible-tower', 'black-sun', 'ocean-sky', 'the-thinker', 'moon-forge', 'galaxy-printer', 'robot-republic', 'projet-singularity', 'reacteur-antimatiere', 'quantum-vault']],
    ['frontieres', '🚀 Frontières', 'Surface', '#0e7490', ['orbital-51', 'abyss-city', 'planet-zero', 'sky-bridge', 'hollow-world', 'fleet-command']],
    ['ss1', '⚡ Sous-sol · niveau -1', 'Niveau -1', '#bb6bd9', ['datacenter', 'groupe', 'archives', 'brassage', 'electricite', 'coeur', 'abandonne']],
    ['ss2', '🕶️ Niveau -2', 'Niveau -2', '#eb5757', ['secret']],
    ['bunker', '🔐 Sous le parking', 'Bunker', '#f2c230', ['bunker']],
  ];
  const nom = id => H.rooms?.[id]?.name || H.views?.[id]?.title || id;
  // état d'un lieu : [classe, texte] ; classe = alerte | afaire | verrou | ''
  function etat(id) {
    try {
      const p = H.soussol?.active();
      switch (id) {
        case 'quai': return H.quai?.waiting() ? ['alerte', `${H.quai.waiting()} colis en attente`] : ['', 'à jour'];
        case 'securite': return H.securite?.alerte?.() ? ['alerte', 'intrusion en cours'] : ['', 'calme'];
        case 'serre': return H.serre?.soif() ? ['alerte', 'plantes assoiffées'] : H.serre?.pretes() ? ['afaire', 'récolte prête'] : ['', 'ça pousse'];
        case 'pneumatique': return H.pneumatique?.dispo() ? ['afaire', `${H.pneumatique.dispo()} capsule(s)`] : ['', 'rien en attente'];
        case 'quiz': return H.quiz?.restantes() ? ['afaire', `${H.quiz.restantes()} question(s)`] : ['', 'fait aujourd\'hui'];
        case 'motdujour': return H.motdujour?.fait() ? ['', 'fait aujourd\'hui'] : ['afaire', 'mot à deviner'];
        case 'boiteauxlettres': return H.courrier?.nouvelle() ? ['afaire', 'nouvelle lettre'] : ['', 'boîte vide'];
        case 'recyclage': return H.recyclage?.fait() ? ['', 'tri fait'] : ['afaire', 'palette à trier'];
        case 'calendrier': return H.surprises?.dispo?.() ? ['afaire', 'case à ouvrir'] : ['', 'ouvert'];
        case 'reconnaissance': return H.reco?.enVol() ? ['', 'en vol'] : H.reco?.sortiesRestantes() > 0 ? ['afaire', 'drone prêt'] : ['', 'batterie à plat'];
        case 'secret': return H.secret?.ouvert() ? ['', 'ouvert'] : ['verrou', 'verrouillé'];
        case 'bunker': return H.bunker?.ouvert() ? ['', 'ouvert'] : ['verrou', 'code requis'];
        case 'directeur': return ['', 'bureau'];
        case 'incidents': { const n = H.incidents?.ouverts().length; return n ? ['alerte', `${n} incident(s) ouvert(s)`] : ['', 'aucun']; }
        case 'briefing': return H.briefing?.lu() ? ['', 'lu'] : ['afaire', 'briefing du jour'];
        case 'entrepot': { const n = H.entrepot?.bas().length; return n ? ['afaire', `${n} stock(s) bas`] : ['', 'stocks OK']; }
        case 'refroidissement': case 'serveurs-gestion': { const a = H.infra?.alertes() || []; return a.some(x => x.etat === 'critique') ? ['alerte', 'surchauffe'] : a.length ? ['afaire', `${a.length} serveur(s) chaud(s)`] : ['', 'OK']; }
        case 'maintenance': { const n = H.maintenance?.pannes().length; return n ? ['alerte', `${n} machine(s) en panne`] : ['', 'tout tourne']; }
        case 'electricite': { const d = H.electricite?.disjonctes() || []; return d.length ? ['alerte', 'disjoncteur déclenché'] : ['', 'sous tension']; }
        case 'cameras': return H.maintenance?.enPanne('cameras') ? ['alerte', 'pas de signal'] : ['', 'en ligne'];
        case 'ascenseur': return H.maintenance?.enPanne('ascenseur') ? ['alerte', 'hors service'] : ['', 'en service'];
        default: if (p && p.lieu === id) return ['alerte', 'panne !']; return ['', ''];
      }
    } catch { return ['', '']; }
  }

  let filtre = 'tous';
  H.view('commandement', {
    title: 'Le centre de commandement', icon: 'commandement', sub: 'Carte de toutes les installations', zone: 'Zone restreinte',
    render(v) {
      H.journal?.earn('commandant');
      const draw = () => {
        const vus = new Set(H.journal?.data?.stats?.visited || []), G = GROUPES();
        const tous = G.flatMap(g => g[4]).filter(id => H.rooms?.[id] || H.views?.[id]);
        const E = Object.fromEntries(tous.map(id => [id, etat(id)]));
        const nA = tous.filter(id => E[id][0] === 'alerte').length, nF = tous.filter(id => E[id][0] === 'afaire').length;
        const garder = id => filtre === 'tous' || (filtre === 'alertes' && E[id][0] === 'alerte') || (filtre === 'afaire' && ['alerte', 'afaire'].includes(E[id][0])) || (filtre === 'nonvus' && H.rooms?.[id] && !vus.has(id));
        const d = H.journal?.data || { badges: {}, events: [] }, nB = Object.keys(d.badges || {}).length, totB = H.journal?.BADGES?.length || 0;
        const salles = Object.keys(H.rooms || {}), nV = salles.filter(id => vus.has(id)).length;
        const niveaux = ['Surface', 'Niveau -1', 'Niveau -2', 'Bunker'];
        v.innerHTML = `<div class="room-head"><div><div class="stencil" style="color:#56ccf2">🚧 Zone restreinte</div><h1>Le centre de commandement</h1><p>Un écran géant courbe, des pupitres en cercle : d'ici on voit tout le hangar. Chaque installation est sur la carte, avec son état en direct. Clique sur un lieu pour t'y rendre.</p></div>${H.banner('commandement', '#56ccf2')}</div>
          <div class="stats"><div class="stat"><b style="color:${nA ? '#eb5757' : 'inherit'}">${nA}</b><span>alerte(s)</span></div><div class="stat"><b>${nF}</b><span>chose(s) à faire aujourd'hui</span></div><div class="stat"><b>${nV}/${salles.length}</b><span>salles d'outils visitées</span></div><div class="stat"><b>${nB}/${totB}</b><span>succès débloqués</span></div></div>
          <div class="bq-onglets">${[['tous', '🗺️ Tout'], ['alertes', '🚨 Alertes'], ['afaire', '📋 À faire'], ['nonvus', '👣 Salles pas encore visitées']].map(([k, n]) => `<button class="btn ${filtre === k ? 'primary' : ''}" data-f="${k}">${n}</button>`).join('')}<span class="cm-leg"><i class="alerte"></i>alerte <i class="afaire"></i>à faire <i class="verrou"></i>verrouillé <i class="vu"></i>visité</span></div>
          <div class="cm-carte">${niveaux.map(nv => { const gs = G.filter(g => g[2] === nv); return `<div class="cm-niveau"><div class="cm-nv">${nv === 'Surface' ? '▲ SURFACE' : '▼ ' + nv.toUpperCase()}</div><div class="cm-zones ${nv === 'Surface' ? 'surface' : ''}">${gs.map(([k, n, , c, ids]) => { const L = ids.filter(id => (H.rooms?.[id] || H.views?.[id]) && garder(id)); return `<div class="cm-zone cm-${k} ${L.length ? '' : 'vide'}" style="--c:${c}"><div class="cm-titre">${n}</div><div class="cm-lieux">${L.map(id => { const [cl, t] = E[id]; return `<a class="cm-l ${cl} ${vus.has(id) ? 'vu' : ''}" href="#${id}" title="${H.esc(nom(id))}${t ? ' : ' + t : ''}"><span class="qg-ic">${H.icon(id) || '•'}</span><b>${H.esc(nom(id))}</b>${t ? `<small>${H.esc(t)}</small>` : ''}</a>`; }).join('') || '<span class="hint" style="margin:0">rien à signaler</span>'}</div></div>`; }).join('')}</div></div>`; }).join('')}</div>
          <div class="card"><h3>📡 Fil d'activité du hangar</h3><ul class="cm-fil">${(d.events || []).slice(0, 10).map(e => `<li><span>${H.journal?.TYPE_ICON?.[e.type] || '•'}</span><small>${new Date(e.t).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</small> ${H.esc(e.text)}</li>`).join('') || '<li class="hint">Aucune activité pour l\'instant.</li>'}</ul></div>`;
        H.$$('[data-f]', v).forEach(b => b.onclick = () => { filtre = b.dataset.f; draw(); });
      };
      draw();
    },
  });
})();
