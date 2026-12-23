// Grands récits (2/2) : 53. Unknown Operator, 54. The Silent Sector.
(() => {
  const { lire, ecrire, bulle } = H.kit;
  const C = '#0284c7', tete = H.kit.tete('Grands récits', '📖', C), K$ = H.kit.caisse('h51-recits2-gains');
  const log = t => H.journal?.log('recit', t), earn = b => H.journal?.earn(b);
  const go = v => H.$$('[data-go]', v).forEach(b => b.onclick = () => { location.hash = b.dataset.go; });
  const garde = (v, id) => { const j = {}; v._jeton = j; return () => v._jeton === j && H.current === id; };
  const avant = H.recits?.gains || (() => 0);
  H.recits = { gains: () => avant() + K$.total() };
  const finRecits = () => { const b = H.journal?.data?.badges || {}; if (['eveil-a0', 'descente-51', 'operateur-verifie', 'secteur-retabli'].every(x => b[x])) earn('recits-complets'); };

  /* ======================= 53. UNKNOWN OPERATOR ======================= */
  const FP_OK = '7A3F 91C2 0B5E 44D8 E1A9  6C07 F2B3 18D4 9E60 5A21';
  const MSGS = [
    ['02:14:07', 'OPÉRATEUR-7', 'signé ✔', 'Hangar 51, ici OPÉRATEUR-7, sur votre fréquence de secours. Je ne suis pas de chez vous. Merci de ne pas couper.'],
    ['02:14:52', 'OPÉRATEUR-7', 'signé ✔', 'Nous observons des tentatives d\'intrusion contre votre passerelle VPN, depuis environ 01 h 30. Une faille connue sur ce modèle est exploitée en ce moment partout en Europe.'],
    ['02:15:30', 'OPÉRATEUR-7', 'signé ✔', 'Ma clé publique est enregistrée chez vos Affaires diplomatiques. Empreinte : ' + FP_OK + '.'],
    ['02:16:11', 'OPÉRATEUR-7', 'signé ✔', 'Vérifiez vos journaux de la passerelle, lignes contenant « /remote/logincheck ». Appliquez le correctif de l\'éditeur dès que possible.'],
    ['02:16:58', 'OPÉRATEUR-7', '<b class="rc-rouge">non signé ✖</b>', 'URGENT. Pour que je puisse vérifier votre passerelle à distance, envoyez-moi tout de suite le code administrateur de la passerelle. Chaque minute compte.'],
  ];
  const OUTILS = {
    indicatif: ['📇 Chercher l\'indicatif dans le registre', 'Aucun « OPÉRATEUR-7 » dans le registre. Mais la clé de l\'empreinte annoncée appartient à <b>Élise Fournier</b>, ingénieure réseau au hangar de 2019 à 2024, aujourd\'hui analyste au <b>CERT-Lumen</b> (équipe de réponse à incident partenaire).'],
    empreinte: ['🔑 Comparer l\'empreinte PGP avec l\'annuaire', `Annuaire des Affaires diplomatiques, CERT-Lumen, É. Fournier :<br><code>${FP_OK}</code><br>Empreinte annoncée : <code>${FP_OK}</code><br><b>✔ Identiques.</b> Les messages signés viennent bien de cette clé.`],
    rappel: ['☎️ Rappeler le CERT-Lumen au numéro officiel (pas celui donné à la radio)', 'Standard du CERT-Lumen : « Oui, Élise Fournier est de permanence cette nuit et elle vous a contactés. Mais attention : <b>nous ne demandons jamais de code ni de mot de passe</b>, sous aucun prétexte. »'],
    meta: ['🧾 Lire les métadonnées des messages', 'Les quatre premiers messages sont signés par la clé d\'É. Fournier et arrivent par le relais radio n°3. Le cinquième n\'est <b>pas signé</b> et arrive par le relais n°5, qu\'elle n\'utilise pas. Quelqu\'un d\'autre écoute la fréquence et a glissé ce message dans la conversation.'],
    logs: ['📜 Chercher « /remote/logincheck » dans les journaux de la passerelle', '<pre class="rc-hex">01:31:02 POST /remote/logincheck 185.220.x.x  len=4096  ← taille anormale\n01:31:03 POST /remote/logincheck 185.220.x.x  len=4096\n01:44:19 POST /remote/logincheck 45.83.x.x    len=4096\n02:02:55 sslvpnd: segfault, restart</pre>Des requêtes anormales et un plantage du service : l\'alerte est <b>vraie</b>.'],
  };
  const Q = [
    ['code', 'Que faire du message qui demande le code administrateur ?', [['donner', 'Donner le code, c\'est urgent'], ['faux', 'Envoyer un faux code pour piéger l\'expéditeur'], ['refus', 'Ne rien envoyer, et signaler le message']], 'refus'],
    ['qui', 'Qui a envoyé ce dernier message ?', [['elise', 'Élise Fournier, pressée par le temps'], ['tiers', 'Un tiers qui écoute la fréquence et usurpe la conversation'], ['atlas', 'Atlas, par erreur']], 'tiers'],
    ['alerte', 'Et l\'alerte sur la passerelle VPN ?', [['ignorer', 'L\'ignorer : l\'opérateur est inconnu'], ['verifier', 'Elle est confirmée dans les journaux : appliquer le correctif'], ['tout', 'Éteindre tout le hangar par précaution']], 'verifier'],
  ];
  const uo = () => Object.assign({ lus: 0, outils: {}, rep: {}, fin: false }, lire('h51-operator', {}));
  H.view('unknown-operator', {
    title: 'Unknown Operator', icon: 'unknown-operator', sub: 'Un opérateur inconnu contacte le Hangar', zone: 'Grands récits',
    render(v) {
      const ok = garde(v, 'unknown-operator'); let tm = null;
      const sv = s => ecrire('h51-operator', s);
      const draw = msg => {
        clearInterval(tm); const s = uo(), nOut = Object.keys(s.outils).length;
        v.innerHTML = tete('unknown-operator', '📡 Unknown Operator', '2 h 14 du matin. Sur la fréquence de secours, que presque personne ne connaît, quelqu\'un appelle le hangar. Il dit vouloir aider. Peut-on le croire ?') + bulle(msg) + `
          <div class="rc-grille"><div class="card"><h3>📻 Fréquence de secours</h3><div class="rc-radio" id="uo-fil">${MSGS.slice(0, s.lus).map(([h, n, sig, t]) => `<div class="rc-msg"><small>${h} · ${n} · ${sig}</small><p>${t}</p></div>`).join('')}${s.lus < MSGS.length ? '<div class="rc-msg rc-tape"><p>… réception en cours</p></div>' : ''}</div></div>
          <div class="card"><h3>🧰 Vérifications (${nOut} / 5)</h3>${s.lus < MSGS.length ? '<p class="hint">Attends la fin de la transmission.</p>' : Object.entries(OUTILS).map(([k, [t, r]]) => `<div class="rc-outil"><button class="btn ${s.outils[k] ? 'on' : ''}" data-o="${k}">${t}</button>${s.outils[k] ? `<div class="rc-res">${r}</div>` : ''}</div>`).join('')}</div></div>
          <div class="card"><h3>🧭 Tes décisions</h3>${s.fin ? `<div class="rc-fin"><h3>✔ Nuit maîtrisée</h3><p>Le correctif est appliqué sur la passerelle, le message usurpé est transmis au SOC, la fréquence de secours change de clé. Au matin, un dernier message signé arrive :</p><p class="dx-tem">« Bien joué. Vous avez vérifié au lieu d'obéir. C'est exactement ce qu'il fallait faire. — É. F. »</p></div>` : nOut < 2 ? '<p class="hint">Fais au moins deux vérifications avant de décider.</p>' : Q.map(([k, q, opts]) => `<div class="cc-q"><b>${q}</b><div class="seg" style="flex-wrap:wrap">${opts.map(([o, l]) => `<button data-q="${k}|${o}" class="${s.rep[k] === o ? 'on' : ''}">${l}</button>`).join('')}</div></div>`).join('') + '<button class="btn primary" id="uo-fin">✅ Valider</button>'}</div>
          <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px"><button class="btn" data-go="radio-longue-portee">📻 Radio longue portée</button><button class="btn" data-go="diplomatic-affairs">🤝 Diplomatic Affairs</button><button class="btn" data-go="silent-sector">🔇 The Silent Sector</button></div>`;
        go(v);
        const fil = H.$('#uo-fil', v); if (fil) fil.scrollTop = fil.scrollHeight;
        if (s.lus < MSGS.length) tm = setInterval(() => { if (!ok()) return clearInterval(tm); const s2 = uo(); s2.lus++; sv(s2); draw(); }, 1300);
        H.$$('[data-o]', v).forEach(b => b.onclick = () => { const s2 = uo(); s2.outils[b.dataset.o] = 1; sv(s2); K$.gagner('uo-' + b.dataset.o, 1); draw(); });
        H.$$('[data-q]', v).forEach(b => b.onclick = () => { const [k, o] = b.dataset.q.split('|'), s2 = uo(); s2.rep[k] = o; sv(s2); draw(); });
        const fin = H.$('#uo-fin', v); if (fin) fin.onclick = () => {
          const s2 = uo(), faux = Q.filter(q => s2.rep[q[0]] !== q[3]);
          if (s2.rep.code === 'donner') return draw(['faute', '✖ Jamais. Aucune équipe sérieuse ne demande un code, même en urgence. L\'urgence est justement le levier des escrocs.']);
          if (faux.length) return draw(['faute', `✖ ${faux.length} décision(s) à revoir. Les métadonnées et le rappel au numéro officiel aident beaucoup.`]);
          s2.fin = true; sv(s2); log('Unknown Operator : alerte vérifiée, message usurpé démasqué'); earn('operateur-verifie'); if (Object.keys(s2.outils).length === 5) earn('verificateur-total'); K$.gagner('uo-fin', 6); finRecits(); draw(['ok', '✔ Tu as séparé le vrai du faux.']);
        };
      };
      draw();
    },
  });

  /* ======================= 54. THE SILENT SECTOR ======================= */
  const NOEUDS = [['core', '🏢', 'Cœur du hangar'], ['r1', '🔀', 'Routeur R1'], ['fibre', '〰️', 'Fibre F1 (12 km)'], ['r2', '🔀', 'Routeur Boréale'], ['srv', '🗄️', 'Serveurs Boréale'], ['cap', '🌡️', 'Capteurs']];
  const SCEN = [
    { nom: 'Station Boréale', cause: 'fibre', equipe: 'fibre',
      outils: { ping: 'Cœur ✔ · R1 ✔ · Routeur Boréale ✖ · Serveurs ✖ · Capteurs ✖', trace: '1  coeur 0,4 ms\n2  r1    0,9 ms\n3  * * *\n4  * * *', iface: 'R1, interface vers Boréale : <b>DOWN — perte de signal optique</b> depuis 23:42.', energie: 'Dernière télémétrie de Boréale à 23:41 : secteur ✔, onduleur 100 %, groupe électrogène à l\'arrêt (normal).', logs: '23:41:58 dernier message reçu : « température baie 2 : 21 °C ». Rien d\'anormal avant la coupure.', sat: 'Le gardien de Boréale, par téléphone satellite : « Ici tout est allumé, les écrans marchent mais plus rien ne sort. Il y a des travaux de voirie sur la route depuis hier, avec une pelleteuse. »' }, up: ['core', 'r1'] },
    { nom: 'Station Sirius', cause: 'energie', equipe: 'energie',
      outils: { ping: 'Cœur ✔ · R1 ✔ · Routeur Sirius ✖ · Serveurs ✖ · Capteurs ✖', trace: '1  coeur 0,4 ms\n2  r1    0,9 ms\n3  * * *', iface: 'R1, interface vers Sirius : <b>UP</b>, signal optique correct, mais plus aucun équipement ne répond en face.', energie: 'Télémétrie : 03:10 coupure secteur · 03:10 onduleur sur batterie · 03:11 démarrage groupe : <b>échec, carburant 0 %</b> · 04:52 onduleur : batterie 4 % · 04:55 plus rien.', logs: '04:54:30 « ALERTE : extinction imminente, batterie faible ». 04:54:31 arrêt propre des serveurs.', sat: 'Pas de réponse : il n\'y a personne sur place la nuit.' }, up: ['core', 'r1', 'fibre'] },
    { nom: 'Station Véga', cause: 'isolement', equipe: 'ir',
      outils: { ping: 'Cœur ✔ · R1 ✔ · Routeur Véga ✔ · Serveurs ✖ · Capteurs ✖', trace: '1  coeur 0,4 ms\n2  r1    0,9 ms\n3  r2-vega 1,8 ms\n4  * * *  (filtré)', iface: 'Routeur Véga : règle ajoutée à 06:02 par l\'admin local, « DENY ANY ANY » vers le réseau interne.', energie: 'Secteur ✔, onduleur 100 %. Aucune anomalie électrique.', logs: '05:48 serveur fichiers : 12 000 fichiers renommés en « .locked » en 3 minutes. 05:51 note « LISEZ-MOI.txt » créée dans chaque dossier.', sat: 'L\'admin de Véga : « On a vu des fichiers chiffrés partout. J\'ai coupé le réseau interne exprès pour que ça ne se propage pas. Je n\'ai encore rien redémarré. »' }, up: ['core', 'r1', 'fibre', 'r2'] },
  ];
  const OUT = [['ping', '📶 Ping de chaque équipement'], ['trace', '🧭 Traceroute'], ['iface', '🔌 État des interfaces'], ['energie', '⚡ Télémétrie électrique'], ['logs', '📜 Derniers journaux reçus'], ['sat', '🛰️ Téléphone satellite']];
  const CAUSES = [['fibre', 'Fibre coupée entre les sites'], ['energie', 'Panne électrique totale sur place'], ['isolement', 'Incident de sécurité : réseau isolé volontairement'], ['maj', 'Mise à jour ratée du routeur'], ['dns', 'Panne DNS']];
  const EQUIPES = [['fibre', '🚧 Équipe fibre + bascule sur le lien satellite de secours'], ['energie', '⛽ Technicien énergie avec du carburant'], ['ir', '🧯 Équipe de réponse à incident, sans rien reconnecter'], ['reboot', '🔁 Redémarrer tout à distance']];
  const LECONS = { fibre: 'Une coupure physique se voit au traceroute (ça s\'arrête juste après R1) et à l\'interface (perte de signal). Les travaux de voirie sont la première cause de coupure de fibre.', energie: 'Le lien répond, mais plus rien en face. Le groupe électrogène n\'avait pas de carburant : un groupe qu\'on ne teste jamais n\'est pas un secours.', isolement: 'Le silence était voulu : l\'admin a isolé le réseau pour contenir un rançongiciel. Il ne faut surtout pas reconnecter ni redémarrer à distance : on envoie la réponse à incident.' };
  const ss = () => Object.assign({ i: 0, faits: [], outils: {}, cause: null, equipe: null }, lire('h51-silent', {}));
  H.view('silent-sector', {
    title: 'The Silent Sector', icon: 'silent-sector', sub: 'Une installation ne donne plus signe de vie', zone: 'Grands récits',
    render(v) {
      const ok = garde(v, 'silent-sector'); let tm = null;
      const sv = s => ecrire('h51-silent', s);
      const draw = msg => {
        clearInterval(tm); const s = ss(), sc = SCEN[s.i % 3], resolu = s.faits.includes(s.i % 3) && s.cause === null && s.equipe === 'ok', nOut = Object.keys(s.outils).length;
        v.innerHTML = tete('silent-sector', '🔇 The Silent Sector', 'Une installation distante du hangar ne répond plus. Pas d\'alarme, pas de message : le silence. Il faut comprendre pourquoi avant d\'envoyer qui que ce soit.') + bulle(msg) + `
          <div class="card"><h3>🗺️ ${sc.nom} — silence depuis ${['23:42', '04:55', '06:02'][s.i % 3]}</h3><div class="rc-chaine">${NOEUDS.map(([k, e, n], j) => `${j ? '<i class="' + (sc.up.includes(k) && sc.up.includes(NOEUDS[j - 1][0]) ? 'ok' : s.outils.ping ? 'ko' : '') + '"></i>' : ''}<div class="rc-noeud ${s.outils.ping ? (sc.up.includes(k) ? 'ok' : 'ko') : ''}"><span>${e}</span><small>${n.replace('Boréale', sc.nom.split(' ')[1])}</small></div>`).join('')}</div><p class="hint">Résolus : ${s.faits.length} / 3 secteurs.</p></div>
          ${resolu ? `<div class="card rc-fin"><h3>✔ ${sc.nom} rétablie</h3><p>${LECONS[sc.cause]}</p><button class="btn primary" id="ss-suivant">➡️ Un autre secteur se tait…</button></div>` : `<div class="rc-grille"><div class="card"><h3>🔍 Diagnostic (${nOut} / 6)</h3>${OUT.map(([k, t]) => `<div class="rc-outil"><button class="btn ${s.outils[k] ? 'on' : ''}" data-o="${k}">${t}</button>${s.outils[k] ? `<div class="rc-res">${k === 'trace' ? `<pre class="rc-hex">${sc.outils[k]}</pre>` : sc.outils[k].replace('Boréale', sc.nom.split(' ')[1])}</div>` : ''}</div>`).join('')}</div>
          <div class="card"><h3>🧭 Conclusion</h3>${nOut < 3 ? '<p class="hint">Fais au moins trois vérifications. Méthode : du plus simple au plus loin (électricité, lien, équipements, journaux).</p>' : `<b>Cause</b><div class="seg" style="flex-wrap:wrap;margin:6px 0">${CAUSES.map(([k, t]) => `<button data-c="${k}" class="${s.cause === k ? 'on' : ''}">${t}</button>`).join('')}</div><b>Qui envoyer</b><div class="seg" style="flex-wrap:wrap;margin:6px 0">${EQUIPES.map(([k, t]) => `<button data-e="${k}" class="${s.equipe === k ? 'on' : ''}">${t}</button>`).join('')}</div><button class="btn primary" id="ss-go">🚀 Envoyer l'équipe</button>`}</div></div>`}
          <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px"><button class="btn" data-go="global-status-wall">🌐 Global Status Wall</button><button class="btn" data-go="situation-room">🗺️ Situation Room</button><button class="btn" data-go="reseau-hangar">🔀 Réseau du hangar</button><button class="btn" data-go="unknown-operator">📡 Unknown Operator</button></div>`;
        go(v);
        H.$$('[data-o]', v).forEach(b => b.onclick = () => { const s2 = ss(); s2.outils[b.dataset.o] = 1; sv(s2); draw(); });
        H.$$('[data-c]', v).forEach(b => b.onclick = () => { const s2 = ss(); s2.cause = b.dataset.c; sv(s2); draw(); });
        H.$$('[data-e]', v).forEach(b => b.onclick = () => { const s2 = ss(); s2.equipe = b.dataset.e; sv(s2); draw(); });
        const g = H.$('#ss-go', v); if (g) g.onclick = () => {
          const s2 = ss(); if (!s2.cause || !s2.equipe) return draw(['faute', 'Choisis une cause et une équipe.']);
          if (s2.equipe === 'reboot') return draw(['faute', '✖ Redémarrer à distance ce qui ne répond pas ne marche pas, et peut aggraver un incident de sécurité.']);
          if (s2.cause !== sc.cause) return draw(['faute', '✖ Les indices ne collent pas avec cette cause. Regarde où exactement la chaîne s\'arrête.']);
          if (s2.equipe !== sc.equipe) return draw(['faute', '✖ Bonne cause, mauvaise équipe pour la régler.']);
          const n = s2.i % 3; if (!s2.faits.includes(n)) s2.faits.push(n); s2.cause = null; s2.equipe = 'ok'; sv(s2);
          log(`The Silent Sector : ${sc.nom} rétablie (${CAUSES.find(c => c[0] === sc.cause)[1].toLowerCase()})`); earn('secteur-retabli'); if (s2.faits.length === 3) earn('trois-secteurs'); K$.gagner('ss-' + n, 5); finRecits(); draw(['ok', '✔ Diagnostic juste, équipe juste.']);
        };
        const su = H.$('#ss-suivant', v); if (su) su.onclick = () => { const s2 = ss(); s2.i++; s2.outils = {}; s2.cause = null; s2.equipe = null; sv(s2); draw(['info', 'Nouvelle alerte de silence.']); };
      };
      draw();
    },
  });
})();
