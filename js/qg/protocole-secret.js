// Intelligences : 25. Atlas Secret Protocol — des commandes cachées à taper dans la conversation avec Atlas.
(() => {
  const { lire, ecrire, bulle } = H.kit;
  const C = '#4f46e5', tete = H.kit.tete('Intelligences', '🧠', C), K$ = H.kit.caisse('h51-protocole-gains');
  const log = t => H.journal?.log('intel', t), earn = b => H.journal?.earn(b);
  const avant = H.intel?.gains || (() => 0);
  H.intel = Object.assign(H.intel || {}, { gains: () => avant() + K$.total() });
  const KEY = 'h51-protocoles';
  const trouves = () => { const l = lire(KEY, []); return Array.isArray(l) ? l : []; };
  const norm = t => String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
  const MORSE = { E: '.', C: '-.-.', H: '....', O: '---' };
  const fx = (cls, ms) => { document.documentElement.classList.add(cls); setTimeout(() => document.documentElement.classList.remove(cls), ms); };
  const PROTOS = [
    ['aurore', '🌅', 'Le premier mot du jour : le ciel s\'allume avant le soleil.', 'Protocole Aurore activé. Regarde le haut de l\'écran.', () => fx('ps-aurore', 15000)],
    ['octet', '🐈', 'Le nom de celle qui dort en haut d\'une baie du datacenter.', 'Protocole Octet. Elle ne vient que quand on ne la cherche pas… sauf aujourd\'hui.', () => { const c = document.createElement('div'); c.className = 'ps-chat'; c.textContent = '🐈'; document.body.appendChild(c); setTimeout(() => c.remove(), 9000); }],
    ['1963', '📷', 'L\'année où la Salle Zéro s\'est allumée pour la première fois.', 'Protocole 1963. Voici le hangar tel qu\'il était le premier jour.', () => fx('ps-1963', 15000)],
    ['miroir', '🪞', 'Ce qu\'on traverse pour entrer dans The Mirror World.', 'évitca riorim elocotorP. (Protocole miroir activé.)', () => fx('ps-miroir', 4000)],
    ['echo', '📡', 'Le nom de l\'intelligence du premier contact.', `${[...'ECHO'].map(c => MORSE[c]).join(' ')}\nÉCHO te salue, en morse.`, () => fx('ps-echo', 3000)],
    ['zero', '⛔', 'Le secteur qui ne s\'ouvre qu\'avec huit preuves.', 'Protocole Zéro. Trois… deux… un… Certaines portes ne s\'ouvrent pas avec une commande. Le Secteur Zéro t\'attend.', () => { H.toast?.('⛔ <b>Protocole Zéro</b> · <a href="#secteur-zero">aller au Secteur Zéro</a>'); fx('ps-zero', 2500); }],
  ];
  (H.atlasCrochets = H.atlasCrochets || []).push(q => {
    const n = norm(q); if (!n.startsWith('protocole')) return null;
    const mot = n.replace(/^protocole\s*/, '').replace(/^d /, ''), P = PROTOS.find(p => p[0] === mot);
    if (!P) return mot ? `Protocole « ${mot} » inconnu. Je n'exécute que les protocoles que je connais.` : 'Quel protocole ? Il faut un mot après « protocole ».';
    P[4](); const l = trouves(); if (!l.includes(P[0])) { l.push(P[0]); ecrire(KEY, l); K$.gagner('ps-' + P[0], 2); log('Atlas Secret Protocol : protocole ' + P[0] + ' découvert'); H.toast?.(`${P[1]} <b>Protocole secret découvert</b> (${l.length} / ${PROTOS.length}) · <a href="#atlas-secret-protocol">voir</a>`); if (l.length === PROTOS.length) { earn('protocole-secret'); H.intel?.fin?.(); } else if (l.length === 1) earn('premier-protocole'); if (H.current === 'atlas-secret-protocol') H.views['atlas-secret-protocol']?.render(document.getElementById('view')); }
    return `${P[1]} ${P[3]}`;
  });
  H.view('atlas-secret-protocol', {
    title: 'Atlas Secret Protocol', icon: 'atlas-secret-protocol', sub: 'Des commandes cachées à découvrir', zone: 'Intelligences',
    render(v) {
      const l = trouves();
      v.innerHTML = tete('atlas-secret-protocol', '🗝️ Atlas Secret Protocol', 'Atlas obéit à des commandes que personne n\'a jamais documentées. Elles commencent toutes par le mot « protocole », suivi d\'un mot secret, et se tapent directement dans la conversation avec Atlas (le bouton ◉ Atlas, en haut). Voici les indices laissés par l\'ancien administrateur.') + bulle(l.length === PROTOS.length ? ['ok', '🗝️ Tous les protocoles secrets sont découverts.'] : null) + `
        <div class="card"><h3>📜 Le carnet de l'administrateur (${l.length} / ${PROTOS.length})</h3><div class="ps-grille">${PROTOS.map(([k, e, ind]) => `<div class="ps-p ${l.includes(k) ? 'ok' : ''}"><span>${l.includes(k) ? e : '🔒'}</span><div><b>${l.includes(k) ? 'protocole ' + k : 'protocole ' + '•'.repeat(k.length)}</b><small>${ind}</small></div></div>`).join('')}</div>
          <p class="hint">Exemple de syntaxe : « protocole motsecret ». Les accents et majuscules ne comptent pas.</p>
          <button class="btn primary" id="ps-ouvrir">◉ Ouvrir la conversation avec Atlas</button></div>
        <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px">${[['succes-secrets', '🗝️ Succès secrets'], ['atlas-secrets', '🗝️ Atlas Secrets'], ['passages-caches', '🚪 Passages cachés'], ['terminal-challenge', '⌨️ Terminal Challenge']].map(([id, t]) => `<button class="btn" data-go="${id}">${t}</button>`).join('')}</div>`;
      H.$$('[data-go]', v).forEach(b => b.onclick = () => { location.hash = b.dataset.go; });
      H.$('#ps-ouvrir', v).onclick = () => document.getElementById('atlas-toggle')?.click();
    },
  });
})();
