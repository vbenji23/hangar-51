// Hangar 51 — la vie intérieure : personnages et véhicules dans les couloirs, intérieurs des salles
(() => {
  const QUIPS = {
    serveurs: ['Cette baie chauffe encore…', 'Qui a branché un switch ici ?', 'Le /26, c\'était pour la DMZ.'],
    chimie: ['Encore du Base64 dans du Base64.', 'Attention, réaction en chaîne !', 'XOR, mon vieil ami.'],
    retro: ['Ce binaire est packé, j\'en suis sûr.', 'Tu me passes Ghidra ?', 'Entropie : 7,9. Louche.'],
    crypto: ['MD5 ? Sérieusement ?', 'Le coffre est bien fermé.', 'Sel, poivre et Argon2.'],
    web: ['Un JWT en alg none…', 'Il manque la CSP, encore.', 'HttpOnly, s\'il vous plaît !'],
    osint: ['Le fil rouge mène où ?', 'crt.sh, mon meilleur ami.', 'Toujours vérifier les sources.'],
    soc: ['Alerte critique à 3 h 19 !', 'Encore cette IP de la nuit…', 'Le café du SOC est froid.'],
    devsecops: ['Une clé AWS dans le dépôt !', 'Le conteneur tourne en root…', 'Pipeline au vert.'],
    courrier: ['Ce « PayPal » sent le poisson.', 'DMARC en fail, poubelle.', 'Ne clique pas sur ce lien !'],
    windows: ['Un 1102, quelqu\'un efface ses traces.', 'PowerShell encodé, voyons ça.', 'Kerberoasting en vue ?'],
    vuln: ['9,8 : on corrige ce soir.', 'C\'est une IDOR, classique.', 'Portée changée, attention.'],
    detection: ['Ma règle YARA a mordu !', 'Trop de faux positifs…', '2 of them, pas moins.'],
    certificats: ['Expiré depuis hier…', 'Le SAN, pas le CN !', 'Encore un auto-signé.'],
    stegano: ['Il y a un truc dans le bit 0.', 'Un ZIP derrière le PNG !', 'Regarde le canal bleu.'],
    reseau: ['Du FTP en 2026 ?!', 'Ce DNS est bien trop long.', 'Wireshark tourne.'],
    linux: ['find en SUID, non merci.', 'PermitRootLogin yes ?!', 'Qui a créé « toor » ?'],
    cloud: ['Action « * », vraiment ?', 'Ce bucket est public !', 'IMDSv2, activé.'],
    forensic: ['Tout en UTC, j\'ai dit.', 'Le trou de 3 h à 3 h 19…', 'Chaîne de garde OK.'],
    hasard: ['Math.random, jamais pour ça.', 'Lance les dés !', '256 mots, 8 bits chacun.'],
    deps: ['lodash 4.17.15… à jour ?', 'npm audit en cours.', 'Une dépendance de trop.'],
    api: ['/admin/export sans auth ?!', 'Le champ role est modifiable…', 'Rate limiting, où es-tu ?'],
    vieprivee: ['On me reconnaît sans cookie ?', 'Mon empreinte est unique.', 'Brave ou Firefox ?'],
    crise: ['On isole, on n\'éteint pas !', 'Main courante, 17 h 47.', 'On ne paie pas.'],
    ecole: ['Interro surprise !', 'Le quiz web est dur.', 'Parcours débutant fini !'],
  };

  /* ================= les couloirs du hall ================= */
  const L = { raf: 0, agents: [], root: null, host: null, graph: null, last: 0, nextQuip: 0, ro: null };
  const on = () => { try { return localStorage.getItem('h51-vie') !== 'off'; } catch { return true; } };
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  // sprites vus de dessus
  const SPR = {
    worker: c => `<svg viewBox="-10 -10 20 20" width="32" height="32"><ellipse cx="0" cy="2" rx="8" ry="5" fill="#000" opacity=".25"/><g class="walk"><ellipse cx="0" cy="0" rx="7.5" ry="4.5" fill="${c[1]}"/><circle cx="0" cy="0" r="4.2" fill="${c[0]}" stroke="#0006" stroke-width=".8"/><path d="M-2.5 -1.5h5" stroke="#0004" stroke-width="1"/></g></svg>`,
    forklift: () => `<svg viewBox="-16 -10 32 20" width="44" height="28"><rect x="-13" y="-7" width="20" height="14" rx="2.5" fill="#f2c230" stroke="#0005"/><rect x="-9" y="-4.5" width="9" height="9" rx="1.5" fill="#2b313b"/><circle cx="-4.5" cy="0" r="2.6" fill="#e9d29a"/><path d="M7 -5h8M7 5h8" stroke="#6b7280" stroke-width="2.2"/><rect x="9" y="-5.5" width="7" height="11" fill="#9b7a48" stroke="#6e532e" stroke-width=".8"/><circle class="blink b1" cx="-11" cy="-5" r="1.4" fill="#f2994a"/></svg>`,
    robot: () => `<svg viewBox="-10 -10 20 20" width="25" height="25"><circle cx="0" cy="0" r="8" fill="#d7dde4" stroke="#8a94a0"/><circle cx="0" cy="0" r="4.5" fill="none" stroke="#8a94a0" stroke-dasharray="2 2" class="spin2"/><circle class="blink b2" cx="0" cy="-5" r="1.2" fill="#6fcf7f"/></svg>`,
    guard: () => `<svg viewBox="-40 -12 80 24" width="104" height="31" style="overflow:visible"><path class="torch" d="M6 0 L40 -11 L40 11 Z" fill="#ffe9a8" opacity=".28"/><ellipse cx="0" cy="2" rx="8" ry="5" fill="#000" opacity=".25"/><g class="walk"><ellipse cx="0" cy="0" rx="7.5" ry="4.5" fill="#2c3e66"/><circle cx="0" cy="0" r="4.2" fill="#1b2540"/><rect x="2.5" y="-1" width="4" height="2" fill="#ddd"/></g></svg>`,
    drone: () => `<svg viewBox="-20 -20 40 40" width="48" height="48"><g stroke="#3a4352" stroke-width="2"><path d="M-9 -9L9 9M9 -9L-9 9"/></g>${[[-10, -10], [10, -10], [-10, 10], [10, 10]].map(([x, y]) => `<g transform="translate(${x} ${y})"><circle r="6" fill="#ffffff22" stroke="#9aa4ae" stroke-width=".8"/><path class="rotor" d="M-5 0H5" stroke="#cfd6de" stroke-width="1.6"/></g>`).join('')}<rect x="-5" y="-4" width="10" height="8" rx="2" fill="#4fc3d9" stroke="#1d4b55"/><circle class="blink b3" cx="0" cy="0" r="1.4" fill="#eb5757"/></svg>`,
  };
  const HELMETS = [['#f2c230', '#3f6fb5'], ['#f5f5f5', '#c0503a'], ['#f2994a', '#2f7a4a'], ['#6fcf7f', '#555c66'], ['#4fc3d9', '#7a4fa8'], ['#f2c230', '#8a6a3d']];

  // couloirs : déduits de la position réelle des ailes, donc valables sur ordinateur comme sur mobile
  function buildGraph(host) {
    const hr = host.getBoundingClientRect();
    const boxes = [...host.querySelectorAll(':scope > .wing')].map(w => { const r = w.getBoundingClientRect(); return { el: w, l: r.left - hr.left, t: r.top - hr.top, r: r.right - hr.left, b: r.bottom - hr.top }; });
    if (!boxes.length) return null;
    const rows = []; boxes.slice().sort((a, b) => a.t - b.t).forEach(bx => { const row = rows.find(r => Math.abs(r.t - bx.t) < 30); if (row) { row.items.push(bx); row.b = Math.max(row.b, bx.b); } else rows.push({ t: bx.t, b: bx.b, items: [bx] }); });
    rows.forEach(r => r.items.sort((a, b) => a.l - b.l));
    const W = host.clientWidth, minL = Math.min(...boxes.map(b => b.l)), maxR = Math.max(...boxes.map(b => b.r));
    const xL = Math.max(6, minL / 2), xR = Math.min(W - 6, (maxR + W) / 2);
    const ys = [rows[0].t - 12]; for (let i = 1; i < rows.length; i++) ys.push((rows[i - 1].b + rows[i].t) / 2); ys.push(rows[rows.length - 1].b + 12);
    const nodes = [], edges = new Map(), key = (x, y) => Math.round(x) + ',' + Math.round(y);
    const node = (x, y) => { const k = key(x, y); if (!edges.has(k)) { edges.set(k, new Set()); nodes.push({ k, x, y }); } return k; };
    const link = (a, b) => { edges.get(a).add(b); edges.get(b).add(a); };
    const xsAt = ys.map(() => new Set([xL, xR]));
    rows.forEach((r, i) => { for (let j = 1; j < r.items.length; j++) { const x = (r.items[j - 1].r + r.items[j].l) / 2; xsAt[i].add(x); xsAt[i + 1].add(x); } });
    ys.forEach((y, i) => { const xs = [...xsAt[i]].sort((a, b) => a - b); xs.forEach((x, j) => { node(x, y); if (j) link(key(xs[j - 1], y), key(x, y)); }); });
    for (let i = 1; i < ys.length; i++) { [xL, xR].forEach(x => link(node(x, ys[i - 1]), node(x, ys[i]))); rows[i - 1].items.slice(1).forEach((it, j) => { const x = (rows[i - 1].items[j].r + it.l) / 2; link(node(x, ys[i - 1]), node(x, ys[i])); }); }
    return { nodes, edges, byKey: Object.fromEntries(nodes.map(n => [n.k, n])), W, Hh: host.clientHeight, ys, xL, xR };
  }

  function spawn(type, g) {
    const n = g.nodes[Math.floor(Math.random() * g.nodes.length)];
    const el = document.createElement('div'); el.className = 'agent agent-' + type;
    const helm = HELMETS[Math.floor(Math.random() * HELMETS.length)];
    el.innerHTML = SPR[type](helm);
    const speed = { worker: 38 + Math.random() * 18, forklift: 58, robot: 20, guard: 30, drone: 75 }[type];
    const a = { type, el, x: n.x, y: n.y, from: n.k, to: null, speed, pause: Math.random() * 2, tx: n.x, ty: n.y };
    L.root.appendChild(el); return a;
  }
  function nextTarget(a, g) {
    if (a.type === 'drone') { a.tx = 30 + Math.random() * (g.W - 60); a.ty = 30 + Math.random() * (g.Hh - 160); return; }
    const opts = [...(g.edges.get(a.from) || [])].filter(k => k !== a.prev);
    const k = opts.length ? opts[Math.floor(Math.random() * opts.length)] : [...g.edges.get(a.from)][0];
    a.prev = a.from; a.to = k; const n = g.byKey[k]; a.tx = n.x; a.ty = n.y;
  }
  function quip(g) {
    const walkers = L.agents.filter(a => a.type === 'worker' && !a.bubble);
    if (!walkers.length) return;
    const a = walkers[Math.floor(Math.random() * walkers.length)];
    const hr = L.host.getBoundingClientRect();
    let best = null, bd = 1e9;
    L.host.querySelectorAll('.room-tile').forEach(t => { const r = t.getBoundingClientRect(), cx = r.left - hr.left + r.width / 2, cy = r.top - hr.top + r.height / 2, d = Math.hypot(cx - a.x, cy - a.y); if (d < bd) { bd = d; best = t; } });
    if (!best || bd > 260) return;
    const id = best.dataset.room, lines = QUIPS[id] || ['Bonne journée au hangar !'];
    const b = document.createElement('div'); b.className = 'bubble'; b.textContent = lines[Math.floor(Math.random() * lines.length)];
    a.el.appendChild(b); a.bubble = b; a.pause = 3.2;
    best.classList.add('busy'); setTimeout(() => best.classList.remove('busy'), 3200);
    setTimeout(() => { b.remove(); a.bubble = null; }, 3200);
  }
  function tick(t) {
    const dt = Math.min(0.05, (t - (L.last || t)) / 1000); L.last = t;
    const g = L.graph; if (!g) return;
    L.agents.forEach(a => {
      if (a.pause > 0) { a.pause -= dt; a.el.classList.add('idle'); }
      else {
        a.el.classList.remove('idle');
        const dx = a.tx - a.x, dy = a.ty - a.y, d = Math.hypot(dx, dy);
        if (d < 1) { if (a.to) a.from = a.to; if (a.type !== 'drone' && Math.random() < .15) a.pause = 0.6 + Math.random() * 1.8; if (a.type === 'drone') a.pause = 0.4 + Math.random(); nextTarget(a, g); }
        else { const s = Math.min(d, a.speed * dt); a.x += dx / d * s; a.y += dy / d * s; a.ang = Math.atan2(dy, dx); }
      }
      const rot = a.type === 'drone' ? 0 : (a.ang || 0) * 180 / Math.PI;
      a.el.style.transform = `translate(${a.x}px, ${a.y}px) translate(-50%, -50%)`;
      const svg = a.el.firstElementChild; if (svg) svg.style.transform = `rotate(${rot}deg)`;
    });
    if (t > L.nextQuip) { quip(g); L.nextQuip = t + 6000 + Math.random() * 6000; }
    L.raf = requestAnimationFrame(tick);
  }
  function start(host) {
    stop();
    if (!host || !on() || reduced()) return;
    L.host = host; L.root = document.createElement('div'); L.root.className = 'life'; L.root.setAttribute('aria-hidden', 'true'); host.appendChild(L.root);
    const build = () => {
      if (!L.root || !host.isConnected) return;
      L.graph = buildGraph(host); if (!L.graph) return;
      L.root.innerHTML = ''; L.agents = [];
      const small = host.clientWidth < 700, night = H.theme?.mode() !== 'jour';
      const cast = small ? ['worker', 'worker', 'worker', 'robot', 'drone'] : ['worker', 'worker', 'worker', 'worker', 'worker', 'worker', 'forklift', 'robot', 'drone'];
      if (night) cast.push('guard');
      cast.forEach(tp => { const a = spawn(tp, L.graph); nextTarget(a, L.graph); L.agents.push(a); });
      // marquage des couloirs au sol
      const g = L.graph, svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('class', 'corridors'); svg.setAttribute('width', g.W); svg.setAttribute('height', g.Hh);
      const seen = new Set(); let d = '';
      g.nodes.forEach(n => g.edges.get(n.k).forEach(k => { const id = [n.k, k].sort().join('|'); if (seen.has(id)) return; seen.add(id); const m = g.byKey[k]; d += `M${n.x} ${n.y}L${m.x} ${m.y}`; }));
      svg.innerHTML = `<path d="${d}" />`; L.root.prepend(svg);
    };
    build();
    let to; L.ro = new ResizeObserver(() => { clearTimeout(to); to = setTimeout(build, 150); }); L.ro.observe(host);
    L.last = 0; L.nextQuip = performance.now() + 2500; L.raf = requestAnimationFrame(tick);
  }
  function stop() { cancelAnimationFrame(L.raf); L.raf = 0; L.ro?.disconnect(); L.ro = null; L.root?.remove(); L.root = null; L.agents = []; L.graph = null; }
  document.addEventListener('visibilitychange', () => { if (document.hidden) cancelAnimationFrame(L.raf); else if (L.root && L.graph) { L.last = 0; L.raf = requestAnimationFrame(tick); } });

  H.life = { start, stop, on, set(v) { try { localStorage.setItem('h51-vie', v ? 'on' : 'off'); } catch {} if (H.current === 'hall') H.rerender?.(); }, QUIPS, get agents() { return L.agents; }, get graph() { return L.graph; } };
})();
