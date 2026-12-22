// Commandement des opérations : COMMANDER 51, Briefing Room, Situation Room, Operations Board.
// Les quatre salles partagent un même état (h51-ops) : une opération se brief, se planifie, puis se lance depuis COMMANDER 51.
(() => {
  const { lire, ecrire, bulle } = H.kit;
  const C = '#dc2626', tete = H.kit.tete('Commandement des opérations', '🎖️', C), K$ = H.kit.caisse('h51-ops-gains');
  const log = t => H.journal?.log('operation', t), earn = b => H.journal?.earn(b);
  const go = v => H.$$('[data-go]', v).forEach(b => b.onclick = () => { location.hash = b.dataset.go; });
  const garde = (v, id) => { const j = {}; v._jeton = j; return () => v._jeton === j && H.current === id; };
  const DOPS = () => ({ briefes: {}, plans: {}, crises: {}, lances: {}, autor: {}, ordres: [], crisesHisto: [], posture: 'normal' });
  const ops = () => Object.assign(DOPS(), lire('h51-ops', DOPS()));
  const sauver = s => { s.ordres = (s.ordres || []).slice(0, 40); ecrire('h51-ops', s); };
  const ordre = (s, txt) => { s.ordres.unshift([Date.now(), txt]); };
  const melange = (n, cle) => { const r = H.kit.rng(cle), a = [...Array(n).keys()]; for (let k = n - 1; k > 0; k--) { const j = Math.floor(r() * (k + 1)); [a[k], a[j]] = [a[j], a[k]]; } return a; };
  const hhmm = t => new Date(t).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  const DUREE = 60000, PIPE = ['brief', 'plan', 'autor', 'pret', 'cours', 'fini']; // une opération lancée dure une minute

  /* ---------------- les cinq opérations, communes aux quatre salles ---------------- */
  const EQUIPES = { red: ['⚔️', 'Équipe rouge', '#ef4444'], blue: ['🛡️', 'Équipe bleue', '#3b82f6'], infra: ['🏗️', 'Infrastructure', '#f59e0b'], comms: ['📣', 'Communication', '#a855f7'], jur: ['⚖️', 'Juridique', '#64748b'] };
  const OPS = [
    { id: 'verrou', e: '🏢', nom: 'Opération Verrou', but: 'Test d\'intrusion autorisé chez une PME cliente, l\'imprimerie Valmont', equipe: ['samir', 'hugo', 'ines', 'agnes'], limite: 10,
      taches: [['autor', 'Faire signer l\'autorisation et le périmètre', 'jur', 1, []], ['recon', 'Reconnaissance', 'red', 2, ['autor']], ['veille', 'Surveiller les alertes du client pendant le test', 'blue', 4, ['autor']], ['exploit', 'Exploitation des failles trouvées', 'red', 2, ['recon']], ['rapport', 'Rédiger le rapport', 'red', 1, ['exploit']], ['restit', 'Restitution au client', 'comms', 1, ['rapport']]],
      brief: [['agnes', 'Bonjour à tous. Le client Valmont nous demande un test d\'intrusion sur son réseau de bureau. Hugo mène l\'attaque, Inès surveille côté défense.'], ['hugo', 'J\'ai déjà repéré leur site web et deux adresses IP publiques. Je peux commencer ce soir ?'],
        ['?', 'samir', 'Avant de toucher au moindre système du client, de quoi a-t-on absolument besoin ?', ['D\'une autorisation écrite et signée qui fixe le périmètre et les dates', 'D\'un simple accord oral du stagiaire du client', 'De rien, le client a payé'], 0, 'Sans autorisation écrite, un test d\'intrusion est une intrusion tout court, punie par la loi. Le document fixe aussi ce qui est autorisé ou interdit.'],
        ['ines', 'Le périmètre couvre les deux IP et le Wi-Fi invité. Leur serveur de paie est hébergé chez un prestataire.'],
        ['?', 'samir', 'Hugo trouve un accès au serveur de paie du prestataire. Que fait-il ?', ['Il s\'arrête : ce serveur est hors périmètre, il le signale au client', 'Il fouille quand même, c\'est pour la bonne cause', 'Il télécharge les fiches de paie comme preuve'], 0, 'Hors périmètre veut dire interdit, même si c\'est facile. On documente la découverte et on prévient le client, qui en parlera à son prestataire.'],
        ['?', 'agnes', 'Pendant l\'exploitation, l\'imprimante principale du client plante. Quelle est la bonne réaction ?', ['Appliquer la procédure d\'arrêt prévue et prévenir tout de suite le contact du client', 'Continuer en silence et espérer que personne ne remarque', 'Redémarrer l\'imprimante à distance sans rien dire'], 0, 'Les règles d\'engagement prévoient un contact d\'urgence et des critères d\'arrêt. On prévient, on arrête, on reprend seulement avec l\'accord du client.'],
        ['hugo', 'Compris : autorisation, périmètre, et numéro d\'urgence dans ma poche.']] },
    { id: 'antidote', e: '🔒', nom: 'Opération Antidote', but: 'Réponse à un rançongiciel chez un client, la clinique Saint-Aurèle', equipe: ['sofia', 'ines', 'yanis', 'agnes'], limite: 9,
      taches: [['isol', 'Isoler les machines touchées', 'blue', 1, []], ['cellule', 'Ouvrir la cellule de crise et informer la direction', 'comms', 1, []], ['preuves', 'Collecter les preuves (mémoire, journaux)', 'blue', 2, ['isol']], ['plainte', 'Plainte et notification à la CNIL', 'jur', 1, ['cellule']], ['restaur', 'Restaurer depuis les sauvegardes saines', 'infra', 3, ['preuves']], ['retex', 'Retour d\'expérience', 'comms', 1, ['restaur']]],
      brief: [['agnes', 'La clinique Saint-Aurèle nous appelle : des écrans affichent une demande de rançon. Sofia, tu diriges la réponse.'], ['sofia', 'Une vingtaine de postes sont chiffrés. Le chiffrement progresse encore.'],
        ['?', 'sofia', 'Quelle est la toute première action ?', ['Isoler du réseau les machines touchées, sans les éteindre', 'Éteindre brutalement tous les ordinateurs', 'Payer la rançon pour aller plus vite'], 0, 'On coupe le réseau pour stopper la propagation, mais on laisse les machines allumées : la mémoire contient souvent des preuves et parfois des clés.'],
        ['ines', 'Les sauvegardes du soir sont sur un disque branché au serveur. Il semble chiffré lui aussi.'],
        ['?', 'yanis', 'On retrouve une sauvegarde hors ligne d\'il y a trois jours. On restaure tout de suite ?', ['Non : d\'abord trouver et fermer la porte d\'entrée des attaquants, puis restaurer', 'Oui, tout de suite, le reste attendra', 'Non, il faut tout réinstaller sans jamais utiliser de sauvegarde'], 0, 'Restaurer sans avoir fermé l\'accès initial, c\'est se faire rechiffrer le lendemain. On vérifie aussi que la sauvegarde est saine.'],
        ['?', 'agnes', 'Des données de patients ont pu être volées. Que dit la loi ?', ['Notifier la CNIL sous 72 heures et prévenir les patients si le risque est élevé', 'Rien, puisque ce n\'est pas notre faute', 'Attendre la fin de l\'enquête, même si elle dure des mois'], 0, 'Le RGPD impose de notifier une violation de données à la CNIL dans les 72 heures, et d\'informer les personnes concernées quand le risque est élevé.'],
        ['sofia', 'Isoler, comprendre, restaurer proprement, et dire la vérité. On y va.']] },
    { id: 'onde', e: '📶', nom: 'Opération Onde', but: 'Audit du Wi-Fi des locaux du hangar', equipe: ['lea', 'hugo', 'karim', 'samir'], limite: 10,
      taches: [['autor', 'Valider l\'audit avec la direction', 'jur', 1, []], ['inventaire', 'Inventorier les bornes Wi-Fi', 'infra', 1, ['autor']], ['scan', 'Scanner les réseaux et repérer les bornes pirates', 'red', 2, ['inventaire']], ['test', 'Tester la robustesse du réseau invité', 'red', 2, ['scan']], ['correct', 'Corriger la configuration', 'infra', 2, ['test']], ['annonce', 'Annoncer le nouveau mot de passe invité', 'comms', 1, ['correct']]],
      brief: [['samir', 'On audite notre propre Wi-Fi. Léa connaît les bornes, Hugo joue l\'attaquant.'], ['lea', 'On a 14 bornes officielles. Le réseau des employés et le réseau invité sont séparés… normalement.'],
        ['?', 'samir', 'Hugo voit un réseau « Hangar51-Free » que personne ne connaît. Qu\'est-ce que c\'est probablement ?', ['Un faux point d\'accès installé pour piéger les connexions', 'Un cadeau de l\'opérateur', 'Une borne officielle oubliée, sans danger'], 0, 'Un réseau au nom proche du vrai, ouvert et inconnu, est le signe classique d\'un « evil twin » : on le localise et on le retire.'],
        ['?', 'lea', 'Quel chiffrement exiger pour le réseau des employés ?', ['WPA3, ou WPA2 avec un mot de passe long, et 802.1X si possible', 'WEP, c\'est plus compatible', 'Un réseau ouvert, c\'est plus simple'], 0, 'Le WEP se casse en quelques minutes et un réseau ouvert n\'est pas chiffré. WPA3 est la référence ; 802.1X donne un accès par personne.'],
        ['?', 'karim', 'Depuis le réseau invité, Hugo voit les imprimantes des bureaux. Que faut-il faire ?', ['Cloisonner : le réseau invité ne doit atteindre qu\'Internet', 'Rien, une imprimante n\'est pas dangereuse', 'Couper le Wi-Fi invité pour toujours'], 0, 'Un réseau invité sert à aller sur Internet, pas à voir les machines internes. On isole ses clients entre eux et du reste du réseau.'],
        ['hugo', 'Parfait, je sors mon antenne.']] },
    { id: 'heron', e: '🚀', nom: 'Opération Héron', but: 'Sécuriser le lancement de la navette depuis le Spaceport 51', equipe: ['nora', 'yanis', 'ines', 'agnes'], limite: 9,
      taches: [['audit', 'Auditer le logiciel de vol', 'red', 2, []], ['signe', 'Signer le micrologiciel validé', 'infra', 1, ['audit']], ['soc', 'Surveillance renforcée du centre de contrôle', 'blue', 4, []], ['meteo', 'Point météo et énergie', 'infra', 1, ['signe']], ['presse', 'Préparer la communication du lancement', 'comms', 1, []], ['go', 'Tour de table GO / NO-GO', 'comms', 1, ['meteo', 'presse']]],
      brief: [['agnes', 'Lancement dans cinq jours. Je veux zéro surprise informatique.'], ['yanis', 'Le logiciel de vol a reçu une mise à jour du fournisseur hier.'],
        ['?', 'yanis', 'Comment être sûr que la mise à jour vient bien du fournisseur et n\'a pas été modifiée ?', ['Vérifier sa signature numérique avant de l\'installer', 'Regarder si le fichier a un joli nom', 'L\'installer et voir si ça marche'], 0, 'La signature prouve l\'origine et l\'intégrité du fichier. C\'est la défense de base contre les attaques sur la chaîne d\'approvisionnement.'],
        ['nora', 'Le centre de contrôle sera relié à Internet pour la retransmission vidéo.'],
        ['?', 'ines', 'Quel principe appliquer au réseau du centre de contrôle ?', ['Séparer le réseau de pilotage du réseau de retransmission', 'Tout mettre sur le même réseau, c\'est plus simple', 'Donner le mot de passe aux journalistes'], 0, 'Le pilotage doit rester isolé. La vidéo pour le public passe par un réseau séparé : une faille côté retransmission ne touche pas la navette.'],
        ['?', 'agnes', 'Le jour J, un capteur donne une valeur incohérente. Qui peut dire NO GO ?', ['N\'importe quel responsable de poste, sans avoir à se justifier sur le moment', 'Seulement la directrice', 'Personne, on a promis la date à la presse'], 0, 'Le tour de table GO / NO-GO donne à chaque poste le droit d\'arrêter. Mieux vaut un report qu\'un accident.'],
        ['nora', 'Compris. On lance quand tout le monde dit GO.']] },
    { id: 'miroir', e: '🕵️', nom: 'Opération Miroir', but: 'Enquête sur une fuite de documents internes', equipe: ['sofia', 'margot', 'samir', 'agnes'], limite: 10,
      taches: [['cadre', 'Cadrer l\'enquête avec le juridique et les RH', 'jur', 1, []], ['journaux', 'Extraire les journaux d\'accès aux documents', 'blue', 2, ['cadre']], ['marquage', 'Comparer les versions marquées des documents', 'blue', 2, ['journaux']], ['corr', 'Corriger le partage trop ouvert', 'infra', 1, ['journaux']], ['entretien', 'Entretien avec les personnes concernées', 'jur', 1, ['marquage']], ['info', 'Informer le personnel', 'comms', 1, ['entretien', 'corr']]],
      brief: [['agnes', 'Le plan du projet Eclipse est apparu sur un forum. Je veux savoir comment, sans chasse aux sorcières.'], ['margot', 'Chaque copie remise aux équipes avait un marquage invisible différent.'],
        ['?', 'samir', 'Qui doit être associé dès le début d\'une enquête interne ?', ['Le juridique et les ressources humaines, pour respecter les droits des salariés', 'Personne, il faut rester discret', 'Tout le personnel par email'], 0, 'Une enquête interne touche aux libertés des salariés : elle doit être proportionnée et encadrée, sinon les preuves sont inutilisables.'],
        ['?', 'sofia', 'On trouve que le document était dans un partage ouvert à « tout le monde avec le lien ». Conclusion ?', ['La fuite peut venir de n\'importe qui ayant eu le lien : il faut les journaux d\'accès', 'C\'est forcément le dernier qui l\'a ouvert', 'Ce n\'est pas grave, c\'était seulement un lien'], 0, 'Un lien public peut être transféré sans laisser de trace interne. Les journaux et le marquage disent qui a vraiment accédé à quelle copie.'],
        ['?', 'agnes', 'L\'enquête montre une erreur de partage, pas une malveillance. Que faire ?', ['Corriger la configuration et former, sans sanction disproportionnée', 'Licencier la personne pour l\'exemple', 'Cacher le résultat'], 0, 'Punir une erreur honnête pousse les gens à cacher les suivantes. On corrige le processus et on explique.'],
        ['margot', 'Les marquages sont prêts, je vous les transmets.']] },
  ];
  const OP = id => OPS.find(o => o.id === id);
  const PERS = { samir: ['Samir Haddad', '#3b82f6'], nora: ['Nora Kessler', '#f59e0b'], jmorel: ['Julien Morel', '#a16207'] };
  const av = (id, t = 44) => { const e = H.employes?.trouver?.(id); if (e && H.employes.avatar) return H.employes.avatar(e, t); const p = PERS[id] || [id, '#64748b']; return `<span class="an-av" style="--c:${p[1]};width:${t}px;height:${t}px;font-size:${t * .4}px">${p[0].split(' ').map(x => x[0]).join('')}</span>`; };
  const nomDe = id => H.employes?.trouver?.(id)?.[1] || PERS[id]?.[0] || id;

  // état d'une opération dans le pipeline
  function etatOp(s, o) {
    const l = s.lances[o.id];
    if (l?.fin) return ['fini', '✅ Terminée'];
    if (l) return Date.now() - l.t >= DUREE ? ['fini', '✅ Terminée'] : ['cours', '🟠 En cours'];
    if (!s.briefes[o.id]?.ok) return ['brief', '📋 À briefer'];
    if (!s.plans[o.id]?.ok) return ['plan', '🗓️ À planifier'];
    if (!s.autor?.[o.id]?.ok) return ['autor', '✍️ À autoriser'];
    return ['pret', '🟢 Prête'];
  }
  function cloturer(s) {
    let chg = false;
    OPS.forEach(o => { const l = s.lances[o.id]; if (l && !l.fin && Date.now() - l.t >= DUREE) { const b = s.briefes[o.id], note = Math.round((b.score / b.n) * 60 + (s.plans[o.id].marge >= 1 ? 40 : 25)); l.fin = Date.now(); l.note = note; l.etapes = 5; ordre(s, `${o.e} ${o.nom} terminée : réussite à ${note} %`); log(`${o.nom} terminée (${note} %)`); earn('operation-reussie'); K$.gagner('fin-' + o.id, 6); chg = true; } });
    if (OPS.every(o => s.lances[o.id]?.fin)) earn('toutes-operations');
    if (chg) sauver(s); return s;
  }
  H.ops = { etat: () => cloturer(ops()), lire: ops, sauver, ordre, OPS, OP, etatOp, EQUIPES, av, nomDe, DUREE };

  /* ======================= 1. COMMANDER 51 ======================= */
  const POSTURES = { normal: ['🟢', 'Normale', '#16a34a'], vigilance: ['🟡', 'Vigilance', '#ca8a04'], alerte: ['🔴', 'Alerte', '#dc2626'] };
  H.view('commander-51', {
    title: 'COMMANDER 51', icon: 'commander-51', sub: 'Le tableau de supervision des opérations', zone: 'Commandement des opérations',
    render(v) {
      const ok = garde(v, 'commander-51');
      const draw = msg => {
        const s = cloturer(ops()), evs = H.centreEvenements?.EVS?.filter(e => H.centreEvenements.etat(e) === 'actif') || [], f = H.identite?.faits?.() || {};
        const niveau = Math.min(5, 1 + evs.length * 2 + (s.posture === 'alerte' ? 1 : 0)), P = POSTURES[s.posture];
        const eco = H.economie?.etat?.(), rep = H.reputation?.scores?.(), deps = lire('h51-deps', {}), nbFini = OPS.filter(o => etatOp(s, o)[0] === 'fini').length;
        const charge = Object.keys(EQUIPES).map(k => [k, OPS.filter(o => ['cours'].includes(etatOp(s, o)[0])).reduce((a, o) => a + o.taches.filter(t => t[2] === k).length, 0)]);
        const tuile = (ic, titre, val, sous, salle, alerte) => `<button class="c5-t ${alerte ? 'al' : ''}" data-go="${salle}"><small>${ic} ${titre}</small><b>${val}</b><span>${sous}</span></button>`;
        v.innerHTML = tete('commander-51', '🎖️ COMMANDER 51', 'Le tableau de commandement du hangar. D\'ici, tu supervises toutes les opérations : leur avancement, les crises en cours, la charge des équipes et l\'état des installations. Une opération passe par trois étapes : briefing, planification, puis lancement depuis cette salle.') + bulle(msg) +
          `<div class="c5-bandeau" style="--p:${P[2]}"><div><small>NIVEAU D'ALERTE</small><b class="c5-def">${[1, 2, 3, 4, 5].map(k => `<i class="${k <= niveau ? 'on' : ''}"></i>`).join('')}</b></div><div><small>POSTURE</small><b>${P[0]} ${P[1]}</b></div><div><small>OPÉRATIONS</small><b>${nbFini} / ${OPS.length} terminées</b></div><div><small>HEURE DU HANGAR</small><b id="c5-h">${hhmm(Date.now())}</b></div></div>
          <div class="c5-grille">
            ${tuile('🚨', 'Crises en cours', evs.length, evs.length ? evs.map(e => e[2]).join(', ') : 'aucune', 'centre-evenements', evs.length)}
            ${tuile('🗺️', 'Exercices de crise', Object.keys(s.crises).length + ' / 3', 'Situation Room', 'situation-room')}
            ${tuile('🪙', 'Crédits', Math.round(eco?.credits || 0), 'économie interne', 'economie')}
            ${tuile('📈', 'Portefeuille', Math.round(H.bourse ? H.bourse.valeur(H.bourse.etat()) : 0) + ' cr', 'bourse du hangar', 'bourse')}
            ${tuile('🏅', 'Meilleure réputation', rep ? Math.max(...Object.values(rep)) + ' pts' : '—', 'organisations', 'reputation')}
            ${tuile('⚔️', 'Département', deps.moi ? { def: 'Défense', off: 'Offensif', infra: 'Infra', rech: 'Recherche', log: 'Logistique' }[deps.moi] : '—', 'Department Wars', 'guerre-departements')}
            ${tuile('🛂', 'Salles explorées', f.visites || 0, (f.badges || 0) + ' succès', 'passeport')}
            ${tuile('🚀', 'Spaceport', f.lance ? 'Lancé' : 'Au sol', 'Spaceport 51', 'spaceport-51')}
          </div>
          <div class="card"><h3>🎯 Opérations</h3><div class="c5-ops">${OPS.map(o => { const [k, lib] = etatOp(s, o), l = s.lances[o.id], pc = l ? Math.min(100, (Date.now() - l.t) / DUREE * 100) : 0; return `<div class="c5-op ${k}"><span class="c5-e">${o.e}</span><div class="c5-i"><b>${o.nom}</b><small>${o.but}</small><div class="c5-pipe">${PIPE.map((x, i) => `<i class="${PIPE.indexOf(k) >= i ? 'on' : ''}">${['Briefing', 'Plan', 'Autorisation', 'Prête', 'En cours', 'Terminée'][i]}</i>`).join('')}</div>${k === 'cours' ? `<div class="meter"><i style="width:${pc}%;background:#f59e0b"></i></div>` : ''}${l?.note ? `<small>Réussite : <b>${l.note} %</b></small>` : ''}</div><div class="c5-act">${k === 'brief' ? `<button class="btn" data-go="briefing-room">📋 Briefer</button>` : k === 'plan' ? `<button class="btn" data-go="operations-board">🗓️ Planifier</button>` : k === 'autor' ? `<button class="btn" data-go="mission-authorization">✍️ Faire autoriser</button>` : k === 'pret' ? `<button class="btn primary" data-lance="${o.id}">▶ Lancer</button>` : `<span>${lib}</span>`}</div></div>`; }).join('')}</div></div>
          <div class="grid2"><div class="card"><h3>👥 Charge des équipes</h3>${charge.map(([k, n]) => `<div class="dw-l" style="grid-template-columns:30px 140px 1fr 40px"><span>${EQUIPES[k][0]}</span><span>${EQUIPES[k][1]}</span><div class="dw-b"><i style="width:${Math.min(100, n * 25)}%;background:${EQUIPES[k][2]}"></i></div><b>${n}</b></div>`).join('')}<p class="hint">Nombre de tâches des opérations en cours.</p><h3 style="margin-top:12px">📡 Posture du hangar</h3><div class="seg">${Object.entries(POSTURES).map(([k, [e, n]]) => `<button data-po="${k}" class="${s.posture === k ? 'on' : ''}">${e} ${n}</button>`).join('')}</div></div>
            <div class="card"><h3>📜 Journal de commandement</h3><ul class="cm-fil">${s.ordres.slice(0, 12).map(([t, x]) => `<li><small>${hhmm(t)}</small> ${H.esc(x)}</li>`).join('') || '<li class="hint">Aucun ordre donné pour l\'instant.</li>'}</ul></div></div>
          <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px"><button class="btn" data-go="commandement">🗺️ Carte de toutes les installations</button><button class="btn" data-go="table-commandement">🎛️ Table de commandement</button><button class="btn" data-go="bunker-commandement">🛡️ Bunker de commandement</button></div>`;
        go(v);
        H.$$('[data-lance]', v).forEach(b => b.onclick = () => { const s2 = ops(), o = OP(b.dataset.lance); s2.lances[o.id] = { t: Date.now() }; ordre(s2, `${o.e} Lancement de ${o.nom}`); sauver(s2); log(`Lancement de ${o.nom}`); earn('commandant-51'); draw(['ok', `▶ ${o.nom} est lancée. Suis son avancement ici (une minute).`]); });
        H.$$('[data-po]', v).forEach(b => b.onclick = () => { const s2 = ops(); s2.posture = b.dataset.po; ordre(s2, `Posture du hangar : ${POSTURES[s2.posture][1]}`); sauver(s2); draw(); });
      };
      draw();
      const t = setInterval(() => { if (!ok()) return clearInterval(t); const s = ops(); if (OPS.some(o => s.lances[o.id] && !s.lances[o.id].fin)) draw(); else { const h = H.$('#c5-h', v); if (h) h.textContent = hhmm(Date.now()); } }, 3000);
    },
  });

  /* ======================= 2. BRIEFING ROOM ======================= */
  H.view('briefing-room', {
    title: 'Briefing Room', icon: 'briefing-room', sub: 'La réunion avant chaque mission', zone: 'Commandement des opérations',
    render(v) {
      let m = null, i = 0, score = 0, rep = null, reps = [];
      const draw = msg => {
        const s = ops();
        if (!m) {
          v.innerHTML = tete('briefing-room', '📋 Briefing Room', 'Avant chaque mission, l\'équipe se réunit autour de la table. Chacun présente sa partie, et on te pose les questions qui comptent : a-t-on le droit, quel est le périmètre, que fait-on si ça tourne mal. Un briefing réussi (au moins 2 bonnes réponses sur 3) rend l\'opération prête à être planifiée.') + bulle(msg) +
            `<div class="br-liste">${OPS.map(o => { const b = s.briefes[o.id]; return `<button class="card br-m ${b?.ok ? 'ok' : ''}" data-m="${o.id}"><span>${o.e}</span><div><b>${o.nom}</b><small>${o.but}</small><div class="br-pers">${o.equipe.map(p => av(p, 26)).join('')}</div></div><i>${b ? (b.ok ? `✔ ${b.score} / ${b.n}` : `✖ ${b.score} / ${b.n}`) : 'Non briefée'}</i></button>`; }).join('')}</div><p class="hint">Le bulletin quotidien est toujours dans la <a href="#briefing">salle de briefing du QG</a>, et le retour d'expérience dans la <a href="#debriefing">salle de débriefing</a>.</p>`;
          go(v); H.$$('[data-m]', v).forEach(b => b.onclick = () => { m = OP(b.dataset.m); i = 0; score = 0; rep = null; reps = []; draw(); }); return;
        }
        const L = m.brief, cur = L[i], fin = i >= L.length, nq = L.filter(x => x[0] === '?').length, parle = fin ? null : cur[0] === '?' ? cur[1] : cur[0];
        const places = m.equipe.map((p, k) => { const a = Math.PI / 2 + (k + 1) * Math.PI * 2 / (m.equipe.length + 1); return [p, 50 + Math.cos(a) * 40, 50 + Math.sin(a) * 34]; });
        v.innerHTML = tete('briefing-room', `📋 Briefing : ${m.nom}`, m.but + '.') +
          `<div class="br-salle"><div class="br-ecran">${m.e} ${m.nom.toUpperCase()}<small>${i < L.length ? `Point ${i + 1} / ${L.length}` : 'Fin du briefing'}</small></div><div class="br-table"></div>${places.map(([p, x, y]) => `<div class="br-siege ${p === parle ? 'parle' : ''}" style="left:${x}%;top:${y}%">${av(p, 54)}<small>${nomDe(p).split(' ')[0]}</small></div>`).join('')}<div class="br-siege moi" style="left:50%;top:92%"><span class="an-av" style="--c:${C};width:54px;height:54px;font-size:22px">${lire('h51-passeport', {}).avatar || '🧑‍💻'}</span><small>Toi</small></div></div>` +
          (fin ? `<div class="card br-fin"><h3>${score >= 2 ? '✅ Briefing validé' : '❌ Briefing à refaire'}</h3><p>${score} bonne(s) réponse(s) sur ${nq}. ${score >= 2 ? 'L\'opération peut maintenant être planifiée sur l\'Operations Board.' : 'L\'équipe n\'est pas prête : refais le briefing avant de planifier.'}</p><div class="row" style="gap:6px;flex-wrap:wrap">${score >= 2 ? '<button class="btn primary" data-go="operations-board">🗓️ Planifier</button>' : '<button class="btn primary" id="br-re">↻ Recommencer</button>'}<button class="btn" id="br-ret">← Autres missions</button></div></div>`
            : cur[0] === '?' ? `<div class="card br-q"><div class="br-qui">${av(cur[1], 36)}<b>${nomDe(cur[1])}</b></div><p class="br-txt">${cur[2]}</p>${rep === null ? melange(cur[3].length, cur[2]).map(k => `<button class="btn sf-ch" data-r="${k}">${cur[3][k]}</button>`).join('') : `<p class="rp-bulle ${rep === cur[4] ? 'rpb-ok' : 'rpb-faute'}">${rep === cur[4] ? '✔ Exact.' : `✖ La bonne réponse : « ${cur[3][cur[4]]} ».`} ${cur[5]}</p><button class="btn primary" id="br-s">Suite →</button>`}</div>`
            : `<div class="card br-q"><div class="br-qui">${av(cur[0], 36)}<b>${nomDe(cur[0])}</b></div><p class="br-txt">« ${cur[1]} »</p><button class="btn primary" id="br-s">Suite →</button></div>`) + `<button class="btn" id="br-ret2" style="margin-top:8px">← Quitter le briefing</button>`;
        go(v);
        const S = H.$('#br-s', v); if (S) S.onclick = () => { i++; rep = null; if (i >= L.length) { const s2 = ops(), ok2 = score >= 2; s2.briefes[m.id] = { score, n: nq, ok: ok2 || !!s2.briefes[m.id]?.ok, t: Date.now(), reps: reps.slice() }; ordre(s2, `${m.e} Briefing ${m.nom} : ${score} / ${nq}`); sauver(s2); log(`Briefing ${m.nom} : ${score} / ${nq}`); if (score === nq) earn('briefing-parfait'); if (OPS.every(o => s2.briefes[o.id]?.ok)) earn('briefings-complets'); if (ok2) K$.gagner('br-' + m.id, 4); } draw(); };
        H.$$('[data-r]', v).forEach(b => b.onclick = () => { rep = +b.dataset.r; if (rep === cur[4]) score++; reps.push([cur[2], cur[3][rep], rep === cur[4]]); draw(); });
        const R = H.$('#br-re', v); if (R) R.onclick = () => { i = 0; score = 0; rep = null; reps = []; draw(); };
        ['#br-ret', '#br-ret2'].forEach(q => { const b = H.$(q, v); if (b) b.onclick = () => { m = null; draw(); }; });
      };
      draw();
    },
  });

  /* ======================= 3. SITUATION ROOM ======================= */
  const SITES = { hangar: ['🏭', 'Hangar 51', 48, 52], hopital: ['🏥', 'Clinique Saint-Aurèle', 22, 28], dc: ['🗄️', 'Datacenter Nord', 70, 18], mairie: ['🏛️', 'Mairie de Cyber City', 26, 74], port: ['⚓', 'Port', 82, 70], client: ['🏢', 'Site d\'un client', 76, 44] };
  // tour : [texte, sites touchés, choix[[texte, qualité 2/1/0, explication]]]
  const CRISES = [
    { id: 'rancon', e: '🔒', nom: 'Rançongiciel à la clinique', tours: [
      ['08 h 12 · Les postes des urgences de la clinique affichent une demande de rançon.', ['hopital'], [['Isoler du réseau le service touché, machines allumées', 2, 'La propagation s\'arrête et les preuves restent en mémoire.'], ['Éteindre brutalement tout l\'établissement', 1, 'La propagation s\'arrête, mais tout l\'hôpital est à l\'arrêt et les preuves en mémoire sont perdues.'], ['Payer la rançon immédiatement', 0, 'Rien ne garantit la clé, et payer finance la prochaine attaque.']]],
      ['10 h 40 · Le serveur d\'imagerie médicale est chiffré à son tour. Les urgences tournent au ralenti.', ['hopital', 'dc'], [['Passer en mode dégradé papier et réorienter les ambulances non urgentes', 2, 'Le plan de continuité protège les patients pendant que l\'équipe travaille.'], ['Restaurer tout de suite depuis la dernière sauvegarde, sans vérifier', 0, 'La sauvegarde était branchée : elle est chiffrée. Et la porte d\'entrée est toujours ouverte.'], ['Attendre que les techniciens trouvent une solution', 1, 'Le temps passe et les patients attendent.']]],
      ['14 h 05 · Les attaquants menacent de publier des dossiers de patients.', ['hopital', 'mairie'], [['Notifier la CNIL sous 72 h et préparer l\'information des patients', 2, 'C\'est l\'obligation légale, et la transparence préserve la confiance.'], ['Ne rien dire tant que rien n\'est publié', 0, 'Si la fuite sort, le silence devient un scandale.'], ['Négocier un délai avec les attaquants', 1, 'On gagne parfois du temps, mais on ne contrôle rien.']]],
      ['18 h 30 · Une sauvegarde hors ligne saine est retrouvée.', ['hopital'], [['Fermer l\'accès initial, puis reconstruire depuis la sauvegarde', 2, 'On ne restaure que sur une base propre : pas de deuxième chiffrement demain.'], ['Restaurer tout de suite pour rouvrir vite', 0, 'Les attaquants sont encore là : tout est rechiffré dans la nuit.'], ['Tout réinstaller sans enquête', 1, 'Propre, mais on ne saura jamais comment ils sont entrés.']]]] },
    { id: 'ddos', e: '🌊', nom: 'Attaque DDoS et panne de datacenter', tours: [
      ['09 h 00 · Le site d\'un client est inaccessible : le trafic a été multiplié par 50.', ['client'], [['Activer la protection anti-DDoS de l\'hébergeur ou du CDN', 2, 'Le trafic malveillant est filtré en amont, les vrais clients repassent.'], ['Bloquer des pays entiers', 1, 'Ça soulage un peu, mais de vrais clients sont bloqués et l\'attaque vient de partout.'], ['Redémarrer les serveurs en boucle', 0, 'Ils retombent aussitôt sous la charge.']]],
      ['09 h 45 · Pendant ce temps, une connexion administrateur inhabituelle apparaît sur un autre serveur.', ['client', 'hangar'], [['Envoyer une seconde équipe enquêter en parallèle', 2, 'Le DDoS servait de diversion : l\'intrusion est stoppée à temps.'], ['Ignorer, tout le monde est sur le DDoS', 0, 'C\'était la vraie attaque : des données partent pendant que tout le monde regarde ailleurs.'], ['Couper tous les accès administrateurs', 1, 'L\'intrus est bloqué, mais l\'équipe aussi.']]],
      ['11 h 20 · La climatisation du Datacenter Nord tombe en panne. La température grimpe.', ['dc'], [['Basculer les services critiques vers le site de secours, selon le plan de continuité', 2, 'Le plan prévu sert enfin : bascule propre, aucun service perdu.'], ['Laisser tourner en espérant que ça tienne', 0, 'Les serveurs s\'arrêtent d\'eux-mêmes en surchauffe, sans contrôle.'], ['Tout éteindre d\'un coup', 1, 'Le matériel est sauvé, mais les services sont coupés.']]],
      ['13 h 00 · Les clients s\'inquiètent sur les réseaux sociaux.', ['client', 'mairie'], [['Ouvrir une page de statut honnête avec des mises à jour régulières', 2, 'Les clients savent ce qui se passe et quand ça revient.'], ['Ne rien dire', 0, 'Les rumeurs remplissent le vide.'], ['Affirmer que tout va bien', 0, 'Démenti par les faits, le message ruine la confiance.']]]] },
    { id: 'fuite', e: '📂', nom: 'Fuite de données à la mairie', tours: [
      ['10 h 00 · Un fichier d\'usagers de la mairie de Cyber City est mis en vente sur un forum.', ['mairie'], [['Vérifier l\'authenticité sur un échantillon et réunir la cellule de crise', 2, 'On sait vite si c\'est vrai, et tout le monde est mobilisé.'], ['Démentir aussitôt', 0, 'Le fichier était authentique : le démenti se retourne contre la mairie.'], ['Acheter le fichier pour le retirer', 0, 'On finance les vendeurs, et le fichier reste copié ailleurs.']]],
      ['12 h 30 · L\'origine est trouvée : un partage cloud ouvert « à tous ceux qui ont le lien ».', ['mairie', 'dc'], [['Fermer le partage et conserver les journaux d\'accès', 2, 'La fuite est stoppée et les preuves gardées pour l\'enquête.'], ['Supprimer le fichier et les journaux', 0, 'Plus aucune preuve de qui a téléchargé quoi.'], ['Ne rien toucher pour ne pas alerter les voleurs', 0, 'Le fichier continue de fuiter.']]],
      ['15 h 00 · Les habitants s\'inquiètent.', ['mairie', 'port'], [['Informer les habitants et les prévenir des faux emails qui vont suivre', 2, 'Les usagers savent qu\'un hameçonnage va arriver et ne tombent pas dans le piège.'], ['Envoyer un email avec un lien « vérifiez votre compte »', 0, 'C\'est exactement le message que les escrocs vont imiter.'], ['Ne rien dire', 1, 'Pas d\'erreur de communication… mais les habitants découvriront tout par la presse.']]],
      ['J+7 · La crise est passée.', ['mairie'], [['Retour d\'expérience, revue de tous les partages et formation des agents', 2, 'La même erreur ne se reproduira pas.'], ['Sanctionner l\'agent qui a créé le lien', 0, 'Les erreurs suivantes seront cachées.'], ['Tourner la page sans en parler', 0, 'Les autres partages ouverts restent en place.']]]] },
  ];
  H.view('situation-room', {
    title: 'Situation Room', icon: 'situation-room', sub: 'Visualiser les crises et décider', zone: 'Commandement des opérations',
    render(v) {
      let c = null, t = 0, st = null, choix = null;
      const neuf = () => ({ impact: 20, confiance: 70, ressources: 100, sites: {}, notes: [], choix: [] });
      const draw = msg => {
        const s = ops(), evs = H.centreEvenements?.EVS?.filter(e => H.centreEvenements.etat(e) === 'actif') || [];
        const carte = (sites = {}, actifs = []) => `<svg viewBox="0 0 100 100" class="sr-carte" preserveAspectRatio="none"><defs><pattern id="srg" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M5 0H0V5" fill="none" stroke="#1e3a5f" stroke-width=".25"/></pattern></defs><rect width="100" height="100" fill="#06121f"/><rect width="100" height="100" fill="url(#srg)"/><path d="M0 85 Q30 80 50 88 T100 82 V100 H0z" fill="#0b2740"/>${Object.entries(SITES).filter(([k]) => k !== 'hangar').map(([, [, , x, y]]) => `<line x1="48" y1="52" x2="${x}" y2="${y}" stroke="#1f4b74" stroke-width=".5" stroke-dasharray="1.5 1"/>`).join('')}</svg>${Object.entries(SITES).map(([k, [e, n, x, y]]) => { const etat = sites[k] || (actifs.includes(k) ? 'menace' : 'ok'); return `<div class="sr-site ${etat}" style="left:${x}%;top:${y}%"><span>${e}</span><small>${n}</small></div>`; }).join('')}`;
        if (!c) {
          v.innerHTML = tete('situation-room', '🗺️ Situation Room', 'La salle de crise du commandement. Sur le grand écran, la carte des sites suivis par le hangar. Choisis un exercice : la crise évolue en quatre temps et, à chaque fois, tu décides. Tes choix font bouger l\'impact, la confiance et les ressources, et la carte montre ce qui tient ou ce qui tombe.') + bulle(msg) +
            `<div class="sr-mur">${carte({}, evs.length ? ['hangar'] : [])}</div>${evs.length ? `<p class="rp-bulle rpb-faute">🚨 Crise réelle en cours dans le hangar : ${evs.map(e => e[2]).join(', ')}. <a href="#centre-evenements">Centre des événements →</a></p>` : ''}
            <div class="br-liste">${CRISES.map(k => { const r = s.crises[k.id]; return `<button class="card br-m ${r ? 'ok' : ''}" data-c="${k.id}"><span>${k.e}</span><div><b>${k.nom}</b><small>${k.tours.length} décisions</small></div><i>${r ? `Note ${r.note}` : 'Non joué'}</i></button>`; }).join('')}</div>`;
          go(v); H.$$('[data-c]', v).forEach(b => b.onclick = () => { c = CRISES.find(k => k.id === b.dataset.c); t = 0; st = neuf(); choix = null; draw(); }); return;
        }
        const fin = t >= c.tours.length, T = c.tours[t];
        const jauge = (n, x, col, inv) => `<div class="sr-j"><small>${n}</small><div class="meter"><i style="width:${Math.max(0, Math.min(100, x))}%;background:${col}"></i></div><b>${Math.round(x)}</b></div>`;
        const pts = st.notes.reduce((a, b) => a + b, 0), note = pts >= 7 ? 'A' : pts >= 5 ? 'B' : pts >= 3 ? 'C' : 'D';
        v.innerHTML = tete('situation-room', `🗺️ ${c.nom}`, 'Situation Room : chaque décision compte.') +
          `<div class="sr-grand"><div class="sr-mur">${carte(st.sites, fin ? [] : T[1])}<div class="sr-heure">${fin ? 'FIN DE CRISE' : T[0].split(' · ')[0]}</div></div><div class="card sr-ind">${jauge('Impact', st.impact, '#ef4444')}${jauge('Confiance', st.confiance, '#22c55e')}${jauge('Ressources', st.ressources, '#3b82f6')}<p class="hint">Tour ${Math.min(t + 1, c.tours.length)} / ${c.tours.length}</p></div></div>` +
          (fin ? `<div class="card"><h3>Bilan : note ${note}</h3><p>${note === 'A' ? 'Crise maîtrisée de bout en bout : isoler, protéger, dire la vérité, corriger.' : note === 'B' ? 'Bonne gestion, avec quelques décisions coûteuses.' : 'La crise a coûté cher. Rejoue pour trouver de meilleures décisions.'}</p><div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn primary" id="sr-re">↻ Rejouer</button><button class="btn" id="sr-ret">← Autres crises</button><button class="btn" data-go="commander-51">🎖️ COMMANDER 51</button></div></div>`
            : `<div class="card"><p class="sr-t">${T[0].split(' · ')[1] || T[0]}</p>${choix === null ? melange(T[2].length, T[0]).map(k => `<button class="btn sf-ch" data-k="${k}">${T[2][k][0]}</button>`).join('') : `<p class="rp-bulle ${T[2][choix][1] === 2 ? 'rpb-ok' : 'rpb-faute'}">${T[2][choix][1] === 2 ? '✔' : T[2][choix][1] === 1 ? '◐' : '✖'} ${T[2][choix][2]}</p><button class="btn primary" id="sr-s">Suite →</button>`}</div>`) + `<button class="btn" id="sr-q" style="margin-top:8px">← Quitter</button>`;
        go(v);
        H.$$('[data-k]', v).forEach(b => b.onclick = () => { choix = +b.dataset.k; const q = T[2][choix][1]; st.notes.push(q); st.choix.push(choix); st.impact += [22, 8, -6][q]; st.confiance += [-15, -4, 8][q]; st.ressources -= [20, 12, 8][q]; T[1].forEach(k => { st.sites[k] = q === 2 ? 'contenu' : 'touche'; }); draw(); });
        const S = H.$('#sr-s', v); if (S) S.onclick = () => { t++; choix = null; if (t >= c.tours.length) { const s2 = ops(), pts2 = st.notes.reduce((a, b) => a + b, 0), n2 = pts2 >= 7 ? 'A' : pts2 >= 5 ? 'B' : pts2 >= 3 ? 'C' : 'D'; if (!s2.crises[c.id] || s2.crises[c.id].note > n2) s2.crises[c.id] = { note: n2, t: Date.now() }; s2.crisesHisto = [{ id: c.id, t: Date.now(), choix: st.choix.slice(), note: n2, impact: st.impact, confiance: st.confiance, ressources: st.ressources }, ...(s2.crisesHisto || [])].slice(0, 12); ordre(s2, `${c.e} Exercice « ${c.nom} » : note ${n2}`); sauver(s2); log(`Situation Room : ${c.nom}, note ${n2}`); if (n2 === 'A') { earn('gestion-de-crise-a'); K$.gagner('cr-' + c.id, 5); } if (CRISES.every(k => s2.crises[k.id])) earn('toutes-les-crises'); } draw(); };
        const R = H.$('#sr-re', v); if (R) R.onclick = () => { t = 0; st = neuf(); choix = null; draw(); };
        ['#sr-ret', '#sr-q'].forEach(q => { const b = H.$(q, v); if (b) b.onclick = () => { c = null; draw(); }; });
      };
      draw();
    },
  });

  /* ======================= 4. OPERATIONS BOARD ======================= */
  const CRENEAUX = ['J1 matin', 'J1 après-midi', 'J2 matin', 'J2 après-midi', 'J3 matin', 'J3 après-midi', 'J4 matin', 'J4 après-midi', 'J5 matin', 'J5 après-midi'];
  function verifier(o, pl) {
    const pb = [], fin = id => { const t = o.taches.find(x => x[0] === id); return pl[id] === undefined ? null : pl[id] + t[3]; };
    o.taches.forEach(([id, n, eq, d, deps]) => {
      if (pl[id] === undefined) return pb.push([id, `« ${n} » n'est pas placée.`]);
      if (pl[id] + d > o.limite) pb.push([id, `« ${n} » finit après la date limite (${CRENEAUX[o.limite - 1]}).`]);
      deps.forEach(dp => { const f = fin(dp); if (f === null || pl[id] < f) pb.push([id, `« ${n} » commence avant la fin de « ${o.taches.find(x => x[0] === dp)[1]} ».`]); });
    });
    Object.keys(EQUIPES).forEach(eq => { const T = o.taches.filter(t => t[2] === eq && pl[t[0]] !== undefined); for (let a = 0; a < T.length; a++) for (let b = a + 1; b < T.length; b++) { const [x, y] = [T[a], T[b]]; if (pl[x[0]] < pl[y[0]] + y[3] && pl[y[0]] < pl[x[0]] + x[3]) pb.push([y[0], `${EQUIPES[eq][1]} est sur deux tâches en même temps : « ${x[1]} » et « ${y[1]} ».`]); } });
    const finMax = Math.max(0, ...o.taches.map(t => (pl[t[0]] ?? 0) + t[3]));
    return { pb, finMax, marge: o.limite - finMax };
  }
  H.view('operations-board', {
    title: 'Operations Board', icon: 'operations-board', sub: 'Planifier une opération avec plusieurs équipes', zone: 'Commandement des opérations',
    render(v) {
      let m = null, pl = {}, sel = null;
      const draw = msg => {
        const s = ops();
        if (!m) {
          v.innerHTML = tete('operations-board', '🗓️ Operations Board', 'Le grand tableau de planification. Chaque opération demande plusieurs équipes (rouge, bleue, infrastructure, communication, juridique) et des tâches qui dépendent les unes des autres. Place chaque tâche sur la semaine : une équipe ne peut pas faire deux choses à la fois, l\'ordre doit être respecté, et tout doit finir avant la date limite.') + bulle(msg) +
            `<div class="br-liste">${OPS.map(o => { const b = s.briefes[o.id], p = s.plans[o.id]; return `<button class="card br-m ${p?.ok ? 'ok' : ''}" data-m="${o.id}"><span>${o.e}</span><div><b>${o.nom}</b><small>${o.taches.length} tâches · ${[...new Set(o.taches.map(t => t[2]))].length} équipes · limite ${CRENEAUX[o.limite - 1]}</small></div><i>${p?.ok ? '✔ Planifiée' : b?.ok ? 'À planifier' : '⚠ Pas encore briefée'}</i></button>`; }).join('')}</div><p class="hint">Tu cherches à planifier un test d'intrusion pas à pas ? Va aussi dans la <a href="#salle-strategie">salle de stratégie</a>.</p>`;
          go(v); H.$$('[data-m]', v).forEach(b => b.onclick = () => { m = OP(b.dataset.m); pl = { ...(ops().plans[m.id]?.pl || {}) }; sel = m.taches[0][0]; draw(); }); return;
        }
        const { pb, finMax, marge } = verifier(m, pl), fautifs = new Set(pb.map(x => x[0])), briefe = s.briefes[m.id]?.ok;
        v.innerHTML = tete('operations-board', `🗓️ ${m.nom}`, `${m.but}. Clique une tâche, puis le créneau où elle commence.`) + bulle(msg) +
          (briefe ? '' : `<p class="rp-bulle rpb-faute">⚠ Cette opération n'est pas encore briefée : tu peux préparer le plan, mais elle ne pourra pas être lancée. <a href="#briefing-room">Briefing Room →</a></p>`) +
          `<div class="ob-wrap"><table class="ob-gantt"><thead><tr><th>Tâche</th>${CRENEAUX.map((c2, k) => `<th class="${k >= m.limite ? 'hors' : ''}">${c2.replace(' après-midi', ' ap.').replace(' matin', ' m.')}</th>`).join('')}</tr></thead><tbody>${m.taches.map(([id, n, eq, d, deps]) => `<tr class="${sel === id ? 'sel' : ''} ${fautifs.has(id) ? 'ko' : ''}"><td><button class="ob-t" data-t="${id}" style="--c:${EQUIPES[eq][2]}">${EQUIPES[eq][0]} ${n}<small>${d} créneau${d > 1 ? 'x' : ''}${deps.length ? ' · après ' + deps.map(x => { const n2 = m.taches.find(t => t[0] === x)[1]; return '« ' + n2.charAt(0).toLowerCase() + n2.slice(1) + ' »'; }).join(', ') : ''}</small></button></td>${CRENEAUX.map((_, k) => { const on = pl[id] !== undefined && k >= pl[id] && k < pl[id] + d; return `<td class="ob-c ${k >= m.limite ? 'hors' : ''}" data-c="${id}|${k}">${on ? `<i style="background:${EQUIPES[eq][2]}"></i>` : ''}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div>
          <div class="grid2"><div class="card"><h3>${pb.length ? `⚠️ ${pb.length} problème(s)` : '✅ Plan cohérent'}</h3>${pb.length ? `<ul class="cm-fil">${[...new Set(pb.map(x => x[1]))].slice(0, 6).map(x => `<li>${x}</li>`).join('')}</ul>` : `<p>Fin prévue : ${CRENEAUX[finMax - 1]}, marge de ${marge} créneau(x).</p>`}<div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn primary" id="ob-ok" ${pb.length ? 'disabled' : ''}>✔ Valider le plan</button><button class="btn" id="ob-raz">Effacer</button><button class="btn" id="ob-ret">← Autres opérations</button></div></div>
            <div class="card"><h3>👥 Équipes mobilisées</h3>${Object.entries(EQUIPES).filter(([k]) => m.taches.some(t => t[2] === k)).map(([k, [e, n, col]]) => `<div class="ob-lane"><span>${e} ${n}</span><div>${CRENEAUX.slice(0, m.limite).map((_, c2) => { const nb = m.taches.filter(t => t[2] === k && pl[t[0]] !== undefined && c2 >= pl[t[0]] && c2 < pl[t[0]] + t[3]).length; return `<i class="${nb > 1 ? 'ko' : nb ? 'on' : ''}" style="--c:${col}"></i>`; }).join('')}</div></div>`).join('')}<p class="hint">Une case rouge : équipe surchargée.</p></div></div>`;
        go(v);
        H.$$('[data-t]', v).forEach(b => b.onclick = () => { sel = b.dataset.t; draw(); });
        H.$$('[data-c]', v).forEach(b => b.onclick = () => { const [id, k] = b.dataset.c.split('|'); sel = id; pl[id] = +k; draw(); });
        H.$('#ob-raz', v).onclick = () => { pl = {}; draw(); };
        H.$('#ob-ret', v).onclick = () => { m = null; draw(); };
        H.$('#ob-ok', v).onclick = () => { const s2 = ops(); s2.plans[m.id] = { ok: true, pl: { ...pl }, marge, t: Date.now() }; ordre(s2, `${m.e} Plan de ${m.nom} validé (marge ${marge})`); sauver(s2); log(`Operations Board : plan de ${m.nom} validé`); earn('planificateur-ops'); if (marge >= 2) earn('plan-parfait'); K$.gagner('pl-' + m.id, 4); draw(['ok', s2.briefes[m.id]?.ok ? '✔ Plan validé : l\'opération est prête. Lance-la depuis COMMANDER 51.' : '✔ Plan validé. Il reste le briefing avant de pouvoir lancer.']); };
      };
      draw();
    },
  });

  Object.assign(H.ops, { CRISES, SITES, CRENEAUX, verifier, melange });
  H.commander51 = { gains: K$.total };
})();
