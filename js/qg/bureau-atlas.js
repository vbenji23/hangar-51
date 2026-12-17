// Le bureau d'Atlas : ses rapports (analyse du journal, points forts et lacunes, mémoire),
// ses cours adaptés au niveau, ses examens personnalisés, la répartition des tâches dans l'équipe,
// son laboratoire expérimental, ses recommandations de directeur, et l'export du rapport en PDF.
(() => {
  const KEY = 'h51-bureau-atlas';
  const load = () => { try { return { examens: [], cours: {}, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { examens: [], cours: {} }; } };
  const save = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };
  const lire = k => { try { return JSON.parse(localStorage.getItem(k) || '{}'); } catch { return {}; } };

  // domaines de compétence : salles et lieux associés, thèmes du quiz, labo de référence
  const DOM = {
    reseau: ['🌐 Réseau', ['serveurs', 'reseau', 'pcaplab', 'brassage'], ['Réseau'], 'pcaplab'],
    crypto: ['🔐 Cryptographie', ['crypto', 'chimie', 'stegano', 'pneumatique', 'secret'], ['Crypto'], 'crypto'],
    web: ['🕸️ Sécurité web', ['web', 'api', 'vuln', 'certificats'], ['Web'], 'web'],
    soc: ['🛡️ Détection (SOC)', ['soc', 'detection', 'securite', 'threatintel'], ['Défense', 'Menaces'], 'soc'],
    dfir: ['🔬 Forensic / DFIR', ['forensic', 'dfir', 'abandonne'], ['Sauvegarde'], 'dfir'],
    systeme: ['🖥️ Systèmes et AD', ['linux', 'windows', 'adlab'], ['Linux', 'Windows'], 'adlab'],
    osint: ['🔎 OSINT et vie privée', ['osint', 'vieprivee', 'courrier'], ['OSINT', 'Phishing'], 'osint'],
    malware: ['🦠 Reverse et malware', ['retro', 'malware', 'hasard'], ['Matériel'], 'malware'],
    devsecops: ['⚙️ DevSecOps et cloud', ['devsecops', 'deps', 'cloud', 'cloudlab'], ['Comptes', 'Bonnes pratiques'], 'devsecops'],
  };
  function niveaux() {
    const vus = new Set(H.journal?.data?.stats?.visited || []), E = H.journal?.data?.events || [], qz = lire('h51-quiz'), Q = H.quiz?.Q || [];
    const res = {};
    Object.entries(DOM).forEach(([k, [n, lieux, themes]]) => {
      const noms = lieux.map(id => (H.rooms?.[id]?.name || H.views?.[id]?.title || '').toLowerCase());
      const visites = lieux.filter(id => vus.has(id)).length, actions = E.filter(e => noms.includes((e.room || '').toLowerCase()) && e.type !== 'visite').length;
      let bons = 0, tot = 0; Object.values(qz.rep || {}).forEach(j => Object.entries(j).forEach(([i, r]) => { const q = Q[+i]; if (q && themes.includes(q[4])) { tot++; if (r === q[2]) bons++; } }));
      const score = Math.min(100, Math.round(visites / lieux.length * 35 + Math.min(actions, 15) / 15 * 40 + (tot ? bons / tot * 25 : 0)));
      res[k] = { nom: n, score, visites, actions, bons, tot };
    });
    return res;
  }
  // cours : [titre, points, salle pour pratiquer]  (débutant, confirmé)
  const COURS = {
    reseau: [['Adresses IP et ports', ['Une adresse IP identifie une machine, un port identifie un service (22 SSH, 80 HTTP, 443 HTTPS).', 'Un masque /24 regroupe 256 adresses ; les plages privées ne sortent pas sur Internet.', 'Le DNS traduit les noms en adresses.'], 'serveurs'], ['Lire une capture réseau', ['Filtrer d\'abord (dns, http, ip.addr == …), puis suivre une conversation.', 'Un SYN sans réponse ou un RST en série trahit un scan.', 'Des requêtes régulières vers la même destination évoquent une balise C2.'], 'pcaplab']],
    crypto: [['Encoder n\'est pas chiffrer', ['Base64 et hexadécimal se décodent sans secret.', 'César et ROT13 sont des chiffres historiques, cassables en secondes.', 'Un vrai chiffrement repose sur une clé secrète (AES) ou une paire de clés (RSA).'], 'chimie'], ['Hachage et mots de passe', ['Un hachage est à sens unique : on compare des empreintes.', 'MD5 et SHA-1 sont trop rapides et cassés pour les mots de passe.', 'On utilise bcrypt, scrypt ou Argon2, avec un sel unique.'], 'crypto']],
    web: [['Les grandes familles de failles web', ['Injection SQL : la donnée devient du code. Parade : requêtes préparées.', 'XSS : du JavaScript injecté dans une page. Parade : échapper l\'affichage, CSP.', 'Contrôle d\'accès cassé : vérifier les droits côté serveur, toujours.'], 'web'], ['Évaluer une vulnérabilité', ['Le score CVSS mesure la gravité technique de 0 à 10.', 'Le catalogue KEV indique les failles exploitées dans la nature.', 'Le contexte (exposition, données) décide de la priorité.'], 'vuln']],
    soc: [['Le métier d\'analyste SOC', ['Trier les alertes : vrai positif, faux positif, à creuser.', 'Corréler plusieurs sources (pare-feu, AD, EDR) pour raconter une histoire.', 'Escalader vite ce qui est critique.'], 'soc'], ['Threat Intelligence', ['Un IOC (IP, domaine, hash) se vérifie dans les flux de menaces.', 'Les TTP (MITRE ATT&CK) durent plus longtemps que les IOC.', 'On défange les indicateurs pour éviter les clics.'], 'threatintel']],
    dfir: [['Les premiers réflexes', ['Ne pas éteindre la machine sans réfléchir : la mémoire vive contient des preuves.', 'Copier les journaux avant qu\'ils ne tournent ou soient effacés.', 'Noter chaque action avec l\'heure.'], 'forensic'], ['Construire une chronologie', ['Réunir journaux Windows, artefacts disque et traces Linux.', 'Repérer le vecteur initial, la persistance, le déplacement latéral et l\'exfiltration.', 'Rédiger un rapport factuel, avec indicateurs et recommandations.'], 'dfir']],
    systeme: [['Les journaux système', ['Linux : /var/log/auth.log pour les connexions, sudo et SSH.', 'Windows : 4624 (connexion), 4625 (échec), 4688 (processus), 1102 (journal effacé).', 'Une connexion réussie après une rafale d\'échecs est suspecte.'], 'linux'], ['Active Directory', ['Kerberos : TGT chiffré par krbtgt, tickets de service par le compte du service.', 'Kerberoasting : comptes de service à SPN et mot de passe faible.', 'Les groupes imbriqués cachent des droits d\'administrateur.'], 'adlab']],
    osint: [['Chercher sans toucher', ['L\'OSINT n\'utilise que des sources publiques.', 'Recouper chaque information avec au moins une autre source.', 'Respecter la loi et la vie privée.'], 'osint'], ['Reconnaître l\'hameçonnage', ['Vérifier le vrai domaine (juste avant l\'extension).', 'Se méfier de l\'urgence et des pièces jointes inattendues.', 'Analyser les en-têtes : Return-Path, Received, SPF/DKIM.'], 'courrier']],
    malware: [['Analyse statique', ['Ne jamais exécuter un échantillon sur son poste.', 'Empreinte SHA-256, chaînes, en-tête PE, entropie.', 'Une règle YARA décrit ce qui caractérise une famille.'], 'malware'], ['Rétro-ingénierie', ['Les octets magiques révèlent le vrai type d\'un fichier (MZ, PK, %PDF).', 'Un programme « packé » cache son code : entropie proche de 8.', 'Les imports trahissent les capacités (réseau, injection, chiffrement).'], 'retro']],
    devsecops: [['Sécuriser la chaîne', ['Aucun secret dans le code : coffre à secrets.', 'Scanner les dépendances (CVE) à chaque build.', 'Signer et vérifier les artefacts.'], 'devsecops'], ['Le cloud sans fuite', ['Moindre privilège : jamais Action:* sur Resource:*.', 'Aucun bucket de données en public, chiffrement activé.', 'Journalisation multi-région protégée contre l\'effacement.'], 'cloudlab']],
  };

  function directeur() {
    const R = [], N = niveaux(), faible = Object.entries(N).sort((a, b) => a[1].score - b[1].score)[0];
    if (faible) R.push(['📚', `Renforcer ${faible[1].nom} (niveau ${faible[1].score}/100) : suis le cours dédié et fais l'examen ciblé.`, 'bureau-atlas']);
    (H.maintenance?.MACHINES || []).filter(m => { const u = H.maintenance.usure(m[0]); return u >= 75 && u < 100; }).forEach(m => R.push(['🔧', `Maintenance préventive conseillée : ${m[2]} (${H.maintenance.usure(m[0])} %).`, 'maintenance']));
    (H.maintenance?.pannes() || []).forEach(m => R.push(['🔴', `Réparer d'urgence : ${m[2]}.`, 'maintenance']));
    if (!H.bunker?.ouvert()) R.push(['🔐', 'Le bunker n\'est pas encore ouvert : sa salle de crise contient le plan de réponse à incident.', 'bunker']);
    if (!H.secret?.ouvert()) R.push(['🕶️', 'Termine 2 missions pour ouvrir le sous-sol secret et ses défis avancés.', 'missions']);
    const nonVues = Object.keys(H.rooms || {}).filter(id => !(H.journal?.data?.stats?.visited || []).includes(id));
    if (nonVues.length) R.push(['🚪', `${nonVues.length} salle(s) d'outils jamais visitée(s), par exemple : ${H.rooms[nonVues[0]].name}.`, nonVues[0]]);
    if (!lire('h51-dfir').rep || Object.keys(lire('h51-dfir').rep || {}).length < 6) R.push(['🔬', 'L\'enquête DFIR Valdorne n\'est pas bouclée : le rapport final t\'attend.', 'dfir']);
    if ((H.quai?.waiting() || 0) > 5) R.push(['📦', 'Le quai déborde : renforcer la distribution des colis.', 'quai']);
    return R;
  }
  function equipes() {
    // tâches ouvertes du hangar, confiées par Atlas à l'employé le plus compétent présent
    const T = [];
    const p = H.soussol?.active(); if (p) T.push(['Rétablir le sous-sol (' + (H.soussol.PANNES?.[p.lieu] || p.lieu) + ')', 'karim', p.lieu]);
    if (H.securite?.alerte?.()) T.push(['Enquêter sur l\'intrusion en cours', 'ines', 'securite']);
    (H.maintenance?.pannes() || []).forEach(m => T.push(['Réparer : ' + m[2], 'karim', 'maintenance']));
    (H.electricite?.disjonctes() || []).forEach(c => T.push(['Réarmer le circuit ' + c, 'karim', 'electricite']));
    if (H.quai?.waiting()) T.push([`Distribuer ${H.quai.waiting()} colis`, 'tom', 'quai']);
    if (H.pneumatique?.dispo()) T.push(['Décoder les capsules du pneumatique', 'margot', 'pneumatique']);
    T.push(['Surveiller les flux de menaces du jour', 'ines', 'threatintel'], ['Vérifier les VLAN de la baie de brassage', 'lea', 'brassage'], ['Relire les règles YARA du labo malware', 'sofia', 'malware'], ['Auditer les droits du compte cloud', 'yanis', 'cloudlab'], ['Préparer le point de crise hebdomadaire', 'agnes', 'commandement']);
    return T.map(([t, qui, l]) => { const E = H.employes?.trouver(qui), dispo = E && H.employes.lieu(E); const rempl = !dispo ? (H.employes?.EMP || []).find(e => H.employes.lieu(e) && e[0] !== qui) : null; return [t, dispo ? E : rempl || E, l, !dispo && rempl]; });
  }

  function rapportHTML() {
    const N = niveaux(), m = H.atlasCerveau?.memoire() || { missions: [], erreurs: [], reussites: [] }, g = H.equipe?.grade() || {}, d = H.journal?.data || { badges: {}, stats: {} };
    let pseudo = ''; try { pseudo = localStorage.getItem('h51-pseudo') || ''; } catch {}
    const dfir = lire('h51-dfir').rep || {}, cl = lire('h51-cloudlab'), ad = lire('h51-adlab'), pc = lire('h51-pcaplab').rep || {}, ex = load().examens;
    const ligne = (a, b) => `<tr><td>${a}</td><td>${b}</td></tr>`;
    return `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><title>Rapport d'activité — Hangar 51</title><style>
      body{font:12pt/1.5 Georgia,serif;color:#1d1f22;max-width:780px;margin:30px auto;padding:0 20px}h1{font:700 22pt system-ui,sans-serif;margin:0}h2{font:700 14pt system-ui,sans-serif;border-bottom:2px solid #c9a227;padding-bottom:4px;margin-top:26px}
      .tete{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:4px solid #1d1f22;padding-bottom:10px}.tete small{font:10pt system-ui;color:#555}table{width:100%;border-collapse:collapse;margin:8px 0}td,th{border-bottom:1px solid #ddd;padding:5px 8px;text-align:left;font-size:11pt}
      .barre{height:8px;background:#eee;border-radius:4px}.barre i{display:block;height:100%;background:#4f7fe0;border-radius:4px}.pied{margin-top:30px;font:9pt system-ui;color:#777;border-top:1px solid #ddd;padding-top:8px}
      @media print{body{margin:0}}</style></head><body>
      <div class="tete"><div><small>HANGAR 51 · RAPPORT D'ACTIVITÉ</small><h1>${pseudo ? pseudo.replace(/[<>&]/g, '') : 'Agent du hangar'}</h1><small>Grade : ${g.nom || '?'} · ${g.xp || 0} points d'expérience</small></div><small>Rédigé par Atlas<br>${new Date().toLocaleString('fr-FR')}</small></div>
      <h2>1. Synthèse</h2><table>${ligne('Salles d\'outils visitées', `${(d.stats.visited || []).length} / ${Object.keys(H.rooms || {}).length}`)}${ligne('Succès débloqués', `${Object.keys(d.badges).length} / ${H.journal?.BADGES?.length || 0}`)}${ligne('Missions terminées', m.missions.length ? m.missions.join(', ') : 'aucune')}${ligne('Examens d\'Atlas', ex.length ? `${ex.length} passé(s), meilleur score ${Math.max(...ex.map(e => e.note))}/${ex[0].sur}` : 'aucun')}</table>
      <h2>2. Compétences par domaine</h2><table><tr><th>Domaine</th><th style="width:45%">Niveau</th><th>Score</th></tr>${Object.values(N).map(n => `<tr><td>${n.nom.replace(/^\S+\s/, '')}</td><td><div class="barre"><i style="width:${n.score}%"></i></div></td><td>${n.score}/100</td></tr>`).join('')}</table>
      <h2>3. Investigations</h2><table>${ligne('Enquête DFIR Valdorne', `${Object.keys(dfir).length}/6 conclusions${dfir.vecteur ? ` · vecteur : ${dfir.vecteur}` : ''}${dfir.exfil ? ` · exfiltration vers ${dfir.exfil}` : ''}`)}${ligne('Audit cloud Nimbus', cl.valide ? 'audit validé' : 'non réalisé')}${ligne('Enquête CloudTrail', `${Object.keys(cl.rep || {}).length}/6 réponses`)}${ligne('Audit Active Directory', ad.valide ? 'audit validé' : 'non réalisé')}${ligne('Labo PCAP', `${Object.keys(pc).length}/9 réponses`)}</table>
      <h2>4. Points d'attention</h2>${m.erreurs.length ? `<ul>${m.erreurs.slice(0, 6).map(e => `<li>${e.text.replace(/[<>&]/g, '')}</li>`).join('')}</ul>` : '<p>Aucune erreur notable enregistrée.</p>'}
      <h2>5. Recommandations d'Atlas</h2><ul>${directeur().slice(0, 6).map(([, t]) => `<li>${t}</li>`).join('')}</ul>
      <p class="pied">Document généré dans le navigateur par Atlas, l'assistant du Hangar 51. Toutes les entreprises et tous les incidents cités sont fictifs.</p></body></html>`;
  }
  function imprimer() {
    const f = document.createElement('iframe'); f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0'; document.body.appendChild(f);
    f.contentDocument.open(); f.contentDocument.write(rapportHTML()); f.contentDocument.close();
    setTimeout(() => { try { f.contentWindow.focus(); f.contentWindow.print(); } catch {} setTimeout(() => f.remove(), 2000); }, 300);
    H.journal?.log('atlas', 'Rapport d\'activité PDF généré par Atlas'); H.journal?.earn('rapport-atlas');
  }

  // examen personnalisé : 8 questions, surtout sur les 2 domaines les plus faibles
  let examen = null;
  function creerExamen() {
    const N = niveaux(), faibles = Object.entries(N).sort((a, b) => a[1].score - b[1].score).slice(0, 2).map(([k]) => k), themes = faibles.flatMap(k => DOM[k][2]), Q = H.quiz?.Q || [];
    const idx = Q.map((_, i) => i).sort(() => Math.random() - .5);
    const cibles = idx.filter(i => themes.includes(Q[i][4])).slice(0, 5), autres = idx.filter(i => !cibles.includes(i)).slice(0, 8 - cibles.length);
    examen = { q: [...cibles, ...autres].sort(() => Math.random() - .5).map(i => ({ i, ordre: [0, 1, 2, 3].sort(() => Math.random() - .5), r: null })), faibles, k: 0 };
  }

  let ong = 'rapport', domCours = null;
  const ONG = [['rapport', '📊 Rapport'], ['cours', '🎓 Cours'], ['examen', '📝 Examen'], ['equipes', '👥 Équipes'], ['labo', '🧪 Labo expérimental'], ['directeur', '🗝️ Recommandations']];
  H.view('bureau-atlas', {
    title: 'Le bureau d\'Atlas', icon: 'bureau-atlas', sub: 'Rapports, cours, examens et recommandations',
    render(v) {
      const draw = () => {
        const N = niveaux(), tri = Object.entries(N).sort((a, b) => b[1].score - a[1].score), m = H.atlasCerveau?.memoire() || { missions: [], erreurs: [], reussites: [] }, s = load(), h = H.atlasCerveau?.humeur() || 'calme', persona = typeof Atlas !== 'undefined' ? Atlas.PERSONAS?.[Atlas.persona()] : null;
        let corps = '';
        if (ong === 'rapport') corps = `<div class="grid2"><div class="card"><h3>📈 Tes compétences par domaine</h3><p class="hint">Calculé à partir de ton journal : salles visitées, actions réalisées et réponses au quiz.</p>${tri.map(([k, n]) => `<div class="ba-dom"><span>${n.nom}</span><div class="meter"><i style="width:${n.score}%;background:${n.score >= 60 ? '#6fcf7f' : n.score >= 30 ? '#f2c230' : '#eb5757'}"></i></div><b>${n.score}</b></div>`).join('')}</div>
          <div class="card"><h3>💪 Points forts</h3>${tri[0][1].score === 0 ? '<p class="hint">Pas encore assez d\'activité pour juger. Visite quelques salles et réponds au quiz : je mettrai ce tableau à jour.</p>' : ''}<ul class="ax-list">${tri.filter(([, n]) => n.score > 0).slice(0, 3).map(([, n]) => `<li><b>${n.nom}</b> : ${n.visites} lieu(x) visité(s), ${n.actions} action(s)${n.tot ? `, ${n.bons}/${n.tot} au quiz` : ''}.</li>`).join('')}</ul><h3>🎯 À travailler</h3><ul class="ax-list">${tri.slice(-3).reverse().map(([k, n]) => `<li><b>${n.nom}</b> : ${n.score}/100. <button class="btn" data-cours="${k}">Suivre le cours</button></li>`).join('')}</ul></div></div>
          <div class="grid2"><div class="card"><h3>🧠 La mémoire d'Atlas</h3><p><b>Missions terminées :</b> ${m.missions.length ? m.missions.map(H.esc).join(', ') : 'aucune pour l\'instant'}.</p><h4>Erreurs dont je me souviens</h4>${m.erreurs.length ? `<ul class="cm-fil">${m.erreurs.slice(0, 6).map(e => `<li><small>${new Date(e.t).toLocaleDateString('fr-FR')}</small> ${H.esc(e.text)}</li>`).join('')}</ul>` : '<p class="hint">Aucune erreur enregistrée. Impressionnant… ou tu n\'as pas encore beaucoup essayé.</p>'}</div>
          <div class="card"><h3>📄 Rapport professionnel</h3><p>Un compte rendu complet de tes investigations (DFIR, cloud, Active Directory, PCAP), de tes compétences et des recommandations d'Atlas, mis en page pour l'impression.</p><button class="btn primary" id="ba-pdf">🖨️ Générer le rapport PDF</button><p class="hint">Dans la fenêtre d'impression, choisis « Enregistrer au format PDF ».</p></div></div>`;
        else if (ong === 'cours') { const k = domCours || tri[tri.length - 1][0], n = N[k], niv = n.score < 50 ? 0 : 1, [titre, pts, salle] = COURS[k][niv];
          corps = `<div class="bq-onglets">${Object.entries(DOM).map(([d, [nm]]) => `<button class="btn ${d === k ? 'primary' : ''}" data-cours="${d}">${nm}</button>`).join('')}</div><div class="card ba-cours"><div class="stencil">${n.nom} · niveau ${niv ? 'confirmé' : 'débutant'} (ton score : ${n.score}/100)</div><h2>${titre}</h2><ol>${pts.map(p => `<li>${p}</li>`).join('')}</ol><div class="row" style="gap:8px;flex-wrap:wrap"><a class="btn primary" href="#${salle}">🛠️ Pratiquer : ${H.esc(H.rooms?.[salle]?.name || H.views?.[salle]?.title || salle)}</a><button class="btn" id="ba-lu">✔ J'ai compris ce cours</button><button class="btn" id="ba-q">◉ Poser une question à Atlas</button></div>${s.cours[k + niv] ? '<p class="hint">✔ Cours déjà suivi.</p>' : ''}</div>`;
          domCours = k; }
        else if (ong === 'examen') {
          if (!examen) corps = `<div class="card"><h3>📝 Examen personnalisé</h3><p>Atlas prépare 8 questions, dont la majorité sur tes deux domaines les plus faibles : <b>${tri.slice(-2).map(([, n]) => n.nom).join('</b> et <b>')}</b>. Réussite à partir de 6/8.</p><button class="btn primary" id="ba-ex">Commencer l'examen</button>${s.examens.length ? `<h4>Historique</h4><ul class="cm-fil">${s.examens.slice(0, 8).map(e => `<li><small>${new Date(e.t).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</small> ${e.note}/${e.sur} ${e.note >= 6 ? '✅' : '❌'}</li>`).join('')}</ul>` : ''}</div>`;
          else if (examen.k >= examen.q.length) { const note = examen.q.filter(x => x.r === H.quiz.Q[x.i][2]).length; corps = `<div class="card"><h3>${note >= 6 ? '🏆 Examen réussi' : '📚 Examen à repasser'} : ${note}/8</h3>${examen.q.map((x, n) => { const q = H.quiz.Q[x.i]; return `<div class="pl-q ${x.r === q[2] ? 'ok' : ''}"><b>${n + 1}. ${H.esc(q[0])}</b><p class="hint" style="margin:2px 0">${x.r === q[2] ? '✔' : '✘ Bonne réponse : ' + H.esc(q[1][q[2]]) + '.'} ${H.esc(q[3])}</p></div>`; }).join('')}<button class="btn primary" id="ba-fin">Terminer</button></div>`; }
          else { const x = examen.q[examen.k], q = H.quiz.Q[x.i]; corps = `<div class="card qz"><div class="qz-tete"><span class="tag">${q[4]}</span><span class="stencil">Question ${examen.k + 1}/8</span></div><h3>${H.esc(q[0])}</h3><div class="qz-choix">${x.ordre.map((o, p) => `<button class="qz-c" data-rep="${o}"><b>${'ABCD'[p]}</b> ${H.esc(q[1][o])}</button>`).join('')}</div></div>`; }
        }
        else if (ong === 'equipes') corps = `<div class="card"><h3>👥 Répartition des tâches par Atlas</h3><p class="hint">Atlas confie chaque tâche ouverte à l'employé le plus compétent. S'il est absent, il désigne un remplaçant présent.</p><table class="sc-tab"><tr><th>Tâche</th><th>Assignée à</th><th></th></tr>${equipes().map(([t, e, l, remp]) => `<tr><td>${H.esc(t)}</td><td>${e ? `${H.employes.avatar(e, 24)} ${e[1]} <small class="hint">${e[2]}${remp ? ' (remplaçant)' : ''}</small>` : '—'}</td><td><a href="#${l}">Voir →</a></td></tr>`).join('')}</table></div>`;
        else if (ong === 'labo') { const R = (H.journal?.data?.events || []).filter(e => e.type === 'résultat').slice(0, 10);
          corps = `<div class="card"><h3>🧪 Le laboratoire expérimental</h3><p>Ici, Atlas reprend les résultats que tu as épinglés dans les salles d'outils et te les explique.</p>${R.length ? `<ul class="cm-fil">${R.map((e, i) => `<li><small>${H.esc(e.room || '')}</small> ${H.esc(e.text.slice(0, 120))} <button class="btn" data-expl="${i}">◉ Expliquer</button></li>`).join('')}</ul>` : '<p class="hint">Aucun résultat pour l\'instant : lance un outil dans une salle, puis épingle le résultat dans ton journal.</p>'}</div>`; }
        else corps = `<div class="card"><h3>🗝️ Atlas, directeur du hangar</h3><p>Atlas supervise toutes les installations et propose des améliorations, de la plus urgente à la plus utile.</p><ul class="ba-reco">${directeur().map(([e, t, l]) => `<li><span>${e}</span><div>${H.esc(t)}</div><a class="btn" href="#${l}">Agir →</a></li>`).join('') || '<li>Tout est en ordre. Bravo !</li>'}</ul></div>
          <div class="card"><h3>⚙️ Réglages d'Atlas</h3><label class="rp-switch bq-filtre"><input type="checkbox" id="ba-av" ${H.atlasCerveau?.load().avatar ? 'checked' : ''}> Afficher l'avatar d'Atlas en bas de l'écran</label><p class="hint">Missions urgentes : ${H.atlasCerveau?.load().urg.faites || 0} réussie(s), ${H.atlasCerveau?.load().urg.ratees || 0} ratée(s). Atlas en lance une de temps en temps, sans prévenir.</p><button class="btn" id="ba-urg">🚨 Demander une mission urgente maintenant</button></div>`;

        v.innerHTML = `<div class="room-head"><div><div class="stencil">Quartier général</div><h1>Le bureau d'Atlas</h1><p>L'intelligence du hangar a son propre bureau. Atlas y analyse ton journal, prépare des cours et des examens adaptés à ton niveau, répartit le travail de l'équipe et propose des améliorations.</p></div><div class="ba-holo">${H.atlasCerveau?.tete(h, 110) || ''}<small>${H.atlasCerveau?.HUMEURS[h][1] || ''}${persona ? ' · ' + persona[1] + ' ' + persona[0] : ''}</small></div></div>
          <div class="bq-onglets">${ONG.map(([id, n]) => `<button class="btn ${ong === id ? 'primary' : ''}" data-ong="${id}">${n}</button>`).join('')}</div>${corps}`;
        H.$$('[data-ong]', v).forEach(b => b.onclick = () => { ong = b.dataset.ong; draw(); });
        H.$$('[data-cours]', v).forEach(b => b.onclick = () => { domCours = b.dataset.cours; ong = 'cours'; draw(); });
        H.$('#ba-pdf', v)?.addEventListener('click', imprimer);
        H.$('#ba-lu', v)?.addEventListener('click', () => { const s2 = load(), k = domCours, niv = N[k].score < 50 ? 0 : 1; s2.cours[k + niv] = Date.now(); save(s2); H.journal?.log('atlas', `Cours d'Atlas suivi : ${COURS[k][niv][0]}`); H.journal?.earn('eleve-atlas'); H.toast?.('🎓 Cours validé. Atlas s\'en souviendra.'); draw(); });
        H.$('#ba-q', v)?.addEventListener('click', () => { const k = domCours, niv = N[k].score < 50 ? 0 : 1; Atlas.ask(`Explique-moi plus en détail : ${COURS[k][niv][0]}`); });
        H.$('#ba-ex', v)?.addEventListener('click', () => { creerExamen(); draw(); });
        H.$$('[data-rep]', v).forEach(b => b.onclick = () => { examen.q[examen.k].r = +b.dataset.rep; examen.k++; if (examen.k >= examen.q.length) { const note = examen.q.filter(x => x.r === H.quiz.Q[x.i][2]).length, s2 = load(); s2.examens.unshift({ t: Date.now(), note, sur: 8, faibles: examen.faibles }); save(s2); H.journal?.log('atlas', `Examen d'Atlas : ${note}/8`); if (note >= 6) H.journal?.earn('diplome-atlas'); } draw(); });
        H.$('#ba-fin', v)?.addEventListener('click', () => { examen = null; draw(); });
        H.$$('[data-expl]', v).forEach(b => b.onclick = () => { const e = (H.journal?.data?.events || []).filter(x => x.type === 'résultat')[+b.dataset.expl]; Atlas.ask(`Explique ce résultat obtenu dans ${e.room} : ${e.text}`); });
        H.$('#ba-av', v)?.addEventListener('change', e => { const s2 = H.atlasCerveau.load(); s2.avatar = e.target.checked; H.atlasCerveau.save(s2); e.target.checked ? H.atlasCerveau.monter() : H.atlasCerveau.demonter(); });
        H.$('#ba-urg', v)?.addEventListener('click', () => { if (!H.atlasCerveau.urgenceForcee()) H.toast?.('◉ Atlas : tout est calme, aucune mission urgente possible pour l\'instant.'); });
      };
      draw();
    },
  });
  H.bureauAtlas = { niveaux, directeur, rapportHTML, DOM };
})();
