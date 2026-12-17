// L'ascenseur : se déplacer entre les étages du hangar, jusqu'aux zones secrètes.
// Le lecteur de badge vérifie les autorisations ; si l'ascenseur est en panne, il faut passer par la maintenance.
(() => {
  // [code, affichage, nom, lieux, autorisation]
  const ETAGES = [
    ['toit', '+1', 'Toit', ['toit', 'serre'], 'toit'],
    ['rdc', '0', 'Surface · hall', ['hall'], 'surface'],
    ['n1', '-1', 'Sous-sol', ['datacenter', 'groupe', 'archives', 'brassage', 'coeur', 'abandonne', 'electricite'], 'n1'],
    ['n2', '-2', 'Sous-sol secret', ['secret'], 'n2'],
    ['n3', '-3', 'Bunker', ['bunker'], 'n3'],
  ];
  const KEY = 'h51-ascenseur';
  const load = () => { try { return { etage: 'rdc', trajets: 0, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { etage: 'rdc', trajets: 0 }; } };
  const save = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };
  const nom = id => id === 'hall' ? 'Le hall du hangar' : H.rooms?.[id]?.name || H.views?.[id]?.title || id;
  let enRoute = false, msg = null;

  H.view('ascenseur', {
    title: 'Ascenseur', icon: 'ascenseur', sub: 'Du toit au bunker', zone: 'Zone restreinte',
    render(v) {
      const draw = () => {
        const s = load(), i = ETAGES.findIndex(e => e[0] === s.etage), E = ETAGES[i], panne = H.maintenance?.enPanne('ascenseur');
        v.innerHTML = `<div class="room-head"><div><div class="stencil" style="color:#f2994a">🚧 Zone restreinte</div><h1>L'ascenseur</h1><p>Un monte-charge industriel qui dessert tous les niveaux, du toit jusqu'au bunker. Les étages protégés demandent un badge avec la bonne autorisation.</p></div>${H.banner('ascenseur', '#f2994a')}</div>
          <div class="as-zone"><div class="as-gaine">${ETAGES.map(([c, a, n]) => `<div class="as-niv ${c === s.etage ? 'ici' : ''}"><span>${a}</span><small>${n}</small></div>`).join('')}<div class="as-cabine" style="top:${i * 20}%"><div class="as-portes ${enRoute ? '' : 'ouvertes'}"><i></i><i></i></div></div></div>
          <div class="card as-panneau"><div class="as-ecran">${panne ? 'HORS SERVICE' : enRoute ? '▶ ▶ ▶' : `${E[1]} · ${E[2].toUpperCase()}`}</div>
            <div class="as-boutons">${ETAGES.map(([c, a, n, , au]) => { const ok = H.acces?.a(au); return `<button class="as-b ${c === s.etage ? 'ici' : ''} ${ok ? '' : 'verrou'}" data-e="${c}" ${panne || enRoute ? 'disabled' : ''} title="${n}${ok ? '' : ' (autorisation requise)'}"><b>${a}</b><small>${ok ? n : '🔒 ' + n}</small></button>`; }).join('')}</div>
            <div class="as-lecteur"><span class="as-led ${msg?.[0] === 'refus' ? 'rouge' : msg?.[0] === 'ok' ? 'vert' : ''}"></span> Lecteur de badge</div>
            ${panne ? '<div class="rp-bulle rpb-faute">🛗 L\'ascenseur est bloqué. Direction le <a href="#maintenance">bureau de maintenance</a>.</div>' : msg ? `<div class="rp-bulle rpb-${msg[0] === 'refus' ? 'faute' : 'ok'}">${msg[1]}</div>` : ''}</div></div>
          ${!enRoute && !panne ? `<div class="card"><h3>🚪 Niveau ${E[1]} · ${E[2]}</h3><p class="hint">Les portes s'ouvrent. Où vas-tu ?</p><div class="as-dest">${E[3].filter(id => id === 'hall' || H.rooms?.[id] || H.views?.[id]).map(id => `<a class="qg-tile annexe-tile" href="#${id === 'hall' ? '' : id}"><span class="qg-ic">${H.icon(id) || '🏭'}</span><b>${H.esc(nom(id))}</b></a>`).join('')}</div></div>` : ''}`;
        H.$$('[data-e]', v).forEach(b => b.onclick = () => {
          const c = b.dataset.e, cible = ETAGES.find(e => e[0] === c), s2 = load();
          if (c === s2.etage) return;
          if (!H.acces?.a(cible[4])) { msg = ['refus', `🔒 Badge refusé pour le niveau ${cible[1]}. Il faut : ${H.acces.liste().find(x => x[0] === cible[4])?.[4] || 'une autorisation'}.`]; H.ambiance?.sound?.alarm?.(); return draw(); }
          msg = ['ok', '✔ Badge accepté.']; enRoute = true; draw();
          const de = ETAGES.findIndex(e => e[0] === s2.etage), a = ETAGES.findIndex(e => e[0] === c), duree = 700 + Math.abs(a - de) * 600;
          setTimeout(() => { const cab = v.querySelector('.as-cabine'); if (cab) { cab.style.transitionDuration = duree + 'ms'; cab.style.top = a * 20 + '%'; } }, 350);
          setTimeout(() => { s2.etage = c; s2.trajets++; save(s2); enRoute = false; msg = null; H.ambiance?.sound?.chime?.(); H.journal?.log('ascenseur', `Ascenseur : arrivée au niveau ${cible[1]} (${cible[2]})`); H.journal?.earn('ascenseur'); if (c === 'n3' || c === 'n2') H.journal?.earn('grand-plongeon'); v.isConnected && H.current === 'ascenseur' && draw(); }, duree + 700);
        });
      };
      draw();
    },
  });
  H.ascenseur = { ETAGES };
})();
