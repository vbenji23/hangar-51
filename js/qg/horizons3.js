// Horizons : 41. Mission Director (créer ses propres scénarios), 42. Secret DNA (un secret codé dans l'ADN de chaque visiteur).
(() => {
  const { lire, ecrire, bulle, esc } = H.kit;
  const C = '#b45309', tete = H.kit.tete('Horizons', '🔭', C), K$ = H.kit.caisse('h51-horizons3-gains');
  const log = t => H.journal?.log('horizon', t), earn = b => H.journal?.earn(b);
  const liens = l => `<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px">${l.map(([id, t]) => `<button class="btn" data-go="${id}">${t}</button>`).join('')}</div>`;
  const go = v => H.$$('[data-go]', v).forEach(b => b.onclick = () => { location.hash = b.dataset.go; });
  const avant = H.horizons?.gains || (() => 0);
  H.horizons = Object.assign(H.horizons || {}, { gains: () => avant() + K$.total() });

  /* ======================= 41. MISSION DIRECTOR ======================= */
  const EXEMPLE = { id: 'exemple', exemple: true, titre: 'La clé USB du parking', objectif: 'Découvrir ce que contient la clé sans mettre le hangar en danger.',
    persos: [['🕵️', 'Lina', 'analyste SOC'], ['🤖', 'Atlas', 'assistant du hangar']],
    scenes: [
      { texte: 'Lina trouve une clé USB sur le parking, étiquetée « Salaires 2026 ». Atlas propose de l\'aider.', choix: [['La brancher sur son poste pour voir', 'lose'], ['L\'apporter au poste d\'analyse isolé', 1]] },
      { texte: 'Sur la machine isolée, la clé contient un seul fichier : salaires.pdf.exe.', choix: [['Double-cliquer pour l\'ouvrir', 'lose'], ['Remarquer la double extension et analyser le fichier', 2]] },
      { texte: 'L\'analyse montre un programme qui tente de contacter un serveur extérieur. Que fait Lina ?', choix: [['Prévenir l\'équipe sécurité et rédiger une alerte pour tout le personnel', 'win'], ['Jeter la clé à la poubelle sans rien dire', 'lose']] },
    ] };
  const DEST = (n, v) => v === 'win' ? '✔ Victoire' : v === 'lose' ? '✖ Échec' : `Scène ${+v + 1}`;
  const EMOJIS = ['🕵️', '🤖', '👩‍💻', '👨‍🔧', '🧑‍🚀', '👮', '🧙', '🐱', '👽', '🦊'];
  const lireTous = () => { const l = lire('h51-scenarios', []); return Array.isArray(l) ? l : []; };
  const valide = o => o && typeof o.titre === 'string' && Array.isArray(o.scenes) && o.scenes.length && o.scenes.every(s => typeof s.texte === 'string' && Array.isArray(s.choix));
  H.view('mission-director', {
    title: 'Mission Director', icon: 'mission-director', sub: 'Créer tes propres scénarios interactifs', zone: 'Horizons',
    render(v) {
      let mode = 'liste', brouillon = null, jeu = null;
      const tous = () => [EXEMPLE, ...lireTous()];
      const draw = msg => {
        let corps = '';
        if (mode === 'liste') corps = `<div class="card"><h3>🎞️ Tes scénarios</h3><div class="md-liste">${tous().map(s => `<div class="md-s"><b>${esc(s.titre)}</b><small>${s.scenes.length} scène(s) · ${s.persos.length} personnage(s)${s.exemple ? ' · exemple' : ''}</small><div class="row" style="gap:4px;flex-wrap:wrap"><button class="btn primary" data-jouer="${esc(s.id)}">▶️ Jouer</button>${s.exemple ? '' : `<button class="btn" data-modif="${esc(s.id)}">✏️ Modifier</button><button class="btn" data-suppr="${esc(s.id)}">🗑️</button>`}<button class="btn" data-export="${esc(s.id)}">📤</button></div></div>`).join('')}</div>
            <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px"><button class="btn primary" id="md-new">➕ Nouveau scénario</button><button class="btn" id="md-imp">📥 Importer</button></div><div id="md-zone"></div></div>`;
        else if (mode === 'edit') { const b = brouillon; corps = `<div class="card md-edit"><h3>✏️ ${b.id ? 'Modifier' : 'Créer'} un scénario</h3>
            <label class="ex-param">Titre<input class="cc-in" id="md-titre" maxlength="60" value="${esc(b.titre)}"></label>
            <label class="ex-param">🎯 Objectif du joueur<input class="cc-in" id="md-obj" maxlength="140" value="${esc(b.objectif)}"></label>
            <h4>🎭 Personnages</h4>${b.persos.map(([e, n, r], i) => `<div class="md-perso"><select class="cc-in" data-pe="${i}">${EMOJIS.map(x => `<option ${x === e ? 'selected' : ''}>${x}</option>`).join('')}</select><input class="cc-in" data-pn="${i}" maxlength="24" placeholder="nom" value="${esc(n)}"><input class="cc-in" data-pr="${i}" maxlength="40" placeholder="rôle" value="${esc(r)}"><button class="btn" data-px="${i}">✖</button></div>`).join('')}<button class="btn" id="md-p+" ${b.persos.length >= 6 ? 'disabled' : ''}>➕ Personnage</button>
            <h4>🎬 Scènes</h4>${b.scenes.map((s, i) => `<div class="md-scene"><b>Scène ${i + 1}${i === 0 ? ' (début)' : ''}</b><textarea class="cc-in" data-st="${i}" maxlength="400" rows="2" placeholder="Ce qui se passe…">${esc(s.texte)}</textarea>${s.choix.map(([t, d], j) => `<div class="md-choix"><input class="cc-in" data-ct="${i}|${j}" maxlength="80" placeholder="Choix ${j + 1}" value="${esc(t)}"><select class="cc-in" data-cd="${i}|${j}">${[...b.scenes.map((_, k) => k), 'win', 'lose'].map(k => `<option value="${k}" ${String(k) === String(d) ? 'selected' : ''}>→ ${DEST(0, k)}</option>`).join('')}</select></div>`).join('')}${b.scenes.length > 1 ? `<button class="btn" data-sx="${i}">Supprimer la scène</button>` : ''}</div>`).join('')}
            <button class="btn" id="md-s+" ${b.scenes.length >= 12 ? 'disabled' : ''}>➕ Scène</button>
            <div class="row" style="gap:6px;margin-top:10px"><button class="btn primary" id="md-save">💾 Enregistrer</button><button class="btn" id="md-annul">Annuler</button></div></div>`; }
        else { const s = jeu.sc, S = s.scenes[jeu.i];
          corps = `<div class="card md-jeu"><h3>🎬 ${esc(s.titre)}</h3><p class="hint">🎯 ${esc(s.objectif)}</p><div class="row" style="gap:6px;flex-wrap:wrap">${s.persos.map(([e, n, r]) => `<span class="md-badge">${esc(e)} <b>${esc(n)}</b> <small>${esc(r)}</small></span>`).join('')}</div>
            ${jeu.fin ? `<div class="rc-fin">${jeu.fin === 'win' ? '✔ <b>Objectif atteint.</b>' : '✖ <b>Échec.</b> Le scénario s\'arrête ici.'}</div><button class="btn primary" id="md-rejouer">↺ Rejouer</button>` : `<p class="md-texte">${esc(S?.texte || '(scène vide)')}</p>${(S?.choix || []).map(([t], j) => t ? `<button class="btn sf-ch" data-c="${j}">${esc(t)}</button>` : '').join('') || '<p class="hint">Cette scène n\'a aucun choix.</p>'}`}
            <button class="btn" id="md-retour">⬅️ Retour aux scénarios</button></div>`; }
        v.innerHTML = tete('mission-director', '🎬 Mission Director', 'Ici, c\'est toi qui écris les missions. Crée un scénario : un objectif, des personnages, des scènes et des choix qui mènent à d\'autres scènes, à la victoire ou à l\'échec. Joue-le, puis exporte-le pour le faire jouer à quelqu\'un d\'autre.') + bulle(msg) + corps + liens([['atlas-director', '🎬 Atlas Director'], ['living-document', '📜 The Living Document'], ['commander-51', '🎖️ COMMANDER 51']].filter(l => H.views[l[0]]));
        go(v); lier();
      };
      const lier = () => {
        const trouve = id => tous().find(s => s.id === id);
        H.$$('[data-jouer]', v).forEach(b => b.onclick = () => { jeu = { sc: trouve(b.dataset.jouer), i: 0, fin: null }; mode = 'jeu'; draw(); });
        H.$$('[data-modif]', v).forEach(b => b.onclick = () => { brouillon = JSON.parse(JSON.stringify(trouve(b.dataset.modif))); mode = 'edit'; draw(); });
        H.$$('[data-suppr]', v).forEach(b => b.onclick = () => { if (!confirm('Supprimer ce scénario ?')) return; ecrire('h51-scenarios', lireTous().filter(s => s.id !== b.dataset.suppr)); draw(['ok', 'Scénario supprimé.']); });
        H.$$('[data-export]', v).forEach(b => b.onclick = () => { const s = { ...trouve(b.dataset.export) }; delete s.exemple; H.$('#md-zone', v).innerHTML = `<p class="hint">Copie ce texte et envoie-le : il suffit de le coller dans « Importer ».</p><textarea class="cc-in md-json" rows="6" readonly>${esc(JSON.stringify(s))}</textarea>`; H.$('.md-json', v).select(); });
        const nw = H.$('#md-new', v); if (nw) nw.onclick = () => { brouillon = { id: '', titre: '', objectif: '', persos: [['🕵️', '', '']], scenes: [{ texte: '', choix: [['', 'win'], ['', 'lose']] }] }; mode = 'edit'; draw(); };
        const im = H.$('#md-imp', v); if (im) im.onclick = () => { H.$('#md-zone', v).innerHTML = `<textarea class="cc-in" id="md-in" rows="5" placeholder="Colle ici le texte d'un scénario exporté"></textarea><button class="btn primary" id="md-in-ok">📥 Importer</button>`; H.$('#md-in-ok', v).onclick = () => { let o; try { o = JSON.parse(H.$('#md-in', v).value); } catch { return draw(['faute', 'Ce texte n\'est pas un scénario valide.']); } if (!valide(o)) return draw(['faute', 'Ce texte n\'est pas un scénario valide.']); o.id = 's' + Date.now(); o.persos = Array.isArray(o.persos) ? o.persos.slice(0, 6).map(p => [String(p[0] || '🕵️').slice(0, 4), String(p[1] || '').slice(0, 24), String(p[2] || '').slice(0, 40)]) : []; o.objectif = String(o.objectif || '').slice(0, 140); o.titre = o.titre.slice(0, 60); o.scenes = o.scenes.slice(0, 12).map(s => ({ texte: String(s.texte).slice(0, 400), choix: s.choix.slice(0, 2).map(c => [String(c[0] || '').slice(0, 80), c[1] === 'win' || c[1] === 'lose' ? c[1] : Math.max(0, Math.min(11, +c[1] || 0))]) })); ecrire('h51-scenarios', [...lireTous(), o].slice(-20)); draw(['ok', `📥 « ${o.titre} » importé.`]); }; };
        // éditeur
        const b = brouillon, set = (sel, f) => H.$$(sel, v).forEach(i => i.onchange = i.oninput = () => f(i));
        if (mode === 'edit') {
          set('#md-titre', i => b.titre = i.value); set('#md-obj', i => b.objectif = i.value);
          set('[data-pe]', i => b.persos[+i.dataset.pe][0] = i.value); set('[data-pn]', i => b.persos[+i.dataset.pn][1] = i.value); set('[data-pr]', i => b.persos[+i.dataset.pr][2] = i.value);
          set('[data-st]', i => b.scenes[+i.dataset.st].texte = i.value);
          set('[data-ct]', i => { const [s, c] = i.dataset.ct.split('|'); b.scenes[s].choix[c][0] = i.value; });
          H.$$('[data-cd]', v).forEach(i => i.onchange = () => { const [s, c] = i.dataset.cd.split('|'); b.scenes[s].choix[c][1] = i.value === 'win' || i.value === 'lose' ? i.value : +i.value; });
          H.$$('[data-px]', v).forEach(x => x.onclick = () => { b.persos.splice(+x.dataset.px, 1); draw(); });
          H.$$('[data-sx]', v).forEach(x => x.onclick = () => { const k = +x.dataset.sx; b.scenes.splice(k, 1); b.scenes.forEach(s => s.choix.forEach(c => { if (typeof c[1] === 'number') c[1] = c[1] === k ? 'lose' : c[1] > k ? c[1] - 1 : c[1]; })); draw(); });
          H.$('#md-p\\+', v).onclick = () => { b.persos.push([EMOJIS[b.persos.length % EMOJIS.length], '', '']); draw(); };
          H.$('#md-s\\+', v).onclick = () => { b.scenes.push({ texte: '', choix: [['', 'win'], ['', 'lose']] }); draw(); };
          H.$('#md-annul', v).onclick = () => { mode = 'liste'; draw(); };
          H.$('#md-save', v).onclick = () => { if (!b.titre.trim()) return draw(['faute', 'Donne un titre à ton scénario.']); if (!b.scenes[0].texte.trim()) return draw(['faute', 'La première scène est vide.']); const l = lireTous(); if (!b.id) { b.id = 's' + Date.now(); l.push(b); } else l.splice(l.findIndex(s => s.id === b.id), 1, b); ecrire('h51-scenarios', l.slice(-20)); K$.gagner('md-cree', 2); log('Mission Director : scénario « ' + b.titre + ' » enregistré'); mode = 'liste'; draw(['ok', '💾 Scénario enregistré. Joue-le pour le tester !']); };
        }
        H.$$('[data-c]', v).forEach(x => x.onclick = () => { const d = jeu.sc.scenes[jeu.i].choix[+x.dataset.c][1]; if (d === 'win' || d === 'lose') { jeu.fin = d; if (d === 'win' && !jeu.sc.exemple && jeu.sc.scenes.length >= 3) { earn('metteur-en-scene'); K$.gagner('md-win', 4); } else if (d === 'win') K$.gagner('md-ex', 1); } else jeu.i = Math.min(+d, jeu.sc.scenes.length - 1); draw(); });
        const rj = H.$('#md-rejouer', v); if (rj) rj.onclick = () => { jeu.i = 0; jeu.fin = null; draw(); };
        const rt = H.$('#md-retour', v); if (rt) rt.onclick = () => { mode = 'liste'; draw(); };
      };
      draw();
    },
  });

  /* ======================= 42. SECRET DNA ======================= */
  const B = 'UCAG', CODONS = [...B].flatMap(a => [...B].flatMap(b => [...B].map(c => a + b + c)));
  const STOPS = ['UAA', 'UAG', 'UGA'], SYMB = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ ';
  const TABLE = (() => { const t = { AUG: '▶', UAA: '■', UAG: '■', UGA: '■' }; const libres = CODONS.filter(c => !t[c]); libres.forEach((c, i) => { t[c] = i < 54 ? SYMB[i % 27] : ' '; }); return t; })();
  const PARLETTRE = {}; Object.entries(TABLE).forEach(([c, l]) => (PARLETTRE[l] = PARLETTRE[l] || []).push(c));
  const SECRETS = [
    ['OCTET DORT DANS LA BAIE SEPT', 'unseen-visitor', '😺 The Unseen Visitor'],
    ['LE CUBE NOIR CACHE UN PASSAGE', 'black-cube', '⬛ The Black Cube'],
    ['ATLAS A UNE SOEUR NOMMEE OMBRE', 'atlas-shadow', '🌑 Atlas Shadow'],
    ['LE FONDATEUR A ECRIT DOUZE PAGES', 'journal-fondateur', '📔 Journal du fondateur'],
    ['ECHO ECOUTE GENESIS UN', 'first-contact', '🌌 First Contact'],
    ['LA PORTE QUARANTE DEUX EXISTE', 'porte-42', '🚪 La porte 42'],
    ['LE SECTEUR TREIZE NEST SUR AUCUN PLAN', 'secteur-13', '🗂️ Secteur 13'],
    ['LA TOUR CACHE CINQUANTE ET UN ETAGES', 'impossible-tower', '🗼 The Impossible Tower'],
  ];
  const COMP_ARN = { A: 'U', U: 'A', C: 'G', G: 'C' }, ADN_DE_ARN = { U: 'A', A: 'T', C: 'G', G: 'C' };
  const adn = () => { let a = lire('h51-adn', null); if (!a || typeof a.graine !== 'number') { a = { graine: Math.floor(Math.random() * 1e9), etape: 0 }; ecrire('h51-adn', a); } return a; };
  const arnDe = a => { const r = H.kit.rng('adn' + a.graine), S = SECRETS[a.graine % SECRETS.length]; return { S, codons: ['AUG', ...[...S[0]].map(ch => { const l = PARLETTRE[ch]; return l[Math.floor(r() * l.length)]; }), 'UAA'] }; };
  const norm = t => String(t).toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Z ]/g, '').replace(/\s+/g, ' ').trim();
  H.view('secret-dna', {
    title: 'Secret DNA', icon: 'secret-dna', sub: 'Un secret codé dans l\'ADN de chaque visiteur', zone: 'Horizons',
    render(v) {
      const draw = msg => {
        const a = adn(), { S, codons } = arnDe(a), arn = codons.join(''), brin = [...arn].map(x => ADN_DE_ARN[x]).join(''), debut = brin.slice(0, 12);
        const groupe = s => s.match(/.{1,3}/g).join(' ');
        v.innerHTML = tete('secret-dna', '🧬 Secret DNA', 'À ta première visite, le hangar t\'a attribué un ADN unique. Personne d\'autre n\'a le même. Caché dedans, un secret : un seul, différent selon les visiteurs. Pour le lire, fais comme une cellule : transcris l\'ADN en ARN, puis traduis l\'ARN codon par codon.') + bulle(msg) + `
          <div class="card"><h3>🧬 Ton brin d'ADN (brin matrice, lu de 3′ vers 5′)</h3><pre class="dn-brin">${groupe(brin)}</pre><p class="hint">Empreinte de ton ADN : n° ${String(a.graine).padStart(9, '0')}</p></div>
          ${a.etape === 0 ? `<div class="card"><h3>1. Transcription : ADN → ARN</h3><p>L'ARN est la copie complémentaire du brin matrice : <b>A → U</b>, <b>T → A</b>, <b>C → G</b>, <b>G → C</b>. Transcris les 12 premières bases :</p><pre class="dn-brin">${groupe(debut)}</pre><input class="cc-in dn-in" id="dn-t" maxlength="16" placeholder="ex. AUG ..."><button class="btn primary" id="dn-t-ok">Vérifier</button></div>`
          : `<div class="card"><h3>${a.etape >= 2 ? '✔' : '2.'} Traduction : ARN → message</h3><pre class="dn-brin dn-arn">${codons.map(c => `<span class="${c === 'AUG' ? 'st' : STOPS.includes(c) ? 'sp' : ''}">${c}</span>`).join(' ')}</pre>
            <p>Chaque groupe de trois lettres (un <b>codon</b>) correspond à une lettre, grâce au code ci-dessous. <b>AUG</b> = début, <b>UAA / UAG / UGA</b> = fin. Plusieurs codons peuvent donner la même lettre : c'est pour ça que deux visiteurs avec le même secret n'ont pas le même ADN.</p>
            <div class="dn-table">${[...B].map(x => `<div><b>${x}··</b>${CODONS.filter(c => c[0] === x).map(c => `<span><code>${c}</code>${TABLE[c] === ' ' ? '␣' : TABLE[c]}</span>`).join('')}</div>`).join('')}</div>
            ${a.etape >= 2 ? `<div class="rc-fin">🔓 Ton secret : « <b>${S[0]}</b> »<br>Il concerne une salle : <button class="btn" data-go="${S[1]}">${S[2]}</button></div>` : `<input class="cc-in dn-in" id="dn-m" placeholder="Le message déchiffré"><button class="btn primary" id="dn-m-ok">🔓 Révéler</button>`}</div>`}` + liens([['biotech', '🧪 Biotechnologie'], ['succes-secrets', '🗝️ Succès secrets'], ['atlas-secrets', '🗝️ Atlas Secrets']]);
        go(v);
        const t = H.$('#dn-t', v); if (t) H.$('#dn-t-ok', v).onclick = () => { const x = t.value.toUpperCase().replace(/[^ACGUT]/g, '').replace(/T/g, '?'); const att = arn.slice(0, 12); if (x !== att) { const i = [...att].findIndex((c, k) => x[k] !== c); return draw(['faute', i < 0 || i >= x.length ? `✖ Il manque des bases (il en faut 12).` : `✖ Erreur à la base n° ${i + 1} : en face d'un « ${debut[i]} », l'ARN porte un « ${att[i]} ». (Il n'y a pas de T dans l'ARN : il est remplacé par U.)`]); } const a2 = adn(); a2.etape = 1; ecrire('h51-adn', a2); K$.gagner('dn-t', 2); draw(['ok', '✔ Transcription correcte. La cellule a fait le reste : voici ton ARN complet.']); };
        const m = H.$('#dn-m', v); if (m) H.$('#dn-m-ok', v).onclick = () => { if (norm(m.value) !== S[0]) { const bon = [...norm(m.value)].filter((c, i) => c === S[0][i]).length; return draw(['faute', `✖ Pas encore : ${bon} lettre(s) bien placée(s) sur ${S[0].length}. Les espaces comptent (codon ␣).`]); } const a2 = adn(); a2.etape = 2; ecrire('h51-adn', a2); earn('adn-dechiffre'); K$.gagner('dn', 4); log('Secret DNA : secret personnel déchiffré'); draw(['ok', '🧬 Ton ADN a parlé.']); };
      };
      draw();
    },
  });
})();
