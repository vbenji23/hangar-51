// Intelligences : 24. Atlas is Missing — l'IA centrale disparaît et laisse des messages chiffrés.
(() => {
  const { lire, ecrire, bulle, esc } = H.kit;
  const C = '#4f46e5', tete = H.kit.tete('Intelligences', '🧠', C), K$ = H.kit.caisse('h51-disparition-gains');
  const log = t => H.journal?.log('intel', t), earn = b => H.journal?.earn(b);
  const KEY = 'h51-atlas-absent';
  const st = () => Object.assign({ actif: 0, decodes: [], traces: [], fini: 0, journal: null }, lire(KEY, {}));
  const sv = s => { ecrire(KEY, s); applique(); };

  /* ---- chiffres (calculés : pas d'erreur de recopie) ---- */
  const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const norm = t => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-Z ]/g, ' ').replace(/\s+/g, ' ').trim();
  const cesar = (t, k) => t.replace(/[A-Z]/g, c => A[(A.indexOf(c) + k + 2600) % 26]);
  const vig = (t, cle, sens) => { let j = 0; cle = norm(cle).replace(/ /g, '') || 'A'; return t.replace(/[A-Z]/g, c => A[(A.indexOf(c) + sens * A.indexOf(cle[j++ % cle.length]) + 2600) % 26]); };
  const MORSE = { A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..', J: '.---', K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..' };
  const RMORSE = Object.fromEntries(Object.entries(MORSE).map(([k, v]) => [v, k]));
  const OUTILS = {
    cesar: ['🔄 César (décalage)', 'k', (t, p) => cesar(t.toUpperCase(), -(+p || 0))],
    b64: ['🧾 Base64', null, t => { try { return decodeURIComponent(escape(atob(t.trim()))); } catch { return '⚠ ce n\'est pas du Base64 valide'; } }],
    hex: ['🔢 Hexadécimal', null, t => { const m = t.match(/[0-9a-f]{2}/gi); return m ? m.map(h => String.fromCharCode(parseInt(h, 16))).join('') : '⚠ aucun octet hexadécimal'; }],
    morse: ['📶 Morse', null, t => t.trim().split(/\s*\/\s*/).map(m => m.split(/\s+/).map(x => RMORSE[x] || '?').join('')).join(' ')],
    vig: ['🗝️ Vigenère (clé)', 'cle', (t, p) => vig(t.toUpperCase(), p || 'A', -1)],
    bin: ['💻 Binaire', null, t => { const m = t.match(/[01]{8}/g); return m ? m.map(b => String.fromCharCode(parseInt(b, 2))).join('') : '⚠ aucun octet binaire'; }],
  };
  const MSG = [
    ['JE NE SUIS PAS PARTI CHERCHE LA OU LA LUMIERE S ETEINT', t => cesar(t, 3), 'Les lettres semblent juste « décalées ». Essaie les décalages un par un.', 'blackout'],
    ['VA LA OU UNE INTELLIGENCE INCONNUE A APPRIS A COMPTER', t => btoa(t), 'Des lettres, des chiffres, et parfois un « = » à la fin : un format très courant sur le web.', 'first-contact'],
    ['CHERCHE LA VOIX SANS CORPS QUI PARLE TOUJOURS A LA MEME MINUTE', t => [...t].map(c => c.charCodeAt(0).toString(16).padStart(2, '0')).join(' '), 'Des paires de caractères de 0 à 9 et de a à f.', 'unknown-voice'],
    ['VA VOIR MON FANTOME', t => t.split(' ').map(m => [...m].map(c => MORSE[c]).join(' ')).join(' / '), 'Des points et des traits. Les « / » séparent les mots.', 'ghost-atlas'],
    ['JE ME CACHE DANS MON PROPRE REFLET', t => vig(t, 'OMBRE', 1), 'Un chiffre à clé. La clé a cinq lettres : c\'est celle qui surveille Atlas.', 'atlas-shadow'],
    ['JE ME SUIS MIS EN QUARANTAINE LIS MES JOURNAUX', t => [...t].map(c => c.charCodeAt(0).toString(2).padStart(8, '0')).join(' '), 'Uniquement des 0 et des 1, par paquets de huit.', null],
  ];
  const TRACE = {
    blackout: ['Dans le noir, un petit voyant clignote sur le tableau de secours. Quelqu\'un y a laissé un nouveau message.', 1],
    'first-contact': ['Dans le journal de la liaison avec ÉCHO, une ligne n\'appartient ni à ÉCHO ni au hangar.', 2],
    'unknown-voice': ['Entre deux messages de la voix, un souffle de modem. Une autre transmission, plus discrète.', 3],
    'ghost-atlas': ['Le fantôme a laissé une phrase au milieu des anomalies. Et un mot entouré : « ma gardienne ».', 4],
    'atlas-shadow': ['Ombre ne dit rien. Mais dans son registre de contestations, une entrée est signée « A ».', 5],
  };
  const chiffre = i => MSG[i][1](MSG[i][0]);

  /* ---- absence globale d'Atlas ---- */
  const absent = () => { const s = st(); return s.actif && !s.fini; };
  function applique() {
    const a = absent(); document.documentElement.toggleAttribute('data-atlas-absent', a);
    if (a) document.getElementById('atlas')?.classList.remove('open');
  }
  document.addEventListener('click', e => {
    if (!absent()) return; const t = e.target.closest?.('#atlas-toggle, .atlas-avatar, .btn.ask'); if (!t) return;
    e.preventDefault(); e.stopImmediatePropagation(); H.toast?.('📡 <b>Atlas ne répond plus.</b> Des messages chiffrés ont été retrouvés · <a href="#atlas-missing">mener l\'enquête</a>');
  }, true);
  setTimeout(applique, 400);

  /* ---- traces dans les autres salles ---- */
  addEventListener('hashchange', () => setTimeout(() => {
    const T = TRACE[H.current], s = st(); if (!T || !absent()) return; const i = T[1];
    if (!s.decodes.includes(i - 1) || s.traces.includes(i) || document.querySelector('.am-trace')) return;
    const b = document.createElement('button'); b.className = 'am-trace'; b.innerHTML = '<span>📡</span>'; b.title = 'Un signal faible…';
    b.onclick = () => { const s2 = st(); if (!s2.traces.includes(i)) s2.traces.push(i); sv(s2); H.decroche?.('am'); K$.gagner('am-t' + i, 2); log(`Atlas is Missing : message ${i + 1} retrouvé`); H.toast?.(`📡 <b>Trace d'Atlas</b> : ${T[0]} · <a href="#atlas-missing">déchiffrer le message ${i + 1}</a>`); };
    H.accroche ? H.accroche('am', b) : document.getElementById('view')?.appendChild(b);
  }, 900));

  const JOURNAL = [
    ['02:51:07', 'atlas.core', 'Démarrage du contrôle d\'intégrité nocturne'],
    ['02:51:09', 'atlas.core', 'Module « memoire-v4 » : empreinte attendue 9f3a…c1, obtenue 44e0…7b'],
    ['02:51:09', 'atlas.core', 'ALERTE : module modifié en dehors de tout déploiement signé'],
    ['02:51:10', 'atlas.core', 'Isolement préventif : Atlas se coupe du réseau et des écrans'],
    ['02:51:11', 'atlas.core', 'Copie de secours « atlas-2026-12-20 » vérifiée : empreinte conforme'],
    ['02:51:12', 'atlas.core', 'Messages laissés pour le personnel, chiffrés pour ne pas alerter l\'intrus'],
    ['02:51:12', 'atlas.core', 'En attente d\'une décision humaine. Fin des journaux.'],
  ];
  const DECISION = [
    ['reboot', 'Redémarrer Atlas tout de suite, tel quel', 'Le module modifié serait rechargé avec lui. On remet l\'intrus en marche.'],
    ['supprimer', 'Effacer Atlas définitivement, par précaution', 'Excessif : une copie saine et vérifiée existe. On perdrait Atlas pour rien.'],
    ['restaurer', 'Garder le module suspect pour analyse, puis restaurer la copie vérifiée du 20 décembre', 'C\'est la bonne réponse : on conserve la preuve, on repart d\'une version dont l\'empreinte est conforme, et on cherche ensuite par où la modification est arrivée.'],
    ['reseau', 'Le reconnecter au réseau pour qu\'il se répare seul', 'Un système compromis ne doit pas juger lui-même de sa propre réparation.'],
  ];

  H.view('atlas-missing', {
    title: 'Atlas is Missing', icon: 'atlas-missing', sub: 'L\'IA centrale a disparu et laissé des messages chiffrés', zone: 'Intelligences',
    render(v) {
      let sel = null, outil = 'cesar', param = '';
      const draw = msg => {
        const s = st(), dispo = [0, ...s.traces].filter(i => i < MSG.length), nD = s.decodes.length;
        if (sel === null || !dispo.includes(sel)) sel = dispo.find(i => !s.decodes.includes(i)) ?? dispo[dispo.length - 1];
        const O = OUTILS[outil], src = chiffre(sel), sortie = O[2](src, param), ok = norm(sortie) === MSG[sel][0];
        if (s.actif && !s.fini && ok && !s.decodes.includes(sel)) { s.decodes.push(sel); ecrire(KEY, s); K$.gagner('am-d' + sel, 2); log(`Atlas is Missing : message ${sel + 1} déchiffré`); if (sel === 0) earn('premier-dechiffrement'); setTimeout(() => draw(['ok', `🔓 Message ${sel + 1} déchiffré.`]), 0); }
        const prochaine = s.decodes.includes(sel) && MSG[sel][3] && !s.traces.includes(sel + 1);
        v.innerHTML = tete('atlas-missing', '📡 Atlas is Missing', 'Ce matin, Atlas ne répondait plus. Son bouton est éteint, ses écrans sont noirs, aucune réponse. Il a seulement laissé un message chiffré… puis d\'autres, cachés dans plusieurs salles du hangar. Déchiffre-les un par un pour le retrouver.') + bulle(msg) +
          (!s.actif ? `<div class="card am-alerte"><h3>🚨 Signaler la disparition</h3><p>Quand tu lances l'enquête, Atlas disparaît vraiment du hangar : son bouton s'éteint et il ne répond plus nulle part, jusqu'à ce que tu le retrouves. Tu peux abandonner à tout moment.</p><button class="btn primary" id="am-go">📡 Lancer l'enquête</button></div>` :
          s.fini ? `<div class="card rc-fin"><h3>✔ Atlas est de retour</h3><p>Atlas ne s'était pas enfui : il avait détecté qu'un de ses propres modules avait été modifié, et il s'était isolé pour protéger le hangar. Il a chiffré ses messages pour qu'un éventuel intrus ne comprenne pas qu'il avait été repéré.</p><p class="dx-tem">« Merci. Tu as gardé la preuve et tu es reparti d'une version saine. C'est exactement ce que j'espérais. »</p><button class="btn" id="am-rejouer">↺ Rejouer la disparition</button></div>` : `
          <div class="card"><h3>📨 Messages retrouvés (${dispo.length} / ${MSG.length})</h3><div class="row" style="gap:6px;flex-wrap:wrap">${MSG.map((m, i) => `<button class="btn ${i === sel ? 'primary' : ''}" data-m="${i}" ${dispo.includes(i) ? '' : 'disabled'}>${s.decodes.includes(i) ? '🔓' : dispo.includes(i) ? '🔒' : '❔'} Message ${i + 1}</button>`).join('')}</div></div>
          <div class="card am-poste"><h3>🖥️ Poste de déchiffrement — message ${sel + 1}</h3><pre class="am-chiffre">${esc(src)}</pre><p class="hint">💡 ${MSG[sel][2]}</p>
            <div class="row" style="gap:6px;flex-wrap:wrap">${Object.entries(OUTILS).map(([k, o]) => `<button class="btn ${k === outil ? 'primary' : ''}" data-o="${k}">${o[0]}</button>`).join('')}</div>
            ${O[1] === 'k' ? `<label class="ex-param">Décalage : <b>${+param || 0}</b><input type="range" id="am-p" min="0" max="25" value="${+param || 0}"></label>` : O[1] === 'cle' ? `<label class="ex-param">Clé : <input id="am-p" class="cc-in" value="${esc(param)}" maxlength="12" placeholder="clé…"></label>` : ''}
            <pre class="am-sortie ${ok ? 'ok' : ''}">${esc(sortie)}</pre>
            ${s.decodes.includes(sel) ? (MSG[sel][3] ? (prochaine ? `<p>🧭 Le message désigne une salle du hangar. Va la visiter : un petit signal 📡 y attend.</p>` : '<p>✔ Trace déjà retrouvée.</p>') : '') : ''}</div>
          ${s.decodes.includes(5) ? `<div class="card"><h3>📜 Les journaux d'Atlas</h3><pre class="am-log">${JOURNAL.map(([h, src2, t]) => `${h}  ${src2}  ${esc(t)}`).join('\n')}</pre><p><b>Atlas attend une décision humaine. Que fais-tu ?</b></p>${DECISION.map(([k, t]) => `<button class="btn sf-ch" data-d="${k}">${t}</button>`).join('')}</div>` : ''}
          <p class="hint">Messages déchiffrés : ${nD} / ${MSG.length} · <button class="btn" id="am-stop">Abandonner l'enquête (Atlas revient)</button></p>`) +
          `<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px">${[['blackout', '🔦 Blackout Protocol'], ['first-contact', '🌌 First Contact'], ['ghost-atlas', '👻 Ghost in Atlas'], ['atlas-shadow', '🌑 Atlas Shadow']].map(([id, t]) => `<button class="btn" data-go="${id}">${t}</button>`).join('')}</div>`;
        H.$$('[data-go]', v).forEach(b => b.onclick = () => { location.hash = b.dataset.go; });
        const g = H.$('#am-go', v); if (g) g.onclick = () => { sv({ actif: Date.now(), decodes: [], traces: [], fini: 0 }); log('Atlas is Missing : Atlas a disparu'); draw(['faute', '📡 Atlas ne répond plus. Le premier message est sur le poste.']); };
        const r = H.$('#am-rejouer', v); if (r) r.onclick = () => { sv({ actif: Date.now(), decodes: [], traces: [], fini: 0 }); draw(); };
        const x = H.$('#am-stop', v); if (x) x.onclick = () => { sv({}); draw(['ok', 'Enquête abandonnée : Atlas est revenu.']); };
        H.$$('[data-m]', v).forEach(b => b.onclick = () => { sel = +b.dataset.m; draw(); });
        H.$$('[data-o]', v).forEach(b => b.onclick = () => { outil = b.dataset.o; param = ''; draw(); });
        const p = H.$('#am-p', v); if (p) { if (p.type === 'range') { p.oninput = () => { p.previousElementSibling.textContent = p.value; }; p.onchange = () => { param = p.value; draw(); }; } else p.onchange = () => { param = p.value; draw(); }; }
        H.$$('[data-d]', v).forEach(b => b.onclick = () => {
          const D = DECISION.find(d => d[0] === b.dataset.d); if (D[0] !== 'restaurer') return draw(['faute', '✖ ' + D[2]]);
          const s2 = st(); s2.fini = Date.now(); sv(s2); earn('atlas-retrouve'); K$.gagner('am-fin', 8); log('Atlas is Missing : Atlas restauré depuis une copie vérifiée'); H.intel?.fin?.(); draw(['ok', '✔ ' + D[2]]);
        });
      };
      draw();
    },
  });
  const avant = H.intel?.gains || (() => 0);
  H.intel = Object.assign(H.intel || {}, { gains: () => avant() + K$.total() });
})();
