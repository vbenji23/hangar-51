// La boutique du hangar : l'argent gagné en travaillant s'échange contre des décorations, des améliorations
// qui font gagner plus, et des caisses mystère pleines de figurines à collectionner. Tenue par Gégé.
(() => {
  const KEY = 'h51-boutique';
  const VIDE = () => ({ achats: {}, depense: 0, amelio: {}, figurines: {}, remb: 0, interets: 0, interetJour: '', histo: [] });
  const load = () => { try { return { ...VIDE(), ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return VIDE(); } };
  const save = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };
  const lire = k => { try { return JSON.parse(localStorage.getItem(k) || '{}'); } catch { return {}; } };
  const jour = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  const hash = t => [...t].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);

  // compteurs du hangar sur lesquels les améliorations donnent un bonus
  const COMPTEURS = {
    colis: () => ((lire('h51-quai').stats || {}).livres || 0),
    caisse: () => (lire('h51-reparation').caisse || 0),
    intrus: () => (lire('h51-securite').arrets || 0),
    pannes: () => (H.journal?.data?.stats?.pannes || 0),
  };

  // ---- catalogue ----
  // décorations : [id, emoji, nom, description, prix, rayon]
  const DECOR = [
    ['plantes', '🪴', 'Plantes vertes', 'Des plantes en pot dans les coins du hall.', 40, 'int'],
    ['poster', '🖼️', 'Posters rétro', 'Des affiches d\'informatique vintage dans l\'open space.', 30, 'int'],
    ['tapis', '🟥', 'Tapis rouge', 'Un tapis rouge devant le Quartier général.', 50, 'int'],
    ['aquarium', '🐠', 'Aquarium', 'Un aquarium avec des poissons dans l\'open space.', 90, 'int'],
    ['chat', '🐈', 'Adopter le chat du hangar', 'Le chat noir ne vient plus seulement la nuit : il se promène dans le hall toute la journée.', 120, 'int'],
    ['guirlandes', '✨', 'Guirlandes lumineuses', 'Des guirlandes qui clignotent au-dessus de chaque zone du hall.', 70, 'int'],
    ['robot', '🤖', 'Robot aspirateur', 'Un petit robot qui nettoie les allées du hangar en bipant.', 110, 'int'],
    ['disco', '🪩', 'Boule à facettes', 'Une boule à facettes au plafond de la cafétéria… et du hall.', 150, 'int'],
    ['horloge', '🕰️', 'Grande horloge', 'Une horloge de gare au mur du hall, à l\'heure exacte.', 65, 'int'],
    ['distributeur', '🥤', 'Distributeur de boissons', 'Un distributeur dans le hall. Clique dessus pour te servir une boisson.', 85, 'int'],
    ['camion', '🔥', 'Camion décoré', 'Des flammes peintes sur le camion H51 Logistique.', 60, 'ext'],
    ['neon', '💡', 'Enseigne néon', 'Une enseigne « OPEN 24/7 » rose et bleue sur la façade, qui s\'allume le soir.', 80, 'ext'],
    ['drapeau', '🚩', 'Drapeau H51', 'Un drapeau rouge « 51 » qui flotte au sommet du toit du hangar.', 55, 'ext'],
    ['projecteurs', '🔦', 'Projecteurs de nuit', 'Deux grands faisceaux qui balaient le ciel au-dessus du hangar une fois la nuit tombée.', 130, 'ext'],
    ['neige', '❄️', 'Canon à neige', 'Il neige en permanence devant le hangar, même en plein été.', 95, 'ext'],
    ['feux', '🎆', 'Feu d\'artifice', 'Un bouton pour tirer un feu d\'artifice au-dessus du hangar quand tu veux.', 100, 'ext'],
  ];
  // améliorations : [id, emoji, nom, description, prix, compteur, bonus par unité]
  const AMELIO = [
    ['chariot', '🛒', 'Chariot élévateur', '+1 € de plus pour chaque colis livré à partir de maintenant.', 150, 'colis', 1],
    ['caisse-pro', '🧾', 'Caisse enregistreuse pro', '+20 % sur toutes les factures de l\'atelier réparation à partir de maintenant.', 180, 'caisse', .2],
    ['outillage', '🧰', 'Outillage de pro', '+5 € de plus pour chaque panne réparée au sous-sol à partir de maintenant.', 160, 'pannes', 5],
    ['radar', '📡', 'Radar de sécurité', '+10 € de plus pour chaque intrus arrêté à partir de maintenant.', 200, 'intrus', 10],
    ['tirelire', '🐷', 'Tirelire', 'Une fois par jour, elle te verse 3 % de ton solde en intérêts (entre 2 et 25 €).', 120, null, 0],
  ];
  // figurines des caisses mystère : [id, emoji, nom, rareté]
  const FIGS = [
    ['souris', '🖱️', 'Souris d\'ordinateur', 'commune'], ['clavier', '⌨️', 'Clavier mécanique', 'commune'], ['disquette', '💾', 'Disquette 3½', 'commune'],
    ['rj45', '🔌', 'Câble RJ45', 'commune'], ['bipeur', '📟', 'Bipeur des années 90', 'commune'], ['aimant', '🧲', 'Aimant de disque dur', 'commune'],
    ['robotquai', '🤖', 'Robot du quai', 'rare'], ['chatnoir', '🐈‍⬛', 'Chat noir du hangar', 'rare'], ['satellite', '🛰️', 'Satellite espion', 'rare'], ['canard', '🦆', 'Canard du débogage', 'rare'],
    ['soucoupe', '🛸', 'Soucoupe du Hangar 51', 'legendaire'], ['atlas', '👑', 'Atlas en or', 'legendaire'],
  ];
  const RARE = { commune: ['Commune', '#9aa5b1', 6], rare: ['Rare', '#56ccf2', 2.5], legendaire: ['Légendaire', '#f2c230', .7] };
  const PRIX_CAISSE = 25, DOUBLE = 10;

  // ---- argent ----
  function gains() {
    const s = load(), quai = lire('h51-quai'), sec = lire('h51-securite'), q = lire('h51-quetes'), j = H.journal?.data?.stats || {};
    const l = [
      ['🔧 Atelier réparation', COMPTEURS.caisse()],
      ['📦 Colis livrés (2 € pièce)', ((quai.stats || {}).livres || 0) * 2],
      ['🛡️ Colis piégés repérés (5 €)', ((quai.stats || {}).signales || 0) * 5],
      ['⚡ Pannes réparées (10 €)', (j.pannes || 0) * 10],
      ['🚨 Intrus arrêtés (20 €)', (sec.arrets || 0) * 20],
      ['🎯 Quêtes accomplies (15 €)', Object.keys(q.faites || {}).length * 15],
      ['🎄 Calendrier et cadeaux du jour', H.surprises?.bonus() || 0],
      ['🕹️ Records d\'arcade (1 € le point)', H.surprises?.arcade() || 0],
      ['⚡ Bonnes réactions aux événements (15 €)', H.evenements?.bonus() || 0],
      ['📜 Capsules du pneumatique (10 €)', H.pneumatique?.bonus() || 0],
      ['🧑‍🔧 Traversées des conduits (15 €)', H.conduits?.gains() || 0],
      ['🌱 Récoltes de la serre', H.serre?.gains() || 0],
      ['🧠 Borne quiz (10 € la bonne réponse)', H.quiz?.gains() || 0],
      ['🔌 Baie de brassage', H.brassage?.gains() || 0],
      ['🚁 Drones attrapés (5 €)', H.drone?.gains() || 0],
      ['🔤 Mots du jour trouvés (20 €)', H.motdujour?.gains() || 0],
      ['♻️ Tri DEEE (2 € par bon tri)', H.recyclage?.gains() || 0],
      ['✉️ Lettres ouvertes (5 €)', H.courrier?.gains() || 0],
      ['🕶️ Défis du sous-sol secret (50 €)', H.secret?.gains() || 0],
      ['🦈 Enquêtes du labo PCAP (10 €)', H.pcaplab?.gains() || 0],
      ['🔬 Labo DFIR (15 € la conclusion)', H.dfir?.gains() || 0],
      ['☁️ Cloud Attack & Defense', H.cloudlab?.gains() || 0],
      ['🏛️ Labo Active Directory', H.adlab?.gains() || 0],
      ['🔐 Bunker (plan de crise)', H.bunker?.gains() || 0],
      ['💠 Cœur informatique stabilisé (10 €)', H.coeur?.gains() || 0],
      ['🕸️ Laboratoire abandonné', H.abandonne?.gains() || 0],
      ['🔧 Primes de maintenance', H.maintenance?.gains() || 0],
      ['💼 Cabinet pro (CVSS, conformité)', H.pro?.gains() || 0],
      ['🍂 Missions de saison', H.saisons?.gains() || 0],
      ['📶 Incidents réseau maîtrisés', H.reseau?.gains() || 0],
      ['🖥️ Missions H51 OS', H.h51os?.gains?.() || 0],
      ['🛰️ Installations spéciales', H.installations?.gains() || 0],
      ['🏡 Vie quotidienne (courrier, mini-jeux)', H.vie?.gains() || 0],
      ['🏆 Progression (défis, passe, expert)', H.progression?.gains() || 0],
      ['🌀 Multivers cyber', H.monde?.gains() || 0],
      ['🏭 Bâtiments techniques', H.techniques?.gains() || 0],
      ['🔬 Installations scientifiques', H.sciences?.gains() || 0],
      ['🛡️ Installations de sécurité', H.securiteSite?.gains() || 0],
      ['🖥️ Informatique avancée', H.infoAvancee?.gains() || 0],
      ['🧬 Nouveaux laboratoires', H.labos2?.gains() || 0],
      ['🕹️ Salle de jeux cyber', H.jeux?.gains() || 0],
      ['🗺️ Exploration', H.exploration?.gains() || 0],
      ['📡 Communication', H.comms?.gains() || 0],
      ['🎓 Formation', H.formation?.gains() || 0],
      ['📦 Logistique', H.logistique?.gains() || 0],
      ['🕯️ Installations secrètes', H.mysteres?.gains() || 0],
      ['🛋️ Vie et confort', H.confort?.gains() || 0],
      ['🚀 Futuristes', H.futur?.gains() || 0],
      ['✈️ Aérospatial', H.aero?.gains() || 0],
      ['🎖️ Stratégie', H.strat?.gains() || 0],
      ['🌌 Méga-installations', H.mega?.gains() || 0],
      ['◉ Atlas, nouvelles capacités', H.atlas2?.gains() || 0],
      ['🥽 Installations immersives', H.immersion?.gains() || 0],
      ['🧪 Nouveaux labos cyber', H.labos3?.gains() || 0],
      ['Ω Zone classifiée', H.classifie?.gains() || 0],
      ['📔 Légende du hangar', H.legende?.gains() || 0],
      ['🌐 Hangar vivant', H.vivant?.gains() || 0],
      ['🌍 Territoires étendus', H.territoires?.gains() || 0],
      ['🕵️ Enquêtes et simulations', H.enquetes?.gains() || 0],
      ['🚨 Événements spéciaux', H.evtSpeciaux?.gains() || 0],
      ['⭐ Événements 45 à 50', H.evenements2?.gains() || 0],
      ['🎖️ Commandement des opérations', (H.commander51?.gains() || 0) + (H.commander51b?.gains() || 0)],
      ['🔮 Technologies avancées', (H.avtech?.gains() || 0) + (H.avtech2?.gains() || 0) + (H.avtech3?.gains() || 0)],
      ['🗄️ Départements spéciaux', (H.dpx?.gains() || 0) + (H.dpx2?.gains() || 0) + (H.dpx3?.gains() || 0) + (H.dpx4?.gains() || 0)],
      ['🔦 Grandes enquêtes', (H.genq?.gains() || 0) + (H.genq2?.gains() || 0)],
      ['🪪 Identité du hangar', (H.identite?.gains() || 0) + (H.identite2?.gains() || 0)],
      ['⚡ Tableau électrique', H.electricite?.gains() || 0],
      ['🚨 Missions urgentes d\'Atlas (20 €)', H.atlasCerveau?.load().gains || 0],
      ['🎁 Prime de bienvenue', 50],
    ];
    AMELIO.forEach(([id, e, n, , , c, b]) => { if (c && id in s.amelio) l.push([`${e} Bonus ${n.toLowerCase()}`, Math.max(0, Math.round((COMPTEURS[c]() - s.amelio[id]) * b))]); });
    if (s.interets) l.push(['🐷 Intérêts de la tirelire', s.interets]);
    if (s.remb) l.push(['♻️ Reventes et figurines en double', s.remb]);
    return { lignes: l, total: l.reduce((a, [, v]) => a + v, 0) };
  }
  const solde = () => gains().total - load().depense;
  const histo = (s, txt, m) => { s.histo.unshift([Date.now(), txt, m]); s.histo.length = Math.min(s.histo.length, 60); };

  // promo du jour : une décoration à −30 %, la même pour tout le monde ce jour-là
  const promo = () => DECOR[hash('promo' + jour()) % DECOR.length];
  const prix = a => (DECOR.includes(a) && promo() === a ? Math.round(a[4] * .7) : a[4]);

  const possede = id => { const a = load().achats[id]; return !!a && a !== 'off'; };
  function appliquer() {
    const r = document.documentElement;
    DECOR.forEach(([id]) => r.classList.toggle('deco-' + id, possede(id)));
    horloge();
  }

  // aiguilles de la grande horloge du hall
  function horloge() {
    const d = new Date(), m = d.getMinutes(), h = d.getHours() % 12 + m / 60;
    document.querySelectorAll('.horloge-deco').forEach(c => { c.style.setProperty('--h', h * 30 + 'deg'); c.style.setProperty('--m', m * 6 + 'deg'); c.style.setProperty('--s', d.getSeconds() * 6 + 'deg'); });
  }
  setInterval(horloge, 1000);

  const BOISSONS = ['☕ Un café bien serré. Parfait pour une nuit de garde.', '🧃 Un jus de pomme. Ça change du café.', '🥤 Un soda glacé. Le distributeur fait un bruit de réacteur.', '🍫 Un chocolat chaud. Le distributeur a même mis de la mousse.', '🫖 Un thé vert. Atlas approuve.', '💧 Une bouteille d\'eau. Sage décision.', '⚡ Une boisson énergisante. Tu entends les serveurs à travers les murs maintenant.', '🙃 Le distributeur a avalé ta pièce… puis te rend deux canettes. Jour de chance !'];
  function servir() {
    if (H.maintenance?.enPanne('distributeur')) { H.toast?.('🥤 Le distributeur est en panne : il avale ta pièce. <a href="#maintenance">Maintenance →</a>'); return; }
    const b = BOISSONS[Math.floor(Math.random() * BOISSONS.length)];
    H.toast?.(b); H.ambiance?.sound?.chime?.(); H.journal?.log('cafe', 'Distributeur du hall : ' + b.slice(3));
  }
  document.addEventListener('click', e => { if (e.target.closest?.('.distrib-deco')) servir(); });

  // ---- répliques de Gégé ----
  function gege(so, msg) {
    if (msg) return msg;
    const h = new Date().getHours(), p = promo(), s = load(), nFig = Object.keys(s.figurines).length;
    const l = [
      so < 30 ? 'Ton porte-monnaie sonne creux… Va livrer quelques colis au quai et reviens me voir !' : `${so} € en poche ? Je sens qu'on va faire affaire, toi et moi.`,
      possede(p[0]) ? `Aujourd'hui la promo c'est ${p[2].toLowerCase()}, mais t'en as déjà. T'as du goût.` : `Psst… promo du jour : ${p[1]} ${p[2].toLowerCase()} à −30 %. Ça part vite !`,
      nFig < FIGS.length ? `Tu as ${nFig} figurine${nFig > 1 ? 's' : ''} sur ${FIGS.length}. On dit qu'il y a une soucoupe en or quelque part dans les caisses…` : 'Collection de figurines complète ?! Même moi je l\'ai pas.',
      h < 9 ? 'Bonjour ! J\'ouvre à peine, le café n\'est pas encore passé.' : h >= 22 || h < 5 ? 'Je fais nocturne pour toi, mais pas de bruit : le chat dort.' : 'Bienvenue à la boutique du hangar. Tout est garanti… à peu près.',
    ];
    return l[Math.floor(Date.now() / 7000) % l.length];
  }

  // ---- caisse mystère ----
  function tirer() {
    const tot = FIGS.reduce((a, f) => a + RARE[f[3]][2], 0); let r = Math.random() * tot;
    for (const f of FIGS) { r -= RARE[f[3]][2]; if (r <= 0) return f; }
    return FIGS[0];
  }
  function ouvrirCaisse(apres) {
    if (solde() < PRIX_CAISSE) return apres(['faute', 'Il te faut 25 € pour une caisse mystère.']);
    const s = load(), f = tirer(), deja = !!s.figurines[f[0]];
    s.depense += PRIX_CAISSE; s.figurines[f[0]] = (s.figurines[f[0]] || 0) + 1; histo(s, '🎲 Caisse mystère', -PRIX_CAISSE);
    if (deja) { s.remb += DOUBLE; histo(s, `♻️ ${f[2]} en double revendue`, DOUBLE); }
    save(s);
    H.journal?.log('boutique', `Caisse mystère : ${f[1]} ${f[2]} (${RARE[f[3]][0].toLowerCase()})${deja ? ', en double' : ''}`);
    H.journal?.earn('mystere');
    if (f[3] === 'legendaire') H.journal?.earn('chanceux');
    if (FIGS.every(x => s.figurines[x[0]])) H.journal?.earn('vitrine-pleine');
    const v = document.createElement('div'); v.className = 'bq-voile';
    v.innerHTML = `<div class="bq-ouverture"><div class="bq-caisse">📦</div><p class="hint">La caisse tremble…</p></div>`;
    document.body.appendChild(v); H.ambiance?.sound?.tonnerre?.();
    setTimeout(() => {
      const [rn, rc] = RARE[f[3]];
      v.querySelector('.bq-ouverture').innerHTML = `<div class="bq-revele" style="--rc:${rc}"><div class="bq-rayons"></div><div class="bq-fig">${f[1]}</div><div class="stencil" style="color:${rc}">${rn}</div><h2>${H.esc(f[2])}</h2><p class="hint">${deja ? `Tu l'avais déjà : Gégé te la rachète ${DOUBLE} €.` : 'Nouvelle figurine pour ta vitrine !'}</p><button class="btn primary">Super !</button></div>`;
      H.ambiance?.sound?.chime?.(); if (f[3] === 'legendaire') H.boutique.feu();
      v.querySelector('button').onclick = () => { v.remove(); apres(['ok', `${f[1]} ${f[2]} ${deja ? 'en double, revendue 10 €.' : 'ajoutée à ta vitrine !'}`]); };
    }, 1500);
  }

  // ---- la vue ----
  let onglet = 'int', filtre = false;
  const ONGLETS = [['int', '🏠 Intérieur'], ['ext', '🌆 Extérieur'], ['amelio', '⚙️ Améliorations'], ['mystere', '🎲 Caisse mystère'], ['histo', '🧾 Historique']];
  const dateCourte = t => new Date(t).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });

  function carteDecor(a, s, so) {
    const [id, e, n, d] = a, p = prix(a), pr = promo() === a, eu = s.achats[id];
    if (filtre && !eu && so < p) return '';
    const bouton = eu ? (id === 'feux' ? '<button class="btn primary" data-feu>🎆 Tirer</button>' : `<label class="rp-switch"><input type="checkbox" data-on="${id}" ${eu === 'off' ? '' : 'checked'}> Affiché</label>`)
      : `<button class="btn ${so >= p ? 'primary' : ''}" data-acheter="${id}" ${so >= p ? '' : 'disabled'}>${so >= p ? 'Acheter' : `Il manque ${p - so} €`}</button>`;
    return `<div class="card bq-art ${eu ? 'achete' : ''} ${pr && !eu ? 'promo' : ''}">${pr && !eu ? '<span class="bq-etiquette">−30 % aujourd\'hui</span>' : ''}${eu ? '<span class="bq-etiquette ok">✓ À toi</span>' : ''}<div class="bq-e">${e}</div><h3>${n}</h3><p class="hint">${d}</p><div class="row" style="justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px"><b class="bq-prix">${pr && !eu ? `<s>${a[4]} €</s> ` : ''}${p} €</b>${bouton}</div>${eu ? `<button class="bq-revendre" data-revendre="${id}">Revendre ${Math.floor(a[4] / 2)} €</button>` : ''}</div>`;
  }
  function carteAmelio(a, s, so) {
    const [id, e, n, d, p, c, b] = a, eu = id in s.amelio;
    if (filtre && !eu && so < p) return '';
    let bas;
    if (!eu) bas = `<button class="btn ${so >= p ? 'primary' : ''}" data-amelio="${id}" ${so >= p ? '' : 'disabled'}>${so >= p ? 'Installer' : `Il manque ${p - so} €`}</button>`;
    else if (id === 'tirelire') bas = s.interetJour === jour() ? '<span class="hint">Intérêts déjà versés aujourd\'hui</span>' : '<button class="btn primary" data-interets>🐷 Toucher les intérêts</button>';
    else bas = `<span class="hint">Déjà rapporté : <b>${Math.max(0, Math.round((COMPTEURS[c]() - s.amelio[id]) * b))} €</b></span>`;
    return `<div class="card bq-art ${eu ? 'achete' : ''}">${eu ? '<span class="bq-etiquette ok">✓ Installé</span>' : ''}<div class="bq-e">${e}</div><h3>${n}</h3><p class="hint">${d}</p><div class="row" style="justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px"><b class="bq-prix">${p} €</b>${bas}</div></div>`;
  }

  H.view('boutique', {
    title: 'Boutique', icon: 'boutique', sub: 'Décorations, améliorations et caisses mystère', zone: 'Annexes',
    render(v) {
      const draw = (msg) => {
        const g = gains(), s = load(), so = g.total - s.depense;
        const nDec = DECOR.filter(a => s.achats[a[0]]).length, nFig = FIGS.filter(f => s.figurines[f[0]]).length;
        let corps = '';
        if (onglet === 'int' || onglet === 'ext') corps = `<div class="bq-grille">${DECOR.filter(a => a[5] === onglet).map(a => carteDecor(a, s, so)).join('') || '<p class="hint">Rien d\'abordable dans ce rayon pour l\'instant.</p>'}</div>`;
        else if (onglet === 'amelio') corps = `<p class="hint">Les améliorations ne décorent pas : elles te font gagner plus d'argent. Le bonus compte seulement ce que tu fais après l'achat.</p><div class="bq-grille">${AMELIO.map(a => carteAmelio(a, s, so)).join('')}</div>`;
        else if (onglet === 'mystere') corps = `<div class="grid2"><div class="card bq-mystere"><div class="bq-caisse fixe">📦</div><h3>Caisse mystère · ${PRIX_CAISSE} €</h3><p class="hint">Chaque caisse contient une figurine. Une figurine en double est rachetée ${DOUBLE} € par Gégé.</p><div class="bq-chances">${Object.entries(RARE).map(([k, [n, c, w]]) => `<span style="color:${c}">● ${n} ${Math.round(FIGS.filter(f => f[3] === k).length * w / FIGS.reduce((a, f) => a + RARE[f[3]][2], 0) * 100)} %</span>`).join('')}</div><button class="btn ${so >= PRIX_CAISSE ? 'primary' : ''}" data-caisse ${so >= PRIX_CAISSE ? '' : 'disabled'}>🎲 Ouvrir une caisse</button></div>
          <div class="card"><h3>🏆 Ta vitrine (${nFig}/${FIGS.length})</h3><div class="bq-vitrine">${FIGS.map(([id, e, n, r]) => { const k = s.figurines[id]; return `<div class="bq-socle ${k ? '' : 'vide'}" style="--rc:${RARE[r][1]}" title="${k ? H.esc(n) + ' · ' + RARE[r][0] : '???'}"><span>${k ? e : '❔'}</span><small>${k ? H.esc(n) : '???'}</small>${k > 1 ? `<i>×${k}</i>` : ''}</div>`; }).join('')}</div></div></div>`;
        else corps = `<div class="card"><h3>🧾 Tes derniers achats</h3>${s.histo.length ? `<table class="sc-tab">${s.histo.map(([t, x, m]) => `<tr><td class="hint">${dateCourte(t)}</td><td>${H.esc(x)}</td><td style="text-align:right;color:${m < 0 ? '#ff8f8f' : '#6fcf7f'}">${m > 0 ? '+' : ''}${m} €</td></tr>`).join('')}</table>` : '<p class="hint">Aucun achat pour l\'instant.</p>'}</div>`;

        v.innerHTML = `<div class="room-head"><div><div class="stencil" style="color:#56ccf2">Annexes du hangar</div><h1>La boutique</h1><p>Chaque colis livré, chaque panne réparée, chaque intrus arrêté rapporte de l'argent. Ici, tu le dépenses en décorations qui apparaissent vraiment dans le hangar, en améliorations qui rapportent plus, ou en caisses mystère.</p></div>${H.banner('boutique', '#56ccf2')}</div>
          <div class="bq-comptoir"><svg class="bq-gege" viewBox="0 0 90 90" aria-hidden="true"><rect x="0" y="62" width="90" height="28" rx="3" fill="#7a5a3a"/><rect x="0" y="60" width="90" height="6" fill="#9b7a48"/><circle cx="45" cy="30" r="16" fill="#e8b48a"/><path d="M29 26q16-18 32 0q-4-10-16-10t-16 10z" fill="#5a3b25"/><circle cx="39" cy="30" r="2" fill="#1d1f22"/><circle cx="51" cy="30" r="2" fill="#1d1f22"/><path d="M38 36q7 6 14 0" stroke="#1d1f22" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M36 33q9 4 18 0" stroke="#5a3b25" stroke-width="3" fill="none"/><path d="M22 62q0-16 23-16t23 16z" fill="#56ccf2"/><rect x="40" y="48" width="10" height="14" fill="#f4f1e6"/><text x="45" y="80" text-anchor="middle" font-family="ui-monospace,monospace" font-size="9" font-weight="800" fill="#f2c230">CAISSE</text></svg>
          <div class="bq-bulle ${msg ? 'rpb-' + msg[0] : ''}"><b>Gégé, le vendeur</b><br>${gege(so, msg && msg[1])}</div>
          <div class="bq-porte"><small>Porte-monnaie</small><div class="bq-solde">${so} €</div><small>${nDec}/${DECOR.length} décos · ${Object.keys(s.amelio).length}/${AMELIO.length} amélios · ${nFig}/${FIGS.length} figurines</small></div></div>
          <div class="bq-onglets" role="tablist">${ONGLETS.map(([id, n]) => `<button class="btn ${onglet === id ? 'primary' : ''}" role="tab" aria-selected="${onglet === id}" data-onglet="${id}">${n}</button>`).join('')}<label class="rp-switch bq-filtre"><input type="checkbox" data-filtre ${filtre ? 'checked' : ''}> Ce que je peux m'offrir</label></div>
          ${corps}
          <details class="card bq-detail"><summary><b>👛 D'où vient ton argent ?</b> (${g.total} € gagnés, ${s.depense} € dépensés)</summary><table class="sc-tab">${g.lignes.map(([n, x]) => `<tr><td>${n}</td><td style="text-align:right">${x} €</td></tr>`).join('')}<tr><td>🛍️ Achats</td><td style="text-align:right">−${s.depense} €</td></tr></table>
          <ul class="ax-list"><li>Réparer des ordinateurs à l'atelier (sans erreur, la facture est plus grosse).</li><li>Livrer les colis du quai toutes les 30 minutes, et signaler les piégés.</li><li>Réparer les pannes du sous-sol et arrêter les intrus au PC Sécurité.</li><li>Accomplir les quêtes, décoder les capsules, récolter la serre.</li></ul></details>`;

        H.$$('[data-onglet]', v).forEach(b => b.onclick = () => { onglet = b.dataset.onglet; draw(); });
        H.$('[data-filtre]', v).onchange = e => { filtre = e.target.checked; draw(); };
        H.$$('[data-acheter]', v).forEach(b => b.onclick = () => {
          const art = DECOR.find(x => x[0] === b.dataset.acheter), p = prix(art), s2 = load();
          if (solde() < p) return draw(['faute', 'Pas assez d\'argent pour l\'instant.']);
          s2.achats[art[0]] = Date.now(); s2.depense += p; histo(s2, `${art[1]} ${art[2]}${p < art[4] ? ' (promo)' : ''}`, -p); save(s2); appliquer();
          H.journal?.log('boutique', `Achat à la boutique : ${art[2]} (${p} €)`); H.journal?.earn('client');
          if (DECOR.every(x => s2.achats[x[0]])) H.journal?.earn('collectionneur');
          H.ambiance?.sound?.chime?.(); draw(['ok', `${art[1]} ${art[2]} : excellent choix ! Va voir dans le hangar, c'est déjà installé.`]);
        });
        H.$$('[data-revendre]', v).forEach(b => b.onclick = () => {
          const art = DECOR.find(x => x[0] === b.dataset.revendre), r = Math.floor(art[4] / 2);
          if (!confirm(`Revendre ${art[2]} à Gégé pour ${r} € ? La décoration disparaîtra du hangar.`)) return;
          const s2 = load(); delete s2.achats[art[0]]; s2.remb += r; histo(s2, `♻️ ${art[2]} revendu`, r); save(s2); appliquer();
          H.journal?.log('boutique', `Revente à la boutique : ${art[2]} (${r} €)`); draw(['info', `Je te reprends ${art[2].toLowerCase()} pour ${r} €. Pas rancunier !`]);
        });
        H.$$('[data-amelio]', v).forEach(b => b.onclick = () => {
          const a = AMELIO.find(x => x[0] === b.dataset.amelio), s2 = load();
          if (solde() < a[4]) return draw(['faute', 'Pas assez d\'argent pour l\'instant.']);
          s2.amelio[a[0]] = a[5] ? COMPTEURS[a[5]]() : 0; s2.depense += a[4]; histo(s2, `${a[1]} ${a[2]}`, -a[4]); save(s2);
          H.journal?.log('boutique', `Amélioration installée : ${a[2]} (${a[4]} €)`); H.journal?.earn('investisseur');
          H.ambiance?.sound?.chime?.(); draw(['ok', `${a[1]} ${a[2]} installé. Ça va rapporter, crois-moi.`]);
        });
        H.$('[data-interets]', v)?.addEventListener('click', () => {
          const s2 = load(); if (s2.interetJour === jour()) return;
          const i = Math.max(2, Math.min(25, Math.round(solde() * .03)));
          s2.interets += i; s2.interetJour = jour(); histo(s2, '🐷 Intérêts de la tirelire', i); save(s2);
          H.journal?.log('boutique', `Intérêts de la tirelire : +${i} €`); H.journal?.earn('epargnant');
          H.ambiance?.sound?.chime?.(); draw(['ok', `Ding ! La tirelire te verse ${i} € d'intérêts. Reviens demain.`]);
        });
        H.$('[data-caisse]', v)?.addEventListener('click', () => ouvrirCaisse(draw));
        H.$$('[data-on]', v).forEach(c => c.onchange = () => { const s2 = load(); s2.achats[c.dataset.on] = c.checked ? Date.now() : 'off'; save(s2); appliquer(); });
        H.$('[data-feu]', v)?.addEventListener('click', () => { H.boutique.feu(); location.hash = ''; });
      };
      draw();
      // Gégé change de réplique toutes les 7 secondes
      const t = setInterval(() => { if (!v.isConnected) return clearInterval(t); const b = v.querySelector('.bq-bulle:not([class*="rpb-"])'); if (b) b.innerHTML = `<b>Gégé, le vendeur</b><br>${gege(solde())}`; }, 7000);
    },
  });

  H.boutique = {
    solde, possede, promo, servir,
    // feu d'artifice au-dessus de la façade, pendant une dizaine de secondes
    feu() {
      setTimeout(() => {
        const f = document.querySelector('.facade'); if (!f) return; scrollTo({ top: 0, behavior: 'smooth' });
        const ns = 'http://www.w3.org/2000/svg', g = document.createElementNS(ns, 'g'); g.setAttribute('class', 'fireworks feu-achete');
        const cols = ['#4f7fe0', '#f5f5f5', '#eb5757', '#f2c230', '#6fcf7f', '#bb6bd9'];
        g.innerHTML = Array.from({ length: 9 }, (_, i) => `<g transform="translate(${120 + (i * 137) % 960} ${40 + (i * 53) % 90})"><g class="fw" style="animation-delay:${(i * .7).toFixed(1)}s">${Array.from({ length: 14 }, (_, k) => `<path d="M0 0L${(Math.cos(k / 14 * 6.283) * 30).toFixed(1)} ${(Math.sin(k / 14 * 6.283) * 30).toFixed(1)}" stroke="${cols[i % 6]}" stroke-width="2.2" stroke-linecap="round"/>`).join('')}</g></g>`).join('');
        f.appendChild(g); [0, .7, 1.4, 2.1, 2.8].forEach(t => setTimeout(() => H.ambiance?.sound?.tonnerre?.(), t * 1000 + 300));
        setTimeout(() => g.remove(), 11000); H.journal?.log('boutique', 'Feu d\'artifice tiré au-dessus du hangar');
      }, 700);
    },
    appliquer, gains,
  };
  appliquer();
})();
