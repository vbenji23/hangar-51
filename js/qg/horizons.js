// Horizons (1/2) : 35. The Hangar Multiverse, 36. The Butterfly Effect, 37. The Unknown Map.
(() => {
  const { lire, ecrire, bulle, esc, rng } = H.kit;
  const C = '#b45309', tete = H.kit.tete('Horizons', '🔭', C), K$ = H.kit.caisse('h51-horizons-gains');
  const log = t => H.journal?.log('horizon', t), earn = b => H.journal?.earn(b);
  const go = v => H.$$('[data-go]', v).forEach(b => b.onclick = () => { location.hash = b.dataset.go; });
  const liens = l => `<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px">${l.map(([id, t]) => `<button class="btn" data-go="${id}">${t}</button>`).join('')}</div>`;
  H.horizons = { gains: () => K$.total(), fin: () => { const b = H.journal?.data?.badges || {}; if (['quatre-hangars', 'tous-les-possibles', 'carte-50', 'enigmes-du-registre', 'adjuge'].every(x => b[x])) earn('au-dela-de-l-horizon'); } };

  /* ======================= 35. THE HANGAR MULTIVERSE ======================= */
  const VERS = [
    ['abandonne', '🏚️', 'Le Hangar abandonné', 'En 2031, après une faillite, le hangar a fermé ses portes. Personne n\'a éteint les serveurs : ils se sont arrêtés un par un. Il reste la poussière, des écrans fendus et un seul voyant qui clignote encore, quelque part.', { datacenter: 'Les baies sont ouvertes, vidées de leurs disques. Une seule tourne encore, toute seule.', 'soc-command': 'Les écrans du SOC affichent la même alerte depuis cinq ans. Personne pour l\'acquitter.', quai: 'Des palettes pourries, un chariot rouillé, et des colis jamais ouverts.', cafeteria: 'Les chaises sont empilées. Sur une table, une tasse avec une vieille date.', bunker: 'La porte du bunker est entrouverte : le code n\'a jamais été changé.', foyer: 'Le sapin de Noël de 2030 est toujours là, desséché.' }, '🕯️', 'une bougie encore tiède'],
    ['futur', '🚀', 'Le Hangar de 2087', 'Le hangar est devenu une station de recherche à moitié orbitale. Atlas et Ombre siègent au conseil, à égalité avec les humains. Les murs sont des écrans, et les écrans répondent quand on leur parle.', { datacenter: 'Plus de baies : un cube de cristal refroidi à l\'azote stocke toutes les données du continent.', 'soc-command': 'Le SOC est un dôme holographique. Les attaques y apparaissent comme des orages.', quai: 'Des drones livrent par le toit. Le vieux quai sert de musée.', cafeteria: 'Le café est imprimé à la demande. Il a toujours un léger goût de métal.', bunker: 'Le bunker protège maintenant la seule copie papier de l\'histoire du hangar.', foyer: 'Des enfants visitent le foyer pour voir « les ordinateurs d\'autrefois ».' }, '🔋', 'une pile qui n\'a jamais servi'],
    ['sousmarin', '🌊', 'Le Hangar englouti', 'Après la montée des eaux de 2060, le hangar a été rendu étanche plutôt que déplacé. Il vit maintenant sous la mer. Les serveurs sont refroidis par l\'océan, les fenêtres donnent sur des bancs de poissons.', { datacenter: 'Les baies sont plongées dans des caissons pressurisés. Des crevettes se réchauffent contre les parois.', 'soc-command': 'Le SOC surveille aussi les sas : une fuite d\'eau est la pire alerte possible.', quai: 'Le quai est devenu un sas pour sous-marins de livraison.', cafeteria: 'Par la grande baie vitrée, une raie passe lentement pendant le déjeuner.', bunker: 'Le bunker est la seule pièce sèche à coup sûr. Tout le monde le sait.', foyer: 'Au foyer, on écoute les baleines dans les hydrophones.' }, '🐚', 'un coquillage gravé « 51 »'],
    ['nature', '🌿', 'Le Hangar sauvage', 'Abandonné par les humains en 2040, le hangar a été repris par la nature. Les câbles servent de lianes, les baies de nichoirs. Les panneaux solaires alimentent encore un serveur, que personne ne se souvient avoir laissé allumé.', { datacenter: 'Des moineaux nichent dans les baies. Les ventilateurs, arrêtés, sont pleins de mousse.', 'soc-command': 'Un arbre a poussé au milieu du SOC, ses racines entre les écrans.', quai: 'Le quai est une prairie. Des renards dorment dans les caisses.', cafeteria: 'La machine à café est couverte de lierre. Elle ronronne encore parfois.', bunker: 'Le bunker est devenu une grotte fraîche, où dorment des chauves-souris.', foyer: 'Le foyer est une clairière, sous le toit percé. Il y pleut doucement.' }, '🌰', 'une graine de chêne'],
  ];
  const appliquerUnivers = () => { const u = lire('h51-multivers2', {}).actif; document.documentElement.dataset.univers = u || ''; let o = document.getElementById('h51-univers'); if (u && !o) { o = document.createElement('div'); o.id = 'h51-univers'; document.body.appendChild(o); } if (o) o.className = u ? 'u-' + u : ''; let c = document.getElementById('h51-univers-chip'); if (u && !c) { c = document.createElement('button'); c.id = 'h51-univers-chip'; c.onclick = () => { location.hash = 'hangar-multiverse'; }; document.body.appendChild(c); } if (c) { const V = VERS.find(x => x[0] === u); c.style.display = u ? '' : 'none'; if (V) c.textContent = `${V[1]} Tu es dans : ${V[2]}`; } };
  setTimeout(appliquerUnivers, 800);
  const scene = (cv, V) => {
    const x = cv.getContext('2d'), W = cv.width, Hh = cv.height, r = rng('mv' + V[0]);
    const pal = { abandonne: ['#1c1917', '#44403c', '#a8a29e'], futur: ['#020617', '#0e7490', '#67e8f9'], sousmarin: ['#082f49', '#0369a1', '#7dd3fc'], nature: ['#14532d', '#4d7c0f', '#bef264'] }[V[0]];
    const g = x.createLinearGradient(0, 0, 0, Hh); g.addColorStop(0, pal[0]); g.addColorStop(1, pal[1]); x.fillStyle = g; x.fillRect(0, 0, W, Hh);
    x.fillStyle = 'rgba(0,0,0,.35)'; x.beginPath(); x.moveTo(0, Hh * .32); x.lineTo(W / 2, Hh * .05); x.lineTo(W, Hh * .32); x.lineTo(W, Hh); x.lineTo(0, Hh); x.fill();
    for (let i = 0; i < 9; i++) { const bx = 60 + i * (W - 120) / 8, h = 110 + r() * 60; x.fillStyle = 'rgba(15,23,42,.8)'; x.fillRect(bx - 18, Hh - 40 - h, 36, h); for (let k = 0; k < 8; k++) { const on = V[0] === 'abandonne' ? r() < .05 : V[0] === 'nature' ? r() < .15 : r() < .7; x.fillStyle = on ? pal[2] : 'rgba(255,255,255,.06)'; x.fillRect(bx + 8, Hh - 34 - h + k * h / 8, 5, 3); } }
    x.fillStyle = 'rgba(0,0,0,.3)'; x.fillRect(0, Hh - 40, W, 40);
    if (V[0] === 'abandonne') { for (let i = 0; i < 400; i++) { x.fillStyle = `rgba(214,211,209,${r() * .25})`; x.fillRect(r() * W, r() * Hh, 1.5, 1.5); } x.strokeStyle = 'rgba(0,0,0,.6)'; x.lineWidth = 1.5; for (let i = 0; i < 6; i++) { x.beginPath(); let px = r() * W, py = r() * Hh * .5; x.moveTo(px, py); for (let k = 0; k < 6; k++) { px += (r() - .5) * 60; py += r() * 40; x.lineTo(px, py); } x.stroke(); } }
    if (V[0] === 'futur') { x.strokeStyle = 'rgba(103,232,249,.35)'; for (let i = 0; i < 20; i++) { x.beginPath(); x.moveTo(W / 2, Hh * .55); x.lineTo(i * W / 19, Hh); x.stroke(); } x.strokeStyle = '#67e8f9'; x.lineWidth = 3; x.beginPath(); x.ellipse(W / 2, Hh * .38, 90, 26, 0, 0, 7); x.stroke(); x.fillStyle = 'rgba(103,232,249,.25)'; x.beginPath(); x.arc(W / 2, Hh * .38, 40, 0, 7); x.fill(); }
    if (V[0] === 'sousmarin') { for (let i = 0; i < 60; i++) { x.strokeStyle = 'rgba(224,242,254,.45)'; x.beginPath(); x.arc(r() * W, r() * Hh, 2 + r() * 6, 0, 7); x.stroke(); } x.font = '28px sans-serif'; for (let i = 0; i < 6; i++) x.fillText(['🐟', '🐠', '🦑', '🐡'][i % 4], r() * (W - 40), 40 + r() * Hh * .4); x.fillStyle = 'rgba(125,211,252,.12)'; for (let i = 0; i < 8; i++) { x.beginPath(); x.moveTo(r() * W, 0); x.lineTo(r() * W + 60, 0); x.lineTo(r() * W, Hh); x.fill(); } }
    if (V[0] === 'nature') { x.strokeStyle = '#4d7c0f'; x.lineWidth = 4; for (let i = 0; i < 14; i++) { x.beginPath(); const bx = r() * W; x.moveTo(bx, 0); x.bezierCurveTo(bx + (r() - .5) * 140, Hh * .4, bx + (r() - .5) * 140, Hh * .6, bx + (r() - .5) * 80, Hh * .85); x.stroke(); } x.font = '20px sans-serif'; for (let i = 0; i < 40; i++) x.fillText(['🍃', '🌿', '🍂', '🌱'][i % 4], r() * W, r() * Hh); }
  };
  H.view('hangar-multiverse', {
    title: 'The Hangar Multiverse', icon: 'hangar-multiverse', sub: 'Des versions alternatives du Hangar', zone: 'Horizons',
    render(v) {
      const st = () => Object.assign({ visites: {}, souvenirs: {}, actif: null }, lire('h51-multivers2', {}));
      let sel = st().actif || null, cache = null;
      const draw = msg => {
        const s = st(), V = VERS.find(x => x[0] === sel);
        v.innerHTML = tete('hangar-multiverse', '🌐 The Hangar Multiverse', 'Le Hangar 51 n\'existe pas qu\'en un seul exemplaire. Il en existe d\'autres versions, nées d\'autres histoires : abandonnée, futuriste, engloutie, ou rendue à la nature. Tu peux les visiter… et même y rester un moment : tout le hangar prendra alors leur apparence.') + bulle(msg) + `
          <div class="mv-portes">${VERS.map(([k, e, n]) => `<button class="mv-porte mv-${k} ${sel === k ? 'sel' : ''}" data-u="${k}"><span>${e}</span><b>${n}</b><small>${s.souvenirs[k] ? '✔ souvenir rapporté' : s.visites[k] ? 'visitée' : 'inconnue'}</small></button>`).join('')}</div>
          ${V ? `<div class="card"><h3>${V[1]} ${V[2]}</h3><div class="mv-scene"><canvas id="mv-cv" width="960" height="380" class="d5-cv"></canvas>${s.souvenirs[V[0]] ? '' : `<button class="mv-souv" id="mv-souv" style="left:${cache[0]}%;top:${cache[1]}%">${V[5]}</button>`}</div><p>${V[3]}</p><p class="hint">${s.souvenirs[V[0]] ? `✔ Tu as rapporté ${V[6]}.` : `Quelque part dans cette version se cache ${V[6]}. Rapporte-le.`}</p>
            <h3 style="margin-top:10px">🏭 Les installations, dans cette version</h3><div class="mv-inst">${Object.entries(V[4]).map(([id, t]) => `<div class="rc-note"><b>${esc(H.views[id]?.title || id)}</b><div>${t}</div></div>`).join('')}</div>
            <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px">${s.actif === V[0] ? '<button class="btn" id="mv-quitter">↩️ Revenir dans notre hangar</button>' : '<button class="btn primary" id="mv-rester">🌐 Rester dans cette version (tout le hangar change)</button>'}</div></div>` : '<p class="hint">Choisis une porte.</p>'}` + liens([['mirror-world', '🪞 The Mirror World'], ['multivers', '🌌 Multivers des simulations'], ['portal-engine', '🌀 Portal Engine']]);
        go(v);
        if (V) scene(H.$('#mv-cv', v), V);
        H.$$('[data-u]', v).forEach(b => b.onclick = () => { sel = b.dataset.u; cache = [8 + Math.random() * 80, 12 + Math.random() * 70]; const s2 = st(); s2.visites[sel] = 1; ecrire('h51-multivers2', s2); draw(); });
        const sv2 = H.$('#mv-souv', v); if (sv2) sv2.onclick = () => { const s2 = st(); s2.souvenirs[V[0]] = Date.now(); ecrire('h51-multivers2', s2); K$.gagner('mv-' + V[0], 3); log(`The Hangar Multiverse : souvenir rapporté de « ${V[2]} »`); earn('autre-hangar'); if (VERS.every(x => s2.souvenirs[x[0]])) { earn('quatre-hangars'); H.horizons.fin(); } draw(['ok', `${V[5]} Tu rapportes ${V[6]}.`]); };
        const re = H.$('#mv-rester', v); if (re) re.onclick = () => { const s2 = st(); s2.actif = V[0]; ecrire('h51-multivers2', s2); appliquerUnivers(); draw(['info', `🌐 Tout le hangar a basculé dans « ${V[2]} ».`]); };
        const qu = H.$('#mv-quitter', v); if (qu) qu.onclick = () => { const s2 = st(); s2.actif = null; ecrire('h51-multivers2', s2); appliquerUnivers(); draw(['ok', '↩️ Retour dans notre hangar.']); };
      };
      if (sel) cache = [8 + Math.random() * 80, 12 + Math.random() * 70];
      draw();
    },
  });

  /* ======================= 36. THE BUTTERFLY EFFECT ======================= */
  const CHOIX = [
    ['1987', 'Aurèle Delmas, un soir de mars, hésite.', [['cafe', '☕ Il prend un café'], ['the', '🍵 Il prend une tisane']]],
    ['1994', 'Avant de partir, le gardien regarde la fenêtre du sous-sol.', [['ouverte', '🪟 Il la laisse entrouverte'], ['fermee', '🔒 Il la ferme']]],
    ['2024', 'Une stagiaire doit transmettre un long document à Atlas.', [['pasLu', '📄 Elle l\'envoie sans le relire'], ['lu', '🔍 Elle le relit jusqu\'au bout']]],
  ];
  const histoire = ([a, b, c]) => {
    const E = [], ec = (an, t, n) => E.push([an, t, n]);
    if (a === 'cafe') { ec(1987, 'Réveillé par son café, Delmas termine A-0 dans la nuit.', 'A-0'); } else { ec(1987, 'Delmas s\'endort sur son clavier. A-0 ne sera jamais terminé.', null); ec(1992, 'Sans assistant, les techniciens de nuit notent tout à la main dans des carnets.', 'carnets'); }
    if (b === 'ouverte') { ec(1994, 'Une chatte grise entre par la fenêtre et s\'installe près des serveurs.', 'chats'); ec(2025, 'Son arrière-petite-fille, Octet, parcourt les conduits la nuit.', 'Octet'); } else { ec(1994, 'La fenêtre reste fermée. Aucun animal n\'entrera jamais.', null); ec(2003, 'Une colonie de souris s\'installe dans les gaines électriques et ronge un câble.', 'souris'); }
    if (a === 'cafe') ec(2024, 'Atlas est construit en s\'inspirant des journaux d\'A-0 : il salue les techniciens comme son ancêtre.', 'atlas-a0'); else ec(2024, 'Atlas est construit à partir de rien. Il est efficace, mais froid.', 'atlas-froid');
    if (c === 'pasLu') { ec(2024, 'Un ordre caché dans le document trompe Atlas, qui manque d\'ouvrir le sas B.', 'incident'); ec(2024, 'Après l\'incident, on crée Ombre, une IA chargée de douter.', 'Ombre'); } else { ec(2024, 'La stagiaire repère l\'ordre caché et le supprime. Aucun incident.', null); ec(2033, 'Personne ne contredit jamais Atlas. Une de ses erreurs passe inaperçue pendant des mois.', 'erreur'); }
    if (b === 'fermee' && a === 'the') ec(2036, 'Les carnets des techniciens, rongés par les souris, sont perdus. Le hangar oublie son histoire.', 'oubli');
    if (a === 'cafe' && b === 'ouverte' && c === 'pasLu') ec(2026, 'Un visiteur découvre A-0, Octet et Ombre. C\'est ton monde.', 'nous');
    const FIN = { 'cafe,ouverte,pasLu': ['🌍 Notre monde', 'A-0, Octet et Ombre : le hangar que tu connais.'], 'cafe,ouverte,lu': ['🐈 Le hangar sans doute', 'Octet et A-0 existent, mais pas Ombre. Atlas n\'est jamais contredit.'], 'cafe,fermee,pasLu': ['🧭 Le hangar sans chat', 'Ombre veille, mais les nuits sont silencieuses. Pas d\'Octet.'], 'cafe,fermee,lu': ['🏢 Le hangar parfait… en apparence', 'Ni incident, ni chat, ni Ombre. Tout est lisse, jusqu\'à l\'erreur de 2033.'], 'the,ouverte,pasLu': ['❄️ Le hangar froid', 'Sans A-0, Atlas est distant. Heureusement, Octet réchauffe les nuits.'], 'the,ouverte,lu': ['📓 Le hangar des carnets', 'Les techniciens écrivent tout à la main, une chatte dort sur les carnets.'], 'the,fermee,pasLu': ['🐭 Le hangar rongé', 'Les souris, les câbles, l\'incident… et Ombre qui fait ce qu\'elle peut.'], 'the,fermee,lu': ['🌫️ Le hangar sans mémoire', 'Pas d\'A-0, pas de chat, pas d\'Ombre, et les carnets perdus : le hangar a tout oublié.'] }[[a, b, c].join()];
    return { E: E.sort((x, y) => x[0] - y[0]), FIN };
  };
  H.view('butterfly-effect', {
    title: 'The Butterfly Effect', icon: 'butterfly-effect', sub: 'Un petit choix change toute l\'histoire', zone: 'Horizons',
    render(v) {
      const st = () => Object.assign({ branches: {}, cur: [] }, lire('h51-papillon', {}));
      const sv = s => ecrire('h51-papillon', s);
      const draw = msg => {
        const s = st(), cur = s.cur, fini = cur.length === 3, H0 = fini ? histoire(cur) : null, NOUS = histoire(['cafe', 'ouverte', 'pasLu']), nb = Object.keys(s.branches).length;
        const arbre = () => { const L = []; const rec = (pre, d, x0, x1, y) => { const xm = (x0 + x1) / 2; if (d === 3) { const k = pre.join(), ex = s.branches[k], ici = cur.join() === k; L.push(`<g transform="translate(${xm},${y})"><circle r="9" class="bf-feuille ${ex ? 'vu' : ''} ${ici ? 'ici' : ''}"/>${ex ? `<text y="24" text-anchor="middle" font-size="9">${histoire(pre).FIN[0].split(' ')[0]}</text>` : ''}</g>`); return; } CHOIX[d][2].forEach(([o], i) => { const a = i ? xm : x0, b = i ? x1 : xm, nx = (a + b) / 2, choisi = cur[d] === o && cur.slice(0, d).join() === pre.join(); L.push(`<line x1="${xm}" y1="${y}" x2="${nx}" y2="${y + 60}" class="bf-br ${choisi ? 'on' : ''}"/>`); rec([...pre, o], d + 1, a, b, y + 60); }); if (d < 3) L.push(`<circle cx="${xm}" cy="${y}" r="5" class="bf-noeud"/><text x="${xm + 8}" y="${y - 6}" font-size="9" class="bf-an">${CHOIX[d][0]}</text>`); }; rec([], 0, 10, 590, 20); return `<svg viewBox="0 0 600 230" class="bf-svg">${L.join('')}</svg>`; };
        v.innerHTML = tete('butterfly-effect', '🦋 The Butterfly Effect', 'Trois moments minuscules dans l\'histoire du hangar : un café, une fenêtre, un document. Chaque petit choix change tout ce qui suit. Le système garde la trace de chaque histoire explorée et de ses conséquences.') + bulle(msg) + `
          <div class="ev-niveau"><div><small>Histoires explorées</small><b>${nb} / 8</b></div><div><small>Notre monde retrouvé</small><b>${s.branches['cafe,ouverte,pasLu'] ? '✔' : '?'}</b></div></div>
          <div class="card"><h3>🌳 L'arbre des possibles</h3>${arbre()}</div>
          <div class="rc-grille"><div class="card"><h3>🦋 ${fini ? 'Choix faits' : `Moment ${cur.length + 1} / 3`}</h3>${CHOIX.map(([an, t, o], i) => `<div class="cc-q ${i > cur.length ? 'bf-futur' : ''}"><b>${an} — ${t}</b><div class="seg" style="flex-wrap:wrap">${o.map(([k, l]) => `<button data-c="${i}|${k}" class="${cur[i] === k ? 'on' : ''}" ${i > cur.length ? 'disabled' : ''}>${l}</button>`).join('')}</div></div>`).join('')}<button class="btn" id="bf-reset">↺ Revenir en 1987</button></div>
          <div class="card"><h3>📜 ${fini ? H0.FIN[0] : 'L\'histoire qui en découle'}</h3>${fini ? `<p><b>${H0.FIN[1]}</b></p><ul class="bf-frise">${H0.E.map(([an, t, n]) => `<li class="${n && !NOUS.E.some(e => e[2] === n) ? 'bf-nouveau' : ''}"><small>${an}</small> ${t}</li>`).join('')}</ul><p class="hint">En surligné : ce qui n'existe pas dans notre monde. ${NOUS.E.filter(e => e[2] && !H0.E.some(x => x[2] === e[2])).length ? `Disparu par rapport à notre monde : ${NOUS.E.filter(e => e[2] && !H0.E.some(x => x[2] === e[2])).map(e => e[2]).join(', ')}.` : ''}</p>` : '<p class="hint">Fais les trois choix pour voir l\'histoire complète.</p>'}</div></div>
          <div class="card"><h3>🗄️ Archive des conséquences</h3>${nb ? `<ul class="re-liste">${Object.entries(s.branches).sort((a, b) => b[1] - a[1]).map(([k, t]) => `<li>${histoire(k.split(',')).FIN[0]} <small class="hint">— ${k.split(',').map((c, i) => CHOIX[i][2].find(o => o[0] === c)[1]).join(' → ')} · exploré le ${new Date(t).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })}</small></li>`).join('')}</ul>` : '<p class="hint">Aucune histoire encore.</p>'}</div>` + liens([['time-fracture', '⏳ Time Fracture'], ['strategic-decisions', '♟️ Strategic Decisions'], ['hangar-ecosystem', '🕸️ Hangar Ecosystem']]);
        go(v);
        H.$$('[data-c]', v).forEach(b => b.onclick = () => { const [i, k] = b.dataset.c.split('|'), s2 = st(); s2.cur = [...s2.cur.slice(0, +i), k]; if (s2.cur.length === 3) { const key = s2.cur.join(); const neuf = !s2.branches[key]; s2.branches[key] = Date.now(); if (neuf) { K$.gagner('bf-' + key, 2); log(`The Butterfly Effect : histoire « ${histoire(s2.cur).FIN[0]} » explorée`); } earn('battement-d-ailes'); if (key === 'cafe,ouverte,pasLu') earn('notre-monde'); if (Object.keys(s2.branches).length === 8) { earn('tous-les-possibles'); H.horizons.fin(); } } sv(s2); draw(); });
        H.$('#bf-reset', v).onclick = () => { const s2 = st(); s2.cur = []; sv(s2); draw(); };
      };
      draw();
    },
  });

  /* ======================= 37. THE UNKNOWN MAP ======================= */
  const explores = () => { try { return JSON.parse(localStorage.getItem('h51-explores') || '[]'); } catch { return []; } };
  addEventListener('hashchange', () => setTimeout(() => { const id = H.current; if (!id || id === 'hall') return; const L = explores(); if (!L.includes(id)) { L.push(id); try { localStorage.setItem('h51-explores', JSON.stringify(L)); } catch {} } }, 300));
  const SECRETS = [['Salle Zéro', '🕳️', 'Sous le hangar, à 51 niveaux de profondeur, la pièce d\'origine. Elle n\'est sur aucun plan officiel.'], ['Le terrain vague', '🐈', 'Derrière le quai, un terrain vague. C\'est de là que viennent les chats du hangar depuis 1994.'], ['La salle du cercle', '⟁', 'Une petite salle ronde, peinte d\'une lune au plafond. On n\'y entre qu\'avec un mot de passe.'], ['Le local SONO-OLD', '🔊', 'Une baie technique oubliée, où dort l\'ancien serveur de sonorisation.'], ['Le puits n° 2', '🛗', 'Le puits d\'ascenseur qui descend bien plus bas que ses boutons.'], ['La réserve de 1963', '📦', 'Une réserve murée, pleine de caisses étiquetées à la main par l\'équipe fondatrice.']];
  H.view('unknown-map', {
    title: 'The Unknown Map', icon: 'unknown-map', sub: 'Une carte qui se dessine en explorant', zone: 'Horizons',
    render(v) {
      const vus = new Set([...(H.journal?.data?.stats?.visited || []), ...explores()]), ids = [...new Set([...Object.keys(H.rooms || {}), ...Object.keys(H.views)])].filter(i => i !== 'hall'), zones = {};
      const nom = id => H.views[id]?.title || H.rooms?.[id]?.name || id;
      ids.forEach(id => { const z = H.views[id]?.zone || (H.rooms?.[id] ? 'Salles d\'outils' : 'Hangar'); (zones[z] = zones[z] || []).push(id); });
      const Z = Object.entries(zones).sort((a, b) => b[1].length - a[1].length), hexs = [], R = 9, h3 = Math.sqrt(3);
      const spirale = n => { const out = [[0, 0]]; const dirs = [[1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1]]; for (let k = 1; out.length < n; k++) { let q = -k, r = k; for (let d = 0; d < 6 && out.length < n; d++) for (let j = 0; j < k && out.length < n; j++) { out.push([q, r]); q += dirs[d][0]; r += dirs[d][1]; } } return out.slice(0, n); };
      let cx = 0, cy = 0, ligneH = 0; const LARG = 1000, centres = [];
      Z.forEach(([z, L], zi) => { const rad = Math.ceil(Math.sqrt(L.length / 3)) + 1, w = (rad * 2 + 1) * R * h3; if (cx + w > LARG) { cx = 0; cy += ligneH + R * 2; ligneH = 0; } const ox = cx + w / 2, oy = cy + rad * R * 1.6 + R; centres.push([z, ox, oy, L.length]); spirale(L.length).forEach(([q, r], k) => hexs.push({ id: L[k], z, zi, x: ox + R * h3 * (q + r / 2), y: oy + R * 1.5 * r })); cx += w + R * 2; ligneH = Math.max(ligneH, rad * R * 3.2 + R * 2); });
      const Hh = cy + ligneH + 20, pct = Math.round(ids.filter(i => vus.has(i)).length / ids.length * 100);
      const zoneOk = z => { const L = zones[z]; return L.filter(i => vus.has(i)).length / L.length; };
      const secretsOk = SECRETS.map((s, i) => { const a = Z[i * 2]?.[0], b = Z[i * 2 + 1]?.[0]; return a && b && zoneOk(a) >= .6 && zoneOk(b) >= .6; });
      const st = lire('h51-carte-inconnue', { vus: {} });
      if (pct >= 25) earn('carte-25'); if (pct >= 50) { earn('carte-50'); H.horizons.fin(); } if (pct >= 100) earn('carte-100');
      let survol = null;
      const draw = msg => {
        v.innerHTML = tete('unknown-map', '🗺️ The Unknown Map', 'Cette carte ne montre que ce que tu as vraiment découvert. Chaque salle que tu visites dessine un hexagone ; chaque aile forme un territoire. Entre les territoires, quand tu en as assez exploré, apparaissent des lieux qui ne figurent sur aucun menu.') + bulle(msg) + `
          <div class="ev-niveau"><div><small>Carte révélée</small><b>${pct} %</b></div><div><small>Salles découvertes</small><b>${ids.filter(i => vus.has(i)).length} / ${ids.length}</b></div><div><small>Territoires complets</small><b>${Z.filter(([z]) => zoneOk(z) === 1).length} / ${Z.length}</b></div><div><small>Lieux inconnus</small><b>${secretsOk.filter(Boolean).length} / ${SECRETS.length}</b></div></div>
          <div class="card um-cadre"><canvas id="um-cv" width="1000" height="${Math.round(Hh)}" class="um-cv"></canvas><div class="um-info" id="um-info">Survole ou touche un hexagone.</div></div>
          <div class="card"><h3>❔ Lieux inconnus</h3><div class="rc-zones">${SECRETS.map(([n, e, t], i) => secretsOk[i] ? `<div class="cc-item ok"><span>${e}</span><b>${n}</b><small>${t}</small></div>` : `<div class="cc-item ss-vide"><span>❔</span><b>Zone inexplorée</b><small>Explore « ${esc(Z[i * 2]?.[0] || '?')} » et « ${esc(Z[i * 2 + 1]?.[0] || '?')} » à 60 %</small></div>`).join('')}</div></div>` + liens([['carte-monde', '🌍 Carte du monde'], ['dimension-51', '🌌 Dimension 51']]);
        go(v);
        const cv = H.$('#um-cv', v), x = cv.getContext('2d');
        const hex = (px, py, r) => { x.beginPath(); for (let k = 0; k < 6; k++) { const a = Math.PI / 6 + k * Math.PI / 3; x.lineTo(px + r * Math.cos(a), py + r * Math.sin(a)); } x.closePath(); };
        const peindre = () => { x.fillStyle = '#1c1917'; x.fillRect(0, 0, cv.width, cv.height); hexs.forEach(h => { const vu = vus.has(h.id); hex(h.x, h.y, R - .8); x.fillStyle = vu ? `hsl(${(h.zi * 47) % 360} 55% ${survol === h ? 70 : 52}%)` : 'rgba(255,255,255,.05)'; x.fill(); if (!vu) { x.strokeStyle = 'rgba(255,255,255,.06)'; x.stroke(); } });
          centres.forEach(([z, ox, oy, n]) => { const p = zoneOk(z); if (p > 0) { x.fillStyle = 'rgba(255,255,255,.92)'; x.font = '600 11px ui-sans-serif'; x.textAlign = 'center'; x.fillText(z, ox, oy - Math.sqrt(n / 3) * R * 1.6 - R * 1.6); } });
          SECRETS.forEach((s, i) => { if (!secretsOk[i]) return; const a = centres[i * 2], b = centres[i * 2 + 1]; if (!a || !b) return; const mx = (a[1] + b[1]) / 2, my = (a[2] + b[2]) / 2; x.font = '20px sans-serif'; x.textAlign = 'center'; x.fillText(s[1], mx, my + 7); }); };
        peindre();
        const pick = e => { const r = cv.getBoundingClientRect(), px = (e.clientX - r.left) * cv.width / r.width, py = (e.clientY - r.top) * cv.height / r.height; let best = null, bd = R * R; hexs.forEach(h => { const d = (h.x - px) ** 2 + (h.y - py) ** 2; if (d < bd) { bd = d; best = h; } }); return best; };
        cv.onmousemove = e => { const h = pick(e); if (h !== survol) { survol = h; peindre(); H.$('#um-info', v).innerHTML = h ? (vus.has(h.id) ? `<b>${esc(nom(h.id))}</b> · ${esc(h.z)} · <a href="#${h.id}">y aller</a>` : `❔ Zone inexplorée · territoire « ${esc(h.z)} »`) : 'Survole ou touche un hexagone.'; } };
        cv.onclick = e => { const h = pick(e); if (h && vus.has(h.id)) location.hash = h.id; else if (h) { cv.onmousemove(e); } };
      };
      draw(pct >= 100 ? ['ok', '🗺️ La carte est complète.'] : null);
    },
  });
})();
