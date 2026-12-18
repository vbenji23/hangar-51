// Installations logistiques : inventaire, réparation électronique, stockage des pièces, commandes, dépôt de matériel,
// fabrication de circuits, calibrage, contrôle qualité, transport interne, maintenance des drones.
(() => {
  const { lire, ecrire, hash, rng, jour, bulle, ordre, decisions, esc } = H.kit;
  const C = '#c98a3d', tete = H.kit.tete('Installations logistiques', '📦', C), K$ = H.kit.caisse('h51-logi-gains');
  H.logistique = { gains: K$.total };
  const log = t => H.journal?.log('logistique', t), earn = b => H.journal?.earn(b);
  const fr = x => String(x).replace('.', ',');
  const allerA = v => H.$$('[data-go]', v).forEach(b => b.onclick = () => { location.hash = b.dataset.go; });

  /* ======================= 61. INVENTAIRE INFORMATIQUE ======================= */
  const PARC = [['PC-001', 'Portable', 'Inès Benali', 'Windows 11 23H2', '10.0.1.11', ''], ['PC-002', 'Portable', 'Hugo Marchand', 'Kali 2026.3', '10.0.1.12', ''], ['SRV-WEB01', 'Serveur', 'Équipe infra', 'Debian 12', '10.0.2.10', ''],
    ['SRV-OLD', 'Serveur', 'Équipe infra', 'Windows Server 2012 R2', '10.0.2.44', 'fin-vie'], ['PC-014', 'Fixe', '—', 'Windows 10 22H2', '10.0.1.40', 'proprietaire'], ['IMP-02', 'Imprimante', 'Accueil', 'Firmware 2.1', '10.0.3.5', ''],
    ['CAM-07', 'Caméra', 'Sécurité', 'Firmware 2019 (mot de passe par défaut)', '10.0.4.7', 'defaut'], ['PC-009', 'Portable', 'Tom (stagiaire)', 'Ubuntu 24.04', '10.0.1.29', '']];
  const SCAN = [['10.0.1.11', 'PC-001'], ['10.0.1.12', 'PC-002'], ['10.0.2.10', 'SRV-WEB01'], ['10.0.2.44', 'SRV-OLD'], ['10.0.1.40', 'PC-014'], ['10.0.3.5', 'IMP-02'], ['10.0.4.7', 'CAM-07'], ['10.0.1.29', 'PC-009'], ['10.0.1.77', '(inconnu) Raspberry Pi'], ['10.0.3.91', '(inconnu) borne Wi-Fi grand public']];
  const RAISON = { 'fin-vie': 'Système qui ne reçoit plus de correctifs de sécurité : à migrer ou isoler.', proprietaire: 'Aucun responsable : personne ne le mettra à jour. Il faut un propriétaire pour chaque équipement.', defaut: 'Mot de passe par défaut et firmware ancien : à changer et mettre à jour.', inconnu: 'Équipement absent de l\'inventaire (« shadow IT ») : à identifier, puis à retirer ou inventorier.' };
  H.view('inventaire-it', {
    title: 'Centre d\'inventaire informatique', icon: 'inventaire-it', sub: 'Inventaire du parc et appareils inconnus', zone: 'Logistique',
    render(v) {
      const K = 'h51-inventaire-it', D = { m: {}, ok: false };
      const draw = msg => {
        const s = lire(K, D), probl = [...PARC.filter(p => p[5]).map(p => p[0]), ...SCAN.filter(x => x[1].startsWith('(inconnu)')).map(x => x[0])];
        v.innerHTML = tete('inventaire-it', '🗂️ Centre d\'inventaire informatique', '« On ne protège pas ce qu\'on ne connaît pas. » L\'inventaire du parc (la CMDB) liste chaque appareil, son propriétaire et son système. On le compare régulièrement à un scan du réseau : tout ce qui répond sans être inventorié est suspect.') + bulle(msg) +
          `<div class="grid2"><div class="card"><h3>📋 Inventaire officiel</h3><table class="sc-tab"><tr><th></th><th>Nom</th><th>Type</th><th>Propriétaire</th><th>Système</th><th>IP</th></tr>${PARC.map(p => `<tr class="${s.ok && p[5] ? 'jx-mal' : ''}"><td><input type="checkbox" data-m="${p[0]}" ${s.m[p[0]] ? 'checked' : ''} ${s.ok ? 'disabled' : ''}></td><td>${p[0]}</td><td>${p[1]}</td><td>${p[2]}</td><td>${p[3]}</td><td><code>${p[4]}</code></td></tr>${s.ok && p[5] ? `<tr><td></td><td colspan="5"><small class="hint">→ ${RAISON[p[5]]}</small></td></tr>` : ''}`).join('')}</table></div>
            <div class="card"><h3>📡 Scan du réseau de ce matin</h3><table class="sc-tab"><tr><th></th><th>IP qui répond</th><th>Correspondance</th></tr>${SCAN.map(([ip, n]) => { const inc = n.startsWith('(inconnu)'); return `<tr class="${s.ok && inc ? 'jx-mal' : ''}"><td><input type="checkbox" data-m="${ip}" ${s.m[ip] ? 'checked' : ''} ${s.ok ? 'disabled' : ''}></td><td><code>${ip}</code></td><td>${s.ok || !inc ? n : '?'}</td></tr>`; }).join('')}</table>${s.ok ? `<p class="hint">→ ${RAISON.inconnu}</p>` : ''}</div></div>
          <div class="card">${s.ok ? '<p>✅ Audit d\'inventaire terminé.</p><button class="btn" id="iv-rz">↺ Refaire</button>' : `<p>Coche tout ce qui pose un problème : ${probl.length} éléments au total (dans l'inventaire et dans le scan).</p><button class="btn primary" id="iv-go">✅ Valider l'audit</button>`}</div>`;
        H.$$('[data-m]', v).forEach(c => c.onchange = () => { const s2 = lire(K, D); s2.m[c.dataset.m] = c.checked; ecrire(K, s2); });
        const go = H.$('#iv-go', v); if (go) go.onclick = () => { const s2 = lire(K, D), coch = Object.keys(s2.m).filter(k => s2.m[k]), manque = probl.filter(x => !coch.includes(x)).length, trop = coch.filter(x => !probl.includes(x)).length; if (manque || trop) return draw(['faute', `✘ ${manque} problème(s) oublié(s), ${trop} élément(s) sain(s) coché(s).`]); s2.ok = true; ecrire(K, s2); earn('inventoriste'); K$.gagner('inventaire', 10); log('Inventaire informatique : audit sans erreur, deux appareils inconnus repérés'); draw(['ok', '✔ Audit parfait : 3 équipements à risque et 2 appareils inconnus.']); };
        const rz = H.$('#iv-rz', v); if (rz) rz.onclick = () => { ecrire(K, D); draw(); };
      };
      draw();
    },
  });

  /* ======================= 62. RÉPARATION ÉLECTRONIQUE ======================= */
  const COUL = [['noir', '#111'], ['marron', '#7a4a1f'], ['rouge', '#d33'], ['orange', '#f80'], ['jaune', '#ee2'], ['vert', '#2a2'], ['bleu', '#33d'], ['violet', '#93c'], ['gris', '#888'], ['blanc', '#eee']];
  const PANNES = [['fusible', 'L\'alimentation ne démarre pas du tout.', { F1: 'Continuité : ✘ circuit ouvert', TP1: '0 V', TP2: '0 V', C3: 'Pas de gonflement' }, 'F1', 'Le fusible F1 est coupé : plus rien ne passe. On le remplace par un fusible de même calibre, et on cherche pourquoi il a sauté.'],
    ['condo', 'La carte redémarre en boucle et la tension ondule.', { F1: 'Continuité : ✔', TP1: '12,1 V', TP2: '4,3 V qui oscille', C3: 'Dessus bombé, trace brune' }, 'C3', 'Le condensateur C3 est gonflé : il ne filtre plus, la tension 5 V s\'effondre. Classique sur les vieilles alimentations.'],
    ['soudure', 'L\'écran s\'éteint quand on tapote la carte.', { F1: 'Continuité : ✔', TP1: '12,0 V', TP2: '5,0 V', J2: 'Soudure terne et fissurée autour d\'une broche' }, 'J2', 'Soudure sèche sur le connecteur J2 : le contact se fait et se défait. On la refait au fer.']];
  H.view('reparation-electronique', {
    title: 'Atelier de réparation électronique', icon: 'reparation-electronique', sub: 'Multimètre, diagnostic et code couleur', zone: 'Logistique',
    render(v) {
      const K = 'h51-rep-elec';
      let pn = PANNES[hash(jour()) % PANNES.length], mes = {}, b1 = 4, b2 = 7, b3 = 2;
      const draw = msg => {
        const s = lire(K, { ok: {} }), val = (b1 * 10 + b2) * 10 ** b3, txt = val >= 1e6 ? fr(val / 1e6) + ' MΩ' : val >= 1e3 ? fr(val / 1e3) + ' kΩ' : val + ' Ω';
        v.innerHTML = tete('reparation-electronique', '🔌 Atelier de réparation électronique', 'L\'établi de réparation des cartes électroniques. Le réflexe du technicien : observer, mesurer avec le multimètre aux points de test, puis seulement remplacer le composant fautif. Pour démonter et remonter les machines entières, il y a aussi l\'atelier réparation.') + bulle(msg) +
          `<div class="grid2"><div class="card"><h3>🩺 Carte en panne</h3><p>Symptôme : <b>${pn[1]}</b></p>
              <svg viewBox="0 0 360 200" class="ins-svg"><rect x="10" y="10" width="340" height="180" rx="8" fill="#1d5c3a" stroke="#0f3a24" stroke-width="3"/>${[['F1', 50, 50, 'fusible'], ['TP1', 140, 40, 'point'], ['TP2', 230, 40, 'point'], ['C3', 120, 130, 'condo'], ['J2', 280, 130, 'conn']].map(([n, x, y, t]) => `<g data-tp="${n}" style="cursor:pointer">${t === 'fusible' ? `<rect x="${x - 22}" y="${y - 8}" width="44" height="16" rx="4" fill="#ddd"/>` : t === 'point' ? `<circle cx="${x}" cy="${y}" r="9" fill="#e8c46a"/>` : t === 'condo' ? `<circle cx="${x}" cy="${y}" r="20" fill="#2a3b8f" stroke="#ccc"/>` : `<rect x="${x - 24}" y="${y - 16}" width="48" height="32" fill="#111"/>`}<text x="${x}" y="${y + 34}" fill="#fff" font-size="12" text-anchor="middle">${n}</text></g>`).join('')}</svg>
              <p class="hint">Clique un composant ou un point de test pour le mesurer.</p><ul class="cm-fil">${Object.entries(mes).map(([k, x]) => `<li><b>${k}</b> : ${x}</li>`).join('') || '<li class="hint">Aucune mesure.</li>'}</ul>
              <div class="row" style="gap:5px;flex-wrap:wrap">Remplacer : ${['F1', 'C3', 'J2'].map(n => `<button class="btn" data-rp="${n}">${n}</button>`).join('')}</div><p class="hint">Cartes réparées : ${Object.keys(s.ok).length} / ${PANNES.length}</p></div>
            <div class="card"><h3>🌈 Le code couleur des résistances</h3><svg viewBox="0 0 300 90" class="ins-svg"><rect width="300" height="90" fill="transparent"/><line x1="10" y1="45" x2="290" y2="45" stroke="#999" stroke-width="4"/><rect x="70" y="20" width="160" height="50" rx="22" fill="#d9c49a"/>${[[b1, 100], [b2, 130], [b3, 160]].map(([c, x]) => `<rect x="${x}" y="20" width="14" height="50" fill="${COUL[c][1]}"/>`).join('')}<rect x="200" y="20" width="10" height="50" fill="#c9a227"/></svg>
              ${[['b1', b1, '1re bande'], ['b2', b2, '2e bande'], ['b3', b3, 'multiplicateur']].map(([k, x, n]) => `<label class="sx-l">${n} : <b>${COUL[x][0]}</b><select data-bd="${k}">${COUL.map(([c], i) => `<option value="${i}" ${i === x ? 'selected' : ''}>${c} (${i})</option>`).join('')}</select></label>`).join('')}
              <p class="fo-ip">${txt} <small>± 5 % (bande or)</small></p><h4>⚡ Loi d'Ohm</h4><p class="hint">Sous 5 V, cette résistance laisse passer I = U / R = <b>${fr((5 / val * 1000).toPrecision(3))} mA</b>.</p></div></div>`;
        H.$$('[data-tp]', v).forEach(g => g.onclick = () => { const n = g.dataset.tp; mes[n] = pn[2][n] || 'Rien d\'anormal'; draw(); });
        H.$$('[data-rp]', v).forEach(b => b.onclick = () => { if (b.dataset.rp !== pn[3]) return draw(['faute', `✘ ${b.dataset.rp} était en bon état : composant remplacé pour rien. Mesure avant de remplacer !`]); const s2 = lire(K, { ok: {} }); s2.ok[pn[0]] = 1; ecrire(K, s2); K$.gagner('rep-' + pn[0], 5); log(`Réparation électronique : ${pn[3]} remplacé`); if (Object.keys(s2.ok).length === PANNES.length) earn('electronicien'); const m = ['ok', `✔ ${pn[4]}`]; pn = PANNES[(PANNES.indexOf(pn) + 1) % PANNES.length]; mes = {}; draw(m); });
        H.$$('[data-bd]', v).forEach(c => c.onchange = () => { const x = +c.value; if (c.dataset.bd === 'b1') b1 = x; else if (c.dataset.bd === 'b2') b2 = x; else b3 = x; draw(); });
      };
      draw();
    },
  });

  /* ======================= 63. STOCKAGE DES PIÈCES ======================= */
  const RANG = [['p1', 'Barrettes de mémoire en vrac', 'esd', 'Composants sensibles à l\'électricité statique : sachet antistatique, bac ESD.'], ['p2', 'Batteries lithium de drones', 'feu', 'Risque d\'incendie : armoire ignifugée, chargées à environ 50 %.'], ['p3', 'Onduleur de 35 kg', 'bas', 'Lourd : étagère du bas, pour la sécurité des dos et des pieds.'],
    ['p4', 'Disques durs de clients à détruire', 'coffre', 'Données sensibles : armoire fermée à clé, registre de destruction.'], ['p5', 'Câbles réseau', 'standard', 'Rien de particulier : étagère standard, au plus près du quai.'], ['p6', 'Pâte thermique (date limite)', 'fefo', 'Produit qui périme : on sort d\'abord celui qui périme le plus tôt (FEFO).']];
  H.view('stockage-pieces', {
    title: 'Salle de stockage des pièces', icon: 'stockage-pieces', sub: 'Ranger chaque pièce au bon endroit', zone: 'Logistique',
    render(v) {
      const draw = msg => {
        const d = decisions(v, 'h51-stockage-pieces', RANG.map(([id, n, b, ex]) => [id, `<b>📦 ${n}</b>`, b, ex]), [['esd', '⚡ Bac antistatique'], ['feu', '🔥 Armoire ignifugée'], ['bas', '⬇️ Étagère basse'], ['coffre', '🔐 Armoire fermée'], ['fefo', '📅 Rayon par date limite'], ['standard', '🗄️ Étagère standard']], () => { earn('magasinier-expert'); K$.gagner('stock', 8); log('Stockage des pièces : six pièces bien rangées'); });
        v.innerHTML = tete('stockage-pieces', '🗄️ Salle de stockage des pièces', 'La réserve de pièces détachées. Ranger, ce n\'est pas seulement trouver de la place : chaque pièce a ses règles (électricité statique, risque d\'incendie, poids, confidentialité, date de péremption). Les quantités et les commandes se gèrent à l\'entrepôt.') + bulle(msg) +
          `<div class="card"><h3>📥 Pièces reçues à ranger</h3>${d.html}</div><div class="card"><h3>🔄 Les règles de sortie</h3><p><b>FIFO</b> (premier entré, premier sorti) pour le matériel courant ; <b>FEFO</b> (premier périmé, premier sorti) pour ce qui a une date limite. Un stock bien rangé, c'est moins de pièces perdues et moins de commandes en double.</p><button class="btn" data-go="entrepot">🏬 Ouvrir l'entrepôt</button></div>`;
        d.lier(draw); allerA(v);
      };
      draw();
    },
  });

  /* ======================= 64. GESTION DES COMMANDES ======================= */
  const DOSS = [['c1', ['Commande : 10 SSD à 85 €', 'Réception : 10 SSD', 'Facture : 10 × 85 € = 850 €'], 'payer', 'Commande, réception et facture concordent : on paie.'],
    ['c2', ['Commande : 4 switchs à 420 €', 'Réception : 3 switchs', 'Facture : 4 × 420 € = 1 680 €'], 'bloquer', 'On facture 4 switchs mais on n\'en a reçu que 3 : facture bloquée jusqu\'à la livraison du dernier ou un avoir.'],
    ['c3', ['Commande : 20 câbles à 6 €', 'Réception : 20 câbles', 'Facture : 20 × 9 € = 180 €'], 'bloquer', 'Le prix facturé (9 €) ne correspond pas au prix commandé (6 €).'],
    ['c4', ['Commande : 2 onduleurs à 640 €', 'Réception : 2 onduleurs', 'Facture : 1 280 €, « nouveau RIB, merci de mettre à jour »'], 'verifier', 'Un changement de RIB sur une facture est le signe classique d\'une fraude : on appelle le fournisseur au numéro du contrat avant tout paiement.']];
  H.view('commandes', {
    title: 'Centre de gestion des commandes', icon: 'commandes', sub: 'Circuit d\'achat et rapprochement des factures', zone: 'Logistique',
    render(v) {
      const draw = msg => {
        const o = ordre(v, 'h51-commandes-ordre', ['Expression du besoin', 'Validation par le responsable du budget', 'Envoi du bon de commande au fournisseur', 'Réception et contrôle de la livraison', 'Réception de la facture', 'Rapprochement commande, livraison, facture', 'Paiement'], () => { K$.gagner('circuit-achat', 6); });
        const d = decisions(v, 'h51-commandes-3way', DOSS.map(([id, L, b, ex]) => [id, L.map(x => `<span class="lg-doc">${x}</span>`).join(''), b, ex]), [['payer', '💶 Payer'], ['bloquer', '⛔ Bloquer la facture'], ['verifier', '📞 Vérifier d\'abord']], () => { earn('rapprochement'); K$.gagner('3way', 8); log('Commandes : quatre factures bien rapprochées'); });
        v.innerHTML = tete('commandes', '🧾 Centre de gestion des commandes', 'Chaque achat du hangar suit un circuit. Avant de payer, on fait le « rapprochement à trois » : ce qui a été commandé, ce qui a été reçu et ce qui est facturé doivent concorder. C\'est aussi un filet contre les fraudes aux fournisseurs. Le suivi des stocks et des livraisons est à l\'entrepôt et au quai.') + bulle(msg) +
          `<div class="card"><h3>🔁 Le circuit d'un achat</h3>${o.html}</div><div class="card"><h3>📑 Factures à valider</h3>${d.html}</div><div class="row" style="gap:6px"><button class="btn" data-go="entrepot">🏬 Entrepôt</button><button class="btn" data-go="quai">🚚 Quai</button></div>`;
        o.lier(draw); d.lier(draw); allerA(v);
      };
      draw();
    },
  });

  /* ======================= 65. DÉPÔT DE MATÉRIEL ======================= */
  const PRETS = [['P-01', '💻 Portable de prêt n° 1'], ['P-02', '💻 Portable de prêt n° 2'], ['P-03', '💻 Portable de prêt n° 3'], ['T-01', '📱 Téléphone de prêt'], ['V-01', '📽️ Vidéoprojecteur']];
  const DEMANDES = [['Karim', 'Son portable est en réparation, il en a besoin pour 3 jours', 'portable'], ['Sofia', 'Mission d\'audit chez un client, 1 semaine', 'portable'], ['Agnès', 'Présentation au conseil demain', 'projecteur'], ['Tom', 'Tester une appli mobile', 'telephone']];
  const PREP = ['Effacer complètement les données du précédent utilisateur', 'Vérifier que le disque est chiffré', 'Installer les mises à jour', 'Inscrire l\'appareil dans l\'outil de gestion (MDM)', 'Noter le prêt : qui, quoi, date de retour'];
  H.view('depot-materiel', {
    title: 'Dépôt de matériel informatique', icon: 'depot-materiel', sub: 'Prêts, préparation et retours', zone: 'Logistique',
    render(v) {
      const K = 'h51-depot', D = { prets: {}, prep: {}, total: 0 };
      let sel = null;
      const draw = msg => {
        const s = lire(K, D), dispo = PRETS.filter(p => !s.prets[p[0]]);
        v.innerHTML = tete('depot-materiel', '🏪 Dépôt de matériel informatique', 'Le guichet où l\'on prête du matériel : portables de remplacement, téléphones de test, vidéoprojecteur. Un appareil prêté passe d\'une personne à l\'autre : il faut l\'effacer et le préparer à chaque fois, sinon les données du précédent utilisateur voyagent avec lui.') + bulle(msg) +
          `<div class="grid2"><div class="card"><h3>📋 Demandes du jour</h3>${DEMANDES.map(([q, why, t], i) => { const pret = Object.entries(s.prets).find(([, x]) => x.i === i); return `<div class="pd-d ${pret ? 'bon' : ''}"><span><b>${q}</b> : ${why}</span>${pret ? `<small>✔ ${pret[0]}</small>` : `<button class="btn ${sel === i ? 'primary' : ''}" data-dm="${i}">Servir</button>`}</div>`; }).join('')}</div>
            <div class="card"><h3>🗄️ Matériel</h3>${PRETS.map(([id, n]) => { const p = s.prets[id]; return `<div class="pd-d"><span>${n}${p ? ` · <small>prêté à ${DEMANDES[p.i][0]}</small>` : ''}</span>${p ? `<button class="btn" data-ret="${id}">↩ Retour</button>` : sel != null ? `<button class="btn primary" data-pr="${id}">Prêter</button>` : '<small class="hint">disponible</small>'}</div>`; }).join('')}
              ${sel != null ? `<h4>🧰 Préparer avant de prêter</h4>${PREP.map((t, i) => `<label class="rc-l"><input type="checkbox" data-pp="${i}" ${s.prep[i] ? 'checked' : ''}> ${t}</label>`).join('')}` : ''}<p class="hint">Prêts réalisés : ${s.total}</p></div></div>`;
        H.$$('[data-dm]', v).forEach(b => b.onclick = () => { sel = +b.dataset.dm; const s2 = lire(K, D); s2.prep = {}; ecrire(K, s2); draw(); });
        H.$$('[data-pp]', v).forEach(c => c.onchange = () => { const s2 = lire(K, D); s2.prep[c.dataset.pp] = c.checked; ecrire(K, s2); });
        H.$$('[data-pr]', v).forEach(b => b.onclick = () => { const s2 = lire(K, D), id = b.dataset.pr, t = DEMANDES[sel][2], typ = id[0] === 'P' ? 'portable' : id[0] === 'T' ? 'telephone' : 'projecteur'; if (typ !== t) return draw(['faute', '✘ Ce n\'est pas le bon type d\'appareil pour cette demande.']); if (!PREP.every((_, i) => s2.prep[i])) return draw(['faute', '✘ L\'appareil n\'est pas prêt : coche toutes les étapes de préparation.']); s2.prets[id] = { i: sel, d: Date.now() }; s2.total++; s2.prep = {}; ecrire(K, s2); log(`Dépôt : ${id} prêté à ${DEMANDES[sel][0]}`); sel = null; if (Object.keys(s2.prets).length >= 4) { earn('gestionnaire-prets'); K$.gagner('prets', 8); } draw(['ok', '✔ Appareil préparé et prêté.']); });
        H.$$('[data-ret]', v).forEach(b => b.onclick = () => { const s2 = lire(K, D); delete s2.prets[b.dataset.ret]; ecrire(K, s2); draw(['ok', '↩ Appareil rendu. Il sera effacé avant le prochain prêt.']); });
      };
      draw();
    },
  });

  /* ======================= 66. FABRICATION DE CIRCUITS ======================= */
  const PORTES = { ET: (a, b) => a & b, OU: (a, b) => a | b, OUX: (a, b) => a ^ b, NON_ET: (a, b) => 1 - (a & b), NON_OU: (a, b) => 1 - (a | b) };
  const CIBLES = [['Alarme : sonne si la porte A OU la fenêtre B est ouverte', [0, 1, 1, 1], 'OU'], ['Coffre : s\'ouvre seulement avec la clé A ET le code B', [0, 0, 0, 1], 'ET'], ['Lumière d\'escalier : change d\'état avec un interrupteur ou l\'autre (OU exclusif)', [0, 1, 1, 0], 'OUX'], ['Voyant « tout est calme » : allumé si ni A ni B', [1, 0, 0, 0], 'NON_OU']];
  H.view('fabrication-circuits', {
    title: 'Atelier de fabrication de circuits', icon: 'fabrication-circuits', sub: 'Fabrication des cartes et logique booléenne', zone: 'Logistique',
    render(v) {
      const K = 'h51-fab-circ';
      const draw = msg => {
        const s = lire(K, { ok: {}, choix: {} });
        const o = ordre(v, 'h51-fab-ordre', ['Dessiner le schéma électronique', 'Router les pistes du circuit imprimé (CAO)', 'Graver le cuivre et percer la plaque', 'Déposer la pâte à braser', 'Placer les composants', 'Passer au four de refusion', 'Inspecter et tester la carte'], () => { K$.gagner('fab', 6); earn('fabricant-pcb'); });
        v.innerHTML = tete('fabrication-circuits', '🧩 Atelier de fabrication de circuits', 'Ici naissent les cartes électroniques du hangar. Une carte, c\'est d\'abord de la logique : des portes ET, OU, NON qui combinent des 0 et des 1. Choisis la bonne porte pour chaque besoin, en t\'aidant de sa table de vérité.') + bulle(msg) +
          `<div class="grid2"><div class="card"><h3>🔣 Quelle porte logique ?</h3>${CIBLES.map(([t, tv, b], i) => { const c = s.choix[i], ok = c && [0, 1, 2, 3].every(k => PORTES[c](k >> 1, k & 1) === tv[k]); return `<div class="lb-q ${c ? (ok ? 'bon' : 'faux') : ''}"><b>${t}</b><table class="sc-tab lg-tv"><tr><th>A</th><th>B</th><th>Voulu</th><th>Ta porte</th></tr>${[0, 1, 2, 3].map(k => `<tr><td>${k >> 1}</td><td>${k & 1}</td><td><b>${tv[k]}</b></td><td>${c ? PORTES[c](k >> 1, k & 1) : '·'}</td></tr>`).join('')}</table><select data-g="${i}"><option value="">— porte —</option>${Object.keys(PORTES).map(p => `<option value="${p}" ${c === p ? 'selected' : ''}>${p.replace('_', '-')}</option>`).join('')}</select></div>`; }).join('')}</div>
            <div class="card"><h3>🏭 Fabriquer une carte</h3>${o.html}</div></div>`;
        o.lier(draw);
        H.$$('[data-g]', v).forEach(c => c.onchange = () => { const s2 = lire(K, { ok: {}, choix: {} }); s2.choix[c.dataset.g] = c.value; ecrire(K, s2); if (CIBLES.every(([, tv], i) => s2.choix[i] && [0, 1, 2, 3].every(k => PORTES[s2.choix[i]](k >> 1, k & 1) === tv[k])) && K$.gagner('portes', 8)) { earn('logicien'); log('Fabrication : quatre portes logiques bien choisies'); return draw(['ok', '✔ Les quatre circuits fonctionnent.']); } draw(); });
      };
      draw();
    },
  });

  /* ======================= 67. CALIBRAGE ======================= */
  const APPAREILS = [['therm', '🌡️ Sonde de température de la salle serveurs', '°C', [[0, 1.8], [50, 53.3]], 0.5], ['press', '⏲️ Capteur de pression de la station d\'eau', 'bar', [[0, -0.3], [10, 9.1]], 0.1], ['hygro', '💧 Hygromètre du data center', '%', [[20, 24.0], [80, 86.0]], 1]];
  H.view('calibrage', {
    title: 'Centre de calibrage des appareils', icon: 'calibrage', sub: 'Étalonner un capteur en deux points', zone: 'Logistique',
    render(v) {
      const K = 'h51-calibrage';
      let cur = APPAREILS[0][0];
      const draw = msg => {
        const s = lire(K, { ok: {}, reg: {} }), A = APPAREILS.find(x => x[0] === cur), [[r1, m1], [r2, m2]] = A[3], r = s.reg[cur] || { gain: 1, off: 0 };
        const corr = m => m * r.gain + r.off, e1 = corr(m1) - r1, e2 = corr(m2) - r2, ok = Math.abs(e1) <= A[4] && Math.abs(e2) <= A[4];
        v.innerHTML = tete('calibrage', '🎯 Centre de calibrage des appareils', 'Un capteur qui dérive donne de fausses mesures… et de fausses alarmes (ou pas d\'alarme du tout). On le compare à un étalon de référence en deux points, puis on corrige : valeur corrigée = mesure × gain + décalage.') + bulle(msg) +
          `<div class="row" style="gap:5px;flex-wrap:wrap;margin-bottom:8px">${APPAREILS.map(([id, n]) => `<button class="btn ${id === cur ? 'primary' : ''}" data-a="${id}">${s.ok[id] ? '✅ ' : ''}${n}</button>`).join('')}</div>
          <div class="grid2"><div class="card"><h3>${A[1]}</h3><table class="sc-tab"><tr><th>Étalon (vrai)</th><th>Le capteur affiche</th><th>Après correction</th><th>Erreur</th></tr>${[[r1, m1, e1], [r2, m2, e2]].map(([rr, mm, e]) => `<tr><td>${fr(rr)} ${A[2]}</td><td>${fr(mm)} ${A[2]}</td><td><b>${fr(corr(mm).toFixed(2))}</b></td><td style="color:${Math.abs(e) <= A[4] ? '#6fcf7f' : '#eb5757'}">${e >= 0 ? '+' : ''}${fr(e.toFixed(2))}</td></tr>`).join('')}</table><p class="hint">Tolérance : ± ${fr(A[4])} ${A[2]}.</p>
              <label class="sx-l">Gain : <b>${fr(r.gain.toFixed(3))}</b><input type="range" min="0.8" max="1.2" step="0.001" value="${r.gain}" data-k="gain"></label><label class="sx-l">Décalage : <b>${fr(r.off.toFixed(2))} ${A[2]}</b><input type="range" min="-10" max="10" step="0.01" value="${r.off}" data-k="off"></label>
              ${ok ? '<button class="btn primary" id="cb-ok">📜 Émettre le certificat d\'étalonnage</button>' : ''}</div>
            <div class="card"><h3>🧮 La méthode</h3><p>Gain = (vrai₂ − vrai₁) / (lu₂ − lu₁)<br>Décalage = vrai₁ − lu₁ × gain</p><p class="hint">Ici : gain = (${fr(r2)} − ${fr(r1)}) / (${fr(m2)} − ${fr(m1)}). Tu peux calculer, ou chercher à tâtons avec les curseurs.</p><h4>📅 Prochains étalonnages</h4><ul class="cm-fil">${APPAREILS.map(([id, n]) => `<li>${n} : ${s.ok[id] ? `fait le ${s.ok[id]}, prochain dans 1 an` : '⚠️ en retard'}</li>`).join('')}</ul></div></div>`;
        H.$$('[data-a]', v).forEach(b => b.onclick = () => { cur = b.dataset.a; draw(); });
        H.$$('[data-k]', v).forEach(c => c.oninput = () => { const s2 = lire(K, { ok: {}, reg: {} }); s2.reg[cur] = { ...(s2.reg[cur] || { gain: 1, off: 0 }), [c.dataset.k]: +c.value }; ecrire(K, s2); draw(); });
        const okb = H.$('#cb-ok', v); if (okb) okb.onclick = () => { const s2 = lire(K, { ok: {}, reg: {} }); s2.ok[cur] = new Date().toLocaleDateString('fr-FR'); ecrire(K, s2); K$.gagner('cal-' + cur, 4); log(`Calibrage : ${A[1]} étalonné`); if (APPAREILS.every(x => s2.ok[x[0]])) earn('etalonneur'); draw(['ok', '✔ Capteur étalonné, certificat émis.']); };
      };
      draw();
    },
  });

  /* ======================= 68. CONTRÔLE QUALITÉ ======================= */
  const DEF = [['manque', 'Composant manquant'], ['pont', 'Pont de soudure entre deux broches'], ['sens', 'Composant monté à l\'envers'], ['rayure', 'Piste rayée et coupée']];
  H.view('controle-qualite', {
    title: 'Salle de contrôle qualité', icon: 'controle-qualite', sub: 'Inspection des cartes et échantillonnage', zone: 'Logistique',
    render(v) {
      const K = 'h51-qualite';
      let lot = null;
      const nouveau = () => { const r = rng('lot' + Date.now()); lot = Array.from({ length: 6 }, (_, i) => ({ d: r() < .45 ? DEF[Math.floor(r() * 4)][0] : null, rep: null, x: 40 + Math.floor(r() * 200), y: 30 + Math.floor(r() * 80) })); };
      nouveau();
      const carte = c => `<svg viewBox="0 0 300 150" class="lg-carte"><rect x="5" y="5" width="290" height="140" rx="6" fill="#1d5c3a"/>${[[50, 40], [120, 40], [190, 40], [50, 100], [120, 100], [190, 100]].map(([x, y], i) => c.d === 'manque' && i === 4 ? `<rect x="${x}" y="${y}" width="40" height="22" fill="none" stroke="#9fd8a8" stroke-dasharray="3 2"/>` : `<rect x="${x}" y="${y}" width="40" height="22" fill="#111"/><circle cx="${c.d === 'sens' && i === 2 ? x + 34 : x + 6}" cy="${y + 6}" r="2.5" fill="#ddd"/>${[0, 1, 2, 3].map(k => `<rect x="${x + 4 + k * 10}" y="${y + 22}" width="4" height="6" fill="#c9c9c9"/>`).join('')}${c.d === 'pont' && i === 1 ? `<rect x="${x + 6}" y="${y + 24}" width="14" height="5" fill="#e0e0e0"/>` : ''}`).join('')}<path d="M20 75 H280" stroke="#c99a3c" stroke-width="3"/>${c.d === 'rayure' ? '<path d="M150 70 L162 82" stroke="#1d5c3a" stroke-width="6"/><path d="M146 68 L166 86" stroke="#888" stroke-width="1"/>' : ''}</svg>`;
      const draw = msg => {
        const s = lire(K, { lots: 0, erreurs: 0 }), fini = lot.every(c => c.rep != null), nbDef = lot.filter(c => c.d).length;
        v.innerHTML = tete('controle-qualite', '🔍 Salle de contrôle qualité', 'Chaque lot de cartes fabriquées passe à l\'inspection. On cherche les défauts classiques : composant manquant, pont de soudure, composant à l\'envers (repère du point), piste coupée. Une carte défectueuse qui part chez le client coûte bien plus cher qu\'un rebut.') + bulle(msg) +
          `<div class="lg-lot">${lot.map((c, i) => `<div class="card ${c.rep == null ? '' : (c.rep === !!c.d) ? 'ok' : 'ko'}"><b>Carte ${i + 1}</b>${carte(c)}${c.rep == null ? `<div class="row" style="gap:5px"><button class="btn" data-q="${i}|0">✅ Conforme</button><button class="btn" data-q="${i}|1">❌ Défaut</button></div>` : `<small>${c.rep === !!c.d ? '✔' : '✘'} ${c.d ? DEF.find(x => x[0] === c.d)[1] : 'Carte conforme'}</small>`}</div>`).join('')}</div>
          <div class="card">${fini ? `<p>Lot inspecté : ${nbDef} défaut(s) sur 6. ${lot.every(c => c.rep === !!c.d) ? '✅ Aucune erreur d\'inspection.' : '⚠️ Des erreurs d\'inspection.'}</p><button class="btn primary" id="qc-n">📦 Lot suivant</button>` : '<p class="hint">Compare chaque carte à la carte de référence : 6 composants noirs, point de repère en haut à gauche, broches séparées, piste dorée intacte.</p>'}<p class="hint">Lots parfaits : ${s.lots}</p></div>`;
        H.$$('[data-q]', v).forEach(b => b.onclick = () => { const [i, x] = b.dataset.q.split('|').map(Number); lot[i].rep = !!x; if (lot.every(c => c.rep != null) && lot.every(c => c.rep === !!c.d)) { const s2 = lire(K, { lots: 0 }); s2.lots++; ecrire(K, s2); earn('qualiticien'); K$.gagner('qc-' + jour(), 5); log('Contrôle qualité : lot inspecté sans erreur'); } draw(); });
        const n = H.$('#qc-n', v); if (n) n.onclick = () => { nouveau(); draw(); };
      };
      draw();
    },
  });

  /* ======================= 69. TRANSPORT INTERNE ======================= */
  const LIEUX = { quai: [40, 160, '🚚 Quai'], dc: [140, 40, '🖥️ Data center'], soc: [260, 40, '🛡️ SOC'], labo: [260, 160, '🧪 Labo'], atelier: [140, 160, '🔧 Atelier'], accueil: [360, 100, '🛂 Accueil'] };
  const LIVR = ['dc', 'soc', 'labo', 'accueil'];
  const dist = (a, b) => Math.hypot(LIEUX[a][0] - LIEUX[b][0], LIEUX[a][1] - LIEUX[b][1]);
  const meilleur = (() => { const perm = L => L.length <= 1 ? [L] : L.flatMap((x, i) => perm([...L.slice(0, i), ...L.slice(i + 1)]).map(p => [x, ...p])); return Math.min(...perm(LIVR).map(p => ['quai', ...p, 'quai'].reduce((a, x, i, A) => i ? a + dist(A[i - 1], x) : 0, 0))); })();
  const CUST = [['d1', 'Transporter des disques à détruire jusqu\'au broyeur', 'scelle', 'Données sensibles : sac scellé numéroté, deux personnes, bordereau signé à la remise.'], ['d2', 'Apporter des câbles du quai à l\'atelier', 'simple', 'Matériel sans risque : transport normal.'], ['d3', 'Déplacer un serveur de preuves vers le labo DFIR', 'scelle', 'Preuve judiciaire : chaîne de possession, chaque transfert est noté et signé.'], ['d4', 'Déposer un colis inconnu, sans expéditeur, au SOC', 'refus', 'Colis inconnu : on ne le fait pas circuler dans le bâtiment, il reste au quai et on prévient la sécurité.']];
  H.view('transport-interne', {
    title: 'Centre de transport interne', icon: 'transport-interne', sub: 'Tournées du chariot et transports sensibles', zone: 'Logistique',
    render(v) {
      const K = 'h51-transport';
      let tour = ['quai'];
      const draw = msg => {
        const s = lire(K, { best: null }), lg = tour.reduce((a, x, i, A) => i ? a + dist(A[i - 1], x) : 0, 0), fini = LIVR.every(l => tour.includes(l)) && tour[tour.length - 1] === 'quai' && tour.length > 1;
        const d = decisions(v, 'h51-transport-cust', CUST.map(([id, t, b, ex]) => [id, t, b, ex]), [['simple', '🛒 Transport normal'], ['scelle', '🔒 Transport scellé et tracé'], ['refus', '⛔ Ne pas transporter']], () => { earn('chaine-possession'); K$.gagner('cust', 6); });
        v.innerHTML = tete('transport-interne', '🛒 Centre de transport interne', 'Le chariot électrique fait la tournée des livraisons entre le quai et les salles. Plus la tournée est courte, plus vite tout le monde est servi. Et certains objets ne se transportent pas comme des cartons.') + bulle(msg) +
          `<div class="card"><h3>🗺️ Tournée du jour</h3><p class="hint">Pars du quai, livre le data center, le SOC, le labo et l'accueil, puis reviens au quai. Clique les lieux dans l'ordre.</p>
            <svg viewBox="0 0 400 200" class="ins-svg lg-plan"><rect width="400" height="200" fill="#0d1218"/>${tour.slice(1).map((x, i) => `<line x1="${LIEUX[tour[i]][0]}" y1="${LIEUX[tour[i]][1]}" x2="${LIEUX[x][0]}" y2="${LIEUX[x][1]}" stroke="${C}" stroke-width="3"/>`).join('')}${Object.entries(LIEUX).map(([k, [x, y, n]]) => `<g data-l="${k}" style="cursor:pointer"><circle cx="${x}" cy="${y}" r="16" fill="${tour.includes(k) ? C : LIVR.includes(k) || k === 'quai' ? '#262c35' : '#1a1f26'}" stroke="#4a5260"/><text x="${x}" y="${y + 32}" fill="#e6edf3" font-size="11" text-anchor="middle">${n}</text></g>`).join('')}</svg>
            <p>Tournée : <b>${tour.map(x => LIEUX[x][2].split(' ').slice(1).join(' ')).join(' → ')}</b> · ${Math.round(lg)} m ${fini ? (lg <= meilleur + 1 ? '✅ tournée la plus courte !' : `(la meilleure fait ${Math.round(meilleur)} m)`) : ''}</p><button class="btn" id="tr-rz">↺ Recommencer</button>${s.best ? ` <span class="hint">Meilleure : ${Math.round(s.best)} m</span>` : ''}</div>
          <div class="card"><h3>🔒 Transports sensibles</h3>${d.html}</div>`;
        d.lier(draw);
        H.$$('[data-l]', v).forEach(g => g.onclick = () => { const k = g.dataset.l, der = tour[tour.length - 1]; if (k === der || fini) return; if (k === 'quai' && !LIVR.every(l => tour.includes(l))) return draw(['faute', 'Il reste des livraisons à faire avant de rentrer.']); if (k !== 'quai' && (!LIVR.includes(k) || tour.includes(k))) return draw(['faute', k === 'atelier' ? 'Pas de livraison à l\'atelier aujourd\'hui.' : 'Déjà livré.']); tour.push(k); if (k === 'quai') { const L = tour.reduce((a, x, i, A) => i ? a + dist(A[i - 1], x) : 0, 0), s2 = lire(K, { best: null }); if (!s2.best || L < s2.best) s2.best = L; ecrire(K, s2); log(`Transport interne : tournée de ${Math.round(L)} m`); if (L <= meilleur + 1) { earn('tournee-optimale'); K$.gagner('tournee', 8); } } draw(); });
        H.$('#tr-rz', v).onclick = () => { tour = ['quai']; draw(); };
      };
      draw();
    },
  });

  /* ======================= 70. MAINTENANCE DES DRONES ======================= */
  const DRONES = [['D-1', 'Patrouille 1', [3.92, 3.91, 3.93, 3.92], 120, 'ok', 'v4.2.1 (signé)', 'Hélices en bon état'], ['D-2', 'Patrouille 2', [3.95, 3.61, 3.94, 3.95], 85, 'cellule', 'v4.2.1 (signé)', 'Hélices en bon état'], ['D-3', 'Livraison interne', [3.88, 3.89, 3.87, 3.88], 410, 'cycles', 'v4.2.1 (signé)', 'Hélices en bon état'], ['D-4', 'Inspection du toit', [3.93, 3.92, 3.94, 3.93], 60, 'helice', 'v4.2.1 (signé)', 'Fissure sur l\'hélice arrière gauche'], ['D-5', 'Cartographie', [3.91, 3.92, 3.92, 3.91], 40, 'firmware', 'v4.3.0-beta (signature invalide)', 'Hélices en bon état']];
  const DIAG = { ok: 'Apte au vol : cellules équilibrées, peu de cycles, hélices saines, firmware signé.', cellule: 'Une cellule de la batterie est bien plus basse (3,61 V) : batterie déséquilibrée, risque de coupure en vol. On la retire.', cycles: 'Plus de 400 cycles : la batterie a perdu une grande partie de sa capacité. À remplacer.', helice: 'Une hélice fissurée peut casser en vol : on la remplace, toujours par paire.', firmware: 'Un firmware à la signature invalide ne doit jamais être installé : il peut contenir n\'importe quoi. On reflashe la version officielle.' };
  H.view('maintenance-drones', {
    title: 'Atelier de maintenance des drones', icon: 'maintenance-drones', sub: 'Batteries, hélices et firmware', zone: 'Logistique',
    render(v) {
      const K = 'h51-maint-drones';
      const draw = msg => {
        const s = lire(K, { rep: {} });
        const o = ordre(v, 'h51-drone-prevol', ['Vérifier la météo et la zone de vol (géobarrière)', 'Inspecter le châssis et les hélices', 'Contrôler la charge et l\'équilibre de la batterie', 'Vérifier que le firmware est la version signée', 'Calibrer la boussole', 'Décoller et faire un vol stationnaire de test'], () => { K$.gagner('prevol', 5); earn('pre-vol'); });
        v.innerHTML = tete('maintenance-drones', '🚁 Atelier de maintenance des drones', 'Les drones de patrouille et de livraison du hangar reviennent ici entre deux missions. Un drone, c\'est surtout une batterie lithium (à surveiller cellule par cellule), des hélices et un logiciel embarqué qui doit être authentique. Les drones eux-mêmes sont rangés au garage.') + bulle(msg) +
          `<div class="lg-drones">${DRONES.map(([id, n, cel, cyc, pb, fw, hel]) => { const r = s.rep[id], ecart = Math.max(...cel) - Math.min(...cel); return `<div class="card ${r == null ? '' : (r === (pb === 'ok')) ? 'ok' : 'ko'}"><b>🚁 ${id} · ${n}</b><div class="lg-cel">${cel.map(c => `<span style="--h:${(c - 3.3) / .9 * 100}%;--c:${c < 3.7 ? '#eb5757' : '#6fcf7f'}"><i></i><small>${fr(c)} V</small></span>`).join('')}</div><small>Écart entre cellules : ${fr(ecart.toFixed(2))} V · ${cyc} cycles</small><small>Firmware : ${fw}</small><small>${hel}</small>
              ${r == null ? `<div class="row" style="gap:5px;margin-top:6px"><button class="btn" data-d="${id}|1">✅ Apte au vol</button><button class="btn" data-d="${id}|0">🔧 Immobiliser</button></div>` : `<small class="hint">${r === (pb === 'ok') ? '✔' : '✘'} ${DIAG[pb]}</small>`}</div>`; }).join('')}</div>
          <div class="row" style="gap:6px;margin:8px 0"><button class="btn" id="md-rz">↺ Nouvelle inspection</button><button class="btn" data-go="garage">🚗 Garage</button></div>
          <div class="card"><h3>✈️ Check-list avant vol</h3>${o.html}</div>`;
        o.lier(draw); allerA(v);
        H.$$('[data-d]', v).forEach(b => b.onclick = () => { const [id, x] = b.dataset.d.split('|'), s2 = lire(K, { rep: {} }); s2.rep[id] = x === '1'; ecrire(K, s2); if (DRONES.every(d => s2.rep[d[0]] != null) && DRONES.every(d => s2.rep[d[0]] === (d[4] === 'ok'))) { earn('mecano-drones'); K$.gagner('drones', 8); log('Maintenance des drones : quatre drones immobilisés à raison'); return draw(['ok', '✔ Diagnostic parfait : un seul drone était apte au vol.']); } draw(); });
        H.$('#md-rz', v).onclick = () => { ecrire(K, { rep: {} }); draw(); };
      };
      draw();
    },
  });
})();
