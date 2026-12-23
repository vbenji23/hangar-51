// Intelligences (1/4) : 9. Atlas Shadow, 10. The AI Court.
(() => {
  const { lire, ecrire, bulle } = H.kit;
  const C = '#4f46e5', tete = H.kit.tete('Intelligences', '🧠', C), K$ = H.kit.caisse('h51-intel-gains');
  const log = t => H.journal?.log('ia', t), earn = b => H.journal?.earn(b);
  const go = v => H.$$('[data-go]', v).forEach(b => b.onclick = () => { location.hash = b.dataset.go; });
  const liens = l => `<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px">${l.map(([id, t]) => `<button class="btn" data-go="${id}">${t}</button>`).join('')}</div>`;
  H.intel = { gains: () => K$.total(), fin: () => { const b = H.journal?.data?.badges || {}; if (['ombre-arbitre', 'cour-ia', 'reveur', 'jumeaux-sync', 'atlas-evolue', 'voix-identifiee', 'fragments-complets', 'experimentateur'].every(x => b[x])) earn('esprit-du-hangar'); } };

  /* ======================= 9. ATLAS SHADOW ======================= */
  const DILEMMES = [
    ['ip', '🌙 Pic de connexions à 3 h du matin', 'Le pic de connexions de cette nuit est une attaque. Je propose de bloquer l\'adresse 10.0.5.20 tout de suite.', 'Regarde l\'inventaire avant de bloquer quoi que ce soit. 10.0.5.20, c\'est le NAS. Et 3 h, c\'est l\'heure de la sauvegarde.', 'Inventaire : 10.0.5.20 = NAS-SAUVEGARDE · tâche planifiée « backup-nuit » à 03:00.', 'ombre', 'Bloquer l\'adresse aurait coupé les sauvegardes. Toujours vérifier ce qu\'est un équipement avant d\'agir.'],
    ['mail', '✉️ Virement urgent du directeur', 'Ce mail du directeur demande un virement urgent à un nouveau fournisseur. Il vient de son adresse, je le transmets à la comptabilité.', 'Lis l\'adresse en entier. Ce n\'est pas hangar51.fr, c\'est h51-hangar.co. Et « urgent + nouveau RIB », c\'est la fraude au président classique.', 'Expéditeur : direction@h51-hangar.co · « Discrétion absolue, virement avant 17 h ».', 'ombre', 'Le nom affiché ne prouve rien : seul le domaine compte, et un changement de RIB se vérifie par téléphone.'],
    ['maj', '🔄 Les mises à jour automatiques', 'Les correctifs de sécurité doivent passer. Je propose de les tester d\'abord sur un petit groupe de machines, puis de les déployer partout.', 'Désactivons les mises à jour automatiques. Elles cassent toujours quelque chose.', 'Le mois dernier, une mise à jour a fait planter 3 postes sur 120. Le mois d\'avant, une faille non corrigée a été exploitée chez un voisin.', 'atlas', 'Ne plus corriger, c\'est laisser les failles ouvertes. Le groupe pilote limite le risque de casse.'],
    ['mdp', '🔑 Changer les mots de passe tous les 30 jours', 'Je recommande des mots de passe longs, avec la double authentification, et un changement seulement en cas de doute.', 'Imposons un changement tous les 30 jours. Les gens sont négligents, il faut les forcer.', 'Les recommandations actuelles (ANSSI, NIST) déconseillent les changements forcés réguliers : les gens finissent par écrire « Hiver2026! » puis « Printemps2026! ».', 'atlas', 'Forcer des changements fréquents donne des mots de passe prévisibles. Longueur et double authentification protègent mieux.'],
    ['ia99', '📈 Un détecteur « précis à 99 % »', 'Notre nouveau modèle de détection est précis à 99 %. On peut lui faire confiance et désactiver l\'ancien système.', 'Sur 10 000 événements, il y a 10 attaques. Un modèle qui répond toujours « normal » est précis à 99,9 %. Combien d\'attaques a-t-il vraiment trouvées ?', 'Résultat du test : 9 900 événements bien classés… mais seulement 2 attaques détectées sur 10.', 'ombre', 'Quand les attaques sont rares, la « précision » ne veut presque rien dire. Il faut regarder combien d\'attaques sont réellement trouvées.'],
    ['ram', '🦠 Le serveur infecté', 'Il faut isoler le serveur infecté du réseau, tout de suite.', 'Si tu l\'éteins ou le débranches trop vite, on perd ce qu\'il y a en mémoire vive : les preuves, peut-être la clé de chiffrement.', 'Le logiciel malveillant ne tourne qu\'en mémoire. Rien sur le disque.', 'deux', 'Les deux ont raison : on capture rapidement la mémoire vive, puis on isole le serveur, sans l\'éteindre.'],
  ];
  const PHRASES = ['Atlas est bien optimiste aujourd\'hui. Vérifie ses chiffres.', 'Moi, je ne fais confiance qu\'aux journaux.', 'Atlas a validé ça un peu vite, non ?', 'Une règle qu\'on ne teste jamais n\'est pas une règle.', 'Si tout le monde est d\'accord, c\'est que personne n\'a vérifié.'];
  addEventListener('hashchange', () => { if (!lire('h51-shadow', null) || Math.random() > .07 || /atlas-shadow/.test(location.hash)) return; setTimeout(() => H.toast?.(`🌑 <b>Ombre</b> : ${PHRASES[Math.floor(Math.random() * PHRASES.length)]} <a href="#atlas-shadow">répondre</a>`), 1500); });
  H.view('atlas-shadow', {
    title: 'Atlas Shadow', icon: 'atlas-shadow', sub: 'Une deuxième IA qui conteste Atlas', zone: 'Intelligences',
    render(v) {
      const st = () => Object.assign({ rep: {}, atlas: 0, ombre: 0 }, lire('h51-shadow', {}));
      const sv = s => ecrire('h51-shadow', s); let i = Math.min(Object.keys(st().rep).length, DILEMMES.length - 1);
      const draw = msg => {
        const s = st(), D = DILEMMES[i], fait = s.rep[D[0]], n = Object.keys(s.rep).length;
        v.innerHTML = tete('atlas-shadow', '🌑 Atlas Shadow', 'Une deuxième intelligence est apparue dans le système. Elle s\'appelle Ombre. Elle est sèche, méfiante, parfois désagréable… et elle conteste les décisions d\'Atlas. Parfois à raison, parfois non. C\'est à toi de trancher.') + bulle(msg) + `
          <div class="sh-score"><span>🤖 Atlas avait raison : <b>${s.atlas}</b></span><span>🌑 Ombre avait raison : <b>${s.ombre}</b></span><span>Dilemmes tranchés : <b>${n} / ${DILEMMES.length}</b></span></div>
          <div class="seg" style="flex-wrap:wrap;margin:8px 0">${DILEMMES.map((d, k) => `<button data-i="${k}" class="${k === i ? 'on' : ''}">${s.rep[d[0]] ? (s.rep[d[0]] === d[5] ? '✔' : '✖') : '•'} ${k + 1}</button>`).join('')}</div>
          <div class="card"><h3>${D[1]}</h3><div class="sh-duel"><div class="sh-bulle sh-atlas"><b>🤖 Atlas</b><p>${D[2]}</p></div><div class="sh-bulle sh-ombre"><b>🌑 Ombre</b><p>${D[3]}</p></div></div>
            <p class="sh-fait">📎 <b>Les faits :</b> ${D[4]}</p>
            ${fait ? `<div class="rc-fin"><b>${fait === D[5] ? '✔ Bien tranché.' : '✖ Ce n\'était pas le bon arbitrage.'}</b> ${D[6]}</div>${i < DILEMMES.length - 1 ? '<button class="btn primary" id="sh-suiv">➡️ Dilemme suivant</button>' : ''}` : `<div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn" data-r="atlas">🤖 Atlas a raison</button><button class="btn" data-r="ombre">🌑 Ombre a raison</button><button class="btn" data-r="deux">⚖️ Les deux ont raison</button></div>`}</div>
          ${n === DILEMMES.length ? `<div class="card rc-fin"><h3>🌑 Ombre te parle</h3><p>« Je ne suis pas là pour avoir raison. Je suis là pour qu'Atlas ne soit jamais le seul à décider. Une IA qui n'est jamais contredite finit par se tromper avec assurance. »</p><p class="hint">D'où vient Ombre ? Certains fragments de mémoire d'Atlas en parlent…</p></div>` : ''}` + liens([['memory-fragments', '🧩 Atlas Memory Fragments'], ['ghost-atlas', '👻 Ghost in Atlas'], ['atlas-personality', '🎭 Personnalité d\'Atlas'], ['ai-court', '⚖️ The AI Court']]);
        go(v);
        H.$$('[data-i]', v).forEach(b => b.onclick = () => { i = +b.dataset.i; draw(); });
        H.$$('[data-r]', v).forEach(b => b.onclick = () => {
          const s2 = st(); s2.rep[D[0]] = b.dataset.r; if (D[5] === 'atlas' || D[5] === 'deux') s2.atlas++; if (D[5] === 'ombre' || D[5] === 'deux') s2.ombre++; sv(s2);
          if (b.dataset.r === D[5]) K$.gagner('sh-' + D[0], 2);
          if (Object.keys(s2.rep).length === DILEMMES.length) { const bons = DILEMMES.filter(d => s2.rep[d[0]] === d[5]).length; log(`Atlas Shadow : ${bons} / ${DILEMMES.length} dilemmes bien tranchés`); earn('ombre-arbitre'); if (bons === DILEMMES.length) earn('ni-atlas-ni-ombre'); K$.gagner('sh-fin', 5); H.intel.fin(); }
          draw();
        });
        const su = H.$('#sh-suiv', v); if (su) su.onclick = () => { i++; draw(); };
      };
      draw();
    },
  });

  /* ======================= 10. THE AI COURT ======================= */
  const JUGES = [['themis', '⚖️', 'THÉMIS', 'Droit et conformité', '#2563eb'], ['vigie', '🛡️', 'VIGIE', 'Sécurité', '#dc2626'], ['ethos', '🫶', 'ÉTHOS', 'Éthique et personnes', '#16a34a'], ['plutus', '💶', 'PLUTUS', 'Budget', '#ca8a04'], ['opera', '⚙️', 'OPÉRA', 'Opérations', '#7c3aed']];
  const AFFAIRES = [
    ['rancon', '💀 Payer la rançon ?', 'Un rançongiciel a chiffré les serveurs de la logistique. Les attaquants demandent 200 000 €. Les sauvegardes hors ligne permettraient de tout restaurer en trois jours.',
      [['payer', 'Payer pour repartir vite'], ['restaurer', 'Ne pas payer, porter plainte et restaurer depuis les sauvegardes'], ['negocier', 'Négocier une remise avec les attaquants']],
      { themis: 'Il faut déposer plainte et notifier la CNIL si des données personnelles sont touchées, quoi qu\'on décide.', vigie: 'Payer ne garantit ni la clé, ni la suppression des données volées. Et on devient une cible connue.', ethos: 'Payer finance les prochaines attaques contre des hôpitaux ou des écoles.', plutus: '200 000 € tout de suite, contre trois jours d\'arrêt estimés à 90 000 €. Les sauvegardes coûtent moins cher.', opera: 'Trois jours, c\'est long, mais la restauration a déjà été testée. Je peux organiser un mode dégradé.' }, 'restaurer', 'L\'ANSSI et les forces de l\'ordre recommandent de ne pas payer. Les sauvegardes hors ligne testées font toute la différence.'],
    ['visage', '📸 La reconnaissance faciale pour pointer', 'La direction veut remplacer les badges par la reconnaissance faciale pour le pointage des horaires du personnel.',
      [['oui', 'Installer la reconnaissance faciale'], ['non', 'Garder les badges, sans biométrie pour le pointage'], ['volontaire', 'La biométrie, mais seulement pour la direction']],
      { themis: 'La biométrie est une donnée sensible. La CNIL considère qu\'elle est disproportionnée pour un simple contrôle des horaires.', vigie: 'Un badge volé se désactive. Un visage, on ne le change pas.', ethos: 'Filmer et analyser chaque visage chaque matin, pour des horaires ? C\'est beaucoup.', plutus: 'Le système coûte 60 000 €. Les badges marchent déjà.', opera: 'Les badges posent parfois problème quand on les oublie, mais une borne de secours règle ça.' }, 'non', 'Pour du pointage, la biométrie est en principe disproportionnée. On la réserve à des besoins de sécurité très particuliers.'],
    ['portes', '🚪 Donner les portes du bunker à Atlas', 'Atlas demande à piloter directement les portes du bunker, pour gagner du temps en cas d\'alerte.',
      [['tout', 'Lui donner le contrôle total'], ['valid', 'Atlas propose, un humain valide chaque ouverture'], ['rien', 'Interdire à Atlas tout accès aux portes']],
      { themis: 'En cas d\'accident, qui est responsable ? Il faut une personne identifiée pour chaque décision sensible.', vigie: 'Une IA qui lit des documents peut être manipulée par une instruction cachée dedans. Elle ne doit pas ouvrir seule.', ethos: 'Garder un humain dans la boucle, c\'est garder quelqu\'un qui assume.', plutus: 'Aucun coût dans les trois cas.', opera: 'Sans Atlas, on perd du temps. Avec une validation en un clic, on garde presque toute la rapidité.' }, 'valid', 'L\'IA prépare et propose, l\'humain décide pour les actions sensibles. C\'est exactement ce qui a manqué dans le Mirror World.'],
    ['faille', '🐞 Publier une faille', 'Une stagiaire a trouvé une faille grave dans un logiciel d\'un fournisseur, utilisé par des milliers d\'entreprises.',
      [['public', 'La publier tout de suite sur Internet'], ['coord', 'Prévenir l\'éditeur, lui laisser un délai pour corriger, puis publier'], ['secret', 'Ne rien dire à personne']],
      { themis: 'Prévenir l\'éditeur, c\'est le cadre de la divulgation coordonnée. Garder le secret laisse les autres victimes exposées.', vigie: 'Publier sans correctif, c\'est donner une arme aux attaquants.', ethos: 'Les milliers d\'utilisateurs ont le droit d\'être protégés, puis informés.', plutus: 'La publication coordonnée améliore la réputation du hangar.', opera: 'On garde une trace datée de nos échanges avec l\'éditeur.' }, 'coord', 'La divulgation coordonnée protège les utilisateurs : l\'éditeur corrige d\'abord, puis tout le monde est informé.'],
    ['mails', '📧 Lire les mails pour trouver une fuite', 'Des plans confidentiels ont fuité. Un responsable veut lire tous les mails du personnel pour trouver le coupable.',
      [['tous', 'Lire tous les mails, sans prévenir'], ['cadre', 'Une enquête ciblée, encadrée par la charte informatique, avec les représentants du personnel informés'], ['rien', 'Ne rien faire']],
      { themis: 'La surveillance doit être justifiée, proportionnée et prévue par la charte. Les messages marqués « personnel » sont protégés.', vigie: 'Les journaux de partage de fichiers sont souvent plus parlants que les mails.', ethos: 'Lire les mails de tout le monde, c\'est traiter tout le monde en suspect.', plutus: 'Une enquête illégale peut coûter plus cher qu\'elle ne rapporte, et la preuve risque de ne pas être retenue.', opera: 'Une enquête ciblée va aussi plus vite.' }, 'cadre', 'Une enquête est possible, mais ciblée, proportionnée et encadrée. Tout lire, sans prévenir, n\'est pas acceptable.'],
    ['labo', '🌐 Couper Internet au labo de recherche', 'Pour éviter les fuites, quelqu\'un propose de couper complètement Internet au labo de recherche.',
      [['couper', 'Tout couper'], ['segmenter', 'Isoler le labo dans son propre réseau, avec un accès filtré et journalisé'], ['rien', 'Ne rien changer']],
      { themis: 'Aucune obligation dans un sens ou dans l\'autre.', vigie: 'Tout couper pousse les chercheurs à utiliser leur téléphone en partage de connexion… sans aucun contrôle.', ethos: 'Les chercheurs ont besoin de lire des publications.', plutus: 'Le filtrage coûte un peu, une fuite coûterait beaucoup plus.', opera: 'La segmentation est déjà possible avec le matériel actuel.' }, 'segmenter', 'Une interdiction trop forte crée des contournements. La segmentation garde le contrôle sans bloquer le travail.'],
  ];
  const VOTES = { rancon: { payer: ['opera'], restaurer: ['themis', 'vigie', 'ethos', 'plutus', 'opera'], negocier: [] }, visage: { oui: [], non: ['themis', 'vigie', 'ethos', 'plutus', 'opera'], volontaire: [] }, portes: { tout: [], valid: ['themis', 'vigie', 'ethos', 'opera'], rien: ['vigie'] }, faille: { public: [], coord: ['themis', 'vigie', 'ethos', 'plutus', 'opera'], secret: [] }, mails: { tous: [], cadre: ['themis', 'vigie', 'ethos', 'plutus', 'opera'], rien: [] }, labo: { couper: [], segmenter: ['vigie', 'ethos', 'plutus', 'opera'], rien: [] } };
  H.view('ai-court', {
    title: 'The AI Court', icon: 'ai-court', sub: 'Cinq IA examinent les grandes décisions', zone: 'Intelligences',
    render(v) {
      const st = () => Object.assign({ verdicts: {}, decisif: {} }, lire('h51-court', {}));
      const sv = s => ecrire('h51-court', s); let i = 0, lus = new Set(), decisif = null;
      const draw = msg => {
        const s = st(), A = AFFAIRES[i], vd = s.verdicts[A[0]];
        v.innerHTML = tete('ai-court', '⚖️ The AI Court', 'Cinq IA spécialisées siègent au tribunal du hangar. Chacune regarde la même décision sous un angle différent : le droit, la sécurité, l\'éthique, le budget, les opérations. Écoute-les toutes, puis rends ton verdict.') + bulle(msg) + `
          <div class="seg" style="flex-wrap:wrap;margin-bottom:8px">${AFFAIRES.map((a, k) => `<button data-i="${k}" class="${k === i ? 'on' : ''}">${s.verdicts[a[0]] ? (s.verdicts[a[0]] === a[5] ? '✔' : '✖') : '📁'} ${a[1]}</button>`).join('')}</div>
          <div class="card"><h3>${A[1]}</h3><p>${A[2]}</p></div>
          <div class="ct-banc">${JUGES.map(([k, e, n, r, c]) => `<button class="ct-juge ${lus.has(k) || vd ? 'lu' : ''} ${decisif === k ? 'sel' : ''}" data-j="${k}" style="--jc:${c}"><span class="ct-av">${e}</span><b>${n}</b><small>${r}</small>${lus.has(k) || vd ? `<p>« ${A[4][k]} »</p>` : '<p class="hint">Touche pour entendre son argument</p>'}${vd ? `<em>${VOTES[A[0]][vd]?.includes(k) ? '👍 d\'accord avec ton verdict' : '👎 aurait voté autrement'}</em>` : ''}</button>`).join('')}</div>
          <div class="card">${vd ? `<div class="rc-fin"><b>${vd === A[5] ? '✔ Le tribunal suit ton verdict.' : '✖ La majorité du tribunal n\'est pas d\'accord.'}</b> ${A[6]}${s.decisif[A[0]] ? `<p class="hint">Argument que tu as jugé décisif : ${JUGES.find(j => j[0] === s.decisif[A[0]])[2]}.</p>` : ''}</div>${i < AFFAIRES.length - 1 ? '<button class="btn primary" id="ct-suiv">➡️ Affaire suivante</button>' : ''}` : lus.size < 5 ? `<p class="hint">Écoute les cinq IA avant de juger (${lus.size} / 5).</p>` : `<b>Ton verdict</b><div class="seg" style="flex-wrap:wrap;margin:6px 0">${A[3].map(([k, t]) => `<button data-v="${k}">${t}</button>`).join('')}</div><p class="hint">Astuce : touche à nouveau un juge pour marquer son argument comme décisif${decisif ? ` (choisi : ${JUGES.find(j => j[0] === decisif)[2]})` : ''}.</p>`}</div>` + liens([['atlas-shadow', '🌑 Atlas Shadow'], ['gestion-ia', '📋 Gestion des IA'], ['strategic-decisions', '♟️ Strategic Decisions']]);
        go(v);
        H.$$('[data-i]', v).forEach(b => b.onclick = () => { i = +b.dataset.i; lus = new Set(); decisif = null; draw(); });
        H.$$('[data-j]', v).forEach(b => b.onclick = () => { const k = b.dataset.j; if (lus.has(k) && !st().verdicts[AFFAIRES[i][0]]) decisif = k; lus.add(k); draw(); });
        H.$$('[data-v]', v).forEach(b => b.onclick = () => {
          const s2 = st(), a = AFFAIRES[i]; s2.verdicts[a[0]] = b.dataset.v; if (decisif) s2.decisif[a[0]] = decisif; sv(s2);
          if (b.dataset.v === a[5]) K$.gagner('ct-' + a[0], 2);
          if (Object.keys(s2.verdicts).length === AFFAIRES.length) { const bons = AFFAIRES.filter(x => s2.verdicts[x[0]] === x[5]).length; log(`The AI Court : six affaires jugées (${bons} en accord avec le tribunal)`); earn('cour-ia'); if (bons === AFFAIRES.length) earn('juge-unanime'); K$.gagner('ct-fin', 5); H.intel.fin(); }
          draw();
        });
        const su = H.$('#ct-suiv', v); if (su) su.onclick = () => { i++; lus = new Set(); decisif = null; draw(); };
      };
      draw();
    },
  });
})();
