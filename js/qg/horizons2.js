// Horizons (2/2) : 38. The Living Document, 39. The Hangar Auction.
(() => {
  const { lire, ecrire, bulle, esc, hash } = H.kit;
  const C = '#b45309', tete = H.kit.tete('Horizons', '🔭', C), K$ = H.kit.caisse('h51-horizons2-gains');
  const log = t => H.journal?.log('horizon', t), earn = b => H.journal?.earn(b);
  const go = v => H.$$('[data-go]', v).forEach(b => b.onclick = () => { location.hash = b.dataset.go; });
  const garde = (v, id) => { const j = {}; v._jeton = j; return () => v._jeton === j && H.current === id; };
  const liens = l => `<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px">${l.map(([id, t]) => `<button class="btn" data-go="${id}">${t}</button>`).join('')}</div>`;
  const avant = H.horizons?.gains || (() => 0), finH = () => H.horizons?.fin?.();
  H.horizons = Object.assign(H.horizons || {}, { gains: () => avant() + K$.total() });
  const L = k => lire(k, {});

  /* ======================= 38. THE LIVING DOCUMENT ======================= */
  const lune = d => { const p = ((d / 864e5 - 10.5) % 29.53 + 29.53) % 29.53; return p < 1.8 ? ['🌑', 'nouvelle lune'] : p < 7.4 ? ['🌒', 'premier croissant'] : p < 9.2 ? ['🌓', 'premier quartier'] : p < 14 ? ['🌔', 'lune gibbeuse'] : p < 16 ? ['🌕', 'pleine lune'] : p < 21.6 ? ['🌖', 'lune décroissante'] : p < 23.4 ? ['🌗', 'dernier quartier'] : ['🌘', 'dernier croissant']; };
  const NOTES = ['Les baies du fond ont besoin d\'un dépoussiérage. Personne ne s\'est porté volontaire.', 'Rappel : un mot de passe long vaut mieux qu\'un mot de passe compliqué.', 'Quelqu\'un a encore laissé un terminal déverrouillé. Le chat l\'a remarqué avant nous.', 'La machine à café refait des siennes. Atlas affirme que ce n\'est pas lui.', 'Le registre est relu chaque nuit par une main inconnue. Il change parfois tout seul.', 'Penser à tester les sauvegardes : une sauvegarde jamais testée n\'existe pas.', 'Le pouls du hangar est régulier aujourd\'hui. C\'est bon signe.'];
  const ENIGMES = [
    ['phrase', () => true, 'Je suis long, je n\'ai pas forcément de symbole, et pourtant je résiste mieux que « P@ss1 ». Qui suis-je ?', /phrase de passe|passphrase|phrase/],
    ['nuit', () => { const h = new Date().getHours(); return h >= 20 || h < 7; }, 'Écrit à l\'encre invisible, lisible seulement la nuit : « Je compte les secondes depuis 1970, et sur 32 bits je m\'arrêterai en 2038. » Que suis-je ?', /compteur|horloge|time|timestamp|temps unix|epoch/],
    ['explorateur', () => (H.journal?.data?.stats?.visited || []).length >= 50, 'Apparu quand tu as exploré cinquante salles : « Je suis partout dans le hangar, je n\'ai pas de corps, et une ombre me contredit. » Qui suis-je ?', /atlas/],
    ['succes', () => Object.keys(H.journal?.data?.badges || {}).length >= 60, 'Apparu quand tu as obtenu soixante succès : « Je chiffre tout, je laisse une note, et je demande de l\'argent pour rendre la clé. » Qui suis-je ?', /ran[cç]ongiciel|ransomware|ran[cç]on/],
  ];
  const sections = () => {
    const d = new Date(), j = Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 864e5), P = H.pouls, ev = (H.journal?.data?.events || []).filter(e => e.type !== 'visite').slice(0, 5), lu = lune(d), S = [];
    S.push(['entete', '📅 Ce jour', `${d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}. ${lu[0]} ${lu[1]}. Pouls du hangar : ${P ? `${P.bpm} battements par minute (${{ repos: 'au repos', normal: 'normal', vif: 'vif', alerte: 'incident en cours' }[P.etat]})` : 'inconnu'}.`]);
    S.push(['note', '🖋️ Note du jour', d.getMonth() === 11 && d.getDate() === 24 ? 'Veille de Noël. Le sapin du foyer clignote au rythme du pouls du hangar. Quelqu\'un a laissé une gamelle de lait près du data center, avec un ruban.' : d.getMonth() === 11 && d.getDate() === 25 ? 'Joyeux Noël au hangar. Atlas a écrit un poème pour Ombre. Ombre l\'a corrigé.' : d.getMonth() === 0 && d.getDate() === 1 ? 'Bonne année ! Les compteurs repartent à zéro… sauf celui de 1970.' : NOTES[j % NOTES.length]]);
    S.push(['journal', '🧾 Derniers événements consignés', ev.length ? ev.map(e => '· ' + esc(e.text)).join('<br>') : 'Le registre est encore vierge de tes actions.']);
    const rum = [];
    if (L('h51-unseen').fini) rum.push('Une petite chatte grise, Octet, a été adoptée. Elle a sa chatière près du data center.');
    if (L('h51-societe').initie) rum.push('On murmure qu\'un nouveau membre a rejoint le cercle ⟁.');
    if (L('h51-awakening').fin) rum.push('Un vieux programme, A-0, a été réveillé. Il salue les techniciens comme autrefois.');
    if (L('h51-langue').dial >= 3) rum.push('Une ligne de signes est apparue au bas du registre : ⌬⍜ ⟡ ⟟. Les machines parlent de toi.');
    if (L('h51-multivers2').actif) rum.push('Le registre a une drôle d\'allure aujourd\'hui : il semble venir d\'une autre version du hangar.');
    if (L('h51-papillon').branches && Object.keys(L('h51-papillon').branches).length) rum.push(`Quelqu'un a exploré ${Object.keys(L('h51-papillon').branches).length} histoire(s) possible(s) du hangar. Le registre en garde la trace.`);
    S.push(['rumeurs', '👂 Rumeurs du hangar', rum.length ? rum.join('<br>') : 'Pas de rumeur pour l\'instant. Le hangar attend que tu fasses parler de toi.']);
    ENIGMES.forEach(([k, cond, t]) => { if (cond()) S.push(['enigme-' + k, '🧩 Énigme', t]); });
    const marges = L('h51-registre').marges || []; if (marges.length) S.push(['marges', '✏️ Notes dans la marge', marges.map(m => `« ${esc(m.t)} » <small>(${new Date(m.d).toLocaleDateString('fr-FR')})</small>`).join('<br>')]);
    return S;
  };
  H.view('living-document', {
    title: 'The Living Document', icon: 'living-document', sub: 'Un registre qui change selon les événements', zone: 'Horizons',
    render(v) {
      const draw = msg => {
        const S = sections(), reg = Object.assign({ hachages: {}, revisions: [], resolues: {}, marges: [] }, L('h51-registre')), changes = [];
        S.forEach(([k, , c]) => { const h = hash(c); if (reg.hachages[k] !== undefined && reg.hachages[k] !== h) changes.push(k); if (reg.hachages[k] === undefined && Object.keys(reg.hachages).length) changes.push(k); });
        const nouveau = new Set(changes);
        if (changes.length) { reg.revisions.unshift({ d: Date.now(), s: changes.map(k => S.find(x => x[0] === k)[1]) }); reg.revisions = reg.revisions.slice(0, 20); earn('document-vivant'); }
        S.forEach(([k, , c]) => { reg.hachages[k] = hash(c); }); ecrire('h51-registre', reg);
        v.innerHTML = tete('living-document', '📜 The Living Document', 'Le Registre du Hangar n\'est jamais deux fois le même. Il se réécrit selon l\'heure, la lune, le pouls du hangar, tes actions et ce que tu as découvert ailleurs. Des énigmes y apparaissent quand certaines conditions sont réunies.') + bulle(msg) + `
          <div class="ld-page">${S.map(([k, t, c]) => `<section class="ld-sec ${nouveau.has(k) ? 'neuf' : ''} ${k.startsWith('enigme') ? 'ld-enig' : ''}"><h3>${t}${nouveau.has(k) ? ' <em>modifié</em>' : ''}</h3><p>${c}</p>${k.startsWith('enigme-') ? (() => { const id = k.slice(7); return reg.resolues[id] ? '<p class="ld-ok">✔ Résolue.</p>' : `<div class="row" style="gap:6px"><input class="cc-in" data-r="${id}" placeholder="ta réponse" style="flex:1"><button class="btn" data-ok="${id}">✒️ Écrire</button></div>`; })() : ''}</section>`).join('')}
            <section class="ld-sec"><h3>✏️ Écrire dans la marge</h3><div class="row" style="gap:6px"><input class="cc-in" id="ld-m" maxlength="80" placeholder="Une note pour le registre…" style="flex:1"><button class="btn" id="ld-mok">✒️ Ajouter</button></div></section></div>
          <div class="card"><h3>🕰️ Révisions du registre (${reg.revisions.length})</h3>${reg.revisions.length ? `<ul class="uf-ev">${reg.revisions.map(r => `<li><small>${new Date(r.d).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })}</small> ${r.s.map(esc).join(', ')}</li>`).join('')}</ul>` : '<p class="hint">Première lecture. Reviens plus tard : le registre aura changé.</p>'}<p class="hint">Énigmes résolues : ${Object.keys(reg.resolues).length} / ${ENIGMES.length}. Certaines n'apparaissent qu'à certaines heures ou après certains exploits.</p></div>` + liens([['room-remembers', '🕯️ The Room That Remembers'], ['hangar-pulse', '💓 Hangar Pulse'], ['archives', '🗄️ Archives']]);
        go(v);
        H.$$('[data-ok]', v).forEach(b => b.onclick = () => { const id = b.dataset.ok, E = ENIGMES.find(e => e[0] === id), val = H.$(`[data-r="${id}"]`, v).value.trim().toLowerCase(); if (!E[3].test(val)) return draw(['faute', '✖ L\'encre ne prend pas. Ce n\'est pas la bonne réponse.']); const r = Object.assign({ resolues: {} }, L('h51-registre')); r.resolues[id] = Date.now(); ecrire('h51-registre', r); K$.gagner('ld-' + id, 3); log('The Living Document : une énigme du registre résolue'); if (Object.keys(r.resolues).length === ENIGMES.length) { earn('enigmes-du-registre'); finH(); } draw(['ok', '✔ La réponse s\'imprime dans le registre.']); });
        H.$('#ld-mok', v).onclick = () => { const t = H.$('#ld-m', v).value.trim().slice(0, 80); if (!t) return; const r = Object.assign({ marges: [] }, L('h51-registre')); r.marges = [{ t, d: Date.now() }, ...(r.marges || [])].slice(0, 6); ecrire('h51-registre', r); draw(['ok', '✏️ Ta note est dans la marge.']); };
      };
      draw();
    },
  });

  /* ======================= 39. THE HANGAR AUCTION ======================= */
  const LOTS = [
    ['clavier3', '⌨️', 'Prototype de clavier à trois touches', 'Conçu en 1979 pour taper uniquement en binaire… et une touche « Entrée ».', 18, null],
    ['badge79', '🪪', 'Le premier badge en plastique (1979)', 'Avant lui, on entrait au hangar en montrant sa carte d\'identité au gardien.', 25, null],
    ['minibaie', '🗄️', 'Baie de serveurs miniature fonctionnelle', 'Une vraie baie au 1/10e. Ses voyants clignotent au rythme du pouls du hangar.', 40, null],
    ['lunettes', '🥽', 'Lunettes de réalité augmentée v0.1', 'Elles affichent une seule information : l\'heure. Elles pèsent 900 grammes.', 30, null],
    ['bocal', '🫙', 'Bocal de bits oubliés', 'Des bits récupérés dans des disques effacés trop vite. Certains sont encore à 1.', 12, null],
    ['carnet71', '📓', 'Le carnet de câblage de 1971', 'Tous les câbles du premier hangar, dessinés à la main.', 55, ['Pour voir ce lot : combien d\'adresses utilisables dans un réseau en /30 ?', /^2$/]],
    ['holo', '💠', 'Fragment d\'hologramme stabilisé', 'Un morceau de lumière qui ne s\'éteint plus depuis une expérience ratée.', 75, ['Pour voir ce lot : en hexadécimal, que vaut 0xFF en décimal ?', /^255$/]],
    ['atlas0', '🤖', 'Le prototype ATLAS-0', 'Une boîte métallique avec un seul haut-parleur. La toute première voix d\'Atlas.', 110, ['Pour voir ce lot : quel port utilise SSH par défaut ?', /^22$/]],
  ];
  const RIVAUX = [['Mme Varenne', '🎩', 'collectionneuse'], ['Dr Okonkwo', '🔬', 'chercheur'], ['Fondation Sigma', '🏛️', 'musée'], ['◐', '◐', 'enchérisseur anonyme']];
  const enc = () => Object.assign({ gagnes: {}, perdus: {}, ouverts: {}, encheres: 0 }, lire('h51-encheres', {}));
  H.view('hangar-auction', {
    title: 'The Hangar Auction', icon: 'hangar-auction', sub: 'Des enchères de prototypes et d\'artefacts', zone: 'Horizons',
    render(v) {
      const ok = garde(v, 'hangar-auction'); let A = null, tm = null;
      const solde = () => H.boutique?.solde?.() ?? 0;
      const lancer = id => { const lot = LOTS.find(l => l[0] === id); A = { lot, prix: lot[4], meneur: null, temps: 15, histo: [], rivaux: RIVAUX.map(r => ({ r, max: Math.round(lot[4] * (1.1 + Math.random() * 1.1)) })) }; boucle(); draw(); };
      const finir = () => { clearInterval(tm); const s = enc(), lot = A.lot; if (A.meneur === 'toi') { if (H.boutique?.debiter?.(A.prix, `🔨 ${lot[2]} (enchères)`)) { s.gagnes[lot[0]] = A.prix; earn('adjuge'); if (lot[5]) earn('collection-rare'); K$.gagner('au-' + lot[0], 2); log(`The Hangar Auction : ${lot[2]} adjugé pour ${A.prix} €`); finH(); ecrire('h51-encheres', s); A = null; return draw(['ok', `🔨 Adjugé ! ${lot[1]} ${lot[2]} est à toi pour ${s.gagnes[lot[0]]} €.`]); } A = null; return draw(['faute', '✖ Ton porte-monnaie ne suffisait plus : la vente est annulée.']); } s.perdus[lot[0]] = A.meneur ? A.meneur.r[0] : '—'; ecrire('h51-encheres', s); const m = A.meneur; A = null; draw(['info', m ? `🔨 Adjugé à ${m.r[1]} ${m.r[0]} (${m.r[2]}).` : 'Personne n\'a enchéri.']); };
      const boucle = () => { clearInterval(tm); tm = setInterval(() => { if (!ok() || !A) return clearInterval(tm); A.temps--; if (A.temps > 2 && Math.random() < .35) { const cands = A.rivaux.filter(x => x !== A.meneur && x.max >= A.prix + 5); if (cands.length) { const c = cands[Math.floor(Math.random() * cands.length)], inc = [5, 5, 10][Math.floor(Math.random() * 3)]; A.prix = Math.min(c.max, A.prix + inc); A.meneur = c; A.temps = Math.max(A.temps, 6); A.histo.unshift(`${c.r[1]} ${c.r[0]} : ${A.prix} €`); } } if (A.temps <= 0) return finir(); maj(); }, 1000); };
      const maj = () => { const p = H.$('#au-prix', v), t = H.$('#au-t', v), h = H.$('#au-h', v), m = H.$('#au-m', v); if (p) p.textContent = A.prix + ' €'; if (t) { t.textContent = A.temps + ' s'; t.classList.toggle('urgent', A.temps <= 4); } if (m) m.innerHTML = A.meneur === 'toi' ? '👤 <b>Toi</b>' : A.meneur ? `${A.meneur.r[1]} ${A.meneur.r[0]}` : '—'; if (h) h.innerHTML = A.histo.slice(0, 8).map(x => `<li>${x}</li>`).join(''); };
      const draw = msg => {
        const s = enc();
        v.innerHTML = tete('hangar-auction', '🔨 The Hangar Auction', 'Une fois par saison, le hangar vend aux enchères des objets expérimentaux, des prototypes ratés et des artefacts rares. Face à toi : des collectionneurs, un chercheur, un musée… et un enchérisseur anonyme. Certains lots ne se dévoilent qu\'à ceux qui résolvent leur énigme. Tu paies avec ton porte-monnaie de la boutique.') + bulle(msg) + `
          <div class="ev-niveau"><div><small>Porte-monnaie</small><b>${solde()} €</b></div><div><small>Lots remportés</small><b>${Object.keys(s.gagnes).length} / ${LOTS.length}</b></div><div><small>Enchères portées</small><b>${s.encheres}</b></div></div>
          ${A ? `<div class="card au-salle"><div class="au-lot"><span>${A.lot[1]}</span><div><b>${A.lot[2]}</b><p>${A.lot[3]}</p></div></div><div class="au-tab"><div><small>Prix actuel</small><b id="au-prix">${A.prix} €</b></div><div><small>Meilleure offre</small><span id="au-m">—</span></div><div><small>Fin dans</small><b id="au-t">${A.temps} s</b></div></div>
            <div class="row" style="gap:6px;flex-wrap:wrap">${[5, 10, 20].map(n => `<button class="btn primary" data-b="${n}">✋ +${n} €</button>`).join('')}<button class="btn" id="au-pass">🙅 Je passe</button></div><ul class="uf-ev" id="au-h"></ul></div>` : ''}
          <div class="au-lots">${LOTS.map(l => { const g = s.gagnes[l[0]], p = s.perdus[l[0]], verr = l[5] && !s.ouverts[l[0]]; return `<div class="au-carte ${g ? 'gagne' : ''} ${verr ? 'verr' : ''}"><span>${verr ? '🔒' : l[1]}</span><b>${verr ? 'Lot mystère' : l[2]}</b><small>${verr ? l[5][0] : l[3]}</small><em>Mise à prix : ${l[4]} €</em>${g ? `<div class="ld-ok">✔ À toi (${g} €)</div>` : verr ? `<div class="row" style="gap:4px"><input class="cc-in" data-e="${l[0]}" placeholder="réponse" style="flex:1"><button class="btn" data-eo="${l[0]}">🔓</button></div>` : p ? `<div class="hint">Vendu à ${esc(p)}</div><button class="btn" data-l="${l[0]}" ${A ? 'disabled' : ''}>🔁 Remis en vente</button>` : `<button class="btn" data-l="${l[0]}" ${A ? 'disabled' : ''}>🔨 Ouvrir les enchères</button>`}</div>`; }).join('')}</div>` + liens([['boutique', '🛒 Boutique'], ['artifact-hunt', '🏺 The Artifact Hunt'], ['prototype-registry', '🗂️ Prototype Registry']]);
        go(v);
        H.$$('[data-l]', v).forEach(b => b.onclick = () => lancer(b.dataset.l));
        H.$$('[data-eo]', v).forEach(b => b.onclick = () => { const l = LOTS.find(x => x[0] === b.dataset.eo); if (!l[5][1].test(H.$(`[data-e="${l[0]}"]`, v).value.trim())) return draw(['faute', '✖ Le commissaire-priseur secoue la tête.']); const s2 = enc(); s2.ouverts[l[0]] = 1; ecrire('h51-encheres', s2); draw(['ok', `🔓 Lot dévoilé : ${l[1]} ${l[2]}.`]); });
        H.$$('[data-b]', v).forEach(b => b.onclick = () => { const n = +b.dataset.b, prix = A.prix + n; if (A.meneur === 'toi') return H.toast?.('Tu as déjà la meilleure offre.'); if (prix > solde()) return H.toast?.(`💸 Il te faudrait ${prix} €. Tu en as ${solde()}.`); A.prix = prix; A.meneur = 'toi'; A.temps = Math.max(A.temps, 6); A.histo.unshift(`👤 Toi : ${prix} €`); const s2 = enc(); s2.encheres++; ecrire('h51-encheres', s2); earn('premiere-enchere'); maj(); });
        const ps = H.$('#au-pass', v); if (ps) ps.onclick = () => { A.temps = Math.min(A.temps, 2); maj(); };
        if (A) maj();
      };
      draw();
    },
  });
})();
