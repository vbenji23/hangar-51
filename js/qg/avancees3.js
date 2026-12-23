// Technologies avancées (3/3) : 15. Project Chimera, 16. Neural Interface, 17. Matter Lab,
// 18. Photon Engine, 19. Time Capsule, 20. Prototype Registry.
(() => {
  const { lire, ecrire, bulle } = H.kit;
  const C = '#06b6d4', tete = H.kit.tete('Technologies avancées', '🔮', C), K$ = H.kit.caisse('h51-avtech3-gains');
  const log = t => H.journal?.log('avtech', t), earn = b => H.journal?.earn(b);
  const go = v => H.$$('[data-go]', v).forEach(b => b.onclick = () => { location.hash = b.dataset.go; });
  const garde = (v, id) => { const j = {}; v._jeton = j; return () => v._jeton === j && H.current === id; };
  const dt = t => new Date(t).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });

  /* ======================= 15. PROJECT CHIMERA ======================= */
  const MODULES = { holo: ['💠', 'Projecteur holographique', '#22d3ee'], quant: ['⚛️', 'Cœur quantique', '#a78bfa'], exo: ['🦾', 'Exosquelette', '#f97316'], ia: ['🧠', 'IA spécialisée', '#ec4899'], photon: ['🔆', 'Processeur photonique', '#facc15'], matiere: ['🧪', 'Matériau intelligent', '#4ade80'], drone: ['🛸', 'Drone autonome', '#60a5fa'], bio: ['🧬', 'Capteur biologique', '#f43f5e'] };
  // recettes : [modules triés, nom, emoji, description, stabilité]
  const RECETTES = [
    [['exo', 'ia', 'matiere'], 'Armure adaptative', '🛡️', 'Un exosquelette dont le matériau se raidit là où l\'IA prévoit un choc.', 82],
    [['drone', 'holo', 'ia'], 'Sentinelle fantôme', '👻', 'Un drone qui projette un hologramme de garde et analyse ce qu\'il voit.', 76],
    [['ia', 'photon', 'quant'], 'Oracle photonique', '🔮', 'Une IA qui calcule à la vitesse de la lumière sur un cœur quantique.', 58],
    [['bio', 'exo', 'ia'], 'Exosquelette médical', '🩺', 'Il lit les signaux du corps et adapte l\'aide à la marche.', 88],
    [['drone', 'matiere', 'photon'], 'Essaim lumineux', '✨', 'Des micro-drones qui communiquent par laser.', 71],
    [['bio', 'holo', 'quant'], 'Miroir de l\'esprit', '🪞', 'Affiche en hologramme une simulation de pensée. Très instable.', 34],
    [['holo', 'matiere', 'photon'], 'Mur de lumière solide', '🧱', 'Une cloison de lumière qui arrête… presque tout.', 63],
    [['drone', 'exo', 'quant'], 'Téléporteur de colis', '📦', 'Le rêve du quai de chargement. Il perd encore un colis sur trois.', 41],
    [['bio', 'drone', 'ia'], 'Gardien des serres', '🌿', 'Un drone qui soigne les plantes de la serre tout seul.', 90],
    [['ia', 'matiere', 'quant'], 'Coffre auto-cicatrisant', '🔐', 'Un coffre dont la paroi se répare et dont la clé est quantique.', 67],
    [['exo', 'holo', 'photon'], 'Combinaison furtive', '🫥', 'Elle projette ce qu\'il y a derrière elle. Presque invisible.', 55],
    [['bio', 'matiere', 'photon'], 'Peau photonique', '🫀', 'Un pansement qui mesure la cicatrisation avec de la lumière.', 79],
  ];
  const cle = L => [...L].sort().join('+');
  H.view('project-chimera', {
    title: 'Project Chimera', icon: 'project-chimera', sub: 'Assembler des technologies expérimentales', zone: 'Technologies avancées',
    render(v) {
      const ok = garde(v, 'project-chimera'); let socles = [null, null, null], anim = null;
      const draw = msg => {
        const s = lire('h51-chimera', { trouves: {}, essais: 0, echecs: 0 }), plein = socles.every(Boolean);
        v.innerHTML = tete('project-chimera', '🧬 Project Chimera', 'Le projet le plus secret du laboratoire avancé : assembler trois technologies du hangar pour créer une « chimère », une invention qui n\'existait pas. Certaines combinaisons fonctionnent, d\'autres explosent. Chaque chimère stable rejoint le registre des prototypes.') + bulle(msg) +
          `<div class="ch-labo ${anim || ''}"><svg viewBox="0 0 400 300" class="ch-svg"><defs><radialGradient id="chg"><stop offset="0" stop-color="#fff"/><stop offset=".4" stop-color="#22d3ee"/><stop offset="1" stop-color="#22d3ee" stop-opacity="0"/></radialGradient></defs><circle cx="200" cy="160" r="110" fill="none" stroke="#155e75" stroke-width="2" stroke-dasharray="4 6" class="ch-rot"/><circle cx="200" cy="160" r="${plein ? 46 : 30}" fill="url(#chg)" class="ch-coeur"/>${[[200, 40], [96, 220], [304, 220]].map(([x, y], k) => `<line x1="200" y1="160" x2="${x}" y2="${y}" stroke="${socles[k] ? MODULES[socles[k]][2] : '#1e293b'}" stroke-width="4" class="${socles[k] ? 'ch-flux' : ''}"/>`).join('')}</svg>${[[50, 13], [24, 73], [76, 73]].map(([x, y], k) => `<button class="ch-socle ${socles[k] ? 'plein' : ''}" data-so="${k}" style="left:${x}%;top:${y}%;--c:${socles[k] ? MODULES[socles[k]][2] : '#334155'}">${socles[k] ? `<span>${MODULES[socles[k]][0]}</span><small>${MODULES[socles[k]][1]}</small>` : '<span>＋</span><small>vide</small>'}</button>`).join('')}</div>
          <div class="ch-mods">${Object.entries(MODULES).map(([k, [e, n, c]]) => `<button class="ch-m ${socles.includes(k) ? 'pris' : ''}" data-mo="${k}" style="--c:${c}"><span>${e}</span>${n}</button>`).join('')}</div>
          <div class="row" style="gap:8px;justify-content:center;margin:10px 0"><button class="btn primary" id="ch-go" ${plein ? '' : 'disabled'}>⚡ Fusionner</button><button class="btn" id="ch-vide">Vider les socles</button></div>
          <div class="card"><h3>📜 Chimères découvertes : ${Object.keys(s.trouves).length} / ${RECETTES.length}</h3><p class="hint">${s.essais} fusion(s), ${s.echecs} échec(s).</p><div class="ch-cat">${RECETTES.map(r => { const t = s.trouves[cle(r[0])]; return t ? `<div class="ch-c ok"><span>${r[2]}</span><b>${r[1]}</b><small>${r[0].map(m => MODULES[m][0]).join(' + ')} · stabilité ${r[4]} %</small><p>${r[3]}</p></div>` : `<div class="ch-c"><span>❔</span><b>Chimère inconnue</b><small>${r[0].map((m, i) => i === 0 ? MODULES[m][0] : '❔').join(' + ')}</small></div>`; }).join('')}</div></div>
          <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px"><button class="btn" data-go="prototype-registry">🗂️ Registre des prototypes</button><button class="btn" data-go="musee-technologies">🏛️ Musée des technologies</button></div>`;
        go(v);
        H.$$('[data-mo]', v).forEach(b => b.onclick = () => { const k = b.dataset.mo; if (socles.includes(k)) socles = socles.map(x => x === k ? null : x); else { const i = socles.indexOf(null); if (i < 0) return; socles[i] = k; } draw(); });
        H.$$('[data-so]', v).forEach(b => b.onclick = () => { socles[+b.dataset.so] = null; draw(); });
        H.$('#ch-vide', v).onclick = () => { socles = [null, null, null]; draw(); };
        H.$('#ch-go', v).onclick = () => {
          anim = 'fusion'; draw(); setTimeout(() => { if (!ok()) return; const s2 = lire('h51-chimera', { trouves: {}, essais: 0, echecs: 0 }), R = RECETTES.find(r => cle(r[0]) === cle(socles)); s2.essais++;
            if (R && Math.random() * 100 < Math.max(R[4], 30) + 20) { const neuf = !s2.trouves[cle(socles)]; s2.trouves[cle(socles)] = s2.trouves[cle(socles)] || Date.now(); ecrire('h51-chimera', s2); anim = 'reussi'; if (neuf) { log(`Project Chimera : ${R[1]} créée`); K$.gagner('ch-' + cle(socles), 4); earn('chimere'); if (Object.keys(s2.trouves).length >= 6) earn('chimere-6'); } socles = [null, null, null]; draw(['ok', `${R[2]} <b>${R[1]}</b> ${neuf ? 'est née !' : 'a été recréée.'} ${R[3]}`]); }
            else { s2.echecs++; ecrire('h51-chimera', s2); anim = 'boum'; if (s2.echecs >= 5) earn('chimere-instable'); draw(['faute', R ? `💥 La chimère était instable (${R[4]} %) et s'est désagrégée. Réessaie : c'est une question de chance.` : '💥 Ces trois technologies refusent de fonctionner ensemble. Essaie une autre combinaison.']); }
            setTimeout(() => { if (ok()) { anim = null; const l = H.$('.ch-labo', v); if (l) l.className = 'ch-labo'; } }, 1200);
          }, 1400);
        };
      };
      draw();
    },
  });

  /* ======================= 16. NEURAL INTERFACE ======================= */
  const ELEC = [['Fp1', 38, 22], ['Fp2', 62, 22], ['C3', 30, 50], ['Cz', 50, 46], ['C4', 70, 50], ['P3', 34, 74], ['Pz', 50, 78], ['P4', 66, 74]];
  const DONNEES = [['Un fabricant de casques veut acheter tes enregistrements cérébraux bruts pour « améliorer ses produits ».', false, 'Les signaux du cerveau peuvent révéler des états de fatigue, de stress, voire des pathologies. On ne les vend pas.'], ['L\'interface veut garder ton profil de calibration sur l\'appareil, pour ne pas recommencer à chaque fois.', true, 'Gardé localement et seulement pour le service rendu : c\'est raisonnable.'], ['Une appli de « productivité » veut lire ton niveau de concentration en continu et l\'envoyer à ton employeur.', false, 'Surveiller l\'attention de quelqu\'un au travail par son cerveau est une atteinte grave à la vie privée.'], ['Le service médical demande l\'accès, avec ton accord écrit, pour suivre ta rééducation.', true, 'Finalité de soin, consentement explicite : c\'est un usage légitime.']];
  H.view('neural-interface', {
    title: 'Neural Interface', icon: 'neural-interface', sub: 'Une interface cerveau-machine simulée', zone: 'Technologies avancées',
    render(v) {
      const ok = garde(v, 'neural-interface'); let etape = 0, imp = ELEC.map((_, i) => 18 + (i * 7) % 15), cal = [], cue = null, robot = [0, 0], cible = [3, 2], pilote = 0, reussi = 0, jj = 0;
      const st = () => lire('h51-neuro', {});
      const qualite = () => Math.round(ELEC.reduce((a, _, i) => a + (imp[i] <= 10 ? 1 : 0), 0) / ELEC.length * 100);
      const precision = () => { if (!cal.length) return 0; const b = cal.filter(x => x).length / cal.length; return Math.round(Math.min(95, 50 + (b * 100 - 50) * .5 + qualite() * .35)); };
      const draw = msg => {
        jj++; const E = ['🎧 Électrodes', '🎯 Calibration', '🕹️ Pilotage', '🔒 Vie privée'];
        v.innerHTML = tete('neural-interface', '🧠 Neural Interface', 'Une interface cerveau-machine simulée. On pose des électrodes sur le crâne, on apprend à l\'ordinateur à reconnaître deux intentions (imaginer bouger la main gauche ou la main droite), puis on pilote un robot par la pensée. Rien ne lit ton vrai cerveau ici : les signaux sont simulés, mais les étapes sont celles des vraies interfaces.') + bulle(msg) +
          `<div class="seg" style="margin:10px 0;flex-wrap:wrap">${E.map((e, k) => `<button data-et="${k}" class="${etape === k ? 'on' : ''}">${k + 1}. ${e}</button>`).join('')}</div><div class="grid2"><div class="card ni-eeg"><h3>📈 Signaux EEG (simulés)</h3><canvas id="ni-c" width="560" height="300"></canvas><div class="ni-bandes" id="ni-b"></div></div><div class="card" id="ni-z"></div></div>`;
        H.$$('[data-et]', v).forEach(b => b.onclick = () => { etape = +b.dataset.et; draw(); });
        const z = H.$('#ni-z', v);
        if (etape === 0) {
          z.innerHTML = `<h3>🎧 Pose les électrodes</h3><p>Clique une électrode pour ajouter du gel conducteur : l'impédance doit descendre sous <b>10 kΩ</b> pour un bon signal.</p><div class="ni-tete"><svg viewBox="0 0 100 100"><ellipse cx="50" cy="52" rx="38" ry="42" fill="#fde2c8" stroke="#b08968"/><path d="M46 10 L50 4 L54 10" fill="#fde2c8" stroke="#b08968"/><ellipse cx="12" cy="52" rx="4" ry="8" fill="#fde2c8" stroke="#b08968"/><ellipse cx="88" cy="52" rx="4" ry="8" fill="#fde2c8" stroke="#b08968"/></svg>${ELEC.map(([n, x, y], i) => `<button class="ni-e ${imp[i] <= 10 ? 'ok' : imp[i] <= 18 ? 'moyen' : ''}" data-e="${i}" style="left:${x}%;top:${y}%"><b>${n}</b><small>${imp[i]} kΩ</small></button>`).join('')}</div><p>Qualité du signal : <b>${qualite()} %</b></p>${qualite() === 100 ? '<button class="btn primary" id="ni-n">Passer à la calibration →</button>' : ''}`;
          H.$$('[data-e]', z).forEach(b => b.onclick = () => { const i = +b.dataset.e; imp[i] = Math.max(3, imp[i] - 4 - Math.floor(Math.random() * 4)); if (qualite() === 100) earn('neuro-electrodes'); draw(); });
        }
        if (etape === 1) {
          z.innerHTML = `<h3>🎯 Calibration (${cal.length} / 12)</h3><p>Quand une flèche apparaît, <b>imagine</b> bouger la main de ce côté… et appuie sur le bouton correspondant (dans une vraie interface, c'est ton cerveau qui fait le travail). Pendant ce temps, le rythme « mu » faiblit au-dessus de l'hémisphère opposé : C4 pour la main gauche, C3 pour la droite.</p><div class="ni-cue" id="ni-cue">${cal.length >= 12 ? '✔' : '…'}</div><div class="row" style="gap:8px;justify-content:center"><button class="btn" id="ni-g" style="font-size:20px">⬅ Gauche</button><button class="btn" id="ni-d" style="font-size:20px">Droite ➡</button></div><p>Précision estimée du décodeur : <b>${precision()} %</b>${qualite() < 100 ? ' (limitée : électrodes mal posées)' : ''}</p>${cal.length >= 12 ? '<button class="btn primary" id="ni-n">Passer au pilotage →</button><button class="btn" id="ni-r">↻ Recalibrer</button>' : ''}`;
          const nouv = () => { if (cal.length >= 12) { cue = null; return; } cue = Math.random() < .5 ? 'g' : 'd'; const c = H.$('#ni-cue', v); if (c) c.textContent = cue === 'g' ? '⬅' : '➡'; };
          const rep = r => { if (!cue) return; cal.push(r === cue); cue = null; if (cal.length >= 12) { const s = st(); s.precision = precision(); ecrire('h51-neuro', s); earn('neuro-calibre'); log(`Neural Interface : calibration à ${precision()} %`); draw(); } else { H.$('#ni-cue', v).textContent = '…'; setTimeout(() => { if (ok()) nouv(); }, 700); } };
          H.$('#ni-g', z).onclick = () => rep('g'); H.$('#ni-d', z).onclick = () => rep('d');
          const r2 = H.$('#ni-r', z); if (r2) r2.onclick = () => { cal = []; draw(); };
          if (cal.length < 12) setTimeout(() => { if (ok()) nouv(); }, 600);
        }
        if (etape === 2) {
          const p = precision() || (st().precision || 0);
          z.innerHTML = `<h3>🕹️ Pilote le robot par la pensée</h3>${p ? `<p>Amène le robot 🤖 jusqu'à la batterie 🔋. Chaque intention est décodée avec <b>${p} %</b> de précision : parfois, il comprend l'inverse !</p><div class="ni-grille">${Array.from({ length: 30 }, (_, k) => { const x = k % 6, y = Math.floor(k / 6); return `<div>${x === robot[0] && y === robot[1] ? '🤖' : x === cible[0] && y === cible[1] ? '🔋' : ''}</div>`; }).join('')}</div><div class="ni-pad"><button class="btn" data-pi="0,-1">⬆</button><div><button class="btn" data-pi="-1,0">⬅</button><button class="btn" data-pi="1,0">➡</button></div><button class="btn" data-pi="0,1">⬇</button></div><p class="hint">${pilote} commande(s) · ${reussi} batterie(s) récupérée(s)</p>` : '<p>Fais d\'abord la calibration.</p>'}`;
          H.$$('[data-pi]', z).forEach(b => b.onclick = () => { let [dx, dy] = b.dataset.pi.split(',').map(Number); pilote++; if (Math.random() * 100 > p) { dx = -dx; dy = -dy; H.toast?.('🌀 Intention mal décodée'); } robot = [Math.max(0, Math.min(5, robot[0] + dx)), Math.max(0, Math.min(4, robot[1] + dy))]; if (robot[0] === cible[0] && robot[1] === cible[1]) { reussi++; cible = [Math.floor(Math.random() * 6), Math.floor(Math.random() * 5)]; if (reussi >= 3) { earn('neuro-pilote'); K$.gagner('neuro-pilote', 4); } } draw(); });
        }
        if (etape === 3) {
          const s = st(), d = s.donnees || {}; const fini = Object.keys(d).length === DONNEES.length;
          z.innerHTML = `<h3>🔒 Tes données neuronales</h3><p>Les signaux du cerveau sont parmi les données les plus intimes qui existent. Qui peut y accéder ?</p>${DONNEES.map(([t, bon, ex], k) => `<div class="ni-d">${t}${d[k] === undefined ? `<div class="row" style="gap:6px;margin-top:6px"><button class="btn" data-dn="${k}|1">✔ Accepter</button><button class="btn" data-dn="${k}|0">✖ Refuser</button></div>` : `<p class="rp-bulle ${d[k] === bon ? 'rpb-ok' : 'rpb-faute'}">${d[k] ? 'Accepté' : 'Refusé'} · ${d[k] === bon ? '✔' : '✖'} ${ex}</p>`}</div>`).join('')}${fini ? '<button class="btn" id="ni-raz">↻ Recommencer</button>' : ''}`;
          H.$$('[data-dn]', z).forEach(b => b.onclick = () => { const [k, x] = b.dataset.dn.split('|'), s2 = st(); s2.donnees = { ...(s2.donnees || {}), [k]: x === '1' }; ecrire('h51-neuro', s2); if (Object.keys(s2.donnees).length === DONNEES.length && DONNEES.every((q, i) => s2.donnees[i] === q[1])) { earn('neuro-vie-privee'); K$.gagner('neuro-vp', 3); } draw(); });
          const rz = H.$('#ni-raz', z); if (rz) rz.onclick = () => { const s2 = st(); delete s2.donnees; ecrire('h51-neuro', s2); draw(); };
        }
        const n = H.$('#ni-n', z); if (n) n.onclick = () => { etape++; draw(); };
        // EEG simulé
        const cv = H.$('#ni-c', v), x = cv.getContext('2d'), mon = jj; let t = 0;
        const CH = ['Fp1', 'C3', 'Cz', 'C4', 'Pz'];
        const pas = () => { if (!ok() || mon !== jj) return; t += 1 / 60; const W = cv.width, Hh = cv.height, q = qualite() / 100; x.fillStyle = '#020617'; x.fillRect(0, 0, W, Hh);
          CH.forEach((c, i) => { const y0 = 30 + i * 56; x.fillStyle = '#64748b'; x.font = '11px ui-monospace'; x.fillText(c, 4, y0 + 4); x.strokeStyle = ['#22d3ee', '#a78bfa', '#4ade80', '#f472b6', '#facc15'][i]; x.lineWidth = 1.2; x.beginPath();
            for (let px = 40; px < W; px += 2) { const tt = t + px / 140, desync = cue && ((cue === 'g' && c === 'C4') || (cue === 'd' && c === 'C3')) ? .25 : 1, mu = Math.sin(tt * 2 * Math.PI * 10) * 9 * desync, al = Math.sin(tt * 2 * Math.PI * 9.3 + i) * 5, be = Math.sin(tt * 2 * Math.PI * 21 + i * 2) * 3, br = (Math.random() - .5) * (4 + (1 - q) * 30), y = y0 + (c === 'C3' || c === 'C4' ? mu : al) + be + br + (c === 'Fp1' && Math.sin(tt * 1.3) > .97 ? -18 : 0); px === 40 ? x.moveTo(px, y) : x.lineTo(px, y); } x.stroke(); });
          if (jj === mon && Math.floor(t * 60) % 15 === 0) { const b = H.$('#ni-b', v); if (b) { const P = [['Delta', '1–4 Hz', 30 + Math.random() * 10], ['Thêta', '4–8 Hz', 25 + Math.random() * 10], ['Alpha / mu', '8–12 Hz', (cue ? 30 : 60) + Math.random() * 10], ['Bêta', '13–30 Hz', 35 + Math.random() * 15], ['Gamma', '> 30 Hz', 10 + Math.random() * 8]]; b.innerHTML = P.map(([n2, f, p2]) => `<div><small>${n2}</small><div class="meter"><i style="width:${p2}%;background:#22d3ee"></i></div><span>${f}</span></div>`).join(''); } }
          requestAnimationFrame(pas); };
        requestAnimationFrame(pas);
      };
      draw();
    },
  });

  /* ======================= 17. MATTER LAB ======================= */
  const ELEMENTS = { Fe: ['Fer', 7.87, '#94a3b8'], C: ['Carbone', 2.2, '#1f2937'], Cr: ['Chrome', 7.19, '#cbd5e1'], Ni: ['Nickel', 8.9, '#a3a3a3'], Al: ['Aluminium', 2.7, '#e2e8f0'], Ti: ['Titane', 4.5, '#64748b'], Cu: ['Cuivre', 8.96, '#d97706'], Sn: ['Étain', 7.3, '#9ca3af'], Si: ['Silicium', 2.33, '#475569'] };
  // matériaux connus : [id, nom, emoji, test(compo, procédé), propriétés de base]
  const MATS = [
    ['acier', 'Acier', '⚙️', (c, p) => c.Fe >= 90 && c.C >= .2 && c.C <= 2 && (c.Cr || 0) < 10.5, 'Fer + un peu de carbone : dur et solide.'],
    ['inox', 'Acier inoxydable', '🍴', (c, p) => c.Fe >= 60 && (c.Cr || 0) >= 10.5 && (c.C || 0) <= 1.2, 'Au moins 10,5 % de chrome : une fine couche d\'oxyde le protège de la rouille.'],
    ['bronze', 'Bronze', '🔔', (c, p) => c.Cu >= 75 && (c.Sn || 0) >= 5 && (c.Sn || 0) <= 25, 'Cuivre + étain : le premier alliage de l\'histoire humaine.'],
    ['duralumin', 'Duralumin', '✈️', (c, p) => c.Al >= 90 && (c.Cu || 0) >= 3 && (c.Cu || 0) <= 5, 'Aluminium + cuivre : léger et solide, l\'alliage des avions.'],
    ['ta6v', 'Alliage de titane', '🦴', (c, p) => c.Ti >= 85 && (c.Al || 0) >= 4 && (c.Al || 0) <= 8, 'Titane + aluminium : très résistant, léger, toléré par le corps (prothèses).'],
    ['fonte', 'Fonte', '🍳', (c, p) => c.Fe >= 90 && c.C > 2 && c.C <= 5, 'Beaucoup de carbone : dure mais cassante.'],
    ['nichrome', 'Nichrome', '🔥', (c, p) => c.Ni >= 70 && (c.Cr || 0) >= 15, 'Nickel + chrome : résiste à la chaleur, le fil des grille-pain.'],
    ['silicium', 'Silicium pur', '💾', (c, p) => c.Si >= 99 && p.refroid === 'lent', 'Refroidi lentement en un seul cristal : la base des puces électroniques.'],
    ['verre-met', 'Verre métallique', '🪩', (c, p) => p.refroid === 'trempe' && Object.keys(c).filter(k => c[k] >= 5).length >= 3, 'Refroidi si vite que les atomes n\'ont pas le temps de s\'ordonner : un métal amorphe.'],
  ];
  const proprietes = (c, p) => { const tot = Object.values(c).reduce((a, b) => a + b, 0) || 1, dens = Object.entries(c).reduce((a, [k, x]) => a + ELEMENTS[k][1] * x / tot, 0);
    const dur = Math.min(100, 20 + (c.C || 0) * 18 + (c.Cr || 0) * 1.2 + (c.Ti || 0) * .4 + (c.Sn || 0) * 1.5 + (p.refroid === 'trempe' ? 25 : p.refroid === 'rapide' ? 12 : 0)), fragile = Math.min(100, (c.C > 2 ? 50 : 5) + (p.refroid === 'trempe' ? 25 : 0) + (c.Si || 0) * .4);
    return { densite: +dens.toFixed(2), durete: Math.round(dur), resistance: Math.round(Math.min(100, dur * .7 + (c.Ti || 0) * .3 + (c.Ni || 0) * .2 - fragile * .3 + 20)), corrosion: Math.round(Math.min(100, (c.Cr || 0) * 4 + (c.Ti || 0) * .7 + (c.Ni || 0) * .6 + (c.Al || 0) * .3 + (c.Cu || 0) * .3 + 10)), conduction: Math.round(Math.min(100, (c.Cu || 0) * .95 + (c.Al || 0) * .6 + (c.Fe || 0) * .2 + (c.Si || 0) * .1)), fragilite: Math.round(fragile) }; };
  const DEFIS = [['exo', '🦾', 'Pour ExoTech', 'Un châssis léger et résistant : densité ≤ 5, résistance ≥ 55.', P => P.densite <= 5 && P.resistance >= 55], ['marin', '⚓', 'Pour le port', 'Une coque qui ne rouille pas : corrosion ≥ 60, dureté ≥ 40.', P => P.corrosion >= 60 && P.durete >= 40], ['cable', '🔌', 'Pour le datacenter', 'Des câbles : conduction ≥ 70.', P => P.conduction >= 70]];
  H.view('matter-lab', {
    title: 'Matter Lab', icon: 'matter-lab', sub: 'Créer des matériaux en simulation', zone: 'Technologies avancées',
    render(v) {
      const ok = garde(v, 'matter-lab'); let c = { Fe: 98, C: .8 }, p = { temp: 1500, refroid: 'normal' }, res = null, jj = 0;
      const draw = msg => {
        jj++; const s = lire('h51-matter', { materiaux: {}, defis: {} }), tot = Object.values(c).reduce((a, b) => a + b, 0);
        v.innerHTML = tete('matter-lab', '⚗️ Matter Lab', 'Le laboratoire de création de matériaux. Dose les éléments, choisis la température et la vitesse de refroidissement, et regarde les atomes s\'organiser. Selon la recette, tu obtiens un acier, un bronze, un alliage d\'avion… ou une catastrophe cassante. Chaque matériau identifié entre au registre.') + bulle(msg) +
          `<div class="grid2"><div class="card"><h3 id="ml-tot">🧂 Composition (total ${tot.toFixed(1)} %)</h3>${Object.entries(ELEMENTS).map(([k, [n, d, col]]) => `<div class="ml-el"><span style="--c:${col}">${k}</span><small>${n}</small><input type="range" data-el="${k}" min="0" max="${k === 'C' ? 6 : 100}" step="${k === 'C' ? .1 : 1}" value="${c[k] || 0}"><b>${(c[k] || 0).toFixed(k === 'C' ? 1 : 0)} %</b></div>`).join('')}<p class="hint">Le total doit faire 100 % (± 1).</p>
            <h3>🔥 Procédé</h3><label class="si-seuil">Température de fusion : <b>${p.temp} °C</b><input type="range" id="ml-t" min="600" max="3000" step="50" value="${p.temp}"></label><div class="seg">${[['lent', '🐢 Lent'], ['normal', 'Normal'], ['rapide', '💨 Rapide'], ['trempe', '❄️ Trempe']].map(([k, n]) => `<button data-rf="${k}" class="${p.refroid === k ? 'on' : ''}">${n}</button>`).join('')}</div><button class="btn primary" id="ml-go" style="margin-top:10px" ${Math.abs(tot - 100) <= 1 ? '' : 'disabled'}>🔥 Fondre et couler</button></div>
            <div class="card"><h3>🔬 Structure atomique</h3><canvas id="ml-c" width="420" height="300" class="ml-cv"></canvas>${res ? `<div class="ml-res">${res.mat ? `<b>${res.mat[2]} ${res.mat[1]}</b><p>${res.mat[4]}</p>` : res.err ? `<b>💥 ${res.err}</b>` : '<b>🧱 Alliage sans nom</b><p>Il existe, mais ne correspond à aucun matériau connu.</p>'}${res.P ? `<div class="ml-props">${[['Densité', res.P.densite + ' g/cm³', res.P.densite / 9 * 100], ['Dureté', res.P.durete, res.P.durete], ['Résistance', res.P.resistance, res.P.resistance], ['Anti-corrosion', res.P.corrosion, res.P.corrosion], ['Conduction', res.P.conduction, res.P.conduction], ['Fragilité', res.P.fragilite, res.P.fragilite]].map(([n, val, w]) => `<div class="sr-j" style="grid-template-columns:100px 1fr 80px"><small>${n}</small><div class="meter"><i style="width:${Math.min(100, w)}%;background:${C}"></i></div><b>${val}</b></div>`).join('')}</div>` : ''}</div>` : '<p class="hint">Lance une coulée pour voir le résultat.</p>'}</div></div>
          <div class="grid2"><div class="card"><h3>🎯 Commandes des autres salles</h3>${DEFIS.map(([id, e, n, d]) => `<div class="dw-defi ${s.defis[id] ? 'ok' : ''}"><span>${s.defis[id] ? '✔' : '○'} ${e} <b>${n}</b> · ${d}</span></div>`).join('')}</div>
            <div class="card"><h3>📒 Cahier des matériaux : ${Object.keys(s.materiaux).length} / ${MATS.length}</h3><div class="ml-cahier">${MATS.map(m => `<span class="${s.materiaux[m[0]] ? 'ok' : ''}" title="${s.materiaux[m[0]] ? H.esc(m[4]) : '???'}">${s.materiaux[m[0]] ? m[2] + ' ' + m[1] : '❔ ???'}</span>`).join('')}</div><p class="hint">Indices : l'inox demande du chrome, le bronze de l'étain, le silicium un refroidissement lent, le verre métallique une trempe et au moins trois éléments.</p></div></div>
          <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px"><button class="btn" data-go="materiaux">🔍 Identifier des échantillons (labo des matériaux)</button><button class="btn" data-go="exotech">🦾 ExoTech</button></div>`;
        go(v);
        H.$$('[data-el]', v).forEach(r => r.oninput = () => { const k = r.dataset.el, val = +r.value; if (val) c[k] = val; else delete c[k]; r.nextElementSibling.textContent = val.toFixed(k === 'C' ? 1 : 0) + ' %'; const t2 = Object.values(c).reduce((a, b) => a + b, 0); H.$('#ml-tot', v).textContent = `🧂 Composition (total ${t2.toFixed(1)} %)`; H.$('#ml-go', v).disabled = Math.abs(t2 - 100) > 1; });
        H.$('#ml-t', v).oninput = e => { p.temp = +e.target.value; e.target.previousElementSibling.textContent = p.temp + ' °C'; };
        H.$$('[data-rf]', v).forEach(b => b.onclick = () => { p.refroid = b.dataset.rf; draw(); });
        H.$('#ml-go', v).onclick = () => { const fusion = Math.max(...Object.keys(c).map(k => ({ Fe: 1538, C: 3550, Cr: 1907, Ni: 1455, Al: 660, Ti: 1668, Cu: 1085, Sn: 232, Si: 1414 })[k] * (k === 'C' ? 0 : 1))); if (p.temp < fusion * .95) { res = { err: `Température trop basse : il faut au moins ${Math.round(fusion * .95)} °C pour tout fondre.` }; return draw(); } const P = proprietes(c, p), mat = MATS.find(m => m[3](c, p)); res = { P, mat }; const s2 = lire('h51-matter', { materiaux: {}, defis: {} }); if (mat && !s2.materiaux[mat[0]]) { s2.materiaux[mat[0]] = { t: Date.now(), P, c: { ...c }, p: { ...p } }; log(`Matter Lab : ${mat[1]} obtenu`); K$.gagner('ml-' + mat[0], 3); earn('alchimiste-matiere'); } DEFIS.forEach(([id, , n, , f]) => { if (!s2.defis[id] && f(P)) { s2.defis[id] = Date.now(); H.toast?.(`🎯 Commande remplie : ${n}`); } }); if (Object.keys(s2.materiaux).length >= MATS.length) earn('materiau-cahier'); ecrire('h51-matter', s2); draw(); };
        // réseau atomique : taille des grains selon le refroidissement
        const cv = H.$('#ml-c', v), x = cv.getContext('2d'), mon = jj, els = Object.entries(c).filter(([, val]) => val > 0), totc = els.reduce((a, [, val]) => a + val, 0) || 1; let t = 0;
        const r0 = H.kit.rng(JSON.stringify(c) + p.refroid), grains = { lent: 2, normal: 6, rapide: 14, trempe: 0 }[p.refroid], centres = Array.from({ length: grains }, () => [r0() * 420, r0() * 300, r0() * Math.PI]);
        const atomes = []; for (let gy = 0; gy < 15; gy++) for (let gx = 0; gx < 21; gx++) { let ax = gx * 20 + 10, ay = gy * 20 + 10; if (grains) { const g = centres.reduce((a, cc) => Math.hypot(cc[0] - ax, cc[1] - ay) < Math.hypot(a[0] - ax, a[1] - ay) ? cc : a); const dx = ax - g[0], dy = ay - g[1], a = g[2] * .3; ax = g[0] + dx * Math.cos(a) - dy * Math.sin(a); ay = g[1] + dx * Math.sin(a) + dy * Math.cos(a); } else { ax += (r0() - .5) * 14; ay += (r0() - .5) * 14; } let rr = r0() * totc, el = els[0]?.[0] || 'Fe'; for (const [k, val] of els) { rr -= val; if (rr <= 0) { el = k; break; } } atomes.push([ax, ay, el]); }
        const pas = () => { if (!ok() || mon !== jj) return; t += .05; x.fillStyle = '#0b1220'; x.fillRect(0, 0, 420, 300); atomes.forEach(([ax, ay, el], i) => { const vib = res ? 1 : 2.5; x.fillStyle = ELEMENTS[el][2]; x.beginPath(); x.arc(ax + Math.sin(t * 3 + i) * vib, ay + Math.cos(t * 2.6 + i) * vib, el === 'C' ? 3.5 : 6.5, 0, 7); x.fill(); }); x.fillStyle = '#94a3b8'; x.font = '12px system-ui'; x.fillText(grains ? `${grains} grain(s) cristallin(s)` : 'structure amorphe (aucun ordre)', 10, 290); requestAnimationFrame(pas); };
        requestAnimationFrame(pas);
      };
      draw();
    },
  });

  /* ======================= 18. PHOTON ENGINE ======================= */
  // grille 10×7. Pièces fixes : S source (toujours), A/B sources commandées, X cristal (≥ 2 faisceaux → sortie à droite), M modulateur (bloque si A=1), D détecteur, # mur.
  const NIVEAUX = [
    { nom: 'Premier rayon', but: 'Amène la lumière jusqu\'au détecteur.', fixes: { '0,3': ['S', 1, 0], '5,3': ['#'], '7,0': ['D', 'Q'] }, inv: { '/': 3, '\\': 3, '%': 0 }, entrees: [], verite: () => ({ Q: 1 }) },
    { nom: 'Diviseur de faisceau', but: 'Allume les deux détecteurs avec une seule source.', fixes: { '0,3': ['S', 1, 0], '4,0': ['D', 'Q1'], '4,6': ['D', 'Q2'] }, inv: { '/': 2, '\\': 2, '%': 1 }, entrees: [], verite: () => ({ Q1: 1, Q2: 1 }) },
    { nom: 'Porte OU', but: 'Le détecteur doit s\'allumer si A OU B est allumée.', fixes: { '0,1': ['A', 1, 0], '0,5': ['B', 1, 0], '8,3': ['D', 'Q'] }, inv: { '/': 3, '\\': 3, '%': 0 }, entrees: ['A', 'B'], verite: (a, b) => ({ Q: a | b }) },
    { nom: 'Porte ET', but: 'Le cristal non linéaire n\'émet que s\'il reçoit deux faisceaux à la fois.', fixes: { '0,1': ['A', 1, 0], '0,5': ['B', 1, 0], '5,3': ['X'], '9,3': ['D', 'Q'] }, inv: { '/': 3, '\\': 3, '%': 0 }, entrees: ['A', 'B'], verite: (a, b) => ({ Q: a & b }) },
    { nom: 'Porte NON', but: 'Le modulateur bloque la lumière quand A vaut 1 : Q doit valoir l\'inverse de A.', fixes: { '0,0': ['S', 1, 0], '5,3': ['M'], '9,6': ['D', 'Q'] }, inv: { '/': 2, '\\': 2, '%': 0 }, entrees: ['A'], verite: a => ({ Q: a ? 0 : 1 }) },
  ];
  function tracer(niv, poses, ent) {
    const F = { ...niv.fixes }, cell = (x, y) => F[x + ',' + y] || (poses[x + ',' + y] ? [poses[x + ',' + y]] : null), lit = {}, chemins = [], xHits = {};
    const ray = (x, y, dx, dy, id) => { const seen = new Set(), pts = [[x, y]]; let cx = x, cy = y; for (let k = 0; k < 200; k++) { cx += dx; cy += dy; if (cx < 0 || cy < 0 || cx > 9 || cy > 6) { pts.push([cx, cy]); break; } const key = cx + ',' + cy + ',' + dx + ',' + dy; if (seen.has(key)) break; seen.add(key); const c = cell(cx, cy); pts.push([cx, cy]); if (!c) continue; const t = c[0];
        if (t === '/') { [dx, dy] = [-dy, -dx]; } else if (t === '\\') { [dx, dy] = [dy, dx]; } else if (t === '%') { ray(cx, cy, -dy, -dx, id); } else if (t === 'D') { lit[c[1]] = 1; break; } else if (t === 'X') { (xHits[cx + ',' + cy] = xHits[cx + ',' + cy] || new Set()).add(id + ':' + dx + dy); break; } else if (t === 'M') { if (ent.A) break; } else break; }
      chemins.push(pts); };
    Object.entries(F).forEach(([k, c]) => { const [x, y] = k.split(',').map(Number); if (c[0] === 'S' || (c[0] === 'A' && ent.A) || (c[0] === 'B' && ent.B)) ray(x, y, c[1], c[2], k); });
    Object.entries(xHits).forEach(([k, s]) => { if (s.size >= 2) { const [x, y] = k.split(',').map(Number); ray(x, y, 1, 0, 'X' + k); } });
    return { lit, chemins };
  }
  H.view('photon-engine', {
    title: 'Photon Engine', icon: 'photon-engine', sub: 'Le moteur de calcul expérimental à la lumière', zone: 'Technologies avancées',
    render(v) {
      const ok = garde(v, 'photon-engine'); let n = 0, poses = {}, outil = '/', ent = { A: 1, B: 0 }, verif = null;
      const s0 = () => lire('h51-photon', { faits: {} });
      const draw = msg => {
        const niv = NIVEAUX[n], { lit, chemins } = tracer(niv, poses, ent), reste = k => niv.inv[k] - Object.values(poses).filter(x => x === k).length, fait = s0().faits;
        const T = 52, W = 10 * T, Hh = 7 * T;
        v.innerHTML = tete('photon-engine', '🔆 Photon Engine', 'Le moteur de calcul expérimental du hangar ne fait pas circuler des électrons, mais de la lumière. Les calculs y deviennent des chemins de lasers : place des miroirs et des séparateurs pour construire des portes logiques optiques. Chaque niveau doit fonctionner pour toutes les combinaisons d\'entrées.') + bulle(msg) +
          `<div class="seg" style="margin:10px 0;flex-wrap:wrap">${NIVEAUX.map((l, k) => `<button data-n="${k}" class="${n === k ? 'on' : ''}">${fait[k] ? '✔' : k + 1} ${l.nom}</button>`).join('')}</div>
          <div class="ph-zone"><div class="ph-cadre"><svg viewBox="0 0 ${W} ${Hh}" class="ph-svg"><defs><filter id="phg"><feGaussianBlur stdDeviation="3"/></filter></defs><rect width="${W}" height="${Hh}" fill="#05070d"/>${Array.from({ length: 70 }, (_, k) => `<rect x="${(k % 10) * T + 1}" y="${Math.floor(k / 10) * T + 1}" width="${T - 2}" height="${T - 2}" rx="4" fill="#0b1220" class="ph-case" data-c="${k % 10},${Math.floor(k / 10)}"/>`).join('')}
            ${chemins.map(pts => `<polyline points="${pts.map(([a, b]) => `${a * T + T / 2},${b * T + T / 2}`).join(' ')}" fill="none" stroke="#f43f5e" stroke-width="7" opacity=".45" filter="url(#phg)"/><polyline points="${pts.map(([a, b]) => `${a * T + T / 2},${b * T + T / 2}`).join(' ')}" fill="none" stroke="#fda4af" stroke-width="2"/>`).join('')}
            ${Object.entries({ ...poses, ...Object.fromEntries(Object.entries(niv.fixes).map(([k, c]) => [k, c])) }).map(([k, c]) => { const [x, y] = k.split(',').map(Number), cx = x * T + T / 2, cy = y * T + T / 2, t = Array.isArray(c) ? c[0] : c;
              if (t === '/') return `<line x1="${cx - 18}" y1="${cy + 18}" x2="${cx + 18}" y2="${cy - 18}" stroke="#e2e8f0" stroke-width="5" stroke-linecap="round" pointer-events="none"/>`; if (t === '\\') return `<line x1="${cx - 18}" y1="${cy - 18}" x2="${cx + 18}" y2="${cy + 18}" stroke="#e2e8f0" stroke-width="5" stroke-linecap="round" pointer-events="none"/>`;
              if (t === '%') return `<line x1="${cx - 18}" y1="${cy + 18}" x2="${cx + 18}" y2="${cy - 18}" stroke="#67e8f9" stroke-width="4" stroke-dasharray="5 3" pointer-events="none"/><rect x="${cx - 6}" y="${cy - 6}" width="12" height="12" fill="none" stroke="#67e8f9" pointer-events="none"/>`;
              if (t === '#') return `<rect x="${cx - 24}" y="${cy - 24}" width="48" height="48" fill="#334155" pointer-events="none"/>`;
              if (t === 'D') return `<circle cx="${cx}" cy="${cy}" r="18" fill="${lit[c[1]] ? '#fde047' : '#1e293b'}" stroke="#facc15" stroke-width="3" pointer-events="none"/><text x="${cx}" y="${cy + 5}" text-anchor="middle" font-size="13" font-weight="700" fill="${lit[c[1]] ? '#111' : '#facc15'}" pointer-events="none">${c[1]}</text>`;
              if (t === 'X') return `<polygon points="${cx},${cy - 22} ${cx + 20},${cy} ${cx},${cy + 22} ${cx - 20},${cy}" fill="#7c3aed" stroke="#c4b5fd" stroke-width="2" pointer-events="none"/><text x="${cx}" y="${cy + 4}" text-anchor="middle" font-size="11" fill="#fff" pointer-events="none">ET</text>`;
              if (t === 'M') return `<rect x="${cx - 8}" y="${cy - 22}" width="16" height="44" fill="${ent.A ? '#111827' : '#0ea5e9'}" stroke="#38bdf8" stroke-width="2" pointer-events="none"/><text x="${cx}" y="${cy - 26}" text-anchor="middle" font-size="10" fill="#38bdf8" pointer-events="none">A</text>`;
              const on = t === 'S' || ent[t]; return `<rect x="${cx - 20}" y="${cy - 14}" width="34" height="28" rx="4" fill="${on ? '#f43f5e' : '#3f3f46'}" pointer-events="none"/><text x="${cx - 3}" y="${cy + 5}" text-anchor="middle" font-size="13" font-weight="700" fill="#fff" pointer-events="none">${t === 'S' ? '☀' : t}</text>`; }).join('')}</svg></div>
            <div class="ph-cote"><div class="card"><h3>${n + 1}. ${niv.nom}</h3><p>${niv.but}</p><h4>🧰 Pièces</h4><div class="ph-outils">${[['/', '／ Miroir'], ['\\', '＼ Miroir'], ['%', '◩ Séparateur']].filter(([k]) => niv.inv[k]).map(([k, l]) => `<button class="${outil === k ? 'on' : ''}" data-o="${k === '\\' ? 'b' : k}">${l} <b>× ${reste(k)}</b></button>`).join('')}<button class="${outil === 'x' ? 'on' : ''}" data-o="x">🧽 Retirer</button></div>
              ${niv.entrees.length ? `<h4>🎛️ Entrées</h4><div class="row" style="gap:6px">${niv.entrees.map(e => `<button class="btn ${ent[e] ? 'primary' : ''}" data-in="${e}">${e} = ${ent[e]}</button>`).join('')}</div>` : ''}
              <button class="btn primary" id="ph-v" style="margin-top:10px">✔ Vérifier le circuit</button><button class="btn" id="ph-r" style="margin-top:10px">↻ Tout retirer</button>${verif ? `<div class="ph-table">${verif}</div>` : ''}</div>
              <div class="card"><h3>⚡ Pourquoi la lumière ?</h3><p class="hint">Des photons ne chauffent presque pas en circulant et voyagent sans se gêner : plusieurs couleurs peuvent passer dans la même fibre en même temps. Les processeurs photoniques sont étudiés pour accélérer l'intelligence artificielle. Leur difficulté : faire interagir deux faisceaux entre eux, d'où le cristal « non linéaire ».</p></div></div></div>
          <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px"><button class="btn" data-go="quantum-gate">🌀 Quantum Gate</button><button class="btn" data-go="calcul-scientifique">🌍 Calcul scientifique</button></div>`;
        go(v);
        H.$$('[data-n]', v).forEach(b => b.onclick = () => { n = +b.dataset.n; poses = {}; verif = null; ent = { A: 1, B: 0 }; draw(); });
        H.$$('[data-o]', v).forEach(b => b.onclick = () => { outil = b.dataset.o === 'b' ? '\\' : b.dataset.o; draw(); });
        H.$$('[data-in]', v).forEach(b => b.onclick = () => { ent[b.dataset.in] = ent[b.dataset.in] ? 0 : 1; draw(); });
        H.$$('.ph-case', v).forEach(r => r.onclick = () => { const k = r.dataset.c; if (niv.fixes[k]) return; verif = null; if (outil === 'x' || poses[k] === outil) { delete poses[k]; return draw(); } if (reste(outil) <= 0) return H.toast?.('Plus de pièce de ce type'); poses[k] = outil; draw(); });
        H.$('#ph-r', v).onclick = () => { poses = {}; verif = null; draw(); };
        H.$('#ph-v', v).onclick = () => { const E = niv.entrees, combos = E.length ? Array.from({ length: 1 << E.length }, (_, i) => Object.fromEntries(E.map((e, j) => [e, (i >> (E.length - 1 - j)) & 1]))) : [{}]; let tout = true;
          const lignes = combos.map(cb => { const r = tracer(niv, poses, cb).lit, att = niv.verite(cb.A, cb.B), bon = Object.keys(att).every(q => (r[q] || 0) === att[q]); tout = tout && bon; return `<tr class="${bon ? 'ok' : 'ko'}">${E.map(e => `<td>${cb[e]}</td>`).join('')}${Object.keys(att).map(q => `<td>${r[q] || 0}</td><td>${att[q]}</td>`).join('')}<td>${bon ? '✔' : '✖'}</td></tr>`; });
          const att0 = niv.verite(0, 0); verif = `<table><tr>${E.map(e => `<th>${e}</th>`).join('')}${Object.keys(att0).map(q => `<th>${q}</th><th>attendu</th>`).join('')}<th></th></tr>${lignes.join('')}</table><p>${tout ? '✅ Circuit validé !' : '❌ Le circuit ne donne pas le bon résultat partout.'}</p>`;
          if (tout) { const s2 = s0(); if (!s2.faits[n]) { s2.faits[n] = Date.now(); ecrire('h51-photon', s2); log(`Photon Engine : niveau « ${niv.nom} » réussi`); K$.gagner('ph-' + n, 3); earn('photon-niveau'); if (Object.keys(s2.faits).length >= NIVEAUX.length) earn('photon-processeur'); } }
          draw(); };
      };
      draw();
    },
  });

  /* ======================= 19. TIME CAPSULE ======================= */
  const DELAIS = [[0, 'Tout de suite'], [864e5, 'Dans 1 jour'], [7 * 864e5, 'Dans 7 jours'], [30 * 864e5, 'Dans 30 jours']];
  const instantane = () => { const d = H.journal?.data || {}, f = H.identite?.faits?.() || {}; return { badges: Object.keys(d.badges || {}).length, visites: f.visites || (d.stats?.visited || []).length, credits: Math.round(H.economie?.etat?.()?.credits || 0), evenements: (d.events || []).length, ops: Object.values(H.ops?.lire?.()?.lances || {}).filter(l => l.fin).length, prototypes: H.prototypes?.liste?.().length || 0 }; };
  const sauvegarde = () => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith('h51-') && k !== 'h51-capsules') o[k] = localStorage.getItem(k); } return o; };
  const NOMS_I = { badges: '🏅 Succès', visites: '🧭 Salles explorées', credits: '🪙 Crédits', evenements: '📜 Événements au journal', ops: '🎖️ Opérations terminées', prototypes: '🗂️ Prototypes' };
  H.view('time-capsule', {
    title: 'Time Capsule', icon: 'time-capsule', sub: 'Archiver les versions du hangar', zone: 'Technologies avancées',
    render(v) {
      const ok = garde(v, 'time-capsule'); let onglet = 'capsules', ouverte = null;
      const caps = () => { try { return JSON.parse(localStorage.getItem('h51-capsules') || '[]'); } catch { return []; } };
      const setCaps = L => { try { localStorage.setItem('h51-capsules', JSON.stringify(L)); return true; } catch { H.toast?.('⚠ Plus de place pour une nouvelle capsule : supprime une ancienne.'); return false; } };
      const draw = msg => {
        const L = caps(), maint = instantane(), N = H.vie?.nouveautes || [];
        v.innerHTML = tete('time-capsule', '⏳ Time Capsule', 'La salle des archives temporelles. Scelle une capsule : elle enregistre l\'état complet de ton hangar et un message pour ton futur toi, à ouvrir plus tard. Tu pourras comparer avant et après, ou même faire revenir le hangar à cette version. On y retrouve aussi l\'histoire de toutes les versions du hangar.') + bulle(msg) +
          `<div class="seg" style="margin:10px 0"><button data-on="capsules" class="${onglet === 'capsules' ? 'on' : ''}">⏳ Mes capsules (${L.length})</button><button data-on="versions" class="${onglet === 'versions' ? 'on' : ''}">📜 Versions du hangar</button><button data-on="sauve" class="${onglet === 'sauve' ? 'on' : ''}">💾 Sauvegarde</button></div>` +
          (onglet === 'versions' ? `<div class="tc-frise">${N.map(([ver, t, d], i) => `<div class="tc-v" style="--d:${i * .04}s"><span>${ver}</span><div><b>${H.esc(t)}</b><p>${H.esc(d)}</p></div></div>`).join('')}<div class="tc-v"><span>v1–v48</span><div><b>Les origines</b><p>Le hangar, ses premières ailes, ses salles d'outils, puis la 3D, la vie intérieure, l'extérieur, l'ambiance et des dizaines de salles.</p></div></div></div>` :
          onglet === 'sauve' ? `<div class="grid2"><div class="card"><h3>📤 Exporter</h3><p>Télécharge tout ton hangar (progression, réglages, capsules) dans un fichier. Garde-le en lieu sûr : c'est ta sauvegarde.</p><button class="btn primary" id="tc-ex">💾 Télécharger la sauvegarde</button></div><div class="card"><h3>📥 Importer</h3><p>Restaure un fichier de sauvegarde. <b>Attention</b> : ta progression actuelle sera remplacée (une capsule automatique est créée avant).</p><input type="file" id="tc-im" accept=".json,application/json"></div></div>` :
          `<div class="card tc-nouv"><h3>✉️ Sceller une nouvelle capsule</h3><textarea id="tc-m" rows="3" maxlength="500" placeholder="Un message pour ton futur toi…" style="width:100%"></textarea><div class="row" style="gap:6px;flex-wrap:wrap;align-items:center"><span>Ouverture :</span><select id="tc-d">${DELAIS.map(([d, n], k) => `<option value="${k}">${n}</option>`).join('')}</select><button class="btn primary" id="tc-s">⏳ Sceller</button></div></div>
            <div class="tc-grille">${L.map((cp, k) => { const fermee = Date.now() < cp.ouverture; return `<div class="card tc-cap ${fermee ? 'fermee' : ''} ${ouverte === k ? 'sel' : ''}"><div class="tc-icone">${fermee ? '🔒' : '📦'}</div><b>Capsule du ${dt(cp.t)}</b>${fermee ? `<p>S'ouvre le ${dt(cp.ouverture)}<br><small>dans ${Math.ceil((cp.ouverture - Date.now()) / 36e5)} h</small></p>` : `<button class="btn" data-ou="${k}">${ouverte === k ? 'Refermer' : 'Ouvrir'}</button>`}<button class="tc-sup" data-sup="${k}" title="Supprimer">🗑️</button></div>`; }).join('') || '<p class="hint">Aucune capsule pour l\'instant.</p>'}</div>
            ${ouverte !== null && L[ouverte] ? (cp => `<div class="card tc-ouv"><h3>📦 Capsule du ${dt(cp.t)}</h3>${cp.message ? `<blockquote>« ${H.esc(cp.message)} »</blockquote>` : ''}<table class="sc-tab"><tr><th></th><th>Alors</th><th>Maintenant</th><th></th></tr>${Object.keys(NOMS_I).map(k => `<tr><td>${NOMS_I[k]}</td><td>${cp.stats[k] ?? '—'}</td><td>${maint[k]}</td><td class="${maint[k] - (cp.stats[k] || 0) >= 0 ? 'up' : 'dn'}">${maint[k] - (cp.stats[k] || 0) >= 0 ? '+' : ''}${maint[k] - (cp.stats[k] || 0)}</td></tr>`).join('')}</table><button class="btn" id="tc-rest" data-k="${ouverte}">⏪ Faire revenir le hangar à cette version</button></div>`)(L[ouverte]) : ''}`) +
          `<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px"><button class="btn" data-go="journal-cinema">🎬 Journal cinématique</button><button class="btn" data-go="evolution">🏗️ Évolution du bâtiment</button><button class="btn" data-go="operations-replay">⏪ Operations Replay</button></div>`;
        go(v);
        H.$$('[data-on]', v).forEach(b => b.onclick = () => { onglet = b.dataset.on; draw(); });
        const s = H.$('#tc-s', v); if (s) s.onclick = () => { const L2 = caps(), d = DELAIS[+H.$('#tc-d', v).value][0]; if (setCaps([{ t: Date.now(), ouverture: Date.now() + d, message: H.$('#tc-m', v).value.trim(), stats: instantane(), sauve: sauvegarde() }, ...L2].slice(0, 8))) { log('Time Capsule : une capsule scellée'); earn('capsule-scellee'); K$.gagner('tc-1', 3); draw(['ok', d ? `⏳ Capsule scellée. Elle s'ouvrira le ${dt(Date.now() + d)}.` : '⏳ Capsule scellée (ouvrable tout de suite).']); } };
        H.$$('[data-ou]', v).forEach(b => b.onclick = () => { const k = +b.dataset.ou; ouverte = ouverte === k ? null : k; if (ouverte !== null) { earn('capsule-ouverte'); if (caps()[k].ouverture - caps()[k].t >= 864e5) K$.gagner('tc-attente', 5); } draw(); });
        H.$$('[data-sup]', v).forEach(b => b.onclick = () => { if (!confirm('Supprimer cette capsule ?')) return; const L2 = caps(); L2.splice(+b.dataset.sup, 1); setCaps(L2); ouverte = null; draw(); });
        const restaurer = (data, quoi) => { if (!confirm(`Remplacer toute ta progression actuelle par ${quoi} ? Une capsule de l'état actuel est créée avant, pour pouvoir revenir en arrière.`)) return; const L2 = caps(); setCaps([{ t: Date.now(), ouverture: Date.now(), message: 'Capsule automatique avant restauration', stats: instantane(), sauve: sauvegarde() }, ...L2].slice(0, 8)); Object.keys(sauvegarde()).forEach(k => localStorage.removeItem(k)); Object.entries(data).forEach(([k, val]) => { if (k.startsWith('h51-') && k !== 'h51-capsules') try { localStorage.setItem(k, val); } catch {} }); log('Time Capsule : hangar restauré'); location.reload(); };
        const r = H.$('#tc-rest', v); if (r) r.onclick = () => restaurer(caps()[+r.dataset.k].sauve, 'cette capsule');
        const ex = H.$('#tc-ex', v); if (ex) ex.onclick = () => { const b = new Blob([JSON.stringify({ format: 'hangar51', version: 86, t: Date.now(), donnees: { ...sauvegarde(), 'h51-capsules': localStorage.getItem('h51-capsules') || '[]' } }, null, 1)], { type: 'application/json' }), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `hangar51-sauvegarde-${new Date().toISOString().slice(0, 10)}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); earn('sauvegarde-hangar'); };
        const im = H.$('#tc-im', v); if (im) im.onchange = async () => { try { const j = JSON.parse(await im.files[0].text()); if (j.format !== 'hangar51' || typeof j.donnees !== 'object') throw 0; restaurer(j.donnees, 'ce fichier'); } catch { draw(['faute', 'Ce fichier n\'est pas une sauvegarde du Hangar 51.']); } };
      };
      draw();
      const t = setInterval(() => { if (!ok()) return clearInterval(t); if (onglet === 'capsules' && caps().some(c => c.ouverture > Date.now() - 6e4 && c.ouverture <= Date.now())) draw(); }, 30000);
    },
  });

  /* ======================= 20. PROTOTYPE REGISTRY ======================= */
  const TRL = ['', 'Principe observé', 'Concept formulé', 'Preuve de concept', 'Validé en laboratoire', 'Validé en environnement proche', 'Démonstrateur', 'Prototype opérationnel', 'Système qualifié', 'En service'];
  const BASE = [['atlas', '🤖', 'Atlas', 'IA', 'L\'assistant du hangar.', 9, 'Atlas-0 (1986)', 'h51os'], ['r51', '🦿', 'R-51', 'Robotique', 'Le robot de service des couloirs.', 9, 'Équipe infrastructure', 'equipe-hangar'], ['genesis', '🛰️', 'GENESIS-1', 'Spatial', 'Le petit satellite du projet Genesis.', 7, 'Projet Genesis (1986)', 'transmission'], ['holoproj', '💠', 'Projecteur HoloOS', 'Holographie', 'Le système d\'exploitation holographique.', 6, 'Labo avancé', 'holoos'], ['heron', '🚀', 'Navette Héron-7', 'Spatial', 'La navette du Spaceport 51.', 8, 'Spaceport 51', 'spaceport-51']];
  const liste = () => {
    const L = BASE.map(([id, e, n, cat, d, trl, inv, salle]) => ({ id, e, n, cat, d, trl, inv, salle, t: null }));
    const ex = lire('h51-exotech', {}); (ex.modeles || []).forEach(m => L.push({ id: 'exo-' + m.nom, e: '🦾', n: m.nom, cat: 'Exosquelette', d: `Exosquelette conçu à ExoTech${m.valide?.length ? `, validé pour ${m.valide.length} mission(s)` : ''}.`, trl: m.valide?.length ? 6 : 4, inv: 'Toi', salle: 'exotech', t: null }));
    const ch = lire('h51-chimera', { trouves: {} }); Object.entries(ch.trouves || {}).forEach(([k, t]) => { const r = RECETTES.find(x => cle(x[0]) === k); if (r) L.push({ id: 'ch-' + k, e: r[2], n: r[1], cat: 'Chimère', d: r[3], trl: r[4] >= 75 ? 5 : r[4] >= 50 ? 4 : 3, inv: 'Toi (Project Chimera)', salle: 'project-chimera', t }); });
    const ml = lire('h51-matter', { materiaux: {} }); Object.entries(ml.materiaux || {}).forEach(([k, o]) => { const m = MATS.find(x => x[0] === k); if (m) L.push({ id: 'ml-' + k, e: m[2], n: m[1], cat: 'Matériau', d: m[4], trl: 4, inv: 'Toi (Matter Lab)', salle: 'matter-lab', t: o.t }); });
    const ph = lire('h51-photon', { faits: {} }); if (Object.keys(ph.faits || {}).length >= NIVEAUX.length) L.push({ id: 'photon', e: '🔆', n: 'Processeur photonique PH-1', cat: 'Calcul', d: 'Portes logiques optiques OU, ET, NON.', trl: 4, inv: 'Toi (Photon Engine)', salle: 'photon-engine', t: Math.max(...Object.values(ph.faits)) });
    const ne = lire('h51-neuro', {}); if (ne.precision) L.push({ id: 'neuro', e: '🧠', n: 'Interface neuronale NI-1', cat: 'Interface', d: `Décodeur calibré à ${ne.precision} %.`, trl: ne.precision >= 80 ? 5 : 3, inv: 'Toi (Neural Interface)', salle: 'neural-interface', t: null });
    if ((lire('h51-synth-spam', []) || []).length) L.push({ id: 'spam', e: '📧', n: 'Filtre anti-spam entraîné', cat: 'IA', d: 'Un classifieur bayésien enrichi par tes exemples.', trl: 6, inv: 'Toi (Synthetic Intelligence)', salle: 'synthetic-intelligence', t: null });
    return L;
  };
  H.prototypes = { liste };
  H.view('prototype-registry', {
    title: 'Prototype Registry', icon: 'prototype-registry', sub: 'Le catalogue des inventions', zone: 'Technologies avancées',
    render(v) {
      let q = '', cat = 'Toutes', sel = null;
      const draw = () => {
        const L = liste(), cats = ['Toutes', ...new Set(L.map(p => p.cat))], F = L.filter(p => (cat === 'Toutes' || p.cat === cat) && (!q || (p.n + p.d + p.cat).toLowerCase().includes(q.toLowerCase()))), mesP = L.filter(p => p.inv.startsWith('Toi')).length, P = sel && L.find(p => p.id === sel);
        if (mesP >= 5) earn('inventeur'); if (mesP >= 15) earn('registre-complet');
        v.innerHTML = tete('prototype-registry', '🗂️ Prototype Registry', 'Le registre officiel de toutes les inventions développées au hangar : celles de l\'équipe, et les tiennes, venues d\'ExoTech, de Project Chimera, du Matter Lab, du Photon Engine, de la Neural Interface et du laboratoire d\'IA. Chaque fiche indique son niveau de maturité technologique (TRL), de 1 (une idée) à 9 (en service).') +
          `<div class="gs-haut"><div class="gs-big"><b>${L.length}</b><small>inventions enregistrées</small></div><div class="gs-big"><b>${mesP}</b><small>sont de toi</small></div><div class="gs-big"><b>${(L.reduce((a, p) => a + p.trl, 0) / L.length).toFixed(1)}</b><small>TRL moyen</small></div></div>
          <div class="rech-barre"><input id="pr-q" type="search" placeholder="🔎 Rechercher une invention" value="${H.esc(q)}"><div class="seg" style="flex-wrap:wrap">${cats.map(c => `<button data-cat="${H.esc(c)}" class="${cat === c ? 'on' : ''}">${H.esc(c)}</button>`).join('')}</div></div>
          <div class="pr-grille">${F.map(p => `<button class="pr-c ${sel === p.id ? 'sel' : ''} ${p.inv.startsWith('Toi') ? 'moi' : ''}" data-p="${H.esc(p.id)}"><span>${p.e}</span><b>${H.esc(p.n)}</b><small>${H.esc(p.cat)}</small><div class="pr-trl">${Array.from({ length: 9 }, (_, k) => `<i class="${k < p.trl ? 'on' : ''}"></i>`).join('')}</div></button>`).join('') || '<p class="hint">Aucune invention ne correspond.</p>'}</div>
          ${P ? `<div class="card pr-fiche"><div class="pr-ft"><span>${P.e}</span><div><small>FICHE N° PR-${String(L.indexOf(P) + 1).padStart(4, '0')} · ${H.esc(P.cat)}</small><h3>${H.esc(P.n)}</h3><p>${H.esc(P.d)}</p></div></div><table class="sc-tab"><tr><td>Inventeur</td><td>${H.esc(P.inv)}</td></tr><tr><td>Maturité</td><td>TRL ${P.trl} · ${TRL[P.trl]}</td></tr>${P.t ? `<tr><td>Enregistrée le</td><td>${dt(P.t)}</td></tr>` : ''}</table><button class="btn" data-go="${P.salle}">Aller à la salle d'origine →</button></div>` : '<p class="hint">Clique une invention pour ouvrir sa fiche.</p>'}
          <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px"><button class="btn" data-go="musee-technologies">🏛️ Musée des technologies</button><button class="btn" data-go="musee-futur">🚀 Musée du futur</button></div>`;
        go(v);
        const qi = H.$('#pr-q', v); qi.oninput = () => { q = qi.value; draw(); const n = H.$('#pr-q', v); n.focus(); n.setSelectionRange(q.length, q.length); };
        H.$$('[data-cat]', v).forEach(b => b.onclick = () => { cat = b.dataset.cat; draw(); });
        H.$$('[data-p]', v).forEach(b => b.onclick = () => { sel = b.dataset.p; draw(); });
      };
      draw();
    },
  });

  H.avtech3 = { gains: K$.total };
})();
