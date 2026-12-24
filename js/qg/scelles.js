// Zones scellées (1/2) : 09. Vault 000, 10. Objet inconnu.
(() => {
  const { lire, ecrire, bulle, esc } = H.kit;
  const C = '#0369a1', tete = H.kit.tete('Zones scellées', '🔒', C), K$ = H.kit.caisse('h51-scelles-gains');
  const log = t => H.journal?.log('scelle', t), earn = b => H.journal?.earn(b);
  const go = v => H.$$('[data-go]', v).forEach(b => b.onclick = () => { location.hash = b.dataset.go; });
  const garde = (v, id) => { const j = {}; v._jeton = j; return () => v._jeton === j && H.current === id; };
  const liens = l => `<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px">${l.map(([id, t]) => `<button class="btn" data-go="${id}">${t}</button>`).join('')}</div>`;
  H.scelles = { gains: () => K$.total() };
  const sha = async t => { try { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); } catch { return 'indisponible'; } };

  /* ======================= 09. VAULT 000 ======================= */
  // [nom, taille, signature (octets d'en-tête), métadonnées, texte lisible, contenu complet pour l'empreinte]
  const FICHIERS = [
    ['registre_1963.txt', '2 Ko', '4C 65 20 67 61 72 64 69  « Le gardi » (texte brut)', 'créé : 1963-12-02 · modifié : 2087-01-18 · encodage : UTF-8', 'Ronde du 02/12/1963. Tout fonctionne. Le puits n° 2 est condamné, personne n\'y descendra jamais.', 'registre-1963-v2087'],
    ['a0_final.exe', '61 Ko', '4D 5A 90 00  « MZ » (programme DOS)', 'compilé : 1987-03-14 · auteur : A. DELMAS', 'A-0 version 1.0 — toutes les routines terminées. MOT DE PASSE ? ...', 'a0-v1.0'],
    ['octet.jpg', '1,8 Mo', 'FF D8 FF E1  (image JPEG avec EXIF)', 'prise de vue : 2041-06-02 08:12 · appareil : HoloCam 9 · GPS : Hangar 51', 'Une vieille chatte grise dort sur un cube de cristal refroidi.', 'octet-2041'],
    ['conseil_2087.pdf', '340 Ko', '25 50 44 46 2D 32 2E 30  « %PDF-2.0 »', 'créé : 2087-01-19 · auteur : Atlas & Ombre — Conseil du Hangar · logiciel : HoloDocs 14', 'Compte rendu du conseil : « Envoyer l\'archive vers 2026 par le Portal Engine. »', 'conseil-2087'],
    ['lettre.txt', '1 Ko', '53 69 20 76 6F 75 73  « Si vous » (texte brut)', 'créé : 2087-01-19 · auteur : É. Fournier, archiviste', '« Si vous lisez ceci en 2026 : votre histoire est la bonne. Celle où Delmas a pris un café, où la fenêtre est restée ouverte, et où le document n\'a pas été relu. Gardez Ombre. » — É. Fournier, archiviste en chef, 2087.', 'lettre-2087'],
    ['index.vlt', '12 Ko', '56 4C 54 30  « VLT0 » (format inconnu)', 'aucune métadonnée lisible', 'Aucun logiciel actuel ne sait ouvrir ce format. Seul un mot est lisible : « SECTEUR ZÉRO ».', 'index-vlt0'],
    ['manifeste.sha256', '1 Ko', '61 33 66 2E 2E 2E  (liste d\'empreintes)', 'créé : 2087-01-19', 'Liste des empreintes SHA-256 de tous les fichiers de l\'archive, pour prouver qu\'aucun n\'a été modifié en route.', 'manifeste'],
    ['plan_niveau-51.png', '880 Ko', '89 50 4E 47  « .PNG »', 'créé : 2087-01-02 · logiciel : HoloCAD', 'Un plan du niveau −51. Au fond de la Salle Zéro, une porte qui ne figure sur aucun de nos plans, marquée « Secteur Zéro ».', 'plan-51'],
  ];
  const QV = [
    ['quand', 'Quand l\'archive a-t-elle été constituée ?', [['1963', 'En 1963'], ['1994', 'En 1994'], ['2026', 'En 2026'], ['2087', 'En 2087']], '2087'],
    ['ou', 'D\'où vient-elle ?', [['ici', 'De notre propre hangar'], ['intrus', 'D\'un intrus qui veut nous tromper'], ['futur', 'D\'une autre version du hangar, celle de 2087, envoyée par un portail'], ['faussaire', 'D\'un faussaire, tout est inventé']], 'futur'],
    ['preuve', 'Quelle est la meilleure preuve ?', [['taille', 'La taille des fichiers'], ['faisceau', 'Plusieurs indices concordants : des dates postérieures à aujourd\'hui, un auteur « Conseil du Hangar », un A-0 en version 1.0 qui n\'a jamais existé chez nous, un format inconnu'], ['nom', 'Le nom du dossier « Vault 000 »']], 'faisceau'],
  ];
  H.view('vault-000', {
    title: 'Vault 000', icon: 'vault-000', sub: 'Une archive dont personne ne connaît l\'origine', zone: 'Zones scellées',
    render(v) {
      const st = () => Object.assign({ outils: {}, rep: {}, fini: false }, lire('h51-vault000', {}));
      const sv = s => ecrire('h51-vault000', s); let sel = null, empreintes = {};
      const OUT = [['entete', '🔢 En-tête (hexdump)'], ['meta', '🏷️ Métadonnées'], ['texte', '📄 Contenu lisible'], ['hash', '#️⃣ Empreinte SHA-256']];
      const draw = msg => {
        const s = st(), F = FICHIERS[sel], nF = Object.keys(s.outils).filter(k => Object.keys(s.outils[k]).length >= 2).length;
        v.innerHTML = tete('vault-000', '🗃️ Vault 000', 'Ce matin, un disque est apparu dans le coffre du sous-sol. Il n\'était pas là hier, personne ne l\'a déposé, et aucune caméra ne l\'a vu arriver. Il contient une archive nommée VAULT-000. Ton travail : établir son origine, comme un analyste forensic, sans rien supposer.') + bulle(msg) + `
          <div class="ev-niveau"><div><small>Fichiers analysés (2 outils ou plus)</small><b>${nF} / ${FICHIERS.length}</b></div><div><small>Conclusion</small><b>${s.fini ? '✔' : '…'}</b></div></div>
          <div class="gz-cadre"><div class="card"><h3>💽 VAULT-000.img</h3><div class="vt-liste">${FICHIERS.map((f, i) => `<button class="vt-f ${sel === i ? 'sel' : ''} ${Object.keys(s.outils[i] || {}).length >= 2 ? 'ok' : ''}" data-f="${i}"><span>${/\.txt|sha/.test(f[0]) ? '📄' : /\.exe/.test(f[0]) ? '⚙️' : /\.jpg|\.png/.test(f[0]) ? '🖼️' : /\.pdf/.test(f[0]) ? '📕' : '❔'}</span><b>${f[0]}</b><small>${f[1]}</small></button>`).join('')}</div></div>
          <div class="card">${F ? `<h3>${F[0]}</h3><div class="row" style="gap:6px;flex-wrap:wrap">${OUT.map(([k, t]) => `<button class="btn ${s.outils[sel]?.[k] ? 'on' : ''}" data-o="${k}">${t}</button>`).join('')}</div>${OUT.filter(([k]) => s.outils[sel]?.[k]).map(([k, t]) => `<div class="rc-res"><b>${t}</b><br>${k === 'entete' ? `<code>${F[2]}</code>` : k === 'meta' ? esc(F[3]) : k === 'texte' ? esc(F[4]) : `<code style="word-break:break-all">${empreintes[sel] || '…'}</code><br><small>Calculée en vrai, ici, sur le contenu du fichier. Elle correspond à la ligne du manifeste : le fichier n'a pas été modifié pendant son voyage.</small>`}</div>`).join('')}` : '<p class="hint">Choisis un fichier, puis analyse-le avec plusieurs outils.</p>'}</div></div>
          <div class="card"><h3>🧭 Rapport de provenance</h3>${s.fini ? `<div class="rc-fin"><p>L'archive a été constituée en 2087, dans le hangar de la version futuriste, puis envoyée vers notre époque par le Portal Engine. Elle confirme que notre histoire est la branche « café, fenêtre ouverte, document non relu »… et elle pointe vers un lieu : le <b>Secteur Zéro</b>.</p><p class="hint">À retenir : une date seule peut se falsifier. En forensic, c'est un faisceau d'indices concordants qui établit une origine, et les empreintes prouvent l'intégrité des fichiers, pas leur auteur.</p></div>` : nF < 5 ? '<p class="hint">Analyse au moins cinq fichiers avec au moins deux outils chacun avant de conclure.</p>' : QV.map(([k, q, o]) => `<div class="cc-q"><b>${q}</b><div class="seg" style="flex-wrap:wrap">${o.map(([oo, t]) => `<button data-q="${k}|${oo}" class="${s.rep[k] === oo ? 'on' : ''}">${t}</button>`).join('')}</div></div>`).join('') + '<button class="btn primary" id="vt-fin">✅ Signer le rapport</button>'}</div>` + liens([['hangar-multiverse', '🌐 The Hangar Multiverse'], ['butterfly-effect', '🦋 The Butterfly Effect'], ['fonds-archives', '📦 Fonds d\'archives'], ['secteur-zero', '⛔ Secteur Zéro']]);
        go(v);
        H.$$('[data-f]', v).forEach(b => b.onclick = () => { sel = +b.dataset.f; draw(); });
        H.$$('[data-o]', v).forEach(b => b.onclick = async () => { const s2 = st(), k = b.dataset.o; s2.outils[sel] = s2.outils[sel] || {}; s2.outils[sel][k] = 1; sv(s2); K$.gagner(`vt-${sel}-${k}`, 1); if (k === 'hash') empreintes[sel] = await sha(FICHIERS[sel][5] + FICHIERS[sel][4]); draw(); });
        H.$$('[data-q]', v).forEach(b => b.onclick = () => { const [k, o] = b.dataset.q.split('|'), s2 = st(); s2.rep[k] = o; sv(s2); draw(); });
        const f = H.$('#vt-fin', v); if (f) f.onclick = () => { const s2 = st(), faux = QV.filter(q => s2.rep[q[0]] !== q[3]); if (faux.length) return draw(['faute', `✖ ${faux.length} conclusion(s) ne tiennent pas face aux indices. Regarde les dates et les auteurs dans les métadonnées.`]); s2.fini = true; sv(s2); earn('provenance-vault'); K$.gagner('vt-fin', 6); log('Vault 000 : l\'archive vient du hangar de 2087'); H.scelles.fin?.(); draw(['ok', '✔ Rapport signé.']); };
        if (F && s.outils[sel]?.hash && !empreintes[sel]) sha(F[5] + F[4]).then(h => { empreintes[sel] = h; const c = H.$$('.rc-res code', v).pop(); if (c && c.textContent === '…') c.textContent = h; });
      };
      draw();
    },
  });

  /* ======================= 10. OBJET INCONNU ======================= */
  const LOIS = [['minutes', 'Les minutes de l\'horloge'], ['salles', 'Le nombre de salles visitées aujourd\'hui'], ['pouls', 'Le pouls du hangar'], ['observations', 'Le nombre de fois qu\'on l\'observe'], ['hasard', 'Le hasard pur']];
  const PROPS = [['masse', '⚖️ Balance', 'Masse', 'g', 'salles'], ['temp', '🌡️ Thermomètre', 'Température', '°C', 'minutes'], ['freq', '🎵 Diapason électronique', 'Fréquence de vibration', 'Hz', 'pouls'], ['forme', '🔎 Scanner 3D', 'Forme', '', 'observations']];
  const FORMES = ['cube', 'sphère', 'tétraèdre', 'cylindre', 'octaèdre', 'tore'];
  const sallesDuJour = () => { const o = lire('h51-observer', {}).visites || [], j = new Date().toDateString(); return new Set(o.filter(x => new Date(x[1]).toDateString() === j).map(x => x[0])).size; };
  H.view('objet-inconnu', {
    title: 'Objet inconnu', icon: 'objet-inconnu', sub: 'Un artefact dont les propriétés changent', zone: 'Zones scellées',
    render(v) {
      const ok = garde(v, 'objet-inconnu'); let tm = null;
      const st = () => Object.assign({ mesures: [], obs: 0, hyp: {}, fini: false }, lire('h51-objet', {}));
      const sv = s => ecrire('h51-objet', s);
      const mesurer = (k, s) => { const d = new Date(); if (k === 'masse') return 51 * Math.max(1, sallesDuJour()); if (k === 'temp') return -20 + d.getMinutes(); if (k === 'freq') return Math.round((H.pouls?.bpm || 60) / 60 * 432); return FORMES[s.obs % FORMES.length]; };
      const draw = msg => {
        clearInterval(tm); const s = st(), forme = FORMES[s.obs % FORMES.length], P = H.pouls?.bpm || 60;
        v.innerHTML = tete('objet-inconnu', '❔ Objet inconnu', 'Un objet est posé sur la paillasse. Personne ne sait d\'où il vient. Sa masse, sa température, sa vibration et même sa forme changent… mais pas au hasard. Chacune obéit à une loi. Mesure, note, fais varier une seule chose à la fois, et trouve ces quatre lois.') + bulle(msg) + `
          <div class="gz-cadre"><div class="card oi-scene"><svg viewBox="0 0 300 260" class="oi-svg"><defs><radialGradient id="oi-g"><stop offset="0" stop-color="#e0f2fe"/><stop offset="1" stop-color="#0369a1"/></radialGradient></defs><ellipse cx="150" cy="228" rx="90" ry="14" fill="rgba(0,0,0,.25)"/>
            <g class="oi-objet ${s.fini ? 'stable' : ''}" style="--f:${(60 / P).toFixed(2)}s">${{ cube: '<rect x="95" y="60" width="110" height="110" rx="8"/>', 'sphère': '<circle cx="150" cy="115" r="62"/>', 'tétraèdre': '<path d="M150 45 L215 175 L85 175 Z"/>', cylindre: '<rect x="105" y="50" width="90" height="130" rx="45"/>', 'octaèdre': '<path d="M150 40 L215 115 L150 190 L85 115 Z"/>', tore: '<circle cx="150" cy="115" r="62"/><circle cx="150" cy="115" r="26" fill="#0b1220"/>' }[forme]}</g></svg>
            <p class="hint">${s.fini ? '✨ L\'objet s\'est stabilisé.' : 'Il vibre doucement, au rythme de quelque chose.'}</p></div>
          <div class="card"><h3>🔬 Instruments</h3><div class="rc-zones">${PROPS.map(([k, t]) => `<button class="cc-item" data-m="${k}"><span>${t.split(' ')[0]}</span><b>${t.slice(3)}</b><small>mesurer</small></button>`).join('')}</div>
            <h3 style="margin-top:10px">📓 Carnet de mesures</h3><table class="rc-tab"><tr><th>Heure</th><th>Mesure</th><th>Valeur</th></tr>${s.mesures.slice(0, 12).map(([t, k, val]) => `<tr><td>${new Date(t).toLocaleTimeString('fr-FR')}</td><td>${PROPS.find(p => p[0] === k)[2]}</td><td><b>${val}</b> ${PROPS.find(p => p[0] === k)[3]}</td></tr>`).join('') || '<tr><td colspan="3" class="hint">Aucune mesure.</td></tr>'}</table></div></div>
          <div class="card"><h3>💡 Tes hypothèses</h3><p class="hint">Astuce : attends une minute, visite une nouvelle salle, provoque un incident dans le Hangar Pulse, ou observe l'objet plusieurs fois… puis mesure à nouveau.</p>${PROPS.map(([k, , n]) => `<div class="cc-q"><b>${n} dépend de…</b><div class="seg" style="flex-wrap:wrap">${LOIS.map(([l, t]) => `<button data-h="${k}|${l}" class="${s.hyp[k] === l ? 'on' : ''}" ${s.fini ? 'disabled' : ''}>${t}</button>`).join('')}</div></div>`).join('')}${s.fini ? '<div class="rc-fin"><p>Les quatre lois sont trouvées : la masse suit les salles visitées, la température suit les minutes, la vibration suit le pouls du hangar, et la forme change à chaque observation. L\'objet ne mesure pas le monde : <b>il mesure le hangar</b>. C\'est un capteur, oublié ici par une autre version du hangar.</p></div>' : '<button class="btn primary" id="oi-ok">✅ Vérifier les lois</button>'}</div>` + liens([['observer-effect', '👁️ The Observer Effect'], ['hangar-pulse', '💓 Hangar Pulse'], ['artifact-hunt', '🏺 The Artifact Hunt'], ['vault-000', '🗃️ Vault 000']]);
        go(v);
        H.$$('[data-m]', v).forEach(b => b.onclick = () => { const s2 = st(), k = b.dataset.m; if (k === 'forme') s2.obs++; const val = mesurer(k, s2); s2.mesures.unshift([Date.now(), k, val]); s2.mesures = s2.mesures.slice(0, 40); sv(s2); earn('premiere-mesure'); draw(); });
        H.$$('[data-h]', v).forEach(b => b.onclick = () => { const [k, l] = b.dataset.h.split('|'), s2 = st(); s2.hyp[k] = l; sv(s2); draw(); });
        const o = H.$('#oi-ok', v); if (o) o.onclick = () => { const s2 = st(), bons = PROPS.filter(p => s2.hyp[p[0]] === p[4]).length; if (bons < 4) return draw(['faute', `${bons} / 4 lois justes. Pour tester une loi, fais varier une seule condition entre deux mesures.`]); s2.fini = true; sv(s2); earn('lois-de-l-objet'); K$.gagner('oi-fin', 6); log('Objet inconnu : les quatre lois de l\'objet trouvées'); H.scelles.fin?.(); draw(['ok', '✨ L\'objet se stabilise.']); };
      };
      draw();
    },
  });
})();
