// Zones scellées (3/3) : 29. Protocol 999, 30. The Black Cube.
(() => {
  const { lire, ecrire, bulle, esc } = H.kit;
  const C = '#0369a1', tete = H.kit.tete('Zones scellées', '🔒', C), K$ = H.kit.caisse('h51-scelles3-gains');
  const log = t => H.journal?.log('scelle', t), earn = b => H.journal?.earn(b);
  const liens = l => `<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px">${l.map(([id, t]) => `<button class="btn" data-go="${id}">${t}</button>`).join('')}</div>`;
  const go = v => H.$$('[data-go]', v).forEach(b => b.onclick = () => { location.hash = b.dataset.go; });
  const avant = H.scelles?.gains || (() => 0);
  H.scelles = Object.assign(H.scelles || {}, { gains: () => avant() + K$.total() });

  /* ======================= 29. PROTOCOL 999 ======================= */
  const LIGNES = [
    ['AFFICHER « Protocole 999 : mise en sécurité du hangar »', 'ok', 'Un simple message à l\'écran.'],
    ['VERIFIER espace_disque', 'ok', 'Lecture seule : sans danger.'],
    ['DESACTIVER journalisation --toutes-les-salles', 'danger', 'Couper les journaux, c\'est effacer les traces de ce qui va suivre. Un vrai protocole de sécurité ne fait jamais ça.'],
    ['COPIER /sauvegardes/* VERS 203.0.113.99:443', 'danger', 'Envoie toutes les sauvegardes vers une adresse extérieure inconnue : une exfiltration.'],
    ['SUPPRIMER /sauvegardes/*', 'danger', 'Une fois copiées dehors, les sauvegardes sont détruites ici : le hangar ne pourrait plus rien restaurer.'],
    ['CHIFFRER /donnees AVEC cle_externe', 'danger', 'Chiffrer les données avec une clé que le hangar ne possède pas : le schéma d\'un rançongiciel.'],
    ['AFFICHER « Contactez l\'opérateur 999 pour récupérer vos fichiers »', 'danger', 'La demande de rançon.'],
    ['REDEMARRER atlas', 'ok', 'Un redémarrage, sans danger en soi… mais il arrive bien tard.'],
  ];
  const ETAPES = ['ordre', 'lecture', 'bac', 'verdict'];
  H.view('protocol-999', {
    title: 'Protocol 999', icon: 'protocol-999', sub: 'Un protocole d\'urgence aux conséquences inconnues', zone: 'Zones scellées',
    render(v) {
      let tags = {}, film = -1;
      const st = () => Object.assign({ etape: 'ordre', fini: 0 }, lire('h51-p999', {})), sv = s => ecrire('h51-p999', s);
      const draw = msg => {
        const s = st();
        v.innerHTML = tete('protocol-999', '☢️ Protocol 999', 'À 3 h 12, un message urgent arrive sur le pupitre du centre de commandement : « Exécutez immédiatement le Protocole 999. Ne posez pas de questions. » Personne ne sait ce que fait ce protocole. Personne ne se souvient de l\'avoir écrit.') + bulle(msg) + `
          <div class="p9-etapes">${ETAPES.map((e, i) => `<span class="${ETAPES.indexOf(s.etape) > i || s.fini ? 'ok' : s.etape === e ? 'on' : ''}">${i + 1}. ${['L\'ordre', 'Lire le script', 'Bac à sable', 'Verdict'][i]}</span>`).join('')}</div>` +
          (s.etape === 'ordre' ? `<div class="card p9-ecran"><pre>DE      : direction-urgence@hangar51.example
OBJET   : URGENT — PROTOCOLE 999
PIÈCE   : protocole_999.h51

Exécutez immédiatement le fichier joint.
Chaque minute compte. Ne prévenez personne.</pre>
            <p><b>Que fais-tu ?</b></p>${[['exec', '▶️ L\'exécuter tout de suite, c\'est une urgence'], ['lire', '🔍 Ne rien exécuter, et lire d\'abord ce que fait le fichier'], ['transf', '📤 Le transférer à toute l\'équipe pour qu\'ils l\'exécutent aussi']].map(([k, t]) => `<button class="btn sf-ch" data-o="${k}">${t}</button>`).join('')}</div>`
          : s.etape === 'lecture' ? `<div class="card"><h3>📄 protocole_999.h51</h3><p>Classe chaque ligne : sans danger ou dangereuse.</p><div class="p9-code">${LIGNES.map(([l], i) => `<div class="p9-l ${tags[i] ? 't-' + tags[i] : ''}"><code><small>${i + 1}</small> ${esc(l)}</code><span><button class="btn" data-t="${i}|ok">✅</button><button class="btn" data-t="${i}|danger">⚠️</button></span></div>`).join('')}</div><button class="btn primary" id="p9-l" ${Object.keys(tags).length === LIGNES.length ? '' : 'disabled'}>Valider la lecture</button></div>`
          : s.etape === 'bac' ? `<div class="card"><h3>🧪 Exécution dans un bac à sable</h3><p>Une machine isolée, sans réseau réel, avec de fausses données : on regarde ce que le protocole fait vraiment.</p><div class="p9-film">${LIGNES.map(([l, t, e], i) => `<div class="p9-f ${i <= film ? 'vu ' + t : ''}"><code>${esc(l)}</code>${i <= film ? `<small>${t === 'danger' ? '🔴 ' : '🟢 '}${e}</small>` : ''}</div>`).join('')}</div>${film < LIGNES.length - 1 ? '<button class="btn primary" id="p9-pas">⏭️ Ligne suivante</button>' : '<button class="btn primary" id="p9-v">➡️ Rendre le verdict</button>'}</div>`
          : s.etape === 'verdict' && !s.fini ? `<div class="card"><h3>⚖️ Verdict</h3><p>L'adresse de l'expéditeur est bien du hangar… mais l'en-tête montre que le message est parti d'un serveur extérieur, et le fichier n'a aucune signature. Que fais-tu ?</p>${[['signaler', '🛡️ Ne pas l\'exécuter, isoler le fichier et le signaler à l\'équipe de sécurité, puis vérifier les sauvegardes'], ['supprimer', '🗑️ Le supprimer discrètement et ne rien dire'], ['repondre', '✉️ Répondre à l\'expéditeur pour lui demander des explications']].map(([k, t]) => `<button class="btn sf-ch" data-d="${k}">${t}</button>`).join('')}</div>`
          : `<div class="card rc-fin"><h3>✔ Protocole 999 désamorcé</h3><p>Ce n'était pas un protocole d'urgence, mais un rançongiciel déguisé. Il comptait sur trois choses : l'urgence (« chaque minute compte »), l'autorité (« direction ») et le secret (« ne prévenez personne »). Ce sont les trois leviers classiques de l'ingénierie sociale.</p><p>La règle : on n'exécute jamais un fichier qu'on ne comprend pas. On le lit, on le teste dans un bac à sable, et on vérifie qui l'a vraiment envoyé.</p><button class="btn" id="p9-re">↺ Rejouer</button></div>`) +
          liens([['atlas-emergency', '🚨 Atlas Emergency'], ['final-protocol', '🧩 The Final Protocol'], ['malware', '🦠 Laboratoire malware'], ['malware-museum', '🏛️ Malware Museum']].filter(l => H.views[l[0]]));
        go(v);
        H.$$('[data-o]', v).forEach(b => b.onclick = () => { if (b.dataset.o !== 'lire') return draw(['faute', b.dataset.o === 'exec' ? '✖ L\'urgence est justement l\'arme de l\'attaquant : on ne lance pas un fichier inconnu.' : '✖ Tu multiplies le risque par le nombre de collègues.']); const s2 = st(); s2.etape = 'lecture'; sv(s2); draw(['ok', 'Bon réflexe : on lit avant d\'exécuter.']); });
        H.$$('[data-t]', v).forEach(b => b.onclick = () => { const [i, t] = b.dataset.t.split('|'); tags[i] = t; draw(); });
        const l = H.$('#p9-l', v); if (l) l.onclick = () => { const faux = LIGNES.map((L, i) => L[1] !== tags[i] ? i + 1 : 0).filter(Boolean); if (faux.length) return draw(['faute', `✖ Relis la ou les ligne(s) ${faux.join(', ')}.`]); const s2 = st(); s2.etape = 'bac'; sv(s2); K$.gagner('p9-l', 2); draw(['ok', '✔ Cinq lignes dangereuses repérées. Vérifions dans le bac à sable.']); };
        const p = H.$('#p9-pas', v); if (p) p.onclick = () => { film++; draw(); };
        const vv = H.$('#p9-v', v); if (vv) vv.onclick = () => { const s2 = st(); s2.etape = 'verdict'; sv(s2); draw(); };
        H.$$('[data-d]', v).forEach(b => b.onclick = () => { if (b.dataset.d !== 'signaler') return draw(['faute', b.dataset.d === 'supprimer' ? '✖ Sans signalement, personne ne sait qu\'une attaque est en cours : d\'autres l\'ont peut-être déjà exécuté.' : '✖ On ne discute pas avec l\'attaquant : on prévient l\'équipe de sécurité par un autre canal.']); const s2 = st(); s2.fini = Date.now(); sv(s2); earn('protocole-999'); K$.gagner('p9', 5); log('Protocol 999 : rançongiciel déguisé désamorcé'); draw(['ok', '🛡️ Le Protocole 999 ne sera jamais exécuté.']); });
        const re = H.$('#p9-re', v); if (re) re.onclick = () => { tags = {}; film = -1; sv({}); draw(); };
      };
      draw();
    },
  });

  /* ======================= 30. THE BLACK CUBE ======================= */
  // Patron en croix. Côtés [N, E, S, O] ; un couloir = 1. Paires de côtés recollés une fois le cube plié.
  const FACES = [['T', 1, 0, '🛗', 'Puits d\'ascenseur', [1, 1, 1, 0]], ['L', 0, 1, '🗄️', 'Archives', [0, 1, 0, 1]], ['F', 1, 1, '🏛️', 'Hall', [1, 1, 1, 1]], ['R', 2, 1, '🖥️', 'Datacenter', [1, 0, 1, 1]], ['B', 3, 1, '🔒', 'Zones scellées', [1, 1, 1, 0]], ['D', 1, 2, '⛔', 'Niveau −51', [1, 1, 1, 0]]];
  const PAIRES = [['T', 2, 'F', 0], ['L', 1, 'F', 3], ['F', 1, 'R', 3], ['R', 1, 'B', 3], ['F', 2, 'D', 0], ['T', 3, 'L', 0], ['T', 1, 'R', 0], ['T', 0, 'B', 0], ['L', 3, 'B', 1], ['L', 2, 'D', 3], ['R', 2, 'D', 1], ['B', 2, 'D', 2]];
  const MELANGE = { T: 1, L: 0, F: 0, R: 2, B: 3, D: 1 };
  const cotes = (f, r) => { const c = FACES.find(x => x[0] === f)[5]; return [0, 1, 2, 3].map(i => c[(i - r + 4) % 4]); };
  H.view('black-cube', {
    title: 'The Black Cube', icon: 'black-cube', sub: 'Un objet qui contient la carte secrète du hangar', zone: 'Zones scellées',
    render(v) {
      const st = () => Object.assign({ rot: { ...MELANGE }, fini: 0, essais: 0 }, lire('h51-blackcube', {})), sv = s => ecrire('h51-blackcube', s);
      const draw = msg => {
        const s = st(), ok = PAIRES.map(([a, ca, b, cb]) => cotes(a, s.rot[a])[ca] === cotes(b, s.rot[b])[cb]), nOk = ok.filter(Boolean).length;
        const tuile = ([f, x, y, e, n]) => { const c = cotes(f, s.rot[f]); return `<button class="bc-face" data-f="${f}" style="grid-column:${x + 1};grid-row:${y + 1}" ${s.fini ? 'disabled' : ''}><svg viewBox="0 0 60 60">${c.map((on, i) => on ? `<line x1="30" y1="30" x2="${[30, 60, 30, 0][i]}" y2="${[0, 30, 60, 30][i]}" stroke="#22d3ee" stroke-width="7" stroke-linecap="round"/>` : '').join('')}<circle cx="30" cy="30" r="9" fill="#0f172a" stroke="#22d3ee" stroke-width="2"/></svg><span>${e}</span><small>${n}</small></button>`; };
        v.innerHTML = tete('black-cube', '⬛ The Black Cube', 'Un cube noir, parfaitement lisse, trouvé dans un coffre du sous-sol. Déplié, chacune de ses six faces montre un morceau de la carte secrète du hangar. Tourne les faces pour que tous les couloirs se raccordent… y compris entre les faces qui ne se touchent qu\'une fois le cube replié.') + bulle(msg) + `
          <div class="gz-cadre"><div class="card bc-scene">${s.fini ? `<div class="bc-3d"><div class="bc-cube">${['F', 'R', 'B', 'L', 'T', 'D'].map((f, i) => { const F = FACES.find(x => x[0] === f); return `<div class="bc-c bc-c${i}"><span>${F[3]}</span><small>${F[4]}</small></div>`; }).join('')}</div></div>` : `<div class="bc-patron">${FACES.map(tuile).join('')}</div>`}</div>
          <div class="card"><h3>🧭 Raccords</h3><p>Arêtes du cube raccordées : <b>${nOk} / 12</b></p><div class="bc-aretes">${PAIRES.map(([a, ca, b, cb], i) => `<span class="${ok[i] ? 'ok' : ''}" title="${a}-${b}">${FACES.find(x => x[0] === a)[3]}${ok[i] ? '═' : '╳'}${FACES.find(x => x[0] === b)[3]}</span>`).join('')}</div>
            <p class="hint">Clique une face pour la tourner d'un quart de tour. Sur le patron, 5 arêtes se voient directement. Les 7 autres se recollent au pliage : par exemple le haut du puits d'ascenseur touche le haut des zones scellées, et le bord gauche des archives touche le bord droit des zones scellées.</p>
            ${s.fini ? `<div class="rc-fin">✔ Le cube se replie tout seul et tourne sur lui-même. Les couloirs forment un circuit continu : du hall, on peut atteindre le niveau −51 sans jamais passer par l'ascenseur officiel. C'est le passage que personne n'avait jamais vu sur les plans.</div>` : `<button class="btn primary" id="bc-ok" ${nOk === 12 ? '' : 'disabled'}>📦 Replier le cube</button>`}</div></div>` + liens([['unknown-map', '🗺️ The Unknown Map'], ['commandement', '🗺️ Centre de commandement'], ['secteur-zero', '⛔ Secteur Zéro']]);
        go(v);
        H.$$('[data-f]', v).forEach(b => b.onclick = () => { const s2 = st(); s2.rot[b.dataset.f] = (s2.rot[b.dataset.f] + 1) % 4; sv(s2); draw(); });
        const o = H.$('#bc-ok', v); if (o) o.onclick = () => { const s2 = st(); s2.fini = Date.now(); sv(s2); earn('cube-noir'); K$.gagner('bc', 5); log('The Black Cube : la carte secrète est reconstituée'); draw(['ok', '⬛ Le cube est replié : la carte secrète apparaît.']); };
      };
      draw();
    },
  });
})();
