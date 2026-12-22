// Technologies avancées (1/2) : 11. HoloOS, 12. Quantum Gate.
(() => {
  const { lire, ecrire, bulle } = H.kit;
  const C = '#06b6d4', tete = H.kit.tete('Technologies avancées', '🔮', C), K$ = H.kit.caisse('h51-avtech-gains');
  const log = t => H.journal?.log('avtech', t), earn = b => H.journal?.earn(b);
  const go = v => H.$$('[data-go]', v).forEach(b => b.onclick = () => { location.hash = b.dataset.go; });
  const garde = (v, id) => { const j = {}; v._jeton = j; return () => v._jeton === j && H.current === id; };

  /* ======================= 11. HOLOOS ======================= */
  const TEINTES = { cyan: '#22d3ee', violet: '#a78bfa', vert: '#4ade80', ambre: '#fbbf24' };
  const FICHIERS = { 'notes.txt': ['invite', 'rw-r--r--', 'Bienvenue dans HoloOS.\nAstuce : tape « help » pour la liste des commandes.\nÀ faire : vérifier pourquoi le processeur chauffe autant.'], 'journal.log': ['invite', 'rw-r--r--', '[08:01] holo-compositor démarré\n[08:01] atlas-agent démarré\n[08:14] holo-updater : connexion à pool.cryptomine.example:3333\n[08:14] holo-updater : CPU 95 %'], 'secret.key': ['root', 'rw-------', ''], 'rapport.holo': ['invite', 'rw-------', 'Rapport privé : seul le propriétaire peut le lire.'] };
  const PROCS0 = () => [[1, 'holo-kernel', 'root', 2, true, 'Le noyau du système.'], [212, 'holo-compositor', 'root', 8, true, 'Dessine les hologrammes. Si tu l\'arrêtes, l\'affichage s\'éteint.'], [318, 'atlas-agent', 'atlas', 3, false, 'L\'assistant Atlas.'], [407, 'netd', 'root', 1, true, 'Le service réseau.'], [666, 'holo-updater', 'invite', 95, false, 'Se présente comme une mise à jour… mais se connecte à un « pool » de minage de cryptomonnaie. C\'est un cryptomineur.'], [702, 'holo-shell', 'invite', 1, false, 'Ton terminal.']];
  const PERMS = [['HoloMétéo', '🌦️', 'ta position approximative', 'pour afficher la météo de ta ville', true], ['HoloMétéo', '🌦️', 'tous tes contacts', 'pour « améliorer l\'expérience »', false], ['Lampe Holo', '🔦', 'le micro et l\'envoi de SMS', 'pour fonctionner', false], ['HoloCam', '📷', 'la caméra', 'pour prendre des photos', true], ['Jeu Astro', '🎮', 'les droits administrateur', 'pour « optimiser les performances »', false], ['HoloMaps', '🗺️', 'ta position précise, seulement pendant l\'utilisation', 'pour le guidage', true]];
  const APPS = [['shell', '⌨️', 'Holo-Shell'], ['moniteur', '📊', 'Moniteur'], ['fichiers', '🗂️', 'Fichiers'], ['permissions', '🛡️', 'Permissions'], ['reglages', '⚙️', 'Réglages']];
  H.view('holoos', {
    title: 'HoloOS', icon: 'holoos', sub: 'Le système d\'exploitation holographique', zone: 'Technologies avancées',
    render(v) {
      const ok = garde(v, 'holoos'), st = Object.assign({ teinte: 'cyan', grain: 1, perms: {}, tue: [] }, lire('h51-holoos', {}));
      let actif = 'shell', ry = 68, out = ['HoloOS 3.1 · session invite', 'Tape « help » pour commencer.', ''], crash = false, procs = PROCS0().filter(p => !st.tue.includes(p[0])), hist = [], hk = 0;
      const save = () => ecrire('h51-holoos', st);
      const contenu = id => {
        if (id === 'shell') return `<pre class="ho-out" id="ho-o">${H.esc(out.slice(-60).join('\n'))}</pre><div class="ho-in"><span>invite@holo:~$</span><input id="ho-c" autocomplete="off" spellcheck="false" placeholder="help"></div>`;
        if (id === 'moniteur') return `<table class="ho-tab"><tr><th>PID</th><th>Processus</th><th>Utilisateur</th><th>CPU</th><th></th></tr>${procs.map(p => `<tr class="${p[3] > 50 ? 'chaud' : ''}"><td>${p[0]}</td><td title="${H.esc(p[5])}">${p[1]}</td><td>${p[2]}</td><td><div class="ho-cpu"><i style="width:${p[3]}%"></i></div>${p[3]} %</td><td><button class="ho-k" data-kill="${p[0]}">✖</button></td></tr>`).join('')}</table><p class="ho-h">Total CPU : ${procs.reduce((a, p) => a + p[3], 0)} %. Survole un processus pour sa description.</p>`;
        if (id === 'fichiers') return `<ul class="ho-f">${Object.entries(FICHIERS).map(([n, [o, m]]) => `<li data-fic="${n}"><code>-${m}</code> <b>${o}</b> ${n}</li>`).join('')}</ul><pre class="ho-out" id="ho-fv">Clique un fichier.</pre><p class="ho-h">r = lire, w = écrire, x = exécuter, pour le propriétaire, son groupe, puis tous les autres.</p>`;
        if (id === 'permissions') { const P = PERMS.map((p, k) => [p, k]).filter(([, k]) => st.perms[k] === undefined), fait = Object.keys(st.perms).length, bons = Object.entries(st.perms).filter(([k, x]) => x === PERMS[k][4]).length; return P.length ? (([p, k]) => `<div class="ho-perm"><span>${p[1]}</span><p><b>${p[0]}</b> demande l'accès à <b>${p[2]}</b> ${p[3]}.</p><div><button class="ho-b ok" data-pe="${k}|1">Autoriser</button><button class="ho-b" data-pe="${k}|0">Refuser</button></div></div>`)(P[0]) + `<p class="ho-h">Demande ${fait + 1} / ${PERMS.length} · ${bons} bonne(s) décision(s)</p>` : `<p>Toutes les demandes sont traitées : <b>${bons} / ${PERMS.length}</b> bonnes décisions.</p><p class="ho-h">Règle d'or : une application n'obtient que ce dont elle a besoin pour sa fonction, pas plus. Une lampe torche n'a pas besoin de tes SMS.</p><button class="ho-b" id="ho-pr">Recommencer</button>`; }
        return `<div class="ho-reg"><p>Teinte de l'hologramme</p><div>${Object.entries(TEINTES).map(([k, c]) => `<button class="ho-t ${st.teinte === k ? 'on' : ''}" data-te="${k}" style="--c:${c}">${k}</button>`).join('')}</div><p>Lignes de balayage</p><input type="range" id="ho-g" min="0" max="2" step="1" value="${st.grain}"><p class="ho-h">Utilisateur : invite · groupe : utilisateurs · pas dans « sudoers »</p></div>`;
      };
      const draw = () => {
        const n = APPS.length, col = TEINTES[st.teinte];
        v.innerHTML = tete('holoos', '💠 HoloOS', 'Un système d\'exploitation holographique (fictif). Ses fenêtres flottent en arc autour de toi : fais glisser pour tourner, ou choisis une application dans le dock. Sous les effets, c\'est un vrai petit système : un terminal, des processus, des fichiers avec des droits, des applications qui réclament des permissions. Quelque chose fait chauffer le processeur… à toi de trouver quoi.') +
          `<div class="ho-scene ${crash ? 'crash' : ''} g${st.grain}" style="--h:${col}"><div class="ho-sol"></div><div class="ho-anneau" id="ho-a" style="--ry:${ry}deg">${APPS.map(([id, e, t], k) => `<section class="ho-win ${id === actif ? 'on' : ''}" data-w="${id}" style="--a:${(k - (n - 1) / 2) * 34}deg"><header><span>${e} ${t}</span><i></i></header><div class="ho-c">${id === actif ? contenu(id) : `<div class="ho-mini">${e}<small>${t}</small></div>`}</div></section>`).join('')}</div>${crash ? '<div class="ho-crashmsg">⚠ holo-compositor arrêté · redémarrage de l\'affichage…</div>' : ''}</div>
          <div class="ho-dock">${APPS.map(([id, e, t]) => `<button data-app="${id}" class="${id === actif ? 'on' : ''}" title="${t}">${e}<small>${t}</small></button>`).join('')}</div>
          <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px"><button class="btn" data-go="h51os">🖥️ H51 OS, le système du hangar</button><button class="btn" data-go="holo">🌐 Le campus en hologramme</button><button class="btn" data-go="salle-holo-360">🧊 Salle holographique 360°</button></div>`;
        go(v); lier();
      };
      const choisir = id => { const k = APPS.findIndex(a => a[0] === id); actif = id; ry = -(k - (APPS.length - 1) / 2) * 34; draw(); if (id === 'shell') H.$('#ho-c', v)?.focus({ preventScroll: true }); };
      const tuer = pid => { const p = procs.find(x => x[0] === pid); if (!p) return 'kill: aucun processus ' + pid;
        if (p[4] && p[2] === 'root') { if (p[1] === 'holo-compositor') { crash = true; draw(); setTimeout(() => { if (!ok()) return; crash = false; draw(); }, 2600); return 'kill: le processus a été relancé par le noyau. Un processus système ne s\'arrête pas comme ça.'; } return `kill: (${pid}) : opération non permise (processus de root)`; }
        procs = procs.filter(x => x[0] !== pid); st.tue = [...new Set([...st.tue, pid])]; save(); if (pid === 666) { log('HoloOS : cryptomineur holo-updater arrêté'); earn('chasseur-mineur'); K$.gagner('mineur', 5); return 'Processus 666 (holo-updater) arrêté. Le CPU redescend. C\'était un cryptomineur caché derrière un faux nom de mise à jour.'; } return `Processus ${pid} (${p[1]}) arrêté.`; };
      const CMDS = {
        help: () => 'Commandes : help, ls [-l], cat <fichier>, whoami, id, ps, kill <pid>, chmod <mode> <fichier>, sudo <cmd>, uname, date, clear, holo --teinte <cyan|violet|vert|ambre>',
        ls: a => a[0] === '-l' ? Object.entries(FICHIERS).map(([n, [o, m]]) => `-${m} 1 ${o.padEnd(6)} ${n}`).join('\n') : Object.keys(FICHIERS).join('  '),
        cat: a => { const f = FICHIERS[a[0]]; if (!f) return `cat: ${a[0] || ''}: aucun fichier`; if (f[0] !== 'invite' && f[1][6] !== 'r') return `cat: ${a[0]}: Permission non accordée (appartient à ${f[0]}, droits ${f[1]})`; return f[2]; },
        whoami: () => 'invite', id: () => 'uid=1001(invite) gid=1001(invite) groupes=1001(invite),100(utilisateurs)', uname: () => 'HoloOS 3.1 holo-kernel x86_64', date: () => new Date().toString(),
        ps: () => ['  PID UTIL.    CPU  COMMANDE', ...procs.map(p => `${String(p[0]).padStart(5)} ${p[2].padEnd(8)} ${String(p[3]).padStart(3)}%  ${p[1]}`)].join('\n'),
        kill: a => tuer(+a[0]), clear: () => { out = []; return null; },
        chmod: a => { const f = FICHIERS[a[1]]; if (!f) return 'chmod: fichier introuvable'; if (f[0] !== 'invite') return `chmod: modification des droits de « ${a[1]} » : Opération non permise`; if (a[0] === '777') return `Droits de ${a[1]} changés en rwxrwxrwx. ⚠ Tout le monde peut maintenant lire ET modifier ce fichier : ce n'est presque jamais une bonne idée.`; return `Droits de ${a[1]} changés en ${a[0]}.`; },
        sudo: () => { earn('holo-admin'); return '[sudo] mot de passe pour invite : \ninvite n\'apparaît pas dans le fichier sudoers. Cet incident sera signalé.\n(Moindre privilège : un compte invité n\'a pas les droits administrateur.)'; },
        holo: a => { if (a[0] === '--teinte' && TEINTES[a[1]]) { st.teinte = a[1]; save(); setTimeout(draw, 0); return 'Teinte appliquée.'; } return 'usage : holo --teinte <cyan|violet|vert|ambre>'; },
      };
      const lier = () => {
        const c = H.$('#ho-c', v); if (c) c.onkeydown = e => { if (e.key === 'ArrowUp' && hist.length) { hk = Math.max(0, hk - 1); c.value = hist[hk] || ''; e.preventDefault(); return; } if (e.key !== 'Enter') return; const l = c.value.trim(); c.value = ''; if (!l) return; hist.push(l); hk = hist.length; const [cmd, ...a] = l.split(/\s+/); out.push('invite@holo:~$ ' + l); const r = CMDS[cmd] ? CMDS[cmd](a) : `${cmd} : commande introuvable`; if (r !== null) out.push(r); out.push(''); const o = H.$('#ho-o', v); if (o) { o.textContent = out.slice(-60).join('\n'); o.scrollTop = 1e6; } };
        const o = H.$('#ho-o', v); if (o) o.scrollTop = 1e6;
        H.$$('[data-app]', v).forEach(b => b.onclick = () => choisir(b.dataset.app));
        H.$$('[data-w]', v).forEach(w => w.onclick = () => { if (w.dataset.w !== actif) choisir(w.dataset.w); });
        H.$$('[data-kill]', v).forEach(b => b.onclick = e => { e.stopPropagation(); const r = tuer(+b.dataset.kill); out.push('kill ' + b.dataset.kill, r, ''); if (!crash) draw(); H.toast?.(H.esc(r)); });
        H.$$('[data-fic]', v).forEach(li => li.onclick = () => { H.$('#ho-fv', v).textContent = CMDS.cat([li.dataset.fic]); });
        H.$$('[data-pe]', v).forEach(b => b.onclick = () => { const [k, x] = b.dataset.pe.split('|'); st.perms[k] = x === '1'; save(); if (Object.keys(st.perms).length === PERMS.length && PERMS.every((p, i) => st.perms[i] === p[4])) { earn('permissions-sages'); K$.gagner('perms', 4); } H.toast?.((x === '1') === PERMS[k][4] ? '✔ Bonne décision' : `✖ ${PERMS[k][4] ? 'Cette permission était justifiée.' : 'Cette application n\'en a pas besoin.'}`); draw(); });
        const pr = H.$('#ho-pr', v); if (pr) pr.onclick = () => { st.perms = {}; save(); draw(); };
        H.$$('[data-te]', v).forEach(b => b.onclick = () => { st.teinte = b.dataset.te; save(); draw(); });
        const g = H.$('#ho-g', v); if (g) g.oninput = () => { st.grain = +g.value; save(); H.$('.ho-scene', v).className = 'ho-scene g' + st.grain; };
        const sc = H.$('.ho-scene', v); let x0 = null, r0 = 0;
        sc.onpointerdown = e => { if (e.target.closest('input,button,pre,li,table')) return; x0 = e.clientX; r0 = ry; };
        sc.onpointermove = e => { if (x0 === null) return; ry = Math.max(-80, Math.min(80, r0 + (e.clientX - x0) / 4)); H.$('#ho-a', v).style.setProperty('--ry', ry + 'deg'); };
        sc.onpointerup = sc.onpointerleave = () => { if (x0 === null) return; x0 = null; const k = Math.round(-ry / 34 + (APPS.length - 1) / 2), id = APPS[Math.max(0, Math.min(APPS.length - 1, k))][0]; if (id !== actif) choisir(id); else { ry = -(k - (APPS.length - 1) / 2) * 34; H.$('#ho-a', v).style.setProperty('--ry', ry + 'deg'); } };
      };
      draw();
      const t = setInterval(() => { if (!ok()) return clearInterval(t); procs = procs.map(p => [p[0], p[1], p[2], p[0] === 666 ? 90 + Math.floor(Math.random() * 9) : Math.max(0, p[3] + Math.round((Math.random() - .5) * 2)), p[4], p[5]]); if (actif === 'moniteur' && !crash) { const tb = H.$('.ho-c', v.querySelector('.ho-win.on')); if (tb) { tb.innerHTML = contenu('moniteur'); lier(); } } }, 2000);
    },
  });

  /* ======================= 12. QUANTUM GATE ======================= */
  const SIMS = [['vie', '🧬', 'Automate cellulaire', 'Le jeu de la vie de Conway : quatre règles simples, des comportements infinis.'], ['orbites', '🪐', 'Gravitation à N corps', 'Lance des planètes autour d\'une étoile et regarde les orbites se former.'], ['montecarlo', '🎯', 'Méthode de Monte-Carlo', 'Estimer π en lançant des points au hasard.'], ['recuit', '🧭', 'Recuit simulé', 'Trouver une bonne tournée entre 24 villes, comme un métal qui refroidit.'], ['grover', '⚛️', 'Recherche de Grover', 'Comment un ordinateur quantique trouve une aiguille dans une botte de foin.']];
  H.view('quantum-gate', {
    title: 'Quantum Gate', icon: 'quantum-gate', sub: 'Le portail vers les simulations avancées', zone: 'Technologies avancées',
    render(v) {
      const ok = garde(v, 'quantum-gate'); let sim = null, raf = 0, j = 0;
      const vus = () => lire('h51-qgate', {});
      const marque = id => { const s = vus(); if (!s[id]) { s[id] = Date.now(); ecrire('h51-qgate', s); log(`Quantum Gate : simulation « ${SIMS.find(x => x[0] === id)[2]} »`); K$.gagner('qg-' + id, 3); if (Object.keys(s).length >= SIMS.length) earn('simulateur-fou'); } };
      const boucle = f => { const jj = ++j; const pas = () => { if (!ok() || jj !== j) return; f(); raf = requestAnimationFrame(pas); }; raf = requestAnimationFrame(pas); };
      const portail = () => {
        sim = null; j++;
        v.innerHTML = tete('quantum-gate', '🌀 Quantum Gate', 'Le portail du hangar vers ses simulations informatiques les plus avancées. Chaque passage ouvre un monde régi par un algorithme : automates, gravitation, hasard, optimisation, et même un algorithme quantique. Tout est calculé en direct dans ton navigateur.') +
          `<div class="qg-portail"><canvas id="qg-c" width="900" height="380"></canvas><div class="qg-sims">${SIMS.map(([id, e, n, d]) => `<button class="qg-s ${vus()[id] ? 'vu' : ''}" data-s="${id}"><span>${e}</span><b>${n}</b><small>${d}</small></button>`).join('')}</div></div><div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px"><button class="btn" data-go="quantique">⚛️ Laboratoire de physique quantique</button><button class="btn" data-go="calcul-scientifique">🌍 Centre de simulation climatique</button></div>`;
        go(v); earn('franchir-portail');
        const cv = H.$('#qg-c', v), x = cv.getContext('2d'); let t = 0;
        boucle(() => { t += .016; const W = cv.width, Hh = cv.height; x.fillStyle = 'rgba(2,6,23,.35)'; x.fillRect(0, 0, W, Hh); for (let k = 0; k < 26; k++) { const p = ((k / 26 + t * .18) % 1), r = 8 + p * p * 520; x.strokeStyle = `hsla(${190 + k * 6 + t * 40},90%,${45 + p * 25}%,${1 - p})`; x.lineWidth = 1 + p * 4; x.beginPath(); x.ellipse(W / 2 + Math.sin(t + k) * 6, Hh / 2 + Math.cos(t * .7 + k) * 4, r, r * .55, t * .2 + k * .05, 0, Math.PI * 2); x.stroke(); } const g = x.createRadialGradient(W / 2, Hh / 2, 0, W / 2, Hh / 2, 70); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(1, 'rgba(34,211,238,0)'); x.fillStyle = g; x.fillRect(0, 0, W, Hh); });
        H.$$('[data-s]', v).forEach(b => b.onclick = () => ouvrir(b.dataset.s));
      };
      const cadre = (id, ctrl, info) => { const S = SIMS.find(x => x[0] === id); v.innerHTML = tete('quantum-gate', `${S[1]} ${S[2]}`, S[3]) + `<div class="qg-sim"><canvas id="qs" width="900" height="480"></canvas><div class="qg-info" id="qi">${info || ''}</div></div><div class="qg-ctrl">${ctrl}<button class="btn" id="qg-back">🌀 Retour au portail</button></div><div id="qg-x"></div>`; H.$('#qg-back', v).onclick = portail; go(v); marque(id); const cv = H.$('#qs', v); return [cv, cv.getContext('2d')]; };
      const ouvrir = id => {
        j++; sim = id;
        if (id === 'vie') {
          const [cv, x] = cadre(id, `<button class="btn primary" id="v-p">⏸ Pause</button><button class="btn" id="v-r">🎲 Aléatoire</button><button class="btn" id="v-g">🛸 Planeurs</button><button class="btn" id="v-e">Effacer</button><label>Vitesse <input type="range" id="v-s" min="1" max="30" value="10"></label>`, 'Clique pour allumer ou éteindre une cellule.');
          const NX = 90, NY = 48, T = 10; let g = new Uint8Array(NX * NY).map(() => Math.random() < .25), on = true, gen = 0, acc = 0;
          const pas = () => { const n = new Uint8Array(NX * NY); for (let y = 0; y < NY; y++) for (let xx = 0; xx < NX; xx++) { let c = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (dx || dy) c += g[((y + dy + NY) % NY) * NX + (xx + dx + NX) % NX]; const a = g[y * NX + xx]; n[y * NX + xx] = c === 3 || (a && c === 2) ? 1 : 0; } g = n; gen++; };
          const dessin = () => { x.fillStyle = '#020617'; x.fillRect(0, 0, cv.width, cv.height); let n = 0; for (let k = 0; k < g.length; k++) if (g[k]) { n++; x.fillStyle = `hsl(${180 + (k % NX)},80%,60%)`; x.fillRect((k % NX) * T + 1, Math.floor(k / NX) * T + 1, T - 2, T - 2); } H.$('#qi', v).textContent = `Génération ${gen} · ${n} cellules vivantes · Une cellule naît avec 3 voisines, survit avec 2 ou 3, sinon meurt.`; };
          boucle(() => { if (on) { acc += +H.$('#v-s', v).value / 60; while (acc >= 1) { pas(); acc--; } } dessin(); });
          cv.onclick = e => { const r = cv.getBoundingClientRect(), xx = Math.floor((e.clientX - r.left) / r.width * NX), y = Math.floor((e.clientY - r.top) / r.height * NY); g[y * NX + xx] ^= 1; };
          H.$('#v-p', v).onclick = e => { on = !on; e.target.textContent = on ? '⏸ Pause' : '▶ Lecture'; };
          H.$('#v-r', v).onclick = () => { g = g.map(() => Math.random() < .25); gen = 0; };
          H.$('#v-e', v).onclick = () => { g = new Uint8Array(NX * NY); gen = 0; };
          H.$('#v-g', v).onclick = () => { g = new Uint8Array(NX * NY); for (let k = 0; k < 12; k++) { const ox = 4 + (k % 6) * 14, oy = 4 + Math.floor(k / 6) * 20; [[1, 0], [2, 1], [0, 2], [1, 2], [2, 2]].forEach(([a, b]) => { g[(oy + b) * NX + ox + a] = 1; }); } gen = 0; };
        }
        if (id === 'orbites') {
          const [cv, x] = cadre(id, `<button class="btn" id="o-r">↻ Système solaire</button><button class="btn" id="o-e">Effacer les planètes</button><label><input type="checkbox" id="o-t" checked style="width:auto"> Traînées</label>`, 'Clique-glisse pour lancer une planète : la longueur du trait donne sa vitesse.');
          const G = 900; let P = [], drag = null; const W = cv.width, Hh = cv.height, sx = W / 2, sy = Hh / 2;
          const sys = () => { P = [[110, 0, 0, Math.sqrt(G / 110), '#60a5fa', 4], [170, 0, 0, Math.sqrt(G / 170), '#f87171', 5], [230, 0, 0, Math.sqrt(G / 230) * .92, '#fbbf24', 7]].map(([r, a, vx, vy, c, m]) => ({ x: sx + r, y: sy, vx, vy, c, m, tr: [] })); }; sys();
          const pt = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * Hh]; };
          cv.onpointerdown = e => { drag = [...pt(e), ...pt(e)]; }; cv.onpointermove = e => { if (drag) [drag[2], drag[3]] = pt(e); };
          cv.onpointerup = () => { if (!drag) return; P.push({ x: drag[0], y: drag[1], vx: (drag[2] - drag[0]) / 40, vy: (drag[3] - drag[1]) / 40, c: `hsl(${Math.random() * 360},80%,65%)`, m: 4, tr: [] }); drag = null; };
          H.$('#o-r', v).onclick = sys; H.$('#o-e', v).onclick = () => { P = []; };
          boucle(() => { const tr = H.$('#o-t', v).checked; x.fillStyle = tr ? 'rgba(2,6,23,.25)' : '#020617'; x.fillRect(0, 0, W, Hh); for (let s = 0; s < 4; s++) P.forEach(p => { const dx = sx - p.x, dy = sy - p.y, d2 = dx * dx + dy * dy, d = Math.sqrt(d2), f = G / Math.max(d2, 200); p.vx += f * dx / d * .25; p.vy += f * dy / d * .25; P.forEach(q => { if (q === p) return; const ex = q.x - p.x, ey = q.y - p.y, e2 = ex * ex + ey * ey + 80; p.vx += .6 * q.m * ex / e2 / Math.sqrt(e2) * .25; p.vy += .6 * q.m * ey / e2 / Math.sqrt(e2) * .25; }); }); P.forEach(p => { for (let s = 0; s < 4; s++) { p.x += p.vx * .25; p.y += p.vy * .25; } p.tr.push([p.x, p.y]); if (p.tr.length > 120) p.tr.shift(); }); P = P.filter(p => Math.hypot(p.x - sx, p.y - sy) > 14 && Math.hypot(p.x - sx, p.y - sy) < 2000);
            const g = x.createRadialGradient(sx, sy, 0, sx, sy, 40); g.addColorStop(0, '#fff7cc'); g.addColorStop(.3, '#fbbf24'); g.addColorStop(1, 'rgba(251,191,36,0)'); x.fillStyle = g; x.beginPath(); x.arc(sx, sy, 40, 0, 7); x.fill();
            P.forEach(p => { x.fillStyle = p.c; x.beginPath(); x.arc(p.x, p.y, p.m, 0, 7); x.fill(); }); if (drag) { x.strokeStyle = '#fff'; x.setLineDash([4, 4]); x.beginPath(); x.moveTo(drag[0], drag[1]); x.lineTo(drag[2], drag[3]); x.stroke(); x.setLineDash([]); }
            H.$('#qi', v).textContent = `${P.length} planète(s). Une orbite stable demande la bonne vitesse : trop lente, la planète tombe ; trop rapide, elle s'échappe.`; });
        }
        if (id === 'montecarlo') {
          const [cv, x] = cadre(id, `<button class="btn primary" id="m-p">⏸ Pause</button><button class="btn" id="m-r">↻ Recommencer</button><label>Points par image <input type="range" id="m-s" min="1" max="500" value="40"></label>`, '');
          let n = 0, d = 0, on = true, hist = []; const S = 440, ox = 20, oy = 20;
          const fond = () => { x.fillStyle = '#020617'; x.fillRect(0, 0, cv.width, cv.height); x.strokeStyle = '#334155'; x.strokeRect(ox, oy, S, S); x.strokeStyle = '#22d3ee'; x.beginPath(); x.arc(ox, oy + S, S, -Math.PI / 2, 0); x.stroke(); }; fond();
          boucle(() => { if (on) for (let k = 0; k < +H.$('#m-s', v).value; k++) { const a = Math.random(), b = Math.random(), dans = a * a + b * b <= 1; n++; if (dans) d++; x.fillStyle = dans ? 'rgba(34,211,238,.7)' : 'rgba(244,114,182,.7)'; x.fillRect(ox + a * S, oy + S - b * S, 2, 2); }
            const est = n ? 4 * d / n : 0; if (on && n) hist.push(est); if (hist.length > 400) hist = hist.filter((_, i) => i % 2 === 0);
            x.fillStyle = '#020617'; x.fillRect(480, 0, 420, 480); x.fillStyle = '#e2e8f0'; x.font = '700 40px system-ui'; x.fillText('π ≈ ' + est.toFixed(5), 500, 70); x.font = '14px system-ui'; x.fillStyle = '#94a3b8'; x.fillText(`${n.toLocaleString('fr-FR')} points · écart : ${Math.abs(est - Math.PI).toFixed(5)}`, 500, 100);
            x.strokeStyle = '#475569'; x.strokeRect(500, 130, 380, 320); const py = val => 290 - (val - Math.PI) * 400; x.strokeStyle = '#fbbf24'; x.beginPath(); x.moveTo(500, py(Math.PI)); x.lineTo(880, py(Math.PI)); x.stroke(); x.strokeStyle = '#22d3ee'; x.beginPath(); hist.forEach((h, i) => { const X = 500 + i / Math.max(1, hist.length - 1) * 380, Y = Math.max(130, Math.min(450, py(h))); i ? x.lineTo(X, Y) : x.moveTo(X, Y); }); x.stroke();
            H.$('#qi', v).textContent = 'Un point tombe dans le quart de cercle avec une probabilité π/4. Plus on lance de points, plus l\'estimation se rapproche de π… mais lentement : pour un chiffre de plus, il faut cent fois plus de points.'; });
          H.$('#m-p', v).onclick = e => { on = !on; e.target.textContent = on ? '⏸ Pause' : '▶ Lecture'; }; H.$('#m-r', v).onclick = () => { n = d = 0; hist = []; fond(); };
        }
        if (id === 'recuit') {
          const [cv, x] = cadre(id, `<button class="btn primary" id="r-p">▶ Lancer le refroidissement</button><button class="btn" id="r-n">🎲 Nouvelles villes</button>`, '');
          let V, tour, T, on = false, best, it = 0; const W = cv.width, Hh = cv.height;
          const dist = t => t.reduce((a, c, i) => a + Math.hypot(V[c][0] - V[t[(i + 1) % t.length]][0], V[c][1] - V[t[(i + 1) % t.length]][1]), 0);
          const init = () => { V = Array.from({ length: 24 }, () => [40 + Math.random() * (W - 80), 40 + Math.random() * (Hh - 80)]); tour = V.map((_, i) => i).sort(() => Math.random() - .5); T = 200; best = dist(tour); it = 0; on = false; H.$('#r-p', v).textContent = '▶ Lancer le refroidissement'; }; init();
          boucle(() => { if (on && T > .05) { for (let k = 0; k < 120; k++) { const i = 1 + Math.floor(Math.random() * 22), jx = i + 1 + Math.floor(Math.random() * (23 - i)), nt = [...tour.slice(0, i), ...tour.slice(i, jx + 1).reverse(), ...tour.slice(jx + 1)], d0 = dist(tour), d1 = dist(nt); if (d1 < d0 || Math.random() < Math.exp((d0 - d1) / T)) tour = nt; it++; } T *= .985; best = Math.min(best, dist(tour)); } else if (on) { on = false; H.$('#r-p', v).textContent = '✔ Refroidi'; }
            x.fillStyle = '#020617'; x.fillRect(0, 0, W, Hh); x.strokeStyle = `hsl(${Math.min(200, 200 - T)},90%,60%)`; x.lineWidth = 2; x.beginPath(); tour.forEach((c, i) => i ? x.lineTo(...V[c]) : x.moveTo(...V[c])); x.closePath(); x.stroke(); V.forEach(([a, b]) => { x.fillStyle = '#f8fafc'; x.beginPath(); x.arc(a, b, 5, 0, 7); x.fill(); });
            H.$('#qi', v).textContent = `Température ${T.toFixed(2)} · longueur actuelle ${Math.round(dist(tour))} · meilleure ${Math.round(best)} · ${it.toLocaleString('fr-FR')} essais. Au début, l'algorithme accepte même de mauvaises modifications (il « bouge » beaucoup) ; en refroidissant, il devient exigeant. Ça évite de rester coincé sur une solution moyenne.`; });
          H.$('#r-p', v).onclick = e => { if (T <= .05) { T = 200; } on = true; e.target.textContent = '⏳ Refroidissement…'; }; H.$('#r-n', v).onclick = init;
        }
        if (id === 'grover') {
          const [cv, x] = cadre(id, `<button class="btn" id="g-o">① Oracle</button><button class="btn" id="g-d">② Diffusion</button><button class="btn primary" id="g-i">①+② Itération</button><button class="btn" id="g-m">📏 Mesurer</button><button class="btn" id="g-r">↻ Recommencer</button>`, '');
          const N = 16; let cible = Math.floor(Math.random() * N), a, nb, mes = null;
          const init = () => { a = new Array(N).fill(1 / Math.sqrt(N)); nb = 0; mes = null; }; init();
          const oracle = () => { a[cible] = -a[cible]; }, diff = () => { const m = a.reduce((s, y) => s + y, 0) / N; a = a.map(y => 2 * m - y); };
          boucle(() => { const W = cv.width, Hh = cv.height, bw = (W - 80) / N; x.fillStyle = '#020617'; x.fillRect(0, 0, W, Hh); const y0 = Hh / 2; x.strokeStyle = '#334155'; x.beginPath(); x.moveTo(40, y0); x.lineTo(W - 40, y0); x.stroke();
            a.forEach((y, i) => { const h = y * (Hh / 2 - 40); x.fillStyle = i === cible ? '#f472b6' : '#22d3ee'; x.fillRect(40 + i * bw + 4, y0 - Math.max(h, 0), bw - 8, Math.abs(h)); x.fillStyle = '#94a3b8'; x.font = '12px ui-monospace'; x.fillText(i.toString(2).padStart(4, '0'), 40 + i * bw + 6, Hh - 12); x.fillText((y * y * 100).toFixed(0) + '%', 40 + i * bw + 8, 22); });
            H.$('#qi', v).innerHTML = `Itérations : <b>${nb}</b> · probabilité de trouver la cible (en rose) : <b>${(a[cible] ** 2 * 100).toFixed(1)} %</b>${mes !== null ? ` · mesure : <b>${mes.toString(2).padStart(4, '0')}</b> ${mes === cible ? '✔ trouvée' : '✖ raté'}` : ''}<br>L'oracle retourne le signe de la bonne réponse ; la diffusion reflète tout autour de la moyenne. Après environ √16 × π/4 ≈ 3 itérations, la cible ressort à plus de 96 %. Une recherche classique devrait tester jusqu'à 16 cases. Mais attention : une itération de trop, et la probabilité redescend !`; });
          H.$('#g-o', v).onclick = () => { oracle(); mes = null; }; H.$('#g-d', v).onclick = () => { diff(); mes = null; }; H.$('#g-i', v).onclick = () => { oracle(); diff(); nb++; mes = null; };
          H.$('#g-m', v).onclick = () => { let r = Math.random(), k = 0; for (; k < N - 1; k++) { r -= a[k] ** 2; if (r <= 0) break; } mes = k; if (k === cible && nb === 3) earn('mesure-quantique'); };
          H.$('#g-r', v).onclick = () => { cible = Math.floor(Math.random() * N); init(); };
        }
      };
      portail();
    },
  });
  H.avtech = { gains: K$.total };
})();
