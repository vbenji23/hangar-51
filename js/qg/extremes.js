// Mondes impossibles (3/3) : 52. Projet Singularity, 55. Réacteur antimatière, 56. Quantum Vault.
(() => {
  const { lire, ecrire, bulle } = H.kit;
  const C = '#7e22ce', tete = H.kit.tete('Mondes impossibles', '🌌', C), K$ = H.kit.caisse('h51-extremes-gains');
  const log = t => H.journal?.log('monde', t), earn = b => H.journal?.earn(b);
  const garde = (v, id) => { const j = {}; v._jeton = j; return () => v._jeton === j && H.current === id; };
  const liens = l => `<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px">${l.filter(x => H.views[x[0]]).map(([id, t]) => `<button class="btn" data-go="${id}">${t}</button>`).join('')}</div>`;
  const go = v => H.$$('[data-go]', v).forEach(b => b.onclick = () => { location.hash = b.dataset.go; });
  const avant = H.mondes2?.gains || (() => 0);
  H.mondes2 = Object.assign(H.mondes2 || {}, { gains: () => avant() + K$.total() });
  const fr = (x, d = 2) => x.toLocaleString('fr-FR', { maximumSignificantDigits: d });
  const sci = x => { if (x === 0) return '0'; const e = Math.floor(Math.log10(Math.abs(x))); return Math.abs(e) < 4 ? fr(x, 3) : `${fr(x / 10 ** e, 3)} × 10<sup>${e}</sup>`; };

  /* ======================= 52. PROJET SINGULARITY ======================= */
  const G = 6.674e-11, c = 2.998e8, MSOL = 1.989e30;
  const OBJETS = [['terre', '🌍 La Terre', 5.972e24, [['bille', 'Une bille de 9 mm'], ['ballon', 'Un ballon de foot'], ['ville', 'Une ville de 10 km']], 'bille'], ['soleil', '☀️ Le Soleil', MSOL, [['bille', 'Une bille'], ['village', 'Une boule de 3 km, la taille d\'un village'], ['pays', 'La taille de la France']], 'village'], ['toi', '🧍 Toi (70 kg)', 70, [['grain', 'Un grain de sable'], ['atome', 'La taille d\'un atome'], ['infime', 'Dix milliards de fois plus petit qu\'un proton']], 'infime']];
  const rs = m => 2 * G * m / c ** 2;
  const maree = m => 2 * c ** 6 / (4 * G * G * m * m); // écart d'accélération sur 2 m, à l'horizon
  H.view('projet-singularity', {
    title: 'Projet Singularity', icon: 'projet-singularity', sub: 'Un laboratoire fictif consacré aux trous noirs', zone: 'Mondes impossibles',
    render(v) {
      let lm = 1; // log10 de la masse en masses solaires
      const draw = msg => {
        const s = Object.assign({ objets: [], maree: 0, hawking: 0 }, lire('h51-singularity', {})), M = 10 ** lm * MSOL, da = maree(M);
        v.innerHTML = tete('projet-singularity', '🕳️ Projet Singularity', 'Le laboratoire des trous noirs du hangar. Ici, on ne lance pas de planètes (c\'est le travail de Black Sun) : on calcule. Quelle taille aurait un trou noir fait de la Terre ? Peut-on traverser l\'horizon sans être étiré comme un spaghetti ? Et les trous noirs meurent-ils ?') + bulle(msg) + `
          <div class="card"><h3>1. Le compresseur — rayon de Schwarzschild</h3><p>Tout objet devient un trou noir si on le comprime sous son <b>rayon de Schwarzschild</b> : r = 2GM / c². Devine la taille de chacun :</p>
            ${OBJETS.map(([k, n, m, opts, bon]) => `<div class="sg-obj"><b>${n}</b>${s.objets.includes(k) ? `<span class="tw-mieux">✔ r = ${sci(rs(m))} m</span>` : `<div class="seg" style="flex-wrap:wrap">${opts.map(([o, t]) => `<button data-o="${k}|${o}">${t}</button>`).join('')}</div>`}</div>`).join('')}</div>
          <div class="card"><h3>2. La spaghettification</h3><p>Près d'un trou noir, tes pieds sont attirés plus fort que ta tête : c'est la force de marée. Règle la masse du trou noir et regarde ce que subit un corps de 2 m à l'horizon.</p>
            <label class="ex-param">Masse : <b>${sci(10 ** lm)}</b> masses solaires<input type="range" id="sg-m" min="0" max="9" step="0.1" value="${lm}"></label>
            <p>Rayon de l'horizon : <b>${rs(M) > 1e6 ? sci(rs(M) / 1000) + ' km' : sci(rs(M)) + ' m'}</b> · écart entre tête et pieds : <b class="${da / 9.81 < 1 ? 'tw-mieux' : 'rc-rouge'}">${sci(da / 9.81)} g</b></p>
            <div class="sg-corps" style="--e:${Math.min(4, 1 + Math.log10(Math.max(1, da / 9.81)) / 3)}">🧑‍🚀</div>
            ${s.maree ? '<div class="rc-fin">✔ Plus un trou noir est massif, plus son horizon est grand… et plus la marée y est douce. On traverserait sans rien sentir l\'horizon de Sagittarius A*, le trou noir géant au centre de notre galaxie (4 millions de masses solaires). Avec un petit trou noir de 10 masses solaires, on serait étiré bien avant.</div>' : '<button class="btn primary" id="sg-ok">🧑‍🚀 Envoyer l\'astronaute</button>'}</div>
          <div class="card"><h3>3. Les trous noirs s'évaporent-ils ?</h3>${s.hawking ? '<div class="rc-fin">✔ Oui, selon Stephen Hawking (1974) : ils perdent lentement de l\'énergie en rayonnant, et plus ils sont petits, plus ils s\'évaporent vite. Un trou noir de la masse du Soleil mettrait environ 10<sup>67</sup> ans, bien plus que l\'âge de l\'Univers (1,4 × 10<sup>10</sup> ans). Ce rayonnement n\'a encore jamais été observé.</div>' : `<p>Un trou noir peut-il disparaître tout seul ?</p>${[['jamais', 'Non : rien ne sort jamais d\'un trou noir'], ['petits', 'Oui, lentement, et les petits s\'évaporent plus vite que les gros'], ['gros', 'Oui, et ce sont les gros qui s\'évaporent le plus vite']].map(([k, t]) => `<button class="btn sf-ch" data-h="${k}">${t}</button>`).join('')}`}</div>` + liens([['black-sun', '🕳️ Black Sun'], ['planetarium', '🔭 Planétarium'], ['observatoire', '🔭 Observatoire']]);
        go(v);
        const sv = f => { const s2 = Object.assign({ objets: [], maree: 0, hawking: 0 }, lire('h51-singularity', {})); f(s2); ecrire('h51-singularity', s2); if (s2.objets.length === 3 && s2.maree && s2.hawking && !H.journal?.data?.badges?.singularite) { earn('singularite'); K$.gagner('sg', 4); log('Projet Singularity : les trois expériences sont terminées'); H.mondes?.fin?.(); } };
        H.$$('[data-o]', v).forEach(b => b.onclick = () => { const [k, o] = b.dataset.o.split('|'), O = OBJETS.find(x => x[0] === k); if (o !== O[4]) return draw(['faute', '✖ Plus petit (ou plus grand) que ça ! Essaie encore.']); sv(s2 => s2.objets.push(k)); K$.gagner('sg-' + k, 1); draw(['ok', `✔ ${O[1]} : ${sci(rs(O[2]))} m.`]); });
        const m = H.$('#sg-m', v); m.oninput = () => { m.previousElementSibling.innerHTML = sci(10 ** +m.value); }; m.onchange = () => { lm = +m.value; draw(); };
        const ok = H.$('#sg-ok', v); if (ok) ok.onclick = () => { if (da / 9.81 >= 1) return draw(['faute', `💥 ${sci(da / 9.81)} g d'écart : l'astronaute est étiré. Essaie un trou noir beaucoup plus massif.`]); sv(s2 => s2.maree = 1); K$.gagner('sg-m', 2); draw(['ok', '🧑‍🚀 L\'astronaute franchit l\'horizon sans rien sentir… pour l\'instant.']); };
        H.$$('[data-h]', v).forEach(b => b.onclick = () => { if (b.dataset.h !== 'petits') return draw(['faute', '✖ Pas tout à fait. Indice : la température d\'un trou noir augmente quand sa masse diminue.']); sv(s2 => s2.hawking = 1); K$.gagner('sg-h', 1); draw(['ok', '✔ Le rayonnement de Hawking.']); });
      };
      draw();
    },
  });

  /* ======================= 55. RÉACTEUR ANTIMATIÈRE ======================= */
  const INCIDENTS = [[8, 'fuite', '💨 Fuite de vide : la pression remonte, les antiprotons percutent des atomes de gaz.', 'pompe'], [20, 'chaud', '🌡️ Le nuage d\'antiprotons se réchauffe et s\'étale vers les parois.', 'froid'], [32, 'quench', '🧲 L\'aimant supraconducteur perd sa supraconductivité (« quench ») : le champ s\'effondre.', 'secours']];
  const ACTIONS = [['pompe', '💨 Pompe cryogénique'], ['froid', '❄️ Refroidissement par électrons'], ['secours', '🧲 Aimant de secours']];
  H.view('reacteur-antimatiere', {
    title: 'Réacteur antimatière', icon: 'reacteur-antimatiere', sub: 'Une installation énergétique expérimentale fictive', zone: 'Mondes impossibles',
    render(v) {
      const ok = garde(v, 'reacteur-antimatiere'); let tm = null, run = null;
      const draw = msg => {
        clearInterval(tm); const s = Object.assign({ fini: 0 }, lire('h51-antimatiere', {}));
        v.innerHTML = tete('reacteur-antimatiere', '⚛️ Réacteur antimatière', 'Quand une particule rencontre son antiparticule, les deux disparaissent et toute leur masse devient de l\'énergie : E = mc². Un gramme d\'antimatière contre un gramme de matière libérerait autant d\'énergie qu\'une petite bombe atomique. Le problème : la conserver. Le moindre contact avec la matière, et elle s\'annihile. Ton rôle : garder un million d\'antiprotons dans un « piège de Penning » (vide parfait, champ magnétique, champ électrique) pendant 45 secondes.') + bulle(msg) + `
          <div class="card"><h3>🔢 E = mc²</h3><div class="am-chiffres"><div><b>1 g</b><small>d'antimatière + 1 g de matière</small></div><div><b>1,8 × 10<sup>14</sup> J</b><small>libérés</small></div><div><b>≈ 43 000 t</b><small>de TNT</small></div><div><b>&lt; 10 ng</b><small>toute l'antimatière produite au CERN depuis le début</small></div></div><p class="hint">D'où « fictif » : produire de l'antimatière coûte des milliards de fois plus d'énergie qu'elle n'en rend. On s'en sert pour la recherche, et dans les hôpitaux (le « P » de la TEP, c'est le positron).</p></div>
          <div class="card am-piege"><h3>🧪 Le piège de Penning</h3>${run || s.fini ? `<div class="am-cloche"><div class="am-nuage" id="am-n"></div></div><p>Antiprotons piégés : <b id="am-c">${run ? Math.round(run.n * 100) : 100} %</b> · temps : <b id="am-t">${run ? run.t : 45}</b> / 45 s</p><div id="am-alerte" class="am-al"></div><div class="row" style="gap:6px;flex-wrap:wrap">${ACTIONS.map(([k, t]) => `<button class="btn" data-a="${k}" ${run ? '' : 'disabled'}>${t}</button>`).join('')}</div>` : ''}
            ${s.fini ? `<div class="rc-fin">✔ Confinement tenu : ${s.fini} % des antiprotons sont encore là. Et pourtant, leur énergie totale (un million d'antiprotons) suffirait à peine à chauffer une goutte d'eau d'un millième de degré. L'antimatière est un formidable sujet de recherche… mais un très mauvais carburant.</div>` : ''}
            ${run ? '' : `<button class="btn primary" id="am-go">▶️ ${s.fini ? 'Recommencer' : 'Lancer le confinement'}</button>`}<p class="hint">Trois incidents vont arriver. Pour chacun, tu as quelques secondes pour choisir la bonne action. Il faut garder au moins 60 % des antiprotons.</p></div>` + liens([['reacteur-fusion', '🔥 Réacteur à fusion'], ['quantique', '⚛️ Physique quantique'], ['black-sun', '🕳️ Black Sun']]);
        go(v);
        const maj = () => { if (!run) return; const n = H.$('#am-n', v); if (n) { n.style.setProperty('--n', run.n); n.classList.toggle('instable', !!run.inc); } const cc = H.$('#am-c', v); if (cc) cc.textContent = Math.round(run.n * 100) + ' %'; const tt = H.$('#am-t', v); if (tt) tt.textContent = run.t; const al = H.$('#am-alerte', v); if (al) al.innerHTML = run.inc ? `🚨 ${run.inc[2]}` : run.msg || ''; };
        H.$('#am-go', v) && (H.$('#am-go', v).onclick = () => {
          run = { n: 1, t: 0, inc: null, faits: [], msg: '' }; draw(); maj();
          H.$$('[data-a]', v).forEach(b => b.onclick = () => { if (!run) return; if (run.inc && b.dataset.a === run.inc[3]) { run.msg = '✔ Incident maîtrisé.'; run.inc = null; } else { run.n = Math.max(0, run.n - .02); run.msg = run.inc ? '✖ Mauvaise action : le nuage s\'agite.' : '✖ Aucune raison d\'agir : tu as perturbé le piège.'; } maj(); });
          let k = 0; tm = setInterval(() => {
            if (!ok()) return clearInterval(tm); k++; run.n = Math.max(0, run.n - .0005 - (run.inc ? .015 : 0));
            if (k % 2 === 0) { run.t++; const I = INCIDENTS.find(i => i[0] === run.t && !run.faits.includes(i[1])); if (I) { run.faits.push(I[1]); run.inc = I; run.msg = ''; } }
            maj();
            if (run.n < .6) { clearInterval(tm); run = null; return draw(['faute', '💥 Moins de 60 % : le confinement est perdu. Les antiprotons se sont annihilés contre les parois (sans danger, il y en avait très peu).']); }
            if (run.t >= 45) { clearInterval(tm); const n = Math.round(run.n * 100); run = null; ecrire('h51-antimatiere', { fini: n }); earn('antimatiere'); K$.gagner('am', 5); log('Réacteur antimatière : confinement tenu à ' + n + ' %'); H.mondes?.fin?.(); return draw(['ok', '⚛️ 45 secondes de confinement.']); }
          }, 500);
        });
      };
      draw();
    },
  });

  /* ======================= 56. QUANTUM VAULT ======================= */
  const ACTIFS = [
    ['vpn', '🔐 VPN du hangar', 'Échange de clés ECDH (courbes elliptiques)', 'shor', 'mlkem'],
    ['maj', '📦 Signature des mises à jour', 'RSA-2048', 'shor', 'mldsa'],
    ['archives', '🗄️ Archives chiffrées', 'AES-128', 'grover', 'aes256'],
    ['disques', '💽 Disques des serveurs', 'AES-256', 'ok', 'garder'],
    ['empreintes', '🧾 Empreintes des fichiers', 'SHA-256', 'ok', 'garder'],
    ['certifs', '🌐 Certificats du site', 'ECDSA P-256', 'shor', 'mldsa'],
    ['mdp', '🔑 Mots de passe stockés', 'Argon2id (hachage lent)', 'ok', 'garder'],
  ];
  const VERDICT = { shor: '💥 Cassé par l\'algorithme de Shor', grover: '⚠️ Affaibli par l\'algorithme de Grover', ok: '🛡️ Résistant' };
  const REMPL = { mlkem: 'ML-KEM (échange de clés post-quantique, norme FIPS 203)', mldsa: 'ML-DSA (signature post-quantique, norme FIPS 204)', aes256: 'Passer à AES-256', garder: 'Garder tel quel' };
  H.view('quantum-vault', {
    title: 'Quantum Vault', icon: 'quantum-vault', sub: 'Protéger le coffre du hangar contre les ordinateurs quantiques', zone: 'Mondes impossibles',
    render(v) {
      let ver = {}, rem = {};
      const draw = msg => {
        const s = Object.assign({ etape: 0 }, lire('h51-qvault', {}));
        v.innerHTML = tete('quantum-vault', '🔐 Quantum Vault', 'Le coffre-fort numérique du hangar contient tout ce qui compte : clés, archives, signatures. Un jour, un ordinateur quantique assez puissant pourrait casser une partie de la cryptographie d\'aujourd\'hui. Fais l\'inventaire du coffre, décide quoi remplacer, et par quoi.') + bulle(msg) + `
          <div class="card qv-algos"><div><b>⚛️ Algorithme de Shor</b><small>Casse en temps raisonnable RSA et les courbes elliptiques (ECDH, ECDSA) : tout ce qui repose sur la factorisation ou le logarithme discret.</small></div><div><b>🔎 Algorithme de Grover</b><small>Accélère la recherche exhaustive : une clé de 128 bits n'offre plus qu'environ 64 bits de sécurité. Doubler la taille de clé suffit.</small></div></div>
          ${s.etape >= 3 ? `<div class="card rc-fin"><h3>✔ Coffre migré</h3><p>Le VPN passe en premier, en mode hybride (ECDH + ML-KEM) : un attaquant peut <b>enregistrer aujourd'hui</b> le trafic chiffré pour le <b>déchiffrer plus tard</b>, quand il aura un ordinateur quantique. Les signatures peuvent attendre un peu : une fausse signature ne sert qu'au moment où on la vérifie.</p><p>Les ordinateurs quantiques actuels sont encore très loin de casser RSA-2048, mais une migration prend des années : c'est pour ça qu'on commence maintenant.</p></div>`
          : s.etape === 0 ? `<div class="card"><h3>1. Inventaire : qu'est-ce qui résiste ?</h3>${ACTIFS.map(([k, n, a]) => `<div class="qv-l"><div><b>${n}</b><small>${a}</small></div><div class="seg">${Object.entries(VERDICT).map(([x, t]) => `<button data-v="${k}|${x}" class="${ver[k] === x ? 'on' : ''}">${t.split(' ')[0]}</button>`).join('')}</div></div>`).join('')}<p class="hint">💥 cassé · ⚠️ affaibli · 🛡️ résistant</p><button class="btn primary" id="qv-1" ${Object.keys(ver).length === ACTIFS.length ? '' : 'disabled'}>Valider l'inventaire</button></div>`
          : s.etape === 1 ? `<div class="card"><h3>2. Par quoi remplacer ?</h3>${ACTIFS.map(([k, n, a, t]) => `<div class="qv-l"><div><b>${n}</b><small>${a} · ${VERDICT[t]}</small></div><select class="cc-in" data-r="${k}"><option value="">— choisir —</option>${Object.entries(REMPL).map(([x, t2]) => `<option value="${x}" ${rem[k] === x ? 'selected' : ''}>${t2}</option>`).join('')}</select></div>`).join('')}<button class="btn primary" id="qv-2">Valider le plan</button></div>`
          : `<div class="card"><h3>3. Par quoi commencer ?</h3><p>Le budget ne permet de migrer qu'un seul système cette année. Lequel en premier ?</p>${[['vpn', '🔐 Le VPN : le trafic enregistré aujourd\'hui pourra être déchiffré demain'], ['maj', '📦 La signature des mises à jour'], ['archives', '🗄️ Les archives AES-128']].map(([k, t]) => `<button class="btn sf-ch" data-p="${k}">${t}</button>`).join('')}</div>`}` + liens([['quantique', '⚛️ Physique quantique'], ['future-studies', '🔮 Future Studies'], ['com-cryptees', '🔐 Communications cryptées']]);
        go(v);
        const sv = e => { ecrire('h51-qvault', { etape: e }); };
        H.$$('[data-v]', v).forEach(b => b.onclick = () => { const [k, x] = b.dataset.v.split('|'); ver[k] = x; draw(); });
        const b1 = H.$('#qv-1', v); if (b1) b1.onclick = () => { const f = ACTIFS.filter(a => ver[a[0]] !== a[3]); if (f.length) return draw(['faute', `✖ À revoir : ${f.map(a => a[1]).join(', ')}. Relis les deux algorithmes en haut.`]); sv(1); K$.gagner('qv1', 2); draw(['ok', '✔ Trois systèmes cassés, un affaibli, trois résistants.']); };
        H.$$('[data-r]', v).forEach(se => se.onchange = () => { rem[se.dataset.r] = se.value; });
        const b2 = H.$('#qv-2', v); if (b2) b2.onclick = () => { const f = ACTIFS.filter(a => rem[a[0]] !== a[4]); if (f.length) return draw(['faute', `✖ À revoir : ${f.map(a => a[1]).join(', ')}. Échange de clés → ML-KEM, signatures → ML-DSA, et pour AES il suffit d'agrandir la clé.`]); sv(2); K$.gagner('qv2', 2); draw(['ok', '✔ Le plan de migration est prêt.']); };
        H.$$('[data-p]', v).forEach(b => b.onclick = () => { if (b.dataset.p !== 'vpn') return draw(['faute', '✖ Pense à « enregistrer maintenant, déchiffrer plus tard » : quelles données un espion peut-il déjà stocker aujourd\'hui ?']); sv(3); earn('coffre-quantique'); K$.gagner('qv3', 4); log('Quantum Vault : coffre prêt pour l\'ère quantique'); H.mondes?.fin?.(); draw(['ok', '🔐 Le coffre est prêt pour l\'ère quantique.']); });
      };
      draw();
    },
  });
})();
