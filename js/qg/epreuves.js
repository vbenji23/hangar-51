// Épreuves (1/2) : 31. The Impossible Test, 32. The Artifact Hunt.
(() => {
  const { lire, ecrire, bulle, esc } = H.kit;
  const C = '#0d9488', tete = H.kit.tete('Épreuves', '🗝️', C), K$ = H.kit.caisse('h51-epreuves-gains');
  const log = t => H.journal?.log('epreuve', t), earn = b => H.journal?.earn(b);
  const go = v => H.$$('[data-go]', v).forEach(b => b.onclick = () => { location.hash = b.dataset.go; });
  const garde = (v, id) => { const j = {}; v._jeton = j; return () => v._jeton === j && H.current === id; };
  const liens = l => `<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px">${l.map(([id, t]) => `<button class="btn" data-go="${id}">${t}</button>`).join('')}</div>`;
  H.epreuves = { gains: () => K$.total(), fin: () => { const b = H.journal?.data?.badges || {}; if (['test-impossible', 'chasseur-artefacts', 'labyrinthe-mouvant', 'langue-machines'].every(x => b[x])) earn('maitre-des-epreuves'); } };

  /* ======================= 31. THE IMPOSSIBLE TEST ======================= */
  const BTNS = [['rouge', '#ef4444', '◆'], ['vert', '#22c55e', '●'], ['bleu', '#3b82f6', '▲'], ['jaune', '#eab308', '■']];
  const PHASES = [
    ['vrai', 'La consigne dit la vérité : on appuie sur le bouton dont le NOM est demandé.'],
    ['couleur', 'Le nom écrit sur les boutons ment : il faut appuyer sur le bouton dont la COULEUR est demandée.'],
    ['retard', 'Il faut obéir à la consigne d\'AVANT (d\'après la couleur), avec un tour de retard.'],
    ['miroir', 'Il faut appuyer sur le bouton placé en MIROIR (1↔4, 2↔3) de celui demandé, d\'après sa couleur.'],
    ['attendre', 'Quand la consigne dit « vite », il ne faut RIEN toucher pendant 5 secondes.'],
  ];
  H.view('impossible-test', {
    title: 'The Impossible Test', icon: 'impossible-test', sub: 'Une épreuve dont les règles changent', zone: 'Épreuves',
    render(v) {
      const ok = garde(v, 'impossible-test');
      const st = () => Object.assign({ record: 0, fini: false }, lire('h51-impossible', {}));
      let ph = 0, serie = 0, essais = 0, histo = [], ordre = [0, 1, 2, 3], noms = [0, 1, 2, 3], cible = 0, prev = null, tm = null, attente = 0, fini = false, deduites = 0;
      const tirer = () => { ordre = [0, 1, 2, 3].sort(() => Math.random() - .5); noms = PHASES[ph][0] === 'vrai' ? [...ordre] : [...ordre].sort(() => Math.random() - .5); prev = cible; cible = Math.floor(Math.random() * 4); };
      const attendu = () => { const P = PHASES[ph][0]; if (P === 'vrai') return noms.indexOf(cible); if (P === 'couleur') return ordre.indexOf(cible); if (P === 'retard') return ordre.indexOf(prev === null ? cible : prev); if (P === 'miroir') return 3 - ordre.indexOf(cible); return -1; };
      const consigne = () => PHASES[ph][0] === 'attendre' ? `Appuie vite sur ${BTNS[cible][0].toUpperCase()} !` : `Appuie sur ${BTNS[cible][0].toUpperCase()}.`;
      const juger = i => {
        clearTimeout(tm); const att = attendu(), bon = i === att; essais++;
        histo.unshift([consigne(), i < 0 ? '⏳ rien' : `${BTNS[ordre[i]][2]} « ${BTNS[noms[i]][0]} »`, bon]); histo = histo.slice(0, 8);
        serie = bon ? serie + 1 : 0;
        if (serie >= 3) { ph++; serie = 0; K$.gagner('it-ph' + ph, 2); if (ph >= PHASES.length) { fini = true; const s = st(); s.fini = true; s.record = s.record ? Math.min(s.record, essais) : essais; ecrire('h51-impossible', s); earn('test-impossible'); if (essais <= 30) earn('esprit-vif'); log(`The Impossible Test : réussi en ${essais} essais`); H.epreuves.fin(); return draw(['ok', `✔ Test réussi en ${essais} essais.`]); } histo.unshift(['— les règles viennent de changer, sans prévenir —', '', null]); }
        tirer(); draw(bon ? ['ok', '✔'] : ['faute', '✖']);
      };
      const draw = msg => {
        clearTimeout(tm); clearInterval(attente); const s = st();
        v.innerHTML = tete('impossible-test', '🌀 The Impossible Test', 'Une épreuve simple en apparence : une consigne, quatre boutons. Mais les règles changent pendant que tu joues, et la consigne n\'est pas toujours honnête. Le seul moyen de réussir : comprendre comment l\'épreuve fonctionne. Trois bonnes réponses d\'affilée font passer à la suite.') + bulle(msg) + `
          <div class="ev-niveau"><div><small>Étape</small><b>${fini ? '✔' : ph + 1} / ${PHASES.length}</b></div><div><small>Série en cours</small><b>${serie} / 3</b></div><div><small>Essais</small><b>${essais}</b></div><div><small>Record</small><b>${s.record || '—'}</b></div></div>
          ${fini ? `<div class="card rc-fin"><h3>✔ Tu as compris l'épreuve</h3><p>Les cinq règles cachées étaient :</p><ol>${PHASES.map(p => `<li>${p[1]}</li>`).join('')}</ol><p>Dans un vrai système, c'est pareil : on observe, on fait des hypothèses, on teste. La documentation ne dit pas toujours la vérité.</p><button class="btn primary" id="it-re">↺ Recommencer</button></div>` : `
          <div class="card it-zone"><p class="it-consigne">${consigne()}</p><div class="it-btns">${ordre.map((o, i) => `<button class="it-b" data-i="${i}" style="--bc:${BTNS[o][1]}"><span>${BTNS[o][2]}</span><b>${BTNS[noms[i]][0].toUpperCase()}</b></button>`).join('')}</div><div class="it-temps" id="it-t"></div></div>
          <div class="rc-grille"><div class="card"><h3>📓 Carnet d'observations</h3><table class="rc-tab"><tr><th>Consigne</th><th>Ton choix</th><th></th></tr>${histo.map(([c, p, b]) => b === null ? `<tr><td colspan="3" class="hint" style="text-align:center">${c}</td></tr>` : `<tr><td>${esc(c)}</td><td>${p}</td><td>${b ? '✔' : '✖'}</td></tr>`).join('')}</table></div>
          <div class="card"><h3>💡 Une hypothèse ?</h3><p class="hint">Si tu penses avoir compris la règle actuelle, dis-la : bonne hypothèse = étape validée tout de suite.</p>${PHASES.map((p, k) => `<button class="eco-carte" data-h="${k}"><small>${p[1]}</small></button>`).join('')}</div></div>`}` + liens([['infinite-corridor', '🌀 Infinite Corridor'], ['ai-experiment', '🧪 The AI Experiment'], ['shifting-maze', '🧩 The Shifting Maze']]);
        go(v);
        const re = H.$('#it-re', v); if (re) re.onclick = () => { ph = 0; serie = 0; essais = 0; histo = []; fini = false; tirer(); draw(); };
        if (fini) return;
        H.$$('[data-i]', v).forEach(b => b.onclick = () => juger(+b.dataset.i));
        H.$$('[data-h]', v).forEach(b => b.onclick = () => { if (+b.dataset.h === ph) { deduites++; serie = 2; earn('hypothese-juste'); juger(attendu() < 0 ? -1 : attendu()); } else { essais++; draw(['faute', '✖ Ce n\'est pas la règle en ce moment. Regarde ton carnet.']); } });
        if (PHASES[ph][0] === 'attendre') { let t = 5; const el = H.$('#it-t', v); attente = setInterval(() => { if (!ok()) return clearInterval(attente); t--; if (el) el.textContent = t > 0 ? '⏳' : ''; if (t <= 0) { clearInterval(attente); juger(-1); } }, 1000); }
      };
      tirer(); draw();
    },
  });

  /* ======================= 32. THE ARTIFACT HUNT ======================= */
  // [id, emoji, nom, salle où il est caché, origine, histoire (contient l'indice), salle où il sert, secret révélé]
  const ARTS = [
    ['cle0', '🗝️', 'La clé de laiton « 0 »', 'quai', 'Fabriquée en 1963 pour l\'équipe fondatrice.', 'Elle a été perdue lors d\'un déménagement, glissée dans une caisse au quai. Le gardien de la Salle Zéro la gardait toujours sur lui ; il rangeait son carnet dans le tiroir de son poste, au bunker.', 'bunker', 'Le tiroir du bunker s\'ouvre. Dedans, le carnet du gardien : « Je confie la mémoire du hangar à ceux qui cherchent. »'],
    ['loupe', '🔍', 'La loupe d\'Aurèle Delmas', 'archives', 'Une loupe d\'horloger, avec les initiales A.D. gravées.', 'Delmas l\'utilisait pour lire les étiquettes minuscules des disquettes. Il disait qu\'elle montrait aussi ce que les photos de la salle d\'histoire cachaient.', 'histoire', 'Sur une photo de 1987, la loupe révèle un détail : une petite chatte grise dort déjà sur un terminal. Octet a peut-être une ancêtre…'],
    ['disquette', '💾', 'La disquette bleue « A-0 backup »', 'maintenance', 'Une disquette 3,5 pouces de 1994, protégée en écriture.', 'Retrouvée derrière un tableau électrique. Il n\'existe plus qu\'un lecteur capable de la lire : celui de la vitrine du musée des technologies.', 'musee-technologies', 'Le lecteur grince, puis affiche : « A-0 : copie de sauvegarde. Mot du jour : PATIENCE. » Une copie de plus, gardée hors ligne depuis trente ans.'],
    ['boussole', '🧭', 'La boussole qui ne montre pas le nord', 'foyer', 'Un vieux modèle militaire, son aiguille tremble.', 'L\'aiguille ne pointe pas vers le nord, mais vers la source de chaleur la plus forte du bâtiment. Elle devient folle près des serveurs.', 'datacenter', 'L\'aiguille tourne et s\'arrête sur un panier tiède, en haut d\'une baie. Dedans, quelques poils gris. Octet dort ici.'],
    ['montre', '⌚', 'La montre arrêtée', 'observatoire', 'Une montre numérique qui affiche 03:14:07, figée.', 'Son propriétaire disait qu\'elle venait « d\'un futur qui n\'a pas eu lieu ». Elle ne repart que dans la salle où les époques se mélangent.', 'time-fracture', 'Dans la Time Fracture, l\'affichage clignote, puis la montre repart : 03:14:08. Le bug de 2038 a bien été évité.'],
    ['badge000', '🪪', 'Le badge 000', 'cafeteria', 'Un badge sans photo, numéro 000.', 'Oublié sur une table de la cafétéria. Le seul endroit qui peut lire un badge sans propriétaire, c\'est le poste d\'accueil des visiteurs.', 'poste-visiteurs', 'Le lecteur affiche : « Badge 000 — visiteur permanent — autorisé par la direction, 1963. » Le visiteur zéro n\'était donc pas un intrus.'],
    ['uv', '🔦', 'La lampe à ultraviolets', 'brassage', 'Une petite lampe UV de technicien.', 'Elle sert à lire les marquages invisibles sur les câbles. Quelqu\'un dit avoir vu des marques invisibles près des messages d\'une certaine société…', 'secret-society', 'Sous la lumière UV, un huitième symbole apparaît, invisible à l\'œil nu : « Nous étions cinq. » Qui est le cinquième membre ?'],
    ['quartz', '💎', 'Le cristal d\'oscillateur', 'histoire', 'Un petit cristal de quartz, sorti d\'un vieil émetteur.', 'Les radios anciennes tenaient leur fréquence grâce à ce genre de cristal. Celui-ci vient de l\'émetteur longue portée du hangar.', 'radio-longue-portee', 'Le cristal remis en place, la radio se cale d\'un coup sur une fréquence oubliée. Une voix calme répète une série de chiffres, puis : « 51 ».'],
  ];
  const ah = () => Object.assign({ trouves: {}, secrets: {} }, lire('h51-artefacts', {}));
  addEventListener('hashchange', () => setTimeout(() => {
    const id = H.current, A = ARTS.find(a => a[3] === id), s = ah(); if (!A || s.trouves[A[0]] || document.querySelector('.ah-objet')) return;
    const b = document.createElement('button'); b.className = 'ah-objet'; b.innerHTML = `<span>${A[1]}</span>`; b.title = 'Un objet qui ne semble pas à sa place…';
    b.onclick = () => { const s2 = ah(); s2.trouves[A[0]] = Date.now(); ecrire('h51-artefacts', s2); H.decroche?.('ah'); K$.gagner('ah-' + A[0], 2); earn('premier-artefact'); log(`The Artifact Hunt : ${A[2]} trouvé`); H.toast?.(`${A[1]} <b>Artefact trouvé</b> : ${A[2]} (${Object.keys(s2.trouves).length} / ${ARTS.length}) · <a href="#artifact-hunt">l'examiner</a>`); };
    H.accroche ? H.accroche('ah', b) : document.getElementById('view')?.appendChild(b);
  }, 1000));
  H.view('artifact-hunt', {
    title: 'The Artifact Hunt', icon: 'artifact-hunt', sub: 'Des objets mystérieux dans les installations', zone: 'Épreuves',
    render(v) {
      let sel = null;
      const draw = msg => {
        const s = ah(), nT = Object.keys(s.trouves).length, nS = Object.keys(s.secrets).length, A = ARTS.find(a => a[0] === sel);
        v.innerHTML = tete('artifact-hunt', '🏺 The Artifact Hunt', 'Huit objets mystérieux sont dispersés dans les installations du hangar. Chacun a une origine, une histoire… et une utilité secrète. Trouve-les, lis leur histoire, et devine où les utiliser.') + bulle(msg) + `
          <div class="ev-niveau"><div><small>Artefacts trouvés</small><b>${nT} / ${ARTS.length}</b></div><div><small>Secrets révélés</small><b>${nS} / ${ARTS.length}</b></div></div>
          <div class="card"><h3>🗄️ La vitrine</h3><div class="ah-vitrine">${ARTS.map(a => s.trouves[a[0]] ? `<button class="ah-case ${s.secrets[a[0]] ? 'ok' : ''} ${sel === a[0] ? 'sel' : ''}" data-a="${a[0]}"><span>${a[1]}</span><b>${a[2]}</b><small>${s.secrets[a[0]] ? '✨ secret révélé' : 'à examiner'}</small></button>` : '<div class="ah-case vide"><span>❔</span><b>Emplacement vide</b><small>caché quelque part</small></div>').join('')}</div><p class="hint">Les artefacts se cachent dans les salles : un petit objet qui ne semble pas à sa place, en haut à droite. Une fois trouvé, il ne réapparaît plus.</p></div>
          ${A ? `<div class="card ah-fiche"><h3>${A[1]} ${A[2]}</h3><p><b>Origine.</b> ${A[4]}</p><p><b>Histoire.</b> ${A[5]}</p><p><small class="hint">Trouvé dans : ${esc(H.views[A[3]]?.title || A[3])}</small></p>${s.secrets[A[0]] ? `<div class="rc-fin">✨ ${A[7]}</div>` : `<b>Où l'utiliser ?</b><div class="seg" style="flex-wrap:wrap;margin-top:6px">${[...new Set([A[6], ...ARTS.map(x => x[6]).filter(x => x !== A[6]).sort(() => Math.random() - .5).slice(0, 4)])].sort().map(id => `<button data-u="${id}">${esc(H.views[id]?.title || id)}</button>`).join('')}</div>`}</div>` : ''}` + liens([['musee-technologies', '🏛️ Musée des technologies'], ['prototype-registry', '🗂️ Prototype Registry'], ['special-assets', '💼 Special Assets']]);
        go(v);
        H.$$('[data-a]', v).forEach(b => b.onclick = () => { sel = b.dataset.a; draw(); });
        H.$$('[data-u]', v).forEach(b => b.onclick = () => { if (b.dataset.u !== A[6]) return draw(['faute', '✖ Rien ne se passe ici. Relis l\'histoire de l\'objet.']); const s2 = ah(); s2.secrets[A[0]] = Date.now(); ecrire('h51-artefacts', s2); K$.gagner('ahs-' + A[0], 3); log(`The Artifact Hunt : secret de « ${A[2]} » révélé`); if (Object.keys(s2.secrets).length === ARTS.length) { earn('chasseur-artefacts'); K$.gagner('ah-tout', 6); H.epreuves.fin(); } draw(['ok', '✨ Le secret se révèle.']); });
      };
      draw();
    },
  });
})();
