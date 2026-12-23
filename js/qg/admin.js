// Économie et administration (1/2) : le Trésor du hangar (moteur commun) + 41. Hangar Treasury, 42. Research Grants,
// 43. Procurement Center, 44. Staff Contracts, 45. Department Budgets.
// Tout est en k€ fictifs, à l'échelle de l'organisation. Un « mois » avance quand on clôture le mois à la Trésorerie.
(() => {
  const { lire, ecrire, bulle } = H.kit;
  const C = '#0f766e', tete = H.kit.tete('Économie et administration', '🏦', C), K$ = H.kit.caisse('h51-admin-gains');
  const log = t => H.journal?.log('admin', t), earn = b => H.journal?.earn(b);
  const go = v => H.$$('[data-go]', v).forEach(b => b.onclick = () => { location.hash = b.dataset.go; });
  const av = (id, t) => H.ops?.av ? H.ops.av(id, t) : '';
  const k = n => `${(Math.abs(n) < 10 ? Math.round(n * 10) / 10 : Math.round(n)).toLocaleString('fr-FR')} k€`;
  const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  const DEPS = { dir: ['🏛️', 'Direction'], def: ['🛡️', 'Défense'], off: ['⚔️', 'Offensif'], infra: ['🏗️', 'Infrastructure'], rech: ['🔬', 'Recherche'], log: ['📦', 'Logistique'] };

  /* ------------------------------ moteur commun ------------------------------ */
  const CONTRATS0 = [['agnes', 'Agnès Leroy', 'Directrice', 'dir', 'CDI', 7, null, 0], ['samir', 'Samir Haddad', 'RSSI', 'def', 'CDI', 6, null, 0], ['jmorel', 'Julien Morel', 'Chef de projet', 'rech', 'CDI', 5.5, null, 0], ['nora', 'Nora Kessler', 'Responsable infrastructure', 'infra', 'CDI', 5.2, null, 0], ['ines', 'Inès Benali', 'Cheffe d\'équipe SOC', 'def', 'CDI', 4.5, null, 0], ['hugo', 'Hugo Marchand', 'Chef d\'équipe offensive', 'off', 'CDI', 4.8, null, 0], ['sofia', 'Sofia Petrov', 'Experte DFIR', 'def', 'CDI', 5, null, 0], ['yanis', 'Yanis Moreau', 'Ingénieur DevSecOps', 'infra', 'CDI', 4.6, null, 0], ['lea', 'Léa Fontaine', 'Ingénieure réseau', 'infra', 'CDD', 3.8, 3, 16], ['karim', 'Karim Diallo', 'Technicien de maintenance', 'log', 'CDI', 3.2, null, 0], ['margot', 'Margot Aubert', 'Archiviste', 'rech', 'CDI', 3.4, null, 0], ['tom', 'Tom Rivière', 'Stagiaire', 'def', 'Stage', .6, 2, 4]];
  // [id, nom, prob par mois (%), coût de réparation (k€), installation de maintenance liée, actif assuré lié]
  const INCIDENTS = [['clim', '🌡️ Panne de la climatisation du datacenter', 10, 120, 'clim', 'datacenter'], ['groupe', '⚡ Le groupe électrogène ne démarre pas pendant une coupure', 5, 80, 'groupe', 'datacenter'], ['ascenseur', '🛗 Ascenseur bloqué', 7, 40, 'ascenseurs', null], ['reseau', '📶 Panne du cœur de réseau', 6, 90, 'reseau', 'datacenter'], ['robot', '🤖 Un robot R-51 tombe dans l\'escalier', 8, 25, 'robots', null], ['drone', '🚁 Un drone d\'inspection s\'écrase', 5, 30, null, 'drones'], ['camion', '🚚 Accrochage du camion de livraison', 4, 35, null, 'vehicules'], ['cyber', '🦠 Rançongiciel sur un serveur de fichiers', 6, 300, null, 'cyber']];
  const VIDE = () => ({ mois: 0, caisse: 1800, histo: [], ledger: [], budgets: { dir: 150, def: 300, off: 200, infra: 300, rech: 150, log: 100 }, depDep: {}, grants: {}, ext: null, commandes: [], contrats: Object.fromEntries(CONTRATS0.map(c => [c[0], { type: c[4], salaire: c[5], fin: c[6], anciennete: c[7], actif: true }])), recrues: {}, assurance: {}, mfa: false, sauvegardes: false, licences: {}, marche: {}, maint: {}, incidents: [], transferts: {} });
  const etat = () => { const s = Object.assign(VIDE(), lire('h51-tresor', {})); s.contrats = Object.assign(VIDE().contrats, s.contrats); return s; };
  const sauver = s => { s.ledger = s.ledger.slice(-200); ecrire('h51-tresor', s); };
  const date = m => `${MOIS[m % 12]} ${2027 + Math.floor(m / 12)}`;
  const ecrit = (s, lib, montant, cat, dep) => { s.ledger.push([s.mois, lib, Math.round(montant * 10) / 10, cat]); s.caisse += montant; if (dep && montant < 0) s.depDep[dep] = (s.depDep[dep] || 0) - montant; };
  const charges = s => { // charges mensuelles récurrentes
    const L = [];
    Object.entries(s.contrats).forEach(([id, c]) => { if (c.actif) L.push(['salaire', `Salaire ${CONTRATS0.find(x => x[0] === id)?.[1] || s.recrues[id]?.nom || id}`, c.salaire * 1.45, c.dep || CONTRATS0.find(x => x[0] === id)?.[3] || s.recrues[id]?.dep || 'dir']); });
    Object.entries(s.recrues).forEach(([id, r]) => { if (r.actif && !s.contrats[id]) L.push(['salaire', `Prestation ${r.nom}`, r.salaire, r.dep]); });
    (H.admin2?.chargesExtra?.(s) || []).forEach(x => L.push(x));
    Object.entries(s.grants).forEach(([id, g]) => { if (g.etat === 'cours') { const G = GRANTS.find(x => x[0] === id); L.push(['recherche', `Subvention interne : ${G[1]}`, G[3] / G[4], 'rech']); } });
    return L;
  };
  const recettes = s => { const rep = H.reputation?.scores?.() || {}; return [['Contrats des PME clientes', 110 + Math.round((rep.clients || 0) / 3)], ['Audits et tests d\'intrusion', 40 + Math.round((rep.hackers || 0) / 4)], ['Partenariat Agence orbitale', (rep.spatial || 0) > 50 ? 30 : 0]].filter(r => r[1] > 0); };
  function cloturer() {
    const s = etat(), avant = s.caisse, evts = [];
    recettes(s).forEach(([l, m]) => ecrit(s, l, m, 'recette'));
    if (s.ext?.gagne && !s.ext.verse) { ecrit(s, 'Subvention de l\'Agence de l\'innovation', 150, 'recette'); s.ext.verse = true; evts.push('💶 L\'Agence de l\'innovation verse 150 k€.'); }
    charges(s).forEach(([cat, l, m, dep]) => ecrit(s, l, -m, cat, dep));
    // commandes livrées
    s.commandes.forEach(c => { if (!c.livre && s.mois + 1 >= c.arrivee) { c.livre = true; evts.push(`📦 Livraison : ${c.nom} (${c.fournisseur}).`); } });
    // subventions internes terminées
    Object.entries(s.grants).forEach(([id, g]) => { if (g.etat === 'cours' && s.mois + 1 - g.debut >= GRANTS.find(x => x[0] === id)[4]) { const ok = Math.random() * 100 < GRANTS.find(x => x[0] === id)[5]; g.etat = ok ? 'reussi' : 'echec'; evts.push(`${ok ? '🎉' : '😕'} Projet de recherche « ${GRANTS.find(x => x[0] === id)[1]} » : ${ok ? 'réussi' : 'échec, mais beaucoup appris'}.`); if (ok) { H.reputation?.bonus?.('recherche', 10); earn('recherche-reussie'); } } });
    // contrats qui arrivent à échéance
    Object.entries(s.contrats).forEach(([id, c]) => { if (c.actif && c.fin != null) { c.fin--; c.anciennete = (c.anciennete || 0) + 1; if (c.fin <= 0) { c.actif = false; evts.push(`📄 Fin du contrat de ${CONTRATS0.find(x => x[0] === id)?.[1] || id}.`); } } });
    // incidents du mois
    INCIDENTS.forEach(([id, nom, p, cout, inst, actif]) => {
      const m = H.admin2?.maintNiveau?.(s, inst) || 0, prob = p * (m ? .4 : 1) * (id === 'cyber' && s.mfa ? .5 : 1);
      if (Math.random() * 100 >= prob) return;
      let reste = m === 2 ? 0 : cout, note = m === 2 ? 'réparation couverte par le contrat de maintenance' : '';
      const ass = H.admin2?.indemnite?.(s, actif, reste) || [0, ''];
      if (ass[0]) { reste -= ass[0]; note = (note ? note + ' · ' : '') + ass[1]; }
      ecrit(s, `${nom}${note ? ' (' + note + ')' : ''}`, -reste, 'incident'); s.incidents.push([s.mois, nom, cout, reste]); evts.push(`${nom} : coût ${k(reste)}${note ? ' (' + note + ')' : ''}.`);
    });
    s.mois++; s.histo.push({ mois: s.mois, caisse: Math.round(s.caisse), resultat: Math.round(s.caisse - avant) });
    sauver(s); log(`Trésorerie : clôture de ${date(s.mois - 1)} (${s.caisse - avant >= 0 ? '+' : ''}${k(s.caisse - avant)})`); earn('tresorier');
    if (s.mois >= 12) earn('annee-comptable'); if (s.caisse < 0) earn('decouvert');
    return { delta: s.caisse - avant, evts };
  }
  H.tresor = { etat, sauver, cloturer, ecrit, charges, recettes, date, k, DEPS, CONTRATS0, INCIDENTS };
  const bandeau = s => `<div class="tr-bandeau"><span>🏦 Trésorerie <b class="${s.caisse < 0 ? 'dn' : ''}">${k(s.caisse)}</b></span><span>📅 ${date(s.mois)}</span><span>${s.mois ? `Dernier mois : <b class="${(s.histo.at(-1)?.resultat || 0) < 0 ? 'dn' : 'up'}">${(s.histo.at(-1)?.resultat || 0) >= 0 ? '+' : ''}${k(s.histo.at(-1)?.resultat || 0)}</b>` : 'Aucun mois clôturé'}</span>${H.current !== 'hangar-treasury' ? '<button class="btn" data-go="hangar-treasury">🏦 Trésorerie</button>' : ''}</div>`;
  H.tresor.bandeau = bandeau;

  /* ======================= 41. HANGAR TREASURY ======================= */
  H.view('hangar-treasury', {
    title: 'Hangar Treasury', icon: 'hangar-treasury', sub: 'Trésorerie et finances de l\'organisation', zone: 'Économie et administration',
    render(v) {
      let filtre = 'tout';
      const draw = msg => {
        const s = etat(), ch = charges(s), rc = recettes(s), totC = ch.reduce((a, x) => a + x[2], 0), totR = rc.reduce((a, x) => a + x[1], 0), cats = {}; ch.forEach(([c, , m]) => { cats[c] = (cats[c] || 0) + m; });
        const H2 = s.histo.slice(-12), mx = Math.max(1, ...H2.map(h => Math.abs(h.caisse)), 2000), W = 600, Hh = 180;
        const L = s.ledger.filter(l => filtre === 'tout' || l[3] === filtre).slice(-40).reverse();
        v.innerHTML = tete('hangar-treasury', '🏦 Hangar Treasury', 'La trésorerie de toute l\'organisation (fictive, en milliers d\'euros). Chaque mois, les clients paient, les salaires, les licences, les assurances et les contrats d\'entretien sont prélevés, et parfois un incident coûte cher. C\'est ici qu\'on clôture le mois : toutes les salles de l\'aile Économie et administration en dépendent.') + bulle(msg) + bandeau(s) +
          `<div class="ex-ks" style="grid-template-columns:repeat(4,1fr)"><div class="ex-k" style="--c:#16a34a"><small>Recettes prévues / mois</small><b>${k(totR)}</b></div><div class="ex-k" style="--c:#dc2626"><small>Charges prévues / mois</small><b>${k(totC)}</b></div><div class="ex-k" style="--c:${totR - totC >= 0 ? '#16a34a' : '#dc2626'}"><small>Résultat prévu</small><b>${totR - totC >= 0 ? '+' : ''}${k(totR - totC)}</b></div><div class="ex-k" style="--c:#0f766e"><small>Mois de trésorerie d'avance</small><b>${totC > totR ? Math.max(0, Math.floor(s.caisse / (totC - totR))) : '∞'}</b></div></div>
          <div class="row" style="gap:8px;margin:10px 0"><button class="btn primary" id="tr-clo">📅 Clôturer ${date(s.mois)}</button><button class="btn" id="tr-raz" style="font-size:12px">↻ Nouvel exercice</button></div>
          <div class="grid2"><div class="card"><h3>📈 Trésorerie (12 derniers mois)</h3><svg viewBox="0 0 ${W} ${Hh}" class="tr-g"><line x1="0" x2="${W}" y1="${Hh / 2}" y2="${Hh / 2}" stroke="#94a3b8" stroke-dasharray="4 4"/>${H2.map((h, i) => { const bw = W / 12, x = i * bw + 6, y = Hh / 2 - h.caisse / mx * (Hh / 2 - 10); return `<rect x="${x}" y="${Math.min(y, Hh / 2)}" width="${bw - 12}" height="${Math.abs(Hh / 2 - y)}" fill="${h.caisse >= 0 ? '#0f766e' : '#dc2626'}" rx="3"/><text x="${x + (bw - 12) / 2}" y="${Hh - 4}" font-size="10" text-anchor="middle" fill="currentColor">${MOIS[(h.mois - 1) % 12].slice(0, 3)}</text>`; }).join('') || `<text x="${W / 2}" y="${Hh / 2 - 8}" text-anchor="middle" font-size="13" fill="#94a3b8">Clôture un premier mois pour voir la courbe</text>`}</svg></div>
            <div class="card"><h3>🧾 Charges du mois par poste</h3>${Object.entries(cats).sort((a, b) => b[1] - a[1]).map(([c, m]) => `<div class="sr-j" style="grid-template-columns:110px 1fr 80px"><small>${{ salaire: '👥 Salaires', licence: '🔑 Licences', assurance: '🛡️ Assurances', maintenance: '🔧 Maintenance', recherche: '🔬 Recherche' }[c] || c}</small><div class="meter"><i style="width:${m / totC * 100}%;background:${C}"></i></div><b>${k(m)}</b></div>`).join('')}<p class="hint">Les salaires sont comptés charges patronales comprises (environ ×1,45).</p></div></div>
          <div class="card"><h3>📒 Grand livre</h3><div class="seg" style="flex-wrap:wrap;margin-bottom:6px">${[['tout', 'Tout'], ['recette', 'Recettes'], ['salaire', 'Salaires'], ['achat', 'Achats'], ['incident', 'Incidents'], ['assurance', 'Assurances'], ['licence', 'Licences'], ['maintenance', 'Maintenance'], ['recherche', 'Recherche']].map(([f, l]) => `<button data-f="${f}" class="${filtre === f ? 'on' : ''}">${l}</button>`).join('')}</div><table class="sc-tab tr-livre">${L.map(([m, l, x]) => `<tr><td>${date(m)}</td><td>${H.esc(l)}</td><td class="${x < 0 ? 'dn' : 'up'}" style="text-align:right">${x >= 0 ? '+' : ''}${x.toLocaleString('fr-FR')} k€</td></tr>`).join('') || '<tr><td class="hint">Aucune écriture.</td></tr>'}</table></div>
          <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px"><button class="btn" data-go="finances">💰 Direction financière (budget du mois)</button><button class="btn" data-go="economie">💹 Économie interne</button><button class="btn" data-go="annual-report">📘 Rapport annuel</button></div>`;
        go(v);
        H.$('#tr-clo', v).onclick = () => { const r = cloturer(); K$.gagner('tr-' + etat().mois, 1); draw([r.delta >= 0 ? 'ok' : 'faute', `<b>${date(etat().mois - 1)} clôturé : ${r.delta >= 0 ? '+' : ''}${k(r.delta)}</b>${r.evts.length ? '<br>' + r.evts.join('<br>') : ''}`]); };
        H.$('#tr-raz', v).onclick = () => { if (!confirm('Recommencer un nouvel exercice ? La trésorerie, les contrats et l\'historique repartent de zéro.')) return; ecrire('h51-tresor', {}); draw(['ok', 'Nouvel exercice ouvert.']); };
        H.$$('[data-f]', v).forEach(b => b.onclick = () => { filtre = b.dataset.f; draw(); });
      };
      draw();
    },
  });

  /* ======================= 42. RESEARCH GRANTS ======================= */
  // [id, titre, porteur, coût total k€, durée (mois), chance de succès %, apport]
  const GRANTS = [['pqc', 'Migration vers la cryptographie post-quantique', 'samir', 120, 6, 80, 'Protège nos secrets contre l\'ordinateur quantique.'], ['ia-soc', 'IA d\'aide au tri des alertes du SOC', 'ines', 180, 8, 60, 'Moins de fausses alertes, analystes moins épuisés.'], ['halcyon', 'Blindage contre les tempêtes solaires', 'nora', 250, 10, 50, 'Le projet HALCYON passe à la vitesse supérieure.'], ['robot', 'Robot d\'inspection des baies', 'karim', 90, 4, 70, 'Repère les surchauffes avant la panne.'], ['bio', 'Capteurs biologiques pour la serre', 'margot', 150, 9, 35, 'Très innovant… et très incertain.'], ['edu', 'Programme de formation pour les PME', 'hugo', 60, 3, 90, 'Les clients apprennent à se défendre.']];
  const ENVELOPPE = 400;
  const DOSSIER = [['Objectif', [['Faire de la recherche', 0], ['Protéger les PME de la région contre les rançongiciels', 2], ['Acheter des ordinateurs neufs', 0]]], ['Méthode', [['Un plan en 3 étapes avec des jalons mesurables', 2], ['On verra en avançant', 0], ['Copier ce que font les autres', 0]]], ['Budget', [['Un budget détaillé poste par poste', 2], ['Un chiffre rond : 1 million', 0], ['Le budget sera précisé plus tard', 0]]], ['Partenaires', [['Deux laboratoires universitaires et un club d\'entreprises', 2], ['Aucun', 0], ['Nos amis', 0]]]];
  H.view('research-grants', {
    title: 'Research Grants', icon: 'research-grants', sub: 'Financer des projets de recherche', zone: 'Économie et administration',
    render(v) {
      let sel = new Set(), dossier = {};
      const draw = msg => {
        const s = etat(), engage = Object.keys(s.grants).reduce((a, id) => a + GRANTS.find(g => g[0] === id)[3], 0), choisis = [...sel].reduce((a, id) => a + GRANTS.find(g => g[0] === id)[3], 0), reste = ENVELOPPE - engage;
        v.innerHTML = tete('research-grants', '🔬 Research Grants', `Le comité des subventions de recherche. Une enveloppe de ${ENVELOPPE} k€ pour l'année ; six chercheurs du hangar présentent leur projet. Choisis lesquels financer : coût, durée, chance de réussite et apport. Les projets financés sont payés chaque mois à la Trésorerie, et leur résultat tombe à la fin.`) + bulle(msg) + bandeau(s) +
          `<p>Enveloppe : <b>${k(reste)}</b> disponibles sur ${k(ENVELOPPE)} · sélection : <b class="${choisis > reste ? 'dn' : ''}">${k(choisis)}</b></p><div class="rg-grille">${GRANTS.map(([id, t, p, cout, d, ch, ap]) => { const g = s.grants[id]; return `<div class="card rg-p ${g ? 'finance ' + g.etat : sel.has(id) ? 'sel' : ''}"><div class="br-qui">${av(p, 34)}<div><b>${t}</b><small>porté par ${H.tresor && H.ops?.nomDe ? H.ops.nomDe(p) : p}</small></div></div><p class="hint">${ap}</p><div class="rg-chiffres"><span>💶 ${k(cout)}</span><span>⏳ ${d} mois</span><span>🎯 ${ch} %</span></div>${g ? `<p class="rg-etat">${g.etat === 'cours' ? `⏳ En cours depuis ${date(g.debut)}` : g.etat === 'reussi' ? '🎉 Réussi' : '😕 Échec'}</p>` : `<label class="ia-reco"><input type="checkbox" data-g="${id}" ${sel.has(id) ? 'checked' : ''}> Financer</label>`}</div>`; }).join('')}</div>
          <button class="btn primary" id="rg-ok" ${sel.size && choisis <= reste ? '' : 'disabled'}>✔ Accorder les subventions</button><p class="hint">Astuce : comparer l'espérance de réussite (chance × apport) au coût. Un portefeuille mêle des paris sûrs et un ou deux paris audacieux.</p>
          <div class="card"><h3>📨 Candidater à l'Agence de l'innovation (fictive)</h3>${s.ext ? `<p class="rp-bulle ${s.ext.gagne ? 'rpb-ok' : 'rpb-faute'}">${s.ext.gagne ? `✔ Dossier retenu (note ${s.ext.note} / 8) : 150 k€ seront versés à la prochaine clôture.` : `✖ Dossier refusé (note ${s.ext.note} / 8). Un bon dossier a un objectif précis, une méthode mesurable, un budget détaillé et des partenaires.`}</p>${!s.ext.gagne ? '<button class="btn" id="rg-rez">↻ Réécrire le dossier</button>' : ''}` : `<p>Monte le dossier en choisissant la meilleure formulation de chaque partie.</p>${DOSSIER.map(([n, opts], i) => `<div class="cc-q"><b>${n}</b><div class="seg" style="flex-wrap:wrap">${opts.map(([t], j) => `<button data-dos="${i}|${j}" class="${dossier[i] === j ? 'on' : ''}">${t}</button>`).join('')}</div></div>`).join('')}<button class="btn primary" id="rg-env" ${Object.keys(dossier).length === DOSSIER.length ? '' : 'disabled'}>📨 Envoyer le dossier</button>`}</div>
          <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px"><button class="btn" data-go="advanced-projects">🗃️ Advanced Projects</button><button class="btn" data-go="future-studies">🔭 Future Studies</button></div>`;
        go(v);
        H.$$('[data-g]', v).forEach(c => c.onchange = () => { c.checked ? sel.add(c.dataset.g) : sel.delete(c.dataset.g); draw(); });
        const okb = H.$('#rg-ok', v); if (okb) okb.onclick = () => { const s2 = etat(); sel.forEach(id => { s2.grants[id] = { debut: s2.mois, etat: 'cours' }; }); sauver(s2); log(`Research Grants : ${sel.size} projet(s) financé(s)`); earn('mecene'); K$.gagner('rg', 3); sel = new Set(); draw(['ok', 'Subventions accordées. Les versements commencent à la prochaine clôture.']); };
        H.$$('[data-dos]', v).forEach(b => b.onclick = () => { const [i, j] = b.dataset.dos.split('|').map(Number); dossier[i] = j; draw(); });
        const env = H.$('#rg-env', v); if (env) env.onclick = () => { const note = DOSSIER.reduce((a, [, o], i) => a + o[dossier[i]][1], 0), s2 = etat(); s2.ext = { note, gagne: note >= 6 }; sauver(s2); if (note >= 6) { earn('dossier-retenu'); K$.gagner('rg-ext', 4); } draw(); };
        const rez = H.$('#rg-rez', v); if (rez) rez.onclick = () => { const s2 = etat(); s2.ext = null; sauver(s2); dossier = {}; draw(); };
      };
      draw();
    },
  });

  /* ======================= 43. PROCUREMENT CENTER ======================= */
  // [id, besoin, département, devis [[fournisseur, prix k€, délai mois, remarque, verdict bon|moyen|piege]]]
  const BESOINS = [
    ['serveurs', '🗄️ 4 serveurs pour le datacenter', 'infra', [['ServTech', 85, 2, 'Support 5 ans, mises à jour du firmware garanties.', 'bon'], ['LowCost Racks', 52, 1, 'Moins cher… mais plus aucune mise à jour de sécurité du firmware.', 'piege'], ['NordicData', 98, 3, 'Chiffrement matériel, support 7 ans. Cher.', 'moyen']]],
    ['portables', '💻 12 ordinateurs portables', 'off', [['PortaPro', 24, 1, 'Garantie 3 ans, chiffrement du disque activé.', 'bon'], ['MegaPC', 21, 1, '⚠️ E-mail reçu hier : « Nous avons changé de banque, merci de payer sur ce nouveau RIB. »', 'piege'], ['ReconditionnéPlus', 14, 1, 'Reconditionnés, garantie 1 an. Disques effacés certifiés.', 'moyen']]],
    ['parefeu', '🧱 Pare-feu de nouvelle génération', 'def', [['GuardWall X5', 40, 2, 'Fin de support annoncée dans 10 mois.', 'piege'], ['GuardWall X7', 55, 2, 'Modèle récent, support 6 ans.', 'bon'], ['Pare-feu « fait maison »', 8, 3, 'Un stagiaire propose de le monter lui-même.', 'piege']]],
    ['drones', '🚁 3 drones d\'inspection', 'log', [['SkyEye', 18, 1, 'Marquage CE, chiffrement de la liaison vidéo.', 'bon'], ['DroneDiscount', 9, 2, 'Pas de marquage CE, la vidéo passe en clair.', 'piege'], ['AéroPro', 26, 1, 'Excellente qualité, mais deux fois le besoin.', 'moyen']]],
    ['ecrans', '🖥️ 30 écrans pour l\'open space', 'dir', [['VisioBureau', 6, 1, 'Classe énergétique A, garantie 3 ans.', 'bon'], ['ÉcranFlash', 5, 4, 'Délai de 4 mois.', 'moyen'], ['GrandÉcran', 15, 1, 'Écrans 49 pouces incurvés. Superbes. Inutiles.', 'moyen']]],
  ];
  H.view('procurement-center', {
    title: 'Procurement Center', icon: 'procurement-center', sub: 'Commander de nouveaux équipements', zone: 'Économie et administration',
    render(v) {
      let ver = null;
      const draw = msg => {
        const s = etat();
        v.innerHTML = tete('procurement-center', '🛒 Procurement Center', 'Le service des achats. Chaque département a un besoin ; trois fournisseurs ont envoyé un devis. Le moins cher n\'est pas toujours le bon choix : sécurité, support, délai, et parfois une tentative de fraude. La commande est payée sur le budget du département, et livrée après le délai.') + bulle(msg) + bandeau(s) +
          `<div class="pc-liste">${BESOINS.map(([id, n, dep, devis]) => { const c = s.commandes.find(x => x.id === id); return `<div class="card pc-b"><h3>${n} <small>· ${DEPS[dep][0]} ${DEPS[dep][1]}</small></h3>${c ? `<p class="rp-bulle ${c.verdict === 'piege' ? 'rpb-faute' : 'rpb-ok'}">${c.livre ? '📦 Livré' : `🚚 Commandé chez ${c.fournisseur}, livraison en ${date(c.arrivee - 1)}`} · ${k(c.prix)}. ${c.verdict === 'bon' ? '✔ Meilleur choix.' : c.verdict === 'moyen' ? '◐ Acceptable, mais il y avait mieux.' : '✖ Mauvais choix : ' + devis.find(d => d[0] === c.fournisseur)[3]}</p>` : `<div class="pc-devis">${devis.map(([f, p, d, r], i) => `<div class="pc-d"><b>${f}</b><span>💶 ${k(p)} · ⏳ ${d} mois</span><p>${r}</p>${f === 'MegaPC' && ver !== id ? `<button class="btn" data-ver="${id}">📞 Appeler le fournisseur sur son numéro habituel</button>` : ''}${f === 'MegaPC' && ver === id ? '<p class="rp-bulle rpb-ok">📞 « Nous n\'avons jamais changé de banque ! Cet e-mail est une arnaque. » Bien joué : c\'est la fraude au changement de RIB.</p>' : ''}<button class="btn" data-cmd="${id}|${i}">✔ Commander</button></div>`).join('')}</div>`}</div>`; }).join('')}</div>
          <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px"><button class="btn" data-go="department-budgets">📊 Budgets des départements</button><button class="btn" data-go="special-assets">🧰 Special Assets</button><button class="btn" data-go="entrepot">📦 Entrepôt</button></div>`;
        go(v); if (!H.views.entrepot) H.$('[data-go="entrepot"]', v)?.remove();
        H.$$('[data-ver]', v).forEach(b => b.onclick = () => { ver = b.dataset.ver; earn('anti-fraude-rib'); draw(); });
        H.$$('[data-cmd]', v).forEach(b => b.onclick = () => { const [id, i] = b.dataset.cmd.split('|'), B = BESOINS.find(x => x[0] === id), [f, p, d, , verdict] = B[3][+i], s2 = etat(); if (f === 'MegaPC' && ver !== id) H.toast?.('💸 Paiement envoyé sur le nouveau RIB…'); const perdu = f === 'MegaPC'; s2.commandes.push({ id, nom: B[1].replace(/^\S+\s/, ''), fournisseur: f, prix: p, arrivee: s2.mois + d + 1, dep: B[2], verdict: perdu ? 'piege' : verdict, livre: false }); ecrit(s2, `Achat : ${B[1].replace(/^\S+\s/, '')} chez ${f}${perdu ? ' (versé à un escroc)' : ''}`, -p, 'achat', B[2]); sauver(s2); log(`Procurement Center : ${B[1].replace(/^\S+\s/, '')} commandé chez ${f}`); if (verdict === 'bon' && !perdu) K$.gagner('pc-' + id, 2); if (BESOINS.every(x => s2.commandes.find(c => c.id === x[0] && c.verdict === 'bon'))) earn('acheteur-avise'); draw(); });
      };
      draw();
    },
  });

  /* ======================= 44. STAFF CONTRACTS ======================= */
  const CANDIDATS = [['c1', 'Analyste SOC junior', 'def', 'CDI', 3.6, null, true, 'Poste prévu au budget, profil adapté.'], ['c2', 'Stagiaire en développement (8 mois)', 'infra', 'Stage', .6, 8, false, 'En France, un stage ne peut pas dépasser 6 mois par an dans la même structure. Il faut réduire la durée ou proposer une alternance.'], ['c3', 'Pentesteur indépendant (3 mois)', 'off', 'Prestataire', 9, 3, true, 'Mission ponctuelle bien définie : un prestataire convient, avec un accord de confidentialité.'], ['c4', 'Ancien employé d\'un concurrent, qui propose d\'apporter « ses fichiers clients »', 'dir', 'CDI', 5, null, false, 'Récupérer des fichiers volés à un concurrent est illégal (secret des affaires). Refus.']];
  H.view('staff-contracts', {
    title: 'Staff Contracts', icon: 'staff-contracts', sub: 'Les contrats des employés virtuels', zone: 'Économie et administration',
    render(v) {
      const draw = msg => {
        const s = etat(), masse = Object.entries(s.contrats).filter(([, c]) => c.actif).reduce((a, [, c]) => a + c.salaire, 0);
        v.innerHTML = tete('staff-contracts', '📑 Staff Contracts', 'Le service du personnel. Chaque personne du hangar a un contrat (CDI, CDD, stage, prestation) avec un salaire et parfois une date de fin. Il faut décider des renouvellements et des recrutements, en respectant les règles du droit du travail (version française simplifiée).') + bulle(msg) + bandeau(s) +
          `<p>Masse salariale brute : <b>${k(masse)}</b> / mois (soit ${k(masse * 1.45)} charges comprises).</p><table class="sc-tab sc-contrats"><tr><th></th><th>Personne</th><th>Poste</th><th>Contrat</th><th>Salaire brut</th><th>Fin</th><th></th></tr>${CONTRATS0.map(([id, n, poste, dep]) => { const c = s.contrats[id]; return `<tr class="${c.actif ? '' : 'fini'}"><td>${av(id, 28)}</td><td><b>${n}</b></td><td>${poste} <small>${DEPS[dep][0]}</small></td><td><span class="sc-type t-${c.type.toLowerCase()}">${c.type}</span></td><td>${k(c.salaire)}</td><td>${!c.actif ? 'terminé' : c.fin == null ? '—' : `dans ${c.fin} mois`}</td><td>${c.actif && c.fin != null && c.fin <= 3 ? `<button class="btn" data-dec="${id}">Décider</button>` : ''}</td></tr>`; }).join('')}${Object.entries(s.recrues).filter(([, r]) => r.actif).map(([id, r]) => `<tr><td>🆕</td><td><b>${H.esc(r.nom)}</b></td><td>${DEPS[r.dep][0]}</td><td><span class="sc-type">${r.type}</span></td><td>${k(r.salaire)}</td><td>${r.fin ? r.fin + ' mois' : '—'}</td><td></td></tr>`).join('')}</table>
          <div id="sc-dec"></div>
          <div class="card"><h3>📥 Demandes de recrutement</h3>${CANDIDATS.map(([id, n, dep, type, sal, fin, ok, ex]) => { const d = s.recrues[id]?.decide ?? (s.transferts['rec-' + id]); return `<div class="sa-dem"><span class="ia-av">${DEPS[dep][0]}</span><div><b>${n}</b> · ${type} · ${k(sal)}/mois${fin ? ` · ${fin} mois` : ''}${d !== undefined ? `<p class="rp-bulle ${d === ok ? 'rpb-ok' : 'rpb-faute'}">${d ? 'Recruté.' : 'Refusé.'} ${d === ok ? '✔' : '✖'} ${ex}</p>` : `<div class="row" style="gap:6px;margin-top:4px"><button class="btn" data-rec="${id}|1">✔ Recruter</button><button class="btn" data-rec="${id}|0">✖ Refuser</button></div>`}</div></div>`; }).join('')}</div>
          <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px"><button class="btn" data-go="annuaire">📇 Annuaire du personnel</button><button class="btn" data-go="equipe-hangar">👥 L'équipe</button></div>`;
        go(v);
        H.$$('[data-dec]', v).forEach(b => b.onclick = () => { const id = b.dataset.dec, c = etat().contrats[id], z = H.$('#sc-dec', v), p = CONTRATS0.find(x => x[0] === id); const opts = id === 'lea' ? [['renouveler', 'Renouveler le CDD 6 mois', false, `Léa est en CDD depuis ${c.anciennete} mois : renouvelé de 6 mois, on dépasserait la durée maximale de 18 mois d'un CDD. Le contrat serait requalifié en CDI.`], ['cdi', 'Lui proposer un CDI', true, 'Poste durable, bonne ingénieure : le CDI est la bonne décision.'], ['fin', 'Arrêter le contrat', false, 'On perd une compétence clé alors que le besoin est permanent.']] : [['prolonger', 'Prolonger le stage de 6 mois', false, `Tom est en stage depuis ${c.anciennete} mois : prolonger de 6 mois dépasserait le maximum légal de 6 mois.`], ['alternance', 'Lui proposer une alternance', true, 'Il continue à apprendre en étant payé : c\'est le bon cadre.'], ['fin', 'Finir le stage à la date prévue', true, 'C\'est aussi correct : un stage a une fin.']];
          z.innerHTML = `<div class="card"><h3>${av(id, 30)} ${p[1]} · ${c.type}</h3>${opts.map(([o, t]) => `<button class="btn sf-ch" data-op="${o}">${t}</button>`).join('')}</div>`;
          H.$$('[data-op]', z).forEach(bb => bb.onclick = () => { const O = opts.find(x => x[0] === bb.dataset.op), s2 = etat(), cc = s2.contrats[id]; if (O[0] === 'cdi') { cc.type = 'CDI'; cc.fin = null; } if (O[0] === 'renouveler') { cc.fin += 6; } if (O[0] === 'alternance') { cc.type = 'Alternance'; cc.salaire = 1.4; cc.fin = 24; } if (O[0] === 'prolonger') cc.fin += 6; sauver(s2); log(`Staff Contracts : ${p[1]} · ${O[1]}`); if (O[2]) { K$.gagner('sc-' + id, 3); earn('rh-avise'); } draw([O[2] ? 'ok' : 'faute', (O[2] ? '✔ ' : '✖ ') + O[3]]); }); });
        H.$$('[data-rec]', v).forEach(b => b.onclick = () => { const [id, x] = b.dataset.rec.split('|'), C2 = CANDIDATS.find(c => c[0] === id), s2 = etat(), oui = x === '1'; s2.transferts['rec-' + id] = oui; if (oui) s2.recrues[id] = { nom: C2[1], dep: C2[2], type: C2[3], salaire: C2[4], fin: C2[5], actif: true, decide: true }; sauver(s2); if (oui === C2[6]) K$.gagner('rec-' + id, 2); if (CANDIDATS.every(c => etat().transferts['rec-' + c[0]] === c[6])) earn('recruteur'); draw(); });
      };
      draw();
    },
  });

  /* ======================= 45. DEPARTMENT BUDGETS ======================= */
  const ANNUEL = 1200;
  const DEMANDES_T = [['t1', 'rech', 'infra', 50, 'La Recherche demande 50 k€ à l\'Infrastructure pour terminer le robot d\'inspection.', true, 'L\'Infrastructure a de la marge et le robot réduit ses pannes : transfert utile.'], ['t2', 'off', 'def', 120, 'L\'Offensif demande 120 k€ à la Défense pour une « grande fête d\'équipe ».', false, 'La Défense a besoin de ce budget pour protéger le hangar, et une fête ne vaut pas 120 k€.'], ['t3', 'log', 'dir', 30, 'La Logistique demande 30 k€ à la Direction : le camion doit passer au contrôle technique.', true, 'Obligation légale et sécurité : à accepter.']];
  H.view('department-budgets', {
    title: 'Department Budgets', icon: 'department-budgets', sub: 'Un budget pour chaque département', zone: 'Économie et administration',
    render(v) {
      let alloc = null;
      const draw = msg => {
        const s = etat(); alloc = alloc || { ...s.budgets }; const tot = Object.values(alloc).reduce((a, b) => a + b, 0);
        v.innerHTML = tete('department-budgets', '📊 Department Budgets', `Chaque département dispose de son propre budget annuel, sur une enveloppe totale de ${ANNUEL} k€. Répartis-la, puis suis les dépenses réelles : salaires, achats et prestations sont imputés au bon département à chaque clôture.`) + bulle(msg) + bandeau(s) +
          `<div class="grid2"><div class="card"><h3>🧮 Répartition (${k(tot)} / ${k(ANNUEL)})</h3>${Object.entries(DEPS).map(([d, [e, n]]) => `<div class="db-l"><span>${e} ${n}</span><input type="range" data-al="${d}" min="0" max="600" step="10" value="${alloc[d]}"><b>${k(alloc[d])}</b></div>`).join('')}<p class="${tot === ANNUEL ? 'up' : 'dn'}">${tot === ANNUEL ? '✔ Enveloppe entièrement répartie.' : tot > ANNUEL ? `✖ Dépassement de ${k(tot - ANNUEL)}.` : `Il reste ${k(ANNUEL - tot)} à répartir.`}</p><button class="btn primary" id="db-ok" ${tot === ANNUEL ? '' : 'disabled'}>✔ Voter le budget</button></div>
            <div class="card"><h3>📉 Budget voté et dépenses réelles</h3>${Object.entries(DEPS).map(([d, [e, n]]) => { const b = s.budgets[d], dep = s.depDep[d] || 0, pc = b ? dep / b * 100 : 0; return `<div class="db-r"><span>${e} ${n}</span><div class="db-barre"><i style="width:${Math.min(100, pc)}%;background:${pc > 100 ? '#dc2626' : pc > 80 ? '#f59e0b' : C}"></i></div><small>${k(dep)} / ${k(b)}${pc > 100 ? ' ⚠ dépassé' : ''}</small></div>`; }).join('')}<p class="hint">Les salaires pèsent lourd : sans clôture de mois, les dépenses restent à zéro.</p></div></div>
          <div class="card"><h3>🔁 Demandes de transfert entre départements</h3>${DEMANDES_T.map(([id, de, vers, m, t, ok, ex]) => { const d = s.transferts[id]; return `<div class="sa-dem"><span class="ia-av">${DEPS[de][0]}</span><div><p style="font-style:normal">${t}</p>${d !== undefined ? `<p class="rp-bulle ${d === ok ? 'rpb-ok' : 'rpb-faute'}">${d ? 'Accepté.' : 'Refusé.'} ${d === ok ? '✔' : '✖'} ${ex}</p>` : `<div class="row" style="gap:6px"><button class="btn" data-tr="${id}|1">✔ Accepter</button><button class="btn" data-tr="${id}|0">✖ Refuser</button></div>`}</div></div>`; }).join('')}</div>
          <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px"><button class="btn" data-go="guerre-departements">⚔️ Department Wars</button><button class="btn" data-go="project-marketplace">🔄 Project Marketplace</button><button class="btn" data-go="procurement-center">🛒 Achats</button></div>`;
        go(v);
        H.$$('[data-al]', v).forEach(r => { r.oninput = () => { alloc[r.dataset.al] = +r.value; r.nextElementSibling.textContent = k(+r.value); }; r.onchange = () => draw(); });
        H.$('#db-ok', v).onclick = () => { const s2 = etat(); s2.budgets = { ...alloc }; sauver(s2); log('Department Budgets : budget annuel voté'); earn('budget-vote'); K$.gagner('db-vote', 3); draw(['ok', 'Budget voté.']); };
        H.$$('[data-tr]', v).forEach(b => b.onclick = () => { const [id, x] = b.dataset.tr.split('|'), T = DEMANDES_T.find(t => t[0] === id), s2 = etat(), oui = x === '1'; s2.transferts[id] = oui; if (oui) { s2.budgets[T[1]] += T[3]; s2.budgets[T[2]] -= T[3]; alloc = { ...s2.budgets }; } sauver(s2); if (oui === T[5]) K$.gagner('db-' + id, 2); draw(); });
      };
      draw();
    },
  });

  H.admin = { gains: K$.total, GRANTS };
})();
