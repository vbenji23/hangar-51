// Commandement des opérations (suite) : 5. Command Chain, 6. Mission Authorization, 7. Executive Dashboard,
// 8. Global Status Wall, 9. Operations Replay, 10. Strategic Decisions.
(() => {
  const { lire, ecrire, bulle } = H.kit;
  const C = '#dc2626', tete = H.kit.tete('Commandement des opérations', '🎖️', C), K$ = H.kit.caisse('h51-ops2-gains');
  const log = t => H.journal?.log('operation', t), earn = b => H.journal?.earn(b);
  const go = v => H.$$('[data-go]', v).forEach(b => b.onclick = () => { location.hash = b.dataset.go; });
  const garde = (v, id) => { const j = {}; v._jeton = j; return () => v._jeton === j && H.current === id; };
  const O = () => H.ops, hhmm = t => new Date(t).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }), dt = t => new Date(t).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });

  /* ======================= 5. COMMAND CHAIN ======================= */
  // [id, nom, rôle, parent, niveau d'habilitation, décide de…]
  const CHAINE = [
    ['agnes', 'Agnès Leroy', 'Directrice du hangar', null, 'N4', 'Budget, crises majeures, communication externe, opérations à haut risque'],
    ['samir', 'Samir Haddad', 'RSSI', 'agnes', 'N3', 'Politique de sécurité, autorisation des tests, déclenchement de la cellule de crise'],
    ['jmorel', 'Julien Morel', 'Chef de projet Eclipse', 'agnes', 'N3', 'Planning et contenu du projet Eclipse'],
    ['nora', 'Nora Kessler', 'Responsable infrastructure', 'agnes', 'N3', 'Énergie, datacenter, bascule sur le site de secours'],
    ['ines', 'Inès Benali', 'Cheffe d\'équipe SOC', 'samir', 'N2', 'Qualification des alertes, escalade des incidents'],
    ['hugo', 'Hugo Marchand', 'Chef d\'équipe offensive', 'samir', 'N2', 'Conduite technique des tests d\'intrusion autorisés'],
    ['sofia', 'Sofia Petrov', 'Experte DFIR', 'samir', 'N2', 'Collecte de preuves, analyse après incident'],
    ['yanis', 'Yanis Moreau', 'Ingénieur DevSecOps', 'jmorel', 'N2', 'Chaîne de déploiement, signature des logiciels'],
    ['lea', 'Léa Fontaine', 'Ingénieure réseau', 'nora', 'N2', 'Réseau, Wi-Fi, pare-feu'],
    ['karim', 'Karim Diallo', 'Technicien de maintenance', 'nora', 'N1', 'Interventions physiques, matériel'],
    ['margot', 'Margot Aubert', 'Archiviste', 'jmorel', 'N1', 'Documents, marquage, archives'],
    ['tom', 'Tom Rivière', 'Stagiaire', 'ines', 'N1', 'Apprend… et pose des questions'],
  ];
  const CAS = [
    ['Tom, le stagiaire, voit une alerte « connexion admin depuis l\'étranger » à 2 h du matin. À qui la remonte-t-il en premier ?', 'ines', 'On remonte d\'abord à son responsable direct, la cheffe d\'équipe SOC : c\'est elle qui qualifie l\'alerte et décide de l\'escalade.'],
    ['L\'alerte est confirmée : un serveur client est compromis. Qui déclenche la cellule de crise ?', 'samir', 'C\'est le rôle du RSSI. Il informera la direction si la crise est majeure.'],
    ['Un journaliste appelle pour une interview sur l\'incident. Qui peut parler au nom du hangar ?', 'agnes', 'La communication externe en crise relève de la direction. Les autres renvoient poliment vers elle.'],
    ['La climatisation du datacenter lâche. Qui décide de basculer sur le site de secours ?', 'nora', 'C\'est la responsable de l\'infrastructure qui applique le plan de continuité.'],
    ['Hugo veut tester un nouveau client. Qui doit signer l\'autorisation du test ?', 'samir', 'Les tests d\'intrusion sont autorisés par le RSSI, et par la direction s\'ils sont à haut risque.'],
    ['Un fichier du projet Eclipse doit être retiré d\'un partage. Qui en décide ?', 'jmorel', 'Le chef de projet est responsable de ses documents. L\'archiviste exécute.'],
  ];
  H.view('command-chain', {
    title: 'Command Chain', icon: 'command-chain', sub: 'L\'organigramme hiérarchique interactif', zone: 'Commandement des opérations',
    render(v) {
      let sel = null, mode = 'explorer', q = 0, rep = null, score = 0;
      const draw = () => {
        const niv = {}; CHAINE.forEach(c => { niv[c[0]] = c[3] ? niv[c[3]] + 1 : 0; });
        const cols = {}; [0, 1, 2, 3].forEach(n => { const L = CHAINE.filter(c => niv[c[0]] === n); L.forEach((c, k) => { cols[c[0]] = [(k + .5) / L.length * 100, 10 + n * 27]; }); });
        const chemin = new Set(); if (sel) { let x = sel; while (x) { chemin.add(x); x = CHAINE.find(c => c[0] === x)[3]; } }
        const S = sel && CHAINE.find(c => c[0] === sel), Q = CAS[q];
        v.innerHTML = tete('command-chain', '🪜 Command Chain', 'La chaîne de commandement du hangar. En crise, savoir qui décide de quoi fait gagner des heures. Clique une personne pour voir sa ligne hiérarchique jusqu\'à la direction, ou passe en mode exercice pour apprendre à escalader au bon niveau.') +
          `<div class="seg" style="margin:10px 0"><button data-mo="explorer" class="${mode === 'explorer' ? 'on' : ''}">🔎 Explorer</button><button data-mo="exercice" class="${mode === 'exercice' ? 'on' : ''}">🎯 Exercice d'escalade</button></div>` +
          (mode === 'exercice' ? `<div class="card br-q"><small>Situation ${Math.min(q + 1, CAS.length)} / ${CAS.length} · score ${score}</small>${q < CAS.length ? `<p class="br-txt">${Q[0]}</p>${rep === null ? '<p class="hint">👇 Clique la bonne personne dans l\'organigramme.</p>' : `<p class="rp-bulle ${rep === Q[1] ? 'rpb-ok' : 'rpb-faute'}">${rep === Q[1] ? '✔' : `✖ C'était ${O().nomDe(Q[1])}.`} ${Q[2]}</p><button class="btn primary" id="cc-s">Suite →</button>`}` : `<p class="br-txt">Exercice terminé : ${score} / ${CAS.length}.</p><button class="btn" id="cc-re">↻ Recommencer</button>`}</div>` : '') +
          `<div class="cc-arbre"><svg viewBox="0 0 100 100" preserveAspectRatio="none">${CHAINE.filter(c => c[3]).map(c => { const [x1, y1] = cols[c[3]], [x2, y2] = cols[c[0]]; return `<path d="M${x1} ${y1 + 5} C${x1} ${(y1 + y2) / 2 + 3},${x2} ${(y1 + y2) / 2},${x2} ${y2 - 5}" class="${chemin.has(c[0]) && chemin.has(c[3]) ? 'on' : ''}"/>`; }).join('')}</svg>${CHAINE.map(c => { const [x, y] = cols[c[0]]; return `<button class="cc-n ${chemin.has(c[0]) ? 'chemin' : ''} ${sel === c[0] ? 'sel' : ''} ${mode === 'exercice' && rep && c[0] === CAS[q]?.[1] ? 'bonne' : ''}" data-n="${c[0]}" style="left:${x}%;top:${y}%">${O().av(c[0], 42)}<b>${c[1].split(' ')[0]}</b><small>${c[2]}</small></button>`; }).join('')}</div>` +
          (mode === 'explorer' && S ? `<div class="card an-fiche" style="--c:${C}"><div class="an-ft">${O().av(S[0], 60)}<div><small>Habilitation ${S[4]}</small><h3>${S[1]}</h3><p>${S[2]}</p></div></div><p><b>Décide de :</b> ${S[5]}.</p><p><b>Ligne hiérarchique :</b> ${[...chemin].map(x => O().nomDe(x)).join(' → ')}</p><p><b>Équipe directe :</b> ${CHAINE.filter(c => c[3] === S[0]).map(c => c[1]).join(', ') || 'aucune'}</p><button class="btn" data-go="annuaire">📇 Fiche complète dans l'annuaire</button></div>` : mode === 'explorer' ? '<p class="hint">Clique une personne.</p>' : '');
        go(v);
        H.$$('[data-mo]', v).forEach(b => b.onclick = () => { mode = b.dataset.mo; sel = null; draw(); });
        H.$$('[data-n]', v).forEach(b => b.onclick = () => { sel = b.dataset.n; if (mode === 'exercice' && q < CAS.length && rep === null) { rep = sel; if (rep === CAS[q][1]) score++; } draw(); });
        const s2 = H.$('#cc-s', v); if (s2) s2.onclick = () => { q++; rep = null; sel = null; if (q >= CAS.length) { log(`Command Chain : exercice d'escalade ${score} / ${CAS.length}`); if (score === CAS.length) earn('chaine-de-commandement'); K$.gagner('cc', 4); } draw(); };
        const r = H.$('#cc-re', v); if (r) r.onclick = () => { q = 0; rep = null; score = 0; draw(); };
      };
      draw();
    },
  });

  /* ======================= 6. MISSION AUTHORIZATION ======================= */
  const RISQUE = { verrou: 'moyen', antidote: 'élevé', onde: 'faible', heron: 'élevé', miroir: 'moyen' };
  const SIGNATAIRES = { faible: ['ines'], moyen: ['hugo', 'samir'], élevé: ['hugo', 'samir', 'agnes'] };
  // demandes reçues : [titre, demandeur, détails[], valide?, explication]
  const DEMANDES = [
    ['Test d\'intrusion du site de la boulangerie Durand', 'hugo', ['Client : Boulangerie Durand', 'Périmètre : boulangerie-durand.fr', 'Dates : du 12 au 14', 'Autorisation signée par : le gérant, M. Durand', 'Contact d\'urgence : 06 12 34 56 78'], true, 'Tout y est : périmètre clair, dates, signature du responsable légal, contact d\'urgence.'],
    ['Scan du réseau de l\'hôpital voisin', 'tom', ['Client : aucun contrat', 'Périmètre : « tout leur réseau »', 'Dates : ce soir', 'Autorisation : « ils ne diront rien »', 'Contact d\'urgence : —'], false, 'Pas de contrat, pas de signature, pas de périmètre : c\'est une attaque, pas un test.'],
    ['Test de la boutique en ligne Lumio', 'hugo', ['Client : Lumio SAS', 'Périmètre : shop.lumio.fr et l\'API de paiement de leur banque', 'Dates : du 3 au 5', 'Autorisation signée par : directeur de Lumio', 'Contact d\'urgence : 01 23 45 67 89'], false, 'L\'API de la banque n\'appartient pas à Lumio : Lumio ne peut pas autoriser son test. Il faut retirer ce point ou obtenir l\'accord de la banque.'],
    ['Exercice d\'hameçonnage interne', 'ines', ['Client : Hangar 51 (interne)', 'Périmètre : adresses du personnel', 'Dates : semaine prochaine', 'Autorisation signée par : la directrice et le RSSI', 'Prévu : sensibilisation après l\'exercice, sans sanction'], true, 'Exercice interne correctement validé, avec un volet pédagogique.'],
    ['Audit Wi-Fi de la mairie', 'lea', ['Client : Mairie de Cyber City', 'Périmètre : Wi-Fi des bureaux', 'Dates : du 1er au 2 de l\'an dernier', 'Autorisation signée par : la maire', 'Contact d\'urgence : accueil de la mairie'], false, 'Les dates sont dépassées : l\'autorisation n\'est plus valable, il faut la renouveler.'],
    ['Test de charge du site du port', 'yanis', ['Client : Port de Cyber City', 'Périmètre : site vitrine, environnement de test', 'Dates : dimanche, de 6 h à 8 h', 'Autorisation signée par : DSI du port', 'Contact d\'urgence : astreinte du port'], true, 'Environnement de test, créneau creux, signature du bon responsable : validé.'],
  ];
  H.view('mission-authorization', {
    title: 'Mission Authorization', icon: 'mission-authorization', sub: 'Le système d\'autorisation des opérations', zone: 'Commandement des opérations',
    render(v) {
      let onglet = 'ops';
      const draw = msg => {
        const s = O().lire(), dem = lire('h51-autor-demandes', {});
        const fiche = o => { const r = RISQUE[o.id], sig = SIGNATAIRES[r], a = s.autor[o.id] || {}, faites = a.sig || [], pret = s.briefes[o.id]?.ok && s.plans[o.id]?.ok, suiv = sig.find(x => !faites.includes(x));
          return `<div class="card ma-ordre ${a.ok ? 'ok' : ''}"><div class="ma-t"><span>${o.e}</span><div><small>ORDRE DE MISSION N° OM-${String(O().OPS.indexOf(o) + 1).padStart(3, '0')}</small><b>${o.nom}</b><p>${o.but}.</p></div><i class="ma-r ${r === 'élevé' ? 'h' : r === 'moyen' ? 'm' : 'l'}">Risque ${r}</i></div>
            <ul class="ma-check"><li class="${s.briefes[o.id]?.ok ? 'ok' : ''}">${s.briefes[o.id]?.ok ? '✔' : '✖'} Briefing validé</li><li class="${s.plans[o.id]?.ok ? 'ok' : ''}">${s.plans[o.id]?.ok ? '✔' : '✖'} Plan validé</li><li class="ok">✔ Équipe : ${o.equipe.map(x => O().nomDe(x).split(' ')[0]).join(', ')}</li></ul>
            <div class="ma-sigs">${sig.map(x => `<div class="ma-sig ${faites.includes(x) ? 'ok' : ''}">${O().av(x, 32)}<div><b>${O().nomDe(x)}</b><small>${CHAINE.find(c => c[0] === x)?.[2]}</small></div>${faites.includes(x) ? `<span class="ma-tampon">SIGNÉ</span>` : x === suiv && pret ? `<button class="btn" data-sig="${o.id}|${x}">✍️ Faire signer</button>` : '<span class="hint">en attente</span>'}</div>`).join('')}</div>
            ${a.ok ? '<p class="ma-ok">✅ AUTORISÉE · lançable depuis COMMANDER 51</p>' : pret ? '' : `<p class="hint">Il faut d'abord ${s.briefes[o.id]?.ok ? '' : 'le briefing'}${!s.briefes[o.id]?.ok && !s.plans[o.id]?.ok ? ' et ' : ''}${s.plans[o.id]?.ok ? '' : 'le plan'}.</p>`}</div>`; };
        v.innerHTML = tete('mission-authorization', '✍️ Mission Authorization', 'Aucune opération ne part sans autorisation écrite. Plus le risque est élevé, plus il faut de signatures, dans l\'ordre de la chaîne de commandement. Dans le second onglet, c\'est toi qui valides ou refuses les demandes des équipes : à toi de repérer ce qui cloche.') + bulle(msg) +
          `<div class="seg" style="margin:10px 0"><button data-on="ops" class="${onglet === 'ops' ? 'on' : ''}">📄 Nos ordres de mission</button><button data-on="dem" class="${onglet === 'dem' ? 'on' : ''}">📥 Demandes à traiter (${DEMANDES.length - Object.keys(dem).length})</button></div>` +
          (onglet === 'ops' ? `<div class="ma-grille">${O().OPS.map(fiche).join('')}</div>` :
            `<div class="ma-grille">${DEMANDES.map(([t, qui, det, ok, ex], k) => { const d = dem[k]; return `<div class="card ma-dem ${d ? (d.juste ? 'juste' : 'faux') : ''}"><div class="br-qui">${O().av(qui, 30)}<b>${t}</b></div><small>Demandé par ${O().nomDe(qui)}</small><ul>${det.map(x => `<li>${x}</li>`).join('')}</ul>${d ? `<p class="rp-bulle ${d.juste ? 'rpb-ok' : 'rpb-faute'}">${d.choix ? 'Tu as autorisé.' : 'Tu as refusé.'} ${d.juste ? '✔ Bonne décision.' : '✖ Mauvaise décision.'} ${ex}</p>` : `<div class="row" style="gap:6px"><button class="btn primary" data-dm="${k}|1">✔ Autoriser</button><button class="btn" data-dm="${k}|0">✖ Refuser</button></div>`}</div>`; }).join('')}</div>`);
        go(v);
        H.$$('[data-on]', v).forEach(b => b.onclick = () => { onglet = b.dataset.on; draw(); });
        H.$$('[data-sig]', v).forEach(b => b.onclick = () => { const [id, qui] = b.dataset.sig.split('|'), s2 = O().lire(), a = s2.autor[id] || { sig: [] }; a.sig = [...(a.sig || []), qui]; a.sigT = { ...(a.sigT || {}), [qui]: Date.now() }; const o = O().OP(id); if (SIGNATAIRES[RISQUE[id]].every(x => a.sig.includes(x))) { a.ok = true; a.t = Date.now(); O().ordre(s2, `${o.e} ${o.nom} autorisée (${a.sig.length} signature(s))`); log(`Mission Authorization : ${o.nom} autorisée`); earn('ordre-de-mission'); K$.gagner('au-' + id, 3); } s2.autor[id] = a; O().sauver(s2); draw(a.ok ? ['ok', `✅ ${o.nom} est autorisée.`] : ['ok', `✍️ Signature de ${O().nomDe(qui)} obtenue.`]); });
        H.$$('[data-dm]', v).forEach(b => b.onclick = () => { const [k, c] = b.dataset.dm.split('|'), d2 = lire('h51-autor-demandes', {}); d2[k] = { choix: c === '1', juste: (c === '1') === DEMANDES[k][3] }; ecrire('h51-autor-demandes', d2); if (Object.keys(d2).length === DEMANDES.length && Object.values(d2).every(x => x.juste)) earn('controleur-missions'); draw(); });
      };
      draw();
    },
  });

  /* ======================= 7. EXECUTIVE DASHBOARD ======================= */
  const RISQUES = [['Rançongiciel', 4, 5], ['Fuite de données', 3, 4], ['Panne du datacenter', 2, 4], ['Hameçonnage', 5, 3], ['Attaque fournisseur', 2, 5]];
  const acces = () => { const s = O().lire(), fini = O().OPS.filter(o => O().etatOp(s, o)[0] === 'fini').length, j = lire('h51-exec-jit', {}); return { fini, perm: fini >= 2, temp: j.fin > Date.now() ? j.fin : 0 }; };
  H.view('executive-dashboard', {
    title: 'Executive Dashboard', icon: 'executive-dashboard', sub: 'Le tableau de bord de la direction', zone: 'Commandement des opérations',
    render(v) {
      const ok = garde(v, 'executive-dashboard');
      const draw = msg => {
        const a = acces(), entre = a.perm || a.temp;
        if (!entre) {
          v.innerHTML = tete('executive-dashboard', '🏛️ Executive Dashboard', 'Le tableau de bord de la direction. Il contient des chiffres sensibles : budget, risques, décisions en cours. Il n\'est donc ouvert qu\'aux personnes habilitées : c\'est le principe du moindre privilège.') + bulle(msg) +
            `<div class="ex-porte"><span>🔒</span><h2>ACCÈS RÉSERVÉ À LA DIRECTION</h2><p>Habilitation requise : <b>N4</b>. Tu l'obtiens en menant <b>2 opérations</b> jusqu'au bout (${a.fini} / 2).</p><div class="meter" style="max-width:300px;margin:auto"><i style="width:${a.fini / 2 * 100}%;background:${C}"></i></div><p class="hint" style="margin-top:14px">Besoin de voir un chiffre tout de suite ? Demande un <b>accès temporaire</b> : il dure 10 minutes, en lecture seule, et il est inscrit au journal. C'est l'« accès juste à temps » : on donne un droit précis, pour une durée courte, et on garde une trace.</p><button class="btn primary" id="ex-jit">⏱️ Demander un accès temporaire (10 min)</button></div>`;
          go(v); H.$('#ex-jit', v).onclick = () => { ecrire('h51-exec-jit', { fin: Date.now() + 600000 }); const s2 = O().lire(); O().ordre(s2, '🏛️ Accès temporaire à l\'Executive Dashboard accordé (10 min, tracé)'); O().sauver(s2); log('Executive Dashboard : accès temporaire accordé et tracé'); earn('acces-juste-a-temps'); draw(); }; return;
        }
        if (a.perm) earn('direction');
        const s = O().lire(), ev = H.journal?.data?.events || [], j30 = Date.now() - 30 * 864e5, inc = ev.filter(e => (e.t || 0) > j30 && ['incident', 'evenement'].includes(e.type)).length, crises = s.crisesHisto || [];
        const fin = O().OPS.map(o => s.lances[o.id]).filter(l => l?.fin), taux = fin.length ? Math.round(fin.reduce((x, l) => x + l.note, 0) / fin.length) : 0, eco = H.economie?.etat?.() || {}, rep = H.reputation?.scores?.() || {}, repM = Object.values(rep).length ? Math.round(Object.values(rep).reduce((x, y) => x + y, 0) / Object.values(rep).length) : 0;
        const st = lire('h51-strategie', {}), ind = st.ind || { securite: 50, innovation: 50, finances: 50, image: 50 };
        const mod = { 'Rançongiciel': st.projets?.soc ? -1 : 0, 'Hameçonnage': st.projets?.formation ? -2 : 0, 'Fuite de données': st.projets?.zt ? -1 : 0, 'Panne du datacenter': st.projets?.pca ? -2 : 0, 'Attaque fournisseur': st.projets?.zt ? -1 : 0 };
        const R = RISQUES.map(([n, p, g]) => [n, Math.max(1, p + (mod[n] || 0)), g]), score = Math.round(R.reduce((x, [, p, g]) => x + p * g, 0) / (25 * R.length) * 100);
        const kpi = (n, val, sub, c) => `<div class="ex-k" style="--c:${c}"><small>${n}</small><b>${val}</b><span>${sub}</span></div>`;
        const barres = ind => Object.entries(ind).map(([k, x]) => `<div class="sr-j"><small>${{ securite: 'Sécurité', innovation: 'Innovation', finances: 'Finances', image: 'Image' }[k]}</small><div class="meter"><i style="width:${x}%;background:${C}"></i></div><b>${Math.round(x)}</b></div>`).join('');
        v.innerHTML = tete('executive-dashboard', '🏛️ Executive Dashboard', 'La vue de la direction : peu de chiffres, mais les bons. Risques, réussite des opérations, préparation aux crises, finances, réputation, et la trajectoire décidée dans les décisions stratégiques.') + bulle(msg) +
          `<div class="ex-acces">${a.perm ? '🔓 Habilitation N4 : accès permanent' : `⏱️ Accès temporaire en lecture seule · expire dans <b id="ex-r">${Math.ceil((a.temp - Date.now()) / 60000)} min</b> · consultation tracée`}</div>
          <div class="ex-ks">${kpi('Score de risque', score + ' / 100', score > 60 ? 'élevé' : score > 40 ? 'modéré' : 'maîtrisé', score > 60 ? '#ef4444' : score > 40 ? '#f59e0b' : '#22c55e')}${kpi('Réussite des opérations', fin.length ? taux + ' %' : '—', `${fin.length} opération(s) terminée(s)`, '#3b82f6')}${kpi('Incidents (30 jours)', inc, 'dans le journal', '#a855f7')}${kpi('Exercices de crise', crises.length, crises[0] ? `dernier : note ${crises[0].note}` : 'aucun', '#f59e0b')}${kpi('Trésorerie', Math.round(eco.credits || 0) + ' cr', 'économie interne', '#16a34a')}${kpi('Réputation moyenne', repM + ' pts', '7 organisations', '#eab308')}</div>
          <div class="grid2"><div class="card"><h3>🎯 Matrice des risques</h3><div class="ex-mat">${[5, 4, 3, 2, 1].map(p => `<span class="ax">${p}</span>` + [1, 2, 3, 4, 5].map(g => { const x = R.filter(r => r[1] === p && r[2] === g); return `<div class="c" style="background:hsl(${120 - (p * g) / 25 * 120},65%,${x.length ? 50 : 82}%)">${x.map(r => `<i title="${r[0]}">${r[0]}</i>`).join('')}</div>`; }).join('')).join('')}<span></span>${[1, 2, 3, 4, 5].map(g => `<span class="ax">${g}</span>`).join('')}</div><p class="hint">Vertical : probabilité · horizontal : gravité. Les projets stratégiques font baisser la probabilité.</p></div>
            <div class="card"><h3>🧭 Trajectoire stratégique ${st.annee ? `(${2026 + Math.min(st.annee, 4)})` : ''}</h3>${barres(ind)}<p class="hint">${st.annee ? `${Object.keys(st.projets || {}).length} projet(s) lancé(s).` : 'Aucun plan stratégique décidé.'}</p><button class="btn" data-go="strategic-decisions">♟️ Décisions stratégiques</button></div></div>
          <div class="card"><h3>📌 Décisions en attente</h3><ul class="cm-fil">${O().OPS.filter(o => O().etatOp(s, o)[0] === 'autor').map(o => `<li>✍️ ${o.nom} attend des signatures · <a href="#mission-authorization">signer</a></li>`).join('')}${!st.annee || st.annee < 4 ? `<li>♟️ Plan stratégique ${st.annee ? `année ${st.annee + 1}` : 'à lancer'} · <a href="#strategic-decisions">décider</a></li>` : ''}${(H.centreEvenements?.EVS || []).filter(e => H.centreEvenements.etat(e) === 'actif').map(e => `<li>🚨 Crise en cours : ${e[2]} · <a href="#centre-evenements">voir</a></li>`).join('')}</ul></div>`;
        go(v);
      };
      draw();
      const t = setInterval(() => { if (!ok()) return clearInterval(t); const a = acces(); if (!a.perm && !a.temp && H.$('.ex-acces', v)) { draw(['faute', '⏱️ Ton accès temporaire a expiré.']); } else { const r = H.$('#ex-r', v); if (r) r.textContent = Math.ceil((a.temp - Date.now()) / 60000) + ' min'; } }, 5000);
    },
  });

  /* ======================= 8. GLOBAL STATUS WALL ======================= */
  H.view('global-status-wall', {
    title: 'Global Status Wall', icon: 'global-status-wall', sub: 'L\'état général de toutes les installations', zone: 'Commandement des opérations',
    render(v) {
      const ok = garde(v, 'global-status-wall'); let filtre = 'tout';
      const draw = () => {
        const visit = new Set([...(H.journal?.data?.stats?.visited || []), ...Object.keys(lire('h51-passeport', {}).vues || {})]), evs = (H.centreEvenements?.EVS || []).filter(e => H.centreEvenements.etat(e) === 'actif').map(e => e[0]), pol = lire('h51-politiques', {});
        const etat = (id, zone) => { if (evs.includes('sector-lockdown') && /Labos cyber/.test(zone)) return ['verr', '🔒 Verrouillé']; if (evs.includes('blackout')) return ['secours', '🔦 Sur secours']; if (evs.includes('code-red') && /Labos cyber|Installations de sécurité|Événements|Sous-sol/.test(zone)) return ['alerte', '🚨 En alerte']; if (pol.budget === 'A' && /sécurité|Labos|Événements/i.test(zone)) return ['renf', '🛡️ Renforcé']; return visit.has(id) ? ['ok', '🟢 Nominal'] : ['inconnu', '⚪ Non inspecté']; };
        const groupes = {}; Object.entries(H.views).forEach(([id, x]) => { const z = x.zone || 'Quartier général'; (groupes[z] = groupes[z] || []).push([id, x.title]); });
        groupes['Ailes historiques'] = Object.entries(H.rooms || {}).map(([id, r]) => [id, r.name]);
        const tout = Object.entries(groupes).flatMap(([z, L]) => L.map(([id, t]) => [id, t, z, etat(id, z)])), cpt = {}; tout.forEach(x => { cpt[x[3][0]] = (cpt[x[3][0]] || 0) + 1; });
        const pct = Math.round(tout.filter(x => x[3][0] !== 'inconnu').length / tout.length * 100);
        if (pct >= 50) earn('inspecteur-general');
        v.innerHTML = tete('global-status-wall', '📺 Global Status Wall', `Le mur d'écrans du commandement : les ${tout.length} installations du hangar, aile par aile, avec leur état en direct. Une salle reste « non inspectée » tant que personne n'y est passé ; les crises, les verrouillages et les décisions du conseil changent la couleur des écrans.`) +
          `<div class="gs-haut"><div class="gs-big"><b>${pct} %</b><small>du hangar inspecté</small></div>${[['ok', '🟢 Nominal'], ['renf', '🛡️ Renforcé'], ['alerte', '🚨 Alerte'], ['verr', '🔒 Verrouillé'], ['secours', '🔦 Secours'], ['inconnu', '⚪ Non inspecté']].map(([k, n]) => `<button class="gs-f ${filtre === k ? 'on' : ''} ${k}" data-f="${k}">${n}<b>${cpt[k] || 0}</b></button>`).join('')}<button class="gs-f ${filtre === 'tout' ? 'on' : ''}" data-f="tout">Tout<b>${tout.length}</b></button></div>
          <div class="gs-mur">${Object.entries(groupes).sort((a, b) => b[1].length - a[1].length).map(([z, L]) => { const M = L.map(([id, t]) => [id, t, etat(id, z)]).filter(x => filtre === 'tout' || x[2][0] === filtre); return M.length ? `<div class="gs-ecran"><h4>${H.esc(z)} <small>${M.length}</small></h4><div class="gs-cases">${M.map(([id, t, [k, n]]) => `<button class="gs-c ${k}" data-go="${id}" title="${H.esc(t)} · ${n}"><i></i><span>${H.esc(t)}</span></button>`).join('')}</div></div>` : ''; }).join('')}</div>
          <div class="hn-ticker" style="position:relative;height:30px;border-radius:8px;margin-top:10px"><div>${evs.length ? `🚨 ${evs.length} événement(s) en cours` : '🟢 Aucun incident en cours'}  ·  ${cpt.inconnu || 0} installations à inspecter  ·  posture : ${O().lire().posture}  ·  ${new Date().toLocaleString('fr-FR')}</div></div>
          <div class="row" style="gap:6px;margin-top:10px"><button class="btn" data-go="commandement">🗺️ Carte de toutes les installations</button><button class="btn" data-go="commander-51">🎖️ COMMANDER 51</button></div>`;
        go(v); H.$$('[data-f]', v).forEach(b => b.onclick = () => { filtre = b.dataset.f; draw(); });
      };
      draw();
      const t = setInterval(() => { if (!ok()) return clearInterval(t); const y = scrollY; draw(); scrollTo(0, y); }, 15000);
    },
  });

  /* ======================= 9. OPERATIONS REPLAY ======================= */
  H.view('operations-replay', {
    title: 'Operations Replay', icon: 'operations-replay', sub: 'Revoir les opérations passées', zone: 'Commandement des opérations',
    render(v) {
      const ok = garde(v, 'operations-replay'); let sel = null, k = 0, lecture = false, vitesse = 1, tm = null;
      const enregistrements = () => { const s = O().lire(); return [...O().OPS.filter(o => s.lances[o.id]?.fin).map(o => ({ type: 'op', o, s, t: s.lances[o.id].fin })), ...(s.crisesHisto || []).map((h, i) => ({ type: 'crise', h, c: O().CRISES.find(c => c.id === h.id), t: h.t, i }))].sort((a, b) => b.t - a.t); };
      const etapes = r => {
        if (r.type === 'op') { const { o, s } = r, b = s.briefes[o.id], p = s.plans[o.id], a = s.autor[o.id] || {}, l = s.lances[o.id];
          return [['📋', 'Briefing', b.t, `Score ${b.score} / ${b.n}.`, (b.reps || []).map(([q, x, j]) => `${j ? '✔' : '✖'} ${q} → « ${x} »`)], ['🗓️', 'Planification', p.t, `Plan validé, marge de ${p.marge} créneau(x).`, o.taches.map(([id, n, eq, d]) => `${O().EQUIPES[eq][0]} ${n} : ${O().CRENEAUX[p.pl?.[id]] || '?'} (${d} créneau${d > 1 ? 'x' : ''})`)], ['✍️', 'Autorisation', a.t || p.t, `${(a.sig || []).length} signature(s).`, (a.sig || []).map(x => `✍️ ${O().nomDe(x)}${a.sigT?.[x] ? ' · ' + hhmm(a.sigT[x]) : ''}`)], ['▶', 'Lancement', l.t, `Équipe : ${o.equipe.map(x => O().nomDe(x).split(' ')[0]).join(', ')}.`, []], ['✅', 'Fin de l\'opération', l.fin, `Réussite : ${l.note} %.`, [l.note >= 90 ? 'Opération exemplaire.' : 'Des points à améliorer : refais le briefing pour viser 100 %.']]]; }
        const { h, c } = r; return c.tours.map((T, i) => [['⏰', '📍', '⚖️', '🏁'][i], T[0].split(' · ')[0], h.t, T[0].split(' · ')[1] || T[0], [`Choix : « ${T[2][h.choix[i]]?.[0] || '?'} »`, `${['✖', '◐', '✔'][T[2][h.choix[i]]?.[1] ?? 0]} ${T[2][h.choix[i]]?.[2] || ''}`]]).concat([['📊', 'Bilan', h.t, `Note ${h.note} · impact ${Math.round(h.impact)} · confiance ${Math.round(h.confiance)}.`, []]]);
      };
      const stop = () => { clearTimeout(tm); lecture = false; };
      const draw = () => {
        const L = enregistrements();
        if (!sel) {
          v.innerHTML = tete('operations-replay', '⏪ Operations Replay', 'La salle des archives vidéo du commandement. Chaque opération terminée et chaque exercice de crise y est enregistré, étape par étape : réponses du briefing, planning, signatures, décisions, résultat. Rejoue-les pour comprendre ce qui a marché, et ce qui a coûté cher.') +
            (L.length ? `<div class="br-liste">${L.map((r, i) => `<button class="card br-m" data-r="${i}"><span>${r.type === 'op' ? r.o.e : r.c.e}</span><div><b>${r.type === 'op' ? r.o.nom : 'Exercice : ' + r.c.nom}</b><small>${dt(r.t)} à ${hhmm(r.t)}</small></div><i>${r.type === 'op' ? r.s.lances[r.o.id].note + ' %' : 'note ' + r.h.note}</i></button>`).join('')}</div>` : `<div class="card"><p>Aucun enregistrement pour l'instant. Termine une opération depuis <a href="#commander-51">COMMANDER 51</a> ou joue un exercice dans la <a href="#situation-room">Situation Room</a>.</p></div>`) + `<p class="hint">Pour revoir toute l'histoire du hangar, il y a aussi le <a href="#journal-cinema">journal cinématique</a>.</p>`;
          go(v); H.$$('[data-r]', v).forEach(b => b.onclick = () => { sel = L[+b.dataset.r]; k = 0; draw(); }); return;
        }
        const E = etapes(sel), cur = E[k];
        v.innerHTML = tete('operations-replay', `⏪ ${sel.type === 'op' ? sel.o.nom : sel.c.nom}`, 'Replay étape par étape.') +
          `<div class="rp-ecran"><div class="rp-rec">● REPLAY · ${dt(sel.t)}</div><div class="rp-etape" key="${k}"><span>${cur[0]}</span><h3>${cur[1]}</h3><p>${cur[3]}</p><ul>${cur[4].map(x => `<li>${H.esc(x)}</li>`).join('')}</ul></div><div class="rp-tl">${E.map((e, i) => `<button class="${i === k ? 'on' : i < k ? 'vu' : ''}" data-k="${i}" title="${H.esc(e[1])}">${e[0]}</button>`).join('')}</div></div>
          <div class="row" style="gap:6px;flex-wrap:wrap;justify-content:center;margin:10px 0"><button class="btn" id="rp-d">⏮</button><button class="btn" id="rp-p" ${k ? '' : 'disabled'}>◀</button><button class="btn primary" id="rp-l">${lecture ? '⏸ Pause' : '▶ Lecture'}</button><button class="btn" id="rp-s" ${k < E.length - 1 ? '' : 'disabled'}>▶</button><button class="btn" id="rp-v">Vitesse ×${vitesse}</button><button class="btn" id="rp-q">← Archives</button></div>`;
        const pas = () => { if (!ok() || !lecture) return; if (k >= E.length - 1) { lecture = false; earn('archiviste-ops'); return draw(); } k++; draw(); tm = setTimeout(pas, 3500 / vitesse); };
        H.$$('[data-k]', v).forEach(b => b.onclick = () => { stop(); k = +b.dataset.k; draw(); });
        H.$('#rp-d', v).onclick = () => { stop(); k = 0; draw(); }; H.$('#rp-p', v).onclick = () => { stop(); k--; draw(); }; H.$('#rp-s', v).onclick = () => { stop(); k++; draw(); };
        H.$('#rp-l', v).onclick = () => { if (lecture) { stop(); draw(); } else { lecture = true; if (k >= E.length - 1) k = 0; draw(); tm = setTimeout(pas, 3500 / vitesse); } };
        H.$('#rp-v', v).onclick = () => { vitesse = vitesse === 1 ? 2 : vitesse === 2 ? 4 : 1; draw(); };
        H.$('#rp-q', v).onclick = () => { stop(); sel = null; draw(); };
      };
      draw();
    },
  });

  /* ======================= 10. STRATEGIC DECISIONS ======================= */
  // [id, emoji, nom, description, effets {securite, innovation, finances, image}, effet sur le hangar]
  const PROJETS = [
    ['soc', '🛡️', 'SOC ouvert 24 h / 24', 'Des analystes jour et nuit.', { securite: 15, finances: -10 }, 'Les crises nocturnes sont repérées en minutes.'],
    ['zt', '🔐', 'Architecture zéro confiance', 'Chaque accès est vérifié, plus de réseau « de confiance ».', { securite: 12, innovation: 4, finances: -8 }, 'Les fuites et les attaques fournisseurs se propagent moins.'],
    ['formation', '🎓', 'Plan de formation du personnel', 'Sensibilisation mensuelle pour tout le monde.', { securite: 8, image: 4, finances: -4 }, 'Le risque d\'hameçonnage baisse fortement.'],
    ['pca', '🏗️', 'Second datacenter et plan de continuité', 'Un site de secours testé deux fois par an.', { securite: 10, finances: -12 }, 'Une panne majeure n\'arrête plus le hangar.'],
    ['ia', '🤖', 'Laboratoire de recherche IA', 'Atlas devient un centre de recherche.', { innovation: 18, finances: -10, image: 4 }, 'De nouvelles pièces au musée des technologies.'],
    ['spatial', '🚀', 'Programme spatial étendu', 'Trois lancements par an depuis le Spaceport 51.', { innovation: 12, image: 10, finances: -14 }, 'L\'agence orbitale devient un partenaire majeur.'],
    ['clients', '🏢', 'Offre de services aux PME', 'Vendre des audits aux petites entreprises.', { finances: 16, image: 6, securite: -3 }, 'Plus de clients… et plus de responsabilités.'],
    ['open', '🌍', 'Publier nos outils en open source', 'Partager les outils du hangar avec la communauté.', { image: 12, innovation: 6, finances: -2 }, 'Les hackers éthiques adorent le hangar.'],
  ];
  // chocs annuels : [texte, condition protectrice, pénalité, bonus]
  const CHOCS = [['🌊 Une vague de rançongiciels frappe la région.', 'soc', { securite: -14, finances: -8, image: -6 }, { image: 6 }], ['🎣 Une grosse campagne d\'hameçonnage vise le personnel.', 'formation', { securite: -10, image: -4 }, { securite: 4 }], ['🔥 Un incendie touche le datacenter principal.', 'pca', { finances: -16, securite: -8 }, { image: 4 }], ['📦 Un fournisseur de logiciel est piraté.', 'zt', { securite: -12, image: -6 }, { securite: 4 }]];
  const IND0 = () => ({ securite: 50, innovation: 50, finances: 60, image: 50 });
  const NOMS_IND = { securite: ['🛡️', 'Sécurité'], innovation: ['💡', 'Innovation'], finances: ['💶', 'Finances'], image: ['🌟', 'Image'] };
  H.view('strategic-decisions', {
    title: 'Strategic Decisions', icon: 'strategic-decisions', sub: 'Décider de l\'avenir du hangar', zone: 'Commandement des opérations',
    render(v) {
      let choix = [];
      const draw = msg => {
        const s = Object.assign({ annee: 0, ind: IND0(), projets: {}, histo: [] }, lire('h51-strategie', {})), fini = s.annee >= 4, dispo = PROJETS.filter(p => !s.projets[p[0]]);
        const W = 600, Hh = 160, pts = k => [IND0()[k], ...s.histo.map(h => h.ind[k])].map((x, i) => `${i / 4 * W},${Hh - x / 100 * Hh}`).join(' ');
        const vision = () => { const top = Object.entries(s.ind).sort((a, b) => b[1] - a[1])[0][0]; return { securite: 'En 2030, le hangar est une forteresse : le centre de cybersécurité de référence de la région.', innovation: 'En 2030, le hangar est un laboratoire du futur : on y invente ce que les autres utiliseront demain.', finances: 'En 2030, le hangar est une entreprise prospère, avec des centaines de clients.', image: 'En 2030, le hangar est célèbre : tout le monde veut le visiter et y travailler.' }[top]; };
        v.innerHTML = tete('strategic-decisions', '♟️ Strategic Decisions', 'Ici, on ne décide pas pour demain, mais pour les quatre prochaines années. Chaque année, choisis deux grands projets. Ils font évoluer la sécurité, l\'innovation, les finances et l\'image du hangar. Chaque année arrive aussi un coup dur : il fait moins mal si tu l\'as préparé. Tes choix se voient ailleurs : réputation, risques de l\'Executive Dashboard, état du hangar.') + bulle(msg) +
          `<div class="grid2"><div class="card"><h3>📈 Trajectoire ${2026}–${2026 + 4}</h3><svg viewBox="0 0 ${W} ${Hh}" class="sd-g" preserveAspectRatio="none">${[25, 50, 75].map(y => `<line x1="0" x2="${W}" y1="${Hh - y / 100 * Hh}" y2="${Hh - y / 100 * Hh}"/>`).join('')}${Object.keys(NOMS_IND).map((k, i) => `<polyline points="${pts(k)}" stroke="${['#3b82f6', '#a855f7', '#16a34a', '#eab308'][i]}"/>`).join('')}</svg><div class="sd-leg">${Object.entries(NOMS_IND).map(([k, [e, n]], i) => `<span style="--c:${['#3b82f6', '#a855f7', '#16a34a', '#eab308'][i]}">${e} ${n} <b>${Math.round(s.ind[k])}</b></span>`).join('')}</div></div>
            <div class="card"><h3>🗓️ ${fini ? 'Plan terminé' : `Année ${2027 + s.annee}`}</h3>${s.histo.length ? `<ul class="cm-fil">${s.histo.map(h => `<li><b>${h.annee}</b> · ${h.projets.map(p => PROJETS.find(x => x[0] === p)[1]).join(' ')} · ${h.choc}</li>`).join('')}</ul>` : '<p class="hint">Aucune année jouée.</p>'}${fini ? `<p class="sd-vision">🔭 ${vision()}</p><button class="btn" id="sd-raz">↻ Nouveau plan stratégique</button>` : ''}</div></div>` +
          (fini ? '' : `<div class="card"><h3>Choisis 2 projets pour ${2027 + s.annee} (${choix.length} / 2)</h3><div class="sd-projets">${dispo.map(([id, e, n, d, ef, h]) => `<button class="sd-p ${choix.includes(id) ? 'on' : ''}" data-p="${id}"><span>${e}</span><b>${n}</b><small>${d}</small><div>${Object.entries(ef).map(([k, x]) => `<i class="${x > 0 ? 'up' : 'dn'}">${NOMS_IND[k][0]} ${x > 0 ? '+' : ''}${x}</i>`).join('')}</div><em>${h}</em></button>`).join('')}</div><button class="btn primary" id="sd-ok" ${choix.length === 2 ? '' : 'disabled'} style="margin-top:10px">✔ Valider l'année ${2027 + s.annee}</button></div>`) +
          `<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px"><button class="btn" data-go="living-hangar">🌿 Le conseil du jour (Living Hangar)</button><button class="btn" data-go="executive-dashboard">🏛️ Executive Dashboard</button><button class="btn" data-go="evolution">🏗️ L'évolution du bâtiment</button></div>`;
        go(v);
        H.$$('[data-p]', v).forEach(b => b.onclick = () => { const id = b.dataset.p; choix = choix.includes(id) ? choix.filter(x => x !== id) : choix.length < 2 ? [...choix, id] : [choix[1], id]; draw(); });
        const okb = H.$('#sd-ok', v); if (okb) okb.onclick = () => {
          const s2 = Object.assign({ annee: 0, ind: IND0(), projets: {}, histo: [] }, lire('h51-strategie', {})); choix.forEach(id => { s2.projets[id] = 2027 + s2.annee; Object.entries(PROJETS.find(p => p[0] === id)[4]).forEach(([k, x]) => { s2.ind[k] = Math.max(0, Math.min(100, s2.ind[k] + x)); }); });
          const ch = CHOCS[(s2.annee + H.kit.hash(choix.join())) % CHOCS.length], protege = !!s2.projets[ch[1]]; Object.entries(protege ? ch[3] : ch[2]).forEach(([k, x]) => { s2.ind[k] = Math.max(0, Math.min(100, s2.ind[k] + x)); });
          const txt = `${ch[0]} ${protege ? 'Le hangar était prêt : dégâts limités.' : 'Le hangar n\'était pas préparé.'}`; s2.histo.push({ annee: 2027 + s2.annee, projets: choix.slice(), choc: txt, ind: { ...s2.ind } }); s2.annee++;
          choix.forEach(id => { const b = { soc: ['cert', 15], zt: ['cert', 8], formation: ['clients', 10], pca: ['clients', 8], ia: ['recherche', 15], spatial: ['spatial', 20], clients: ['clients', 15], open: ['hackers', 20] }[id]; H.reputation?.bonus?.(b[0], b[1]); });
          ecrire('h51-strategie', s2); const so = O().lire(); O().ordre(so, `♟️ Plan stratégique ${2027 + s2.annee - 1} : ${choix.map(id => PROJETS.find(p => p[0] === id)[2]).join(' + ')}`); O().sauver(so); log(`Décision stratégique ${2027 + s2.annee - 1} : ${choix.map(id => PROJETS.find(p => p[0] === id)[2]).join(', ')}`); K$.gagner('sd-' + s2.annee, 4); earn('plan-strategique');
          if (s2.annee >= 4) { earn('vision-2030'); if (Object.values(s2.ind).every(x => x >= 55)) earn('hangar-equilibre'); }
          choix = []; draw(['ok', txt]);
        };
        const rz = H.$('#sd-raz', v); if (rz) rz.onclick = () => { if (!confirm('Recommencer un plan stratégique ? Les avantages de réputation déjà gagnés restent acquis.')) return; ecrire('h51-strategie', {}); draw(); };
      };
      draw();
    },
  });

  H.commander51b = { gains: K$.total };
})();
