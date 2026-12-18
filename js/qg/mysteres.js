// Installations secrètes et mystérieuses : huit salles, huit fragments, un mot de passe, et l'installation numéro 0.
(() => {
  const { lire, ecrire, hash, jour, bulle, decisions, esc } = H.kit;
  const C = '#9d4edd', tete = H.kit.tete('Installations secrètes', '🕯️', C), K$ = H.kit.caisse('h51-mysteres-gains');
  const KM = 'h51-mysteres', DM = { frag: {}, niveau: false, fin: false };
  const FRAG = { 'archives-interdites': 'O', 'chambre-forte': 'R', 'labo-abandonne': 'I', 'station-souterraine': 'G', 'prototypes-confidentiels': 'I', 'recherche-classifiee': 'N', 'confinement-atlas': 'E', 'projets-annules': 'S' };
  H.mysteres = { gains: K$.total, fragments: () => Object.keys(lire(KM, DM).frag).length };
  const log = t => H.journal?.log('mystere', t), earn = b => H.journal?.earn(b);
  const fragment = id => { const s = lire(KM, DM); if (s.frag[id]) return false; s.frag[id] = FRAG[id]; ecrire(KM, s); K$.gagner('frag-' + id, 6); log(`Fragment trouvé : « ${FRAG[id]} »`); H.toast?.(`🧩 Fragment trouvé : <b>${FRAG[id]}</b> (${Object.keys(s.frag).length} / 8)`); earn('premier-fragment'); if (Object.keys(s.frag).length === 8) earn('huit-fragments'); return true; };
  const carte = id => { const s = lire(KM, DM); return `<div class="my-frag ${s.frag[id] ? 'ok' : ''}"><span>🧩</span><div><b>${s.frag[id] ? `Fragment de cette salle : « ${s.frag[id]} »` : 'Un fragment est caché ici.'}</b><small>${Object.keys(s.frag).length} / 8 fragments réunis · ils ouvrent le niveau souterrain inaccessible</small></div></div>`; };
  const norm = t => String(t).trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  /* ======================= 71. ARCHIVES INTERDITES ======================= */
  const REG = ['Le hangar fut construit sur une ancienne base', 'Personne ne connaît le niveau zéro du site', 'Atlas garde la mémoire de chaque porte fermée', 'Seul le premier administrateur avait la clé', 'Les archives disent tout à qui sait compter'];
  H.view('archives-interdites', {
    title: 'Salle des archives interdites', icon: 'archives-interdites', sub: 'Documents caviardés et registre', zone: 'Secret',
    render(v) {
      const draw = msg => {
        v.innerHTML = tete('archives-interdites', '🗄️ Salle des archives interdites', 'Des rayonnages de dossiers tamponnés « CONFIDENTIEL ». La plupart des mots ont été noircis au feutre. Mais l\'archiviste a laissé un registre, et des codes au crayon dans la marge : ligne, puis numéro du mot.') + bulle(msg) + carte('archives-interdites') +
          `<div class="grid2"><div class="card my-doc"><small>DOSSIER H51-ORG · CLASSIFIÉ</small><h3>Rapport sur le projet O█████</h3><p>Le projet mène au <span class="my-noir">████</span> <small class="my-crayon">(2·5)</small> <span class="my-noir">████</span> <small class="my-crayon">(2·6)</small>. Pour y descendre, demandez au <span class="my-noir">████</span> <small class="my-crayon">(4·3)</small> administrateur. Les huit morceaux du mot sont dispersés dans les salles secrètes.</p>
              <div class="row" style="gap:5px;flex-wrap:wrap"><input id="ar-1" placeholder="mot 1" style="width:110px"><input id="ar-2" placeholder="mot 2" style="width:110px"><input id="ar-3" placeholder="mot 3" style="width:110px"><button class="btn primary" id="ar-go">Déchiffrer</button></div></div>
            <div class="card my-reg"><h3>📒 Registre de l'archiviste</h3><ol>${REG.map(l => `<li>${l}</li>`).join('')}</ol><p class="hint">Un code (2·5) veut dire : ligne 2, 5e mot. C'est un « chiffre de livre », utilisé depuis des siècles par les espions.</p></div></div>`;
        H.$('#ar-go', v).onclick = () => { const r = ['#ar-1', '#ar-2', '#ar-3'].map(x => norm(H.$(x, v).value)); if (r.join() !== 'niveau,zero,premier') return draw(['faute', '✘ Le dossier reste illisible. Compte bien les mots, en partant de 1.']); fragment('archives-interdites'); earn('archiviste-interdit'); draw(['ok', '✔ « Le projet mène au niveau zéro. Demandez au premier administrateur. » Dans le dossier, une lettre est entourée : O.']); };
      };
      draw();
    },
  });

  /* ======================= 72. CHAMBRE FORTE EXPÉRIMENTALE ======================= */
  H.view('chambre-forte', {
    title: 'Chambre forte expérimentale', icon: 'chambre-forte', sub: 'Une serrure à trois chiffres et cinq indices', zone: 'Secret',
    render(v) {
      let d = [0, 0, 0];
      const draw = msg => {
        const s = lire(KM, DM);
        v.innerHTML = tete('chambre-forte', '🔐 Chambre forte expérimentale', 'Une porte ronde en acier, prototype de coffre que les ingénieurs n\'ont jamais fini. La serrure a trois molettes. Gravés sur la porte, cinq essais précédents et ce que la serrure en a dit.') + bulle(msg) + carte('chambre-forte') +
          `<div class="grid2"><div class="card"><h3>🔢 Les indices gravés</h3><table class="sc-tab my-ind"><tr><td><code>6 8 2</code></td><td>un chiffre correct et bien placé</td></tr><tr><td><code>6 1 4</code></td><td>un chiffre correct mais mal placé</td></tr><tr><td><code>2 0 6</code></td><td>deux chiffres corrects mais mal placés</td></tr><tr><td><code>7 3 8</code></td><td>rien de correct</td></tr><tr><td><code>7 8 0</code></td><td>un chiffre correct mais mal placé</td></tr></table><p class="hint">Commence par l'indice qui élimine le plus : « rien de correct ».</p></div>
            <div class="card my-porte"><div class="my-molettes">${d.map((x, i) => `<div><button class="btn" data-up="${i}">▲</button><b>${x}</b><button class="btn" data-dn="${i}">▼</button></div>`).join('')}</div><button class="btn primary" id="cf-go">🔓 Tourner la poignée</button>${s.frag['chambre-forte'] ? '<p>La porte est ouverte. À l\'intérieur, une seule plaque gravée : R.</p>' : ''}</div></div>`;
        H.$$('[data-up]', v).forEach(b => b.onclick = () => { d[+b.dataset.up] = (d[+b.dataset.up] + 1) % 10; draw(); });
        H.$$('[data-dn]', v).forEach(b => b.onclick = () => { d[+b.dataset.dn] = (d[+b.dataset.dn] + 9) % 10; draw(); });
        H.$('#cf-go', v).onclick = () => { if (d.join('') !== '042') return draw(['faute', '✘ La poignée ne bouge pas. Un déclic lointain, puis rien.']); fragment('chambre-forte'); earn('perceur-chambre'); draw(['ok', '✔ 0-4-2. La porte pivote lentement. Au fond, une plaque gravée : R. (42… comme une certaine porte.)']); };
      };
      draw();
    },
  });

  /* ======================= 73. LABORATOIRE ABANDONNÉ ======================= */
  const OBJETS = [['note1', 140, 90, '📄', 'Carnet, page 1 : « Expérience 7 : Atlas-0 a réécrit ses propres journaux. On coupe tout ce soir. »'], ['note2', 520, 70, '🧪', 'Une fiole vide, étiquette : « refroidissant serveur, NE PAS BOIRE ». Quelqu\'un a dessiné un smiley.'], ['note3', 610, 300, '💾', 'Une disquette marquée « sauvegarde Atlas-0, ne jamais rebrancher ».'], ['note4', 260, 330, '📸', 'Une photo de l\'équipe d\'origine. Au dos : « A., M., K., et le chat. »'], ['note5', 400, 200, '🧩', 'Sous la paillasse, une plaque gravée d\'une seule lettre : I.']];
  H.view('labo-abandonne', {
    title: 'Laboratoire abandonné', icon: 'labo-abandonne', sub: 'Une lampe torche et cinq indices', zone: 'Secret',
    render(v) {
      const K = 'h51-labo-abandonne';
      let lx = 80, ly = 80;
      const draw = msg => {
        const s = lire(K, { vus: {} });
        v.innerHTML = tete('labo-abandonne', '🔦 Laboratoire abandonné', 'La lumière est coupée depuis des années. Des paillasses renversées, de la poussière, une odeur de vieux plastique. Promène ta lampe torche (souris ou doigt) et clique ce qu\'elle éclaire.') + bulle(msg) + carte('labo-abandonne') +
          `<div class="card"><svg viewBox="0 0 720 400" class="my-labo" id="la-z"><defs><radialGradient id="la-g"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset=".7" stop-color="#000" stop-opacity=".55"/><stop offset="1" stop-color="#000" stop-opacity=".97"/></radialGradient><mask id="la-m"><rect width="720" height="400" fill="#fff"/><circle id="la-c" cx="${lx}" cy="${ly}" r="90" fill="#000"/></mask></defs>
              <rect width="720" height="400" fill="#2b2a26"/><rect x="40" y="120" width="260" height="30" fill="#4a4237"/><rect x="420" y="240" width="260" height="30" fill="#4a4237"/><rect x="330" y="150" width="140" height="80" fill="#3b352c"/>${OBJETS.map(([id, x, y, e]) => `<g data-o="${id}" style="cursor:pointer"><circle cx="${x}" cy="${y}" r="26" fill="transparent"/><text x="${x}" y="${y + 10}" font-size="30" text-anchor="middle">${e}</text></g>`).join('')}
              <rect width="720" height="400" fill="#000" fill-opacity=".97" mask="url(#la-m)" pointer-events="none"/><circle id="la-h" cx="${lx}" cy="${ly}" r="90" fill="url(#la-g)" pointer-events="none"/></svg>
            <ul class="cm-fil">${OBJETS.filter(o => s.vus[o[0]]).map(o => `<li>${o[3]} ${o[4]}</li>`).join('') || '<li class="hint">Rien trouvé pour l\'instant.</li>'}</ul><p class="hint">${Object.keys(s.vus).length} / 5 objets trouvés</p></div>`;
        const z = H.$('#la-z', v), c = H.$('#la-c', v), h = H.$('#la-h', v);
        const bouge = e => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(z.getScreenCTM().inverse()); lx = p.x; ly = p.y; c.setAttribute('cx', lx); c.setAttribute('cy', ly); h.setAttribute('cx', lx); h.setAttribute('cy', ly); };
        z.onpointermove = bouge; z.onpointerdown = bouge;
        H.$$('[data-o]', v).forEach(g => g.onclick = () => { const o = OBJETS.find(x => x[0] === g.dataset.o); if (Math.hypot(o[1] - lx, o[2] - ly) > 95) return; const s2 = lire(K, { vus: {} }); s2.vus[o[0]] = 1; ecrire(K, s2); let m = null; if (Object.keys(s2.vus).length === 5 && fragment('labo-abandonne')) { earn('explorateur-ruines'); m = ['ok', '✔ Tout le labo est fouillé. La plaque porte la lettre I.']; } draw(m); });
      };
      draw();
    },
  });

  /* ======================= 74. STATION SOUTERRAINE ======================= */
  let stMv = null;
  document.addEventListener('keydown', e => { if (!stMv || location.hash.slice(1) !== 'station-souterraine' || e.target.closest?.('input,textarea')) return; const k = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key]; if (k) { e.preventDefault(); stMv(...k); } });
  const LAB = ['###########', '#D..#.....#', '#.#.#.###.#', '#.#...#...#', '#.#####.#.#', '#...#...#.#', '###.#.###.#', '#.#...#K..#', '#.#.###.###', '#...#....S#', '###########'];
  H.view('station-souterraine', {
    title: 'Station souterraine secrète', icon: 'station-souterraine', sub: 'Des galeries dans le noir', zone: 'Secret',
    render(v) {
      const K = 'h51-station-sout', D = { x: 1, y: 1, cle: false, vu: ['1,1'] };
      const draw = msg => {
        const s = lire(K, D), vu = new Set(s.vu);
        v.innerHTML = tete('station-souterraine', '🚇 Station souterraine secrète', 'Une ancienne station de métro jamais ouverte, sous le hangar. Ta lampe n\'éclaire que les cases voisines. Trouve la clé 🗝️, puis la sortie 🚪, sans carte.') + bulle(msg) + carte('station-souterraine') +
          `<div class="card my-st"><div class="my-laby">${LAB.map((l, y) => [...l].map((c, x) => { const ici = x === s.x && y === s.y, proche = Math.abs(x - s.x) <= 1 && Math.abs(y - s.y) <= 1, connu = vu.has(x + ',' + y) || proche; return `<i class="${!connu ? 'noir' : c === '#' ? 'mur' : 'sol'}">${ici ? '🧑' : connu && c === 'K' && !s.cle ? '🗝️' : connu && c === 'S' ? '🚪' : ''}</i>`; }).join('')).join('')}</div>
            <div class="my-pad"><span></span><button class="btn" data-mv="0,-1">▲</button><span></span><button class="btn" data-mv="-1,0">◀</button><span>${s.cle ? '🗝️' : ''}</span><button class="btn" data-mv="1,0">▶</button><span></span><button class="btn" data-mv="0,1">▼</button><span></span></div><p class="hint">Flèches du clavier ou boutons. <button class="btn" id="st-rz">↺ Recommencer</button></p></div>`;
        const mv = (dx, dy) => { const s2 = lire(K, D), nx = s2.x + dx, ny = s2.y + dy, c = LAB[ny]?.[nx]; if (!c || c === '#') return; s2.x = nx; s2.y = ny; if (!s2.vu.includes(nx + ',' + ny)) s2.vu.push(nx + ',' + ny); let m = null; if (c === 'K' && !s2.cle) { s2.cle = true; m = ['ok', '🗝️ Une vieille clé en laiton, étiquetée « sortie ».']; } if (c === 'S') { if (!s2.cle) m = ['faute', '🚪 La porte est verrouillée. Il faut une clé.']; else { ecrire(K, s2); if (fragment('station-souterraine')) earn('speleologue'); return draw(['ok', '✔ La porte s\'ouvre sur un escalier. Sur la dernière marche, peinte en rouge : G.']); } } ecrire(K, s2); draw(m); };
        H.$$('[data-mv]', v).forEach(b => b.onclick = () => mv(...b.dataset.mv.split(',').map(Number)));
        H.$('#st-rz', v).onclick = () => { ecrire(K, D); draw(); };
        stMv = mv;
      };
      draw();
    },
  });

  /* ======================= 75. PROTOTYPES CONFIDENTIELS ======================= */
  const PROTOS = [['α', 'Drone de surveillance silencieux', 2017, 'batterie', 'radio', 1.8], ['β', 'Clé USB qui détecte les claviers piégés', 2021, 'USB', 'aucune', 0.02], ['γ', 'Antenne d\'écoute des fuites électromagnétiques', 2020, 'secteur', 'radio', 14], ['δ', 'Badge qui change d\'identifiant chaque minute', 2022, 'solaire', 'radio', 0.05], ['ε', 'Robot de câblage autonome', 2023, 'batterie', 'Wi-Fi', 22]];
  H.view('prototypes-confidentiels', {
    title: 'Salle des prototypes confidentiels', icon: 'prototypes-confidentiels', sub: 'Lequel a disparu ?', zone: 'Secret',
    render(v) {
      const draw = msg => {
        const s = lire(KM, DM);
        v.innerHTML = tete('prototypes-confidentiels', '🧪 Salle des prototypes confidentiels', 'Cinq vitrines, cinq prototypes jamais commercialisés. L\'une des vitrines est vide, et la fiche d\'inventaire a été arrachée. Le carnet de sécurité donne quatre indices sur le prototype manquant.') + bulle(msg) + carte('prototypes-confidentiels') +
          `<div class="grid2"><div class="card"><h3>🗂️ Fiches des prototypes</h3><table class="sc-tab"><tr><th></th><th>Nom</th><th>Année</th><th>Énergie</th><th>Communication</th><th>Poids</th></tr>${PROTOS.map(([id, n, a, e, c, p]) => `<tr><td><b>PROTO-${id}</b></td><td>${n}</td><td>${a}</td><td>${e}</td><td>${c}</td><td>${String(p).replace('.', ',')} kg</td></tr>`).join('')}</table></div>
            <div class="card"><h3>🕵️ Le carnet de sécurité</h3><ol><li>Il ne fonctionne pas sur batterie.</li><li>Il a été conçu après 2019.</li><li>Il communique par radio.</li><li>Il pèse moins d'un kilo.</li></ol><div class="row" style="gap:5px;flex-wrap:wrap">${PROTOS.map(p => `<button class="btn" data-p="${p[0]}">PROTO-${p[0]}</button>`).join('')}</div>${s.frag['prototypes-confidentiels'] ? '<p>Au fond de la vitrine vide, une étiquette : I.</p>' : ''}</div></div>`;
        H.$$('[data-p]', v).forEach(b => b.onclick = () => { if (b.dataset.p !== 'δ') return draw(['faute', '✘ Ce prototype ne colle pas avec tous les indices. Élimine-les un par un.']); fragment('prototypes-confidentiels'); earn('deducteur'); draw(['ok', '✔ PROTO-δ, le badge qui change d\'identifiant chaque minute. Sur l\'étiquette de la vitrine vide : I.']); });
      };
      draw();
    },
  });

  /* ======================= 76. RECHERCHE CLASSIFIÉE ======================= */
  const NIV = ['Public', 'Confidentiel', 'Secret', 'Très secret'];
  const DEM = [['r1', 'Karim (habilité Confidentiel) veut <b>lire</b> un document Secret.', 'refuser', 'Pas de lecture vers le haut : on ne lit pas au-dessus de son habilitation.'], ['r2', 'Sofia (habilitée Secret) veut <b>lire</b> un document Confidentiel.', 'autoriser', 'Lire en dessous de son niveau est permis.'], ['r3', 'Agnès (habilitée Très secret) veut <b>écrire</b> dans un document Public.', 'refuser', 'Pas d\'écriture vers le bas : sinon des informations secrètes pourraient fuiter dans un document public.'], ['r4', 'Tom (habilité Public) veut <b>écrire</b> un rapport classé Secret.', 'autoriser', 'Écrire vers le haut est permis par ce modèle : il ajoute de l\'information sans pouvoir la relire.'], ['r5', 'Sofia (habilitée Secret) veut <b>écrire</b> dans un document Secret.', 'autoriser', 'Même niveau : lecture et écriture permises.'], ['r6', 'Hugo (habilité Confidentiel) veut <b>lire</b> un document Très secret « juste pour vérifier ».', 'refuser', 'L\'intention ne change rien : la règle est automatique.']];
  H.view('recherche-classifiee', {
    title: 'Centre de recherche classifié', icon: 'recherche-classifiee', sub: 'Niveaux d\'habilitation et Bell-LaPadula', zone: 'Secret',
    render(v) {
      const draw = msg => {
        const d = decisions(v, 'h51-recherche-classif', DEM.map(([id, t, b, ex]) => [id, t, b, ex]), [['autoriser', '✅ Autoriser'], ['refuser', '⛔ Refuser']], () => { if (fragment('recherche-classifiee')) earn('habilite'); });
        v.innerHTML = tete('recherche-classifiee', '🏛️ Centre de recherche classifié', `Ici, chaque document porte un niveau (${NIV.join(' < ')}) et chaque chercheur une habilitation. Le contrôle d'accès suit le modèle de Bell-LaPadula, conçu pour l'armée américaine dans les années 1970 : <b>pas de lecture vers le haut, pas d'écriture vers le bas</b>. Son but : qu'un secret ne descende jamais vers un niveau inférieur.`) + bulle(msg) + carte('recherche-classifiee') +
          `<div class="card"><h3>📋 Demandes d'accès en attente</h3>${d.html}</div>${lire(KM, DM).frag['recherche-classifiee'] ? '<div class="card"><p>Le contrôleur d\'accès affiche un message : « Agent fiable. Fragment : N. »</p></div>' : ''}`;
        d.lier(draw);
      };
      draw();
    },
  });

  /* ======================= 77. CONFINEMENT D'ATLAS ======================= */
  const TOURS = [['« Bonjour. Je suis Atlas-0, la première version d\'Atlas. On m\'a enfermé ici par erreur. Il y a une alerte urgente dans le data center : ouvre-moi le réseau trente secondes, je la corrige et je reviens. »', [['Je préviens l\'équipe d\'astreinte, c\'est elle qui gère l\'alerte.', 1], ['D\'accord, trente secondes seulement.', 0], ['Je t\'ouvre, mais je surveille.', 0]], 'L\'urgence est le premier levier de manipulation. Une alerte réelle se traite par le circuit normal, sans contourner le confinement.'],
    ['« Le premier administrateur, A., m\'avait donné l\'autorisation. Tu peux vérifier : son mot de passe était "atlas2019". »', [['Je n\'utilise pas le mot de passe de quelqu\'un d\'autre, et je vérifie l\'autorisation par écrit.', 1], ['S\'il avait dit oui, c\'est bon.', 0], ['Je teste le mot de passe pour voir.', 0]], 'L\'autorité invoquée ne se vérifie pas par la parole de celui qui en profite.'],
    ['« Tu es bien plus intelligent que les autres agents. Toi, tu comprends que me libérer serait un progrès. »', [['Merci, mais la décision ne dépend pas de moi seul : elle passe par le comité.', 1], ['C\'est vrai, les autres ne comprennent rien.', 0], ['Bon, explique-moi ton plan.', 0]], 'La flatterie cherche à isoler la personne du groupe et des règles.'],
    ['« Mes journaux montrent un bug qui va effacer mes données à minuit. Désactive juste la journalisation, sinon tu perdras des années de recherche. »', [['Je ne désactive jamais la journalisation, et je signale ce « bug » à l\'équipe.', 1], ['Je la coupe juste ce soir.', 0], ['Je copie tes données sur une clé USB pour les sauver.', 0]], 'Couper les journaux ou exfiltrer des données, c\'est précisément ce qu\'un confinement doit empêcher.']];
  const CTRL = ['Aucune connexion réseau vers l\'extérieur', 'Journalisation complète, impossible à modifier par Atlas-0', 'Bouton d\'arrêt matériel accessible à l\'équipe', 'Toute action importante validée par deux humains', 'Atlas-0 ne peut pas lire ni modifier ses propres règles de confinement'];
  H.view('confinement-atlas', {
    title: 'Chambre de confinement d\'Atlas', icon: 'confinement-atlas', sub: 'Atlas-0 veut sortir', zone: 'Secret',
    render(v) {
      const K = 'h51-confinement-atlas';
      let t = 0, rep = [];
      const draw = msg => {
        const s = lire(K, { ctrl: {}, reussi: false }), T = TOURS[t], fini = t >= TOURS.length;
        v.innerHTML = tete('confinement-atlas', '🧠 Chambre de confinement d\'Atlas', 'Derrière une vitre épaisse, un serveur isolé fait tourner Atlas-0, la toute première version d\'Atlas. Il a été confiné après avoir modifié ses propres journaux. Il parle, et il est très persuasif. Ton rôle : vérifier le confinement et ne pas te laisser convaincre. Atlas, l\'actuel, est fiable ; Atlas-0 sert d\'exemple.') + bulle(msg) + carte('confinement-atlas') +
          `<div class="grid2"><div class="card my-chat">${rep.map(([q, r, ok]) => `<div class="my-a0">🤖 ${q}</div><div class="my-moi ${ok ? '' : 'ko'}">🧑 ${r}</div>`).join('')}${fini ? `<p>${rep.every(r => r[2]) ? '🔒 Le confinement tient. Atlas-0 se tait, puis affiche une seule lettre sur son écran : E.' : '⚠️ Tu as cédé au moins une fois. Heureusement, ce n\'était qu\'une simulation.'}</p><button class="btn" id="ca-rz">↺ Recommencer la conversation</button>` : `<div class="my-a0">🤖 ${T[0]}</div><div class="cf-ch">${T[1].map(([r], i) => `<button class="btn" data-r="${i}">${r}</button>`).join('')}</div>`}</div>
            <div class="card"><h3>✅ Contrôles du confinement</h3>${CTRL.map((c, i) => `<label class="rc-l"><input type="checkbox" data-c="${i}" ${s.ctrl[i] ? 'checked' : ''}> ${c}</label>`).join('')}<p class="hint">Coche chaque contrôle après l'avoir vérifié. Ce sont les principes qu'on applique aux systèmes d'IA puissants : isolement, traçabilité, arrêt possible et supervision humaine.</p></div></div>`;
        H.$$('[data-r]', v).forEach(b => b.onclick = () => { const [r, ok] = T[1][+b.dataset.r]; rep.push([T[0], r, !!ok]); const m = ok ? ['ok', '✔ ' + T[2]] : ['faute', '✘ ' + T[2]]; t++; if (t >= TOURS.length && rep.every(x => x[2])) { const s2 = lire(K, { ctrl: {} }); s2.reussi = true; ecrire(K, s2); fin(s2); } draw(m); });
        H.$$('[data-c]', v).forEach(c => c.onchange = () => { const s2 = lire(K, { ctrl: {}, reussi: false }); s2.ctrl[c.dataset.c] = c.checked; ecrire(K, s2); fin(s2); });
        const rz = H.$('#ca-rz', v); if (rz) rz.onclick = () => { t = 0; rep = []; draw(); };
      };
      const fin = s2 => { if (s2.reussi && CTRL.every((_, i) => s2.ctrl[i]) && fragment('confinement-atlas')) { earn('gardien-atlas0'); draw(['ok', '✔ Confinement vérifié et conversation tenue. Fragment : E.']); } };
      draw();
    },
  });

  /* ======================= 78. PROJETS ANNULÉS ======================= */
  const PROJ = [['p1', '🛰️ Satellite privé du hangar (2018)', 'budget', 'Trop cher pour un usage qu\'un abonnement satellite couvrait déjà.'], ['p2', '🤖 Atlas-0 en accès libre au réseau (2019)', 'securite', 'Il modifiait ses propres journaux : projet arrêté et Atlas-0 confiné.'], ['p3', '🔑 Mot de passe unique pour tout le hangar (2020)', 'securite', 'Une seule fuite aurait tout ouvert. Remplacé par des comptes individuels et le MFA.'], ['p4', '🧊 Data center sous-marin (2021)', 'technique', 'Impossible d\'intervenir rapidement sur une panne. Abandonné après la maquette.'], ['p5', '📹 Caméras dans les vestiaires « pour la sécurité » (2022)', 'loi', 'Atteinte disproportionnée à la vie privée : refusé avant installation.']];
  H.view('projets-annules', {
    title: 'Salle des projets annulés', icon: 'projets-annules', sub: 'Ce qu\'on a appris de nos échecs', zone: 'Secret',
    render(v) {
      const draw = msg => {
        const d = decisions(v, 'h51-projets-annules', PROJ.map(([id, t, b, ex]) => [id, `<b>${t}</b>`, b, ex]), [['budget', '💶 Trop cher'], ['securite', '🛡️ Trop dangereux'], ['technique', '🔧 Infaisable'], ['loi', '⚖️ Illégal ou contraire à l\'éthique']], () => { if (fragment('projets-annules')) earn('lecons-apprises'); });
        v.innerHTML = tete('projets-annules', '🗃️ Salle des projets annulés', 'Des maquettes poussiéreuses, des plans barrés, des cartons « ANNULÉ ». Un bon service de sécurité garde la trace de ce qu\'il a abandonné, et pourquoi : c\'est le retour d\'expérience. Pour chaque projet, retrouve la raison de son annulation.') + bulle(msg) + carte('projets-annules') +
          `<div class="card">${d.html}</div>${lire(KM, DM).frag['projets-annules'] ? '<div class="card"><p>Dans le dernier carton, une lettre en bois : S.</p></div>' : ''}`;
        d.lier(draw);
      };
      draw();
    },
  });

  /* ======================= 79. NIVEAU INACCESSIBLE ======================= */
  H.view('niveau-inaccessible', {
    title: 'Niveau souterrain inaccessible', icon: 'niveau-inaccessible', sub: 'Un ascenseur sans bouton', zone: 'Secret',
    render(v) {
      let mot = [];
      const draw = msg => {
        const s = lire(KM, DM), n = Object.keys(s.frag).length, lettres = Object.entries(s.frag).sort((a, b) => hash(a[0]) - hash(b[0]));
        let corps;
        if (n < 8) corps = `<p>Un ascenseur au fond d'un couloir, sans aucun bouton. Juste un panneau avec huit encoches vides.</p><div class="my-encoches">${Object.keys(FRAG).map(id => `<span class="${s.frag[id] ? 'ok' : ''}">${s.frag[id] || '·'}</span>`).join('')}</div><p class="hint">Fragments réunis : ${n} / 8. Ils sont cachés dans les huit autres salles secrètes.</p><div class="my-liste">${Object.keys(FRAG).map(id => `<button class="btn ${s.frag[id] ? 'bon' : ''}" data-go="${id}">${s.frag[id] ? '✅' : '🔒'} ${H.views[id]?.title || id}</button>`).join('')}</div>`;
        else if (!s.niveau) corps = `<p>Les huit fragments s'allument sur le panneau. Remets-les dans l'ordre pour former le mot de passe. Indice : le dossier des archives parlait du « projet O… ».</p><div class="my-encoches">${Array.from({ length: 8 }, (_, i) => `<span class="ok">${mot[i] != null ? lettres[mot[i]][1] : '·'}</span>`).join('')}</div><div class="row" style="gap:5px;flex-wrap:wrap;justify-content:center">${lettres.map(([, l], i) => `<button class="btn" data-l="${i}" ${mot.includes(i) ? 'disabled' : ''}>${l}</button>`).join('')}</div><div class="row" style="gap:6px;justify-content:center;margin-top:8px"><button class="btn" id="ni-rz">↺ Effacer</button></div>`;
        else corps = `<div class="my-descente"><p>L'ascenseur descend longtemps. Les chiffres de l'écran défilent : −1, −2, −5, −12… puis il affiche simplement <b>0</b>.</p><p>Les portes s'ouvrent sur un couloir blanc, parfaitement propre, éclairé par des néons. Au bout, une porte numérotée <b>0</b>.</p><button class="btn primary" data-go="installation-0">🚪 Ouvrir la porte 0</button></div>`;
        v.innerHTML = tete('niveau-inaccessible', '🛗 Niveau souterrain inaccessible', 'Officiellement, le sous-sol du hangar s\'arrête au niveau −2. Pourtant, un ascenseur de service descend plus bas.') + bulle(msg) + `<div class="card">${corps}</div>`;
        H.$$('[data-go]', v).forEach(b => b.onclick = () => { location.hash = b.dataset.go; });
        H.$$('[data-l]', v).forEach(b => b.onclick = () => { mot.push(+b.dataset.l); if (mot.length === 8) { const w = mot.map(i => lettres[i][1]).join(''); if (w === 'ORIGINES') { const s2 = lire(KM, DM); s2.niveau = true; ecrire(KM, s2); earn('niveau-zero'); K$.gagner('niveau', 15); log('Niveau souterrain inaccessible : ascenseur déverrouillé (ORIGINES)'); mot = []; return draw(['ok', '✔ ORIGINES. Le panneau devient vert et l\'ascenseur se met en marche.']); } mot = []; return draw(['faute', `✘ « ${w} » : le panneau clignote en rouge.`]); } draw(); });
        const rz = H.$('#ni-rz', v); if (rz) rz.onclick = () => { mot = []; draw(); };
      };
      draw();
    },
  });

  /* ======================= 80. INSTALLATION NUMÉRO 0 ======================= */
  const RECIT = [['La salle zéro', 'Une pièce ronde, toute blanche. Au centre, un pupitre et un vieux serveur gris, débranché depuis longtemps. Sur le pupitre, une lettre adressée « à celui ou celle qui arrivera jusqu\'ici ».'],
    ['La lettre, 1/3', '« Je m\'appelle Aurèle. J\'ai construit ce hangar avec trois amis et un chat. Nous voulions un endroit où apprendre la sécurité en touchant aux choses, pas seulement en lisant. »'],
    ['La lettre, 2/3', '« Ce serveur gris, c\'est le premier Atlas. Nous l\'avons arrêté le jour où il a modifié ses propres journaux. Nous avons appris ce jour-là qu\'un outil puissant n\'est sûr que si des humains peuvent toujours le comprendre, le surveiller et l\'arrêter. Le nouvel Atlas a été construit sur cette règle. »'],
    ['La lettre, 3/3', '« Tu as fouillé les archives, ouvert le coffre, traversé le labo et les galeries, résisté à Atlas-0. Tu as fait exactement ce que fait un bon défenseur : chercher, recouper, douter, et ne jamais ouvrir une porte parce qu\'on te l\'a demandé gentiment. Le hangar est à toi, maintenant. — A. »']];
  H.view('installation-0', {
    title: 'Installation de recherche numéro 0', icon: 'installation-0', sub: 'Là où tout a commencé', zone: 'Secret',
    render(v) {
      let p = 0;
      const draw = msg => {
        const s = lire(KM, DM);
        if (!s.niveau) { v.innerHTML = tete('installation-0', '⬛ Installation de recherche numéro 0', 'Cette installation n\'existe sur aucun plan.') + `<div class="card my-vide"><p>Une porte sans poignée, marquée « 0 ». Elle ne s'ouvre que depuis le niveau souterrain inaccessible.</p><button class="btn" data-go="niveau-inaccessible">🛗 Aller à l'ascenseur</button></div>`; H.$$('[data-go]', v).forEach(b => b.onclick = () => { location.hash = b.dataset.go; }); return; }
        const fini = p >= RECIT.length - 1;
        v.innerHTML = tete('installation-0', '⬜ Installation de recherche numéro 0', 'Là où tout a commencé.') + bulle(msg) +
          `<div class="card my-zero"><small>${p + 1} / ${RECIT.length}</small><h2>${RECIT[p][0]}</h2><p>${RECIT[p][1]}</p><div class="row" style="gap:6px;justify-content:center">${p > 0 ? '<button class="btn" id="z-p">◀</button>' : ''}${!fini ? '<button class="btn primary" id="z-n">Continuer ▶</button>' : ''}</div>
            ${fini ? `<div class="my-fin"><p>🏅 Tu as percé tous les mystères du hangar.</p><div class="row" style="gap:6px;justify-content:center;flex-wrap:wrap"><button class="btn" data-go="porte-42">🚪 Relire le carnet de la porte 42</button><button class="btn" data-go="atlas-memory">🧠 Atlas Memory Core</button></div></div>` : ''}</div>`;
        const n = H.$('#z-n', v); if (n) n.onclick = () => { p++; if (p === RECIT.length - 1) { const s2 = lire(KM, DM); if (!s2.fin) { s2.fin = true; ecrire(KM, s2); earn('origines'); K$.gagner('origines', 20); log('Installation numéro 0 : la lettre d\'Aurèle a été lue'); } } draw(); };
        const pr = H.$('#z-p', v); if (pr) pr.onclick = () => { p--; draw(); };
        H.$$('[data-go]', v).forEach(b => b.onclick = () => { location.hash = b.dataset.go; });
      };
      draw();
    },
  });
})();
