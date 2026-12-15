// Hangar 51 — intérieurs des salles : chaque bannière devient une pièce meublée et habitée
(() => {
  const FLOOR = 104; // ligne du sol dans la scène (viewBox 600 × 120)
  const P = {
    racks: (x, c) => [0, 1, 2].map(i => `<g transform="translate(${x + i * 34} ${FLOOR - 82})"><rect width="28" height="82" rx="2" fill="#1c222b" stroke="#3a4352"/>${[0, 1, 2, 3, 4, 5, 6].map(j => `<rect x="4" y="${6 + j * 11}" width="20" height="7" rx="1" fill="#2b323d"/><circle class="blink b${(i + j) % 3 + 1}" cx="20" cy="${9.5 + j * 11}" r="1.3" fill="${j % 3 ? c : '#6fcf7f'}"/>`).join('')}</g>`).join(''),
    screens: (x, c) => [0, 1].map(i => `<g transform="translate(${x + i * 62} ${FLOOR - 76})"><rect width="56" height="38" rx="3" fill="#0e1218" stroke="#3a4352" stroke-width="2"/><clipPath id="sc${x}${i}"><rect x="3" y="3" width="50" height="32"/></clipPath><g clip-path="url(#sc${x}${i})"><g class="scroll-lines" style="animation-delay:-${i * 1.3}s">${Array.from({ length: 12 }, (_, k) => `<rect x="6" y="${5 + k * 6}" width="${14 + (k * 17 + i * 9) % 30}" height="2" fill="${k % 4 ? c : '#f2c230'}" opacity=".8"/>`).join('')}</g></g><path d="M28 38v10M18 48h20" stroke="#3a4352" stroke-width="3"/></g>`).join('') + `<rect x="${x - 6}" y="${FLOOR - 28}" width="130" height="6" fill="#4a3f33"/><path d="M${x} ${FLOOR - 22}v22M${x + 118} ${FLOOR - 22}v22" stroke="#4a3f33" stroke-width="4"/>`,
    wall: (x, c) => `<g transform="translate(${x} ${FLOOR - 92})">${[0, 1, 2].map(r => [0, 1, 2, 3].map(k => `<rect x="${k * 36}" y="${r * 24}" width="33" height="21" rx="1.5" fill="#0e1218" stroke="#3a4352"/>${(r + k) % 3 === 0 ? `<polyline class="graph" points="${Array.from({ length: 7 }, (_, n) => `${k * 36 + 3 + n * 4.5},${r * 24 + 16 - ((n * 7 + k * 5 + r * 3) % 11)}`).join(' ')}" fill="none" stroke="${c}" stroke-width="1.4"/>` : (r + k) % 3 === 1 ? `<rect class="blink b${k % 3 + 1}" x="${k * 36 + 4}" y="${r * 24 + 5}" width="10" height="10" fill="${(r * k) % 2 ? '#eb5757' : '#6fcf7f'}" opacity=".7"/>` : `<rect x="${k * 36 + 4}" y="${r * 24 + 6}" width="22" height="2" fill="${c}"/><rect x="${k * 36 + 4}" y="${r * 24 + 11}" width="15" height="2" fill="${c}" opacity=".6"/>`}`).join('')).join('')}</g>`,
    bench: (x, c) => `<rect x="${x}" y="${FLOOR - 30}" width="130" height="7" fill="#5b6270"/><path d="M${x + 6} ${FLOOR - 23}v23M${x + 124} ${FLOOR - 23}v23" stroke="#5b6270" stroke-width="5"/>
      ${[[x + 18, '#6fcf7f'], [x + 52, c], [x + 88, '#f2c230']].map(([fx, col], i) => `<g transform="translate(${fx} ${FLOOR - 30})"><path d="M-4 -26h8M-3 -26v8l-8 14a3 3 0 0 0 3 4h16a3 3 0 0 0 3-4l-8-14v-8" fill="#ffffff10" stroke="#cfd6de" stroke-width="1.4"/><path d="M-9 -6h18l1.5 2.6a3 3 0 0 1-3 3.4H-10.5a3 3 0 0 1-1.5-3.4z" fill="${col}" opacity=".75"/><circle class="bubble" style="animation-delay:${i * .7}s" cx="-1" cy="-7" r="1.4" fill="${col}"/><circle class="bubble" style="animation-delay:${i * .7 + 1}s" cx="2" cy="-9" r="1" fill="${col}"/></g>`).join('')}
      <g transform="translate(${x + 112} ${FLOOR - 30})"><rect x="-5" y="-18" width="10" height="18" fill="#3a4352"/><circle cx="0" cy="-22" r="5" fill="none" stroke="#cfd6de" stroke-width="1.4"/></g>`,
    desk: (x, c) => `<rect x="${x}" y="${FLOOR - 30}" width="96" height="6" fill="#6b5640"/><path d="M${x + 6} ${FLOOR - 24}v24M${x + 90} ${FLOOR - 24}v24" stroke="#6b5640" stroke-width="4"/>
      <g transform="translate(${x + 30} ${FLOOR - 52})"><rect width="36" height="22" rx="2" fill="#0e1218" stroke="#5b6270" stroke-width="1.5"/><g class="typing"><rect x="4" y="5" width="18" height="2" fill="${c}"/><rect x="4" y="10" width="24" height="2" fill="${c}" opacity=".7"/><rect class="caret" x="4" y="15" width="10" height="2" fill="#f2c230"/></g><path d="M-4 22h44l-3 4H-1z" fill="#5b6270"/></g>
      <g transform="translate(${x + 74} ${FLOOR - 44})"><rect width="12" height="14" rx="2" fill="#e8e3d6"/><path d="M12 3h3a3 3 0 0 1 0 6h-3" fill="none" stroke="#e8e3d6" stroke-width="1.6"/><path class="steam" d="M4 -3c-2-3 2-4 0-8M8 -3c-2-3 2-4 0-8" stroke="#ffffff66" fill="none"/></g>`,
    board: (x, c) => `<g transform="translate(${x} ${FLOOR - 92})"><rect width="120" height="64" rx="2" fill="#8a6a3d" stroke="#6b4c2a" stroke-width="3"/>${[[14, 12, '#f5f5f5'], [70, 8, '#fff6b3'], [36, 38, '#d9f0ff'], [88, 36, '#ffd9d0']].map(([px, py, col]) => `<rect x="${px}" y="${py}" width="22" height="16" fill="${col}" transform="rotate(${(px % 7) - 3} ${px + 11} ${py + 8})"/><circle cx="${px + 11}" cy="${py + 2}" r="2" fill="#eb5757"/>`).join('')}<path class="thread" d="M25 14L81 10L47 40L99 38" fill="none" stroke="#eb5757" stroke-width="1.4"/><path d="M60 64v26M44 90h32" stroke="#4a3f33" stroke-width="3"/></g>`,
    beacon: (x, c) => `<g transform="translate(${x + 30} ${FLOOR - 78})"><rect x="-14" y="10" width="28" height="8" fill="#3a4352"/><path d="M-10 10a10 10 0 0 1 20 0z" fill="#eb5757"/><g class="beam"><path d="M0 4L-70 -20L-70 28z" fill="#eb5757" opacity=".22"/><path d="M0 4L70 -20L70 28z" fill="#eb5757" opacity=".22"/></g></g><g transform="translate(${x} ${FLOOR - 40})"><rect width="120" height="6" fill="#4a3f33"/><path d="M6 6v34M114 6v34" stroke="#4a3f33" stroke-width="4"/><rect x="14" y="-10" width="18" height="10" fill="#e8e3d6"/><rect x="40" y="-8" width="14" height="8" fill="#2b313b"/><circle cx="96" cy="-5" r="5" fill="#2b313b"/><path d="M96 -5l3-2" stroke="#f2c230"/></g>`,
    conveyor: (x, c) => `<g transform="translate(${x} ${FLOOR - 30})"><rect width="160" height="10" rx="5" fill="#2b313b" stroke="#5b6270"/>${[8, 40, 72, 104, 136, 152].map(cx => `<circle cx="${cx}" cy="5" r="3.5" fill="#5b6270"/>`).join('')}<clipPath id="cv${x}"><rect x="0" y="-40" width="160" height="40"/></clipPath><g clip-path="url(#cv${x})"><g class="belt">${[0, 1, 2, 3].map(i => `<rect x="${i * 52}" y="-${16 + (i % 2) * 6}" width="${20 + (i % 2) * 6}" height="${16 + (i % 2) * 6}" fill="${i % 2 ? '#9b7a48' : c}" opacity="${i % 2 ? 1 : .8}" stroke="#0004"/>`).join('')}</g></g><path d="M12 10v20M148 10v20" stroke="#5b6270" stroke-width="4"/></g>`,
    safe: (x, c) => `<g transform="translate(${x} ${FLOOR - 74})"><rect width="74" height="74" rx="4" fill="#3a4352" stroke="#5b6270" stroke-width="2"/><rect x="6" y="6" width="62" height="62" rx="3" fill="#2b313b"/><g class="wheel" style="transform-origin:37px 37px"><circle cx="37" cy="37" r="16" fill="none" stroke="#cfd6de" stroke-width="2.4"/>${[0, 60, 120].map(a => `<path d="M37 21v32" stroke="#cfd6de" stroke-width="2.4" transform="rotate(${a} 37 37)"/>`).join('')}</g><circle cx="37" cy="37" r="4" fill="${c}"/></g>`,
    shelves: (x, c) => `<g transform="translate(${x} ${FLOOR - 88})"><path d="M2 0v88M98 0v88" stroke="#5b6270" stroke-width="4"/>${[22, 50, 78].map(y => `<path d="M0 ${y}h100" stroke="#5b6270" stroke-width="3"/>`).join('')}${[[8, 6, 22, '#9b7a48'], [34, 10, 18, c], [58, 4, 26, '#8a6a3d'], [10, 34, 26, c], [42, 36, 16, '#9b7a48'], [64, 32, 24, '#a88452'], [14, 62, 20, '#9b7a48'], [40, 60, 28, '#8a6a3d'], [74, 64, 16, c]].map(([bx, by, bw, col]) => `<rect x="${bx}" y="${by}" width="${bw}" height="${(by % 28 < 10 ? 22 : 18) - (by % 4)}" fill="${col}" opacity=".9" stroke="#0004"/>`).join('')}</g>`,
    plant: (x) => `<g transform="translate(${x} ${FLOOR - 30})"><path d="M-8 30h16l-2-14h-12z" fill="#8a5a3a"/><g class="sway2"><path d="M0 16c-2-10-12-14-14-22 8 2 12 8 14 16 0-10 4-18 10-22 0 10-4 18-8 24" fill="#4f8a4a"/></g></g>`,
  };
  const ROOMS = {
    serveurs: ['racks', 'screens'], reseau: ['racks', 'screens'], linux: ['screens', 'desk'], windows: ['desk', 'screens'], cloud: ['racks', 'wall'], certificats: ['desk', 'board'],
    chimie: ['bench', 'shelves'], retro: ['bench', 'desk'], crypto: ['safe', 'screens'], stegano: ['desk', 'screens'], forensic: ['board', 'desk'], hasard: ['bench', 'screens'],
    web: ['screens', 'desk'], api: ['racks', 'screens'], deps: ['shelves', 'conveyor'], devsecops: ['conveyor', 'screens'], vuln: ['board', 'desk'],
    osint: ['board', 'screens'], courrier: ['conveyor', 'shelves'], vieprivee: ['screens', 'desk'], soc: ['wall', 'desk'], detection: ['bench', 'wall'], crise: ['beacon', 'board'], ecole: ['board', 'desk'],
    journal: ['desk', 'shelves'], quai: ['conveyor', 'shelves'], toit: ['wall', 'beacon'], quetes: ['board', 'desk'], badge: ['desk', 'screens'], datacenter: ['racks', 'racks'], groupe: ['bench', 'beacon'], archives: ['shelves', 'shelves'], garage: ['shelves', 'bench'], cafeteria: ['desk', 'board'], foyer: ['board', 'desk'], missions: ['board', 'desk'], trophees: ['shelves', 'shelves'], regie: ['wall', 'desk'],
  };
  const WIDTH = { racks: 100, screens: 124, wall: 144, bench: 132, desk: 96, board: 120, beacon: 122, conveyor: 160, safe: 74, shelves: 100 };

  // personnage vu de côté qui fait des allers-retours dans la pièce
  const person = (c, helmet, i, x0, x1) => `<g class="pace" style="--from:${x0}px;--to:${x1}px;animation-duration:${9 + i * 3}s;animation-delay:-${i * 2.5}s"><g class="flipper" style="animation-duration:${2 * (9 + i * 3)}s;animation-delay:-${i * 2.5}s"><g transform="translate(0 ${FLOOR})">
    <g class="legs"><path class="leg1" d="M-2 -18 L-4 0" stroke="#2b313b" stroke-width="3.2" stroke-linecap="round"/><path class="leg2" d="M2 -18 L4 0" stroke="#2b313b" stroke-width="3.2" stroke-linecap="round"/></g>
    <rect x="-6" y="-36" width="12" height="20" rx="4" fill="${c}"/><path d="M-6 -30l-4 10M6 -30l3 9" stroke="${c}" stroke-width="3" stroke-linecap="round"/>
    <circle cx="0" cy="-42" r="5.2" fill="#e9c9a3"/><path d="M-6 -43a6 6 0 0 1 12 0z" fill="${helmet}"/><rect x="-7" y="-44" width="14" height="2" rx="1" fill="${helmet}"/><circle cx="2.4" cy="-41.5" r=".8" fill="#222"/></g></g></g>`;

  H.banner = (id, color) => {
    const props = ROOMS[id] || ['desk', 'screens'];
    let x = 18, svg = '';
    props.forEach((p, i) => { svg += P[p](x, color); x += (WIDTH[p] || 110) + 26; if (i === 0) { svg += P.plant(x - 12); } });
    const span = Math.min(x, 400);
    const crew = id === 'trophees' ? 0 : id === 'soc' || id === 'crise' ? 2 : 1;
    const helm = ['#f2c230', '#f5f5f5', '#f2994a'];
    return `<div class="room-banner" style="--w:${color}">
      <svg class="rb-scene" viewBox="0 0 600 120" preserveAspectRatio="xMinYMax slice" aria-hidden="true">
        <defs><linearGradient id="rb-g-${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${color}" stop-opacity=".2"/><stop offset="1" stop-color="${color}" stop-opacity=".04"/></linearGradient>
          <linearGradient id="rb-f-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2f37"/><stop offset="1" stop-color="#1b1f25"/></linearGradient></defs>
        <rect width="600" height="120" fill="url(#rb-g-${id})"/>
        <rect y="${FLOOR}" width="600" height="${120 - FLOOR}" fill="url(#rb-f-${id})"/>
        <path d="M0 ${FLOOR}h600" stroke="${color}" stroke-opacity=".5" stroke-width="1.5"/>
        <path d="M0 ${FLOOR + 9}h600" stroke="#f2c230" stroke-opacity=".35" stroke-dasharray="14 10" stroke-width="2"/>
        ${Array.from({ length: 5 }, (_, i) => `<g transform="translate(${40 + i * 120} 0)"><path d="M0 0v8" stroke="#3a4352" stroke-width="2"/><path d="M-10 8h20l-5 6h-10z" fill="#2b313b"/><ellipse class="bglow" style="animation-delay:${i * .5}s" cx="0" cy="36" rx="34" ry="28" fill="${color}"/></g>`).join('')}
        ${svg}
        ${Array.from({ length: crew }, (_, i) => person(i ? '#3f6fb5' : color, helm[i % 3], i, 30 + i * 60, span - 20)).join('')}
      </svg>
      <div class="rb-icon">${H.icon(id)}</div></div>`;
  };
  H.interior = { ROOMS };
})();
