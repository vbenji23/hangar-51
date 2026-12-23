// Identité du hangar (2/2) : 56. Musée des technologies, 57. Hangar News Network, 58. Passeport du visiteur,
// 59. Succès secrets, 60. Living Hangar.
(() => {
  const { lire, ecrire, hash, bulle } = H.kit;
  const C = '#eab308', tete = H.kit.tete('Identité du hangar', '🪪', C), K$ = H.kit.caisse('h51-identite2-gains');
  const log = t => H.journal?.log('identite', t), earn = b => H.journal?.earn(b);
  const go = v => H.$$('[data-go]', v).forEach(b => b.onclick = () => { location.hash = b.dataset.go; });
  const garde = (v, id) => { const j = {}; v._jeton = j; return () => v._jeton === j && H.current === id; };
  const J = k => lire(k, {});
  const F = () => H.identite?.faits?.() || {};
  const dateFr = t => new Date(t).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });

  H.identite2 = { gains: K$.total };

  /* ======================= 56. TECHNOLOGY MUSEUM ======================= */
  const PIECES = [
    ['enigma', '🔐', 'Machine Enigma I', '1941', 'Trois rotors, un réflecteur : 158 trillions de réglages possibles. Elle ne chiffrait jamais une lettre en elle-même, et c\'est ce détail qui a aidé à la casser.', f => J('h51-time').vus?.[0], 'Observer 1941 au Time Observatory', 'time-observatory'],
    ['relais', '🦋', 'Relais n° 70 du Mark II', '1947', 'Le relais où l\'on trouva un papillon de nuit, collé ensuite dans le cahier de bord : le « premier bug » documenté.', f => J('h51-time').vus?.[1], 'Observer 1947 au Time Observatory', 'time-observatory'],
    ['carte', '🃏', 'Carte perforée « ATLAS »', '1986', 'Cinq lignes de huit trous : le nom d\'Atlas en ASCII, trouvé dans le livre de Turing du labo.', f => J('h51-escape').p?.labo?.fini, 'Sortir du labo d\'Atlas à l\'Escape Sector', 'escape-sector'],
    ['atlas0', '🖥️', 'Baie d\'Atlas-0', '1986', 'Le serveur d\'origine de l\'assistant du hangar, retrouvé dans le secteur 13 qui n\'existait sur aucun plan.', f => f.secteur13, 'Ouvrir le secteur 13', 'secteur-13'],
    ['genesis', '🛰️', 'Maquette de GENESIS-1', '1986', 'Le petit satellite du projet Genesis, réveillé quarante ans plus tard. Sa balise émet encore sur 437,051 MHz.', f => f.transmission, 'Identifier la transmission inconnue', 'transmission'],
    ['echo', '🛸', 'Tablette du langage ÉCHO', '2026', 'Les quatre leçons qui ont permis de parler avec une intelligence inconnue : compter, additionner, multiplier, et les nombres premiers.', f => f.contact, 'Établir le premier contact', 'first-contact'],
    ['robot', '🤖', 'Premier robot assemblé', '2026', 'Le premier robot sorti de la Robot Factory, avec son micrologiciel signé.', f => f.robots > 0, 'Assembler un robot', 'robot-factory'],
    ['rov', '🌊', 'Robot sous-marin du Deep Ocean Lab', '2026', 'Coque pressurisée, projecteurs, sonar : il a rapporté des images des abysses.', f => f.ocean >= 3, 'Faire 3 observations sous-marines', 'deep-ocean'],
    ['heron', '🚀', 'Navette Héron-7', '2026', 'La première navette lancée depuis le Spaceport 51, après un « NO GO » bien vu.', f => f.lance, 'Diriger un lancement', 'spaceport-51'],
    ['tour', '🗼', 'Tour Atlas illuminée', '2026', 'Le chantier le plus ambitieux de l\'économie interne : visible à des kilomètres.', f => !!f.chantiers?.tour, 'Construire la tour Atlas', 'economie'],
    ['centri', '🌀', 'Centrifugeuse de Natanz (réplique)', '2010', 'La cible de Stuxnet. Sa vitesse variait pendant que les écrans des opérateurs affichaient des valeurs normales.', f => J('h51-time').vus?.[5], 'Observer 2010 au Time Observatory', 'time-observatory'],
    ['cafe', '☕', 'Machine à café du Foyer', 'toujours', 'L\'invention la plus utilisée du hangar.', f => f.cafes >= 10, 'Boire 10 cafés au Foyer', 'foyer'],
  ];
  H.view('musee-technologies', {
    title: 'Technology Museum', icon: 'musee-technologies', sub: 'Les inventions débloquées', zone: 'Identité',
    render(v) {
      let sel = null;
      const draw = () => {
        const f = F(), vus = J('h51-musee-tech'), ok = PIECES.filter(p => p[5](f));
        ok.forEach(p => { if (!vus[p[0]]) { vus[p[0]] = Date.now(); log(`Musée des technologies : nouvelle pièce, ${p[2]}`); K$.gagner('mt-' + p[0], 3); } }); ecrire('h51-musee-tech', vus); if (ok.length >= 8) earn('conservateur-tech');
        const P = sel && PIECES.find(p => p[0] === sel);
        v.innerHTML = tete('musee-technologies', '🏛️ Technology Museum', 'La grande galerie du hangar expose les inventions et les objets que tu as fait entrer dans l\'histoire du lieu : chaque énigme résolue, chaque mission réussie ajoute une pièce sur un socle. Les vitrines vides attendent leur trésor.') +
          `<p class="mt-c">${ok.length} / ${PIECES.length} pièces exposées</p><div class="mt-galerie">${PIECES.map(p => { const o = p[5](f); return `<button class="mt-socle ${o ? 'ok' : ''} ${sel === p[0] ? 'sel' : ''}" data-p="${p[0]}"><div class="mt-vitrine"><span>${o ? p[1] : '?'}</span></div><div class="mt-plaque"><b>${o ? p[2] : 'Vitrine vide'}</b><small>${o ? p[3] : p[6]}</small></div></button>`; }).join('')}</div>
          ${P ? `<div class="card mt-cartel"><span>${P[5](f) ? P[1] : '❔'}</span><div><small>${P[3]}${vus[P[0]] ? ` · exposée depuis le ${dateFr(vus[P[0]])}` : ''}</small><h3>${P[5](f) ? P[2] : 'Vitrine vide'}</h3><p>${P[5](f) ? P[4] : `Pour l'obtenir : <b>${P[6]}</b>.`}</p><button class="btn" data-go="${P[7]}">Aller à la salle d'origine →</button></div></div>` : ''}` + `<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px"><button class="btn" data-go="musee-decouvertes">🏺 Musée des découvertes</button><button class="btn" data-go="musee-futur">🚀 Musée du futur</button><button class="btn" data-go="trophees">🏆 Salle des trophées</button></div>`;
        go(v); H.$$('[data-p]', v).forEach(b => b.onclick = () => { sel = b.dataset.p; draw(); });
      };
      draw();
    },
  });

  /* ======================= 57. HANGAR NEWS NETWORK ======================= */
  const PRES = [['Clara Vasseur', '#e11d48', '#3b2a20'], ['Malik Benamar', '#2563eb', '#1c1917']];
  const presentateur = ([nom, veste, cheveux], k) => `<svg viewBox="0 0 120 140" class="hn-p" data-k="${k}"><path d="M14 140c2-30 18-44 46-44s44 14 46 44z" fill="${veste}"/><path d="M48 96l12 22 12-22z" fill="#f8fafc"/><rect x="50" y="78" width="20" height="20" rx="6" fill="#d9a77e"/><ellipse cx="60" cy="56" rx="23" ry="27" fill="#e5b48c"/><path d="M36 54c0-22 12-32 24-32s26 8 24 34c-4-12-12-18-24-18s-20 6-24 16z" fill="${cheveux}"/>${k ? '' : '<path d="M36 56c-4 14-2 30 4 36l2-30zM84 56c4 14 2 30-4 36l-2-30z" fill="' + cheveux + '"/>'}<circle cx="51" cy="57" r="2.6" fill="#1f2937"/><circle cx="69" cy="57" r="2.6" fill="#1f2937"/><path d="M50 50q4-3 8 0M62 50q4-3 8 0" stroke="#5b4636" stroke-width="1.6" fill="none"/><ellipse class="hn-bouche" cx="60" cy="72" rx="6" ry="1.6" fill="#7f1d1d"/></svg>`;
  function bulletin() {
    const f = F(), d = H.journal?.data || {}, ev = (d.events || []).filter(e => ['badge', 'incident', 'mystere', 'territoire', 'immersion'].includes(e.type)).slice(0, 3);
    const actifs = H.centreEvenements?.EVS?.filter(e => H.centreEvenements.etat(e) === 'actif').map(e => e[2]) || [];
    const B = H.bourse?.etat?.(), top = B ? Object.entries(B.histo).map(([k, h]) => [k, h.length > 1 ? (h.at(-1) / h[0] - 1) * 100 : 0]).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]))[0] : null;
    const rep = H.reputation?.scores?.(), meilleure = rep ? Object.entries(rep).sort((a, b) => b[1] - a[1])[0] : null, ph = H.cycle?.phase?.();
    const deps = J('h51-deps'), pseudo = (() => { try { return localStorage.getItem('h51-pseudo') || 'notre agent'; } catch { return 'notre agent'; } })();
    const S = [
      ['TITRES', 0, actifs.length ? `Édition spéciale : ${actifs.join(' et ')} en cours dans le hangar. Les équipes sont mobilisées.` : `Bonsoir et bienvenue sur HNN. Le hangar compte aujourd'hui ${f.visites} salles explorées et ${f.badges} succès décrochés par ${pseudo}.`],
      ['DERNIÈRE MINUTE', 1, ev.length ? `Dans l'actualité : ${ev.map(e => e.text.replace(/^Succès débloqué : \S+ /, 'un nouveau succès, ').replace(/[.\s]+$/, '')).join('. Ensuite, ')}.` : 'Journée calme dans les couloirs : pas d\'incident à signaler.'],
      ['ÉCONOMIE', 0, top ? `À la bourse du hangar, ${top[0]} ${top[1] >= 0 ? 'gagne' : 'perd'} ${Math.abs(top[1]).toFixed(1)} % sur la séance. ${B.pieges ? 'Rappel : méfiez-vous des tuyaux anonymes.' : 'Les marchés restent attentifs aux événements.'}` : 'La bourse du hangar ouvre ses portes : ressources, calcul et café sont désormais cotés.'],
      ['SPORT', 1, deps.moi ? `Department Wars : le département ${{ def: 'Défense', off: 'Offensif', infra: 'Infrastructure', rech: 'Recherche', log: 'Logistique' }[deps.dernierPremier] || '…'} mène la semaine. Notre agent défend les couleurs du département ${{ def: 'Défense', off: 'Offensif', infra: 'Infrastructure', rech: 'Recherche', log: 'Logistique' }[deps.moi]}.` : 'Department Wars : cinq départements s\'affrontent cette semaine. Il reste des places dans chaque équipe.'],
      ['RÉPUTATION', 0, meilleure ? `Côté image, le hangar est surtout apprécié par ${{ cert: 'le CERT-Nord', clients: 'les PME clientes', presse: 'la presse tech', recherche: 'les laboratoires universitaires', spatial: 'l\'Agence orbitale', hackers: 'la communauté des hackers éthiques', ville: 'la mairie de Cyber City' }[meilleure[0]]}, avec ${meilleure[1]} points.` : 'Le hangar commence à se faire un nom.'],
      ['MÉTÉO DU HANGAR', 1, ph ? `${ph[2]} sur le campus, ${ph[3].toLowerCase()} Bonne soirée, et restez prudents en ligne.` : 'Ciel dégagé sur le campus. Bonne soirée, et restez prudents en ligne.'],
    ];
    return S;
  }
  H.view('hnn', {
    title: 'Hangar News Network', icon: 'hnn', sub: 'La chaîne d\'info interne', zone: 'Identité',
    render(v) {
      const ok = garde(v, 'hnn'); let S = bulletin(), i = -1, voix = lire('h51-hnn', { voix: true }).voix !== false, tm = null, bouche = null;
      v.innerHTML = tete('hnn', '📺 Hangar News Network', 'HNN, la chaîne d\'information continue du hangar. Ses deux présentateurs virtuels lisent l\'actualité du lieu, construite à partir de ce qui se passe vraiment : tes succès, les événements en cours, la bourse, la réputation, la guerre des départements, la météo du campus.') +
        `<div class="hn-studio"><div class="hn-fond"><div class="hn-logo">HNN<small>EN DIRECT</small></div><div class="hn-ecran" id="hn-e">📡</div></div><div class="hn-plateau">${PRES.map((p, k) => presentateur(p, k)).join('')}<div class="hn-desk">HANGAR NEWS NETWORK</div></div><div class="hn-bandeau"><b id="hn-r">HNN</b><span id="hn-t">Appuie sur « Lancer le journal »</span></div><div class="hn-ticker"><div id="hn-k">${S.map(s => s[2]).join('  ·  ')}</div></div></div>
        <div class="row" style="gap:8px;flex-wrap:wrap;margin:10px 0"><button class="btn primary" id="hn-go">▶ Lancer le journal</button><button class="btn" id="hn-new">↻ Nouvelle édition</button><label style="display:inline-flex;gap:6px;align-items:center;cursor:pointer"><input type="checkbox" style="width:auto;margin:0;flex:none" id="hn-v" ${voix ? 'checked' : ''}> 🗣️ Voix des présentateurs</label></div>
        <div class="card"><h3>🗞️ Sommaire</h3><ol class="hn-som" id="hn-s"></ol></div>`;
      const som = () => { H.$('#hn-s', v).innerHTML = S.map((s, k) => `<li class="${k === i ? 'on' : ''}"><b>${s[0]}</b> · ${H.esc(s[2])}</li>`).join(''); }; som();
      const parle = (k, on) => { H.$$('.hn-p', v).forEach(p => p.classList.toggle('parle', on && +p.dataset.k === k)); };
      const stop = () => { clearTimeout(tm); clearInterval(bouche); try { speechSynthesis.cancel(); } catch {} parle(-1, false); };
      const suivant = () => {
        if (!ok()) return stop(); i++; if (i >= S.length) { stop(); i = -1; H.$('#hn-t', v).textContent = 'Fin du journal. Merci de nous avoir suivis.'; som(); earn('telespectateur'); return; }
        const [r, k, txt] = S[i]; H.$('#hn-r', v).textContent = r; H.$('#hn-t', v).textContent = txt; H.$('#hn-e', v).textContent = { 'TITRES': '📰', 'DERNIÈRE MINUTE': '🚨', 'ÉCONOMIE': '📈', 'SPORT': '⚔️', 'RÉPUTATION': '🏅', 'MÉTÉO DU HANGAR': '🌤️' }[r]; som(); parle(k, true);
        const dur = Math.max(5000, txt.length * 62);
        try { if (voix && window.speechSynthesis) { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(txt); u.lang = 'fr-FR'; u.rate = 1.02; u.pitch = k ? .85 : 1.15; const vs = speechSynthesis.getVoices().filter(x => /^fr/i.test(x.lang)); if (vs.length) u.voice = vs[k % vs.length]; u.onend = () => { tm = setTimeout(suivant, 600); }; speechSynthesis.speak(u); tm = setTimeout(suivant, dur + 4000); return; } } catch {}
        tm = setTimeout(suivant, dur);
      };
      H.$('#hn-go', v).onclick = () => { stop(); i = -1; bouche = setInterval(() => H.$$('.hn-p.parle .hn-bouche', v).forEach(b => b.setAttribute('ry', (1 + Math.random() * 5).toFixed(1))), 110); suivant(); };
      H.$('#hn-new', v).onclick = () => { stop(); S = bulletin(); i = -1; som(); H.$('#hn-k', v).textContent = S.map(s => s[2]).join('  ·  '); H.$('#hn-t', v).textContent = 'Nouvelle édition prête.'; };
      H.$('#hn-v', v).onchange = e => { voix = e.target.checked; ecrire('h51-hnn', { voix }); };
      const t = setInterval(() => { if (!ok()) { clearInterval(t); stop(); } }, 1000);
    },
  });

  /* ======================= 58. VISITOR PASSPORT ======================= */
  const AVATARS0 = ['🧑‍💻', '👩‍💻', '🕵️', '🦊', '🐱', '🤖', '👽', '🦉', '🐺', '🐧'];
  const VISAS = [['omega', 'Ω', 'Chambre Omega', f => f.omega], ['s13', '🚧', 'Secteur 13', f => f.secteur13], ['bunker', '🛡️', 'Bunker Alpha', f => f.bunker], ['orbite', '🚀', 'Orbite (Spaceport 51)', f => f.lance], ['abysses', '🌊', 'Abysses', f => f.ocean >= 5], ['final', '⭐', 'Final Protocol', f => f.final]];
  // tampons : la première visite de chaque aile (zone) est notée au passage
  addEventListener('hashchange', () => { const id = location.hash.slice(1), z = H.views[id]?.zone; if (!z) return; const s = J('h51-passeport'); s.zones = s.zones || {}; s.vues = s.vues || {}; if (!s.zones[z] || !s.vues[id]) { s.zones[z] = s.zones[z] || Date.now(); s.vues[id] = 1; ecrire('h51-passeport', s); } });
  H.view('passeport', {
    title: 'Visitor Passport', icon: 'passeport', sub: 'Ton passeport et tes explorations', zone: 'Identité',
    render(v) {
      let page = 0;
      const draw = () => {
        const s = J('h51-passeport'), f = F(), pseudo = (() => { try { return localStorage.getItem('h51-pseudo') || ''; } catch { return ''; } })(), ev = H.journal?.data?.events || [], debut = ev.length ? ev[ev.length - 1].t : Date.now();
        const grade = H.equipe?.grade?.()?.nom || 'Stagiaire', num = 'H51-' + (hash(pseudo + debut) % 900000 + 100000), zones = Object.entries(s.zones || {}).sort((a, b) => a[1] - b[1]);
        const visites = (H.journal?.data?.stats?.visited || []).map(id => H.views[id]?.zone || H.rooms?.[id]?.zone).filter(Boolean); [...new Set(visites)].forEach(z => { if (!zones.some(x => x[0] === z)) zones.push([z, 0]); });
        const pages = [
          `<div class="pp-id"><div class="pp-photo">${s.avatar || '🧑‍💻'}</div><div><small>RÉPUBLIQUE DU HANGAR 51 · PASSEPORT D'EXPLORATEUR</small><table><tr><td>Nom</td><td><input id="pp-n" maxlength="22" value="${H.esc(pseudo)}" placeholder="Ton pseudo"></td></tr><tr><td>N°</td><td><b>${num}</b></td></tr><tr><td>Grade</td><td>${H.esc(grade)}</td></tr><tr><td>Délivré le</td><td>${dateFr(debut)}</td></tr><tr><td>Salles visitées</td><td>${f.visites}</td></tr><tr><td>Succès</td><td>${f.badges}</td></tr></table><div class="pp-av">${[...AVATARS0, ...(H.boutique?.avatars?.() || [])].map(a => `<button data-av="${a}" class="${(s.avatar || '🧑‍💻') === a ? 'on' : ''}">${a}</button>`).join('')}</div></div></div><div class="pp-mrz">P&lt;H51${(pseudo || 'EXPLORATEUR').toUpperCase().replace(/[^A-Z0-9]/g, '').padEnd(18, '<').slice(0, 18)}&lt;&lt;${num.replace('-', '')}&lt;&lt;&lt;&lt;</div>`,
          `<h3>🛂 Tampons d'entrée (${zones.length})</h3><div class="pp-tampons">${zones.map(([z, t], i) => `<div class="pp-tampon" style="--r:${(hash(z) % 30) - 15}deg;--c:hsl(${hash(z) % 360},55%,40%)"><b>${H.esc(z)}</b><small>${t ? new Date(t).toLocaleDateString('fr-FR') : 'avant le passeport'}</small><i>H51</i></div>`).join('') || '<p class="hint">Aucun tampon : va explorer !</p>'}</div>`,
          `<h3>🛃 Visas spéciaux</h3><div class="pp-visas">${VISAS.map(([k, e, n, c]) => `<div class="pp-visa ${c(f) ? 'ok' : ''}"><span>${c(f) ? e : '🔒'}</span><b>${n}</b><small>${c(f) ? 'VISA ACCORDÉ' : 'accès non autorisé'}</small></div>`).join('')}</div>`,
          `<h3>🧭 Carnet de route</h3><ul class="cm-fil">${ev.filter(e => e.type === 'visite' || e.type === 'badge').slice(0, 14).map(e => `<li><small>${H.esc(e.at || '')}</small> ${H.esc(e.text)}</li>`).join('') || '<li class="hint">Vide pour l\'instant.</li>'}</ul>`,
        ];
        if (zones.length >= 10) earn('passeport-tamponne'); if (VISAS.every(x => x[3](f))) earn('tous-les-visas');
        v.innerHTML = tete('passeport', '🛂 Visitor Passport', 'Ton passeport numérique d\'explorateur du hangar : ta photo, ton numéro, un tampon pour chaque aile visitée, des visas pour les zones les plus secrètes, et le carnet de route de tes explorations.') +
          `<div class="pp-livre"><div class="pp-page" key="${page}">${pages[page]}<div class="pp-num">${page + 1} / ${pages.length}</div></div></div><div class="row" style="gap:6px;justify-content:center;margin:10px 0"><button class="btn" id="pp-p" ${page ? '' : 'disabled'}>◀</button>${['Identité', 'Tampons', 'Visas', 'Carnet'].map((t, k) => `<button class="btn ${k === page ? 'primary' : ''}" data-pg="${k}">${t}</button>`).join('')}<button class="btn" id="pp-s" ${page < pages.length - 1 ? '' : 'disabled'}>▶</button><button class="btn" id="pp-i">🖨️ Imprimer</button></div>`;
        go(v);
        const n = H.$('#pp-n', v); if (n) n.onchange = () => { try { localStorage.setItem('h51-pseudo', n.value.trim().slice(0, 22)); } catch {} draw(); };
        H.$$('[data-av]', v).forEach(b => b.onclick = () => { ecrire('h51-passeport', { ...J('h51-passeport'), avatar: b.dataset.av }); draw(); });
        H.$$('[data-pg]', v).forEach(b => b.onclick = () => { page = +b.dataset.pg; draw(); });
        H.$('#pp-p', v).onclick = () => { page--; draw(); }; H.$('#pp-s', v).onclick = () => { page++; draw(); }; H.$('#pp-i', v).onclick = () => print();
      };
      draw();
    },
  });

  /* ======================= 59. SECRET ACHIEVEMENT SYSTEM ======================= */
  const SECRETS = [['konami', '🎮', 'Code légendaire', '↑ ↑ ↓ ↓ … un vieux code de manette.'], ['nuit3h', '🌙', 'Insomniaque', 'Certaines salles ne se visitent qu\'à l\'heure où tout le monde dort.'], ['atlas10', '🤖', 'Ça chatouille', 'Atlas n\'aime pas qu\'on l\'embête trop vite.'], ['cherche51', '🔍', 'Le nombre', 'Cherche ce qui donne son nom au hangar.'], ['marathon', '⏳', 'Marathonien', 'Reste longtemps. Très longtemps.'], ['boucle', '🔁', 'Tu tournes en rond', 'Revenir encore et encore au même endroit…'], ['chaos', '🌪️', 'Chaos total', 'Deux crises en même temps, ça te dit ?'], ['miniature', '🔬', 'Hangar de poche', 'Rends le hangar vraiment tout petit.'], ['treize', '1️⃣3️⃣', 'Treize à la douzaine', 'Treize salles différentes en treize minutes.'], ['sansfaute', '🎯', 'Premier jet', 'Une enquête bouclée du premier coup.'], ['silence', '🤫', 'Le calme du hall', 'Ne touche à rien dans le hall pendant trois minutes.'], ['minuit', '🕛', 'Minuit pile', 'Être dans le hangar quand la date change.']];
  const trouves = () => J('h51-succes-secrets');
  function trouver(id) { const s = trouves(); if (s[id]) return; s[id] = Date.now(); ecrire('h51-succes-secrets', s); const S = SECRETS.find(x => x[0] === id); K$.gagner('sec-' + id, 5); log(`Succès secret découvert : ${S[1]} ${S[2]}`); H.toast?.(`🗝️ <b>Succès secret découvert</b> : ${S[1]} ${S[2]} · <a href="#succes-secrets">voir</a>`); if (Object.keys(s).length >= 5) earn('chasseur-succes-secrets'); if (Object.keys(s).length >= SECRETS.length) earn('tous-les-secrets'); }
  H.secrets = { trouver };
  { const K = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a']; let p = 0; addEventListener('keydown', e => { p = e.key === K[p] || e.key.toLowerCase() === K[p] ? p + 1 : (e.key === K[0] ? 1 : 0); if (p === K.length) { p = 0; trouver('konami'); } }); }
  { let clics = []; document.addEventListener('click', e => { if (!e.target.closest?.('.atlas-avatar, #atlas-toggle')) return; const n = Date.now(); clics = [...clics.filter(t => n - t < 5000), n]; if (clics.length >= 10) { clics = []; trouver('atlas10'); } }, true); }
  document.addEventListener('input', e => { if (e.target?.value?.trim?.() === '51' && e.target.type !== 'number') trouver('cherche51'); }, true);
  { let ids = [], dernier = 0; addEventListener('hashchange', () => { const id = location.hash.slice(1), n = Date.now(), h = new Date().getHours(); if (h === 3) trouver('nuit3h'); ids = [...ids.filter(x => n - x[1] < 13 * 60000), [id, n]]; if (new Set(ids.map(x => x[0])).size >= 13) trouver('treize'); const b = JSON.parse(sessionStorage.getItem('h51-boucle') || '{}'); b[id] = (b[id] || 0) + 1; sessionStorage.setItem('h51-boucle', JSON.stringify(b)); if (b[id] >= 6 && id !== 'hall') trouver('boucle'); dernier = n; }); }
  { const t0 = Date.now(); let calme = Date.now(), jour = new Date().getDate(); ['pointermove', 'keydown', 'click', 'scroll'].forEach(e => addEventListener(e, () => { calme = Date.now(); }, { passive: true }));
    setInterval(() => { const n = Date.now(); if (n - t0 > 30 * 60000) trouver('marathon'); if (H.current === 'hall' && n - calme > 180000) trouver('silence'); if (innerWidth <= 340) trouver('miniature'); const ev = H.evtSpeciaux?.etat?.(); if (ev?.red?.actif && ev?.black?.actif) trouver('chaos'); if (new Date().getDate() !== jour) { jour = new Date().getDate(); trouver('minuit'); } const d = J('h51-detective'); if (Object.entries(d.essais || {}).some(([k, x]) => x === 1 && d.resolu?.[k])) trouver('sansfaute'); }, 5000); }
  H.view('succes-secrets', {
    title: 'Secret Achievement System', icon: 'succes-secrets', sub: 'Des succès invisibles à découvrir', zone: 'Identité',
    render(v) {
      const s = trouves(), n = Object.keys(s).length;
      v.innerHTML = tete('succes-secrets', '🗝️ Succès secrets', 'Ces succès-là n\'apparaissent dans aucune liste. Ils se déclenchent quand tu fais quelque chose d\'inhabituel, quelque part dans le hangar. Ici, seulement des indices… à toi de deviner.') +
        `<div class="ss-compteur"><b>${n}</b> / ${SECRETS.length} secrets découverts<div class="meter"><i style="width:${n / SECRETS.length * 100}%;background:${C}"></i></div></div>
        <div class="ss-grille">${SECRETS.map(([id, e, nom, indice]) => s[id] ? `<div class="ss-c ok"><span>${e}</span><b>${nom}</b><small>découvert le ${new Date(s[id]).toLocaleDateString('fr-FR')}</small><p>${indice}</p></div>` : `<div class="ss-c"><span>❓</span><b>???</b><p>${indice}</p></div>`).join('')}</div>
        <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px"><button class="btn" data-go="grades-secrets">🎖️ Grades secrets</button><button class="btn" data-go="trophees">🏆 Salle des trophées</button></div>`;
      go(v);
    },
  });

  /* ======================= 60. LIVING HANGAR ======================= */
  const DECISIONS = [
    ['portes-ouvertes', '🎪', 'Organiser des portes ouvertes ?', ['Oui : on ouvre le hangar au public un samedi', 'Non : on reste discrets'], ['Le hall se pare de guirlandes, la presse et les clients apprécient. Plus de monde, donc plus de vigilance à l\'accueil.', 'Rien ne change à l\'extérieur. La sécurité reste stricte.'], [['presse', 30], ['clients', 20]], [['cert', 10]]],
    ['budget', '💶', 'Priorité du budget de l\'année ?', ['La sécurité : renforcer les labos et le SOC', 'Le confort : rénover le Foyer et les espaces de vie'], ['Les salles de sécurité affichent « renforcé ». Le calcul monte à la bourse.', 'Le Foyer et les espaces de vie sont rénovés : le personnel est ravi.'], [['cert', 25]], [['clients', 10]]],
    ['vert', '🌱', 'Lancer le plan « hangar vert » ?', ['Oui : panneaux, plantes, sobriété', 'Non, pas cette année'], ['Des plantes apparaissent partout, l\'énergie devient moins chère à la bourse.', 'Le plan est reporté.'], [['recherche', 15], ['ville', 15]], []],
    ['atlas', '🤖', 'Donner plus d\'autonomie à Atlas ?', ['Oui : il agit seul sur les petites tâches', 'Non : toute action reste validée par un humain'], ['Atlas gagne en vitesse… mais une IA qui agit seule a besoin de garde-fous solides.', 'Plus lent, mais chaque action d\'Atlas reste comprise et validée par quelqu\'un.'], [['recherche', 10]], [['cert', 20], ['hackers', 10]]],
    ['nuit', '🌙', 'Renforcer la garde de nuit ?', ['Oui : deux analystes au SOC chaque nuit', 'Non : une astreinte à distance suffit'], ['Le SOC reste allumé toute la nuit, et les incidents nocturnes sont vus plus vite.', 'Les nuits sont calmes… tant que rien n\'arrive.'], [['cert', 15]], [['clients', 5]]],
  ];
  const ZONES_SECU = /sécurité|soc|labo|événements|cyber/i, ZONES_VIE = /vie|confort|foyer|quai/i;
  const politiques = () => J('h51-politiques');
  function appliquerPol() {
    const p = politiques(), r = document.documentElement;
    r.classList.toggle('h51-pol-festif', p['portes-ouvertes'] === 'A'); r.classList.toggle('h51-pol-vert', p.vert === 'A');
    const id = location.hash.slice(1), v = document.getElementById('view'), head = v?.querySelector('.room-head'); if (!head || head.querySelector('.lv-ruban')) return;
    const z = (document.getElementById('crumbs')?.textContent || '') + ' ' + (H.views[id]?.zone || '') + ' ' + (H.views[id]?.title || H.rooms?.[id]?.name || ''), ev = H.centreEvenements?.EVS?.filter(e => H.centreEvenements.etat(e) === 'actif').map(e => e[0]) || [];
    const etats = [];
    if (ev.includes('blackout')) etats.push(['🔦', 'Sur groupe électrogène', 'noir']); if (ev.includes('code-red')) etats.push(['🚨', 'Code Red en cours', 'rouge']); if (ev.includes('sector-lockdown') && /labo/i.test(z)) etats.push(['🔒', 'Secteur verrouillé', 'rouge']);
    if (p.budget === 'A' && ZONES_SECU.test(z)) etats.push(['🛡️', 'Sécurité renforcée', 'bleu']); if (p.budget === 'B' && ZONES_VIE.test(z)) etats.push(['✨', 'Récemment rénové', 'or']); if (p.vert === 'A') etats.push(['🌱', 'Hangar vert', 'vert']); if (p['portes-ouvertes'] === 'A') etats.push(['🎪', 'Portes ouvertes', 'or']); if (p.nuit === 'A' && /soc/i.test(z)) etats.push(['🌙', 'Garde de nuit renforcée', 'bleu']); if (p.atlas === 'B' && /atlas/i.test(z)) etats.push(['✋', 'Actions validées par un humain', 'bleu']);
    if (etats.length) head.insertAdjacentHTML('beforeend', `<div class="lv-ruban">${etats.map(([e, t, c]) => `<span class="${c}">${e} ${t}</span>`).join('')}</div>`);
  }
  addEventListener('hashchange', () => setTimeout(appliquerPol, 500)); setTimeout(appliquerPol, 1500);
  H.view('living-hangar', {
    title: 'Living Hangar', icon: 'living-hangar', sub: 'Les installations changent selon tes décisions', zone: 'Identité',
    render(v) {
      const draw = msg => {
        const p = politiques(), jour = new Date().toISOString().slice(0, 10), restantes = DECISIONS.filter(d => !p[d[0]]), D = restantes.length ? restantes[hash(jour) % restantes.length] : null, dejaJ = p._jour === jour;
        const ev = H.centreEvenements?.EVS?.filter(e => H.centreEvenements.etat(e) === 'actif') || [], f = F(), ch = Object.keys(f.chantiers || {}).length;
        v.innerHTML = tete('living-hangar', '🌿 Living Hangar', 'Le hangar n\'est pas figé : il change avec tes décisions et avec ce qui lui arrive. Chaque jour, le conseil du hangar te soumet une décision. Ses effets se voient partout : bandeaux dans les salles, guirlandes, plantes, réputation, cours de la bourse. Les crises et les chantiers laissent aussi leur marque.') + bulle(msg) +
          `<div class="grid2"><div class="card lv-conseil"><h3>🏛️ Le conseil du hangar</h3>${D && !dejaJ ? `<div class="lv-dec"><span>${D[1]}</span><h4>${D[2]}</h4>${D[3].map((t, k) => `<button class="btn ${k ? '' : 'primary'} sf-ch" data-d="${k ? 'B' : 'A'}">${t}</button>`).join('')}</div>` : D ? '<p>✔ Décision du jour prise. Revenez demain pour la suivante.</p>' : '<p>Toutes les grandes décisions ont été prises. Tu peux les revoir ci-dessous.</p>'}</div>
            <div class="card"><h3>📊 État des installations</h3><ul class="lv-etat"><li>${ev.length ? `🔴 ${ev.length} événement(s) en cours : ${ev.map(e => e[2]).join(', ')}` : '🟢 Aucune crise en cours'}</li><li>🏗️ ${ch} chantier(s) terminé(s) · stade « ${H.evolution?.STADES?.[H.evolution.stade()]?.[2] || '—'} »</li><li>🕰️ ${H.cycle?.phase?.()[2] || ''}</li><li>${p['portes-ouvertes'] === 'A' ? '🎪 Hangar ouvert au public' : '🔒 Hangar fermé au public'}</li><li>${p.vert === 'A' ? '🌱 Plan vert actif' : '🏭 Pas de plan vert'}</li></ul><button class="btn" data-go="evolution">🏗️ Voir le bâtiment</button></div></div>
          <div class="card"><h3>📜 Décisions prises</h3>${DECISIONS.filter(d => p[d[0]]).map(d => `<div class="lv-h"><span>${d[1]}</span><div><b>${d[2]}</b><p>${d[3][p[d[0]] === 'A' ? 0 : 1]}</p><small>${d[4][p[d[0]] === 'A' ? 0 : 1]}</small></div><button class="btn" data-rev="${d[0]}" title="Revenir sur cette décision">↺</button></div>`).join('') || '<p class="hint">Aucune décision pour l\'instant.</p>'}</div>`;
        go(v);
        H.$$('[data-d]', v).forEach(b => b.onclick = () => { const p2 = politiques(), c = b.dataset.d; p2[D[0]] = c; p2._jour = jour; ecrire('h51-politiques', p2); (c === 'A' ? D[5] : D[6]).forEach(([o, n]) => H.reputation?.bonus?.(o, n)); K$.gagner('dec-' + D[0], 4); log(`Conseil du hangar : ${D[2]} → ${D[3][c === 'A' ? 0 : 1]}`); earn('conseiller'); if (DECISIONS.every(d => p2[d[0]])) earn('grand-conseil'); document.querySelectorAll('.lv-ruban').forEach(x => x.remove()); appliquerPol(); draw(['ok', `✔ ${D[4][c === 'A' ? 0 : 1]}`]); });
        H.$$('[data-rev]', v).forEach(b => b.onclick = () => { if (!confirm('Revenir sur cette décision ? Elle pourra être proposée à nouveau par le conseil.')) return; const p2 = politiques(); delete p2[b.dataset.rev]; delete p2._jour; ecrire('h51-politiques', p2); document.querySelectorAll('.lv-ruban').forEach(x => x.remove()); appliquerPol(); draw(); });
      };
      draw();
    },
  });
})();
