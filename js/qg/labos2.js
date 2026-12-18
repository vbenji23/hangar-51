// Nouveaux laboratoires : Mobile Forensics, ICS/SCADA, PKI, Code Security, IAM Academy, Supply Chain.
(() => {
  const { lire, ecrire, hash, jour, bulle, ordre, decisions, esc } = H.kit;
  const C = '#eb5757', tete = H.kit.tete('Laboratoires avancés', '🧬', C), K$ = H.kit.caisse('h51-labos2-gains');
  H.labos2 = { gains: K$.total };
  const log = t => H.journal?.log('labo', t), earn = b => H.journal?.earn(b);
  const choixQ = (v, K, QS, fini) => { // questions à liste déroulante
    const s = lire(K, { r: {} });
    return { html: QS.map(([q, opts, b, ex], i) => `<div class="lb-q ${s.r[i] == null ? '' : s.r[i] === b ? 'bon' : 'faux'}"><b>${q}</b><select data-lq="${i}" ${s.r[i] === b ? 'disabled' : ''}><option value="">—</option>${opts.map((o, j) => `<option value="${j}" ${s.r[i] === j ? 'selected' : ''}>${o}</option>`).join('')}</select>${s.r[i] === b ? `<small class="hint">✔ ${ex}</small>` : s.r[i] != null ? '<small class="hint">✘ Ce n\'est pas ça : retourne dans les données.</small>' : ''}</div>`).join(''),
      lier: redraw => H.$$('[data-lq]', v).forEach(c => c.onchange = () => { const s2 = lire(K, { r: {} }); s2.r[c.dataset.lq] = c.value === '' ? null : +c.value; ecrire(K, s2); if (QS.every((q, i) => s2.r[i] === q[2])) { fini(); return redraw(['ok', '✔ Enquête bouclée : toutes les réponses sont justes.']); } redraw(); }) };
  };
  const onglets = (id, L, cur) => `<div class="row lb-tabs" style="gap:5px;flex-wrap:wrap">${L.map(([k, n]) => `<button class="btn ${k === cur ? 'primary' : ''}" data-${id}="${k}">${n}</button>`).join('')}</div>`;

  /* ======================= MOBILE FORENSICS ======================= */
  const TEL = {
    sms: [['08:12', 'Agnès', '→ reçu', 'Réunion prototype à 10 h, salle 2.'], ['09:47', '+33 7 55 01 92 18', '→ reçu', 'Colis en attente, suivez le lien : h51-livraison.co/xk2'], ['10:31', 'Karim', '→ reçu', 'T\'as vu la nouvelle app lampe torche ? 😂'], ['13:05', 'Maman', '→ envoyé', 'Je rentre tard ce soir.']],
    appels: [['08:55', 'Agnès', 'sortant', '2 min'], ['11:20', 'Numéro masqué', 'entrant', '0 min (manqué)'], ['16:02', 'Support NetClim', 'entrant', '6 min']],
    apps: [['Messages', 'SMS, Contacts', 'système'], ['Agenda H51', 'Calendrier', '12/03'], ['Lampe Torche Pro', 'SMS, Micro, Localisation, Contacts, Accessibilité', '14/11 · 09:52 · source inconnue'], ['Météo', 'Localisation approximative', '02/02'], ['Authenticator', 'Appareil photo', '05/06']],
    lieux: [['08:00', 'Domicile (Chatou)'], ['08:40', 'Hangar 51, parking'], ['10:00', 'Hangar 51, salle 2'], ['12:30', 'Cafétéria'], ['18:15', 'Domicile']],
    reseau: [['09:52', 'Lampe Torche Pro', 'h51-livraison.co', '2 Ko'], ['10:04', 'Lampe Torche Pro', '185.220.x.x:443', '48 Mo'], ['10:05', 'Météo', 'api.meteo.example', '12 Ko'], ['12:30', 'Messages', 'serveur opérateur', '1 Ko']],
  };
  const QM = [['Quelle application est malveillante ?', ['Agenda H51', 'Lampe Torche Pro', 'Météo', 'Authenticator'], 1, 'Une lampe torche n\'a pas besoin des SMS, du micro ni des services d\'accessibilité, et elle vient d\'une source inconnue.'],
    ['Comment est-elle arrivée sur le téléphone ?', ['Par le magasin officiel', 'Par le lien du faux SMS de livraison', 'Par l\'appel du support', 'Par Karim'], 1, 'SMS à 09:47, lien visité, application installée à 09:52 : le classique hameçonnage par SMS (« smishing »).'],
    ['À quelle heure les données ont-elles quitté le téléphone ?', ['09:52', '10:04', '12:30', '16:02'], 1, '48 Mo envoyés à 10:04 vers une adresse inconnue, juste avant la réunion de 10 h.'],
    ['Où se trouvait le téléphone pendant la réunion ?', ['Domicile', 'Parking', 'Salle 2', 'Cafétéria'], 2, 'Le micro était autorisé : la réunion sur le prototype a pu être enregistrée.']];
  H.view('mobile-forensics', {
    title: 'Laboratoire Mobile Forensics', icon: 'mobile-forensics', sub: 'Analyse d\'un téléphone compromis', zone: 'Laboratoires',
    render(v) {
      let tab = 'sms';
      const draw = msg => {
        const q = choixQ(v, 'h51-mobfor', QM, () => { earn('mobile-forensics'); K$.gagner('mobfor', 12); log('Mobile Forensics : application espionne identifiée'); });
        const o = ordre(v, 'h51-mobfor-ordre', ['Mettre le téléphone en sac de Faraday (plus de réseau)', 'Photographier l\'écran et noter l\'état', 'Garder le téléphone chargé et allumé', 'Faire l\'acquisition (logique, puis système de fichiers)', 'Calculer l\'empreinte de l\'extraction', 'Analyser une copie, jamais l\'original'], () => { K$.gagner('mobfor-ordre', 6); });
        const T = { sms: ['Heure', 'Contact', 'Sens', 'Message'], appels: ['Heure', 'Contact', 'Type', 'Durée'], apps: ['Application', 'Permissions', 'Installée le'], lieux: ['Heure', 'Lieu'], reseau: ['Heure', 'Application', 'Destination', 'Volume'] };
        v.innerHTML = tete('mobile-forensics', '📱 Laboratoire Mobile Forensics', 'Le téléphone professionnel de Margot a été apporté au labo : des détails de la réunion « prototype » se sont retrouvés en ligne. Voici l\'extraction de la journée. Croise les sources (SMS, applications, réseau, localisation) pour reconstituer ce qui s\'est passé.') + bulle(msg) +
          `<div class="grid2"><div class="card"><h3>📂 Extraction du téléphone</h3>${onglets('tab', [['sms', '💬 SMS'], ['appels', '📞 Appels'], ['apps', '📦 Applications'], ['lieux', '📍 Localisations'], ['reseau', '🌐 Réseau']], tab)}
              <div style="overflow-x:auto"><table class="sc-tab"><tr>${T[tab].map(h => `<th>${h}</th>`).join('')}</tr>${TEL[tab].map(l => `<tr>${l.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table></div></div>
            <div class="card"><h3>🔎 Conclusions</h3>${q.html}</div></div>
          <div class="card"><h3>🧰 Saisir un téléphone sans abîmer les preuves</h3>${o.html}</div>`;
        q.lier(draw); o.lier(draw);
        H.$$('[data-tab]', v).forEach(b => b.onclick = () => { tab = b.dataset.tab; draw(); });
      };
      draw();
    },
  });

  /* ======================= ICS / SCADA ======================= */
  const NIV = [['0', 'Niveau 0 : procédé (capteurs, actionneurs)'], ['1', 'Niveau 1 : contrôle (automates)'], ['2', 'Niveau 2 : supervision (IHM, SCADA)'], ['3', 'Niveau 3 : exploitation du site (historian)'], ['dmz', 'DMZ industrielle'], ['4', 'Niveau 4-5 : informatique de gestion']];
  const EQUIP = [['Capteur de pression', '0'], ['Vanne motorisée', '0'], ['Automate (PLC) de la pompe', '1'], ['Écran IHM de l\'opérateur', '2'], ['Serveur SCADA', '2'], ['Historian (base des mesures)', '3'], ['Serveur de mises à jour relais', 'dmz'], ['Serveur ERP', '4'], ['Poste bureautique', '4']];
  const REG = [['40001', 'Consigne de pression (bar)', [6.0, 6.0, 6.0, 6.0, 9.5], '10.0.2.15'], ['40002', 'Vitesse pompe (%)', [62, 63, 61, 64, 79], '10.0.2.10'], ['40003', 'Seuil d\'alarme haute (bar)', [8.0, 8.0, 8.0, 8.0, 12.0], '192.168.50.77'], ['40004', 'Température moteur (°C)', [48, 49, 49, 50, 56], '10.0.2.10']];
  H.view('ics-scada', {
    title: 'Laboratoire ICS/SCADA', icon: 'ics-scada', sub: 'Modèle de Purdue et surveillance Modbus', zone: 'Laboratoires',
    render(v) {
      const K = 'h51-ics';
      const draw = msg => {
        const s = lire(K, { p: {}, reg: '', ip: '' }), okP = EQUIP.every(([n, l]) => s.p[n] === l);
        v.innerHTML = tete('ics-scada', '🏭 Laboratoire ICS/SCADA', 'Les systèmes industriels pilotent des machines réelles : une erreur peut casser une pompe ou blesser quelqu\'un. On les protège en les rangeant par niveaux (le modèle de Purdue) et en filtrant strictement les échanges entre niveaux. Ici, une maquette de station de pompage.') + bulle(msg) +
          `<div class="grid2"><div class="card"><h3>🏗️ Ranger les équipements par niveau</h3>${EQUIP.map(([n, l]) => `<div class="pd-d ${s.p[n] ? (s.p[n] === l ? 'bon' : 'faux') : ''}"><span>${n}</span><select data-p="${esc(n)}"><option value="">—</option>${NIV.map(([k, t]) => `<option value="${k}" ${s.p[n] === k ? 'selected' : ''}>${t}</option>`).join('')}</select></div>`).join('')}<p class="hint">${okP ? '✅ Architecture correcte. Règle d\'or : rien ne passe directement du niveau 4 au niveau 2 ; tout transite par la DMZ.' : 'Le poste bureautique ne doit jamais pouvoir joindre un automate.'}</p></div>
            <div class="card"><h3>📟 Registres Modbus de l'automate</h3><p class="hint">Valeurs relevées toutes les 10 minutes. Seuls le SCADA (10.0.2.10) et l'IHM (10.0.2.15) sont autorisés à écrire. Modbus n'a aucune authentification : n'importe quelle machine qui atteint l'automate peut écrire.</p>
              <div style="overflow-x:auto"><table class="sc-tab"><tr><th>Registre</th><th>Rôle</th>${['14:00', '14:10', '14:20', '14:30', '14:40'].map(h => `<th>${h}</th>`).join('')}<th>Dernier écrivain</th></tr>${REG.map(([r, n, vals, ip]) => `<tr><td><code>${r}</code></td><td>${n}</td>${vals.map((x, i) => `<td class="${i === 4 && x !== vals[3] ? 'lb-chg' : ''}">${String(x).replace('.', ',')}</td>`).join('')}<td><code>${ip}</code></td></tr>`).join('')}</table></div>
              <div class="row" style="gap:6px;flex-wrap:wrap;align-items:center">Écriture illégitime : <select id="ic-r"><option value="">registre…</option>${REG.map(r => `<option ${s.reg === r[0] ? 'selected' : ''}>${r[0]}</option>`).join('')}</select><button class="btn primary" id="ic-go">🚨 Signaler</button></div>
              <p class="hint">Attention : plusieurs valeurs bougent. Certaines changent parce que le procédé réagit, une seule a été écrite par une machine non autorisée.</p></div></div>`;
        H.$$('[data-p]', v).forEach(c => c.onchange = () => { const s2 = lire(K, { p: {} }); s2.p[c.dataset.p] = c.value; ecrire(K, s2); if (EQUIP.every(([n, l]) => s2.p[n] === l) && K$.gagner('purdue', 8)) { earn('purdue'); log('ICS : architecture de Purdue reconstituée'); return draw(['ok', '✔ Tous les équipements sont au bon niveau.']); } draw(); });
        H.$('#ic-go', v).onclick = () => { const r = H.$('#ic-r', v).value; if (!r) return; if (r !== '40003') return draw(['faute', r === '40001' ? '✘ La consigne a été changée par l\'IHM (10.0.2.15), qui est autorisée : c\'est l\'opérateur.' : '✘ Ce registre bouge parce que le procédé réagit : son écrivain est le SCADA, autorisé.']); const s2 = lire(K, {}); s2.reg = r; ecrire(K, s2); if (K$.gagner('modbus', 10)) { earn('modbus'); log('ICS : écriture Modbus illégitime détectée'); } draw(['ok', '✔ Le seuil d\'alarme a été relevé à 12 bar par 192.168.50.77, une machine du réseau bureautique : l\'alarme ne se déclencherait plus. Il faut isoler cette machine et filtrer le port 502.']); };
      };
      draw();
    },
  });

  /* ======================= PKI ======================= */
  const CERTS = [['intranet.h51.local', 'H51 Root CA → H51 Issuing CA → intranet.h51.local', '12/01/2026 → 12/01/2027', 'intranet.h51.local', 'valide', 'Chaîne complète, dates correctes, nom correspondant : le cadenas est vert.'],
    ['portail.h51.local', 'H51 Root CA → H51 Issuing CA → portail.h51.local', '03/11/2025 → 03/11/2026', 'portail.h51.local', 'expire', 'Expiré depuis le 3 novembre : il fallait le renouveler avant. D\'où l\'intérêt d\'une alerte 30 jours avant.'],
    ['mail.h51.local', 'H51 Root CA → H51 Issuing CA → webmail.h51.local', '01/06/2026 → 01/06/2027', 'webmail.h51.local', 'nom', 'Le certificat est émis pour webmail.h51.local, pas pour mail.h51.local : le navigateur refuse.'],
    ['nas.h51.local', 'nas.h51.local (signé par lui-même)', '01/01/2026 → 01/01/2036', 'nas.h51.local', 'auto', 'Certificat autosigné : aucune autorité de confiance ne le garantit, rien ne le distingue d\'un faux.'],
    ['vpn.h51.local', 'H51 Root CA → H51 Issuing CA → vpn.h51.local', '15/04/2026 → 15/04/2027', 'vpn.h51.local', 'revoque', 'Le numéro de série figure dans la liste de révocation : sa clé privée a fuité en octobre.']];
  const DIAG = [['valide', '✅ Valide'], ['expire', '⌛ Expiré'], ['nom', '🏷️ Nom incorrect'], ['auto', '🪞 Autosigné'], ['revoque', '⛔ Révoqué']];
  H.view('pki', {
    title: 'Laboratoire PKI', icon: 'pki', sub: 'Certificats, chaînes de confiance et révocation', zone: 'Laboratoires',
    render(v) {
      const draw = msg => {
        const d = decisions(v, 'h51-pki', CERTS.map(([n, ch, dt, cn, b, ex]) => [n, `<b>🔐 ${n}</b><br><small>Chaîne : ${ch}<br>Validité : ${dt}<br>Nom (CN/SAN) : <code>${cn}</code>${n === 'vpn.h51.local' ? '<br>Liste de révocation (CRL) : contient le n° 4F:A2:91' : ''}${n === 'vpn.h51.local' ? ' · n° de ce certificat : 4F:A2:91' : ''}</small>`, b, ex]), DIAG, () => { earn('pki'); K$.gagner('pki', 10); log('PKI : cinq certificats diagnostiqués'); });
        const o = ordre(v, 'h51-pki-ordre', ['Générer une paire de clés (la clé privée ne quitte jamais le serveur)', 'Créer une demande de signature (CSR)', 'L\'autorité vérifie la demande', 'L\'autorité signe et émet le certificat', 'Installer le certificat et sa chaîne sur le serveur', 'Surveiller l\'expiration et renouveler à temps'], () => { K$.gagner('pki-ordre', 6); earn('autorite'); });
        v.innerHTML = tete('pki', '🔐 Laboratoire PKI', 'Une infrastructure à clés publiques (PKI) garantit qu\'un serveur est bien celui qu\'il prétend être. Une autorité racine signe des autorités intermédiaires, qui signent les certificats des serveurs. Le navigateur remonte cette chaîne jusqu\'à une racine qu\'il connaît. Nous sommes le 18/12/2026.') + bulle(msg) +
          `<div class="card"><h3>🩺 Diagnostiquer les certificats du hangar</h3>${d.html}</div><div class="card"><h3>📜 Obtenir un certificat</h3>${o.html}</div>`;
        d.lier(draw); o.lier(draw);
      };
      draw();
    },
  });

  /* ======================= CODE SECURITY ======================= */
  const SNIP = [
    ['login.py', 'Python', ['def connexion(nom, mdp):', '    cur = db.cursor()', '    req = "SELECT * FROM users WHERE nom = \'" + nom + "\'"', '    cur.execute(req)', '    user = cur.fetchone()', '    return user and verifier(mdp, user.hash)'], 2, 'sqli', 'Requête construite par concaténation : injection SQL. Correctif : requête paramétrée, cur.execute("... WHERE nom = %s", (nom,)).'],
    ['commentaires.js', 'JavaScript', ['app.get("/recherche", (req, res) => {', '  const q = req.query.q;', '  const res2 = chercher(q);', '  res.send(`<h2>Résultats pour ${q}</h2>` + liste(res2));', '});'], 3, 'xss', 'La saisie est réinjectée telle quelle dans le HTML : XSS. Correctif : échapper la valeur ou utiliser un moteur de gabarits qui échappe par défaut.'],
    ['fichiers.php', 'PHP', ['<?php', '$nom = $_GET["doc"];', '$chemin = "/var/www/docs/" . $nom;', 'readfile($chemin);'], 2, 'chemin', 'Avec doc=../../../etc/passwd on sort du dossier : traversée de répertoire. Correctif : n\'accepter que des noms connus ou vérifier le chemin réel.'],
    ['config.js', 'JavaScript', ['const express = require("express");', 'const stripe = require("stripe")("sk_live_51H8xQ2…");', 'const app = express();', 'app.listen(3000);'], 1, 'secret', 'Clé d\'API de production écrite dans le code : elle finira dans Git. Correctif : variable d\'environnement ou coffre à secrets, et révoquer la clé.'],
    ['comptes.py', 'Python', ['import hashlib', 'def enregistrer(nom, mdp):', '    h = hashlib.md5(mdp.encode()).hexdigest()', '    db.insert(nom, h)'], 2, 'hash', 'MD5 sans sel est cassé en un instant par un GPU. Correctif : une fonction faite pour les mots de passe, comme Argon2 ou bcrypt.']];
  const TYPES = [['sqli', 'Injection SQL'], ['xss', 'XSS'], ['chemin', 'Traversée de répertoire'], ['secret', 'Secret dans le code'], ['hash', 'Hachage faible']];
  H.view('code-security', {
    title: 'Laboratoire Code Security', icon: 'code-security', sub: 'Revue de code et failles classiques', zone: 'Laboratoires',
    render(v) {
      const K = 'h51-codesec';
      let cur = 0;
      const draw = msg => {
        const s = lire(K, { l: {}, t: {} }), S = SNIP[cur], fini = i => s.l[i] === SNIP[i][3] && s.t[i] === SNIP[i][4];
        v.innerHTML = tete('code-security', '🧑‍💻 Laboratoire Code Security', 'La revue de code, c\'est relire avant de livrer. Cinq extraits du code des outils du hangar contiennent chacun une faille classique (celles du Top 10 de l\'OWASP). Clique la ligne fautive, puis nomme la faille.') + bulle(msg) +
          `<div class="row" style="gap:5px;flex-wrap:wrap;margin-bottom:8px">${SNIP.map((x, i) => `<button class="btn ${i === cur ? 'primary' : ''}" data-sn="${i}">${fini(i) ? '✅ ' : ''}${x[0]}</button>`).join('')}</div>
          <div class="card"><h3>📄 ${S[0]} <small class="hint">${S[1]}</small></h3><pre class="lb-code">${S[2].map((l, i) => `<span class="${s.l[cur] === i ? (i === S[3] ? 'bon' : 'faux') : ''}" data-ln="${i}"><i>${i + 1}</i>${esc(l)}</span>`).join('\n')}</pre>
            <div class="row" style="gap:5px;flex-wrap:wrap">${TYPES.map(([k, n]) => `<button class="btn ${s.t[cur] === k ? (k === S[4] ? 'bon' : 'faux') : ''}" data-ty="${k}">${n}</button>`).join('')}</div>${fini(cur) ? `<p>✔ ${S[5]}</p>` : ''}</div>`;
        H.$$('[data-sn]', v).forEach(b => b.onclick = () => { cur = +b.dataset.sn; draw(); });
        const maj = (k, x) => { const s2 = lire(K, { l: {}, t: {} }); s2[k][cur] = x; ecrire(K, s2); const ok = SNIP.every((sn, i) => s2.l[i] === sn[3] && s2.t[i] === sn[4]); if (ok && K$.gagner('codesec', 12)) { earn('relecteur-code'); log('Code Security : cinq failles trouvées et nommées'); return draw(['ok', '✔ Les cinq failles sont trouvées et nommées.']); } draw(); };
        H.$$('[data-ln]', v).forEach(b => b.onclick = () => maj('l', +b.dataset.ln));
        H.$$('[data-ty]', v).forEach(b => b.onclick = () => maj('t', b.dataset.ty));
      };
      draw();
    },
  });

  /* ======================= IAM ACADEMY ======================= */
  const COMPTES = [['ines', 'Inès Benali · SOC', 'SIEM (lecture), tickets', 'MFA ✔ · dernière connexion : hier', 'garder', 'Droits adaptés au poste, MFA actif.'],
    ['tom', 'Tom · stagiaire', 'Administrateur du domaine', 'MFA ✔ · ajouté « temporairement » il y a 4 mois', 'retirer', 'Un stagiaire n\'a pas besoin d\'être administrateur : moindre privilège.'],
    ['svc-backup', 'Compte de service sauvegarde', 'Lecture de tous les serveurs', 'Mot de passe inchangé depuis 2019 · connexion interactive autorisée', 'retirer', 'Un compte de service ne doit pas pouvoir ouvrir de session interactive, et son secret doit tourner.'],
    ['julien', 'Julien Petit · parti en septembre', 'Messagerie, VPN', 'Dernière connexion : il y a 2 jours ⚠', 'desactiver', 'Compte d\'un départ encore actif, et utilisé : désactivation immédiate et enquête.'],
    ['agnes', 'Agnès · directrice', 'Validation des paiements', 'Pas de MFA', 'mfa', 'Un compte qui valide des paiements est une cible de choix : MFA obligatoire.'],
    ['hugo', 'Hugo · pentesteur', 'Création de fournisseurs + validation des paiements', 'MFA ✔', 'retirer', 'Créer un fournisseur et payer ce fournisseur : combinaison interdite (séparation des tâches).']];
  H.view('iam-academy', {
    title: 'IAM Academy', icon: 'iam-academy', sub: 'Identités, droits et revue des accès', zone: 'Laboratoires',
    render(v) {
      const draw = msg => {
        const d = decisions(v, 'h51-iam', COMPTES.map(([id, n, dr, ctx, b, ex]) => [id, `<b>👤 ${n}</b><br><small>Droits : ${dr}<br>${ctx}</small>`, b, ex]), [['garder', '✅ Conserver'], ['retirer', '✂️ Réduire les droits'], ['desactiver', '⛔ Désactiver'], ['mfa', '🔑 Imposer le MFA']], () => { earn('revue-acces'); K$.gagner('iam', 10); log('IAM Academy : revue des accès sans erreur'); });
        const o = ordre(v, 'h51-iam-ordre', ['Arrivée : compte créé à partir du poste (rôle)', 'Droits accordés selon le rôle, pas à la demande', 'Changement de poste : anciens droits retirés', 'Revue des accès tous les trimestres', 'Départ : désactivation le jour même'], () => { K$.gagner('iam-ordre', 6); });
        v.innerHTML = tete('iam-academy', '🪪 IAM Academy', 'La gestion des identités et des accès (IAM) répond à une question : qui a le droit de faire quoi ? Les droits s\'accumulent avec le temps (« temporairement », « juste pour ce projet ») : la revue des accès sert à faire le ménage. Trois principes : moindre privilège, séparation des tâches, authentification forte.') + bulle(msg) +
          `<div class="card"><h3>🔍 Revue trimestrielle des accès</h3>${d.html}</div><div class="card"><h3>♻️ Cycle de vie d'une identité (arrivée, mobilité, départ)</h3>${o.html}</div>`;
        d.lier(draw); o.lier(draw);
      };
      draw();
    },
  });

  /* ======================= SUPPLY CHAIN ======================= */
  const DEPS = [['express', '4.19.2', 'ok', ''], ['lodahs', '4.17.21', 'typo', 'Nom piégé : imite « lodash ». Ce paquet a été publié il y a 3 jours par un inconnu.'], ['h51-pdf-render', '2.3.0', 'vuln', 'Avis H51-ADV-2026-14 : versions < 2.3.4 permettent d\'exécuter du code via un PDF piégé. Mettre à jour en 2.3.4.'],
    ['chalk', '5.3.0', 'ok', ''], ['axios', '1.7.4', 'ok', ''], ['colors-helper-js', '1.0.9', 'install', 'Script « postinstall » qui télécharge et lance un binaire : comportement à refuser.'], ['jsonwebtoken', '8.5.1', 'vuln', 'Avis H51-ADV-2025-07 : versions < 9.0.0 acceptent des jetons mal vérifiés. Passer en 9.x.']];
  const LOCK = [['express', 'sha512-a91f…3c'], ['chalk', 'sha512-77de…01'], ['axios', 'sha512-c0b2…9e']];
  H.view('supply-chain', {
    title: 'Laboratoire Supply Chain', icon: 'supply-chain', sub: 'Dépendances, SBOM et paquets piégés', zone: 'Laboratoires',
    render(v) {
      const K = 'h51-supply';
      const draw = msg => {
        const s = lire(K, { m: {}, lock: '' }), bad = DEPS.filter(d => d[2] !== 'ok'), fini = DEPS.every(d => !!s.m[d[0]] === (d[2] !== 'ok'));
        v.innerHTML = tete('supply-chain', '🔗 Laboratoire Supply Chain', 'Une application moderne, c\'est 10 % de code maison et 90 % de dépendances écrites par d\'autres. Une attaque de la chaîne d\'approvisionnement passe par elles : paquet au nom piégé (typosquatting), version vulnérable, script d\'installation malveillant, ou fichier altéré en route. Le SBOM est l\'inventaire de ces composants.') + bulle(msg) +
          `<div class="grid2"><div class="card"><h3>📦 SBOM de la console web</h3><p class="hint">Coche les ${bad.length} dépendances qui posent problème, puis valide.</p>${DEPS.map(([n, ver, k, ex]) => `<label class="rc-l ${s.fini ? (k !== 'ok' ? 'ia-mort' : '') : ''}"><input type="checkbox" data-m="${n}" ${s.m[n] ? 'checked' : ''}> <code>${n}@${ver}</code></label>${s.fini && k !== 'ok' ? `<small class="hint">→ ${ex}</small>` : ''}`).join('')}
              <button class="btn primary" id="sc-go">✅ Valider l'audit</button> <button class="btn" id="sc-rz">↺</button>${fini && s.fini ? ' ✅' : ''}</div>
            <div class="card"><h3>🔒 Vérifier le fichier de verrouillage</h3><p class="hint">Le fichier lock fige l'empreinte de chaque paquet. Au téléchargement, le gestionnaire recalcule l'empreinte : si elle diffère, le paquet a été modifié en route.</p>
              <table class="sc-tab"><tr><th>Paquet</th><th>Empreinte attendue (lock)</th><th>Empreinte téléchargée</th><th></th></tr>${LOCK.map(([n, h], i) => `<tr><td>${n}</td><td><code>${h}</code></td><td><code>${i === hash(jour()) % 3 ? h.replace(/…(..)/, '…$1').slice(0, -2) + 'f4' : h}</code></td><td><button class="btn" data-lk="${i}">⚠</button></td></tr>`).join('')}</table>${s.lock === jour() ? '<p>✅ Paquet altéré bloqué.</p>' : ''}</div></div>`;
        H.$$('[data-m]', v).forEach(c => c.onchange = () => { const s2 = lire(K, { m: {} }); s2.m[c.dataset.m] = c.checked; s2.fini = false; ecrire(K, s2); });
        H.$('#sc-go', v).onclick = () => { const s2 = lire(K, { m: {} }), manque = DEPS.filter(d => d[2] !== 'ok' && !s2.m[d[0]]).length, trop = DEPS.filter(d => d[2] === 'ok' && s2.m[d[0]]).length; if (manque || trop) return draw(['faute', `✘ ${manque} dépendance(s) à risque oubliée(s), ${trop} saine(s) cochée(s) à tort.`]); s2.fini = true; ecrire(K, s2); if (K$.gagner('sbom', 10)) { earn('sbom'); log('Supply Chain : quatre dépendances dangereuses retirées'); } draw(['ok', '✔ Audit parfait : un paquet piégé, deux versions vulnérables et un script d\'installation douteux.']); };
        H.$('#sc-rz', v).onclick = () => { ecrire(K, { m: {}, lock: lire(K, {}).lock || '' }); draw(); };
        H.$$('[data-lk]', v).forEach(b => b.onclick = () => { if (+b.dataset.lk !== hash(jour()) % 3) return draw(['faute', '✘ Ces deux empreintes sont identiques.']); const s2 = lire(K, {}); s2.lock = jour(); ecrire(K, s2); if (K$.gagner('lock-' + jour(), 5)) earn('lockfile'); draw(['ok', '✔ Empreinte différente : l\'installation est bloquée, le paquet a été modifié.']); });
      };
      draw();
    },
  });
})();
