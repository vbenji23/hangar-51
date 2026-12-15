// Le sous-sol (niveau -1) : data center, groupe électrogène, salle des archives, et une panne à réparer toutes les deux heures
(() => {
  const KEY = 'h51-soussol', SLOT = 2 * 3600e3;
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; } };
  const save = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };
  const st = () => { const s = load(); s.repar ||= {}; s.types ||= []; s.tests ||= 0; return s; };
  const LIEUX = ['datacenter', 'groupe', 'archives'];
  const NOMS = { datacenter: 'Data center', groupe: 'Groupe électrogène', archives: 'Salle des archives' };
  const PANNES = { datacenter: 'Surchauffe dans une allée de baies', groupe: 'Coupure de courant du réseau', archives: 'Restauration urgente demandée' };
  const hash = n => { let x = n * 2654435761 >>> 0; x ^= x >>> 15; x = Math.imul(x, 2246822519) >>> 0; x ^= x >>> 13; return x >>> 0; };
  const slotNow = () => Math.floor(Date.now() / SLOT);
  // une panne par créneau de deux heures, qui se déclare entre 0 et 45 minutes après le début du créneau
  function panne() {
    const sl = slotNow(), h = hash(sl), lieu = LIEUX[h % 3], debut = sl * SLOT + (h % 46) * 60e3;
    if (Date.now() < debut) return null;
    return { id: sl + '-' + lieu, slot: sl, lieu, debut, seed: h, reparee: !!st().repar[sl + '-' + lieu] };
  }
  const active = () => { const p = panne(); return p && !p.reparee ? p : null; };
  function reparer(p) {
    const s = st(); if (s.repar[p.id]) return; s.repar[p.id] = Date.now(); if (!s.types.includes(p.lieu)) s.types.push(p.lieu);
    s.repar = Object.fromEntries(Object.entries(s.repar).slice(-30)); save(s);
    H.journal?.log('panne', `Panne réparée : ${PANNES[p.lieu]} (${NOMS[p.lieu]})`); H.journal?.count('pannes');
    H.journal?.earn('depanneur'); if (LIEUX.every(l => s.types.includes(l))) H.journal?.earn('ingenieur');
    H.toast?.(`✅ Panne réparée : <b>${PANNES[p.lieu]}</b>`); H.ambiance?.announce?.(`Fin d'alerte au sous-sol. ${NOMS[p.lieu]} : retour à la normale. Merci à l'équipe technique.`);
  }
  const visite = id => { const s = st(); s.vus ||= []; if (!s.vus.includes(id)) { s.vus.push(id); save(s); } H.journal?.earn('speleo'); };
  const head = (id, titre, texte) => `<div class="room-head"><div><div class="stencil" style="color:#bb6bd9">Sous-sol · niveau -1</div><h1>${titre}</h1><p>${texte}</p></div>${H.banner(id, '#bb6bd9')}</div>`;
  const alerte = p => p ? `<div class="ss-alerte" role="alert"><b>⚠ PANNE EN COURS</b> depuis ${new Date(p.debut).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })} : ${PANNES[p.lieu]}. <span>Résous-la ci-dessous.</span></div>` : '';
  const prochaine = () => { const sl = slotNow() + 1, h = hash(sl), t = new Date(sl * SLOT + (h % 46) * 60e3); return `Prochain incident possible vers ${t.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}.`; };

  /* ========== DATA CENTER : trouver le climatiseur en panne ========== */
  const CRAC = [[1, 0], [4, 0], [1, 3], [4, 3]]; // positions des 4 climatiseurs autour de la grille 6 x 4 de baies
  function temperatures(enPanne, t) {
    const out = [];
    for (let y = 0; y < 4; y++) for (let x = 0; x < 6; x++) {
      let froid = 0; CRAC.forEach(([cx, cy], i) => { if (i !== enPanne) froid += 12 / (1 + Math.hypot(x - cx, (y - cy) * 1.3)); });
      out.push(Math.round((37 - froid + Math.sin(t / 900 + x * 1.7 + y) * .6) * 10) / 10);
    }
    return out;
  }
  const couleur = c => c >= 30 ? '#eb5757' : c >= 27 ? '#f2994a' : c >= 24 ? '#f2c230' : '#56ccf2';
  H.view('datacenter', {
    title: 'Data center', icon: 'datacenter', sub: 'Les baies de serveurs et leur refroidissement', zone: 'Sous-sol',
    render(v) {
      visite('datacenter');
      const draw = () => {
        const p = active(), ici = p && p.lieu === 'datacenter', ko = ici ? p.seed % 4 : -1;
        v.innerHTML = head('datacenter', 'Le data center', '24 baies de serveurs alignées en allées, refroidies par quatre climatiseurs de précision placés autour de la salle. Les capteurs affichent la température de l\'air à l\'entrée de chaque baie : au-dessus de 27 °C, les serveurs souffrent.') + alerte(ici ? p : null) +
          `<div class="ax-layout"><div class="card"><h3>Carte thermique</h3><div class="dc-salle"><div class="dc-grid" id="dc-grid"></div>${CRAC.map(([cx, cy], i) => `<button class="dc-crac" data-c="${i}" style="--x:${cx};--y:${cy}" aria-label="Climatiseur ${i + 1}">❄ CLIM ${i + 1}</button>`).join('')}</div>
            <div class="dc-legende"><span style="--c:#56ccf2">&lt; 24 °C</span><span style="--c:#f2c230">24-27</span><span style="--c:#f2994a">27-30</span><span style="--c:#eb5757">&gt; 30 °C</span></div></div>
            <aside class="card ax-info"><h3>${ici ? 'Diagnostic' : 'Tout va bien'}</h3><div id="dc-txt">${ici ? '<p>Une zone de la salle chauffe. Un des quatre climatiseurs est tombé en panne.</p><p><b>Observe la carte thermique</b> : la zone la plus chaude se trouve près du climatiseur fautif. Clique sur ce climatiseur pour le redémarrer.</p>' : `<p>Les quatre climatiseurs tournent. Les baies restent sous 27 °C.</p><p class="hint">${prochaine()}</p>`}</div><div class="dc-stats" id="dc-stats"></div></aside></div>`;
        const grid = H.$('#dc-grid', v);
        const maj = () => {
          if (!grid.isConnected) return false;
          const t = temperatures(ko, Date.now()); grid.innerHTML = t.map((c, i) => `<div class="dc-baie" style="--c:${couleur(c)}"><span>B${String(i + 1).padStart(2, '0')}</span><b>${c.toFixed(1)}°</b></div>`).join('');
          const moy = t.reduce((a, b) => a + b, 0) / t.length, max = Math.max(...t);
          const pue = (1.35 + (ici ? .22 : 0) + Math.sin(Date.now() / 5000) * .02).toFixed(2);
          H.$('#dc-stats', v).innerHTML = `<p>Moyenne : <b>${moy.toFixed(1)} °C</b> · Maximum : <b>${max.toFixed(1)} °C</b></p><p>PUE : <b>${pue}</b> <span class="hint">(énergie totale ÷ énergie des serveurs : plus c'est proche de 1, mieux c'est)</span></p>`;
          return true;
        };
        maj(); const iv = setInterval(() => { if (!maj()) clearInterval(iv); }, 2000);
        H.$$('.dc-crac', v).forEach(b => b.onclick = () => {
          const i = +b.dataset.c;
          if (!ici) { H.$('#dc-txt', v).innerHTML = `<p>Le climatiseur ${i + 1} fonctionne normalement : soufflage à 18 °C, filtres propres.</p><p class="hint">Les data centers séparent souvent les allées froides (devant les baies) et les allées chaudes (derrière), pour que l'air chaud ne se mélange pas à l'air froid.</p>`; return; }
          if (i === ko) { clearInterval(iv); reparer(p); draw(); H.$('#dc-txt', v).innerHTML = `<p>✅ Le climatiseur ${i + 1} redémarre, la température redescend.</p><p class="hint">Dans la vraie vie, une surchauffe déclenche une alerte de supervision bien avant que les serveurs ne s'éteignent. La redondance (N+1 climatiseurs) permet d'en perdre un sans dégâts.</p>`; }
          else { b.classList.add('faux'); H.$('#dc-txt', v).innerHTML = `<p>❌ Le climatiseur ${i + 1} fonctionne. Regarde où se trouvent les baies les plus rouges : le climatiseur en panne est celui qui en est le plus proche.</p>`; }
        });
      };
      draw();
    },
  });

  /* ========== GROUPE ÉLECTROGÈNE : remettre la procédure dans l'ordre ========== */
  const PROCEDURE = [
    ['onduleur', 'Vérifier que les onduleurs ont pris le relais et noter leur autonomie'],
    ['demarrer', 'Démarrer le groupe électrogène'],
    ['stabiliser', 'Attendre que la tension et la fréquence se stabilisent (230 V, 50 Hz)'],
    ['basculer', 'Basculer l\'inverseur de source du réseau vers le groupe'],
    ['controler', 'Contrôler la charge et prévenir l\'équipe d\'astreinte'],
  ];
  H.view('groupe', {
    title: 'Groupe électrogène', icon: 'groupe', sub: 'Onduleurs et secours électrique', zone: 'Sous-sol',
    render(v) {
      visite('groupe');
      const p = active(), ici = p && p.lieu === 'groupe', s = st();
      const carbu = Math.max(20, 100 - (s.tests * 3) % 60);
      v.innerHTML = head('groupe', 'Le groupe électrogène', 'Quand le courant du réseau tombe, les onduleurs tiennent les serveurs sur batterie pendant quelques minutes. Le groupe électrogène, un gros moteur diesel, doit démarrer et prendre le relais avant qu\'elles ne soient vides.') + alerte(ici ? p : null) +
        `<div class="grid2"><div class="card"><svg viewBox="0 0 300 150" class="ge-svg ${ici ? 'noir' : ''}" aria-hidden="true"><rect x="20" y="40" width="170" height="90" rx="6" fill="#4f6b3a" stroke="#2f4024" stroke-width="3"/>${[0, 1, 2, 3, 4, 5].map(i => `<path d="M${40 + i * 22} 56v58" stroke="#2f4024" stroke-width="5"/>`).join('')}<rect x="150" y="20" width="14" height="24" fill="#555"/><g id="ge-fumee" class="${ici ? '' : 'fume'}"><circle cx="157" cy="14" r="6" fill="#aaa" opacity=".5"/><circle cx="163" cy="4" r="8" fill="#bbb" opacity=".35"/></g><rect x="205" y="50" width="70" height="80" rx="4" fill="#3a4352"/><rect x="214" y="60" width="52" height="22" fill="#0e1218"/><text x="240" y="76" text-anchor="middle" font-family="ui-monospace,monospace" font-size="9" fill="${ici ? '#eb5757' : '#6fcf7f'}" id="ge-hz">${ici ? 'RÉSEAU 0 V' : '230 V 50 Hz'}</text>${[0, 1, 2].map(i => `<circle class="blink b${i + 1}" cx="${222 + i * 18}" cy="100" r="5" fill="${ici && i === 0 ? '#eb5757' : '#6fcf7f'}"/>`).join('')}<rect x="0" y="130" width="300" height="20" fill="#2b313b"/></svg>
          <p>Gazole : <b>${carbu}%</b> · Tests effectués : <b>${s.tests}</b></p><div class="ax-jauge"><i style="width:${carbu}%"></i></div><p class="hint">Un groupe se teste chaque mois en charge réelle : un secours jamais testé est un secours qui ne marche pas.</p><button class="btn" id="ge-test" ${ici ? 'disabled' : ''}>▶ Lancer le test mensuel</button></div>
          <div class="card ax-info"><h3>${ici ? 'Coupure de courant !' : 'Procédure de secours'}</h3><div id="ge-zone"></div></div></div>`;
      const zone = H.$('#ge-zone', v);
      if (!ici) {
        zone.innerHTML = `<p>Le réseau électrique fonctionne. Voici ce qu'il faudra faire en cas de coupure :</p><ol>${PROCEDURE.map(x => `<li>${x[1]}</li>`).join('')}</ol><p class="hint">${prochaine()}</p>`;
      } else {
        let auto = 180, choix = [];
        const melange = PROCEDURE.map((x, i) => [x, (p.seed >> (i * 3)) % 7 + i * .01]).sort((a, b) => a[1] - b[1]).map(x => x[0]);
        const rendu = () => {
          zone.innerHTML = `<p>Les onduleurs tiennent les serveurs. Autonomie restante : <b id="ge-auto">${Math.floor(auto / 60)} min ${String(auto % 60).padStart(2, '0')} s</b></p><p>Clique les étapes <b>dans le bon ordre</b> :</p><ol class="ge-ordre">${choix.map(id => `<li>${PROCEDURE.find(x => x[0] === id)[1]}</li>`).join('')}</ol><div class="ge-choix">${melange.filter(x => !choix.includes(x[0])).map(x => `<button class="btn" data-e="${x[0]}">${x[1]}</button>`).join('')}</div><div id="ge-fb" class="hint"></div>`;
          H.$$('[data-e]', zone).forEach(b => b.onclick = () => {
            const attendu = PROCEDURE[choix.length][0];
            if (b.dataset.e === attendu) { choix.push(attendu); if (choix.length === PROCEDURE.length) { clearInterval(iv); reparer(p); fin(true); } else rendu(); }
            else { auto = Math.max(0, auto - 20); rendu(); H.$('#ge-fb', zone).textContent = '❌ Pas encore : réfléchis à ce qui doit être prêt avant cette étape. (-20 s d\'autonomie)'; }
          });
        };
        const fin = ok => { zone.innerHTML = ok ? `<p>✅ Le groupe a pris le relais, les serveurs n'ont jamais été coupés.</p><p class="hint">L'ordre compte : on ne bascule jamais l'inverseur avant que le groupe soit stable, sinon les serveurs reçoivent une tension qui varie. Quand le réseau revient, on fait le chemin inverse.</p>` : `<p>🔋 Les batteries sont vides : les serveurs se sont éteints brutalement.</p><p class="hint">Pas grave, c'est un exercice. Recommence : la panne n'est pas réparée.</p><button class="btn primary" id="ge-re">Recommencer</button>`; if (!ok) H.$('#ge-re', zone).onclick = () => H.rerender(); else setTimeout(() => H.current === 'groupe' && H.rerender(), 4000); };
        rendu();
        const iv = setInterval(() => { if (!zone.isConnected) return clearInterval(iv); auto--; const a = H.$('#ge-auto', zone); if (a) a.textContent = `${Math.floor(auto / 60)} min ${String(auto % 60).padStart(2, '0')} s`; if (auto <= 0) { clearInterval(iv); fin(false); } }, 1000);
      }
      H.$('#ge-test', v).onclick = () => {
        const b = H.$('#ge-test', v); b.disabled = true; const hz = H.$('#ge-hz', v); let n = 0;
        H.$('#ge-fumee', v).classList.add('fume', 'fort');
        const seq = ['DÉMARRAGE', '1450 tr/min', '228 V 49.6 Hz', '230 V 50.0 Hz', 'EN CHARGE ✓'];
        const it = setInterval(() => { hz.textContent = seq[n++]; if (n >= seq.length) { clearInterval(it); const s2 = st(); s2.tests++; save(s2); H.journal?.log('panne', 'Test mensuel du groupe électrogène réussi'); setTimeout(() => H.current === 'groupe' && H.rerender(), 1500); } }, 700);
      };
    },
  });

  /* ========== ARCHIVES : choisir la bonne sauvegarde ========== */
  function bandes(seed) {
    // incident (rançongiciel) à 03h40 : les sauvegardes faites après sont chiffrées, certaines sont incomplètes
    const j = new Date(); j.setHours(0, 0, 0, 0);
    const base = [
      { nom: 'LTO-0412', quand: -3 * 24 + 1, type: 'Complète', etat: 'Vérifiée', lieu: 'Coffre hors site' },
      { nom: 'LTO-0413', quand: -2 * 24 + 1, type: 'Complète', etat: 'Vérifiée', lieu: 'Coffre hors site' },
      { nom: 'LTO-0414', quand: -1 * 24 + 1, type: 'Complète', etat: 'Erreur de lecture', lieu: 'Salle des archives' },
      { nom: 'DSK-0098', quand: -1 * 24 + 13, type: 'Complète', etat: 'Vérifiée', lieu: 'Baie de stockage' },
      { nom: 'DSK-0099', quand: 1, type: 'Complète', etat: 'Non vérifiée (interrompue à 42 %)', lieu: 'Baie de stockage' },
      { nom: 'DSK-0100', quand: 3, type: 'Incrémentale', etat: 'Vérifiée', lieu: 'Baie de stockage' },
      { nom: 'DSK-0101', quand: 5, type: 'Complète', etat: 'Vérifiée', lieu: 'Baie de stockage' },
    ];
    // la bonne réponse : la plus récente complète, vérifiée et antérieure à l'incident (03h40) = DSK-0098 ; on varie l'ordre d'affichage
    return base.map(b => ({ ...b, date: new Date(j.getTime() + b.quand * 3600e3) })).sort((a, b) => a.date - b.date);
  }
  const BONNE = 'DSK-0098';
  const RAISONS = {
    'LTO-0412': 'Elle est saine, mais vieille de trois jours : tu perdrais deux jours de travail alors qu\'il existe plus récent.',
    'LTO-0413': 'Saine, mais il existe une sauvegarde complète et vérifiée plus récente avant l\'incident.',
    'LTO-0414': 'La bande a une erreur de lecture : une sauvegarde qu\'on ne peut pas relire ne sert à rien.',
    'DSK-0099': 'Elle a été interrompue à 42 % : elle est incomplète.',
    'DSK-0100': 'Elle a été faite après 03h40 : elle contient déjà les fichiers chiffrés. Et une incrémentale seule ne suffit pas.',
    'DSK-0101': 'Faite à 05h00, après l\'attaque : elle contient les fichiers chiffrés par le rançongiciel.',
  };
  H.view('archives', {
    title: 'Salle des archives', icon: 'archives', sub: 'Sauvegardes et mémoire du hangar', zone: 'Sous-sol',
    render(v) {
      visite('archives');
      const p = active(), ici = p && p.lieu === 'archives';
      const ev = H.journal?.data.events || [], parMois = {};
      ev.forEach(e => { const k = new Date(e.t).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }); parMois[k] = (parMois[k] || 0) + 1; });
      v.innerHTML = head('archives', 'La salle des archives', 'Des rayonnages de bandes magnétiques et des disques de sauvegarde. C\'est ici qu\'on vient quand tout a cassé. Règle d\'or : 3 copies, sur 2 supports différents, dont 1 hors site.') + alerte(ici ? p : null) +
        `<div class="grid2"><div class="card ax-info"><h3>${ici ? 'Restauration urgente' : 'Sauvegardes'}</h3><div id="ar2-zone"></div></div>
          <div class="card"><h3>📚 Archives du hangar</h3><p class="hint" style="margin-top:0">Toutes tes aventures notées au journal de bord, classées par mois.</p>${Object.keys(parMois).length ? `<ul class="ax-list">${Object.entries(parMois).map(([m, n]) => `<li><b>${m}</b> : ${n} événement(s)</li>`).join('')}</ul>` : '<p class="hint">Le journal est encore vide.</p>'}<p>Pannes réparées : <b>${H.journal?.data.stats.pannes || 0}</b></p><a class="btn" href="#journal">Ouvrir le journal de bord</a></div></div>`;
      const zone = H.$('#ar2-zone', v);
      if (!ici) { zone.innerHTML = `<p>Les sauvegardes de la nuit se sont bien passées. Les bandes partent chaque semaine dans un coffre hors site.</p><ul class="ax-list"><li><b>3</b> copies des données</li><li>sur <b>2</b> supports différents (disques et bandes)</li><li>dont <b>1</b> hors site (et idéalement une copie hors ligne, qu'un pirate ne peut pas atteindre)</li></ul><p class="hint">${prochaine()}</p>`; return; }
      const liste = bandes(p.seed);
      zone.innerHTML = `<p>Cette nuit à <b>03h40</b>, un rançongiciel a chiffré le serveur de fichiers. Il faut restaurer les données <b>avec le moins de pertes possible</b>, à partir d'une sauvegarde saine.</p><p>Choisis la bonne :</p><div class="bandes">${liste.map(b => `<button class="bande" data-b="${b.nom}"><b>${b.nom}</b><span>${b.date.toLocaleString('fr-FR', { weekday: 'short', day: '2-digit', hour: '2-digit', minute: '2-digit' })}</span><span>${b.type} · ${b.etat}</span><span class="hint">${b.lieu}</span></button>`).join('')}</div><div id="ar2-fb"></div>`;
      H.$$('.bande', zone).forEach(b => b.onclick = () => {
        const n = b.dataset.b, fb = H.$('#ar2-fb', zone);
        if (n === BONNE) { reparer(p); H.$$('.bande', zone).forEach(x => x.disabled = true); b.classList.add('ok'); fb.innerHTML = `<p>✅ <b>${n}</b> : la sauvegarde complète et vérifiée la plus récente avant l'attaque. Restauration lancée, on ne perd que les quelques heures entre 13h00 hier et l'incident.</p><p class="hint">Avant de restaurer, on isole le serveur et on corrige la porte d'entrée de l'attaquant, sinon il recommencera.</p>`; }
        else { b.classList.add('ko'); fb.innerHTML = `<p>❌ ${RAISONS[n]}</p>`; }
      });
    },
  });

  // annonce au haut-parleur quand une panne se déclare
  let annoncee = (active() || {}).id || null;
  setInterval(() => {
    const p = active(); if (!p || p.id === annoncee) return; annoncee = p.id;
    H.ambiance?.announce?.(`Alerte au sous-sol. ${NOMS[p.lieu]} : ${PANNES[p.lieu].toLowerCase()}. Équipe technique demandée au niveau moins un.`);
    H.toast?.(`⚠ <b>Panne au sous-sol</b> : ${PANNES[p.lieu]}`);
    if (H.current === 'hall') H.rerender?.();
  }, 20000);

  H.soussol = { active, panne, NOMS, PANNES, LIEUX };
})();
