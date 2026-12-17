// La station météo : choisir comment le ciel du hangar évolue.
//  - réel : la météo de ta ville (Open-Meteo) ;
//  - automatique : une météo simulée qui change toute seule toutes les 20 minutes, avec des transitions crédibles ;
//  - manuel : tu fixes le temps toi-même (y compris l'orage).
(() => {
  const KEY = 'h51-meteo-mode';
  const load = () => { try { return { mode: 'reel', choix: 'degage', ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { mode: 'reel', choix: 'degage' }; } };
  const save = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };
  const TYPES = { degage: ['☀️', 'Ciel dégagé'], nuageux: ['☁️', 'Nuageux'], pluie: ['🌧️', 'Pluie'], orage: ['⛈️', 'Orage'], brouillard: ['🌫️', 'Brouillard'], neige: ['❄️', 'Neige'] };
  // transitions possibles d'un temps à l'autre (chaîne de Markov simple)
  const SUITE = { degage: ['degage', 'degage', 'nuageux'], nuageux: ['nuageux', 'degage', 'pluie', 'brouillard'], pluie: ['pluie', 'nuageux', 'orage'], orage: ['pluie', 'nuageux'], brouillard: ['brouillard', 'nuageux', 'degage'], neige: ['neige', 'nuageux'] };
  const SLOT = 20 * 60e3;
  function auto(t = Date.now()) {
    const d = new Date(t), minuit = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(), n = Math.floor((t - minuit) / SLOT), hiver = [11, 0, 1].includes(d.getMonth());
    let w = hiver ? 'neige' : 'degage', x = [...d.toDateString()].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 3);
    for (let i = 0; i < n; i++) { x = (x * 1103515245 + 12345) >>> 0; const opts = SUITE[w].filter(o => o !== 'neige' || hiver); w = opts[(x >>> 16) % opts.length]; }
    return w;
  }
  const appliquer = () => { const s = load(); const w = s.mode === 'reel' ? null : s.mode === 'auto' ? auto() : s.choix; const avant = H.exterior?.meteo?.(); H.exterior?.setMeteo(w); return avant !== H.exterior?.meteo?.(); };
  appliquer();
  setInterval(() => { if (appliquer() && H.current === 'hall') H.rerender?.(); }, 60e3);

  H.view('meteo', {
    title: 'Station météo', icon: 'meteo', sub: 'Le temps et l\'ambiance du hangar', zone: 'Annexes',
    render(v) {
      const draw = () => {
        const s = load(), actuel = H.exterior?.meteo?.() || 'degage', ph = H.exterior?.phase?.(), reel = H.meteoReelle?.infos?.(), th = H.theme?.pref() || 'auto';
        const prevision = Array.from({ length: 6 }, (_, k) => { const t = Date.now() + k * SLOT; return [new Date(Math.floor(t / SLOT) * SLOT), auto(t)]; });
        v.innerHTML = `<div class="room-head"><div><div class="stencil" style="color:#56ccf2">Annexes du hangar</div><h1>La station météo</h1><p>Sur le toit, l'anémomètre tourne et la girouette grince. D'ici, on décide comment le ciel du hangar évolue : la vraie météo de ta ville, une météo simulée qui change au fil du temps, ou un temps que tu choisis.</p></div>${H.banner('meteo', '#56ccf2')}</div>
          <div class="grid2"><div class="card mt-ciel ${actuel}"><div class="mt-gros">${(TYPES[actuel] || TYPES.degage)[0]}</div><h3>${(TYPES[actuel] || TYPES.degage)[1]}</h3><p>${{ nuit: '🌙 Nuit', aube: '🌅 Aube', jour: '☀️ Jour', crepuscule: '🌇 Crépuscule' }[ph] || ''}${reel ? ` · ${H.esc(reel.ville)} ${reel.temp} °C` : ''} · vent ${H.exterior?.vent?.() ?? '?'} km/h</p><a class="btn" href="#">Voir le ciel au-dessus du hangar →</a></div>
          <div class="card"><h3>🎛️ Mode de la station</h3><div class="mt-modes">${[['reel', '📡 Météo réelle', 'La météo de ta ville, mise à jour en direct (réglage de la ville dans la Régie).'], ['auto', '🔄 Automatique', 'Une météo simulée qui évolue toutes les 20 minutes : le soleil laisse place aux nuages, puis à la pluie, parfois à l\'orage…'], ['manuel', '✋ Manuel', 'Tu fixes toi-même le temps qu\'il fait.']].map(([m, n, d]) => `<label class="mt-mode ${s.mode === m ? 'on' : ''}"><input type="radio" name="mt-m" value="${m}" ${s.mode === m ? 'checked' : ''}><b>${n}</b><small>${d}</small></label>`).join('')}</div>
            ${s.mode === 'manuel' ? `<div class="mt-types">${Object.entries(TYPES).map(([k, [e, n]]) => `<button class="btn ${s.choix === k ? 'primary' : ''}" data-t="${k}">${e} ${n}</button>`).join('')}</div>` : ''}
            <h4>Ambiance lumineuse</h4><div class="row" style="gap:6px;flex-wrap:wrap">${[['auto', '🕐 Suit l\'heure réelle'], ['jour', '☀️ Toujours le jour'], ['nuit', '🌙 Toujours la nuit']].map(([k, n]) => `<button class="btn ${th === k ? 'primary' : ''}" data-th="${k}">${n}</button>`).join('')}</div></div></div>
          ${s.mode === 'auto' ? `<div class="card"><h3>📅 Prévisions de la météo simulée</h3><div class="mt-prev">${prevision.map(([d, w], k) => `<div class="${k ? '' : 'now'}"><small>${k ? d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : 'maintenant'}</small><span>${TYPES[w][0]}</span><b>${TYPES[w][1]}</b></div>`).join('')}</div></div>` : ''}`;
        H.$$('[name=mt-m]', v).forEach(r => r.onchange = () => { const s2 = load(); s2.mode = r.value; save(s2); appliquer(); H.journal?.log('régie', `Station météo : mode ${r.value}`); H.journal?.earn('meteorologue'); draw(); });
        H.$$('[data-t]', v).forEach(b => b.onclick = () => { const s2 = load(); s2.choix = b.dataset.t; save(s2); appliquer(); H.journal?.log('régie', `Station météo : ${TYPES[b.dataset.t][1]}`); draw(); });
        H.$$('[data-th]', v).forEach(b => b.onclick = () => { H.theme?.set(b.dataset.th); draw(); });
      };
      draw();
    },
  });
  H.meteoStation = { auto, appliquer, TYPES, mode: () => load().mode, set(mode, choix) { const s = load(); s.mode = mode; if (choix) s.choix = choix; save(s); return appliquer(); } };
})();
