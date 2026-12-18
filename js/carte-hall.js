// Hangar 51 — le hall devient une carte dessinée : un bâtiment par aile, des rues, des passants.
// Un clic sur un bâtiment ouvre l'aile (ses salles) sous la carte, avec sa façade illustrée.
(() => {
  const INK = '#2b2340', K = 'h51-aile-ouverte';
  const S = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
  const s2 = `stroke="${INK}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`;
  const hsh = t => { let h = 2166136261; for (const c of String(t)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const clair = (c, k) => `color-mix(in srgb,${c} ${k}%,#fff)`, fonce = (c, k) => `color-mix(in srgb,${c} ${k}%,${INK})`;
  const nuit = () => H.theme?.mode?.() !== 'jour';
  const fenetre = (x, y, w, h, n) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${n ? '#ffd86b' : '#bfe6ff'}" ${s2}/><path d="M${x + w / 2} ${y}v${h}M${x} ${y + h / 2}h${w}" ${s2} opacity=".6"/>${n ? '' : `<path d="M${x + 3} ${y + h - 4}l${Math.min(8, w / 2)} -${Math.min(8, h / 2)}" stroke="#fff" stroke-width="2" opacity=".8"/>`}`;
  const fenetres = (x, y, cols, rows, w, h, gx, gy, n, seed) => { let o = ''; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) o += fenetre(x + c * gx, y + r * gy, w, h, n && (hsh(seed + r + '-' + c) % 3 !== 0)); return o; };
  const porte = (x, y, w, h, col) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="${fonce(col, 55)}" ${S}/><circle cx="${x + w - 6}" cy="${y + h / 2 + 2}" r="2" fill="#ffcb3b"/>`;

  // ---- les modèles de bâtiments (origine : coin bas gauche du terrain, largeur 160) ----
  const MODELES = {
    hangar: (c, n, sd) => `<path d="M10 0V-70Q80 -130 150 -70V0Z" fill="${clair(c, 55)}" ${S}/><path d="M30 -78Q80 -112 130 -78" fill="none" ${s2} opacity=".5"/><path d="M45 0V-52H115V0" fill="${fonce(c, 40)}" ${S}/>${[0, 1, 2, 3].map(i => `<path d="M${50 + i * 17} -48l12 0" stroke="#ffcb3b" stroke-width="5"/>`).join('')}<path d="M45 -40h70" ${s2} opacity=".5"/>${fenetre(20, -56, 16, 14, n)}${fenetre(124, -56, 16, 14, n)}`,
    labo: (c, n, sd) => `<rect x="14" y="-74" width="132" height="74" rx="6" fill="${clair(c, 50)}" ${S}/><path d="M40 -74a40 40 0 0 1 80 0z" fill="${clair(c, 25)}" ${S}/><path d="M60 -96v-14h10v14l10 18h-30z" fill="#7cf0c0" ${S}/><circle class="cv-fumee" cx="65" cy="-118" r="5" fill="#7cf0c0" opacity=".8"/>${fenetres(24, -60, 4, 2, 20, 16, 30, 24, n, sd)}${porte(66, -26, 28, 26, c)}`,
    tour: (c, n, sd) => `<path d="M60 0V-90h40V0" fill="${clair(c, 50)}" ${S}/><path d="M80 -90V-150M66 -100l14 -50 14 50M70 -125h20" fill="none" ${S}/><circle class="cv-clign" cx="80" cy="-154" r="5" fill="#ff5a5a" ${s2}/><path d="M60 -138a28 28 0 0 1 0 -24M100 -138a28 28 0 0 0 0 -24" fill="none" ${s2}/><rect x="20" y="-46" width="120" height="46" rx="5" fill="${clair(c, 35)}" ${S}/>${fenetres(28, -38, 2, 1, 18, 14, 24, 0, n, sd)}${fenetres(96, -38, 2, 1, 18, 14, 24, 0, n, sd + 'b')}${porte(68, -26, 24, 26, c)}${fenetres(70, -80, 1, 2, 20, 14, 0, 22, n, sd + 't')}`,
    bunker: (c, n, sd) => `<path d="M8 0V-50l20 -18h104l20 18V0Z" fill="${clair(c, 40)}" ${S}/><path d="M8 -50h144" ${s2} opacity=".5"/><circle cx="80" cy="-26" r="22" fill="#b9bfcc" ${S}/><circle cx="80" cy="-26" r="13" fill="none" ${s2}/>${[0, 60, 120].map(a => `<path d="M80 -39v26" ${s2} transform="rotate(${a} 80 -26)"/>`).join('')}<path d="M130 -68l14 -8 4 6-14 8z" fill="#ddd" ${s2}/><circle class="cv-clign" cx="146" cy="-74" r="2.5" fill="#ff5a5a"/><rect x="20" y="-44" width="30" height="8" fill="#ffcb3b" ${s2}/><path d="M24 -44l6 8M34 -44l6 8M44 -44l6 8" stroke="${INK}" stroke-width="3"/>`,
    ecole: (c, n, sd) => `<rect x="14" y="-70" width="132" height="70" fill="${clair(c, 55)}" ${S}/><path d="M6 -70L80 -110L154 -70Z" fill="${fonce(c, 75)}" ${S}/><circle cx="80" cy="-86" r="10" fill="#fff" ${s2}/><path d="M80 -86v-6M80 -86l4 3" ${s2}/><path d="M80 -110v-16h16l-4 5 4 5h-16" fill="#ff5a5a" ${s2}/>${fenetres(24, -58, 2, 2, 18, 16, 26, 26, n, sd)}${fenetres(102, -58, 2, 2, 18, 16, 26, 26, n, sd + 'd')}${porte(66, -34, 28, 34, c)}<path d="M60 0v-4h40v4" fill="#ddd" ${s2}/>`,
    arcade: (c, n, sd) => `<rect x="12" y="-84" width="136" height="84" rx="8" fill="${fonce(c, 70)}" ${S}/><rect x="22" y="-108" width="116" height="30" rx="10" fill="#2b2340" ${S}/>${Array.from({ length: 9 }, (_, i) => `<circle class="${i % 2 ? 'cv-clign' : ''}" cx="${32 + i * 12}" cy="-93" r="3.5" fill="${['#ffcb3b', '#7cf0c0', '#ff6bd5'][i % 3]}"/>`).join('')}<path d="M80 -128l5 10 11 1-8 7 3 11-11-6-11 6 3-11-8-7 11-1z" fill="#ffcb3b" ${s2}/>${fenetre(24, -66, 34, 26, n)}${fenetre(102, -66, 34, 26, n)}${porte(64, -40, 32, 40, '#ff6bd5')}`,
    usine: (c, n, sd) => `<path d="M10 0V-60l28 -22v22l28 -22v22l28 -22v22l28 -22V0Z" fill="${clair(c, 50)}" ${S}/><rect x="126" y="-118" width="16" height="58" fill="#c9c3d6" ${S}/><path d="M126 -104h16M126 -92h16" stroke="#ff5a5a" stroke-width="4"/><circle class="cv-fumee" cx="134" cy="-128" r="8" fill="#e6e0f2"/><circle class="cv-fumee" style="animation-delay:1.4s" cx="138" cy="-128" r="6" fill="#e6e0f2"/>${fenetres(20, -46, 4, 1, 18, 14, 26, 0, n, sd)}${porte(118, -32, 26, 32, c)}`,
    serveurs: (c, n, sd) => `<rect x="12" y="-80" width="136" height="80" rx="6" fill="${clair(c, 45)}" ${S}/><rect x="12" y="-90" width="136" height="12" rx="4" fill="${fonce(c, 70)}" ${S}/>${[0, 1, 2, 3].map(i => `<rect x="${22 + i * 30}" y="-70" width="22" height="48" rx="3" fill="#2b2340" ${s2}/>${[0, 1, 2, 3, 4].map(j => `<circle class="${(i + j) % 3 ? '' : 'cv-clign'}" cx="${28 + i * 30}" cy="${-62 + j * 9}" r="2" fill="${(i + j) % 2 ? '#7cf0c0' : '#ffcb3b'}"/><path d="M${32 + i * 30} ${-62 + j * 9}h8" stroke="#6d6385" stroke-width="2"/>`).join('')}`).join('')}<path d="M24 -96l8 -10h20l8 10" fill="#ddd" ${s2}/><circle cx="120" cy="-102" r="10" fill="#fff" ${s2}/><path d="M120 -102l8 -8" ${s2}/>`,
    maison: (c, n, sd) => `<rect x="22" y="-64" width="116" height="64" fill="${clair(c, 55)}" ${S}/><path d="M10 -62L80 -112L150 -62Z" fill="#ff7a59" ${S}/><rect x="110" y="-104" width="14" height="26" fill="#c9c3d6" ${S}/><circle class="cv-fumee" cx="117" cy="-112" r="6" fill="#e6e0f2"/>${fenetre(34, -50, 24, 20, n)}${fenetre(102, -50, 24, 20, n)}${porte(66, -40, 28, 40, c)}<circle cx="80" cy="-84" r="9" fill="${n ? '#ffd86b' : '#bfe6ff'}" ${s2}/>`,
    observatoire: (c, n, sd) => `<rect x="30" y="-56" width="100" height="56" fill="${clair(c, 50)}" ${S}/><path d="M24 -56a56 56 0 0 1 112 0z" fill="#e8e4f4" ${S}/><path d="M74 -108l12 0 -2 50h-8z" fill="${fonce(c, 60)}" ${s2}/><path d="M80 -96l34 -26" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M80 -96l34 -26" stroke="#9fa6b8" stroke-width="4" stroke-linecap="round"/>${fenetre(40, -44, 16, 14, n)}${fenetre(104, -44, 16, 14, n)}${porte(68, -30, 24, 30, c)}`,
    qg: (c, n, sd) => `<rect x="6" y="-94" width="148" height="94" rx="6" fill="${clair(c, 50)}" ${S}/><rect x="40" y="-120" width="80" height="28" rx="4" fill="${clair(c, 30)}" ${S}/><path d="M80 -120v-30" ${S}/><path d="M80 -150h26l-6 7 6 7h-26" fill="#ff5a5a" ${s2}/><path d="M118 -128a14 14 0 0 1 22 -12z" fill="#fff" ${s2}/><path d="M129 -134l6 -10" ${s2}/>${fenetres(16, -80, 5, 2, 18, 14, 26, 22, n, sd)}${porte(62, -32, 36, 32, c)}<text x="80" y="-102" font-family="Fredoka,sans-serif" font-weight="700" font-size="13" text-anchor="middle" fill="${INK}">QG</text>`,
    bureau: (c, n, sd) => `<rect x="30" y="-120" width="70" height="120" rx="4" fill="${clair(c, 50)}" ${S}/><rect x="96" y="-74" width="50" height="74" rx="4" fill="${clair(c, 35)}" ${S}/>${fenetres(38, -110, 3, 5, 14, 12, 20, 20, n, sd)}${fenetres(104, -64, 2, 3, 14, 12, 20, 20, n, sd + 'x')}${porte(52, -22, 26, 22, c)}<path d="M14 0v-26a10 10 0 0 1 20 0V0" fill="#5ed38a" ${s2}/>`,
    atlas: (c, n, sd) => `<path d="M40 0V-110L80 -130L120 -110V0Z" fill="#bfe6ff" ${S}/><path d="M80 -130V0M40 -80h80M40 -40h80" ${s2} opacity=".5"/><circle cx="80" cy="-150" r="16" fill="#7c5cff" ${S}/><circle cx="80" cy="-150" r="24" fill="none" stroke="#7c5cff" stroke-width="2" class="cv-clign"/><circle cx="74" cy="-152" r="2.5" fill="#fff"/><circle cx="86" cy="-152" r="2.5" fill="#fff"/><path d="M75 -145q5 4 10 0" stroke="#fff" stroke-width="2" fill="none"/><rect x="14" y="-36" width="132" height="36" rx="6" fill="${clair(c, 40)}" ${S}/>${porte(66, -30, 28, 30, c)}${fenetres(22, -28, 2, 1, 16, 14, 22, 0, n, sd)}${fenetres(104, -28, 2, 1, 16, 14, 22, 0, n, sd + 'a')}`,
    quai: (c, n, sd) => `<rect x="6" y="-74" width="110" height="74" rx="4" fill="${clair(c, 50)}" ${S}/><path d="M2 -74h118l-8 -16H10z" fill="${fonce(c, 70)}" ${S}/><path d="M20 0v-50h40v50M66 0v-50h40v50" fill="#e8e4f4" ${S}/>${[0, 1, 2, 3, 4].map(i => `<path d="M20 ${-44 + i * 9}h40M66 ${-44 + i * 9}h40" ${s2} opacity=".4"/>`).join('')}<g transform="translate(116 0)"><rect x="0" y="-38" width="30" height="30" rx="4" fill="#ffcb3b" ${S}/><rect x="4" y="-34" width="12" height="10" fill="#bfe6ff" ${s2}/><circle cx="8" cy="-6" r="6" fill="#555" ${s2}/><circle cx="24" cy="-6" r="6" fill="#555" ${s2}/></g><rect x="100" y="-20" width="14" height="14" fill="#d9a35a" ${s2}/>`,
    annexes: (c, n, sd) => `<rect x="10" y="-60" width="70" height="60" fill="${clair(c, 50)}" ${S}/><rect x="80" y="-74" width="70" height="74" fill="${clair(c, 35)}" ${S}/>${[0, 1, 2, 3, 4].map(i => `<path d="M${10 + i * 14} -60h14v10a7 7 0 0 1 -14 0z" fill="${i % 2 ? '#fff' : '#ff7a59'}" ${s2}/>`).join('')}${porte(30, -34, 24, 34, c)}${fenetre(92, -62, 22, 18, n)}${fenetre(120, -62, 22, 18, n)}${porte(102, -30, 26, 30, c)}<text x="45" y="-66" font-size="14" text-anchor="middle">☕</text>`,
    serre: (c, n, sd) => `<path d="M14 0V-50Q80 -120 146 -50V0Z" fill="#c9f2e6" fill-opacity=".85" ${S}/><path d="M80 -84V0M40 -64V0M120 -64V0M14 -40h132" ${s2} opacity=".5"/>${[30, 58, 96, 124].map((x, i) => `<path d="M${x} 0c-6 -14 -2 -26 ${i % 2 ? 8 : -6} -34" stroke="#22a45d" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="${x + (i % 2 ? 8 : -6)}" cy="-36" r="7" fill="#5ed38a" ${s2}/>`).join('')}<circle cx="80" cy="-96" r="7" fill="${c}" ${s2}/>`,
    confort: (c, n, sd) => `<rect x="10" y="-70" width="140" height="70" rx="6" fill="${clair(c, 50)}" ${S}/>${[0, 1, 2, 3, 4, 5, 6].map(i => `<path d="M${10 + i * 20} -70h20v12a10 10 0 0 1 -20 0z" fill="${i % 2 ? '#fff' : c}" ${s2}/>`).join('')}<rect x="30" y="-100" width="100" height="26" rx="10" fill="#fff8ec" ${S}/><text x="80" y="-82" font-family="Fredoka,sans-serif" font-weight="700" font-size="13" text-anchor="middle" fill="${INK}">☕ 🍽️ 🛋️</text>${fenetre(20, -44, 30, 24, n)}${fenetre(110, -44, 30, 24, n)}${porte(64, -40, 32, 40, c)}<circle cx="146" cy="-8" r="8" fill="#5ed38a" ${s2}/><path d="M146 0v-4" ${s2}/>`,
    aero: (c, n, sd) => `<path d="M6 0V-60q74 -62 148 0V0Z" fill="${clair(c, 35)}" ${S}/><path d="M30 -78v78M80 -100v100M130 -78v78" ${s2} opacity=".35"/><rect x="24" y="-46" width="112" height="46" fill="${fonce(c, 70)}" ${S}/><text x="80" y="-12" text-anchor="middle" font-size="30">✈️</text><path d="M60 -96h40" stroke="#fff" stroke-width="4" opacity=".6"/>`,
    futur: (c, n, sd) => `<path d="M50 0V-96q30 -30 60 0V0Z" fill="#e8f7ff" ${S}/><ellipse cx="80" cy="-104" rx="54" ry="12" fill="none" stroke="${c}" stroke-width="5" class="cv-clign"/><circle cx="80" cy="-116" r="12" fill="${c}" ${S}/><path d="M50 -60h60M50 -30h60" ${s2} opacity=".5"/>${fenetres(58, -86, 2, 2, 18, 14, 26, 30, n, sd)}${porte(66, -26, 28, 26, c)}<path d="M14 0l12 -40h18L32 0z" fill="${clair(c, 40)}" ${S}/><path d="M146 0l-12 -40h-18L128 0z" fill="${clair(c, 40)}" ${S}/>`,
    secret: (c, n, sd) => `<path d="M20 0V-60L80 -96L140 -60V0Z" fill="#4b3f6b" ${S}/><path d="M64 0v-40a16 16 0 0 1 32 0V0" fill="#1c1733" ${S}/><circle cx="80" cy="-62" r="8" fill="${n ? '#ffd86b' : '#9d4edd'}" ${s2}/><path d="M40 -30l-4 -10M120 -30l4 -10" ${s2}/><text x="80" y="-70" font-size="16" text-anchor="middle">❓</text><circle class="cv-clign" cx="100" cy="-20" r="2" fill="#ffd86b"/>`,
  };
  const TYPE = n => { const t = n.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    if (/futur/.test(t)) return 'futur'; if (/aerospatial/.test(t)) return 'aero'; if (/secret|myster/.test(t)) return 'secret'; if (/quartier|qg|strateg/.test(t)) return 'qg'; if (/atlas/.test(t)) return 'atlas'; if (/quai|charge/.test(t)) return 'quai';
    if (/jeu|arcade/.test(t)) return 'arcade'; if (/formation|cours|ecole/.test(t)) return 'ecole'; if (/commun|radio/.test(t)) return 'tour'; if (/scien|labo/.test(t)) return 'labo';
    if (/explor|monde/.test(t)) return 'observatoire'; if (/vivant|serre/.test(t)) return 'serre'; if (/confort/.test(t)) return 'confort'; if (/vie|quotid/.test(t)) return 'maison'; if (/annexe/.test(t)) return 'annexes';
    if (/technique|logisti|usine/.test(t)) return 'usine'; if (/informati|infra|serveur|reseau/.test(t)) return 'serveurs'; if (/secur|restreint|sous-sol|bunker/.test(t)) return 'bunker';
    if (/gestion|cabinet|progress|special/.test(t)) return 'bureau'; return 'hangar'; };
  const EMO = { nord: '🧭', sud: '🛡️', est: '🌐', ouest: '🔐', formation: '🎓', qg: '🎖️', 'quai-zone': '📦', annexes: '☕', soussol: '⚡', labos: '🧬', restreinte: '🚧', gestion: '🏗️', cabinet: '💼', speciales: '🛰️', atlasint: '◉', vie: '🏡', progression: '🏆' };
  H.batiment = (type, c, n, seed) => (MODELES[type] || MODELES.hangar)(c, n, seed);

  const lireAiles = v => H.$$('.hangar > section.wing', v).map(sec => {
    const cl = [...sec.classList].find(x => x !== 'wing' && x !== 'dock') || 'aile', cle = cl.replace(/^wing-/, ''), st = sec.querySelector('header .stencil');
    let nom = (st?.textContent || cle).trim().replace(/^[▼▲◉•·\s]+/, ''); const em = nom.match(/^\p{Extended_Pictographic}\uFE0F?/u)?.[0] || EMO[cle] || '🏢'; nom = nom.replace(/^\p{Extended_Pictographic}\uFE0F?\s*/u, '');
    const col = (sec.style.getPropertyValue('--w') || '').trim() || (cle === 'qg' ? '#f2c230' : '#8aa4ff');
    return { sec, sel: '.' + cl, cle, nom, em, col, type: TYPE(nom + ' ' + cle), n: sec.querySelectorAll('[data-view],[data-room],[data-qg]').length };
  });

  const NOMS = { 'Laboratoires avancés': 'Laboratoires', 'Infrastructure et gestion': 'Infrastructure', 'Atlas Intelligence': 'Atlas', 'Bâtiments techniques': 'Bâtiments techniques', 'Exploration du hangar': 'Exploration', 'Salle de jeux cyber': 'Salle de jeux', 'Quai de chargement': 'Quai', 'Vie quotidienne': 'Vie quotidienne' };
  const court = t => { t = t.replace(/\s*[·:].*$/, '').trim(); if (NOMS[t]) return NOMS[t]; t = t.replace(/^Installations?\s+(de\s+la\s+|de\s+|d'|des\s+)?/i, '').replace(/\s+et\s+myst.*$/i, '').replace(/\s+avancées$/i, ''); t = t.charAt(0).toUpperCase() + t.slice(1); return t.length > 18 ? t.slice(0, 17) + '…' : t; };
  const carte = (ailes, cols) => {
    const PW = 200, PH = 210, top = 110, W = cols * PW + 40, rows = Math.ceil(ailes.length / cols), Hh = top + rows * PH + 30, n = nuit();
    const ciel = n ? ['#1d1940', '#3a2f6b'] : ['#7fd0ff', '#c9ecff'];
    let o = `<svg viewBox="0 0 ${W} ${Hh}" role="img" aria-label="Plan illustré du Hangar 51"><defs><linearGradient id="cv-ciel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${ciel[0]}"/><stop offset="1" stop-color="${ciel[1]}"/></linearGradient></defs>
      <rect width="${W}" height="${Hh}" fill="url(#cv-ciel)"/>`;
    o += n ? Array.from({ length: 40 }, (_, i) => `<circle cx="${hsh('e' + i) % W}" cy="${hsh('f' + i) % (top + 60)}" r="${1 + hsh('g' + i) % 2}" fill="#fff" opacity=".8"/>`).join('') + `<circle cx="${W - 90}" cy="54" r="28" fill="#fff4c2" ${S}/><circle cx="${W - 78}" cy="46" r="24" fill="${ciel[0]}"/>`
      : `<circle cx="${W - 90}" cy="56" r="30" fill="#ffd23f" ${S}/>${Array.from({ length: 8 }, (_, i) => `<path d="M${W - 90} 56m${Math.cos(i * .785) * 40} ${Math.sin(i * .785) * 40}l${Math.cos(i * .785) * 12} ${Math.sin(i * .785) * 12}" stroke="#ffb703" stroke-width="5" stroke-linecap="round"/>`).join('')}`;
    o += [0, 1, 2].map(i => `<g class="cv-nuage" style="animation-duration:${60 + i * 25}s;animation-delay:-${i * 23}s"><g transform="translate(0 ${30 + i * 24})"><path d="M20 30a16 16 0 0 1 20 -18a22 22 0 0 1 40 4a14 14 0 0 1 10 24z" fill="#fff" ${s2} opacity="${n ? .25 : .95}"/></g></g>`).join('');
    o += `<text x="28" y="58" font-family="Fredoka,sans-serif" font-weight="700" font-size="34" fill="${n ? '#fff' : INK}">Hangar 51</text><text x="30" y="86" font-family="Nunito,sans-serif" font-weight="700" font-size="16" fill="${n ? '#e6e0ff' : INK}">Plan du campus · clique sur un bâtiment</text>`;
    for (let r = 0; r < rows; r++) {
      const y0 = top + r * PH, sol = y0 + 165;
      o += `<rect x="0" y="${y0 + 40}" width="${W}" height="${PH - 40}" fill="${n ? '#3e6b4a' : '#8bd36b'}"/><path d="M0 ${y0 + 40}h${W}" stroke="${INK}" stroke-width="3"/>`;
      o += `<rect x="0" y="${sol}" width="${W}" height="10" fill="#e9dfc9" ${s2}/><rect x="0" y="${sol + 10}" width="${W}" height="32" fill="#5d5875" ${s2}/><path d="M0 ${sol + 26}h${W}" stroke="#ffe08a" stroke-width="3" stroke-dasharray="18 14"/>`;
      o += `<g class="cv-voiture" style="animation-duration:${14 + r * 3}s;animation-delay:-${r * 5}s"><g transform="translate(0 ${sol + 12})"><rect x="0" y="0" width="46" height="18" rx="7" fill="${['#ff5a5a', '#4da3ff', '#ffcb3b', '#5ed38a'][r % 4]}" ${s2}/><rect x="10" y="-9" width="24" height="12" rx="4" fill="#bfe6ff" ${s2}/><circle cx="11" cy="18" r="5" fill="${INK}"/><circle cx="35" cy="18" r="5" fill="${INK}"/></g></g>`;
      o += [0, 1].map(k => { const a = 20 + hsh('p' + r + k) % 300, b = a + 260 + hsh('q' + r + k) % 400; return `<g class="cv-pieton" style="--a:${a}px;--b:${b}px;animation-duration:${18 + k * 7}s;animation-direction:alternate;animation-delay:-${k * 6 + r}s"><g transform="translate(0 ${sol + 4})"><circle cx="0" cy="-22" r="5" fill="#f2c9a0" ${s2}/><rect x="-5" y="-17" width="10" height="13" rx="4" fill="${['#7c5cff', '#ff6bd5', '#22a45d', '#ff8a1f'][(r + k) % 4]}" ${s2}/><path d="M-2 -4v6M2 -4v6" ${s2}/></g></g>`; }).join('');
    }
    ailes.forEach((a, i) => {
      const r = Math.floor(i / cols), c = i % cols, x = 20 + c * PW + 20, base = top + r * PH + 165;
      o += `<g transform="translate(${x - 14} ${base})"><circle cx="0" cy="-22" r="14" fill="#5ed38a" ${s2}/><path d="M0 -8v8" stroke="#8a5a3a" stroke-width="5"/></g>`;
      o += `<g class="cv-bat" tabindex="0" role="button" aria-label="${H.esc(a.nom)} : ${a.n} salles" data-cv="${i}"><g transform="translate(${x} ${base})">${H.batiment(a.type, a.col, n, a.cle)}
        <g class="cv-panneau" transform="translate(80 18)"><rect x="-74" y="-12" width="148" height="26" rx="10" fill="#fff8ec" ${s2}/><text x="0" y="6" font-family="Fredoka,sans-serif" font-weight="600" font-size="13" text-anchor="middle" fill="${INK}">${a.em} ${H.esc(court(a.nom))}</text></g>
        <g transform="translate(150 -${a.type === 'tour' ? 150 : 120})"><circle r="13" fill="${a.col}" ${s2}/><text y="5" font-family="Fredoka,sans-serif" font-weight="700" font-size="12" text-anchor="middle" fill="${INK}">${a.n}</text></g></g></g>`;
    });
    return o + '</svg>';
  };
  const facade = a => { const n = nuit(), ciel = n ? ['#1d1940', '#3a2f6b'] : ['#7fd0ff', '#c9ecff'];
    return `<svg viewBox="0 0 640 220" role="img" aria-label="Façade : ${H.esc(a.nom)}"><defs><linearGradient id="cvf-c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${ciel[0]}"/><stop offset="1" stop-color="${ciel[1]}"/></linearGradient></defs><rect width="640" height="220" fill="url(#cvf-c)"/>
      <rect y="176" width="640" height="44" fill="${n ? '#3e6b4a' : '#8bd36b'}"/><path d="M0 176h640" stroke="${INK}" stroke-width="3"/>
      ${[40, 560, 600].map(x => `<g transform="translate(${x} 176)"><circle cx="0" cy="-30" r="20" fill="#5ed38a" ${s2}/><path d="M0 -12v12" stroke="#8a5a3a" stroke-width="6"/></g>`).join('')}
      <g transform="translate(220 176) scale(1.25)">${H.batiment(a.type, a.col, n, a.cle)}</g>
      <g transform="translate(110 176)"><circle cx="0" cy="-30" r="7" fill="#f2c9a0" ${s2}/><rect x="-7" y="-23" width="14" height="18" rx="5" fill="${a.col}" ${s2}/><path d="M-3 -5v6M3 -5v6" ${s2}/><path d="M7 -18l10 -8" ${s2}/></g>
      <g transform="translate(470 120)"><rect x="-60" y="-34" width="120" height="44" rx="12" fill="#fff8ec" ${S}/><text x="0" y="-8" font-family="Fredoka,sans-serif" font-weight="700" font-size="20" text-anchor="middle" fill="${INK}">${a.em} ${a.n}</text><text x="0" y="6" font-family="Nunito,sans-serif" font-weight="700" font-size="11" text-anchor="middle" fill="${INK}">salle${a.n > 1 ? 's' : ''} à visiter</text><path d="M-6 10l6 12 6-12" fill="#fff8ec" ${s2}/></g></svg>`; };

  let ailesCourantes = [];
  H.carteHall = (v) => {
    const hangar = H.$('.hangar', v); if (!hangar) return;
    const ailes = lireAiles(v); ailesCourantes = ailes;
    const cols = innerWidth < 640 ? 2 : innerWidth < 1000 ? 4 : 5;
    hangar.classList.add('cv-mode');
    const bloc = document.createElement('div'); bloc.className = 'cv-bloc';
    const ZONES = [['01', 17, 22, '.aero'], ['02', 45, 22, '.comms'], ['02', 82, 19, '.speciales'], ['03', 17, 41, '.sciences'], ['04', 86, 41, '.forma'], ['◉', 50, 43, '.atlasint'], ['05', 15, 61, '.infoav'], ['06', 85, 63, '.secu'], ['07', 18, 85, '.confort'], ['08', 82, 86, '.logi'], ['▼', 50, 70, '.myst'], ['51', 50, 93, '.qg']]
      .map(([n, x, y, sel]) => [n, x, y, ailes.findIndex(a => a.sec.matches(sel))]).filter(z => z[3] >= 0);
    const vueMem = (() => { try { return sessionStorage.getItem('h51-vue-hall') || 'photo'; } catch { return 'photo'; } })();
    bloc.innerHTML = `<div class="hp-onglets" role="tablist"><button class="btn ${vueMem === 'photo' ? 'on' : ''}" data-hv="photo" role="tab">🏛️ Intérieur du hangar</button><button class="btn ${vueMem === 'campus' ? 'on' : ''}" data-hv="campus" role="tab">🏙️ ${H.h3d?.ok ? 'Campus en 3D' : 'Plan du campus'}</button></div>
      <div class="hp-vue" ${vueMem === 'photo' ? '' : 'hidden'}><div class="hp-defile"><div class="hp-scene"><img src="img/hall-51.jpg" alt="Le grand hall du Hangar 51 : plusieurs étages de salles vitrées autour d'un globe holographique" draggable="false"><div class="hp-fx" aria-hidden="true"><i class="hp-globe"></i><i class="hp-rayon"></i><i class="hp-balayage"></i>${Array.from({ length: 14 }, (_, k) => `<i class="hp-poussiere" style="left:${8 + hsh('px' + k) % 84}%;top:${10 + hsh('py' + k) % 80}%;animation-delay:-${hsh('pd' + k) % 9}s;animation-duration:${7 + hsh('pt' + k) % 6}s"></i>`).join('')}</div>
        ${ZONES.map(([n, x, y, i]) => `<button class="hp-zone" data-cv="${i}" style="left:${x}%;top:${y}%;--c:${ailes[i].col}" aria-label="${H.esc(ailes[i].nom)} : ${ailes[i].n} salles"><span class="hp-num">${n}</span><span class="hp-nom">${ailes[i].em} ${H.esc(court(ailes[i].nom))}</span><span class="hp-n">${ailes[i].n}</span></button>`).join('')}</div></div>
        <p class="hp-legende">Touche une zone du hall pour entrer dans l'aile<span class="hp-mob"> (fais glisser l'image sur les côtés pour tout voir)</span>. Les autres ailes sont juste en dessous.</p>
        <div class="hp-ailes">${ailes.map((a, i) => `<button class="hp-aile" data-cv="${i}" style="--c:${a.col}"><span>${a.em}</span><b>${H.esc(court(a.nom))}</b><i>${a.n}</i></button>`).join('')}</div></div>
      <div class="cv-carte" ${vueMem === 'campus' ? '' : 'hidden'}>${carte(ailes, cols)}</div><div class="cv-panel" hidden><div class="cv-titre"><h2></h2><button class="btn cv-retour">⬅ Retour au plan</button></div><div class="cv-facade"></div></div>`;
    const intro = H.$('.hall-intro', v); if (intro) intro.after(bloc); else hangar.before(bloc);
    const panel = H.$('.cv-panel', bloc);
    let ouverte = null, repere = null;
    const ranger = () => { if (ouverte && repere) { repere.replaceWith(ouverte.sec); ouverte.sec.classList.remove('cv-on'); } ouverte = repere = null; };
    const ouvrir = (i, defiler = true) => {
      const a = ailes[i]; if (!a) return;
      if (ouverte !== a) { ranger(); repere = document.createComment('aile'); a.sec.before(repere); a.sec.classList.add('cv-on'); panel.append(a.sec); ouverte = a; }
      panel.hidden = false;
      H.$('h2', panel).textContent = `${a.em} ${a.nom}`; let img = null; try { img = H.h3d?.ok ? H.h3d.facade(a) : null; } catch (e) { console.warn('3D façade', e); } H.$('.cv-facade', panel).innerHTML = img ? `<img class="cv-photo" src="${img}" alt="Façade : ${H.esc(a.nom)}">` : facade(a);
      try { sessionStorage.setItem(K, a.sel); } catch {}
      if (defiler) panel.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    };
    const fermer = () => { ranger(); panel.hidden = true; try { sessionStorage.removeItem(K); } catch {} H.$('.cv-carte', bloc).scrollIntoView({ behavior: 'smooth', block: 'start' }); };
    H.$$('[data-cv]', bloc).forEach(g => { g.onclick = () => ouvrir(+g.dataset.cv); g.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ouvrir(+g.dataset.cv); } }; });
    H.$('.cv-retour', panel).onclick = fermer;
    ailes.forEach(a => { a.court = court(a.nom); });
    let campusFait = false;
    const montrerVue = k => { H.$$('[data-hv]', bloc).forEach(b => b.classList.toggle('on', b.dataset.hv === k)); H.$('.hp-vue', bloc).hidden = k !== 'photo'; H.$('.cv-carte', bloc).hidden = k !== 'campus'; try { sessionStorage.setItem('h51-vue-hall', k); } catch {}
      if (k === 'campus' && !campusFait) { campusFait = true; try { if (H.h3d?.ok) H.h3d.campus(H.$('.cv-carte', bloc), ailes, i => ouvrir(i)); } catch (e) { console.warn('3D campus', e); } } };
    H.$$('[data-hv]', bloc).forEach(b => b.onclick = () => montrerVue(b.dataset.hv));
    if (vueMem === 'campus') montrerVue('campus');
    // hall photo : léger mouvement de caméra au survol et défilement centré sur mobile
    const sc = H.$('.hp-scene', bloc), df = H.$('.hp-defile', bloc);
    if (sc && matchMedia('(hover: hover)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) sc.onpointermove = e => { const b = sc.getBoundingClientRect(), dx = (e.clientX - b.left) / b.width - .5, dy = (e.clientY - b.top) / b.height - .5; sc.style.setProperty('--px', (-dx * 14).toFixed(1) + 'px'); sc.style.setProperty('--py', (-dy * 10).toFixed(1) + 'px'); };
    if (df) requestAnimationFrame(() => { df.scrollLeft = (df.scrollWidth - df.clientWidth) / 2; });
    H.carteHall.montrer = sel => { const i = ailes.findIndex(a => a.sec.matches(sel)); if (i >= 0) ouvrir(i, false); return i >= 0; };
    let mem = null; try { mem = sessionStorage.getItem(K); } catch {}
    if (mem) { const i = ailes.findIndex(a => a.sel === mem); if (i >= 0) ouvrir(i, false); }
  };
  H.carteHall.montrer = () => false;
})();
