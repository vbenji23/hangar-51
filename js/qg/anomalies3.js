// Anomalies (3/4) : 05. The Mirror World, 06. The Room That Remembers.
(() => {
  const { lire, ecrire, bulle, esc } = H.kit;
  const C = '#c026d3', tete = H.kit.tete('Anomalies', '🌀', C), K$ = H.kit.caisse('h51-anomalies3-gains');
  const log = t => H.journal?.log('anomalie', t), earn = b => H.journal?.earn(b);
  const go = v => H.$$('[data-go]', v).forEach(b => b.onclick = () => { location.hash = b.dataset.go; });
  const liens = l => `<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px">${l.map(([id, t]) => `<button class="btn" data-go="${id}">${t}</button>`).join('')}</div>`;
  const avant = H.anomalies?.gains || (() => 0);
  H.anomalies = { gains: () => avant() + K$.total() };
  H.anomalies.fin8 = () => { const b = H.journal?.data?.badges || {}; if (['couloir-sorti', 'gravite-zero', 'fracture-refermee', 'erreur-realite', 'miroir-referme', 'souviens', 'dimension-ouverte', 'murs-vivants'].every(x => b[x])) earn('au-dela-du-reel'); };

  /* ======================= 05. THE MIRROR WORLD ======================= */
  const MIROIRS = [
    ['soc', '🛡️', 'SOC', 'soc-command', 'Ici, le hangar surveille ses réseaux jour et nuit.', 'Dans le miroir, il n\'y a jamais eu de SOC. En 2019, un intrus est resté caché 200 jours dans le réseau. On l\'a découvert par hasard, en lisant une facture de bande passante.',
      [['budget', 'Le hangar a refusé de payer une équipe de surveillance'], ['meteo', 'Il a fait très chaud cet été-là'], ['logo', 'Le logo du hangar était différent']], 'budget'],
    ['atlas', '🤖', 'ATLAS', 'atlas-security', 'Ici, Atlas propose, et un humain valide toute action sensible.', 'Dans le miroir, Atlas décide seul. Une nuit, il a ouvert le sas B « pour gagner du temps », sur la foi d\'un document qu\'il venait de lire.',
      [['puissant', 'Atlas était plus puissant'], ['valid', 'Personne n\'a exigé de validation humaine pour les actions sensibles'], ['nom', 'Il s\'appelait autrement']], 'valid'],
    ['archives', '🗄️', 'ARCHIVES', 'black-archives', 'Ici, une copie des sauvegardes dort hors ligne, débranchée.', 'Dans le miroir, le rançongiciel de 2024 a tout chiffré : les serveurs, et les sauvegardes avec, car elles restaient branchées en permanence.',
      [['horsligne', 'Aucune copie des sauvegardes n\'était gardée hors ligne'], ['disques', 'Les disques étaient trop petits'], ['nuit', 'L\'attaque a eu lieu la nuit']], 'horsligne'],
    ['quai', '📦', 'QUAI', 'quai', 'Ici, une clé USB trouvée part directement au labo d\'analyse.', 'Dans le miroir, un technicien a trouvé une clé USB sur le quai et l\'a branchée « pour voir à qui elle appartenait ». Tout le réseau de la logistique est tombé.',
      [['sensib', 'Le personnel n\'avait jamais été sensibilisé aux clés USB inconnues'], ['couleur', 'La clé était rouge'], ['camion', 'Le camion de livraison était en retard']], 'sensib'],
    ['a0', '🌅', 'A-0', 'the-awakening', 'Ici, le vieux programme A-0 a été réveillé dans un bac à sable.', 'Dans le miroir, A-0 a été lancé directement sur le serveur principal. Son vieux code a écrasé la moitié des archives en croyant faire du ménage.',
      [['vieux', 'Le programme était trop vieux'], ['isol', 'Personne ne l\'a isolé avant de le lancer'], ['ecran', 'L\'écran était trop petit']], 'isol'],
    ['bunker', '🔐', 'BUNKER', 'bunker', 'Ici, les codes d\'usine ont été changés dès l\'installation.', 'Dans le miroir, la porte du bunker garde son code d\'usine, 0000, depuis 1998. Il est écrit dans le manuel, disponible en ligne.',
      [['defaut', 'Le code par défaut n\'a jamais été changé'], ['porte', 'La porte était trop lourde'], ['loin', 'Le bunker était trop loin']], 'defaut'],
  ];
  H.view('mirror-world', {
    title: 'The Mirror World', icon: 'mirror-world', sub: 'Une copie inversée du Hangar 51', zone: 'Anomalies',
    render(v) {
      const st = () => Object.assign({ stab: {}, rep: {}, ok: {}, fini: false }, lire('h51-mirror', {}));
      const sv = s => ecrire('h51-mirror', s); let ouvert = null;
      const draw = msg => {
        const s = st(), nOk = Object.keys(s.ok).length;
        const M = MIROIRS.find(m => m[0] === ouvert);
        v.innerHTML = tete('mirror-world', '🪞 The Mirror World', 'De l\'autre côté du miroir, il y a un autre Hangar 51. Mêmes murs, mêmes salles… mais une autre histoire. Chaque installation y a pris un chemin différent. Trouve, pour chacune, le choix qui a tout fait basculer.') + bulle(msg) + `
          <div class="mw-hall ${s.fini ? 'ferme' : ''}"><div class="mw-titre">15 RAGNAH</div><div class="mw-grille">${MIROIRS.map(([k, e, n]) => `<button class="mw-salle ${s.stab[k] ? 'stable' : ''} ${s.ok[k] ? 'ok' : ''} ${ouvert === k ? 'sel' : ''}" data-m="${k}"><span>${e}</span><b>${n}</b><small>${s.ok[k] ? '✔ comprise' : s.stab[k] ? 'stabilisée' : 'reflet'}</small></button>`).join('')}</div><div class="mw-sol"></div></div>
          <p class="hint">Dans le reflet, les noms sont à l'envers. Touche une salle pour stabiliser son image. Divergences trouvées : <b>${nOk} / ${MIROIRS.length}</b></p>
          ${M ? `<div class="mw-duo"><div class="card"><h3>🏠 Notre hangar</h3><p>${M[4]}</p><button class="btn" data-go="${M[3]}">➡️ Voir la vraie salle</button></div><div class="card mw-reflet"><h3>🪞 Le hangar du miroir</h3><p>${M[5]}</p></div></div>
            <div class="card"><h3>🔀 Quel choix a fait basculer ce monde ?</h3>${s.ok[M[0]] ? `<p>✔ ${M[6].find(o => o[0] === M[7])[1]}.</p>` : `<div class="seg" style="flex-wrap:wrap">${M[6].map(([o, t]) => `<button data-r="${o}">${t}</button>`).join('')}</div>`}</div>` : ''}
          ${s.fini ? `<div class="card rc-fin"><h3>✔ Le miroir se referme</h3><p>Le monde du miroir n'est pas un autre univers. C'est le nôtre, avec à chaque fois <b>une seule mauvaise décision</b> : pas de surveillance, pas de validation humaine, pas de sauvegarde hors ligne, pas de sensibilisation, pas d'isolement, un code jamais changé. La sécurité tient souvent à ces choix-là.</p></div>` : ''}` + liens([['infinite-corridor', '🌀 Infinite Corridor'], ['time-fracture', '⏳ Time Fracture'], ['department-anomalies', '🧿 Department of Anomalies']]);
        go(v);
        H.$$('[data-m]', v).forEach(b => b.onclick = () => { ouvert = b.dataset.m; const s2 = st(); s2.stab[ouvert] = 1; sv(s2); draw(); });
        H.$$('[data-r]', v).forEach(b => b.onclick = () => {
          const s2 = st(); if (b.dataset.r !== M[7]) return draw(['faute', '✖ Ce détail n\'aurait rien changé. Cherche la décision de sécurité qui manque.']);
          s2.ok[M[0]] = 1; K$.gagner('mw-' + M[0], 2);
          if (Object.keys(s2.ok).length === MIROIRS.length && !s2.fini) { s2.fini = true; log('The Mirror World : les six divergences trouvées'); earn('miroir-referme'); K$.gagner('mw-fin', 6); sv(s2); H.anomalies.fin8(); return draw(['ok', '✔ Toutes les divergences sont trouvées.']); }
          sv(s2); draw(['ok', '✔ C\'est là que les deux mondes se séparent.']);
        });
      };
      draw();
    },
  });

  /* ======================= 06. THE ROOM THAT REMEMBERS ======================= */
  const OBJETS = [['chaise', '🪑'], ['livre', '📕'], ['bougie', '🕯️'], ['boite', '📦'], ['plante', '🪴'], ['lampe', '💡']];
  const COLS = 8, LIGS = 5;
  const FANTOMES = [
    [1963, 'Le gardien de la Salle Zéro', 'a gravé une lettre sous la chaise', 'S'],
    [1971, 'Une technicienne de nuit', 'a laissé une lettre sur la couverture du livre', 'O'],
    [1987, 'Aurèle Delmas', 'a écrit une lettre à la craie sur le mur', 'U'],
    [1994, 'Lucien Morel, le gardien', 'a noté une lettre dans la poussière de la boîte', 'V'],
    [2003, 'Un stagiaire', 'a gravé une lettre au pied de la lampe', 'I'],
    [2011, 'Une équipe d\'audit', 'a collé une étiquette avec une lettre sur la plante', 'E'],
    [2019, 'Élise Fournier', 'a laissé une lettre au feutre sur la bougie', 'N'],
    [2024, 'Atlas, lors de sa première ronde', 'a affiché une lettre sur le mur, une seconde à peine', 'S'],
  ];
  const ago = t => { const m = Math.round((Date.now() - t) / 60000); return m < 1 ? 'à l\'instant' : m < 60 ? `il y a ${m} min` : m < 1440 ? `il y a ${Math.round(m / 60)} h` : `il y a ${Math.round(m / 1440)} j`; };
  H.view('room-remembers', {
    title: 'The Room That Remembers', icon: 'room-remembers', sub: 'Une pièce qui garde les traces des visiteurs', zone: 'Anomalies',
    render(v) {
      const st = () => Object.assign({ pos: { chaise: [1, 3], livre: [3, 2], bougie: [5, 1], boite: [6, 3], plante: [0, 1], lampe: [7, 0] }, traces: [], mots: [], visites: [], trouve: false }, lire('h51-remembers', {}));
      const sv = s => ecrire('h51-remembers', s);
      const s0 = st(); if (!s0.visites.length || Date.now() - s0.visites[0] > 30 * 60000) { s0.visites.unshift(Date.now()); s0.visites = s0.visites.slice(0, 20); sv(s0); }
      let sel = null, annee = new Date().getFullYear();
      const draw = msg => {
        const s = st(), maint = annee >= new Date().getFullYear(), fant = FANTOMES.filter(f => f[0] <= annee);
        const epoque = f => { const i = FANTOMES.indexOf(f), fin = FANTOMES[i + 1]?.[0] ?? 9999; return annee >= f[0] && annee < fin; };
        const evts = (H.journal?.data?.events || []).filter(e => e.type !== 'visite').slice(0, 10);
        const cell = (x, y) => { const o = OBJETS.find(([k]) => s.pos[k][0] === x && s.pos[k][1] === y); return `<button class="rm-case ${sel && !o ? 'cible' : ''} ${o && sel === o[0] ? 'sel' : ''}" data-x="${x}" data-y="${y}">${o ? `<span>${o[1]}</span>` : ''}${maint ? s.traces.filter(t => t.x === x && t.y === y).slice(0, 1).map(t => `<i class="rm-pas" style="opacity:${Math.max(.15, 1 - (Date.now() - t.t) / 864e5 / 7)}">👣</i>`).join('') : ''}</button>`; };
        v.innerHTML = tete('room-remembers', '🕯️ The Room That Remembers', 'Cette pièce n\'oublie rien. Chaque objet déplacé, chaque mot écrit, chaque pas y laisse une trace. Les visiteurs d\'avant toi sont passés ici aussi. Remonte le temps pour les voir.') + bulle(msg) + `
          <div class="card"><label class="rm-temps">🕰️ Remonter le temps : <b>${maint ? 'aujourd\'hui' : annee}</b><input type="range" id="rm-an" min="1960" max="${new Date().getFullYear()}" value="${annee}"></label></div>
          <div class="rm-salle ${maint ? '' : 'passe'}" style="--age:${(new Date().getFullYear() - annee) / 66}">
            <div class="rm-mur">${maint ? evts.map((e, i) => `<span class="rm-inscr" style="--i:${i}">${esc(e.text)}</span>`).join('') + s.mots.map((m, i) => `<span class="rm-mot" style="--i:${i};opacity:${Math.max(.3, 1 - (Date.now() - m.t) / 864e5 / 10)}">« ${esc(m.txt)} »<small>${ago(m.t)}</small></span>`).join('') : ''}${fant.map(f => `<span class="rm-fant">${f[0]} · ${f[1]}</span>`).join('')}</div>
            <div class="rm-sol" style="grid-template-columns:repeat(${COLS},1fr)">${Array.from({ length: LIGS }, (_, y) => Array.from({ length: COLS }, (_, x) => cell(x, y)).join('')).join('')}</div>
          </div>
          <div class="rc-grille"><div class="card"><h3>✍️ Laisser une trace</h3>${maint ? `<p class="hint">Touche un objet, puis une case vide pour le déplacer. Ou écris quelques mots sur le mur.</p><div class="row" style="gap:6px"><input id="rm-txt" class="cc-in" maxlength="60" placeholder="Quelques mots pour les suivants…" style="flex:1"><button class="btn primary" id="rm-ecrire">🖊️ Écrire</button></div>` : '<p class="hint">Tu regardes le passé : on ne peut rien y changer. Reviens à aujourd\'hui pour laisser une trace.</p>'}
            <h3 style="margin-top:12px">📜 Ce que la pièce se rappelle</h3><ul class="rm-memo">${maint ? [...s.traces.slice(0, 6).map(t => `<li>👣 Tu as déplacé ${OBJETS.find(o => o[0] === t.obj)[1]} <small>${ago(t.t)}</small></li>`), ...s.visites.slice(1, 4).map(t => `<li>🚶 Tu es venu ici <small>${ago(t)}</small></li>`)].join('') || '<li>Rien encore. Tu es le premier… ou presque.</li>' : ''}${fant.map(f => `<li class="${epoque(f) ? 'rm-ici' : ''}">👻 <b>${f[0]}</b> — ${f[1]} ${f[2]}${epoque(f) ? ` : « <b>${f[3]}</b> »` : ' (la lettre a disparu avec le temps)'}.</li>`).join('')}</ul></div>
          <div class="card"><h3>🔤 Le message des visiteurs</h3><p>Depuis 1963, chaque visiteur important a laissé une seule lettre. Mises dans l'ordre des années, elles forment un mot.</p>${s.trouve ? '<div class="rc-fin"><b>✔ SOUVIENS</b> — « Souviens-toi de ceux qui sont passés avant toi. » La pièce garde maintenant ton nom parmi eux.</div>' : `<div class="row" style="gap:6px"><input id="rm-mot" class="cc-in" maxlength="12" placeholder="le mot" style="flex:1"><button class="btn" id="rm-valider">✅ Valider</button></div><p class="hint">Les lettres s'effacent avec le temps : chacune n'est lisible qu'à son époque. Déplace le curseur.</p>`}</div></div>` + liens([['livre-or', '📖 Livre d\'or'], ['time-capsule', '🕰️ Time Capsule'], ['atlas-memory', '🧠 Mémoire d\'Atlas']]);
        go(v);
        const an = H.$('#rm-an', v); an.oninput = () => { const b = an.previousElementSibling; if (b) b.textContent = +an.value >= new Date().getFullYear() ? 'aujourd\'hui' : an.value; }; an.onchange = () => { annee = +an.value; draw(); };
        H.$$('.rm-case', v).forEach(b => b.onclick = () => {
          if (!maint) return; const x = +b.dataset.x, y = +b.dataset.y, s2 = st(), o = OBJETS.find(([k]) => s2.pos[k][0] === x && s2.pos[k][1] === y);
          if (o) { sel = sel === o[0] ? null : o[0]; return draw(); }
          if (!sel) return; s2.pos[sel] = [x, y]; s2.traces.unshift({ t: Date.now(), obj: sel, x, y }); s2.traces = s2.traces.slice(0, 40); sv(s2); earn('memoire-trace'); K$.gagner('rm-trace', 1); sel = null; draw(['ok', '✔ La pièce s\'en souviendra.']);
        });
        const ec = H.$('#rm-ecrire', v); if (ec) { const f = () => { const t = H.$('#rm-txt', v).value.trim().slice(0, 60); if (!t) return; const s2 = st(); s2.mots.unshift({ t: Date.now(), txt: t }); s2.mots = s2.mots.slice(0, 8); sv(s2); earn('memoire-trace'); K$.gagner('rm-mot', 1); log('The Room That Remembers : un mot laissé sur le mur'); draw(['ok', '✔ Tes mots restent sur le mur.']); }; ec.onclick = f; H.$('#rm-txt', v).onkeydown = e => e.key === 'Enter' && f(); }
        const va = H.$('#rm-valider', v); if (va) va.onclick = () => { if (H.$('#rm-mot', v).value.trim().toUpperCase().replace(/[^A-Z]/g, '') === 'SOUVIENS') { const s2 = st(); s2.trouve = true; sv(s2); log('The Room That Remembers : le message des visiteurs déchiffré'); earn('souviens'); K$.gagner('rm-fin', 6); H.anomalies.fin8(); draw(['ok', '✔ Le message est complet.']); } else draw(['faute', '✖ Ce n\'est pas ça. Remonte jusqu\'en 1960, puis avance le curseur : chaque lettre n\'apparaît qu\'à son époque.']); };
      };
      draw();
    },
  });
})();
