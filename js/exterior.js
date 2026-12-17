// Hangar 51 — l'extérieur : piste, route, parking, tour de contrôle, ciel selon l'heure et météo
(() => {
  /* ---------- moment de la journée ---------- */
  // l'heure réelle décide du ciel, sauf si la Régie force le jour ou la nuit
  function phase() {
    const pref = H.theme?.pref() || 'auto';
    if (pref === 'jour') return 'jour';
    if (pref === 'nuit') return 'nuit';
    const reel = H.meteoReelle?.phase(); if (reel) return reel;
    const h = new Date().getHours() + new Date().getMinutes() / 60;
    return h >= 6.5 && h < 8.5 ? 'aube' : h >= 8.5 && h < 17.5 ? 'jour' : h >= 17.5 && h < 20 ? 'crepuscule' : 'nuit';
  }
  const SKY = {
    nuit: ['#0b1220', '#1e2a3c', '#0d1016', '#1c222c', '#2d3542'],
    aube: ['#2c3a6b', '#f2a65a', '#3a3f3a', '#4a5260', '#3d4552'],
    jour: ['#7fb9e6', '#e3f0f8', '#8d9a7c', '#6e7987', '#5e6976'],
    crepuscule: ['#33285a', '#f07a5a', '#2f2a2a', '#3d3848', '#33303d'],
  };
  const LABEL = { nuit: 'Nuit', aube: 'Aube', jour: 'Jour', crepuscule: 'Crépuscule' };

  /* ---------- météo du jour ---------- */
  const METEOS = ['degage', 'nuageux', 'pluie', 'brouillard', 'neige'];
  const METEO_LABEL = { orage: 'Orage', degage: 'Ciel dégagé', nuageux: 'Nuageux', pluie: 'Pluie', brouillard: 'Brouillard', neige: 'Neige' };
  let forced = null;
  function meteo() {
    if (forced) return forced;
    const reel = H.meteoReelle?.ambiance(); if (reel) return reel;
    const d = new Date(), seed = [...d.toISOString().slice(0, 10)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
    const winter = [11, 0, 1].includes(d.getMonth());
    const pool = winter ? ['degage', 'nuageux', 'nuageux', 'pluie', 'brouillard', 'neige', 'neige'] : ['degage', 'degage', 'degage', 'nuageux', 'nuageux', 'pluie', 'brouillard'];
    return pool[seed % pool.length];
  }

  function saison() {
    const d = new Date(), m = d.getMonth() + 1, j = d.getDate();
    if ((m === 12) || (m === 1 && j <= 6)) return 'fetes';
    if (m === 10 && j >= 25) return 'halloween';
    if (m === 7 && (j === 13 || j === 14)) return 'quatorze';
    return '';
  }
  let forcedSeason = null;
  const season = () => forcedSeason ?? saison();
  // vent (km/h) et orage : réels si la météo réelle est active, sinon tirés au sort pour la journée
  const graineJour = () => { const d = new Date(); return d.getFullYear() * 400 + d.getMonth() * 31 + d.getDate(); };
  const vent = () => H.meteoReelle?.vent() ?? (5 + (graineJour() * 37) % 31);
  const orage = () => { const r = H.meteoReelle?.orage(); if (r !== null && r !== undefined) return r && !forced; return (forced === 'orage') || (!forced && meteo() === 'pluie' && graineJour() % 4 === 0); };
  const rnd = (i, m) => ((i * 9301 + 49297) % 233280) / 233280 * m;

  H.facade = () => {
    const ph = phase(), [s0, s1, ground, body, ribs] = SKY[ph], w = meteo();
    const night = ph === 'nuit', lit = ph !== 'jour', dark = night || w === 'pluie';
    const hour = new Date().getHours() + new Date().getMinutes() / 60;
    // trajectoire du soleil ou de la lune
    const t = night ? ((hour + 24 - 20) % 24) / 10.5 : (hour - 6.5) / 13.5, cx = 80 + Math.max(0, Math.min(1, t)) * 1040, cy = 150 - Math.sin(Math.max(0, Math.min(1, t)) * Math.PI) * 120;
    const v = vent(), fv = Math.max(.35, Math.min(2.2, 18 / Math.max(4, v))), pente = Math.round(2 + v / 5), ora = orage();
    const clouds = w === 'degage' ? 1 : w === 'nuageux' ? 5 : w === 'pluie' || w === 'neige' ? 7 : 3;
    const cloudCol = w === 'pluie' ? '#7d8794' : ph === 'jour' ? '#ffffff' : '#9aa3b5';
    return `<svg class="facade exterieur" viewBox="0 0 1200 300" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Extérieur du Hangar 51 : ${LABEL[ph]}, ${METEO_LABEL[w]}. Piste, tour de contrôle, route et parking.">
    <defs><linearGradient id="ex-projo" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#fff6c8" stop-opacity=".55"/><stop offset="1" stop-color="#fff6c8" stop-opacity="0"/></linearGradient>
      <linearGradient id="ex-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s0}"/><stop offset="1" stop-color="${s1}"/></linearGradient>
      <linearGradient id="ex-door" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f2c230" stop-opacity="${lit ? .6 : .3}"/><stop offset="1" stop-color="#f2c230" stop-opacity=".06"/></linearGradient>
      <radialGradient id="ex-lamp"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".9"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></radialGradient>
      <radialGradient id="ex-sun"><stop offset="0" stop-color="${ph === 'jour' ? '#fff3c4' : '#ffd08a'}"/><stop offset=".45" stop-color="${ph === 'jour' ? '#ffe08a' : '#f6a356'}" stop-opacity=".6"/><stop offset="1" stop-color="#ffe08a" stop-opacity="0"/></radialGradient>
      <linearGradient id="ex-beam" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#e9f3ff" stop-opacity=".35"/><stop offset="1" stop-color="#e9f3ff" stop-opacity="0"/></linearGradient>
      <linearGradient id="ex-fog" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dfe5ea" stop-opacity="0"/><stop offset=".6" stop-color="#dfe5ea" stop-opacity=".55"/><stop offset="1" stop-color="#dfe5ea" stop-opacity=".75"/></linearGradient>
      <pattern id="ex-ribs" width="14" height="10" patternUnits="userSpaceOnUse"><path d="M0 0v10" stroke="${ribs}" stroke-width="2"/></pattern>
      <pattern id="ex-haz" width="28" height="10" patternUnits="userSpaceOnUse" patternTransform="skewX(-30)"><rect width="14" height="10" fill="#f2c230"/><rect x="14" width="14" height="10" fill="#111"/></pattern>
      <pattern id="ex-fence" width="10" height="20" patternUnits="userSpaceOnUse"><path d="M5 0v20M0 0l10 10M10 0L0 10" stroke="${night ? '#4a5260' : '#8a929c'}" stroke-width=".8" fill="none"/></pattern>
    </defs>
    <rect width="1200" height="300" fill="url(#ex-sky)"/>
    ${night ? Array.from({ length: 60 }, (_, i) => `<circle class="${i % 5 ? '' : 'twinkle'}" cx="${rnd(i + 1, 1200)}" cy="${rnd(i + 99, 150) + 4}" r="${i % 3 ? .8 : 1.3}" fill="#fff" opacity="${.3 + rnd(i + 7, .6)}"/>`).join('') : ''}
    ${night ? `<g data-ext="lune" class="ex-click"><circle cx="${cx}" cy="${cy}" r="17" fill="#e8e6dd" opacity=".9"/><circle cx="${cx + 8}" cy="${cy - 5}" r="15" fill="${s0}"/></g>`
      : `<g data-ext="soleil" opacity="${['pluie', 'neige', 'brouillard'].includes(w) ? .25 : 1}"><circle cx="${cx}" cy="${cy}" r="58" fill="url(#ex-sun)"/><circle cx="${cx}" cy="${cy}" r="20" fill="${ph === 'jour' ? '#ffe08a' : '#f8b26a'}"/></g>`}
    ${ora && !night ? '<rect width="1200" height="300" fill="#1d2430" opacity=".45"/>' : ''}
    ${Array.from({ length: clouds }, (_, i) => `<g transform="translate(${rnd(i + 3, 1100) + 40} ${rnd(i + 11, 70) + 20}) scale(${.7 + rnd(i + 5, .7)})"><g class="cloudd" style="animation-duration:${Math.round((40 + i * 9) * fv)}s"><ellipse cx="0" cy="10" rx="46" ry="14" fill="${cloudCol}" opacity=".85"/><ellipse cx="-16" cy="2" rx="22" ry="16" fill="${cloudCol}" opacity=".85"/><ellipse cx="14" cy="0" rx="26" ry="18" fill="${cloudCol}" opacity=".85"/></g></g>`).join('')}
    ${ph === 'jour' && w !== 'pluie' ? `<g class="birds">${[0, 1, 2].map(i => `<path transform="translate(${i * 16} ${i % 2 * 8})" d="M0 0q4-4 8 0q4-4 8 0" stroke="#2b313b" stroke-width="1.4" fill="none"/>`).join('')}</g>` : ''}
    <path d="M0 196 L90 160 L170 186 L260 150 L360 182 L460 164 L560 190 L700 170 L820 188 L940 158 L1060 184 L1200 166 V210 H0z" fill="${ph === 'jour' ? '#a9b8c6' : '#1b2230'}" opacity="${ph === 'jour' ? .55 : .8}"/>
    ${night ? `<g class="searchlights" opacity=".8">${[[470, 0], [730, 1]].map(([x, i]) => `<g transform="translate(${x} 205)"><g class="beam-sweep" style="animation-delay:-${i * 4}s"><path d="M-3 0 L-46 -240 L46 -240 L3 0z" fill="url(#ex-beam)"/></g></g>`).join('')}</g>` : ''}
    <path d="M0 210 Q 140 198 300 206 T 640 202 T 980 206 T 1200 200 V300 H0z" fill="${ground}"/>
    ${w === 'neige' ? '<path d="M0 210 Q 140 198 300 206 T 640 202 T 980 206 T 1200 200 V216 H0z" fill="#eef2f5" opacity=".85"/>' : ''}

    <!-- parking -->
    <g transform="translate(20 216)"><rect width="150" height="22" fill="#3a3f46" opacity=".9"/>${[0, 1, 2, 3, 4].map(i => `<path d="M${10 + i * 28} 0v22" stroke="#d8d8d8" stroke-width="1" opacity=".6"/>`).join('')}
      ${[[14, '#c0503a'], [42, '#3f6fb5'], [98, '#e8e3d6']].map(([x, c]) => `<g transform="translate(${x} 6)"><rect width="18" height="11" rx="3" fill="${c}"/><rect x="3" y="2" width="12" height="4" rx="1" fill="#0e1218" opacity=".7"/></g>`).join('')}
      <g class="car-park"><rect x="0" y="6" width="18" height="11" rx="3" fill="#6fcf7f"/><rect x="3" y="8" width="12" height="4" rx="1" fill="#0e1218" opacity=".7"/>${lit ? '<circle cx="18" cy="9" r="1.4" fill="#ffe9a8"/><circle cx="18" cy="14" r="1.4" fill="#ffe9a8"/>' : ''}</g>
      <text x="75" y="-4" text-anchor="middle" font-family="ui-monospace,monospace" font-size="8" fill="${ph === 'jour' ? '#2b313b' : '#9a9c97'}">PARKING</text></g>

    <!-- clôture -->
    <rect x="0" y="232" width="200" height="14" fill="url(#ex-fence)" opacity=".8"/><rect x="250" y="232" width="950" height="14" fill="url(#ex-fence)" opacity=".8"/>

    <!-- poste de garde et barrière -->
    <g data-ext="garde" class="ex-click" transform="translate(196 196)"><rect width="46" height="38" fill="${ph === 'jour' ? '#9aa4ae' : '#222a35'}"/><rect x="6" y="8" width="16" height="12" fill="#7fd3e6" opacity="${lit ? .55 : .25}"/><rect x="26" y="8" width="14" height="12" fill="#7fd3e6" opacity="${lit ? .4 : .15}"/><rect x="-2" y="-4" width="50" height="5" fill="#3a4352"/><circle class="blink b2" cx="42" cy="-7" r="2.5" fill="#eb5757"/>
      <text x="23" y="33" text-anchor="middle" font-family="ui-monospace,monospace" font-size="6" fill="${ph === 'jour' ? '#1d1f22' : '#9a9c97'}">GARDE</text></g>
    <g transform="translate(246 238)"><rect x="-3" y="-6" width="6" height="10" fill="#3a4352"/><g class="barrier"><rect x="0" y="-5" width="58" height="3.5" fill="url(#ex-haz)"/></g></g>

    <!-- hangar -->
    <g transform="translate(330 0)">
      <path d="M0 214 V124 Q270 14 540 124 V214z" fill="${body}"/>
      <path d="M0 214 V124 Q270 14 540 124 V214z" fill="url(#ex-ribs)" opacity=".7"/>
      ${w === 'neige' ? '<path d="M0 124 Q270 14 540 124 Q270 26 0 124z" fill="#f2f5f7"/>' : ''}
      <path d="M0 124 Q270 14 540 124" stroke="#3a4352" stroke-width="5" fill="none"/>
      <path d="M150 72 Q270 34 390 72" stroke="#7fd3e6" stroke-opacity="${lit ? .45 : .25}" stroke-width="7" fill="none" stroke-dasharray="26 14"/>
      <g data-ext="porte" class="ex-click"><rect x="150" y="116" width="240" height="98" fill="${ph === 'jour' ? '#2a2f36' : '#0e1116'}"/><rect x="150" y="116" width="240" height="98" fill="url(#ex-door)"/>
      ${lit ? [0, 1, 2].map(i => `<rect x="${200 + i * 60}" y="120" width="26" height="4" fill="#ffe9a8" opacity=".8"/>`).join('') : ''}
      <rect x="120" y="116" width="34" height="98" fill="${ribs}"/><rect x="386" y="116" width="34" height="98" fill="${ribs}"/>
      <rect x="150" y="108" width="240" height="8" fill="url(#ex-haz)"/></g>
      <text x="270" y="101" text-anchor="middle" font-family="ui-monospace,monospace" font-weight="700" font-size="30" fill="${ph === 'jour' ? '#1d1f22' : '#f2c230'}" letter-spacing="6" class="${lit ? 'neon' : ''}">HANGAR 51</text>
      <circle cx="20" cy="136" r="5" fill="#ffe9a8"/>${lit ? '<circle cx="20" cy="136" r="46" fill="url(#ex-lamp)" class="lamp"/>' : ''}
      <circle cx="520" cy="136" r="5" fill="#ffe9a8"/>${lit ? '<circle cx="520" cy="136" r="46" fill="url(#ex-lamp)" class="lamp d2"/>' : ''}
    </g>

    <!-- station météo -->
    <g data-ext="meteo" class="ex-click" transform="translate(1105 170)"><path d="M0 44V0" stroke="#5b6270" stroke-width="2.5"/><g class="anemo"><path d="M-10 2h20M0 -8v20" stroke="#9aa4ae" stroke-width="1.6"/>${[[-10, 2], [10, 2], [0, -8], [0, 12]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="#cfd6de"/>`).join('')}</g><rect x="-7" y="22" width="14" height="10" fill="#e8e3d6"/></g>
    <g transform="translate(150 190)"><path d="M0 44V0" stroke="#3a4352" stroke-width="3"/><path class="sock" d="M0 4 L40 ${w === 'degage' ? 14 : 9} L38 ${w === 'degage' ? 26 : 21} L0 18z" fill="#f07a5a"/><path d="M14 6v13M27 8v13" stroke="#fff" stroke-width="3" opacity=".8"/></g>

    <!-- tour de contrôle -->
    <g data-ext="tour" class="ex-click" transform="translate(1000 0)">
      <path d="M-11 214V108h22v106z" fill="${ph === 'jour' ? '#8a939d' : '#2b313b'}"/>
      ${[130, 150, 170, 190].map(y => `<rect x="-4" y="${y}" width="8" height="6" fill="#7fd3e6" opacity="${lit ? .55 : .2}"/>`).join('')}
      <path d="M-34 108h68l-8-26h-52z" fill="${ph === 'jour' ? '#5e6976' : '#1c222c'}"/>
      <path d="M-28 104h56l-6-18h-44z" fill="#7fd3e6" opacity="${lit ? .6 : .3}"/>
      <rect x="-36" y="78" width="72" height="5" fill="#3a4352"/>
      <path d="M0 78v-12" stroke="#5b6270" stroke-width="3"/>
      <g transform="translate(0 64)"><g class="radar"><ellipse cx="0" cy="0" rx="16" ry="5" fill="#cfd6de" stroke="#5b6270"/></g></g>
      <circle class="blink b1" cx="0" cy="54" r="2.6" fill="#eb5757"/>
    </g>

    <!-- route et camion -->
    <rect x="0" y="246" width="1200" height="18" fill="#2b2f36"/>
    <path d="M0 255h1200" stroke="#f2c230" stroke-opacity=".6" stroke-dasharray="20 16" stroke-width="2"/>
    <g class="truck"><g transform="translate(0 232)"><rect x="0" y="0" width="70" height="26" rx="2" fill="#e8e3d6" stroke="#0004"/><text x="35" y="17" text-anchor="middle" font-family="ui-monospace,monospace" font-weight="700" font-size="9" fill="#3a4352">H51 LOGISTIQUE</text><g class="flammes-deco">${[0, 1, 2, 3, 4].map(i => `<path d="M${2 + i * 7} 26q-1-8 4-12q-1 5 3 7q0-5 3-8q2 7 -1 13z" fill="${i % 2 ? '#f2994a' : '#eb5757'}"/>`).join('')}</g>
      <path d="M70 6h16l8 10v10H70z" fill="#c0503a"/><rect x="74" y="9" width="10" height="7" fill="#7fd3e6" opacity=".7"/>
      <circle cx="14" cy="28" r="5" fill="#1a1d21" stroke="#5b6270" stroke-width="2"/><circle cx="56" cy="28" r="5" fill="#1a1d21" stroke="#5b6270" stroke-width="2"/><circle cx="84" cy="28" r="5" fill="#1a1d21" stroke="#5b6270" stroke-width="2"/>
      ${lit ? '<path d="M94 18l40 -6v16z" fill="#ffe9a8" opacity=".25"/><circle cx="93" cy="19" r="2" fill="#ffe9a8"/>' : ''}</g></g>

    <!-- piste et avion -->
    <rect x="0" y="270" width="1200" height="26" fill="#1f2328"/>
    <path d="M0 283h1200" stroke="#f5f5f5" stroke-opacity=".75" stroke-dasharray="28 22" stroke-width="2.5"/>
    ${[0, 1].map(r => Array.from({ length: 24 }, (_, i) => `<circle class="runway" style="animation-delay:${(i * .12).toFixed(2)}s" cx="${25 + i * 50}" cy="${r ? 294 : 272}" r="1.8" fill="${r ? '#6fcf7f' : '#7fd3e6'}"/>`).join('')).join('')}
    <g class="plane"><g transform="translate(0 0)">
      <path d="M0 0 L60 -3 Q72 -2 74 2 Q72 6 60 7 L0 4z" fill="#eef2f5" stroke="#5b6270" stroke-width=".8"/>
      <path d="M30 2 L44 2 L22 18 L16 18z" fill="#cfd6de" stroke="#5b6270" stroke-width=".6"/><path d="M30 1 L44 1 L22 -12 L16 -12z" fill="#dfe5ea" stroke="#5b6270" stroke-width=".6"/>
      <path d="M2 1 L10 -14 L16 -14 L12 1z" fill="#c0503a"/><path d="M62 -1h7" stroke="#2b313b" stroke-width="2"/>
      <path d="M14 2h44" stroke="#3f6fb5" stroke-width="1.6"/>
      ${lit ? '<circle class="blink b1" cx="0" cy="2" r="1.6" fill="#eb5757"/><circle cx="74" cy="2" r="1.4" fill="#ffe9a8"/>' : ''}
    </g></g>

    <g class="plane plane-out"><g>
      <path d="M0 0 L60 -3 Q72 -2 74 2 Q72 6 60 7 L0 4z" fill="#f4efe3" stroke="#5b6270" stroke-width=".8"/>
      <path d="M30 2 L44 2 L22 18 L16 18z" fill="#cfd6de" stroke="#5b6270" stroke-width=".6"/><path d="M30 1 L44 1 L22 -12 L16 -12z" fill="#dfe5ea" stroke="#5b6270" stroke-width=".6"/>
      <path d="M2 1 L10 -14 L16 -14 L12 1z" fill="#f2c230"/><path d="M62 -1h7" stroke="#2b313b" stroke-width="2"/><path d="M14 2h44" stroke="#c0503a" stroke-width="1.6"/>
      ${lit ? '<circle class="blink b2" cx="0" cy="2" r="1.6" fill="#6fcf7f"/><circle cx="74" cy="2" r="1.4" fill="#ffe9a8"/>' : ''}
    </g></g>
    ${H.exteriorSeason ? H.exteriorSeason(season(), ph, lit) : ''}
    ${w === 'pluie' ? `<g class="rain">${Array.from({ length: 140 }, (_, i) => `<path d="M${rnd(i + 1, 1260) - 30} ${rnd(i + 50, 300) - 300}l-${pente} 14" stroke="#b9c7d6" stroke-opacity=".7" stroke-width="1.4"/>`).join('')}</g><g class="rain r2">${Array.from({ length: 140 }, (_, i) => `<path d="M${rnd(i + 1, 1260) - 30} ${rnd(i + 50, 300)}l-${pente} 14" stroke="#b9c7d6" stroke-opacity=".7" stroke-width="1.4"/>`).join('')}</g>` : ''}
    ${w === 'neige' ? `<g class="snow">${Array.from({ length: 80 }, (_, i) => `<circle cx="${rnd(i + 3, 1200)}" cy="${rnd(i + 70, 300) - 300}" r="${1 + rnd(i, 1.6)}" fill="#fff" opacity=".85"/>`).join('')}</g><g class="snow s2">${Array.from({ length: 80 }, (_, i) => `<circle cx="${rnd(i + 3, 1200)}" cy="${rnd(i + 70, 300)}" r="${1 + rnd(i, 1.6)}" fill="#fff" opacity=".85"/>`).join('')}</g>` : ''}
    ${w === 'brouillard' ? '<rect class="fog" x="-100" y="120" width="1400" height="180" fill="url(#ex-fog)"/>' : ''}
    ${dark && w === 'pluie' ? '<rect class="ex-dim" width="1200" height="300" fill="#0b1220" opacity=".18"/>' : ''}

    ${(() => {
      // manche à air au bord de la piste : plus il y a de vent, plus elle se gonfle et se relève
      const ang = Math.max(8, 80 - v * 2.4), gonf = Math.min(1, .35 + v / 40);
      return `<g transform="translate(905 232) scale(1.5)" class="windsock-g"><path d="M0 34V0" stroke="#cfd6de" stroke-width="2"/><g transform="translate(0 2) rotate(${ang})"><g class="windsock" style="--fl:${Math.max(.25, 1.6 - v / 25)}s"><path d="M0 -3L${30 * gonf + 8} -${2 + 2 * gonf}L${30 * gonf + 8} ${2 + 2 * gonf}L0 3z" fill="#f2994a"/><path d="M${8 * gonf + 4} -2.6v5.2M${16 * gonf + 6} -2.3v4.6" stroke="#fff" stroke-width="2.4"/></g></g><text x="0" y="46" text-anchor="middle" font-size="7" fill="${ph === 'jour' ? '#3a4352' : '#9aa5b1'}" font-family="ui-monospace,monospace">${v} km/h</text></g>`;
    })()}
    ${w === 'pluie' || ora ? `<g class="flaques">${[[140, 286, 40], [540, 282, 60], [760, 290, 36], [1020, 284, 48]].map(([x, y, r], i) => `<ellipse class="flaque" style="animation-delay:-${i * .7}s" cx="${x}" cy="${y}" rx="${r}" ry="3" fill="${ph === 'jour' ? '#cfe3f2' : '#5d7a99'}" opacity=".45"/>`).join('')}</g>` : ''}
    ${w === 'brouillard' ? `<g class="fog">${[0, 1, 2].map(i => `<rect class="fog-l" style="animation-duration:${30 + i * 14}s;animation-delay:-${i * 9}s" x="-300" y="${150 + i * 40}" width="1800" height="70" rx="35" fill="#dfe4e8" opacity="${.35 - i * .07}"/>`).join('')}</g>` : ''}
    ${night && w === 'degage' ? `<g class="filantes">${[0, 1].map(i => `<path class="filante" style="animation-delay:${7 + i * 11}s" d="M${300 + i * 420} ${30 + i * 20}l-70 30" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity="0"/>`).join('')}</g>` : ''}
    ${ora ? '<rect class="eclair" width="1200" height="300" fill="#fff" opacity="0"/><path class="eclair-trait" d="M760 40l-16 46h14l-22 54 40-64h-16l18-36z" fill="#fff8d6" opacity="0"/>' : ''}
    <g class="drapeau-deco" transform="translate(600 69)"><path d="M0 0V-44" stroke="#cfd6de" stroke-width="2.2"/><circle cx="0" cy="-45" r="2.2" fill="#f2c230"/><g class="drapeau-tissu"><path d="M1 -43h30l-6 9 6 9H1z" fill="#c0392b"/><text x="13" y="-30" text-anchor="middle" font-family="ui-monospace,monospace" font-weight="800" font-size="9" fill="#fff">51</text></g></g>
    ${lit ? '<g class="projo-deco"><path class="projo p1" d="M0 0L-40 -260L40 -260z" fill="url(#ex-projo)" transform="translate(360 210)"/><path class="projo p2" d="M0 0L-40 -260L40 -260z" fill="url(#ex-projo)" transform="translate(840 210)"/></g>' : ''}
    <g class="neige-deco">${Array.from({ length: 46 }, (_, i) => `<circle class="flocon" style="animation-duration:${(5 + (i * 37) % 60 / 10).toFixed(1)}s;animation-delay:-${(i * 53) % 90 / 10}s" cx="${(i * 263) % 1200}" cy="-6" r="${1.2 + (i % 3) * .7}" fill="#fff" opacity=".85"/>`).join('')}</g>
    <g class="neon-deco ${lit ? 'allume' : ''}" transform="translate(812 118)"><rect x="-4" y="-16" width="86" height="40" rx="6" fill="#15181c" opacity=".85"/><text x="39" y="0" text-anchor="middle" font-family="ui-monospace,monospace" font-weight="800" font-size="14" fill="#ff5fa2">OPEN</text><text x="39" y="17" text-anchor="middle" font-family="ui-monospace,monospace" font-weight="800" font-size="12" fill="#56ccf2">24/7</text></g>
    <g class="ex-hud" transform="translate(1188 18)"><text text-anchor="end" font-family="ui-monospace,monospace" font-size="12" fill="${ph === 'jour' ? '#1d1f22' : '#e6e3da'}">${(() => { const i = H.meteoReelle?.infos(); return (i && !forced ? `${H.esc(i.ville)} · ${i.temp} °C · ${i.libelle} · ${LABEL[ph]}` : `${LABEL[ph]} · ${METEO_LABEL[w]}${ora ? ' · Orage' : ''}`) + ` · vent ${v} km/h`; })()}</text></g>
  </svg>`;
  };

  // décorations selon la période de l'année
  H.exteriorSeason = (sz, ph, lit) => {
    if (sz === 'fetes') {
      const pts = Array.from({ length: 23 }, (_, i) => { const t = i / 22, x = 330 + t * 540, y = 124 - Math.sin(t * Math.PI) * 108 + 2; return [x, y]; });
      const cols = ['#eb5757', '#f2c230', '#6fcf7f', '#4fc3d9', '#f5f5f5'];
      return `<g class="season-fetes"><path d="M${pts.map(p => p.join(' ')).join(' L')}" stroke="#2b313b" stroke-width="1.2" fill="none"/>${pts.map(([x, y], i) => `<circle class="garland g${i % 3}" cx="${x}" cy="${y + 4}" r="3.2" fill="${cols[i % 5]}"/>`).join('')}
        <g transform="translate(905 214)"><rect x="-4" y="-10" width="8" height="10" fill="#6b4c2a"/>${[0, 1, 2].map(k => `<path d="M0 ${-62 + k * 16} L${-22 + k * -4} ${-30 + k * 16} L${22 + k * 4} ${-30 + k * 16}z" fill="#2f6b3a"/>`).join('')}<path d="M0 -70l3 7h7l-6 4 2 7-6-4-6 4 2-7-6-4h7z" fill="#f2c230" class="${lit ? 'neon' : ''}"/>${[[-10, -36, '#eb5757'], [8, -28, '#4fc3d9'], [-6, -18, '#f2c230'], [12, -14, '#eb5757'], [-14, -10, '#f5f5f5']].map(([x, y, c], i) => `<circle class="garland g${i % 3}" cx="${x}" cy="${y}" r="2.4" fill="${c}"/>`).join('')}</g>
        <g transform="translate(600 140)"><rect x="-70" y="-6" width="140" height="13" rx="3" fill="#c0503a"/><text y="4" text-anchor="middle" font-family="ui-monospace,monospace" font-size="9" font-weight="700" fill="#fff">JOYEUSES FÊTES</text></g></g>`;
    }
    if (sz === 'halloween') return `<g>${[[460, 212], [742, 212], [780, 214]].map(([x, y], i) => `<g transform="translate(${x} ${y})"><ellipse cx="0" cy="-7" rx="${10 - i}" ry="8" fill="#f2994a"/><path d="M0 -15v-4" stroke="#4f8a4a" stroke-width="2"/>${lit ? '<path d="M-4 -9l2-2 2 2M1 -9l2-2 2 2M-4 -4h8" stroke="#ffe08a" stroke-width="1.2" fill="none"/>' : ''}</g>`).join('')}${ph === 'nuit' ? `<g class="birds">${[0, 1, 2].map(i => `<path transform="translate(${i * 18} ${i % 2 * 10})" d="M0 0q3-6 6-1q3-5 6 1q-3-1-6 2q-3-3-6-2z" fill="#111"/>`).join('')}</g>` : ''}</g>`;
    if (sz === 'quatorze' && ph === 'nuit') return `<g class="fireworks">${[[260, 70, '#4f7fe0', 0], [600, 50, '#f5f5f5', 1.1], [930, 80, '#eb5757', 2.2]].map(([x, y, c, d]) => `<g transform="translate(${x} ${y})"><g class="fw" style="animation-delay:${d}s">${Array.from({ length: 12 }, (_, k) => `<path d="M0 0L${Math.cos(k / 12 * Math.PI * 2) * 26} ${Math.sin(k / 12 * Math.PI * 2) * 26}" stroke="${c}" stroke-width="2" stroke-linecap="round"/>`).join('')}</g></g>`).join('')}</g>`;
    return '';
  };

  // les éléments du décor sont cliquables
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-ext]'); if (!t) return;
    const act = t.dataset.ext;
    if (act === 'tour') { Atlas.open(); return; }
    if (act === 'porte') { document.querySelector('.hangar')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    if (act === 'garde') { location.hash = 'regie'; return; }
    if (act === 'meteo') { const i = METEOS.indexOf(meteo()); forced = METEOS[(i + 1) % METEOS.length]; H.toast?.(`🌦️ Station météo : <b>${METEO_LABEL[forced]}</b>`); H.journal?.log('régie', 'Météo du hangar : ' + METEO_LABEL[forced]); if (H.current === 'hall') H.rerender?.(); }
  });
  let lastPhase = phase();
  setInterval(() => { const p = phase(); if (p !== lastPhase) { lastPhase = p; if (H.current === 'hall') H.rerender?.(); } }, 60000);
  // éclairs (et tonnerre si le son est activé) pendant un orage
  setInterval(() => {
    const f = document.querySelector('.facade'); if (!f || document.hidden || !f.querySelector('.eclair')) return;
    if (Math.random() < .45) { f.classList.remove('flash'); void f.getBoundingClientRect(); f.classList.add('flash'); setTimeout(() => H.ambiance?.sound?.tonnerre?.(), 400 + Math.random() * 1600); }
  }, 9000);
  H.exterior = { vent, orage, season, setSeason(x) { forcedSeason = x; }, phase, meteo, setMeteo(m) { forced = m; }, METEOS };
})();
