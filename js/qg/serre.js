// La serre du toit : on sème, on arrose, et les plantes poussent en temps réel (même quand le site est fermé)
(() => {
  const KEY = 'h51-serre', H4 = 4 * 3600e3;
  const load = () => { try { return { bacs: Array(6).fill(null), recoltes: 0, gains: 0, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { bacs: Array(6).fill(null), recoltes: 0, gains: 0 }; } };
  const save = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };
  // [id, nom, emoji fruit, durée de pousse en heures arrosées, gain]
  const GRAINES = [['radis', 'Radis', '🌱', 2, 6], ['basilic', 'Basilic', '🌿', 3, 8], ['salade', 'Salade', '🥬', 4, 10], ['fraise', 'Fraisier', '🍓', 6, 14], ['tomate', 'Tomate', '🍅', 8, 18], ['tournesol', 'Tournesol', '🌻', 12, 25]];
  const graine = id => GRAINES.find(g => g[0] === id);
  // temps passé hydraté : chaque arrosage hydrate la terre pendant 4 heures
  function pousse(b, now = Date.now()) {
    const iv = b.eau.map(t => [Math.max(t, b.debut), Math.min(t + H4, now)]).filter(([a, z]) => z > a).sort((x, y) => x[0] - y[0]);
    let total = 0, fin = 0; iv.forEach(([a, z]) => { if (z <= fin) return; total += z - Math.max(a, fin); fin = z; });
    const g = graine(b.plante); return Math.min(1, total / (g[3] * 3600e3));
  }
  const soif = (b, now = Date.now()) => !b.eau.length || now - Math.max(...b.eau) > H4;
  function plante(g, p, assoiffee) {
    const st = p >= 1 ? 4 : Math.floor(p * 4), vert = assoiffee ? '#8a9a5b' : '#3f8f5a';
    const tige = [0, 14, 28, 42, 52][st];
    return `<svg viewBox="0 0 80 90" class="se-svg"><path d="M8 70h64l-6 18H14z" fill="#b5653c"/><rect x="6" y="64" width="68" height="8" rx="2" fill="#c97a4a"/><ellipse cx="40" cy="66" rx="30" ry="4" fill="#4a2f1e"/>
      ${st === 0 ? '<circle cx="36" cy="64" r="2" fill="#d9c39a"/><circle cx="44" cy="63" r="2" fill="#d9c39a"/>' : `<path d="M40 66V${66 - tige}" stroke="${vert}" stroke-width="3" class="${assoiffee ? '' : 'se-tige'}"/>${Array.from({ length: st }, (_, i) => `<ellipse cx="${i % 2 ? 48 : 32}" cy="${62 - i * 11}" rx="8" ry="4" transform="rotate(${i % 2 ? -25 : 25} ${i % 2 ? 48 : 32} ${62 - i * 11})" fill="${vert}"/>`).join('')}`}
      ${st === 4 ? `<text x="40" y="${66 - tige + 4}" text-anchor="middle" font-size="20" class="se-fruit">${g[2]}</text>` : ''}</svg>`;
  }
  H.view('serre', {
    title: 'La serre du toit', icon: 'serre', sub: 'Plantes qui poussent en temps réel', zone: 'Annexes',
    render(v) {
      const s0 = load();
      // la vraie pluie arrose la serre toute seule (toit entrouvert)
      if (H.exterior?.meteo() === 'pluie') { let chg = false; s0.bacs.forEach(b => { if (b && soif(b) && pousse(b) < 1) { b.eau.push(Date.now()); chg = true; } }); if (chg) { save(s0); H.toast?.('🌧️ La pluie a arrosé la serre !'); } }
      const draw = msg => {
        const s = load(), now = Date.now();
        v.innerHTML = `<div class="room-head"><div><div class="stencil" style="color:#6fcf7f">Annexes · sur le toit</div><h1>La serre du toit</h1><p>À côté de l'héliport, une petite serre. Sème une graine, arrose-la : la terre reste humide 4 heures, et la plante ne pousse que si elle a de l'eau. Elle continue de pousser même quand le site est fermé. Quand il pleut pour de vrai, la serre s'arrose toute seule. Chaque récolte se revend à la cafétéria.</p></div>${H.banner('serre', '#6fcf7f')}</div>
          <div class="stats"><div class="stat"><b>${s.recoltes}</b><span>récoltes</span></div><div class="stat"><b>${s.gains} €</b><span>vendus à la cafétéria</span></div><div class="stat"><b>${s.bacs.filter(Boolean).length}/6</b><span>bacs plantés</span></div></div>
          ${msg ? `<div class="rp-bulle rpb-${msg[0]}" style="margin-bottom:12px">${msg[1]}</div>` : ''}
          <div class="serre">${s.bacs.map((b, i) => {
            if (!b) return `<div class="card se-bac vide"><div class="se-n">Bac ${i + 1}</div><svg viewBox="0 0 80 90" class="se-svg"><path d="M8 70h64l-6 18H14z" fill="#b5653c"/><rect x="6" y="64" width="68" height="8" rx="2" fill="#c97a4a"/><ellipse cx="40" cy="66" rx="30" ry="4" fill="#4a2f1e"/></svg><p class="hint">Vide. Choisis une graine :</p><div class="se-graines">${GRAINES.map(g => `<button class="btn" data-semer="${i}" data-g="${g[0]}" title="${g[3]} h d'eau · ${g[4]} €">${g[2]} ${g[1]}</button>`).join('')}</div></div>`;
            const g = graine(b.plante), p = pousse(b, now), assoif = soif(b, now), reste = Math.max(0, Math.ceil((1 - p) * g[3] * 60));
            return `<div class="card se-bac ${p >= 1 ? 'mur' : ''} ${assoif && p < 1 ? 'soif' : ''}"><div class="se-n">Bac ${i + 1} · ${g[1]}</div>${plante(g, p, assoif && p < 1)}<div class="ax-jauge"><i style="width:${Math.round(p * 100)}%"></i></div>
              <p class="hint">${p >= 1 ? '✨ Prêt à récolter !' : assoif ? '🥀 Terre sèche : la plante ne pousse plus.' : `💧 Terre humide encore ${Math.ceil((H4 - (now - Math.max(...b.eau))) / 60e3)} min · encore ${reste >= 60 ? Math.floor(reste / 60) + ' h ' : ''}${reste % 60} min d'eau pour mûrir`}</p>
              ${p >= 1 ? `<button class="btn primary" data-recolter="${i}">🧺 Récolter (+${g[4]} €)</button>` : `<button class="btn ${assoif ? 'primary' : ''}" data-arroser="${i}" ${assoif ? '' : 'disabled'}>💧 Arroser</button>`}</div>`;
          }).join('')}</div>`;
        H.$$('[data-semer]', v).forEach(b => b.onclick = () => { const s = load(); s.bacs[+b.dataset.semer] = { plante: b.dataset.g, debut: Date.now(), eau: [Date.now()] }; save(s); H.journal?.log('serre', `Graine semée : ${graine(b.dataset.g)[1]}`); draw(['ok', `${graine(b.dataset.g)[2]} Graine semée et arrosée.`]); });
        H.$$('[data-arroser]', v).forEach(b => b.onclick = () => { const s = load(); s.bacs[+b.dataset.arroser].eau.push(Date.now()); s.bacs[+b.dataset.arroser].eau = s.bacs[+b.dataset.arroser].eau.slice(-40); save(s); draw(['ok', '💧 Arrosé : la terre reste humide 4 heures.']); });
        H.$$('[data-recolter]', v).forEach(b => b.onclick = () => { const s = load(), i = +b.dataset.recolter, g = graine(s.bacs[i].plante); s.bacs[i] = null; s.recoltes++; s.gains += g[4]; save(s); H.journal?.log('serre', `Récolte : ${g[1]} (+${g[4]} €)`); H.journal?.earn('jardinier'); if (s.recoltes >= 10) H.journal?.earn('main-verte'); H.ambiance?.sound?.chime?.(); draw(['ok', `🧺 ${g[2]} ${g[1]} récolté et vendu à la cafétéria : +${g[4]} €.`]); });
      };
      draw(); const iv = setInterval(() => { if (!v.isConnected || H.current !== 'serre') return clearInterval(iv); if (!document.hidden) draw(); }, 60000);
    },
  });
  H.serre = { gains: () => load().gains, pretes: () => load().bacs.filter(b => b && pousse(b) >= 1).length, soif: () => load().bacs.filter(b => b && soif(b) && pousse(b) < 1).length };
})();
