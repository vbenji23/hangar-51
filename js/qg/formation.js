// Installations de formation : amphithéâtre, examen, formation des analystes, simulation d'entreprise, certification,
// formation réseau, laboratoire Linux, apprentissage du code, conférences, évaluation des compétences.
(() => {
  const { lire, ecrire, hash, jour, bulle, decisions, esc } = H.kit;
  const C = '#a77bf0', tete = H.kit.tete('Installations de formation', '🎓', C), K$ = H.kit.caisse('h51-formation-gains');
  H.formation = { gains: K$.total };
  const log = t => H.journal?.log('formation', t), earn = b => H.journal?.earn(b);
  const ici = id => location.hash.slice(1) === id;
  const fr = x => String(x).replace('.', ',');
  const allerA = v => H.$$('[data-go]', v).forEach(b => b.onclick = () => { location.hash = b.dataset.go; });
  const melange = (L, seed) => [...L].map(x => [hash(seed + JSON.stringify(x)), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);

  /* ======================= 51. AMPHITHÉÂTRE ======================= */
  const COURS = [
    ['osi', '🧱 Le modèle OSI en 5 diapos', [['Pourquoi des couches ?', 'Pour envoyer un message sur un réseau, beaucoup de choses doivent marcher ensemble. Le modèle OSI découpe ce travail en 7 couches : chacune rend un service à celle du dessus et ne s\'occupe que de son propre problème.'], ['En bas : le physique', 'Couche 1 : les bits sur un câble, une fibre ou une onde radio. Couche 2 (liaison) : les trames entre deux machines voisines, avec les adresses MAC. C\'est le domaine des commutateurs (switchs).'], ['Au milieu : réseau et transport', 'Couche 3 : l\'adresse IP et le routage d\'un réseau à l\'autre. Couche 4 : TCP (fiable, avec accusés de réception) ou UDP (rapide, sans garantie), et les numéros de ports.'], ['En haut : les applications', 'Couches 5 à 7 : session, présentation (encodage, chiffrement TLS) et application : HTTP, DNS, SMTP… Dans la pratique, on les regroupe souvent en une seule couche « application » (modèle TCP/IP).'], ['Et la sécurité ?', 'Chaque couche a ses attaques : écoute du câble (1), usurpation ARP (2), usurpation d\'IP (3), inondation SYN (4), injection SQL (7). Un pare-feu classique filtre en 3-4, un WAF en 7.']], ['À quelle couche travaille un routeur ?', ['Couche 2', 'Couche 3', 'Couche 7'], 1]],
    ['crypto', '🔐 Chiffrement : symétrique ou asymétrique', [['Le problème', 'On veut que seul le destinataire puisse lire un message, même s\'il est intercepté. Le chiffrement transforme le message en charabia, que seule une clé permet de retrouver.'], ['Symétrique', 'Une seule clé, partagée, sert à chiffrer et déchiffrer (AES). C\'est très rapide. Problème : comment transmettre la clé au destinataire sans qu\'on la vole ?'], ['Asymétrique', 'Deux clés liées : une publique, que tout le monde peut connaître, et une privée, gardée secrète (RSA, courbes elliptiques). Ce qui est chiffré avec la publique ne s\'ouvre qu\'avec la privée.'], ['Le meilleur des deux', 'En pratique (HTTPS), on utilise l\'asymétrique pour se mettre d\'accord sur une clé, puis le symétrique pour tout le reste, parce qu\'il est bien plus rapide.'], ['Et la signature ?', 'À l\'envers : on signe avec sa clé privée, tout le monde vérifie avec la clé publique. Ça prouve l\'auteur et que le message n\'a pas été modifié. Attention : un hachage n\'est pas un chiffrement, il ne se « déchiffre » pas.']], ['Dans HTTPS, à quoi sert surtout la cryptographie asymétrique ?', ['À chiffrer toute la page', 'À établir une clé de session', 'À compresser les données'], 1]],
    ['aaa', '🪪 Identifier, authentifier, autoriser', [['Trois questions différentes', 'Qui dis-tu être ? (identification) Le prouves-tu ? (authentification) Qu\'as-tu le droit de faire ? (autorisation). On y ajoute la traçabilité : qui a fait quoi, et quand.'], ['Les facteurs', 'Quelque chose que je sais (mot de passe), que je possède (téléphone, clé de sécurité), que je suis (empreinte). Le MFA combine au moins deux catégories différentes.'], ['Tous les MFA ne se valent pas', 'Le code par SMS vaut mieux que rien, mais se détourne (SIM swap). Les clés FIDO2 et les passkeys résistent au phishing, car elles vérifient le site.'], ['Autoriser', 'Le moindre privilège : chacun n\'a que les droits nécessaires à son travail. Les rôles (RBAC) évitent de gérer les droits personne par personne.'], ['Tracer', 'Des journaux horodatés, protégés et relus : sans eux, impossible de reconstituer une attaque ou de prouver ce qui s\'est passé.']], ['Un mot de passe et un code PIN, est-ce du MFA ?', ['Oui, ce sont deux secrets', 'Non, ce sont deux facteurs de la même catégorie', 'Oui, si le PIN fait 6 chiffres'], 1]],
    ['killchain', '🎯 La chaîne d\'une attaque', [['Une attaque est un processus', 'Une intrusion n\'est pas un instant : c\'est une suite d\'étapes. Les casser une par une est l\'idée de la « kill chain » de Lockheed Martin et du référentiel MITRE ATT&CK.'], ['Avant l\'entrée', 'Reconnaissance (repérer les cibles et leurs failles), préparation de l\'arme (document piégé…), livraison (mail, clé USB, site web).'], ['L\'entrée', 'Exploitation de la faille, puis installation d\'un accès durable (persistance) et connexion à un serveur de commande (C2).'], ['Après l\'entrée', 'Déplacement dans le réseau, élévation de privilèges, puis l\'objectif : vol de données, chiffrement par rançongiciel, sabotage.'], ['Côté défense', 'Plus on coupe tôt, moins ça coûte. Chaque étape laisse des traces : c\'est là que travaillent les analystes du SOC et les règles de détection.']], ['Une règle qui détecte un serveur C2 agit à quelle étape ?', ['Reconnaissance', 'Commande et contrôle', 'Livraison'], 1]]];
  H.view('amphitheatre', {
    title: 'Amphithéâtre cyber', icon: 'amphitheatre', sub: 'Cours magistraux en diapositives', zone: 'Formation',
    render(v) {
      const K = 'h51-amphi';
      let cur = null, d = 0;
      const draw = msg => {
        const s = lire(K, { faits: {} });
        if (!cur) v.innerHTML = tete('amphitheatre', '🎓 Amphithéâtre cyber', 'Les cours magistraux du hangar : quelques diapositives, l\'essentiel à retenir, et une question de contrôle à la fin. Idéal avant de passer l\'examen technique.') + bulle(msg) +
          `<div class="fo-cours">${COURS.map(([id, t, D]) => `<button class="card fo-c ${s.faits[id] ? 'ok' : ''}" data-c="${id}"><b>${t}</b><span>${D.length} diapositives ${s.faits[id] ? '· ✅ validé' : ''}</span></button>`).join('')}</div><p class="hint">Cours validés : ${Object.keys(s.faits).length} / ${COURS.length}</p>`;
        else { const [id, t, D, Q] = COURS.find(x => x[0] === cur), fin = d >= D.length;
          v.innerHTML = tete('amphitheatre', '🎓 Amphithéâtre cyber', t) + bulle(msg) +
            `<div class="card fo-diapo"><div class="fo-ecran">${fin ? `<h2>❓ Question de contrôle</h2><p>${Q[0]}</p><div class="cf-ch">${Q[1].map((c, j) => `<button class="btn" data-r="${j}">${c}</button>`).join('')}</div>` : `<small>${d + 1} / ${D.length}</small><h2>${D[d][0]}</h2><p>${D[d][1]}</p>`}</div>
              <div class="row" style="gap:6px;justify-content:space-between;flex-wrap:wrap"><button class="btn" id="am-q">⬅ Tous les cours</button><span><button class="btn" id="am-p" ${d === 0 ? 'disabled' : ''}>◀</button> <button class="btn primary" id="am-n" ${fin ? 'disabled' : ''}>▶</button></span></div><div class="fo-points">${D.map((_, i) => `<i class="${i <= d ? 'on' : ''}"></i>`).join('')}<i class="${fin ? 'on' : ''}">?</i></div></div>`;
          H.$$('[data-r]', v).forEach(b => b.onclick = () => { if (+b.dataset.r !== Q[2]) return draw(['faute', '✘ Pas tout à fait : revois les diapositives.']); const s2 = lire(K, { faits: {} }); s2.faits[id] = 1; ecrire(K, s2); K$.gagner('cours-' + id, 4); log(`Amphithéâtre : cours « ${t} » validé`); if (Object.keys(s2.faits).length === COURS.length) earn('auditeur-libre'); cur = null; draw(['ok', `✔ Cours « ${t} » validé.`]); });
          H.$('#am-q', v).onclick = () => { cur = null; draw(); }; H.$('#am-p', v).onclick = () => { d = Math.max(0, d - 1); draw(); }; H.$('#am-n', v).onclick = () => { d++; draw(); };
          return; }
        H.$$('[data-c]', v).forEach(b => b.onclick = () => { cur = b.dataset.c; d = 0; draw(); });
      };
      draw();
    },
  });

  /* ======================= 52. SALLE D'EXAMEN ======================= */
  H.view('examen', {
    title: 'Salle d\'examen technique', icon: 'examen', sub: '10 questions, 10 minutes, une note sur 20', zone: 'Formation',
    render(v) {
      const K = 'h51-examen', Q = H.quiz?.Q || [];
      let ex = null, tic = null;
      const mm = t => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
      const finir = () => { clearInterval(tic); const note = ex.rep.reduce((a, r, i) => a + (r === Q[ex.ids[i]][2] ? 2 : 0), 0), s = lire(K, { hist: [] }); s.hist.unshift({ d: new Date().toLocaleString('fr-FR'), note, t: Math.round((Date.now() - ex.debut) / 1000) }); s.hist = s.hist.slice(0, 10); ecrire(K, s); ex.fini = note; if (note >= 14) { earn('examen-reussi'); K$.gagner('exam-' + jour(), 8); } if (note === 20) earn('major'); log(`Examen technique : ${note}/20`); draw(); };
      const draw = msg => {
        const s = lire(K, { hist: [] });
        let corps;
        if (!ex) corps = `<p>Dix questions tirées au hasard dans la banque du quiz (${Q.length} questions), dix minutes, aucune aide. Chaque bonne réponse vaut 2 points. Mention à partir de 14/20.</p><button class="btn primary" id="ex-go">📝 Commencer l'examen</button>
            <h3>📋 Mes dernières copies</h3><table class="sc-tab"><tr><th>Date</th><th>Note</th><th>Durée</th></tr>${s.hist.map(h => `<tr><td>${h.d}</td><td><b>${h.note}/20</b></td><td>${mm(h.t)}</td></tr>`).join('') || '<tr><td colspan="3" class="hint">Aucune copie.</td></tr>'}</table>`;
        else if (ex.fini != null) { const n = ex.fini, mention = n === 20 ? 'Félicitations du jury 🏆' : n >= 16 ? 'Très bien' : n >= 14 ? 'Bien' : n >= 10 ? 'Passable' : 'Ajourné'; corps = `<div class="fo-note"><b>${n}/20</b><span>${mention}</span></div>${ex.ids.map((qi, i) => { const q = Q[qi], ok = ex.rep[i] === q[2]; return `<div class="lb-q ${ok ? 'bon' : 'faux'}"><b>${i + 1}. ${q[0]}</b><small>${ok ? '✔' : '✘'} Réponse : ${q[1][q[2]]}${ex.rep[i] != null && !ok ? ` (toi : ${q[1][ex.rep[i]]})` : ex.rep[i] == null ? ' (sans réponse)' : ''}</small><small class="hint">${q[3]}</small></div>`; }).join('')}<button class="btn primary" id="ex-new">🔁 Nouvelle copie</button>`; }
        else { const q = Q[ex.ids[ex.i]]; corps = `<div class="row" style="justify-content:space-between"><b>Question ${ex.i + 1} / 10</b><b class="jx-chrono" id="ex-ch">⏱️ ${mm(Math.max(0, 600 - Math.floor((Date.now() - ex.debut) / 1000)))}</b></div><div class="fo-points">${ex.ids.map((_, i) => `<i class="${ex.rep[i] != null ? 'on' : ''}">${i + 1}</i>`).join('')}</div><h3>${q[0]}</h3><div class="cf-ch">${q[1].map((c, j) => `<button class="btn ${ex.rep[ex.i] === j ? 'primary' : ''}" data-r="${j}">${c}</button>`).join('')}</div>
            <div class="row" style="gap:6px;justify-content:space-between;margin-top:10px"><button class="btn" id="ex-p" ${ex.i === 0 ? 'disabled' : ''}>◀ Précédente</button>${ex.i < 9 ? '<button class="btn" id="ex-n">Suivante ▶</button>' : ''}<button class="btn primary" id="ex-f">📤 Rendre la copie</button></div>`; }
        v.innerHTML = tete('examen', '📝 Salle d\'examen technique', 'Une salle silencieuse, des tables espacées, une horloge au mur. Ici, on vérifie ce qu\'on a vraiment retenu.') + bulle(msg) + `<div class="card">${corps}</div>`;
        const g = H.$('#ex-go', v) || H.$('#ex-new', v); if (g) g.onclick = () => { ex = { ids: melange(Q.map((_, i) => i), 'ex' + Date.now()).slice(0, 10), rep: Array(10).fill(null), i: 0, debut: Date.now() }; draw(); clearInterval(tic); tic = setInterval(() => { if (!ici('examen') || !ex || ex.fini != null) return clearInterval(tic); const r = 600 - Math.floor((Date.now() - ex.debut) / 1000), c = H.$('#ex-ch', v); if (c) c.textContent = '⏱️ ' + mm(Math.max(0, r)); if (r <= 0) finir(); }, 1000); };
        H.$$('[data-r]', v).forEach(b => b.onclick = () => { ex.rep[ex.i] = +b.dataset.r; if (ex.i < 9) ex.i++; draw(); });
        const p = H.$('#ex-p', v); if (p) p.onclick = () => { ex.i--; draw(); }; const n = H.$('#ex-n', v); if (n) n.onclick = () => { ex.i++; draw(); }; const f = H.$('#ex-f', v); if (f) f.onclick = finir;
      };
      draw();
    },
  });

  /* ======================= 53. FORMATION DES ANALYSTES ======================= */
  const ALERTES = [['a1', 'EDR · poste COMPTA-03', 'powershell.exe -enc JABjAD0A… lancé par EXCEL.EXE, puis connexion vers 45.142.x.x:8080', 'vp', 'Macro Excel qui lance un PowerShell encodé puis contacte une IP inconnue : vrai positif, on isole le poste.'],
    ['a2', 'SIEM · 52 échecs de connexion', 'Compte « scanner-vuln » depuis 10.0.5.20, toutes les nuits à 2 h, sur 52 serveurs', 'fp', 'C\'est le scanner de vulnérabilités planifié : faux positif, on ajoute une exception documentée.'],
    ['a3', 'Proxy · téléchargement', 'margot télécharge « facture_1209.pdf.exe » depuis un lien reçu par mail', 'vp', 'Double extension .pdf.exe : vrai positif, on bloque le fichier et on prévient l\'utilisatrice.'],
    ['a4', 'SIEM · connexion inhabituelle', 'Connexion VPN de hugo depuis l\'Espagne à 14 h ; il est en déplacement d\'après son agenda partagé', 'info', 'Plausible mais à confirmer : on demande à Hugo par un autre canal avant de clôturer.'],
    ['a5', 'IDS · scan de ports', '10.0.1.77 (poste de Tom, stagiaire) scanne tout le sous-réseau des serveurs', 'info', 'Peut-être un exercice demandé, peut-être une machine compromise : on vérifie auprès de son tuteur, sans clôturer à l\'aveugle.'],
    ['a6', 'Antivirus · détection', '« EICAR-Test-File » trouvé sur le poste de l\'équipe sécurité', 'fp', 'Le fichier EICAR est un faux virus standard qui sert à tester les antivirus : faux positif attendu.']];
  H.view('formation-analystes', {
    title: 'Centre de formation des analystes', icon: 'formation-analystes', sub: 'Trier les alertes comme un analyste SOC', zone: 'Formation',
    render(v) {
      const draw = msg => {
        const d = decisions(v, 'h51-form-analystes', ALERTES.map(([id, src, txt, b, ex]) => [id, `<b>🚨 ${src}</b><br><code class="fo-log">${esc(txt)}</code>`, b, ex]), [['vp', '🔴 Vrai positif'], ['fp', '🟢 Faux positif'], ['info', '🟡 Il faut plus d\'infos']], () => { earn('analyste-n1'); K$.gagner('analyste', 10); log('Formation des analystes : six alertes triées sans erreur'); });
        v.innerHTML = tete('formation-analystes', '🧑‍💻 Centre de formation des analystes', 'Le premier métier du SOC : le tri des alertes (analyste de niveau 1). Pour chaque alerte, trois réponses possibles : c\'est une vraie attaque, c\'est une fausse alerte, ou il manque une information pour trancher. Clôturer trop vite est l\'erreur la plus coûteuse.') + bulle(msg) +
          `<div class="card"><h3>📥 File d'alertes d'entraînement</h3>${d.html}</div><div class="card"><h3>🧠 La méthode</h3><ol><li>Quoi, où, qui, quand : lire l'alerte en entier.</li><li>Est-ce normal pour cet utilisateur et cette machine ?</li><li>Croiser avec une autre source (agenda, ticket, autre journal).</li><li>Décider, puis documenter pourquoi.</li></ol><button class="btn" data-go="soc">🖥️ Aller au vrai SOC</button></div>`;
        d.lier(draw); allerA(v);
      };
      draw();
    },
  });

  /* ======================= 54. SIMULATION D'ENTREPRISE ======================= */
  const MESURES = [['mfa', '🔑 MFA pour tous', 15], ['sauv', '💾 Sauvegardes hors ligne', 20], ['form', '🎓 Sensibilisation du personnel', 10], ['edr', '🛡️ EDR sur les postes', 25], ['patch', '🩹 Gestion des correctifs', 15], ['seg', '🧱 Segmentation réseau', 20], ['audit', '🔍 Audit annuel', 15]];
  const ATTAQUES = [['Phishing ciblé sur la comptabilité', ['form', 'mfa'], 60], ['Rançongiciel via une faille non corrigée', ['patch', 'edr', 'sauv'], 250], ['Vol de mots de passe réutilisés', ['mfa'], 80], ['Propagation d\'un ver dans tout le réseau', ['seg', 'edr'], 150], ['Faux virement (arnaque au président)', ['form'], 120], ['Serveur web oublié et vulnérable', ['audit', 'patch'], 90]];
  H.view('simulation-entreprise', {
    title: 'Salle de simulation d\'entreprise', icon: 'simulation-entreprise', sub: 'Jouer le RSSI d\'une PME pendant un an', zone: 'Formation',
    render(v) {
      const K = 'h51-simu-ent', BUDGET = 80;
      let res = null;
      const draw = msg => {
        const s = lire(K, { choix: {}, best: null }), cout = MESURES.filter(m => s.choix[m[0]]).reduce((a, m) => a + m[2], 0);
        v.innerHTML = tete('simulation-entreprise', '🏢 Salle de simulation d\'entreprise', 'Tu es le responsable de la sécurité (RSSI) de Valdorne, une PME de 80 salariés. Budget sécurité de l\'année : 80 k€. Choisis tes mesures, puis lance l\'année : quatre attaques vont arriver. Chaque attaque est arrêtée si au moins une des mesures qui la contrent est en place.') + bulle(msg) +
          `<div class="grid2"><div class="card"><h3>💼 Budget : ${cout} / ${BUDGET} k€</h3>${MESURES.map(([id, n, c]) => `<label class="rc-l"><input type="checkbox" data-m="${id}" ${s.choix[id] ? 'checked' : ''}> ${n} <b style="margin-left:auto">${c} k€</b></label>`).join('')}<div class="ia-j"><div><i style="width:${Math.min(100, cout / BUDGET * 100)}%;background:${cout > BUDGET ? '#eb5757' : C}"></i></div></div><button class="btn primary" id="se-go" ${cout > BUDGET ? 'disabled' : ''}>📅 Lancer l'année</button></div>
            <div class="card"><h3>📰 Bilan de l'année</h3>${res ? `${res.att.map(([n, , perte, ok]) => `<p>${ok ? '🛡️' : '💥'} <b>${n}</b> : ${ok ? 'arrêtée' : `réussie, ${perte} k€ de pertes`}</p>`).join('')}<div class="fo-note"><b>${res.pertes} k€</b><span>de pertes</span></div><p class="hint">Avec un budget limité, il faut choisir les mesures qui couvrent le plus d'attaques. La sensibilisation et le MFA coûtent peu et arrêtent beaucoup.</p>` : '<p class="hint">Lance l\'année pour voir le résultat.</p>'}${s.best != null ? `<p class="hint">Meilleure année : ${s.best} k€ de pertes.</p>` : ''}</div></div>`;
        H.$$('[data-m]', v).forEach(c => c.onchange = () => { const s2 = lire(K, { choix: {} }); s2.choix[c.dataset.m] = c.checked; ecrire(K, s2); draw(); });
        H.$('#se-go', v).onclick = () => { const s2 = lire(K, { choix: {}, best: null }), att = [...ATTAQUES].sort(() => Math.random() - .5).slice(0, 4).map(a => [...a, a[1].some(m => s2.choix[m])]), pertes = att.reduce((x, a) => x + (a[3] ? 0 : a[2]), 0); res = { att, pertes }; if (s2.best == null || pertes < s2.best) s2.best = pertes; ecrire(K, s2); if (pertes === 0) { earn('rssi'); K$.gagner('rssi', 10); } log(`Simulation d'entreprise : ${pertes} k€ de pertes`); draw(pertes === 0 ? ['ok', '✔ Année parfaite : aucune attaque n\'a réussi.'] : null); };
      };
      draw();
    },
  });

  /* ======================= 55. CENTRE DE CERTIFICATION ======================= */
  const CERTS = [['fond', 'H51 · Fondamentaux de la cybersécurité', [['Valider 3 cours à l\'amphithéâtre', () => Object.keys(lire('h51-amphi', { faits: {} }).faits).length >= 3], ['Obtenir au moins 14/20 à l\'examen', () => lire('h51-examen', { hist: [] }).hist.some(h => h.note >= 14)]]],
    ['analyste', 'H51 · Analyste SOC', [['Trier les alertes du centre de formation des analystes', () => !!H.journal?.data?.badges?.['analyste-n1']], ['Démasquer les processus malveillants (Memory Forensics)', () => !!H.journal?.data?.badges?.['memoire-vive']], ['Trier le courrier du centre de messagerie', () => !!H.journal?.data?.badges?.['dmarc']]]],
    ['reseau', 'H51 · Technicien réseau', [['Réussir 5 calculs de sous-réseaux', () => lire('h51-form-reseau', { ok: 0 }).ok >= 5], ['Acheminer un appel au centre de télécoms', () => !!H.journal?.data?.badges?.['standardiste']]]],
    ['linux', 'H51 · Utilisateur Linux', [['Trouver les 5 drapeaux du Terminal Challenge', () => lire('h51-termchal', { flags: [] }).flags.length >= 5], ['Réussir 5 exercices de droits au labo Linux', () => lire('h51-linux-pedago', { ok: 0 }).ok >= 5]]],
    ['dev', 'H51 · Développeur sécurité', [['Réussir 4 exercices au centre d\'apprentissage du code', () => Object.keys(lire('h51-code-appr', { ok: {} }).ok).length >= 4], ['Trouver les failles de Code Security', () => !!H.journal?.data?.badges?.['relecteur-code']]]]];
  H.view('certification', {
    title: 'Centre de certification', icon: 'certification', sub: 'Des certificats imprimables du hangar', zone: 'Formation',
    render(v) {
      const K = 'h51-certif';
      let voir = null;
      const draw = msg => {
        const s = lire(K, { nom: '', obtenus: {} });
        CERTS.forEach(([id, n, cr]) => { if (!s.obtenus[id] && cr.every(c => c[1]())) { s.obtenus[id] = new Date().toLocaleDateString('fr-FR'); ecrire(K, s); K$.gagner('cert-' + id, 10); log(`Certification obtenue : ${n}`); earn('certifie-h51'); } });
        if (Object.keys(s.obtenus).length === CERTS.length) earn('grand-diplome');
        const c = voir && CERTS.find(x => x[0] === voir);
        v.innerHTML = tete('certification', '📜 Centre de certification', 'Les certifications du hangar valident un parcours complet : il faut réussir des épreuves précises dans plusieurs salles. Une fois obtenue, la certification s\'imprime avec ton nom. (Elles sont fictives et propres au hangar ; pour les compétences par domaine, il y a aussi le centre « Compétences certifiées ».)') + bulle(msg) +
          `<label class="sx-l">Nom imprimé sur les certificats<input id="ce-nom" value="${esc(s.nom)}" placeholder="Ton nom"></label>
          <div class="fo-certs">${CERTS.map(([id, n, cr]) => `<div class="card ${s.obtenus[id] ? 'ok' : ''}"><b>${s.obtenus[id] ? '🏅' : '🔒'} ${n}</b><ul class="sq-defis">${cr.map(([t, f]) => `<li>${f() ? '✅' : '⬜'} ${t}</li>`).join('')}</ul>${s.obtenus[id] ? `<button class="btn primary" data-v="${id}">🖨️ Voir le certificat</button>` : ''}</div>`).join('')}</div>
          ${c ? `<div class="fo-diplome" id="ce-dip"><div class="fo-dip-in"><small>HANGAR 51 · CENTRE DE CERTIFICATION</small><h2>Certificat</h2><p>est décerné à</p><h1>${esc(s.nom || 'Agent du hangar')}</h1><p>pour la réussite du parcours</p><h3>${c[1]}</h3><p>le ${s.obtenus[c[0]]}</p><div class="fo-sceau">H51</div><small>N° H51-${c[0].toUpperCase()}-${hash(c[0] + s.obtenus[c[0]]) % 100000}</small></div></div><button class="btn" id="ce-print">🖨️ Imprimer</button>` : ''}`;
        H.$('#ce-nom', v).onchange = e => { const s2 = lire(K, { obtenus: {} }); s2.nom = e.target.value.trim(); ecrire(K, s2); draw(); };
        H.$$('[data-v]', v).forEach(b => b.onclick = () => { voir = b.dataset.v; draw(); setTimeout(() => H.$('#ce-dip', v)?.scrollIntoView({ behavior: 'smooth' }), 50); });
        const p = H.$('#ce-print', v); if (p) p.onclick = () => { document.body.classList.add('fo-impr'); window.print(); setTimeout(() => document.body.classList.remove('fo-impr'), 500); };
      };
      draw();
    },
  });

  /* ======================= 56. FORMATION RÉSEAU ======================= */
  const ipN = ip => ip.split('.').reduce((a, x) => a * 256 + +x, 0), nIp = n => [24, 16, 8, 0].map(k => Math.floor(n / 2 ** k) % 256).join('.');
  const PORTS = [[22, 'SSH'], [53, 'DNS'], [80, 'HTTP'], [443, 'HTTPS'], [3389, 'Bureau à distance (RDP)'], [25, 'SMTP'], [445, 'Partage Windows (SMB)'], [3306, 'MySQL']];
  H.view('formation-reseau', {
    title: 'Salle de formation réseau', icon: 'formation-reseau', sub: 'Sous-réseaux et ports', zone: 'Formation',
    render(v) {
      const K = 'h51-form-reseau';
      const nouveau = () => { const r = Math.random, cidr = [24, 25, 26, 27, 28, 22, 23][Math.floor(r() * 7)], ip = [[10, Math.floor(r() * 255)], [172, 16 + Math.floor(r() * 16)], [192, 168]][Math.floor(r() * 3)].concat([Math.floor(r() * 256), 1 + Math.floor(r() * 254)]).slice(0, 4).join('.'); return { ip, cidr }; };
      let ex = nouveau(), port = PORTS[Math.floor(Math.random() * PORTS.length)];
      const draw = msg => {
        const s = lire(K, { ok: 0, ports: 0 }), taille = 2 ** (32 - ex.cidr), net = Math.floor(ipN(ex.ip) / taille) * taille, masque = nIp(2 ** 32 - taille);
        v.innerHTML = tete('formation-reseau', '🌐 Salle de formation réseau', 'Le calcul de sous-réseaux, c\'est l\'exercice que tout technicien réseau doit savoir faire à la main. Le /24, /26… indique combien de bits de l\'adresse désignent le réseau ; les bits restants numérotent les machines.') + bulle(msg) +
          `<div class="grid2"><div class="card"><h3>🧮 Calcul de sous-réseau</h3><p class="fo-ip">${ex.ip}/${ex.cidr}</p>
              <label class="sx-l">Adresse du réseau<input id="fr-net" placeholder="ex. 192.168.1.0"></label><label class="sx-l">Adresse de diffusion (broadcast)<input id="fr-bc" placeholder="ex. 192.168.1.255"></label><label class="sx-l">Nombre de machines possibles<input id="fr-h" inputmode="numeric" placeholder="ex. 254"></label>
              <div class="row" style="gap:6px"><button class="btn primary" id="fr-go">Vérifier</button><button class="btn" id="fr-sol">💡 Solution</button><button class="btn" id="fr-new">🔁 Autre adresse</button></div><p class="hint">Réussis : ${s.ok}. Astuce : un /${ex.cidr} contient 2^(32−${ex.cidr}) = ${taille.toLocaleString('fr-FR')} adresses, dont 2 réservées (réseau et diffusion). Masque : ${masque}.</p></div>
            <div class="card"><h3>🔌 Quel service sur ce port ?</h3><p class="fo-ip">${port[0]}</p><div class="cf-ch">${melange(PORTS, 'p' + port[0] + s.ports).slice(0, 4).concat(melange(PORTS, 'p' + port[0] + s.ports).slice(0, 4).some(x => x[0] === port[0]) ? [] : [port]).sort((a, b) => a[0] - b[0]).map(([n, t]) => `<button class="btn" data-p="${n}">${t}</button>`).join('')}</div><p class="hint">Bonnes réponses : ${s.ports}</p></div></div>`;
        H.$('#fr-go', v).onclick = () => { const a = H.$('#fr-net', v).value.trim(), b = H.$('#fr-bc', v).value.trim(), h = +H.$('#fr-h', v).value.replace(/\s/g, ''), ok = a === nIp(net) && b === nIp(net + taille - 1) && h === taille - 2; if (!ok) return draw(['faute', `✘ Au moins une valeur est fausse. Réseau : bloc de ${taille} adresses qui contient l'IP.`]); const s2 = lire(K, { ok: 0 }); s2.ok++; ecrire(K, s2); if (s2.ok >= 5) earn('subnetting'); K$.gagner('sub-' + s2.ok, 2); log(`Formation réseau : ${ex.ip}/${ex.cidr} calculé`); ex = nouveau(); draw(['ok', '✔ Juste ! Une nouvelle adresse t\'attend.']); };
        H.$('#fr-sol', v).onclick = () => draw(['ok', `Réseau ${nIp(net)} · diffusion ${nIp(net + taille - 1)} · ${(taille - 2).toLocaleString('fr-FR')} machines (de ${nIp(net + 1)} à ${nIp(net + taille - 2)}).`]);
        H.$('#fr-new', v).onclick = () => { ex = nouveau(); draw(); };
        H.$$('[data-p]', v).forEach(b => b.onclick = () => { const bon = +b.dataset.p === port[0]; const s2 = lire(K, { ok: 0, ports: 0 }); if (bon) { s2.ports++; ecrire(K, s2); if (s2.ports >= 8) earn('ports-connus'); } const m = bon ? ['ok', `✔ ${port[0]} = ${port[1]}.`] : ['faute', `✘ Le port ${port[0]}, c'est ${port[1]}.`]; port = PORTS[Math.floor(Math.random() * PORTS.length)]; draw(m); });
      };
      draw();
    },
  });

  /* ======================= 57. LABORATOIRE LINUX ======================= */
  const DROITS = n => [...String(n)].map(d => ((+d & 4) ? 'r' : '-') + ((+d & 2) ? 'w' : '-') + ((+d & 1) ? 'x' : '-')).join('');
  const CAS_L = [['Un script que seul son propriétaire peut lire, modifier et exécuter', 700], ['Une page web lisible par tous, modifiable seulement par le propriétaire', 644], ['Une clé privée SSH', 600], ['Un programme que tout le monde peut lancer, mais que seul le propriétaire modifie', 755], ['Un dossier partagé par le groupe, fermé aux autres', 770], ['Un fichier en lecture seule pour tout le monde, y compris le propriétaire', 444]];
  const CMD = [['Afficher le dossier courant', 'pwd'], ['Lister les fichiers, cachés compris', 'ls -a'], ['Chercher un mot dans un fichier', 'grep'], ['Changer les droits d\'un fichier', 'chmod'], ['Changer le propriétaire d\'un fichier', 'chown'], ['Voir les processus en cours', 'ps aux'], ['Suivre un journal en direct', 'tail -f'], ['Exécuter une commande en administrateur', 'sudo']];
  H.view('linux-pedago', {
    title: 'Laboratoire pédagogique Linux', icon: 'linux-pedago', sub: 'Droits, chmod et commandes', zone: 'Formation',
    render(v) {
      const K = 'h51-linux-pedago';
      let cas = CAS_L[Math.floor(Math.random() * CAS_L.length)], bits = { u: [1, 1, 0], g: [1, 0, 0], o: [1, 0, 0] };
      const draw = msg => {
        const s = lire(K, { ok: 0, cmd: {} }), oct = ['u', 'g', 'o'].map(k => bits[k][0] * 4 + bits[k][1] * 2 + bits[k][2]).join('');
        v.innerHTML = tete('linux-pedago', '🐧 Laboratoire pédagogique Linux', 'Sous Linux, chaque fichier a trois séries de droits : pour son propriétaire (u), son groupe (g) et les autres (o). Lecture r = 4, écriture w = 2, exécution x = 1. On additionne : rwx = 7, r-x = 5, r-- = 4. D\'où chmod 755, 644, 600…') + bulle(msg) +
          `<div class="grid2"><div class="card"><h3>🔐 Le convertisseur de droits</h3><table class="sc-tab fo-droits"><tr><th></th><th>r (4)</th><th>w (2)</th><th>x (1)</th></tr>${[['u', 'Propriétaire'], ['g', 'Groupe'], ['o', 'Autres']].map(([k, n]) => `<tr><td>${n}</td>${[0, 1, 2].map(i => `<td><input type="checkbox" data-b="${k}${i}" ${bits[k][i] ? 'checked' : ''}></td>`).join('')}</tr>`).join('')}</table>
              <p class="fo-ip">chmod ${oct} <small>→ -${DROITS(oct)}</small></p>
              <h4>🎯 Exercice</h4><p>${cas[0]}</p><button class="btn primary" id="lx-go">Vérifier chmod ${oct}</button><p class="hint">Réussis : ${s.ok}</p></div>
            <div class="card"><h3>⌨️ La bonne commande</h3>${CMD.map(([t, c]) => `<div class="pd-d ${s.cmd[c] ? 'bon' : ''}"><span>${t}</span>${s.cmd[c] ? `<code>${c}</code>` : `<select data-c="${esc(c)}"><option value="">—</option>${melange(CMD, 'c').map(x => `<option value="${esc(x[1])}">${x[1]}</option>`).join('')}</select>`}</div>`).join('')}<button class="btn" data-go="terminal-challenge">⌨️ S'entraîner au Terminal Challenge</button></div></div>`;
        H.$$('[data-b]', v).forEach(c => c.onchange = () => { bits[c.dataset.b[0]][+c.dataset.b[1]] = c.checked ? 1 : 0; draw(); });
        H.$('#lx-go', v).onclick = () => { if (+oct !== cas[1]) return draw(['faute', `✘ chmod ${oct} ne correspond pas. Qui doit lire, écrire, exécuter ?`]); const s2 = lire(K, { ok: 0, cmd: {} }); s2.ok++; ecrire(K, s2); if (s2.ok >= 5) earn('chmod'); K$.gagner('chmod-' + s2.ok, 2); const m = ['ok', `✔ chmod ${cas[1]} : -${DROITS(cas[1])}.`]; cas = CAS_L[(CAS_L.indexOf(cas) + 1 + Math.floor(Math.random() * (CAS_L.length - 1))) % CAS_L.length]; draw(m); };
        H.$$('[data-c]', v).forEach(c => c.onchange = () => { if (c.value !== c.dataset.c) return draw(['faute', `✘ « ${c.value} » ne fait pas ça.`]); const s2 = lire(K, { ok: 0, cmd: {} }); s2.cmd[c.value] = 1; ecrire(K, s2); if (CMD.every(x => s2.cmd[x[1]]) && K$.gagner('cmd-linux', 6)) earn('commandes-linux'); draw(); });
        allerA(v);
      };
      draw();
    },
  });

  /* ======================= 58. APPRENTISSAGE DU CODE ======================= */
  const EXOS = [['inverse', 'Inverser une chaîne', 'Écris la fonction <code>inverse(s)</code> qui renvoie la chaîne à l\'envers.', 'function inverse(s) {\n  // à toi !\n}', [[['hangar'], 'ragnah'], [[''], ''], [['abc'], 'cba']]],
    ['voyelles', 'Compter les voyelles', 'Écris <code>voyelles(s)</code> qui compte les a, e, i, o, u, y (minuscules).', 'function voyelles(s) {\n  \n}', [[['cybersecurite'], 7], [['xyz'], 1], [['bcd'], 0]]],
    ['fort', 'Mot de passe solide ?', 'Écris <code>fort(mdp)</code> : vrai si le mot de passe fait au moins 12 caractères et contient un chiffre.', 'function fort(mdp) {\n  \n}', [[['court1'], false], [['unmotdepasselong'], false], [['unmotdepasse2long'], true]]],
    ['cesar', 'Chiffre de César', 'Écris <code>cesar(s, k)</code> qui décale chaque lettre majuscule de k rangs (Z+1 = A). Les autres caractères restent inchangés.', 'function cesar(s, k) {\n  \n}', [[['ABC', 1], 'BCD'], [['XYZ', 3], 'ABC'], [['H 51', 2], 'J 51']]],
    ['ip', 'Adresse IPv4 valide ?', 'Écris <code>ipValide(ip)</code> : vrai si c\'est 4 nombres de 0 à 255 séparés par des points.', 'function ipValide(ip) {\n  \n}', [[['192.168.1.1'], true], [['256.1.1.1'], false], [['10.0.0'], false], [['a.b.c.d'], false]]]];
  H.view('apprentissage-code', {
    title: 'Centre d\'apprentissage du code', icon: 'apprentissage-code', sub: 'Petits exercices de JavaScript corrigés automatiquement', zone: 'Formation',
    render(v) {
      const K = 'h51-code-appr';
      let cur = EXOS[0][0], sortie = '';
      const draw = msg => {
        const s = lire(K, { ok: {}, code: {} }), E = EXOS.find(x => x[0] === cur);
        v.innerHTML = tete('apprentissage-code', '💻 Centre d\'apprentissage du code', 'On apprend à coder en codant. Chaque exercice est corrigé par des tests automatiques. Le code tourne uniquement dans ton navigateur, dans un espace isolé arrêté au bout de 2 secondes (au cas où une boucle ne s\'arrêterait jamais).') + bulle(msg) +
          `<div class="row" style="gap:5px;flex-wrap:wrap;margin-bottom:8px">${EXOS.map(([id, t]) => `<button class="btn ${id === cur ? 'primary' : ''}" data-e="${id}">${s.ok[id] ? '✅ ' : ''}${t}</button>`).join('')}</div>
          <div class="grid2"><div class="card"><h3>${E[1]}</h3><p>${E[2]}</p><textarea id="ac-code" class="fo-code" spellcheck="false">${esc(s.code[cur] ?? E[3])}</textarea><div class="row" style="gap:6px"><button class="btn primary" id="ac-go">▶ Lancer les tests</button><button class="btn" id="ac-rz">↺ Réinitialiser</button></div></div>
            <div class="card"><h3>🧪 Résultats</h3><pre class="lb-code" id="ac-out">${esc(sortie) || 'Lance les tests pour voir le résultat.'}</pre><p class="hint">Exercices réussis : ${Object.keys(s.ok).length} / ${EXOS.length}</p></div></div>`;
        H.$$('[data-e]', v).forEach(b => b.onclick = () => { cur = b.dataset.e; sortie = ''; draw(); });
        const ta = H.$('#ac-code', v); ta.onkeydown = e => { if (e.key === 'Tab') { e.preventDefault(); const p = ta.selectionStart; ta.value = ta.value.slice(0, p) + '  ' + ta.value.slice(ta.selectionEnd); ta.selectionStart = ta.selectionEnd = p + 2; } };
        ta.oninput = () => { const s2 = lire(K, { ok: {}, code: {} }); s2.code[cur] = ta.value; ecrire(K, s2); };
        H.$('#ac-rz', v).onclick = () => { const s2 = lire(K, { ok: {}, code: {} }); delete s2.code[cur]; ecrire(K, s2); sortie = ''; draw(); };
        H.$('#ac-go', v).onclick = () => {
          const nomF = E[2].match(/<code>(\w+)\(/)[1], src = `self.onmessage=e=>{const R=[];try{${ta.value}\n;const f=${nomF};for(const [a,att] of e.data){let r,err=null;try{r=f(...a)}catch(x){err=String(x)}R.push({a,att,r,err,ok:err==null&&JSON.stringify(r)===JSON.stringify(att)})}}catch(x){R.push({fatal:String(x)})}postMessage(R)}`;
          let w; try { w = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' }))); } catch (x) { sortie = 'Impossible de lancer le test : ' + x; return draw(); }
          const t = setTimeout(() => { w.terminate(); sortie = '⏱️ Plus de 2 secondes : boucle infinie ?'; draw(['faute', '✘ Le code ne s\'est pas arrêté.']); }, 2000);
          w.onerror = e => { clearTimeout(t); w.terminate(); sortie = '✘ Erreur de syntaxe : ' + e.message; draw(); };
          w.onmessage = e => { clearTimeout(t); w.terminate(); const R = e.data; if (R[0]?.fatal) { sortie = '✘ ' + R[0].fatal; return draw(); }
            sortie = R.map(x => `${x.ok ? '✔' : '✘'} ${nomF}(${x.a.map(y => JSON.stringify(y)).join(', ')}) → ${x.err ? 'erreur : ' + x.err : JSON.stringify(x.r)}${x.ok ? '' : `   (attendu : ${JSON.stringify(x.att)})`}`).join('\n');
            if (R.every(x => x.ok)) { const s2 = lire(K, { ok: {}, code: {} }); s2.ok[cur] = 1; ecrire(K, s2); K$.gagner('code-' + cur, 4); log(`Apprentissage du code : « ${E[1]} » réussi`); if (Object.keys(s2.ok).length >= 4) earn('codeur'); return draw(['ok', '✔ Tous les tests passent !']); }
            draw(); };
          w.postMessage(E[4]);
        };
      };
      draw();
    },
  });

  /* ======================= 59. SALLE DE CONFÉRENCES ======================= */
  const TALKS = [['t1', 'sofia', 'Ce que m\'a appris mon pire incident', 'Sofia raconte une nuit de réponse à incident : un rançongiciel arrêté à 4 h du matin grâce à une sauvegarde hors ligne. Leçon : on ne découvre pas son plan de crise le jour de la crise.', ['Quelle a été la clé du succès ?', ['La sauvegarde hors ligne', 'Le paiement de la rançon', 'Un antivirus gratuit'], 0]],
    ['t2', 'yanis', 'Mettre la sécurité dans le pipeline', 'Yanis montre comment les tests de sécurité automatiques (analyse de dépendances, recherche de secrets) arrêtent les problèmes avant la mise en production.', ['À quel moment est-il le moins cher de corriger une faille ?', ['Avant la mise en production', 'Après l\'attaque', 'Pendant l\'audit annuel'], 0]],
    ['t3', 'lea', 'Pourquoi le réseau plat est un cadeau pour l\'attaquant', 'Léa explique la segmentation : un poste compromis ne doit pas voir les serveurs, les caméras ni les automates.', ['Que limite la segmentation ?', ['Les déplacements de l\'attaquant', 'La vitesse d\'Internet', 'Le nombre d\'employés'], 0]],
    ['t4', 'ines', 'Une journée au SOC', 'Inès décrit la réalité du métier : beaucoup de tri, de la rigueur, et l\'importance de documenter chaque décision.', ['Que faut-il faire après chaque décision de tri ?', ['La documenter', 'L\'oublier', 'Fermer le ticket sans note'], 0]]];
  H.view('conferences', {
    title: 'Salle de conférences', icon: 'conferences', sub: 'Talks de l\'équipe et propositions', zone: 'Formation',
    render(v) {
      const K = 'h51-conferences';
      let ouvert = null;
      const draw = msg => {
        const s = lire(K, { vus: {}, mes: [] }), nom = id => H.employes?.trouver?.(id)?.[1] || id;
        v.innerHTML = tete('conferences', '🎤 Salle de conférences', 'Chaque mois, les membres de l\'équipe partagent ce qu\'ils ont appris. Assiste aux conférences (une question à la fin pour vérifier que tu as suivi), et propose la tienne.') + bulle(msg) +
          `<div class="fo-talks">${TALKS.map(([id, qui, t, res, q]) => `<div class="card ${s.vus[id] ? 'ok' : ''}"><small class="hint">🎙️ ${esc(nom(qui))}</small><b>${t}</b>${ouvert === id ? `<p>${res}</p><p><b>${q[0]}</b></p><div class="cf-ch">${q[1].map((c, j) => `<button class="btn" data-r="${id}|${j}">${c}</button>`).join('')}</div>` : `<button class="btn" data-o="${id}">${s.vus[id] ? '✅ Revoir' : '▶ Assister'}</button>`}</div>`).join('')}</div>
          <div class="card"><h3>📝 Proposer une conférence</h3><div class="row" style="gap:6px;flex-wrap:wrap"><input id="cf-t" placeholder="Titre de ta conférence" style="flex:1;min-width:200px"><input id="cf-d" type="date"><button class="btn primary" id="cf-go">Proposer</button></div>
            <ul class="cm-fil">${s.mes.map(m => `<li><b>${esc(m.d)}</b> · ${esc(m.t)}</li>`).join('') || '<li class="hint">Aucune proposition pour l\'instant.</li>'}</ul></div>`;
        H.$$('[data-o]', v).forEach(b => b.onclick = () => { ouvert = b.dataset.o; draw(); });
        H.$$('[data-r]', v).forEach(b => b.onclick = () => { const [id, j] = b.dataset.r.split('|'), T = TALKS.find(x => x[0] === id); if (+j !== T[4][2]) return draw(['faute', '✘ Ce n\'est pas ce qu\'a dit l\'orateur. Relis le résumé.']); const s2 = lire(K, { vus: {}, mes: [] }); s2.vus[id] = 1; ecrire(K, s2); ouvert = null; K$.gagner('talk-' + id, 3); log(`Conférence suivie : ${T[2]}`); if (Object.keys(s2.vus).length >= 3 && s2.mes.length) earn('conferencier'); draw(['ok', '✔ Bonne réponse, conférence validée.']); });
        H.$('#cf-go', v).onclick = () => { const t = H.$('#cf-t', v).value.trim(); if (!t) return; const s2 = lire(K, { vus: {}, mes: [] }); s2.mes.unshift({ t, d: H.$('#cf-d', v).value ? new Date(H.$('#cf-d', v).value).toLocaleDateString('fr-FR') : 'date à fixer' }); ecrire(K, s2); log(`Conférence proposée : ${t}`); if (Object.keys(s2.vus).length >= 3) earn('conferencier'); draw(['ok', '✔ Proposition enregistrée.']); };
      };
      draw();
    },
  });

  /* ======================= 60. ÉVALUATION DES COMPÉTENCES ======================= */
  const DOM = [['reseau', 'Réseau', 'formation-reseau'], ['defense', 'Blue team', 'formation-analystes'], ['forensic', 'Forensic', 'memory-forensics'], ['offensif', 'Audit et pentest', 'code-security'], ['crypto', 'Crypto et identités', 'pki'], ['infra', 'Infrastructure', 'virtualisation']];
  H.view('evaluation-competences', {
    title: 'Centre d\'évaluation des compétences', icon: 'evaluation-competences', sub: 'Ton ressenti face à tes résultats', zone: 'Formation',
    render(v) {
      const K = 'h51-eval-comp';
      const draw = msg => {
        const s = lire(K, { auto: {} }), b = H.journal?.data?.badges || {}, BR = H.exploration?.branches?.() || [];
        const mes = Object.fromEntries(DOM.map(([id]) => { const br = BR.find(x => x[0] === id), L = br ? br[3] : []; return [id, L.length ? Math.round(L.filter(x => b[x]).length / L.length * 5 * 10) / 10 : 0]; }));
        const N = DOM.length, pt = (i, val) => { const a = -Math.PI / 2 + i * 2 * Math.PI / N, r = val / 5 * 110; return [160 + Math.cos(a) * r, 150 + Math.sin(a) * r]; };
        const poly = f => DOM.map(([id], i) => pt(i, f(id)).join(',')).join(' ');
        const ecarts = DOM.map(([id, n, go]) => [id, n, go, (s.auto[id] ?? 0) - mes[id]]).sort((x, y) => y[3] - x[3]);
        v.innerHTML = tete('evaluation-competences', '📊 Centre d\'évaluation des compétences', 'Note-toi de 0 à 5 dans chaque domaine, puis compare avec ce que tes succès dans le hangar mesurent. Un grand écart dans un sens ou dans l\'autre est un bon indicateur de ce qu\'il faut travailler (ou de ce que tu sous-estimes).') + bulle(msg) +
          `<div class="grid2"><div class="card"><h3>🙋 Mon auto-évaluation</h3>${DOM.map(([id, n]) => `<label class="sx-l">${n} : <b>${s.auto[id] ?? 0} / 5</b> <small class="hint">(mesuré : ${fr(mes[id])})</small><input type="range" min="0" max="5" step="1" value="${s.auto[id] ?? 0}" data-a="${id}"></label>`).join('')}</div>
            <div class="card"><svg viewBox="-40 0 400 300" class="fo-radar">${[1, 2, 3, 4, 5].map(k => `<polygon points="${DOM.map((_, i) => pt(i, k).join(',')).join(' ')}" fill="none" stroke="#3a4552" stroke-width="${k === 5 ? 1.5 : .7}"/>`).join('')}${DOM.map(([, n], i) => { const [x, y] = pt(i, 6.1); return `<text x="${x}" y="${y + 4}" text-anchor="middle" font-size="11" fill="currentColor">${n}</text>`; }).join('')}
                <polygon points="${poly(id => mes[id])}" fill="#6fcf7f44" stroke="#6fcf7f" stroke-width="2"/><polygon points="${poly(id => s.auto[id] ?? 0)}" fill="${C}33" stroke="${C}" stroke-width="2" stroke-dasharray="5 3"/></svg>
              <p class="hint"><b style="color:${C}">┅</b> mon ressenti · <b style="color:#6fcf7f">━</b> mesuré par mes succès</p></div></div>
          <div class="card"><h3>🧭 Recommandations</h3>${Object.keys(s.auto).length ? ecarts.slice(0, 3).map(([id, n, go, e]) => `<p>${e > 1 ? '⚠️' : e < -1 ? '💪' : '✅'} <b>${n}</b> : ${e > 1 ? 'tu te sens plus à l\'aise que ce que montrent tes résultats. Passe par une salle d\'entraînement pour le vérifier.' : e < -1 ? 'tu en sais plus que tu ne le penses !' : 'ton ressenti colle à tes résultats.'} <button class="btn" data-go="${go}">Aller s'entraîner</button></p>`).join('') : '<p class="hint">Commence par te noter.</p>'}</div>`;
        H.$$('[data-a]', v).forEach(c => c.onchange = c.oninput = () => { const s2 = lire(K, { auto: {} }); s2.auto[c.dataset.a] = +c.value; ecrire(K, s2); if (Object.keys(s2.auto).length === DOM.length && K$.gagner('eval', 5)) { earn('introspection'); log('Évaluation des compétences : auto-évaluation complète'); } draw(); });
        allerA(v);
      };
      draw();
    },
  });
})();
