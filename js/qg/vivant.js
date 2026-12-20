// Le hangar vivant : 46. employés autonomes, 47. cycle jour/nuit, 48. économie interne,
// 49. évolution architecturale, 50. journal cinématique.
(() => {
  const { lire, ecrire, hash, bulle } = H.kit;
  const C = '#00d4c8', tete = H.kit.tete('Hangar vivant', '🌐', C), K$ = H.kit.caisse('h51-vivant-gains');
  const log = (t, ty = 'vivant') => H.journal?.log(ty, t), earn = b => H.journal?.earn(b);
  const nbBadges = () => Object.keys(H.journal?.data?.badges || {}).length, visites = () => H.journal?.data?.stats?.visited || [];
  const go = v => H.$$('[data-go]', v).forEach(b => b.onclick = () => { location.hash = b.dataset.go; });
  const garde = (v, id) => { const j = {}; v._jeton = j; return () => v._jeton === j && H.current === id; };
  const nomLieu = id => H.views?.[id]?.title || H.rooms?.[id]?.name || id;
  const hhmm = d => d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });

  /* ======================= 47. CYCLE JOUR / NUIT ======================= */
  const KC = 'h51-cycle', DC = () => ({ mode: 'reel', heure: 12, t0: 0, base: 0 });
  const cyc = () => Object.assign(DC(), lire(KC, DC()));
  // images clés : [heure, teinte rgb, force de la teinte, nuit (fenêtres allumées), activité]
  const KEYS = [[0, [.42, .52, .95], .55, 1, .12], [5, [.5, .55, .9], .5, .9, .15], [7, [1, .78, .62], .28, .35, .45], [9, [1, 1, 1], 0, 0, 1], [12.5, [1, .98, .95], .04, 0, .75], [14, [1, 1, 1], 0, 0, 1], [18, [1, .72, .5], .26, .25, .75], [20.5, [.62, .58, .9], .42, .75, .4], [23, [.45, .52, .95], .52, 1, .18], [24, [.42, .52, .95], .55, 1, .12]];
  const PHASES = [[0, '🌙', 'Nuit profonde', 'Le hangar dort : veilleuses bleues, une poignée d\'agents de garde au SOC.'], [5, '🌌', 'Fin de nuit', 'Les premiers techniciens arrivent, la cafetière se réveille.'], [7, '🌅', 'Aube', 'La lumière dorée entre par les verrières, le hall se remplit.'], [9, '☀️', 'Journée', 'Pleine activité : toutes les équipes sont là.'], [12.5, '🍽️', 'Pause déjeuner', 'Le hall se vide un peu, le restaurant est plein.'], [14, '☀️', 'Après-midi', 'Retour au travail, réunions et livraisons au quai.'], [18, '🌇', 'Crépuscule', 'Lumière orangée, les équipes de jour s\'en vont.'], [20.5, '🌆', 'Soirée', 'Les néons prennent le relais, l\'équipe de nuit s\'installe.'], [23, '🌙', 'Nuit', 'Veille de nuit : couloirs calmes, écrans qui brillent.']];
  const date = () => { const s = cyc(), n = new Date(); if (s.mode === 'fixe') { const d = new Date(n); d.setHours(Math.floor(s.heure), Math.round((s.heure % 1) * 60), 0, 0); return d; } if (s.mode === 'accelere') return new Date(s.base + (Date.now() - s.t0) * 60); return n; };
  const heure = (d = date()) => d.getHours() + d.getMinutes() / 60;
  const ambiance = (h = heure()) => { let i = 0; while (i < KEYS.length - 2 && KEYS[i + 1][0] <= h) i++; const [a, b] = [KEYS[i], KEYS[i + 1]], f = (h - a[0]) / (b[0] - a[0] || 1), m = (x, y) => x + (y - x) * f; return { rgb: a[1].map((x, k) => m(x, b[1][k])), a: m(a[2], b[2]), nuit: m(a[3], b[3]), act: m(a[4], b[4]) }; };
  const phase = (h = heure()) => PHASES.reduce((p, x) => h >= x[0] ? x : p, PHASES[0]);
  const soleil = (h = heure()) => Math.max(0, Math.sin(Math.PI * (h - 6.5) / 13.5));
  function appliquer() { const a = ambiance(), r = document.documentElement; r.dataset.phase = phase()[2]; r.style.setProperty('--cyc-tint', `rgba(${a.rgb.map(x => Math.round(x * 255)).join(',')},${(a.a * .9).toFixed(2)})`); r.style.setProperty('--cyc-nuit', a.nuit.toFixed(2)); const ch = document.querySelector('.cyc-chip'); if (ch) ch.innerHTML = chip(); }
  const chip = () => { const p = phase(), d = date(), s = cyc(); return `${p[1]} <b>${hhmm(d)}</b> · ${p[2]}${s.mode !== 'reel' ? ` <i>(${s.mode === 'fixe' ? 'heure figée' : 'temps × 60'})</i>` : ''}`; };
  setInterval(appliquer, 5000); appliquer();
  H.cycle = { date, heure, ambiance, phase, soleil, appliquer };

  /* ======================= 46. EMPLOYÉS AUTONOMES ======================= */
  const EMP = () => H.employes?.EMP || [];
  const ACTIV = ['travaille sur son poste', 'en réunion avec {x}', 'pause café au Foyer', 'aide {x} sur un problème', 'concentration totale, casque sur les oreilles', 'relit une procédure', 'au téléphone avec un fournisseur'];
  const slot = d => Math.floor(d.getTime() / (45 * 60e3));
  function etatEmp(e, d = date()) {
    const lieu = H.employes?.lieu(e, d); if (!lieu) return { lieu: null, act: 'chez lui·elle 💤', en: 0, mouv: false };
    const [a, b] = H.personnel?.horaires(e[0]) || e[7], h = heure(d), dur = (b - a + 24) % 24 || 24, ecoule = ((h - a + 24) % 24) / dur;
    const m = (d.getTime() / 60e3) % 45, prec = H.employes.lieu(e, new Date(d.getTime() - 45 * 60e3)), mouv = m < 4 && prec && prec !== lieu;
    const autres = EMP().filter(x => x !== e && H.employes.lieu(x, d)), x = autres[hash(e[0] + slot(d)) % Math.max(1, autres.length)];
    let act = (h >= 12 && h < 13.5 && hash(e[0]) % 2) ? 'déjeune au restaurant 🍽️' : ACTIV[hash(e[0] + ':' + slot(d)) % ACTIV.length].replace('{x}', x ? x[1].split(' ')[0] : 'un collègue');
    if (mouv) act = `se déplace vers ${nomLieu(lieu)} 🚶`;
    return { lieu, prec, act, en: Math.round(Math.max(15, 100 - ecoule * 75 + (act.includes('café') ? 10 : 0))), mouv };
  }
  // place des employés dans les salles : un bandeau « en ce moment ici »
  function presents() {
    const id = location.hash.slice(1), view = document.getElementById('view'); if (!view || !id || id === 'hall' || view.querySelector('.vp-ici')) return;
    const L = EMP().filter(e => H.employes.lieu(e, date()) === id); if (!L.length) return;
    const e = L[hash(id + slot(date())) % L.length], d = document.createElement('div'); d.className = 'vp-ici';
    d.innerHTML = `<span>👥 En ce moment ici :</span>${L.map(x => `<b style="--c:${x[5]}">${H.employes.avatar(x, 22)} ${x[1].split(' ')[0]}</b>`).join('')}<i>${H.esc(e[1].split(' ')[0])} : « ${H.esc(e[8][hash(id + slot(date()) + 'r') % e[8].length])} »</i>`;
    const t = view.querySelector('.room-head'); t ? t.after(d) : view.prepend(d);
  }
  addEventListener('hashchange', () => setTimeout(presents, 900)); setTimeout(presents, 1500);
  const PLAN = { soc: [1, 0], securite: [1, 1], threatintel: [2, 0], cameras: [2, 1], web: [3, 0], api: [3, 1], vuln: [4, 0], cafeteria: [5, 3], archives: [0, 3], histoire: [0, 4], abandonne: [1, 4], bunker: [2, 4], maintenance: [3, 4], reparation: [4, 4], electricite: [5, 4], groupe: [6, 4], reseau: [6, 0], brassage: [6, 1], datacenter: [7, 0], pcaplab: [7, 1], quai: [7, 3], quiz: [4, 3], boutique: [6, 3], foyer: [5, 2], forensic: [0, 0], dfir: [0, 1], malware: [0, 2], retro: [1, 2], devsecops: [4, 1], cloudlab: [5, 0], deps: [5, 1], cloud: [4, 2], directeur: [2, 2], commandement: [3, 2], crise: [2, 3], 'bureau-atlas': [3, 3] };
  const pos = id => { const p = PLAN[id] || [hash(id) % 8, (hash(id) >> 3) % 5]; return [50 + p[0] * 100, 40 + p[1] * 70]; };
  const PHRASES = [(a, b) => `${a[1].split(' ')[0]} → ${b[1].split(' ')[0]} : « ${a[8][hash(a[0] + b[0] + slot(date())) % a[8].length]} »`, (a, b, l) => `${a[1].split(' ')[0]} → ${b[1].split(' ')[0]} : « Tu peux passer me voir à ${nomLieu(l)} ? »`, (a, b) => `${b[1].split(' ')[0]} → ${a[1].split(' ')[0]} : « Je finis ça et j\'arrive. »`, a => `${a[1].split(' ')[0]} : « Quelqu'un a vu passer une silhouette au parapluie rouge ? »`, a => { const ev = H.journal?.data?.events?.[0]; return ev ? `${a[1].split(' ')[0]} : « Vous avez vu ? À ${ev.at?.split(' ')[1]?.slice(0, 5) || '…'} : ${ev.text.slice(0, 70)} »` : `${a[1].split(' ')[0]} : « Calme plat aujourd'hui. »`; }];
  H.view('vie-personnel', {
    title: 'Employés autonomes', icon: 'vie-personnel', sub: 'Ils travaillent, se déplacent et se parlent', zone: 'Vivant',
    render(v) {
      const radio = [], ok = garde(v, 'vie-personnel');
      const draw = () => {
        const d = date(), E = EMP(), et = E.map(e => [e, etatEmp(e, d)]), pres = et.filter(([, s]) => s.lieu);
        v.innerHTML = tete('vie-personnel', '👥 Employés autonomes', 'Les neuf employés du hangar vivent leur journée sans toi : ils arrivent et partent selon leurs horaires, changent de salle toutes les 45 minutes, se croisent, se parlent et se fatiguent. Tu les retrouves aussi dans les salles où ils travaillent.') +
          `<div class="vp-haut"><span class="cyc-chip">${chip()}</span><span><b>${pres.length}</b> / ${E.length} présents</span><button class="btn" data-go="cycle-jour-nuit">🌗 Régler l'heure</button><button class="btn" data-go="equipe-hangar">📇 Fiches de l'équipe</button><button class="btn" data-go="personnel">🗓️ Horaires</button><button class="btn" data-go="ecosysteme">🧬 Écosystème</button></div>
          <div class="grid2"><div class="card"><h3>🗺️ Plan des déplacements</h3><svg class="vp-plan" viewBox="0 0 800 360">${Object.keys(PLAN).filter(id => H.views[id] || H.rooms?.[id]).map(id => { const [x, y] = pos(id); return `<g><rect x="${x - 44}" y="${y - 26}" width="88" height="52" rx="6"/><text x="${x}" y="${y + 20}">${H.esc(nomLieu(id).slice(0, 15))}</text></g>`; }).join('')}
              ${pres.map(([e, s]) => { const [x, y] = pos(s.lieu), [px, py] = s.mouv ? pos(s.prec) : [x, y], j = hash(e[0]) % 30 - 15; return `<g class="vp-pt ${s.mouv ? 'mouv' : ''}" style="--x0:${px + j}px;--y0:${py - 6}px;--x1:${x + j}px;--y1:${y - 6}px;--c:${e[5]}"><circle r="9"/><text y="4">${e[1][0]}</text></g>`; }).join('')}</svg><p class="hint">Chaque point est un employé ; ceux qui clignotent sont en train de changer de salle.</p></div>
            <div class="card"><h3>📻 Radio du personnel</h3><ul class="vp-radio" id="vp-r">${radio.map(r => `<li><small>${r[0]}</small> ${H.esc(r[1])}</li>`).join('') || '<li class="hint">Les échanges arrivent…</li>'}</ul></div></div>
          <div class="vp-grille">${et.map(([e, s]) => `<div class="card vp-c ${s.lieu ? '' : 'off'}" style="--c:${e[5]}"><div class="vp-t">${H.employes.avatar(e, 40)}<div><b>${e[1]}</b><small>${e[2]}</small></div></div><p class="vp-act">${s.act}</p>${s.lieu ? `<a href="#${s.lieu}">📍 ${H.esc(nomLieu(s.lieu))}</a><div class="meter" title="Énergie"><i style="width:${s.en}%;background:${s.en < 35 ? '#eb5757' : s.en < 60 ? '#f2994a' : '#6fcf7f'}"></i></div><small>Énergie ${s.en} %</small>` : `<small>Revient à ${e[7][0]} h</small>`}</div>`).join('')}</div>`;
        go(v);
      };
      const parler = () => { const P = EMP().filter(e => H.employes.lieu(e, date())); if (!P.length) return; const a = P[Math.floor(Math.random() * P.length)], b = P.filter(x => x !== a)[Math.floor(Math.random() * Math.max(1, P.length - 1))] || a, f = PHRASES[Math.floor(Math.random() * PHRASES.length)]; radio.unshift([hhmm(date()), f(a, b, H.employes.lieu(a, date()))]); radio.length = Math.min(radio.length, 12); const ul = H.$('#vp-r', v); if (ul) ul.innerHTML = radio.map(r => `<li><small>${r[0]}</small> ${H.esc(r[1])}</li>`).join(''); };
      draw(); parler(); parler();
      const t1 = setInterval(() => { if (!ok()) { clearInterval(t1); return clearInterval(t2); } parler(); }, 5000);
      const t2 = setInterval(() => { if (ok()) { draw(); const ul = H.$('#vp-r', v); if (ul && radio.length) ul.innerHTML = radio.map(r => `<li><small>${r[0]}</small> ${H.esc(r[1])}</li>`).join(''); } }, 15000);
    },
  });

  H.view('cycle-jour-nuit', {
    title: 'Cycle jour / nuit', icon: 'cycle-jour-nuit', sub: 'L\'éclairage et l\'activité suivent l\'heure', zone: 'Vivant',
    render(v) {
      const draw = msg => {
        const s = cyc(), h = heure(), a = ambiance(), p = phase(), ang = h / 24 * 360 - 90, R = 120, sx = 150 + R * Math.cos(ang * Math.PI / 180), sy = 150 + R * Math.sin(ang * Math.PI / 180);
        const barres = Array.from({ length: 24 }, (_, k) => { const d = new Date(date()); d.setHours(k, 30); return EMP().filter(e => H.employes.lieu(e, d)).length; });
        v.innerHTML = tete('cycle-jour-nuit', '🌗 Cycle jour / nuit', 'Le hangar suit l\'heure : l\'éclairage du grand hall change de couleur, les fenêtres s\'allument le soir, le nombre de personnes qui circulent varie, les employés arrivent et repartent, et les panneaux solaires produisent plus ou moins. Tu peux suivre l\'heure réelle, accélérer le temps ou figer une heure.') + bulle(msg) +
          `<div class="grid2"><div class="card cy-cadran"><svg viewBox="0 0 300 300"><defs><radialGradient id="cyg"><stop offset="0" stop-color="${soleil(h) > 0 ? '#8ec5f0' : '#16213e'}"/><stop offset="1" stop-color="${soleil(h) > 0 ? '#dcecf7' : '#05070f'}"/></radialGradient></defs><circle cx="150" cy="150" r="140" fill="url(#cyg)"/>
              ${Array.from({ length: 24 }, (_, k) => { const g = k / 24 * 2 * Math.PI - Math.PI / 2; return `<text x="${150 + 132 * Math.cos(g)}" y="${154 + 132 * Math.sin(g)}" class="cy-h">${k % 3 ? '·' : k}</text>`; }).join('')}
              <path d="M150 150L${sx} ${sy}" stroke="rgba(255,255,255,.5)" stroke-width="2"/><circle cx="${sx}" cy="${sy}" r="16" fill="${soleil(h) > 0 ? '#facc15' : '#e5e7eb'}"/><circle cx="150" cy="150" r="46" fill="rgba(0,0,0,.35)"/><text x="150" y="146" class="cy-big">${hhmm(date())}</text><text x="150" y="168" class="cy-ph">${p[2]}</text></svg>
              <div class="seg cy-modes">${[['reel', '🕰️ Heure réelle'], ['accelere', '⏩ Temps × 60'], ['fixe', '📌 Figer']].map(([k, t]) => `<button data-m="${k}" class="${s.mode === k ? 'on' : ''}">${t}</button>`).join('')}</div>
              ${s.mode === 'fixe' ? `<label class="cy-sl">Heure : <b>${String(Math.floor(s.heure)).padStart(2, '0')} h ${String(Math.round(s.heure % 1 * 60)).padStart(2, '0')}</b><input type="range" id="cy-h" min="0" max="23.75" step=".25" value="${s.heure}"></label>` : ''}</div>
            <div class="card"><h3>${p[1]} ${p[2]}</h3><p>${p[3]}</p><div class="stats ia-st"><div class="stat"><b>${Math.round(a.act * 100)} %</b><span>activité du hall</span></div><div class="stat"><b>${Math.round(a.nuit * 100)} %</b><span>éclairage artificiel</span></div><div class="stat"><b>${Math.round(soleil(h) * 100)} %</b><span>ensoleillement</span></div><div class="stat"><b>${EMP().filter(e => H.employes.lieu(e, date())).length}</b><span>employés présents</span></div></div>
              <h3 style="margin-top:12px">Présence sur 24 heures</h3><div class="cy-barres">${barres.map((n, k) => `<i style="height:${8 + n * 9}px" class="${k === Math.floor(h) ? 'on' : ''}" title="${k} h : ${n} employé(s)"></i>`).join('')}</div><div class="cy-ax"><span>0 h</span><span>6 h</span><span>12 h</span><span>18 h</span><span>24 h</span></div>
              <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px"><button class="btn" data-go="hall">🏛️ Voir le hall à cette heure</button><button class="btn" data-go="vie-personnel">👥 Employés</button></div></div></div>`;
        go(v);
        H.$$('[data-m]', v).forEach(b => b.onclick = () => { const s2 = cyc(); s2.mode = b.dataset.m; if (s2.mode === 'accelere') { s2.base = date().getTime(); s2.t0 = Date.now(); earn('maitre-du-temps'); } if (s2.mode === 'fixe') s2.heure = Math.round(heure() * 4) / 4; ecrire(KC, s2); appliquer(); draw(); });
        const sl = H.$('#cy-h', v); if (sl) sl.oninput = () => { const s2 = cyc(); s2.heure = +sl.value; ecrire(KC, s2); appliquer(); draw(); H.$('#cy-h', v)?.focus(); };
      };
      const ok = garde(v, 'cycle-jour-nuit'); draw();
      const t = setInterval(() => { if (!ok()) return clearInterval(t); if (cyc().mode !== 'fixe') draw(); }, 4000);
    },
  });

  /* ======================= 48. ÉCONOMIE INTERNE ======================= */
  const KE = 'h51-economie', DE = () => ({ credits: 120, mat: 40, bat: 250, t: Date.now(), politique: 'normal', chantiers: {}, histo: [] });
  const CHANTIERS = [['panneaux', '☀️', 'Panneaux solaires', 100, 30, 0, '+80 kW quand il fait jour'], ['eolienne', '🌬️', 'Éolienne', 140, 40, 0, '+40 kW, jour et nuit (selon le vent)'], ['batteries', '🔋', 'Batteries de secours', 160, 50, 0, 'Capacité de stockage +300 kWh'], ['verriere', '🪟', 'Verrière du hall', 220, 60, 40, 'Crédits +10 %'], ['serre', '🌱', 'Serre sur le toit', 180, 50, 30, 'Matériaux +0,3 par minute (compost et récup)'], ['passerelle', '🌉', 'Passerelle vers l\'aile est', 260, 80, 40, 'Crédits +5 %'], ['dome', '📡', 'Dôme radar', 300, 90, 80, 'Débloque l\'antenne du stade « Complexe »'], ['tour', '🗼', 'Tour Atlas illuminée', 500, 150, 150, 'La touche finale du hangar']];
  const POL = { eco: ['🌿 Économe', .75, .8], normal: ['⚖️ Normal', 1, 1], perf: ['🚀 Performance', 1.3, 1.4] };
  const eco = () => Object.assign(DE(), lire(KE, DE()));
  const fait = id => !!eco().chantiers[id];
  const capa = s => 500 + (s.chantiers.batteries ? 300 : 0);
  function flux(s = eco(), h = heure()) {
    const sol = soleil(h), vent = .5 + .5 * Math.sin(Date.now() / 6e5 + 1.3), pol = POL[s.politique] || POL.normal, pres = EMP().filter(e => H.employes?.lieu(e, date())).length;
    const prod = { 'Réseau électrique': 60, 'Toiture solaire d\'origine': 40 * sol }; if (visites().includes('reacteur-fusion')) prod['Réacteur à fusion'] = 150; if (s.chantiers.panneaux) prod['Panneaux solaires'] = 80 * sol; if (s.chantiers.eolienne) prod['Éolienne'] = 40 * vent;
    const cons = { 'Salles ouvertes': (40 + visites().length * .6) * pol[1], 'Employés présents': pres * 4 * pol[1], 'Datacenter et Atlas': 35 * pol[1] };
    const P = Object.values(prod).reduce((a, b) => a + b, 0), Cn = Object.values(cons).reduce((a, b) => a + b, 0);
    const bonus = 1 + (s.chantiers.verriere ? .1 : 0) + (s.chantiers.passerelle ? .05 : 0);
    return { prod, cons, P, Cn, net: P - Cn, cred: (1 + nbBadges() * .05 + visites().length * .02) * pol[2] * bonus * (s.bat > 0 ? 1 : .3), mat: .4 + (s.chantiers.serre ? .3 : 0) };
  }
  function tick() { const s = eco(), dt = Math.min(720, (Date.now() - s.t) / 60e3); if (dt < .05) return s; const f = flux(s); s.bat = Math.max(0, Math.min(capa(s), s.bat + f.net * dt / 10)); s.credits += f.cred * dt; s.mat += f.mat * dt; s.t = Date.now(); ecrire(KE, s); return s; }
  H.economie = { etat: tick, fait, flux };
  H.view('economie', {
    title: 'Économie interne', icon: 'economie', sub: 'Budget, énergie, crédits et ressources', zone: 'Vivant',
    render(v) {
      const draw = msg => {
        const s = tick(), f = flux(s), fin = H.finances?.resume?.(), cap = capa(s), r = Math.round, pctB = s.bat / cap * 100;
        const peut = c => s.credits >= c[3] && s.mat >= c[4] && s.bat >= c[5];
        v.innerHTML = tete('economie', '💹 Économie interne', 'Le hangar a ses propres ressources, qui évoluent en temps réel, même quand tu n\'es pas là (jusqu\'à 12 h d\'absence). L\'énergie dépend de l\'heure et du vent, les crédits de ta progression. Choisis une politique énergétique et finance des chantiers : ils transforment vraiment le bâtiment.') + bulle(msg) +
          `<div class="ec-res"><div><span>🪙</span><b>${r(s.credits)}</b><small>crédits · +${f.cred.toFixed(1)}/min</small></div><div><span>🧱</span><b>${r(s.mat)}</b><small>matériaux · +${f.mat.toFixed(1)}/min</small></div><div><span>🔋</span><b>${r(s.bat)} <i>/ ${cap} kWh</i></b><small>${f.net >= 0 ? '▲ charge' : '▼ décharge'} ${Math.abs(f.net).toFixed(0)} kW</small><div class="meter"><i style="width:${pctB}%;background:${pctB < 15 ? '#eb5757' : '#22c55e'}"></i></div></div><div><span>💶</span><b>${fin ? r(fin.reste).toLocaleString('fr-FR') + ' €' : '—'}</b><small>budget du mois · <a href="#finances">finances</a></small></div><div><span>⭐</span><b>${nbBadges()}</b><small>réputation (succès)</small></div></div>
          ${s.bat <= 0 ? '<div class="rp-bulle rpb-faute">⚠️ Batteries vides : délestage en cours, les recettes chutent de 70 %. Passe en politique économe ou construis de la production.</div>' : ''}
          <div class="grid2"><div class="card"><h3>⚡ Énergie en ce moment (${hhmm(date())})</h3><div class="ec-flux"><div><h4>Production · ${f.P.toFixed(0)} kW</h4>${Object.entries(f.prod).map(([k, x]) => `<p><span>${k}</span><b>${x.toFixed(0)} kW</b></p>`).join('')}</div><div><h4>Consommation · ${f.Cn.toFixed(0)} kW</h4>${Object.entries(f.cons).map(([k, x]) => `<p><span>${k}</span><b>${x.toFixed(0)} kW</b></p>`).join('')}</div></div>
              <h3 style="margin-top:10px">Politique énergétique</h3><div class="seg">${Object.entries(POL).map(([k, [t]]) => `<button data-pol="${k}" class="${s.politique === k ? 'on' : ''}">${t}</button>`).join('')}</div><p class="hint">Économe : on consomme 25 % de moins mais on gagne 20 % de crédits en moins. Performance : l'inverse, en plus fort.</p>
              <div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn" id="ec-vendre" ${pctB >= 80 ? '' : 'disabled'}>⚡→🪙 Revendre 100 kWh (+25)</button><button class="btn" id="ec-mat" ${s.credits >= 40 ? '' : 'disabled'}>🪙→🧱 Commander 20 matériaux (40)</button></div></div>
            <div class="card"><h3>🏗️ Chantiers</h3><div class="ec-ch">${CHANTIERS.map(c => `<div class="ec-c ${s.chantiers[c[0]] ? 'fait' : ''}"><span>${c[1]}</span><div><b>${c[2]}</b><small>${c[6]}</small></div>${s.chantiers[c[0]] ? '<em>✔ construit</em>' : `<button class="btn" data-ch="${c[0]}" ${peut(c) ? '' : 'disabled'}>🪙${c[3]} 🧱${c[4]}${c[5] ? ` 🔋${c[5]}` : ''}</button>`}</div>`).join('')}</div><p class="hint">Les chantiers construits apparaissent sur la <a href="#evolution">vue d'évolution du hangar</a>.</p></div></div>
          ${s.histo.length ? `<div class="card"><h3>📒 Livre de caisse</h3><ul class="cm-fil">${s.histo.slice(0, 8).map(([t, x]) => `<li><small>${new Date(t).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</small> ${H.esc(x)}</li>`).join('')}</ul></div>` : ''}`;
        const maj = (fn, m) => { const s2 = tick(); fn(s2); ecrire(KE, s2); draw(m); };
        H.$$('[data-pol]', v).forEach(b => b.onclick = () => maj(s2 => { s2.politique = b.dataset.pol; s2.histo.unshift([Date.now(), `Politique énergétique : ${POL[s2.politique][0]}`]); }));
        H.$('#ec-vendre', v).onclick = () => maj(s2 => { s2.bat -= 100; s2.credits += 25; s2.histo.unshift([Date.now(), 'Revente de 100 kWh au réseau : +25 crédits']); }, ['ok', '✔ 100 kWh revendus au réseau.']);
        H.$('#ec-mat', v).onclick = () => maj(s2 => { s2.credits -= 40; s2.mat += 20; s2.histo.unshift([Date.now(), 'Commande de 20 matériaux : −40 crédits']); }, ['ok', '✔ Livraison prévue au quai de chargement.']);
        H.$$('[data-ch]', v).forEach(b => b.onclick = () => { const c = CHANTIERS.find(x => x[0] === b.dataset.ch), s2 = tick(); if (!(s2.credits >= c[3] && s2.mat >= c[4] && s2.bat >= c[5])) return draw(['faute', 'Pas assez de ressources.']); s2.credits -= c[3]; s2.mat -= c[4]; s2.bat -= c[5]; s2.chantiers[c[0]] = Date.now(); s2.histo.unshift([Date.now(), `Chantier terminé : ${c[2]}`]); ecrire(KE, s2); K$.gagner('ch-' + c[0], 5); log(`Chantier terminé : ${c[1]} ${c[2]}`, 'annonce'); earn('premier-chantier'); if (c[0] === 'tour') earn('tour-atlas'); draw(['ok', `✔ ${c[1]} ${c[2]} construit. Va voir le hangar sur la vue d'évolution.`]); });
      };
      const ok = garde(v, 'economie'); draw();
      const t = setInterval(() => { if (!ok()) return clearInterval(t); draw(); }, 6000);
    },
  });

  /* ======================= 49. ÉVOLUTION ARCHITECTURALE ======================= */
  const STADES = [[0, '🏗️', 'Chantier', 'Échafaudages et grue : le hangar se construit.'], [8, '🏚️', 'Hangar nu', 'Les murs sont montés, la grande porte 51 est posée.'], [20, '🏢', 'Hangar équipé', 'Deux ailes latérales s\'ajoutent au bâtiment principal.'], [40, '📡', 'Base active', 'Antennes sur le toit, fenêtres allumées, le hangar travaille.'], [70, '🏙️', 'Complexe', 'Un étage vitré et des passerelles relient les ailes.'], [110, '🌟', 'Légende', 'Un globe lumineux couronne le hangar : on le voit à des kilomètres.']];
  const points = () => nbBadges() + Math.floor(visites().length / 3) + (H.classifie?.sceaux() || 0) * 3 + Object.keys(eco().chantiers).length * 4;
  const stade = () => STADES.reduce((k, x, i) => points() >= x[0] ? i : k, 0);
  function batiment(k, ch, h = heure()) {
    const sol = soleil(h), n = ambiance(h).nuit, ciel = sol > .05 ? ['#7cb9ee', '#dcecf7'] : n > .6 ? ['#070b1c', '#1f2a4d'] : ['#f08a5d', '#f9d29d'];
    const fen = (x, y, w, hh, c, r) => Array.from({ length: c * r }, (_, i) => `<rect x="${x + (i % c) * (w / c) + 3}" y="${y + Math.floor(i / c) * (hh / r) + 3}" width="${w / c - 6}" height="${hh / r - 6}" class="ev-f ${(hash('f' + i + x) % 3 || n > .5) && k >= 3 ? 'on' : ''}"/>`).join('');
    const sx = 100 + 600 * Math.max(0, Math.min(1, (h - 6.5) / 13.5)), sy = 170 - 130 * sol;
    return `<svg class="ev-svg" viewBox="0 0 800 380" role="img" aria-label="Le hangar au stade ${STADES[k][2]}"><defs><linearGradient id="evc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${ciel[0]}"/><stop offset="1" stop-color="${ciel[1]}"/></linearGradient></defs>
      <rect width="800" height="380" fill="url(#evc)"/>${sol > .05 ? `<circle cx="${sx}" cy="${sy}" r="24" fill="#fde68a"/>` : `<circle cx="640" cy="70" r="18" fill="#e5e7eb"/>${Array.from({ length: 30 }, (_, i) => `<circle cx="${hash('s' + i) % 800}" cy="${hash('t' + i) % 180}" r="1.2" fill="#fff" opacity=".7"/>`).join('')}`}
      <path d="M0 300 Q200 270 400 290 T800 280 V380 H0z" fill="#6b8f5a"/><rect y="318" width="800" height="62" fill="#3c4048"/><path d="M0 349h800" stroke="#e5e7eb" stroke-dasharray="20 18" stroke-width="3"/>
      ${k >= 2 ? `<rect x="90" y="215" width="160" height="105" fill="#9aa3ad"/><rect x="550" y="215" width="160" height="105" fill="#9aa3ad"/>${fen(100, 228, 140, 60, 4, 2)}${fen(560, 228, 140, 60, 4, 2)}` : ''}
      ${k >= 4 || ch.passerelle ? `<rect x="250" y="190" width="300" height="12" fill="#cbd5e1"/><rect x="90" y="186" width="160" height="30" fill="#bfe3f7" opacity=".85"/><rect x="550" y="186" width="160" height="30" fill="#bfe3f7" opacity=".85"/>` : ''}
      <path d="M250 320V170Q400 95 550 170V320z" fill="${k ? '#b8c0c8' : '#d6c7a8'}" stroke="#6b7280" stroke-width="2"/>${k ? `<rect x="345" y="220" width="110" height="100" fill="#4b5563"/><text x="400" y="278" class="ev-51">51</text>${fen(268, 190, 70, 90, 2, 3)}${fen(462, 190, 70, 90, 2, 3)}` : ''}
      ${ch.verriere ? '<path d="M300 140Q400 100 500 140L490 152Q400 118 310 152z" fill="#bfe3f7" opacity=".9"/>' : ''}
      ${k === 0 ? '<g class="ev-echaf"><path d="M240 320V150M560 320V150M240 200H560M240 250H560M240 150H560" stroke="#a16207" stroke-width="4"/><path d="M640 320V60H480M640 60l20 20" stroke="#eab308" stroke-width="6" fill="none"/><path d="M500 60v50" stroke="#555" stroke-width="2"/><rect x="490" y="110" width="22" height="16" fill="#9ca3af"/></g>' : ''}
      ${k >= 3 ? '<g class="ev-ant"><path d="M300 150v-45M500 150v-45" stroke="#374151" stroke-width="3"/><circle cx="300" cy="102" r="4" class="ev-bl"/><circle cx="500" cy="102" r="4" class="ev-bl"/></g>' : ''}
      ${ch.panneaux ? (k >= 2 ? [100, 560] : [20]).map(x0 => Array.from({ length: 3 }, (_, i) => `<path d="M${x0 + 8 + i * 48} 213l10-14h36l-10 14z" fill="#1e3a8a" stroke="#93c5fd"/>`).join('')).join('') : ''}
      ${ch.eolienne ? '<g transform="translate(750 300)"><path d="M0 0V-140" stroke="#e5e7eb" stroke-width="5"/><g class="ev-pales" transform="translate(0 -140)"><path d="M0 0L-4 -60L4 -60z M0 0L54 26L50 33z M0 0L-50 33L-54 26z" fill="#f8fafc"/><circle r="5" fill="#94a3b8"/></g></g>' : ''}
      ${ch.batteries ? '<g><rect x="30" y="292" width="50" height="28" fill="#16a34a"/><rect x="36" y="298" width="16" height="8" fill="#bbf7d0" class="ev-bl2"/></g>' : ''}
      ${ch.serre ? '<path d="M560 215l20-18h100l20 18z" fill="#86efac" opacity=".85" stroke="#16a34a"/>' : ''}
      ${ch.dome || k >= 4 ? `<g transform="translate(170 ${k >= 2 ? 186 : 300})"><path d="M-28 0a28 28 0 0 1 56 0z" fill="#e5e7eb" stroke="#6b7280"/><path d="M0 -28v-14" stroke="#6b7280" stroke-width="2"/><circle cy="-44" r="3" class="ev-bl"/></g>` : ''}
      ${ch.tour ? '<g><rect x="388" y="40" width="24" height="70" fill="#334155"/><circle cx="400" cy="34" r="12" class="ev-globe"/></g>' : k >= 5 ? '<circle cx="400" cy="80" r="20" class="ev-globe"/>' : ''}
    </svg>`;
  }
  H.view('evolution', {
    title: 'Évolution architecturale', icon: 'evolution', sub: 'Le hangar se transforme avec ta progression', zone: 'Vivant',
    render(v) {
      const s = eco(), k = stade(), pt = points(), N = STADES[k + 1];
      const vu = lire('h51-evolution', { k: 0 }); if (k > vu.k) { ecrire('h51-evolution', { k }); log(`Le hangar passe au stade « ${STADES[k][2]} »`, 'annonce'); if (k >= 3) earn('architecte'); }
      v.innerHTML = tete('evolution', '🏗️ Évolution architecturale', 'Le bâtiment grandit avec toi. Chaque succès, chaque salle explorée, chaque sceau et chaque chantier financé dans l\'économie interne rapporte des points d\'évolution. Le ciel suit le cycle jour/nuit du hangar.') +
        `<div class="card ev-scene">${batiment(k, s.chantiers)}<div class="ev-tag">${STADES[k][1]} Stade ${k + 1} / ${STADES.length} · <b>${STADES[k][2]}</b></div></div>
        <div class="grid2"><div class="card"><h3>📈 Progression</h3><p>${STADES[k][3]}</p>${N ? `<div class="meter" style="height:12px"><i style="width:${Math.min(100, (pt - STADES[k][0]) / (N[0] - STADES[k][0]) * 100)}%;background:${C}"></i></div><p class="hint">${pt} points · prochain stade « ${N[2]} » à ${N[0]} points.</p>` : '<p>🌟 Stade maximal atteint.</p>'}
            <table class="sc-tab"><tr><td>Succès</td><td>${nbBadges()} pts</td></tr><tr><td>Salles explorées ÷ 3</td><td>${Math.floor(visites().length / 3)} pts</td></tr><tr><td>Sceaux Omega × 3</td><td>${(H.classifie?.sceaux() || 0) * 3} pts</td></tr><tr><td>Chantiers × 4</td><td>${Object.keys(s.chantiers).length * 4} pts</td></tr></table></div>
          <div class="card"><h3>🧭 Les six stades</h3><ol class="ev-st">${STADES.map((x, i) => `<li class="${i <= k ? 'ok' : ''} ${i === k ? 'on' : ''}"><span>${x[1]}</span><div><b>${x[2]}</b><small>${x[0]} points</small></div></li>`).join('')}</ol><div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn" data-go="economie">💹 Financer un chantier</button><button class="btn" data-go="cycle-vie">🌱 Cycle de vie du hangar</button></div></div></div>`;
      go(v);
    },
  });
  H.evolution = { stade, STADES, batiment, points };

  /* ======================= 50. JOURNAL CINÉMATIQUE ======================= */
  const TYPES = { badge: ['🏅', 'majeur', '#facc15'], mystere: ['🕯️', 'mineur', '#a855f7'], annonce: ['📢', 'majeur', '#38bdf8'], incident: ['🚨', 'mineur', '#ef4444'], mission: ['🗺️', 'majeur', '#22c55e'], inconnu: ['◐', 'mineur', '#9ca3af'], vivant: ['🌱', 'majeur', '#f43f5e'] };
  const moments = () => (H.journal?.data?.events || []).filter(e => TYPES[e.type]).slice(0, 40);
  const recit = e => { const d = new Date(e.t || Date.now()), j = d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }); const t = e.text.replace(/^Succès débloqué : \S+ /, 'un nouveau succès, « ').replace(/(« [^»]+)$/, '$1 »'); return [`Le ${j}, à ${hhmm(d)}.`, `${e.room && e.room !== 'Hall' ? `Quelque part dans le hangar : ${e.room}.` : 'Dans le grand hall du hangar.'}`, e.type === 'badge' ? `L'agent décroche ${t}.` : `${t}.`]; };
  let son = null;
  function musique(mode, dur) {
    try {
      const A = son || (son = new (window.AudioContext || window.webkitAudioContext)()); A.resume?.(); const t = A.currentTime, g = A.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.12, t + 1.5); g.gain.setValueAtTime(.12, t + dur - 2); g.gain.linearRampToValueAtTime(0, t + dur); g.connect(A.destination);
      const f = A.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1400; f.connect(g);
      const PROG = mode === 'majeur' ? [[261.6, 329.6, 392], [220, 261.6, 329.6], [174.6, 220, 261.6], [196, 246.9, 293.7]] : [[220, 261.6, 329.6], [174.6, 220, 261.6], [196, 233.1, 293.7], [164.8, 196, 246.9]];
      const pas = dur / PROG.length;
      PROG.forEach((acc, i) => acc.forEach((fr, k) => { const o = A.createOscillator(), og = A.createGain(); o.type = k ? 'triangle' : 'sawtooth'; o.frequency.value = fr / (k ? 1 : 2); o.detune.value = (k - 1) * 6; og.gain.setValueAtTime(0, t + i * pas); og.gain.linearRampToValueAtTime(.25, t + i * pas + .6); og.gain.linearRampToValueAtTime(0, t + (i + 1) * pas + .3); o.connect(og); og.connect(f); o.start(t + i * pas); o.stop(t + (i + 1) * pas + .4); }));
      for (let b = 0; b < dur; b += pas / 2) { const o = A.createOscillator(), og = A.createGain(); o.frequency.setValueAtTime(90, t + b); o.frequency.exponentialRampToValueAtTime(40, t + b + .25); og.gain.setValueAtTime(.35, t + b); og.gain.exponentialRampToValueAtTime(.001, t + b + .3); o.connect(og); og.connect(g); o.start(t + b); o.stop(t + b + .32); }
    } catch {}
  }
  const dire = (txt, ok) => { try { if (!ok || !window.speechSynthesis) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(txt); u.lang = 'fr-FR'; u.rate = .95; u.pitch = .9; const vf = speechSynthesis.getVoices().find(x => /^fr/i.test(x.lang)); if (vf) u.voice = vf; speechSynthesis.speak(u); } catch {} };
  let img = null; const imgHall = () => img || (img = Object.assign(new Image(), { src: 'img/hall-51.jpg' }));
  H.view('journal-cinema', {
    title: 'Journal cinématique', icon: 'journal-cinema', sub: 'Tes grands moments en petites séquences', zone: 'Vivant',
    render(v) {
      const ok = garde(v, 'journal-cinema');
      let sel = 0, joue = null, voix = lire('h51-cinema', { voix: true }).voix !== false;
      const M = moments();
      const draw = () => {
        const vus = lire('h51-cinema', { vus: {} }).vus || {};
        v.innerHTML = tete('journal-cinema', '🎬 Journal cinématique', 'Chaque moment important de ton aventure (succès, secrets percés, grandes annonces, missions) devient une courte séquence : plans sur le hangar, titres, narration à voix haute et musique composée à la volée.') +
          `<div class="jc-ecran"><canvas id="jc-cv" width="960" height="540"></canvas><div class="jc-ctl"><button class="btn primary" id="jc-play">${joue ? '⏹ Arrêter' : '▶ Lire la séquence'}</button><button class="btn" id="jc-ba" ${M.length ? '' : 'disabled'}>🎞️ Bande-annonce (6 derniers moments)</button><label class="jc-v"><input type="checkbox" id="jc-voix" ${voix ? 'checked' : ''}> 🗣️ Narration</label></div></div>
          <div class="card"><h3>🎞️ Les séquences (${M.length})</h3>${M.length ? `<div class="jc-liste">${M.map((e, i) => { const T = TYPES[e.type]; return `<button class="jc-it ${i === sel ? 'on' : ''}" data-i="${i}" style="--c:${T[2]}"><span>${T[0]}</span><div><b>${H.esc(e.text.slice(0, 70))}</b><small>${H.esc(e.at || '')} · ${H.esc(e.room || '')}</small></div>${vus[e.t] ? '<em>vu</em>' : '<em class="neuf">nouveau</em>'}</button>`; }).join('')}</div>` : '<p class="hint">Aucun grand moment pour l\'instant : débloque un succès ou perce un secret, il apparaîtra ici.</p>'}</div>`;
        H.$$('[data-i]', v).forEach(b => b.onclick = () => { sel = +b.dataset.i; stop(); draw(); apercu(); });
        H.$('#jc-play', v).onclick = () => { if (joue) { stop(); return draw(); } if (M[sel]) jouer([M[sel]]); };
        H.$('#jc-ba', v).onclick = () => jouer(M.slice(0, 6).reverse(), true);
        H.$('#jc-voix', v).onchange = e => { voix = e.target.checked; const s = lire('h51-cinema', {}); s.voix = voix; ecrire('h51-cinema', s); };
      };
      const stop = () => { if (joue) cancelAnimationFrame(joue.raf); joue = null; try { speechSynthesis.cancel(); } catch {} try { son?.suspend(); } catch {} };
      const peindre = (cv, e, t, n, total, titre) => {
        const g = cv.getContext('2d'), W = cv.width, Hh = cv.height, T = TYPES[e.type] || TYPES.annonce, h0 = hash(String(e.t)), I = imgHall(), L = recit(e);
        g.fillStyle = '#000'; g.fillRect(0, 0, W, Hh);
        if (t < 9 && I.complete && I.naturalWidth) { const z = 1.15 + t * .035 + (t > 4 ? .25 : 0), cx = (h0 % 60 + 20) / 100 + (t > 4 ? .08 : 0) - t * .006, cy = .45 + ((h0 >> 6) % 20 - 10) / 100, sw = I.naturalWidth / z, sh = sw * Hh / W; g.drawImage(I, Math.max(0, Math.min(I.naturalWidth - sw, cx * I.naturalWidth - sw / 2)), Math.max(0, Math.min(I.naturalHeight - sh, cy * I.naturalHeight - sh / 2)), sw, sh, 0, 0, W, Hh);
          g.globalCompositeOperation = 'color'; g.fillStyle = T[2] + '55'; g.fillRect(0, 0, W, Hh); g.globalCompositeOperation = 'source-over'; }
        const vg = g.createRadialGradient(W / 2, Hh / 2, Hh * .3, W / 2, Hh / 2, W * .7); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.75)'); g.fillStyle = vg; g.fillRect(0, 0, W, Hh);
        for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * .06})`; g.fillRect(Math.random() * W, Math.random() * Hh, 2, 2); }
        const fade = x => Math.max(0, Math.min(1, x)); g.textAlign = 'center';
        if (t < 4) { g.globalAlpha = fade(t / .8) * fade((4 - t) / .6); g.fillStyle = '#fff'; g.font = '600 18px Inter, sans-serif'; g.fillText(titre ? `HANGAR 51 · ${n + 1} / ${total}` : 'HANGAR 51 · JOURNAL', W / 2, Hh / 2 - 46); g.font = '800 44px Inter, sans-serif'; g.fillText(L[0], W / 2, Hh / 2 + 10); g.globalAlpha = 1; }
        else if (t < 9) { const k = t < 6.5 ? 1 : 2, txt = L[k], m = Math.floor(fade((t - (k === 1 ? 4 : 6.5)) / 1.6) * txt.length); g.font = '500 26px Inter, sans-serif'; const s = txt.slice(0, m); const mots = s.split(' '), lignes = []; let l = ''; mots.forEach(w => { if (g.measureText(l + w).width > W - 160) { lignes.push(l); l = ''; } l += w + ' '; }); lignes.push(l); g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(60, Hh - 108 - lignes.length * 34, W - 120, lignes.length * 34 + 24); g.fillStyle = '#fff'; lignes.forEach((x, i) => g.fillText(x.trim(), W / 2, Hh - 92 - (lignes.length - 1 - i) * 34)); }
        else { const a = fade((t - 9) / .6) * fade((12 - t) / .7); g.globalAlpha = a; g.font = '72px serif'; g.fillText(T[0], W / 2, Hh / 2 - 10); g.font = '700 24px Inter, sans-serif'; g.fillStyle = T[2]; g.fillText(e.text.length > 60 ? e.text.slice(0, 58) + '…' : e.text, W / 2, Hh / 2 + 50); g.globalAlpha = 1; }
        g.fillStyle = '#000'; g.fillRect(0, 0, W, 48); g.fillRect(0, Hh - 48, W, 48);
        g.fillStyle = 'rgba(255,255,255,.5)'; g.font = '12px monospace'; g.textAlign = 'left'; g.fillText(`● ${String(Math.floor(t)).padStart(2, '0')}:${String(Math.floor(t % 1 * 24)).padStart(2, '0')}`, 18, 30);
      };
      const apercu = () => { const cv = H.$('#jc-cv', v), e = M[sel]; if (!cv) return; if (!e) { const g = cv.getContext('2d'); g.fillStyle = '#05070d'; g.fillRect(0, 0, 960, 540); g.fillStyle = '#9ca3af'; g.font = '600 24px Inter, sans-serif'; g.textAlign = 'center'; g.fillText('🎬 Pas encore de séquence', 480, 280); return; } const go2 = () => peindre(cv, e, 5.2, 0, 1); imgHall().complete ? go2() : imgHall().addEventListener('load', go2, { once: true }); };
      const jouer = (L, ba) => {
        stop(); let i = 0, debut = performance.now(); joue = { raf: 0 }; draw(); const cv = H.$('#jc-cv', v);
        const lancer = () => { const e = L[i], T = TYPES[e.type] || TYPES.annonce; musique(T[1], 12); dire(recit(e).join(' '), voix); const s = lire('h51-cinema', { vus: {} }); s.vus = { ...(s.vus || {}), [e.t]: 1 }; ecrire('h51-cinema', s); };
        lancer(); earn('cineaste'); if (ba) earn('bande-annonce');
        const pas = now => { if (!joue || !ok()) { stop(); return; } const t = (now - debut) / 1000; if (t >= 12) { i++; if (i >= L.length) { stop(); return draw(), apercu(); } debut = now; lancer(); } peindre(cv, L[i], Math.min(11.99, (now - debut) / 1000), i, L.length, ba); joue.raf = requestAnimationFrame(pas); };
        joue.raf = requestAnimationFrame(pas);
      };
      draw(); apercu();
      const obs = setInterval(() => { if (!ok()) { clearInterval(obs); stop(); } }, 1000);
    },
  });

  // petit rappel dans le hall : heure du hangar et stade d'évolution
  H.vivant = { gains: K$.total, chip, nouvelles: () => { const vus = lire('h51-cinema', { vus: {} }).vus || {}; return moments().filter(e => !vus[e.t]).length; } };
})();
