// Installations futuristes : hologramme, réalité augmentée, ville numérique, gestion des IA, jumeaux numériques,
// simulation temporelle, robots autonomes, surveillance orbitale, calcul expérimental Atlas, noyau central.
(() => {
  const { lire, ecrire, hash, rng, jour, bulle, decisions, esc } = H.kit;
  const C = '#00c2ff', tete = H.kit.tete('Installations futuristes', '🚀', C), K$ = H.kit.caisse('h51-futur-gains');
  H.futur = { gains: K$.total };
  const log = t => H.journal?.log('futur', t), earn = b => H.journal?.earn(b);
  const ici = id => location.hash.slice(1) === id;
  const fr = x => String(x).replace('.', ',');
  const INK = '#2b2340';
  const toile = (v, sel, w, h) => { const cv = H.$(sel, v), r = devicePixelRatio || 1; cv.width = w * r; cv.height = h * r; const ctx = cv.getContext('2d'); ctx.scale(r, r); return ctx; };

  /* ======================= 91. CONTRÔLE HOLOGRAPHIQUE ======================= */
  H.view('holo', {
    title: 'Centre de contrôle holographique', icon: 'holo', sub: 'Le campus en hologramme 3D', zone: 'Futur',
    render(v) {
      const K = 'h51-holo';
      let ang = .6, inc = .55, drag = null, raf = 0;
      const ailes = [...document.querySelectorAll('.hangar section.wing, .cv-panel section.wing')].length || 28;
      const blocs = Array.from({ length: 30 }, (_, i) => ({ x: (i % 6) - 2.5, z: Math.floor(i / 6) - 2, h: .4 + (hash('h' + i) % 10) / 6, alerte: hash('a' + i + jour()) % 9 === 0, energie: (hash('e' + i) % 100) / 100 }));
      const draw = msg => {
        const s = lire(K, { calque: 'base', vus: {} });
        v.innerHTML = tete('holo', '🔷 Centre de contrôle holographique', 'Au centre de la salle, une table projette le campus en hologramme. Fais-le tourner en glissant le doigt ou la souris, et change de calque pour voir les alertes, l\'énergie ou le réseau.') + bulle(msg) +
          `<div class="card ho-table"><canvas id="ho-c"></canvas><div class="row" style="gap:6px;flex-wrap:wrap;justify-content:center">${[['base', '🏙️ Bâtiments'], ['alertes', '🚨 Alertes'], ['energie', '⚡ Énergie'], ['reseau', '🌐 Réseau']].map(([k, n]) => `<button class="btn ${s.calque === k ? 'primary' : ''}" data-c="${k}">${n}</button>`).join('')}</div><p class="hint">${blocs.length} bâtiments projetés · ${blocs.filter(b => b.alerte).length} en alerte aujourd'hui · calques vus : ${Object.keys(s.vus).length} / 4</p></div>`;
        H.$$('[data-c]', v).forEach(b => b.onclick = () => { const s2 = lire(K, { calque: 'base', vus: {} }); s2.calque = b.dataset.c; s2.vus[b.dataset.c] = 1; ecrire(K, s2); if (Object.keys(s2.vus).length === 4 && K$.gagner('holo', 5)) { earn('holographe'); log('Hologramme : les quatre calques consultés'); } draw(); });
        const cv = H.$('#ho-c', v), W = cv.clientWidth || 600, Hh = Math.round(W * .55), ctx = toile(v, '#ho-c', W, Hh);
        const proj = (x, y, z) => { const ca = Math.cos(ang), sa = Math.sin(ang), x1 = x * ca - z * sa, z1 = x * sa + z * ca, y1 = y * Math.cos(inc) - z1 * Math.sin(inc), z2 = y * Math.sin(inc) + z1 * Math.cos(inc), f = 6 / (6 + z2); return [W / 2 + x1 * f * W / 9, Hh / 2 + 40 - y1 * f * W / 9, z2]; };
        const rendu = t => {
          if (!v.isConnected || !ici('holo')) return cancelAnimationFrame(raf);
          if (!drag) ang += .002;
          const cal = lire(K, { calque: 'base' }).calque;
          ctx.clearRect(0, 0, W, Hh); const g = ctx.createRadialGradient(W / 2, Hh * .9, 10, W / 2, Hh * .9, W * .6); g.addColorStop(0, '#00c2ff44'); g.addColorStop(1, '#00c2ff00'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, Hh);
          ctx.strokeStyle = '#00c2ff55'; ctx.lineWidth = 1; for (let k = -3; k <= 3; k++) { let a = proj(k, 0, -3), b = proj(k, 0, 3); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); a = proj(-3, 0, k); b = proj(3, 0, k); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
          const tri = blocs.map(b => ({ b, d: proj(b.x, 0, b.z)[2] })).sort((p, q) => q.d - p.d);
          if (cal === 'reseau') { ctx.strokeStyle = '#7cf0c0'; ctx.lineWidth = 1.5; const c0 = proj(0, 2.2, 0); blocs.forEach((b, i) => { if (i % 2) return; const p = proj(b.x, b.h, b.z); ctx.setLineDash([4, 4]); ctx.lineDashOffset = -t / 40; ctx.beginPath(); ctx.moveTo(c0[0], c0[1]); ctx.lineTo(p[0], p[1]); ctx.stroke(); }); ctx.setLineDash([]); ctx.fillStyle = '#7cf0c0'; ctx.beginPath(); ctx.arc(c0[0], c0[1], 6, 0, 7); ctx.fill(); }
          tri.forEach(({ b }) => { const w = .32, hh = b.h, P = [[-w, 0, -w], [w, 0, -w], [w, 0, w], [-w, 0, w], [-w, hh, -w], [w, hh, -w], [w, hh, w], [-w, hh, w]].map(([x, y, z]) => proj(b.x + x, y, b.z + z));
            let col = '#00c2ff'; if (cal === 'alertes') col = b.alerte ? '#ff5a5a' : '#00c2ff55'; if (cal === 'energie') col = `hsl(${120 - b.energie * 120},90%,60%)`;
            ctx.fillStyle = col + (col.length === 7 ? '33' : ''); ctx.strokeStyle = col; ctx.lineWidth = 1.4;
            [[4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]].forEach(f => { ctx.beginPath(); f.forEach((k, j) => j ? ctx.lineTo(P[k][0], P[k][1]) : ctx.moveTo(P[k][0], P[k][1])); ctx.closePath(); ctx.fill(); ctx.stroke(); });
            if (cal === 'alertes' && b.alerte) { const p = proj(b.x, hh + .3 + Math.sin(t / 300) * .08, b.z); ctx.fillStyle = '#ff5a5a'; ctx.font = 'bold 16px Fredoka,sans-serif'; ctx.textAlign = 'center'; ctx.fillText('!', p[0], p[1]); } });
          ctx.fillStyle = '#00c2ff'; ctx.font = '600 13px Fredoka,sans-serif'; ctx.textAlign = 'left'; ctx.fillText(`HANGAR 51 · ${cal.toUpperCase()}`, 12, 22);
          raf = requestAnimationFrame(rendu);
        };
        cv.onpointerdown = e => { drag = [e.clientX, e.clientY, ang, inc]; cv.setPointerCapture(e.pointerId); };
        cv.onpointermove = e => { if (!drag) return; ang = drag[2] + (e.clientX - drag[0]) / 150; inc = Math.max(.15, Math.min(1.2, drag[3] + (e.clientY - drag[1]) / 200)); };
        cv.onpointerup = cv.onpointercancel = () => { drag = null; };
        cancelAnimationFrame(raf); raf = requestAnimationFrame(rendu);
      };
      draw();
    },
  });

  /* ======================= 92. RÉALITÉ AUGMENTÉE ======================= */
  const OBJ_RA = [['srv', 60, 70, 'Serveur web', '10.0.2.10 · Debian 12 · à jour', false], ['cam', 230, 30, 'Caméra IP', '10.0.4.7 · firmware 2019 · mot de passe par défaut', true], ['imp', 290, 120, 'Imprimante', '10.0.3.5 · port 9100 ouvert · firmware 2024', false], ['bor', 150, 120, 'Borne Wi-Fi', '10.0.3.91 · WPS activé · absente de l\'inventaire', true], ['pc', 360, 80, 'Poste de Léa', '10.0.1.21 · disque chiffré · à jour', false]];
  H.view('realite-augmentee', {
    title: 'Salle de réalité augmentée', icon: 'realite-augmentee', sub: 'Voir les failles à travers les lunettes', zone: 'Futur',
    render(v) {
      const K = 'h51-ra';
      let ra = false;
      const draw = msg => {
        const s = lire(K, { m: {}, ok: false });
        v.innerHTML = tete('realite-augmentee', '🥽 Salle de réalité augmentée', 'Enfile les lunettes : la pièce reste la même, mais chaque appareil affiche sa fiche par-dessus la vue réelle (adresse, système, état de sécurité). Repère les deux équipements à risque et touche-les pour les signaler.') + bulle(msg) +
          `<div class="card"><div class="ra-vue ${ra ? 'on' : ''}"><svg viewBox="0 0 440 180"><rect width="440" height="180" fill="#ffe6b8"/><rect y="150" width="440" height="30" fill="#d9a35a"/><path d="M0 150h440" stroke="${INK}" stroke-width="3"/>
              <rect x="40" y="70" width="40" height="80" rx="4" fill="#3b3462" stroke="${INK}" stroke-width="3"/><circle cx="72" cy="84" r="3" fill="#5ed38a"/><path d="M220 30h24l-4 12h-16z" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="232" cy="36" r="4" fill="${INK}"/><rect x="270" y="118" width="46" height="32" rx="4" fill="#e8e4f4" stroke="${INK}" stroke-width="3"/><rect x="140" y="128" width="26" height="22" rx="4" fill="#fff" stroke="${INK}" stroke-width="3"/><path d="M147 128l-4 -12M159 128l4 -12" stroke="${INK}" stroke-width="3"/><rect x="340" y="80" width="46" height="32" rx="3" fill="#2b2340" stroke="${INK}" stroke-width="3"/><rect x="345" y="85" width="36" height="22" fill="#bfe6ff"/><path d="M363 112v38" stroke="${INK}" stroke-width="3"/>
              ${ra ? OBJ_RA.map(([id, x, y, n, d, risque]) => `<g data-o="${id}" style="cursor:pointer"><path d="M${x} ${y}l20 -18h${Math.min(150, 440 - x - 30)}" stroke="#00c2ff" stroke-width="2" fill="none"/><rect x="${x + 20}" y="${y - 40}" width="${Math.min(150, 440 - x - 30)}" height="24" rx="6" fill="${s.m[id] ? (risque ? '#ff5a5acc' : '#5ed38acc') : '#00c2ffcc'}" stroke="#fff" stroke-width="1.5"/><text x="${x + 26}" y="${y - 30}" font-family="Fredoka,sans-serif" font-size="9" font-weight="600" fill="#fff">${n}</text><text x="${x + 26}" y="${y - 20}" font-family="Nunito,sans-serif" font-size="7" fill="#fff">${esc(d).slice(0, 38)}</text><circle cx="${x}" cy="${y}" r="7" fill="none" stroke="#00c2ff" stroke-width="2" class="cv-clign"/></g>`).join('') : ''}</svg></div>
            <div class="row" style="gap:6px;margin-top:8px"><button class="btn primary" id="ra-go">${ra ? '🕶️ Retirer les lunettes' : '🥽 Mettre les lunettes'}</button></div><p class="hint">${s.ok ? '✅ Les deux équipements à risque sont signalés.' : 'Sans lunettes, tout a l\'air normal.'}</p></div>`;
        H.$('#ra-go', v).onclick = () => { ra = !ra; draw(); };
        H.$$('[data-o]', v).forEach(g => g.onclick = () => { const o = OBJ_RA.find(x => x[0] === g.dataset.o), s2 = lire(K, { m: {}, ok: false }); s2.m[o[0]] = 1; ecrire(K, s2); if (!o[5]) return draw(['faute', `✘ ${o[3]} : rien d'inquiétant sur sa fiche.`]); if (OBJ_RA.filter(x => x[5]).every(x => s2.m[x[0]]) && !s2.ok) { s2.ok = true; ecrire(K, s2); earn('vision-augmentee'); K$.gagner('ra', 6); log('Réalité augmentée : deux équipements à risque signalés'); return draw(['ok', '✔ Caméra au mot de passe par défaut et borne Wi-Fi pirate signalées.']); } draw(['ok', `✔ ${o[3]} signalé.`]); });
      };
      draw();
    },
  });

  /* ======================= 93. VILLE NUMÉRIQUE ======================= */
  const SERV = [['elec', '⚡ Électricité', []], ['telecom', '📡 Télécoms', ['elec']], ['eau', '💧 Eau potable', ['elec']], ['si', '🖥️ Informatique de la mairie', ['elec', 'telecom']], ['feux', '🚦 Feux de circulation', ['elec', 'si']], ['hopital', '🏥 Hôpital', ['elec', 'eau', 'telecom']]];
  H.view('ville-numerique', {
    title: 'Simulateur de ville numérique', icon: 'ville-numerique', sub: 'Services interdépendants et cyberattaque', zone: 'Futur',
    render(v) {
      const K = 'h51-ville';
      let ordre = [];
      const draw = msg => {
        const s = lire(K, { ok: 0 }), fait = new Set(ordre);
        v.innerHTML = tete('ville-numerique', '🏙️ Simulateur de ville numérique', 'Néopolis est une ville entièrement connectée. Une cyberattaque vient de couper tous ses services. Problème : ils dépendent les uns des autres. Rétablis-les dans un ordre possible : un service ne redémarre que si ceux dont il dépend fonctionnent déjà.') + bulle(msg) +
          `<div class="grid2"><div class="card"><svg viewBox="0 0 400 240" class="vn-graphe">${SERV.flatMap(([id, , dep], i) => dep.map(d => { const a = SERV.findIndex(x => x[0] === d); const p = k => [70 + (k % 3) * 130, 50 + Math.floor(k / 3) * 140]; const [x1, y1] = p(a), [x2, y2] = p(i); return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${fait.has(d) ? '#5ed38a' : '#9aa5b1'}" stroke-width="3" marker-end="url(#vn-f)"/>`; })).join('')}<defs><marker id="vn-f" viewBox="0 0 10 10" refX="22" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#9aa5b1"/></marker></defs>
              ${SERV.map(([id, n], i) => { const x = 70 + (i % 3) * 130, y = 50 + Math.floor(i / 3) * 140; return `<g data-s="${id}" style="cursor:pointer"><circle cx="${x}" cy="${y}" r="30" fill="${fait.has(id) ? '#5ed38a' : '#ff8f8f'}" stroke="${INK}" stroke-width="3"/><text x="${x}" y="${y + 8}" font-size="22" text-anchor="middle">${n.split(' ')[0]}</text><text x="${x}" y="${y + 48}" font-family="Fredoka,sans-serif" font-size="11" text-anchor="middle" fill="currentColor">${n.split(' ').slice(1).join(' ')}</text></g>`; }).join('')}</svg></div>
            <div class="card"><h3>🔧 Ordre de redémarrage</h3><ol>${ordre.map(id => `<li>${SERV.find(x => x[0] === id)[1]}</li>`).join('') || '<li class="hint">Clique un service sur le graphe.</li>'}</ol><button class="btn" id="vn-rz">↺ Tout recouper</button><p class="hint">Une flèche A → B veut dire « B a besoin de A ». Villes sauvées : ${s.ok}</p></div></div>`;
        H.$$('[data-s]', v).forEach(g => g.onclick = () => { const id = g.dataset.s, S = SERV.find(x => x[0] === id); if (fait.has(id)) return; const manque = S[2].filter(d => !fait.has(d)); if (manque.length) return draw(['faute', `✘ ${S[1]} ne peut pas redémarrer : il lui faut d'abord ${manque.map(d => SERV.find(x => x[0] === d)[1]).join(' et ')}.`]); ordre.push(id); if (ordre.length === SERV.length) { const s2 = lire(K, { ok: 0 }); s2.ok++; ecrire(K, s2); earn('urbaniste-numerique'); K$.gagner('ville-' + jour(), 6); log('Ville numérique : tous les services rétablis'); return draw(['ok', '✔ Néopolis revit ! C\'est un tri topologique : on suit les dépendances.']); } draw(['ok', `✔ ${S[1]} redémarré.`]); });
        H.$('#vn-rz', v).onclick = () => { ordre = []; draw(); };
      };
      draw();
    },
  });

  /* ======================= 94. GESTION DES IA ======================= */
  const IAS = [['ia1', 'Un tri automatique des CV pour les recrutements', 'haut', 'Le recrutement est classé à haut risque par le règlement européen sur l\'IA : évaluation, documentation et contrôle humain obligatoires.'], ['ia2', 'Le filtre anti-spam de la messagerie', 'minimal', 'Risque minimal : pas d\'obligation particulière.'], ['ia3', 'Un système qui note les citoyens selon leur comportement social', 'interdit', 'La notation sociale est interdite par le règlement.'], ['ia4', 'Le chatbot d\'accueil du site', 'limite', 'Risque limité : il faut prévenir l\'utilisateur qu\'il parle à une IA (transparence).'], ['ia5', 'Un générateur de vidéos réalistes de personnes', 'limite', 'Les contenus générés (hypertrucages) doivent être signalés comme tels.'], ['ia6', 'Une IA qui pilote la distribution d\'électricité', 'haut', 'Infrastructure critique : haut risque.']];
  H.view('gestion-ia', {
    title: 'Centre de gestion des intelligences artificielles', icon: 'gestion-ia', sub: 'Registre des IA et niveaux de risque', zone: 'Futur',
    render(v) {
      const draw = msg => {
        const d = decisions(v, 'h51-gestion-ia', IAS, [['interdit', '⛔ Interdit'], ['haut', '🔴 Haut risque'], ['limite', '🟡 Risque limité'], ['minimal', '🟢 Risque minimal']], () => { earn('gouvernance-ia'); K$.gagner('ia-act', 8); log('Gestion des IA : six systèmes classés selon leur risque'); });
        v.innerHTML = tete('gestion-ia', '🧠 Centre de gestion des intelligences artificielles', 'Le hangar fait tourner plusieurs IA, dont Atlas. Chacune est inscrite dans un registre, avec son niveau de risque. Le règlement européen sur l\'IA (AI Act) classe les usages en quatre niveaux, avec des obligations qui croissent avec le risque. Classe les systèmes du registre.') + bulle(msg) +
          `<div class="card"><h3>📒 Registre des systèmes d'IA</h3>${d.html}</div><div class="card"><h3>🧾 La fiche d'Atlas (model card)</h3><ul><li><b>Usage</b> : assistant de cybersécurité du hangar.</li><li><b>Données</b> : documentation technique, journaux du hangar ; aucune donnée personnelle sensible.</li><li><b>Limites connues</b> : peut se tromper ; toute action importante est validée par un humain.</li><li><b>Contrôle</b> : journalisation, bouton d'arrêt, revue mensuelle.</li></ul><p class="hint">Résumé simplifié : les obligations exactes et leurs dates d'application sont fixées par le texte officiel.</p><button class="btn" data-go="atlas-agents">🤖 Les agents d'Atlas</button></div>`;
        d.lier(draw); H.$$('[data-go]', v).forEach(b => b.onclick = () => { location.hash = b.dataset.go; });
      };
      draw();
    },
  });

  /* ======================= 95. LABORATOIRE DE JUMEAUX NUMÉRIQUES ======================= */
  H.view('labo-jumeaux', {
    title: 'Laboratoire de jumeaux numériques', icon: 'labo-jumeaux', sub: 'Le modèle contre le capteur', zone: 'Futur',
    render(v) {
      const K = 'h51-labo-jum', r = rng('pompe' + jour()), debut = 14 + Math.floor(r() * 18);
      const modele = Array.from({ length: 48 }, (_, i) => 60 + 12 * Math.sin(i / 7.6));
      const capteur = modele.map((m, i) => m + (r() - .5) * 2.4 + (i >= debut ? (i - debut) * 1.6 : 0));
      const draw = msg => {
        const s = lire(K, { trouve: '' });
        const pt = (L, k) => L.map((y, i) => `${30 + i * 11},${190 - (y - 30) * 2}`).join(' ');
        v.innerHTML = tete('labo-jumeaux', '🧪 Laboratoire de jumeaux numériques', 'Ici, on compare une machine réelle à son jumeau numérique : un modèle qui calcule ce que la machine devrait faire. Tant qu\'ils sont d\'accord, tout va bien. Quand ils divergent, c\'est une panne… ou un capteur trafiqué par un attaquant. Le plan général du hangar en direct est dans « Jumeau numérique », côté Exploration.') + bulle(msg) +
          `<div class="card"><h3>💧 Débit de la pompe P-2 (48 dernières heures)</h3><svg viewBox="0 0 570 210" class="ins-svg lj-svg" id="lj-z"><rect width="570" height="210" fill="#0d1218"/>${[40, 60, 80, 100].map(y => `<line x1="30" x2="560" y1="${190 - (y - 30) * 2}" y2="${190 - (y - 30) * 2}" stroke="#222b36"/><text x="4" y="${194 - (y - 30) * 2}" fill="#9aa5b1" font-size="9">${y}</text>`).join('')}<polyline points="${pt(modele)}" fill="none" stroke="#00c2ff" stroke-width="2.5" stroke-dasharray="6 4"/><polyline points="${pt(capteur)}" fill="none" stroke="#ffcb3b" stroke-width="2.5"/>${Array.from({ length: 48 }, (_, i) => `<rect x="${25 + i * 11}" y="0" width="11" height="210" fill="transparent" data-h="${i}" style="cursor:pointer"/>`).join('')}${s.trouve === jour() ? `<line x1="${30 + debut * 11}" x2="${30 + debut * 11}" y1="0" y2="210" stroke="#ff5a5a" stroke-width="2"/>` : ''}</svg>
            <p class="hint"><b style="color:#00c2ff">┅</b> jumeau numérique (ce qui est attendu) · <b style="color:#ffcb3b">━</b> capteur réel. Clique l'heure où la divergence commence.</p>${s.trouve === jour() ? `<p>✅ La dérive commence à H+${debut}. Prochaine étape : vérifier le capteur sur place et comparer avec un second capteur indépendant.</p>` : ''}</div>`;
        H.$$('[data-h]', v).forEach(rc => rc.onclick = () => { const h = +rc.dataset.h; if (Math.abs(h - debut) > 1) return draw(['faute', `✘ À H+${h}, l'écart est ${h < debut ? 'encore dans le bruit normal' : 'déjà installé'}. Cherche le moment où les courbes se séparent.`]); const s2 = lire(K, {}); s2.trouve = jour(); ecrire(K, s2); earn('jumeau-labo'); K$.gagner('lj-' + jour(), 6); log(`Labo jumeaux : divergence détectée à H+${debut}`); draw(['ok', `✔ Divergence repérée à H+${debut}.`]); });
      };
      draw();
    },
  });

  /* ======================= 96. SIMULATION TEMPORELLE ======================= */
  const EVT = [[0, '📧', 'Margot reçoit un mail « Facture en retard » avec une pièce jointe', 'compta'], [3, '📎', 'Margot ouvre la pièce jointe : une macro s\'exécute', 'compta'], [4, '📡', 'Le poste COMPTA-03 contacte un serveur inconnu', 'compta'], [18, '🔑', 'Des identifiants sont volés en mémoire sur COMPTA-03', 'compta'], [22, '↔️', 'Connexion de COMPTA-03 vers le serveur de fichiers', 'fichiers'], [30, '👑', 'Le compte admin est utilisé sur le contrôleur de domaine', 'dc'], [40, '📦', '12 Go de fichiers compressés puis envoyés dehors', 'fichiers'], [46, '🔒', 'Le rançongiciel chiffre le serveur de fichiers', 'fichiers']];
  const QT = [['Quand l\'attaquant est-il entré ?', 3, 'À H+3, quand la macro s\'exécute.'], ['Quand commence le déplacement latéral ?', 22, 'À H+22 : première connexion vers une autre machine.'], ['Dernier moment pour éviter la fuite de données ?', 39, 'Avant H+40, quand les fichiers partent.']];
  H.view('simulation-temporelle', {
    title: 'Salle de simulation temporelle', icon: 'simulation-temporelle', sub: 'Rejouer une attaque heure par heure', zone: 'Futur',
    render(v) {
      const K = 'h51-temps';
      let t = 0;
      const draw = msg => {
        const s = lire(K, { rep: {} }), vus = EVT.filter(e => e[0] <= t), etat = m => vus.some(e => e[3] === m && e[0] >= 18) ? 'ko' : vus.some(e => e[3] === m) ? 'warn' : '';
        v.innerHTML = tete('simulation-temporelle', '⏳ Salle de simulation temporelle', 'Cette salle rejoue une attaque passée, heure par heure, comme une machine à remonter le temps. Fais glisser le curseur pour voyager entre H+0 et H+48, observe le réseau, puis réponds aux questions de l\'enquête.') + bulle(msg) +
          `<div class="card"><div class="row" style="justify-content:space-between"><b class="st-t">H+${t}</b><span class="hint">${vus.length} / ${EVT.length} événements</span></div><input type="range" min="0" max="48" value="${t}" id="st-r" style="width:100%">
            <div class="st-res">${[['compta', '💻 COMPTA-03'], ['fichiers', '🗄️ Serveur de fichiers'], ['dc', '👑 Contrôleur de domaine'], ['web', '🌐 Serveur web']].map(([m, n]) => `<div class="st-m ${etat(m)}">${n}</div>`).join('')}</div>
            <ul class="cm-fil">${vus.slice().reverse().map(e => `<li><b>H+${e[0]}</b> ${e[1]} ${e[2]}</li>`).join('') || '<li class="hint">Tout est calme.</li>'}</ul></div>
          <div class="card"><h3>🔍 L'enquête</h3>${QT.map(([q, b, ex], i) => `<div class="lb-q ${s.rep[i] == null ? '' : s.rep[i] === b ? 'bon' : 'faux'}"><b>${q}</b><div class="row" style="gap:6px"><input type="number" min="0" max="48" data-q="${i}" placeholder="H+" value="${s.rep[i] ?? ''}" style="width:90px"><button class="btn" data-qv="${i}">Valider</button></div>${s.rep[i] === b ? `<small class="hint">✔ ${ex}</small>` : ''}</div>`).join('')}</div>`;
        H.$('#st-r', v).oninput = e => { t = +e.target.value; draw(); };
        H.$$('[data-qv]', v).forEach(b => b.onclick = () => { const i = +b.dataset.qv, x = +H.$(`[data-q="${i}"]`, v).value, s2 = lire(K, { rep: {} }); s2.rep[i] = x; ecrire(K, s2); if (QT.every((q, k) => s2.rep[k] === q[1])) { earn('voyageur-temps'); K$.gagner('temps', 8); log('Simulation temporelle : chronologie de l\'attaque reconstituée'); return draw(['ok', '✔ Chronologie reconstituée : entrée à H+3, déplacement à H+22, fuite à H+40.']); } draw(x === QT[i][1] ? null : ['faute', '✘ Pas cette heure. Rejoue la scène avec le curseur.']); });
      };
      draw();
    },
  });

  /* ======================= 97. ROBOTS AUTONOMES ======================= */
  H.view('robots-autonomes', {
    title: 'Centre de contrôle des robots autonomes', icon: 'robots-autonomes', sub: 'Flotte, télémétrie et arrêt d\'urgence', zone: 'Futur',
    render(v) {
      const K = 'h51-robots', fou = hash('fou' + jour()) % 5;
      let tic = null, t = 0, arret = false, stops = {};
      const ROB = Array.from({ length: 5 }, (_, i) => ({ id: 'R' + (i + 1), y: 30 + i * 34 }));
      const draw = msg => {
        const s = lire(K, { ok: 0 });
        v.innerHTML = tete('robots-autonomes', '🤖 Centre de contrôle des robots autonomes', 'Cinq robots transportent des colis dans l\'entrepôt, chacun dans son couloir. L\'un d\'eux a reçu des commandes non signées et sort de sa zone autorisée (sa géobarrière). Surveille la télémétrie et déclenche l\'arrêt d\'urgence du bon robot, avant qu\'il n\'atteigne la zone du personnel.') + bulle(msg) +
          `<div class="card"><svg viewBox="0 0 440 200" class="ro-svg"><rect width="440" height="200" fill="#e8e4f4"/><rect x="380" y="0" width="60" height="200" fill="#ffd6d6"/><text x="410" y="105" font-family="Fredoka,sans-serif" font-size="11" text-anchor="middle" fill="#c0392b" transform="rotate(-90 410 100)">ZONE PERSONNEL</text>${ROB.map(r => `<rect x="20" y="${r.y - 12}" width="350" height="24" rx="6" fill="#fff" stroke="#c9c3d6" stroke-dasharray="5 4"/><g id="ro-${r.id}"><rect x="-14" y="-12" width="28" height="24" rx="6" fill="#00c2ff" stroke="${INK}" stroke-width="2.5"/><text y="4" font-family="Fredoka,sans-serif" font-size="10" text-anchor="middle" fill="${INK}">${r.id}</text></g>`).join('')}</svg>
            <table class="sc-tab"><tr><th>Robot</th><th>Position</th><th>Commande</th><th></th></tr>${ROB.map((r, i) => `<tr><td><b>${r.id}</b></td><td id="ro-p-${r.id}">—</td><td id="ro-s-${r.id}">${i === fou ? '<span style="color:#e0413c">non signée</span>' : 'signée ✔'}</td><td><button class="btn" data-stop="${r.id}">🛑 Arrêt</button></td></tr>`).join('')}</table>
            <div class="row" style="gap:6px;margin-top:8px"><button class="btn primary" id="ro-go">▶ Lancer la tournée</button></div><p class="hint">Missions sécurisées : ${s.ok}</p></div>`;
        const pos = i => { if (stops[ROB[i].id] != null) return stops[ROB[i].id]; const base = 40 + ((t * 3 + i * 70) % 320); return i === fou ? Math.min(420, 40 + t * 4.2) : base < 360 ? base : 360; };
        const maj = () => ROB.forEach((r, i) => { const x = pos(i), g = H.$('#ro-' + r.id, v); if (g) g.setAttribute('transform', `translate(${x} ${r.y})`); const p = H.$('#ro-p-' + r.id, v); if (p) p.textContent = `x = ${Math.round(x)} ${x > 370 ? '⚠️ hors zone' : ''}`; });
        maj();
        H.$('#ro-go', v).onclick = () => { clearInterval(tic); t = 0; stops = {}; arret = false; tic = setInterval(() => { if (!ici('robots-autonomes') || !v.isConnected) return clearInterval(tic); t++; maj(); if (pos(fou) >= 380 && stops[ROB[fou].id] == null) { clearInterval(tic); draw(['faute', `✘ ${ROB[fou].id} est entré dans la zone du personnel ! Arrêt d'urgence général déclenché par les capteurs.`]); } }, 120); };
        H.$$('[data-stop]', v).forEach(b => b.onclick = () => { const id = b.dataset.stop, i = ROB.findIndex(r => r.id === id); stops[id] = pos(i); maj(); if (i !== fou) return H.toast?.(`🛑 ${id} arrêté… mais il était en règle.`); clearInterval(tic); const s2 = lire(K, { ok: 0 }); s2.ok++; ecrire(K, s2); earn('arret-urgence'); K$.gagner('robots-' + jour(), 6); log(`Robots autonomes : ${id} compromis arrêté à temps`); draw(['ok', `✔ ${id} immobilisé à temps. Ses commandes n'étaient pas signées : on vérifiera qui les a envoyées.`]); });
      };
      draw();
    },
  });

  /* ======================= 98. SURVEILLANCE ORBITALE ======================= */
  const OBJETS = [['ALCYON-3', 'notre satellite', 550, '#00c2ff'], ['DEB-4471', 'débris d\'un vieil étage de fusée', 552, '#ff8a5b'], ['METEO-9', 'satellite météo', 820, '#5ed38a'], ['DEB-1290', 'débris', 790, '#ff8a5b'], ['STATION', 'station spatiale', 420, '#ffcb3b']];
  const ALERTES = [['Rapprochement ALCYON-3 / DEB-4471 : 120 m, probabilité de collision 1 sur 2 000', 'manoeuvre', 'Bien au-dessus du seuil habituel (1 sur 10 000) : on manœuvre.'], ['Rapprochement ALCYON-3 / DEB-1290 : 18 km, probabilité 1 sur 10 millions', 'surveiller', 'Risque négligeable : on surveille sans dépenser de carburant.'], ['Signal de commande reçu depuis une station au sol inconnue', 'bloquer', 'Commande non authentifiée : on la rejette et on prévient l\'équipe sécurité.']];
  H.view('surveillance-orbitale', {
    title: 'Station de surveillance orbitale', icon: 'surveillance-orbitale', sub: 'Débris, rapprochements et commandes', zone: 'Futur',
    render(v) {
      let raf = 0;
      const draw = msg => {
        const d = decisions(v, 'h51-orbital', ALERTES.map(([t, b, ex], i) => ['a' + i, `<b>🛰️ ${t}</b>`, b, ex]), [['manoeuvre', '🚀 Manœuvre d\'évitement'], ['surveiller', '👀 Surveiller'], ['bloquer', '⛔ Rejeter et alerter']], () => { earn('gardien-orbite'); K$.gagner('orbite', 8); log('Surveillance orbitale : alertes traitées'); });
        v.innerHTML = tete('surveillance-orbitale', '🌍 Station de surveillance orbitale', 'Des dizaines de milliers d\'objets tournent autour de la Terre, dont une majorité de débris. La station suit ceux qui croisent notre satellite ALCYON-3 et décide quand il faut manœuvrer. La gestion des liaisons et du satellite lui-même reste à la station satellite.') + bulle(msg) +
          `<div class="grid2"><div class="card"><canvas id="so-c" class="so-cv"></canvas><ul class="cm-fil">${OBJETS.map(([n, d2, a, c]) => `<li><b style="color:${c}">●</b> <b>${n}</b> · ${d2} · ${a} km</li>`).join('')}</ul></div><div class="card"><h3>🚨 Alertes</h3>${d.html}</div></div>`;
        d.lier(draw);
        const cv = H.$('#so-c', v), W = cv.clientWidth || 300, ctx = toile(v, '#so-c', W, W), R = W * .16;
        const frame = t => { if (!v.isConnected || !ici('surveillance-orbitale')) return; ctx.fillStyle = '#0b1020'; ctx.fillRect(0, 0, W, W); ctx.fillStyle = '#3d8bff'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(W / 2, W / 2, R, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#5ed38a'; ctx.beginPath(); ctx.arc(W / 2 - R * .3, W / 2 - R * .2, R * .35, 0, 7); ctx.fill();
          OBJETS.forEach(([n, , a, c], i) => { const r = R + (a - 380) / 520 * W * .3, w = (8000 / a) * (i % 2 ? -1 : 1) / 900, an = t * w / 16 + i * 1.3; ctx.strokeStyle = c + '55'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(W / 2, W / 2, r, 0, 7); ctx.stroke(); ctx.fillStyle = c; ctx.beginPath(); ctx.arc(W / 2 + Math.cos(an) * r, W / 2 + Math.sin(an) * r, i ? 4 : 6, 0, 7); ctx.fill(); });
          raf = requestAnimationFrame(frame); };
        cancelAnimationFrame(raf); raf = requestAnimationFrame(frame);
      };
      draw();
    },
  });

  /* ======================= 99. CALCUL EXPÉRIMENTAL ATLAS ======================= */
  H.view('calcul-atlas', {
    title: 'Centre de calcul expérimental Atlas', icon: 'calcul-atlas', sub: 'Entraîner un petit réseau de neurones', zone: 'Futur',
    render(v) {
      const K = 'h51-calcul-atlas';
      let lr = .3, cache = 6, donnees = 'cercle', net = null, epoch = 0, perte = 1, run = false, raf = 0;
      const gen = type => { const r = rng(type), P = []; for (let i = 0; i < 160; i++) { const x = r() * 2 - 1, y = r() * 2 - 1; const c = type === 'cercle' ? (x * x + y * y < .4 ? 1 : 0) : type === 'xor' ? (x * y > 0 ? 1 : 0) : (y > x * .6 ? 1 : 0); P.push([x, y, c]); } return P; };
      let P = gen(donnees);
      const init = () => { const r = rng('net' + Math.random()), m = (a, b) => Array.from({ length: a }, () => Array.from({ length: b }, () => (r() - .5) * 2)); net = { w1: m(cache, 2), b1: Array(cache).fill(0), w2: m(1, cache)[0], b2: 0 }; epoch = 0; perte = 1; };
      const sig = z => 1 / (1 + Math.exp(-z));
      const avant = (x, y) => { const h = net.w1.map((w, j) => Math.tanh(w[0] * x + w[1] * y + net.b1[j])); return [h, sig(h.reduce((a, hv, j) => a + hv * net.w2[j], net.b2))]; };
      const pas = () => { let L = 0; for (const [x, y, c] of P) { const [h, o] = avant(x, y), d = o - c; L += -(c * Math.log(o + 1e-9) + (1 - c) * Math.log(1 - o + 1e-9)); net.w2.forEach((_, j) => { const dh = d * net.w2[j] * (1 - h[j] * h[j]); net.w2[j] -= lr * d * h[j] / P.length * 4; net.w1[j][0] -= lr * dh * x / P.length * 4; net.w1[j][1] -= lr * dh * y / P.length * 4; net.b1[j] -= lr * dh / P.length * 4; }); net.b2 -= lr * d / P.length * 4; } perte = L / P.length; epoch++; };
      init();
      const draw = msg => {
        const s = lire(K, { record: {} }), justes = P.filter(([x, y, c]) => (avant(x, y)[1] > .5 ? 1 : 0) === c).length;
        v.innerHTML = tete('calcul-atlas', '⚛️ Centre de calcul expérimental Atlas', 'Le banc d\'essai où l\'on entraîne les futurs modèles d\'Atlas, en miniature. Ici, un petit réseau de neurones apprend à séparer des points bleus et orange. Règle la vitesse d\'apprentissage et le nombre de neurones, puis regarde la frontière se dessiner, époque après époque.') + bulle(msg) +
          `<div class="grid2"><div class="card"><canvas id="ca-c" class="ca-cv"></canvas><div class="stats ia-st"><div class="stat"><b id="ca-ep">${epoch}</b><span>époques</span></div><div class="stat"><b id="ca-pe">${perte.toFixed(3).replace('.', ',')}</b><span>perte</span></div><div class="stat"><b id="ca-ok">${Math.round(justes / P.length * 100)} %</b><span>bien classés</span></div></div></div>
            <div class="card"><h3>🎛️ Réglages</h3><div class="row" style="gap:5px;flex-wrap:wrap">${[['ligne', '📏 Séparables par une droite'], ['cercle', '⭕ Cercle'], ['xor', '✖️ XOR']].map(([k, n]) => `<button class="btn ${donnees === k ? 'primary' : ''}" data-d="${k}">${n}${s.record[k] ? ' ✅' : ''}</button>`).join('')}</div>
              <label class="sx-l">Vitesse d'apprentissage : <b>${fr(lr)}</b><input type="range" min="0.01" max="2" step="0.01" value="${lr}" id="ca-lr"></label><label class="sx-l">Neurones cachés : <b>${cache}</b><input type="range" min="1" max="12" value="${cache}" id="ca-n"></label>
              <div class="row" style="gap:6px"><button class="btn primary" id="ca-go">${run ? '⏸ Pause' : '▶ Entraîner'}</button><button class="btn" id="ca-rz">↺ Réinitialiser</button></div>
              <p class="hint">Avec 1 seul neurone, le réseau ne trace qu'une droite : il ne peut pas apprendre le cercle ni le XOR. Trop grande, la vitesse d'apprentissage fait osciller la perte. Objectif : 95 % de points bien classés sur chaque jeu.</p></div></div>`;
        const cv = H.$('#ca-c', v), W = cv.clientWidth || 300, ctx = toile(v, '#ca-c', W, W);
        const peindre = () => { const n = 40, c = W / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const o = avant(i / n * 2 - 1 + 1 / n, 1 - j / n * 2 - 1 / n)[1]; ctx.fillStyle = `rgba(${Math.round(255 * o)},${Math.round(140 + 30 * o)},${Math.round(255 * (1 - o))},0.35)`; ctx.fillRect(i * c, j * c, c + 1, c + 1); } P.forEach(([x, y, k]) => { ctx.fillStyle = k ? '#ff8a1f' : '#2f7bff'; ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc((x + 1) / 2 * W, (1 - y) / 2 * W, 4, 0, 7); ctx.fill(); ctx.stroke(); }); };
        peindre();
        const boucle = () => { if (!run || !v.isConnected || !ici('calcul-atlas')) return; for (let k = 0; k < 5; k++) pas(); peindre(); const j = P.filter(([x, y, c]) => (avant(x, y)[1] > .5 ? 1 : 0) === c).length / P.length; H.$('#ca-ep', v).textContent = epoch; H.$('#ca-pe', v).textContent = perte.toFixed(3).replace('.', ','); H.$('#ca-ok', v).textContent = Math.round(j * 100) + ' %';
          if (j >= .95) { const s2 = lire(K, { record: {} }); if (!s2.record[donnees]) { s2.record[donnees] = epoch; ecrire(K, s2); K$.gagner('nn-' + donnees, 4); log(`Calcul Atlas : jeu « ${donnees} » appris en ${epoch} époques`); if (['ligne', 'cercle', 'xor'].every(x => s2.record[x])) earn('dresseur-neurones'); run = false; return draw(['ok', `✔ 95 % atteints en ${epoch} époques.`]); } }
          if (epoch > 3000) { run = false; return draw(['faute', 'Le réseau n\'y arrive pas : essaie plus de neurones ou une autre vitesse.']); } raf = requestAnimationFrame(boucle); };
        H.$('#ca-go', v).onclick = () => { run = !run; draw(); if (run) { cancelAnimationFrame(raf); raf = requestAnimationFrame(boucle); } };
        H.$('#ca-rz', v).onclick = () => { run = false; init(); draw(); };
        H.$$('[data-d]', v).forEach(b => b.onclick = () => { donnees = b.dataset.d; P = gen(donnees); run = false; init(); draw(); });
        H.$('#ca-lr', v).onchange = e => { lr = +e.target.value; draw(); };
        H.$('#ca-n', v).onchange = e => { cache = +e.target.value; run = false; init(); draw(); };
      };
      draw();
    },
  });

  /* ======================= 100. NOYAU CENTRAL ======================= */
  H.view('noyau-central', {
    title: 'Noyau central de Hangar 51', icon: 'noyau-central', sub: 'Le cœur qui alimente tout le campus', zone: 'Futur',
    render(v) {
      const K = 'h51-noyau';
      const draw = msg => {
        const s = lire(K, { allume: false }), B = H.journal?.BADGES || [], b = H.journal?.data?.badges || {}, nb = Object.keys(b).length, pct = Math.round(nb / Math.max(1, B.length) * 100);
        const caisses = Object.entries(H).filter(([, x]) => x && typeof x.gains === 'function').map(([, x]) => { try { return +x.gains() || 0; } catch { return 0; } }).reduce((a, x) => a + x, 0);
        const vues = Object.keys(H.views || {}).length + Object.keys(H.rooms || {}).length, frag = H.mysteres?.fragments?.() || 0;
        const anneaux = [['Succès', pct, '#ffcb3b'], ['Fragments secrets', Math.round(frag / 8 * 100), '#9d4edd'], ['Énergie du hangar', Math.min(100, Math.round(caisses / 20)), '#5ed38a']];
        const charge = Math.round(anneaux.reduce((a, x) => a + x[1], 0) / 3);
        v.innerHTML = tete('noyau-central', '💠 Noyau central de Hangar 51', 'Tout au fond du campus, sous une coupole de verre, tourne le noyau : la source d\'énergie de tout le hangar. Il se nourrit de ce que tu accomplis dans les salles. Chaque succès, chaque fragment et chaque euro gagné le rendent plus lumineux.') + bulle(msg) +
          `<div class="grid2"><div class="card nc-coeur ${s.allume ? 'allume' : ''}"><svg viewBox="0 0 300 300">${anneaux.map(([n, p, c], i) => { const r = 120 - i * 26, L = 2 * Math.PI * r; return `<circle cx="150" cy="150" r="${r}" fill="none" stroke="${c}33" stroke-width="16"/><circle cx="150" cy="150" r="${r}" fill="none" stroke="${c}" stroke-width="16" stroke-linecap="round" stroke-dasharray="${L * p / 100} ${L}" transform="rotate(-90 150 150)"/>`; }).join('')}<circle cx="150" cy="150" r="42" fill="url(#nc-g)" stroke="${INK}" stroke-width="4" class="nc-pulse"/><defs><radialGradient id="nc-g"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#7cf0ff"/><stop offset="1" stop-color="#00c2ff"/></radialGradient></defs><text x="150" y="158" font-family="Fredoka,sans-serif" font-weight="700" font-size="24" text-anchor="middle" fill="${INK}">${charge} %</text></svg>
              ${anneaux.map(([n, p, c]) => `<p><b style="color:${c}">●</b> ${n} : ${p} %</p>`).join('')}</div>
            <div class="card"><h3>📊 L'état du campus</h3><div class="stats ia-st"><div class="stat"><b>${vues}</b><span>salles et lieux</span></div><div class="stat"><b>${nb} / ${B.length}</b><span>succès</span></div><div class="stat"><b>${caisses.toLocaleString('fr-FR')} €</b><span>gagnés dans les ailes</span></div><div class="stat"><b>${frag} / 8</b><span>fragments secrets</span></div></div>
              ${s.allume ? '<p>💠 Le noyau est allumé : tout le campus brille un peu plus fort.</p>' : charge >= 10 ? '<button class="btn primary" id="nc-go">⚡ Allumer le noyau</button>' : '<p class="hint">Le noyau a besoin d\'au moins 10 % de charge pour démarrer : explore les salles !</p>'}
              <button class="btn" data-go="installation-0">⬜ Installation numéro 0</button></div></div>`;
        const g = H.$('#nc-go', v); if (g) g.onclick = () => { const s2 = lire(K, {}); s2.allume = true; ecrire(K, s2); earn('noyau-allume'); K$.gagner('noyau', 10); log('Noyau central allumé'); H.interphone?.annoncer?.('Le noyau central de Hangar 51 est allumé.'); draw(['ok', '💠 Le noyau s\'illumine. Un grondement sourd parcourt tout le hangar.']); };
        H.$$('[data-go]', v).forEach(b2 => b2.onclick = () => { location.hash = b2.dataset.go; });
      };
      draw();
    },
  });
})();
