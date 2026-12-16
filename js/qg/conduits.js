// Les conduits d'aération : un labyrinthe dans le noir, de la grille du local technique jusqu'à la salle des serveurs
(() => {
  const KEY = 'h51-conduits';
  const load = () => { try { return { victoires: 0, record: 0, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { victoires: 0, record: 0 }; } };
  const save = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };
  const W = 15, Hh = 11;
  function rnd(seed) { let x = seed >>> 0 || 1; return () => (x = (Math.imul(x ^ (x >>> 15), 2246822519) + 0x9e3779b9) >>> 0) / 4294967296; }
  // labyrinthe parfait par exploration en profondeur : murs[y][x] = {n, s, e, o}
  function labyrinthe(seed) {
    const r = rnd(seed), m = Array.from({ length: Hh }, () => Array.from({ length: W }, () => ({ n: 1, s: 1, e: 1, o: 1, v: 0 })));
    const pile = [[0, 0]]; m[0][0].v = 1;
    while (pile.length) {
      const [x, y] = pile[pile.length - 1], voisins = [[0, -1, 'n', 's'], [0, 1, 's', 'n'], [1, 0, 'e', 'o'], [-1, 0, 'o', 'e']].map(([dx, dy, a, b]) => [x + dx, y + dy, a, b]).filter(([a, b]) => a >= 0 && b >= 0 && a < W && b < Hh && !m[b][a].v);
      if (!voisins.length) { pile.pop(); continue; }
      const [nx, ny, a, b] = voisins[Math.floor(r() * voisins.length)]; m[y][x][a] = 0; m[ny][nx][b] = 0; m[ny][nx].v = 1; pile.push([nx, ny]);
    }
    // quelques passages en plus pour éviter un seul chemin trop long
    for (let k = 0; k < 12; k++) { const x = 1 + Math.floor(r() * (W - 2)), y = 1 + Math.floor(r() * (Hh - 2)); if (r() < .5) { m[y][x].e = 0; m[y][x + 1].o = 0; } else { m[y][x].s = 0; m[y + 1][x].n = 0; } }
    return m;
  }
  H.view('conduits', {
    title: 'Conduits d\'aération', icon: 'conduits', sub: 'Labyrinthe dans le noir', zone: 'Annexes',
    render(v) {
      const st = load();
      v.innerHTML = `<div class="room-head"><div><div class="stencil" style="color:#56ccf2">Annexes du hangar</div><h1>Les conduits d'aération</h1><p>Derrière la grille du local technique, un réseau de conduits relie toutes les salles. C'est par là qu'un intrus passerait… ou un agent pressé. Rampe dans le noir jusqu'à la salle des serveurs, ramasse les trois badges perdus en route, et évite si tu peux les ventilateurs : les traverser coûte 5 secondes.</p></div>${H.banner('conduits', '#56ccf2')}</div>
        <div class="stats"><div class="stat"><b>${st.victoires}</b><span>traversées réussies</span></div><div class="stat"><b>${st.record ? st.record + ' s' : '—'}</b><span>record</span></div></div>
        <div class="cd-zone card"><div class="cd-hud"><span id="cd-t">0 s</span><span id="cd-b">🪪 0/3</span><span id="cd-msg">Flèches du clavier, ZQSD ou boutons pour avancer.</span></div><canvas id="cd-c" width="600" height="440" aria-label="Labyrinthe des conduits"></canvas>
          <div class="cd-pad"><button data-d="0,-1" aria-label="Haut">▲</button><button data-d="-1,0" aria-label="Gauche">◀</button><button data-d="1,0" aria-label="Droite">▶</button><button data-d="0,1" aria-label="Bas">▼</button></div>
          <div class="row" style="justify-content:center"><button class="btn primary" id="cd-go">▶ Entrer dans les conduits</button></div></div>`;
      const c = H.$('#cd-c', v), x = c.getContext('2d'), T = 40;
      let m, p, badges, ventilos, t0, fini = true, tic = 0, lampe = 3.4;
      const dessiner = () => {
        x.fillStyle = '#0b0d10'; x.fillRect(0, 0, 600, 440);
        for (let yy = 0; yy < Hh; yy++) for (let xx = 0; xx < W; xx++) {
          const d = Math.hypot(xx - p[0], yy - p[1]); if (d > lampe + .8) continue;
          const a = Math.max(0, 1 - d / (lampe + .8)), cx = xx * T, cy = yy * T;
          x.fillStyle = `rgba(110,118,130,${a * .75})`; x.fillRect(cx, cy, T, T);
          x.strokeStyle = `rgba(200,208,216,${a})`; x.lineWidth = 3; x.beginPath(); const cell = m[yy][xx];
          if (cell.n) { x.moveTo(cx, cy); x.lineTo(cx + T, cy); } if (cell.s) { x.moveTo(cx, cy + T); x.lineTo(cx + T, cy + T); } if (cell.o) { x.moveTo(cx, cy); x.lineTo(cx, cy + T); } if (cell.e) { x.moveTo(cx + T, cy); x.lineTo(cx + T, cy + T); } x.stroke();
          x.globalAlpha = a; x.font = '22px serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
          if (xx === W - 1 && yy === Hh - 1) x.fillText('🖥️', cx + T / 2, cy + T / 2);
          if (badges.some(([bx, by]) => bx === xx && by === yy)) x.fillText('🪪', cx + T / 2, cy + T / 2);
          if (ventilos.some(([vx, vy]) => vx === xx && vy === yy)) { x.save(); x.translate(cx + T / 2, cy + T / 2); x.rotate(tic / 3); x.fillText('🌀', 0, 0); x.restore(); }
          x.globalAlpha = 1;
        }
        const g = x.createRadialGradient(p[0] * T + T / 2, p[1] * T + T / 2, 2, p[0] * T + T / 2, p[1] * T + T / 2, T * 1.6); g.addColorStop(0, 'rgba(255,233,168,.35)'); g.addColorStop(1, 'rgba(255,233,168,0)'); x.fillStyle = g; x.fillRect(p[0] * T - T * 1.2, p[1] * T - T * 1.2, T * 3.4, T * 3.4);
        x.fillStyle = '#f2c230'; x.beginPath(); x.arc(p[0] * T + T / 2, p[1] * T + T / 2, 11, 0, 7); x.fill(); x.font = '20px serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('🧑‍🔧', p[0] * T + T / 2, p[1] * T + T / 2 + 1);
      };
      const bouger = (dx, dy) => {
        if (fini) return; const cell = m[p[1]][p[0]];
        if ((dx === 1 && cell.e) || (dx === -1 && cell.o) || (dy === 1 && cell.s) || (dy === -1 && cell.n)) { H.$('#cd-msg', v).textContent = '🧱 Paroi du conduit.'; return; }
        p = [p[0] + dx, p[1] + dy];
        const ib = badges.findIndex(([bx, by]) => bx === p[0] && by === p[1]); if (ib >= 0) { badges.splice(ib, 1); H.$('#cd-b', v).textContent = `🪪 ${3 - badges.length}/3`; H.$('#cd-msg', v).textContent = 'Badge perdu ramassé !'; }
        if (ventilos.some(([vx, vy]) => vx === p[0] && vy === p[1])) { t0 -= 5000; H.$('#cd-msg', v).textContent = '🌀 Tu traverses le courant d\'air d\'un ventilateur : +5 s de pénalité.'; }
        if (p[0] === W - 1 && p[1] === Hh - 1) {
          if (badges.length) { H.$('#cd-msg', v).textContent = `Il reste ${badges.length} badge(s) perdu(s) dans les conduits !`; dessiner(); return; }
          fini = true; const s = Math.round((Date.now() - t0) / 1000), st2 = load(), rec = !st2.record || s < st2.record; st2.victoires++; if (rec) st2.record = s; save(st2);
          H.journal?.log('conduits', `Traversée des conduits en ${s} s${rec ? ' (record)' : ''}`); H.journal?.earn('ramoneur'); if (s <= 60) H.journal?.earn('furtif');
          H.$('#cd-msg', v).innerHTML = `🎉 Salle des serveurs atteinte en <b>${s} s</b>${rec ? ' · record !' : ''} · +15 € pour la boutique`; H.$('#cd-go', v).textContent = '▶ Nouveau labyrinthe'; H.$('#cd-go', v).hidden = false;
        }
        dessiner();
      };
      const clavier = e => { if (!c.isConnected) return document.removeEventListener('keydown', clavier); const k = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], z: [0, -1], s: [0, 1], q: [-1, 0], d: [1, 0] }[e.key]; if (k && !fini) { e.preventDefault(); bouger(...k); } };
      document.addEventListener('keydown', clavier);
      H.$$('.cd-pad button', v).forEach(b => b.onclick = () => bouger(...b.dataset.d.split(',').map(Number)));
      const anim = () => { if (!c.isConnected) return; tic++; if (!fini) { H.$('#cd-t', v).textContent = Math.round((Date.now() - t0) / 1000) + ' s'; dessiner(); } setTimeout(() => requestAnimationFrame(anim), 120); };
      H.$('#cd-go', v).onclick = () => {
        const seed = Math.floor(Math.random() * 1e9), r = rnd(seed + 1); m = labyrinthe(seed); p = [0, 0];
        const libre = () => { let a; do a = [1 + Math.floor(r() * (W - 2)), 1 + Math.floor(r() * (Hh - 2))]; while ((a[0] < 3 && a[1] < 3)); return a; };
        badges = [libre(), libre(), libre()]; ventilos = [libre(), libre(), libre(), libre()].filter(vv => !badges.some(b => b[0] === vv[0] && b[1] === vv[1]));
        t0 = Date.now(); fini = false; H.$('#cd-go', v).hidden = true; H.$('#cd-b', v).textContent = '🪪 0/3'; H.$('#cd-msg', v).textContent = 'Tu es entré par la grille. La salle des serveurs est en bas à droite.'; dessiner(); c.focus?.();
      };
      m = labyrinthe(1); p = [0, 0]; badges = []; ventilos = []; dessiner(); anim();
    },
  });
  H.conduits = { gains: () => load().victoires * 15 };
})();
