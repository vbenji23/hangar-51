// Le mur de caméras : visualiser les salles du hangar depuis un poste central.
// Les images viennent des scènes animées de chaque lieu ; en cas de panne des caméras (maintenance), plus de signal.
(() => {
  const ZONES = () => ({
    'Salles d\'outils': Object.keys(H.rooms || {}),
    'Quartier général': ['journal', 'missions', 'securite', 'directeur', 'trophees'],
    'Quai et annexes': ['quai', 'foyer', 'toit', 'serre', 'garage', 'cafeteria', 'atelier', 'reparation', 'boutique'],
    'Laboratoires': ['threatintel', 'malware', 'pcaplab', 'dfir', 'cloudlab', 'adlab'],
    'Sous-sol': ['datacenter', 'groupe', 'archives', 'brassage', 'coeur', 'abandonne'],
  });
  const COUL = { 'Salles d\'outils': '#4f7fe0', 'Quartier général': '#f2c230', 'Quai et annexes': '#56ccf2', 'Laboratoires': '#eb5757', 'Sous-sol': '#bb6bd9' };
  const nom = id => H.rooms?.[id]?.name || H.views?.[id]?.title || id;
  let zone = 'Salles d\'outils', grand = null, tick = 0, mode = 'couleur';
  const heure = () => new Date().toLocaleTimeString('fr-FR');

  H.view('cameras', {
    title: 'Mur de caméras', icon: 'cameras', sub: 'Toutes les salles depuis un poste central', zone: 'Zone restreinte',
    render(v) {
      clearInterval(tick);
      const draw = () => {
        const Z = ZONES(), ids = Z[zone].filter(id => H.rooms?.[id] || H.views?.[id]), panne = H.maintenance?.enPanne('cameras');
        const alerte = H.securite?.alerte?.(), cible = alerte ? ids[(new Date().getMinutes()) % ids.length] : null, coul = COUL[zone];
        const feed = (id, i, gros) => `<button class="cam-f ${panne ? 'off' : ''} ${id === cible ? 'mvt' : ''} ${gros ? 'gros' : ''}" data-cam="${id}" aria-label="Caméra ${i + 1} : ${H.esc(nom(id))}">
            <div class="cam-img ${mode}">${panne ? '' : H.banner(id, coul)}</div><div class="cam-bruit"></div>
            <span class="cam-hud tl">CAM ${String(i + 1).padStart(2, '0')} · ${H.esc(nom(id).toUpperCase())}</span><span class="cam-hud tr"><i class="cam-rec"></i>REC</span><span class="cam-hud bl cam-h">${heure()}</span>
            ${panne ? '<span class="cam-ns">PAS DE SIGNAL</span>' : id === cible ? '<span class="cam-alerte">⚠ MOUVEMENT DÉTECTÉ</span>' : ''}</button>`;
        v.innerHTML = `<div class="room-head"><div><div class="stencil" style="color:#f2994a">🚧 Zone restreinte</div><h1>Mur de caméras</h1><p>Le poste central de vidéosurveillance : chaque écran montre une installation en direct. Clique sur un écran pour l'agrandir. ${alerte ? '<b style="color:#eb5757">Une intrusion est en cours : une caméra a détecté un mouvement.</b>' : ''}</p></div>${H.banner('cameras', '#f2994a')}</div>
          ${panne ? `<div class="rp-bulle rpb-faute">📹 Toutes les caméras sont coupées ! Va au <a href="#maintenance">bureau de maintenance</a> pour les remettre en service.</div>` : ''}
          <div class="bq-onglets">${Object.keys(Z).map(z => `<button class="btn ${z === zone ? 'primary' : ''}" data-z="${z}">${z}</button>`).join('')}<span style="margin-left:auto"></span>${[['couleur', '🎨 Couleur'], ['nb', '⚫ Noir et blanc'], ['nuit', '🌙 Vision nocturne'], ['thermique', '🔥 Thermique']].map(([m, n]) => `<button class="btn ${mode === m ? 'primary' : ''}" data-mode="${m}">${n}</button>`).join('')}</div>
          ${grand ? `<div class="cam-grand">${feed(grand, ids.indexOf(grand) < 0 ? 0 : ids.indexOf(grand), true)}<div class="row" style="gap:6px;margin-top:8px"><button class="btn" id="cam-ret">← Retour au mur</button><a class="btn primary" href="#${grand}">🚪 Aller dans cette salle</a></div></div>` : `<div class="cam-mur">${ids.map((id, i) => feed(id, i)).join('')}</div>`}`;
        H.$$('[data-z]', v).forEach(b => b.onclick = () => { zone = b.dataset.z; grand = null; draw(); });
        H.$$('[data-mode]', v).forEach(b => b.onclick = () => { mode = b.dataset.mode; draw(); });
        H.$$('[data-cam]', v).forEach(b => b.onclick = () => { if (!grand) { grand = b.dataset.cam; H.journal?.earn('oeil'); draw(); } });
        H.$('#cam-ret', v)?.addEventListener('click', () => { grand = null; draw(); });
      };
      draw(); H.journal?.log('securite', 'Mur de caméras consulté');
      tick = setInterval(() => { if (!v.isConnected) return clearInterval(tick); H.$$('.cam-h', v).forEach(e => e.textContent = heure()); }, 1000);
    },
  });
})();
