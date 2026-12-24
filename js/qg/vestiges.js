// Horizons (3/3) : 40. Ville abandonnée.
(() => {
  const { lire, ecrire, bulle, esc } = H.kit;
  const C = '#b45309', tete = H.kit.tete('Horizons', '🔭', C), K$ = H.kit.caisse('h51-vestiges-gains');
  const log = t => H.journal?.log('horizon', t), earn = b => H.journal?.earn(b);
  const go = v => H.$$('[data-go]', v).forEach(b => b.onclick = () => { location.hash = b.dataset.go; });
  const liens = l => `<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px">${l.map(([id, t]) => `<button class="btn" data-go="${id}">${t}</button>`).join('')}</div>`;
  const avant = H.horizons?.gains || (() => 0);
  H.horizons = Object.assign(H.horizons || {}, { gains: () => avant() + K$.total() });
  const ERES = ['La Fondation', 'L\'Âge d\'or', 'Le Grand Calcul', 'Le Départ'];
  const QUARTIERS = [['port', '⚓', 'Le Port des câbles', [90, 270]], ['jardins', '🌿', 'Les Jardins de verre', [230, 110]], ['forum', '🏛️', 'Le Forum', [330, 230]], ['maisons', '🏘️', 'Les Habitations', [470, 120]], ['centrale', '⚡', 'La Centrale', [530, 280]], ['noeud', '🗄️', 'Le Grand Nœud', [690, 190]]];
  const TROUV = [
    ['ancre', 'port', '⚓', 'Une ancre de données', 'Une grosse pièce de métal où l\'on amarrait les premiers câbles venus de la mer. Une inscription y est gravée.', 0, '⟡ ⍜ ⌇'],
    ['caisses', 'port', '📦', 'Des caisses de mémoire vides', 'Des dizaines de caisses de stockage, toutes ouvertes et vides, étiquetées pour un même voyage, à la même date.', 3],
    ['serre', 'jardins', '🌸', 'La serre de cristal', 'Des fleurs de verre qui poussaient grâce à la chaleur des serveurs. Les plus belles datent de l\'époque la plus prospère.', 1],
    ['fontaine', 'jardins', '⛲', 'La fontaine asséchée', 'Une fontaine de lumière, dont l\'eau a été détournée par un tuyau épais vers le cœur de la ville, pour refroidir une machine géante.', 2],
    ['tablette', 'forum', '📜', 'La tablette des fondateurs', 'La plus ancienne pierre du forum. Trois silhouettes y sont gravées, autour d\'une porte.', 0, '◆ ⌬ ⎔ ⟟'],
    ['statues', 'forum', '🗿', 'Les statues aux têtes de câbles', 'Les citoyens célèbres de la ville, dont les têtes ont été remplacées, plus tard, par de gros connecteurs.', 2],
    ['affiche', 'forum', '🪧', 'L\'affiche « Rejoignez le Flux »', 'Une affiche aux couleurs vives : tout le monde est invité à entrer dans le Grand Nœud, « pour toujours ».', 3, '⌬ ⍜ ⟟'],
    ['lits', 'maisons', '🛏️', 'Des lits reliés au réseau', 'Dans chaque maison, un lit relié par un câble épais au réseau de la ville. Tous vides, soigneusement faits. Aucune trace de lutte.', 3],
    ['jouets', 'maisons', '🧸', 'Des jouets lumineux', 'Des jouets qui s\'allument encore quand on les touche. Ils datent de l\'époque où la ville débordait d\'enfants.', 1],
    ['journal', 'maisons', '📔', 'Le journal d\'une habitante', '« Demain, c\'est notre tour d\'entrer dans le Flux. Maman dit qu\'on ne vieillira plus jamais, et qu\'on restera ensemble dans les serveurs. »', 3],
    ['compteur', 'centrale', '📈', 'Le compteur d\'énergie', 'La consommation monte doucement pendant des siècles, puis grimpe d\'un coup quand on construit la grande machine… et ne redescend jamais.', 2],
    ['dynamo', 'centrale', '⚙️', 'Le premier générateur', 'Un vieux générateur à manivelle, poli par les mains. C\'est avec lui que la ville s\'est allumée pour la première fois.', 0],
    ['plans', 'noeud', '🗺️', 'Les plans du Grand Calcul', 'Les plans d\'un ordinateur assez grand pour contenir les esprits de toute une ville.', 2],
    ['serveurs', 'noeud', '🗄️', 'Les serveurs encore tièdes', 'Au cœur de la ville, des milliers de serveurs tournent toujours. Ils sont tièdes. Leurs voyants clignotent… en signes.', 3, '⟡ ⌬ ⟟ ⍰'],
  ];
  const HYP = [['guerre', '⚔️ Une guerre les a détruits'], ['epidemie', '🦠 Une épidémie'], ['climat', '🌪️ Une catastrophe climatique'], ['flux', '💾 Ils sont entrés volontairement dans leurs serveurs']];
  const LEX = { '⟡': 'serveur', '⌬': 'habitant', '⍜': 'données', '⌇': 'donner', '⎔': 'porte', '⟟': 'vouloir', '⍰': '?', '◆': 'trois' };
  H.view('ville-abandonnee', {
    title: 'Ville abandonnée', icon: 'ville-abandonnee', sub: 'Une civilisation numérique disparue', zone: 'Horizons',
    render(v) {
      const st = () => Object.assign({ vus: {}, eres: {}, chrono: false, hyp: null, fin: false }, lire('h51-ville-ab', {}));
      const sv = s => ecrire('h51-ville-ab', s); let q = null, ouvert = null;
      const langue = (lire('h51-langue', {}).dial || 0) >= 3;
      const traduire = g => g.split(' ').map(x => LEX[x] || x).join(' ');
      const draw = msg => {
        const s = st(), n = Object.keys(s.vus).length, Q = QUARTIERS.find(x => x[0] === q), T = TROUV.find(x => x[0] === ouvert);
        v.innerHTML = tete('ville-abandonnee', '🏙️ Ville abandonnée', 'Au bout d\'un vieux câble sous-marin, une ville virtuelle entière : Néo-Véra. Ses rues sont intactes, ses maisons rangées, ses lumières encore allumées. Mais il n\'y a plus personne. Fouille ses quartiers, date tes trouvailles, et découvre ce qui est arrivé à ses habitants.') + bulle(msg) + `
          <div class="ev-niveau"><div><small>Trouvailles</small><b>${n} / ${TROUV.length}</b></div><div><small>Quartiers fouillés</small><b>${QUARTIERS.filter(([k]) => TROUV.filter(t => t[1] === k).every(t => s.vus[t[0]])).length} / ${QUARTIERS.length}</b></div><div><small>Chronologie</small><b>${s.chrono ? '✔' : '…'}</b></div></div>
          <div class="card"><svg viewBox="0 0 780 360" class="va-svg"><rect width="780" height="360" fill="#1c1917"/>${Array.from({ length: 30 }, (_, i) => `<rect x="${(i * 97) % 760}" y="${(i * 53) % 330}" width="${14 + (i * 7) % 30}" height="${20 + (i * 11) % 40}" fill="#292524"/>`).join('')}
            <path d="M90 270 L230 110 L330 230 L470 120 L530 280 L690 190 M330 230 L530 280" stroke="#57534e" stroke-width="10" fill="none" stroke-linecap="round"/>
            ${QUARTIERS.map(([k, e, nom, [x, y]]) => { const tot = TROUV.filter(t => t[1] === k).length, vus2 = TROUV.filter(t => t[1] === k && s.vus[t[0]]).length; return `<g class="va-q ${q === k ? 'sel' : ''} ${vus2 === tot ? 'fini' : ''}" data-q="${k}" transform="translate(${x},${y})"><circle r="34"/><text y="2" text-anchor="middle" font-size="26">${e}</text><text y="52" text-anchor="middle" font-size="11" class="va-nom">${nom}</text><text y="66" text-anchor="middle" font-size="10" class="va-nom">${vus2} / ${tot}</text></g>`; }).join('')}</svg></div>
          ${Q ? `<div class="card"><h3>${Q[1]} ${Q[2]}</h3><div class="rc-zones">${TROUV.filter(t => t[1] === Q[0]).map(t => `<button class="cc-item ${s.vus[t[0]] ? 'ok' : ''} ${ouvert === t[0] ? 'sel' : ''}" data-t="${t[0]}"><span>${s.vus[t[0]] ? t[2] : '⛏️'}</span><b>${s.vus[t[0]] ? t[3] : 'Fouiller ici'}</b><small>${s.vus[t[0]] ? 'examiner' : 'des décombres…'}</small></button>`).join('')}</div>
            ${T && s.vus[T[0]] ? `<div class="rc-note"><b>${T[2]} ${T[3]}</b><div>${T[4]}</div>${T[6] ? `<p>Inscription : <span class="ml-g">${T[6]}</span> ${langue ? `<br><small>Traduction (grâce à la langue des machines) : « ${traduire(T[6])} »</small>` : '<br><small class="hint">Ces signes ressemblent à ceux de la langue des machines. Si tu l\'apprends, tu pourras les lire.</small>'}</p>` : ''}</div>` : ''}</div>` : '<p class="hint">Touche un quartier sur la carte pour le fouiller.</p>'}
          ${n >= 10 ? `<div class="card"><h3>🧭 Reconstituer la chronologie</h3><p class="hint">À quelle époque de la ville appartient chaque trouvaille ?</p><div class="va-chrono">${TROUV.filter(t => s.vus[t[0]]).map(t => `<label><span>${t[2]} ${t[3]}</span><select class="cc-in" data-e="${t[0]}" ${s.chrono ? 'disabled' : ''}><option value="">?</option>${ERES.map((e, i) => `<option value="${i}" ${s.eres[t[0]] === i ? 'selected' : ''}>${e}</option>`).join('')}</select></label>`).join('')}</div>${s.chrono ? '<div class="rc-fin">✔ Chronologie reconstituée : la fondation, l\'âge d\'or, la construction du Grand Calcul, puis le départ.</div>' : '<button class="btn primary" id="va-chrono">✅ Vérifier la chronologie</button>'}</div>` : n ? `<p class="hint">Encore ${10 - n} trouvaille(s) avant de pouvoir reconstituer la chronologie.</p>` : ''}
          ${s.chrono ? `<div class="card"><h3>❓ Qu'est-il arrivé aux habitants ?</h3>${s.fin ? `<div class="rc-fin"><p>Personne n'a détruit Néo-Véra. Ses habitants ont construit une machine assez grande pour les contenir, puis ils y sont entrés, volontairement, famille après famille. La ville est vide parce que tout le monde vit… dans le Grand Nœud.</p><p>${langue ? 'Et maintenant tu sais lire leurs signes : les machines avec qui tu as dialogué dans <b>The Language of Machines</b> sont leurs descendants. Les serveurs tièdes te demandent : « serveur, habitant, vouloir ? »' : 'Les voyants des serveurs clignotent en signes. Apprends la langue des machines pour comprendre ce qu\'ils te disent.'}</p></div>` : `<div class="seg" style="flex-wrap:wrap">${HYP.map(([k, t]) => `<button data-h="${k}">${t}</button>`).join('')}</div>`}</div>` : ''}` + liens([['machine-language', '📡 The Language of Machines'], ['hangar-multiverse', '🌐 The Hangar Multiverse'], ['unknown-map', '🗺️ The Unknown Map']]);
        go(v);
        H.$$('[data-q]', v).forEach(g => g.onclick = () => { q = g.dataset.q; ouvert = null; draw(); });
        H.$$('[data-t]', v).forEach(b => b.onclick = () => { const id = b.dataset.t, s2 = st(); if (!s2.vus[id]) { s2.vus[id] = Date.now(); sv(s2); K$.gagner('va-' + id, 1); earn('premiere-fouille'); } ouvert = id; draw(); });
        H.$$('[data-e]', v).forEach(sl => sl.onchange = () => { const s2 = st(); s2.eres[sl.dataset.e] = sl.value === '' ? undefined : +sl.value; sv(s2); });
        const ch = H.$('#va-chrono', v); if (ch) ch.onclick = () => { const s2 = st(), vus = TROUV.filter(t => s2.vus[t[0]]), bons = vus.filter(t => s2.eres[t[0]] === t[5]).length; if (vus.length < TROUV.length) return draw(['faute', `Il manque encore ${TROUV.length - vus.length} trouvaille(s). Fouille tous les quartiers.`]); if (bons < vus.length) return draw(['faute', `${bons} / ${vus.length} trouvailles bien datées. Pense à l'ordre : on fonde, on prospère, on construit, on part.`]); s2.chrono = true; sv(s2); K$.gagner('va-chrono', 4); earn('archeologue-neo-vera'); log('Ville abandonnée : chronologie de Néo-Véra reconstituée'); draw(['ok', '✔ La chronologie tient.']); };
        H.$$('[data-h]', v).forEach(b => b.onclick = () => { if (b.dataset.h !== 'flux') return draw(['faute', { guerre: '✖ Aucune trace de combat, aucune maison détruite, des lits soigneusement faits…', epidemie: '✖ Pas de tombes, pas d\'hôpitaux débordés. Et le journal parle de « ne plus jamais vieillir ».', climat: '✖ Les jardins de verre sont intacts. La ville n\'a subi aucune catastrophe.' }[b.dataset.h]]); const s2 = st(); s2.fin = true; sv(s2); K$.gagner('va-fin', 6); earn('civilisation-retrouvee'); log('Ville abandonnée : le secret de Néo-Véra découvert'); H.horizons?.fin?.(); draw(['ok', '💾 Le mystère de Néo-Véra est résolu.']); });
      };
      draw();
    },
  });
})();
