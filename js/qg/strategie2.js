// Stratégie et commandement (13-20) : renseignement, cartes tactiques, coordination, PC mobile, préparation, ressources, débriefing, simulation géopolitique.
(() => {
  const { lire, ecrire, bulle, ordre, decisions } = H.kit;
  const C = '#d1495b', tete = H.kit.tete('Stratégie et commandement', '🎖️', C), K$ = H.kit.caisse('h51-strat-gains');
  const log = t => H.journal?.log('strat', t), earn = b => H.journal?.earn(b);
  const INK = '#2b2340';
  const liens = v => H.$$('[data-go]', v).forEach(b => b.onclick = () => { location.hash = b.dataset.go; });
  const boutons = L => `<p>${L.map(([id, n]) => `<button class="btn" data-go="${id}" style="margin:3px 3px 0 0">${n}</button>`).join('')}</p>`;

  /* ======================= 13. RENSEIGNEMENT STRATÉGIQUE ======================= */
  const RAPPORTS = [['r0', '📰 Un blog anonyme affirme que le groupe « Corbeau Gris » prépare une attaque contre les hangars de la région. Aucune preuve, aucune autre source.', 'faible', 'Source inconnue, information isolée : on la garde en mémoire sans agir dessus.'], ['r1', '🛡️ Le CERT national publie des indicateurs techniques (adresses, empreintes de fichiers) du même groupe, observés chez trois victimes.', 'fiable', 'Source officielle reconnue, information confirmée par plusieurs cas : on peut s\'appuyer dessus.'], ['r2', '🔎 Notre sonde a vu une connexion vers l\'une de ces adresses depuis un poste du hangar, hier soir.', 'fiable', 'Observation directe dans nos propres journaux : fiable, et ça devient urgent.'], ['r3', '💬 Un ancien employé raconte sur un forum que « le mot de passe du VPN n\'a jamais changé ».', 'recouper', 'Source plausible mais intéressée : on vérifie vite, sans la croire sur parole.'], ['r4', '📧 Un partenaire signale avoir reçu un mail piégé imitant notre logo, mais ne l\'a pas encore transmis.', 'recouper', 'Source sérieuse, mais il faut le mail lui-même pour confirmer.']];
  H.view('renseignement-strategique', {
    title: 'Centre de renseignement stratégique', icon: 'renseignement-strategique', sub: 'Évaluer les sources', zone: 'Stratégie',
    render(v) {
      const draw = msg => {
        const d = decisions(v, 'h51-rens-strat', RAPPORTS, [['fiable', '🟢 Fiable : agir'], ['recouper', '🟡 Plausible : recouper'], ['faible', '🔴 Peu fiable : noter seulement']], () => { earn('analyste-renseignement'); K$.gagner('rens', 6); log('Renseignement stratégique : cinq rapports évalués'); });
        v.innerHTML = tete('renseignement-strategique', '🕵️ Centre de renseignement stratégique', 'Les rapports arrivent de partout : blogs, autorités, nos propres sondes, partenaires. Le travail de l\'analyste, c\'est de peser chaque information : qui la donne, est-ce qu\'elle est confirmée ailleurs ? On ne mobilise pas tout le hangar sur une rumeur, mais on ne laisse pas passer un signal sérieux.') + bulle(msg) + d.html + boutons([['renseignement', '🛰️ Le centre de renseignement'], ['threatintel', '🧠 Threat intelligence']]);
        d.lier(draw); liens(v);
      };
      draw();
    },
  });

  /* ======================= 14. SALLE DES CARTES TACTIQUES ======================= */
  const NOEUDS = { net: ['🌐 Internet', 40, 130], vpn: ['🔑 VPN', 150, 40], web: ['🕸️ Site web', 150, 130], mail: ['📧 Messagerie', 150, 220], app: ['⚙️ Serveur appli', 270, 130], poste: ['💻 Postes', 270, 220], ad: ['👑 Annuaire', 300, 40], db: ['🗄️ Données', 420, 110] };
  const ARCS = [['net', 'vpn'], ['net', 'web'], ['net', 'mail'], ['vpn', 'ad'], ['web', 'app'], ['mail', 'poste'], ['poste', 'ad'], ['app', 'db'], ['ad', 'db']];
  const coupe = set => { const vu = new Set(['net']), f = ['net']; while (f.length) { const n = f.pop(); ARCS.filter(a => a[0] === n && !set.has(a[1]) && !vu.has(a[1])).forEach(a => { vu.add(a[1]); f.push(a[1]); }); } return !vu.has('db'); };
  H.view('cartes-tactiques', {
    title: 'Salle des cartes tactiques', icon: 'cartes-tactiques', sub: 'Placer les défenses aux points de passage', zone: 'Stratégie',
    render(v) {
      const K = 'h51-cartes-tac';
      let pions = new Set();
      const draw = msg => {
        const s = lire(K, { ok: false }), bloque = coupe(pions);
        v.innerHTML = tete('cartes-tactiques', '🗺️ Salle des cartes tactiques', 'Sur la grande table, la carte des chemins qu\'un attaquant peut suivre, d\'Internet jusqu\'aux données. Tu disposes de deux pions « point de contrôle » (filtrage et surveillance renforcés). Place-les pour que tous les chemins passent par au moins l\'un d\'eux. Internet et les données elles-mêmes ne comptent pas.') + bulle(msg) +
          `<div class="card"><svg viewBox="0 0 470 260" class="ct-svg"><rect width="470" height="260" rx="12" fill="#e9dcc0"/><path d="M0 0h470v260H0z" fill="url(#ct-q)"/><defs><pattern id="ct-q" width="30" height="30" patternUnits="userSpaceOnUse"><path d="M30 0H0V30" fill="none" stroke="#c9b48a" stroke-width="1"/></pattern><marker id="ct-f" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#8a2d2d"/></marker></defs>
              ${ARCS.map(([a, b]) => { const [, x1, y1] = NOEUDS[a], [, x2, y2] = NOEUDS[b], dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy); return `<line x1="${x1 + dx / L * 26}" y1="${y1 + dy / L * 26}" x2="${x2 - dx / L * 28}" y2="${y2 - dy / L * 28}" stroke="#8a2d2d" stroke-width="2.5" stroke-dasharray="7 4" marker-end="url(#ct-f)"/>`; }).join('')}
              ${Object.entries(NOEUDS).map(([id, [n, x, y]]) => `<g data-n="${id}" style="cursor:${id === 'net' || id === 'db' ? 'default' : 'pointer'}"><circle cx="${x}" cy="${y}" r="24" fill="${pions.has(id) ? '#5b8def' : id === 'db' ? '#ffcb3b' : id === 'net' ? '#ff8a8a' : '#fff'}" stroke="${INK}" stroke-width="3"/><text x="${x}" y="${y + 7}" text-anchor="middle" font-size="20">${n.split(' ')[0]}</text><text x="${x}" y="${y + 40}" text-anchor="middle" font-size="11" font-family="Fredoka,sans-serif" font-weight="600" fill="${INK}">${n.split(' ').slice(1).join(' ')}</text>${pions.has(id) ? `<text x="${x + 20}" y="${y - 16}" font-size="16">🚩</text>` : ''}</g>`).join('')}</svg>
            <p>Pions placés : <b>${pions.size} / 2</b> · ${bloque ? '✅ Tous les chemins sont contrôlés.' : '⚠️ Au moins un chemin reste libre.'}</p><button class="btn primary" id="ct-ok">📌 Valider le dispositif</button> <button class="btn" id="ct-rz">↺ Reprendre les pions</button>${s.ok ? '<p>✅ Dispositif validé.</p>' : ''}</div>`;
        H.$$('[data-n]', v).forEach(g => g.onclick = () => { const id = g.dataset.n; if (id === 'net' || id === 'db') return; if (pions.has(id)) pions.delete(id); else if (pions.size < 2) pions.add(id); else return draw(['faute', 'Tu n\'as que deux pions : retires-en un d\'abord.']); draw(); });
        H.$('#ct-rz', v).onclick = () => { pions = new Set(); draw(); };
        H.$('#ct-ok', v).onclick = () => { if (!coupe(pions)) return draw(['faute', '✘ Un attaquant peut encore atteindre les données. Suis chaque flèche depuis Internet.']); ecrire(K, { ok: true }); earn('tacticien'); K$.gagner('cartes', 6); log('Cartes tactiques : tous les chemins d\'attaque contrôlés avec deux pions'); draw(['ok', '✔ Deux pions suffisent quand on les met aux points de passage obligés.']); };
      };
      draw();
    },
  });

  /* ======================= 15. COORDINATION DES ÉQUIPES ======================= */
  const EQUIPES = [['soc', '🛡️ SOC', 'Analyse des alertes, recherche de traces'], ['res', '🌐 Réseau', 'Pare-feu, segmentation, VPN'], ['sys', '🖥️ Systèmes', 'Serveurs, sauvegardes, restauration'], ['jur', '⚖️ Juridique', 'Contrats, plaintes, CNIL'], ['com', '📣 Communication', 'Messages internes et presse']];
  const MISSIONS_EQ = [['m1', 'Isoler le serveur compromis du reste du réseau', 'res'], ['m2', 'Remonter le fil de l\'attaque dans les journaux', 'soc'], ['m3', 'Remettre en service depuis les sauvegardes', 'sys'], ['m4', 'Notifier la CNIL et préparer la plainte', 'jur'], ['m5', 'Informer les employés de ce qu\'ils doivent faire', 'com']];
  H.view('coordination-equipes', {
    title: 'Centre de coordination des équipes', icon: 'coordination-equipes', sub: 'La bonne mission à la bonne équipe', zone: 'Stratégie',
    render(v) {
      const K = 'h51-coord', D = { a: {}, ok: false };
      const draw = msg => {
        const s = lire(K, D);
        v.innerHTML = tete('coordination-equipes', '🤝 Centre de coordination des équipes', 'Pendant un incident, cinq équipes travaillent en même temps. Le coordinateur répartit les missions : chacune va à l\'équipe qui en a le métier, et chaque équipe n\'en reçoit qu\'une, pour ne pas surcharger personne. L\'annuaire des employés du hangar est dans « Équipe ».') + bulle(msg) +
          `<div class="grid2"><div class="card"><h3>👥 Les équipes</h3>${EQUIPES.map(([, n, d]) => `<p><b>${n}</b><br><small class="hint">${d}</small></p>`).join('')}</div>
            <div class="card"><h3>📋 Les missions</h3>${MISSIONS_EQ.map(([id, n]) => `<p>${n}<br><select data-m="${id}"><option value="">— choisir une équipe —</option>${EQUIPES.map(([k, e]) => `<option value="${k}" ${s.a[id] === k ? 'selected' : ''}>${e}</option>`).join('')}</select></p>`).join('')}<button class="btn primary" id="ce-ok">📡 Envoyer les ordres</button>${s.ok ? '<p>✅ Tout le monde sait quoi faire.</p>' : ''}</div></div>` + boutons([['equipe-hangar', '👥 L\'équipe du hangar']]);
        liens(v);
        H.$$('[data-m]', v).forEach(sel => sel.onchange = () => { const s2 = lire(K, D); s2.a[sel.dataset.m] = sel.value; ecrire(K, s2); });
        H.$('#ce-ok', v).onclick = () => { const s2 = lire(K, D), vals = MISSIONS_EQ.map(m => s2.a[m[0]]); if (vals.some(x => !x)) return draw(['faute', 'Chaque mission doit avoir une équipe.']); if (new Set(vals).size < vals.length) return draw(['faute', '✘ Une équipe a reçu deux missions pendant qu\'une autre attend.']); const faux = MISSIONS_EQ.filter(m => s2.a[m[0]] !== m[2]); if (faux.length) return draw(['faute', `✘ ${faux.length} mission(s) confiée(s) à une équipe qui n'en a pas le métier.`]); s2.ok = true; ecrire(K, s2); earn('coordinateur'); K$.gagner('coord', 6); log('Coordination : cinq missions réparties'); draw(['ok', '✔ Ordres envoyés. Prochain point de situation dans une heure.']); };
      };
      draw();
    },
  });

  /* ======================= 16. POSTE DE COMMANDEMENT MOBILE ======================= */
  const PCM = [['p0', '📶 Sur le site, le seul Wi-Fi disponible est celui, ouvert, du café d\'en face.', 'vpn', 'Un réseau ouvert est lisible par tous : on passe par le partage de connexion 4G ou, à défaut, on chiffre tout dans le VPN.'], ['p1', '💻 Un technicien local propose de brancher sa clé USB pour « récupérer les journaux plus vite ».', 'refuser', 'On n\'insère aucun support inconnu : on utilise nos propres supports, vérifiés.'], ['p2', '🗣️ Il faut joindre le QG pour une décision sensible.', 'chiffre', 'Messagerie chiffrée de bout en bout validée par le hangar, jamais un canal grand public non maîtrisé.'], ['p3', '🚐 Le camion reste garé deux heures sans personne.', 'verrou', 'Écrans verrouillés, matériel sous clé, alarme : un poste de commandement est une cible.']];
  H.view('pc-mobile', {
    title: 'Poste de commandement mobile', icon: 'pc-mobile', sub: 'Travailler sur le terrain en sécurité', zone: 'Stratégie',
    render(v) {
      const draw = msg => {
        const d = decisions(v, 'h51-pc-mobile', PCM, [['vpn', '🔐 4G ou VPN'], ['refuser', '⛔ Refuser'], ['chiffre', '💬 Canal chiffré'], ['verrou', '🔒 Tout verrouiller']], () => { earn('pc-deploye'); K$.gagner('pcm', 6); log('PC mobile : déploiement sur le terrain sécurisé'); });
        v.innerHTML = tete('pc-mobile', '🚐 Poste de commandement mobile', 'Un camion aménagé part chez un client victime d\'une attaque. Sur le terrain, on n\'a ni le réseau ni les protections du hangar. Chaque choix de l\'équipe compte.') +
          `<div class="card pcm-van"><svg viewBox="0 0 320 110"><rect x="10" y="20" width="220" height="60" rx="10" fill="#fff" stroke="${INK}" stroke-width="3"/><path d="M230 40h45l30 25v15H230z" fill="#fff" stroke="${INK}" stroke-width="3"/><path d="M245 46h28l18 16h-46z" fill="#bfe6ff" stroke="${INK}" stroke-width="2"/><rect x="10" y="50" width="220" height="10" fill="${C}"/><text x="120" y="45" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="14" fill="${INK}">HANGAR 51 · PC MOBILE</text><circle cx="60" cy="85" r="15" fill="${INK}"/><circle cx="260" cy="85" r="15" fill="${INK}"/><path d="M120 20v-12M110 4q10 -8 20 0" stroke="${INK}" stroke-width="3" fill="none"/></svg></div>` + bulle(msg) + d.html;
        d.lier(draw);
      };
      draw();
    },
  });

  /* ======================= 17. PRÉPARATION DES MISSIONS ======================= */
  const PREP = ['Obtenir l\'autorisation écrite et signée du client', 'Fixer le périmètre : ce qu\'on a le droit de tester, et ce qui est interdit', 'Définir les règles d\'engagement : horaires, techniques exclues', 'Échanger les contacts d\'urgence des deux côtés', 'Préparer et vérifier le matériel de test', 'Briefing de l\'équipe la veille', 'Lancer les tests le jour J'];
  H.view('preparation-missions', {
    title: 'Salle de préparation des missions', icon: 'preparation-missions', sub: 'Préparer un test d\'intrusion', zone: 'Stratégie',
    render(v) {
      const draw = msg => {
        const o = ordre(v, 'h51-prep-mission', PREP, () => { earn('preparateur'); K$.gagner('prep', 6); log('Préparation de mission : test d\'intrusion préparé dans l\'ordre'); });
        v.innerHTML = tete('preparation-missions', '🎒 Salle de préparation des missions', 'L\'équipe va tester la sécurité d\'une entreprise cliente, avec son accord. Un test d\'intrusion se prépare dans un ordre précis : sans autorisation signée, c\'est une attaque illégale, peu importe les bonnes intentions. Remets les étapes dans l\'ordre.') + bulle(msg) + `<div class="card">${o.html}</div>` + boutons([['missions', '🎯 Les missions du hangar']]);
        o.lier(draw); liens(v);
      };
      draw();
    },
  });

  /* ======================= 18. GESTION DES RESSOURCES ======================= */
  const MESURES = [['mfa', '🔑 Double authentification', 30, 15], ['sauv', '💾 Sauvegardes hors ligne', 25, 20], ['form', '🎓 Formation au phishing', 20, 10], ['edr', '🛡️ Logiciel de détection (EDR)', 35, 40]];
  H.view('gestion-ressources', {
    title: 'Centre de gestion des ressources', icon: 'gestion-ressources', sub: 'Répartir le budget de sécurité', zone: 'Stratégie',
    render(v) {
      const K = 'h51-ressources', BUDGET = 100, CIBLE = 30;
      let alloc = { mfa: 0, sauv: 0, form: 0, edr: 0 };
      const draw = msg => {
        const s = lire(K, { ok: false }), dep = Object.values(alloc).reduce((a, x) => a + x, 0);
        const gain = MESURES.map(([k, , R, kk]) => R * (1 - Math.exp(-alloc[k] / kk))), risque = Math.round(100 - gain.reduce((a, x) => a + x, 0));
        v.innerHTML = tete('gestion-ressources', '💰 Centre de gestion des ressources', `Le budget sécurité de l'année : ${BUDGET} k€. Chaque mesure réduit le risque, mais de moins en moins à mesure qu'on y met de l'argent (les premiers euros sont les plus utiles). Objectif : faire passer le risque de 100 à ${CIBLE} ou moins, sans dépasser le budget.`) + bulle(msg) +
          `<div class="grid2"><div class="card">${MESURES.map(([k, n, R], i) => `<label class="sx-l">${n} : <b>${alloc[k]} k€</b> <small class="hint">(− ${Math.round(gain[i])} pts sur ${R} possibles)</small><input type="range" min="0" max="80" step="5" value="${alloc[k]}" data-r="${k}"></label>`).join('')}</div>
            <div class="card"><div class="stats ia-st"><div class="stat"><b style="color:${dep > BUDGET ? '#e0413c' : 'inherit'}">${dep} k€</b><span>dépensés / ${BUDGET}</span></div><div class="stat"><b style="color:${risque > CIBLE ? '#e0413c' : '#2e9e5b'}">${risque}</b><span>risque restant / ${CIBLE}</span></div></div><div class="gr-barre"><i style="width:${Math.max(0, risque)}%"></i><b style="left:${CIBLE}%"></b></div><button class="btn primary" id="gr-ok">✅ Voter le budget</button>${s.ok ? '<p>✅ Budget voté.</p>' : ''}<p class="hint">Astuce : mettre tout sur une seule mesure coûte cher pour pas grand-chose. Les finances générales du hangar sont au Cabinet.</p></div></div>`;
        H.$$('[data-r]', v).forEach(r => r.onchange = e => { alloc[r.dataset.r] = +e.target.value; draw(); });
        H.$('#gr-ok', v).onclick = () => { if (dep > BUDGET) return draw(['faute', `✘ ${dep} k€ : la direction refuse, c'est au-dessus du budget.`]); if (risque > CIBLE) return draw(['faute', `✘ Risque restant ${risque} : pas assez réduit.`]); ecrire(K, { ok: true }); earn('gestionnaire-ressources'); K$.gagner('ressources', 6); log(`Gestion des ressources : risque ramené à ${risque} pour ${dep} k€`); draw(['ok', `✔ Budget voté : risque ${risque} pour ${dep} k€.`]); };
      };
      draw();
    },
  });

  /* ======================= 19. DÉBRIEFING STRATÉGIQUE ======================= */
  const PHRASES = [['d0', '« À 08 h 40, deux postes de la comptabilité ont affiché une demande de rançon. »', 'fait', 'Un fait daté, vérifiable.'], ['d1', '« Le mail piégé est passé parce que le filtrage des pièces jointes avec macros était désactivé depuis juin. »', 'cause', 'Une cause : pourquoi c\'est arrivé.'], ['d2', '« Margot aurait dû faire attention, c\'est de sa faute. »', 'blame', 'Chercher un coupable fait taire les gens au prochain incident. On regarde le système, pas la personne.'], ['d3', '« Réactiver le filtrage des macros avant vendredi, responsable : équipe Systèmes. »', 'action', 'Une action précise, avec un responsable et une date.'], ['d4', '« L\'isolement du réseau a pris 35 minutes au lieu de 10. »', 'fait', 'Un fait mesuré, utile pour s\'améliorer.'], ['d5', '« Le numéro d\'astreinte affiché dans la salle serveurs n\'était plus le bon. »', 'cause', 'Une cause qui a ralenti la réponse.']];
  H.view('debriefing', {
    title: 'Salle de débriefing stratégique', icon: 'debriefing', sub: 'Le retour d\'expérience', zone: 'Stratégie',
    render(v) {
      const draw = msg => {
        const d = decisions(v, 'h51-debrief', PHRASES, [['fait', '📌 Fait'], ['cause', '🔍 Cause'], ['action', '✅ Action'], ['blame', '🚫 Reproche à reformuler']], () => { earn('debriefeur'); K$.gagner('debrief', 6); log('Débriefing : retour d\'expérience trié'); });
        v.innerHTML = tete('debriefing', '🗣️ Salle de débriefing stratégique', 'Une semaine après la crise, tout le monde se retrouve autour de la table pour le retour d\'expérience. Le principe : on trie ce qui s\'est passé (les faits), pourquoi (les causes) et ce qu\'on change (les actions), sans chercher de coupable. Classe ce qui a été dit.') + bulle(msg) + d.html + boutons([['bunker-commandement', '🪖 Revivre la crise au bunker']]);
        d.lier(draw); liens(v);
      };
      draw();
    },
  });

  /* ======================= 20. SIMULATION GÉOPOLITIQUE ======================= */
  const TOURS = [
    ['Tour 1', 'Le réseau électrique de Valdorie (pays fictif) subit une cyberattaque. Des voix accusent aussitôt l\'Ostrane voisine (fictive elle aussi).', [['enquete', 'Lancer une enquête technique avant d\'accuser qui que ce soit', 1, -1], ['accuse', 'Accuser publiquement l\'Ostrane dans l\'heure', 0, 2], ['riposte', 'Riposter tout de suite contre des serveurs ostraniens', 0, 3]], 'L\'attribution d\'une attaque prend du temps : les attaquants maquillent souvent leurs traces pour accuser quelqu\'un d\'autre.'],
    ['Tour 2', 'L\'enquête montre que les serveurs utilisés sont loués dans un troisième pays et qu\'ils ont déjà servi à un groupe criminel connu.', [['partage', 'Partager les indicateurs techniques avec les pays voisins et les CERT', 1, -1], ['secret', 'Garder tout secret', 0, 1], ['ostrane', 'Conclure malgré tout que c\'est l\'Ostrane', 0, 2]], 'Le partage d\'indicateurs aide tout le monde à se protéger, et les éléments ne désignent pas un État.'],
    ['Tour 3', 'L\'Ostrane nie et propose une réunion de ses experts avec ceux de Valdorie.', [['dialogue', 'Accepter la réunion d\'experts, avec un médiateur', 1, -2], ['refus', 'Refuser et rompre le dialogue', 0, 2], ['sanction', 'Annoncer des sanctions économiques', 0, 1]], 'Un canal de dialogue entre experts évite qu\'un malentendu technique ne devienne une crise entre pays.'],
    ['Tour 4', 'Le réseau électrique est rétabli. Comment éviter que ça recommence ?', [['resilience', 'Investir dans la résilience et des exercices communs', 1, -1], ['oubli', 'Tourner la page, la crise est finie', 0, 1], ['offensive', 'Tout miser sur des capacités offensives', 0, 2]], 'La défense et la coopération réduisent durablement le risque.']];
  H.view('simulation-geopolitique', {
    title: 'Centre de simulation géopolitique', icon: 'simulation-geopolitique', sub: 'Une crise cyber entre pays fictifs', zone: 'Stratégie',
    render(v) {
      const K = 'h51-geo', D = { t: 0, tension: 3, bons: 0, histo: [], record: 0 };
      const draw = msg => {
        const s = lire(K, D), cur = TOURS[s.t];
        v.innerHTML = tete('simulation-geopolitique', '🌐 Centre de simulation géopolitique', 'Un exercice de table entre deux pays imaginaires, Valdorie et Ostrane. Tu conseilles le gouvernement de Valdorie après une cyberattaque. Chaque décision fait monter ou descendre la jauge de tension entre les deux pays. Le but : établir les faits sans laisser la crise dégénérer.') + bulle(msg) +
          `<div class="card"><div class="sg-jauge"><span>😌 Calme</span><div><i style="width:${s.tension * 10}%;background:${s.tension >= 7 ? '#e0413c' : s.tension >= 4 ? '#ffcb3b' : '#5ed38a'}"></i></div><span>🔥 Crise</span></div><p class="hint">Tension : ${s.tension} / 10 · bonnes décisions : ${s.bons} / ${TOURS.length}</p></div>
          <div class="card">${cur ? `<h3>${cur[0]}</h3><p>${cur[1]}</p><div class="bc-ch">${cur[2].map(([k, l]) => `<button class="btn" data-g="${k}">${l}</button>`).join('')}</div>` : `<h3>Fin de l'exercice</h3><p>${s.bons === TOURS.length ? '🕊️ Les faits sont établis et la tension est retombée. Belle diplomatie.' : s.tension >= 8 ? '🔥 La crise a dégénéré.' : 'Exercice terminé, mais certaines décisions ont fait monter la tension.'}</p><button class="btn primary" id="sg-rz">↺ Rejouer</button>`}
            <ol class="bc-main">${s.histo.map(([t, l, ok, ex]) => `<li class="${ok ? 'bon' : 'faux'}"><b>${t}</b> ${l}<br><small class="hint">${ex}</small></li>`).join('')}</ol></div>`;
        H.$$('[data-g]', v).forEach(b => b.onclick = () => { const s2 = lire(K, D), tr = TOURS[s2.t], ch = tr[2].find(x => x[0] === b.dataset.g); s2.tension = Math.max(0, Math.min(10, s2.tension + ch[3])); s2.bons += ch[2]; s2.histo.push([tr[0], ch[1], !!ch[2], tr[3]]); s2.t++; if (s2.t >= TOURS.length) { s2.record = Math.max(s2.record, s2.bons); if (s2.bons === TOURS.length) { earn('diplomate-cyber'); K$.gagner('geo', 8); log('Simulation géopolitique : crise désamorcée'); } } ecrire(K, s2); draw(ch[2] ? ['ok', '✔ Décision mesurée.'] : ['faute', '✘ La tension monte.']); });
        const rz = H.$('#sg-rz', v); if (rz) rz.onclick = () => { const s2 = lire(K, D); ecrire(K, { ...D, record: s2.record }); draw(); };
      };
      draw();
    },
  });
})();
