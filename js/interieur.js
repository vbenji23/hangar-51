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
      <g class="poster-deco">${[[30, 40, '#f2c230', 'MS-DOS'], [96, 46, '#eb5757', 'ARPANET'], [300, 40, '#56ccf2', 'PONG']].map(([x, y, c, t]) => `<g transform="translate(${x} ${y})"><rect width="44" height="56" fill="${c}"/><rect x="4" y="4" width="36" height="34" fill="#15181c"/><text x="22" y="49" text-anchor="middle" font-size="7" font-weight="800" fill="#15181c" font-family="ui-monospace,monospace">${t}</text><circle cx="22" cy="21" r="9" fill="none" stroke="${c}" stroke-width="2"/></g>`).join('')}</g>
      <g class="aquarium-deco" transform="translate(172 22) scale(.8)"><rect y="40" width="70" height="20" fill="#5b4a33"/><rect width="70" height="40" rx="2" fill="#56ccf255" stroke="#9fd0ea" stroke-width="2"/><path d="M4 36q8-8 12 0q6-10 10 0" stroke="#3f8f5a" stroke-width="2" fill="none"/>${[[18, 14, '#f2994a'], [44, 24, '#f2c230'], [30, 30, '#eb5757']].map(([x, y, c], i) => `<g class="poisson" style="animation-delay:-${i * 1.3}s"><path transform="translate(${x} ${y})" d="M0 0q6-5 10 0q-4 5-10 0zM10 0l4-3v6z" fill="${c}"/></g>`).join('')}<circle class="bulle-aq" cx="56" cy="30" r="1.5" fill="#fff" opacity=".7"/></g>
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
    host.querySelectorAll('.allee, .sortie, .extincteur, .tapis-rouge').forEach(e => e.remove());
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
    // tapis rouge devant le Quartier général
    const qg = host.querySelector('.qg'); if (qg) { const r = qg.getBoundingClientRect(), t = document.createElement('div'); t.className = 'tapis-rouge'; Object.assign(t.style, { left: r.left - hb.left + r.width * .3 + 'px', width: r.width * .4 + 'px', top: r.bottom - hb.top + 'px' }); host.appendChild(t); }
    [.2, .55, .88].forEach((y, i) => { const e = document.createElement('div'); e.className = 'extincteur ' + (i % 2 ? 'droite' : 'gauche'); e.style.top = Math.round(H0 * y) + 'px'; e.setAttribute('aria-hidden', 'true'); e.title = 'Extincteur'; host.appendChild(e); });
  }

  // décorations achetées à la boutique (affichées seulement si on les possède)
  function boutique(host) {
    if (host.querySelector('.plante-deco')) return;
    [['8%', 'gauche'], ['92%', 'droite'], ['47%', 'gauche'], ['63%', 'droite']].forEach(([y, c]) => { const p = document.createElement('div'); p.className = 'plante-deco ' + c; p.style.top = y; p.setAttribute('aria-hidden', 'true'); p.innerHTML = '<svg viewBox="0 0 40 60" width="34" height="50"><path d="M10 58h20l-3-16H13z" fill="#9b7a48"/><ellipse cx="12" cy="30" rx="7" ry="15" transform="rotate(-25 12 30)" fill="#3f8f5a"/><ellipse cx="28" cy="28" rx="7" ry="15" transform="rotate(25 28 28)" fill="#4f9a63"/><ellipse cx="20" cy="22" rx="7" ry="17" fill="#5aa86e"/></svg>'; host.appendChild(p); });
    const d = document.createElement('div'); d.className = 'disco'; d.setAttribute('aria-hidden', 'true'); d.innerHTML = '<i></i>'; host.appendChild(d);
    const ch = document.createElement('div'); ch.className = 'chat-jour'; ch.setAttribute('aria-hidden', 'true');
    ch.innerHTML = '<svg viewBox="0 0 60 36" width="48" height="29"><path d="M8 26c0-8 8-14 20-14s18 4 20 10l6-12 2 14c0 6-4 10-10 10H14c-4 0-6-4-6-8z" fill="#1d1f22"/><path d="M48 14l3-8 3 8z" fill="#1d1f22"/><circle cx="51" cy="17" r="1.6" fill="#f2c230"/><path class="queue" d="M10 24c-6-2-8-10-4-14" stroke="#1d1f22" stroke-width="3.5" fill="none" stroke-linecap="round"/><g class="pattes"><path d="M16 34v-6M24 34v-6M38 34v-6M44 34v-6" stroke="#1d1f22" stroke-width="3" stroke-linecap="round"/></g></svg>';
    host.appendChild(ch);
    const hz = document.createElement('div'); hz.className = 'horloge-deco'; hz.setAttribute('aria-hidden', 'true'); hz.innerHTML = '<i class="ah"></i><i class="am"></i><i class="as"></i>'; host.appendChild(hz);
    const di = document.createElement('button'); di.className = 'distrib-deco'; di.title = 'Distributeur de boissons'; di.setAttribute('aria-label', 'Distributeur de boissons : se servir une boisson'); di.innerHTML = '<svg viewBox="0 0 30 50" width="30" height="50"><rect x="1" y="1" width="28" height="48" rx="3" fill="#c0392b"/><rect x="4" y="5" width="16" height="28" rx="1" fill="#1b2a4a"/>' + [0, 1, 2, 3].map(r => [0, 1].map(c => `<rect x="${6 + c * 7}" y="${8 + r * 6}" width="5" height="4" fill="${['#f2c230', '#6fcf7f', '#56ccf2', '#f5f5f5'][(r + c) % 4]}"/>`).join('')).join('') + '<rect x="22" y="8" width="5" height="10" fill="#15181c"/><circle cx="24.5" cy="22" r="1.4" fill="#6fcf7f"/><rect x="5" y="38" width="20" height="7" rx="1" fill="#15181c"/><text x="15" y="31" font-size="0"></text></svg>'; host.appendChild(di);
    const ro = document.createElement('div'); ro.className = 'robot-asp'; ro.setAttribute('aria-hidden', 'true'); ro.innerHTML = '<svg viewBox="0 0 40 20" width="40" height="20"><ellipse cx="20" cy="12" rx="18" ry="7" fill="#3a4352"/><ellipse cx="20" cy="9" rx="16" ry="6" fill="#cfd6de"/><circle class="robot-led" cx="20" cy="7" r="2" fill="#6fcf7f"/><path d="M6 14q-6 2-4 5M34 14q6 2 4 5" stroke="#9aa5b1" stroke-width="1.4" fill="none"/></svg>'; host.appendChild(ro);
    requestAnimationFrame(() => { const a = host.querySelectorAll('.allee')[1] || host.querySelector('.allee'); if (a) ch.style.top = (parseFloat(a.style.top) + parseFloat(a.style.height) / 2 - 18) + 'px'; });
  }

  let ro = null;
  H.interieur = {
    hall(host) {
      if (!host) return; decors(host); boutique(host);
      requestAnimationFrame(() => { allees(host); const al = host.querySelectorAll('.allee'), a = al[1], ch = host.querySelector('.chat-jour'), rb = host.querySelector('.robot-asp'), a2 = al[3] || al[0]; if (a && ch) ch.style.top = (parseFloat(a.style.top) + parseFloat(a.style.height) / 2 - 18) + 'px'; if (a2 && rb) rb.style.top = (parseFloat(a2.style.top) + parseFloat(a2.style.height) / 2 - 10) + 'px'; });
      ro?.disconnect(); let t = 0; ro = new ResizeObserver(() => { clearTimeout(t); t = setTimeout(() => host.isConnected && allees(host), 200); }); ro.observe(host);
    },
    stop() { ro?.disconnect(); ro = null; },
  };
})();
