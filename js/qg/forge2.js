// Intelligences (6/6) : 19. Portal Engine, 20. Reality Engine.
(() => {
  const { lire, ecrire, bulle, rng, esc } = H.kit;
  const C = '#4f46e5', tete = H.kit.tete('Intelligences', '🧠', C), K$ = H.kit.caisse('h51-forge2-gains');
  const log = t => H.journal?.log('ia', t), earn = b => H.journal?.earn(b);
  const go = v => H.$$('[data-go]', v).forEach(b => b.onclick = () => { location.hash = b.dataset.go; });
  const garde = (v, id) => { const j = {}; v._jeton = j; return () => v._jeton === j && H.current === id; };
  const liens = l => `<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px">${l.map(([id, t]) => `<button class="btn" data-go="${id}">${t}</button>`).join('')}</div>`;
  const avant = H.intel?.gains || (() => 0), fin = H.intel?.fin || (() => {}), finF = () => H.forge?.fin?.();
  H.intel = { gains: () => avant() + K$.total(), fin };

  /* ======================= 19. PORTAL ENGINE ======================= */
  const ENVS = [
    ['grille', '🟦', 'La Grille néon', 'Un sol infini quadrillé de lumière. Des motos de lumière laissent des traînées dans la nuit.', 190],
    ['ocean', '🌊', 'L\'Océan de données', 'Des vagues de zéros et de uns roulent jusqu\'à l\'horizon. Au loin, des paquets réseau sautent comme des poissons.', 210],
    ['desert', '🏜️', 'Le Désert de bits', 'Des dunes de pixels dorés que le vent recompose sans cesse. Un vieux serveur dépasse du sable.', 40],
    ['foret', '🌲', 'La Forêt de câbles', 'Des câbles géants poussent comme des arbres. Ils bourdonnent doucement quand des données y passent.', 140],
    ['archive', '📚', 'L\'Archive infinie', 'Des étagères qui ne finissent jamais, remplies de tous les fichiers jamais supprimés.', 30],
    ['cite', '💎', 'La Cité de cristal', 'Des tours de cristal transparentes. Chacune contient un programme qui tourne en silence.', 280],
  ];
  const peindreEnv = (cv, env, graine) => {
    const x = cv.getContext('2d'), W = cv.width, Hh = cv.height, r = rng('pe' + graine), h = env[4];
    const g = x.createLinearGradient(0, 0, 0, Hh); g.addColorStop(0, `hsl(${h} 60% 6%)`); g.addColorStop(1, `hsl(${h} 50% 22%)`); x.fillStyle = g; x.fillRect(0, 0, W, Hh);
    const k = env[0];
    if (k === 'grille') { x.strokeStyle = `hsla(${h},100%,60%,.7)`; x.lineWidth = 1.5; for (let i = -20; i <= 20; i++) { x.beginPath(); x.moveTo(W / 2, Hh * .45); x.lineTo(W / 2 + i * 80, Hh); x.stroke(); } for (let j = 0; j < 14; j++) { const y = Hh * .45 + (Hh * .55) * (j / 14) ** 2; x.beginPath(); x.moveTo(0, y); x.lineTo(W, y); x.stroke(); } for (let m = 0; m < 3; m++) { x.strokeStyle = ['#f472b6', '#facc15', '#4ade80'][m]; x.lineWidth = 4; x.beginPath(); let px = r() * W, py = Hh * .6 + r() * Hh * .35; x.moveTo(px, py); for (let s = 0; s < 6; s++) { r() < .5 ? px += (r() - .5) * 300 : py += (r() - .3) * 40; x.lineTo(px, Math.min(Hh - 4, Math.max(Hh * .5, py))); } x.stroke(); } }
    if (k === 'ocean') { x.font = '14px ui-monospace,monospace'; for (let j = 0; j < 26; j++) for (let i = 0; i < 60; i++) { const y = Hh * .35 + j * 12 + Math.sin(i / 4 + j) * 6; x.fillStyle = `hsla(${h},90%,${50 + j}%,${.25 + j / 40})`; x.fillText(r() < .5 ? '0' : '1', i * 16, y); } }
    if (k === 'desert') { for (let d = 0; d < 5; d++) { x.fillStyle = `hsl(${h} 70% ${30 + d * 8}%)`; x.beginPath(); x.moveTo(0, Hh); for (let i = 0; i <= W; i += 8) x.lineTo(i, Hh * (.5 + d * .1) + Math.sin(i / (90 + d * 30) + d) * 30); x.lineTo(W, Hh); x.fill(); } x.fillStyle = '#1e293b'; x.fillRect(W * .62, Hh * .55, 40, 60); for (let i = 0; i < 300; i++) { x.fillStyle = `hsla(${h},90%,70%,.6)`; x.fillRect(r() * W, Hh * .5 + r() * Hh * .5, 3, 3); } }
    if (k === 'foret') for (let i = 0; i < 40; i++) { const bx = r() * W; x.strokeStyle = `hsla(${h + r() * 60},70%,${30 + r() * 30}%,.9)`; x.lineWidth = 3 + r() * 9; x.beginPath(); x.moveTo(bx, Hh); x.bezierCurveTo(bx + (r() - .5) * 120, Hh * .6, bx + (r() - .5) * 120, Hh * .3, bx + (r() - .5) * 60, 0); x.stroke(); }
    if (k === 'archive') for (let j = 0; j < 8; j++) { const sc = 1 - j * .11, w = W * sc, off = (W - w) / 2, y0 = Hh * .15 + j * 8; for (let s = 0; s < 5; s++) { const y = y0 + s * (Hh * .8 * sc / 5); x.fillStyle = `hsl(${h} 40% ${18 + j * 3}%)`; x.fillRect(off, y + Hh * .14 * sc, w, 4); for (let b = 0; b < 40 * sc; b++) { x.fillStyle = `hsl(${(h + r() * 200) % 360} 50% ${30 + r() * 30}%)`; x.fillRect(off + b * w / (40 * sc), y + Hh * .14 * sc - 18 * sc, w / (45 * sc), 18 * sc); } } }
    if (k === 'cite') for (let i = 0; i < 22; i++) { const bx = r() * W, bw = 20 + r() * 60, bh = 80 + r() * Hh * .7; x.fillStyle = `hsla(${h + r() * 40},80%,70%,.18)`; x.strokeStyle = `hsla(${h},90%,80%,.7)`; x.beginPath(); x.moveTo(bx, Hh); x.lineTo(bx, Hh - bh); x.lineTo(bx + bw / 2, Hh - bh - 30); x.lineTo(bx + bw, Hh - bh); x.lineTo(bx + bw, Hh); x.fill(); x.stroke(); }
  };
  const codeDe = (e, f) => 'PX-' + e.toUpperCase().slice(0, 3) + '-' + (f * 37 + 1009).toString(16).toUpperCase();
  const decoder = c => { const m = c.trim().toUpperCase().match(/^PX-([A-Z]{3})-([0-9A-F]+)$/); if (!m) return null; const e = ENVS.find(x => x[0].toUpperCase().startsWith(m[1])), f = (parseInt(m[2], 16) - 1009) / 37; return e && Number.isInteger(f) && f >= 0 && f <= 99 ? [e, f] : null; };
  H.view('portal-engine', {
    title: 'Portal Engine', icon: 'portal-engine', sub: 'Générer des portails vers des environnements numériques', zone: 'Intelligences',
    render(v) {
      const ok = garde(v, 'portal-engine');
      const st = () => Object.assign({ visites: {} }, lire('h51-portals', {}));
      let env = ENVS[0], freq = 42, phase = 'reglage', tm = null, res = 50, base = 0, derive = 0, comp = 50, dansBande = 0, ecoule = 0, ang = 0, glyphe = null;
      const peindrePortail = () => {
        const cv = H.$('#pe-cv', v); if (!cv) return; const x = cv.getContext('2d'), W = cv.width, Hh = cv.height, inst = Math.min(1, Math.abs(res - 50) / 25);
        x.fillStyle = '#05030f'; x.fillRect(0, 0, W, Hh); ang += .06;
        for (let k = 0; k < 14; k++) { x.strokeStyle = `hsla(${env[4] + k * 8},90%,${50 + k * 2}%,${.85 - k * .05})`; x.lineWidth = 6 - k * .3; x.beginPath(); for (let a = 0; a <= 64; a++) { const t = a / 64 * Math.PI * 2, rr = 60 + k * 9 + Math.sin(t * (3 + k % 4) + ang * (k % 2 ? 1 : -1)) * (4 + inst * 22); x.lineTo(W / 2 + Math.cos(t + ang * .3) * rr * 1.15, Hh / 2 + Math.sin(t + ang * .3) * rr * .9); } x.closePath(); x.stroke(); }
        const g = x.createRadialGradient(W / 2, Hh / 2, 5, W / 2, Hh / 2, 70); g.addColorStop(0, `hsla(${env[4]},100%,90%,${.9 - inst * .5})`); g.addColorStop(1, 'transparent'); x.fillStyle = g; x.fillRect(0, 0, W, Hh);
      };
      const draw = msg => {
        clearInterval(tm); const s = st(), nv = Object.keys(s.visites).length, code = codeDe(env[0], freq);
        v.innerHTML = tete('portal-engine', '🌀 Portal Engine', 'Le moteur de portails ouvre des passages vers des environnements numériques. Choisis une signature et une fréquence, puis garde le portail stable le temps qu\'il s\'ouvre. Chaque réglage donne des coordonnées qu\'on peut partager.') + bulle(msg) + (phase === 'ouvert' ? `
          <div class="card"><h3>${env[1]} ${env[2]} <small class="hint">${code}</small></h3><div class="pe-env"><canvas id="pe-env" width="900" height="420" class="d5-cv"></canvas>${glyphe && !glyphe.pris ? `<button class="pe-glyphe" id="pe-gl" style="left:${glyphe.x}%;top:${glyphe.y}%">✶</button>` : ''}</div><p>${env[3]}</p><p class="hint">${glyphe && glyphe.pris ? '✔ Signature de l\'environnement récupérée.' : 'Une signature lumineuse ✶ se cache dans le paysage. Touche-la pour la ramener.'}</p><button class="btn" id="pe-retour">↩️ Refermer le portail</button></div>` : `
          <div class="gz-cadre"><div><canvas id="pe-cv" width="640" height="420" class="d5-cv"></canvas>${phase === 'stab' ? `<div class="pe-jauge"><div class="pe-bande"></div><i id="pe-curseur" style="left:${res}%"></i></div><label class="ex-param">🎛️ Compensation<input type="range" id="pe-comp" min="0" max="100" value="${comp}"></label><p class="hint" id="pe-info">Garde le curseur dans la bande verte : <b>0,0 / 6 s</b> · temps restant 20 s</p>` : ''}</div>
          <div class="card"><h3>🧭 Réglages</h3><b>Signature</b><div class="pe-sigs">${ENVS.map(e => `<button class="pe-sig ${e === env ? 'sel' : ''} ${s.visites[e[0]] ? 'vu' : ''}" data-e="${e[0]}" style="--h:${e[4]}"><span>${e[1]}</span><small>${s.visites[e[0]] ? e[2] : '???'}</small></button>`).join('')}</div>
            <label class="ex-param">Fréquence : <b id="pe-f">${freq}</b><input type="range" id="pe-freq" min="0" max="99" value="${freq}" ${phase === 'stab' ? 'disabled' : ''}></label>
            <p>Coordonnées : <code id="pe-code">${code}</code></p>
            ${phase === 'stab' ? '' : '<button class="btn primary" id="pe-go">⚡ Ouvrir le portail</button>'}
            <div class="row" style="gap:6px;margin-top:8px"><input id="pe-saisie" class="cc-in" placeholder="PX-GRI-…" style="flex:1"><button class="btn" id="pe-saut">↪️ Aller aux coordonnées</button></div></div></div>`) + `
          <div class="card"><h3>🗺️ Environnements visités (${nv} / ${ENVS.length})</h3><p>${ENVS.map(e => s.visites[e[0]] ? `${e[1]} ${e[2]} <code>${s.visites[e[0]]}</code>` : '❔').join(' · ')}</p></div>` + liens([['quantum-gate', '⚛️ Quantum Gate'], ['dimension-51', '🌌 Dimension 51'], ['infinite-corridor', '🌀 Infinite Corridor']]);
        go(v);
        if (phase === 'ouvert') {
          peindreEnv(H.$('#pe-env', v), env, env[0] + freq);
          const gl = H.$('#pe-gl', v); if (gl) gl.onclick = () => { glyphe.pris = true; const s2 = st(); s2.visites[env[0]] = codeDe(env[0], freq); ecrire('h51-portals', s2); K$.gagner('pe-' + env[0], 3); log(`Portal Engine : ${env[2]} visité`); if (Object.keys(s2.visites).length === ENVS.length) earn('six-portails'); draw(['ok', `✔ Signature de « ${env[2]} » récupérée.`]); };
          H.$('#pe-retour', v).onclick = () => { phase = 'reglage'; draw(); };
          return;
        }
        H.$$('[data-e]', v).forEach(b => b.onclick = () => { if (phase === 'stab') return; env = ENVS.find(e => e[0] === b.dataset.e); draw(); });
        const fr = H.$('#pe-freq', v); fr.oninput = () => { freq = +fr.value; H.$('#pe-f', v).textContent = freq; H.$('#pe-code', v).textContent = codeDe(env[0], freq); };
        const saut = () => { const d = decoder(H.$('#pe-saisie', v).value); if (!d) return draw(['faute', '✖ Coordonnées illisibles. Format : PX-ABC-XXX.']); [env, freq] = d; draw(['info', '📍 Coordonnées chargées. Il reste à stabiliser le portail.']); };
        H.$('#pe-saut', v).onclick = saut;
        const gob = H.$('#pe-go', v); if (gob) gob.onclick = () => { phase = 'stab'; const r = rng('st' + env[0] + freq + Date.now()); base = (r() - .5) * 30; derive = 0; comp = 50; dansBande = 0; ecoule = 0; res = 50 + base; draw(); };
        if (phase === 'stab') {
          const r = Math.random, cp = H.$('#pe-comp', v); cp.oninput = () => { comp = +cp.value; };
          tm = setInterval(() => {
            if (!ok()) return clearInterval(tm); derive += (r() - .5) * .9 - derive * .04; base += derive * .35 + (r() - .5) * 1.2; base = Math.max(-45, Math.min(45, base));
            res = Math.max(0, Math.min(100, 50 + base + (comp - 50))); ecoule += .05; if (Math.abs(res - 50) <= 8) dansBande += .05;
            const c = H.$('#pe-curseur', v); if (c) { c.style.left = res + '%'; c.classList.toggle('ok', Math.abs(res - 50) <= 8); }
            const inf = H.$('#pe-info', v); if (inf) inf.innerHTML = `Garde le curseur dans la bande verte : <b>${dansBande.toFixed(1).replace('.', ',')} / 6 s</b> · temps restant ${Math.max(0, 20 - ecoule).toFixed(0)} s`;
            peindrePortail();
            if (dansBande >= 6) { clearInterval(tm); phase = 'ouvert'; glyphe = { x: 8 + Math.random() * 80, y: 15 + Math.random() * 65, pris: false }; earn('portail-stable'); K$.gagner('pe-stab', 1); fin(); finF(); draw(['ok', `✔ Portail stable. Bienvenue dans ${env[2]}.`]); }
            else if (ecoule >= 20) { clearInterval(tm); phase = 'reglage'; draw(['faute', '✖ Le portail s\'est effondré. Il faut compenser la dérive en continu, dans le sens inverse.']); }
          }, 50);
        } else { tm = setInterval(() => { if (!ok()) return clearInterval(tm); res = 50 + Math.sin(Date.now() / 700) * 6; peindrePortail(); }, 60); }
      };
      draw();
    },
  });

  /* ======================= 20. REALITY ENGINE ======================= */
  // [clé, regex, emoji, type, nourriture, vitesse, aquatique]
  const ESP = [
    ['lapin', /lapins?/, '🐇', 'herbi', ['herbe'], 1.2], ['mouton', /moutons?|brebis/, '🐑', 'herbi', ['herbe'], .8], ['souris', /souris/, '🐁', 'herbi', ['herbe'], 1.4], ['cerf', /cerfs?|biches?/, '🦌', 'herbi', ['herbe'], 1.1],
    ['oiseau', /oiseaux?|pigeons?/, '🐦', 'herbi', ['herbe'], 1.8], ['abeille', /abeilles?/, '🐝', 'herbi', ['herbe'], 1.6],
    ['renard', /renards?/, '🦊', 'pred', ['lapin', 'souris', 'oiseau'], 1.5], ['loup', /loups?/, '🐺', 'pred', ['lapin', 'mouton', 'cerf', 'renard'], 1.6], ['chat', /chats?/, '🐈', 'pred', ['souris', 'oiseau'], 1.4],
    ['humain', /humains?|gens|personnes?|enfants?|habitants?/, '🧑', 'pred', ['mouton', 'lapin', 'poisson'], .9],
    ['poisson', /poissons?/, '🐟', 'herbi', ['algue'], 1.3, true], ['requin', /requins?/, '🦈', 'pred', ['poisson'], 1.5, true],
    ['robot', /robots?/, '🤖', 'decor', [], .7], ['voiture', /voitures?|camions?/, '🚗', 'decor', [], 2], ['arbre', /arbres?/, '🌳', 'fixe', [], 0], ['fleur', /fleurs?/, '🌸', 'fixe', [], 0],
  ];
  const ENV = [['foret', /forêt|bois\b/, 'forêt'], ['desert', /désert/, 'désert'], ['ocean', /océan|mer\b/, 'océan'], ['lac', /lac|rivière|étang/, 'lac'], ['ville', /ville|cité|rue/, 'ville'], ['pluie', /pluie|pleut|pluvieu/, 'pluie'], ['neige', /neige|hiver|froid/, 'neige'], ['nuit', /nuit/, 'nuit'], ['ile', /île|ile\b/, 'île']];
  const NB = { un: 1, une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, neuf: 9, dix: 10, douze: 12, quinze: 15, vingt: 20, trente: 30, cinquante: 50, cent: 100, quelques: 4, plusieurs: 6, beaucoup: 30, plein: 30, nombreux: 25, nombreuses: 25 };
  const VIDES = new Set('avec sous dans des les une un sur pour par entre mais beaucoup quelques plein plusieurs il y a et de du la le au aux qui que où très petit petite grand grande vit vivent'.split(' '));
  const comprendre = txt => {
    const t = txt.toLowerCase(), mots = t.split(/[^a-zàâçéèêëîïôûùüÿœ0-9]+/).filter(Boolean), esp = {}, env = new Set(), compris = new Set();
    ESP.forEach(e => { mots.forEach((m, i) => { if (e[1].test(m) && m.match(e[1])[0] === m) { compris.add(i); let n = 8; for (let k = 1; k <= 3; k++) { const p = mots[i - k]; if (!p) break; if (/^\d+$/.test(p)) { n = +p; compris.add(i - k); break; } if (NB[p] !== undefined) { n = NB[p]; compris.add(i - k); break; } } esp[e[0]] = Math.min(60, (esp[e[0]] || 0) + n); } }); });
    ENV.forEach(e => mots.forEach((m, i) => { if (e[1].test(m)) { env.add(e[0]); compris.add(i); } }));
    if (env.has('foret') && !esp.arbre) esp.arbre = 14;
    const inconnus = [...new Set(mots.filter((m, i) => !compris.has(i) && m.length > 3 && !VIDES.has(m) && NB[m] === undefined))].slice(0, 8);
    return { esp, env, inconnus };
  };
  const EX = ['Une forêt sous la pluie avec 30 lapins et 4 renards', 'Un océan avec beaucoup de poissons et deux requins', 'Une ville la nuit avec des humains, des chats, des souris et des voitures', 'Un désert avec 12 moutons et 3 loups', 'Une île avec des fleurs, des abeilles, des oiseaux et un robot'];
  const GW2 = 120, GH2 = 66;
  const PR = { rayon: 144, prise: .3, gainPred: 30, coutPred: .3, coutHerbi: .35, seuilPred: 110, seuilHerbi: 70, reproPred: .025, reproHerbi: .07, capEsp: 220, vieHerbi: 900, viePred: 1400 };
  const construireRE = d => {
        const c = comprendre(d), r = rng('re' + d), eau = new Uint8Array(GW2 * GH2), herbe = new Float32Array(GW2 * GH2), env = c.env;
        for (let y = 0; y < GH2; y++) for (let x = 0; x < GW2; x++) { const i = y * GW2 + x, n = Math.sin(x / 9) + Math.cos(y / 7) + Math.sin((x + y) / 13);
          eau[i] = env.has('ocean') ? (n > .9 ? 0 : 1) : env.has('ile') ? ((x - GW2 / 2) ** 2 / 2200 + (y - GH2 / 2) ** 2 / 700 > 1 ? 1 : 0) : env.has('lac') ? (n > 1.5 ? 1 : 0) : 0;
          if (Object.keys(c.esp).some(k => ESP.find(e => e[0] === k)[6]) && !env.has('ocean') && !env.has('ile') && !env.has('lac') && n > 1.6) eau[i] = 1;
          herbe[i] = eau[i] ? .6 : r() * (env.has('desert') ? .25 : .8); }
        const croit = (env.has('foret') ? .012 : env.has('desert') ? .002 : env.has('ville') ? .005 : .008) * (env.has('pluie') ? 1.7 : 1) * (env.has('neige') ? .4 : 1) * (c.esp.fleur ? 1.3 : 1) * (c.esp.abeille ? 1.2 : 1);
        const ag = []; Object.entries(c.esp).forEach(([k, n]) => { const E = ESP.find(e => e[0] === k); for (let j = 0; j < n; j++) { let x, y, t = 0; do { x = r() * GW2; y = r() * GH2; t++; } while (t < 200 && (!!E[6] !== !!eau[Math.floor(y) * GW2 + Math.floor(x)])); ag.push({ k, E, x, y, en: 40 + r() * 30, age: Math.floor(r() * 200) }); } });
        return { c, eau, herbe, croit, ag, t: 0, hist: [], d, stable: false };
  };
  const tickRE = (S, evt = () => {}) => {
        const r = Math.random, nuit = S.c.env.has('nuit'), nouveaux = [];
        for (let i = 0; i < S.herbe.length; i++) S.herbe[i] = Math.min(1, S.herbe[i] + S.croit * (S.eau[i] ? .6 : 1));
        const vivants = S.ag; S.n = {}; vivants.forEach(a => { S.n[a.k] = (S.n[a.k] || 0) + 1; });
        for (const a of vivants) {
          if (a.mort) continue; const E = a.E; a.age++;
          if (E[3] === 'fixe') continue;
          let dx = (r() - .5) * 2, dy = (r() - .5) * 2;
          if (E[3] === 'pred') { let best = null, bd = PR.rayon; for (const b of vivants) { if (b.mort || !E[4].includes(b.k)) continue; const d = (b.x - a.x) ** 2 + (b.y - a.y) ** 2; if (d < bd) { bd = d; best = b; } } if (best) { const d = Math.sqrt(bd) || 1; dx = (best.x - a.x) / d * 1.4; dy = (best.y - a.y) / d * 1.4; if (d < 1.2 && Math.random() < PR.prise) { best.mort = true; a.en += PR.gainPred; } } else if (E[0] === 'humain') { const ci = Math.floor(a.y) * GW2 + Math.floor(a.x); if (S.herbe[ci] > .3) { S.herbe[ci] -= .3; a.en += 6; } } }
          if (E[3] === 'herbi') { let bx = 0, by = 0, bv = -1; for (let k = 0; k < 4; k++) { const ax = (r() - .5) * 6, ay = (r() - .5) * 6, cx = Math.floor(a.x + ax), cy = Math.floor(a.y + ay); if (cx < 0 || cy < 0 || cx >= GW2 || cy >= GH2) continue; const ci = cy * GW2 + cx; if (!!E[6] !== !!S.eau[ci]) continue; if (S.herbe[ci] > bv) { bv = S.herbe[ci]; bx = ax; by = ay; } } if (bv >= 0) { const d = Math.hypot(bx, by) || 1; dx = bx / d; dy = by / d; } const ci = Math.floor(a.y) * GW2 + Math.floor(a.x); if (ci >= 0 && ci < S.herbe.length && S.herbe[ci] > .2) { const m = Math.min(S.herbe[ci], .5); S.herbe[ci] -= m; a.en += m * 22; } }
          const vit = E[5] * (nuit && E[3] === 'pred' ? 1.2 : 1) * .5, nx = a.x + dx * vit, ny = a.y + dy * vit, ni = Math.floor(ny) * GW2 + Math.floor(nx);
          if (nx >= 0 && ny >= 0 && nx < GW2 && ny < GH2 && (E[3] === 'decor' || !!E[6] === !!S.eau[ni])) { a.x = nx; a.y = ny; }
          if (E[3] === 'decor') continue;
          a.en -= E[3] === 'pred' ? PR.coutPred : PR.coutHerbi;
          const seuil = E[3] === 'pred' ? PR.seuilPred : PR.seuilHerbi, pr = E[0] === 'humain' ? .01 : E[3] === 'pred' ? PR.reproPred : PR.reproHerbi;
          const proies = E[3] === 'pred' ? E[4].reduce((t, k) => t + (S.n[k] || 0), 0) : 0;
          if (a.en > seuil && r() < pr && (S.n[a.k] || 0) < PR.capEsp && (E[3] !== 'pred' || E[0] === 'humain' || proies > (S.n[a.k] || 0) * 5) && S.ag.length + nouveaux.length < 650) { a.en /= 2; nouveaux.push({ k: a.k, E, x: a.x + (r() - .5), y: a.y + (r() - .5), en: a.en, age: 0 }); }
          if (a.en <= 0 || a.age > (E[3] === 'pred' ? PR.viePred : PR.vieHerbi)) a.mort = true;
        }
        S.ag = vivants.filter(a => !a.mort).concat(nouveaux); S.t++;
        if (S.t % 10 === 0) { const comp = {}; S.ag.forEach(a => { comp[a.k] = (comp[a.k] || 0) + 1; }); S.hist.push(comp); if (S.hist.length > 120) S.hist.shift(); }
        if (S.t === 300) evt('construite');
        if (S.t === 1500 && !S.stable) { const especes = new Set(S.ag.filter(a => ['herbi', 'pred'].includes(a.E[3])).map(a => a.k)); if (especes.size >= 2) { S.stable = true; evt('stable'); } }
  };
  H.view('reality-engine', {
    title: 'Reality Engine', icon: 'reality-engine', sub: 'Une simulation complète à partir d\'une phrase', zone: 'Intelligences',
    render(v) {
      const ok = garde(v, 'reality-engine');
      let S = null, tm = null, desc = lire('h51-reality-engine', { d: EX[0] }).d;
      const peindre = () => {
        const cv = H.$('#re-cv', v); if (!cv) return; const x = cv.getContext('2d'), s = cv.width / GW2, env = S.c.env;
        for (let j = 0; j < GH2; j += 2) for (let i = 0; i < GW2; i += 2) { const k = j * GW2 + i, h = S.herbe[k]; x.fillStyle = S.eau[k] ? `hsl(205 70% ${30 + h * 10}%)` : env.has('neige') ? `hsl(200 20% ${78 + h * 10}%)` : env.has('desert') ? `hsl(40 ${50 + h * 20}% ${55 - h * 15}%)` : env.has('ville') ? `hsl(220 8% ${35 + h * 10}%)` : `hsl(${90 + h * 30} ${40 + h * 20}% ${45 - h * 20}%)`; x.fillRect(i * s, j * s, s * 2 + .5, s * 2 + .5); }
        if (env.has('ville')) { x.fillStyle = '#475569'; for (let i = 0; i < GW2; i += 20) x.fillRect(i * s, 0, s * 2, cv.height); for (let j = 0; j < GH2; j += 16) x.fillRect(0, j * s, cv.width, s * 2); }
        x.font = `${Math.round(s * 3)}px sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; S.ag.forEach(a => x.fillText(a.E[2], a.x * s, a.y * s));
        if (env.has('nuit')) { x.fillStyle = 'rgba(2,6,23,.4)'; x.fillRect(0, 0, cv.width, cv.height); }
        if (env.has('pluie')) { x.strokeStyle = 'rgba(191,219,254,.5)'; x.beginPath(); for (let k = 0; k < 120; k++) { const px = Math.random() * cv.width, py = Math.random() * cv.height; x.moveTo(px, py); x.lineTo(px - 3, py + 10); } x.stroke(); }
        const g = H.$('#re-g', v); if (g && S.hist.length) { const gx = g.getContext('2d'), ks = [...new Set(S.hist.flatMap(h => Object.keys(h)))].filter(k => ['herbi', 'pred'].includes(ESP.find(e => e[0] === k)[3])), m = Math.max(10, ...S.hist.flatMap(h => ks.map(k => h[k] || 0))); gx.fillStyle = '#0f172a'; gx.fillRect(0, 0, g.width, g.height); ks.forEach((k, ki) => { gx.strokeStyle = `hsl(${ki * 67 % 360} 80% 60%)`; gx.lineWidth = 2; gx.beginPath(); S.hist.forEach((h, j) => { const xx = j / 119 * g.width, yy = g.height - (h[k] || 0) / m * (g.height - 22) - 4; j ? gx.lineTo(xx, yy) : gx.moveTo(xx, yy); }); gx.stroke(); gx.fillStyle = gx.strokeStyle; gx.font = '13px sans-serif'; gx.fillText(`${ESP.find(e => e[0] === k)[2]} ${S.hist[S.hist.length - 1][k] || 0}`, 10 + ki * 90, 15); }); }
        const inf = H.$('#re-t', v); if (inf) inf.textContent = `Temps simulé : ${S.t} · êtres vivants : ${S.ag.filter(a => a.E[3] !== 'fixe' && a.E[3] !== 'decor').length}${S.stable ? ' · 🌿 écosystème stable' : ''}`;
      };
      const quoi = e => { if (e === 'construite') { earn('realite-construite'); log(`Reality Engine : « ${S.d.slice(0, 60)} »`); K$.gagner('re-' + S.d.length % 50, 2); fin(); finF(); } if (e === 'stable') { earn('ecosysteme-stable'); K$.gagner('re-stable', 4); H.toast?.('🌿 Écosystème stable : plusieurs espèces cohabitent toujours.'); } };
      const draw = msg => {
        clearInterval(tm);
        v.innerHTML = tete('reality-engine', '🧪 Reality Engine', 'Décris un monde en une phrase. Le moteur de réalité repère les êtres, les lieux et la météo, puis construit une simulation complète : chacun se déplace, mange, se reproduit… ou disparaît. Il te montre aussi ce qu\'il a compris, et ce qu\'il n\'a pas compris.') + bulle(msg) + `
          <div class="card"><h3>✍️ Ta description</h3><textarea id="re-d" class="cc-in" rows="2" style="width:100%;box-sizing:border-box">${esc(desc)}</textarea><div class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px"><button class="btn primary" id="re-go">▶️ Construire la réalité</button>${EX.map((e, i) => `<button class="btn" data-x="${i}">💡 ${esc(e.split(' avec')[0])}</button>`).join('')}</div></div>
          ${S ? `<div class="card"><h3>🧠 Ce que le moteur a compris</h3><div class="re-chips">${Object.entries(S.c.esp).map(([k, n]) => `<span>${ESP.find(e => e[0] === k)[2]} ${k} × ${n}</span>`).join('')}${[...S.c.env].map(e => `<span class="env">🌍 ${ENV.find(x => x[0] === e)[2]}</span>`).join('')}${S.c.inconnus.map(m => `<span class="inc">❓ ${esc(m)}</span>`).join('')}</div>${Object.keys(S.c.esp).length ? '' : '<p class="hint">Aucun être vivant reconnu : essaie lapins, renards, loups, moutons, poissons, requins, oiseaux, abeilles, chats, souris, humains…</p>'}${S.c.inconnus.length ? '<p class="hint">❓ Mots que le moteur ne sait pas encore simuler.</p>' : ''}</div>
          <div class="card"><canvas id="re-cv" width="960" height="528" class="d5-cv"></canvas><p class="hint" id="re-t"></p><canvas id="re-g" width="960" height="120" class="uf-g"></canvas><div class="row" style="gap:6px;margin-top:6px"><label class="ex-param">⏩ Vitesse<input type="range" id="re-v" min="1" max="10" value="${S.vit || 3}"></label></div></div>` : ''}` + liens([['universe-forge', '🪐 Universe Forge'], ['ai-experiment', '🧪 The AI Experiment'], ['atlas-worldbuilder', '🌍 Atlas Worldbuilder']]);
        go(v);
        const lancer = () => { desc = H.$('#re-d', v).value.trim().slice(0, 300) || EX[0]; ecrire('h51-reality-engine', { d: desc }); S = construireRE(desc); draw(['info', '🧪 Réalité construite.']); };
        H.$('#re-go', v).onclick = lancer;
        H.$$('[data-x]', v).forEach(b => b.onclick = () => { H.$('#re-d', v).value = EX[+b.dataset.x]; lancer(); });
        if (S) { const vr = H.$('#re-v', v); vr.oninput = () => { S.vit = +vr.value; }; tm = setInterval(() => { if (!ok()) return clearInterval(tm); for (let k = 0; k < (S.vit || 3); k++) tickRE(S, quoi); peindre(); }, 90); peindre(); }
      };
      draw();
    },
  });
})();
