// Quartier général — Salle des trophées et Régie (sauvegardes, thème)
(() => {
  H.view('trophees', {
    title: 'Salle des trophées', icon: 'trophees', sub: 'Les succès exposés en vitrine',
    render(v) {
      const d = H.journal.data, B = H.journal.BADGES, got = B.filter(b => d.badges[b[0]]);
      const rooms = Object.keys(H.rooms), visited = (d.stats.visited || []).filter(r => rooms.includes(r));
      const rank = [[0, 'Visiteur'], [3, 'Stagiaire'], [7, 'Technicien'], [12, 'Analyste'], [18, 'Expert'], [24, 'Légende du hangar']].filter(r => got.length >= r[0]).pop()[1];
      v.innerHTML = `<div class="room-head"><div><div class="stencil">Quartier général</div><h1>Salle des trophées</h1><p>Chaque succès débloqué dans le hangar rejoint la vitrine. Ton grade dépend du nombre de trophées.</p></div>${H.banner('trophees', '#f2c230')}</div>
        <div class="stats"><div class="stat ok"><b>${got.length}/${B.length}</b><span>trophées</span></div><div class="stat"><b>${rank}</b><span>grade</span></div><div class="stat"><b>${visited.length}/${rooms.length}</b><span>salles visitées</span></div><div class="stat"><b>${d.entries.length}</b><span>récits</span></div></div>
        <div class="vitrine">${Array.from({ length: Math.ceil(B.length / 6) }, (_, sh) => `<div class="etagere">${B.slice(sh * 6, sh * 6 + 6).map(([id, ic, n, how]) => `<div class="trophee ${d.badges[id] ? 'got' : ''}" title="${H.esc(how)}"><span class="ti2">${d.badges[id] ? ic : '🔒'}</span><b>${H.esc(n)}</b><span class="hint" style="margin:0">${d.badges[id] ? H.esc(d.badges[id].split(' ')[0]) : H.esc(how)}</span></div>`).join('')}</div>`).join('')}</div>
        <div class="card"><h3>Salles encore jamais ouvertes</h3>${rooms.filter(r => !visited.includes(r)).map(r => `<a class="btn" style="margin:3px" href="#${r}">Salle ${H.rooms[r].num} — ${H.esc(H.rooms[r].name)}</a>`).join('') || '<p class="hint">Tu as visité toutes les salles. Bravo !</p>'}</div>`;
    },
  });

  /* ---------- Régie : sauvegarde, restauration, thème ---------- */
  const KEYS = () => Object.keys(localStorage).filter(k => k.startsWith('h51-'));
  function exportAll() {
    const data = {}; KEYS().forEach(k => { try { data[k] = JSON.parse(localStorage.getItem(k)); } catch { data[k] = localStorage.getItem(k); } });
    if (data['h51-atlas']) data['h51-atlas'] = { ...data['h51-atlas'], key: '' }; // jamais la clé d'API dans une sauvegarde
    return { format: 'hangar51-sauvegarde', version: 1, date: new Date().toISOString(), data };
  }
  function importAll(obj, mode) {
    if (!obj || obj.format !== 'hangar51-sauvegarde' || typeof obj.data !== 'object') throw new Error('Ce fichier n\'est pas une sauvegarde du Hangar 51');
    if (mode === 'remplacer') KEYS().forEach(k => localStorage.removeItem(k));
    Object.entries(obj.data).forEach(([k, val]) => {
      if (!k.startsWith('h51-')) return;
      if (k === 'h51-atlas' && mode !== 'remplacer') { const cur = JSON.parse(localStorage.getItem(k) || '{}'); val = { ...val, key: cur.key || '' }; }
      localStorage.setItem(k, typeof val === 'string' ? val : JSON.stringify(val));
    });
  }

  H.view('regie', {
    title: 'Régie', icon: 'regie', sub: 'Sauvegardes, restauration et ambiance',
    render(v) {
      const size = KEYS().reduce((a, k) => a + (localStorage.getItem(k) || '').length, 0);
      v.innerHTML = `<div class="room-head"><div><div class="stencil">Quartier général</div><h1>Régie</h1><p>Le tableau de bord technique du hangar : sauvegarder tes données, les emporter sur un autre ordinateur, et choisir l'ambiance.</p></div>${H.banner('regie', '#f2c230')}</div>
        <div class="grid2"><div class="card"><h3>Sauvegarder</h3><p>Tout ce que le hangar garde dans ce navigateur : journal, récits, résultats épinglés, succès, missions, recettes du labo, réglages d'Atlas (sans la clé d'API). <span class="hint">${KEYS().length} élément(s), ${(size / 1024).toFixed(1)} Ko.</span></p>
          <div class="row"><button class="btn primary" id="rg-dl">Télécharger la sauvegarde</button><button class="btn" id="rg-copy">Copier</button></div></div>
          <div class="card"><h3>Restaurer</h3><div class="row"><label class="btn" style="flex-direction:row;cursor:pointer">Choisir un fichier .json<input type="file" id="rg-f" hidden accept=".json,application/json"></label><select id="rg-mode"><option value="fusionner">Fusionner avec l'existant</option><option value="remplacer">Remplacer tout</option></select></div>
          <textarea id="rg-in" placeholder="…ou colle ici le contenu d'une sauvegarde" style="min-height:70px;margin-top:8px"></textarea><button class="btn" id="rg-go" style="margin-top:8px">Restaurer</button><p id="rg-msg" class="hint"></p></div></div>
        <div class="grid2"><div class="card"><h3>Ambiance</h3><p>Le hangar de jour ou de nuit. Le réglage « auto » suit celui de ton système.</p><div class="seg" id="rg-theme">${[['auto', 'Auto'], ['nuit', '☾ Nuit'], ['jour', '☀ Jour']].map(([k, l]) => `<button data-t="${k}" class="${H.theme.pref() === k ? 'on' : ''}">${l}</button>`).join('')}</div></div>
          <div class="card"><h3>Vie du hangar</h3><p>Les techniciens, le chariot élévateur, le robot, le drone et le gardien de nuit qui circulent dans les couloirs du hall. Ils s'arrêtent aussi d'eux-mêmes si ton système demande moins d'animations.</p><div class="seg" id="rg-vie"><button data-v="on" class="${H.life.on() ? 'on' : ''}">Animée</button><button data-v="off" class="${H.life.on() ? '' : 'on'}">Calme</button></div></div></div>
        <div class="grid2"><div class="card"><h3>Remise à zéro</h3><p>Efface toutes les données du hangar dans ce navigateur. Pense à télécharger une sauvegarde avant.</p><button class="btn" id="rg-reset">Tout effacer</button></div>
          <div class="card"><h3>Sons et haut-parleur</h3><p>Sons d'ambiance générés dans le navigateur (ventilation, bips des serveurs, pluie, alarme), et annonces du haut-parleur dans le hall.</p>
            <div class="row"><span class="hint" style="margin:0">Sons</span><div class="seg" id="rg-son"><button data-v="on" class="${H.ambiance.sound.wanted() ? 'on' : ''}">🔊 Activés</button><button data-v="off" class="${H.ambiance.sound.wanted() ? '' : 'on'}">🔈 Coupés</button></div></div>
            <div class="row"><label style="flex:1">Volume <input id="rg-vol" type="range" min="0" max="1" step="0.05" value="${(() => { try { return localStorage.getItem('h51-volume') || .6; } catch { return .6; } })()}"></label><button class="btn" id="rg-test">Tester</button></div>
            <div class="row"><span class="hint" style="margin:0">Annonces</span><div class="seg" id="rg-pa"><button data-v="on" class="${H.ambiance.annonces.on() ? 'on' : ''}">📢 Activées</button><button data-v="off" class="${H.ambiance.annonces.on() ? '' : 'on'}">Silence</button></div></div></div></div>`;
      const json = () => JSON.stringify(exportAll(), null, 2);
      H.$('#rg-dl', v).onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([json()], { type: 'application/json' })); a.download = `hangar51-sauvegarde-${new Date().toISOString().slice(0, 10)}.json`; document.body.appendChild(a); a.click(); a.remove(); H.journal.log('régie', 'Sauvegarde téléchargée'); };
      H.$('#rg-copy', v).onclick = e => { H.copy(json()); e.target.textContent = '✓ Copié'; };
      const restore = text => {
        const msg = H.$('#rg-msg', v);
        try { importAll(JSON.parse(text), H.$('#rg-mode', v).value); msg.textContent = '✓ Sauvegarde restaurée. Rechargement…'; msg.style.color = 'var(--ok)'; setTimeout(() => location.reload(), 700); }
        catch (e) { msg.textContent = e.message.startsWith('Ce fichier') ? e.message : 'Fichier illisible : ' + e.message; msg.style.color = 'var(--bad)'; }
      };
      H.$('#rg-f', v).onchange = async e => { const f = e.target.files[0]; if (f) restore(await f.text()); };
      H.$('#rg-go', v).onclick = () => restore(H.$('#rg-in', v).value);
      H.$('#rg-theme', v).onclick = e => { const t = e.target.closest('button'); if (!t) return; H.theme.set(t.dataset.t); H.$$('#rg-theme button', v).forEach(x => x.classList.toggle('on', x === t)); };
      H.$('#rg-vie', v).onclick = e => { const t = e.target.closest('button'); if (!t) return; H.life.set(t.dataset.v === 'on'); H.$$('#rg-vie button', v).forEach(x => x.classList.toggle('on', x === t)); };
      const seg = (id, fn) => H.$(id, v).onclick = e => { const t = e.target.closest('button'); if (!t) return; fn(t.dataset.v === 'on'); H.$$(id + ' button', v).forEach(x => x.classList.toggle('on', x === t)); };
      seg('#rg-son', on => H.ambiance.sound.set(on)); seg('#rg-pa', on => H.ambiance.annonces.set(on));
      H.$('#rg-vol', v).oninput = e => H.ambiance.sound.volume(e.target.value);
      H.$('#rg-test', v).onclick = () => { H.ambiance.sound.set(true); H.$$('#rg-son button', v).forEach(x => x.classList.toggle('on', x.dataset.v === 'on')); setTimeout(() => H.ambiance.sound.chime(), 300); };
      H.$('#rg-reset', v).onclick = e => { if (e.target.dataset.sure) { KEYS().forEach(k => localStorage.removeItem(k)); location.hash = ''; location.reload(); } else { e.target.dataset.sure = 1; e.target.textContent = 'Confirmer : tout effacer'; } };
    },
    exportAll, importAll,
  });
})();
