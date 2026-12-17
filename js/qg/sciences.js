// Installations scientifiques : physique quantique, centre de calcul, nanotechnologie, microscopie électronique,
// simulation climatique, robotique médicale, analyse des matériaux, biotechnologie fictive, énergie, observatoire.
(() => {
  const lire = (k, d) => { try { const x = JSON.parse(localStorage.getItem(k) || 'null'); return x == null ? structuredClone(d) : { ...structuredClone(d), ...x }; } catch { return structuredClone(d); } };
  const ecrire = (k, s) => { try { localStorage.setItem(k, JSON.stringify(s)); } catch {} };
  const esc = s => H.esc(String(s ?? ''));
  const C = '#9b7bf0';
  const tete = (id, t, p) => `<div class="room-head"><div><div class="stencil" style="color:${C}">🔬 Installations scientifiques</div><h1>${t}</h1><p>${p}</p></div>${H.banner(id, C)}</div>`;
  const bulle = m => m ? `<div class="rp-bulle rpb-${m[0]}">${m[1]}</div>` : '';
  const jour = (d = Date.now()) => new Date(d).toISOString().slice(0, 10);
  const hash = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const rng = seed => { let a = hash(seed) || 1; return () => { a ^= a << 13; a ^= a >>> 17; a ^= a << 5; return ((a >>> 0) % 1e6) / 1e6; }; };
  const KG = 'h51-sciences-gains';
  const gagner = (cle, n) => { const g = lire(KG, {}); if (g[cle]) return false; g[cle] = n; ecrire(KG, g); H.toast?.(`💶 +${n} € à la boutique`); return true; };
  H.sciences = { gains: () => Object.values(lire(KG, {})).reduce((a, x) => a + x, 0) };
  const log = t => H.journal?.log('science', t), earn = b => H.journal?.earn(b);
  const ordre = (v, K, ETAPES, fini) => {
    const s = lire(K, { fait: [] }), reste = ETAPES.map((_, i) => i).filter(i => !s.fait.includes(i)).sort((a, b) => hash(K + a) - hash(K + b));
    return { html: `<ol class="sc-ordre">${s.fait.map(i => `<li>✔ ${ETAPES[i]}</li>`).join('')}</ol>${reste.length ? `<div class="ins-ch">${reste.map(i => `<button class="btn" data-or="${i}">${ETAPES[i]}</button>`).join('')}</div>` : ''}<button class="btn" data-or-rz>↺ Recommencer</button>`,
      lier: redraw => { H.$$('[data-or]', v).forEach(b => b.onclick = () => { const s2 = lire(K, { fait: [] }), i = +b.dataset.or; if (i !== s2.fait.length) return redraw(['faute', '✘ Pas dans cet ordre : qu\'est-ce qui doit venir avant ?']); s2.fait.push(i); ecrire(K, s2); if (s2.fait.length === ETAPES.length) { fini(); return redraw(['ok', '✔ Bon ordre, bravo.']); } redraw(); }); const rz = H.$('[data-or-rz]', v); if (rz) rz.onclick = () => { ecrire(K, { fait: [] }); redraw(); }; } };
  };
  const pct = x => (x * 100).toFixed(x < .01 ? 2 : 1).replace('.', ',') + ' %';

  /* ======================= 11. PHYSIQUE QUANTIQUE ======================= */
  // état d'un qubit : a|0> + b|1>, a et b complexes [re, im]
  const cm = (x, y) => [x[0] * y[0] - x[1] * y[1], x[0] * y[1] + x[1] * y[0]], ca = (x, y) => [x[0] + y[0], x[1] + y[1]], cs = (k, x) => [k * x[0], k * x[1]], n2 = x => x[0] * x[0] + x[1] * x[1];
  const R = Math.SQRT1_2;
  const PORTES = {
    X: ['Porte X (NON quantique)', ([a, b]) => [b, a]],
    H: ['Porte de Hadamard', ([a, b]) => [cs(R, ca(a, b)), cs(R, ca(a, cs(-1, b)))]],
    Z: ['Porte Z (phase π)', ([a, b]) => [a, cs(-1, b)]],
    S: ['Porte S (phase π/2)', ([a, b]) => [a, cm([0, 1], b)]],
  };
  const DEFIS_Q = [['un', 'Obtenir |1⟩ avec certitude', [[0, 0], [1, 0]]], ['plus', 'Obtenir |+⟩ : 50 % / 50 %, phase +', [[R, 0], [R, 0]]], ['moins', 'Obtenir |−⟩ : 50 % / 50 %, phase −', [[R, 0], [-R, 0]]], ['i', 'Obtenir |+i⟩ : 50 % / 50 %, phase +i', [[R, 0], [0, R]]]];
  const egal = (u, w) => { const f = ca(cm(u[0], [w[0][0], -w[0][1]]), cm(u[1], [w[1][0], -w[1][1]])); return n2(f) > .999; }; // |<w|u>|² ≈ 1 (phase globale ignorée)
  H.view('quantique', {
    title: 'Laboratoire de physique quantique', icon: 'quantique', sub: 'Qubits, portes et cryptographie quantique', zone: 'Installations scientifiques',
    render(v) {
      const K = 'h51-quantique';
      let etat = [[1, 0], [0, 0]], hist = [], mesures = null, bb = null;
      const nouveauBB = () => { const r = Math.random, eve = r() < .5; bb = { eve, rep: null, ph: Array.from({ length: 24 }, () => { const bit = r() < .5 ? 1 : 0, ba = r() < .5 ? '+' : '×', bbo = r() < .5 ? '+' : '×'; let enVol = ba, val = bit; if (eve) { const be = r() < .5 ? '+' : '×'; if (be !== ba) val = r() < .5 ? 1 : 0; enVol = be; } const lu = bbo === enVol ? val : (r() < .5 ? 1 : 0); return { bit, ba, bbo, lu }; }) }; };
      nouveauBB();
      const draw = msg => {
        const s = lire(K, { defis: {}, bb: 0 }), p0 = n2(etat[0]), p1 = n2(etat[1]);
        const th = 2 * Math.acos(Math.min(1, Math.sqrt(p0))), ph = p1 > 1e-9 && p0 > 1e-9 ? Math.atan2(etat[1][1], etat[1][0]) - Math.atan2(etat[0][1], etat[0][0]) : 0;
        const bx = 100 + 80 * Math.sin(th) * Math.cos(ph), by = 100 - 80 * Math.cos(th), bz = 80 * Math.sin(th) * Math.sin(ph);
        const sphere = `<svg viewBox="0 0 200 200" class="sq-bloch"><circle cx="100" cy="100" r="80" fill="none" stroke="#3a4552" stroke-width="2"/><ellipse cx="100" cy="100" rx="80" ry="22" fill="none" stroke="#3a4552" stroke-dasharray="4 4"/><text x="94" y="14" fill="#9aa5b1" font-size="12">|0⟩</text><text x="94" y="196" fill="#9aa5b1" font-size="12">|1⟩</text><text x="184" y="104" fill="#9aa5b1" font-size="11">+</text><text x="8" y="104" fill="#9aa5b1" font-size="11">−</text><line x1="100" y1="100" x2="${bx.toFixed(1)}" y2="${(by + bz * .27).toFixed(1)}" stroke="${C}" stroke-width="4" stroke-linecap="round"/><circle cx="${bx.toFixed(1)}" cy="${(by + bz * .27).toFixed(1)}" r="6" fill="${C}"/></svg>`;
        const amp = z => `${z[0].toFixed(2)}${Math.abs(z[1]) > 1e-9 ? (z[1] >= 0 ? ' + ' : ' − ') + Math.abs(z[1]).toFixed(2) + 'i' : ''}`;
        const garde = bb.ph.filter(x => x.ba === x.bbo), err = garde.filter(x => x.bit !== x.lu).length;
        v.innerHTML = tete('quantique', '⚛️ Laboratoire de physique quantique', 'Un qubit n\'est pas 0 ou 1 : c\'est une superposition des deux, décrite par deux amplitudes. Les portes quantiques font tourner cet état ; la mesure le fait « choisir » au hasard selon les probabilités. Le même principe permet d\'échanger une clé secrète en détectant tout espion.') + bulle(msg) +
          `<div class="grid2"><div class="card"><h3>🧮 Simulateur d'un qubit</h3><div class="row" style="gap:14px;align-items:center;flex-wrap:wrap">${sphere}<div style="flex:1;min-width:200px"><p class="sq-etat">|ψ⟩ = (${amp(etat[0])}) |0⟩ + (${amp(etat[1])}) |1⟩</p>
              ${[['|0⟩', p0], ['|1⟩', p1]].map(([n, p]) => `<div class="sq-barre"><span>${n}</span><div><i style="width:${(p * 100).toFixed(1)}%"></i></div><b>${pct(p)}</b></div>`).join('')}
              <p class="hint">Circuit : |0⟩ ${hist.map(g => `→ <b>${g}</b>`).join(' ') || '(aucune porte)'}</p></div></div>
              <div class="row" style="gap:6px;flex-wrap:wrap">${Object.entries(PORTES).map(([k, [n]]) => `<button class="btn" data-g="${k}" title="${n}">${k}</button>`).join('')}<button class="btn" id="sq-mes">📏 Mesurer 1 000 fois</button><button class="btn" id="sq-rz">↺ |0⟩</button></div>
              ${mesures ? `<p>Sur 1 000 mesures : <b>${mesures[0]}</b> fois 0 et <b>${mesures[1]}</b> fois 1. Chaque mesure détruit la superposition, d'où les 1 000 qubits préparés à l'identique.</p>` : ''}</div>
            <div class="card"><h3>🎯 Défis</h3><p class="hint">Construis le circuit qui donne l'état demandé (la phase globale ne compte pas).</p><ul class="sq-defis">${DEFIS_Q.map(([id, t]) => `<li>${s.defis[id] ? '✅' : '⬜'} ${t}</li>`).join('')}</ul><p class="hint">Astuce : H transforme |0⟩ en |+⟩, Z inverse le signe de |1⟩, S ajoute une phase i.</p></div></div>
          <div class="card"><h3>🔑 Protocole BB84 : distribution quantique de clé</h3><p>Alice envoie 24 photons, chacun polarisé dans une base au hasard (+ ou ×). Bob mesure dans sa propre base au hasard. Ils comparent ensuite publiquement les <b>bases</b> (jamais les bits) et ne gardent que les photons où elles coïncident. Si Ève intercepte, elle doit mesurer et renvoyer les photons : quand elle se trompe de base, elle perturbe l'état et environ 25 % d'erreurs apparaissent dans la clé.</p>
            <div class="sq-bb"><table class="sc-tab"><tr><th>Photon</th>${bb.ph.map((_, i) => `<th>${i + 1}</th>`).join('')}</tr><tr><td>Bit d'Alice</td>${bb.ph.map(x => `<td>${x.bit}</td>`).join('')}</tr><tr><td>Base d'Alice</td>${bb.ph.map(x => `<td>${x.ba}</td>`).join('')}</tr><tr><td>Base de Bob</td>${bb.ph.map(x => `<td>${x.bbo}</td>`).join('')}</tr><tr><td>Lu par Bob</td>${bb.ph.map(x => `<td class="${x.ba === x.bbo ? (x.bit === x.lu ? 'sq-ok' : 'sq-ko') : 'sq-ign'}">${x.lu}</td>`).join('')}</tr></table></div>
            <p>Bits conservés (mêmes bases) : <b>${garde.length}</b> · erreurs constatées : <b>${err}</b> (${garde.length ? pct(err / garde.length) : '—'})</p>
            ${bb.rep == null ? `<div class="row" style="gap:6px;flex-wrap:wrap"><b>Le canal est-il espionné ?</b><button class="btn" data-bb="1">🕵️ Oui, Ève écoute</button><button class="btn" data-bb="0">🔒 Non, la clé est sûre</button></div>` : `<p>${bb.rep === bb.eve ? '✔' : '✘'} ${bb.eve ? 'Ève écoutait bien' : 'Personne n\'écoutait'}. <button class="btn" id="sq-bb2">🔁 Nouvel envoi</button></p>`}
            <p class="hint">Avec seulement une douzaine de bits comparés, le hasard peut tromper : dans la réalité, Alice et Bob sacrifient des centaines de bits pour estimer le taux d'erreur. Réussites : ${s.bb}</p></div>`;
        H.$$('[data-g]', v).forEach(b => b.onclick = () => { etat = PORTES[b.dataset.g][1](etat); hist.push(b.dataset.g); mesures = null; const s2 = lire(K, { defis: {}, bb: 0 }); let m = null; DEFIS_Q.forEach(([id, t, w]) => { if (!s2.defis[id] && egal(etat, w)) { s2.defis[id] = 1; m = ['ok', `✔ Défi réussi : ${t}.`]; log(`Quantique : défi « ${t} »`); gagner('q-' + id, 8); } }); ecrire(K, s2); if (Object.keys(s2.defis).length === DEFIS_Q.length) earn('qubit'); draw(m); });
        H.$('#sq-mes', v).onclick = () => { let u = 0; for (let i = 0; i < 1000; i++) if (Math.random() < n2(etat[0])) u++; mesures = [u, 1000 - u]; draw(); };
        H.$('#sq-rz', v).onclick = () => { etat = [[1, 0], [0, 0]]; hist = []; mesures = null; draw(); };
        H.$$('[data-bb]', v).forEach(b => b.onclick = () => { bb.rep = b.dataset.bb === '1'; if (bb.rep === bb.eve) { const s2 = lire(K, { defis: {}, bb: 0 }); s2.bb++; ecrire(K, s2); if (s2.bb >= 3) earn('bb84'); gagner('bb84-' + jour(), 6); } draw(); });
        const nb = H.$('#sq-bb2', v); if (nb) nb.onclick = () => { nouveauBB(); draw(); };
      };
      draw();
    },
  });

  /* ======================= 12. CENTRE DE CALCUL ======================= */
  const JOBS = [['Météo locale', 7], ['Repliement de protéine fictive', 6], ['Rendu 3D', 6], ['Cassage d\'un hash d\'audit', 5], ['Entraînement d\'Atlas', 4], ['Simulation climat', 4], ['Analyse PCAP massive', 3], ['Compression d\'archives', 3], ['Indexation des sauvegardes', 2]];
  H.view('calcul-scientifique', {
    title: 'Centre de calcul scientifique', icon: 'calcul-scientifique', sub: 'Supercalculateur, parallélisme et ordonnancement', zone: 'Installations scientifiques',
    render(v) {
      const K = 'h51-calcul';
      let choix = null;
      const draw = msg => {
        const s = lire(K, { p: 90, n: 16, place: {} }), p = s.p / 100, sp = n => 1 / ((1 - p) + p / n);
        const noeuds = [0, 1, 2, 3].map(k => JOBS.map((j, i) => [i, ...j]).filter(([i]) => s.place[i] === k)), dur = noeuds.map(l => l.reduce((a, x) => a + x[2], 0)), makespan = Math.max(...dur), places = Object.keys(s.place).length;
        const pts = Array.from({ length: 9 }, (_, i) => 2 ** i).map((n, i) => `${30 + i * 50},${170 - sp(n) / Math.max(sp(256), 1) * 150}`).join(' ');
        v.innerHTML = tete('calcul-scientifique', '🧮 Centre de calcul scientifique', 'Le supercalculateur du hangar : 4 nœuds de 64 cœurs. Ajouter des processeurs n\'accélère que la partie parallélisable d\'un programme (loi d\'Amdahl), et un bon ordonnanceur répartit les tâches pour que tout se termine au plus tôt.') + bulle(msg) +
          `<div class="grid2"><div class="card"><h3>📈 Loi d'Amdahl</h3><label class="sx-l">Partie parallélisable : <b>${s.p} %</b><input type="range" min="0" max="100" value="${s.p}" id="cc-p"></label><label class="sx-l">Nombre de cœurs : <b>${s.n}</b><input type="range" min="0" max="8" value="${Math.log2(s.n)}" id="cc-n"></label>
              <div class="stats"><div class="stat"><b>× ${sp(s.n).toFixed(1).replace('.', ',')}</b><span>accélération avec ${s.n} cœurs</span></div><div class="stat"><b>× ${p < 1 ? (1 / (1 - p)).toFixed(1).replace('.', ',') : '∞'}</b><span>plafond, même avec une infinité de cœurs</span></div></div>
              <svg viewBox="0 0 450 190" class="ins-svg"><rect width="450" height="190" fill="#0d1218"/><polyline points="${pts}" fill="none" stroke="${C}" stroke-width="3"/>${Array.from({ length: 9 }, (_, i) => `<text x="${24 + i * 50}" y="186" fill="#9aa5b1" font-size="10">${2 ** i}</text>`).join('')}<text x="8" y="14" fill="#9aa5b1" font-size="10">accélération</text></svg>
              <p class="hint">Avec 10 % de code séquentiel, on ne dépasse jamais × 10. C'est pourquoi on optimise d'abord la partie séquentielle.</p></div>
            <div class="card"><h3>🗂️ Ordonnancer la file d'attente</h3><p class="hint">Clique sur une tâche puis sur un nœud. Objectif : que tout soit fini le plus tôt possible (durée totale de 10 h).</p>
              <div class="cc-jobs">${JOBS.map(([n, d], i) => s.place[i] == null ? `<button class="btn ${choix === i ? 'primary' : ''}" data-j="${i}">${n} · ${d} h</button>` : '').join('')}</div>
              <div class="cc-noeuds">${noeuds.map((l, k) => `<button class="cc-n card" data-n="${k}"><b>Nœud ${k + 1}</b> · ${dur[k]} h<div class="cc-pile">${l.map(([i, n, d]) => `<span style="flex:${d}" title="${esc(n)}" data-ret="${i}">${d} h</span>`).join('')}</div></button>`).join('')}</div>
              <p>${places === JOBS.length ? `Durée totale : <b>${makespan} h</b> ${makespan === 10 ? '✅ optimal' : '(on peut faire 10 h)'}` : `${JOBS.length - places} tâche(s) à placer`}</p><button class="btn" id="cc-rz">↺ Vider les nœuds</button></div></div>`;
        H.$('#cc-p', v).oninput = e => { const s2 = lire(K, {}); s2.p = +e.target.value; ecrire(K, s2); draw(); };
        H.$('#cc-n', v).oninput = e => { const s2 = lire(K, {}); s2.n = 2 ** +e.target.value; ecrire(K, s2); draw(); };
        H.$$('[data-j]', v).forEach(b => b.onclick = () => { choix = +b.dataset.j; draw(); });
        H.$$('[data-ret]', v).forEach(b => b.onclick = e => { e.stopPropagation(); const s2 = lire(K, { place: {} }); delete s2.place[b.dataset.ret]; ecrire(K, s2); draw(); });
        H.$$('[data-n]', v).forEach(b => b.onclick = () => { if (choix == null) return; const s2 = lire(K, { place: {} }); s2.place[choix] = +b.dataset.n; choix = null; ecrire(K, s2); const d2 = [0, 1, 2, 3].map(k => JOBS.reduce((a, j, i) => a + (s2.place[i] === k ? j[1] : 0), 0)); if (Object.keys(s2.place).length === JOBS.length && Math.max(...d2) === 10) { log('Centre de calcul : ordonnancement optimal'); earn('ordonnanceur'); gagner('ordo', 12); return draw(['ok', '✔ Ordonnancement optimal : 10 h, aucun nœud ne traîne.']); } draw(); });
        H.$('#cc-rz', v).onclick = () => { const s2 = lire(K, {}); s2.place = {}; ecrire(K, s2); choix = null; draw(); };
      };
      draw();
    },
  });

  /* ======================= 13. NANOTECHNOLOGIE ======================= */
  const ECHELLE = [[1.7, 'Un humain', '🧍'], [.01, 'Une puce électronique', '🔲'], [7e-5, 'Un cheveu (épaisseur)', '〰️'], [7e-6, 'Un globule rouge', '🔴'], [1e-6, 'Une bactérie', '🦠'], [1e-7, 'Un virus', '🧫'], [2e-8, 'Un transistor récent (largeur d\'une ailette)', '⚙️'], [2e-9, 'L\'ADN (diamètre)', '🧬'], [1e-10, 'Un atome', '⚛️']];
  const unite = m => m >= 1 ? m.toFixed(1).replace('.', ',') + ' m' : m >= 1e-3 ? +(m * 1e3).toPrecision(2) + ' mm' : m >= 1e-6 ? +(m * 1e6).toPrecision(2) + ' µm' : m >= 1e-9 ? +(m * 1e9).toPrecision(2) + ' nm' : +(m * 1e12).toPrecision(2) + ' pm';
  H.view('nanotech', {
    title: 'Laboratoire de nanotechnologie', icon: 'nanotech', sub: 'L\'infiniment petit et la gravure des puces', zone: 'Installations scientifiques',
    render(v) {
      const K = 'h51-nanotech';
      const motif = (() => { const r = rng('litho' + jour()), g = Array.from({ length: 8 }, () => Array(8).fill(0)); for (let y = 0; y < 8; y++) for (let x = 0; x < 4; x++) { const b = r() < .42 ? 1 : 0; g[y][x] = b; g[y][7 - x] = b; } return g; })();
      const draw = msg => {
        const s = lire(K, { z: 0, grille: null, jour: '' }); if (s.jour !== jour()) { s.grille = Array.from({ length: 8 }, () => Array(8).fill(0)); s.jour = jour(); ecrire(K, s); }
        const z = s.z, m = 10 ** -z, obj = ECHELLE.reduce((b, e) => Math.abs(Math.log10(e[0]) - Math.log10(m)) < Math.abs(Math.log10(b[0]) - Math.log10(m)) ? e : b);
        const diff = s.grille.flat().reduce((a, x, i) => a + (x !== motif.flat()[i] ? 1 : 0), 0);
        const ord = ordre(v, 'h51-nano-ordre', ['Un cheveu (70 µm)', 'Un globule rouge (7 µm)', 'Une bactérie (1 µm)', 'Un virus (100 nm)', 'L\'ADN (2 nm)'], () => { log('Nanotech : échelle de tailles classée'); gagner('echelle', 6); });
        v.innerHTML = tete('nanotech', '🔬 Laboratoire de nanotechnologie', 'Un nanomètre, c\'est un milliardième de mètre. Les transistors des puces actuelles se mesurent en dizaines de nanomètres : on les grave par photolithographie, en projetant le motif d\'un masque sur une galette de silicium.') + bulle(msg) +
          `<div class="card"><h3>🔭 Voyage dans les échelles</h3><input type="range" min="0" max="10" step=".5" value="${z}" id="nt-z" style="width:100%"><div class="nt-echelle"><span class="nt-ob">${obj[2]}</span><div><b>${unite(m)}</b><p>À cette échelle : <b>${obj[1]}</b> (${unite(obj[0])}).</p><p class="hint">Il faut environ ${(obj[0] / 1e-10).toExponential(0).replace('e+', ' × 10^')} atomes alignés pour atteindre cette taille.</p></div></div></div>
          <div class="grid2"><div class="card"><h3>📏 Classe du plus grand au plus petit</h3>${ord.html}</div>
            <div class="card"><h3>💡 Photolithographie</h3><p class="hint">Reproduis le masque du jour sur la galette : chaque case cliquée est « insolée ». ${diff ? `Encore <b>${diff}</b> case(s) différente(s).` : '<b>Motif conforme ✔</b>'}</p>
              <div class="row" style="gap:16px;flex-wrap:wrap;align-items:flex-start"><div><small>Masque</small><div class="nt-g">${motif.flat().map(x => `<i class="${x ? 'on' : ''}"></i>`).join('')}</div></div><div><small>Galette</small><div class="nt-g nt-w">${s.grille.flat().map((x, i) => `<button class="${x ? 'on' : ''}" data-c="${i}" aria-label="case ${i + 1}"></button>`).join('')}</div></div></div></div></div>`;
        ord.lier(draw);
        H.$('#nt-z', v).oninput = e => { const s2 = lire(K, {}); s2.z = +e.target.value; ecrire(K, s2); draw(); };
        H.$$('[data-c]', v).forEach(b => b.onclick = () => { const s2 = lire(K, {}), i = +b.dataset.c; s2.grille[i >> 3][i & 7] ^= 1; ecrire(K, s2); if (s2.grille.flat().every((x, k) => x === motif.flat()[k])) { log('Nanotech : motif gravé sans défaut'); earn('lithographe'); gagner('litho-' + jour(), 8); return draw(['ok', '✔ Puce gravée sans défaut.']); } draw(); });
      };
      draw();
    },
  });

  /* ======================= 14. MICROSCOPIE ÉLECTRONIQUE ======================= */
  const BLOCS = [['cpu', 'Cœurs de calcul', '#56ccf2'], ['cache', 'Mémoire cache', '#6fcf7f'], ['crypto', 'Moteur cryptographique', '#f2c230'], ['io', 'Entrées / sorties', '#bb6bd9']];
  H.view('microscopie', {
    title: 'Salle de microscopie électronique', icon: 'microscopie', sub: 'Inspecter une puce jusqu\'aux transistors', zone: 'Installations scientifiques',
    render(v) {
      const K = 'h51-microscopie', r = rng('mic' + jour()), cible = Math.floor(r() * 48);
      const ref = Array.from({ length: 48 }, (_, i) => ['NAND', 'NOR', 'INV', 'BASCULE'][(i * 7 + (i >> 2)) % 4]);
      const obs = ref.map((x, i) => i === cible ? 'IMPLANT' : x);
      const SYM = { NAND: '⊼', NOR: '⊽', INV: '¬', BASCULE: '◫', IMPLANT: '◫' };
      let niveau = 0, bloc = null;
      const draw = msg => {
        const s = lire(K, { trouve: '', essais: 0, total: 0 }), fini = s.trouve === jour();
        const fil = ['📦 Boîtier', '🟫 Puce (die)', bloc ? '🔲 ' + BLOCS.find(b => b[0] === bloc)[1] : '', ''].filter(Boolean).slice(0, niveau + 1).join(' › ');
        let vue = '';
        if (niveau === 0) vue = `<svg viewBox="0 0 300 200" class="ins-svg"><rect width="300" height="200" fill="#0d1218"/><rect x="80" y="30" width="140" height="140" rx="6" fill="#262c35" stroke="#4a5260"/>${Array.from({ length: 10 }, (_, i) => `<rect x="${86 + i * 13.5}" y="22" width="6" height="8" fill="#c9a24a"/><rect x="${86 + i * 13.5}" y="170" width="6" height="8" fill="#c9a24a"/>`).join('')}<text x="150" y="104" text-anchor="middle" fill="#9aa5b1" font-size="12">H51-SoC · grossissement ×10</text></svg><button class="btn primary" id="mi-in">🔍 Ouvrir le boîtier (attaque chimique)</button>`;
        else if (niveau === 1) vue = `<div class="mi-die">${BLOCS.map(([id, n, c]) => `<button style="--c:${c}" data-b="${id}"><b>${n}</b><small>×5 000</small></button>`).join('')}</div><p class="hint">Les implants matériels se cachent souvent près des clés : commence par le moteur cryptographique.</p>`;
        else if (bloc !== 'crypto') vue = `<p>Bloc <b>${BLOCS.find(b => b[0] === bloc)[1]}</b> : les cellules correspondent au plan de référence. Rien d'anormal ici.</p>`;
        else vue = `<p class="hint">À gauche, le plan de conception (GDS) ; à droite, l'image du microscope à ×200 000. Une cellule a été ajoutée par rapport au plan : clique-la.</p><div class="row" style="gap:16px;flex-wrap:wrap"><div><small>Plan de référence</small><div class="mi-g">${ref.map(x => `<span>${SYM[x]}<small>${x === 'BASCULE' ? 'FF' : x}</small></span>`).join('')}</div></div><div><small>Image observée</small><div class="mi-g mi-obs">${obs.map((x, i) => `<button data-cel="${i}" class="${fini && i === cible ? 'trouve' : ''}">${SYM[x]}<small>${x === 'IMPLANT' ? 'FF+' : x === 'BASCULE' ? 'FF' : x}</small></button>`).join('')}</div></div></div>`;
        v.innerHTML = tete('microscopie', '🔬 Salle de microscopie électronique', 'Un microscope électronique à balayage voit des détails de quelques nanomètres. En sécurité matérielle, on l\'utilise pour vérifier qu\'une puce correspond à son plan : un « cheval de Troie matériel » est un petit circuit ajouté en fonderie, invisible au logiciel.') + bulle(msg) +
          `<div class="stats"><div class="stat"><b>${s.total}</b><span>implants trouvés</span></div><div class="stat"><b>${fini ? '✔' : '…'}</b><span>inspection du jour</span></div></div>
          <div class="card"><div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:6px"><b>${fil}</b>${niveau ? '<button class="btn" id="mi-out">⬆ Dézoomer</button>' : ''}</div>${vue}</div>`;
        const a = H.$('#mi-in', v); if (a) a.onclick = () => { niveau = 1; draw(); };
        const o = H.$('#mi-out', v); if (o) o.onclick = () => { niveau--; if (niveau < 2) bloc = null; draw(); };
        H.$$('[data-b]', v).forEach(b => b.onclick = () => { bloc = b.dataset.b; niveau = 2; draw(); });
        H.$$('[data-cel]', v).forEach(b => b.onclick = () => { if (fini) return; const s2 = lire(K, { trouve: '', essais: 0, total: 0 }); if (+b.dataset.cel !== cible) { s2.essais++; ecrire(K, s2); return draw(['faute', '✘ Cette cellule correspond au plan. Compare case par case.']); } s2.trouve = jour(); s2.total++; ecrire(K, s2); log('Microscopie : implant matériel repéré dans le moteur crypto'); earn('implant'); gagner('implant-' + jour(), 10); draw(['ok', '✔ Implant trouvé : une bascule de trop branchée sur le bus de clé. Elle pourrait fuiter la clé par un canal caché.']); });
      };
      draw();
    },
  });

  /* ======================= 15. SIMULATION CLIMATIQUE ======================= */
  H.view('climat', {
    title: 'Centre de simulation climatique', icon: 'climat', sub: 'Modèle d\'équilibre et empreinte du hangar', zone: 'Installations scientifiques',
    render(v) {
      const K = 'h51-climat';
      const draw = msg => {
        const s = lire(K, { co2: 420, lam: .8, kw: 400, pue: 1.6, fe: 50 }), F = 5.35 * Math.log(s.co2 / 280), dT = s.lam * F;
        const mwh = s.kw * s.pue * 8760 / 1000, t = mwh * s.fe / 1000;
        const pts = Array.from({ length: 37 }, (_, i) => { const c = 280 + i * 20; return `${20 + i * 11},${170 - s.lam * 5.35 * Math.log(c / 280) * 30}`; }).join(' ');
        v.innerHTML = tete('climat', '🌍 Centre de simulation climatique', 'Un modèle très simplifié du bilan d\'énergie de la Terre : plus il y a de CO₂, plus l\'atmosphère retient de chaleur (forçage radiatif). La « sensibilité climatique » dit de combien la température monte pour un forçage donné. Les vrais modèles couplent océans, glaces, nuages et végétation.') + bulle(msg) +
          `<div class="grid2"><div class="card"><h3>🌡️ Modèle d'équilibre</h3><label class="sx-l">CO₂ atmosphérique : <b>${s.co2} ppm</b> (280 avant l'ère industrielle)<input type="range" min="280" max="1000" step="10" value="${s.co2}" data-k="co2"></label><label class="sx-l">Sensibilité λ : <b>${s.lam.toFixed(2).replace('.', ',')} °C par W/m²</b><input type="range" min="0.5" max="1.2" step="0.05" value="${s.lam}" data-k="lam"></label>
              <div class="stats"><div class="stat"><b>${F.toFixed(2).replace('.', ',')} W/m²</b><span>forçage radiatif (5,35 × ln(C / 280))</span></div><div class="stat"><b style="color:${dT > 2 ? '#eb5757' : dT > 1.5 ? '#f2994a' : '#6fcf7f'}">+${dT.toFixed(1).replace('.', ',')} °C</b><span>réchauffement à l'équilibre</span></div></div>
              <svg viewBox="0 0 440 180" class="ins-svg"><rect width="440" height="180" fill="#0d1218"/>${[1, 2, 3, 4].map(d => `<line x1="20" x2="420" y1="${170 - d * 30}" y2="${170 - d * 30}" stroke="#222b36"/><text x="2" y="${174 - d * 30}" fill="#9aa5b1" font-size="9">+${d}</text>`).join('')}<polyline points="${pts}" fill="none" stroke="${C}" stroke-width="3"/><circle cx="${20 + (s.co2 - 280) / 20 * 11}" cy="${170 - dT * 30}" r="6" fill="#f2c230"/><text x="300" y="176" fill="#9aa5b1" font-size="9">CO₂ (ppm) →</text></svg>
              <p class="hint">Avec λ = 0,8, doubler le CO₂ (560 ppm) donne environ +3 °C : c'est l'ordre de grandeur des estimations scientifiques. Le réchauffement réel arrive avec retard, car l'océan absorbe longtemps la chaleur.</p></div>
            <div class="card"><h3>🖥️ Empreinte carbone du data center</h3><label class="sx-l">Puissance informatique : <b>${s.kw} kW</b><input type="range" min="50" max="800" step="10" value="${s.kw}" data-k="kw"></label><label class="sx-l">PUE (énergie totale / énergie informatique) : <b>${s.pue.toFixed(2).replace('.', ',')}</b><input type="range" min="1.05" max="2.2" step="0.05" value="${s.pue}" data-k="pue"></label>
              <label class="sx-l">Électricité utilisée<select data-k="fe">${[[50, 'Réseau français (environ 50 g CO₂/kWh)'], [450, 'Moyenne mondiale (environ 450 g CO₂/kWh)'], [800, 'Centrale au charbon (environ 800 g CO₂/kWh)']].map(([x, n]) => `<option value="${x}" ${s.fe === x ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
              <div class="stats"><div class="stat"><b>${Math.round(mwh).toLocaleString('fr-FR')} MWh</b><span>par an</span></div><div class="stat"><b>${Math.round(t).toLocaleString('fr-FR')} t CO₂</b><span>par an (ordre de grandeur)</span></div></div>
              <p class="hint">Un PUE de 1,6 veut dire que pour 1 kW de serveurs, 0,6 kW part dans le refroidissement et les pertes. Défi : passe sous 1,25 (free cooling, confinement des allées chaudes).</p></div></div>`;
        H.$$('[data-k]', v).forEach(c => c.oninput = c.onchange = () => { const s2 = lire(K, {}), k = c.dataset.k; s2[k] = +c.value; ecrire(K, s2); if (k === 'pue' && s2.pue <= 1.25 && gagner('pue', 6)) { log('Climat : PUE du data center sous 1,25'); earn('pue'); return draw(['ok', '✔ PUE sous 1,25 : refroidissement efficace.']); } draw(); });
      };
      draw();
    },
  });

  /* ======================= 16. ROBOTIQUE MÉDICALE ======================= */
  const CLE_BRAS = 'h51-bras';
  const signe = (seq, cmd) => (hash(CLE_BRAS + '|' + seq + '|' + cmd) >>> 0).toString(16).padStart(8, '0').slice(0, 6);
  H.view('robotique-medicale', {
    title: 'Laboratoire de robotique médicale', icon: 'robotique-medicale', sub: 'Bras de précision télé-opéré et sécurité des commandes', zone: 'Installations scientifiques',
    render(v) {
      const K = 'h51-robmed';
      let trace = [], cur = null, fileCmd = null;
      const genCmd = () => { const base = 41 + Math.floor(Math.random() * 50), mk = (k, cmd, ok, pq, sig) => ({ seq: base + k, cmd, sig: sig ?? signe(base + k, cmd), ok, pq, rep: null });
        return [mk(0, 'ROT épaule +3°', true, ''), mk(1, 'AVANCE 2 mm', true, ''), mk(2, 'AVANCE 25 mm', false, 'Mouvement hors des limites de sécurité (max 5 mm par commande), même si la signature est valide.'), mk(3, 'PINCE 40 %', true, ''), mk(1, 'AVANCE 2 mm', false, 'Rejeu : ce numéro de séquence a déjà été exécuté.'),
          mk(4, 'ROT poignet −5°', true, ''), mk(5, 'RECUL 1 mm', true, ''), mk(6, 'PINCE 100 %', false, 'Signature invalide : la commande n\'a pas été émise par la console.', 'a1b2c3'), mk(7, 'ROT coude +2°', true, ''), mk(8, 'ROT épaule +1°', false, 'Commande non signée.', '')]; };
      fileCmd = genCmd();
      const draw = msg => {
        const s = lire(K, { lat: 120, best: null, canal: 0 });
        const chemin = Array.from({ length: 41 }, (_, i) => [20 + i * 10, 100 + 50 * Math.sin(i / 40 * Math.PI * 2)]);
        const ecart = trace.length > 10 ? trace.reduce((a, [x, y]) => { const i = Math.max(0, Math.min(40, Math.round((x - 20) / 10))); return a + Math.abs(y - chemin[i][1]); }, 0) / trace.length : null;
        v.innerHTML = tete('robotique-medicale', '🦾 Laboratoire de robotique médicale', 'Un bras robotisé de précision piloté à distance depuis une console. Deux enjeux : la latence (le bras réagit avec retard) et l\'intégrité des commandes, car un attaquant qui injecte un ordre sur le réseau pourrait déplacer le bras. Chaque commande est donc signée et numérotée.') + bulle(msg) +
          `<div class="grid2"><div class="card"><h3>🎮 Suivre la trajectoire</h3><label class="sx-l">Latence du réseau : <b>${s.lat} ms</b><input type="range" min="0" max="400" step="20" value="${s.lat}" id="rm-lat"></label><p class="hint">Glisse le pointeur sur la zone : le bras (point violet) suit ta main avec la latence choisie. Reste sur la courbe pointillée de gauche à droite.</p>
              <svg viewBox="0 0 440 200" class="ins-svg rm-zone" id="rm-z"><rect width="440" height="200" fill="#0d1218"/><polyline points="${chemin.map(p => p.join(',')).join(' ')}" fill="none" stroke="#56ccf2" stroke-width="10" stroke-opacity=".25"/><polyline points="${chemin.map(p => p.join(',')).join(' ')}" fill="none" stroke="#56ccf2" stroke-dasharray="4 4"/><polyline id="rm-tr" points="${trace.map(p => p.join(',')).join(' ')}" fill="none" stroke="${C}" stroke-width="2"/><circle id="rm-bras" cx="${cur ? cur[0] : 20}" cy="${cur ? cur[1] : 100}" r="7" fill="${C}"/></svg>
              <p>${ecart != null ? `Écart moyen : <b>${ecart.toFixed(1).replace('.', ',')} px</b>${ecart < 8 ? ' ✅ précision suffisante' : ''}` : 'Parcours la courbe pour mesurer l\'écart.'}${s.best != null ? ` · record : ${s.best.toFixed(1).replace('.', ',')} px` : ''}</p><button class="btn" id="rm-rz">↺ Effacer</button></div>
            <div class="card"><h3>🛡️ Filtrer les commandes reçues</h3><p class="hint">Le contrôleur du bras ne doit exécuter que des commandes signées par la console, dans l'ordre, et dans les limites de sécurité. Signature attendue = HMAC(clé, séquence | commande) ; ici la vérification est faite pour toi dans la colonne « sig. valide ».</p>
              <table class="sc-tab"><tr><th>N°</th><th>Commande</th><th>Sig. valide</th><th></th></tr>${fileCmd.map((c, i) => `<tr><td>${c.seq}</td><td>${esc(c.cmd)}</td><td>${c.sig && c.sig === signe(c.seq, c.cmd) ? '✔' : '✘'}</td><td>${c.rep == null ? `<button class="btn" data-ex="${i}">▶ Exécuter</button> <button class="btn" data-rj="${i}">⛔ Rejeter</button>` : (c.rep === c.ok ? '✔ ' : '✘ ') + (c.rep ? 'exécutée' : 'rejetée') + (c.rep !== c.ok || !c.ok ? `<br><small class="hint">${c.ok ? 'Commande légitime.' : c.pq}</small>` : '')}</td></tr>`).join('')}</table>
              ${fileCmd.every(c => c.rep != null) ? '<button class="btn" id="rm-new">🔁 Nouvelle série</button>' : ''}<p class="hint">Séries parfaites : ${s.canal}</p></div></div>`;
        H.$('#rm-lat', v).oninput = e => { const s2 = lire(K, {}); s2.lat = +e.target.value; ecrire(K, s2); trace = []; cur = null; draw(); };
        H.$('#rm-rz', v).onclick = () => { trace = []; cur = null; draw(); };
        const z = H.$('#rm-z', v), tr = H.$('#rm-tr', v), br = H.$('#rm-bras', v);
        z.onpointermove = e => { const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(z.getScreenCTM().inverse()), x = pt.x, y = pt.y, lat = lire(K, { lat: 120 }).lat;
          setTimeout(() => { cur = [x, y]; trace.push([Math.round(x), Math.round(y)]); if (trace.length > 400) trace.shift(); br.setAttribute('cx', x); br.setAttribute('cy', y); tr.setAttribute('points', trace.map(p => p.join(',')).join(' ')); }, lat); };
        z.onpointerleave = () => setTimeout(() => { if (trace.length > 30 && trace[trace.length - 1][0] > 380) { const ec = trace.reduce((a, [x, y]) => { const i = Math.max(0, Math.min(40, Math.round((x - 20) / 10))); return a + Math.abs(y - chemin[i][1]); }, 0) / trace.length, s2 = lire(K, { lat: 120, best: null }); if (s2.best == null || ec < s2.best) { s2.best = ec; ecrire(K, s2); } if (ec < 8 && s2.lat >= 100) { earn('bras-precis'); gagner('bras', 8); log('Robotique médicale : trajectoire suivie malgré la latence'); } } draw(); }, lire(K, { lat: 120 }).lat + 30);
        const rep = (i, x) => { fileCmd[i].rep = x; if (fileCmd.every(c => c.rep != null)) { const parfait = fileCmd.every(c => c.rep === c.ok); if (parfait) { const s2 = lire(K, {}); s2.canal = (s2.canal || 0) + 1; ecrire(K, s2); earn('canal-signe'); gagner('canal-' + jour(), 10); log('Robotique médicale : commandes malveillantes toutes rejetées'); return draw(['ok', '✔ Toutes les commandes légitimes exécutées, toutes les fausses rejetées.']); } return draw(['faute', '✘ Au moins une erreur : relis les explications sous chaque ligne.']); } draw(); };
        H.$$('[data-ex]', v).forEach(b => b.onclick = () => rep(+b.dataset.ex, true));
        H.$$('[data-rj]', v).forEach(b => b.onclick = () => rep(+b.dataset.rj, false));
        const nw = H.$('#rm-new', v); if (nw) nw.onclick = () => { fileCmd = genCmd(); draw(); };
      };
      draw();
    },
  });

  /* ======================= 17. ANALYSE DES MATÉRIAUX ======================= */
  const MATX = [['cuivre', 'Cuivre', 8.96, 'conducteur', 1085, false, 'Pistes de circuits, câbles'], ['alu', 'Aluminium', 2.70, 'conducteur', 660, false, 'Dissipateurs, boîtiers'], ['fer', 'Acier (fer)', 7.87, 'conducteur', 1500, true, 'Châssis, vis'], ['or', 'Or', 19.3, 'conducteur', 1064, false, 'Contacts de connecteurs'], ['si', 'Silicium', 2.33, 'semi-conducteur', 1414, false, 'Puces électroniques'], ['etain', 'Étain (soudure)', 7.3, 'conducteur', 232, false, 'Soudures'], ['verre', 'Verre', 2.5, 'isolant', 1400, false, 'Écrans, fibres optiques'], ['fr4', 'Époxy FR-4', 1.85, 'isolant', 300, false, 'Plaques de circuits imprimés']];
  H.view('materiaux', {
    title: 'Salle d\'analyse des matériaux', icon: 'materiaux', sub: 'Identifier des échantillons par leurs propriétés', zone: 'Installations scientifiques',
    render(v) {
      const K = 'h51-materiaux';
      const ech = (() => { const r = rng('mat' + jour()); return [...MATX].sort(() => r() - .5).slice(0, 6).map((m, i) => ({ n: 'É-' + (i + 1), m, d: +(m[2] * (1 + (r() - .5) * .02)).toFixed(2) })); })();
      const draw = msg => {
        const s = lire(K, { jour: '', mes: {}, rep: {}, total: 0 }); if (s.jour !== jour()) { s.jour = jour(); s.mes = {}; s.rep = {}; ecrire(K, s); }
        const ok = ech.filter(e => s.rep[e.n] === e.m[0]).length, mat = lire('h51-reco', { mat: {} }).mat || {};
        v.innerHTML = tete('materiaux', '🧱 Salle d\'analyse des matériaux', 'Six échantillons prélevés sur du matériel récupéré. Mesure leurs propriétés (masse volumique, conduction électrique, point de fusion, magnétisme) puis compare avec le tableau de référence pour les identifier.') + bulle(msg) +
          `<div class="stats"><div class="stat"><b>${ok} / 6</b><span>identifiés aujourd'hui</span></div><div class="stat"><b>${s.total}</b><span>échantillons identifiés en tout</span></div><div class="stat"><b>${Object.values(mat).reduce((a, x) => a + x, 0)}</b><span>matériaux en stock à l'atelier</span></div></div>
          <div class="card"><h3>🧪 Échantillons</h3><div class="ma-grille">${ech.map(e => { const M = s.mes[e.n] || {}, r = s.rep[e.n]; return `<div class="card ma-e ${r ? (r === e.m[0] ? 'bon' : 'faux') : ''}"><b>${e.n}</b>
              <div class="ma-m">${[['d', '⚖️ Masse volumique', `${String(e.d).replace('.', ',')} g/cm³`], ['c', '🔌 Conduction', e.m[3]], ['f', '🔥 Fusion', e.m[4] >= 1400 ? '≥ 1 400 °C' : e.m[0] === 'fr4' ? 'se décompose vers 300 °C' : `${e.m[4]} °C`], ['a', '🧲 Aimant', e.m[5] ? 'attiré' : 'pas attiré']].map(([k, n, val]) => M[k] ? `<span>${n} : <b>${val}</b></span>` : `<button class="btn" data-me="${e.n}|${k}">${n}</button>`).join('')}</div>
              <select data-id="${e.n}" ${r === e.m[0] ? 'disabled' : ''}><option value="">— identifier —</option>${MATX.map(m => `<option value="${m[0]}" ${r === m[0] ? 'selected' : ''}>${m[1]}</option>`).join('')}</select>${r && r !== e.m[0] ? '<small class="hint">Ça ne colle pas : refais le tour des propriétés.</small>' : r ? `<small class="hint">✔ ${e.m[6]}</small>` : ''}</div>`; }).join('')}</div></div>
          <div class="card"><h3>📖 Tableau de référence</h3><table class="sc-tab"><tr><th>Matériau</th><th>g/cm³</th><th>Conduction</th><th>Fusion</th><th>Magnétique</th></tr>${MATX.map(m => `<tr><td>${m[1]}</td><td>${String(m[2]).replace('.', ',')}</td><td>${m[3]}</td><td>${m[0] === 'fr4' ? '≈ 300 °C (décomp.)' : m[4] + ' °C'}</td><td>${m[5] ? 'oui' : 'non'}</td></tr>`).join('')}</table></div>`;
        H.$$('[data-me]', v).forEach(b => b.onclick = () => { const [n, k] = b.dataset.me.split('|'), s2 = lire(K, { mes: {} }); (s2.mes[n] = s2.mes[n] || {})[k] = 1; ecrire(K, s2); draw(); });
        H.$$('[data-id]', v).forEach(c => c.onchange = () => { const s2 = lire(K, { rep: {}, total: 0 }), e = ech.find(x => x.n === c.dataset.id); s2.rep[e.n] = c.value; if (c.value === e.m[0]) { s2.total++; gagner('mat-' + jour() + e.n, 2); } ecrire(K, s2); if (ech.every(x => s2.rep[x.n] === x.m[0])) { log('Matériaux : six échantillons identifiés'); earn('metallurgiste'); return draw(['ok', '✔ Les six échantillons sont identifiés.']); } draw(); });
      };
      draw();
    },
  });

  /* ======================= 18. BIOTECHNOLOGIE FICTIVE ======================= */
  const B2 = { '00': 'A', '01': 'C', '10': 'G', '11': 'T' }, B2i = { A: '00', C: '01', G: '10', T: '11' };
  const versADN = t => [...new TextEncoder().encode(t)].map(o => o.toString(2).padStart(8, '0').match(/../g).map(p => B2[p]).join('')).join('');
  const depuisADN = a => { const b = [...a.replace(/[^ACGT]/g, '')].map(x => B2i[x]).join(''), o = (b.match(/.{8}/g) || []).map(x => parseInt(x, 2)); try { return new TextDecoder('utf-8', { fatal: false }).decode(new Uint8Array(o)); } catch { return ''; } };
  const COMP = { A: 'T', T: 'A', G: 'C', C: 'G' };
  const MSG = ['ATLAS', 'HANGAR', 'QUBIT', 'SILICIUM', 'LUMIERE', 'PIXEL'];
  H.view('biotech', {
    title: 'Laboratoire de biotechnologie fictive', icon: 'biotech', sub: 'Bio-informatique et stockage de données dans l\'ADN', zone: 'Installations scientifiques',
    render(v) {
      const K = 'h51-biotech', r = rng('adn' + jour()), seq = Array.from({ length: 60 }, () => 'ACGT'[Math.floor(r() * 4)]).join('').replace(/^(.{22})....../, '$1GAATTC'), secret = MSG[hash(jour()) % MSG.length];
      let txt = 'H51';
      const draw = msg => {
        const s = lire(K, { motif: '', dec: '', total: 0 }), gc = [...seq].filter(x => x === 'G' || x === 'C').length / seq.length, comp = [...seq].reverse().map(x => COMP[x]).join(''), pos = seq.indexOf('GAATTC');
        v.innerHTML = tete('biotech', '🧬 Laboratoire de biotechnologie fictive', 'Le génome de la <b>Lumiflore</b>, une plante imaginaire du hangar. La bio-informatique traite l\'ADN comme du texte à 4 lettres (A, C, G, T). Et comme 4 lettres = 2 bits, on peut aussi s\'en servir pour stocker des données : 1 gramme d\'ADN pourrait en théorie contenir des centaines de pétaoctets.') + bulle(msg) +
          `<div class="grid2"><div class="card"><h3>🔤 Séquence du jour</h3><p class="bt-seq">${seq.match(/.{10}/g).map((b, i) => `<span>${b.replace(/./g, x => `<i class="b${x}">${x}</i>`)}</span>`).join(' ')}</p>
              <div class="stats"><div class="stat"><b>${pct(gc)}</b><span>taux de GC</span></div><div class="stat"><b>${seq.length}</b><span>paires de bases</span></div></div>
              <h4>Brin complémentaire inversé</h4><p class="bt-seq">${comp.match(/.{10}/g).join(' ')}</p><p class="hint">A s'apparie avec T et G avec C ; l'autre brin se lit dans le sens inverse.</p>
              <h4>Trouver un site de coupure</h4><p>L'enzyme de restriction EcoRI coupe l'ADN au motif <code>GAATTC</code>. À quelle position (en comptant depuis 1) commence-t-il ?</p><div class="row" style="gap:6px"><input id="bt-pos" type="number" min="1" max="60" style="width:90px"><button class="btn" id="bt-pg">Vérifier</button>${s.motif === jour() ? ' ✅' : ''}</div></div>
            <div class="card"><h3>💾 Stocker des données dans l'ADN</h3><p class="hint">Chaque octet devient 4 bases : 00 → A, 01 → C, 10 → G, 11 → T.</p><input id="bt-txt" value="${esc(txt)}" maxlength="30" style="width:100%"><p class="bt-seq">${versADN(txt).match(/.{1,4}/g)?.join(' ') || ''}</p><p class="hint">${new TextEncoder().encode(txt).length} octet(s) → ${versADN(txt).length} bases</p>
              <h4>🧩 Message d'Atlas</h4><p>Atlas a codé un mot dans ce brin d'ADN. Décode-le (avec le tableau ci-dessus ou en le collant dans le décodeur) :</p><p class="bt-seq"><b>${versADN(secret).match(/.{4}/g).join(' ')}</b></p>
              <label class="sx-l">Décodeur ADN → texte<input id="bt-dec" placeholder="colle des bases ACGT ici"></label><p id="bt-out" class="hint"></p>
              <div class="row" style="gap:6px"><input id="bt-rep" placeholder="Le mot caché"><button class="btn primary" id="bt-go">Valider</button>${s.dec === jour() ? ' ✅' : ''}</div></div></div>`;
        H.$('#bt-txt', v).oninput = e => { txt = e.target.value; const p = e.target.selectionStart; draw(); const n = H.$('#bt-txt', v); n.focus(); n.setSelectionRange(p, p); };
        H.$('#bt-dec', v).oninput = e => { H.$('#bt-out', v).textContent = '→ ' + depuisADN(e.target.value.toUpperCase()); };
        H.$('#bt-pg', v).onclick = () => { if (+H.$('#bt-pos', v).value !== pos + 1) return draw(['faute', '✘ Ce n\'est pas là. Compte par blocs de 10 bases.']); const s2 = lire(K, {}); s2.motif = jour(); ecrire(K, s2); gagner('ecori-' + jour(), 5); log('Biotech : site EcoRI localisé'); draw(['ok', `✔ Le site GAATTC commence en position ${pos + 1}.`]); };
        H.$('#bt-go', v).onclick = () => { if (H.$('#bt-rep', v).value.trim().toUpperCase() !== secret) return draw(['faute', '✘ Ce n\'est pas le bon mot. Chaque groupe de 4 bases donne une lettre.']); const s2 = lire(K, {}); if (s2.dec !== jour()) { s2.dec = jour(); s2.total = (s2.total || 0) + 1; ecrire(K, s2); gagner('adn-' + jour(), 8); earn('adn'); log(`Biotech : message ADN décodé (${secret})`); } draw(['ok', `✔ Le mot était ${secret}.`]); };
      };
      draw();
    },
  });

  /* ======================= 19. EXPÉRIMENTATION ÉNERGÉTIQUE ======================= */
  const PRIX = { pv: 900, eol: 1400, bat: 350 }, BUDGET = 400000;
  H.view('energie-labo', {
    title: 'Centre d\'expérimentation énergétique', icon: 'energie-labo', sub: 'Micro-réseau solaire, éolien et batteries', zone: 'Installations scientifiques',
    render(v) {
      const K = 'h51-energie-labo';
      const draw = msg => {
        const s = lire(K, { pv: 100, eol: 50, bat: 200 }), met = H.exterior?.meteo?.() || 'degage', fs = { degage: 1, nuageux: .55, pluie: .3, brouillard: .35, neige: .25, orage: .2 }[met] ?? .8, r = rng('vent' + jour());
        const vent = Array.from({ length: 24 }, (_, h) => Math.max(0, Math.min(1, .35 + .3 * Math.sin(h / 4 + r() * 6) + (r() - .5) * .3)));
        let soc = s.bat / 2, imp = 0, auto = 0, cons = 0; const H24 = [];
        for (let h = 0; h < 24; h++) { const load = 110 + 70 * Math.max(0, Math.sin((h - 6) / 16 * Math.PI)), pv = s.pv * fs * Math.max(0, Math.sin((h - 7) / 12 * Math.PI)) * .85, eo = s.eol * vent[h]; let prod = pv + eo, d = prod - load;
          if (d > 0) { soc = Math.min(s.bat, soc + d * .92); auto += load; } else { const pris = Math.min(soc, -d); soc -= pris; auto += prod + pris; imp += -d - pris; } cons += load; H24.push([load, pv, eo, soc]); }
        const cout = s.pv * PRIX.pv + s.eol * PRIX.eol + s.bat * PRIX.bat, taux = auto / cons, mx = 400;
        const ligne = (k, f) => H24.map((x, h) => `${20 + h * 17},${190 - x[k] * f}`).join(' ');
        v.innerHTML = tete('energie-labo', '🔋 Centre d\'expérimentation énergétique', 'Un banc d\'essai pour le futur micro-réseau d\'une aile du hangar : des panneaux solaires, des éoliennes et des batteries doivent couvrir le plus possible de la consommation sur 24 heures, avec un budget limité. La production solaire dépend de la météo du jour.') + bulle(msg) +
          `<div class="stats"><div class="stat"><b style="color:${taux >= .6 ? '#6fcf7f' : '#f2994a'}">${pct(taux)}</b><span>autonomie sur 24 h</span></div><div class="stat"><b>${Math.round(imp).toLocaleString('fr-FR')} kWh</b><span>achetés au réseau</span></div><div class="stat"><b style="color:${cout > BUDGET ? '#eb5757' : 'inherit'}">${Math.round(cout / 1000).toLocaleString('fr-FR')} k€</b><span>investissement (budget ${BUDGET / 1000} k€)</span></div><div class="stat"><b>${{ degage: '☀️', nuageux: '⛅', pluie: '🌧️', brouillard: '🌫️', neige: '🌨️', orage: '⛈️' }[met] || '☁️'} ${Math.round(fs * 100)} %</b><span>ensoleillement du jour</span></div></div>
          <div class="grid2"><div class="card"><h3>🎛️ Dimensionnement</h3>${[['pv', '☀️ Panneaux solaires', 'kWc', 0, 400, 10], ['eol', '🌬️ Éoliennes', 'kW', 0, 300, 10], ['bat', '🔋 Batteries', 'kWh', 0, 1500, 50]].map(([k, n, u, a, b, st]) => `<label class="sx-l">${n} : <b>${s[k]} ${u}</b> <small class="hint">(${PRIX[k]} €/${u})</small><input type="range" min="${a}" max="${b}" step="${st}" value="${s[k]}" data-k="${k}"></label>`).join('')}<p class="hint">Défi : au moins 60 % d'autonomie sans dépasser le budget. Le solaire ne produit que le jour : sans batterie, la nuit est couverte par le réseau.</p></div>
            <div class="card"><h3>📊 Les 24 heures</h3><svg viewBox="0 0 430 200" class="ins-svg"><rect width="430" height="200" fill="#0d1218"/><polyline points="${ligne(0, 190 / mx)}" fill="none" stroke="#e6edf3" stroke-width="2"/><polyline points="${ligne(1, 190 / mx)}" fill="none" stroke="#f2c230" stroke-width="2"/><polyline points="${ligne(2, 190 / mx)}" fill="none" stroke="#56ccf2" stroke-width="2"/><polyline points="${H24.map((x, h) => `${20 + h * 17},${190 - (s.bat ? x[3] / s.bat * 120 : 0)}`).join(' ')}" fill="none" stroke="#6fcf7f" stroke-dasharray="4 3" stroke-width="2"/>${[0, 6, 12, 18, 23].map(h => `<text x="${16 + h * 17}" y="198" fill="#9aa5b1" font-size="9">${h} h</text>`).join('')}</svg>
              <p class="hint"><b style="color:#e6edf3">━</b> consommation · <b style="color:#f2c230">━</b> solaire · <b style="color:#56ccf2">━</b> éolien · <b style="color:#6fcf7f">┅</b> charge batterie</p></div></div>`;
        H.$$('[data-k]', v).forEach(c => c.onchange = c.oninput = () => { const s2 = lire(K, {}); s2[c.dataset.k] = +c.value; ecrire(K, s2); draw(); });
        if (taux >= .6 && cout <= BUDGET && gagner('microreseau', 12)) { log('Énergie : micro-réseau à 60 % d\'autonomie dans le budget'); earn('micro-reseau'); setTimeout(() => draw(['ok', '✔ Plus de 60 % d\'autonomie dans le budget.']), 0); }
      };
      draw();
    },
  });

  /* ======================= 20. OBSERVATOIRE ASTRONOMIQUE ======================= */
  const CONST = [
    ['grande-ourse', 'Grande Ourse', [[20, 60], [60, 55], [95, 70], [125, 85], [135, 125], [185, 130], [190, 90]], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]], 'La « casserole » : prolonge 5 fois le bord de la casserole pour trouver l\'étoile Polaire.'],
    ['cassiopee', 'Cassiopée', [[20, 70], [60, 120], [100, 85], [140, 130], [185, 80]], [[0, 1], [1, 2], [2, 3], [3, 4]], 'Le « W », de l\'autre côté de la Polaire par rapport à la Grande Ourse.'],
    ['orion', 'Orion', [[60, 30], [140, 40], [85, 100], [100, 96], [115, 92], [55, 165], [150, 160]], [[0, 2], [1, 4], [2, 3], [3, 4], [2, 5], [4, 6]], 'Le chasseur de l\'hiver : trois étoiles alignées forment son baudrier, Bételgeuse rouge en haut à gauche.'],
    ['cygne', 'Cygne', [[100, 20], [100, 70], [100, 120], [100, 175], [40, 80], [160, 60]], [[0, 1], [1, 2], [2, 3], [4, 1], [1, 5]], 'La « croix du Nord », dans la Voie lactée de l\'été, avec la brillante Deneb à la queue.'],
  ];
  const lune = (d = new Date()) => { const p = ((d.getTime() - Date.UTC(2000, 0, 6, 18, 14)) / 864e5 / 29.530588) % 1; return p < 0 ? p + 1 : p; };
  H.view('observatoire', {
    title: 'Observatoire astronomique', icon: 'observatoire', sub: 'Phase de la Lune, conditions et constellations', zone: 'Installations scientifiques',
    render(v) {
      const K = 'h51-observatoire';
      let q = Math.floor(Math.random() * CONST.length), opts = null;
      const melange = () => { opts = [...CONST].sort(() => Math.random() - .5).map(c => c[0]); };
      melange();
      const draw = msg => {
        const s = lire(K, { vus: {}, serie: 0 }), p = lune(), illum = (1 - Math.cos(p * 2 * Math.PI)) / 2, nom = p < .03 || p > .97 ? 'Nouvelle lune' : p < .22 ? 'Premier croissant' : p < .28 ? 'Premier quartier' : p < .47 ? 'Lune gibbeuse croissante' : p < .53 ? 'Pleine lune' : p < .72 ? 'Lune gibbeuse décroissante' : p < .78 ? 'Dernier quartier' : 'Dernier croissant';
        const met = H.exterior?.meteo?.() || 'degage', ph = H.exterior?.phase?.() || 'nuit', qual = met === 'degage' ? (illum > .7 ? 'Ciel clair mais Lune très lumineuse : parfait pour la Lune, moins pour les galaxies.' : 'Excellentes conditions : ciel dégagé et Lune discrète.') : met === 'nuageux' ? 'Trouées nuageuses : observation possible par moments.' : 'Observation impossible ce soir : coupole fermée.';
        const ombre = p <= .5 ? `M100 30 A70 70 0 0 0 100 170 A${Math.abs(Math.cos(p * 2 * Math.PI)) * 70} 70 0 0 ${p < .25 ? 0 : 1} 100 30` : `M100 30 A70 70 0 0 1 100 170 A${Math.abs(Math.cos(p * 2 * Math.PI)) * 70} 70 0 0 ${p < .75 ? 0 : 1} 100 30`;
        const c = CONST[q];
        v.innerHTML = tete('observatoire', '🔭 Observatoire astronomique', 'La coupole du hangar, à côté du télescope du toit. La phase de la Lune est calculée à partir de la date du jour (cycle de 29,53 jours) et les conditions d\'observation suivent la météo du hangar.') + bulle(msg) +
          `<div class="grid2"><div class="card"><h3>🌙 La Lune aujourd'hui</h3><div class="row" style="gap:16px;align-items:center;flex-wrap:wrap"><svg viewBox="0 0 200 200" width="150" height="150"><circle cx="100" cy="100" r="70" fill="#e8e3d6"/><path d="${ombre}" fill="#151b24"/></svg><div><b>${nom}</b><p>Éclairée à ${Math.round(illum * 100)} % · ${Math.round(p * 29.53)}ᵉ jour du cycle</p><p class="hint">Prochaine pleine lune dans ${Math.round(((.5 - p + 1) % 1) * 29.53)} jours.</p></div></div>
              <h4>Conditions ce soir</h4><p>${qual}</p><p class="hint">Moment actuel : ${({ nuit: 'nuit', aube: 'aube', jour: 'jour', crepuscule: 'crépuscule' })[ph] || ph}. ${ph === 'jour' ? 'De jour, la coupole sert à observer le Soleil avec un filtre spécial, jamais à l\'œil nu.' : ''}</p><div class="row" style="gap:6px"><button class="btn" data-go="toit">🔭 Télescope du toit</button><button class="btn" data-go="satellite">🛰️ Station satellite</button></div></div>
            <div class="card"><h3>✨ Reconnaître les constellations</h3><svg viewBox="0 0 210 200" class="ins-svg ob-ciel"><rect width="210" height="200" fill="#080c14"/>${Array.from({ length: 30 }, (_, i) => `<circle cx="${hash('f' + i) % 210}" cy="${hash('g' + i) % 200}" r=".8" fill="#6a7686"/>`).join('')}${c[3].map(([a, b]) => `<line x1="${c[2][a][0]}" y1="${c[2][a][1]}" x2="${c[2][b][0]}" y2="${c[2][b][1]}" stroke="#56ccf255"/>`).join('')}${c[2].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.2" fill="#fff"/>`).join('')}</svg>
              <div class="ins-ch">${opts.map(id => `<button class="btn" data-cst="${id}">${CONST.find(x => x[0] === id)[1]}</button>`).join('')}</div>
              <p class="hint">Reconnues : ${CONST.filter(x => s.vus[x[0]]).map(x => x[1]).join(', ') || 'aucune'} · série : ${s.serie}</p></div></div>`;
        H.$$('[data-go]', v).forEach(b => b.onclick = () => H.go?.(b.dataset.go) ?? (location.hash = b.dataset.go));
        H.$$('[data-cst]', v).forEach(b => b.onclick = () => { const s2 = lire(K, { vus: {}, serie: 0 }), bon = b.dataset.cst === c[0]; if (bon) { s2.vus[c[0]] = 1; s2.serie++; } else s2.serie = 0; ecrire(K, s2); if (Object.keys(s2.vus).length === CONST.length && gagner('astro', 10)) { earn('astronome'); log('Observatoire : quatre constellations reconnues'); }
          const m = bon ? ['ok', `✔ ${c[1]}. ${c[4]}`] : ['faute', `✘ C'était ${c[1]}. ${c[4]}`]; q = (q + 1 + Math.floor(Math.random() * (CONST.length - 1))) % CONST.length; melange(); draw(m); });
      };
      draw();
    },
  });
})();
