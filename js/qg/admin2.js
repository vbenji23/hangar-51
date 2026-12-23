// Économie et administration (2/2) : 46. Asset Insurance, 47. Technology Licensing, 48. Project Marketplace,
// 49. Maintenance Contracts, 50. Annual Report.
(() => {
  const { lire, ecrire, bulle } = H.kit;
  const C = '#0f766e', tete = H.kit.tete('Économie et administration', '🏦', C), K$ = H.kit.caisse('h51-admin2-gains');
  const log = t => H.journal?.log('admin', t), earn = b => H.journal?.earn(b);
  const go = v => H.$$('[data-go]', v).forEach(b => b.onclick = () => { location.hash = b.dataset.go; });
  const T = () => H.tresor, k = n => T().k(n);

  /* ------------------------------ données ------------------------------ */
  // actifs assurables : [id, emoji, nom, valeur k€, prob %/mois, prime base, prime tous risques]
  const ACTIFS = [['datacenter', '🗄️', 'Datacenter et serveurs', 3000, 3, 2, 5], ['navette', '🚀', 'Navette Héron-7', 6500, 1, 6, 14], ['drones', '🚁', 'Flotte de drones', 120, 5, .8, 1.6], ['vehicules', '🚚', 'Véhicules', 200, 4, .6, 1.2], ['cyber', '🦠', 'Assurance cyber', 600, 6, 0, 4]];
  const NIV_A = ['Aucune', 'Base (50 % après 20 k€ de franchise)', 'Tous risques (90 %)'];
  // licences : [id, emoji, logiciel, type, prix k€/siège/mois, sièges achetés, sièges utilisés]
  const LICENCES = [['bureau', '📝', 'Suite bureautique « Bureau+ »', 'abonnement', .012, 60, 41], ['siem', '📊', 'SIEM « LogVault »', 'abonnement', .4, 3, 5], ['plano', '📐', 'Logiciel de plans « Plano 3D »', 'perpétuelle + maintenance', .05, 10, 10], ['vpn', '🔐', 'VPN « Tunnelo »', 'abonnement', .008, 50, 62], ['pingouin', '🐧', 'Système « Pingouin OS »', 'open source (GPL)', 0, null, 140], ['fastjson', '📦', 'Bibliothèque « FastJSON »', 'open source (MIT)', 0, null, 12]];
  const QUIZ_OS = [['Le hangar modifie Pingouin OS (licence GPL) pour ses serveurs internes, sans le distribuer à personne. Doit-il publier son code ?', [['Oui, toujours', 0], ['Non : la GPL ne l\'impose qu\'en cas de distribution', 1], ['Seulement si le code fait plus de 1 000 lignes', 0]], 'La GPL impose de fournir le code source à ceux à qui on distribue le logiciel modifié. Un usage purement interne n\'y oblige pas.'], ['Le hangar vend à ses clients un boîtier qui contient Pingouin OS modifié. Que doit-il faire ?', [['Rien de spécial', 0], ['Fournir le code source de ses modifications aux clients, sous GPL', 1], ['Payer une licence au créateur', 0]], 'Distribuer un logiciel GPL modifié oblige à partager le code source de ces modifications, sous la même licence.'], ['Le hangar utilise FastJSON (licence MIT) dans un logiciel vendu. Quelle obligation ?', [['Garder la mention de copyright et le texte de la licence', 1], ['Publier tout son code', 0], ['Aucune, MIT veut dire « libre de tout »', 0]], 'La licence MIT est très permissive : il suffit de conserver la mention de copyright et le texte de la licence.']];
  // installations : [id, emoji, nom, coût de réparation, prob %/mois, prix préventif, prix complet, obligation légale]
  const INSTALL = [['clim', '🌡️', 'Climatisation du datacenter', 120, 10, 1.5, 3.5, null], ['groupe', '⚡', 'Groupe électrogène', 80, 5, 1, 2.2, null], ['ascenseurs', '🛗', 'Ascenseurs', 40, 7, 1.2, 2.5, 'Un contrat d\'entretien des ascenseurs est obligatoire (Code de la construction).'], ['extincteurs', '🧯', 'Extincteurs et alarme incendie', 30, 0, .2, .4, 'La vérification annuelle des extincteurs est obligatoire (assureurs et Code du travail).'], ['reseau', '📶', 'Cœur de réseau', 90, 6, 1.4, 3, null], ['robots', '🤖', 'Robots R-51', 25, 8, .5, 1, null]];
  const NIV_M = ['Aucun', 'Préventif (−60 % de pannes)', 'Complet (préventif + réparations payées)'];
  // place de marché interne : offres et demandes
  const OFFRES = [['o1', 'infra', '🖥️', '200 heures de calcul GPU', 12], ['o2', 'def', '🕵️', '40 heures d\'analyste SOC', 8], ['o3', 'log', '🚚', 'Camion et chauffeur pendant 3 jours', 3], ['o4', 'rech', '🧪', 'La salle blanche pendant 2 semaines', 6], ['o5', 'off', '🏷️', 'Le kit d\'intrusion physique pendant 1 mois', 4]];
  const DEMANDES = [['d1', 'rech', 'Entraîner l\'IA du SOC sur 3 ans de journaux', 'o1'], ['d2', 'off', 'Déménager le matériel du test chez un client', 'o3'], ['d3', 'infra', 'Surveiller la migration du datacenter pendant le week-end', 'o2'], ['d4', 'def', 'Tester les badges du hangar comme un vrai intrus', 'o5'], ['d5', 'log', 'Assembler les drones dans un endroit sans poussière', 'o4']];
  const DEPS = () => T().DEPS;

  // fonctions branchées sur le moteur du Trésor
  H.admin2 = {
    chargesExtra: s => { const L = []; Object.entries(s.assurance).forEach(([id, n]) => { const A = ACTIFS.find(a => a[0] === id); if (A && n) L.push(['assurance', `Prime d'assurance : ${A[2]}`, n === 1 ? A[5] : A[6], 'dir']); }); LICENCES.forEach(([id, , nom, , prix, ach]) => { const n = s.licences[id] ?? ach; if (prix && n) L.push(['licence', `Licences ${nom} (${n} sièges)`, prix * n, id === 'siem' ? 'def' : 'dir']); }); INSTALL.forEach(([id, , nom, , , pp, pc]) => { const n = s.maint[id] || 0; if (n) L.push(['maintenance', `Contrat d'entretien : ${nom}`, n === 1 ? pp : pc, 'infra']); }); return L; },
    maintNiveau: (s, inst) => (inst ? s.maint[inst] || 0 : 0),
    indemnite: (s, actif, cout) => { if (!actif || !cout) return [0, '']; const n = s.assurance[actif] || 0; if (!n) return [0, '']; if (actif === 'cyber' && !(s.mfa && s.sauvegardes)) return [0, 'assurance cyber refusée : conditions MFA et sauvegardes non remplies']; const p = n === 1 ? Math.max(0, (cout - 20) * .5) : cout * .9; return [p, `assurance : ${k(p)} remboursés`]; },
    gains: () => K$.total(),
  };

  /* ======================= 46. ASSET INSURANCE ======================= */
  H.view('asset-insurance', {
    title: 'Asset Insurance', icon: 'asset-insurance', sub: 'Gérer les risques liés aux équipements', zone: 'Économie et administration',
    render(v) {
      const draw = msg => {
        const s = T().etat(), sin = s.incidents.filter(i => true).slice(-8).reverse();
        v.innerHTML = tete('asset-insurance', '🛡️ Asset Insurance', 'La gestion des risques du hangar. Pour chaque bien, compare le risque (valeur exposée × probabilité) au prix de l\'assurance, puis choisis : rien, une couverture de base avec franchise, ou tous risques. L\'assurance cyber a des conditions : sans elles, elle ne paie pas.') + bulle(msg) + T().bandeau(s) +
          `<div class="ai-grille">${ACTIFS.map(([id, e, n, val, p, pb, pt]) => { const niv = s.assurance[id] || 0, perteMoy = id === 'cyber' ? 300 * p / 100 : Math.min(val, 400) * p / 100; return `<div class="card ai-a"><h3>${e} ${n}</h3><table class="sc-tab"><tr><td>${id === 'cyber' ? 'Coût moyen d\'une attaque' : 'Valeur'}</td><td>${k(id === 'cyber' ? 300 : val)}</td></tr><tr><td>Probabilité d'incident</td><td>${p} % / mois</td></tr><tr><td>Perte moyenne attendue</td><td>${k(perteMoy)} / mois</td></tr></table><div class="seg" style="flex-wrap:wrap;margin-top:6px">${(id === 'cyber' ? [0, 2] : [0, 1, 2]).map(n2 => `<button data-as="${id}|${n2}" class="${niv === n2 ? 'on' : ''}">${n2 === 0 ? 'Aucune' : n2 === 1 ? `Base · ${k(pb)}/mois` : `${id === 'cyber' ? 'Cyber' : 'Tous risques'} · ${k(pt)}/mois`}</button>`).join('')}</div>${id === 'cyber' ? `<div class="ai-cond"><b>Conditions de l'assureur :</b><label class="ia-reco"><input type="checkbox" data-cond="mfa" ${s.mfa ? 'checked' : ''}> Double authentification (MFA) pour tous les comptes</label><label class="ia-reco"><input type="checkbox" data-cond="sauvegardes" ${s.sauvegardes ? 'checked' : ''}> Sauvegardes hors ligne testées chaque mois</label>${niv && !(s.mfa && s.sauvegardes) ? '<p class="dn">⚠ Conditions non remplies : en cas d\'attaque, l\'assureur refusera de payer.</p>' : ''}</div>` : ''}</div>`; }).join('')}</div>
          <div class="card"><h3>📋 Derniers incidents</h3><ul class="cm-fil">${sin.map(([m, n, c, r]) => `<li>${T().date(m)} · ${n} · coût ${k(c)} · reste à payer <b>${k(r)}</b></li>`).join('') || '<li class="hint">Aucun incident pour l\'instant (clôture des mois à la Trésorerie).</li>'}</ul><p class="hint">Règle d'or : on assure ce qu'on ne pourrait pas payer soi-même (la navette, le datacenter). Pour les petits biens, payer les réparations coûte souvent moins cher que la prime.</p></div>
          <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px"><button class="btn" data-go="maintenance-contracts">🔧 Contrats d'entretien</button><button class="btn" data-go="executive-dashboard">🏛️ Matrice des risques</button></div>`;
        go(v);
        H.$$('[data-as]', v).forEach(b => b.onclick = () => { const [id, n] = b.dataset.as.split('|'), s2 = T().etat(); s2.assurance[id] = +n; T().sauver(s2); log(`Asset Insurance : ${ACTIFS.find(a => a[0] === id)[2]} → ${n === '0' ? 'aucune' : n === '1' ? 'base' : 'tous risques'}`); earn('assure'); draw(); });
        H.$$('[data-cond]', v).forEach(c => c.onchange = () => { const s2 = T().etat(); s2[c.dataset.cond] = c.checked; T().sauver(s2); if (s2.mfa && s2.sauvegardes) { earn('assurable-cyber'); K$.gagner('ai-cyber', 3); } draw(); });
      };
      draw();
    },
  });

  /* ======================= 47. TECHNOLOGY LICENSING ======================= */
  H.view('technology-licensing', {
    title: 'Technology Licensing', icon: 'technology-licensing', sub: 'Gérer les licences logicielles', zone: 'Économie et administration',
    render(v) {
      let q = 0, rep = null;
      const draw = msg => {
        const s = T().etat(), Q = QUIZ_OS[q], qs = lire('h51-licences-quiz', {});
        const lignes = LICENCES.map(([id, e, nom, type, prix, ach, util]) => { const n = s.licences[id] ?? ach, statut = ach == null ? 'libre' : n < util ? 'sous' : n > util ? 'trop' : 'ok'; return { id, e, nom, type, prix, n, util, statut, ach }; });
        const gaspi = lignes.filter(l => l.statut === 'trop').reduce((a, l) => a + (l.n - l.util) * l.prix, 0), risque = lignes.filter(l => l.statut === 'sous').length;
        if (!risque && !gaspi) earn('licences-conformes');
        v.innerHTML = tete('technology-licensing', '🔑 Technology Licensing', 'Le registre des licences logicielles (fictives) du hangar. Deux dangers : payer des sièges que personne n\'utilise (gaspillage), et utiliser plus de sièges qu\'on en a achetés (non-conformité, avec de lourdes pénalités en cas d\'audit de l\'éditeur). Et les logiciels libres ont aussi des règles.') + bulle(msg) + T().bandeau(s) +
          `<div class="ex-ks" style="grid-template-columns:repeat(3,1fr)"><div class="ex-k" style="--c:#f59e0b"><small>Gaspillage</small><b>${k(gaspi)} / mois</b></div><div class="ex-k" style="--c:#dc2626"><small>Licences non conformes</small><b>${risque}</b></div><div class="ex-k" style="--c:#0f766e"><small>Coût total des licences</small><b>${k(lignes.reduce((a, l) => a + l.n * l.prix, 0))} / mois</b></div></div>
          <table class="sc-tab tl-t"><tr><th>Logiciel</th><th>Type</th><th>Prix / siège</th><th>Achetés</th><th>Utilisés</th><th>État</th></tr>${lignes.map(l => `<tr class="${l.statut}"><td>${l.e} ${l.nom}</td><td>${l.type}</td><td>${l.prix ? l.prix * 1000 + ' € / mois' : 'gratuit'}</td><td>${l.ach == null ? '—' : `<button class="btn" data-ls="${l.id}|-1">−</button> <b>${l.n}</b> <button class="btn" data-ls="${l.id}|1">+</button> <button class="btn" data-ls="${l.id}|=" title="Ajuster à l'usage">=</button>`}</td><td>${l.util}</td><td>${{ ok: '✅ Conforme', trop: `🟠 ${l.n - l.util} siège(s) inutile(s)`, sous: `🔴 ${l.util - l.n} siège(s) sans licence`, libre: '🟢 Libre (voir les règles)' }[l.statut]}</td></tr>`).join('')}</table>
          <div class="card"><h3>📜 Les règles du logiciel libre (${Object.keys(qs).length} / ${QUIZ_OS.length})</h3>${q < QUIZ_OS.length ? `<p class="br-txt">${Q[0]}</p>${rep === null ? Q[1].map(([t], i) => `<button class="btn sf-ch" data-q="${i}">${t}</button>`).join('') : `<p class="rp-bulle ${Q[1][rep][1] ? 'rpb-ok' : 'rpb-faute'}">${Q[1][rep][1] ? '✔' : '✖'} ${Q[2]}</p><button class="btn primary" id="tl-s">Suite →</button>`}` : '<p>✔ Quiz terminé.</p><button class="btn" id="tl-r">↻ Recommencer</button>'}</div>
          <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px"><button class="btn" data-go="depscope">📦 Dépendances</button><button class="btn" data-go="inventaire-it">🖥️ Inventaire du parc</button></div>`;
        go(v); if (!H.views.depscope) H.$('[data-go="depscope"]', v)?.remove();
        H.$$('[data-ls]', v).forEach(b => b.onclick = () => { const [id, d] = b.dataset.ls.split('|'), L = LICENCES.find(l => l[0] === id), s2 = T().etat(), n = s2.licences[id] ?? L[5]; s2.licences[id] = d === '=' ? L[6] : Math.max(0, n + +d); T().sauver(s2); draw(); });
        H.$$('[data-q]', v).forEach(b => b.onclick = () => { rep = +b.dataset.q; const qs2 = lire('h51-licences-quiz', {}); qs2[q] = !!Q[1][rep][1]; ecrire('h51-licences-quiz', qs2); if (Object.keys(qs2).length === QUIZ_OS.length && Object.values(qs2).every(Boolean)) { earn('juriste-open-source'); K$.gagner('tl-quiz', 3); } draw(); });
        const sv = H.$('#tl-s', v); if (sv) sv.onclick = () => { q++; rep = null; draw(); };
        const rz = H.$('#tl-r', v); if (rz) rz.onclick = () => { ecrire('h51-licences-quiz', {}); q = 0; rep = null; draw(); };
      };
      draw();
    },
  });

  /* ======================= 48. PROJECT MARKETPLACE ======================= */
  H.view('project-marketplace', {
    title: 'Project Marketplace', icon: 'project-marketplace', sub: 'Échanger des ressources entre départements', zone: 'Économie et administration',
    render(v) {
      let dem = null;
      const draw = msg => {
        const s = T().etat(), D = DEPS(), fait = s.marche;
        v.innerHTML = tete('project-marketplace', '🔄 Project Marketplace', 'La place de marché interne du hangar. Certains départements ont des ressources qui dorment ; d\'autres en ont besoin. Plutôt qu\'acheter dehors, on échange : le département qui reçoit paie un « prix de cession interne » à celui qui prête. Choisis une demande, puis l\'offre qui y répond.') + bulle(msg) + T().bandeau(s) +
          `<div class="grid2"><div class="card"><h3>📥 Demandes</h3>${DEMANDES.map(([id, dep, t, bon]) => `<button class="pm-c ${dem === id ? 'sel' : ''} ${fait[id] ? (fait[id] === bon ? 'ok' : 'ko') : ''}" data-dm="${id}" ${fait[id] ? 'disabled' : ''}><span>${D[dep][0]}</span><div><b>${D[dep][1]}</b><p>${t}</p>${fait[id] ? `<small>${fait[id] === bon ? '✔ Échange conclu' : '✖ Mauvaise ressource'}</small>` : ''}</div></button>`).join('')}</div>
            <div class="card"><h3>📤 Offres disponibles</h3>${OFFRES.map(([id, dep, e, t, prix]) => { const pris = Object.values(fait).includes(id); return `<button class="pm-c ${pris ? 'pris' : ''}" data-of="${id}" ${!dem || pris ? 'disabled' : ''}><span>${e}</span><div><b>${t}</b><p>proposé par ${D[dep][0]} ${D[dep][1]} · ${k(prix)}</p></div></button>`; }).join('')}<p class="hint">${dem ? 'Choisis maintenant l\'offre qui répond à cette demande.' : 'Commence par choisir une demande à gauche.'}</p></div></div>
          <p class="hint">Économie réalisée par rapport à des achats à l'extérieur : <b>${k(Object.entries(fait).filter(([d, o]) => DEMANDES.find(x => x[0] === d)[3] === o).length * 15)}</b>. Les échanges sont imputés aux budgets des départements.</p>
          <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px"><button class="btn" data-go="department-budgets">📊 Budgets des départements</button><button class="btn" data-go="bourse">📈 Bourse du hangar</button></div>`;
        go(v);
        H.$$('[data-dm]', v).forEach(b => b.onclick = () => { dem = b.dataset.dm; draw(); });
        H.$$('[data-of]', v).forEach(b => b.onclick = () => { const Dm = DEMANDES.find(x => x[0] === dem), O = OFFRES.find(x => x[0] === b.dataset.of), s2 = T().etat(); s2.marche[dem] = O[0]; const bon = Dm[3] === O[0]; if (bon) { s2.budgets[Dm[1]] -= O[4]; s2.budgets[O[1]] += O[4]; K$.gagner('pm-' + dem, 2); log(`Project Marketplace : ${O[3]} cédé à ${DEPS()[Dm[1]][1]}`); } T().sauver(s2); if (DEMANDES.every(d => s2.marche[d[0]] === d[3])) earn('courtier-interne'); dem = null; draw([bon ? 'ok' : 'faute', bon ? `✔ Échange conclu : ${O[3]}, ${k(O[4])} transférés.` : '✖ Cette ressource ne répond pas au besoin.']); });
      };
      draw();
    },
  });

  /* ======================= 49. MAINTENANCE CONTRACTS ======================= */
  H.view('maintenance-contracts', {
    title: 'Maintenance Contracts', icon: 'maintenance-contracts', sub: 'Les contrats d\'entretien des installations', zone: 'Économie et administration',
    render(v) {
      const draw = msg => {
        const s = T().etat(), oblig = INSTALL.filter(i => i[7] && !(s.maint[i[0]] > 0));
        if (!oblig.length) earn('conforme-entretien');
        v.innerHTML = tete('maintenance-contracts', '🔧 Maintenance Contracts', 'Les contrats d\'entretien des installations du hangar. Un contrat préventif réduit fortement les pannes ; un contrat complet paie en plus les réparations. Certains contrats sont même obligatoires par la loi. Compare le prix du contrat au coût moyen des pannes.') + bulle(msg) + T().bandeau(s) +
          (oblig.length ? `<p class="rp-bulle rpb-faute">⚖️ ${oblig.length} obligation(s) légale(s) non respectée(s) : ${oblig.map(i => i[2]).join(', ')}.</p>` : '<p class="rp-bulle rpb-ok">✔ Toutes les obligations légales sont respectées.</p>') +
          `<div class="ai-grille">${INSTALL.map(([id, e, n, rep, p, pp, pc, ob]) => { const niv = s.maint[id] || 0, moy = rep * p / 100 * (niv ? .4 : 1) * (niv === 2 ? 0 : 1); return `<div class="card ai-a ${ob && !niv ? 'oblig' : ''}"><h3>${e} ${n}</h3><table class="sc-tab"><tr><td>Coût d'une panne</td><td>${k(rep)}</td></tr><tr><td>Risque de panne</td><td>${p ? `${(p * (niv ? .4 : 1)).toFixed(1)} % / mois` : 'faible, mais contrôle obligatoire'}</td></tr><tr><td>Coût moyen des pannes</td><td>${k(moy)} / mois</td></tr></table>${ob ? `<p class="hint">⚖️ ${ob}</p>` : ''}<div class="seg" style="flex-wrap:wrap;margin-top:6px">${[0, 1, 2].map(n2 => `<button data-mt="${id}|${n2}" class="${niv === n2 ? 'on' : ''}">${n2 === 0 ? 'Aucun' : n2 === 1 ? `Préventif · ${k(pp)}` : `Complet · ${k(pc)}`}</button>`).join('')}</div></div>`; }).join('')}</div>
          <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px"><button class="btn" data-go="maintenance">🛠️ Atelier de maintenance</button><button class="btn" data-go="asset-insurance">🛡️ Assurances</button></div>`;
        go(v);
        H.$$('[data-mt]', v).forEach(b => b.onclick = () => { const [id, n] = b.dataset.mt.split('|'), s2 = T().etat(); s2.maint[id] = +n; T().sauver(s2); log(`Maintenance Contracts : ${INSTALL.find(i => i[0] === id)[2]} → ${NIV_M[+n].split(' (')[0]}`); K$.gagner('mt-' + id, 1); draw(); });
      };
      draw();
    },
  });

  /* ======================= 50. ANNUAL REPORT ======================= */
  H.view('annual-report', {
    title: 'Annual Report', icon: 'annual-report', sub: 'Le rapport annuel rédigé par Atlas', zone: 'Économie et administration',
    render(v) {
      const ok = (() => { const j = {}; v._jeton = j; return () => v._jeton === j && H.current === 'annual-report'; })();
      const s = T().etat(), Hs = s.histo, n = Hs.length, rec = s.ledger.filter(l => l[2] > 0).reduce((a, l) => a + l[2], 0), dep = -s.ledger.filter(l => l[2] < 0).reduce((a, l) => a + l[2], 0), res = rec - dep, inc = s.incidents, couv = inc.reduce((a, i) => a + i[2] - i[3], 0);
      const g = Object.entries(s.grants), ok2 = g.filter(([, x]) => x.etat === 'reussi').length, fini = H.ops ? Object.values(H.ops.lire().lances || {}).filter(l => l.fin).length : 0, badges = Object.keys(H.journal?.data?.badges || {}).length;
      const lic = LICENCES.map(([id, , , , prix, ach, util]) => [prix, s.licences[id] ?? ach, util]).filter(l => l[1] != null);
      const recos = [];
      if (s.caisse < 500) recos.push('Reconstituer la trésorerie : moins de 500 k€ d\'avance, c\'est trop juste.');
      if (lic.some(([, a, u]) => a < u)) recos.push('Régulariser les licences non conformes avant un audit d\'éditeur.');
      if (lic.some(([p, a, u]) => p && a > u)) recos.push('Réduire les sièges de licences inutilisés.');
      if (INSTALL.some(i => i[7] && !(s.maint[i[0]] > 0))) recos.push('Souscrire les contrats d\'entretien obligatoires (ascenseurs, extincteurs).');
      if (!(s.assurance.cyber && s.mfa && s.sauvegardes)) recos.push('Remplir les conditions de l\'assurance cyber : double authentification et sauvegardes hors ligne.');
      if (!g.length) recos.push('Investir dans la recherche : aucun projet financé cette année.');
      if (!recos.length) recos.push('Continuer ainsi : l\'organisation est saine, bien assurée et conforme.');
      const lignes = [
        ['h2', `Rapport ${n >= 12 ? 'annuel' : 'intermédiaire'} du Hangar 51 · ${n ? `${T().date(0)} – ${T().date(n - 1)}` : 'aucun mois clôturé'}`],
        ['p', `<b>Le mot d'Atlas.</b> ${n ? `Sur ${n} mois, le hangar a ${res >= 0 ? 'dégagé un excédent' : 'subi un déficit'} de ${k(Math.abs(res))}, pour une trésorerie finale de ${k(s.caisse)}. ${inc.length ? `${inc.length} incident(s) auraient coûté ${k(inc.reduce((a, i) => a + i[2], 0))} : ${k(couv)} ont été absorbés par les contrats d'entretien et les assurances, et ${k(inc.reduce((a, i) => a + i[3], 0))} sont restés à notre charge.` : 'Aucun incident notable n\'est survenu.'} ${fini ? `${fini} opération(s) ont été menées à bien.` : ''}` : 'Aucun mois n\'a encore été clôturé : je ne peux rien analyser. Passe par la Trésorerie.'}`],
        ['kpi', [['Recettes', rec, '#16a34a'], ['Dépenses', dep, '#dc2626'], ['Résultat', res, res >= 0 ? '#16a34a' : '#dc2626'], ['Trésorerie', s.caisse, '#0f766e']]],
        ['graph'],
        ['h3', '🔬 Recherche'], ['p', g.length ? `${g.length} projet(s) financé(s), ${ok2} réussi(s) : ${g.map(([id, x]) => `${H.admin?.GRANTS?.find(G => G[0] === id)?.[1]} (${{ cours: 'en cours', reussi: 'réussi', echec: 'échec' }[x.etat]})`).join(', ')}.${s.ext?.gagne ? ' La candidature à l\'Agence de l\'innovation a été retenue (150 k€).' : ''}` : 'Aucun projet financé.'],
        ['h3', '🛒 Achats'], ['p', s.commandes.length ? `${s.commandes.length} commande(s) pour ${k(s.commandes.reduce((a, c) => a + c.prix, 0))}. ${s.commandes.some(c => c.verdict === 'piege') ? '⚠️ Au moins un achat risqué a été passé (sécurité ou fraude).' : 'Tous les fournisseurs choisis étaient fiables.'}` : 'Aucun achat.'],
        ['h3', '🛡️ Risques et assurances'], ['p', `${Object.values(s.assurance).filter(Boolean).length} bien(s) assuré(s). ${s.mfa && s.sauvegardes ? 'Les conditions de l\'assurance cyber sont remplies.' : 'L\'assurance cyber ne paierait pas en cas d\'attaque.'}`],
        ['h3', '🏅 Le hangar en chiffres'], ['p', `${badges} succès obtenus, ${H.identite?.faits?.().visites ?? (H.journal?.data?.stats?.visited || []).length} salles explorées, ${Object.keys(s.contrats).filter(id => s.contrats[id].actif).length + Object.values(s.recrues).filter(r => r.actif).length} personnes sous contrat.`],
        ['h3', '🧭 Recommandations d\'Atlas'], ['ul', recos],
      ];
      const rendu = ([t, x]) => t === 'h2' ? `<h2>${x}</h2>` : t === 'h3' ? `<h3>${x}</h3>` : t === 'p' ? `<p>${x}</p>` : t === 'ul' ? `<ul>${x.map(r => `<li>${r}</li>`).join('')}</ul>` : t === 'kpi' ? `<div class="ex-ks" style="grid-template-columns:repeat(4,1fr)">${x.map(([n2, val, c]) => `<div class="ex-k" style="--c:${c}"><small>${n2}</small><b>${k(val)}</b></div>`).join('')}</div>` : `<svg viewBox="0 0 600 140" class="tr-g">${(() => { const mx = Math.max(...Hs.map(h => h.caisse)), mn = Math.min(...Hs.map(h => h.caisse)), et = Math.max(1, mx - mn); return Hs.length > 1 ? `<polyline fill="none" stroke="#0f766e" stroke-width="3" points="${Hs.map((h, i) => `${i / (Hs.length - 1) * 580 + 10},${125 - (h.caisse - mn) / et * 105}`).join(' ')}"/><text x="10" y="14" font-size="11" fill="#64748b">${k(mx)}</text><text x="10" y="138" font-size="11" fill="#64748b">${k(mn)}</text>` : '<text x="300" y="70" text-anchor="middle" fill="#94a3b8" font-size="13">Pas assez de mois pour une courbe</text>'; })()}</svg>`;
      v.innerHTML = tete('annual-report', '📘 Annual Report', 'Le rapport annuel du hangar, rédigé automatiquement par Atlas à partir de la Trésorerie, des achats, des contrats, des assurances, de la recherche et de tout ce que tu as accompli. Clôture des mois pour qu\'il ait de quoi écrire.') + T().bandeau(s) +
        `<div class="row" style="gap:6px;margin:10px 0"><button class="btn" id="ar-print">🖨️ Imprimer</button><button class="btn" id="ar-re">↻ Faire réécrire par Atlas</button></div><div class="ar-doc" id="ar-doc"><div class="ar-atlas">◉ Atlas rédige…</div></div>
        <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px"><button class="btn" data-go="hangar-treasury">🏦 Trésorerie</button><button class="btn" data-go="executive-dashboard">🏛️ Executive Dashboard</button></div>`;
      go(v);
      const doc = H.$('#ar-doc', v); let i = 0;
      const pas = () => { if (!ok()) return; if (i >= lignes.length) { doc.querySelector('.ar-atlas')?.remove(); earn('rapport-annuel'); if (n >= 12) K$.gagner('ar-12', 6); return; } doc.querySelector('.ar-atlas').insertAdjacentHTML('beforebegin', `<div class="ar-bloc">${rendu(lignes[i])}</div>`); i++; setTimeout(pas, 380); };
      setTimeout(pas, 500);
      H.$('#ar-print', v).onclick = () => print();
      H.$('#ar-re', v).onclick = () => H.views['annual-report'].render(v);
    },
  });
})();
