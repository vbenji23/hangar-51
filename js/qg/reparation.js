// L'atelier réparation : on démonte, on répare et on remonte un ordinateur portable, comme sur un vrai établi
(() => {
  const KEY = 'h51-reparation';
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; } };
  const save = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };

  /* ---------- outils et pièces ---------- */
  const OUTILS = {
    main: ['✋', 'Mains'], bracelet: ['🔗', 'Bracelet antistatique'], tournevis: ['🪛', 'Tournevis cruciforme PH00'], mediator: ['🎸', 'Médiator en plastique'],
    spatule: ['🥢', 'Spatule en nylon'], brucelles: ['🥄', 'Pince en plastique'], air: ['💨', 'Bombe d\'air sec'], alcool: ['🧴', 'Alcool isopropylique + chiffon'],
    pate: ['🧪', 'Pâte thermique'], 'vis-longue': ['🔩', 'Vis longue 6 mm'], 'vis-courte': ['🔩', 'Vis courte 3 mm'], cle: ['💾', 'Disque externe de sauvegarde'],
    'batt-ok': ['🔋', 'Batterie 11,4 V 56 Wh (référence d\'origine)'], 'batt-148': ['🔋', 'Batterie 14,8 V 65 Wh'], 'batt-noname': ['🔋', 'Batterie sans marque à 9 €'],
    'ram-ddr4': ['🧠', 'Barrette 16 Go DDR4 SO-DIMM'], 'ram-ddr3': ['🧠', 'Barrette 8 Go DDR3 SO-DIMM'], 'ram-dimm': ['🧠', 'Barrette 16 Go DDR4 de PC fixe (DIMM)'],
    'ssd-sata': ['💽', 'SSD 1 To SATA 2,5 pouces'], 'ssd-nvme': ['💽', 'SSD 1 To M.2 NVMe'],
    'pile-2032': ['🪙', 'Pile bouton CR2032'], 'pile-aa': ['🪫', 'Pile AA 1,5 V'],
    'clavier-azerty': ['⌨️', 'Clavier AZERTY (FR) d\'origine'], 'clavier-qwerty': ['⌨️', 'Clavier QWERTY (US)'],
    'chargeur-19': ['🔌', 'Chargeur 19 V 3,42 A, prise ronde (d\'origine)'], 'chargeur-12': ['🔌', 'Chargeur 12 V 2 A universel'], 'chargeur-usbc': ['🔌', 'Chargeur USB-C 65 W'],
  };
  const PRIX = { 'batt-ok': 69, 'ram-ddr4': 45, 'ssd-sata': 79, 'pile-2032': 3, 'clavier-azerty': 39, 'chargeur-19': 29 };
  const COMMUNS = ['main', 'bracelet', 'tournevis', 'mediator', 'spatule', 'brucelles', 'air', 'alcool', 'pate', 'vis-longue', 'vis-courte'];

  /* ---------- vis du capot : 3 longues côté charnières, 5 courtes ---------- */
  const VIS = [[190, 92, 'L'], [400, 92, 'L'], [610, 92, 'L'], [118, 260, 'C'], [682, 260, 'C'], [190, 420, 'C'], [400, 420, 'C'], [610, 420, 'C']];
  const visOut = VIS.map((_, i) => 'v' + i + '_out'), visIn = VIS.map((_, i) => 'v' + i + '_in');

  /* ---------- étapes communes : ouvrir, déconnecter la batterie, refermer, tester ---------- */
  function communes(finInterne, opts = {}) {
    const a = [
      { z: 'power', t: 'main', no: ['eteint'], req: opts.avantArret || [], set: ['eteint'], msg: 'Tu fais un arrêt complet (pas une mise en veille) et tu débranches le chargeur. On ne travaille jamais sur un appareil sous tension.' },
      { z: 'tapis', t: 'bracelet', no: ['esd'], set: ['esd'], msg: 'Bracelet antistatique au poignet, pince sur le tapis relié à la terre. L\'électricité statique de ton corps peut détruire une puce sans que tu la sentes.' },
      ...VIS.map(([, , l], i) => ({ z: 'v' + i, t: 'tournevis', req: ['eteint', ...(opts.avantOuverture || [])], no: ['v' + i + '_out'], set: ['v' + i + '_out'], msg: `Vis ${i + 1} retirée : une vis ${l === 'L' ? 'LONGUE (6 mm, côté charnières)' : 'COURTE (3 mm)'}. Tu la poses sur le tapis magnétique, à sa place sur le schéma.`, attente: opts.avantOuverture ? 'Avant d\'ouvrir, il faut d\'abord sauvegarder les données du client.' : 'Éteins d\'abord l\'ordinateur.' })),
      { z: 'capot', t: 'mediator', req: visOut, no: ['capot_off'], set: ['capot_off'], msg: 'Tu glisses le médiator dans la jointure et tu fais le tour doucement : les clips se libèrent un par un. Le capot est posé à côté.', attente: 'Il reste des vis : un capot qui résiste, c\'est presque toujours une vis oubliée (souvent sous un patin).' },
      { z: 'capot', t: 'tournevis', faute: 'Le tournevis en métal raye le capot et tord la jointure. Pour faire levier, on prend toujours un outil en plastique (médiator ou spatule).' },
      { z: 'capot', t: 'spatule', req: visOut, no: ['capot_off'], set: ['capot_off'], msg: 'La spatule en nylon fait l\'affaire : les clips se libèrent sans marquer le plastique.', attente: 'Il reste des vis à retirer.' },
      { z: 'conn', t: 'spatule', req: ['capot_off'], no: ['batt_deco'], set: ['batt_deco'], msg: 'Batterie déconnectée : tu pousses le connecteur avec la spatule, parallèlement à la carte, sans tirer sur les fils. C\'est TOUJOURS la première chose à faire une fois le capot ouvert.' },
      { z: 'conn', t: 'main', req: ['capot_off'], no: ['batt_deco'], faute: 'Tirer le connecteur par les fils arrache les fils de la prise. On pousse le connecteur avec une spatule en nylon.' },
      { z: 'conn', t: 'tournevis', req: ['capot_off'], no: ['batt_deco'], faute: 'Un outil métallique près d\'un connecteur de batterie, c\'est le court-circuit assuré. Spatule en nylon !' },
      { z: 'conn', t: 'spatule', req: ['batt_deco', ...finInterne], no: ['batt_reco'], set: ['batt_reco'], msg: 'Batterie reconnectée : le connecteur est enfoncé bien à plat, sans forcer.', attente: 'La réparation n\'est pas terminée : ne reconnecte la batterie qu\'à la fin.' },
      { z: 'capotside', t: 'main', req: ['batt_reco'], no: ['capot_on'], set: ['capot_on'], msg: 'Capot reposé : tu l\'alignes côté charnières, puis tu clipses le tour en appuyant doucement.', attente: 'Reconnecte d\'abord la batterie.' },
      ...VIS.map(([, , l], i) => ({ z: 'v' + i, t: l === 'L' ? 'vis-longue' : 'vis-courte', req: ['capot_on'], no: ['v' + i + '_in'], set: ['v' + i + '_in'], msg: `Vis ${i + 1} revissée (${l === 'L' ? 'longue' : 'courte'}). Serrée sans forcer : on s'arrête dès que ça résiste.` })),
      ...VIS.map(([, , l], i) => ({ z: 'v' + i, t: l === 'L' ? 'vis-courte' : 'vis-longue', req: ['capot_on'], no: ['v' + i + '_in'], faute: l === 'L' ? 'Vis courte dans un trou de charnière : elle ne tient pas, la charnière va se décrocher à la première ouverture de l\'écran.' : 'Vis LONGUE dans un trou de vis courte : elle traverse le châssis et perce ce qu\'il y a au-dessus (clavier, batterie…). C\'est l\'erreur la plus courante en atelier : d\'où le tapis magnétique avec le schéma des vis.' })),
      { z: 'power', t: 'main', req: ['capot_on', ...visIn], no: ['fini'], set: ['fini'], msg: 'Tu rebranches le chargeur et tu allumes : test final.', attente: 'Remonte entièrement l\'ordinateur (capot et 8 vis) avant de le rallumer.' },
    ];
    return a;
  }
  // tout ce qui touche l'intérieur exige la batterie déconnectée, et les puces exigent le bracelet
  const interne = (l, esd) => l.map(a => ({ ...a, danger: a.faute ? undefined : (esd ? ['batt_deco', 'esd'] : ['batt_deco']) }));

  /* ---------- les tickets clients ---------- */
  const TICKETS = [
    {
      id: 'batterie', titre: 'Batterie gonflée', client: 'Mme Laurent', emoji: '🔋', diff: 1,
      plainte: '« Mon portable ne tient plus que 20 minutes et le pavé tactile se soulève tout seul. »',
      diag: 'Le pavé tactile qui se soulève : la batterie gonfle par en dessous. Santé batterie : 34 %. À remplacer d\'urgence, une batterie lithium gonflée peut prendre feu.',
      pieces: ['batt-ok', 'batt-148', 'batt-noname'], fin: ['batt_fix'],
      etat: { batterie: 'gonflee' },
      actions: () => interne([
        { z: 'batt', t: 'tournevis', req: ['capot_off'], no: ['batt_vis'], set: ['batt_vis'], msg: 'Les 4 vis de la batterie sont retirées.' },
        { z: 'batt', t: 'main', req: ['batt_vis'], no: ['batt_out'], set: ['batt_out'], msg: 'Tu soulèves la batterie gonflée à plat, sans la plier ni la percer. Elle part dans le bac métallique des batteries usagées, pour le recyclage. Jamais à la poubelle !', attente: 'Retire d\'abord ses vis.' },
        { z: 'batt', t: 'mediator', no: ['batt_out'], faute: 'Faire levier sous une batterie gonflée peut percer une cellule : fumée, flammes. On dévisse, puis on la soulève à la main, à plat.' },
        { z: 'batt', t: 'tournevis', req: ['batt_new'], no: ['batt_fix'], set: ['batt_fix'], msg: 'Batterie neuve vissée (4 vis).', attente: '' },
        { z: 'baie_batt', t: 'batt-ok', no: ['batt_new'], set: ['batt_new'], msg: 'Batterie d\'origine : même tension (11,4 V), même connecteur, même référence constructeur. Parfait.' },
        { z: 'baie_batt', t: 'batt-148', faute: '14,8 V au lieu de 11,4 V : tension incompatible avec le circuit de charge. On vérifie toujours la référence, la tension et le connecteur.' },
        { z: 'baie_batt', t: 'batt-noname', faute: 'Une batterie sans marque à 9 € n\'a ni certification ni protection fiable : cellules de mauvaise qualité, risque d\'incendie. On refuse.' },
      ]),
      examens: [['🔋', 'Rapport de batterie (powercfg /batteryreport)', 'Capacité de conception 56 Wh, capacité réelle 19 Wh : santé 34 %. 812 cycles de charge.'], ['👀', 'Inspection visuelle', 'Le pavé tactile dépasse de 2 mm et le capot du dessous est bombé au milieu.'], ['🌡️', 'Températures', 'Normales : 45 °C au repos.']],
      choix: [['Batterie lithium usée et gonflée : à remplacer d\'urgence', true], ['Pavé tactile défectueux : à remplacer', false, 'Le pavé tactile est poussé par en dessous : c\'est la batterie qui gonfle. Le changer ne réglerait rien et laisserait une batterie dangereuse.'], ['Chargeur défectueux', false, 'Le chargeur charge bien : c\'est la batterie qui ne garde plus l\'énergie (34 % de santé).']],
      resultat: 'Santé batterie : 100 % · 56 Wh · 0 cycle. Le pavé tactile est revenu à plat. Conseil au client : ne pas laisser le portable branché à 100 % en permanence.',
    },
    {
      id: 'surchauffe', titre: 'Surchauffe et extinctions', client: 'Karim, joueur', emoji: '🔥', diff: 2,
      plainte: '« Il souffle très fort et s\'éteint tout seul en pleine partie. »',
      diag: 'CPU à 98 °C en charge : protection thermique. Ventilateur plein de poussière et pâte thermique sèche depuis 4 ans.',
      pieces: [], fin: ['fan_fix'],
      etat: { ventilo: 'sale', pate: 'seche' },
      actions: () => interne([
        { z: 'ventilo', t: 'tournevis', req: ['capot_off'], no: ['fan_vis'], set: ['fan_vis'], msg: 'Les 3 vis du ventilateur sont retirées. Tu débranches aussi son petit câble d\'alimentation.' },
        { z: 'ventilo', t: 'main', req: ['fan_vis'], no: ['fan_out'], set: ['fan_out'], msg: 'Ventilateur sorti et posé sur le tapis. Il est couvert d\'un vrai tapis de poussière.', attente: 'Dévisse-le d\'abord.' },
        { z: 'ventilo', t: 'air', no: ['fan_out'], faute: 'Souffler le ventilateur en place envoie la poussière dans la carte mère, et les pales qui tournent trop vite abîment le moteur. On le sort d\'abord.' },
        { z: 'fanside', t: 'air', no: ['fan_clean'], set: ['fan_clean'], msg: 'Tu bloques les pales avec un doigt (sinon elles tournent trop vite et abîment le moteur) et tu souffles par petites rafales, bombe à l\'endroit.' },
        { z: 'radiateur', t: 'tournevis', req: ['fan_out'], no: ['rad_vis'], set: ['rad_vis'], msg: 'Vis du radiateur desserrées dans l\'ordre inverse des numéros gravés (4, 3, 2, 1), petit à petit.', attente: 'Sors d\'abord le ventilateur.' },
        { z: 'radiateur', t: 'main', req: ['rad_vis'], no: ['rad_out'], set: ['rad_out'], msg: 'Radiateur soulevé et posé à côté. Sous lui, le processeur et la vieille pâte grise toute sèche.', attente: 'Desserre d\'abord ses vis.' },
        { z: 'cpu', t: 'alcool', req: ['rad_out'], no: ['cpu_clean'], set: ['cpu_clean'], msg: 'Ancienne pâte retirée au chiffon et à l\'alcool isopropylique, sur le processeur ET sous le radiateur. Les deux surfaces brillent.' },
        { z: 'cpu', t: 'pate', req: ['cpu_clean'], no: ['cpu_pate'], set: ['cpu_pate'], msg: 'Une noisette de pâte, de la taille d\'un grain de riz, au centre du processeur. La pression du radiateur l\'étalera toute seule.', attente: 'Nettoie d\'abord l\'ancienne pâte : on ne remet jamais de pâte neuve sur de la vieille.' },
        { z: 'cpu', t: 'tournevis', faute: 'Gratter le processeur avec un outil en métal raye la puce et peut arracher des composants. Chiffon et alcool !' },
        { z: 'radside', t: 'main', req: ['cpu_pate', 'fan_clean'], no: ['rad_in'], set: ['rad_in'], msg: 'Radiateur reposé bien à plat sur le processeur.', attente: 'Pâte neuve sur le processeur et ventilateur propre d\'abord.' },
        { z: 'radiateur', t: 'tournevis', req: ['rad_in'], no: ['rad_fix'], set: ['rad_fix'], msg: 'Vis serrées en croix, dans l\'ordre des numéros (1, 2, 3, 4) : la pression est égale partout.' },
        { z: 'fanside', t: 'main', req: ['rad_fix', 'fan_clean'], no: ['fan_in'], set: ['fan_in'], msg: 'Ventilateur reposé et rebranché.', attente: 'Termine d\'abord le radiateur.' },
        { z: 'ventilo', t: 'tournevis', req: ['fan_in'], no: ['fan_fix'], set: ['fan_fix'], msg: 'Ventilateur revissé.' },
      ], false).map(a => ['cpu'].includes(a.z) && !a.faute ? { ...a, danger: ['batt_deco', 'esd'] } : a),
      examens: [['🌡️', 'Températures sous charge (HWMonitor)', 'Processeur : 98 °C en jeu, la fréquence chute de 4,2 à 1,1 GHz (throttling), puis extinction à 100 °C.'], ['👂', 'Écouter le ventilateur', 'Il tourne à fond en permanence et siffle.'], ['🔋', 'Rapport de batterie', 'Santé 91 % : la batterie va bien.']],
      choix: [['Refroidissement encrassé : ventilateur et pâte thermique', true], ['Batterie défectueuse qui coupe l\'alimentation', false, 'La batterie est à 91 % de santé, et les extinctions arrivent pile à 100 °C : c\'est une protection thermique.'], ['Virus qui fait tourner le processeur', false, 'Un logiciel peut charger le processeur, mais un PC propre ne dépasse pas 80 °C. À 98 °C, c\'est le refroidissement qui ne fait plus son travail.']],
      resultat: 'CPU : 46 °C au repos (avant 71 °C), 79 °C en jeu (avant 98 °C). Plus d\'extinction, ventilateur bien plus silencieux. Conseil : nettoyage tous les 1 à 2 ans.',
    },
    {
      id: 'lent', titre: 'Ordinateur très lent', client: 'M. Petit, comptable', emoji: '🐢', diff: 2,
      plainte: '« Il met 3 minutes à démarrer et rame dès que j\'ouvre deux fichiers. Surtout, ne perdez pas mes données ! »',
      diag: 'Disque dur mécanique à 100 % d\'utilisation et seulement 4 Go de mémoire. Solution : SSD + 16 Go de RAM. Les données du client passent avant tout.',
      pieces: ['ram-ddr4', 'ram-ddr3', 'ram-dimm', 'ssd-sata', 'ssd-nvme'], fin: ['ram_new', 'ssd_fix'], outilsPlus: ['cle'],
      etat: { disque: 'hdd' }, avantArret: ['sauvegarde'], avantOuverture: ['sauvegarde'],
      actions: () => [
        { z: 'power', t: 'cle', no: ['sauvegarde', 'eteint'], set: ['sauvegarde'], msg: 'PC allumé, tu branches le disque externe et tu clones tout le disque. Puis tu vérifies que la copie s\'ouvre. Une sauvegarde qu\'on n\'a jamais testée n\'est pas une sauvegarde.' },
        { z: 'power', t: 'cle', req: ['eteint'], no: ['sauvegarde'], faute: 'L\'ordinateur est éteint : impossible de sauvegarder. Rallume-le d\'abord (mains sur le bouton).' },
        { z: 'power', t: 'main', req: ['eteint'], no: ['sauvegarde'], del: ['eteint'], set: [], msg: 'Tu rallumes l\'ordinateur pour pouvoir faire la sauvegarde.' },
        ...interne([
          { z: 'ram', t: 'main', req: ['capot_off'], no: ['ram_out'], set: ['ram_out'], msg: 'Tu écartes les deux clips sur les côtés : la barrette de 4 Go se relève à 30° toute seule, tu la tires dans l\'axe.' },
          { z: 'slotram', t: 'ram-ddr4', no: ['ram_new'], set: ['ram_new'], msg: 'Barrette DDR4 SO-DIMM insérée à 30°, bien au fond, puis rabattue jusqu\'au clic des deux clips. L\'encoche (le détrompeur) tombe pile.' },
          { z: 'slotram', t: 'ram-ddr3', faute: 'DDR3 : l\'encoche n\'est pas au même endroit et elle n\'est pas compatible avec cette carte mère (DDR4). Ne jamais forcer une barrette.' },
          { z: 'slotram', t: 'ram-dimm', faute: 'Une barrette DIMM de PC fixe est deux fois plus longue : un portable prend des SO-DIMM.' },
          { z: 'hdd', t: 'tournevis', req: ['capot_off'], no: ['hdd_vis', 'hdd_out'], set: ['hdd_vis'], msg: 'Les 4 vis du support du disque dur sont retirées.' },
          { z: 'hdd', t: 'main', req: ['hdd_vis'], no: ['hdd_out'], set: ['hdd_out'], msg: 'Disque dur glissé hors de son connecteur SATA, puis retiré. On ne le jette pas : c\'est la copie de secours du client tant qu\'il n\'a pas tout vérifié.', attente: 'Dévisse d\'abord son support.' },
          { z: 'baiehdd', t: 'ssd-sata', no: ['ssd_new'], set: ['ssd_new'], msg: 'SSD SATA 2,5 pouces glissé dans le connecteur, même format que l\'ancien disque.' },
          { z: 'baiehdd', t: 'ssd-nvme', faute: 'Un SSD M.2 NVMe ne rentre pas dans une baie 2,5 pouces SATA, et ce modèle n\'a pas de port M.2 libre. On vérifie toujours le format et l\'interface.' },
          { z: 'hdd', t: 'tournevis', req: ['ssd_new'], no: ['ssd_fix'], set: ['ssd_fix'], msg: 'SSD vissé dans son support.' },
        ], true),
      ],
      examens: [['💽', 'État du disque (CrystalDiskInfo)', 'Disque dur mécanique 5400 tr/min, SMART « Prudence » : 12 secteurs réalloués. Utilisation à 100 % dès le démarrage.'], ['🧠', 'Gestionnaire des tâches', 'Mémoire utilisée : 3,8 Go sur 4 Go. Le système écrit sans arrêt dans le fichier d\'échange.'], ['🦠', 'Analyse antivirus', 'Aucune menace détectée.']],
      choix: [['Disque dur lent et vieillissant + mémoire insuffisante', true], ['Virus qui ralentit tout', false, 'L\'analyse est propre. Le disque à 100 % et la mémoire pleine expliquent la lenteur.'], ['Processeur trop vieux : changer d\'ordinateur', false, 'Le processeur est rarement en cause sur un PC de bureautique. Un SSD et de la mémoire lui redonnent une seconde vie pour bien moins cher.']],
      resultat: 'Démarrage en 11 secondes (avant 3 min), 16 Go de RAM, clone restauré : le client retrouve tous ses fichiers. L\'ancien disque lui est rendu à part.',
    },
    {
      id: 'cmos', titre: 'Heure perdue et Wi-Fi faible', client: 'Lycée Jules-Verne', emoji: '⏰', diff: 3,
      plainte: '« À chaque démarrage, il revient en 2009 et les sites refusent la connexion. Et le Wi-Fi capte mal depuis la chute. »',
      diag: 'Pile du BIOS (CMOS) vide : l\'horloge repart en 2009, alors les certificats HTTPS semblent invalides et les sites refusent la connexion. Après la chute, un câble d\'antenne Wi-Fi s\'est sans doute déclipsé.',
      pieces: ['pile-2032', 'pile-aa'], fin: ['cmos_new', 'ant_reco'],
      etat: { antenne: 'decro' },
      actions: () => interne([
        { z: 'cmos', t: 'brucelles', req: ['capot_off'], no: ['cmos_out'], set: ['cmos_out'], msg: 'Tu soulèves la vieille pile bouton avec la pince en plastique. Tension mesurée : 1,9 V au lieu de 3 V.' },
        { z: 'cmos', t: 'tournevis', no: ['cmos_out'], faute: 'Un tournevis métallique touche en même temps le + et le − de la pile : court-circuit. Pince en plastique !' },
        { z: 'slotcmos', t: 'pile-2032', no: ['cmos_new'], set: ['cmos_new'], msg: 'Pile CR2032 neuve, côté + vers le haut (c\'est écrit dessus).' },
        { z: 'slotcmos', t: 'pile-aa', faute: 'Une pile AA ne rentre pas dans un support de pile bouton. Il faut une CR2032 (3 V, 20 mm de diamètre, 3,2 mm d\'épaisseur).' },
        { z: 'wifi', t: 'spatule', req: ['capot_off'], no: ['ant_reco'], set: ['ant_reco'], msg: 'Le câble noir (antenne principale, borne MAIN) était déclipsé. Tu le pose bien droit sur sa borne et tu appuies avec la spatule jusqu\'au clic.' },
        { z: 'wifi', t: 'brucelles', req: ['capot_off'], no: ['ant_reco'], faute: 'Les connecteurs d\'antenne sont minuscules et fragiles : on appuie bien droit avec la spatule, pas en pinçant de travers.' },
      ], true),
      examens: [['🕰️', 'Heure dans le BIOS', 'Au démarrage : 1er janvier 2009, 00:00. Les sites affichent « Votre connexion n\'est pas privée ».'], ['📏', 'Multimètre sur la pile du BIOS', '1,9 V mesurés au lieu de 3 V.'], ['📶', 'Scanner Wi-Fi', 'Signal −81 dBm à 2 mètres de la box. Un autre portable capte −45 dBm au même endroit.']],
      choix: [['Pile du BIOS vide + antenne Wi-Fi débranchée', true], ['Les sites web sont piratés', false, 'Tous les sites refusent la connexion : c\'est l\'ordinateur qui croit être en 2009, et les certificats lui semblent invalides.'], ['Carte Wi-Fi grillée : à remplacer', false, 'Une carte grillée ne capterait rien du tout. Un signal faible après une chute fait penser à un câble d\'antenne déclipsé.']],
      resultat: 'Date et heure conservées après débranchement, plus d\'erreurs de certificat. Signal Wi-Fi : −47 dBm (avant −81 dBm). Conseil : régler l\'heure automatique dans le système.',
    },
    {
      id: 'cafe', titre: 'Café renversé sur le clavier', client: 'Mme Garnier, architecte', emoji: '☕', diff: 3,
      plainte: '« J\'ai renversé mon café ce matin. Certaines touches ne marchent plus et d\'autres tapent toutes seules. »',
      diag: 'Liquide sucré sur le clavier : touches mortes et contacts collés. Une trace de café a coulé jusqu\'à la carte mère, près du connecteur du clavier. Il faut nettoyer la carte et changer le clavier.',
      pieces: ['clavier-azerty', 'clavier-qwerty'], fin: ['nappe_reco', 'tache_clean'],
      etat: { cafe: true },
      examens: [['⌨️', 'Test du clavier (tester chaque touche)', 'Touches E, R, T, D, F, G muettes. La touche Entrée s\'appuie toute seule.'], ['👀', 'Inspection à la lampe', 'Traces collantes entre les touches et une coulure brune visible par l\'aération du dessous.'], ['🔋', 'Rapport de batterie', 'Santé 88 % : normale.']],
      choix: [['Liquide sucré dans le clavier et jusqu\'à la carte mère : nettoyer et changer le clavier', true], ['Pilote du clavier corrompu : réinstaller Windows', false, 'Un problème logiciel ne colle pas les touches. Le sucre conduit l\'électricité et corrode les pistes : il faut ouvrir et nettoyer.'], ['Laisser sécher 24 h au soleil et rendre', false, 'L\'eau s\'évapore mais le sucre reste et continue de corroder. On ouvre, on nettoie à l\'alcool isopropylique et on change le clavier.']],
      actions: () => interne([
        { z: 'nappe', t: 'spatule', req: ['capot_off'], no: ['nappe_deco'], set: ['nappe_deco'], msg: 'Tu relèves le petit volet du connecteur ZIF avec la spatule, puis la nappe du clavier glisse toute seule. On ne tire jamais une nappe avant d\'avoir ouvert le volet.' },
        { z: 'nappe', t: 'main', req: ['capot_off'], no: ['nappe_deco'], faute: 'Tirer une nappe sans ouvrir le volet du connecteur ZIF déchire les pistes. Spatule d\'abord !' },
        { z: 'tache', t: 'alcool', req: ['capot_off'], no: ['tache_clean'], set: ['tache_clean'], msg: 'Tu nettoies la coulure de café à l\'alcool isopropylique (à 99 %) avec une brosse douce. Il dissout le sucre et s\'évapore sans laisser d\'eau. Les pistes sont propres, pas de corrosion.' },
        { z: 'tache', t: 'air', faute: 'Souffler un liquide sucré l\'étale encore plus sur la carte. On le dissout à l\'alcool isopropylique.' },
        { z: 'nappe', t: 'tournevis', req: ['nappe_deco'], no: ['clav_out'], set: ['clav_out'], msg: 'Tu retires les 12 petites vis qui tiennent le clavier par en dessous, puis tu le sors. Il est poisseux sous chaque touche.', attente: 'Débranche d\'abord la nappe du clavier.' },
        { z: 'nappe', t: 'clavier-azerty', req: ['clav_out'], no: ['clav_new'], set: ['clav_new'], msg: 'Clavier AZERTY neuf posé et vissé : même référence, même nappe.', attente: 'Retire d\'abord l\'ancien clavier.' },
        { z: 'nappe', t: 'clavier-qwerty', req: ['clav_out'], faute: 'Un clavier QWERTY pour une cliente française : le A et le Q sont inversés, les accents manquent. Toujours vérifier la langue du clavier.' },
        { z: 'nappe', t: 'spatule', req: ['clav_new'], no: ['nappe_reco'], set: ['nappe_reco'], msg: 'Nappe glissée bien droite au fond du connecteur, puis volet ZIF rabattu pour la bloquer.' },
      ], false),
      resultat: 'Toutes les touches répondent, plus aucune touche fantôme. La carte mère est propre. Conseil : un liquide renversé ? On éteint tout de suite, on débranche et on retourne l\'ordinateur, puis on vient à l\'atelier.',
    },
    {
      id: 'charge', titre: 'Ne charge plus', client: 'Théo, étudiant', emoji: '🔌', diff: 1, sansOuverture: true,
      plainte: '« Le voyant de charge ne s\'allume plus et la batterie est à 3 %. J\'ai un partiel demain ! »',
      diag: 'Le chargeur ne sort plus aucune tension (0 V au multimètre), son câble est abîmé près de la fiche. La prise de l\'ordinateur et la batterie vont bien : pas besoin d\'ouvrir, il suffit de remplacer le chargeur.',
      pieces: ['chargeur-19', 'chargeur-12', 'chargeur-usbc'], fin: [],
      etat: {},
      examens: [['📏', 'Multimètre sur la fiche du chargeur', '0,0 V. L\'étiquette indique pourtant une sortie de 19 V.'], ['🔋', 'Rapport de batterie', 'Santé 93 % : la batterie est en bon état, simplement vide.'], ['🔍', 'Inspection du câble', 'La gaine est fendue et pliée à 2 cm de la fiche : un fil est sectionné à l\'intérieur.'], ['🔌', 'Essai avec le chargeur de l\'atelier (19 V)', 'Le voyant s\'allume et la charge démarre aussitôt.']],
      choix: [['Chargeur défectueux : on le remplace, sans ouvrir l\'ordinateur', true], ['Batterie morte : à remplacer', false, 'Le rapport donne 93 % de santé, et avec le chargeur de l\'atelier la charge démarre : la batterie va bien.'], ['Prise de charge de la carte mère cassée : à ressouder', false, 'Avec un chargeur qui marche, la charge démarre : la prise de l\'ordinateur est bonne. On ne démonte pas pour rien !']],
      actions: () => [
        { z: 'power', t: 'chargeur-19', no: ['fini'], set: ['fini'], msg: 'Chargeur d\'origine branché : 19 V, 3,42 A, même fiche ronde. Le voyant s\'allume, la charge démarre.' },
        { z: 'power', t: 'chargeur-12', faute: '12 V au lieu de 19 V : l\'ordinateur refuse de charger, ou la batterie se vide quand même. Tension, intensité et fiche doivent correspondre à l\'étiquette.' },
        { z: 'power', t: 'chargeur-usbc', faute: 'Ce modèle a une prise ronde, pas de port USB-C qui accepte la charge. On vérifie la fiche avant de vendre un chargeur.' },
        { z: 'capot', t: 'tournevis', faute: 'Inutile d\'ouvrir : le diagnostic montre que seul le chargeur est en cause. Démonter pour rien, c\'est prendre le risque de casser autre chose.' },
        ...VIS.map((_, i) => ({ z: 'v' + i, t: 'tournevis', faute: 'Inutile de démonter : le diagnostic montre que seul le chargeur est en cause.' })),
      ],
      resultat: 'Charge OK à 65 W. Voyant allumé, batterie à 100 % en 1 h 40. Conseil : ne pas enrouler le câble serré autour du bloc, c\'est ce qui l\'a cassé.',
    },
  ];

  const ZNOM = { nappe: 'le connecteur de la nappe du clavier', tache: 'la coulure de café sur la carte', power: 'le bouton d\'alimentation et la prise de charge (en haut à gauche)', tapis: 'le tapis ESD (à droite)', capot: 'le capot (au milieu)', conn: 'le connecteur de la batterie', capotside: 'le capot posé (en bas à gauche)', batt: 'la batterie', baie_batt: 'la baie de batterie vide', ventilo: 'le ventilateur', fanside: 'le ventilateur posé sur le tapis', radiateur: 'le radiateur en cuivre', radside: 'le radiateur posé sur le tapis', cpu: 'le processeur', ram: 'la barrette de mémoire', slotram: 'l\'emplacement de mémoire vide', hdd: 'le disque', baiehdd: 'la baie 2,5 pouces vide', cmos: 'la pile du BIOS', slotcmos: 'le support de pile vide', wifi: 'la carte Wi-Fi' };
  VIS.forEach(([, , l], i) => { ZNOM['v' + i] = `la vis ${i + 1}${l === 'L' ? ' (longue)' : ''}`; });
  const LIB = { eteint: 'éteindre l\'ordinateur', esd: 'mettre le bracelet antistatique', batt_deco: 'déconnecter la batterie', capot_off: 'ouvrir le capot', sauvegarde: 'sauvegarder les données' };

  /* ---------- dessin de l'établi ---------- */
  function svg(T, s, anim) {
    const has = f => s.has(f), ouvert = has('capot_off') && !has('capot_on');
    const spot = (z, x, y, w, h, nom, vis = true) => vis ? `<rect class="rp-hot" data-z="${z}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6" tabindex="0" role="button" aria-label="${nom}"><title>${nom}</title></rect>` : '';
    let g = `<rect x="0" y="0" width="800" height="520" fill="#2b3a2f"/>` + Array.from({ length: 16 }, (_, i) => `<path d="M${i * 50} 0v520" stroke="#ffffff10"/>`).join('') + Array.from({ length: 11 }, (_, i) => `<path d="M0 ${i * 50}h800" stroke="#ffffff10"/>`).join('');
    // tapis magnétique (vis retirées)
    g += `<g transform="translate(712 20)"><rect width="80" height="150" rx="6" fill="#3a4352" stroke="#5b6270"/><text x="40" y="16" text-anchor="middle" font-size="9" fill="#cfd6de" font-family="ui-monospace,monospace">TAPIS AIMANTÉ</text>${VIS.map(([, , l], i) => { const sur = has('v' + i + '_out') && !has('v' + i + '_in'); return `<g transform="translate(${16 + (i % 2) * 40} ${30 + Math.floor(i / 2) * 30})"><circle r="9" fill="none" stroke="#5b6270" stroke-dasharray="2 2"/>${sur ? `<circle r="${l === 'L' ? 6 : 4.5}" fill="#c0c6cc"/><path d="M-3 0h6M0 -3v6" stroke="#5b6270"/>` : ''}<text x="0" y="20" text-anchor="middle" font-size="7" fill="#9aa5b1">${i + 1}${l === 'L' ? ' L' : ''}</text></g>`; }).join('')}</g>`;
    g += `<g transform="translate(712 180)"><rect width="80" height="44" rx="6" fill="${has('esd') ? '#1f6f43' : '#3a4352'}" stroke="#5b6270"/><text x="40" y="18" text-anchor="middle" font-size="9" fill="#e8e3d6">TAPIS ESD</text><text x="40" y="34" text-anchor="middle" font-size="9" fill="${has('esd') ? '#bfe6c9' : '#eb5757'}">${has('esd') ? 'relié ✓' : 'non relié'}</text></g>` + spot('tapis', 712, 180, 80, 44, 'Tapis antistatique');
    if (!ouvert) {
      // dessous du portable fermé
      g += `<rect x="90" y="60" width="620" height="390" rx="22" fill="#4a525e" stroke="#2b313b" stroke-width="4"/>${[[140, 400], [660, 400], [140, 110], [660, 110]].map(([x, y]) => `<rect x="${x - 26}" y="${y - 7}" width="52" height="14" rx="7" fill="#22272e"/>`).join('')}${Array.from({ length: 14 }, (_, i) => `<rect x="${470 + (i % 7) * 26}" y="${150 + Math.floor(i / 7) * 22}" width="18" height="8" rx="3" fill="#2b313b"/>`).join('')}<rect x="300" y="300" width="200" height="60" rx="4" fill="#e8e3d6"/><text x="400" y="322" text-anchor="middle" font-size="11" fill="#333" font-family="ui-monospace,monospace">H51-BOOK 14 · S/N 51-0042</text><text x="400" y="342" text-anchor="middle" font-size="10" fill="#666" font-family="ui-monospace,monospace">19 V ⎓ 3,42 A · CE</text>
        ${T.etat.batterie === 'gonflee' && !has('batt_out') ? '<path d="M200 250q200 -40 400 0" stroke="#f2994a" stroke-width="3" fill="none" stroke-dasharray="6 4"/><text x="400" y="232" text-anchor="middle" font-size="11" fill="#f2994a">le capot bombe ici</text>' : ''}`;
      g += VIS.map(([x, y, l], i) => { const present = !has('v' + i + '_out') || has('v' + i + '_in'); return `<g><circle cx="${x}" cy="${y}" r="13" fill="#2b313b"/>${present ? `<g class="${anim === 'v' + i ? 'vis-in' : ''}" style="transform-origin:${x}px ${y}px"><circle cx="${x}" cy="${y}" r="${l === 'L' ? 10 : 8}" fill="#c0c6cc"/><path d="M${x - 5} ${y}h10M${x} ${y - 5}v10" stroke="#5b6270" stroke-width="2"/></g>` : `<circle cx="${x}" cy="${y}" r="5" fill="#15181c"/>${anim === 'v' + i ? '' : '<!--'}<g class="vis-out" style="transform-origin:${x}px ${y}px"><circle cx="${x}" cy="${y}" r="${l === 'L' ? 10 : 8}" fill="#c0c6cc"/><path d="M${x - 5} ${y}h10M${x} ${y - 5}v10" stroke="#5b6270" stroke-width="2"/></g>${anim === 'v' + i ? '' : '-->'}`}<text x="${x}" y="${y + 26}" text-anchor="middle" font-size="9" fill="#cfd6de">${i + 1}${l === 'L' ? ' L' : ''}</text></g>` + spot('v' + i, x - 16, y - 16, 32, 32, `Vis ${i + 1}${l === 'L' ? ' (longue)' : ''}`); }).join('');
      g += spot('capot', 240, 180, 200, 100, 'Capot inférieur');
      g += `<g transform="translate(14 10)"><rect width="150" height="38" rx="8" fill="${has('eteint') ? '#3a4352' : '#1f6f43'}"/><circle cx="22" cy="19" r="9" fill="none" stroke="#e8e3d6" stroke-width="2.4"/><path d="M22 9v9" stroke="#e8e3d6" stroke-width="2.4"/><text x="42" y="24" font-size="12" fill="#e8e3d6">${has('fini') ? 'Test réussi ✓' : has('eteint') ? 'Éteint, débranché' : 'Allumé, sur secteur'}</text></g>` + spot('power', 14, 10, 150, 38, 'Bouton d\'alimentation et chargeur');
    } else {
      // intérieur du portable
      g += `<rect x="90" y="60" width="620" height="390" rx="22" fill="#1f2328" stroke="#2b313b" stroke-width="4"/><rect x="120" y="80" width="560" height="190" rx="6" fill="#1f5a3a"/>${Array.from({ length: 10 }, (_, i) => `<path d="M${140 + i * 52} 90v170" stroke="#2f7a52" stroke-width="1"/>`).join('')}`;
      // batterie
      const battVis = !has('batt_out') || has('batt_new');
      if (battVis) { const g2 = T.etat.batterie === 'gonflee' && !has('batt_out'); g += `<g><rect x="150" y="300" width="500" height="130" rx="${g2 ? 30 : 8}" fill="${has('batt_new') ? '#2f3e52' : '#33373d'}" stroke="${g2 ? '#f2994a' : '#5b6270'}" stroke-width="${g2 ? 4 : 2}"/>${g2 ? '<ellipse cx="400" cy="365" rx="220" ry="50" fill="#f2994a22"/>' : ''}<text x="400" y="360" text-anchor="middle" font-size="14" fill="#e8e3d6">Batterie Li-ion 11,4 V · 56 Wh</text><text x="400" y="382" text-anchor="middle" font-size="11" fill="${g2 ? '#f2994a' : '#9aa5b1'}">${g2 ? '⚠ GONFLÉE' : has('batt_new') ? 'neuve' : ''}</text>${[[165, 315], [635, 315], [165, 415], [635, 415]].map(([x, y]) => (T.id === 'batterie' && has('batt_vis') && !has('batt_fix')) ? `<circle cx="${x}" cy="${y}" r="4" fill="#15181c"/>` : `<circle cx="${x}" cy="${y}" r="5" fill="#c0c6cc"/>`).join('')}</g>` + spot('batt', 150, 300, 500, 130, 'Batterie'); }
      else g += `<rect x="150" y="300" width="500" height="130" rx="8" fill="none" stroke="#f2c230" stroke-dasharray="8 6"/><text x="400" y="370" text-anchor="middle" font-size="13" fill="#f2c230">Baie de batterie vide</text>` + spot('baie_batt', 150, 300, 500, 130, 'Baie de la batterie');
      // connecteur batterie
      g += `<g><rect x="380" y="276" width="40" height="18" rx="2" fill="${has('batt_deco') && !has('batt_reco') ? '#eb5757' : '#e8e3d6'}"/><path d="M386 294v10M394 294v10M402 294v10M410 294v10" stroke="#c0392b" stroke-width="2"/><text x="430" y="290" font-size="9" fill="#e8e3d6">${has('batt_deco') && !has('batt_reco') ? 'DÉCONNECTÉE' : 'connecteur batterie'}</text></g>` + spot('conn', 372, 268, 140, 34, 'Connecteur de la batterie');
      // RAM
      const ramOld = !has('ram_out'), ramNew = has('ram_new');
      g += `<g><rect x="140" y="96" width="150" height="56" rx="3" fill="${ramOld || ramNew ? '#245c8a' : 'none'}" stroke="${ramOld || ramNew ? '#5ea0d6' : '#f2c230'}" ${ramOld || ramNew ? '' : 'stroke-dasharray="6 4"'}/>${ramOld || ramNew ? Array.from({ length: 6 }, (_, i) => `<rect x="${150 + i * 23}" y="108" width="16" height="22" fill="#15181c"/>`).join('') : ''}<text x="215" y="146" text-anchor="middle" font-size="9" fill="#e8e3d6">${ramNew ? 'RAM 16 Go DDR4' : ramOld ? 'RAM 4 Go DDR4' : 'emplacement SO-DIMM'}</text></g>` + (ramOld ? spot('ram', 140, 96, 150, 56, 'Barrette de mémoire') : !ramNew ? spot('slotram', 140, 96, 150, 56, 'Emplacement de mémoire vide') : '');
      // disque / SSD
      if (T.etat.disque === 'hdd') {
        const d = has('ssd_new') ? 'ssd' : has('hdd_out') ? null : 'hdd';
        g += d ? `<g><rect x="140" y="170" width="150" height="88" rx="4" fill="${d === 'ssd' ? '#2f3e52' : '#9aa5b1'}" stroke="#5b6270"/>${d === 'hdd' ? '<circle cx="215" cy="214" r="30" fill="#c0c6cc"/><circle cx="215" cy="214" r="6" fill="#5b6270"/>' : ''}<text x="215" y="252" text-anchor="middle" font-size="9" fill="${d === 'ssd' ? '#e8e3d6' : '#15181c'}">${d === 'ssd' ? 'SSD 1 To SATA' : 'Disque dur 500 Go 5400 tr/min'}</text></g>` + spot('hdd', 140, 170, 150, 88, d === 'ssd' ? 'SSD' : 'Disque dur') : `<rect x="140" y="170" width="150" height="88" rx="4" fill="none" stroke="#f2c230" stroke-dasharray="6 4"/><text x="215" y="218" text-anchor="middle" font-size="10" fill="#f2c230">baie 2,5" SATA</text>` + spot('baiehdd', 140, 170, 150, 88, 'Baie 2,5 pouces SATA vide');
      } else g += `<rect x="310" y="200" width="130" height="30" rx="3" fill="#2f3e52" stroke="#5b6270"/><text x="375" y="219" text-anchor="middle" font-size="9" fill="#e8e3d6">SSD M.2 NVMe 512 Go</text>`;
      // ventilateur + radiateur + CPU
      const fanIn = !has('fan_out') || has('fan_in'), radIn = !has('rad_out') || has('rad_in'), sale = T.etat.ventilo === 'sale' && !has('fan_clean');
      g += `<g><rect x="455" y="128" width="80" height="58" rx="4" fill="#15181c"/>${!radIn ? `<rect x="470" y="140" width="50" height="34" rx="2" fill="#9aa5b1"/>${has('cpu_pate') ? '<circle cx="495" cy="157" r="6" fill="#d8d8d8"/>' : has('cpu_clean') ? '' : '<ellipse cx="495" cy="157" rx="20" ry="13" fill="#7d7d7d" opacity=".9"/>'}<text x="495" y="198" text-anchor="middle" font-size="9" fill="#e8e3d6">CPU</text>` : ''}</g>`;
      if (!radIn) g += spot('cpu', 455, 128, 80, 58, 'Processeur');
      if (radIn) g += `<g><path d="M495 157H600" stroke="#c87533" stroke-width="12" stroke-linecap="round"/><rect x="450" y="124" width="90" height="66" rx="6" fill="#b86f2d" stroke="#8a5320"/>${[[462, 136], [528, 136], [462, 178], [528, 178]].map(([x, y], k) => `<circle cx="${x}" cy="${y}" r="5" fill="${has('rad_vis') && !has('rad_fix') ? '#15181c' : '#c0c6cc'}"/><text x="${x}" y="${y + 3}" text-anchor="middle" font-size="6" fill="#15181c">${k + 1}</text>`).join('')}<text x="495" y="161" text-anchor="middle" font-size="9" fill="#fff">radiateur</text></g>` + spot('radiateur', 450, 124, 90, 66, 'Radiateur en cuivre');
      if (fanIn) g += `<g transform="translate(630 157)"><circle r="46" fill="#22272e" stroke="#3a4352" stroke-width="3"/>${Array.from({ length: 9 }, (_, k) => `<path d="M0 0 L${Math.cos(k / 9 * 6.28) * 38} ${Math.sin(k / 9 * 6.28) * 38}" stroke="#5b6270" stroke-width="7" stroke-linecap="round"/>`).join('')}<circle r="12" fill="#3a4352"/>${sale ? '<circle r="44" fill="#8a7d66" opacity=".7"/><text y="4" text-anchor="middle" font-size="10" fill="#fff">poussière</text>' : ''}${[[-38, -38], [38, -38], [38, 38]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.5" fill="${has('fan_vis') && !has('fan_fix') ? '#15181c' : '#c0c6cc'}"/>`).join('')}</g>` + spot('ventilo', 582, 109, 96, 96, 'Ventilateur');
      // Wi-Fi et pile CMOS
      g += `<g><rect x="310" y="96" width="70" height="40" rx="2" fill="#2f3e52" stroke="#5b6270"/><text x="345" y="120" text-anchor="middle" font-size="9" fill="#e8e3d6">Wi-Fi</text><circle cx="322" cy="102" r="4" fill="#d4af37"/><circle cx="368" cy="102" r="4" fill="#d4af37"/><path d="M368 102C380 80 420 74 460 70" stroke="#999" stroke-width="2.4" fill="none"/>${T.etat.antenne === 'decro' && !has('ant_reco') ? '<path d="M322 92C318 80 300 76 280 70" stroke="#222" stroke-width="2.4" fill="none"/><text x="250" y="84" font-size="8" fill="#f2994a">câble décroché</text>' : '<path d="M322 102C318 80 300 76 280 70" stroke="#222" stroke-width="2.4" fill="none"/>'}</g>` + (T.etat.antenne ? spot('wifi', 306, 90, 80, 50, 'Carte Wi-Fi et antennes') : '');
      const pile = !has('cmos_out') || has('cmos_new');
      g += `<g><circle cx="345" cy="245" r="17" fill="${pile ? '#c0c6cc' : 'none'}" stroke="${pile ? '#9aa5b1' : '#f2c230'}" ${pile ? '' : 'stroke-dasharray="4 3"'}/>${pile ? '<text x="345" y="249" text-anchor="middle" font-size="8" fill="#333">CR2032</text>' : '<text x="345" y="249" text-anchor="middle" font-size="7" fill="#f2c230">vide</text>'}</g>` + (T.id === 'cmos' ? (pile && !has('cmos_new') ? spot('cmos', 326, 226, 38, 38, 'Pile du BIOS (CMOS)') : !pile ? spot('slotcmos', 326, 226, 38, 38, 'Support de pile vide') : '') : '');
      if (T.etat.cafe) {
        g += `<g><rect x="190" y="262" width="70" height="18" rx="2" fill="#e8e3d6"/><rect x="190" y="262" width="70" height="6" fill="${has('nappe_deco') && !has('nappe_reco') ? '#f2c230' : '#3a4352'}"/><path d="M200 280v${has('nappe_deco') && !has('nappe_reco') ? 8 : 18}h50v-${has('nappe_deco') && !has('nappe_reco') ? 8 : 18}" fill="#d4a017" opacity=".8"/><text x="225" y="258" text-anchor="middle" font-size="9" fill="#e8e3d6">${has('clav_new') ? 'clavier neuf' : has('clav_out') ? 'clavier retiré' : 'nappe clavier (ZIF)'}</text></g>` + spot('nappe', 184, 246, 84, 46, 'Connecteur de la nappe du clavier');
        if (!has('tache_clean')) g += `<g><path d="M560 222c18-6 36 4 34 20s-22 26-40 18-14-34 6-38z" fill="#5a3a1e" opacity=".85"/><text x="574" y="246" text-anchor="middle" font-size="8" fill="#f2d7a8">café</text></g>` + spot('tache', 540, 214, 60, 52, 'Coulure de café sur la carte mère');
      }
      // éléments posés à côté sur le tapis
      g += `<g transform="translate(20 462)"><rect width="120" height="48" rx="6" fill="#4a525e" opacity=".8"/><text x="60" y="28" text-anchor="middle" font-size="10" fill="#e8e3d6">capot posé</text></g>` + spot('capotside', 20, 462, 120, 48, 'Capot posé sur le tapis');
      if (has('fan_out') && !has('fan_in')) g += `<g transform="translate(220 486)"><circle r="22" fill="#22272e"/>${!has('fan_clean') ? '<circle r="20" fill="#8a7d66" opacity=".75"/>' : ''}<text x="0" y="4" text-anchor="middle" font-size="7" fill="#fff">${has('fan_clean') ? 'propre' : 'sale'}</text></g><text x="250" y="490" font-size="10" fill="#e8e3d6">ventilateur (tapis)</text>` + spot('fanside', 196, 462, 160, 48, 'Ventilateur posé sur le tapis');
      if (has('rad_out') && !has('rad_in')) g += `<g transform="translate(380 470)"><rect width="70" height="36" rx="5" fill="#b86f2d"/><text x="35" y="22" text-anchor="middle" font-size="8" fill="#fff">radiateur</text></g>` + spot('radside', 380, 466, 80, 44, 'Radiateur posé sur le tapis');
    }
    return `<svg viewBox="0 0 800 520" class="rp-svg" role="img" aria-label="Établi de réparation">${g}</svg>`;
  }

  /* ---------- moteur de la simulation ---------- */
  function jouer(v, T) {
    const s = new Set(), log = [];
    let outil = 'main', fautes = 0, coups = 0, dernier = null, guide = (() => { try { return localStorage.getItem('h51-rp-guide') !== 'off'; } catch { return true; } })();
    const com = T.sansOuverture ? [{ z: 'tapis', t: 'bracelet', no: ['esd'], set: ['esd'], msg: 'Bracelet antistatique relié au tapis.' }] : communes(T.fin, { avantArret: T.avantArret, avantOuverture: T.avantOuverture }), spe = T.actions();
    let phase = 'diag', vus = [], anim = null;
    const toutes = [...com, ...spe];
    // ordre idéal d'une intervention, pour le mode guidé
    const iReco = com.findIndex(a => a.z === 'conn' && (a.req || []).includes('batt_deco'));
    const ideal = (T.sansOuverture ? spe : [...spe.filter(a => a.z === 'power' && !a.faute && !a.del), ...com.slice(0, iReco), ...spe.filter(a => a.z !== 'power'), ...com.slice(iReco)]).filter(a => !a.faute && !a.del);
    const possible = a => (a.req || []).every(f => s.has(f)) && (a.no || []).every(f => !s.has(f)) && (a.danger || []).every(f => s.has(f));
    const prochaine = () => ideal.find(possible);
    const outils = [...COMMUNS, ...(T.outilsPlus || []), ...T.pieces];
    const ecrire = (txt, type) => { log.unshift([type, txt]); dernier = [type, txt]; };
    let zoneClic = null;
    function clic(z) {
      coups++; zoneClic = z;
      const memes = toutes.filter(a => a.z === z && a.t === outil);
      const ok = memes.find(a => !a.faute && (a.req || []).every(f => s.has(f)) && (a.no || []).every(f => !s.has(f)));
      const faute = memes.find(a => a.faute && (a.req || []).every(f => s.has(f)) && (a.no || []).every(f => !s.has(f)));
      if (ok) {
        const manque = (ok.danger || []).filter(f => !s.has(f));
        if (manque.length) { fautes++; ecrire(manque.includes('batt_deco') ? '⚡ STOP ! La batterie est encore connectée : toucher un composant sous tension peut griller la carte mère ou provoquer un court-circuit. Déconnecte-la d\'abord (spatule sur le connecteur).' : '⚡ Sans bracelet antistatique, une décharge peut détruire la puce sans bruit. Relie-toi au tapis ESD.', 'faute'); }
        else { (ok.set || []).forEach(f => s.add(f)); (ok.del || []).forEach(f => s.delete(f)); ecrire(ok.msg, 'ok'); anim = z; }
      } else if (faute) { fautes++; ecrire('✘ ' + faute.faute, 'faute'); }
      else {
        const attente = memes.find(a => !a.faute && (a.no || []).every(f => !s.has(f)));
        if (attente) { const m = (attente.req || []).filter(f => !s.has(f)); ecrire('⏳ ' + (attente.attente || 'Pas encore : il faut d\'abord ' + m.map(f => LIB[f] || f).join(', ') + '.'), 'info'); }
        else if (toutes.some(a => a.z === z)) ecrire(`🤔 Rien à faire ici avec : ${OUTILS[outil][1]}.`, 'info');
        else ecrire('🤔 Rien à faire sur cette pièce pour cette réparation.', 'info');
      }
      if (s.has('fini')) return terminer();
      dessiner();
    }
    function terminer() {
      const etoiles = fautes === 0 ? 3 : fautes <= 2 ? 2 : 1, st = load(); st.faits ||= {};
      const avant = st.faits[T.id] || 0; if (etoiles > avant) st.faits[T.id] = etoiles; st.total = (st.total || 0) + 1;
      const piece = T.pieces.filter(p => PRIX[p]).reduce((a, p) => a + PRIX[p], 0), mo = T.sansOuverture ? 15 : 45, remise = Math.min(mo, fautes * 10), facture = piece + mo - remise;
      st.caisse = (st.caisse || 0) + facture; st.notes = [...(st.notes || []), etoiles].slice(-50); save(st);
      if (st.caisse >= 500) H.journal?.earn('atelier-rentable');
      H.journal?.log('reparation', `Réparation « ${T.titre} » pour ${T.client} : ${'★'.repeat(etoiles)}${'☆'.repeat(3 - etoiles)} (${fautes} erreur(s))`);
      H.journal?.earn('reparateur'); if (TICKETS.every(t => (st.faits[t.id] || 0) >= 3)) H.journal?.earn('maitre-reparateur');
      H.ambiance?.announce?.(`Atelier réparation : l'ordinateur de ${T.client} est réparé. Il peut passer le récupérer.`);
      H.$('#rp-zone', v).innerHTML = `<div class="card rp-fin"><div class="rp-etoiles">${'★'.repeat(etoiles)}<span>${'★'.repeat(3 - etoiles)}</span></div><h2>Réparation terminée</h2><p><b>Test final :</b> ${T.resultat}</p><p>${fautes === 0 ? 'Aucune erreur : du travail de pro.' : `${fautes} erreur(s) pendant l'intervention. Relis le journal ci-dessous pour voir ce qui aurait pu mal tourner.`}</p><div class="rp-facture"><b>🧾 Facture</b><span>Pièce${piece ? '' : ' (aucune)'}</span><span>${piece} €</span><span>Main-d'œuvre</span><span>${mo} €</span>${remise ? `<span>Geste commercial (erreurs)</span><span>−${remise} €</span>` : ''}<b>Total</b><b>${facture} €</b></div><p class="hint">${coups} gestes · caisse de l'atelier : <b>${st.caisse} €</b></p><div class="row"><button class="btn primary" id="rp-retour">Retour aux tickets</button><button class="btn" id="rp-rejouer">Refaire cette réparation</button></div></div><div class="card"><h3>Journal d'intervention</h3><ol class="rp-log">${log.map(([t, x]) => `<li class="${t}"></li>`).join('')}</ol></div>`;
      H.$$('.rp-log li', v).forEach((li, k) => li.textContent = log[k][1]);
      H.$('#rp-retour', v).onclick = () => H.rerender(); H.$('#rp-rejouer', v).onclick = () => jouer(v, T);
    }
    function dessiner() {
      const zone = H.$('#rp-zone', v);
      const nx = prochaine();
      zone.innerHTML = `<div class="rp-ticket card"><b>${T.emoji} Ticket : ${T.titre}</b> · ${T.client}<p class="hint" style="margin:4px 0">${T.plainte}</p><p style="margin:0"><b>Diagnostic :</b> ${T.diag}</p></div>
        <div class="rp-guide-bar"><div class="rp-etape">${guide && nx ? `👉 <b>Étape suivante :</b> prends <b>${OUTILS[nx.t][0]} ${OUTILS[nx.t][1]}</b>, puis clique sur <b>${ZNOM[nx.z] || nx.z}</b>.` : guide ? '👉 Tout est prêt.' : '🎓 Mode expert : aucune aide, à toi de jouer.'}</div><label class="rp-switch"><input type="checkbox" id="rp-guide" ${guide ? 'checked' : ''}> Mode guidé</label></div>
        <div class="rp-layout"><div class="rp-etabli" style="--curseur:url(&quot;data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='34' height='34'><text y='26' font-size='26'>${OUTILS[outil][0]}</text></svg>`)}&quot;) 4 4">${svg(T, s, anim)}${dernier ? `<div class="rp-bulle rpb-${dernier[0]}" role="status"></div>` : ''}<p class="hint">En main : <b>${OUTILS[outil][0]} ${OUTILS[outil][1]}</b> · Erreurs : <b>${fautes}</b> · Choisis un outil à droite, puis clique sur l'ordinateur.</p></div>
          <div class="rp-cote"><div class="card"><h3>Outils et pièces</h3><div class="rp-outils">${outils.map(k => `<button class="rp-outil ${k === outil ? 'on' : ''} ${T.pieces.includes(k) || k === 'cle' ? 'piece' : ''}" data-o="${k}" title="${OUTILS[k][1]}"><span>${OUTILS[k][0]}</span>${OUTILS[k][1]}</button>`).join('')}</div></div>
          <div class="card"><h3>Journal d'intervention</h3><ol class="rp-log" aria-live="polite"></ol><button class="btn" id="rp-abandon">Abandonner</button></div></div></div>`;
      anim = null;
      if (dernier) H.$('.rp-bulle', zone).textContent = dernier[1];
      if (guide && nx) { H.$(`.rp-hot[data-z="${nx.z}"]`, zone)?.classList.add('guide'); H.$(`.rp-outil[data-o="${nx.t}"]`, zone)?.classList.add('guide'); }
      if (zoneClic && dernier) { const h = H.$(`.rp-hot[data-z="${zoneClic}"]`, zone); h?.classList.add('flash-' + dernier[0]); zoneClic = null; }
      H.$('#rp-guide', zone).onchange = e => { guide = e.target.checked; try { localStorage.setItem('h51-rp-guide', guide ? 'on' : 'off'); } catch {} dessiner(); };
      const ol = H.$('.rp-log', zone); log.slice(0, 8).forEach(([t, x]) => { const li = document.createElement('li'); li.className = t; li.textContent = x; ol.appendChild(li); });
      H.$$('.rp-outil', zone).forEach(b => b.onclick = () => { outil = b.dataset.o; dessiner(); });
      H.$$('.rp-hot', zone).forEach(h => { h.onclick = () => clic(h.dataset.z); h.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); clic(h.dataset.z); } }; });
      H.$('#rp-abandon', zone).onclick = () => H.rerender();
    }
    function diagnostic() {
      const zone = H.$('#rp-zone', v);
      zone.innerHTML = `<div class="rp-ticket card"><b>${T.emoji} Ticket : ${T.titre}</b> · ${T.client}<p style="margin:6px 0 0"><i>${T.plainte}</i></p></div>
        <div class="rp-layout"><div class="card"><h3>🔎 Étape 1 : le diagnostic</h3><p>Avant de toucher un tournevis, on cherche la cause. Lance les examens qui te semblent utiles, puis choisis ton diagnostic. Un mauvais diagnostic coûte une erreur.</p>
          <div class="rp-examens">${T.examens.map(([e, n], k) => `<button class="btn" data-x="${k}">${e} ${n}</button>`).join('')}</div><ul class="rp-resultats"></ul></div>
          <div class="card"><h3>Ton diagnostic</h3><div class="rp-choix">${T.choix.map(([t], k) => `<button class="rp-c" data-c="${k}">${t}</button>`).join('')}</div><div id="rp-dfb" class="rp-bulle" hidden></div><button class="btn" id="rp-abandon">Abandonner</button></div></div>`;
      const res = H.$('.rp-resultats', zone);
      const montrer = () => { res.innerHTML = ''; vus.forEach(k => { const li = document.createElement('li'); li.innerHTML = `<b></b> `; li.querySelector('b').textContent = T.examens[k][0] + ' ' + T.examens[k][1] + ' :'; li.append(T.examens[k][2]); res.appendChild(li); }); };
      montrer();
      H.$$('[data-x]', zone).forEach(b => { if (vus.includes(+b.dataset.x)) b.disabled = true; b.onclick = () => { coups++; vus.push(+b.dataset.x); b.disabled = true; montrer(); }; });
      H.$$('.rp-c', zone).forEach(b => b.onclick = () => {
        const [t, ok, pourquoi] = T.choix[+b.dataset.c], fb = H.$('#rp-dfb', zone); fb.hidden = false;
        if (!vus.length) { fb.className = 'rp-bulle rpb-info'; fb.textContent = '⏳ Lance au moins un examen avant de conclure : un diagnostic se prouve.'; return; }
        if (ok) { phase = 'repa'; ecrire('✔ Diagnostic juste : ' + t + '.', 'ok'); ecrire(T.sansOuverture ? 'Ordinateur posé sur l\'établi. Choisis la bonne pièce et branche-la.' : 'Ordinateur posé sur l\'établi. Commence par le mettre en sécurité.', 'info'); dessiner(); scrollTo({ top: 0 }); }
        else { fautes++; b.disabled = true; b.classList.add('faux'); fb.className = 'rp-bulle rpb-faute'; fb.textContent = '✘ ' + pourquoi; ecrire('✘ Mauvais diagnostic : ' + t + '. ' + pourquoi, 'faute'); }
      });
      H.$('#rp-abandon', zone).onclick = () => H.rerender();
    }
    diagnostic();
  }

  H.view('reparation', {
    title: 'Atelier réparation', icon: 'reparation', sub: 'Démontage, remontage et vraies réparations', zone: 'Annexes',
    render(v) {
      const st = load(), f = st.faits || {};
      v.innerHTML = `<div class="room-head"><div><div class="stencil" style="color:#56ccf2">Annexes du hangar</div><h1>Atelier réparation</h1><p>Le comptoir où les clients déposent leurs ordinateurs en panne. Sur l'établi, tu démontes vis par vis, tu remplaces la batterie, nettoies le ventilateur, changes la pâte thermique ou ajoutes de la mémoire, puis tu remontes et tu testes. Comme dans un vrai atelier, l'ordre des gestes compte et chaque erreur est notée.</p></div>${H.banner('reparation', '#56ccf2')}</div>
        <div id="rp-zone"><div class="stats"><div class="stat"><b>${st.total || 0}</b><span>réparations effectuées</span></div><div class="stat"><b>${Object.values(f).filter(x => x >= 3).length} / ${TICKETS.length}</b><span>tickets à 3 étoiles</span></div><div class="stat"><b>${st.caisse || 0} €</b><span>dans la caisse</span></div><div class="stat"><b>${st.notes?.length ? (st.notes.reduce((a, b) => a + b, 0) / st.notes.length).toFixed(1) + ' ★' : '—'}</b><span>réputation de l'atelier</span></div></div>
          <h3>Tickets en attente au comptoir</h3><div class="rp-tickets">${TICKETS.map(t => `<button class="card rp-tk" data-t="${t.id}"><span class="rp-emoji">${t.emoji}</span><div><b>${t.titre}</b><span class="hint">${t.client} · difficulté ${'●'.repeat(t.diff)}${'○'.repeat(3 - t.diff)}</span><p>${t.plainte}</p><span class="rp-best">${f[t.id] ? '★'.repeat(f[t.id]) + '☆'.repeat(3 - f[t.id]) : 'Pas encore réparé'}</span></div></button>`).join('')}</div>
          <div class="card"><h3>Les règles d'or de l'atelier</h3><ol class="ax-list"><li>Diagnostiquer avant de démonter : on ne démonte jamais pour rien.</li><li>Éteindre complètement et débrancher le chargeur.</li><li>Se relier au tapis antistatique.</li><li>Ranger chaque vis à sa place (longues et courtes ne sont pas interchangeables).</li><li>Ouvrir avec du plastique, jamais avec du métal.</li><li><b>Déconnecter la batterie en premier</b>, la reconnecter en dernier.</li><li>Sauvegarder les données du client avant toute intervention sur un disque.</li></ol></div></div>`;
      H.$$('.rp-tk', v).forEach(b => b.onclick = () => { const T = TICKETS.find(t => t.id === b.dataset.t); jouer(v, T); scrollTo({ top: 0 }); });
    },
  });
  H.reparation = { TICKETS };
})();
