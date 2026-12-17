// L'atelier de fabrication : avec les matériaux rapportés par le drone de reconnaissance, on fabrique
// de l'équipement (qui améliore le drone ou ouvre le sous-sol secret) et des objets pour personnaliser son poste.
(() => {
  const KEY = 'h51-fabrication';
  const load = () => { try { return { faits: {}, fond: 'nuit', ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { faits: {}, fond: 'nuit' }; } };
  const save = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };

  // [id, emoji, nom, effet, recette, catégorie]
  const RECETTES = [
    ['batterie', '🔋', 'Batterie longue durée', 'Le drone de reconnaissance fait 2 sorties de plus par jour.', { cellule: 2, cable: 1, vis: 2 }, 'equip'],
    ['thermique', '🌡️', 'Caméra thermique', 'Le drone trouve deux fois plus d\'objets rares et de fragments de plan.', { lentille: 1, puce: 2, antenne: 1 }, 'equip'],
    ['passe', '🗝️', 'Passe-partout du sous-sol', 'Ouvre la porte du sous-sol secret, même sans avoir fini les missions.', { frag: 3, aimant: 2, puce: 1 }, 'equip'],
    ['ecran2', '🖥️', 'Second écran', 'Un deuxième moniteur sur ton poste. Les analystes ne s\'en passent plus.', { puce: 2, cable: 2, vis: 2 }, 'poste'],
    ['clavier', '⌨️', 'Clavier mécanique RGB', 'Il clignote en arc-en-ciel. Indispensable, évidemment.', { puce: 1, vis: 3, cable: 1 }, 'poste'],
    ['lampe', '💡', 'Lampe d\'architecte', 'Une lampe articulée pour les nuits de garde.', { cellule: 1, cable: 1, vis: 1 }, 'poste'],
    ['antenne', '📻', 'Antenne radioamateur', 'Sur le bureau, elle capte (peut-être) Hangar FM.', { antenne: 2, cable: 1 }, 'poste'],
    ['cactus', '🌵', 'Cactus de bureau', 'Paraît-il qu\'il absorbe les ondes. Ce n\'est pas prouvé, mais il est mignon.', { aimant: 1, vis: 1 }, 'poste'],
    ['trophee', '🏆', 'Trophée en quartz', 'Le trophée du meilleur bricoleur du hangar.', { quartz: 2, vis: 2 }, 'poste'],
  ];
  const FONDS = { nuit: ['Nuit', '#0f1b33', '#22406e'], matrix: ['Matrix', '#03140a', '#0b4d24'], coucher: ['Coucher de soleil', '#3a1630', '#c0553b'], hangar: ['Hangar 51', '#1d1f22', '#a8862a'] };
  const a = id => !!load().faits[id];

  const stock = () => { const r = H.reco?.load() || { mat: {}, frag: 0 }; return { ...r.mat, frag: r.frag }; };
  const nomMat = k => k === 'frag' ? ['🗺️', 'Fragment de plan'] : (H.reco?.MAT[k] || ['?', k]);
  const possible = rec => { const st = stock(); return Object.entries(rec).every(([k, q]) => (st[k] || 0) >= q); };

  function fabriquer(r) {
    const [id, e, n, , rec] = r; if (a(id) || !possible(rec)) return false;
    const rs = H.reco.load(); Object.entries(rec).forEach(([k, q]) => { if (k === 'frag') rs.frag -= q; else rs.mat[k] -= q; }); H.reco.save(rs);
    const s = load(); s.faits[id] = Date.now(); save(s);
    H.journal?.log('fabrication', `Atelier de fabrication : ${e} ${n} fabriqué`); H.journal?.earn('fabricant');
    if (RECETTES.filter(x => x[5] === 'poste').every(x => s.faits[x[0]])) H.journal?.earn('poste-complet');
    return true;
  }

  // le poste de travail, dessiné avec les objets fabriqués
  function poste() {
    const s = load(), f = s.faits, [, c1, c2] = FONDS[s.fond] || FONDS.nuit;
    const ecran = (x, w) => `<g transform="translate(${x} 40)"><rect width="${w}" height="92" rx="5" fill="#15181c"/><rect x="6" y="6" width="${w - 12}" height="74" rx="2" fill="url(#fb-fond)"/><g fill="#e8e3d6" opacity=".85" font-family="ui-monospace,monospace" font-size="8"><text x="12" y="22">$ h51 --status</text><text x="12" y="34" fill="#6fcf7f">● tous systèmes OK</text><text x="12" y="46">agent connecté</text></g><rect x="${w / 2 - 6}" y="92" width="12" height="16" fill="#3a4352"/><rect x="${w / 2 - 26}" y="106" width="52" height="5" rx="2" fill="#3a4352"/></g>`;
    return `<svg class="fb-poste" viewBox="0 0 520 220" role="img" aria-label="Ton poste de travail">
      <defs><linearGradient id="fb-fond" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs>
      <rect width="520" height="220" fill="#2a2f36"/><rect y="150" width="520" height="70" fill="#7a5a3a"/><rect y="150" width="520" height="8" fill="#9b7a48"/>
      ${ecran(f.ecran2 ? 120 : 190, 140)}${f.ecran2 ? ecran(276, 130) : ''}
      ${f.clavier ? '<g class="fb-rgb" transform="translate(180 162)"><rect width="160" height="22" rx="4" fill="#15181c"/>' + Array.from({ length: 12 }, (_, i) => `<rect x="${8 + i * 12.5}" y="5" width="9" height="5" rx="1" style="--i:${i}"/><rect x="${8 + i * 12.5}" y="13" width="9" height="5" rx="1" style="--i:${i + 3}"/>`).join('') + '</g>' : '<rect x="190" y="164" width="140" height="18" rx="3" fill="#cfd6de"/>'}
      ${f.lampe ? '<g transform="translate(40 150)"><ellipse cx="20" cy="0" rx="18" ry="4" fill="#3a4352"/><path d="M20 0L34 -60L66 -78" stroke="#3a4352" stroke-width="4" fill="none"/><path d="M58 -90l26 10-8 16z" fill="#f2c230"/><path class="fb-halo" d="M72 -72L50 0h60z" fill="#ffe9a8" opacity=".18"/></g>' : ''}
      ${f.antenne ? '<g transform="translate(446 150)"><rect x="-14" y="-16" width="28" height="16" rx="2" fill="#3a4352"/><path d="M0 -16V-80M0 -80l-14 -10M0 -70l12 -12" stroke="#9aa5b1" stroke-width="2"/><circle class="drone-led" cx="8" cy="-8" r="2" fill="#eb5757"/></g>' : ''}
      ${f.cactus ? '<g transform="translate(388 150)"><path d="M-10 0h20l-3 -12h-14z" fill="#c0553b"/><rect x="-5" y="-40" width="10" height="30" rx="5" fill="#3f8f5a"/><path d="M-5 -26h-6v-10" stroke="#3f8f5a" stroke-width="6" stroke-linecap="round" fill="none"/><circle cx="0" cy="-42" r="2.5" fill="#ff5fa2"/></g>' : ''}
      ${f.trophee ? '<g transform="translate(100 150)"><rect x="-12" y="-8" width="24" height="8" fill="#3a4352"/><path d="M-10 -40h20l-4 22h-12z" fill="#7fd3e6" opacity=".9"/><path d="M-3 -18h6v10h-6z" fill="#56ccf2"/></g>' : ''}
      <g transform="translate(470 164)"><path d="M-8 0h16v16h-16z" fill="#f4f1e6"/><path d="M8 4h4v6h-4" stroke="#f4f1e6" stroke-width="2" fill="none"/></g>
    </svg>`;
  }

  H.view('fabrication', {
    title: 'Atelier de fabrication', icon: 'fabrication', sub: 'Fabrique ton équipement', zone: 'Annexes',
    render(v) {
      const draw = msg => {
        const s = load(), st = stock();
        const carte = r => { const [id, e, n, eff, rec] = r, fait = s.faits[id], ok = possible(rec); return `<div class="card fb-rec ${fait ? 'fait' : ''}"><div class="bq-e">${e}</div><h3>${n}</h3><p class="hint">${eff}</p><div class="fb-ingr">${Object.entries(rec).map(([k, q]) => { const [me, mn] = nomMat(k), has = st[k] || 0; return `<span class="${has >= q ? 'ok' : 'manque'}" title="${mn}">${me} ${Math.min(has, q)}/${q}</span>`; }).join('')}</div>${fait ? '<span class="bq-etiquette ok">✓ Fabriqué</span>' : `<button class="btn ${ok ? 'primary' : ''}" data-fab="${id}" ${ok ? '' : 'disabled'}>🔨 Fabriquer</button>`}</div>`; };
        v.innerHTML = `<div class="room-head"><div><div class="stencil" style="color:#56ccf2">Annexes du hangar</div><h1>Atelier de fabrication</h1><p>Établi, fer à souder et boîtes de vis : ici, les matériaux rapportés par le <a href="#reconnaissance">drone de reconnaissance</a> deviennent de l'équipement. Certains objets améliorent ton matériel, d'autres décorent ton poste de travail.</p></div>${H.banner('fabrication', '#56ccf2')}</div>
          <div class="card"><h3>🎒 Tes matériaux</h3><div class="rd-mat">${Object.entries(H.reco?.MAT || {}).map(([k, [e, n, , rare]]) => `<span class="rd-m ${rare ? 'rare' : ''} ${st[k] ? '' : 'zero'}" title="${n}">${e}<b>${st[k] || 0}</b><small>${n}</small></span>`).join('')}<span class="rd-m ${st.frag ? 'rare' : 'zero'}">🗺️<b>${st.frag || 0}/3</b><small>Plan secret</small></span></div></div>
          ${msg ? `<div class="rp-bulle rpb-${msg[0]}">${msg[1]}</div>` : ''}
          <h2 class="fb-titre">⚙️ Équipement</h2><div class="bq-grille">${RECETTES.filter(r => r[5] === 'equip').map(carte).join('')}</div>
          <h2 class="fb-titre">🖥️ Ton poste de travail</h2>
          <div class="grid2"><div class="card fb-cadre">${poste()}<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px"><span class="hint" style="margin:0;align-self:center">Fond d'écran :</span>${Object.entries(FONDS).map(([k, [n, c1, c2]]) => `<button class="fb-fond ${s.fond === k ? 'on' : ''}" data-fond="${k}" style="background:linear-gradient(135deg,${c1},${c2})" title="${n}" aria-label="Fond d'écran ${n}"></button>`).join('')}</div></div>
          <div class="bq-grille fb-petit">${RECETTES.filter(r => r[5] === 'poste').map(carte).join('')}</div></div>`;
        H.$$('[data-fab]', v).forEach(b => b.onclick = () => { const r = RECETTES.find(x => x[0] === b.dataset.fab); if (fabriquer(r)) { H.ambiance?.sound?.chime?.(); draw(['ok', `🔨 ${r[1]} ${r[2]} fabriqué ! ${r[5] === 'poste' ? 'Il est déjà sur ton poste.' : r[3]}`]); } });
        H.$$('[data-fond]', v).forEach(b => b.onclick = () => { const s2 = load(); s2.fond = b.dataset.fond; save(s2); draw(); });
      };
      draw();
    },
  });
  H.fabrication = { a, poste, RECETTES };
})();
