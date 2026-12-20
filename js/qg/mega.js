// Méga-installations : réacteur à fusion, chambre du cerveau d'Atlas, base sous-marine, centre orbital,
// laboratoire cryogénique, gare souterraine.
(() => {
  const { lire, ecrire, hash, jour, bulle, ordre, decisions, esc } = H.kit;
  const C = '#8b5cf6', tete = H.kit.tete('Méga-installations', '🌌', C), K$ = H.kit.caisse('h51-mega-gains');
  H.mega = { gains: K$.total };
  const log = t => H.journal?.log('mega', t), earn = b => H.journal?.earn(b);
  const ici = id => location.hash.slice(1) === id;
  const liens = v => H.$$('[data-go]', v).forEach(b => b.onclick = () => { location.hash = b.dataset.go; });
  const boutons = L => `<p>${L.map(([id, n]) => `<button class="btn" data-go="${id}" style="margin:3px 3px 0 0">${n}</button>`).join('')}</p>`;
  const toile = (v, sel, w, h) => { const cv = H.$(sel, v), r = devicePixelRatio || 1; cv.width = w * r; cv.height = h * r; const ctx = cv.getContext('2d'); ctx.scale(r, r); return ctx; };
  const fr = (x, d = 1) => x.toFixed(d).replace('.', ',');

  /* ======================= 1. RÉACTEUR À FUSION ======================= */
  H.view('reacteur-fusion', {
    title: 'Réacteur à fusion', icon: 'reacteur-fusion', sub: 'Tenir le plasma stable', zone: 'Méga',
    render(v) {
      const K = 'h51-fusion';
      let chauffe = 40, champ = 40, temp = 20, instab = 0, tenue = 0, tic = null, raf = 0, t = 0;
      const BUT = 20;
      const draw = msg => {
        const s = lire(K, { record: 0, ok: false });
        const d = decisions(v, 'h51-fusion-cyber', [['f0', '📨 Le système de pilotage reçoit l\'ordre « monter la puissance à 140 % ». L\'ordre n\'est pas signé et vient d\'une adresse inconnue du réseau bureautique.', 'rejeter', 'Un système industriel critique n\'accepte que des ordres authentifiés venant de la salle de contrôle. Le réseau bureautique ne doit même pas pouvoir lui parler.'], ['f1', '🔌 Un prestataire veut brancher son ordinateur portable directement sur l\'automate du réacteur pour une mise à jour.', 'sas', 'On passe par un poste de maintenance dédié et contrôlé (sas), jamais par un portable extérieur.']], [['rejeter', '⛔ Rejeter et alerter'], ['sas', '🧼 Passer par le poste de maintenance'], ['ok', '✅ Accepter']], () => { earn('reacteur-protege'); K$.gagner('fusion-cyber', 4); });
        v.innerHTML = tete('reacteur-fusion', '⚛️ Réacteur à fusion', 'Une centrale expérimentale de type tokamak : un anneau où un plasma d\'hydrogène chauffé à plus de 100 millions de degrés est tenu loin des parois par un champ magnétique. Trop peu de chauffage, la fusion s\'éteint ; trop de chauffage sans champ assez fort, le plasma devient instable et touche la paroi. Tiens la fusion pendant 20 secondes.') + bulle(msg) +
          `<div class="grid2"><div class="card mg-ecran"><canvas id="rf-c" class="mg-cv"></canvas></div>
            <div class="card"><h3>🎛️ Pupitre</h3><label class="sx-l">Chauffage : <b id="rf-cv">${chauffe} %</b><input type="range" min="0" max="100" value="${chauffe}" id="rf-ch"></label><label class="sx-l">Champ magnétique : <b id="rf-mv">${champ} %</b><input type="range" min="0" max="100" value="${champ}" id="rf-ma"></label>
              <div class="stats ia-st"><div class="stat"><b id="rf-t">${Math.round(temp)}</b><span>millions de °C</span></div><div class="stat"><b id="rf-i">${Math.round(instab)} %</b><span>instabilité</span></div><div class="stat"><b id="rf-q">${fr(0)}</b><span>gain Q</span></div><div class="stat"><b id="rf-ok">${Math.floor(tenue)} / ${BUT} s</b><span>fusion tenue</span></div></div>
              <div class="row" style="gap:6px"><button class="btn primary" id="rf-go">${tic ? '⏸ Pause' : '▶ Allumer le réacteur'}</button><button class="btn" id="rf-rz">↺ Refroidir</button></div><p class="hint">Il faut plus de 100 millions de degrés et une instabilité sous 60 %. ${s.ok ? '✅ Fusion déjà tenue.' : ''}</p></div></div>
          <div class="card"><h3>🔐 Sécurité du pilotage</h3>${d.html}</div>` + boutons([['energie-labo', '⚡ Laboratoire d\'énergie'], ['centrale-secours', '🔋 Centrale de secours']]);
        d.lier(draw); liens(v);
        const cv = H.$('#rf-c', v), W = cv.clientWidth || 320, Hh = Math.round(W * .7), ctx = toile(v, '#rf-c', W, Hh);
        const peindre = () => {
          ctx.fillStyle = '#05060c'; ctx.fillRect(0, 0, W, Hh); const cx = W / 2, cy = Hh / 2, R = W * .33, r = Hh * .17;
          ctx.strokeStyle = '#3a4255'; ctx.lineWidth = r * .9; ctx.beginPath(); ctx.ellipse(cx, cy, R, R * .42, 0, 0, 7); ctx.stroke();
          for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; ctx.strokeStyle = '#7a8296'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(cx + Math.cos(a) * R, cy + Math.sin(a) * R * .42, r * .25, r * .55, 0, 0, 7); ctx.stroke(); }
          const chaleur = Math.min(1, temp / 160), wob = instab / 100;
          for (let k = 0; k < 3; k++) { ctx.strokeStyle = `hsla(${280 - chaleur * 90 + k * 10},100%,${45 + chaleur * 30}%,${.25 + chaleur * .5})`; ctx.lineWidth = r * (.5 - k * .14) * (.4 + chaleur * .6); ctx.beginPath(); for (let a = 0; a <= 6.3; a += .05) { const e = 1 + Math.sin(a * 7 + t * 6 + k) * wob * .12; const x = cx + Math.cos(a) * R * e, y = cy + Math.sin(a) * R * .42 * e; a ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.closePath(); ctx.shadowColor = `hsl(${280 - chaleur * 90},100%,60%)`; ctx.shadowBlur = 20 * chaleur; ctx.stroke(); ctx.shadowBlur = 0; }
          if (instab > 75) { ctx.fillStyle = `rgba(255,80,60,${(instab - 75) / 50})`; ctx.font = '600 14px Inter,sans-serif'; ctx.fillText('⚠ disruption imminente', 12, 22); }
        };
        peindre();
        const maj = () => { const q = temp > 100 ? (temp - 100) / 25 : 0; H.$('#rf-t', v).textContent = Math.round(temp); H.$('#rf-i', v).textContent = Math.round(instab) + ' %'; H.$('#rf-q', v).textContent = fr(q); H.$('#rf-ok', v).textContent = `${Math.floor(tenue)} / ${BUT} s`; };
        H.$('#rf-ch', v).oninput = e => { chauffe = +e.target.value; H.$('#rf-cv', v).textContent = chauffe + ' %'; };
        H.$('#rf-ma', v).oninput = e => { champ = +e.target.value; H.$('#rf-mv', v).textContent = champ + ' %'; };
        H.$('#rf-rz', v).onclick = () => { clearInterval(tic); tic = null; temp = 20; instab = 0; tenue = 0; draw(); };
        H.$('#rf-go', v).onclick = () => {
          if (tic) { clearInterval(tic); tic = null; return draw(); }
          tic = setInterval(() => {
            if (!v.isConnected || !ici('reacteur-fusion')) return clearInterval(tic);
            const dt = .1; t += dt;
            temp += ((chauffe * 1.8) - temp) * .06;
            const besoin = temp * .55;
            instab = Math.max(0, Math.min(100, instab + ((besoin - champ) * .9 + Math.sin(t * 3.1) * 4) * dt * 2 - (champ > besoin ? 4 * dt * 10 : 0)));
            if (instab >= 100) { clearInterval(tic); tic = null; temp = 20; instab = 0; tenue = 0; return draw(['faute', '💥 Disruption : le plasma a touché la paroi et le réacteur s\'est arrêté. Il faut un champ magnétique à la hauteur du chauffage.']); }
            if (temp > 100 && instab < 60) tenue += dt; else tenue = Math.max(0, tenue - dt * 2);
            peindre(); maj();
            if (tenue >= BUT) { clearInterval(tic); tic = null; const s2 = lire(K, { record: 0, ok: false }); s2.ok = true; ecrire(K, s2); earn('maitre-plasma'); K$.gagner('fusion', 8); log('Réacteur à fusion : plasma tenu 20 secondes'); draw(['ok', '✔ Fusion tenue 20 secondes. Le réacteur produit plus d\'énergie qu\'il n\'en consomme.']); }
          }, 100); draw();
        };
      };
      draw();
    },
  });

  /* ======================= 2. CHAMBRE DU CERVEAU D'ATLAS ======================= */
  const MOTS = ['Le', 'serveur', 'web', 'a', 'été', 'piraté', 'hier'];
  const ATT = { 0: [1], 1: [2, 5], 2: [1], 3: [4, 5], 4: [3, 5], 5: [1, 6, 4], 6: [5] };
  const ETAPES_IA = ['Découper la question en morceaux (jetons)', 'Transformer chaque jeton en vecteur de nombres', 'Chaque mot regarde les autres mots (attention)', 'Empiler des dizaines de couches de calcul', 'Calculer la probabilité de chaque mot suivant', 'Choisir un mot, l\'ajouter, et recommencer'];
  H.view('chambre-cerveau', {
    title: 'Chambre du cerveau d\'Atlas', icon: 'chambre-cerveau', sub: 'Atlas, vu de l\'intérieur', zone: 'Méga',
    render(v) {
      let mot = 5, raf = 0;
      const draw = msg => {
        const o = ordre(v, 'h51-cerveau-ordre', ETAPES_IA, () => { earn('neuroscientifique'); K$.gagner('cerveau', 6); log('Chambre du cerveau : fonctionnement d\'Atlas remis dans l\'ordre'); });
        v.innerHTML = tete('chambre-cerveau', '🧠 Chambre du cerveau d\'Atlas', 'Une salle obscure où des milliers de fibres lumineuses représentent les connexions d\'Atlas. Atlas est un modèle de langage : il ne « pense » pas comme nous, il calcule à chaque instant le mot le plus probable pour continuer le texte. Clique un mot de la phrase pour voir vers quels autres mots se tourne son attention.') + bulle(msg) +
          `<div class="card mg-ecran"><canvas id="cc-c" class="mg-cv mg-large"></canvas><div class="cc-mots">${MOTS.map((m, i) => `<button class="btn ${i === mot ? 'primary' : ''}" data-m="${i}">${m}</button>`).join('')}</div><p class="hint" style="color:#b9c6ff">« ${MOTS[mot]} » regarde surtout : ${ATT[mot].map(i => `<b>${MOTS[i]}</b>`).join(', ')}.</p></div>
          <div class="card"><h3>🔁 Comment Atlas répond, étape par étape</h3>${o.html}</div>` + boutons([['atlas-memory', '💾 Mémoire d\'Atlas'], ['atlas-lab', '🧪 Labo d\'Atlas'], ['gestion-ia', '📒 Gestion des IA']]);
        o.lier(draw); liens(v);
        H.$$('[data-m]', v).forEach(b => b.onclick = () => { mot = +b.dataset.m; draw(); });
        const cv = H.$('#cc-c', v), W = cv.clientWidth || 600, Hh = Math.round(W * .42), ctx = toile(v, '#cc-c', W, Hh);
        const couches = [7, 10, 12, 10, 7], pts = couches.map((n, c) => Array.from({ length: n }, (_, i) => [W * (.1 + c * .2), Hh * ((i + 1) / (n + 1))]));
        const t0 = performance.now();
        const frame = now => { if (!v.isConnected || !ici('chambre-cerveau')) return; const t = (now - t0) / 1000;
          ctx.fillStyle = '#04030b'; ctx.fillRect(0, 0, W, Hh);
          for (let c = 0; c < pts.length - 1; c++) for (const a of pts[c]) for (const b of pts[c + 1]) { const s = (Math.sin(a[1] * .05 + b[1] * .07 + t * 2 + c) + 1) / 2; ctx.strokeStyle = `rgba(${120 + s * 100},${90 + s * 60},255,${.04 + s * .12})`; ctx.lineWidth = .6 + s; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
          pts[0].forEach(([x, y], i) => { if (ATT[mot].includes(i) || i === mot) { ctx.strokeStyle = i === mot ? '#ffcb3b' : 'rgba(255,203,59,.7)'; ctx.lineWidth = 2.5; if (i !== mot) { ctx.beginPath(); ctx.moveTo(pts[0][mot][0], pts[0][mot][1]); ctx.quadraticCurveTo(x - W * .07, (y + pts[0][mot][1]) / 2, x, y); ctx.stroke(); } } });
          pts.forEach((col, c) => col.forEach(([x, y], i) => { const s = (Math.sin(t * 3 + i * 1.7 + c * 2.3) + 1) / 2, sel = c === 0 && (i === mot || ATT[mot].includes(i)); ctx.fillStyle = sel ? '#ffcb3b' : `hsl(${250 - s * 60},90%,${55 + s * 25}%)`; ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 8 + s * 10; ctx.beginPath(); ctx.arc(x, y, sel ? 6 : 3 + s * 2, 0, 7); ctx.fill(); ctx.shadowBlur = 0; if (c === 0) { ctx.fillStyle = '#cfd6ff'; ctx.font = '12px Inter,sans-serif'; ctx.textAlign = 'right'; ctx.fillText(MOTS[i], x - 10, y + 4); } }));
          ctx.textAlign = 'left'; ctx.fillStyle = '#8f9bd6'; ctx.font = '11px Inter,sans-serif'; ['jetons', 'couche 1', 'couche 12', 'couche 24', 'sortie'].forEach((n, c) => ctx.fillText(n, W * (.1 + c * .2) - 14, Hh - 6));
          raf = requestAnimationFrame(frame); };
        cancelAnimationFrame(raf); raf = requestAnimationFrame(frame);
      };
      draw();
    },
  });

  /* ======================= 3. BASE SOUS-MARINE ======================= */
  const PORTS = { mar: ['Marseille', 120, 80], bil: ['Bilbao', 60, 70], dak: ['Dakar', 40, 220], nyc: ['New York', 420, 70], rio: ['Rio', 330, 280], base: ['Base H51', 230, 170] };
  const CABLES = [['mar', 'base', 18], ['bil', 'base', 22], ['bil', 'dak', 25], ['dak', 'base', 15], ['base', 'nyc', 40], ['base', 'rio', 30], ['dak', 'rio', 35], ['rio', 'nyc', 45], ['bil', 'nyc', 70]];
  const court = (coupe, a, b) => { const dist = {}, prec = {}, vus = new Set(); Object.keys(PORTS).forEach(k => dist[k] = Infinity); dist[a] = 0; while (true) { let u = null; for (const k in dist) if (!vus.has(k) && (u === null || dist[k] < dist[u])) u = k; if (u === null || dist[u] === Infinity) break; vus.add(u); CABLES.forEach((c, i) => { if (coupe.has(i)) return; const [x, y, l] = c; const w = x === u ? y : y === u ? x : null; if (w && dist[u] + l < dist[w]) { dist[w] = dist[u] + l; prec[w] = u; } }); } const ch = [b]; while (ch[0] !== a && prec[ch[0]]) ch.unshift(prec[ch[0]]); return [dist[b], ch]; };
  H.view('base-sous-marine', {
    title: 'Base sous-marine', icon: 'base-sous-marine', sub: 'Les câbles d\'Internet au fond de l\'océan', zone: 'Méga',
    render(v) {
      const K = 'h51-sousmarin', coupe = new Set([4]);
      let trajet = ['mar'], raf = 0;
      const draw = msg => {
        const s = lire(K, { ok: false }), [best] = court(coupe, 'mar', 'nyc'), lat = trajet.slice(1).reduce((a, p, i) => a + (CABLES.find(c => (c[0] === trajet[i] && c[1] === p) || (c[1] === trajet[i] && c[0] === p))?.[2] || 0), 0);
        v.innerHTML = tete('base-sous-marine', '🌊 Base sous-marine', 'À 300 mètres sous la surface, la base surveille les câbles sous-marins : plus de 95 % du trafic Internet entre continents passe par eux, pas par satellite. Une ancre de navire vient de sectionner le câble Base H51 → New York. Reroute le trafic de Marseille vers New York par le chemin le plus rapide encore en service (en millisecondes).') + bulle(msg) +
          `<div class="card mg-ecran"><div class="bsm-wrap"><canvas id="bsm-bg" class="mg-cv"></canvas><svg viewBox="0 0 480 320" class="bsm-svg">${CABLES.map(([a, b, l], i) => { const [, x1, y1] = PORTS[a], [, x2, y2] = PORTS[b], on = trajet.some((p, k) => k && ((trajet[k - 1] === a && p === b) || (trajet[k - 1] === b && p === a))); return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${coupe.has(i) ? '#ef4444' : on ? '#ffcb3b' : '#38bdf8'}" stroke-width="${on ? 4 : 2}" stroke-dasharray="${coupe.has(i) ? '5 6' : ''}" opacity="${coupe.has(i) ? .9 : on ? 1 : .55}"/><text x="${(x1 + x2) / 2}" y="${(y1 + y2) / 2 - 4}" font-size="10" fill="#bfe6ff" text-anchor="middle">${coupe.has(i) ? '✂' : l + ' ms'}</text>`; }).join('')}
              ${Object.entries(PORTS).map(([k, [n, x, y]]) => `<g data-p="${k}" style="cursor:pointer"><circle cx="${x}" cy="${y}" r="${k === 'base' ? 12 : 9}" fill="${trajet.includes(k) ? '#ffcb3b' : k === 'base' ? '#8b5cf6' : '#0e2a44'}" stroke="#bfe6ff" stroke-width="2"/><text x="${x}" y="${y + 24}" font-size="11.5" font-weight="600" fill="#eaf6ff" text-anchor="middle">${n}</text></g>`).join('')}</svg></div>
            <p style="color:#eaf6ff">Trajet : <b>${trajet.map(p => PORTS[p][0]).join(' → ')}</b> · ${lat} ms</p><div class="row" style="gap:6px"><button class="btn primary" id="bsm-ok">📡 Basculer le trafic</button><button class="btn" id="bsm-rz">↺ Recommencer</button></div>${s.ok ? '<p class="hint">✅ Trafic rerouté.</p>' : ''}</div>` + boutons([['reseau-hangar', '🌐 Réseau du hangar'], ['telecom', '📞 Télécoms']]);
        liens(v);
        H.$$('[data-p]', v).forEach(g => g.onclick = () => { const k = g.dataset.p, der = trajet.at(-1); if (k === der) return; const i = CABLES.findIndex(c => (c[0] === der && c[1] === k) || (c[1] === der && c[0] === k)); if (i < 0) return draw(['faute', `Pas de câble direct entre ${PORTS[der][0]} et ${PORTS[k][0]}.`]); if (coupe.has(i)) return draw(['faute', '✂ Ce câble est coupé.']); if (trajet.includes(k)) return draw(['faute', 'Inutile de repasser par la même station.']); trajet.push(k); draw(); });
        H.$('#bsm-rz', v).onclick = () => { trajet = ['mar']; draw(); };
        H.$('#bsm-ok', v).onclick = () => { if (trajet.at(-1) !== 'nyc') return draw(['faute', 'Le trajet doit arriver à New York.']); if (lat > best) return draw(['faute', `✘ ${lat} ms : il existe un chemin plus rapide.`]); ecrire(K, { ok: true }); earn('cablier'); K$.gagner('cables', 6); log(`Base sous-marine : trafic rerouté en ${lat} ms`); draw(['ok', `✔ Trafic rerouté en ${lat} ms. Un navire câblier part réparer le câble coupé.`]); };
        const cv = H.$('#bsm-bg', v), W = cv.clientWidth || 480, Hh = Math.round(W * 2 / 3), ctx = toile(v, '#bsm-bg', W, Hh), t0 = performance.now();
        const bulles = Array.from({ length: 40 }, (_, i) => [hash('bx' + i) % 1000 / 1000, hash('by' + i) % 1000 / 1000, .3 + hash('bs' + i) % 100 / 100]);
        const frame = now => { if (!v.isConnected || !ici('base-sous-marine')) return; const t = (now - t0) / 1000; const g = ctx.createLinearGradient(0, 0, 0, Hh); g.addColorStop(0, '#0a3554'); g.addColorStop(1, '#020b16'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, Hh);
          for (let i = 0; i < 6; i++) { ctx.fillStyle = `rgba(120,200,255,${.03 + .02 * Math.sin(t + i)})`; ctx.beginPath(); ctx.moveTo(W * (.1 + i * .16) + Math.sin(t * .5 + i) * 20, 0); ctx.lineTo(W * (.16 + i * .16) + Math.sin(t * .5 + i) * 20, 0); ctx.lineTo(W * (.3 + i * .12), Hh); ctx.lineTo(W * (.22 + i * .12), Hh); ctx.fill(); }
          bulles.forEach(b => { const y = ((b[1] - t * .04 * b[2]) % 1 + 1) % 1; ctx.fillStyle = 'rgba(190,230,255,.35)'; ctx.beginPath(); ctx.arc(b[0] * W + Math.sin(t * 2 + b[0] * 9) * 3, y * Hh, 1 + b[2] * 1.5, 0, 7); ctx.fill(); });
          raf = requestAnimationFrame(frame); };
        cancelAnimationFrame(raf); raf = requestAnimationFrame(frame);
      };
      draw();
    },
  });

  /* ======================= 4. CENTRE ORBITAL ======================= */
  const PASS = [['p1', 'SAT-A', 'Kiruna', 0, 3, 40], ['p2', 'SAT-B', 'Kiruna', 2, 5, 55], ['p3', 'SAT-C', 'Toulouse', 1, 4, 35], ['p4', 'SAT-A', 'Toulouse', 4, 7, 45], ['p5', 'SAT-D', 'Kiruna', 5, 8, 50], ['p6', 'SAT-B', 'Toulouse', 7, 10, 40], ['p7', 'SAT-C', 'Kiruna', 8, 11, 30], ['p8', 'SAT-D', 'Toulouse', 9, 12, 35]];
  const meilleur = (() => { let m = 0; for (let mask = 0; mask < 256; mask++) { const sel = PASS.filter((_, i) => mask >> i & 1); let ok = true; for (const a of sel) for (const b of sel) if (a !== b && a[2] === b[2] && a[3] < b[4] && b[3] < a[4]) ok = false; if (ok) m = Math.max(m, sel.reduce((s, p) => s + p[5], 0)); } return m; })();
  H.view('centre-orbital', {
    title: 'Centre orbital', icon: 'centre-orbital', sub: 'Planifier les téléchargements de la constellation', zone: 'Méga',
    render(v) {
      const K = 'h51-centre-orb';
      let pris = new Set();
      const draw = msg => {
        const s = lire(K, { ok: false }), total = [...pris].reduce((a, id) => a + PASS.find(p => p[0] === id)[5], 0);
        const conflit = id => { const p = PASS.find(x => x[0] === id); return [...pris].some(o => { const q = PASS.find(x => x[0] === o); return o !== id && q[2] === p[2] && p[3] < q[4] && q[3] < p[4]; }); };
        v.innerHTML = tete('centre-orbital', '🛰️ Centre orbital', 'Le centre pilote une constellation fictive de quatre satellites d\'observation. Chacun stocke ses images à bord et ne peut les envoyer que lorsqu\'il passe au-dessus d\'une antenne au sol. Une antenne ne parle qu\'à un satellite à la fois. Choisis les passages pour télécharger le plus de gigaoctets possible.') + bulle(msg) +
          `<div class="card"><div class="co-gantt">${['Kiruna', 'Toulouse'].map(st => `<div class="co-ligne"><b>📡 ${st}</b><div class="co-piste">${Array.from({ length: 12 }, (_, h) => `<i style="left:${h / 12 * 100}%">${h}h</i>`).join('')}${PASS.filter(p => p[2] === st).map(([id, sat, , a, b, go]) => `<button class="co-pass ${pris.has(id) ? 'on' : ''} ${pris.has(id) && conflit(id) ? 'ko' : ''}" data-pa="${id}" style="left:${a / 12 * 100}%;width:${(b - a) / 12 * 100}%;top:${PASS.filter(p => p[2] === st).findIndex(p => p[0] === id) % 2 * 34 + 18}px">${sat} · ${go} Go</button>`).join('')}</div></div>`).join('')}</div>
            <p>Téléchargé : <b>${total} Go</b> ${[...pris].some(conflit) ? '· <span style="color:#e0413c">⚠ deux passages se chevauchent sur une antenne</span>' : ''}</p><button class="btn primary" id="co-ok">📤 Envoyer le plan</button>${s.ok ? '<p class="hint">✅ Plan optimal envoyé.</p>' : ''}</div>` + boutons([['station-orbitale', '🛰️ Station orbitale'], ['surveillance-orbitale', '🌍 Surveillance orbitale']]);
        liens(v);
        H.$$('[data-pa]', v).forEach(b => b.onclick = () => { const id = b.dataset.pa; pris.has(id) ? pris.delete(id) : pris.add(id); draw(); });
        H.$('#co-ok', v).onclick = () => { if ([...pris].some(conflit)) return draw(['faute', '✘ Une antenne ne peut pas parler à deux satellites en même temps.']); if (total < meilleur) return draw(['faute', `✘ ${total} Go : on peut télécharger plus en choisissant d'autres passages.`]); ecrire(K, { ok: true }); earn('gestionnaire-orbital'); K$.gagner('orbital', 6); log(`Centre orbital : ${total} Go planifiés`); draw(['ok', `✔ ${total} Go : c'est le maximum possible avec ces passages.`]); };
      };
      draw();
    },
  });

  /* ======================= 5. LABORATOIRE CRYOGÉNIQUE ======================= */
  H.view('labo-cryo', {
    title: 'Laboratoire cryogénique', icon: 'labo-cryo', sub: 'Garder les prototypes à −196 °C', zone: 'Méga',
    render(v) {
      const K = 'h51-cryo', faux = hash('cryo' + jour()) % 4;
      const N = 4, cuves = Array.from({ length: N }, (_, i) => Array.from({ length: 40 }, (_, k) => { const temp = i === faux ? -196 : -196 + Math.sin(k / 4 + i) * .6 + (hash('t' + i + k) % 10) / 20; const pres = i === faux ? 1.2 + k * .045 : 1.2 + Math.sin(k / 5 + i) * .05; return [temp, pres]; }));
      const draw = msg => {
        const s = lire(K, { etape: 0, ok: false });
        const d = decisions(v, 'h51-cryo-actions', [['a0', `🧊 La cuve ${faux + 1} affiche une température parfaitement stable, mais sa pression monte depuis des heures.`, 'capteur', 'Une température « trop parfaite » alors que la pression monte : le capteur est bloqué, en panne ou falsifié. On le croise avec un second capteur.'], ['a1', '💨 La pression approche du seuil de la soupape de sécurité.', 'transferer', 'On transfère les prototypes vers une cuve saine et on laisse la soupape faire son travail : ne jamais la bloquer.'], ['a2', '🔍 Le journal montre qu\'un compte de maintenance a modifié la configuration du capteur à 3 h du matin.', 'enquete', 'Changement inhabituel, hors horaires : on ouvre un incident de sécurité et on vérifie qui a utilisé ce compte.']], [['capteur', '🛠️ Vérifier le capteur'], ['transferer', '🚚 Transférer les prototypes'], ['enquete', '🕵️ Ouvrir une enquête'], ['rien', '😴 Attendre']], () => { earn('cryogeniste'); K$.gagner('cryo', 6); log('Labo cryogénique : capteur suspect détecté et prototypes sauvés'); });
        v.innerHTML = tete('labo-cryo', '❄️ Laboratoire cryogénique', 'Des cuves d\'azote liquide gardent les prototypes à −196 °C. Chaque cuve envoie deux mesures : température et pression. Une cuve pose problème, et ses capteurs ne racontent pas tous la même histoire. Trouve laquelle en comparant les courbes.') + bulle(msg) +
          `<div class="card mg-ecran"><div class="cr-grille">${cuves.map((c, i) => `<button class="cr-cuve ${s.etape > 0 && i === faux ? 'alerte' : ''}" data-cu="${i}"><div class="cr-tank"><i style="height:${70 + (i * 7) % 20}%"></i><span>${Math.round(c.at(-1)[0])} °C</span></div><b>Cuve ${i + 1}</b><svg viewBox="0 0 120 40"><polyline points="${c.map(([tp], k) => `${k * 3},${20 - (tp + 196) * 12}`).join(' ')}" fill="none" stroke="#38bdf8" stroke-width="1.5"/><polyline points="${c.map(([, p], k) => `${k * 3},${40 - (p - 1) * 14}`).join(' ')}" fill="none" stroke="#f59e0b" stroke-width="1.5"/></svg><small>${fr(c.at(-1)[1], 2)} bar</small></button>`).join('')}</div><p class="hint" style="color:#bfe6ff"><b style="color:#38bdf8">━</b> température · <b style="color:#f59e0b">━</b> pression · Clique la cuve suspecte.</p></div>
          ${s.etape > 0 ? `<div class="card"><h3>🧯 Que fait-on ?</h3>${d.html}</div>` : ''}`;
        if (s.etape > 0) d.lier(draw);
        H.$$('[data-cu]', v).forEach(b => b.onclick = () => { if (+b.dataset.cu !== faux) return draw(['faute', '✘ Ses deux courbes sont cohérentes : rien d\'anormal.']); ecrire(K, { etape: 1 }); draw(['ok', `✔ Cuve ${faux + 1} : la température ne bouge pas d'un centième, mais la pression grimpe. Ça ne colle pas.`]); });
      };
      draw();
    },
  });

  /* ======================= 6. GARE SOUTERRAINE ======================= */
  const GARES = { hall: ['Hall', 60, 150], quai: ['Quai', 60, 40], labos: ['Labos', 180, 60], dc: ['Data center', 180, 150], bunker: ['Bunker', 180, 250], atlas: ['Atlas', 300, 150], aero: ['Aéro', 300, 40], cryo: ['Cryo', 420, 90], mer: ['Base sous-marine', 420, 230] };
  const LIGNES = [['M1', '#ef4444', ['quai', 'hall', 'dc', 'atlas', 'cryo']], ['M2', '#38bdf8', ['labos', 'dc', 'bunker', 'mer']], ['M3', '#22c55e', ['quai', 'labos', 'aero', 'cryo']], ['M4', '#f59e0b', ['bunker', 'atlas', 'mer']]];
  const voisins = g => LIGNES.flatMap(([, , st]) => st.flatMap((x, i) => x === g ? [st[i - 1], st[i + 1]].filter(Boolean) : []));
  const bfs = (a, b) => { const q = [[a]], vu = new Set([a]); while (q.length) { const ch = q.shift(); if (ch.at(-1) === b) return ch.length - 1; voisins(ch.at(-1)).forEach(n => { if (!vu.has(n)) { vu.add(n); q.push([...ch, n]); } }); } return 99; };
  const TRAJETS = [['hall', 'mer'], ['quai', 'cryo'], ['labos', 'atlas']];
  H.view('gare-souterraine', {
    title: 'Gare souterraine', icon: 'gare-souterraine', sub: 'Le métro entre les zones', zone: 'Méga',
    render(v) {
      const K = 'h51-gare', D = { n: 0, ok: false };
      let trajet = null, raf = 0;
      const draw = msg => {
        const s = lire(K, D), [dep, arr] = TRAJETS[s.n % TRAJETS.length]; if (!trajet || trajet[0] !== dep) trajet = [dep];
        v.innerHTML = tete('gare-souterraine', '🚇 Gare souterraine', 'Un réseau de métro automatique relie les zones du hangar, du quai jusqu\'à la base sous-marine. Les rames sont pilotées par un système de signalisation informatique : il vérifie à chaque instant que deux rames ne peuvent pas se rapprocher. Trace le trajet le plus court (le moins d\'arrêts) pour chaque voyageur.') + bulle(msg) +
          `<div class="card mg-ecran"><p style="color:#eaf6ff">🧳 Voyageur ${s.n % TRAJETS.length + 1} / ${TRAJETS.length} : de <b>${GARES[dep][0]}</b> à <b>${GARES[arr][0]}</b></p><div class="gs-wrap"><svg viewBox="0 0 480 290" class="gs-svg">${LIGNES.map(([n, c, st], k) => `<polyline points="${st.map(g => GARES[g].slice(1).map((x, j) => x + (j ? (k - 1.5) * 3 : 0)).join(',')).join(' ')}" fill="none" stroke="${c}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" opacity=".9"/>`).join('')}
              ${trajet.length > 1 ? `<polyline points="${trajet.map(g => GARES[g].slice(1).join(',')).join(' ')}" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="6 5"/>` : ''}<g id="gs-rames"></g>
              ${Object.entries(GARES).map(([k, [n, x, y]]) => `<g data-g="${k}" style="cursor:pointer"><circle cx="${x}" cy="${y}" r="10" fill="${k === dep ? '#22c55e' : k === arr ? '#ef4444' : trajet.includes(k) ? '#ffcb3b' : '#f4f4f5'}" stroke="#111" stroke-width="3"/><text x="${x}" y="${y - 15}" font-size="11.5" font-weight="600" fill="#eaf6ff" text-anchor="middle">${n}</text></g>`).join('')}</svg></div>
            <p style="color:#eaf6ff">${trajet.map(g => GARES[g][0]).join(' → ')} · ${trajet.length - 1} arrêt(s)</p><div class="row" style="gap:6px"><button class="btn primary" id="gs-ok">🚇 Valider le trajet</button><button class="btn" id="gs-rz">↺ Effacer</button></div><p class="hint" style="color:#bfe6ff">${LIGNES.map(([n, c]) => `<b style="color:${c}">━ ${n}</b>`).join(' · ')} ${s.ok ? '· ✅ trois voyageurs déjà servis' : ''}</p></div>` + boutons([['transport-interne', '🛺 Transport interne'], ['tunnel', '🚧 Tunnel technique']]);
        liens(v);
        H.$$('[data-g]', v).forEach(g => g.onclick = () => { const k = g.dataset.g, der = trajet.at(-1); if (k === der || trajet.includes(k)) return; if (!voisins(der).includes(k)) return draw(['faute', `Aucune ligne ne va directement de ${GARES[der][0]} à ${GARES[k][0]}.`]); trajet.push(k); draw(); });
        H.$('#gs-rz', v).onclick = () => { trajet = [dep]; draw(); };
        H.$('#gs-ok', v).onclick = () => { if (trajet.at(-1) !== arr) return draw(['faute', `Le trajet doit arriver à ${GARES[arr][0]}.`]); const opt = bfs(dep, arr); if (trajet.length - 1 > opt) return draw(['faute', `✘ ${trajet.length - 1} arrêts : on peut le faire en ${opt}.`]); const s2 = lire(K, D); s2.n++; trajet = null; if (s2.n >= TRAJETS.length && !s2.ok) { s2.ok = true; earn('chef-de-gare'); K$.gagner('gare', 6); log('Gare souterraine : trois voyageurs servis au plus court'); } ecrire(K, s2); draw(['ok', s2.n >= TRAJETS.length ? '✔ Tous les voyageurs sont arrivés par le chemin le plus court.' : '✔ Trajet optimal ! Voyageur suivant.']); };
        // rames qui roulent
        const gr = H.$('#gs-rames', v), t0 = performance.now();
        const frame = now => { if (!v.isConnected || !ici('gare-souterraine')) return; const t = (now - t0) / 1000; gr.innerHTML = LIGNES.map(([n, c, st], k) => { const L = st.length - 1, u = (Math.sin(t * .25 + k * 1.7) * .5 + .5) * L, i = Math.min(L - 1, Math.floor(u)), f = u - i, [, x1, y1] = GARES[st[i]], [, x2, y2] = GARES[st[i + 1]]; return `<rect x="${x1 + (x2 - x1) * f - 7}" y="${y1 + (y2 - y1) * f + (k - 1.5) * 3 - 4}" width="14" height="8" rx="3" fill="${c}" stroke="#fff" stroke-width="1.5"/>`; }).join(''); raf = requestAnimationFrame(frame); };
        cancelAnimationFrame(raf); raf = requestAnimationFrame(frame);
      };
      draw();
    },
  });
})();
