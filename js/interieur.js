// Intérieur du hall : décors des espaces vides, allées peintes au sol, éclairage, signalétique de sécurité
(() => {
  const DECORS = {
    // local technique sous l'aile ouest
    ouest: ['Local technique', `<rect width="400" height="200" fill="#20252c"/><rect y="168" width="400" height="32" fill="#2b313b"/><path d="M0 168h400" stroke="#f2c230" stroke-width="3" stroke-dasharray="14 10"/>
      ${[30, 92].map(x => `<g transform="translate(${x} 34)"><rect width="52" height="134" rx="3" fill="#15181c" stroke="#3a4352"/>${Array.from({ length: 9 }, (_, i) => `<rect x="6" y="${8 + i * 14}" width="40" height="9" rx="1" fill="#2b313b"/><circle class="led-dc" style="animation-delay:-${(i * 0.37 + x / 50).toFixed(2)}s" cx="40" cy="${12.5 + i * 14}" r="1.8" fill="${i % 4 ? '#6fcf7f' : '#56ccf2'}"/><circle cx="34" cy="${12.5 + i * 14}" r="1.5" fill="#f2c230" opacity=".7"/>`).join('')}</g>`).join('')}
      <g transform="translate(160 52)"><rect width="70" height="80" rx="3" fill="#2b313b" stroke="#3a4352"/>${Array.from({ length: 12 }, (_, i) => `<circle cx="${12 + (i % 6) * 9.5}" cy="${18 + Math.floor(i / 6) * 12}" r="2.4" fill="#0e1218"/><path d="M${12 + (i % 6) * 9.5} ${20 + Math.floor(i / 6) * 12}q${-4 + i % 3 * 4} 30 ${i - 6} 60" stroke="${['#56ccf2', '#f2c230', '#eb5757', '#6fcf7f'][i % 4]}" stroke-width="2" fill="none"/>`).join('')}<text x="35" y="74" text-anchor="middle" font-size="7" fill="#9aa5b1" font-family="ui-monospace,monospace">BRASSAGE</text></g>
      <g transform="translate(262 40)"><rect width="110" height="44" rx="3" fill="#f2c230"/><text x="55" y="18" text-anchor="middle" font-size="10" font-weight="800" fill="#15181c" font-family="ui-monospace,monospace">LOCAL TECHNIQUE</text><text x="55" y="33" text-anchor="middle" font-size="8" fill="#15181c" font-family="ui-monospace,monospace">⚠ ACCÈS RÉSERVÉ</text></g>
      <g transform="translate(300 118)"><rect x="-2" y="-8" width="10" height="6" rx="2" fill="#15181c"/><rect width="14" height="46" rx="6" fill="#d63c3c"/><rect x="2" y="14" width="10" height="12" fill="#fff" opacity=".85"/><path d="M14 4q10 6 6 18" stroke="#15181c" stroke-width="2.4" fill="none"/></g>
      <g transform="translate(350 120)"><path d="M-12 48h24l-4-16h-16z" fill="#9b7a48"/>${[[-14, 6], [0, -6], [14, 4], [-6, 22], [8, 20]].map(([x, y]) => `<ellipse cx="${x}" cy="${y + 10}" rx="9" ry="16" transform="rotate(${x} ${x} ${y + 10})" fill="#3f8f5a"/>`).join('')}</g>`],
    // open space sous l'aile est
    est: ['Open space', `<rect width="400" height="200" fill="#232a31"/><rect y="160" width="400" height="40" fill="#2f3741"/>
      <g transform="translate(150 84)"><rect width="100" height="18" rx="3" fill="#56ccf2"/><text x="50" y="13" text-anchor="middle" font-size="9" font-weight="800" fill="#15181c" font-family="ui-monospace,monospace">OPEN SPACE · DEV</text></g>
      ${[40, 170, 300].map((x, k) => `<g transform="translate(${x} 104)"><rect y="30" width="80" height="6" fill="#9b7a48"/><path d="M6 36v24M74 36v24" stroke="#5b4a33" stroke-width="3"/><rect x="18" y="0" width="44" height="28" rx="2" fill="#15181c"/><rect x="21" y="3" width="38" height="22" fill="#0e1218"/>${[0, 1, 2, 3].map(l => `<rect class="code-l" style="animation-delay:-${(l * .6 + k).toFixed(1)}s" x="24" y="${6 + l * 5}" width="${10 + ((l * 7 + k * 5) % 22)}" height="2" fill="${['#6fcf7f', '#56ccf2', '#f2c230', '#bb6bd9'][(l + k) % 4]}"/>`).join('')}<path d="M40 28v3" stroke="#3a4352" stroke-width="3"/><g transform="translate(40 54)"><path d="M-12 0h24v-14h-24z" fill="#3a4352"/><path d="M-10 0l-4 12M10 0l4 12" stroke="#2b313b" stroke-width="3"/></g>${k === 1 ? '<g transform="translate(66 22)"><rect width="10" height="10" rx="2" fill="#e8e3d6"/><path class="steam" d="M3 -2c-1-3 1-4 0-7M7 -2c-1-3 1-4 0-7" stroke="#cfd6de" fill="none" stroke-width="1.2"/></g>' : ''}</g>`).join('')}
      <g transform="translate(372 88)"><rect x="-10" y="0" width="20" height="72" rx="3" fill="#cfd6de"/><rect x="-7" y="-26" width="14" height="26" rx="5" fill="#7fd3e6" opacity=".75"/><rect x="-4" y="20" width="8" height="5" fill="#56ccf2"/></g>
      <g transform="translate(16 118)"><path d="M-10 42h20l-3-14h-14z" fill="#9b7a48"/>${[[-10, 0], [0, -10], [10, 2], [0, 12]].map(([x, y]) => `<ellipse cx="${x}" cy="${y + 12}" rx="7" ry="14" transform="rotate(${x * 2} ${x} ${y + 12})" fill="#4f9a63"/>`).join('')}</g>`],
    // amphithéâtre dans l'aile formation
    formation: ['Amphithéâtre', `<rect width="400" height="200" fill="#26222e"/>
      <rect x="110" y="14" width="180" height="78" rx="3" fill="#f4f1e6" stroke="#9aa5b1" stroke-width="3"/><text x="200" y="32" text-anchor="middle" font-size="10" font-weight="700" fill="#2f80ed" font-family="ui-monospace,monospace">CIA = Confidentialité</text><text x="200" y="46" text-anchor="middle" font-size="10" font-weight="700" fill="#2f80ed" font-family="ui-monospace,monospace">+ Intégrité + Disponibilité</text>
      <circle cx="160" cy="70" r="12" fill="none" stroke="#eb5757" stroke-width="2"/><circle cx="178" cy="70" r="12" fill="none" stroke="#6fcf7f" stroke-width="2"/><circle cx="169" cy="56" r="12" fill="none" stroke="#f2c230" stroke-width="2"/><path d="M210 70h60M260 64l10 6-10 6" stroke="#3a4352" stroke-width="2" fill="none"/>
      <path class="projo" d="M200 0L120 14h160z" fill="#fff" opacity=".06"/>
      ${[0, 1, 2].map(r => Array.from({ length: 7 - r }, (_, i) => `<g transform="translate(${80 + r * 20 + i * 42} ${116 + r * 26})"><rect width="30" height="8" rx="3" fill="#6b3f8f"/><rect x="2" y="-12" width="26" height="13" rx="3" fill="#7d4ea6"/></g>`).join('')).join('')}
      <g transform="translate(330 120)"><rect width="10" height="40" fill="#3a4352"/><rect x="-6" y="-6" width="22" height="8" rx="2" fill="#5b6270"/></g>`],
  };

  function decors(host) {
    Object.entries(DECORS).forEach(([id, [nom, svg]]) => {
      const w = host.querySelector('.wing-' + id); if (!w || w.querySelector('.deco-zone')) return;
      const d = document.createElement('div'); d.className = 'deco-zone deco-' + id; d.setAttribute('aria-hidden', 'true');
      d.innerHTML = `<i class="deco-fenetres"></i><svg viewBox="0 0 400 200" preserveAspectRatio="xMidYMax meet">${svg.replace(/^<rect width="400" height="200" fill="#[0-9a-f]+"\/>/, '')}</svg><span class="deco-nom">${nom}</span>`;
      w.appendChild(d);
    });
  }

  // allées peintes au sol entre les rangées de zones
  const NOMS_ALLEES = ['ALLÉE A ▸ AILES OUEST ET EST', 'ALLÉE B ▸ AILE SUD', 'ALLÉE C ▸ FORMATION', 'ALLÉE D ▸ QUAI DE CHARGEMENT ⇢', 'ALLÉE E ▸ ANNEXES', 'ESCALIER ▼ SOUS-SOL'];
  function allees(host) {
    host.querySelectorAll('.allee, .sortie, .extincteur').forEach(e => e.remove());
    const hb = host.getBoundingClientRect(), zones = [...host.querySelectorAll(':scope > .wing')].map(w => w.getBoundingClientRect()).filter(r => r.height);
    const lignes = [...new Set(zones.map(r => Math.round(r.top)))].sort((a, b) => a - b);
    lignes.slice(1).forEach((top, k) => {
      const dessus = Math.max(...zones.filter(r => Math.round(r.top) < top).map(r => r.bottom));
      const h = top - dessus; if (h < 14) return;
      const a = document.createElement('div'); a.className = 'allee'; a.setAttribute('aria-hidden', 'true');
      Object.assign(a.style, { top: dessus - hb.top + 'px', height: h + 'px' });
      a.innerHTML = `<span>${NOMS_ALLEES[k] || 'ALLÉE'}</span>`; host.appendChild(a);
    });
    // sorties de secours et extincteurs le long des murs
    const H0 = host.scrollHeight;
    [[.33, 'gauche'], [.72, 'droite']].forEach(([y, cote]) => { const s = document.createElement('div'); s.className = 'sortie ' + cote; s.style.top = Math.round(H0 * y) + 'px'; s.innerHTML = '<b>🏃</b> SORTIE'; s.setAttribute('aria-hidden', 'true'); host.appendChild(s); });
    [.2, .55, .88].forEach((y, i) => { const e = document.createElement('div'); e.className = 'extincteur ' + (i % 2 ? 'droite' : 'gauche'); e.style.top = Math.round(H0 * y) + 'px'; e.setAttribute('aria-hidden', 'true'); e.title = 'Extincteur'; host.appendChild(e); });
  }

  let ro = null;
  H.interieur = {
    hall(host) {
      if (!host) return; decors(host);
      requestAnimationFrame(() => allees(host));
      ro?.disconnect(); let t = 0; ro = new ResizeObserver(() => { clearTimeout(t); t = setTimeout(() => host.isConnected && allees(host), 200); }); ro.observe(host);
    },
    stop() { ro?.disconnect(); ro = null; },
  };
})();
