// Hangar 51 — architecture du hangar, navigation, recherche, copie
(() => {
  // architecture : quatre ailes autour du Quartier général
  const WINGS = [
    { id: 'nord', color: '#4fc3d9', name: 'Aile Nord', theme: 'Laboratoires d\'analyse', rooms: ['chimie', 'retro', 'crypto', 'stegano', 'forensic', 'hasard'] },
    { id: 'ouest', color: '#6c9cf0', name: 'Aile Ouest', theme: 'Infrastructure', rooms: ['serveurs', 'reseau', 'linux', 'windows', 'cloud', 'certificats'] },
    { id: 'est', color: '#f07a5a', name: 'Aile Est', theme: 'Applications', rooms: ['web', 'api', 'deps', 'devsecops', 'vuln'] },
    { id: 'sud', color: '#6fcf7f', name: 'Aile Sud', theme: 'Renseignement et défense', rooms: ['osint', 'courrier', 'vieprivee', 'soc', 'detection', 'crise'] },
    { id: 'formation', color: '#c9a2f2', name: 'Aile Formation', theme: 'Apprendre et s\'entraîner', rooms: ['ecole'] },
  ];
  const QG = ['journal', 'missions', 'quetes', 'calendrier', 'trophees', 'classement', 'badge', 'securite', 'directeur', 'bureau-atlas', 'equipe-hangar', 'inconnu', 'regie', 'saisons'];
  const LAYOUT = WINGS.flatMap(w => w.rooms);

  /* ---------- hall ---------- */
  function hall(v) {
    const visited = H.journal.data.stats.visited || [];
    const badges = Object.keys(H.journal.data.badges).length;
    const tile = id => { const r = H.rooms[id]; return `<button class="room-tile" data-room="${id}"><span class="ti">${H.icon(id)}</span><i class="led ${visited.includes(id) ? '' : 'off'}"></i>${H.quai.pourSalle(id) ? `<span class="colis-badge" title="Un colis attend cette salle au quai">📦</span>` : ''}<div><div class="num">SALLE ${r.num}</div><div class="name">${r.name}</div></div><div class="tools">${r.tools}</div></button>`; };
    const wing = w => `<section class="wing wing-${w.id}" style="--w:${w.color}"><header><span class="stencil">${w.name}</span><span class="hint" style="margin:0">${w.theme}</span></header><div class="wing-rooms">${w.rooms.map(tile).join('')}</div></section>`;
    v.innerHTML = `<div class="hall-intro"><div><div class="stencil">Zone 51 · accès autorisé</div><h1>Bienvenue dans le hangar</h1>
      <p>Un campus entier dédié à la cybersécurité : ${LAYOUT.length + Object.keys(H.views).length} salles réparties dans des bâtiments à thème. Touche une zone du grand hall pour entrer dans une aile. Tout tourne dans ton navigateur, et Atlas te suit partout.</p></div>
      <div class="row"><button class="btn" id="hall-search">⌕ Chercher un outil <kbd>Ctrl K</kbd></button><button class="btn primary" id="hall-atlas">◉ Parler à Atlas</button><button class="btn" id="hall-visite">🧭 Visite guidée</button><button class="btn" id="hall-carte">📸 Carte postale</button>${H.surprises?.dispo() ? `<a class="btn cal-btn" href="#calendrier">${H.surprises.avent() ? '🎄 Calendrier de l\'Avent' : '🎁 Cadeau du jour'}</a>` : ''}</div></div>
      ${H.vie?.enseigne() || ''}
      ${H.saisons?.bandeau() || ''}
      ${H.facade()}
      <div class="hangar">
        <div class="ceiling" aria-hidden="true">${'<i></i>'.repeat(9)}</div>
        <i class="pillar p1" aria-hidden="true"></i><i class="pillar p2" aria-hidden="true"></i><i class="pillar p3" aria-hidden="true"></i><i class="pillar p4" aria-hidden="true"></i>
        ${wing(WINGS[0])}${wing(WINGS[1])}
        <section class="wing qg"><header><span class="stencil">Quartier général</span><span class="hint" style="margin:0">Centre de commandement</span></header>
          <div class="qg-grid">${QG.map(id => { const vw = H.views[id]; return `<button class="qg-tile" data-view="${id}"><span class="qg-ic">${H.icon(id)}</span><b>${vw.title}</b><span class="hint" style="margin:0">${qgSub(id)}</span></button>`; }).join('')}
          <button class="qg-tile qg-atlas" data-qg="atlas"><span class="qg-holo">${H.atlasCerveau ? H.atlasCerveau.tete(H.atlasCerveau.humeur(), 54) : H.icon('atlas')}</span><b>Poste d'Atlas</b><span class="hint" style="margin:0">${H.atlasCerveau ? 'Humeur : ' + H.atlasCerveau.HUMEURS[H.atlasCerveau.humeur()][1].toLowerCase() : 'L\'assistant IA du hangar'}</span></button></div>
          <div class="qg-stats"><div><b>${visited.length}/${LAYOUT.length}</b><span>salles visitées</span></div><div><b>${badges}/${H.journal.BADGES.length}</b><span>trophées</span></div><div><b>${H.equipe.grade().nom}</b><span>ton grade</span></div></div>
        </section>
        ${wing(WINGS[2])}${wing(WINGS[3])}${wing(WINGS[4])}
        <section class="wing dock quai-zone" style="--w:#f2c230"><header><span class="stencil">Quai de chargement</span><span class="hint" style="margin:0">Livraisons et salle commune</span></header>
          <div class="quai-grid"><div class="dock-art-wrap ${H.quai.depuis() < 180000 ? 'arrive' : ''}">${H.dock(H.quai.waiting())}</div>
            <button class="qg-tile quai-tile" data-view="quai"><span class="qg-ic">${H.icon('quai')}</span><b>Quai de chargement</b><span class="hint" style="margin:0"><span id="hall-quai-n">${H.quai.waiting()}</span> colis à traiter · prochaine livraison dans <span id="hall-quai-left">${H.quai.left()}</span></span></button>
            <button class="qg-tile foyer-tile" data-view="foyer"><span class="qg-ic">${H.icon('foyer')}</span><b>Le Foyer</b><span class="hint" style="margin:0" id="hall-foyer">Salle commune · laisse un message</span></button></div></section>
        <section class="wing annexes" style="--w:#56ccf2"><header><span class="stencil" style="color:#56ccf2">Annexes</span><span class="hint" style="margin:0">Toit, garage, cafétéria, ateliers, boutique, jeux du jour et exploration</span></header>
          <div class="annexes-grid">${[['toit', 'Le toit', 'Héliport · Panneaux solaires · Télescope'], ['garage', 'Le garage', 'Camion · Chariot · Patrouille · Drone'], ['cafeteria', 'La cafétéria', 'Café · Menu du jour · Borne d\'arcade'], ['atelier', 'L\'atelier', 'Impression 3D · Labo électronique · Montages'], ['reparation', 'Atelier réparation', 'Batteries · Démontage · Pâte thermique · SSD'], ['boutique', 'La boutique', 'Décorations · améliorations · caisses mystère'], ['pneumatique', 'Le pneumatique', 'Trois messages codés par jour'], ['conduits', 'Conduits d\'aération', 'Labyrinthe dans le noir'], ['serre', 'La serre du toit', 'Sème, arrose, récolte'], ['meteo', 'La station météo', 'Réelle, automatique ou manuelle'], ['histoire', 'Les archives historiques', 'Les grandes cyberattaques de 1988 à nos jours'], ['quiz', 'La borne quiz', '5 questions cyber par jour · 10 € la bonne réponse'], ['motdujour', 'Le mot du jour', 'Un mot cyber en 6 essais · 20 €'], ['recyclage', 'Point de collecte DEEE', 'Trier le vieux matériel sans fuite de données'], ['boiteauxlettres', 'La boîte aux lettres', 'Une lettre par jour · 5 €'], ['reconnaissance', 'Drone de reconnaissance', 'Explore les salles · matériaux · indices'], ['fabrication', 'Atelier de fabrication', 'Équipement · ton poste de travail']].map(([id, n, t]) => `<button class="qg-tile annexe-tile" data-view="${id}"><span class="qg-ic">${H.icon(id)}</span><b>${n}</b><span class="hint" style="margin:0">${t}</span></button>`).join('')}</div>${H.atelier.vitrine()}</section>
        <section class="wing soussol ${H.soussol?.active() ? 'en-panne' : ''}" style="--w:#bb6bd9"><header><span class="stencil" style="color:#bb6bd9">▼ Sous-sol · niveau -1</span><span class="hint" style="margin:0">${H.soussol?.active() ? `<b class="ss-flash">⚠ Panne : ${H.soussol.PANNES[H.soussol.active().lieu]}</b>` : 'Data center, énergie et archives'}</span></header>
          <div class="annexes-grid">${[['datacenter', 'Le data center', '24 baies · Climatisation · Carte thermique'], ['groupe', 'Le groupe électrogène', 'Onduleurs · Secours · Test mensuel'], ['archives', 'La salle des archives', 'Sauvegardes · Règle 3-2-1 · Mémoire du hangar'], ['brassage', 'La baie de brassage', 'Câbles · VLAN · Switch'], ['electricite', 'Le tableau électrique', H.electricite?.disjonctes().length ? '💥 Disjoncteur déclenché !' : 'Circuits · délestage · groupe électrogène'], ['secret', H.secret?.ouvert() ? '🔓 Le sous-sol secret' : '🔒 Porte blindée « -2 »', H.secret?.ouvert() ? 'Niveau -2 · défis avancés' : 'Fermée · termine 2 missions ou fabrique le passe']].map(([id, n, t]) => `<button class="qg-tile annexe-tile ss-tile ${H.soussol?.active()?.lieu === id ? 'alarme' : ''}" data-view="${id}"><span class="qg-ic">${H.icon(id)}</span><b>${n}</b><span class="hint" style="margin:0">${t}</span></button>`).join('')}</div></section>
        <section class="wing labos" style="--w:#eb5757"><header><span class="stencil" style="color:#eb5757">🧬 Laboratoires avancés</span><span class="hint" style="margin:0">Threat Intel, malware, réseau, DFIR, cloud, AD, mobile, ICS, PKI, code, IAM et supply chain</span></header>
          <div class="annexes-grid">${[['threatintel', 'Cellule Threat Intelligence', 'IOC · IP · domaines · flux · fiches APT'], ['malware', 'Laboratoire malware', 'SHA-256 · chaînes · PE · entropie · YARA'], ['pcaplab', 'Laboratoire réseau PCAP', 'Filtres Wireshark · tunnel DNS · beacon · scan'], ['dfir', 'Laboratoire DFIR', 'Chronologie · journaux · artefacts · rapport'], ['cloudlab', 'Cloud Attack & Defense', 'IAM · buckets exposés · CloudTrail'], ['adlab', 'Laboratoire Active Directory', 'Comptes · groupes · Kerberos · audit'], ['mobile-forensics', 'Mobile Forensics', 'Téléphone · SMS · apps · réseau'], ['ics-scada', 'Laboratoire ICS/SCADA', 'Purdue · Modbus · automates'], ['pki', 'Laboratoire PKI', 'Certificats · chaînes · révocation'], ['code-security', 'Code Security', 'Revue de code · OWASP'], ['iam-academy', 'IAM Academy', 'Droits · revue des accès · MFA'], ['supply-chain', 'Supply Chain', 'SBOM · typosquatting · lockfile']].map(([id, n, t]) => `<button class="qg-tile annexe-tile labo-tile" data-view="${id}"><span class="qg-ic">${H.icon(id)}</span><b>${n}</b><span class="hint" style="margin:0">${t}</span></button>`).join('')}</div></section>
        <section class="wing restreinte" style="--w:#f2c230"><header><span class="stencil" style="color:#c9a227">🚧 Zone restreinte</span><span class="hint" style="margin:0">Accès réservé au personnel autorisé</span></header>
          <div class="annexes-grid">${[['commandement', 'Le centre de commandement', 'Carte interactive de toutes les installations'], ['h51os', 'H51 OS', 'Le système d\'exploitation du hangar'], ['coeur', 'Le cœur informatique', 'Le serveur central qui contrôle tout'], ['abandonne', 'Le laboratoire abandonné', 'Projet ÉCHO, 1989 · à fouiller'], ['cameras', 'Mur de caméras', 'Toutes les salles en direct'], ['interphone', 'Interphone général', 'Annonces dans toutes les installations'], ['ascenseur', 'L\'ascenseur', 'Du toit au bunker · lecteur de badge'], ['terminal', 'Terminal central', 'La console qui pilote le hangar'], ['maintenance', 'Maintenance', H.maintenance?.pannes().length ? `⚠️ ${H.maintenance.pannes().length} machine(s) en panne` : 'Usure des machines · interventions'], ['bunker', H.bunker?.ouvert() ? '🔓 Le bunker' : '🔒 Le bunker', H.bunker?.ouvert() ? 'Salle de crise · sauvegardes hors ligne' : 'Porte blindée · code secret à 4 chiffres']].map(([id, n, t]) => `<button class="qg-tile annexe-tile rs-tile" data-view="${id}"><span class="qg-ic">${H.icon(id)}</span><b>${n}</b><span class="hint" style="margin:0">${t}</span></button>`).join('')}</div></section>
        <section class="wing gestion" style="--w:#4f7fe0"><header><span class="stencil" style="color:#4f7fe0">🏗️ Infrastructure et gestion</span><span class="hint" style="margin:0">${H.incidents?.ouverts().length ? `<b style="color:#eb5757">🚨 ${H.incidents.ouverts().length} incident(s) ouvert(s)</b>` : 'Supervision, serveurs, logistique, accès et pilotage'}</span></header>
          <div class="annexes-grid">${[['supervision', 'Supervision technique', 'Toutes les installations en un coup d\'œil'], ['reseau-hangar', 'Le réseau du hangar', H.reseau?.incident() ? `<b style="color:#eb5757">🚨 ${H.reseau.incident().nom}</b>` : 'VLAN · pare-feu · incidents'], ['serveurs-gestion', 'Gestion des serveurs', 'État · charge · température · historique'], ['refroidissement', 'Centre de refroidissement', 'Climatisation et surchauffe'], ['centrale', 'Centrale énergétique', 'Consommation · PUE · coût'], ['entrepot', 'Entrepôt logistique', H.entrepot?.bas().length ? `⚠️ ${H.entrepot.bas().length} stock(s) bas` : 'Pièces · stocks · commandes'], ['acces-centre', 'Centre des accès', 'Badges · autorisations · visiteurs'], ['briefing', 'Salle de briefing', H.briefing?.lu() ? 'Briefing du jour lu' : '📢 Le briefing du jour est prêt'], ['incidents', 'Centre des incidents', 'Numéro · priorité · statut · historique'], ['planification', 'Salle de planification', 'Préparer des opérations'], ['personnel', 'Gestion du personnel', 'Rôles · équipes · horaires'], ['projets', 'Bureau des projets', 'Projets et tâches'], ['finances', 'Direction financière', 'Budget · dépenses · investissements']].map(([id, n, t]) => `<button class="qg-tile annexe-tile gs-tile" data-view="${id}"><span class="qg-ic">${H.icon(id)}</span><b>${n}</b><span class="hint" style="margin:0">${t}</span></button>`).join('')}</div></section>
        <section class="wing cabinet" style="--w:#2bb3a3"><header><span class="stencil" style="color:#2bb3a3">💼 Cabinet pro</span><span class="hint" style="margin:0">Les outils des pros : rapports, détection, conformité, carrière</span></header>
          ${[['📄 Documents et carrière', [['cv-cyber', 'CV Cyber', 'Un CV orienté cybersécurité'], ['rapport-pentest', 'Rapport de pentest', H.pro?.rapportStats() ? `${H.pro.rapportStats()} constat(s) en cours` : 'Constats · synthèse · remédiation'], ['pca-pra', 'Générateur PCA / PRA', 'BIA · RTO · RPO · reprise'], ['procedures', 'Générateur de procédures', 'Étapes · vérification · retour arrière'], ['portfolio', 'Portfolio professionnel', 'Tes missions et compétences']]], ['🔎 Vulnérabilités et détection', [['cve', 'Gestionnaire CVE', 'Rechercher · prioriser · suivre'], ['cvss', 'Calculateur CVSS 3.1', 'Score · sévérité · vecteur'], ['yara-gen', 'Générateur YARA', 'Créer et tester des règles'], ['sigma-gen', 'Générateur Sigma', 'Règles de détection SIEM'], ['mitre-navigator', 'MITRE Navigator', 'Menace · couverture · écarts'], ['logs', 'Analyseur de logs', 'Filtrer · statistiques · alertes']]], ['🧰 Gouvernance et technique', [['preuves', 'Gestionnaire de preuves', 'Empreintes · chaîne de possession'], ['conformite', 'Laboratoire conformité', 'ISO 27001 · NIST · RGPD'], ['diagramme', 'Diagrammes réseau', 'Dessiner et auditer une architecture'], ['coffre', 'Coffre de mots de passe', 'Démonstration chiffrée'], ['comparateur', 'Comparateur de configurations', 'Différences et erreurs']]]].map(([g, L]) => `<h4 class="cab-g">${g}</h4><div class="annexes-grid">${L.map(([id, n, t]) => `<button class="qg-tile annexe-tile cab-tile" data-view="${id}"><span class="qg-ic">${H.icon(id)}</span><b>${n}</b><span class="hint" style="margin:0">${t}</span></button>`).join('')}</div>`).join('')}</section>
        <section class="wing speciales" style="--w:#56ccf2"><header><span class="stencil" style="color:#56ccf2">🛰️ Installations spéciales</span><span class="hint" style="margin:0">Naval, spatial, coffre-fort, robotique, renseignement et secours</span></header>
          <div class="annexes-grid">${[['naval', 'Centre de commandement naval', 'Flotte, carte tactique, opérations'], ['satellite', 'Station satellite', 'Orbites, liaisons, incidents spatiaux'], ['coffre-fort', 'Coffre-fort numérique', 'Preuves et rapports chiffrés'], ['robotique', 'Laboratoire robotique', 'Construire et programmer des robots'], ['renseignement', 'Centre de renseignement', 'Relier les informations'], ['secours', 'Centre de secours', H.incidents?.ouverts().some(i => i.prio === 'P1') ? '<b style="color:#eb5757">🚨 urgence en cours</b>' : 'Urgences internes et exercices']].map(([id, n, t]) => `<button class="qg-tile annexe-tile" data-view="${id}"><span class="qg-ic">${H.icon(id)}</span><b>${n}</b><span class="hint" style="margin:0">${t}</span></button>`).join('')}</div></section>
        <section class="wing atlasint" style="--w:#f2c230"><header><span class="stencil" style="color:#c9a227">◉ Atlas Intelligence</span><span class="hint" style="margin:0">Les systèmes intelligents d'Atlas</span></header>
          <div class="annexes-grid">${[['atlas-radar', 'Atlas Radar', 'La carte des événements'], ['atlas-predict', 'Atlas Predict', 'Anticiper pannes et risques'], ['atlas-translator', 'Atlas Translator', 'Journaux, rapports, commandes'], ['atlas-voice', 'Atlas Voice Control', 'Commander le hangar à la voix'], ['atlas-memory', 'Atlas Memory Core', 'Projets, missions, personnes'], ['atlas-lab', 'Atlas Laboratory', 'Comparer des modèles Ollama'], ['atlas-agents', 'Atlas Agents', 'Six assistants spécialisés'], ['atlas-autopilot', 'Atlas Autopilot', 'Prépare et propose, tu valides'], ['atlas-vision', 'Atlas Vision', 'Caméras et flux vidéo'], ['atlas-architect', 'Atlas Architect', 'Conçoit de nouvelles installations'], ['atlas-director', 'Atlas Director', 'Activités et événements'], ['atlas-security', 'Atlas Security', 'Accès et anomalies'], ['atlas-historian', 'Atlas Historian', 'L\'histoire du hangar'], ['atlas-personality', 'Atlas Personality', 'Une personnalité qui évolue'], ['atlas-emergency', 'Atlas Emergency', 'Procédures d\'urgence'], ['atlas-worldbuilder', 'Atlas World Builder', 'Génère des mondes'], ['atlas-companion', 'Atlas Companion', 'T\'accompagne partout'], ['atlas-secrets', 'Atlas Secrets', 'Indices et zones cachées']].map(([id, n, t]) => `<button class="qg-tile annexe-tile" data-view="${id}"><span class="qg-ic">${H.icon(id)}</span><b>${n}</b><span class="hint" style="margin:0">${t}</span></button>`).join('')}</div></section>
        <section class="wing vie" style="--w:#e0925a"><header><span class="stencil" style="color:#e0925a">🏡 Vie quotidienne</span><span class="hint" style="margin:0">Agenda, messages, annonces, détente et souvenirs</span></header>
          <div class="annexes-grid">${(() => { const an = H.vie?.nonLues() || 0, co = H.vie?.courrierNonLu() || 0, ms = H.vie?.msgNonLus() || 0, rdv = H.vie?.rdvDuJour().length || 0; return [['agenda', 'Calendrier du hangar', rdv ? `<b>📍 ${rdv} rendez-vous aujourd'hui</b>` : 'Événements, rendez-vous, échéances'], ['messagerie', 'Messagerie interne', ms ? `<b>💬 ${ms} message(s) non lu(s)</b>` : 'Atlas et les employés'], ['annonces', 'Tableau des annonces', an ? `<b>📌 ${an} annonce(s) non lue(s)</b>` : 'Infos et nouveautés'], ['centre-courrier', 'Centre de courrier', co ? `<b>📬 ${co} courrier(s) non lu(s)</b>` : 'Messages, interventions, récompenses'], ['journal-meteo', 'Journal météo', 'Historique du ciel et de l\'ambiance'], ['detente', 'Salle de détente', 'Mini-jeux, musique, repos'], ['photomaton', 'Photomaton', 'Photos du hangar et galerie'], ['personnalisation', 'Atelier de personnalisation', 'Couleurs, lumières, enseigne'], ['livre-or', 'Livre d\'or', 'Les visiteurs laissent un mot'], ['chronique', 'Chronique du hangar', 'La gazette automatique']]; })().map(([id, n, t]) => `<button class="qg-tile annexe-tile" data-view="${id}"><span class="qg-ic">${H.icon(id)}</span><b>${n}</b><span class="hint" style="margin:0">${t}</span></button>`).join('')}</div></section>
        <section class="wing progression" style="--w:#9b6bff"><header><span class="stencil" style="color:#9b6bff">🏆 Progression</span><span class="hint" style="margin:0">${H.progression?.titre() ? `Titre porté : <b>${H.progression.titre()}</b>` : 'Défis, passe de saison, certifications et records'}</span></header>
          <div class="annexes-grid">${(() => { const d = H.progression?.defisNonFaits() || 0, p = H.progression?.palierPasse() || 0; return [['defis', 'Défis quotidiens et hebdomadaires', d ? `<b>🎯 ${d} défi(s) du jour à faire</b>` : '✔ défis du jour réclamés'], ['passe-saison', 'Passe de saison', `Palier ${p}/30`], ['arbre-techno', 'Arbre technologique', 'Débloquer des améliorations'], ['certifications', 'Compétences certifiées', 'Valider des domaines'], ['collection-logiciels', 'Collection de logiciels', `${H.progression?.logiciels() || 0} logiciel(s)`], ['hall-of-fame', 'Hall of Fame', 'Les meilleurs résultats'], ['records', 'Historique des records', 'Tes performances dans le temps'], ['grades-secrets', 'Grades secrets', 'Des titres rares'], ['mode-expert', 'Mode expert', H.progression?.expertDispo() ? 'Scénarios sans assistance' : '🔒 Grade Analyste requis']]; })().map(([id, n, t]) => `<button class="qg-tile annexe-tile" data-view="${id}"><span class="qg-ic">${H.icon(id)}</span><b>${n}</b><span class="hint" style="margin:0">${t}</span></button>`).join('')}</div></section>
        <section class="wing vivant" style="--w:#00d4c8"><header><span class="stencil" style="color:#00d4c8">🌐 Hangar vivant</span><span class="hint" style="margin:0">Monde connecté, écosystème, multivers, employés, jour/nuit, économie, évolution, journal cinématique</span></header>
          <div class="annexes-grid vivant-grid">${[['monde-connecte', '🌐 Le monde connecté', 'Les événements d\'une salle influencent les autres'], ['ecosysteme', '🧬 L\'écosystème autonome', 'Employés, machines et Atlas vivent leur vie'], ['multivers', '🌀 Le multivers cyber', 'Banque, hôpital, aéroport, administration, usine, base'], ['vie-personnel', '46. Employés autonomes', 'Ils travaillent et se parlent'], ['cycle-jour-nuit', '47. Cycle jour / nuit', 'Lumière et activité selon l\'heure'], ['economie', '48. Économie interne', 'Énergie, crédits, chantiers'], ['evolution', '49. Évolution architecturale', 'Le bâtiment grandit'], ['journal-cinema', '50. Journal cinématique', 'Tes moments en séquences']].map(([id, n, t]) => `<button class="qg-tile annexe-tile vivant-tile" data-view="${id}"><span class="qg-ic">${H.icon(id)}</span><b>${n}</b><span class="hint" style="margin:0">${t}</span></button>`).join('')}</div></section>
        <section class="wing techniques" style="--w:#e8a33d"><header><span class="stencil" style="color:#e8a33d">🏭 Bâtiments techniques</span><span class="hint" style="margin:0">Énergie, eau, air, secours, logistique et sécurité des installations</span></header>
          <div class="annexes-grid">${[['sous-station', '1. Sous-station électrique', 'Distribution de l\'énergie'], ['traitement-eaux', '2. Traitement des eaux', 'Gestion des ressources'], ['ventilation', '3. Centre de ventilation', 'Contrôle de l\'air'], ['centrale-secours', '4. Centrale de secours', 'Alimentation en cas de panne'], ['quai', '5. Quai de livraison', 'Réception du matériel'], ['recup-composants', '6. Centre de recyclage', 'Récupération des composants'], ['tunnel', '7. Tunnel technique', 'Circulation entre les installations'], ['anti-incendie', '8. Centre anti-incendie', 'Protection des infrastructures'], ['machinerie-ascenseurs', '9. Station des ascenseurs', 'Gestion des niveaux'], ['garage', '10. Garage technique', 'Entretien des véhicules']].map(([id, n, t]) => `<button class="qg-tile annexe-tile" data-view="${id}"><span class="qg-ic">${H.icon(id)}</span><b>${n}</b><span class="hint" style="margin:0">${t}</span></button>`).join('')}</div></section>
        <section class="wing sciences" style="--w:#9b7bf0"><header><span class="stencil" style="color:#9b7bf0">🔬 Installations scientifiques</span><span class="hint" style="margin:0">Physique, calcul, nano, climat, robotique, matériaux, bio, énergie, astronomie</span></header>
          <div class="annexes-grid">${[['quantique', '11. Physique quantique', 'Qubits et clé quantique'], ['calcul-scientifique', '12. Centre de calcul', 'Supercalculateur et Amdahl'], ['nanotech', '13. Nanotechnologie', 'Échelles et lithographie'], ['microscopie', '14. Microscopie électronique', 'Implant matériel dans une puce'], ['climat', '15. Simulation climatique', 'Forçage, CO₂ et PUE'], ['robotique-medicale', '16. Robotique médicale', 'Latence et commandes signées'], ['materiaux', '17. Analyse des matériaux', 'Identifier des échantillons'], ['biotech', '18. Biotechnologie fictive', 'ADN et stockage de données'], ['energie-labo', '19. Expérimentation énergétique', 'Micro-réseau solaire et éolien'], ['observatoire', '20. Observatoire astronomique', 'Lune et constellations']].map(([id, n, t]) => `<button class="qg-tile annexe-tile" data-view="${id}"><span class="qg-ic">${H.icon(id)}</span><b>${n}</b><span class="hint" style="margin:0">${t}</span></button>`).join('')}</div></section>
        <section class="wing secu" style="--w:#e0565b"><header><span class="stencil" style="color:#e0565b">🛡️ Installations de sécurité</span><span class="hint" style="margin:0">Biométrie, badges, périmètre, réseau, visiteurs, alarmes, incidents, données</span></header>
          <div class="annexes-grid">${[['biometrie', '21. Contrôle biométrique', 'FAR, FRR et vie privée'], ['badges-centre', '22. Gestion des badges', 'Audit et cycle de vie'], ['perimetre', '23. Surveillance périmétrique', 'Clôture et levée de doute'], ['nac', '24. Accès réseau (NAC)', '802.1X et VLAN'], ['poste-visiteurs', '25. Sécurité des visiteurs', 'Accueil et ingénierie sociale'], ['centrale-alarmes', '26. Contrôle des alarmes', 'Prioriser et escalader'], ['incidents-physiques', '27. Incidents physiques', 'Main courante et procédures'], ['confinement', '28. Confinement informatique', 'Isoler et préserver les preuves'], ['verif-equipements', '29. Vérification des équipements', 'Station blanche et intégrité'], ['protection-donnees', '30. Protection des données', 'Classification et 3-2-1']].map(([id, n, t]) => `<button class="qg-tile annexe-tile" data-view="${id}"><span class="qg-ic">${H.icon(id)}</span><b>${n}</b><span class="hint" style="margin:0">${t}</span></button>`).join('')}</div></section>
        <section class="wing infoav" style="--w:#3fb6c6"><header><span class="stencil" style="color:#3fb6c6">🖥️ Installations informatiques avancées</span><span class="hint" style="margin:0">Virtualisation, GPU, bandes, sauvegardes, réplication, conteneurs, embarqué, tests, compilation, distribué</span></header>
          <div class="annexes-grid">${[['virtualisation', '31. Centre de virtualisation', 'Hyperviseurs, migration, HA'], ['ferme-gpu', '32. Ferme de calcul GPU', 'VRAM et parallélisme'], ['bandotheque', '33. Stockage magnétique', 'Robot de bandes LTO'], ['sauvegarde-hors-ligne', '34. Sauvegarde hors ligne', 'Air gap, RPO et RTO'], ['replication', '35. Réplication des données', 'Synchrone ou asynchrone'], ['conteneurs', '36. Gestion des conteneurs', 'Orchestration et Dockerfile'], ['embarque', '37. Systèmes embarqués', 'Registres et firmware'], ['compatibilite', '38. Tests de compatibilité', 'Matrice et versions'], ['compilation', '39. Centre de compilation', 'Chaîne, make, builds reproductibles'], ['distribues', '40. Systèmes distribués', 'Quorum et élection de chef']].map(([id, n, t]) => `<button class="qg-tile annexe-tile" data-view="${id}"><span class="qg-ic">${H.icon(id)}</span><b>${n}</b><span class="hint" style="margin:0">${t}</span></button>`).join('')}</div></section>
        <section class="wing jeux" style="--w:#f06ab0"><header><span class="stencil" style="color:#f06ab0">🕹️ Salle de jeux cyber</span><span class="hint" style="margin:0">Terminal, codes, escape room, arcade, mémoire, duel</span></header>
          <div class="annexes-grid">${[['terminal-challenge', 'Terminal Challenge', 'Cinq drapeaux en ligne de commande'], ['code-breaker', 'Code Breaker', 'Coffre à 4 chiffres et César'], ['escape-room-cyber', 'Escape Room Cyber', 'Trois salles, dix minutes'], ['cyber-arcade', 'Cyber Arcade', 'Packet Defender'], ['memory-forensics', 'Memory Forensics', 'Processus suspects en mémoire'], ['duel-atlas', 'Duel contre Atlas', 'Quiz en face à face']].map(([id, n, t]) => `<button class="qg-tile annexe-tile" data-view="${id}"><span class="qg-ic">${H.icon(id)}</span><b>${n}</b><span class="hint" style="margin:0">${t}</span></button>`).join('')}</div></section>
        <section class="wing explo" style="--w:#d4a72c"><header><span class="stencil" style="color:#d4a72c">🗺️ Exploration du hangar</span><span class="hint" style="margin:0">Monde extérieur, compétences, musée, secrets, histoire, jumeau numérique</span></header>
          <div class="annexes-grid">${[['carte-monde', 'Carte du monde extérieur', 'Sites partenaires et expéditions'], ['arbre-competences', 'Arbre de compétences', 'Six branches, cinq paliers'], ['musee-decouvertes', 'Musée des découvertes', 'Trophées et premières fois'], ['passages-caches', 'Passages cachés', 'Six secrets à trouver'], ['cycle-vie', 'Cycle de vie du hangar', 'De la construction à la légende'], ['jumeau-numerique', 'Jumeau numérique', 'Le hangar en direct et ses simulations']].map(([id, n, t]) => `<button class="qg-tile annexe-tile" data-view="${id}"><span class="qg-ic">${H.icon(id)}</span><b>${n}</b><span class="hint" style="margin:0">${t}</span></button>`).join('')}</div></section>
        <section class="wing comms" style="--w:#5b8def"><header><span class="stencil" style="color:#5b8def">📡 Installations de communication</span><span class="hint" style="margin:0">Radio, chiffrement, satellite, antennes, studio, traduction, télécoms, signaux, urgence, messagerie</span></header>
          <div class="annexes-grid">${[['radio-longue-portee', '41. Station radio longue portée', 'Ondes courtes et morse'], ['com-cryptees', '42. Communications cryptées', 'Diffie-Hellman et homme du milieu'], ['transmission-satellite', '43. Transmission satellite', 'Orbites, latence, bilan de liaison'], ['antennes', '44. Gestion des antennes', 'Choisir et pointer'], ['studio-diffusion', '45. Studio de diffusion', 'Flash info vérifié'], ['traduction-auto', '46. Traduction automatique', 'Glossaire et faux amis'], ['telecom', '47. Télécommunications', 'Routage d\'appels et fraudes'], ['reception-signaux', '48. Réception des signaux', 'Spectre et brouilleur'], ['com-urgence', '49. Communications d\'urgence', 'Plan PACE et crise'], ['centre-messagerie', '50. Centre de messagerie', 'SPF, DKIM, DMARC']].map(([id, n, t]) => `<button class="qg-tile annexe-tile" data-view="${id}"><span class="qg-ic">${H.icon(id)}</span><b>${n}</b><span class="hint" style="margin:0">${t}</span></button>`).join('')}</div></section>
        <section class="wing forma" style="--w:#a77bf0"><header><span class="stencil" style="color:#a77bf0">🎓 Installations de formation</span><span class="hint" style="margin:0">Cours, examen, analystes, simulation, certification, réseau, Linux, code, conférences, évaluation</span></header>
          <div class="annexes-grid">${[['amphitheatre', '51. Amphithéâtre cyber', 'Cours en diapositives'], ['examen', '52. Salle d\'examen technique', '10 questions, note sur 20'], ['formation-analystes', '53. Formation des analystes', 'Tri des alertes SOC'], ['simulation-entreprise', '54. Simulation d\'entreprise', 'Jouer le RSSI d\'une PME'], ['certification', '55. Centre de certification', 'Certificats imprimables'], ['formation-reseau', '56. Formation réseau', 'Sous-réseaux et ports'], ['linux-pedago', '57. Laboratoire Linux', 'Droits et commandes'], ['apprentissage-code', '58. Apprentissage du code', 'Exercices JavaScript corrigés'], ['conferences', '59. Salle de conférences', 'Talks de l\'équipe'], ['evaluation-competences', '60. Évaluation des compétences', 'Ressenti contre résultats']].map(([id, n, t]) => `<button class="qg-tile annexe-tile" data-view="${id}"><span class="qg-ic">${H.icon(id)}</span><b>${n}</b><span class="hint" style="margin:0">${t}</span></button>`).join('')}</div></section>
        <section class="wing logi" style="--w:#c98a3d"><header><span class="stencil" style="color:#c98a3d">📦 Installations logistiques</span><span class="hint" style="margin:0">Inventaire, réparation, stockage, commandes, prêts, circuits, calibrage, qualité, transport, drones</span></header>
          <div class="annexes-grid">${[['inventaire-it', '61. Inventaire informatique', 'Parc et appareils inconnus'], ['reparation-electronique', '62. Réparation électronique', 'Multimètre et code couleur'], ['stockage-pieces', '63. Stockage des pièces', 'Ranger selon les règles'], ['commandes', '64. Gestion des commandes', 'Circuit d\'achat et factures'], ['depot-materiel', '65. Dépôt de matériel', 'Prêts et préparation'], ['fabrication-circuits', '66. Fabrication de circuits', 'Portes logiques et PCB'], ['calibrage', '67. Centre de calibrage', 'Étalonnage en deux points'], ['controle-qualite', '68. Contrôle qualité', 'Inspection des cartes'], ['transport-interne', '69. Transport interne', 'Tournées et transports sensibles'], ['maintenance-drones', '70. Maintenance des drones', 'Batteries, hélices, firmware']].map(([id, n, t]) => `<button class="qg-tile annexe-tile" data-view="${id}"><span class="qg-ic">${H.icon(id)}</span><b>${n}</b><span class="hint" style="margin:0">${t}</span></button>`).join('')}</div></section>
        <section class="wing myst" style="--w:#9d4edd"><header><span class="stencil" style="color:#9d4edd">🕯️ Installations secrètes et mystérieuses</span><span class="hint" style="margin:0">${H.mysteres?.fragments() || 0} / 8 fragments réunis · ${H.classifie?.sceaux() || 0} / 3 sceaux Omega</span></header>
          <div class="annexes-grid">${[['archives-interdites', '71. Archives interdites', 'Documents caviardés'], ['chambre-forte', '72. Chambre forte expérimentale', 'Serrure à trois chiffres'], ['labo-abandonne', '73. Laboratoire abandonné', 'Une lampe torche dans le noir'], ['station-souterraine', '74. Station souterraine', 'Labyrinthe sans carte'], ['prototypes-confidentiels', '75. Prototypes confidentiels', 'Le prototype disparu'], ['recherche-classifiee', '76. Recherche classifiée', 'Habilitations et Bell-LaPadula'], ['confinement-atlas', '77. Confinement d\'Atlas', 'Atlas-0 veut sortir'], ['projets-annules', '78. Projets annulés', 'Leçons des échecs'], ['niveau-inaccessible', '79. Niveau inaccessible', 'Huit fragments, un mot'], ['installation-0', '80. Installation numéro 0', 'Là où tout a commencé'], ['fonds-archives', '39. Archives interdites : le fonds secret', 'Neuf dossiers scellés'], ['projet-genesis', '41. Projet Genesis', 'Les origines d\'Atlas'], ['secteur-13', '42. Secteur 13', 'Absent des plans officiels'], ['chambre-omega', '40. Chambre Omega', 'Trois sceaux pour l\'ouvrir'], ['journal-fondateur', '43. Le journal du fondateur', 'Douze pages à débloquer'], ['serveur-fantome', '44. Le serveur fantôme', 'Un inconnu parle à Atlas'], ['visiteur-zero', '45. Le visiteur zéro', 'Identité inconnue']].map(([id, n, t]) => `<button class="qg-tile annexe-tile" data-view="${id}"><span class="qg-ic">${H.icon(id)}</span><b>${n}</b><span class="hint" style="margin:0">${t}</span></button>`).join('')}</div></section>
        <section class="wing confort" style="--w:#ff8a5b"><header><span class="stencil" style="color:#ff8a5b">🛋️ Installations de vie et de confort</span><span class="hint" style="margin:0">Restaurant, cafétéria, repos, infirmerie, vestiaires, sport, bibliothèque, coworking, jardin, dortoir</span></header>
          <div class="annexes-grid">${[['restaurant', '81. Restaurant du personnel', 'Plateau du jour et terminal piégé'], ['cafeteria-auto', '82. Cafétéria automatisée', 'Distributeur et borne connectée'], ['salle-repos', '83. Salle de repos', 'Respiration et pomodoro'], ['infirmerie', '84. Infirmerie', 'Urgences, trousse, ergonomie'], ['vestiaires', '85. Vestiaires', 'Codes de casiers'], ['salle-sport', '86. Salle de sport', 'Étirements et défi des pas'], ['bibliotheque', '87. Bibliothèque technique', 'RFC et classiques'], ['coworking', '88. Espace de coworking', 'Postes et bureau propre'], ['jardin-interieur', '89. Jardin intérieur', 'Plantes et phrases de passe'], ['dortoir', '90. Dortoir de nuit', 'Planning d\'astreinte']].map(([id, n, t]) => `<button class="qg-tile annexe-tile" data-view="${id}"><span class="qg-ic">${H.icon(id)}</span><b>${n}</b><span class="hint" style="margin:0">${t}</span></button>`).join('')}</div></section>
        <section class="wing futur" style="--w:#00c2ff"><header><span class="stencil" style="color:#00c2ff">🚀 Installations futuristes</span><span class="hint" style="margin:0">Hologramme, réalité augmentée, ville numérique, IA, jumeaux, temps, robots, orbite, Atlas, noyau</span></header>
          <div class="annexes-grid">${[['holo', '91. Contrôle holographique', 'Le campus en 3D'], ['realite-augmentee', '92. Réalité augmentée', 'Voir les failles en lunettes'], ['ville-numerique', '93. Ville numérique', 'Services interdépendants'], ['gestion-ia', '94. Gestion des IA', 'Registre et AI Act'], ['labo-jumeaux', '95. Labo des jumeaux numériques', 'Modèle contre capteur'], ['simulation-temporelle', '96. Simulation temporelle', 'Rejouer une attaque'], ['robots-autonomes', '97. Robots autonomes', 'Télémétrie et arrêt d\'urgence'], ['surveillance-orbitale', '98. Surveillance orbitale', 'Débris et rapprochements'], ['calcul-atlas', '99. Calcul expérimental Atlas', 'Un réseau de neurones'], ['noyau-central', '100. Noyau central', 'Le cœur du campus']].map(([id, n, t]) => `<button class="qg-tile annexe-tile" data-view="${id}"><span class="qg-ic">${H.icon(id)}</span><b>${n}</b><span class="hint" style="margin:0">${t}</span></button>`).join('')}</div></section>
        <section class="wing aero" style="--w:#5b8def"><header><span class="stencil" style="color:#5b8def">✈️ Aérospatial</span><span class="hint" style="margin:0">Hangar, atelier spatial, station orbitale, simulateur, tour de contrôle, météo, propulsion, navigation, cartographie, missions</span></header>
          <div class="annexes-grid">${[['hangar-aero', '1. Hangar aéronautique', 'Stockage des appareils'], ['atelier-spatial', '2. Atelier spatial', 'Assemblage de satellites'], ['station-orbitale', '3. Station orbitale', 'Suivi des satellites'], ['simulateur-vol', '4. Simulateur de vol', 'Entraînement virtuel'], ['tour-controle', '5. Tour de contrôle', 'Conflits sur le radar'], ['meteo-aero', '6. Météo aéronautique', 'Décoder un METAR'], ['labo-propulsion', '7. Labo de propulsion', 'L\'équation de la fusée'], ['atelier-navigation', '8. Atelier de navigation', 'Se repérer aux balises VOR'], ['cartographie-orbitale', '9. Cartographie orbitale', 'Couvrir les zones'], ['controle-missions', '10. Contrôle des missions', 'Le tour GO / NO-GO']].map(([id, n, t]) => `<button class="qg-tile annexe-tile" data-view="${id}"><span class="qg-ic">${H.icon(id)}</span><b>${n}</b><span class="hint" style="margin:0">${t}</span></button>`).join('')}</div></section>
        <section class="wing strat" style="--w:#d1495b"><header><span class="stencil" style="color:#d1495b">🎖️ Stratégie et commandement</span><span class="hint" style="margin:0">Stratégie, bunker, renseignement, cartes, coordination, PC mobile, préparation, ressources, débriefing, géopolitique</span></header>
          <div class="annexes-grid">${[['salle-strategie', '11. Salle de stratégie', 'Planifier les opérations'], ['bunker-commandement', '12. Bunker de commandement', 'Le centre de crise'], ['renseignement-strategique', '13. Renseignement stratégique', 'Évaluer les sources'], ['cartes-tactiques', '14. Cartes tactiques', 'Points de passage obligés'], ['coordination-equipes', '15. Coordination des équipes', 'La bonne mission à la bonne équipe'], ['pc-mobile', '16. PC mobile', 'Sécurité sur le terrain'], ['preparation-missions', '17. Préparation des missions', 'Préparer un test d\'intrusion'], ['gestion-ressources', '18. Gestion des ressources', 'Répartir le budget'], ['debriefing', '19. Débriefing stratégique', 'Le retour d\'expérience'], ['simulation-geopolitique', '20. Simulation géopolitique', 'Une crise entre pays fictifs']].map(([id, n, t]) => `<button class="qg-tile annexe-tile" data-view="${id}"><span class="qg-ic">${H.icon(id)}</span><b>${n}</b><span class="hint" style="margin:0">${t}</span></button>`).join('')}</div></section>
        <section class="wing mega" style="--w:#8b5cf6"><header><span class="stencil" style="color:#8b5cf6">🌌 Méga-installations</span><span class="hint" style="margin:0">Fusion, cerveau d'Atlas, base sous-marine, centre orbital, cryogénie, gare souterraine</span></header>
          <div class="annexes-grid">${[['reacteur-fusion', '1. Réacteur à fusion', 'Tenir le plasma stable'], ['chambre-cerveau', '2. Chambre du cerveau d\'Atlas', 'Atlas vu de l\'intérieur'], ['base-sous-marine', '3. Base sous-marine', 'Les câbles sous l\'océan'], ['centre-orbital', '4. Centre orbital', 'Planifier la constellation'], ['labo-cryo', '5. Laboratoire cryogénique', 'Prototypes à −196 °C'], ['gare-souterraine', '6. Gare souterraine', 'Le métro entre les zones']].map(([id, n, t]) => `<button class="qg-tile annexe-tile" data-view="${id}"><span class="qg-ic">${H.icon(id)}</span><b>${n}</b><span class="hint" style="margin:0">${t}</span></button>`).join('')}</div></section>
        <section class="wing immersif" style="--w:#06b6d4"><header><span class="stencil" style="color:#06b6d4">🥽 Installations immersives</span><span class="hint" style="margin:0">Hologramme 360°, VR, planétarium, table de commandement, musée du futur, ascenseur mystérieux</span></header>
          <div class="annexes-grid">${[['salle-holo-360', '17. Salle holographique 360°', 'Manipuler en 3D'], ['simulateur-vr', '18. Simulateur VR', 'Visiter en réalité virtuelle'], ['planetarium', '19. Planétarium numérique', 'Le ciel et le système solaire'], ['table-commandement', '20. Table de commandement', 'Tous les systèmes à la fois'], ['musee-futur', '21. Musée du futur', 'Les technologies du hangar'], ['ascenseur-mysterieux', '22. Ascenseur mystérieux', 'Des étages secrets'], ['detective-room', '🕵️ Detective Room', 'Trois enquêtes à résoudre'], ['escape-sector', '🔐 Escape Sector', 'Énigmes physiques et numériques'], ['city-simulator', '🏙️ City Simulator', 'Une ville qui pousse toute seule'], ['time-observatory', '🔭 Time Observatory', 'Reconstitutions historiques']].map(([id, n, t]) => `<button class="qg-tile annexe-tile" data-view="${id}"><span class="qg-ic">${H.icon(id)}</span><b>${n}</b><span class="hint" style="margin:0">${t}</span></button>`).join('')}</div></section>
        <section class="wing cyberlabs" style="--w:#10b981"><header><span class="stencil" style="color:#10b981">🧪 Nouveaux laboratoires cyber</span><span class="hint" style="margin:0">Malwares, forensics, SOC, réseau, blockchain, IA, cloud, identité</span></header>
          <div class="annexes-grid">${[['malware-museum', '23. Malware Museum', 'Les malwares historiques'], ['forensics-room', '24. Digital Forensics Room', 'Analyser un disque saisi'], ['soc-command', '25. SOC Command Simulator', 'Alertes en temps réel'], ['network-observatory', '26. Network Observatory', 'Les flux réseau animés'], ['blockchain-lab', '27. Blockchain Laboratory', 'Blocs, hachage, minage'], ['ai-security-lab', '28. AI Security Lab', 'Les failles de l\'IA'], ['cloud-arena', '29. Cloud Security Arena', 'Auditer le cloud'], ['identity-lab', '30. Digital Identity Lab', 'Identités et authentification']].map(([id, n, t]) => `<button class="qg-tile annexe-tile" data-view="${id}"><span class="qg-ic">${H.icon(id)}</span><b>${n}</b><span class="hint" style="margin:0">${t}</span></button>`).join('')}</div></section>
        <section class="wing terr" style="--w:#0ea5e9"><header><span class="stencil" style="color:#0ea5e9">🌍 Territoires étendus</span><span class="hint" style="margin:0">Une ville, un bunker, le monde entier, une usine de robots, les abysses et un port spatial</span></header>
          <div class="annexes-grid">${[['cyber-city', '1. Cyber City', 'Mini-ville à bâtir et protéger'], ['bunker-alpha', '2. Bunker Alpha', 'Sas, empreinte, autonomie'], ['world-control', '3. World Control', 'Le monde en temps réel'], ['robot-factory', '4. Robot Factory', 'Fabriquer des robots'], ['deep-ocean', '5. Deep Ocean Lab', 'Explorer les abysses'], ['spaceport-51', '6. Spaceport 51', 'Terminal spatial']].map(([id, n, t]) => `<button class="qg-tile annexe-tile" data-view="${id}"><span class="qg-ic">${H.icon(id)}</span><b>${n}</b><span class="hint" style="margin:0">${t}</span></button>`).join('')}</div></section>
        <section class="wing evts" style="--w:#ef4444"><header><span class="stencil" style="color:#ef4444">🚨 Événements spéciaux</span><span class="hint" style="margin:0">Dix événements qui débordent sur tout le hangar, jusqu'au Final Protocol</span></header>
          <div class="annexes-grid">${[['centre-evenements', '🎛️ Centre des événements', 'État, surprises, rejouer'], ['code-red', '41. Code Red', 'Alerte générale dans le hangar'], ['blackout', '42. Blackout Protocol', 'Panne électrique générale'], ['transmission', '43. Unknown Transmission', 'Un signal mystérieux'], ['ghost-atlas', '44. Ghost in Atlas', 'Atlas se comporte bizarrement'], ['project-eclipse', '45. Project Eclipse', 'Un projet confidentiel découvert'], ['lost-personnel', '46. Lost Personnel', 'Une employée a disparu'], ['sector-lockdown', '47. Sector Lockdown', 'Une zone devient inaccessible'], ['first-contact', '48. First Contact', 'Une intelligence inconnue'], ['time-anomaly', '49. Time Anomaly', 'Des événements qui se répètent'], ['final-protocol', '50. The Final Protocol', 'La mission ultime du hangar']].map(([id, n, t]) => `<button class="qg-tile annexe-tile" data-view="${id}"><span class="qg-ic">${H.icon(id)}</span><b>${n}</b><span class="hint" style="margin:0">${t}</span></button>`).join('')}</div></section>
        <section class="wing ident" style="--w:#eab308"><header><span class="stencil" style="color:#eab308">🪪 Identité du hangar</span><span class="hint" style="margin:0">Bourse, annuaire, réputation, départements, classement, musée, HNN, passeport, succès secrets, hangar vivant</span></header>
          <div class="annexes-grid">${[['bourse', '51. Hangar Stock Exchange', 'Bourse interne des ressources'], ['annuaire', '52. Personnel Directory', 'Fiches du personnel et organigramme'], ['reputation', '53. Hangar Reputation', 'Réputation auprès des organisations'], ['guerre-departements', '54. Department Wars', 'Compétition entre départements'], ['classement-global', '55. Global Ranking', 'Classement des visiteurs et enquêteurs'], ['musee-technologies', '56. Technology Museum', 'Les inventions débloquées'], ['hnn', '57. Hangar News Network', 'La chaîne d\'info interne'], ['passeport', '58. Visitor Passport', 'Passeport et historique'], ['succes-secrets', '59. Secret Achievements', 'Succès invisibles à découvrir'], ['living-hangar', '60. Living Hangar', 'Décisions et installations vivantes']].map(([id, n, t]) => `<button class="qg-tile annexe-tile" data-view="${id}"><span class="qg-ic">${H.icon(id)}</span><b>${n}</b><span class="hint" style="margin:0">${t}</span></button>`).join('')}</div></section>
        <section class="wing cmd51" style="--w:#dc2626"><header><span class="stencil" style="color:#dc2626">🎖️ Commandement des opérations</span><span class="hint" style="margin:0">COMMANDER 51, briefing, crises, planning, chaîne de commandement, autorisations, direction, état général, replay, stratégie</span></header>
          <div class="annexes-grid">${[['commander-51', '1. COMMANDER 51', 'Superviser toutes les opérations'], ['briefing-room', '2. Briefing Room', 'La réunion avant chaque mission'], ['situation-room', '3. Situation Room', 'Visualiser les crises et décider'], ['operations-board', '4. Operations Board', 'Planifier avec plusieurs équipes'], ['command-chain', '5. Command Chain', 'Organigramme hiérarchique interactif'], ['mission-authorization', '6. Mission Authorization', 'Autoriser les opérations'], ['executive-dashboard', '7. Executive Dashboard', 'Le tableau de bord de la direction'], ['global-status-wall', '8. Global Status Wall', 'L\'état de toutes les installations'], ['operations-replay', '9. Operations Replay', 'Revoir les opérations passées'], ['strategic-decisions', '10. Strategic Decisions', 'Décider de l\'avenir du hangar']].map(([id, n, t]) => `<button class="qg-tile annexe-tile" data-view="${id}"><span class="qg-ic">${H.icon(id)}</span><b>${n}</b><span class="hint" style="margin:0">${t}</span></button>`).join('')}</div></section>
        <section class="wing avtech" style="--w:#06b6d4"><header><span class="stencil" style="color:#06b6d4">🔮 Technologies avancées</span><span class="hint" style="margin:0">HoloOS, Quantum Gate, ExoTech, IA, Chimera, interface neuronale, matériaux, photonique, capsules, prototypes</span></header>
          <div class="annexes-grid">${[['holoos', '11. HoloOS', 'Le système d\'exploitation holographique'], ['quantum-gate', '12. Quantum Gate', 'Portail vers les simulations avancées'], ['exotech', '13. ExoTech', 'Concevoir des exosquelettes'], ['synthetic-intelligence', '14. Synthetic Intelligence', 'Expérimenter avec des IA spécialisées'], ['project-chimera', '15. Project Chimera', 'Assembler des technologies expérimentales'], ['neural-interface', '16. Neural Interface', 'Interface cerveau-machine simulée'], ['matter-lab', '17. Matter Lab', 'Créer des matériaux'], ['photon-engine', '18. Photon Engine', 'Calculer avec la lumière'], ['time-capsule', '19. Time Capsule', 'Archiver les versions du hangar'], ['prototype-registry', '20. Prototype Registry', 'Le catalogue des inventions']].map(([id, n, t]) => `<button class="qg-tile annexe-tile" data-view="${id}"><span class="qg-ic">${H.icon(id)}</span><b>${n}</b><span class="hint" style="margin:0">${t}</span></button>`).join('')}</div></section>
      </div>
      <p class="hint" style="margin-top:10px">Voyant vert : salle déjà ouverte.</p>`;
    H.$$('[data-room]', v).forEach(t => t.onclick = () => go(t.dataset.room));
    H.$$('[data-view]', v).forEach(t => t.onclick = () => go(t.dataset.view));
    H.$$('.quai-zone [data-view], .annexes [data-view], .soussol [data-view], .labos [data-view], .restreinte [data-view], .gestion [data-view], .cabinet [data-view], .speciales [data-view], .atlasint [data-view], .vie [data-view], .progression [data-view], .vivant [data-view], .techniques [data-view], .sciences [data-view], .secu [data-view], .infoav [data-view], .jeux [data-view], .explo [data-view], .comms [data-view], .forma [data-view], .logi [data-view], .myst [data-view], .confort [data-view], .futur [data-view], .aero [data-view], .strat [data-view], .mega [data-view], .immersif [data-view], .cyberlabs [data-view], .terr [data-view], .evts [data-view], .ident [data-view], .cmd51 [data-view], .avtech [data-view]', v).forEach(t => t.onclick = () => go(t.dataset.view));
    H.$('#hall-visite', v).onclick = () => H.visite.demarrer();
    H.$('#hall-carte', v).onclick = () => H.surprises.cartePostale();
    H.$('[data-qg="atlas"]', v).onclick = () => Atlas.open();
    H.$('#hall-atlas', v).onclick = () => Atlas.open();
    H.$('#hall-search', v).onclick = () => palette.open();
    H.carteHall?.(v);
    requestAnimationFrame(() => { H.life?.start(H.$('.hangar', v)); H.ambiance?.hall(H.$('.hangar', v)); H.nuit?.hall(H.$('.hangar', v)); H.visite?.hall(H.$('.hangar', v)); H.tableau?.hall(H.$('.hangar', v)); H.interieur?.hall(H.$('.hangar', v)); });
    if (H.foyer && H.config?.foyerUrl) H.foyer.fetchMessages().then(r => {
      const el = H.$('#hall-foyer', v); if (!el || !el.isConnected) return;
      const nouv = Math.max(0, r.messages.length - H.foyer.vu()), der = r.messages[r.messages.length - 1];
      el.textContent = der ? `${r.messages.length} message(s) au mur · dernier de ${der.pseudo} : « ${der.message.slice(0, 50)}${der.message.length > 50 ? '…' : ''} »` : 'Le mur est vide : sois le premier !';
      if (nouv) { const b = document.createElement('span'); b.className = 'foyer-new'; b.textContent = nouv + ' nouveau' + (nouv > 1 ? 'x' : ''); el.closest('.foyer-tile').appendChild(b); }
    }).catch(() => {});
    const qi = setInterval(() => { const el = H.$('#hall-quai-left', v); if (!el || !el.isConnected) return clearInterval(qi); el.textContent = H.quai.left(); H.$('#hall-quai-n', v).textContent = H.quai.waiting(); }, 1000);
  }

  /* ---------- routeur ---------- */
  function render() {
    let raw = location.hash.slice(1) || 'hall';
    if (raw === 'carnet') { history.replaceState(null, '', '#journal'); raw = 'journal'; }
    const [id, tab] = H.views[raw] || H.rooms[raw] ? [raw, null] : raw.split(/-(.+)/);
    H.life?.stop(); H.ambiance?.stop(); H.nuit?.stop(); H.visite?.stop(); H.tableau?.stop(); document.querySelector('.tableau')?.remove(); H.interieur?.stop();
    const v = H.$('#view'); v.innerHTML = ''; window.scrollTo(0, 0);
    const room = H.rooms[id], view = H.views[id];
    H.current = room || view ? id : 'hall'; H.lastResult = '';
    H.$('#crumbs').innerHTML = room ? `<a href="#">Hall</a> / ${wingOf(id)} / Salle ${room.num} — ${room.name}` : view ? `<a href="#">Hall</a> / ${view.zone || 'Quartier général'} / ${view.title}` : '';
    H.wantTab = tab || null;
    if (view) view.render(v);
    else if (!room) hall(v);
    else {
      H.journal.visit(id);
      const head = document.createElement('div'); head.className = 'room-head';
      const w = WINGS.find(x => x.rooms.includes(id)) || {};
      head.innerHTML = `<div><div class="stencil" style="color:${w.color}">${wingOf(id)} · Salle ${room.num}</div><h1>${room.name}</h1><p>${room.intro}</p>${H.quai.strip(id)}</div>` + H.banner(id, w.color || '#f2c230');
      head.style.setProperty('--w', w.color || '#f2c230');
      const body = document.createElement('div'); v.append(head, body); room.render(body);
    }
    Atlas.setRoom(H.current);
  }
  function qgSub(id) {
    const d = H.journal.data;
    if (id === 'saisons' && H.saisons) { const S = H.saisons.SAISONS[H.saisons.courante()], e = H.saisons.actifs(); return `${S.em} ${S.nom}${e.length ? ' · ' + e.map(x => x[2]).join(' ') : ''}`; }
    if (id === 'journal') return `${d.entries.length} récit(s) · ${H.notebook.list().length} épinglé(s)`;
    if (id === 'missions') { let st = {}; try { st = JSON.parse(localStorage.getItem('h51-missions') || '{}'); } catch {} const M = H.views.missions.MISSIONS; return `${M.filter(m => m.steps.every((_, i) => st[m.id + i])).length}/${M.length} résolue(s)`; }
    if (id === 'trophees') return `${Object.keys(d.badges).length}/${H.journal.BADGES.length} trophées`;
    if (id === 'regie') return 'Sauvegardes et ambiance';
    if (id === 'quetes') { const q = H.equipe.quetes(); return `${q.filter(x => x.ok).length}/3 cette semaine`; }
    if (id === 'classement') return 'Top 10 des agents';
    if (id === 'calendrier') return H.surprises.dispo() ? (H.surprises.avent() ? '🎄 Une case t\'attend !' : '🎁 Un cadeau t\'attend !') : 'Reviens demain';
    if (id === 'securite') return H.securite.alerte() ? '🚨 ALERTE INTRUSION' : 'Caméras · Badges · Exercices';
    if (id === 'directeur') return H.directeur.ouvert() ? '🔓 Accès autorisé' : '🔒 Réservé au grade Expert';
    if (id === 'badge') { const g = H.equipe.grade(); return `${g.nom} · ${g.xp} points`; }
    if (id === 'bureau-atlas') return 'Rapports · cours · examens';
    if (id === 'equipe-hangar') { const n = (H.employes?.EMP || []).filter(e => H.employes.lieu(e)).length; return `${n} employé(s) présent(s) · robot R-51`; }
    if (id === 'inconnu') { const s = H.inconnu?.load(); return s?.resolu ? '◐ démasqué' : `${Object.keys(s?.trouves || {}).length}/${H.inconnu?.INDICES.length || 7} messages de ◐`; }
    return '';
  }
  H.rerender = () => render();
  const wingOf = id => (WINGS.find(w => w.rooms.includes(id)) || {}).name || '';
  function go(id, tab) { location.hash = id === 'hall' ? '' : id + (tab ? '-' + tab : ''); }

  /* ---------- recherche rapide (Ctrl K) ---------- */
  const palette = (() => {
    // inventaire : on rend chaque salle hors écran une fois pour lister ses onglets
    const items = [];
    const saved = H.current;
    LAYOUT.forEach(id => {
      const r = H.rooms[id], tmp = document.createElement('div');
      H.current = 'hall';
      try { r.render(tmp); } catch {}
      const tabs = H.$$('.tab', tmp).map(t => [t.dataset.tab, t.textContent]);
      const kw = (r.kb || []).flatMap(k => k[0]).join(' ');
      if (!tabs.length) items.push({ id, tab: null, label: r.name, sub: r.tools, kw });
      tabs.forEach(([tid, tl]) => items.push({ id, tab: tid, label: tl, sub: `Salle ${r.num} · ${r.name}`, kw: kw + ' ' + r.tools }));
    });
    H.current = saved; H.lastResult = '';
    items.push({ id: 'journal', tab: null, label: 'Journal de bord', sub: 'Quartier général · récits, chronologie, succès', kw: 'carnet notes rapport export aventures memoire badges' });
    items.push({ id: 'missions', tab: null, label: 'Missions', sub: 'Quartier général · affaires à résoudre', kw: 'enquete jeu scenario defi' });
    items.push({ id: 'trophees', tab: null, label: 'Salle des trophées', sub: 'Quartier général · succès en vitrine', kw: 'badges succes grade' });
    items.push({ id: 'quai', tab: null, label: 'Quai de chargement', sub: 'Colis à ouvrir et distribuer toutes les 30 minutes', kw: 'colis livraison paquet distribuer' });
    items.push({ id: 'foyer', tab: null, label: 'Le Foyer', sub: 'Salle commune · laisser un message', kw: 'message livre d or commentaire salle commune' });
    items.push({ id: 'toit', tab: null, label: 'Le toit', sub: 'Héliport, panneaux solaires, antennes, télescope', kw: 'helicoptere heliport etoiles solaire antenne' });
    items.push({ id: 'garage', tab: null, label: 'Le garage', sub: 'Les véhicules du hangar et leur entretien', kw: 'voiture camion drone vehicule entretien' });
    items.push({ id: 'cafeteria', tab: null, label: 'La cafétéria', sub: 'Café, menu du jour, borne d\'arcade Hameçon Express', kw: 'cafe arcade jeu phishing menu pause' });
    items.push({ id: 'datacenter', tab: null, label: 'Le data center', sub: 'Sous-sol : baies, climatisation, carte thermique', kw: 'serveurs temperature clim pue refroidissement sous-sol' });
    items.push({ id: 'groupe', tab: null, label: 'Le groupe électrogène', sub: 'Sous-sol : onduleurs et secours électrique', kw: 'courant coupure onduleur ups energie sous-sol' });
    items.push({ id: 'archives', tab: null, label: 'La salle des archives', sub: 'Sous-sol : sauvegardes et restauration', kw: 'sauvegarde backup restauration bande 3-2-1 rancongiciel sous-sol' });
    items.push({ id: 'quetes', tab: null, label: 'Quêtes de la semaine', sub: 'Trois défis qui changent chaque lundi', kw: 'defi quete semaine objectif xp' });
    items.push({ id: 'badge', tab: null, label: 'Badge d\'employé', sub: 'Ta carte du hangar, ton avatar et ton grade', kw: 'avatar carte profil grade niveau pseudo' });
    items.push({ id: 'atelier', tab: null, label: 'L\'atelier', sub: 'Impression 3D et labo électronique : assembler des montages', kw: 'raspberry pi sdr radio esp32 montage electronique impression 3d' });
    items.push({ id: 'reparation', tab: null, label: 'Atelier réparation', sub: 'Démonter, réparer et remonter un ordinateur portable', kw: 'reparer batterie demontage remontage ventilateur pate thermique ssd ram pile cmos vis' });
    items.push({ id: 'securite', tab: null, label: 'PC Sécurité', sub: 'Vidéosurveillance et alertes intrusion', kw: 'camera intrus intrusion badge alarme videosurveillance securite physique' });
    items.push({ id: 'boutique', tab: null, label: 'La boutique', sub: 'Dépenser ses gains en décorations pour le hangar', kw: 'acheter argent decoration plante chat neon aquarium feu artifice' });
    items.push({ id: 'calendrier', tab: null, label: 'Calendrier de l\'Avent · cadeau du jour', sub: 'Une astuce et une prime par jour', kw: 'cadeau noel avent calendrier surprise' });
    items.push({ id: 'pneumatique', tab: null, label: 'Le pneumatique', sub: 'Messages codés à déchiffrer chaque jour', kw: 'message code chiffre cesar base64 binaire morse decoder' });
    items.push({ id: 'conduits', tab: null, label: 'Conduits d\'aération', sub: 'Labyrinthe dans le noir jusqu\'à la salle des serveurs', kw: 'labyrinthe conduit ventilation jeu' });
    items.push({ id: 'classement', tab: null, label: 'Classement des agents', sub: 'Top 10 partagé entre tous les visiteurs', kw: 'score classement top meilleurs record' });
    items.push({ id: 'reconnaissance', tab: null, label: 'Drone de reconnaissance', sub: 'Explorer les salles', kw: 'drone exploration materiaux indice fragment' });
    items.push({ id: 'fabrication', tab: null, label: 'Atelier de fabrication', sub: 'Équipement et poste de travail', kw: 'fabriquer craft recette poste equipement' });
    items.push({ id: 'secret', tab: null, label: 'Sous-sol secret', sub: 'Défis avancés (niveau -2)', kw: 'secret cache defi avance xor md5 niveau -2' });
    items.push({ id: 'threatintel', tab: null, label: 'Cellule Threat Intelligence', sub: 'IOC, IP, domaines, APT', kw: 'threat intel ioc ip domaine apt mitre attack flux typosquatting' });
    items.push({ id: 'malware', tab: null, label: 'Laboratoire malware', sub: 'Analyse statique : hash, chaînes, PE, YARA', kw: 'malware sha256 hash strings pe yara entropie analyse statique' });
    items.push({ id: 'pcaplab', tab: null, label: 'Laboratoire réseau PCAP', sub: 'Filtres Wireshark et enquêtes', kw: 'pcap wireshark filtre dns tunnel beacon scan port' });
    items.push({ id: 'dfir', tab: null, label: 'Laboratoire DFIR', sub: 'Enquête sur incident et rapport', kw: 'dfir forensic incident chronologie timeline journaux artefacts prefetch rapport' });
    items.push({ id: 'cloudlab', tab: null, label: 'Cloud Attack & Defense', sub: 'IAM, buckets, CloudTrail', kw: 'cloud aws iam bucket s3 cloudtrail politique permission' });
    items.push({ id: 'adlab', tab: null, label: 'Laboratoire Active Directory', sub: 'Domaine, groupes, Kerberos', kw: 'active directory ad kerberos domaine groupe gpo kerberoasting bloodhound' });
    items.push({ id: 'commandement', tab: null, label: 'Le centre de commandement', sub: 'Carte de toutes les installations', kw: 'carte plan commandement installations etat alertes' });
    items.push({ id: 'coeur', tab: null, label: 'Le cœur informatique', sub: 'Serveur central', kw: 'coeur serveur central noyau puissance' });
    items.push({ id: 'abandonne', tab: null, label: 'Le laboratoire abandonné', sub: 'Projet ÉCHO, 1989', kw: 'abandonne vieux terminal echo histoire creeper morris brain' });
    items.push({ id: 'bunker', tab: null, label: 'Le bunker', sub: 'Porte blindée à code secret', kw: 'bunker code porte crise plan incident' });
    items.push({ id: 'cameras', tab: null, label: 'Mur de caméras', sub: 'Vidéosurveillance de toutes les salles', kw: 'camera video surveillance ecran' });
    items.push({ id: 'interphone', tab: null, label: 'Interphone général', sub: 'Diffuser une annonce', kw: 'interphone annonce micro haut-parleur message' });
    items.push({ id: 'ascenseur', tab: null, label: 'Ascenseur', sub: 'Changer d\'étage', kw: 'ascenseur etage niveau monter descendre' });
    items.push({ id: 'terminal', tab: null, label: 'Terminal central', sub: 'Console de commande du hangar', kw: 'terminal console commande shell admin' });
    items.push({ id: 'maintenance', tab: null, label: 'Maintenance', sub: 'Machines en panne', kw: 'maintenance panne reparer machine usure' });
    items.push({ id: 'electricite', tab: null, label: 'Tableau électrique', sub: 'Circuits et générateurs', kw: 'electricite courant disjoncteur groupe electrogene onduleur' });
    items.push({ id: 'meteo', tab: null, label: 'Station météo', sub: 'Choisir le temps', kw: 'meteo temps pluie soleil neige orage' });
    items.push({ id: 'bureau-atlas', tab: null, label: 'Le bureau d\'Atlas', sub: 'Rapports, cours, examens, PDF', kw: 'atlas rapport cours examen pdf competences recommandation' });
    items.push({ id: 'equipe-hangar', tab: null, label: 'L\'équipe du hangar', sub: 'Employés et robot R-51', kw: 'employe equipe personnage robot r51' });
    items.push({ id: 'inconnu', tab: null, label: 'Le dossier ◐', sub: 'Le personnage mystérieux', kw: 'mystere inconnu message indice enigme' });
    items.push({ id: 'histoire', tab: null, label: 'Les archives historiques', sub: 'Grandes cyberattaques', kw: 'histoire attaque wannacry notpetya stuxnet morris solarwinds log4shell' });
    items.push({ id: 'supervision', tab: null, label: 'Supervision technique', sub: 'Tableau de bord des installations', kw: 'supervision dashboard etat installations' });
    items.push({ id: 'serveurs-gestion', tab: null, label: 'Gestion des serveurs', sub: 'État et température des serveurs', kw: 'serveur charge cpu temperature redemarrer' });
    items.push({ id: 'refroidissement', tab: null, label: 'Centre de refroidissement', sub: 'Climatisation du data center', kw: 'refroidissement clim temperature surchauffe crac' });
    items.push({ id: 'centrale', tab: null, label: 'Centrale énergétique', sub: 'Consommation électrique', kw: 'energie consommation kw pue cout' });
    items.push({ id: 'entrepot', tab: null, label: 'Entrepôt logistique', sub: 'Pièces et stocks', kw: 'entrepot stock piece commande logistique' });
    items.push({ id: 'acces-centre', tab: null, label: 'Centre des accès', sub: 'Badges, autorisations, visiteurs', kw: 'acces badge autorisation visiteur zone moindre privilege' });
    items.push({ id: 'briefing', tab: null, label: 'Salle de briefing', sub: 'Bulletin du jour', kw: 'briefing bulletin objectifs jour' });
    items.push({ id: 'incidents', tab: null, label: 'Centre des incidents', sub: 'Incidents et priorités', kw: 'incident priorite ticket statut' });
    items.push({ id: 'planification', tab: null, label: 'Salle de planification', sub: 'Préparer des opérations', kw: 'planification operation objectif risque' });
    items.push({ id: 'personnel', tab: null, label: 'Gestion du personnel', sub: 'Rôles et horaires', kw: 'personnel role equipe horaire astreinte' });
    items.push({ id: 'projets', tab: null, label: 'Bureau des projets', sub: 'Projets et tâches', kw: 'projet tache kanban' });
    items.push({ id: 'saisons', tab: null, label: 'Le calendrier des saisons', sub: 'Événements, missions et récompenses', kw: 'saison hiver printemps ete automne noel avent halloween evenement' });
    items.push({ id: 'h51os', tab: null, label: 'H51 OS', sub: 'Le système d\'exploitation du hangar', kw: 'os systeme bureau terminal fichiers navigateur ordinateur taches' });
    items.push({ id: 'reseau-hangar', tab: null, label: 'Le réseau du hangar', sub: 'VLAN, pare-feu et incidents', kw: 'reseau vlan sous-reseau pare-feu firewall regle segmentation incident ver ddos' });
    items.push({ id: 'naval', tab: null, label: 'Centre de commandement naval', sub: 'Flotte et cartes tactiques fictives', kw: 'naval marine navire flotte ais gnss port carte tactique' });
    items.push({ id: 'satellite', tab: null, label: 'Station satellite', sub: 'Satellites, liaisons et incidents spatiaux', kw: 'satellite espace orbite station sol eruption solaire brouillage' });
    items.push({ id: 'coffre-fort', tab: null, label: 'Coffre-fort numérique', sub: 'Preuves, rapports et documents chiffrés', kw: 'coffre fort chiffre document preuve rapport archive' });
    items.push({ id: 'robotique', tab: null, label: 'Laboratoire robotique', sub: 'Construire et programmer des robots', kw: 'robot programmer robotique algorithme boucle' });
    items.push({ id: 'renseignement', tab: null, label: 'Centre de renseignement', sub: 'Relier informations et événements', kw: 'renseignement correlation graphe lien ioc entite' });
    items.push({ id: 'secours', tab: null, label: 'Centre de secours', sub: 'Urgences internes et exercices', kw: 'secours urgence incendie evacuation exercice defibrillateur' });
    items.push({ id: 'atlas-radar', tab: null, label: 'Atlas Radar', sub: 'Carte des événements', kw: 'radar carte evenements activite' });
    items.push({ id: 'atlas-predict', tab: null, label: 'Atlas Predict', sub: 'Anticiper pannes et risques', kw: 'prediction panne risque anticiper prevision' });
    items.push({ id: 'atlas-translator', tab: null, label: 'Atlas Translator', sub: 'Traduire journaux et rapports', kw: 'traduire traduction anglais langue commande glossaire' });
    items.push({ id: 'atlas-voice', tab: null, label: 'Atlas Voice Control', sub: 'Commander à la voix', kw: 'voix vocal micro parler commande' });
    items.push({ id: 'atlas-memory', tab: null, label: 'Atlas Memory Core', sub: 'Mémoire organisée d\'Atlas', kw: 'memoire souvenir projet mission personne' });
    items.push({ id: 'atlas-lab', tab: null, label: 'Atlas Laboratory', sub: 'Comparer des modèles Ollama', kw: 'ollama modele ia llm comparer local' });
    items.push({ id: 'atlas-agents', tab: null, label: 'Atlas Agents', sub: 'Assistants spécialisés', kw: 'agents soc dfir red team osint dev teacher' });
    items.push({ id: 'atlas-autopilot', tab: null, label: 'Atlas Autopilot', sub: 'Rapports et prochaines étapes', kw: 'autopilot automatique rapport situation validation' });
    items.push({ id: 'agenda', tab: null, label: 'Calendrier du hangar', sub: 'Événements, rendez-vous et échéances', kw: 'agenda calendrier rendez-vous echeance planning date' });
    items.push({ id: 'messagerie', tab: null, label: 'Messagerie interne', sub: 'Atlas et les employés virtuels', kw: 'messagerie message employe discussion chat' });
    items.push({ id: 'journal-meteo', tab: null, label: 'Journal météo', sub: 'Historique des conditions', kw: 'meteo historique temps ambiance pluie neige' });
    items.push({ id: 'annonces', tab: null, label: 'Tableau des annonces', sub: 'Informations et nouveautés', kw: 'annonce information nouveaute affichage' });
    items.push({ id: 'detente', tab: null, label: 'Salle de détente', sub: 'Mini-jeux, musique et repos', kw: 'detente pause jeu musique serpent snake respiration' });
    items.push({ id: 'photomaton', tab: null, label: 'Photomaton', sub: 'Photos du hangar et galerie', kw: 'photo photomaton capture galerie souvenir' });
    items.push({ id: 'personnalisation', tab: null, label: 'Atelier de personnalisation', sub: 'Couleurs, éclairages, enseignes', kw: 'personnaliser couleur eclairage enseigne decoration theme' });
    items.push({ id: 'livre-or', tab: null, label: 'Livre d\'or', sub: 'Messages des visiteurs', kw: 'livre or visiteur signature message' });
    items.push({ id: 'centre-courrier', tab: null, label: 'Centre de courrier', sub: 'Messages, interventions, récompenses', kw: 'courrier lettre intervention recompense prime' });
    items.push({ id: 'chronique', tab: null, label: 'Chronique du hangar', sub: 'La gazette automatique', kw: 'chronique gazette journal recit histoire' });
    items.push({ id: 'defis', tab: null, label: 'Défis quotidiens et hebdomadaires', sub: 'Une activité par jour, une opération par semaine', kw: 'defi quotidien hebdomadaire operation serie challenge' });
    items.push({ id: 'passe-saison', tab: null, label: 'Passe de saison', sub: 'Récompenses de la saison', kw: 'passe saison palier recompense battle pass' });
    items.push({ id: 'arbre-techno', tab: null, label: 'Arbre technologique', sub: 'Débloquer des améliorations', kw: 'arbre technologie recherche amelioration' });
    items.push({ id: 'certifications', tab: null, label: 'Compétences certifiées', sub: 'Valider des domaines techniques', kw: 'certification certificat examen competence domaine' });
    items.push({ id: 'collection-logiciels', tab: null, label: 'Collection de logiciels', sub: 'Applications fictives à débloquer', kw: 'collection logiciel application rare' });
    items.push({ id: 'hall-of-fame', tab: null, label: 'Hall of Fame', sub: 'Meilleurs résultats', kw: 'hall of fame record meilleur honneur titre' });
    items.push({ id: 'records', tab: null, label: 'Historique des records', sub: 'Performances dans le temps', kw: 'record historique performance score' });
    items.push({ id: 'grades-secrets', tab: null, label: 'Grades secrets', sub: 'Titres rares', kw: 'grade secret titre rare cache' });
    items.push({ id: 'mode-expert', tab: null, label: 'Mode expert', sub: 'Scénarios sans assistance', kw: 'expert difficile scenario sans aide chrono' });
    items.push({ id: 'monde-connecte', tab: null, label: 'Le monde connecté', sub: 'Les événements se propagent', kw: 'monde connecte cascade propagation influence reseau energie' });
    items.push({ id: 'ecosysteme', tab: null, label: 'L\'écosystème autonome', sub: 'Employés, machines et Atlas autonomes', kw: 'ecosysteme autonome employes vie simulation' });
    items.push({ id: 'multivers', tab: null, label: 'Le multivers cyber', sub: 'Six univers de simulation', kw: 'multivers univers banque hopital aeroport administration usine militaire portail' });
    items.push({ id: 'sous-station', tab: null, label: 'Sous-station électrique', sub: 'Distribution de l\'énergie', kw: 'sous-station transformateur haute tension 20 kv tgbt consignation electricite' });
    items.push({ id: 'traitement-eaux', tab: null, label: 'Station de traitement des eaux', sub: 'Gestion des ressources', kw: 'eau traitement ph legionelle refroidissement boucle dosage' });
    items.push({ id: 'ventilation', tab: null, label: 'Centre de ventilation', sub: 'Contrôle de l\'air', kw: 'ventilation air co2 filtre desenfumage cta' });
    items.push({ id: 'centrale-secours', tab: null, label: 'Centrale de secours', sub: 'Alimentation en cas de panne', kw: 'secours groupe electrogene onduleur fioul inverseur essai' });
    items.push({ id: 'recup-composants', tab: null, label: 'Centre de recyclage et de récupération', sub: 'Récupération des composants', kw: 'recyclage recuperation composants demontage effacement disque deee' });
    items.push({ id: 'tunnel', tab: null, label: 'Tunnel technique', sub: 'Circulation entre les installations', kw: 'tunnel galerie souterrain itineraire inspection ronde' });
    items.push({ id: 'anti-incendie', tab: null, label: 'Centre anti-incendie', sub: 'Protection des infrastructures', kw: 'incendie feu extincteur ssi detection gaz inerte permis de feu' });
    items.push({ id: 'machinerie-ascenseurs', tab: null, label: 'Station des ascenseurs', sub: 'Gestion des niveaux', kw: 'ascenseur machinerie cabine pompier bloque frein' });
    items.push({ id: 'quantique', tab: null, label: 'Physique quantique', sub: 'Qubits et clé quantique', kw: 'quantique qubit superposition bb84 cle quantique hadamard' });
    items.push({ id: 'calcul-scientifique', tab: null, label: 'Centre de calcul', sub: 'Supercalculateur et Amdahl', kw: 'calcul supercalculateur hpc cluster amdahl ordonnancement parallele' });
    items.push({ id: 'nanotech', tab: null, label: 'Nanotechnologie', sub: 'Échelles et lithographie', kw: 'nanotechnologie nanometre echelle lithographie gravure puce' });
    items.push({ id: 'microscopie', tab: null, label: 'Microscopie électronique', sub: 'Implant matériel dans une puce', kw: 'microscope electronique puce implant materiel cheval de troie hardware' });
    items.push({ id: 'climat', tab: null, label: 'Simulation climatique', sub: 'Forçage, CO₂ et PUE', kw: 'climat simulation co2 rechauffement pue empreinte carbone' });
    items.push({ id: 'robotique-medicale', tab: null, label: 'Robotique médicale', sub: 'Latence et commandes signées', kw: 'robot medical bras teleoperation latence signature commande hmac' });
    items.push({ id: 'materiaux', tab: null, label: 'Analyse des matériaux', sub: 'Identifier des échantillons', kw: 'materiaux densite cuivre silicium analyse echantillon' });
    items.push({ id: 'biotech', tab: null, label: 'Biotechnologie fictive', sub: 'ADN et stockage de données', kw: 'adn biotech sequence stockage donnees bioinformatique' });
    items.push({ id: 'energie-labo', tab: null, label: 'Expérimentation énergétique', sub: 'Micro-réseau solaire et éolien', kw: 'energie solaire eolien batterie micro reseau autonomie' });
    items.push({ id: 'observatoire', tab: null, label: 'Observatoire astronomique', sub: 'Lune et constellations', kw: 'observatoire astronomie lune constellation etoiles telescope' });
    items.push({ id: 'biometrie', tab: null, label: 'Contrôle biométrique', sub: 'FAR, FRR et vie privée', kw: 'biometrie empreinte far frr eer seuil rgpd' });
    items.push({ id: 'badges-centre', tab: null, label: 'Gestion des badges', sub: 'Audit et cycle de vie', kw: 'badge parc audit revocation cycle de vie rfid' });
    items.push({ id: 'perimetre', tab: null, label: 'Surveillance périmétrique', sub: 'Clôture et levée de doute', kw: 'perimetre cloture detecteur levee de doute intrusion' });
    items.push({ id: 'nac', tab: null, label: 'Accès réseau (NAC)', sub: '802.1X et VLAN', kw: 'nac 802.1x vlan quarantaine controle acces reseau mab' });
    items.push({ id: 'poste-visiteurs', tab: null, label: 'Sécurité des visiteurs', sub: 'Accueil et ingénierie sociale', kw: 'visiteur accueil talonnage tailgating ingenierie sociale' });
    items.push({ id: 'centrale-alarmes', tab: null, label: 'Contrôle des alarmes', sub: 'Prioriser et escalader', kw: 'alarme priorite escalade acquittement fatigue alerte' });
    items.push({ id: 'incidents-physiques', tab: null, label: 'Incidents physiques', sub: 'Main courante et procédures', kw: 'incident physique main courante fuite vol porte' });
    items.push({ id: 'confinement', tab: null, label: 'Confinement informatique', sub: 'Isoler et préserver les preuves', kw: 'confinement isolement preuve forensic hash chaine de possession faraday' });
    items.push({ id: 'verif-equipements', tab: null, label: 'Vérification des équipements', sub: 'Station blanche et intégrité', kw: 'verification equipement station blanche usb firmware supply chain' });
    items.push({ id: 'protection-donnees', tab: null, label: 'Protection des données', sub: 'Classification et 3-2-1', kw: 'protection donnees classification sauvegarde 3-2-1 rgpd' });
    items.push({ id: 'virtualisation', tab: null, label: 'Centre de virtualisation', sub: 'Hyperviseurs, migration, HA', kw: 'virtualisation vm hyperviseur migration haute disponibilite esx vmware proxmox' });
    items.push({ id: 'ferme-gpu', tab: null, label: 'Ferme de calcul GPU', sub: 'VRAM et parallélisme', kw: 'gpu carte graphique vram ia calcul parallele' });
    items.push({ id: 'bandotheque', tab: null, label: 'Stockage magnétique', sub: 'Robot de bandes LTO', kw: 'bande lto magnetique robot bandotheque gfs' });
    items.push({ id: 'sauvegarde-hors-ligne', tab: null, label: 'Sauvegarde hors ligne', sub: 'Air gap, RPO et RTO', kw: 'sauvegarde hors ligne air gap immuable rancongiciel rpo rto' });
    items.push({ id: 'replication', tab: null, label: 'Réplication des données', sub: 'Synchrone ou asynchrone', kw: 'replication synchrone asynchrone site de secours distance' });
    items.push({ id: 'conteneurs', tab: null, label: 'Gestion des conteneurs', sub: 'Orchestration et Dockerfile', kw: 'conteneur docker kubernetes pod orchestration dockerfile' });
    items.push({ id: 'embarque', tab: null, label: 'Systèmes embarqués', sub: 'Registres et firmware', kw: 'embarque microcontroleur registre bit led firmware jtag secure boot' });
    items.push({ id: 'compatibilite', tab: null, label: 'Tests de compatibilité', sub: 'Matrice et versions', kw: 'compatibilite tests matrice semver version' });
    items.push({ id: 'compilation', tab: null, label: 'Centre de compilation', sub: 'Chaîne, make, builds reproductibles', kw: 'compilation compilateur make build reproductible editeur de liens' });
    items.push({ id: 'distribues', tab: null, label: 'Systèmes distribués', sub: 'Quorum et élection de chef', kw: 'distribue consensus raft quorum election partition cap' });
    items.push({ id: 'mobile-forensics', tab: null, label: 'Mobile Forensics', sub: 'Téléphone · SMS · apps · réseau', kw: 'mobile forensics telephone smartphone smishing application espion' });
    items.push({ id: 'ics-scada', tab: null, label: 'Laboratoire ICS/SCADA', sub: 'Purdue · Modbus · automates', kw: 'ics scada industriel automate plc modbus purdue' });
    items.push({ id: 'pki', tab: null, label: 'Laboratoire PKI', sub: 'Certificats · chaînes · révocation', kw: 'pki certificat tls chaine confiance autorite revocation csr' });
    items.push({ id: 'code-security', tab: null, label: 'Code Security', sub: 'Revue de code · OWASP', kw: 'code securite revue owasp injection sql xss secret' });
    items.push({ id: 'iam-academy', tab: null, label: 'IAM Academy', sub: 'Droits · revue des accès · MFA', kw: 'iam identite acces droits moindre privilege mfa revue' });
    items.push({ id: 'supply-chain', tab: null, label: 'Supply Chain', sub: 'SBOM · typosquatting · lockfile', kw: 'supply chain dependances sbom typosquatting npm lockfile' });
    items.push({ id: 'terminal-challenge', tab: null, label: 'Terminal Challenge', sub: 'Cinq drapeaux en ligne de commande', kw: 'terminal linux commande ls cat grep find drapeau' });
    items.push({ id: 'code-breaker', tab: null, label: 'Code Breaker', sub: 'Coffre à 4 chiffres et César', kw: 'code breaker mastermind pin cesar chiffrement' });
    items.push({ id: 'escape-room-cyber', tab: null, label: 'Escape Room Cyber', sub: 'Trois salles, dix minutes', kw: 'escape room enigme base64 hash' });
    items.push({ id: 'cyber-arcade', tab: null, label: 'Cyber Arcade', sub: 'Packet Defender', kw: 'arcade jeu packet defender pare feu paquets' });
    items.push({ id: 'memory-forensics', tab: null, label: 'Memory Forensics', sub: 'Processus suspects en mémoire', kw: 'memoire ram volatility processus forensic pslist' });
    items.push({ id: 'duel-atlas', tab: null, label: 'Duel contre Atlas', sub: 'Quiz en face à face', kw: 'duel atlas quiz face a face' });
    items.push({ id: 'carte-monde', tab: null, label: 'Carte du monde extérieur', sub: 'Sites partenaires et expéditions', kw: 'carte monde expedition sites partenaires voyage' });
    items.push({ id: 'arbre-competences', tab: null, label: 'Arbre de compétences', sub: 'Six branches, cinq paliers', kw: 'arbre competences niveaux branches progression' });
    items.push({ id: 'musee-decouvertes', tab: null, label: 'Musée des découvertes', sub: 'Trophées et premières fois', kw: 'musee decouvertes trophees collection vitrines' });
    items.push({ id: 'passages-caches', tab: null, label: 'Passages cachés', sub: 'Six secrets à trouver', kw: 'passages caches secrets easter egg' });
    items.push({ id: 'cycle-vie', tab: null, label: 'Cycle de vie du hangar', sub: 'De la construction à la légende', kw: 'cycle vie age hangar histoire phases' });
    items.push({ id: 'jumeau-numerique', tab: null, label: 'Jumeau numérique', sub: 'Le hangar en direct et ses simulations', kw: 'jumeau numerique digital twin simulation etat direct' });
    items.push({ id: 'radio-longue-portee', tab: null, label: 'Station radio longue portée', sub: 'Ondes courtes et morse', kw: 'radio ondes courtes hf ionosphere morse propagation' });
    items.push({ id: 'com-cryptees', tab: null, label: 'Communications cryptées', sub: 'Diffie-Hellman et homme du milieu', kw: 'chiffrement diffie hellman cle homme du milieu mitm numero de securite' });
    items.push({ id: 'transmission-satellite', tab: null, label: 'Transmission satellite', sub: 'Orbites, latence, bilan de liaison', kw: 'satellite orbite geo leo latence bilan liaison parabole' });
    items.push({ id: 'antennes', tab: null, label: 'Gestion des antennes', sub: 'Choisir et pointer', kw: 'antenne yagi parabole dipole azimut pointage gain' });
    items.push({ id: 'studio-diffusion', tab: null, label: 'Studio de diffusion', sub: 'Flash info vérifié', kw: 'studio diffusion flash info rumeur deepfake verification' });
    items.push({ id: 'traduction-auto', tab: null, label: 'Traduction automatique', sub: 'Glossaire et faux amis', kw: 'traduction anglais vocabulaire faux amis glossaire' });
    items.push({ id: 'telecom', tab: null, label: 'Télécommunications', sub: 'Routage d\'appels et fraudes', kw: 'telecom telephone standard routage sim swap fraude ipbx' });
    items.push({ id: 'reception-signaux', tab: null, label: 'Réception des signaux', sub: 'Spectre et brouilleur', kw: 'sdr spectre signal waterfall brouilleur gps adsb' });
    items.push({ id: 'com-urgence', tab: null, label: 'Communications d\'urgence', sub: 'Plan PACE et crise', kw: 'urgence crise pace communication 112' });
    items.push({ id: 'centre-messagerie', tab: null, label: 'Centre de messagerie', sub: 'SPF, DKIM, DMARC', kw: 'messagerie mail spf dkim dmarc courriel serveur' });
    items.push({ id: 'amphitheatre', tab: null, label: 'Amphithéâtre cyber', sub: 'Cours en diapositives', kw: 'amphitheatre cours magistral osi chiffrement kill chain diapositives' });
    items.push({ id: 'examen', tab: null, label: 'Salle d\'examen technique', sub: '10 questions, note sur 20', kw: 'examen note controle evaluation questions' });
    items.push({ id: 'formation-analystes', tab: null, label: 'Formation des analystes', sub: 'Tri des alertes SOC', kw: 'analyste soc tri alertes faux positif vrai positif niveau 1' });
    items.push({ id: 'simulation-entreprise', tab: null, label: 'Simulation d\'entreprise', sub: 'Jouer le RSSI d\'une PME', kw: 'simulation entreprise rssi budget mesures pme' });
    items.push({ id: 'certification', tab: null, label: 'Centre de certification', sub: 'Certificats imprimables', kw: 'certification certificat diplome parcours imprimer' });
    items.push({ id: 'formation-reseau', tab: null, label: 'Formation réseau', sub: 'Sous-réseaux et ports', kw: 'sous reseau subnetting cidr masque ports' });
    items.push({ id: 'linux-pedago', tab: null, label: 'Laboratoire Linux', sub: 'Droits et commandes', kw: 'linux chmod droits permissions commandes' });
    items.push({ id: 'apprentissage-code', tab: null, label: 'Apprentissage du code', sub: 'Exercices JavaScript corrigés', kw: 'code programmation javascript exercices tests' });
    items.push({ id: 'conferences', tab: null, label: 'Salle de conférences', sub: 'Talks de l\'équipe', kw: 'conference talk presentation equipe' });
    items.push({ id: 'evaluation-competences', tab: null, label: 'Évaluation des compétences', sub: 'Ressenti contre résultats', kw: 'evaluation competences auto evaluation radar' });
    items.push({ id: 'inventaire-it', tab: null, label: 'Inventaire informatique', sub: 'Parc et appareils inconnus', kw: 'inventaire cmdb parc actifs shadow it scan' });
    items.push({ id: 'reparation-electronique', tab: null, label: 'Réparation électronique', sub: 'Multimètre et code couleur', kw: 'reparation electronique multimetre fusible condensateur soudure resistance ohm' });
    items.push({ id: 'stockage-pieces', tab: null, label: 'Stockage des pièces', sub: 'Ranger selon les règles', kw: 'stockage pieces esd batteries fifo fefo rangement' });
    items.push({ id: 'commandes', tab: null, label: 'Gestion des commandes', sub: 'Circuit d\'achat et factures', kw: 'commandes achat facture rapprochement fournisseur rib' });
    items.push({ id: 'depot-materiel', tab: null, label: 'Dépôt de matériel', sub: 'Prêts et préparation', kw: 'depot pret materiel portable preparation mdm' });
    items.push({ id: 'fabrication-circuits', tab: null, label: 'Fabrication de circuits', sub: 'Portes logiques et PCB', kw: 'circuit pcb porte logique et ou fabrication' });
    items.push({ id: 'calibrage', tab: null, label: 'Centre de calibrage', sub: 'Étalonnage en deux points', kw: 'calibrage etalonnage capteur gain decalage' });
    items.push({ id: 'controle-qualite', tab: null, label: 'Contrôle qualité', sub: 'Inspection des cartes', kw: 'controle qualite inspection defaut carte lot' });
    items.push({ id: 'transport-interne', tab: null, label: 'Transport interne', sub: 'Tournées et transports sensibles', kw: 'transport tournee chariot chaine de possession' });
    items.push({ id: 'maintenance-drones', tab: null, label: 'Maintenance des drones', sub: 'Batteries, hélices, firmware', kw: 'drone maintenance batterie helice firmware pre vol' });
    items.push({ id: 'archives-interdites', tab: null, label: 'Archives interdites', sub: 'Documents caviardés', kw: 'archives interdites caviarde chiffre de livre registre' });
    items.push({ id: 'chambre-forte', tab: null, label: 'Chambre forte expérimentale', sub: 'Serrure à trois chiffres', kw: 'chambre forte coffre serrure combinaison logique' });
    items.push({ id: 'labo-abandonne', tab: null, label: 'Laboratoire abandonné', sub: 'Une lampe torche dans le noir', kw: 'laboratoire abandonne lampe torche noir indices' });
    items.push({ id: 'station-souterraine', tab: null, label: 'Station souterraine', sub: 'Labyrinthe sans carte', kw: 'station souterraine labyrinthe galeries metro' });
    items.push({ id: 'prototypes-confidentiels', tab: null, label: 'Prototypes confidentiels', sub: 'Le prototype disparu', kw: 'prototypes confidentiels deduction vitrine' });
    items.push({ id: 'recherche-classifiee', tab: null, label: 'Recherche classifiée', sub: 'Habilitations et Bell-LaPadula', kw: 'classifie habilitation bell lapadula controle acces secret' });
    items.push({ id: 'confinement-atlas', tab: null, label: 'Confinement d\'Atlas', sub: 'Atlas-0 veut sortir', kw: 'confinement atlas ia manipulation isolement arret' });
    items.push({ id: 'projets-annules', tab: null, label: 'Projets annulés', sub: 'Leçons des échecs', kw: 'projets annules echecs retour experience' });
    items.push({ id: 'niveau-inaccessible', tab: null, label: 'Niveau inaccessible', sub: 'Huit fragments, un mot', kw: 'niveau inaccessible ascenseur fragments mot de passe' });
    items.push({ id: 'installation-0', tab: null, label: 'Installation numéro 0', sub: 'Là où tout a commencé', kw: 'installation zero origine fin secret' });
    items.push({ id: 'restaurant', tab: null, label: 'Restaurant du personnel', sub: 'Plateau du jour et terminal piégé', kw: 'restaurant cantine repas menu terminal paiement skimmer' });
    items.push({ id: 'cafeteria-auto', tab: null, label: 'Cafétéria automatisée', sub: 'Distributeur et borne connectée', kw: 'cafeteria distributeur monnaie algorithme glouton borne' });
    items.push({ id: 'salle-repos', tab: null, label: 'Salle de repos', sub: 'Respiration et pomodoro', kw: 'repos respiration pomodoro sieste pause' });
    items.push({ id: 'infirmerie', tab: null, label: 'Infirmerie', sub: 'Urgences, trousse, ergonomie', kw: 'infirmerie urgence 15 18 112 trousse secours ergonomie ecran' });
    items.push({ id: 'vestiaires', tab: null, label: 'Vestiaires', sub: 'Codes de casiers', kw: 'vestiaires casier code pin faible' });
    items.push({ id: 'salle-sport', tab: null, label: 'Salle de sport', sub: 'Étirements et défi des pas', kw: 'sport etirements pas bouger' });
    items.push({ id: 'bibliotheque', tab: null, label: 'Bibliothèque technique', sub: 'RFC et classiques', kw: 'bibliotheque livres rfc lecture' });
    items.push({ id: 'coworking', tab: null, label: 'Espace de coworking', sub: 'Postes et bureau propre', kw: 'coworking poste bureau propre clean desk' });
    items.push({ id: 'jardin-interieur', tab: null, label: 'Jardin intérieur', sub: 'Plantes et phrases de passe', kw: 'jardin plantes phrase de passe diceware entropie' });
    items.push({ id: 'dortoir', tab: null, label: 'Dortoir de nuit', sub: 'Planning d\'astreinte', kw: 'dortoir nuit astreinte planning sommeil' });
    items.push({ id: 'holo', tab: null, label: 'Contrôle holographique', sub: 'Le campus en 3D', kw: 'hologramme 3d holo campus calques' });
    items.push({ id: 'realite-augmentee', tab: null, label: 'Réalité augmentée', sub: 'Voir les failles en lunettes', kw: 'realite augmentee ar lunettes equipements' });
    items.push({ id: 'ville-numerique', tab: null, label: 'Ville numérique', sub: 'Services interdépendants', kw: 'ville numerique smart city dependances tri topologique' });
    items.push({ id: 'gestion-ia', tab: null, label: 'Gestion des IA', sub: 'Registre et AI Act', kw: 'intelligence artificielle ia ai act risque registre' });
    items.push({ id: 'labo-jumeaux', tab: null, label: 'Labo des jumeaux numériques', sub: 'Modèle contre capteur', kw: 'jumeau numerique capteur derive modele' });
    items.push({ id: 'simulation-temporelle', tab: null, label: 'Simulation temporelle', sub: 'Rejouer une attaque', kw: 'simulation temps chronologie attaque rejouer' });
    items.push({ id: 'robots-autonomes', tab: null, label: 'Robots autonomes', sub: 'Télémétrie et arrêt d\'urgence', kw: 'robots autonomes geobarriere arret urgence' });
    items.push({ id: 'surveillance-orbitale', tab: null, label: 'Surveillance orbitale', sub: 'Débris et rapprochements', kw: 'orbite debris satellite collision' });
    items.push({ id: 'calcul-atlas', tab: null, label: 'Calcul expérimental Atlas', sub: 'Un réseau de neurones', kw: 'reseau de neurones ia apprentissage entrainement' });
    items.push({ id: 'noyau-central', tab: null, label: 'Noyau central', sub: 'Le cœur du campus', kw: 'noyau central coeur energie progression' });
    items.push({ id: 'hangar-aero', tab: null, label: 'Hangar aéronautique', sub: 'Stockage des appareils', kw: 'hangar avion aeronautique stockage envergure maintenance' });
    items.push({ id: 'atelier-spatial', tab: null, label: 'Atelier spatial', sub: 'Assemblage de satellites', kw: 'atelier spatial satellite assemblage salle blanche' });
    items.push({ id: 'station-orbitale', tab: null, label: 'Station orbitale', sub: 'Suivi des satellites', kw: 'station orbitale suivi satellites passage trace au sol' });
    items.push({ id: 'simulateur-vol', tab: null, label: 'Simulateur de vol', sub: 'Entraînement virtuel', kw: 'simulateur vol pilote altitude gps adsb' });
    items.push({ id: 'tour-controle', tab: null, label: 'Tour de contrôle', sub: 'Conflits sur le radar', kw: 'tour de controle aerienne radar conflit separation atc' });
    items.push({ id: 'meteo-aero', tab: null, label: 'Météo aéronautique', sub: 'Décoder un METAR', kw: 'meteo aeronautique metar vent visibilite vfr' });
    items.push({ id: 'labo-propulsion', tab: null, label: 'Labo de propulsion', sub: 'L\'équation de la fusée', kw: 'propulsion moteur fusee tsiolkovski isp delta v' });
    items.push({ id: 'atelier-navigation', tab: null, label: 'Atelier de navigation', sub: 'Se repérer aux balises VOR', kw: 'navigation vor radial triangulation' });
    items.push({ id: 'cartographie-orbitale', tab: null, label: 'Cartographie orbitale', sub: 'Couvrir les zones', kw: 'cartographie orbitale imagerie satellite couverture' });
    items.push({ id: 'controle-missions', tab: null, label: 'Contrôle des missions', sub: 'Le tour GO / NO-GO', kw: 'controle des missions spatiales lancement go no go' });
    items.push({ id: 'salle-strategie', tab: null, label: 'Salle de stratégie', sub: 'Planifier les opérations', kw: 'strategie planification operation gantt chemin critique' });
    items.push({ id: 'bunker-commandement', tab: null, label: 'Bunker de commandement', sub: 'Le centre de crise', kw: 'bunker commandement centre de crise cellule injects main courante' });
    items.push({ id: 'renseignement-strategique', tab: null, label: 'Renseignement stratégique', sub: 'Évaluer les sources', kw: 'renseignement strategique sources fiabilite recouper' });
    items.push({ id: 'cartes-tactiques', tab: null, label: 'Cartes tactiques', sub: 'Points de passage obligés', kw: 'cartes tactiques chemins attaque points de controle' });
    items.push({ id: 'coordination-equipes', tab: null, label: 'Coordination des équipes', sub: 'La bonne mission à la bonne équipe', kw: 'coordination equipes missions repartition' });
    items.push({ id: 'pc-mobile', tab: null, label: 'PC mobile', sub: 'Sécurité sur le terrain', kw: 'poste de commandement mobile terrain wifi camion' });
    items.push({ id: 'preparation-missions', tab: null, label: 'Préparation des missions', sub: 'Préparer un test d\'intrusion', kw: 'preparation mission pentest autorisation perimetre' });
    items.push({ id: 'gestion-ressources', tab: null, label: 'Gestion des ressources', sub: 'Répartir le budget', kw: 'gestion ressources budget risque mesures' });
    items.push({ id: 'debriefing', tab: null, label: 'Débriefing stratégique', sub: 'Le retour d\'expérience', kw: 'debriefing retex retour experience faits causes actions' });
    items.push({ id: 'simulation-geopolitique', tab: null, label: 'Simulation géopolitique', sub: 'Une crise entre pays fictifs', kw: 'simulation geopolitique diplomatie attribution tension' });
    items.push({ id: 'reacteur-fusion', tab: null, label: 'Réacteur à fusion', sub: 'Tenir le plasma stable', kw: 'reacteur fusion tokamak plasma energie centrale' });
    items.push({ id: 'chambre-cerveau', tab: null, label: 'Chambre du cerveau d\'Atlas', sub: 'Atlas vu de l\'intérieur', kw: 'cerveau atlas neurones attention modele de langage' });
    items.push({ id: 'base-sous-marine', tab: null, label: 'Base sous-marine', sub: 'Les câbles sous l\'océan', kw: 'base sous marine ocean cables internet' });
    items.push({ id: 'centre-orbital', tab: null, label: 'Centre orbital', sub: 'Planifier la constellation', kw: 'centre orbital constellation satellites antennes' });
    items.push({ id: 'labo-cryo', tab: null, label: 'Laboratoire cryogénique', sub: 'Prototypes à −196 °C', kw: 'laboratoire cryogenique azote cuves capteurs' });
    items.push({ id: 'gare-souterraine', tab: null, label: 'Gare souterraine', sub: 'Le métro entre les zones', kw: 'gare souterraine metro train transport' });
    items.push({ id: 'atlas-vision', tab: null, label: 'Atlas Vision', sub: 'Caméras et flux vidéo', kw: 'atlas vision cameras video detection' });
    items.push({ id: 'atlas-architect', tab: null, label: 'Atlas Architect', sub: 'Conçoit de nouvelles installations', kw: 'atlas architect plan batiment conception' });
    items.push({ id: 'atlas-director', tab: null, label: 'Atlas Director', sub: 'Activités et événements', kw: 'atlas director programme planning evenements' });
    items.push({ id: 'atlas-security', tab: null, label: 'Atlas Security', sub: 'Accès et anomalies', kw: 'atlas security acces anomalies badges vpn' });
    items.push({ id: 'atlas-historian', tab: null, label: 'Atlas Historian', sub: 'L\'histoire du hangar', kw: 'atlas historian histoire recit chronique' });
    items.push({ id: 'atlas-personality', tab: null, label: 'Atlas Personality', sub: 'Une personnalité qui évolue', kw: 'atlas personnalite humour ton style' });
    items.push({ id: 'atlas-emergency', tab: null, label: 'Atlas Emergency', sub: 'Procédures d\'urgence', kw: 'atlas emergency urgence alarme exercice evacuation' });
    items.push({ id: 'atlas-worldbuilder', tab: null, label: 'Atlas World Builder', sub: 'Génère des mondes', kw: 'atlas world builder monde procedural generation' });
    items.push({ id: 'atlas-companion', tab: null, label: 'Atlas Companion', sub: 'T\'accompagne partout', kw: 'atlas companion compagnon guide visite' });
    items.push({ id: 'atlas-secrets', tab: null, label: 'Atlas Secrets', sub: 'Indices et zones cachées', kw: 'atlas secrets indices symboles zones cachees' });
    items.push({ id: 'salle-holo-360', tab: null, label: 'Salle holographique 360°', sub: 'Manipuler en 3D', kw: 'salle holographique 360 hologramme 3d rotation' });
    items.push({ id: 'simulateur-vr', tab: null, label: 'Simulateur VR', sub: 'Visiter en réalité virtuelle', kw: 'simulateur vr realite virtuelle casque visite couloirs' });
    items.push({ id: 'planetarium', tab: null, label: 'Planétarium numérique', sub: 'Le ciel et le système solaire', kw: 'planetarium etoiles ciel paris planetes systeme solaire' });
    items.push({ id: 'table-commandement', tab: null, label: 'Table de commandement', sub: 'Tous les systèmes à la fois', kw: 'table de commandement systemes interface pilotage' });
    items.push({ id: 'musee-futur', tab: null, label: 'Musée du futur', sub: 'Les technologies du hangar', kw: 'musee du futur technologies vitrines audioguide' });
    items.push({ id: 'ascenseur-mysterieux', tab: null, label: 'Ascenseur mystérieux', sub: 'Des étages secrets', kw: 'ascenseur mysterieux etages secrets codes' });
    items.push({ id: 'malware-museum', tab: null, label: 'Malware Museum', sub: 'Les malwares historiques', kw: 'malware museum musee virus ver rancongiciel historique' });
    items.push({ id: 'forensics-room', tab: null, label: 'Digital Forensics Room', sub: 'Analyser un disque saisi', kw: 'forensics forensic disque preuves hash chaine de preuve' });
    items.push({ id: 'soc-command', tab: null, label: 'SOC Command Simulator', sub: 'Alertes en temps réel', kw: 'soc command simulateur alertes sla triage' });
    items.push({ id: 'network-observatory', tab: null, label: 'Network Observatory', sub: 'Les flux réseau animés', kw: 'network observatory reseau flux trafic beaconing scan' });
    items.push({ id: 'blockchain-lab', tab: null, label: 'Blockchain Laboratory', sub: 'Blocs, hachage, minage', kw: 'blockchain chaine de blocs minage hash sha256' });
    items.push({ id: 'ai-security-lab', tab: null, label: 'AI Security Lab', sub: 'Les failles de l\'IA', kw: 'ia securite prompt injection empoisonnement adverse' });
    items.push({ id: 'cloud-arena', tab: null, label: 'Cloud Security Arena', sub: 'Auditer le cloud', kw: 'cloud securite audit bucket iam configuration' });
    items.push({ id: 'identity-lab', tab: null, label: 'Digital Identity Lab', sub: 'Identités et authentification', kw: 'identite authentification mfa passkey jwt jeton' });
    items.push({ id: 'fonds-archives', tab: null, label: 'Archives interdites : le fonds secret', sub: 'Neuf dossiers scellés', kw: 'archives interdites fonds secret dossiers cesar morse binaire atbash acrostiche' });
    items.push({ id: 'chambre-omega', tab: null, label: 'Chambre Omega', sub: 'Trois sceaux pour l\'ouvrir', kw: 'chambre omega sceaux porte anneaux fin secret' });
    items.push({ id: 'projet-genesis', tab: null, label: 'Projet Genesis', sub: 'Les origines secrètes d\'Atlas', kw: 'projet genesis origines atlas atlas-0 carnet' });
    items.push({ id: 'secteur-13', tab: null, label: 'Secteur 13', sub: 'Un niveau absent des plans', kw: 'secteur 13 treize plan niveau cache sondage' });
    items.push({ id: 'journal-fondateur', tab: null, label: 'Le journal du fondateur', sub: 'Douze pages à débloquer', kw: 'journal fondateur aurele carnet histoire pages' });
    items.push({ id: 'serveur-fantome', tab: null, label: 'Le serveur fantôme', sub: 'Un inconnu parle à Atlas', kw: 'serveur fantome beacon balise base64 atlas inconnu reseau' });
    items.push({ id: 'visiteur-zero', tab: null, label: 'Le visiteur zéro', sub: 'Identité inconnue', kw: 'visiteur zero inconnu parapluie silhouette enquete' });
    items.push({ id: 'vie-personnel', tab: null, label: 'Employés autonomes', sub: 'Ils travaillent et se parlent', kw: 'employes autonomes personnel deplacements radio plan' });
    items.push({ id: 'cycle-jour-nuit', tab: null, label: 'Cycle jour / nuit', sub: 'Lumière et activité selon l\'heure', kw: 'cycle jour nuit heure eclairage accelere temps' });
    items.push({ id: 'economie', tab: null, label: 'Économie interne', sub: 'Énergie, crédits, chantiers', kw: 'economie energie credits materiaux budget chantiers batterie' });
    items.push({ id: 'evolution', tab: null, label: 'Évolution architecturale', sub: 'Le bâtiment grandit', kw: 'evolution architecture batiment stade construction' });
    items.push({ id: 'journal-cinema', tab: null, label: 'Journal cinématique', sub: 'Tes moments en séquences', kw: 'journal cinematique video sequence film narration musique' });
    items.push({ id: 'cyber-city', tab: null, label: 'Cyber City', sub: 'Mini-ville à bâtir et protéger', kw: 'cyber city ville construire infrastructures quartier' });
    items.push({ id: 'bunker-alpha', tab: null, label: 'Bunker Alpha', sub: 'Sas, empreinte, autonomie', kw: 'bunker alpha sas mantrap autonomie air gap base' });
    items.push({ id: 'world-control', tab: null, label: 'World Control', sub: 'Le monde en temps réel', kw: 'world control monde carte jour nuit avions navires alertes' });
    items.push({ id: 'robot-factory', tab: null, label: 'Robot Factory', sub: 'Fabriquer des robots', kw: 'robot factory usine fabrication personnaliser missions' });
    items.push({ id: 'deep-ocean', tab: null, label: 'Deep Ocean Lab', sub: 'Explorer les abysses', kw: 'deep ocean lab ocean abysses rov sous-marin plongee' });
    items.push({ id: 'spaceport-51', tab: null, label: 'Spaceport 51', sub: 'Terminal spatial', kw: 'spaceport spatioport fusee navette lancement go no go quais' });
    items.push({ id: 'detective-room', tab: null, label: 'Detective Room', sub: 'Trois enquêtes à résoudre', kw: 'detective enquete affaire suspects indices accusation' });
    items.push({ id: 'escape-sector', tab: null, label: 'Escape Sector', sub: 'Énigmes physiques et numériques', kw: 'escape sector evasion salle enigmes cadenas objets' });
    items.push({ id: 'city-simulator', tab: null, label: 'City Simulator', sub: 'Une ville qui pousse toute seule', kw: 'city simulator ville zones impots gestion urbanisme' });
    items.push({ id: 'time-observatory', tab: null, label: 'Time Observatory', sub: 'Reconstitutions historiques', kw: 'time observatory histoire enigma arpanet morris iloveyou stuxnet bug 1947' });
    items.push({ id: 'code-red', tab: null, label: 'Code Red', sub: 'Alerte générale dans le hangar', kw: 'code red alerte generale crise rancongiciel ransomware playbook' });
    items.push({ id: 'blackout', tab: null, label: 'Blackout Protocol', sub: 'Panne électrique générale', kw: 'blackout panne electrique coupure groupe electrogene delestage onduleur' });
    items.push({ id: 'transmission', tab: null, label: 'Unknown Transmission', sub: 'Un signal mystérieux', kw: 'transmission signal radio satellite decoder frequence genesis' });
    items.push({ id: 'ghost-atlas', tab: null, label: 'Ghost in Atlas', sub: 'Atlas se comporte bizarrement', kw: 'ghost atlas fantome prompt injection ia comportement' });
    items.push({ id: 'project-eclipse', tab: null, label: 'Project Eclipse', sub: 'Un projet confidentiel découvert', kw: 'project eclipse projet confidentiel fuite partage donnees classification' });
    items.push({ id: 'lost-personnel', tab: null, label: 'Lost Personnel', sub: 'Une employée a disparu', kw: 'lost personnel disparue personnel nora travailleur isole recherche' });
    items.push({ id: 'sector-lockdown', tab: null, label: 'Sector Lockdown', sub: 'Une zone devient inaccessible', kw: 'sector lockdown verrouillage confinement zone capteur alarme' });
    items.push({ id: 'first-contact', tab: null, label: 'First Contact', sub: 'Une intelligence inconnue', kw: 'first contact premier contact intelligence echo langage nombres premiers' });
    items.push({ id: 'time-anomaly', tab: null, label: 'Time Anomaly', sub: 'Des événements qui se répètent', kw: 'time anomaly anomalie temporelle boucle rejeu replay ntp horloge' });
    items.push({ id: 'final-protocol', tab: null, label: 'The Final Protocol', sub: 'La mission ultime du hangar', kw: 'final protocol protocole final mission ultime toutes installations' });
    items.push({ id: 'centre-evenements', tab: null, label: 'Centre des événements', sub: 'État, surprises, rejouer', kw: 'centre evenements speciaux surprises menace rejouer statut' });
    items.push({ id: 'bourse', tab: null, label: 'Hangar Stock Exchange', sub: 'Bourse interne des ressources', kw: 'bourse stock exchange actions cours ressources trading pump dump' });
    items.push({ id: 'annuaire', tab: null, label: 'Personnel Directory', sub: 'Fiches du personnel et organigramme', kw: 'annuaire personnel directory employes organigramme fiches osint' });
    items.push({ id: 'reputation', tab: null, label: 'Hangar Reputation', sub: 'Réputation auprès des organisations', kw: 'reputation organisations niveau cert presse clients' });
    items.push({ id: 'guerre-departements', tab: null, label: 'Department Wars', sub: 'Compétition entre départements', kw: 'department wars guerre departements competition saison equipe' });
    items.push({ id: 'classement-global', tab: null, label: 'Global Ranking', sub: 'Classement des visiteurs et enquêteurs', kw: 'global ranking classement visiteurs enqueteurs top' });
    items.push({ id: 'musee-technologies', tab: null, label: 'Technology Museum', sub: 'Les inventions débloquées', kw: 'musee technologies inventions vitrines enigma' });
    items.push({ id: 'hnn', tab: null, label: 'Hangar News Network', sub: 'La chaîne d\'info interne', kw: 'hnn news network journal tele presentateurs info' });
    items.push({ id: 'passeport', tab: null, label: 'Visitor Passport', sub: 'Passeport et historique', kw: 'passeport visitor tampons visas carnet' });
    items.push({ id: 'succes-secrets', tab: null, label: 'Secret Achievements', sub: 'Succès invisibles à découvrir', kw: 'succes secrets achievements caches konami' });
    items.push({ id: 'living-hangar', tab: null, label: 'Living Hangar', sub: 'Décisions et installations vivantes', kw: 'living hangar vivant decisions conseil politiques' });
    items.push({ id: 'commander-51', tab: null, label: 'COMMANDER 51', sub: 'Superviser toutes les opérations', kw: 'commander 51 commandement supervision operations tableau alerte posture' });
    items.push({ id: 'briefing-room', tab: null, label: 'Briefing Room', sub: 'La réunion avant chaque mission', kw: 'briefing room reunion mission regles engagement autorisation perimetre' });
    items.push({ id: 'situation-room', tab: null, label: 'Situation Room', sub: 'Visualiser les crises et décider', kw: 'situation room crise carte decisions exercice' });
    items.push({ id: 'operations-board', tab: null, label: 'Operations Board', sub: 'Planifier avec plusieurs équipes', kw: 'operations board planification gantt equipes taches dependances' });
    items.push({ id: 'command-chain', tab: null, label: 'Command Chain', sub: 'Organigramme hiérarchique interactif', kw: 'command chain chaine commandement organigramme hierarchie escalade' });
    items.push({ id: 'mission-authorization', tab: null, label: 'Mission Authorization', sub: 'Autoriser les opérations', kw: 'mission authorization autorisation ordre de mission signature validation' });
    items.push({ id: 'executive-dashboard', tab: null, label: 'Executive Dashboard', sub: 'Le tableau de bord de la direction', kw: 'executive dashboard direction kpi risques moindre privilege' });
    items.push({ id: 'global-status-wall', tab: null, label: 'Global Status Wall', sub: 'L\'état de toutes les installations', kw: 'global status wall etat installations mur ecrans' });
    items.push({ id: 'operations-replay', tab: null, label: 'Operations Replay', sub: 'Revoir les opérations passées', kw: 'operations replay revoir archives rejouer' });
    items.push({ id: 'strategic-decisions', tab: null, label: 'Strategic Decisions', sub: 'Décider de l\'avenir du hangar', kw: 'strategic decisions strategie avenir projets plan 2030' });
    items.push({ id: 'holoos', tab: null, label: 'HoloOS', sub: 'Le système d\'exploitation holographique', kw: 'holoos holo os systeme exploitation hologramme terminal processus permissions' });
    items.push({ id: 'quantum-gate', tab: null, label: 'Quantum Gate', sub: 'Portail vers les simulations avancées', kw: 'quantum gate portail simulation jeu de la vie gravitation monte carlo recuit grover' });
    items.push({ id: 'exotech', tab: null, label: 'ExoTech', sub: 'Concevoir des exosquelettes', kw: 'exotech exosquelette conception atelier robotique' });
    items.push({ id: 'synthetic-intelligence', tab: null, label: 'Synthetic Intelligence', sub: 'Expérimenter avec des IA spécialisées', kw: 'synthetic intelligence ia spam bayes anomalies q-learning perceptron neurone' });
    items.push({ id: 'project-chimera', tab: null, label: 'Project Chimera', sub: 'Assembler des technologies expérimentales', kw: 'project chimera chimere assemblage fusion technologies' });
    items.push({ id: 'neural-interface', tab: null, label: 'Neural Interface', sub: 'Interface cerveau-machine simulée', kw: 'neural interface cerveau machine eeg electrodes bci neurone' });
    items.push({ id: 'matter-lab', tab: null, label: 'Matter Lab', sub: 'Créer des matériaux', kw: 'matter lab materiaux alliage acier bronze metallurgie' });
    items.push({ id: 'photon-engine', tab: null, label: 'Photon Engine', sub: 'Calculer avec la lumière', kw: 'photon engine photonique laser miroirs portes logiques' });
    items.push({ id: 'time-capsule', tab: null, label: 'Time Capsule', sub: 'Archiver les versions du hangar', kw: 'time capsule sauvegarde versions archives export import' });
    items.push({ id: 'prototype-registry', tab: null, label: 'Prototype Registry', sub: 'Le catalogue des inventions', kw: 'prototype registry registre inventions catalogue trl' });
    items.push({ id: 'finances', tab: null, label: 'Direction financière', sub: 'Budget et investissements', kw: 'budget finance depense investissement' });
    items.push({ id: 'cv-cyber', tab: null, label: 'CV Cyber', sub: 'Créer un CV orienté cybersécurité', kw: 'cv curriculum candidature stage emploi' });
    items.push({ id: 'rapport-pentest', tab: null, label: 'Rapport de pentest', sub: 'Générer un rapport structuré', kw: 'rapport pentest audit constat finding remediation' });
    items.push({ id: 'cve', tab: null, label: 'Gestionnaire CVE', sub: 'Rechercher et classer des vulnérabilités', kw: 'cve vulnerabilite nvd kev log4shell heartbleed' });
    items.push({ id: 'cvss', tab: null, label: 'Calculateur CVSS', sub: 'Score de criticité 3.1', kw: 'cvss score severite vecteur criticite' });
    items.push({ id: 'yara-gen', tab: null, label: 'Générateur YARA', sub: 'Créer et tester des règles', kw: 'yara regle malware detection signature' });
    items.push({ id: 'mitre-navigator', tab: null, label: 'MITRE Navigator', sub: 'Cartographier les techniques ATT&CK', kw: 'mitre attack navigator tactique technique ttp' });
    items.push({ id: 'sigma-gen', tab: null, label: 'Générateur Sigma', sub: 'Créer des règles de détection', kw: 'sigma siem detection regle yaml' });
    items.push({ id: 'logs', tab: null, label: 'Analyseur de logs', sub: 'Filtrer et interpréter des journaux', kw: 'logs journaux apache ssh auth force brute' });
    items.push({ id: 'preuves', tab: null, label: 'Gestionnaire de preuves', sub: 'Empreintes et chaîne de possession', kw: 'preuve forensic hash sha256 chaine possession' });
    items.push({ id: 'pca-pra', tab: null, label: 'Générateur PCA / PRA', sub: 'Continuité et reprise d\'activité', kw: 'pca pra continuite reprise rto rpo bia sauvegarde' });
    items.push({ id: 'conformite', tab: null, label: 'Laboratoire conformité', sub: 'ISO 27001, NIST et RGPD', kw: 'conformite iso 27001 nist rgpd gdpr cnil audit' });
    items.push({ id: 'diagramme', tab: null, label: 'Diagrammes réseau', sub: 'Dessiner une architecture', kw: 'diagramme reseau architecture schema dmz pare-feu' });
    items.push({ id: 'coffre', tab: null, label: 'Coffre de mots de passe', sub: 'Démonstration de stockage chiffré', kw: 'mot de passe coffre gestionnaire pbkdf2 aes entropie' });
    items.push({ id: 'comparateur', tab: null, label: 'Comparateur de configurations', sub: 'Différences et erreurs', kw: 'comparer configuration diff sshd nginx durcissement' });
    items.push({ id: 'procedures', tab: null, label: 'Générateur de procédures', sub: 'Créer des procédures techniques', kw: 'procedure mode operatoire documentation' });
    items.push({ id: 'portfolio', tab: null, label: 'Portfolio professionnel', sub: 'Missions et compétences acquises', kw: 'portfolio competences profil github' });
    items.push({ id: 'motdujour', tab: null, label: 'Le mot du jour', sub: 'Deviner un mot cyber en 6 essais', kw: 'wordle mot lettre deviner jeu' });
    items.push({ id: 'recyclage', tab: null, label: 'Point de collecte DEEE', sub: 'Trier le vieux matériel', kw: 'recyclage tri deee dechet disque destruction donnees' });
    items.push({ id: 'boiteauxlettres', tab: null, label: 'La boîte aux lettres', sub: 'Une lettre par jour', kw: 'lettre courrier facteur boite message' });
    items.push({ id: 'quiz', tab: null, label: 'La borne quiz', sub: 'Cinq questions de cybersécurité par jour', kw: 'quiz question qcm culture cyber reponse' });
    items.push({ id: 'brassage', tab: null, label: 'La baie de brassage', sub: 'Câbler le switch et les VLAN', kw: 'cable switch vlan reseau brassage rj45 port' });
    items.push({ id: 'serre', tab: null, label: 'La serre du toit', sub: 'Plantes qui poussent en temps réel', kw: 'jardin plante serre arroser recolte potager' });
    items.push({ id: 'directeur', tab: null, label: 'Bureau du directeur', sub: 'Salle secrète réservée au grade Expert', kw: 'directeur coffre secret enigme' });
    items.push({ id: 'regie', tab: null, label: 'Régie', sub: 'Quartier général · sauvegarde, restauration, jour/nuit', kw: 'backup export import theme clair sombre jour nuit parametres reglages' });
    items.push({ id: 'atlas', tab: null, label: 'Parler à Atlas', sub: 'Assistant IA', kw: 'ia aide question ollama' });

    const box = document.createElement('div'); box.className = 'palette'; box.hidden = true;
    box.innerHTML = '<div class="palette-box" role="dialog" aria-label="Rechercher un outil"><input id="pal-in" placeholder="Rechercher un outil : jwt, sous-réseau, exif, logs…" autocomplete="off"><div id="pal-list" role="listbox"></div><div class="hint" style="margin:6px 2px 0">↑ ↓ pour choisir · Entrée pour ouvrir · Échap pour fermer</div></div>';
    document.body.appendChild(box);
    const input = H.$('#pal-in', box), list = H.$('#pal-list', box); let sel = 0, shown = [];
    const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    const draw = () => {
      const q = norm(input.value.trim()).split(/\s+/).filter(Boolean);
      shown = items.map(it => {
        const hay = norm(`${it.label} ${it.sub} ${it.kw}`), head = norm(it.label + ' ' + it.sub);
        let s = 0; for (const w of q) { if (head.includes(w)) s += 3; else if (hay.includes(w)) s += 1; else return null; }
        return [s, it];
      }).filter(Boolean).sort((a, b) => b[0] - a[0]).map(x => x[1]).slice(0, 12);
      sel = Math.min(sel, Math.max(0, shown.length - 1));
      list.innerHTML = shown.map((it, i) => `<div class="pal-item ${i === sel ? 'sel' : ''}" data-i="${i}" role="option"><b>${H.esc(it.label)}</b><span>${H.esc(it.sub)}</span></div>`).join('') || '<div class="hint" style="padding:10px">Aucun outil trouvé.</div>';
    };
    const pick = i => {
      const it = shown[i]; if (!it) return; close();
      if (it.id === 'atlas') return Atlas.open();
      if (H.views[it.id]) return void (location.hash = it.id);
      const target = it.id + (it.tab ? '-' + it.tab : '');
      if (location.hash.slice(1) === target) render(); else go(it.id, it.tab);
    };
    const open = () => { box.hidden = false; input.value = ''; sel = 0; draw(); input.focus(); };
    const close = () => { box.hidden = true; };
    input.oninput = () => { sel = 0; draw(); };
    input.onkeydown = e => {
      if (e.key === 'ArrowDown') { sel = Math.min(sel + 1, shown.length - 1); draw(); e.preventDefault(); }
      else if (e.key === 'ArrowUp') { sel = Math.max(sel - 1, 0); draw(); e.preventDefault(); }
      else if (e.key === 'Enter') pick(sel);
      else if (e.key === 'Escape') close();
    };
    list.onclick = e => { const el = e.target.closest('.pal-item'); if (el) pick(+el.dataset.i); };
    box.onclick = e => { if (e.target === box) close(); };
    return { open, close, items };
  })();
  H.palette = palette;

  /* ---------- boutons Copier sur toutes les sorties ---------- */
  const addCopy = root => H.$$('.out, .hex', root).forEach(o => {
    if (o.dataset.cp || o.closest('.atlas')) return; o.dataset.cp = 1;
    const w = document.createElement('div'); w.className = 'outwrap'; o.replaceWith(w); w.appendChild(o);
    const b = document.createElement('button'); b.className = 'copy-btn'; b.textContent = 'Copier'; b.type = 'button';
    b.onclick = () => { H.copy(o.innerText); b.textContent = '✓'; setTimeout(() => b.textContent = 'Copier', 1200); };
    w.appendChild(b);
  });
  new MutationObserver(() => addCopy(H.$('#view'))).observe(H.$('#view'), { childList: true, subtree: true });

  /* ---------- barre du haut ---------- */
  const nbBtn = H.$('#carnet-btn');
  const nbCount = () => { nbBtn.innerHTML = `📒 <span class="hide-sm">Journal</span>`; };
  H.notebook.onchange = nbCount; nbCount();
  nbBtn.onclick = () => { location.hash = 'journal'; };
  H.$('#search-btn').onclick = () => palette.open();
  H.$('#theme-btn').onclick = () => H.theme.set(H.theme.mode() === 'jour' ? 'nuit' : 'jour');
  H.$('#sound-btn').onclick = () => H.ambiance.sound.set(!H.ambiance.sound.wanted());
  H.$('#sound-btn').textContent = H.ambiance.sound.wanted() ? '🔊' : '🔈';
  H.theme.apply();
  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); palette.open(); }
    else if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); palette.open(); }
  });

  window.addEventListener('hashchange', render);
  document.addEventListener('click', e => { if (e.target.closest('[data-go="hall"]')) { e.preventDefault(); go('hall'); } });
  render();
})();

// le hangar s'installe comme une application et fonctionne hors ligne
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('sw.js').catch(() => {});
(() => {
  let invite = null; const b = document.getElementById('install-btn');
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); invite = e; if (b) b.hidden = false; });
  if (b) b.onclick = async () => { if (!invite) return; invite.prompt(); const r = await invite.userChoice; invite = null; b.hidden = true; if (r.outcome === 'accepted') { H.journal?.earn('installe'); H.toast?.('📲 Hangar 51 installé comme une application !'); } };
  addEventListener('appinstalled', () => { if (b) b.hidden = true; H.journal?.earn('installe'); });
})();
