// Salle 23 — Salle de crise : exercices de réponse à incident
(() => {
  // chaque choix : [texte, minutes, points, impact (+ aggrave / - limite), explication]
  const SCENARIOS = [
    { id: 'rancon', titre: 'Vendredi 17 h 42 : rançongiciel', start: [17, 42],
      intro: 'Valdorne Logistique, PME fictive de 80 salariés. La comptable appelle : ses fichiers ont tous l\'extension .h51lock et un fichier LISEZ-MOI.txt réclame 3 bitcoins. Deux autres postes affichent la même chose. Tu es le référent sécurité de permanence.',
      steps: [
        { q: 'Première action ?', c: [
          ['Isoler du réseau les postes touchés (câble débranché, Wi-Fi coupé) sans les éteindre', 5, 20, -2, 'Bon réflexe : on stoppe la propagation tout en gardant la mémoire vive, utile à l\'enquête.'],
          ['Éteindre tous les PC de l\'entreprise au bouton', 10, 5, -1, 'Ça freine la propagation, mais on perd la mémoire vive (clés de chiffrement parfois, processus malveillants) et on paralyse tout le monde.'],
          ['Lancer un scan antivirus complet sur les postes touchés', 40, -10, 3, 'Pendant 40 minutes, le rançongiciel continue de chiffrer et de se propager. L\'isolement d\'abord.'],
          ['Payer tout de suite pour récupérer les fichiers', 30, -25, 2, 'Payer ne garantit rien, finance le crime et fait de toi une cible récurrente. Les autorités (ANSSI, police) le déconseillent.'],
        ] },
        { q: 'Les postes sont isolés. Et maintenant ?', c: [
          ['Prévenir la direction et ouvrir une main courante horodatée de toutes les actions', 10, 15, 0, 'Indispensable : la direction décide (communication, juridique, budget), et la main courante servira au rapport et à l\'assurance.'],
          ['Réparer seul en silence pour ne pas inquiéter', 20, -15, 1, 'Une crise se gère en équipe et avec la direction : décisions, obligations légales, communication. Le silence fait perdre du temps et peut engager ta responsabilité.'],
          ['Publier un message d\'alerte sur les réseaux sociaux de l\'entreprise', 10, -10, 1, 'Trop tôt et sans validation : la communication externe se prépare avec la direction.'],
        ] },
        { q: 'Le serveur de fichiers commence à afficher des fichiers .h51lock. Que fais-tu ?', c: [
          ['Couper le serveur du réseau et désactiver les partages, puis désactiver le compte utilisé pour chiffrer', 10, 20, -3, 'Le compte qui chiffre les partages est souvent un compte volé : le désactiver coupe l\'attaquant.'],
          ['Restaurer tout de suite la dernière sauvegarde sur le serveur', 30, -10, 2, 'Si l\'attaquant est toujours dans le réseau, il rechiffrera la restauration — et peut-être les sauvegardes elles-mêmes.'],
          ['Attendre de voir jusqu\'où ça va pour mesurer l\'ampleur', 30, -20, 4, 'Chaque minute d\'attente = des fichiers chiffrés en plus.'],
        ] },
        { q: 'Qui faut-il prévenir à l\'extérieur ?', c: [
          ['Le prestataire de réponse à incident / l\'assurance cyber, puis porter plainte et, si des données personnelles sont touchées, notifier la CNIL sous 72 h', 15, 20, 0, 'C\'est le bon ordre. cybermalveillance.gouv.fr oriente vers des prestataires, la plainte permet l\'enquête, et le RGPD impose la notification CNIL sous 72 h en cas de risque pour les personnes.'],
          ['Personne : on est capables de gérer en interne', 0, -15, 1, 'Les obligations légales (plainte, CNIL) ne sont pas optionnelles, et un appui extérieur gagne souvent des heures précieuses.'],
          ['Contacter les attaquants par la messagerie du LISEZ-MOI pour négocier', 20, -15, 1, 'La négociation, si elle a lieu, se fait avec des spécialistes et après décision de la direction — jamais en premier réflexe.'],
        ] },
        { q: 'Avant de restaurer, que vérifie-t-on ?', c: [
          ['Trouver le point d\'entrée (mail piégé, RDP exposé, compte VPN volé) et le fermer, changer les mots de passe, vérifier que les sauvegardes sont saines', 60, 25, -2, 'Sans ça, l\'attaquant revient le lendemain. On restaure sur un système propre, depuis une sauvegarde hors ligne vérifiée.'],
          ['Rien, on restaure vite pour reprendre l\'activité', 20, -15, 3, 'Reprise rapide… et re-chiffrement probable dans les jours suivants.'],
          ['Réinstaller seulement les trois postes touchés', 40, 5, 1, 'C\'est utile, mais le serveur et les comptes compromis restent à traiter.'],
        ] },
        { q: 'Lundi matin, tout est restauré. Dernière étape ?', c: [
          ['Retour d\'expérience : chronologie, causes, actions (MFA, sauvegardes hors ligne, fermeture du RDP, sensibilisation) avec des responsables et des dates', 30, 20, 0, 'Le retour d\'expérience transforme la crise en améliorations concrètes. C\'est ce qui évite la suivante.'],
          ['Tourner la page sans en parler', 0, -10, 1, 'Les mêmes causes produiront les mêmes effets.'],
          ['Sanctionner la personne qui a ouvert le mail piégé', 10, -15, 0, 'Chercher un coupable décourage les signalements futurs. On corrige le système, pas la personne.'],
        ] },
      ] },
    { id: 'compte', titre: 'Mardi 9 h 10 : la messagerie du directeur', start: [9, 10],
      intro: 'Des fournisseurs de Valdorne reçoivent depuis la boîte du directeur un mail : « Nouveau RIB pour nos paiements, merci de mettre à jour ». Le directeur n\'a rien envoyé.',
      steps: [
        { q: 'Première action ?', c: [
          ['Réinitialiser le mot de passe du directeur, fermer toutes ses sessions et révoquer les jetons', 10, 20, -2, 'On coupe l\'accès de l\'attaquant tout de suite, y compris les sessions déjà ouvertes.'],
          ['Lui demander de changer son mot de passe quand il aura le temps', 60, -10, 2, 'Pendant ce temps, l\'attaquant continue d\'envoyer des mails depuis sa boîte.'],
          ['Supprimer les mails envoyés pour effacer le problème', 10, -20, 1, 'On détruit des preuves, et les destinataires les ont déjà reçus.'],
        ] },
        { q: 'Que regarder dans sa boîte ?', c: [
          ['Les règles de transfert et de tri créées récemment, les applications autorisées et les connexions (pays, IP)', 20, 25, -2, 'Les attaquants créent souvent une règle qui transfère ou cache les réponses. Sans la supprimer, ils restent informés.'],
          ['Seulement la corbeille', 10, 0, 1, 'Insuffisant : les règles cachées et les applications OAuth autorisées sont les vrais points de persistance.'],
          ['Rien, le mot de passe est changé, c\'est fini', 0, -15, 2, 'Une règle de transfert ou une application autorisée garde l\'accès malgré le nouveau mot de passe.'],
        ] },
        { q: 'Les fournisseurs ?', c: [
          ['Les appeler (pas par mail) pour annuler le changement de RIB et vérifier qu\'aucun virement n\'est parti', 20, 25, -3, 'Le téléphone, à un numéro connu, est le seul canal sûr ici. Si un virement est parti, la banque peut parfois le bloquer dans les premières heures.'],
          ['Leur répondre par mail depuis la boîte du directeur', 5, -10, 1, 'La boîte n\'est peut-être plus sûre, et l\'attaquant lit peut-être encore les réponses.'],
          ['Ne rien leur dire pour éviter de perdre leur confiance', 0, -25, 4, 'Un fournisseur qui paie le mauvais compte, c\'est de l\'argent perdu et une confiance perdue bien plus grave.'],
        ] },
        { q: 'Comment éviter que ça recommence ?', c: [
          ['Activer la double authentification pour tous, alerter sur les nouvelles règles de transfert, procédure « tout changement de RIB se confirme par téléphone »', 20, 25, -1, 'MFA + détection + procédure métier : les trois couches qui arrêtent cette fraude au président.'],
          ['Imposer des mots de passe de 30 caractères changés chaque mois', 10, -5, 0, 'Les changements fréquents poussent aux mots de passe prévisibles. La MFA est bien plus efficace.'],
          ['Interdire les mails externes au directeur', 5, -10, 0, 'Irréaliste et inutile : le problème venait d\'un compte volé, pas des mails reçus.'],
        ] },
      ] },
  ];

  function play(root, sc) {
    let step = 0, score = 0, impact = 2, mins = sc.start[0] * 60 + sc.start[1];
    const log = [], maxScore = sc.steps.reduce((a, s) => a + Math.max(...s.c.map(c => c[2])), 0);
    const clock = m => `${String(Math.floor(m / 60) % 24).padStart(2, '0')} h ${String(m % 60).padStart(2, '0')}`;
    const draw = (fb) => {
      const s = sc.steps[step], imp = Math.max(0, Math.min(10, impact));
      root.innerHTML = `<div class="crise-hud"><div><span class="hint" style="margin:0">Heure</span><b class="mono">${clock(mins)}</b></div><div><span class="hint" style="margin:0">Étape</span><b>${Math.min(step + 1, sc.steps.length)}/${sc.steps.length}</b></div><div style="flex:1"><span class="hint" style="margin:0">Gravité de la situation</span><div class="meter" style="height:14px"><i style="width:${imp * 10}%;background:var(--${imp >= 6 ? 'bad' : imp >= 3 ? 'warn' : 'ok'})"></i></div></div><div><span class="hint" style="margin:0">Score</span><b>${score}</b></div></div>
        ${fb ? `<div class="card crise-fb ${fb[2] > 0 ? 'good' : 'bad'}"><b>${fb[2] > 0 ? '✔' : '✘'} ${H.esc(fb[0])}</b><p style="margin:6px 0 0">${H.esc(fb[4])}</p><p class="hint" style="margin:4px 0 0">+${fb[1]} min · ${fb[2] > 0 ? '+' : ''}${fb[2]} points</p></div>` : ''}
        ${step < sc.steps.length ? `<div class="card"><h3>${H.esc(s.q)}</h3><div class="crise-choices">${s.c.map((c, i) => `<button class="btn crise-c" data-i="${i}">${H.esc(c[0])}</button>`).join('')}</div></div>` : ''}`;
      if (step >= sc.steps.length) return end();
      H.$$('.crise-c', root).forEach(b => b.onclick = () => {
        const c = s.c[+b.dataset.i]; score += c[2]; impact += c[3]; mins += c[1];
        log.push({ t: clock(mins), q: s.q, c, best: s.c.reduce((a, x) => x[2] > a[2] ? x : a) });
        step++; draw(c);
      });
    };
    const end = () => {
      const pct = Math.max(0, Math.round(score / maxScore * 100)), grade = pct >= 85 ? ['Gestion exemplaire', 'ok'] : pct >= 60 ? ['Crise maîtrisée', 'ok'] : pct >= 30 ? ['Crise subie', 'warn'] : ['Catastrophe', 'bad'];
      const div = document.createElement('div');
      div.innerHTML = `<div class="card"><div class="row" style="justify-content:space-between"><h3 style="margin:0">Bilan : ${grade[0]}</h3><span class="tag ${grade[1]}" style="font-size:16px;padding:3px 12px">${pct} %</span></div>
        <p class="hint">Fin de crise à ${clock(mins)} · gravité finale ${Math.max(0, Math.min(10, impact))}/10</p>
        <h3 style="margin-top:12px">Retour d'expérience</h3>${log.map(l => `<div class="crise-rx"><span class="mono hint" style="margin:0">${l.t}</span><div><b>${H.esc(l.q)}</b><div>${l.c === l.best ? '<span class="tag ok">meilleur choix</span>' : '<span class="tag warn">à revoir</span>'} ${H.esc(l.c[0])}</div>${l.c !== l.best ? `<div class="hint" style="margin:2px 0 0">Mieux : ${H.esc(l.best[0])}</div>` : ''}</div></div>`).join('')}
        <div class="row" style="margin-top:12px"><button class="btn primary" id="cr-again">Rejouer</button></div></div>`;
      root.appendChild(div);
      H.$('#cr-again', root).onclick = () => play(root, sc);
      H.setResult(`Exercice de crise « ${sc.titre} » (${pct} %)`, log.map(l => `${l.t} ${l.q} → ${l.c[0]}`).join('\n'));
      if (pct >= 80) H.journal?.earn('gestionnaire');
      div.firstElementChild.appendChild(H.askBtn(() => 'Analyse mes décisions pendant cet exercice de crise et dis-moi ce que je dois retenir'));
    };
    draw();
  }

  H.register('crise', {
    num: '23', name: 'Salle de crise', tools: 'Exercices minutés · Décisions · Retour d\'expérience',
    intro: 'Une grande table, des téléphones, un paperboard et une horloge murale qui ne pardonne pas. Ici on s\'entraîne à prendre les bonnes décisions quand tout brûle.',
    render(v) {
      H.tabs(v, SCENARIOS.map(sc => ({ id: sc.id, label: sc.titre, render(b) {
        b.innerHTML = `<div class="card"><h3>${H.esc(sc.titre)}</h3><p style="margin:0">${H.esc(sc.intro)}</p><p class="hint">Scénario fictif. Chaque décision prend du temps et fait évoluer la gravité ; à la fin, un retour d'expérience compare tes choix aux meilleures pratiques.</p><button class="btn primary" id="cr-go">Commencer l'exercice</button></div><div id="cr-zone"></div>`;
        H.$('#cr-go', b).onclick = () => { H.$('#cr-go', b).remove(); play(H.$('#cr-zone', b), sc); };
      } })));
    },
    SCENARIOS,
    kb: [
      [['crise','incident','reponse','réponse'], 'Les grandes phases de la réponse à incident (NIST) : préparation, détection et analyse, confinement, éradication, restauration, retour d\'expérience. Dans le feu de l\'action, le confinement passe avant tout le reste.'],
      [['rancongiciel','rançongiciel','ransomware','rancon','rançon'], 'Rançongiciel : isoler sans éteindre, protéger les sauvegardes, désactiver les comptes compromis, prévenir la direction, porter plainte. Ne pas payer : rien ne garantit la récupération et l\'argent finance les prochaines attaques.'],
      [['main courante','journal de crise'], 'Pendant une crise, note tout dans une main courante horodatée : qui a fait quoi, à quelle heure, sur quelle machine. Elle sert pour l\'enquête, l\'assurance, la CNIL, la plainte et le retour d\'expérience.'],
      [['cnil','rgpd','72'], 'En cas de violation de données personnelles présentant un risque, le RGPD impose de notifier la CNIL dans les 72 heures, et d\'informer les personnes concernées si le risque est élevé.'],
      [['cybermalveillance','anssi','plainte'], 'Pour une PME en France : cybermalveillance.gouv.fr oriente vers des prestataires labellisés, et une plainte peut être déposée au commissariat, à la gendarmerie ou via la plateforme THESEE. Les opérateurs importants s\'adressent au CERT-FR (ANSSI).'],
      [['fraude au president','président','rib','bec'], 'Fraude au président / au faux RIB : un compte de messagerie volé ou usurpé demande un virement ou un changement de coordonnées bancaires. La parade la plus efficace est une procédure : tout changement de RIB se vérifie par téléphone, à un numéro déjà connu.'],
    ],
  });
})();
