// Quartier général — Journal de bord : la mémoire des aventures du hangar
(() => {
  const KEY = 'h51-journal';
  const load = () => { try { return Object.assign({ events: [], entries: [], badges: {}, stats: {} }, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { return { events: [], entries: [], badges: {}, stats: {} }; } };
  const save = d => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch {} };
  const now = () => new Date().toLocaleString('fr-FR');

  // succès à débloquer
  const BADGES = [
    ['premier-pas', '🚪', 'Premier pas', 'Ouvrir une première salle'],
    ['explorateur', '🧭', 'Explorateur', 'Visiter toutes les salles du hangar'],
    ['archiviste', '📌', 'Archiviste', 'Épingler 5 résultats au journal'],
    ['chroniqueur', '✍️', 'Chroniqueur', 'Écrire 3 récits d\'aventure'],
    ['chimiste', '⚗️', 'Chimiste', 'Enchaîner 3 réactifs ou plus au labo'],
    ['oeil-de-lynx', '🔍', 'Œil de lynx', 'Extraire un message caché dans une image'],
    ['demineur', '💣', 'Démineur', 'Désamorcer une commande PowerShell et en sortir un IOC'],
    ['vigie', '🚨', 'Vigie du SOC', 'Repérer une alerte critique dans des journaux'],
    ['facteur', '✉️', 'Facteur méfiant', 'Démasquer un mail de phishing (score ≥ 50)'],
    ['chasseur', '🎯', 'Chasseur de menaces', 'Déclencher une règle YARA'],
    ['juge', '⚖️', 'Juge CVSS', 'Noter une faille critique (9.0 ou plus)'],
    ['passeport', '🛂', 'Douanier', 'Décoder un certificat X.509'],
    ['confident', '◉', 'Confident d\'Atlas', 'Poser 5 questions à Atlas'],
    ['radio', '📡', 'Oreille du réseau', 'Analyser une capture réseau'],
    ['mecanicien', '🐧', 'Mécanicien Linux', 'Auditer une configuration Linux'],
    ['nuage', '☁️', 'Gardien des nuages', 'Auditer une politique IAM ou du Terraform'],
    ['archeologue', '🧭', 'Archéologue', 'Reconstruire une chronologie d\'incident'],
    ['des', '🎲', 'Maître du hasard', 'Tester une source d\'aléa'],
    ['inventaire', '📦', 'Inventaire', 'Scanner des dépendances'],
    ['standard', '🔌', 'Standardiste', 'Auditer une API'],
    ['fantome', '👻', 'Fantôme', 'Mesurer l\'empreinte de son navigateur'],
    ['gestionnaire', '🚒', 'Gestionnaire de crise', 'Réussir un exercice de crise à 80 % ou plus'],
    ['eleve', '🎓', 'Bon élève', 'Obtenir 80 % ou plus à un quiz'],
    ['diplome', '📜', 'Diplômé', 'Terminer un parcours guidé'],
    ['detective', '🕵️', 'Détective', 'Résoudre une mission'],
    ['legende', '🌟', 'Légende du hangar', 'Résoudre toutes les missions'],
    ['livreur-quai', '📦', 'Facteur du hangar', 'Livrer tous les colis d\'une livraison'],
    ['vigilant', '🛡️', 'Vigilant', 'Repérer 3 colis piégés'],
    ['logisticien', '🚚', 'Logisticien', 'Distribuer des colis lors de 5 livraisons différentes'],
    ['sociable', '💬', 'Sociable', 'Laisser un message au Foyer'],
    ['guide', '🧭', 'Nouvelle recrue', 'Suivre la visite guidée du hangar jusqu\'au bout'],
    ['reparateur', '🔧', 'Réparateur', 'Réussir une réparation à l\'atelier réparation'],
    ['maitre-reparateur', '🏅', 'Maître réparateur', 'Réussir toutes les réparations sans aucune erreur'],
    ['atelier-rentable', '💶', 'Atelier rentable', 'Encaisser 500 € à l\'atelier réparation'],
    ['installe', '📲', 'Toujours sur moi', 'Installer le hangar comme une application'],
    ['vigile', '🚨', 'Vigile', 'Arrêter un intrus depuis le PC Sécurité'],
    ['sherlock', '🕵️', 'Sherlock', 'Résoudre une intrusion du premier coup'],
    ['chef-securite', '🛡️', 'Chef de la sécurité', 'Arrêter 5 intrus'],
    ['client', '🛍️', 'Premier achat', 'Acheter une décoration à la boutique'],
    ['collectionneur', '💎', 'Collectionneur', 'Acheter toutes les décorations de la boutique'],
    ['auditeur', '📻', 'Auditeur fidèle', 'Allumer Hangar FM'],
    ['cadeau', '🎁', 'Petit cadeau', 'Ouvrir une case du calendrier ou le cadeau du jour'],
    ['avent-complet', '🎄', 'Avent complet', 'Ouvrir les 24 cases du calendrier de l\'Avent'],
    ['firewall', '🧱', 'Mur de feu', 'Marquer 20 points à la borne Pare-feu'],
    ['photographe', '📸', 'Photographe', 'Envoyer une carte postale du hangar'],
    ['reflexe', '⚡', 'Bons réflexes', 'Bien réagir à un événement surprise du hangar'],
    ['vigilance-totale', '🧠', 'Vigilance totale', 'Vivre tous les événements surprises du hangar'],
    ['lampe-torche', '🔦', 'Dans le noir', 'Traverser le hall pendant une coupure de courant'],
    ['neo', '🟩', 'Neo', 'Trouver le code secret du hangar'],
    ['bonne-annee', '🥂', 'Bonne année !', 'Être dans le hangar à minuit le jour de l\'an'],
    ['quiz', '🧠', 'Candidat', 'Répondre à une question de la borne quiz'],
    ['quiz-parfait', '🏆', 'Sans faute', 'Faire 5/5 à la borne quiz en une journée'],
    ['assidu', '🔥', 'Assidu', 'Finir le quiz trois jours d\'affilée'],
    ['cableur', '🔌', 'Câbleur', 'Câbler un niveau de la baie de brassage'],
    ['vlan-master', '🧩', 'Maître des VLAN', 'Câbler les quatre niveaux de la baie de brassage'],
    ['attrape-drone', '🚁', 'Attrape-drone', 'Attraper un drone livreur au-dessus du hangar'],
    ['pilote', '🛸', 'Pilote de drone', 'Envoyer le drone de reconnaissance en exploration'],
    ['cartographe', '🗺️', 'Cartographe', 'Réunir les 3 fragments du plan du sous-sol secret'],
    ['explorateur-drone', '🛰️', 'Œil du ciel', 'Explorer toutes les salles avec le drone de reconnaissance'],
    ['fabricant', '🔨', 'Fabricant', 'Fabriquer un objet à l\'atelier de fabrication'],
    ['poste-complet', '🖥️', 'Poste de rêve', 'Fabriquer tous les objets du poste de travail'],
    ['cave-secrete', '🔓', 'Niveau -2', 'Entrer dans le sous-sol secret'],
    ['expert-secret', '🕶️', 'Agent de l\'ombre', 'Résoudre les quatre défis du sous-sol secret'],
    ['analyste-ti', '📡', 'Analyste CTI', 'Trouver un indicateur connu dans le flux de menaces'],
    ['chasseur-typo', '🏷️', 'Chasseur de faux domaines', 'Démasquer un domaine qui usurpe une marque'],
    ['malware-analyste', '🦠', 'Analyste malware', 'Analyser les quatre échantillons du laboratoire malware'],
    ['yara-maitre', '🎯', 'Maître YARA', 'Écrire une règle YARA sans faux positif ni faux négatif'],
    ['pcap-detective', '🦈', 'Détective réseau', 'Résoudre les trois enquêtes du laboratoire PCAP'],
    ['chronologiste', '🕒', 'Chronologiste', 'Construire une chronologie DFIR parfaite'],
    ['enqueteur-dfir', '🔬', 'Enquêteur DFIR', 'Trouver les six conclusions de l\'enquête DFIR'],
    ['rapport-dfir', '📝', 'Rapport rendu', 'Télécharger le rapport d\'incident du labo DFIR'],
    ['cloud-audit', '☁️', 'Auditeur cloud', 'Valider l\'audit du compte cloud Nimbus'],
    ['cloud-parfait', '🌤️', 'Ciel dégagé', 'Audit cloud parfait : tous les problèmes, aucun faux positif'],
    ['cloud-detect', '🔭', 'Œil sur CloudTrail', 'Reconstituer l\'attaque du compte cloud'],
    ['kerberos', '🎟️', 'Kerberos maîtrisé', 'Suivre les cinq étapes de Kerberos'],
    ['ad-audit', '🏛️', 'Auditeur AD', 'Valider l\'audit du domaine Active Directory'],
    ['ad-parfait', '👑', 'Gardien du domaine', 'Audit Active Directory parfait'],
    ['bunker-ouvert', '🔐', 'Sésame', 'Ouvrir la porte blindée du bunker avec le code secret'],
    ['plan-crise', '📋', 'Cellule de crise', 'Remettre dans l\'ordre le plan de réponse à incident'],
    ['coeur-stable', '💠', 'Noyau stable', 'Stabiliser le cœur informatique'],
    ['ingenieur-coeur', '⚛️', 'Ingénieur du cœur', 'Stabiliser le cœur informatique 5 heures différentes'],
    ['fouilleur', '🔦', 'Fouilleur', 'Examiner tous les objets du laboratoire abandonné'],
    ['echo-dechiffre', '🏺', 'Archéologue numérique', 'Déchiffrer echo.dat dans le laboratoire abandonné'],
    ['commandant', '🛰️', 'Au centre de tout', 'Entrer dans le centre de commandement'],
    ['technicien-maintenance', '🔧', 'Technicien de maintenance', 'Réussir une intervention de maintenance'],
    ['maintenance-pro', '🛠️', 'Pro de la maintenance', 'Réussir 10 interventions de maintenance'],
    ['speaker', '📢', 'Speaker', 'Diffuser une annonce à l\'interphone général'],
    ['oeil', '📹', 'Œil de lynx', 'Agrandir une caméra du mur de surveillance'],
    ['ascenseur', '🛗', 'Ascensoriste', 'Prendre l\'ascenseur du hangar'],
    ['grand-plongeon', '⏬', 'Grand plongeon', 'Descendre en ascenseur au niveau -2 ou -3'],
    ['electricien', '🛢️', 'Électricien', 'Démarrer et coupler le groupe électrogène'],
    ['disjoncteur', '💥', 'Plus de peur que de mal', 'Réarmer un disjoncteur après un délestage'],
    ['meteorologue', '🌦️', 'Météorologue', 'Changer le mode de la station météo'],
    ['console', '⌨️', 'Console', 'Taper une commande au terminal central'],
    ['sysadmin', '🧑‍💻', 'Administrateur système', 'Utiliser toutes les commandes du terminal central'],
    ['voix-atlas', '🎤', 'À voix haute', 'Parler à Atlas avec le micro'],
    ['multi-atlas', '🎭', 'Les visages d\'Atlas', 'Changer la personnalité d\'Atlas'],
    ['robot-r51', '🤖', 'Ami des robots', 'Demander son rapport au robot R-51'],
    ['collegue', '💬', 'Bon collègue', 'Discuter avec un employé du hangar'],
    ['premier-indice', '📩', 'Message plié', 'Trouver un message du personnage mystérieux ◐'],
    ['demasque', '◐', 'Démasqué !', 'Découvrir l\'identité du personnage mystérieux'],
    ['veille-atlas', '📡', 'Sous surveillance', 'Recevoir une alerte de surveillance d\'Atlas'],
    ['urgentiste', '🚨', 'Urgentiste', 'Réussir une mission urgente lancée par Atlas'],
    ['rapport-atlas', '🖨️', 'Rapport officiel', 'Générer le rapport PDF d\'Atlas'],
    ['eleve-atlas', '🎓', 'Élève d\'Atlas', 'Suivre un cours d\'Atlas'],
    ['diplome-atlas', '📜', 'Diplômé', 'Réussir un examen personnalisé d\'Atlas (6/8 ou plus)'],
    ['lecteur-archives', '📚', 'Rat de bibliothèque', 'Lire un dossier des archives historiques'],
    ['historien-cyber', '🏛️', 'Historien de la cyber', 'Lire tous les dossiers des archives historiques'],
    ['admin-serveurs', '🖥️', 'Admin serveurs', 'Agir sur un serveur du data center'],
    ['frigoriste', '❄️', 'Frigoriste', 'Régler la consigne du centre de refroidissement'],
    ['investisseur-hangar', '🏗️', 'Bâtisseur', 'Réaliser un investissement pour le hangar'],
    ['evaluateur-cvss', '🧮', 'Évaluateur', 'Calculer et garder un vecteur CVSS'],
    ['cvss-entraine', '🎯', 'Juste milieu', 'Réussir les 4 scénarios d\'entraînement CVSS'],
    ['patcheur', '🩹', 'Patcheur', 'Marquer une CVE comme corrigée'],
    ['redacteur-pentest', '📝', 'Rédacteur', 'Générer un rapport de pentest d\'au moins 3 constats'],
    ['cv-pret', '🧾', 'Candidat', 'Générer son CV cyber'],
    ['gardien-preuves', '🔖', 'Gardien des preuves', 'Enregistrer une preuve avec son empreinte'],
    ['continuite', '♻️', 'Continuité', 'Générer un PCA/PRA'],
    ['plan-sans-faille', '🏰', 'Plan sans faille', 'Un PCA/PRA sans aucun écart'],
    ['procedurier', '📋', 'Procédurier', 'Créer une procédure'],
    ['portfolio-pret', '💼', 'Vitrine', 'Télécharger son portfolio professionnel'],
    ['chasseur-yara', '🛡️', 'Chasseur YARA', 'Une règle YARA qui détecte sans faux positif'],
    ['cartographe-attack', '🗺️', 'Cartographe ATT&CK', 'Charger un groupe dans le MITRE Navigator'],
    ['couverture-totale', '🧱', 'Aucun angle mort', 'Couvrir toutes les techniques d\'une menace'],
    ['ingenieur-detection', '📡', 'Ingénieur détection', 'Une règle Sigma sans faux positif'],
    ['lecteur-logs', '📜', 'Liseur de journaux', 'Repérer une compromission dans des logs'],
    ['iso-27001', '📘', 'ISO 27001', 'Classer toutes les mesures de l\'annexe A'],
    ['nist-csf', '🧭', 'NIST CSF', 'Classer toutes les activités du NIST CSF 2.0'],
    ['dpo-junior', '🇪🇺', 'DPO junior', 'Quiz RGPD sans faute'],
    ['auditeur-maturite', '📈', 'Auditeur', 'Faire une auto-évaluation de maturité complète'],
    ['architecte-reseau', '🔗', 'Architecte réseau', 'Relier deux équipements sur un diagramme'],
    ['reseau-propre', '🧹', 'Réseau propre', 'Un diagramme sans problème à l\'audit'],
    ['coffre-fort', '🔐', 'Coffre-fort', 'Créer le coffre de mots de passe de démonstration'],
    ['hygiene-mdp', '🧼', 'Hygiène', 'Un coffre sans mot de passe faible ni réutilisé'],
    ['derive-config', '🔀', 'Dérive détectée', 'Repérer au moins 3 problèmes de configuration'],
    ['saison-hiver', '❄️', 'Hiver accompli', 'Réussir toutes les missions de l\'hiver'],
    ['saison-printemps', '🌸', 'Printemps accompli', 'Réussir toutes les missions du printemps'],
    ['saison-ete', '☀️', 'Été accompli', 'Réussir toutes les missions de l\'été'],
    ['saison-automne', '🍂', 'Automne accompli', 'Réussir toutes les missions de l\'automne'],
    ['evenement-saison', '📅', 'Fêtard', 'Réussir une mission d\'événement'],
    ['anniversaire-hangar', '🎂', 'Joyeux anniversaire', 'Fêter l\'anniversaire de ton arrivée au hangar'],
    ['os-demarre', '🖥️', 'Premier démarrage', 'Démarrer H51 OS'],
    ['os-valdorne', '🧾', 'Poste nettoyé', 'Réussir la mission du poste de la comptabilité dans H51 OS'],
    ['os-echo', '🌑', 'Projet ECHO', 'Réussir la mission des archives de 1989 dans H51 OS'],
    ['os-ombre', '🕳️', 'Page fantôme', 'Trouver la page cachée de l\'intranet'],
    ['os-logiciel-cache', '📦', 'Dénicheur', 'Installer un logiciel caché dans H51 OS'],
    ['os-scan', '🛰️', 'Cartographe', 'Scanner un VLAN depuis le terminal de H51 OS'],
    ['os-messagerie', '💬', 'Correspondant', 'Écrire à Atlas depuis la messagerie de H51 OS'],
    ['os-demineur', '💣', 'Démineur', 'Gagner une partie de démineur dans H51 OS'],
    ['endiguement', '🚧', 'Endiguement', 'Stopper la propagation d\'un ver sur le réseau'],
    ['portier-reseau', '🔦', 'Portier', 'Couper un scan venu du Wi-Fi invités'],
    ['chasseur-intrus', '❓', 'Chasseur d\'intrus', 'Isoler un appareil inconnu'],
    ['anti-ddos', '🌊', 'Brise-lames', 'Contenir un déni de service'],
    ['reseau-segmente', '🧩', 'Bien segmenté', 'Un pare-feu sans alerte d\'audit'],
    ['testeur-flux', '🚦', 'Testeur de flux', 'Tester un flux à travers le pare-feu'],
    ['amiral', '⚓', 'Amiral', 'Prendre toutes les bonnes décisions au commandement naval'],
    ['controleur-spatial', '🛰️', 'Contrôleur spatial', 'Gérer tous les incidents de la station satellite'],
    ['gardien-coffre', '🗄️', 'Gardien du coffre', 'Créer le coffre-fort numérique'],
    ['roboticien', '🤖', 'Roboticien', 'Réussir les 5 épreuves du laboratoire robotique'],
    ['analyste-rens', '🕵️', 'Analyste du renseignement', 'Relier une note à une entité déjà connue'],
    ['materiel-secours', '🧯', 'Tout est prêt', 'Vérifier tout le matériel de secours'],
    ['secouriste', '🚑', 'Secouriste', 'Réussir tous les exercices d\'urgence'],
    ['radar-atlas', '📡', 'Vigie', 'Ouvrir Atlas Radar'],
    ['oracle', '🔮', 'Oracle', 'Consulter les prédictions d\'Atlas Predict'],
    ['traducteur-atlas', '🌍', 'Traducteur', 'Traduire avec Atlas Translator'],
    ['commande-vocale', '🎙️', 'À la voix', 'Donner une commande à Atlas Voice Control'],
    ['memoire-atlas', '🧠', 'Mémorable', 'Confier un souvenir au Memory Core'],
    ['labo-ia', '🧪', 'Laborantin IA', 'Comparer un modèle Ollama dans Atlas Laboratory'],
    ['chef-agents', '🤝', 'Chef d\'équipe', 'Faire travailler les Atlas Agents ensemble'],
    ['autopilote', '🧭', 'Copilote', 'Valider une action ou un rapport d\'Atlas Autopilot'],
    ['decorateur', '🎨', 'Décorateur', 'Personnaliser le hangar dans l\'atelier'],
    ['climatologue', '🌦️', 'Climatologue', 'Consulter le journal météo'],
    ['crieur', '📌', 'Crieur public', 'Punaiser une annonce au tableau'],
    ['messager-interne', '💬', 'Bon collègue', 'Écrire à un employé par la messagerie interne'],
    ['organise', '📆', 'Organisé', 'Noter un rendez-vous dans le calendrier du hangar'],
    ['zen', '🫁', 'Zen', 'Se détendre dans la salle de détente'],
    ['photomaton', '📸', 'Clic-clac', 'Prendre une photo au photomaton'],
    ['livre-or', '📖', 'Signataire', 'Signer le livre d\'or'],
    ['facteur-h51', '📬', 'Bon destinataire', 'Recevoir une récompense au centre de courrier'],
    ['lecteur-gazette', '📰', 'Lecteur de la gazette', 'Lire la chronique du hangar'],
    ['defi-du-jour', '🎯', 'Défi relevé', 'Réussir un défi quotidien'],
    ['operation-hebdo', '🗓️', 'Opération accomplie', 'Terminer une opération hebdomadaire'],
    ['passe-10', '🎟️', 'Abonné', 'Atteindre le palier 10 du passe de saison'],
    ['passe-complet', '🎫', 'Passe complet', 'Atteindre le palier 30 du passe de saison'],
    ['chercheur', '🔬', 'Chercheur', 'Débloquer une technologie'],
    ['certifie', '🎓', 'Certifié', 'Obtenir une certification de compétence'],
    ['grand-certifie', '👨‍🎓', 'Grand certifié', 'Obtenir les 9 certifications'],
    ['collection-vue', '💾', 'Collectionneur en herbe', 'Ouvrir la collection de logiciels'],
    ['hall-of-fame', '🏛️', 'Au panthéon', 'Visiter le Hall of Fame'],
    ['recordman', '📈', 'Recordman', 'Battre un de ses records'],
    ['grade-secret', '🗝️', 'Initié', 'Obtenir un grade secret'],
    ['expert', '🎯', 'Expert', 'Réussir un scénario du mode expert sans faute'],
    ['effet-papillon', '🦋', 'Effet papillon', 'Déclencher une cascade dans le monde connecté'],
    ['monde-vu', '🌐', 'Cartographe du monde', 'Ouvrir la carte du monde connecté'],
    ['ecosysteme', '🧬', 'Naturaliste', 'Observer l\'écosystème autonome'],
    ['lacher-prise', '🤖', 'Lâcher-prise', 'Passer l\'écosystème en mode autonome'],
    ['voyageur', '🌀', 'Voyageur', 'Franchir un portail du multivers'],
    ['univers-stabilise', '🪐', 'Univers stabilisé', 'Traiter tous les incidents d\'un univers avec une santé d\'au moins 70'],
    ['gardien-multivers', '♾️', 'Gardien du multivers', 'Traiter tous les incidents des six univers'],
    ['consignateur', '🔒', 'Consignateur', 'Consigner un transformateur dans les règles'],
    ['bascule', '🔀', 'Aiguilleur', 'Basculer la sous-station sur l\'arrivée de secours après un défaut'],
    ['maitre-des-eaux', '💧', 'Maître des eaux', 'Valider une ronde avec une eau dans toutes les plages'],
    ['automate-protege', '🔐', 'Automate protégé', 'Fermer l\'accès distant permanent de l\'automate de dosage'],
    ['air-pur', '🌬️', 'Air pur', 'Garder toutes les zones sous 1 000 ppm de CO₂'],
    ['essai-groupe', '⚙️', 'Essai en charge', 'Réussir l\'essai mensuel du groupe électrogène'],
    ['recuperateur', '♻️', 'Récupérateur', 'Démonter un appareil proprement au centre de récupération'],
    ['ronde-tunnel', '🔦', 'Rondier', 'Trouver les quatre anomalies du tunnel technique'],
    ['pompier', '🧯', 'Pompier du hangar', 'Tester la détection incendie des cinq zones'],
    ['classes-feu', '🔥', 'Bon extincteur', 'Associer chaque classe de feu au bon moyen d\'extinction'],
    ['ascensoriste', '🛗', 'Ascensoriste', 'Dégager une personne bloquée selon la procédure'],
    ['qubit', '⚛️', 'Qubitologue', 'Réussir les quatre défis du simulateur de qubit'],
    ['bb84', '🔑', 'Gardien quantique', 'Détecter trois fois correctement un espion dans le protocole BB84'],
    ['ordonnanceur', '🗂️', 'Ordonnanceur', 'Répartir les tâches du supercalculateur en 10 h'],
    ['lithographe', '💡', 'Lithographe', 'Graver le motif du jour sans défaut'],
    ['implant', '🔬', 'Chasseur d’implants', 'Repérer un implant matériel au microscope'],
    ['pue', '🌍', 'Data center sobre', 'Faire passer le PUE sous 1,25'],
    ['bras-precis', '🦾', 'Main sûre', 'Suivre la trajectoire avec précision malgré au moins 100 ms de latence'],
    ['canal-signe', '🛡️', 'Canal signé', 'Rejeter toutes les commandes malveillantes du bras'],
    ['metallurgiste', '🧱', 'Métallurgiste', 'Identifier les six échantillons du jour'],
    ['adn', '🧬', 'Lecteur d’ADN', 'Décoder un message stocké dans l’ADN'],
    ['micro-reseau', '🔋', 'Micro-réseau', '60 % d’autonomie énergétique dans le budget'],
    ['astronome', '🔭', 'Astronome', 'Reconnaître les quatre constellations'],
    ['eer', '🖐️', 'Réglage biométrique', 'Trouver le point d’égal taux d’erreur'],
    ['vie-privee-bio', '🔏', 'Biométrie responsable', 'Répondre juste aux quatre questions sur la biométrie'],
    ['parc-badges', '🪪', 'Auditeur de badges', 'Révoquer les cinq badges à risque'],
    ['vigie-perimetre', '🚧', 'Vigie', 'Traiter une nuit d’alarmes périmétriques sans erreur'],
    ['portier-nac', '🔌', 'Portier réseau', 'Affecter les sept appareils au bon VLAN'],
    ['accueil-securite', '🛂', 'Accueil vigilant', 'Bien gérer les six visiteurs'],
    ['operateur-alarmes', '🚨', 'Opérateur d’alarmes', 'Traiter un service d’alarmes sans erreur'],
    ['main-courante', '📒', 'Main courante', 'Appliquer les quatre procédures d’incident physique'],
    ['confinement', '🧪', 'Confinement', 'Appliquer la procédure de saisie d’une machine suspecte'],
    ['integrite', '#️⃣', 'Intégrité', 'Repérer une copie altérée grâce à son hash'],
    ['controle-materiel', '🔎', 'Contrôle du matériel', 'Prendre six bonnes décisions sur le matériel entrant'],
    ['classificateur', '🏷️', 'Classificateur', 'Classer correctement huit documents'],
    ['sauvegarde-3211', '💾', '3-2-1-1', 'Mettre en place une sauvegarde 3-2-1 avec copie hors ligne'],
    ['hyperviseur', '🧊', 'Hyperviseur', 'Mettre esx2 en maintenance sans arrêter une VM'],
    ['haute-dispo', '♻️', 'Haute disponibilité', 'Survivre à la panne d’un hôte sans perdre de VM'],
    ['gpu', '🎮', 'Maître des GPU', 'Placer les six travaux sans dépasser la VRAM'],
    ['bandotheque', '📼', 'Bandothécaire', 'Retrouver la bande demandée dans le robot'],
    ['air-gap', '🏦', 'Air gap', 'Garder deux copies intactes face au rançongiciel'],
    ['rpo-rto', '⏱️', 'RPO et RTO', 'Tenir RPO ≤ 4 h et RTO ≤ 8 h'],
    ['replication', '🔁', 'Réplicateur', 'Choisir le bon mode de réplication pour chaque application'],
    ['auto-reparation', '📦', 'Auto-réparation', 'Voir l’orchestrateur remplacer un pod planté'],
    ['dockerfile', '🐳', 'Relecteur de Dockerfile', 'Repérer les quatre failles du Dockerfile'],
    ['firmware-sur', '🔐', 'Firmware sûr', 'Répondre juste aux questions de sécurité du firmware'],
    ['registres', '💡', 'Maître des registres', 'Afficher trois motifs de LED par opérations sur les bits'],
    ['semver', '🔢', 'Versions sémantiques', 'Répondre juste au quiz semver'],
    ['testeur', '🧪', 'Testeur', 'Trouver les quatre incompatibilités de la matrice'],
    ['compilateur', '⚙️', 'Compilateur', 'Remettre la chaîne de compilation dans l’ordre'],
    ['make', '🔨', 'Make minimal', 'Recompiler exactement les bons fichiers'],
    ['quorum', '🕸️', 'Quorum', 'Écrire avec deux serveurs sur cinq arrêtés'],
    ['partition', '✂️', 'Partition', 'Élire un chef du côté majoritaire d’une partition'],
    ['mobile-forensics', '📱', 'Enquêteur mobile', 'Identifier l’application espionne du téléphone'],
    ['purdue', '🏗️', 'Architecte industriel', 'Ranger les équipements selon le modèle de Purdue'],
    ['modbus', '📟', 'Veilleur Modbus', 'Détecter l’écriture Modbus illégitime'],
    ['pki', '🔐', 'Diagnostic PKI', 'Diagnostiquer les cinq certificats'],
    ['autorite', '📜', 'Autorité', 'Remettre l’émission d’un certificat dans l’ordre'],
    ['relecteur-code', '🧑‍💻', 'Relecteur de code', 'Trouver et nommer les cinq failles'],
    ['revue-acces', '🪪', 'Revue des accès', 'Mener une revue des accès sans erreur'],
    ['sbom', '🔗', 'Gardien du SBOM', 'Retirer les quatre dépendances dangereuses'],
    ['lockfile', '🔒', 'Lockfile', 'Bloquer un paquet altéré grâce à son empreinte'],
    ['terminal-maitre', '⌨️', 'Maître du terminal', 'Trouver les cinq drapeaux du Terminal Challenge'],
    ['casseur-code', '🔢', 'Perceur de coffre', 'Ouvrir le coffre à 4 chiffres'],
    ['cesar', '🏛️', 'Ave César', 'Décoder le message de César du jour'],
    ['evade', '🔓', 'Évadé', 'Sortir de l’escape room'],
    ['packet-defender', '👾', 'Packet Defender', 'Marquer 300 points à Packet Defender'],
    ['memoire-vive', '🧠', 'Mémoire vive', 'Démasquer les trois processus malveillants'],
    ['duel-gagne', '⚔️', 'Duelliste', 'Battre Atlas en duel'],
    ['duel-expert', '🤖', 'Plus fort qu’Atlas', 'Battre Atlas au niveau Expert'],
    ['globe-trotter', '✈️', 'Globe-trotter', 'Réussir des expéditions sur cinq sites'],
    ['tour-du-monde', '🌍', 'Tour du monde', 'Visiter les neuf sites partenaires'],
    ['polyvalent', '🌳', 'Polyvalent', 'Atteindre le palier Apprenti dans les six branches'],
    ['maitre-branche', '🌲', 'Maître d’une branche', 'Compléter une branche de l’arbre de compétences'],
    ['conservateur', '🏛️', 'Conservateur', 'Remplir cent vitrines du musée'],
    ['passage-secret', '🗝️', 'Curieux', 'Découvrir un passage secret'],
    ['passe-muraille', '🧱', 'Passe-muraille', 'Découvrir les six passages secrets'],
    ['archiviste-secret', '📓', 'Lecteur du carnet', 'Lire tout le carnet de la porte 42'],
    ['hangar-grandit', '📈', 'Le hangar grandit', 'Atteindre l’âge Expansion'],
    ['hangar-legende', '🌟', 'Hangar légendaire', 'Atteindre l’âge Légende'],
    ['jumeau', '🪞', 'Jumeau numérique', 'Essayer les trois scénarios du jumeau'],
    ['propagation', '🌍', 'Propagation', 'Savoir quelle bande porte de jour ou de nuit'],
    ['morse', '📻', 'Opérateur morse', 'Décoder le message morse du jour'],
    ['diffie-hellman', '🤝', 'Diffie-Hellman', 'Réaliser un échange de clés'],
    ['anti-mitm', '🕵️', 'Anti homme du milieu', 'Détecter correctement trois fois un homme du milieu'],
    ['orbites', '🌐', 'Trois orbites', 'Comparer les orbites LEO, MEO et GEO'],
    ['bilan-liaison', '🛰️', 'Bilan de liaison', 'Boucler une liaison GEO avec 3 dB de marge'],
    ['antenniste', '📡', 'Antenniste', 'Choisir la bonne antenne pour chaque mission'],
    ['alignement', '🧭', 'Alignement parfait', 'Pointer la Yagi vers le relais'],
    ['redacteur-antenne', '🎙️', 'Rédacteur en chef', 'Valider un flash info sans rumeur'],
    ['glossaire', '🔤', 'Glossaire cyber', 'Relier les huit termes à leur traduction'],
    ['faux-amis', '⚠️', 'Faux amis', 'Déjouer les quatre faux amis'],
    ['anti-fraude', '☎️', 'Anti-fraude', 'Bien gérer les quatre fraudes téléphoniques'],
    ['standardiste', '🔀', 'Standardiste', 'Acheminer un appel sans saturer le réseau'],
    ['chasseur-brouilleur', '📶', 'Chasseur de brouilleur', 'Repérer un brouilleur GPS'],
    ['spectre', '🌈', 'Lecteur de spectre', 'Identifier tous les signaux du jour'],
    ['crise-com', '📣', 'Communication de crise', 'Remettre la communication de crise dans l’ordre'],
    ['plan-pace', '🧩', 'Plan PACE', 'Construire le plan PACE'],
    ['dmarc', '📨', 'Gardien du courrier', 'Trier la file du serveur de mail sans erreur'],
    ['auditeur-libre', '🎓', 'Auditeur libre', 'Valider les quatre cours de l’amphithéâtre'],
    ['examen-reussi', '📝', 'Reçu avec mention', 'Obtenir au moins 14/20 à l’examen technique'],
    ['major', '🏆', 'Major de promo', 'Obtenir 20/20 à l’examen technique'],
    ['analyste-n1', '🧑‍💻', 'Analyste niveau 1', 'Trier les alertes d’entraînement sans erreur'],
    ['rssi', '🏢', 'RSSI', 'Passer une année sans attaque réussie à la simulation d’entreprise'],
    ['certifie-h51', '📜', 'Certifié H51', 'Obtenir une certification du hangar'],
    ['grand-diplome', '🎖️', 'Toutes les certifications', 'Obtenir les cinq certifications du hangar'],
    ['subnetting', '🌐', 'Calculateur de sous-réseaux', 'Réussir cinq calculs de sous-réseaux'],
    ['ports-connus', '🔌', 'Ports par cœur', 'Reconnaître huit ports'],
    ['chmod', '🐧', 'Maître du chmod', 'Réussir cinq exercices de droits Linux'],
    ['commandes-linux', '⌨️', 'Commandes Linux', 'Associer les huit commandes à leur rôle'],
    ['codeur', '💻', 'Codeur', 'Réussir quatre exercices de code'],
    ['conferencier', '🎤', 'Conférencier', 'Suivre trois conférences et en proposer une'],
    ['introspection', '📊', 'Introspection', 'S’auto-évaluer dans les six domaines'],
    ['inventoriste', '🗂️', 'Inventoriste', 'Auditer l’inventaire et repérer les appareils inconnus'],
    ['electronicien', '🔌', 'Électronicien', 'Réparer les trois cartes en panne'],
    ['magasinier-expert', '🗄️', 'Magasinier expert', 'Ranger six pièces selon leurs règles'],
    ['rapprochement', '🧾', 'Rapprochement à trois', 'Valider quatre factures sans erreur'],
    ['gestionnaire-prets', '🏪', 'Gestionnaire des prêts', 'Prêter quatre appareils bien préparés'],
    ['fabricant-pcb', '🏭', 'Fabricant de cartes', 'Remettre la fabrication d’une carte dans l’ordre'],
    ['logicien', '🔣', 'Logicien', 'Choisir les quatre bonnes portes logiques'],
    ['etalonneur', '🎯', 'Étalonneur', 'Étalonner les trois capteurs'],
    ['qualiticien', '🔍', 'Qualiticien', 'Inspecter un lot sans erreur'],
    ['chaine-possession', '🔒', 'Chaîne de possession', 'Bien gérer les transports sensibles'],
    ['tournee-optimale', '🛒', 'Tournée optimale', 'Faire la tournée la plus courte'],
    ['pre-vol', '✈️', 'Pré-vol', 'Remettre la check-list avant vol dans l’ordre'],
    ['mecano-drones', '🚁', 'Mécano des drones', 'Diagnostiquer les cinq drones sans erreur'],
    ['premier-fragment', '🧩', 'Premier fragment', 'Trouver un fragment dans une salle secrète'],
    ['huit-fragments', '🧩', 'Huit fragments', 'Réunir les huit fragments'],
    ['archiviste-interdit', '🗄️', 'Lecteur d’archives interdites', 'Déchiffrer le dossier caviardé'],
    ['perceur-chambre', '🔐', 'Perceur de chambre forte', 'Ouvrir la chambre forte expérimentale'],
    ['explorateur-ruines', '🔦', 'Explorateur de ruines', 'Fouiller tout le laboratoire abandonné'],
    ['speleologue', '🚇', 'Spéléologue', 'Sortir de la station souterraine'],
    ['deducteur', '🧪', 'Déducteur', 'Identifier le prototype disparu'],
    ['habilite', '🏛️', 'Habilité', 'Appliquer correctement Bell-LaPadula'],
    ['gardien-atlas0', '🧠', 'Gardien d’Atlas-0', 'Vérifier le confinement et résister à Atlas-0'],
    ['lecons-apprises', '🗃️', 'Leçons apprises', 'Retrouver pourquoi chaque projet a été annulé'],
    ['niveau-zero', '🛗', 'Niveau zéro', 'Déverrouiller l’ascenseur du niveau inaccessible'],
    ['origines', '⬜', 'Origines', 'Découvrir l’installation numéro 0'],
    ['habitue-cantine', '🍽️', 'Habitué de la cantine', 'Prendre trois repas au restaurant'],
    ['anti-skimmer', '💳', 'Anti-skimmer', 'Repérer les pièges du terminal de paiement'],
    ['borne-securisee', '🖥️', 'Borne sécurisée', 'Auditer la borne de commande connectée'],
    ['glouton', '🪙', 'Algorithme glouton', 'Trouver quand le glouton n’est pas optimal'],
    ['zen-hangar', '🌬️', 'Souffle', 'Faire trois minutes de respiration'],
    ['pomodoro', '🍅', 'Pomodoro', 'Terminer un pomodoro de 25 minutes'],
    ['ergonome', '🖥️', 'Ergonome', 'Juger l’ergonomie de quatre postes'],
    ['gestes-urgence', '📞', 'Numéros d’urgence', 'Connaître les cinq numéros d’urgence'],
    ['casiers', '🧥', 'Audit des casiers', 'Repérer les codes de casier faibles'],
    ['dix-mille-pas', '👟', 'Dix mille pas', 'Atteindre 10 000 pas dans la journée'],
    ['etirements', '🧘', 'Étirements', 'Terminer la routine d’étirements'],
    ['lecteur-rfc', '📜', 'Lecteur de RFC', 'Associer six RFC à leur protocole'],
    ['rat-de-bibli', '📚', 'Rat de bibliothèque', 'Emprunter trois livres'],
    ['bureau-propre', '🧹', 'Bureau propre', 'Trouver les quatre problèmes du bureau'],
    ['phrase-de-passe', '🌱', 'Phrase de passe', 'Tirer une phrase de passe de cinq mots ou plus'],
    ['planning-nuit', '🌙', 'Planning de nuit', 'Construire un planning d’astreinte valide'],
    ['holographe', '🔷', 'Holographe', 'Consulter les quatre calques de l’hologramme'],
    ['vision-augmentee', '🥽', 'Vision augmentée', 'Repérer les équipements à risque en réalité augmentée'],
    ['urbaniste-numerique', '🏙️', 'Urbaniste numérique', 'Rétablir tous les services de Néopolis'],
    ['gouvernance-ia', '🧠', 'Gouvernance de l’IA', 'Classer six systèmes d’IA selon leur risque'],
    ['jumeau-labo', '🧪', 'Modèle contre réalité', 'Repérer la divergence entre le jumeau et le capteur'],
    ['voyageur-temps', '⏳', 'Voyageur du temps', 'Reconstituer la chronologie de l’attaque'],
    ['arret-urgence', '🤖', 'Arrêt d’urgence', 'Arrêter le robot compromis à temps'],
    ['gardien-orbite', '🌍', 'Gardien de l’orbite', 'Traiter les alertes orbitales'],
    ['dresseur-neurones', '⚛️', 'Dresseur de neurones', 'Faire apprendre les trois jeux de données'],
    ['noyau-allume', '💠', 'Noyau allumé', 'Allumer le noyau central du hangar'],
    ['chef-de-hangar', '🛩️', 'Chef de hangar', 'Ranger les cinq appareils du hangar aéronautique'],
    ['assembleur-satellite', '🛰️', 'Assembleur de satellite', 'Concevoir et assembler un satellite conforme'],
    ['suiveur-orbital', '📡', 'Suiveur orbital', 'Planifier une liaison avec le premier satellite qui passe'],
    ['pilote-virtuel', '🕹️', 'Pilote virtuel', 'Tenir l’altitude 30 secondes au simulateur'],
    ['instruments-croises', '🧭', 'Instruments croisés', 'Déjouer les instruments qui mentent'],
    ['aiguilleur-ciel', '🗼', 'Aiguilleur du ciel', 'Détecter et résoudre un conflit sur le radar'],
    ['lecteur-metar', '🌦️', 'Lecteur de METAR', 'Décoder un bulletin météo aéronautique'],
    ['motoriste', '🔥', 'Motoriste', 'Choisir la bonne motorisation pour changer d’orbite'],
    ['navigateur-vor', '🧭', 'Navigateur VOR', 'Trouver trois positions grâce aux balises VOR'],
    ['cartographe-orbital', '🗺️', 'Cartographe orbital', 'Couvrir six zones en deux passages'],
    ['directeur-de-vol', '🎛️', 'Directeur de vol', 'Reporter un lancement à bon escient'],
    ['stratege', '♟️', 'Stratège', 'Trouver le chemin critique de l’opération Bouclier'],
    ['chef-de-crise', '🪖', 'Chef de crise', 'Mener la cellule de crise sans une erreur'],
    ['analyste-renseignement', '🕵️', 'Analyste du renseignement', 'Évaluer cinq rapports selon leur fiabilité'],
    ['tacticien', '🗺️', 'Tacticien', 'Contrôler tous les chemins d’attaque avec deux pions'],
    ['coordinateur', '🤝', 'Coordinateur', 'Répartir cinq missions entre les équipes'],
    ['pc-deploye', '🚐', 'PC déployé', 'Sécuriser le poste de commandement mobile'],
    ['preparateur', '🎒', 'Préparateur de mission', 'Préparer un test d’intrusion dans l’ordre'],
    ['gestionnaire-ressources', '💰', 'Gestionnaire', 'Ramener le risque à 30 dans le budget'],
    ['debriefeur', '🗣️', 'Retour d’expérience', 'Trier faits, causes et actions sans chercher de coupable'],
    ['diplomate-cyber', '🕊️', 'Diplomate cyber', 'Désamorcer une crise entre pays fictifs'],
    ['maitre-plasma', '⚛️', 'Maître du plasma', 'Tenir la fusion 20 secondes'],
    ['reacteur-protege', '🔐', 'Réacteur protégé', 'Refuser les ordres non sûrs envoyés au réacteur'],
    ['neuroscientifique', '🧠', 'Neuroscientifique d’Atlas', 'Remettre dans l’ordre le fonctionnement d’Atlas'],
    ['cablier', '🌊', 'Câblier', 'Rerouter le trafic sous l’océan au plus rapide'],
    ['gestionnaire-orbital', '🛰️', 'Gestionnaire orbital', 'Télécharger le maximum de données de la constellation'],
    ['cryogeniste', '❄️', 'Cryogéniste', 'Repérer le capteur suspect et sauver les prototypes'],
    ['chef-de-gare', '🚇', 'Chef de gare', 'Servir trois voyageurs par le plus court chemin'],
    ['oeil-atlas', '👁️', 'L’œil d’Atlas', 'Trier les détections d’Atlas Vision'],
    ['batisseur-atlas', '📐', 'Bâtisseur', 'Faire construire trois types d’installations par Atlas'],
    ['programmateur', '🎬', 'Programmateur', 'Publier un programme sans conflit'],
    ['sentinelle-atlas', '🛡️', 'Sentinelle', 'Trier les anomalies d’accès'],
    ['archiviste-atlas', '📜', 'Archiviste', 'Lire toute l’histoire du hangar'],
    ['ame-atlas', '🎭', 'Âme d’Atlas', 'Régler la personnalité d’Atlas'],
    ['plan-urgence', '🚨', 'Plan d’urgence', 'Réussir deux exercices d’urgence'],
    ['createur-mondes', '🌍', 'Créateur de mondes', 'Garder trois mondes générés'],
    ['compagnon', '🤝', 'Compagnon de route', 'Choisir comment Atlas t’accompagne'],
    ['chasseur-secrets', '◈', 'Chasseur de symboles', 'Trouver les cinq symboles d’Atlas du jour'],
    ['crypte-atlas', '🕯️', 'La Crypte', 'Entrer dans la Crypte d’Atlas'],
    ['holomanipulateur', '🌀', 'Holomanipulateur', 'Orienter trois hologrammes comme leur modèle'],
    ['explorateur-vr', '🥽', 'Explorateur VR', 'Passer cinq portes du simulateur VR'],
    ['astronome-h51', '🔭', 'Astronome', 'Trouver trois étoiles dans le ciel de Paris'],
    ['commandant-table', '🕹️', 'Aux commandes', 'Appliquer les deux configurations de la table'],
    ['conservateur-futur', '🏛️', 'Conservateur', 'Examiner toutes les vitrines du musée du futur'],
    ['etage-secret', '🛗', 'Étages secrets', 'Trouver les trois étages de l’ascenseur mystérieux'],
    ['conservateur-malware', '🦠', 'Conservateur du Malware Museum', 'Classer les huit malwares historiques'],
    ['enqueteur-disque', '💽', 'Enquêteur numérique', 'Boucler l’enquête sur le disque saisi'],
    ['chef-soc', '🖥️', 'Analyste de garde', 'Traiter 8 alertes en temps réel'],
    ['observateur-reseau', '🌐', 'Observateur réseau', 'Repérer trois comportements suspects dans les flux'],
    ['mineur-bloc', '⛓️', 'Mineur de blocs', 'Re-miner une chaîne modifiée'],
    ['garde-ia', '🤖', 'Garde de l’IA', 'Identifier cinq attaques contre l’IA'],
    ['auditeur-cloud', '☁️', 'Auditeur cloud', 'Auditer l’infrastructure de Nimbus Corp'],
    ['gardien-identite', '🪪', 'Gardien des identités', 'Classer les méthodes de connexion'],
    ['inspecteur-colis', '☢️', 'Inspecteur des colis', 'Démasquer 5 colis piégés après pesée ou rayons X'],
    ['enqueteur', '🕵️', 'Enquêteur', 'Résoudre une affaire de la Detective Room'],
    ['grand-detective', '🔎', 'Grand détective', 'Résoudre les trois affaires'],
    ['escape-sector', '🔐', 'Évadé', 'Sortir des trois secteurs de l\'Escape Sector'],
    ['urbaniste', '🏙️', 'Urbaniste', 'Faire grandir City Simulator au-delà de 1 000 habitants'],
    ['observateur-temps', '🔭', 'Observateur du temps', 'Observer les six époques du Time Observatory'],
    ['maire-cyber-city', '🌆', 'Maire de Cyber City', 'Faire vivre 200 habitants à Cyber City'],
    ['ville-resiliente', '🛡️', 'Ville résiliente', 'Protéger au maximum toutes les infrastructures critiques'],
    ['bunker-alpha', '🛡️', 'Chef du Bunker Alpha', 'Entrer dans le bunker et le rendre autonome'],
    ['world-control', '🌍', 'Contrôleur planétaire', 'Traiter 5 alertes depuis World Control'],
    ['constructeur-robots', '🤖', 'Constructeur de robots', 'Assembler un robot'],
    ['flotte-robots', '🦾', 'Flotte de robots', 'Remplir le garage de 6 robots'],
    ['missions-robots', '🏅', 'Robots polyvalents', 'Réussir les 5 missions de robots'],
    ['oceanographe', '🐙', 'Océanographe', 'Faire 8 observations au fond de l\'océan'],
    ['abysses', '🕳️', 'Abysses', 'Descendre sous les 5 800 m'],
    ['directeur-spaceport', '🚀', 'Directeur de vol du Spaceport', 'Diriger un lancement depuis Spaceport 51'],
    ['journal-fondateur', '📔', 'Lecteur du fondateur', 'Lire les douze pages du journal d\'Aurèle'],
    ['serveur-fantome', '👻', 'Chasseur de fantôme', 'Isoler le serveur inconnu qui parle à Atlas'],
    ['premiere-rencontre', '🕴️', 'Première rencontre', 'Croiser le visiteur zéro'],
    ['visiteur-zero', '🌂', 'Visiteur démasqué', 'Découvrir qui est le visiteur zéro'],
    ['maitre-du-temps', '⏩', 'Maître du temps', 'Accélérer le cycle jour/nuit'],
    ['premier-chantier', '🏗️', 'Premier chantier', 'Financer un chantier dans l\'économie interne'],
    ['tour-atlas', '🗼', 'Tour Atlas', 'Construire la tour Atlas illuminée'],
    ['architecte', '📐', 'Architecte', 'Faire passer le hangar au stade « Base active »'],
    ['cineaste', '🎬', 'Cinéaste', 'Regarder une séquence du journal cinématique'],
    ['bande-annonce', '🎞️', 'Bande-annonce', 'Regarder la bande-annonce de ton aventure'],
    ['fonds-secret', '🗂️', 'Archiviste du fonds secret', 'Ouvrir les neuf dossiers du fonds secret'],
    ['genesis', '🧬', 'Projet Genesis', 'Retrouver les origines d\'Atlas'],
    ['secteur-13', '🚧', 'Secteur 13', 'Trouver le secteur absent des plans'],
    ['omega', 'Ω', 'Chambre Omega', 'Ouvrir la dernière porte du hangar'],
    ['accro-cafe', '☕', 'Accro au café', 'Prendre 10 cafés au Foyer'],
    ['magasinier', '🚚', 'Magasinier', 'Commander des pièces à l\'entrepôt'],
    ['moindre-privilege', '🗝️', 'Moindre privilège', 'Corriger tous les droits excessifs du centre des accès'],
    ['accueil-visiteur', '🧑‍💼', 'Accueil', 'Créer un badge visiteur'],
    ['rh', '👔', 'Ressources humaines', 'Modifier l\'organisation du personnel'],
    ['planificateur', '📋', 'Planificateur', 'Planifier une opération'],
    ['chef-projet', '📈', 'Chef de projet', 'Terminer une tâche de projet'],
    ['gestionnaire-incidents', '🎫', 'Gestionnaire d\'incidents', 'Clore un incident'],
    ['briefing', '📢', 'Au rapport', 'Prendre connaissance du briefing du jour'],
    ['mot-trouve', '🔤', 'Bon mot', 'Trouver le mot du jour'],
    ['devin', '🔮', 'Devin', 'Trouver le mot du jour en 2 essais ou moins'],
    ['lexique', '📖', 'Lexique vivant', 'Trouver le mot du jour trois jours d\'affilée'],
    ['trieur', '♻️', 'Trieur', 'Trier une palette au point de collecte DEEE'],
    ['zero-fuite', '🔒', 'Zéro fuite', 'Trier une palette entière sans aucune erreur'],
    ['lettre-ouverte', '✉️', 'Courrier reçu', 'Ouvrir une lettre de la boîte aux lettres'],
    ['correspondant', '🗂️', 'Correspondant', 'Lire 7 lettres de la boîte aux lettres'],
    ['mystere', '🎲', 'Curieux', 'Ouvrir une caisse mystère à la boutique'],
    ['chanceux', '🛸', 'Main en or', 'Trouver une figurine légendaire dans une caisse mystère'],
    ['vitrine-pleine', '🏆', 'Vitrine pleine', 'Réunir les 12 figurines des caisses mystère'],
    ['investisseur', '📈', 'Investisseur', 'Installer une amélioration de la boutique'],
    ['epargnant', '🐷', 'Épargnant', 'Toucher les intérêts de la tirelire'],
    ['fan', '👍', 'Fan du Foyer', 'Réagir à un message du Foyer'],
    ['celebre', '🏆', 'Au tableau d\'honneur', 'Publier son score au classement'],
    ['jardinier', '🌱', 'Jardinier', 'Récolter une plante de la serre'],
    ['main-verte', '🌻', 'Main verte', 'Faire 10 récoltes à la serre'],
    ['decodeur', '📜', 'Décodeur', 'Décoder une capsule du pneumatique'],
    ['polyglotte', '🔣', 'Polyglotte du code', 'Décoder les huit types de codes du pneumatique'],
    ['ramoneur', '🧑‍🔧', 'Ramoneur', 'Traverser les conduits d\'aération'],
    ['furtif', '🥷', 'Furtif', 'Traverser les conduits en moins d\'une minute'],
    ['bricoleur', '🪛', 'Bricoleur', 'Réussir un montage à l\'atelier'],
    ['maker', '🖨️', 'Maker', 'Réussir les trois montages de l\'atelier'],
    ['vip', '🚪', 'Accès direction', 'Entrer dans le bureau du directeur'],
    ['cle-directeur', '🗝️', 'Clé du directeur', 'Ouvrir le coffre du directeur'],
    ['noctambule', '🦉', 'Noctambule', 'Assister à 3 événements de nuit au hangar'],
    ['ami-chat', '🐈‍⬛', 'Ami des chats', 'Caresser le chat noir du hangar'],
    ['livraison-nuit', '🌙', 'Livraison de minuit', 'Ouvrir une livraison spéciale de nuit'],
    ['quete', '🎯', 'Aventurier', 'Accomplir une quête de la semaine'],
    ['hebdo', '🗓️', 'Semaine parfaite', 'Accomplir les trois quêtes d\'une même semaine'],
    ['identifie', '🪪', 'Identifié', 'Mettre ton nom sur ton badge d\'employé'],
    ['speleo', '🔦', 'Spéléologue', 'Descendre au sous-sol'],
    ['depanneur', '🛠️', 'Dépanneur', 'Réparer une panne au sous-sol'],
    ['ingenieur', '⚡', 'Ingénieur d\'astreinte', 'Réparer les trois types de pannes du sous-sol'],
    ['grimpeur', '🪜', 'Grimpeur', 'Monter sur le toit du hangar'],
    ['visiteur', '🗺️', 'Tour des annexes', 'Visiter le toit, le garage et la cafétéria'],
    ['mecano', '🔧', 'Mécano', 'Faire l\'entretien de tous les véhicules'],
    ['cafeine', '☕', 'Caféiné', 'Boire 10 cafés à la cafétéria'],
    ['arcade', '🕹️', 'Roi de l\'arcade', 'Marquer 15 points à Hameçon Express'],
  ];
  // règles : libellé du résultat → succès
  const RULES = [
    [(l, t) => /^Chaîne de réactifs/.test(l) && (l.match(/→/g) || []).length >= 2, 'chimiste'],
    [(l, t) => /^Extraction LSB/.test(l) && /^Message :/.test(t), 'oeil-de-lynx'],
    [(l, t) => /^Décodage PowerShell/.test(l) && /IOC : \S/.test(t), 'demineur'],
    [(l, t) => /^Analyse SOC/.test(l) && /\[critique\]/.test(t), 'vigie'],
    [(l, t) => /^Analyse de mail \((\d+)/.test(l) && +l.match(/\((\d+)/)[1] >= 50, 'facteur'],
    [(l, t) => /^Scan YARA/.test(l) && /DÉTECTÉ/.test(t), 'chasseur'],
    [(l, t) => /^Score CVSS (\d+(\.\d)?)/.test(l) && parseFloat(l.match(/CVSS ([\d.]+)/)[1]) >= 9, 'juge'],
    [(l, t) => /^Certificat /.test(l), 'passeport'],
    [(l, t) => /^Capture réseau/.test(l), 'radio'],
    [(l, t) => /^Audit Linux/.test(l), 'mecanicien'],
    [(l, t) => /^Audit (de politique IAM|Terraform)/.test(l), 'nuage'],
    [(l, t) => /^Chronologie forensic/.test(l) && /suspects/.test(t), 'archeologue'],
    [(l, t) => /^Test d'aléa/.test(l), 'des'],
    [(l, t) => /^Scan de dépendances/.test(l), 'inventaire'],
    [(l, t) => /^Audit API/.test(l), 'standard'],
    [(l, t) => /^Empreinte du navigateur/.test(l), 'fantome'],
  ];

  const J = {
    data: load(),
    persist() { save(this.data); this.onchange?.(); },
    log(type, text) {
      const room = H.rooms[H.current];
      this.data.events.unshift({ t: Date.now(), at: now(), type, room: room ? room.name : (H.views[H.current]?.title || 'Hall'), text });
      this.data.events = this.data.events.slice(0, 600); this.persist();
    },
    count(k, n = 1) { this.data.stats[k] = (this.data.stats[k] || 0) + n; this.persist(); return this.data.stats[k]; },
    earn(id) {
      if (this.data.badges[id]) return;
      const b = BADGES.find(x => x[0] === id); if (!b) return;
      this.data.badges[id] = now(); this.log('badge', `Succès débloqué : ${b[1]} ${b[2]}`);
      toast(`${b[1]} Succès débloqué : <b>${b[2]}</b><br><span class="hint" style="margin:0">${b[3]}</span>`);
    },
    visit(id) {
      const v = new Set(this.data.stats.visited || []); const fresh = !v.has(id); v.add(id);
      this.data.stats.visited = [...v]; this.log('visite', `Entrée dans : ${H.rooms[id].name}`);
      if (fresh) this.earn('premier-pas');
      if (Object.keys(H.rooms).every(r => v.has(r))) this.earn('explorateur');
    },
    onResult(label, text) {
      RULES.forEach(([f, id]) => { try { if (f(label, text)) this.earn(id); } catch {} });
      // on ne journalise qu'une fois par libellé et par minute, pour ne pas noyer le journal
      const last = this.data.events.find(e => e.type === 'résultat');
      if (!last || last.text !== label || Date.now() - last.t > 60000) this.log('résultat', label);
    },
    addEntry(title, body, tags) {
      this.data.entries.unshift({ id: Date.now(), at: now(), title, body, tags });
      this.log('récit', 'Nouveau récit : ' + title);
      if (this.data.entries.length >= 3) this.earn('chroniqueur');
      this.persist();
    },
    BADGES,
  };
  H.journal = J;
  // reprise des visites enregistrées par les versions précédentes
  try { const old = JSON.parse(localStorage.getItem('h51-visites') || '[]'); if (old.length) { J.data.stats.visited = [...new Set([...(J.data.stats.visited || []), ...old])]; save(J.data); } } catch {}
  // anciennes données du carnet : conservées telles quelles (clé h51-carnet)
  const pinCount = () => H.notebook.list().length;
  const _add = H.notebook.add.bind(H.notebook);
  H.notebook.add = (...a) => { const ok = _add(...a); if (ok && pinCount() >= 5) J.earn('archiviste'); return ok; };

  function toast(html) {
    let box = document.getElementById('toasts');
    if (!box) { box = document.createElement('div'); box.id = 'toasts'; box.setAttribute('aria-live', 'polite'); document.body.appendChild(box); }
    const t = document.createElement('div'); t.className = 'toast'; t.innerHTML = html; box.appendChild(t);
    setTimeout(() => t.classList.add('out'), 4200); setTimeout(() => t.remove(), 4800);
  }
  H.toast = toast;

  const TYPE_ICON = { territoire: '🌍', vivant: '🌐', immersion: '🥽', mega: '🌌', strat: '🎖️', aero: '✈️', futur: '🚀', confort: '🛋️', mystere: '🕯️', logistique: '📦', formation: '🎓', communication: '📡', labo: '🧬', jeu: '🕹️', exploration: '🗺️', informatique: '🖥️', science: '🔬', 'securite-site': '🛡️', technique: '🏭', monde: '🌐', ecosysteme: '🧬', multivers: '🌀', defi: '🎯', vie: '🏡', installation: '🛰️', pro: '💼', reseau: '📶', h51os: '🖥️', saison: '🍂', visite: '🚪', résultat: '🔬', pin: '📌', badge: '🏅', récit: '✍️', atlas: '◉', mission: '🗺️', régie: '🎛️', annonce: '📢', quai: '📦', foyer: '💬', garage: '🔧', arcade: '🕹️', panne: '⚡', quete: '🎯', cafe: '☕', atelier: '🪛', directeur: '🗝️', nuit: '🌙', reparation: '🔧', securite: '🚨', boutique: '🛍️', cadeau: '🎁', evenement: '⚡', pneumatique: '📜', conduits: '🧑‍🔧', serre: '🌱', quiz: '🧠', brassage: '🔌', drone: '🚁', motdujour: '🔤', recyclage: '♻️', courrier: '✉️', reco: '🛸', fabrication: '🔨', secret: '🕶️', ti: '📡', malware: '🦠', pcaplab: '🦈', dfir: '🔬', cloud: '☁️', ad: '🏛️', bunker: '🔐', coeur: '💠', abandonne: '🕸️', maintenance: '🔧', ascenseur: '🛗', electricite: '⚡', inconnu: '◐', histoire: '📚', infra: '🖥️', finances: '💶', entrepot: '📦', acces: '🪪', personnel: '👔', planif: '📋', projets: '📈', incident: '🚨', briefing: '📢' };
  J.TYPE_ICON = TYPE_ICON;

  function markdown() {
    const d = J.data;
    return `# Journal de bord — Hangar 51\n\n## Récits\n\n` + (d.entries.map(e => `### ${e.title}\n*${e.at}${e.tags ? ' · ' + e.tags : ''}*\n\n${e.body}\n`).join('\n') || '_Aucun récit._\n') +
      `\n## Succès (${Object.keys(d.badges).length}/${BADGES.length})\n\n` + BADGES.filter(b => d.badges[b[0]]).map(b => `- ${b[1]} **${b[2]}** — ${b[3]} (${d.badges[b[0]]})`).join('\n') +
      `\n\n## Chronologie\n\n` + d.events.slice(0, 200).map(e => `- ${e.at} · ${e.room} · ${e.text}`).join('\n') + '\n\n' + H.notebook.markdown().replace(/^# Carnet de bord — Hangar 51/, '## Résultats épinglés');
  }

  H.view('journal', {
    title: 'Journal de bord', icon: 'journal', sub: 'Récits, chronologie, résultats épinglés, succès',
    render(v) {
      const d = J.data, nb = H.notebook.list().length;
      const visited = (d.stats.visited || []).length, total = Object.keys(H.rooms).length;
      v.innerHTML = `<div class="room-head"><div><div class="stencil">Quartier général</div><h1>Journal de bord</h1>
        <p>La mémoire du hangar : tes récits d'aventure, tout ce qui s'est passé salle après salle, les résultats que tu as gardés et les succès débloqués. Tout reste dans ce navigateur ; exporte-le pour le garder ailleurs.</p></div>
        <div class="row"><button class="btn primary" id="jr-dl">Exporter en Markdown</button><button class="btn" id="jr-copy">Copier</button></div></div>
        <div class="stats"><div class="stat"><b>${visited}/${total}</b><span>salles visitées</span></div><div class="stat"><b>${d.entries.length}</b><span>récits</span></div><div class="stat"><b>${nb}</b><span>résultats épinglés</span></div>
        <div class="stat ok"><b>${Object.keys(d.badges).length}/${BADGES.length}</b><span>succès</span></div><div class="stat"><b>${d.events.length}</b><span>événements</span></div><div class="stat"><b>${d.stats.atlas || 0}</b><span>questions à Atlas</span></div></div>
        <div id="jr-tabs"></div>`;
      H.$('#jr-copy', v).onclick = e => { H.copy(markdown()); e.target.textContent = '✓ Copié'; };
      H.$('#jr-dl', v).onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([markdown()], { type: 'text/markdown' })); a.download = 'journal-hangar51.md'; document.body.appendChild(a); a.click(); a.remove(); };
      H.tabs(H.$('#jr-tabs', v), [
        { id: 'recits', label: 'Récits d\'aventure', render(b) {
          b.innerHTML = `<div class="card"><h3>Raconter une aventure</h3><div class="row"><input id="jr-t" style="flex:1" placeholder="Titre : « Nuit agitée au Centre SOC »"><input id="jr-tags" style="width:220px" placeholder="Étiquettes : soc, phishing…"></div>
            <textarea id="jr-b" style="font-family:var(--sans);min-height:110px" placeholder="Ce que tu cherchais, ce que tu as trouvé, les impasses, ce que tu retiens…"></textarea>
            <div class="row" style="margin-top:8px"><button class="btn primary" id="jr-add">Ajouter au journal</button><button class="btn" id="jr-draft" title="Pré-remplir avec ce qui s'est passé depuis le dernier récit">✨ Brouillon depuis la chronologie</button></div></div><div id="jr-list"></div>`;
          const list = () => {
            H.$('#jr-list', b).innerHTML = d.entries.map(e => `<div class="card entry"><div class="row" style="justify-content:space-between"><div><h3 style="margin:0">${H.esc(e.title)}</h3><div class="hint" style="margin:0">${H.esc(e.at)}${e.tags ? ' · ' + e.tags.split(',').map(t => `<span class="tag ok">${H.esc(t.trim())}</span>`).join(' ') : ''}</div></div><button class="icon-btn" data-del="${e.id}" title="Supprimer">✕</button></div><p style="white-space:pre-wrap;margin:10px 0 0">${H.esc(e.body)}</p></div>`).join('') || '<p class="hint">Pas encore de récit. Le premier est le plus dur !</p>';
            H.$$('[data-del]', b).forEach(x => x.onclick = () => { d.entries = d.entries.filter(e => e.id !== +x.dataset.del); J.persist(); list(); });
          };
          H.$('#jr-add', b).onclick = () => {
            const t = H.$('#jr-t', b).value.trim(), body = H.$('#jr-b', b).value.trim(); if (!t || !body) { H.toast('Il faut un titre et un texte.'); return; }
            J.addEntry(t, body, H.$('#jr-tags', b).value.trim()); H.$('#jr-t', b).value = H.$('#jr-b', b).value = H.$('#jr-tags', b).value = ''; list();
          };
          H.$('#jr-draft', b).onclick = () => {
            const since = d.entries[0]?.id || 0, ev = d.events.filter(e => e.t > since && e.type !== 'visite').reverse();
            const rooms = [...new Set(d.events.filter(e => e.t > since && e.type === 'visite').map(e => e.text.replace('Entrée dans : ', '')))];
            H.$('#jr-b', b).value = (rooms.length ? `Salles parcourues : ${rooms.join(', ')}.\n\n` : '') + (ev.map(e => `- ${e.at.slice(-8, -3)} ${e.text}`).join('\n') || 'Rien de nouveau depuis le dernier récit.') + '\n\nCe que j\'en retiens : ';
            if (!H.$('#jr-t', b).value) H.$('#jr-t', b).value = 'Session du ' + new Date().toLocaleDateString('fr-FR');
          };
          list();
        }},
        { id: 'chrono', label: 'Chronologie', render(b) {
          const types = [...new Set(d.events.map(e => e.type))];
          b.innerHTML = `<div class="card"><div class="row"><span class="hint" style="margin:0">Filtrer</span><div class="seg" id="jr-f"><button class="on" data-f="">Tout</button>${types.map(t => `<button data-f="${t}">${TYPE_ICON[t] || '•'} ${t}</button>`).join('')}</div></div><div id="jr-tl" class="timeline"></div></div>`;
          let f = '';
          const draw = () => {
            let day = '';
            H.$('#jr-tl', b).innerHTML = d.events.filter(e => !f || e.type === f).slice(0, 300).map(e => {
              const dd = e.at.split(' ')[0], head = dd !== day ? `<div class="tl-day">${dd}</div>` : ''; day = dd;
              return head + `<div class="tl-row"><span class="tl-ic">${TYPE_ICON[e.type] || '•'}</span><span class="mono hint" style="margin:0">${H.esc(e.at.split(' ')[1]?.slice(0, 5) || '')}</span><span>${H.esc(e.text)}</span><span class="hint" style="margin:0">${H.esc(e.room)}</span></div>`;
            }).join('') || '<p class="hint">La chronologie se remplit toute seule pendant que tu explores.</p>';
          };
          H.$('#jr-f', b).onclick = e => { const t = e.target.closest('button'); if (!t) return; f = t.dataset.f; H.$$('#jr-f button', b).forEach(x => x.classList.toggle('on', x === t)); draw(); };
          draw();
        }},
        { id: 'epingles', label: `Résultats épinglés (${nb})`, render(b) {
          const draw = () => {
            const l = H.notebook.list();
            b.innerHTML = l.length ? '' : '<div class="card"><p class="hint" style="margin:0">Rien d\'épinglé. Dans une salle, lance un outil puis clique sur « 📌 Épingler au journal ».</p></div>';
            l.forEach(e => {
              const c = document.createElement('div'); c.className = 'card';
              c.innerHTML = `<div class="row" style="justify-content:space-between"><div><b>${H.esc(e.title)}</b><div class="hint" style="margin:0">${H.esc(e.room)} · ${H.esc(e.at)}</div></div><button class="icon-btn" title="Supprimer">✕</button></div>
                <div class="out"></div><textarea placeholder="Ta note : ce que tu en conclus, la suite…" style="min-height:54px;margin-top:8px;font-family:var(--sans)"></textarea>`;
              H.$('.out', c).textContent = e.body;
              const ta = H.$('textarea', c); ta.value = e.note || ''; ta.onchange = () => H.notebook.update(e.id, ta.value);
              H.$('.icon-btn', c).onclick = () => { H.notebook.remove(e.id); draw(); };
              b.appendChild(c);
            });
          };
          draw();
        }},
        { id: 'succes', label: 'Succès', render(b) {
          b.innerHTML = `<div class="badges">${BADGES.map(([id, ic, n, how]) => `<div class="badge ${d.badges[id] ? 'got' : ''}"><span class="bi">${ic}</span><b>${n}</b><span class="hint" style="margin:0">${how}</span>${d.badges[id] ? `<span class="tag ok">${H.esc(d.badges[id].split(' ')[0])}</span>` : '<span class="tag">à débloquer</span>'}</div>`).join('')}</div>`;
        }},
      ]);
    },
  });
})();
