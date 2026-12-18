// Installations de vie et de confort : restaurant, cafétéria automatisée, salle de repos, infirmerie, vestiaires,
// salle de sport, bibliothèque technique, coworking, jardin intérieur, dortoir des équipes de nuit.
(() => {
  const { lire, ecrire, hash, jour, bulle, ordre, decisions, esc } = H.kit;
  const C = '#ff8a5b', tete = H.kit.tete('Vie et confort', '🛋️', C), K$ = H.kit.caisse('h51-confort-gains');
  H.confort = { gains: K$.total };
  const log = t => H.journal?.log('confort', t), earn = b => H.journal?.earn(b);
  const ici = id => location.hash.slice(1) === id;
  const fr = x => String(x).replace('.', ',');
  const allerA = v => H.$$('[data-go]', v).forEach(b => b.onclick = () => { location.hash = b.dataset.go; });
  const INK = '#2b2340';

  /* ======================= 81. RESTAURANT ======================= */
  const PLATS = { entree: ['🥗 Salade de lentilles', '🥕 Carottes râpées', '🍅 Tomates mozzarella', '🥣 Velouté de potiron'], plat: ['🍝 Lasagnes maison', '🐟 Poisson et riz', '🥘 Chili sin carne', '🍗 Poulet rôti et haricots'], dessert: ['🍎 Pomme', '🍮 Crème caramel', '🥛 Yaourt', '🍰 Tarte aux poires'] };
  const TPE = [['t1', 'Le lecteur de carte dépasse légèrement et bouge quand on le touche', true, 'Un faux lecteur collé par-dessus le vrai (skimmer) copie la bande magnétique.'], ['t2', 'Un petit trou au-dessus du clavier, comme un point noir', true, 'Une micro-caméra pour filmer le code. On cache toujours son code avec la main.'], ['t3', 'L\'écran affiche le logo de la banque et le montant à payer', false, 'Normal.'], ['t4', 'Le clavier est plus épais que d\'habitude et les touches sont molles', true, 'Un faux clavier posé sur le vrai enregistre les codes.'], ['t5', 'Le terminal est relié par un câble à la caisse', false, 'Normal pour un terminal fixe.']];
  H.view('restaurant', {
    title: 'Restaurant du personnel', icon: 'restaurant', sub: 'Plateau du jour et terminal de paiement', zone: 'Vie et confort',
    render(v) {
      const K = 'h51-restaurant';
      const draw = msg => {
        const s = lire(K, { plateau: {}, tpe: {}, repas: 0 }), r = (hash('menu' + jour()) % 4), complet = ['entree', 'plat', 'dessert'].every(k => s.plateau[k] != null);
        v.innerHTML = tete('restaurant', '🍽️ Restaurant du personnel', 'Le grand réfectoire du hangar, avec ses longues tables et son odeur de gratin. Compose ton plateau du jour, puis passe à la caisse… en jetant un œil au terminal de paiement : quelqu\'un a peut-être bricolé dessus.') + bulle(msg) +
          `<div class="grid2"><div class="card"><h3>🧾 Le menu du jour</h3>${Object.entries(PLATS).map(([k, L]) => `<p><b>${{ entree: 'Entrée', plat: 'Plat', dessert: 'Dessert' }[k]}</b></p><div class="row" style="gap:5px;flex-wrap:wrap">${[L[r], L[(r + 1) % 4]].map(p => `<button class="btn ${s.plateau[k] === p ? 'primary' : ''}" data-p="${k}|${esc(p)}">${p}</button>`).join('')}</div>`).join('')}
              <div class="cf-plateau">${['entree', 'plat', 'dessert'].map(k => `<span>${s.plateau[k] ? s.plateau[k].split(' ')[0] : '·'}</span>`).join('')}</div><button class="btn primary" id="rs-go" ${complet ? '' : 'disabled'}>🍴 Passer à table</button><p class="hint">Repas pris au restaurant : ${s.repas}</p></div>
            <div class="card"><h3>💳 Inspecter le terminal de paiement</h3><p class="hint">Coche ce qui est anormal sur le terminal de la caisse.</p>${TPE.map(([id, t, bad, ex]) => `<label class="rc-l ${s.tpe.ok ? (bad ? 'ia-mort' : '') : ''}"><input type="checkbox" data-t="${id}" ${s.tpe[id] ? 'checked' : ''} ${s.tpe.ok ? 'disabled' : ''}> ${t}</label>${s.tpe.ok ? `<small class="hint">→ ${ex}</small>` : ''}`).join('')}
              ${s.tpe.ok ? '<p>✅ Terminal signalé au responsable : il a été remplacé.</p>' : '<button class="btn" id="rs-tpe">🔍 Valider l\'inspection</button>'}</div></div>`;
        H.$$('[data-p]', v).forEach(b => b.onclick = () => { const [k, p] = b.dataset.p.split('|'), s2 = lire(K, { plateau: {} }); s2.plateau[k] = p; ecrire(K, s2); draw(); });
        H.$('#rs-go', v).onclick = () => { const s2 = lire(K, { repas: 0 }); s2.repas++; s2.plateau = {}; ecrire(K, s2); K$.gagner('repas-' + jour(), 2); log('Restaurant : repas pris'); if (s2.repas >= 3) earn('habitue-cantine'); draw(['ok', '🍴 Bon appétit ! Tu t\'installes à la table de l\'équipe réseau.']); };
        H.$$('[data-t]', v).forEach(c => c.onchange = () => { const s2 = lire(K, { tpe: {} }); s2.tpe[c.dataset.t] = c.checked; ecrire(K, s2); });
        const t = H.$('#rs-tpe', v); if (t) t.onclick = () => { const s2 = lire(K, { tpe: {} }), err = TPE.filter(([id, , bad]) => !!s2.tpe[id] !== bad).length; if (err) return draw(['faute', `✘ ${err} erreur(s). Compare avec un terminal normal : rien ne doit dépasser ni bouger.`]); s2.tpe.ok = true; ecrire(K, s2); earn('anti-skimmer'); K$.gagner('tpe', 8); log('Restaurant : terminal de paiement piégé repéré'); draw(['ok', '✔ Trois pièges repérés : faux lecteur, caméra et faux clavier.']); };
      };
      draw();
    },
  });

  /* ======================= 82. CAFÉTÉRIA AUTOMATISÉE ======================= */
  const PRODUITS = [['☕', 'Café', 80], ['🍫', 'Barre chocolatée', 130], ['🥤', 'Jus d\'orange', 210], ['🥐', 'Croissant', 115], ['💧', 'Eau', 60]];
  const PIECES = [200, 100, 50, 20, 10];
  const BORNE = [['b1', 'La borne de commande affiche « Mode maintenance – admin / admin » en bas de l\'écran.', 'corriger', 'Mot de passe par défaut affiché : on le change et on masque l\'écran de maintenance.'], ['b2', 'La borne a un port USB accessible sous le comptoir.', 'corriger', 'N\'importe qui pourrait y brancher une clé : on bloque ou on enferme le port.'], ['b3', 'Le ticket de caisse n\'affiche que les 4 derniers chiffres de la carte.', 'ok', 'Bonne pratique : le numéro complet ne doit jamais apparaître.'], ['b4', 'La borne est sur le même réseau Wi-Fi que les serveurs du hangar.', 'corriger', 'Un objet connecté doit vivre dans un réseau séparé (VLAN objets).']];
  H.view('cafeteria-auto', {
    title: 'Cafétéria automatisée', icon: 'cafeteria-auto', sub: 'Distributeur, rendu de monnaie et borne connectée', zone: 'Vie et confort',
    render(v) {
      const K = 'h51-cafet-auto';
      let credit = 0, choix = null, rendu = null;
      const draw = msg => {
        const s = lire(K, { ventes: 0, algo: false });
        const d = decisions(v, 'h51-cafet-borne', BORNE, [['ok', '✅ C\'est bien'], ['corriger', '🔧 À corriger']], () => { earn('borne-securisee'); K$.gagner('borne', 6); });
        v.innerHTML = tete('cafeteria-auto', '🤖 Cafétéria automatisée', 'Ici, pas de serveur : un distributeur et une borne de commande connectée. Le distributeur doit rendre la monnaie avec le moins de pièces possible : c\'est un vrai problème d\'algorithmique (l\'algorithme glouton). Pour le café préparé à la main, il y a toujours la cafétéria des annexes.') + bulle(msg) +
          `<div class="grid2"><div class="card cf-distrib"><h3>🥤 Le distributeur</h3><div class="cf-vitrine">${PRODUITS.map(([e, n, p], i) => `<button class="cf-prod ${choix === i ? 'sel' : ''}" data-pr="${i}"><span>${e}</span><b>${n}</b><small>${(p / 100).toFixed(2).replace('.', ',')} €</small></button>`).join('')}</div>
              <p>Crédit : <b>${(credit / 100).toFixed(2).replace('.', ',')} €</b></p><div class="row" style="gap:5px;flex-wrap:wrap">${PIECES.map(p => `<button class="btn cf-piece" data-c="${p}">${p >= 100 ? p / 100 + ' €' : p + ' c'}</button>`).join('')}</div>
              <button class="btn primary" id="cf-buy" style="margin-top:8px">✅ Valider</button>${rendu ? `<p>🪙 Monnaie rendue : ${rendu.length ? rendu.map(p => `<span class="cf-coin">${p >= 100 ? p / 100 + '€' : p}</span>`).join('') : 'rien'}</p>` : ''}<p class="hint">Ventes : ${s.ventes}</p></div>
            <div class="card"><h3>🧮 Rendre la monnaie</h3><p>L'algorithme glouton prend toujours la plus grosse pièce possible : pour rendre 90 c, il donne 50 + 20 + 20. Avec nos pièces (2 €, 1 €, 50 c, 20 c, 10 c), il trouve toujours le minimum.</p><p>Mais avec des pièces de 1, 3 et 4, pour rendre 6, il donne 4 + 1 + 1 (3 pièces), alors que 3 + 3 en suffisent. Combien de pièces au minimum faut-il pour rendre 6 avec 1, 3 et 4 ?</p><div class="row" style="gap:5px">${[1, 2, 3].map(n => `<button class="btn" data-al="${n}">${n}</button>`).join('')}</div>${s.algo ? '<p>✅ Bien vu : le glouton n\'est pas toujours optimal, il faut alors la programmation dynamique.</p>' : ''}</div></div>
          <div class="card"><h3>🖥️ La borne de commande connectée</h3>${d.html}</div>`;
        d.lier(draw);
        H.$$('[data-pr]', v).forEach(b => b.onclick = () => { choix = +b.dataset.pr; rendu = null; draw(); });
        H.$$('[data-c]', v).forEach(b => b.onclick = () => { credit += +b.dataset.c; draw(); });
        H.$('#cf-buy', v).onclick = () => { if (choix == null) return draw(['faute', 'Choisis d\'abord un produit.']); const p = PRODUITS[choix][2]; if (credit < p) return draw(['faute', `Il manque ${((p - credit) / 100).toFixed(2).replace('.', ',')} €.`]); let reste = credit - p; rendu = []; for (const pc of PIECES) while (reste >= pc) { rendu.push(pc); reste -= pc; } const s2 = lire(K, { ventes: 0 }); s2.ventes++; ecrire(K, s2); const m = ['ok', `${PRODUITS[choix][0]} ${PRODUITS[choix][1]} servi !`]; credit = 0; choix = null; K$.gagner('vente-' + jour(), 2); log('Cafétéria automatisée : achat au distributeur'); draw(m); };
        H.$$('[data-al]', v).forEach(b => b.onclick = () => { if (+b.dataset.al !== 2) return draw(['faute', '✘ Cherche une combinaison avec des pièces de 3.']); const s2 = lire(K, {}); s2.algo = true; ecrire(K, s2); earn('glouton'); K$.gagner('glouton', 5); draw(['ok', '✔ 3 + 3 : deux pièces suffisent.']); });
      };
      draw();
    },
  });

  /* ======================= 83. SALLE DE REPOS ======================= */
  H.view('salle-repos', {
    title: 'Salle de repos', icon: 'salle-repos', sub: 'Respiration, pomodoro et micro-sieste', zone: 'Vie et confort',
    render(v) {
      const K = 'h51-repos';
      let resp = null, pomo = null, tic = null;
      const draw = msg => {
        const s = lire(K, { cycles: 0, pomodoros: 0 });
        v.innerHTML = tete('salle-repos', '🛋️ Salle de repos', 'Des poufs, une lumière tamisée et un panneau « chut ». Après une longue analyse, on vient ici souffler quelques minutes. Pour les mini-jeux et la musique, c\'est la salle de détente.') + bulle(msg) +
          `<div class="grid2"><div class="card sr-resp"><h3>🌬️ Respirer au rythme du cercle</h3><p class="hint">Inspire quand le cercle grandit, expire quand il rétrécit : 5 secondes chacun, pendant une minute.</p><div class="sr-cercle ${resp ? 'actif' : ''}"><span id="sr-txt">${resp ? 'Inspire…' : 'Prêt ?'}</span></div><button class="btn primary" id="sr-go">${resp ? '⏹ Arrêter' : '▶ Commencer (1 min)'}</button><p class="hint">Minutes de respiration : ${s.cycles}</p></div>
            <div class="card"><h3>🍅 Minuteur pomodoro</h3><p>25 minutes de travail concentré, puis 5 minutes de pause : la méthode aide à tenir une longue session d'analyse sans s'épuiser.</p><p class="sr-chrono" id="sr-ch">${pomo ? '' : '25:00'}</p><div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn primary" id="sr-p">${pomo ? '⏹ Arrêter' : '▶ 25 min de travail'}</button><button class="btn" id="sr-pause">☕ 5 min de pause</button><button class="btn" id="sr-sieste">😴 Micro-sieste 15 min</button></div><p class="hint">Pomodoros terminés : ${s.pomodoros}</p></div></div>`;
        H.$('#sr-go', v).onclick = () => { if (resp) { clearInterval(resp.t); resp = null; return draw(); } resp = { debut: Date.now() }; draw(); const txt = () => H.$('#sr-txt', v); resp.t = setInterval(() => { if (!ici('salle-repos') || !resp) return clearInterval(resp?.t); const e = (Date.now() - resp.debut) / 1000; if (txt()) txt().textContent = Math.floor(e / 5) % 2 ? 'Expire…' : 'Inspire…'; if (e >= 60) { clearInterval(resp.t); resp = null; const s2 = lire(K, { cycles: 0 }); s2.cycles++; ecrire(K, s2); if (s2.cycles >= 3) earn('zen-hangar'); K$.gagner('resp-' + jour(), 3); log('Salle de repos : une minute de respiration'); draw(['ok', '🌿 Une minute de calme. Tu peux reprendre.']); } }, 500); };
        const lance = (min, nom, fin) => { clearInterval(tic); pomo = { fin: Date.now() + min * 60e3, nom }; draw(); tic = setInterval(() => { if (!ici('salle-repos')) return clearInterval(tic); const r = Math.max(0, pomo.fin - Date.now()), c = H.$('#sr-ch', v); if (c) c.textContent = `${pomo.nom} · ${String(Math.floor(r / 60e3)).padStart(2, '0')}:${String(Math.floor(r / 1000) % 60).padStart(2, '0')}`; if (!r) { clearInterval(tic); pomo = null; fin?.(); draw(['ok', `⏰ ${nom} terminé.`]); } }, 500); };
        H.$('#sr-p', v).onclick = () => { if (pomo) { clearInterval(tic); pomo = null; return draw(); } lance(25, 'Travail', () => { const s2 = lire(K, { pomodoros: 0 }); s2.pomodoros++; ecrire(K, s2); earn('pomodoro'); K$.gagner('pomo-' + s2.pomodoros, 2); log('Salle de repos : pomodoro terminé'); }); };
        H.$('#sr-pause', v).onclick = () => lance(5, 'Pause');
        H.$('#sr-sieste', v).onclick = () => lance(15, 'Micro-sieste');
      };
      draw();
    },
  });

  /* ======================= 84. INFIRMERIE ======================= */
  const NUM = [['15', 'SAMU : urgence médicale'], ['18', 'Pompiers : incendie, accident, secours'], ['17', 'Police secours'], ['112', 'Numéro d\'urgence européen, depuis n\'importe quel téléphone'], ['114', 'Urgences par SMS ou visio, pour les personnes sourdes ou qui ne peuvent pas parler']];
  const TROUSSE = [['Pansements adhésifs', '2027-08'], ['Compresses stériles', '2025-11'], ['Bande de gaze', '2028-01'], ['Gants jetables', '2029-03'], ['Solution antiseptique', '2026-10'], ['Couverture de survie', '2031-01'], ['Sérum physiologique', '2026-05']];
  const ERGO = [['e1', 'Le haut de l\'écran est à hauteur des yeux, à une longueur de bras.', 'ok', 'Bonne position : la nuque reste droite.'], ['e2', 'Écran face à une fenêtre lumineuse.', 'mal', 'Éblouissement : on place l\'écran perpendiculaire à la fenêtre.'], ['e3', 'Toutes les 20 minutes, regarder à 6 mètres pendant 20 secondes.', 'ok', 'La règle 20-20-20 repose les yeux.'], ['e4', 'Ordinateur portable posé à plat, la tête penchée en avant toute la journée.', 'mal', 'On le surélève et on ajoute un clavier séparé.']];
  H.view('infirmerie', {
    title: 'Infirmerie du hangar', icon: 'infirmerie', sub: 'Numéros d\'urgence, trousse et ergonomie', zone: 'Vie et confort',
    render(v) {
      const K = 'h51-infirmerie';
      const draw = msg => {
        const s = lire(K, { num: {}, perime: {}, trousse: false });
        const d = decisions(v, 'h51-infirmerie-ergo', ERGO, [['ok', '👍 Bonne pratique'], ['mal', '👎 À corriger']], () => { earn('ergonome'); K$.gagner('ergo', 5); });
        const auj = new Date().toISOString().slice(0, 7);
        v.innerHTML = tete('infirmerie', '🩹 Infirmerie du hangar', 'Une petite pièce claire avec un lit, une armoire à pharmacie et les affiches des gestes qui sauvent. L\'infirmerie ne remplace pas un médecin : en cas d\'urgence, on appelle les secours. Ici, on apprend surtout à prévenir.') + bulle(msg) +
          `<div class="grid2"><div class="card"><h3>📞 Les numéros d'urgence</h3><p class="hint">Associe chaque numéro à son service.</p>${NUM.map(([n, t], i) => `<div class="pd-d ${s.num[i] ? (s.num[i] === n ? 'bon' : 'faux') : ''}"><span>${t}</span><select data-n="${i}"><option value="">—</option>${['15', '17', '18', '112', '114'].map(x => `<option ${s.num[i] === x ? 'selected' : ''}>${x}</option>`).join('')}</select></div>`).join('')}</div>
            <div class="card"><h3>🧰 La trousse de secours</h3><p class="hint">Nous sommes en ${auj.split('-').reverse().join('/')}. Coche les produits périmés à remplacer.</p>${TROUSSE.map(([n, d2], i) => `<label class="rc-l ${s.trousse ? (d2 < auj ? 'ia-mort' : 'ia-sur') : ''}"><input type="checkbox" data-pe="${i}" ${s.perime[i] ? 'checked' : ''} ${s.trousse ? 'disabled' : ''}> ${n} <small class="hint" style="margin-left:auto">péremption ${d2.split('-').reverse().join('/')}</small></label>`).join('')}${s.trousse ? '<p>✅ Trousse remise à jour.</p>' : '<button class="btn" id="if-tr">Valider</button>'}</div></div>
          <div class="card"><h3>🖥️ Ergonomie du poste de travail</h3>${d.html}</div>`;
        d.lier(draw);
        H.$$('[data-n]', v).forEach(c => c.onchange = () => { const s2 = lire(K, { num: {} }); s2.num[c.dataset.n] = c.value; ecrire(K, s2); if (NUM.every(([n], i) => s2.num[i] === n) && K$.gagner('numeros', 5)) { earn('gestes-urgence'); log('Infirmerie : numéros d\'urgence connus'); return draw(['ok', '✔ Les cinq numéros sont justes. En cas de doute, le 112 marche partout en Europe.']); } draw(); });
        H.$$('[data-pe]', v).forEach(c => c.onchange = () => { const s2 = lire(K, { perime: {} }); s2.perime[c.dataset.pe] = c.checked; ecrire(K, s2); });
        const tr = H.$('#if-tr', v); if (tr) tr.onclick = () => { const s2 = lire(K, { perime: {}, trousse: false }), err = TROUSSE.filter(([, d2], i) => !!s2.perime[i] !== (d2 < auj)).length; if (err) return draw(['faute', `✘ ${err} erreur(s) : compare chaque date au mois en cours.`]); s2.trousse = true; ecrire(K, s2); K$.gagner('trousse', 4); draw(['ok', '✔ Les produits périmés sont remplacés.']); };
      };
      draw();
    },
  });

  /* ======================= 85. VESTIAIRES ======================= */
  const CASIERS = [['01', 'Inès', '7291'], ['02', 'Hugo', '1234'], ['03', 'Karim', '0000'], ['04', 'Margot', '1503'], ['05', 'Léa', '8462'], ['06', 'Tom', '2006'], ['07', 'Sofia', '5918'], ['08', 'Yanis', '1111']];
  const faible = c => /^(\d)\1{3}$/.test(c) || '0123456789876543210'.includes(c) || /^(19|20)\d\d$/.test(c) || /^(0[1-9]|[12]\d|3[01])(0[1-9]|1[0-2])$/.test(c);
  H.view('vestiaires', {
    title: 'Vestiaires du personnel', icon: 'vestiaires', sub: 'Casiers et codes trop faciles', zone: 'Vie et confort',
    render(v) {
      const K = 'h51-vestiaires';
      const draw = msg => {
        const s = lire(K, { m: {}, ok: false, mon: '' });
        v.innerHTML = tete('vestiaires', '🧥 Vestiaires du personnel', 'Une rangée de casiers métalliques à code. Le responsable sécurité a fait un audit surprise : il a relevé les codes choisis par chacun. Un code de casier, c\'est comme un code PIN : les plus courants se devinent en quelques essais.') + bulle(msg) +
          `<div class="grid2"><div class="card"><h3>🔢 Les codes relevés</h3><div class="ve-casiers">${CASIERS.map(([n, q, c]) => `<label class="ve-casier ${s.ok ? (faible(c) ? 'faible' : 'fort') : ''}"><input type="checkbox" data-c="${n}" ${s.m[n] ? 'checked' : ''} ${s.ok ? 'disabled' : ''}><b>${n}</b><small>${q}</small><code>${c}</code></label>`).join('')}</div>
              ${s.ok ? '<p class="hint">Faibles : suites (1234), chiffres répétés (0000, 1111), années (2006) et dates de naissance au format JJMM (1503).</p>' : '<button class="btn primary" id="ve-go">Signaler les codes faibles</button>'}</div>
            <div class="card"><h3>🔐 Choisir le code de ton casier</h3><input id="ve-mon" inputmode="numeric" maxlength="4" placeholder="0000" value="${esc(s.mon)}" style="font-family:var(--mono);font-size:20px;width:120px"><button class="btn" id="ve-ok">Enregistrer</button>${s.mon ? `<p>${faible(s.mon) ? '⚠️ Ce code fait partie des plus faciles à deviner.' : '✅ Code solide pour un casier.'}</p>` : ''}<p class="hint">Et dans un vestiaire, on compose son code en cachant le clavier : regarder par-dessus l'épaule (le « shoulder surfing ») reste l'attaque la plus simple.</p></div></div>`;
        H.$$('[data-c]', v).forEach(c => c.onchange = () => { const s2 = lire(K, { m: {} }); s2.m[c.dataset.c] = c.checked; ecrire(K, s2); });
        const go = H.$('#ve-go', v); if (go) go.onclick = () => { const s2 = lire(K, { m: {} }), err = CASIERS.filter(([n, , c]) => !!s2.m[n] !== faible(c)).length; if (err) return draw(['faute', `✘ ${err} erreur(s). Pense aux suites, aux répétitions, aux années et aux dates.`]); s2.ok = true; ecrire(K, s2); earn('casiers'); K$.gagner('casiers', 6); log('Vestiaires : codes de casiers faibles repérés'); draw(['ok', '✔ Cinq codes faibles sur huit : rappel envoyé à toute l\'équipe.']); };
        H.$('#ve-ok', v).onclick = () => { const c = H.$('#ve-mon', v).value.trim(); if (!/^\d{4}$/.test(c)) return draw(['faute', 'Il faut 4 chiffres.']); const s2 = lire(K, {}); s2.mon = c; ecrire(K, s2); draw(); };
      };
      draw();
    },
  });

  /* ======================= 86. SALLE DE SPORT ======================= */
  const ETIR = [['🙆', 'Étirement de la nuque', 'Incline doucement la tête vers une épaule, puis l\'autre.'], ['🤷', 'Haussements d\'épaules', 'Monte les épaules vers les oreilles, puis relâche.'], ['🙌', 'Étirement des bras', 'Mains jointes au-dessus de la tête, pousse vers le plafond.'], ['🤲', 'Poignets', 'Bras tendu, paume vers l\'avant, tire doucement les doigts.'], ['🧍', 'Debout', 'Lève-toi et marche une minute : le corps n\'est pas fait pour rester assis.']];
  H.view('salle-sport', {
    title: 'Salle de sport', icon: 'salle-sport', sub: 'Étirements de bureau et défi d\'équipe', zone: 'Vie et confort',
    render(v) {
      const K = 'h51-sport';
      let i = -1, tic = null;
      const draw = msg => {
        const s = lire(K, { seances: 0, pas: {} }), eq = (H.employes?.EMP || []).slice(0, 6).map(e => [e[1].split(' ')[0], 3000 + hash(e[0] + jour()) % 9000]), moi = s.pas[jour()] || 0;
        const classement = [...eq, ['Toi', moi]].sort((a, b) => b[1] - a[1]);
        v.innerHTML = tete('salle-sport', '🏋️ Salle de sport', 'Des tapis, deux vélos d\'appartement et un grand miroir. Quand on passe ses journées devant un écran, quelques minutes de mouvement changent tout. Pas de performance ici : juste bouger.') + bulle(msg) +
          `<div class="grid2"><div class="card"><h3>🧘 Routine de 5 étirements</h3>${i < 0 ? `<p>Cinq mouvements doux de 20 secondes chacun, faisables à son bureau.</p><button class="btn primary" id="sp-go">▶ Commencer</button>` : i >= ETIR.length ? '<p>✅ Routine terminée. Tes épaules te remercient.</p><button class="btn" id="sp-go">🔁 Recommencer</button>' : `<div class="sp-mvt"><span>${ETIR[i][0]}</span><b>${ETIR[i][1]}</b><p>${ETIR[i][2]}</p><p class="sr-chrono" id="sp-ch">20</p><small>${i + 1} / ${ETIR.length}</small></div>`}<p class="hint">Séances faites : ${s.seances}</p></div>
            <div class="card"><h3>👟 Défi des pas de l'équipe</h3><p class="hint">Ajoute tes pas de la journée (en marchant dans le hangar ou ailleurs).</p><div class="row" style="gap:5px">${[500, 1000, 2000].map(n => `<button class="btn" data-pas="${n}">+${n.toLocaleString('fr-FR')}</button>`).join('')}</div>
              <ol class="sp-class">${classement.map(([n, p]) => `<li class="${n === 'Toi' ? 'moi' : ''}"><b>${n}</b><span>${p.toLocaleString('fr-FR')} pas</span></li>`).join('')}</ol></div></div>`;
        const g = H.$('#sp-go', v); if (g) g.onclick = () => { i = 0; draw(); etape(); };
        H.$$('[data-pas]', v).forEach(b => b.onclick = () => { const s2 = lire(K, { pas: {} }); s2.pas[jour()] = (s2.pas[jour()] || 0) + +b.dataset.pas; ecrire(K, s2); if (s2.pas[jour()] >= 10000) earn('dix-mille-pas'); draw(); });
      };
      const etape = () => { clearInterval(tic); let t = 20; tic = setInterval(() => { if (!ici('salle-sport')) return clearInterval(tic); t--; const c = H.$('#sp-ch', v); if (c) c.textContent = t; if (t <= 0) { clearInterval(tic); i++; if (i >= ETIR.length) { const s2 = lire(K, { seances: 0 }); s2.seances++; ecrire(K, s2); earn('etirements'); K$.gagner('sport-' + jour(), 3); log('Salle de sport : routine d\'étirements terminée'); } draw(); if (i < ETIR.length) etape(); } }, 1000); };
      draw();
    },
  });

  /* ======================= 87. BIBLIOTHÈQUE TECHNIQUE ======================= */
  const RFC = [['791', 'IP (le protocole Internet)'], ['793', 'TCP'], ['768', 'UDP'], ['1035', 'DNS'], ['5321', 'SMTP (envoi de courriels)'], ['8446', 'TLS 1.3']];
  const LIVRES = [['Practical Malware Analysis', 'M. Sikorski, A. Honig', 'Analyse de logiciels malveillants'], ['The Web Application Hacker\'s Handbook', 'D. Stuttard, M. Pinto', 'Sécurité des applications web'], ['Applied Cryptography', 'B. Schneier', 'Cryptographie'], ['The Practice of Network Security Monitoring', 'R. Bejtlich', 'Détection et surveillance réseau'], ['Hacking: The Art of Exploitation', 'J. Erickson', 'Bas niveau, mémoire et exploitation'], ['Guide d\'hygiène informatique', 'ANSSI', 'Bonnes pratiques de base, en français']];
  H.view('bibliotheque', {
    title: 'Bibliothèque technique', icon: 'bibliotheque', sub: 'RFC, classiques et emprunts', zone: 'Vie et confort',
    render(v) {
      const K = 'h51-bibli';
      let sel = null;
      const draw = msg => {
        const s = lire(K, { rfc: {}, prets: {} }), ordreRFC = [...RFC].sort((a, b) => hash('r' + a[1]) - hash('r' + b[1]));
        v.innerHTML = tete('bibliotheque', '📚 Bibliothèque technique', 'Des étagères jusqu\'au plafond, une échelle à roulettes et un fauteuil qui grince. On y trouve les RFC, les textes qui définissent les protocoles d\'Internet, et les grands classiques de la sécurité.') + bulle(msg) +
          `<div class="grid2"><div class="card"><h3>📜 À quel protocole correspond chaque RFC ?</h3><p class="hint">Clique un numéro, puis son protocole.</p><div class="tr-col"><div>${RFC.map(([n]) => `<button class="btn ${s.rfc[n] ? 'bon' : sel === n ? 'primary' : ''}" data-r="${n}" ${s.rfc[n] ? 'disabled' : ''}>RFC ${n}</button>`).join('')}</div><div>${ordreRFC.map(([n, t]) => `<button class="btn ${s.rfc[n] ? 'bon' : ''}" data-t="${n}" ${s.rfc[n] ? 'disabled' : ''}>${t}</button>`).join('')}</div></div><p class="hint">Les RFC sont gratuites et publiques : on les lit sur le site de l'IETF.</p></div>
            <div class="card"><h3>📖 Les classiques à emprunter</h3>${LIVRES.map(([t, a, th], i) => `<div class="bi-livre ${s.prets[i] ? 'prete' : ''}"><span class="bi-dos" style="--c:${['#ff6b6b', '#4da3ff', '#ffcb3b', '#5ed38a', '#9d4edd', '#ff8a5b'][i]}"></span><div><b>${t}</b><small>${a} · ${th}</small></div><button class="btn" data-l="${i}">${s.prets[i] ? '↩ Rendre' : '📥 Emprunter'}</button></div>`).join('')}</div></div>`;
        H.$$('[data-r]', v).forEach(b => b.onclick = () => { sel = b.dataset.r; draw(); });
        H.$$('[data-t]', v).forEach(b => b.onclick = () => { if (!sel) return; if (b.dataset.t !== sel) { sel = null; return draw(['faute', '✘ Ce n\'est pas ce protocole.']); } const s2 = lire(K, { rfc: {}, prets: {} }); s2.rfc[sel] = 1; sel = null; ecrire(K, s2); if (RFC.every(([n]) => s2.rfc[n]) && K$.gagner('rfc', 6)) { earn('lecteur-rfc'); log('Bibliothèque : six RFC associées à leur protocole'); return draw(['ok', '✔ Les six RFC sont classées.']); } draw(); });
        H.$$('[data-l]', v).forEach(b => b.onclick = () => { const s2 = lire(K, { rfc: {}, prets: {} }), i = b.dataset.l; s2.prets[i] = !s2.prets[i]; ecrire(K, s2); if (Object.values(s2.prets).filter(Boolean).length >= 3) earn('rat-de-bibli'); log(`Bibliothèque : ${s2.prets[i] ? 'emprunt' : 'retour'} de « ${LIVRES[i][0]} »`); draw(); });
      };
      draw();
    },
  });

  /* ======================= 88. COWORKING ======================= */
  const BUREAU = [['postit', 175, 40, '📝', 'Post-it collé sur l\'écran : « wifi : H51-Pr0d! »', true], ['ecran', 120, 70, '🔓', 'Session ouverte, personne au bureau', true], ['cle', 60, 120, '🔑', 'Clé USB « Sauvegarde clients » oubliée', true], ['doc', 250, 118, '📄', 'Contrat imprimé « CONFIDENTIEL » laissé face visible', true], ['plante', 300, 70, '🪴', 'Une plante verte', false], ['tasse', 215, 120, '☕', 'Une tasse de café', false], ['casque', 30, 80, '🎧', 'Un casque audio', false]];
  H.view('coworking', {
    title: 'Espace de coworking', icon: 'coworking', sub: 'Postes libres et bureau propre', zone: 'Vie et confort',
    render(v) {
      const K = 'h51-coworking';
      const draw = msg => {
        const s = lire(K, { poste: '', vus: {}, fautes: 0 }), places = Array.from({ length: 12 }, (_, i) => ({ id: 'P' + (i + 1), pris: hash('pl' + i + jour()) % 3 === 0 }));
        const trouves = BUREAU.filter(b => b[5] && s.vus[b[0]]).length;
        v.innerHTML = tete('coworking', '💻 Espace de coworking', 'Un grand plateau lumineux avec des postes libres : on réserve sa place pour la journée. La règle d\'or du coworking : le « bureau propre ». En partant, on ne laisse rien qui puisse servir à quelqu\'un de mal intentionné.') + bulle(msg) +
          `<div class="grid2"><div class="card"><h3>🪑 Réserver un poste</h3><div class="cw-plan">${places.map(p => `<button class="cw-poste ${p.pris ? 'pris' : ''} ${s.poste === p.id + jour() ? 'moi' : ''}" data-p="${p.id}" ${p.pris ? 'disabled' : ''}>${s.poste === p.id + jour() ? '🧑' : p.pris ? '👤' : p.id}</button>`).join('')}</div><p class="hint">${s.poste.endsWith(jour()) ? `Ton poste aujourd'hui : ${s.poste.replace(jour(), '')}` : 'Clique un poste libre.'}</p></div>
            <div class="card"><h3>🧹 Contrôle « bureau propre »</h3><p class="hint">Un collègue est parti déjeuner. Clique les ${BUREAU.filter(b => b[5]).length} problèmes sur son bureau.</p><svg viewBox="0 0 340 160" class="cw-bureau"><rect width="340" height="160" fill="#ffe6b8"/><rect x="10" y="100" width="320" height="16" rx="4" fill="#d9a35a" stroke="${INK}" stroke-width="3"/><rect x="95" y="20" width="110" height="72" rx="6" fill="#2b2340" stroke="${INK}" stroke-width="3"/><rect x="102" y="27" width="96" height="58" rx="3" fill="#bfe6ff"/><path d="M150 92v8M130 100h40" stroke="${INK}" stroke-width="4"/>${BUREAU.map(([id, x, y, e]) => `<text x="${x}" y="${y}" font-size="26" text-anchor="middle" data-o="${id}" style="cursor:pointer" class="${s.vus[id] ? 'cw-vu' : ''}">${e}</text>`).join('')}</svg>
              <ul class="cm-fil">${BUREAU.filter(b => s.vus[b[0]]).map(b => `<li>${b[5] ? '⚠️' : '✅'} ${b[4]}</li>`).join('') || '<li class="hint">Rien d\'inspecté.</li>'}</ul><p class="hint">${trouves} / 4 problèmes · fausses alertes : ${s.fautes}</p></div></div>`;
        H.$$('[data-p]', v).forEach(b => b.onclick = () => { const s2 = lire(K, {}); s2.poste = b.dataset.p + jour(); ecrire(K, s2); log(`Coworking : poste ${b.dataset.p} réservé`); draw(['ok', `✔ Poste ${b.dataset.p} réservé pour la journée.`]); });
        H.$$('[data-o]', v).forEach(t => t.onclick = () => { const o = BUREAU.find(b => b[0] === t.dataset.o), s2 = lire(K, { vus: {}, fautes: 0 }); if (s2.vus[o[0]]) return; s2.vus[o[0]] = 1; if (!o[5]) s2.fautes++; ecrire(K, s2); if (BUREAU.filter(b => b[5]).every(b => s2.vus[b[0]])) { earn('bureau-propre'); K$.gagner('clean', 6); log('Coworking : contrôle bureau propre réussi'); return draw(['ok', '✔ Les quatre problèmes sont trouvés : mot de passe affiché, session ouverte, clé USB et document confidentiel.']); } draw(o[5] ? ['faute', '⚠️ ' + o[4]] : ['ok', '✅ ' + o[4] + ' : rien à signaler.']); });
      };
      draw();
    },
  });

  /* ======================= 89. JARDIN INTÉRIEUR ======================= */
  const MOTS = ['fougère', 'bambou', 'mousse', 'galet', 'ruisseau', 'lierre', 'orchidée', 'cactus', 'lotus', 'saule', 'trèfle', 'jasmin', 'sauge', 'menthe', 'iris', 'olivier', 'cyprès', 'pivoine', 'tulipe', 'érable', 'figuier', 'lavande', 'bruyère', 'cèdre', 'roseau', 'nénuphar', 'bonsaï', 'myrtille', 'chèvrefeuille', 'coquelicot', 'tournesol', 'pommier'];
  H.view('jardin-interieur', {
    title: 'Jardin intérieur', icon: 'jardin-interieur', sub: 'Plantes, calme et phrases de passe', zone: 'Vie et confort',
    render(v) {
      const K = 'h51-jardin';
      let n = 4, phrase = null;
      const draw = msg => {
        const s = lire(K, { arrose: '', phrases: 0 }), arrose = s.arrose === jour();
        const bits = (n * Math.log2(MOTS.length)), essais = 2 ** bits / 1e10, duree = essais < 60 ? `${Math.round(essais)} s` : essais < 3600 ? `${Math.round(essais / 60)} min` : essais < 86400 * 365 ? `${Math.round(essais / 86400)} jours` : `${Math.round(essais / (86400 * 365)).toLocaleString('fr-FR')} ans`;
        v.innerHTML = tete('jardin-interieur', '🌿 Jardin intérieur', 'Au cœur du hangar, un patio vitré avec un bassin, des fougères et un petit pont. Le jardinier a eu une idée : les mots de ses plantes font d\'excellentes phrases de passe. La serre du toit, elle, fait pousser les plantes en temps réel.') + bulle(msg) +
          `<div class="grid2"><div class="card ji-jardin ${arrose ? 'arrose' : ''}"><svg viewBox="0 0 320 160"><rect width="320" height="160" fill="#c9f2e6"/><ellipse cx="200" cy="125" rx="80" ry="20" fill="#7fd0ff" stroke="${INK}" stroke-width="3"/><path d="M150 120q50 -30 100 0" fill="none" stroke="#b7843f" stroke-width="6"/>${[40, 80, 120, 280].map((x, i) => `<g transform="translate(${x} 140)"><path d="M0 0c-4 -20 0 -40 ${i % 2 ? 10 : -8} -${arrose ? 60 : 44}" stroke="#22a45d" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="${i % 2 ? 10 : -8}" cy="-${arrose ? 60 : 44}" r="${arrose ? 12 : 9}" fill="${['#ff6bd5', '#ffcb3b', '#5ed38a', '#ff8a5b'][i]}" stroke="${INK}" stroke-width="2.5"/></g>`).join('')}<path d="M0 140h320" stroke="${INK}" stroke-width="3"/></svg>
              ${arrose ? '<p>💧 Le jardin est arrosé pour aujourd\'hui.</p>' : '<button class="btn primary" id="ji-eau">💧 Arroser le jardin</button>'}</div>
            <div class="card"><h3>🌱 Générateur de phrases de passe</h3><p>Une phrase de passe, ce sont plusieurs mots tirés vraiment au hasard : facile à retenir, longue à deviner. Ici, ${MOTS.length} mots de jardin.</p><label class="sx-l">Nombre de mots : <b>${n}</b><input type="range" min="2" max="7" value="${n}" id="ji-n"></label><button class="btn primary" id="ji-gen">🎲 Tirer une phrase</button>${phrase ? `<p class="ji-phrase">${phrase.join('-')}</p>` : ''}
              <div class="stats ia-st"><div class="stat"><b>${Math.round(bits)} bits</b><span>d'entropie (${n} × log₂ ${MOTS.length})</span></div><div class="stat"><b>${duree}</b><span>pour tout essayer à 10 milliards d'essais/s</span></div></div><p class="hint">Avec une vraie liste de 7 776 mots (méthode Diceware), 6 mots donnent environ 77 bits. Le tirage utilise crypto.getRandomValues, le hasard cryptographique du navigateur.</p></div></div>`;
        const e = H.$('#ji-eau', v); if (e) e.onclick = () => { const s2 = lire(K, {}); s2.arrose = jour(); ecrire(K, s2); K$.gagner('eau-' + jour(), 2); log('Jardin intérieur : plantes arrosées'); draw(['ok', '🌸 Les plantes se redressent.']); };
        H.$('#ji-n', v).oninput = ev => { n = +ev.target.value; phrase = null; draw(); };
        H.$('#ji-gen', v).onclick = () => { const a = new Uint32Array(n); crypto.getRandomValues(a); phrase = [...a].map(x => MOTS[x % MOTS.length]); const s2 = lire(K, { phrases: 0 }); s2.phrases++; ecrire(K, s2); if (n >= 5) earn('phrase-de-passe'); K$.gagner('phrase', 3); draw(); };
      };
      draw();
    },
  });

  /* ======================= 90. DORTOIR DES ÉQUIPES DE NUIT ======================= */
  const JOURS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
  const AGENTS = [['ines', 'Inès'], ['karim', 'Karim'], ['sofia', 'Sofia'], ['lea', 'Léa']];
  H.view('dortoir', {
    title: 'Dortoir des équipes de nuit', icon: 'dortoir', sub: 'Planning d\'astreinte et repos', zone: 'Vie et confort',
    render(v) {
      const K = 'h51-dortoir';
      const draw = msg => {
        const s = lire(K, { plan: {}, ok: false }), plan = s.plan;
        const nb = id => JOURS.filter((_, j) => plan[j] === id).length;
        const consec = id => { let m = 0, c = 0; JOURS.forEach((_, j) => { c = plan[j] === id ? c + 1 : 0; m = Math.max(m, c); }); return m; };
        const pb = [...JOURS.map((d, j) => !plan[j] ? `${d} : personne de nuit` : null), ...AGENTS.map(([id, n]) => consec(id) > 2 ? `${n} : plus de 2 nuits d'affilée` : null), ...AGENTS.map(([id, n]) => nb(id) > 2 ? `${n} : plus de 2 nuits dans la semaine` : null), plan[0] === 'karim' ? 'Karim : il travaille de jour le lundi (6 h - 15 h), pas de nuit le même jour' : null].filter(Boolean);
        v.innerHTML = tete('dortoir', '🌙 Dortoir des équipes de nuit', 'Quelques lits superposés, des rideaux occultants et un panneau « silence, on dort ». Le SOC tourne 24 h sur 24 : chaque nuit, un analyste reste d\'astreinte. Un bon planning protège la sécurité… et le sommeil des équipes.') + bulle(msg) +
          `<div class="card"><h3>🗓️ Planning des nuits de la semaine</h3><p class="hint">Règles : une personne chaque nuit, pas plus de 2 nuits d'affilée, pas plus de 2 nuits par semaine, et Karim travaille de jour le lundi.</p>
            <div class="do-plan">${JOURS.map((d, j) => `<div class="do-jour"><b>${d}</b><select data-j="${j}"><option value="">—</option>${AGENTS.map(([id, n]) => `<option value="${id}" ${plan[j] === id ? 'selected' : ''}>${n}</option>`).join('')}</select><span>${plan[j] ? '🛏️' : '·'}</span></div>`).join('')}</div>
            ${pb.length ? `<ul class="cm-fil">${pb.map(x => `<li>⚠️ ${x}</li>`).join('')}</ul>` : '<p>✅ Planning valide : chacun pourra dormir.</p>'}<button class="btn" id="do-rz">↺ Vider</button></div>
          <div class="card"><h3>📟 Escalade d'astreinte</h3><p>La nuit, une alerte critique suit une chaîne : l'analyste d'astreinte d'abord ; s'il ne répond pas en 15 minutes, son responsable ; puis la direction. Le dortoir est juste à côté du SOC pour gagner ces minutes.</p></div>`;
        H.$$('[data-j]', v).forEach(c => c.onchange = () => { const s2 = lire(K, { plan: {}, ok: false }); s2.plan[c.dataset.j] = c.value; ecrire(K, s2); const p = s2.plan, nb2 = id => JOURS.filter((_, j) => p[j] === id).length; let cmax = 0; AGENTS.forEach(([id]) => { let c2 = 0; JOURS.forEach((_, j) => { c2 = p[j] === id ? c2 + 1 : 0; cmax = Math.max(cmax, c2); }); }); const ok = JOURS.every((_, j) => p[j]) && cmax <= 2 && AGENTS.every(([id]) => nb2(id) <= 2) && p[0] !== 'karim'; if (ok && !s2.ok) { s2.ok = true; ecrire(K, s2); earn('planning-nuit'); K$.gagner('planning', 8); log('Dortoir : planning des nuits validé'); return draw(['ok', '✔ Planning valide pour toute la semaine.']); } draw(); });
        H.$('#do-rz', v).onclick = () => { ecrire(K, { plan: {}, ok: false }); draw(); };
      };
      draw();
    },
  });
})();
