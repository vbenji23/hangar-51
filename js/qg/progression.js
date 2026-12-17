// Progression avancée : défis quotidiens et hebdomadaires, passe de saison, arbre technologique, Hall of Fame,
// historique des records, compétences certifiées, collection de logiciels, grades secrets, mode expert.
(() => {
  const lire = (k, d) => { try { const x = JSON.parse(localStorage.getItem(k) || 'null'); return x == null ? structuredClone(d) : { ...structuredClone(d), ...x }; } catch { return structuredClone(d); } };
  const ecrire = (k, s) => { try { localStorage.setItem(k, JSON.stringify(s)); } catch {} };
  const esc = s => H.esc(String(s ?? ''));
  const C = '#9b6bff';
  const tete = (id, t, p) => `<div class="room-head"><div><div class="stencil" style="color:${C}">🏆 Progression</div><h1>${t}</h1><p>${p}</p></div>${H.banner(id, C)}</div>`;
  const bulle = m => m ? `<div class="rp-bulle rpb-${m[0]}">${m[1]}</div>` : '';
  const ev = () => H.journal?.data?.events || [];
  const jour = (d = Date.now()) => { const x = new Date(d); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };
  const debutJour = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime(); };
  const lundi = () => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.getTime(); };
  const hash = s => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const melange = (a, g) => a.map((x, i) => [x, hash(g + i)]).sort((p, q) => p[1] - q[1]).map(p => p[0]);
  const K = 'h51-progression';
  const ST = () => lire(K, { quot: {}, hebdo: {}, passe: {}, tech: {}, depense: 0, certs: {}, titres: {}, titre: '', logi: {}, gains: 0, relance: {}, expert: {} });
  const SV = s => ecrire(K, s);
  const P = H.progression = {};
  const gain = (s, n, raison) => { s.gains += n; H.toast?.(`💶 +${n} € · ${raison}`); };
  P.gains = () => ST().gains;
  P.a = id => !!ST().tech[id];

  /* ======================= 103. DÉFIS QUOTIDIENS ======================= */
  const auj = () => ev().filter(e => e.t >= debutJour());
  const n = (t, re) => auj().filter(e => (!t || e.type === t) && (!re || re.test(e.text || ''))).length;
  const POOL_Q = [
    ['visites', 'Visiter 5 lieux différents', () => new Set(auj().filter(e => e.type === 'visite').map(e => e.room || e.text)).size, 5],
    ['quiz', 'Répondre à 3 questions du quiz', () => n('quiz'), 3],
    ['pro', 'Produire un livrable au Cabinet pro', () => n('pro'), 1],
    ['reseau', 'Agir sur le réseau du hangar', () => n('reseau'), 1],
    ['succes', 'Débloquer un succès', () => n('badge'), 1],
    ['atlas', 'Utiliser un système d\'Atlas', () => n('atlas'), 2],
    ['os', 'Démarrer H51 OS', () => n('h51os'), 1],
    ['install', 'Passer dans une installation spéciale', () => n('installation'), 1],
    ['vie', 'Faire une activité de la vie quotidienne', () => n('vie'), 1],
    ['pannes', 'Traiter une panne ou une maintenance', () => n(null, /panne|maintenance|réparé/i), 1],
    ['quai', 'Livrer 3 colis au quai', () => n('quai'), 3],
    ['arcade', 'Jouer une partie à l\'arcade ou en salle de détente', () => n(null, /Pare-feu|Hameçon|Serpent|Dactylo/i), 1],
    ['mot', 'Jouer au mot du jour', () => n('motdujour'), 1],
    ['incident', 'Faire avancer un incident', () => n('incident'), 1],
    ['saison', 'Avancer une mission de saison', () => n('saison'), 1],
    ['journal', 'Épingler un résultat au journal', () => n('pin'), 1],
    ['cafe', 'Prendre un café à la cafétéria', () => n('cafe'), 1],
    ['crypto', 'Utiliser un outil de crypto ou de forensic', () => n(null, /chiffr|hash|empreinte|SHA|décod/i), 1],
  ];
  function defisDuJour(s = ST()) {
    const j = jour(), nb = P.a('veille') ? 4 : 3, base = melange(POOL_Q, 'q' + j).slice(0, nb + 3), rel = s.relance[j] || [];
    const choisis = base.filter(d => !rel.includes(d[0])).slice(0, nb);
    return choisis.map(d => { let v = 0; try { v = d[2](); } catch {} return { id: d[0], titre: d[1], v: Math.min(v, d[3]), max: d[3], ok: v >= d[3], recu: !!s.quot[j + ':' + d[0]] }; });
  }
  const serieQuot = (s = ST()) => { const fait = j => Object.keys(s.quot).some(x => x.startsWith(j + ':')); const d = new Date(); if (!fait(jour(d))) d.setDate(d.getDate() - 1); let k = 0; while (fait(jour(d)) && k < 400) { k++; d.setDate(d.getDate() - 1); } return k; };
  P.defisNonFaits = () => defisDuJour().filter(d => !d.recu).length;

  /* ======================= 104. DÉFIS HEBDOMADAIRES (opérations) ======================= */
  const semaineEv = () => ev().filter(e => e.t >= lundi());
  const sn = (t, re) => semaineEv().filter(e => (!t || e.type === t) && (!re || re.test(e.text || ''))).length;
  const OPS = [
    ['brume', '🌫️ Opération Brume', 'Une attaque se prépare : renforce la détection de bout en bout.', [['Contenir un incident réseau', () => sn('reseau', /maîtrisé/), 'reseau-hangar'], ['Garder une règle Sigma', () => sn('pro', /Sigma/), 'sigma-gen'], ['Tester une règle YARA', () => sn('pro', /YARA/), 'yara-gen'], ['Analyser des journaux', () => sn('pro', /logs/i), 'logs'], ['Préparer un rapport de situation avec Autopilot', () => sn('atlas', /Autopilot/), 'atlas-autopilot']]],
    ['phenix', '🔥 Opération Phénix', 'Un poste est tombé : enquête et remets tout sur pied.', [['Réussir la mission compta de H51 OS', () => sn('h51os', /mission/), 'h51os'], ['Enregistrer une preuve', () => sn('pro', /Preuve/), 'preuves'], ['Archiver un document au coffre-fort', () => sn('installation', /Coffre-fort/), 'coffre-fort'], ['Générer un PCA/PRA', () => sn('pro', /PCA/), 'pca-pra'], ['Réussir un exercice d\'urgence', () => sn('installation', /exercice/), 'secours']]],
    ['vigie', '🛰️ Opération Vigie', 'Surveiller la mer, le ciel et le réseau.', [['Prendre une bonne décision au commandement naval', () => sn('installation', /Albatros|Mistral|Port|brouillage|Goéland|courriel/i), 'naval'], ['Gérer un incident spatial', () => sn('installation', /solaire|liaison|débris|Télécommande/i), 'satellite'], ['Ajouter une note au centre de renseignement', () => sn('installation', /Renseignement/), 'renseignement'], ['Scanner un VLAN depuis H51 OS', () => (H.journal?.data?.badges || {})['os-scan'] ? 1 : 0, 'h51os'], ['Consulter Atlas Predict', () => (H.journal?.data?.badges || {}).oracle ? 1 : 0, 'atlas-predict']]],
    ['atelier', '🛠️ Opération Atelier', 'Une semaine de technique pure.', [['Réussir une épreuve de robotique', () => sn('installation', /Robotique/), 'robotique'], ['Calculer et garder un vecteur CVSS', () => sn('pro', /CVSS/), 'cvss'], ['Comparer deux configurations', () => sn('pro', /Comparateur/), 'comparateur'], ['Dessiner un diagramme réseau', () => (H.journal?.data?.badges || {})['architecte-reseau'] ? 1 : 0, 'diagramme'], ['Traduire un journal avec Atlas', () => sn('atlas', /Translator/), 'atlas-translator']]],
  ];
  const semaineId = () => jour(lundi());
  const opSemaine = () => OPS[hash(semaineId()) % OPS.length];
  function etatOp() { const o = opSemaine(); let ok = 0; const E = o[3].map(([t, f, l]) => { let v = 0; try { v = f(); } catch {} const fait = v > 0; if (fait) ok++; return { t, fait, l }; }); return { o, E, ok, fini: ok === E.length }; }

  /* ======================= 96. PASSE DE SAISON ======================= */
  const SAI = d => [[11, 0, 1, 'hiver', '❄️ Hiver'], [2, 3, 4, 'printemps', '🌸 Printemps'], [5, 6, 7, 'ete', '☀️ Été'], [8, 9, 10, 'automne', '🍂 Automne']].find(x => x.slice(0, 3).includes(d.getMonth()));
  function debutSaison() { const d = new Date(), S = SAI(d), m = S[0]; return new Date(m > d.getMonth() ? d.getFullYear() - 1 : d.getFullYear(), m, 1).getTime(); }
  const cleSaison = () => SAI(new Date())[3] + '-' + new Date(debutSaison()).getFullYear();
  const POIDS = { visite: 4, badge: 30, mission: 40, reseau: 15, pro: 15, installation: 12, h51os: 10, atlas: 6, vie: 5, quiz: 5, saison: 20, panne: 10, reparation: 12 };
  function xpPasse(s = ST()) {
    const d0 = debutSaison(); let x = ev().filter(e => e.t >= d0).reduce((a, e) => a + (POIDS[e.type] || 2), 0);
    x += Object.keys(s.quot).filter(k => new Date(k.slice(0, 10)).getTime() >= d0 - 864e5).length * 50 + Object.entries(s.hebdo).filter(([k]) => new Date(k).getTime() >= d0 - 7 * 864e5).length * 200;
    return Math.round(x * (1 + (P.a('analyse') ? .1 : 0) + (P.a('automatisation') ? .15 : 0)));
  }
  const PALIER = 150, NIV = 30;
  const recompense = i => i % 10 === 0 ? ['titre', ['Vétéran de saison', 'Pilier du hangar', 'Légende de saison'][i / 10 - 1]] : i % 5 === 0 ? ['logiciel', { 5: 'packetsnoop', 15: 'phishnet', 25: 'chronos' }[i]] : ['euros', 5 + (i % 3) * 5];
  P.palierPasse = () => Math.min(NIV, Math.floor(xpPasse() / PALIER));

  /* ======================= 101. COLLECTION DE LOGICIELS ======================= */
  const B = id => !!(H.journal?.data?.badges || {})[id];
  const osApps = () => lire('h51-os', { apps: [] }).apps || [];
  const LOGICIELS = [
    ['notes', '📝', 'Bloc-notes H51', 'commun', 'Le bloc-notes de H51 OS.', () => osApps().includes('notes'), 'Installer depuis le magasin de H51 OS', 1],
    ['calc', '🧮', 'Calculatrice programmeur', 'commun', 'Décimal, hexadécimal, binaire.', () => osApps().includes('calc'), 'Installer depuis le magasin de H51 OS', 1],
    ['hexview', '🔢', 'HexView', 'commun', 'Voir un fichier octet par octet.', () => osApps().includes('hexview'), 'Installer depuis le magasin de H51 OS', 1],
    ['renifleur', '🦈', 'Renifleur', 'peu commun', 'Les paquets du réseau du hangar en direct.', () => osApps().includes('renifleur'), 'Installer depuis le magasin de H51 OS', 1],
    ['demineur', '💣', 'Démineur', 'commun', 'Pour la pause café.', () => osApps().includes('demineur'), 'Installer depuis le magasin de H51 OS', 1],
    ['radar', '📡', 'Radar', 'rare', 'Trouvé dans un dossier de téléchargements.', () => osApps().includes('radar'), 'Fouiller les fichiers de la session agent de H51 OS', 1],
    ['ombre', '🌑', 'Ombre', 'légendaire', 'Le dernier programme du projet ECHO.', () => osApps().includes('ombre'), '???', 1],
    ['packetsnoop', '🧲', 'PacketSnoop Pro', 'rare', 'Analyseur de trames fictif, édition collector.', () => !!ST().logi.packetsnoop, 'Palier 5 du passe de saison'],
    ['phishnet', '🎣', 'PhishNet', 'rare', 'Filet anti-hameçonnage expérimental.', () => !!ST().logi.phishnet, 'Palier 15 du passe de saison'],
    ['chronos', '⏳', 'Chronos', 'épique', 'Remonte la chronologie de n\'importe quel incident.', () => !!ST().logi.chronos, 'Palier 25 du passe de saison'],
    ['netmapper', '🗺️', 'NetMapper 3000', 'peu commun', 'Cartographe réseau rétro.', () => P.a('logitheque'), 'Arbre technologique : Logithèque'],
    ['archiviste', '🗃️', 'Archiviste 89', 'épique', 'Lit les bandes magnétiques de 1989.', () => P.a('archives'), 'Arbre technologique : Archives numériques'],
    ['cryptolens', '🔍', 'CryptoLens', 'rare', 'Reconnaît les encodages d\'un coup d\'œil.', () => !!ST().certs.crypto, 'Certification Cryptographie'],
    ['forensix', '🧪', 'Forensix', 'rare', 'Boîte à outils d\'investigation.', () => !!ST().certs.dfir, 'Certification Forensic / DFIR'],
    ['yaraforge', '🛡️', 'YaraForge', 'peu commun', 'La forge à règles YARA.', () => B('chasseur-yara'), 'Succès « Chasseur YARA »'],
    ['sigmatic', '📡', 'Sigmatic', 'peu commun', 'Convertisseur Sigma imaginaire.', () => B('ingenieur-detection'), 'Succès « Ingénieur détection »'],
    ['echo89', '📼', 'ECHO-OS 1989', 'épique', 'Le système d\'exploitation du labo abandonné.', () => B('os-echo') || B('echo-dechiffre'), 'Percer le secret d\'ECHO'],
    ['pixel', '🐈', 'Pixel.exe', 'légendaire', 'Le chat du labo, numérisé.', () => !!ST().titres.archeologue, 'Grade secret « Archéologue du numérique »'],
    ['atlasmini', '◉', 'Atlas Mini', 'épique', 'Un Atlas de poche.', () => serieQuot() >= 7 || !!ST().logi.atlasmini, '7 jours de défis quotidiens d\'affilée'],
    ['honeyjar', '🍯', 'Honeypot Jar', 'rare', 'Un pot de miel pour attaquants imaginaires.', () => Object.keys(ST().hebdo).length >= 1, 'Terminer une opération hebdomadaire'],
  ];
  const RARE = { commun: '#9aa5b1', 'peu commun': '#6fcf7f', rare: '#56ccf2', 'épique': '#bb6bd9', 'légendaire': '#f2c230' };
  P.logiciels = () => LOGICIELS.filter(l => { try { return l[5](); } catch { return false; } }).length;

  /* ======================= 97. ARBRE TECHNOLOGIQUE ======================= */
  const TECH = [
    ['veille', 'Défense', '📡 Veille renforcée', 2, null, 'Un 4e défi quotidien chaque jour.'],
    ['relance', 'Défense', '🔁 Relance tactique', 2, 'veille', 'Relancer un défi quotidien par jour.'],
    ['expert', 'Défense', '🎯 Mode expert', 3, 'relance', 'Débloque les scénarios du mode expert.'],
    ['labo', 'Défense', '🧪 Laboratoire avancé', 4, 'expert', 'Débloque deux scénarios experts supplémentaires.'],
    ['prime', 'Infrastructure', '💶 Primes de mission', 3, null, 'Défis quotidiens : 15 € au lieu de 10 €.'],
    ['tresor', 'Infrastructure', '🏦 Trésorerie', 5, 'prime', 'Opération hebdomadaire : 100 € au lieu de 60 €.'],
    ['logitheque', 'Infrastructure', '💾 Logithèque', 2, null, 'Débloque le logiciel NetMapper 3000.'],
    ['archives', 'Infrastructure', '🗃️ Archives numériques', 3, 'logitheque', 'Débloque le logiciel Archiviste 89.'],
    ['analyse', 'Intelligence', '📈 Analyse prédictive', 3, null, 'Passe de saison : +10 % d\'XP.'],
    ['automatisation', 'Intelligence', '🤖 Automatisation', 4, 'analyse', 'Passe de saison : encore +15 % d\'XP.'],
    ['ingenieur', 'Intelligence', '🏅 Ingénieur en chef', 5, 'automatisation', 'Débloque le titre rare « Ingénieur en chef ».'],
  ];
  function pointsRD(s = ST()) { const xp = H.equipe?.xp?.() || 0; return Math.floor(xp / 120) + Object.keys(s.certs).length * 3 + Object.keys(s.hebdo).length * 4 + Math.floor(P.palierPasse() / 2) - s.depense; }

  /* ======================= 100. COMPÉTENCES CERTIFIÉES ======================= */
  const BANQUE = {
    reseau: [['Combien d\'adresses d\'hôtes utilisables dans un réseau /24 ?', ['254', '256', '255', '128']], ['Quel protocole traduit un nom de domaine en adresse IP ?', ['DNS', 'DHCP', 'ARP', 'NTP']], ['À quelle couche du modèle OSI travaille un routeur ?', ['3 (réseau)', '2 (liaison)', '4 (transport)', '7 (application)']], ['Quel protocole associe une adresse IP à une adresse MAC sur un réseau local ?', ['ARP', 'ICMP', 'BGP', 'SNMP']], ['Quel est le masque d\'un /26 ?', ['255.255.255.192', '255.255.255.128', '255.255.255.224', '255.255.255.0']]],
    crypto: [['AES est un algorithme de chiffrement…', ['symétrique', 'asymétrique', 'de hachage', 'à clé publique']], ['Quelle est la taille d\'une empreinte SHA-256 ?', ['256 bits', '128 bits', '512 bits', '160 bits']], ['Pour stocker des mots de passe, on utilise…', ['une fonction lente et salée (Argon2, bcrypt)', 'MD5', 'Base64', 'AES avec une clé dans le code']], ['Base64 est…', ['un encodage', 'un chiffrement', 'une signature', 'un hachage']], ['Avec RSA, pour chiffrer un message destiné à Alice, on utilise…', ['la clé publique d\'Alice', 'la clé privée d\'Alice', 'notre clé privée', 'un mot de passe partagé']]],
    web: [['Quelle mesure empêche l\'injection SQL ?', ['les requêtes préparées', 'HTTPS', 'un captcha', 'des cookies sécurisés']], ['L\'attribut HttpOnly sur un cookie…', ['l\'empêche d\'être lu par JavaScript', 'le chiffre', 'le rend permanent', 'le limite au réseau local']], ['Une faille XSS exécute du code…', ['dans le navigateur de la victime', 'dans la base de données', 'dans le pare-feu', 'dans le serveur DNS']], ['Quel en-tête oblige le navigateur à utiliser HTTPS ?', ['Strict-Transport-Security', 'Content-Type', 'X-Frame-Options', 'Cache-Control']], ['Une faille IDOR est un problème de…', ['contrôle d\'accès aux objets', 'chiffrement', 'performance', 'cache']]],
    soc: [['Un SIEM sert à…', ['centraliser et corréler des journaux', 'chiffrer des disques', 'filtrer uniquement le spam', 'faire des sauvegardes']], ['Un faux positif est…', ['une alerte levée à tort', 'une attaque non détectée', 'une alerte justifiée', 'une erreur de syntaxe']], ['Sigma est…', ['un format générique de règles de détection', 'un antivirus', 'un SIEM', 'un protocole réseau']], ['Dans MITRE ATT&CK, la technique T1566 désigne…', ['l\'hameçonnage', 'la force brute', 'l\'exfiltration', 'le chiffrement pour impact']], ['Beaucoup d\'échecs de connexion SSH depuis une même IP évoquent…', ['une attaque par force brute', 'un déni de service', 'une injection SQL', 'une fuite DNS']]],
    dfir: [['Selon l\'ordre de volatilité, on collecte d\'abord…', ['la mémoire vive', 'le disque dur', 'les sauvegardes', 'les archives papier']], ['Pourquoi calculer l\'empreinte d\'une preuve ?', ['prouver qu\'elle n\'a pas été modifiée', 'la compresser', 'la chiffrer', 'l\'anonymiser']], ['La chaîne de possession consigne…', ['qui a eu la preuve, quand et pourquoi', 'son prix', 'sa taille seulement', 'l\'antivirus utilisé']], ['Pendant l\'analyse, on travaille…', ['sur une copie', 'sur l\'original', 'sur une capture d\'écran', 'directement en production']], ['Une chronologie (timeline) sert à…', ['ordonner les événements dans le temps', 'chiffrer les preuves', 'nettoyer la machine', 'sauvegarder les données']]],
    systeme: [['Sous Linux, chmod 600 sur un fichier donne…', ['lecture et écriture au propriétaire seulement', 'tous les droits à tout le monde', 'la lecture seule à tous', 'l\'exécution au groupe']], ['Quel fichier Linux contient les empreintes des mots de passe ?', ['/etc/shadow', '/etc/passwd', '/etc/hosts', '/var/log/auth.log']], ['Dans Active Directory, Kerberos sert à…', ['l\'authentification', 'la résolution DNS seulement', 'l\'impression', 'la sauvegarde']], ['Quelle attaque récupère des tickets de service pour casser des mots de passe hors ligne ?', ['le Kerberoasting', 'l\'hameçonnage', 'le smurfing', 'l\'usurpation ARP']], ['Le principe du moindre privilège consiste à…', ['ne donner que les droits nécessaires', 'tout donner aux administrateurs', 'désactiver tous les comptes', 'partager les comptes']]],
    osint: [['L\'OSINT exploite…', ['des sources ouvertes et publiques', 'des données volées', 'des intrusions', 'des écoutes téléphoniques']], ['Les métadonnées EXIF d\'une photo peuvent révéler…', ['la position GPS et l\'appareil', 'le mot de passe du compte', 'l\'adresse du serveur', 'rien du tout']], ['Un domaine comme paypa1.example utilise un homoglyphe pour…', ['tromper l\'œil', 'accélérer le site', 'chiffrer le trafic', 'améliorer le référencement']], ['Le service WHOIS renseigne sur…', ['l\'enregistrement d\'un nom de domaine', 'le contenu d\'un site', 'les mots de passe', 'les courriels reçus']], ['Avant d\'utiliser une information trouvée en OSINT, il faut…', ['la recouper avec d\'autres sources', 'la publier vite', 'la modifier', 'la chiffrer']]],
    malware: [['Un rançongiciel…', ['chiffre les données et réclame une rançon', 'affiche des publicités', 'ralentit le Wi-Fi', 'vole uniquement des cookies']], ['Une forte entropie dans un exécutable suggère…', ['une partie compressée ou chiffrée', 'un fichier vide', 'du texte brut', 'un virus à coup sûr']], ['YARA sert à…', ['décrire et repérer des fichiers par motifs', 'chiffrer des fichiers', 'désassembler automatiquement', 'lancer un logiciel malveillant']], ['On analyse un échantillon malveillant…', ['dans un environnement isolé', 'sur son poste personnel', 'sur un serveur de production', 'en ligne sans précaution']], ['Un fichier « facture.pdf.exe » est…', ['un exécutable déguisé', 'un PDF', 'une image', 'une archive']]],
    devsecops: [['Un SBOM est…', ['la liste des composants d\'un logiciel', 'un pare-feu', 'un test de charge', 'un antivirus']], ['Où ne faut-il jamais stocker une clé d\'API ?', ['dans le code du dépôt Git', 'dans un coffre à secrets', 'dans une variable protégée du CI', 'dans un gestionnaire de secrets']], ['Le SAST analyse…', ['le code source sans l\'exécuter', 'l\'application en production', 'le réseau', 'les utilisateurs']], ['Un bucket cloud rendu public par erreur provoque surtout…', ['une fuite de données', 'une panne DNS', 'une hausse de CPU', 'rien de grave']], ['Le « shift left » consiste à…', ['intégrer la sécurité tôt dans le développement', 'déplacer les serveurs', 'retarder les tests', 'supprimer les tests']]],
  };
  const DOMS = () => H.bureauAtlas?.DOM || {};
  const niveaux = () => { try { return H.bureauAtlas?.niveaux() || {}; } catch { return {}; } };
  const SEUIL = 25;

  /* ======================= 102. GRADES SECRETS ======================= */
  const heures = () => ev().map(e => new Date(e.t).getHours());
  const SECRETS = [
    ['noctambule', '🦉 Noctambule', 'Le hangar ne dort jamais… toi non plus.', () => heures().some(h => h >= 0 && h < 5)],
    ['leve-tot', '🐓 Lève-tôt', 'Le café est encore chaud.', () => heures().some(h => h >= 5 && h < 7)],
    ['archeologue', '📼 Archéologue du numérique', 'Ce qui dort sous le hangar t\'intéresse.', () => B('os-echo') && (B('echo-dechiffre') || B('archeologue'))],
    ['maitre-reseau', '🧩 Maître du réseau', 'Quatre tempêtes, quatre victoires.', () => { const r = H.reseau?.lire?.().resolus || {}; return ['ver', 'scan', 'intrus', 'ddos'].every(k => r[k]); }],
    ['polyvalent', '🎓 Polyvalent', 'Plusieurs domaines, un seul cerveau.', () => Object.keys(ST().certs).length >= 5],
    ['collectionneur', '💾 Collectionneur', 'Une étagère pleine de logiciels.', () => P.logiciels() >= 12],
    ['marathonien', '🏃 Marathonien', 'Sept jours sans lâcher.', () => serieQuot() >= 7],
    ['sans-filet', '🎯 Sans filet', 'Atlas ? Pas besoin.', () => Object.values(ST().expert).filter(x => x.ok).length >= 3],
    ['bienfaiteur', '📖 Bienfaiteur', 'Tu ouvres ton hangar aux autres.', () => (lire('h51-livre-or', { pages: [] }).pages || []).length >= 3],
    ['ingenieur', '🏅 Ingénieur en chef', 'Tout l\'arbre de l\'intelligence, maîtrisé.', () => P.a('ingenieur')],
    ['amiral-galactique', '🌌 Amiral galactique', 'La mer et l\'espace sous ton commandement.', () => B('amiral') && B('controleur-spatial')],
  ];
  function verifierSecrets() {
    const s = ST(); let neuf = null;
    SECRETS.forEach(([id, nom, , f]) => { let ok = false; try { ok = f(); } catch {} if (ok && !s.titres[id]) { s.titres[id] = Date.now(); neuf = nom; } });
    if (neuf) { SV(s); H.toast?.(`🗝️ Grade secret débloqué : ${neuf}`); H.journal?.log('badge', `Grade secret obtenu : ${neuf}`); H.journal?.earn('grade-secret'); }
  }
  setTimeout(verifierSecrets, 6000); setInterval(verifierSecrets, 60000);
  P.titre = () => { const s = ST(); if (!s.titre) return ''; return SECRETS.find(x => x[0] === s.titre)?.[1] || (s.titre.startsWith('passe:') ? '🎖️ ' + s.titre.slice(6) : ''); };

  /* ======================= 99. HISTORIQUE DES RECORDS ======================= */
  const RECORDS = [
    ['parefeu', '🕹️ Pare-feu (arcade)', () => lire('h51-parefeu', { best: 0 }).best, 'points', 'max', ['hugo', 24]],
    ['hamecon', '🎣 Hameçon Express', () => (lire('h51-annexes', {}).arcade || {}).best || 0, 'points', 'max', ['ines', 18]],
    ['snake', '🐍 Serpent du réseau', () => lire('h51-detente', { record: {} }).record?.snake || 0, 'paquets', 'max', ['tom', 21]],
    ['dactylo', '⌨️ Dactylo cyber', () => lire('h51-detente', { record: {} }).record?.dactylo || 0, 'mots', 'max', ['margot', 16]],
    ['quiz', '🧠 Série au quiz', () => H.quiz?.serie?.() || 0, 'jours', 'max', ['lea', 12]],
    ['succes', '🏅 Succès débloqués', () => Object.keys(H.journal?.data?.badges || {}).length, 'succès', 'max', ['agnes', 60]],
    ['xp', '⭐ Expérience', () => H.equipe?.xp?.() || 0, 'XP', 'max', ['karim', 1500]],
    ['feu', '🔥 Exercice incendie', () => lire('h51-secours', { meilleur: {} }).meilleur?.feu || 0, 's', 'min', ['karim', 25]],
    ['malaise', '🩺 Exercice malaise', () => lire('h51-secours', { meilleur: {} }).meilleur?.malaise || 0, 's', 'min', ['ines', 22]],
    ['expert', '🎯 Scénarios experts réussis', () => Object.values(ST().expert).filter(x => x.ok).length, 'scénarios', 'max', ['hugo', 4]],
    ['passe', '🎟️ Palier du passe de saison', () => P.palierPasse(), 'paliers', 'max', ['yanis', 18]],
    ['serie', '📅 Série de défis quotidiens', () => serieQuot(), 'jours', 'max', ['sofia', 9]],
  ];
  const KR = 'h51-records';
  function suivreRecords() {
    const s = lire(KR, {}); let chg = false, battus = [];
    RECORDS.forEach(([id, nom, f, u, sens]) => { let v = 0; try { v = +f() || 0; } catch {} if (!v) return; const r = s[id] ||= { val: null, histo: [] }; const mieux = r.val == null || (sens === 'max' ? v > r.val : v < r.val); if (mieux) { if (r.val != null) battus.push(nom); r.val = v; r.t = Date.now(); r.histo.push([Date.now(), v]); r.histo = r.histo.slice(-30); chg = true; } });
    if (chg) ecrire(KR, s); if (battus.length) { H.journal?.log('badge', `Nouveau record : ${battus.join(', ')}`); H.journal?.earn('recordman'); }
  }
  setTimeout(suivreRecords, 5000); setInterval(suivreRecords, 30000);

  /* ======================= 105. MODE EXPERT ======================= */
  const EXPERT = [
    ['logs', '📜 Journal d\'une nuit', 0, 'Analyse ce journal sans aide.', `Dec 14 03:12:01 srv-web-01 sshd[2101]: Failed password for root from 198.51.100.77 port 50122 ssh2
Dec 14 03:12:09 srv-web-01 sshd[2104]: Failed password for invalid user admin from 198.51.100.77 port 50131 ssh2
Dec 14 03:12:17 srv-web-01 sshd[2107]: Failed password for invalid user oracle from 198.51.100.77 port 50140 ssh2
Dec 14 03:13:30 srv-web-01 sshd[2122]: Failed password for backup from 198.51.100.77 port 50166 ssh2
Dec 14 03:14:39 srv-web-01 sshd[2140]: Accepted password for backup from 198.51.100.77 port 50190 ssh2
Dec 14 03:15:02 srv-web-01 sudo:   backup : TTY=pts/0 ; PWD=/home/backup ; USER=root ; COMMAND=/usr/bin/crontab -e
Dec 14 08:02:11 srv-web-01 sshd[2301]: Accepted publickey for admin from 192.0.2.10 port 40001 ssh2`, [['Adresse IP de l\'attaquant ?', ['198.51.100.77']], ['Compte compromis ?', ['backup']], ['Heure exacte de la connexion réussie (HH:MM:SS) ?', ['03:14:39']], ['Programme lancé en root par l\'attaquant ?', ['crontab', '/usr/bin/crontab', 'crontab -e']]]],
    ['encodages', '🔐 Trois messages', 0, 'Identifie et décode, sans outil du hangar.', `1) 5d41402abc4b2a76b9719d911017c592
2) aGFuZ2FyNTE=
3) frphevgr`, [['Algorithme probable de l\'empreinte 1 (32 caractères hexadécimaux) ?', ['md5']], ['Le mot dont c\'est l\'empreinte (très connu) ?', ['hello']], ['Message 2 décodé ?', ['hangar51']], ['Message 3 décodé (décalage de 13 lettres) ?', ['securite', 'sécurité']]]],
    ['phishing', '✉️ Le faux PayPal', 0, 'Lis ces en-têtes de courriel.', `Received: from mail.paypa1-secure.example (203.0.113.45) by mx.valdorne.example
From: "PayPal" <service@paypal.com>
Reply-To: support@paypa1-secure.example
Authentication-Results: mx.valdorne.example; spf=fail smtp.mailfrom=paypa1-secure.example; dkim=none; dmarc=fail
Subject: Votre compte sera suspendu sous 24 h`, [['Adresse IP du serveur d\'envoi ?', ['203.0.113.45']], ['Domaine réellement utilisé pour l\'envoi ?', ['paypa1-secure.example']], ['Résultat du contrôle SPF ?', ['fail']], ['Adresse où partiraient les réponses ?', ['support@paypa1-secure.example']]]],
    ['reseau', '🧱 Le pare-feu bavard', 1, 'Lis ces règles (la première qui correspond s\'applique).', `1  Internet  → DMZ        443   autoriser
2  Postes    → Serveurs   445   autoriser
3  Invités   → tout       tout  autoriser
4  tout      → tout       tout  bloquer
VLAN Postes 10.51.30.0/24 · Serveurs 10.51.20.0/24 · Invités 10.51.50.0/24`, [['Quelle règle laisse 10.51.50.100 joindre 10.51.20.10 sur le port 445 ? (numéro)', ['3']], ['10.51.30.12 peut-il joindre 10.51.20.30 sur le port 5432 ? (oui/non)', ['non']], ['Combien d\'adresses d\'hôtes utilisables dans un /24 ?', ['254']], ['Masque décimal d\'un /26 ?', ['255.255.255.192']]]],
    ['cvss', '🧮 Trois scores', 1, 'Calcule sans calculateur.', `A) Exécution de code à distance, sans authentification ni interaction, confidentialité, intégrité et disponibilité totalement compromises, portée inchangée.
B) Même impact, mais l'attaquant doit être sur la machine (accès local) et la victime doit ouvrir un fichier.
C) Un score de 6,5.`, [['Score CVSS 3.1 de A ?', ['9.8', '9,8']], ['Score CVSS 3.1 de B ?', ['7.8', '7,8']], ['Sévérité correspondant à C ?', ['moyenne', 'medium']]]],
  ];
  const normR = s => String(s).trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ');
  P.expertDispo = () => P.a('expert') || (H.equipe?.grade?.().niveau || 1) >= 3;

  /* ======================= VUES ======================= */
  H.view('defis', {
    title: 'Défis quotidiens et hebdomadaires', icon: 'defis', sub: 'Une activité chaque jour, une opération chaque semaine', zone: 'Progression',
    render(v) {
      const draw = msg => {
        const s = ST(), D = defisDuJour(s), j = jour(), r = P.a('prime') ? 15 : 10, E = etatOp(), rH = P.a('tresor') ? 100 : 60, sid = semaineId(), fin = new Date(lundi() + 7 * 864e5);
        v.innerHTML = tete('defis', '🎯 Défis', 'Chaque jour, de nouveaux défis tirés au sort, qui se valident tout seuls avec ce que tu fais dans le hangar. Chaque semaine, une opération en plusieurs étapes à travers tout le hangar. Les récompenses alimentent la boutique et le passe de saison.') + bulle(msg) +
          `<div class="stats"><div class="stat"><b>${D.filter(d => d.recu).length}/${D.length}</b><span>défis du jour</span></div><div class="stat"><b>🔥 ${serieQuot(s)}</b><span>jours d'affilée</span></div><div class="stat"><b>${E.ok}/${E.E.length}</b><span>étapes de l'opération</span></div><div class="stat"><b>${s.gains} €</b><span>gagnés en progression</span></div></div>
          <div class="grid2"><div class="card"><h3>📅 Défis du jour <small class="hint">${new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}</small></h3>${D.map(d => `<div class="sa-m ${d.recu ? 'fait' : d.ok ? 'pret' : ''}" style="--c:${C}"><div><b>${d.titre}</b><div class="meter"><i style="width:${d.v / d.max * 100}%;background:${C}"></i></div><small>${d.v}/${d.max}</small></div>${d.recu ? '<span class="tag">✔ reçu</span>' : d.ok ? `<button class="btn primary" data-q="${d.id}">🎁 ${r} €</button>` : P.a('relance') && !(s.relance[j] || []).length ? `<button class="btn" data-rel="${d.id}" title="Relancer ce défi (une fois par jour)">🔁</button>` : ''}</div>`).join('')}<p class="hint">Chaque défi réclamé rapporte aussi 50 XP au passe de saison. ${P.a('veille') ? '' : 'Un 4e défi se débloque dans l\'arbre technologique.'}</p></div>
            <div class="card"><h3>${E.o[1]} <small class="hint">jusqu'au ${fin.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}</small></h3><p>${E.o[2]}</p><ol class="pr-op">${E.E.map(x => `<li class="${x.fait ? 'fait' : ''}">${x.fait ? '✅' : '⬜'} ${x.t} <a href="#${x.l}">→</a></li>`).join('')}</ol>${s.hebdo[sid] ? '<div class="rp-bulle rpb-ok">✔ Opération accomplie cette semaine.</div>' : E.fini ? `<button class="btn primary" id="op-rec">🎖️ Réclamer ${rH} €</button>` : `<p class="hint">Récompense : ${rH} € et 200 XP de passe.</p>`}<p class="hint">Les <a href="#quetes">quêtes de la semaine</a> du QG continuent en parallèle.</p></div></div>`;
        H.$$('[data-q]', v).forEach(b => b.onclick = () => { const s2 = ST(); s2.quot[j + ':' + b.dataset.q] = Date.now(); gain(s2, r, 'défi du jour'); SV(s2); H.journal?.log('defi', `Défi du jour réussi : ${D.find(d => d.id === b.dataset.q).titre}`); H.journal?.earn('defi-du-jour'); if (serieQuot(s2) >= 7) { s2.logi.atlasmini = 1; SV(s2); } verifierSecrets(); draw(); });
        H.$$('[data-rel]', v).forEach(b => b.onclick = () => { const s2 = ST(); s2.relance[j] = [b.dataset.rel]; SV(s2); draw(['ok', '🔁 Défi relancé.']); });
        const op = H.$('#op-rec', v); if (op) op.onclick = () => { const s2 = ST(); s2.hebdo[sid] = Date.now(); gain(s2, rH, 'opération hebdomadaire'); SV(s2); H.journal?.log('defi', `Opération hebdomadaire accomplie : ${E.o[1]}`); H.journal?.earn('operation-hebdo'); draw(); };
      };
      draw();
    },
  });

  H.view('passe-saison', {
    title: 'Passe de saison', icon: 'passe-saison', sub: 'Récompenses et défis de la saison', zone: 'Progression',
    render(v) {
      const draw = msg => {
        const s = ST(), xp = xpPasse(s), pal = Math.min(NIV, Math.floor(xp / PALIER)), cs = cleSaison(), rec = s.passe[cs] ||= {}, S = SAI(new Date());
        const fin = new Date(debutSaison()); fin.setMonth(fin.getMonth() + 3);
        v.innerHTML = tete('passe-saison', `🎟️ Passe de saison · ${S[4]}`, 'Tout ce que tu fais pendant la saison rapporte de l\'XP de passe : visites, succès, missions, incidents maîtrisés, livrables, défis quotidiens et opérations. Chaque palier débloque une récompense : des euros, des logiciels de collection et des titres. Le passe repart à zéro à chaque nouvelle saison.') + bulle(msg) +
          `<div class="card"><div class="pp-entete"><b>Palier ${pal}/${NIV}</b><span>${xp} XP · prochain palier à ${Math.min(NIV, pal + 1) * PALIER} XP · fin le ${fin.toLocaleDateString('fr-FR')}</span></div><div class="meter" style="height:14px"><i style="width:${Math.min(100, xp / (NIV * PALIER) * 100)}%;background:linear-gradient(90deg,${C},#f2c230)"></i></div>${P.a('analyse') ? `<p class="hint">Bonus d'XP actif : +${P.a('automatisation') ? 25 : 10} % (arbre technologique).</p>` : ''}</div>
          <div class="pp-piste">${Array.from({ length: NIV }, (_, k) => { const i = k + 1, [t, x] = recompense(i), ok = i <= pal, pris = rec[i]; const lib = t === 'euros' ? `${x} €` : t === 'titre' ? `🎖️ ${x}` : `💾 ${LOGICIELS.find(l => l[0] === x)?.[2]}`; return `<div class="pp-pal ${ok ? 'ok' : ''} ${pris ? 'pris' : ''} ${t}"><small>${i}</small><span>${t === 'euros' ? '💶' : t === 'titre' ? '🎖️' : LOGICIELS.find(l => l[0] === x)?.[1]}</span><em>${lib}</em>${ok && !pris ? `<button class="btn primary" data-p="${i}">Prendre</button>` : pris ? '<b>✔</b>' : ''}</div>`; }).join('')}</div>
          <p class="hint">Les défis de la saison se trouvent dans <a href="#defis">les défis quotidiens et hebdomadaires</a> et dans <a href="#saisons">le calendrier des saisons</a>.</p>`;
        H.$$('[data-p]', v).forEach(b => b.onclick = () => { const i = +b.dataset.p, s2 = ST(), r2 = s2.passe[cs] ||= {}; if (r2[i]) return; r2[i] = Date.now(); const [t, x] = recompense(i); let m; if (t === 'euros') { gain(s2, x, `palier ${i}`); m = `+${x} €`; } if (t === 'logiciel') { s2.logi[x] = Date.now(); m = `Logiciel « ${LOGICIELS.find(l => l[0] === x)[2]} » ajouté à ta collection`; } if (t === 'titre') { s2.titres['passe:' + x] = Date.now(); m = `Titre « ${x} » débloqué`; } SV(s2); H.journal?.log('defi', `Passe de saison : palier ${i} (${m})`); if (i >= 10) H.journal?.earn('passe-10'); if (i >= NIV) H.journal?.earn('passe-complet'); draw(['ok', '🎁 ' + esc(m)]); });
      };
      draw();
    },
  });

  H.view('arbre-techno', {
    title: 'Arbre technologique', icon: 'arbre-techno', sub: 'Débloquer des améliorations', zone: 'Progression',
    render(v) {
      const draw = msg => {
        const s = ST(), pts = pointsRD(s), BR = ['Défense', 'Infrastructure', 'Intelligence'];
        v.innerHTML = tete('arbre-techno', '🌳 Arbre technologique', 'Investis tes points de recherche pour débloquer des améliorations qui changent vraiment le hangar : plus de défis, de meilleures primes, de l\'XP de passe en plus, des logiciels, le mode expert. Les points viennent de ton expérience, de tes certifications, de tes opérations hebdomadaires et du passe de saison.') + bulle(msg) +
          `<div class="stats"><div class="stat"><b style="color:${C}">${pts}</b><span>points de recherche disponibles</span></div><div class="stat"><b>${Object.keys(s.tech).length}/${TECH.length}</b><span>technologies</span></div><div class="stat"><b>${s.depense}</b><span>points investis</span></div></div>
          <div class="at-arbre">${BR.map(br => `<div class="at-branche"><h3>${br}</h3>${TECH.filter(t => t[1] === br).map(([id, , nom, cout, req, eff]) => { const a = !!s.tech[id], dispo = !req || s.tech[req]; return `<div class="at-noeud ${a ? 'acquis' : dispo ? 'dispo' : 'bloque'}"><b>${nom}</b><p>${eff}</p>${a ? '<span class="tag">✔ acquis</span>' : dispo ? `<button class="btn ${pts >= cout ? 'primary' : ''}" data-t="${id}" ${pts >= cout ? '' : 'disabled'}>🔬 ${cout} pts</button>` : `<small>🔒 nécessite « ${TECH.find(x => x[0] === req)[2]} »</small>`}</div>`; }).join('<i class="at-lien"></i>')}</div>`).join('')}</div>
          <p class="hint">Barème : 1 point par tranche de 120 XP, 3 par certification, 4 par opération hebdomadaire, 1 tous les 2 paliers de passe.</p>`;
        H.$$('[data-t]', v).forEach(b => b.onclick = () => { const t = TECH.find(x => x[0] === b.dataset.t), s2 = ST(); if (pointsRD(s2) < t[3]) return; s2.tech[t[0]] = Date.now(); s2.depense += t[3]; SV(s2); H.journal?.log('defi', `Technologie débloquée : ${t[2]}`); H.journal?.earn('chercheur'); verifierSecrets(); draw(['ok', `🔬 ${esc(t[2])} : ${esc(t[5])}`]); });
      };
      draw();
    },
  });

  H.view('certifications', {
    title: 'Compétences certifiées', icon: 'certifications', sub: 'Valider des domaines techniques', zone: 'Progression',
    render(v) {
      let exam = null;
      const draw = msg => {
        const s = ST(), N = niveaux(), D = DOMS();
        if (exam) {
          const q = exam.Q[exam.i];
          v.innerHTML = tete('certifications', `🎓 Examen : ${esc(D[exam.dom]?.[0] || exam.dom)}`, 'Cinq questions, sans aide d\'Atlas. Il faut 4 bonnes réponses pour être certifié.') + `<div class="card ce-exam"><p class="hint">Question ${exam.i + 1}/5 · ${exam.bons} bonne(s) réponse(s)</p><h3>${esc(q[0])}</h3><div class="ins-ch">${q.ordre.map(k => `<button class="btn" data-r="${k}">${esc(q[1][k])}</button>`).join('')}</div><button class="btn" id="ce-ab">Abandonner</button></div>`;
          document.body.classList.add('mode-expert');
          H.$$('[data-r]', v).forEach(b => b.onclick = () => { if (+b.dataset.r === 0) exam.bons++; exam.i++; if (exam.i < 5) return draw(); document.body.classList.remove('mode-expert'); const d = exam.dom, ok = exam.bons >= 4, b2 = exam.bons; exam = null; const s2 = ST(); if (ok) { s2.certs[d] = { t: Date.now(), score: b2, id: 'H51-' + d.toUpperCase().slice(0, 4) + '-' + (hash(d + Date.now()) % 1e6).toString().padStart(6, '0') }; SV(s2); H.journal?.log('defi', `Certification obtenue : ${D[d]?.[0] || d} (${b2}/5)`); H.journal?.earn('certifie'); if (Object.keys(s2.certs).length >= 9) H.journal?.earn('grand-certifie'); verifierSecrets(); } draw(ok ? ['ok', `🎓 Certifié avec ${b2}/5 ! Ton certificat est prêt.`] : ['faute', `${b2}/5 : il en faut 4. Révise et retente ta chance.`]); });
          H.$('#ce-ab', v).onclick = () => { exam = null; document.body.classList.remove('mode-expert'); draw(); };
          return;
        }
        v.innerHTML = tete('certifications', '🎓 Compétences certifiées', `Chaque domaine technique se valide par un examen de 5 questions, sans aide d'Atlas. Pour s'y présenter, il faut un niveau d'au moins ${SEUIL}/100 dans le domaine (calculé par le Bureau d'Atlas d'après tes visites, tes actions et tes réponses au quiz). Un certificat réussi se télécharge, avec un identifiant unique.`) + bulle(msg) +
          `<div class="ce-grille">${Object.entries(D).map(([k, d]) => { const c = s.certs[k], niv = N[k]?.score || 0, ok = niv >= SEUIL; return `<div class="ce-dom ${c ? 'certifie' : ''}"><b>${d[0]}</b><div class="meter"><i style="width:${niv}%;background:${c ? '#6fcf7f' : C}"></i></div><small>niveau ${niv}/100</small>${c ? `<p>✅ Certifié le ${new Date(c.t).toLocaleDateString('fr-FR')} (${c.score}/5)<br><code>${c.id}</code></p><button class="btn" data-cert="${k}">📜 Certificat</button>` : ok ? `<button class="btn primary" data-exam="${k}">📝 Passer l'examen</button>` : `<p class="hint">Atteins le niveau ${SEUIL} : entraîne-toi dans <a href="#${d[3]}">${d[3]}</a>.</p>`}</div>`; }).join('')}</div>`;
        H.$$('[data-exam]', v).forEach(b => b.onclick = () => { const k = b.dataset.exam, L = BANQUE[k] || []; exam = { dom: k, i: 0, bons: 0, Q: melange(L, k + Date.now()).map((q, i) => ({ 0: q[0], 1: q[1], ordre: melange([0, 1, 2, 3], q[0] + i + Date.now()) })) }; draw(); });
        H.$$('[data-cert]', v).forEach(b => b.onclick = () => { const k = b.dataset.cert, c = s.certs[k], nom = lire('h51-cv', { nom: '' }).nom || lire('h51-portfolio', { nom: '' }).nom || 'Agent du Hangar 51'; const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><title>Certificat ${esc(c.id)}</title><style>body{font-family:Georgia,serif;background:#f4efe2;display:flex;justify-content:center;padding:30px}.c{background:#fffdf6;border:10px double #9b6bff;max-width:760px;padding:40px 50px;text-align:center}h1{font-size:34px;margin:6px 0}h2{font-weight:normal;color:#555}.n{font-size:30px;font-style:italic;margin:20px 0}.d{font-size:22px;color:#5b3fb0}small{color:#777;font-family:monospace}</style></head><body><div class="c"><p>HANGAR 51 · CENTRE DE CERTIFICATION</p><h1>Certificat de compétence</h1><h2>décerné à</h2><p class="n">${esc(nom)}</p><p>pour avoir validé le domaine</p><p class="d">${esc(DOMS()[k]?.[0] || k)}</p><p>avec ${c.score}/5 à l'examen du ${new Date(c.t).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</p><small>Identifiant ${esc(c.id)} · certificat d'entraînement du Hangar 51, sans valeur officielle</small></div></body></html>`; const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([html], { type: 'text/html' })); a.download = `certificat-${c.id}.html`; a.click(); });
      };
      draw();
    },
  });

  H.view('collection-logiciels', {
    title: 'Collection de logiciels', icon: 'collection-logiciels', sub: 'Débloquer des applications fictives', zone: 'Progression',
    render(v) {
      const draw = msg => {
        const L = LOGICIELS.map(l => { let ok = false; try { ok = !!l[5](); } catch {} return [...l.slice(0, 7), l[7] || 0, ok]; }), n = L.filter(l => l[8]).length;
        v.innerHTML = tete('collection-logiciels', '💾 Collection de logiciels', 'Une étagère de boîtes de logiciels fictifs, de la calculatrice commune au programme légendaire du projet ECHO. Certains s\'installent dans H51 OS, d\'autres se gagnent avec le passe de saison, l\'arbre technologique, les certifications ou des exploits secrets.') + bulle(msg) +
          `<div class="stats"><div class="stat"><b>${n}/${L.length}</b><span>logiciels</span></div>${Object.entries(RARE).map(([r, c]) => `<div class="stat"><b style="color:${c}">${L.filter(l => l[3] === r && l[8]).length}/${L.filter(l => l[3] === r).length}</b><span>${r}</span></div>`).join('')}</div>
          <div class="cl-etagere">${L.map(([id, ic, nom, rar, desc, , cond, os, ok]) => `<div class="cl-boite ${ok ? '' : 'cache'}" style="--r:${RARE[rar]}"><span class="cl-ic">${ok ? ic : '❔'}</span><b>${ok ? esc(nom) : '???'}</b><small>${rar}</small><p>${ok ? esc(desc) : esc(cond)}</p>${ok && os ? '<a href="#h51os">Ouvrir H51 OS →</a>' : ''}</div>`).join('')}</div>`;
        if (n >= 12) verifierSecrets();
      };
      draw(); H.journal?.earn('collection-vue');
    },
  });

  H.view('hall-of-fame', {
    title: 'Hall of Fame', icon: 'hall-of-fame', sub: 'Les meilleurs résultats du hangar', zone: 'Progression',
    render(v) {
      suivreRecords();
      const s = ST(), R = lire(KR, {}), g = H.equipe?.grade?.() || { nom: '?', niveau: 1 }, emp = id => H.employes?.trouver?.(id)?.[1] || id;
      const B2 = (H.journal?.BADGES || []).filter(b => (H.journal?.data?.badges || {})[b[0]]);
      const titres = [...SECRETS.filter(x => s.titres[x[0]]).map(x => [x[0], x[1]]), ...Object.keys(s.titres).filter(k => k.startsWith('passe:')).map(k => [k, '🎖️ ' + k.slice(6)])];
      v.innerHTML = tete('hall-of-fame', '🏛️ Hall of Fame', 'Le mur d\'honneur du hangar : tes meilleurs résultats face aux records des employés, ton grade, tes certifications et tes titres rares. Pour comparer tes scores avec d\'autres visiteurs, il y a le classement partagé.') +
        `<div class="hf-podium"><div class="hf-moi"><span>🏆</span><b>${esc(lire('h51-cv', { nom: '' }).nom || 'Toi')}</b><em>${esc(P.titre() || g.nom)}</em><small>Grade ${g.niveau} · ${g.nom}</small></div><div><b>${B2.length}</b><span>succès</span></div><div><b>${Object.keys(s.certs).length}</b><span>certifications</span></div><div><b>${titres.length}</b><span>titres rares</span></div><div><b>${P.logiciels()}</b><span>logiciels</span></div></div>
        <div class="grid2"><div class="card"><h3>🥇 Records face aux employés</h3><table class="pro-tab"><tr><th>Épreuve</th><th>Toi</th><th>Meilleur employé</th><th></th></tr>${RECORDS.map(([id, nom, , u, sens, [e, val]]) => { const r = R[id]?.val, bat = r != null && (sens === 'max' ? r >= val : r <= val); return `<tr><td>${nom}</td><td><b>${r ?? '—'}</b> ${r != null ? u : ''}</td><td>${emp(e)} · ${val} ${u}</td><td>${bat ? '👑' : ''}</td></tr>`; }).join('')}</table></div>
          <div class="card"><h3>🎖️ Titres rares</h3>${titres.length ? `<div class="hf-titres">${titres.map(([k, t]) => `<button class="btn ${s.titre === k ? 'primary' : ''}" data-ti="${esc(k)}">${esc(t)}</button>`).join('')}</div><p class="hint">Clique pour porter un titre : il s'affiche à côté de ton grade.</p>` : '<p class="hint">Aucun titre rare… pour l\'instant. Voir <a href="#grades-secrets">les grades secrets</a>.</p>'}
            <h3>🎓 Certifications</h3><p>${Object.keys(s.certs).map(k => `<span class="tag">✅ ${esc(DOMS()[k]?.[0] || k)}</span>`).join(' ') || '<span class="hint">Aucune.</span>'}</p>
            <p><a href="#classement">Classement partagé →</a> · <a href="#records">Historique des records →</a> · <a href="#trophees">Salle des trophées →</a></p></div></div>`;
      H.$$('[data-ti]', v).forEach(b => b.onclick = () => { const s2 = ST(); s2.titre = s2.titre === b.dataset.ti ? '' : b.dataset.ti; SV(s2); H.views['hall-of-fame'].render(v); });
      H.journal?.earn('hall-of-fame');
    },
  });

  H.view('records', {
    title: 'Historique des records', icon: 'records', sub: 'Conserver les performances', zone: 'Progression',
    render(v) {
      suivreRecords(); const R = lire(KR, {});
      v.innerHTML = tete('records', '📈 Historique des records', 'Chaque fois que tu bats un record, le hangar le note avec la date. Voici l\'évolution de tes performances, épreuve par épreuve (vérifiée toutes les 30 secondes).') +
        `<div class="rc-grille">${RECORDS.map(([id, nom, , u, sens]) => { const r = R[id], h = r?.histo || []; if (!h.length) return `<div class="card rc"><h4>${nom}</h4><p class="hint">Pas encore de résultat.</p></div>`; const vals = h.map(x => x[1]), mn = Math.min(...vals), mx = Math.max(...vals), pts = h.map((x, i) => `${h.length === 1 ? 100 : i / (h.length - 1) * 200},${mx === mn ? 30 : 55 - (x[1] - mn) / (mx - mn) * 45}`).join(' '); return `<div class="card rc"><h4>${nom}</h4><b class="rc-val">${r.val} <small>${u}</small></b><svg viewBox="0 0 200 60"><polyline points="${pts}" fill="none" stroke="${C}" stroke-width="2.5"/>${h.map((x, i) => `<circle cx="${h.length === 1 ? 100 : i / (h.length - 1) * 200}" cy="${mx === mn ? 30 : 55 - (x[1] - mn) / (mx - mn) * 45}" r="3" fill="${C}"/>`).join('')}</svg><ul class="cm-fil">${h.slice(-4).reverse().map(x => `<li><small>${new Date(x[0]).toLocaleDateString('fr-FR')}</small> ${x[1]} ${u}</li>`).join('')}</ul><small class="hint">${sens === 'min' ? 'plus bas = mieux' : ''}</small></div>`; }).join('')}</div>`;
    },
  });

  H.view('grades-secrets', {
    title: 'Grades secrets', icon: 'grades-secrets', sub: 'Des titres rares', zone: 'Progression',
    render(v) {
      verifierSecrets(); const s = ST(), n = SECRETS.filter(x => s.titres[x[0]]).length;
      v.innerHTML = tete('grades-secrets', '🗝️ Grades secrets', 'En plus des grades officiels (de Stagiaire à Légende du hangar), il existe des titres que personne n\'annonce. Leurs conditions restent cachées : seule une énigme t\'aide à les deviner. Une fois obtenu, tu peux porter le titre depuis le Hall of Fame.') +
        `<div class="stats"><div class="stat"><b>${n}/${SECRETS.length}</b><span>grades secrets</span></div><div class="stat"><b>${esc(H.equipe?.grade?.().nom || '?')}</b><span>grade officiel</span></div></div>
        <div class="gs-grille">${SECRETS.map(([id, nom, enigme]) => { const t = s.titres[id]; return `<div class="gs ${t ? 'ok' : ''}"><span>${t ? nom.split(' ')[0] : '🔒'}</span><b>${t ? esc(nom.slice(nom.indexOf(' ') + 1)) : '???'}</b><p>« ${esc(enigme)} »</p>${t ? `<small>obtenu le ${new Date(t).toLocaleDateString('fr-FR')}</small>` : ''}</div>`; }).join('')}</div>`;
    },
  });

  H.view('mode-expert', {
    title: 'Mode expert', icon: 'mode-expert', sub: 'Des scénarios sans assistance', zone: 'Progression',
    render(v) {
      let cours = null;
      const draw = msg => {
        const s = ST();
        if (!P.expertDispo()) { v.innerHTML = tete('mode-expert', '🎯 Mode expert', 'Des scénarios sans indice, sans choix multiples et sans Atlas.') + `<div class="card"><p>🔒 Le mode expert se débloque au grade <b>Analyste</b> (tu es ${esc(H.equipe?.grade?.().nom || '?')}) ou avec la technologie « Mode expert » de l'<a href="#arbre-techno">arbre technologique</a>.</p></div>`; return; }
        if (cours) {
          const sc = EXPERT.find(x => x[0] === cours.id), el = Math.floor((Date.now() - cours.t0) / 1000);
          v.innerHTML = tete('mode-expert', `🎯 ${sc[1]}`, `${sc[3]} Atlas est indisponible pendant le scénario. Réponds en toutes lettres.`) + bulle(msg) + `<div class="card"><pre class="out">${esc(sc[4])}</pre>${sc[5].map(([q], i) => `<label class="pro-f"><span>${i + 1}. ${esc(q)}</span><input data-ans="${i}" value="${esc(cours.rep[i] || '')}" autocomplete="off" spellcheck="false"></label>`).join('')}<div class="row" style="gap:6px;margin-top:8px"><button class="btn primary" id="ex-ok">Valider mes réponses</button><button class="btn" id="ex-ab">Abandonner</button><span class="hint" id="ex-t" style="margin:0">⏱️ ${el} s</span></div></div>`;
          document.body.classList.add('mode-expert');
          H.$$('[data-ans]', v).forEach(i => i.oninput = () => { cours.rep[+i.dataset.ans] = i.value; });
          const t = setInterval(() => { const e = H.$('#ex-t', v); if (!e || !cours) return clearInterval(t); e.textContent = `⏱️ ${Math.floor((Date.now() - cours.t0) / 1000)} s`; }, 1000);
          H.$('#ex-ab', v).onclick = () => { cours = null; document.body.classList.remove('mode-expert'); draw(); };
          H.$('#ex-ok', v).onclick = () => {
            const bons = sc[5].map(([, A], i) => A.map(normR).includes(normR(cours.rep[i] || ''))), nb = bons.filter(Boolean).length, d = Math.round((Date.now() - cours.t0) / 1000), ok = nb === sc[5].length;
            const s2 = ST(), prev = s2.expert[sc[0]]; if (ok && (!prev?.ok || d < prev.temps)) s2.expert[sc[0]] = { ok: true, temps: d, t: Date.now() }; else if (!prev) s2.expert[sc[0]] = { ok: false, t: Date.now() };
            if (ok && !prev?.ok) gain(s2, 30, 'scénario expert'); SV(s2); clearInterval(t);
            if (ok) { cours = null; document.body.classList.remove('mode-expert'); H.journal?.log('defi', `Mode expert : « ${sc[1]} » réussi en ${d} s`); H.journal?.earn('expert'); verifierSecrets(); draw(['ok', `🎯 Sans faute en ${d} s !`]); }
            else draw(['faute', `${nb}/${sc[5].length} bonne(s) réponse(s). Les réponses fausses sont : ${bons.map((b, i) => b ? null : i + 1).filter(Boolean).join(', ')}. Aucun indice en mode expert : réessaie.`]);
          };
          return;
        }
        document.body.classList.remove('mode-expert');
        const L = EXPERT.filter(x => !x[2] || P.a('labo'));
        v.innerHTML = tete('mode-expert', '🎯 Mode expert', 'Des scénarios sans assistance : pas de choix multiples, pas d\'indice, pas d\'Atlas (il disparaît de l\'écran). Tu lis les données brutes et tu réponds en toutes lettres. Le chrono tourne ; ton meilleur temps entre au Hall of Fame.') + bulle(msg) +
          `<div class="ex-grille">${EXPERT.map(x => { const r = s.expert[x[0]], dispo = L.includes(x); return `<div class="card ex ${r?.ok ? 'ok' : ''}"><h3>${x[1]}</h3><p>${x[3]}</p><p class="hint">${x[5].length} questions · ${r?.ok ? `✅ meilleur temps ${r.temps} s` : r ? '❌ pas encore réussi' : 'jamais tenté'}</p>${dispo ? `<button class="btn primary" data-ex="${x[0]}">Commencer</button>` : '<small>🔒 Technologie « Laboratoire avancé »</small>'}</div>`; }).join('')}</div>`;
        H.$$('[data-ex]', v).forEach(b => b.onclick = () => { cours = { id: b.dataset.ex, t0: Date.now(), rep: {} }; draw(); });
      };
      draw();
    },
  });
  window.addEventListener('hashchange', () => { if (!/^#(mode-expert|certifications)/.test(location.hash)) document.body.classList.remove('mode-expert'); });
})();
