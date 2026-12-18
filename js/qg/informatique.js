// Installations informatiques avancées : virtualisation, ferme GPU, bandothèque, sauvegarde hors ligne, réplication,
// conteneurs, systèmes embarqués, tests de compatibilité, compilation, systèmes distribués.
(() => {
  const lire = (k, d) => { try { const x = JSON.parse(localStorage.getItem(k) || 'null'); return x == null ? structuredClone(d) : { ...structuredClone(d), ...x }; } catch { return structuredClone(d); } };
  const ecrire = (k, s) => { try { localStorage.setItem(k, JSON.stringify(s)); } catch {} };
  const esc = s => H.esc(String(s ?? ''));
  const C = '#3fb6c6';
  const tete = (id, t, p) => `<div class="room-head"><div><div class="stencil" style="color:${C}">🖥️ Informatique avancée</div><h1>${t}</h1><p>${p}</p></div>${H.banner(id, C)}</div>`;
  const bulle = m => m ? `<div class="rp-bulle rpb-${m[0]}">${m[1]}</div>` : '';
  const jour = (d = Date.now()) => new Date(d).toISOString().slice(0, 10);
  const hash = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const KG = 'h51-infoav-gains';
  const gagner = (cle, n) => { const g = lire(KG, {}); if (g[cle]) return false; g[cle] = n; ecrire(KG, g); H.toast?.(`💶 +${n} € à la boutique`); return true; };
  H.infoAvancee = { gains: () => Object.values(lire(KG, {})).reduce((a, x) => a + x, 0) };
  const log = t => H.journal?.log('informatique', t), earn = b => H.journal?.earn(b);
  const fr = x => String(x).replace('.', ',');
  const ordre = (v, K, ETAPES, fini) => {
    const s = lire(K, { fait: [] }), reste = ETAPES.map((_, i) => i).filter(i => !s.fait.includes(i)).sort((a, b) => hash(K + a) - hash(K + b));
    return { html: `<ol class="sc-ordre">${s.fait.map(i => `<li>✔ ${ETAPES[i]}</li>`).join('')}</ol>${reste.length ? `<div class="ins-ch">${reste.map(i => `<button class="btn" data-or="${i}">${ETAPES[i]}</button>`).join('')}</div>` : ''}<button class="btn" data-or-rz>↺ Recommencer</button>`,
      lier: redraw => { H.$$('[data-or]', v).forEach(b => b.onclick = () => { const s2 = lire(K, { fait: [] }), i = +b.dataset.or; if (i !== s2.fait.length) return redraw(['faute', '✘ Pas dans cet ordre : qu\'est-ce qui doit venir avant ?']); s2.fait.push(i); ecrire(K, s2); if (s2.fait.length === ETAPES.length) { fini(); return redraw(['ok', '✔ Bon ordre, bravo.']); } redraw(); }); const rz = H.$('[data-or-rz]', v); if (rz) rz.onclick = () => { ecrire(K, { fait: [] }); redraw(); }; } };
  };
  const quiz = (v, K, QS, fini) => {
    const s = lire(K, { q: {} });
    return { html: QS.map(([q, ch, b, ex], i) => `<div class="cf-q"><b>${q}</b><div class="cf-ch">${ch.map((c, j) => `<button class="btn ${s.q[i] == null ? '' : j === b ? 'bon' : s.q[i] === j ? 'faux' : ''}" data-qz="${i}:${j}" ${s.q[i] != null ? 'disabled' : ''}>${c}</button>`).join('')}</div>${s.q[i] != null ? `<small class="hint">${ex}</small>` : ''}</div>`).join('') + `<p class="hint">${QS.filter((q, i) => s.q[i] === q[2]).length} / ${QS.length} <button class="btn" data-qz-rz>↺</button></p>`,
      lier: redraw => { H.$$('[data-qz]', v).forEach(b => b.onclick = () => { const [i, j] = b.dataset.qz.split(':').map(Number), s2 = lire(K, { q: {} }); s2.q[i] = j; ecrire(K, s2); if (QS.every((q, k) => s2.q[k] === q[2])) fini(); redraw(); }); H.$('[data-qz-rz]', v).onclick = () => { ecrire(K, { q: {} }); redraw(); }; } };
  };
  const jauge = (x, max, txt) => `<div class="ia-j"><div><i style="width:${Math.min(100, x / max * 100)}%;background:${x > max ? '#eb5757' : x / max > .85 ? '#f2994a' : C}"></i></div><small>${txt}</small></div>`;

  /* ======================= 31. VIRTUALISATION ======================= */
  const HOTES = [['esx1', 32, 256], ['esx2', 32, 256], ['esx3', 32, 256]];
  const VMS = [['dc01', 'Contrôleur de domaine', 4, 16], ['sql01', 'Base de données', 8, 64], ['web01', 'Serveur web', 4, 16], ['web02', 'Serveur web', 4, 16], ['siem', 'SIEM', 8, 64], ['mail', 'Messagerie', 6, 48], ['ci', 'Intégration continue', 8, 32], ['vpn', 'Passerelle VPN', 2, 8]];
  const PLACE0 = { dc01: 'esx1', sql01: 'esx1', web01: 'esx2', siem: 'esx2', mail: 'esx2', web02: 'esx3', ci: 'esx3', vpn: 'esx1' };
  H.view('virtualisation', {
    title: 'Centre de virtualisation', icon: 'virtualisation', sub: 'Hyperviseurs, migration à chaud et haute disponibilité', zone: 'Informatique avancée',
    render(v) {
      const K = 'h51-virtualisation', D = { place: PLACE0, maint: '', panne: '', arret: [] };
      let sel = null;
      const draw = msg => {
        const s = lire(K, D), charge = h => VMS.filter(m => s.place[m[0]] === h).reduce((a, m) => [a[0] + m[2], a[1] + m[3]], [0, 0]);
        v.innerHTML = tete('virtualisation', '🧊 Centre de virtualisation', 'Trois serveurs physiques (les hyperviseurs) font tourner huit machines virtuelles. Une VM peut passer d\'un hôte à l\'autre sans s\'arrêter (migration à chaud), ce qui permet la maintenance. Si un hôte tombe, la haute disponibilité redémarre ses VM ailleurs… à condition qu\'il reste de la place.') + bulle(msg) +
          `<div class="ia-hotes">${HOTES.map(([h, cpu, ram]) => { const [c, r] = charge(h), off = s.maint === h || s.panne === h; return `<div class="card ia-hote ${off ? 'off' : ''} ${sel && !off ? 'cible' : ''}" data-h="${h}"><div class="row" style="justify-content:space-between"><b>🖥️ ${h}</b><small>${s.panne === h ? '💥 en panne' : s.maint === h ? '🔧 maintenance' : '🟢 en ligne'}</small></div>
              ${jauge(c, cpu * 2, `vCPU ${c} / ${cpu * 2} (sur-allocation ×2)`)}${jauge(r, ram, `RAM ${r} / ${ram} Go`)}
              <div class="ia-vms">${VMS.filter(m => s.place[m[0]] === h).map(([id, n, vc, ra]) => `<button class="ia-vm ${s.arret.includes(id) ? 'arret' : ''} ${sel === id ? 'sel' : ''}" data-vm="${id}" title="${n}">${id}<small>${vc} vCPU · ${ra} Go</small></button>`).join('')}</div>
              ${off ? '' : `${sel && s.place[sel] !== h ? `<button class="btn primary" data-dest="${h}">⇢ Migrer ${sel} ici</button> ` : ''}<button class="btn" data-mt="${h}">🔧 Mettre en maintenance</button>`}</div>`; }).join('')}</div>
          <p class="hint">${sel ? `VM <b>${sel}</b> sélectionnée : clique sur l'hôte de destination pour la migrer à chaud.` : 'Clique sur une VM puis sur un autre hôte pour la migrer.'} ${s.arret.length ? `<b style="color:#eb5757">VM arrêtées : ${s.arret.join(', ')}</b>` : ''}</p>
          <div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn" id="vz-panne">💥 Simuler la panne d'un hôte</button><button class="btn" id="vz-rz">↺ Tout remettre en ligne</button></div>
          <div class="card"><h3>🎯 Défi</h3><p>Mets <b>esx2</b> en maintenance sans arrêter aucune VM : vide-le d'abord en migrant ses VM sur les autres hôtes, sans dépasser leur RAM. Puis simule une panne : la haute disponibilité saura-t-elle tout redémarrer ?</p></div>`;
        H.$$('[data-vm]', v).forEach(b => b.onclick = e => { e.stopPropagation(); sel = sel === b.dataset.vm ? null : b.dataset.vm; draw(); });
        const migrer = h => { if (!sel) return; const s2 = lire(K, D), m = VMS.find(x => x[0] === sel); if (s2.maint === h || s2.panne === h) return draw(['faute', '✘ Cet hôte est hors service.']); const [, r] = (() => VMS.filter(x => s2.place[x[0]] === h).reduce((a, x) => [a[0] + x[2], a[1] + x[3]], [0, 0]))(); if (r + m[3] > 256) return draw(['faute', `✘ Pas assez de RAM sur ${h} pour ${m[0]} (${m[3]} Go).`]); s2.place[sel] = h; s2.arret = s2.arret.filter(x => x !== sel); ecrire(K, s2); const msgm = ['ok', `✔ ${sel} migrée à chaud vers ${h}, sans coupure.`]; sel = null; draw(msgm); };
        H.$$('[data-h]', v).forEach(c => c.onclick = () => migrer(c.dataset.h));
        H.$$('[data-dest]', v).forEach(b => b.onclick = e => { e.stopPropagation(); migrer(b.dataset.dest); });
        H.$$('[data-mt]', v).forEach(b => b.onclick = e => { e.stopPropagation(); const s2 = lire(K, D), h = b.dataset.mt, rest = VMS.filter(m => s2.place[m[0]] === h).map(m => m[0]); s2.maint = h; s2.arret = [...new Set([...s2.arret, ...rest])]; ecrire(K, s2); if (!rest.length && h === 'esx2') { earn('hyperviseur'); gagner('maint-esx2', 10); log('Virtualisation : esx2 en maintenance sans coupure'); return draw(['ok', '✔ esx2 en maintenance sans arrêter une seule VM.']); } draw(rest.length ? ['faute', `✘ ${rest.length} VM ${rest.length > 1 ? 's\'arrêtent' : 's\'arrête'} : il fallait ${rest.length > 1 ? 'les' : 'la'} migrer avant.`] : ['ok', `✔ ${h} en maintenance.`]); });
        H.$('#vz-panne', v).onclick = () => { const s2 = lire(K, D), en = HOTES.map(h => h[0]).filter(h => h !== s2.maint && h !== s2.panne); if (en.length < 2) return draw(['faute', 'Il faut au moins deux hôtes en ligne pour tester.']); const h = en[Math.floor(Math.random() * en.length)]; s2.panne = h; const autres = en.filter(x => x !== h), perdues = [];
          VMS.filter(m => s2.place[m[0]] === h).sort((a, b) => b[3] - a[3]).forEach(m => { const dest = autres.map(x => [x, 256 - VMS.filter(y => s2.place[y[0]] === x && !s2.arret.includes(y[0])).reduce((a, y) => a + y[3], 0)]).sort((a, b) => b[1] - a[1])[0]; if (dest && dest[1] >= m[3]) s2.place[m[0]] = dest[0]; else perdues.push(m[0]); });
          s2.arret = [...new Set([...s2.arret, ...perdues])]; ecrire(K, s2); if (!perdues.length && gagner('ha', 8)) earn('haute-dispo'); log(`Virtualisation : panne de ${h}, ${perdues.length} VM perdue(s)`); draw(perdues.length ? ['faute', `💥 ${h} est tombé. Plus assez de RAM ailleurs : ${perdues.join(', ')} ${perdues.length > 1 ? 'restent arrêtées' : 'reste arrêtée'}. Il faut garder une réserve (règle N+1).`] : ['ok', `💥 ${h} est tombé, mais la haute disponibilité a redémarré toutes ses VM sur les autres hôtes.`]); };
        H.$('#vz-rz', v).onclick = () => { ecrire(K, D); sel = null; draw(); };
      };
      draw();
    },
  });

  /* ======================= 32. FERME GPU ======================= */
  const GPUS = [['g1', 80], ['g2', 80], ['g3', 48], ['g4', 48], ['g5', 24], ['g6', 24]];
  const GJ = [['Entraînement d\'Atlas v2', 70], ['Détection de malwares par IA', 40], ['Rendu vidéo Bobine', 20], ['Cassage de hash d\'audit', 22], ['Traduction des rapports', 45], ['Reconnaissance d\'images caméras', 18]];
  H.view('ferme-gpu', {
    title: 'Ferme de calcul GPU', icon: 'ferme-gpu', sub: 'Cartes graphiques, mémoire vidéo et parallélisme', zone: 'Informatique avancée',
    render(v) {
      const K = 'h51-ferme-gpu';
      let sel = null;
      const draw = msg => {
        const s = lire(K, { pl: {}, cu: 4096 }), utilise = g => GJ.filter((j, i) => s.pl[i] === g).reduce((a, j) => a + j[1], 0);
        v.innerHTML = tete('ferme-gpu', '🎮 Ferme de calcul GPU', 'Un processeur graphique (GPU) possède des milliers de petits cœurs : parfait pour les calculs répétitifs en parallèle (IA, rendu, hachage). Sa limite, c\'est sa mémoire vidéo (VRAM) : un travail qui n\'y tient pas ne démarre pas.') + bulle(msg) +
          `<div class="grid2"><div class="card"><h3>📋 Travaux en attente</h3><div class="cc-jobs">${GJ.map(([n, vr], i) => s.pl[i] == null ? `<button class="btn ${sel === i ? 'primary' : ''}" data-j="${i}">${n} · ${vr} Go</button>` : '').join('') || '✔ Tous les travaux tournent.'}</div>
              <div class="ia-gpus">${GPUS.map(([g, vr]) => { const u = utilise(g); return `<button class="card ia-gpu" data-g="${g}"><b>${g.toUpperCase()}</b> <small>${vr} Go</small>${jauge(u, vr, `${u} / ${vr} Go`)}${GJ.map((j, i) => s.pl[i] === g ? `<span class="ia-tag" data-ret="${i}">${j[0].split(' ')[0]} ✕</span>` : '').join('')}</button>`; }).join('')}</div>
              <button class="btn" id="gp-rz">↺ Vider</button></div>
            <div class="card"><h3>⚡ CPU contre GPU</h3><label class="sx-l">Cœurs GPU : <b>${s.cu}</b><input type="range" min="256" max="16384" step="256" value="${s.cu}" id="gp-cu"></label>
              <p>Calculer 10 milliards d'opérations identiques :</p><div class="stats ia-st"><div class="stat"><b>${fr((1e10 / (16 * 4e9)).toFixed(2))} s</b><span>CPU 16 cœurs à 4 GHz</span></div><div class="stat"><b>${fr((1e10 / (s.cu * 1.8e9)).toFixed(3))} s</b><span>GPU ${s.cu} cœurs à 1,8 GHz</span></div></div>
              <p class="hint">Modèle très simplifié : un cœur GPU est bien moins capable qu'un cœur CPU, mais pour une tâche découpable en morceaux identiques, le nombre l'emporte. Pour une tâche séquentielle, le CPU reste meilleur. En sécurité, c'est aussi ce qui rend les mots de passe courts cassables : d'où les fonctions de hachage lentes comme bcrypt ou Argon2.</p></div></div>`;
        H.$$('[data-j]', v).forEach(b => b.onclick = () => { sel = +b.dataset.j; draw(); });
        H.$$('[data-ret]', v).forEach(b => b.onclick = e => { e.stopPropagation(); const s2 = lire(K, { pl: {} }); delete s2.pl[b.dataset.ret]; ecrire(K, s2); draw(); });
        H.$$('[data-g]', v).forEach(b => b.onclick = () => { if (sel == null) return; const s2 = lire(K, { pl: {} }), g = b.dataset.g, cap = GPUS.find(x => x[0] === g)[1], u = GJ.filter((j, i) => s2.pl[i] === g).reduce((a, j) => a + j[1], 0); if (u + GJ[sel][1] > cap) return draw(['faute', `✘ Mémoire insuffisante sur ${g.toUpperCase()} : ${u + GJ[sel][1]} Go demandés pour ${cap} Go.`]); s2.pl[sel] = g; sel = null; ecrire(K, s2); if (GJ.every((j, i) => s2.pl[i] != null)) { earn('gpu'); gagner('gpu', 10); log('Ferme GPU : six travaux placés'); return draw(['ok', '✔ Tous les travaux tournent sans dépasser la VRAM.']); } draw(); });
        H.$('#gp-rz', v).onclick = () => { const s2 = lire(K, {}); s2.pl = {}; ecrire(K, s2); sel = null; draw(); };
        H.$('#gp-cu', v).oninput = e => { const s2 = lire(K, {}); s2.cu = +e.target.value; ecrire(K, s2); draw(); };
      };
      draw();
    },
  });

  /* ======================= 33. STOCKAGE MAGNÉTIQUE ======================= */
  H.view('bandotheque', {
    title: 'Salle de stockage magnétique', icon: 'bandotheque', sub: 'Robot de bandes LTO et rotation des sauvegardes', zone: 'Informatique avancée',
    render(v) {
      const K = 'h51-bandotheque';
      const fentes = Array.from({ length: 24 }, (_, i) => { const t = ['Q', 'H', 'M'][i % 3], n = 100 + ((i * 37) % 90); return { code: `H51${String(n).padStart(3, '0')}L9`, t }; });
      const demande = () => fentes[hash('bd' + jour()) % 24].code;
      const draw = msg => {
        const s = lire(K, { to: 120, cp: 2.5, trouve: '', bras: null }), natif = 18, eff = natif * s.cp, n = Math.ceil(s.to / eff);
        const rot = ordre(v, 'h51-bandes-gfs', ['Sauvegarde quotidienne (fils), gardée 1 semaine', 'Sauvegarde hebdomadaire (père), gardée 1 mois', 'Sauvegarde mensuelle (grand-père), gardée 1 an', 'Bande mensuelle sortie du robot et envoyée hors site'], () => { gagner('gfs', 6); log('Bandothèque : rotation GFS comprise'); });
        v.innerHTML = tete('bandotheque', '📼 Salle de stockage magnétique', 'Les bandes magnétiques LTO sont toujours là : peu chères, très durables (30 ans) et, une fois sorties du robot, totalement hors ligne. Une cartouche LTO-9 contient 18 To en natif, davantage avec la compression. Un bras robotisé va chercher les cartouches par leur code-barres.') + bulle(msg) +
          `<div class="grid2"><div class="card"><h3>🤖 Le robot</h3><p>Demande du jour : restaurer la bande <code>${demande()}</code>. Trouve sa fente.</p><div class="ia-robot">${fentes.map((f, i) => `<button class="ia-bande ia-${f.t} ${s.bras === i ? 'bras' : ''}" data-f="${i}"><small>${i + 1}</small>${f.code}</button>`).join('')}</div><p class="hint">Q : quotidienne · H : hebdomadaire · M : mensuelle. ${s.trouve === jour() ? '✅ Bande du jour chargée dans le lecteur.' : ''}</p></div>
            <div class="card"><h3>🧮 Combien de cartouches ?</h3><label class="sx-l">Données à sauvegarder : <b>${s.to} To</b><input type="range" min="10" max="1000" step="10" value="${s.to}" data-k="to"></label><label class="sx-l">Taux de compression : <b>${fr(s.cp)} : 1</b><input type="range" min="1" max="3" step=".5" value="${s.cp}" data-k="cp"></label>
              <div class="stats ia-st"><div class="stat"><b>${n}</b><span>cartouches LTO-9 (${fr(eff)} To chacune)</span></div><div class="stat"><b>${fr((s.to * 1e6 / 400 / 3600).toFixed(1))} h</b><span>d'écriture à 400 Mo/s (un lecteur)</span></div></div>
              <p class="hint">Des données déjà compressées ou chiffrées ne se compressent plus : compte alors sur 1 : 1.</p>
              <h3>🔁 Rotation grand-père / père / fils</h3>${rot.html}</div></div>`;
        rot.lier(draw);
        H.$$('[data-k]', v).forEach(c => c.oninput = () => { const s2 = lire(K, {}); s2[c.dataset.k] = +c.value; ecrire(K, s2); draw(); });
        H.$$('[data-f]', v).forEach(b => b.onclick = () => { const s2 = lire(K, {}), i = +b.dataset.f; s2.bras = i; if (fentes[i].code !== demande()) { ecrire(K, s2); return draw(['faute', `✘ Fente ${i + 1} : ${fentes[i].code}, ce n'est pas la bonne.`]); } s2.trouve = jour(); ecrire(K, s2); earn('bandotheque'); gagner('bande-' + jour(), 5); log(`Bandothèque : bande ${fentes[i].code} chargée`); draw(['ok', `✔ Le bras charge ${fentes[i].code} dans le lecteur.`]); });
      };
      draw();
    },
  });

  /* ======================= 34. SAUVEGARDE HORS LIGNE ======================= */
  const SUP = [['nas', '🗄️ NAS dans le réseau, monté en partage', false], ['cloud', '☁️ Cloud synchronisé en continu', false], ['immu', '🔒 Stockage objet immuable (verrouillage 30 jours)', true], ['bande', '📼 Bande sortie du robot, au coffre', true], ['usb', '💽 Disque USB branché en permanence au serveur', false], ['coffre', '🏦 Disque déconnecté, dans un autre bâtiment', true]];
  H.view('sauvegarde-hors-ligne', {
    title: 'Centre de sauvegarde hors ligne', icon: 'sauvegarde-hors-ligne', sub: 'Air gap, immuabilité, RPO et RTO', zone: 'Informatique avancée',
    render(v) {
      const K = 'h51-sauv-hl', D = { choix: {}, attaque: false, freq: 24, debit: 500, vol: 20 };
      const draw = msg => {
        const s = lire(K, D);
        const rpo = s.freq, rto = s.vol * 1e6 / s.debit / 3600, okR = rpo <= 4 && rto <= 8;
        v.innerHTML = tete('sauvegarde-hors-ligne', '🏦 Centre de sauvegarde hors ligne', 'Un rançongiciel chiffre tout ce qu\'il peut atteindre, y compris les sauvegardes branchées au réseau. La dernière ligne de défense est une copie qu\'il ne peut ni joindre (hors ligne, « air gap ») ni modifier (immuable).') + bulle(msg) +
          `<div class="grid2"><div class="card"><h3>🦠 Qui survit au rançongiciel ?</h3><p class="hint">Choisis les supports que tu gardes, puis lance l'attaque.</p>${SUP.map(([id, n, sur]) => `<label class="rc-l ${s.attaque ? (sur ? 'ia-sur' : 'ia-mort') : ''}"><input type="checkbox" data-c="${id}" ${s.choix[id] ? 'checked' : ''} ${s.attaque ? 'disabled' : ''}> ${n} ${s.attaque ? (sur ? '✔ intact' : '✘ chiffré') : ''}</label>`).join('')}
              ${s.attaque ? `<p>${SUP.some(x => s.choix[x[0]] && x[2]) ? '✔ Au moins une copie a survécu : la restauration est possible.' : '✘ Toutes tes sauvegardes sont chiffrées.'}</p><button class="btn" id="sh-rz">↺ Recommencer</button>` : '<button class="btn primary" id="sh-go">🦠 Lancer l\'attaque</button>'}</div>
            <div class="card"><h3>⏱️ RPO et RTO</h3><p><b>RPO</b> : combien de données on accepte de perdre (le temps depuis la dernière sauvegarde). <b>RTO</b> : combien de temps on accepte d'être arrêté. Objectif du hangar : RPO ≤ 4 h et RTO ≤ 8 h.</p>
              <label class="sx-l">Sauvegarde toutes les <b>${s.freq} h</b><input type="range" min="1" max="48" value="${s.freq}" data-k="freq"></label><label class="sx-l">Volume à restaurer : <b>${s.vol} To</b><input type="range" min="1" max="50" value="${s.vol}" data-k="vol"></label><label class="sx-l">Débit de restauration : <b>${s.debit} Mo/s</b><input type="range" min="100" max="2000" step="100" value="${s.debit}" data-k="debit"></label>
              <div class="stats ia-st"><div class="stat"><b style="color:${rpo <= 4 ? '#6fcf7f' : '#eb5757'}">${rpo} h</b><span>RPO : perte maximale</span></div><div class="stat"><b style="color:${rto <= 8 ? '#6fcf7f' : '#eb5757'}">${fr(rto.toFixed(1))} h</b><span>RTO : durée de restauration</span></div></div><p>${okR ? '✅ Objectifs tenus.' : 'Objectifs pas encore tenus.'}</p></div></div>`;
        H.$$('[data-c]', v).forEach(c => c.onchange = () => { const s2 = lire(K, D); s2.choix[c.dataset.c] = c.checked; ecrire(K, s2); });
        const go = H.$('#sh-go', v); if (go) go.onclick = () => { const s2 = lire(K, D); s2.attaque = true; ecrire(K, s2); const sur = SUP.filter(x => s2.choix[x[0]] && x[2]).length; if (sur >= 2) { earn('air-gap'); gagner('airgap', 8); log('Sauvegarde hors ligne : deux copies ont survécu au rançongiciel'); } draw(sur ? ['ok', `✔ ${sur} copie(s) intacte(s).`] : ['faute', '✘ Rien n\'a survécu : tout était joignable par le réseau.']); };
        const rz = H.$('#sh-rz', v); if (rz) rz.onclick = () => { const s2 = lire(K, D); s2.attaque = false; s2.choix = {}; ecrire(K, s2); draw(); };
        H.$$('[data-k]', v).forEach(c => c.oninput = () => { const s2 = lire(K, D); s2[c.dataset.k] = +c.value; ecrire(K, s2); const r2 = s2.vol * 1e6 / s2.debit / 3600; if (s2.freq <= 4 && r2 <= 8 && gagner('rpo-rto', 6)) { earn('rpo-rto'); log('Sauvegarde : RPO et RTO tenus'); } draw(); });
      };
      draw();
    },
  });

  /* ======================= 35. RÉPLICATION ======================= */
  const APPS_R = [['paie', 'Paiements des clients (aucune perte tolérée), site de secours à 8 km', 'sync', 'À 8 km, la synchrone ajoute moins de 0,1 ms par écriture : aucune perte possible, coût négligeable.'],
    ['archives', 'Archives des rapports, copie à Marseille (750 km)', 'async', 'À 750 km, chaque écriture synchrone attendrait 7,5 ms de plus : l\'asynchrone suffit pour des archives.'],
    ['siem', 'Journaux du SIEM vers le cloud (1 200 km)', 'async', 'Volume énorme et distance : asynchrone, en acceptant de perdre quelques secondes en cas de sinistre.'],
    ['coffre', 'Coffre à secrets, deux salles du même bâtiment', 'sync', 'Distance minime et données critiques : synchrone.']];
  H.view('replication', {
    title: 'Salle de réplication des données', icon: 'replication', sub: 'Synchrone, asynchrone et distance', zone: 'Informatique avancée',
    render(v) {
      const K = 'h51-replication';
      const draw = msg => {
        const s = lire(K, { km: 50, ops: 200, rep: {} }), rtt = s.km * 2 / 200000 * 1000, lagS = Math.max(.5, s.km / 200);
        v.innerHTML = tete('replication', '🔁 Salle de réplication des données', 'Les données du hangar sont copiées en permanence vers un second site. En réplication synchrone, chaque écriture attend la confirmation de l\'autre site : aucune perte, mais chaque écriture paie l\'aller-retour. En asynchrone, on n\'attend pas : rapide, mais les dernières secondes peuvent être perdues lors d\'un sinistre.') + bulle(msg) +
          `<div class="grid2"><div class="card"><h3>📏 L'effet de la distance</h3><label class="sx-l">Distance entre les sites : <b>${s.km} km</b><input type="range" min="1" max="1500" value="${s.km}" data-k="km"></label><label class="sx-l">Écritures par seconde : <b>${s.ops}</b><input type="range" min="10" max="2000" step="10" value="${s.ops}" data-k="ops"></label>
              <div class="stats ia-st"><div class="stat"><b>+${fr(rtt.toFixed(2))} ms</b><span>par écriture en synchrone (la lumière fait environ 200 000 km/s dans la fibre)</span></div><div class="stat"><b>≈ ${Math.round(lagS * s.ops).toLocaleString('fr-FR')}</b><span>écritures perdues en asynchrone (retard ≈ ${fr(lagS.toFixed(1))} s)</span></div></div>
              <svg viewBox="0 0 420 90" class="ins-svg"><rect width="420" height="90" fill="#0d1218"/><rect x="10" y="25" width="70" height="40" rx="5" fill="#262c35" stroke="${C}"/><text x="45" y="50" text-anchor="middle" fill="#e6edf3" font-size="11">Site A</text><rect x="340" y="25" width="70" height="40" rx="5" fill="#262c35" stroke="${C}"/><text x="375" y="50" text-anchor="middle" fill="#e6edf3" font-size="11">Site B</text><line x1="80" y1="45" x2="340" y2="45" stroke="${C}" stroke-dasharray="6 4" class="ia-flux"/><text x="210" y="38" text-anchor="middle" fill="#9aa5b1" font-size="10">${s.km} km</text></svg></div>
            <div class="card"><h3>🎯 Quel mode pour chaque application ?</h3>${APPS_R.map(([id, n, b, ex]) => { const r = s.rep[id]; return `<div class="nac-a ${r ? (r === b ? 'bon' : 'faux') : ''}"><div>${n}</div><div>${r ? `<b>${r === b ? '✔' : '✘'} ${b === 'sync' ? 'Synchrone' : 'Asynchrone'}</b><br><small class="hint">${ex}</small>` : `<button class="btn" data-r="${id}|sync">Synchrone</button> <button class="btn" data-r="${id}|async">Asynchrone</button>`}</div></div>`; }).join('')}
              ${APPS_R.every(a => s.rep[a[0]]) ? '<button class="btn" id="rp-rz">↺ Recommencer</button>' : ''}</div></div>`;
        H.$$('[data-k]', v).forEach(c => c.oninput = () => { const s2 = lire(K, {}); s2[c.dataset.k] = +c.value; ecrire(K, s2); draw(); });
        H.$$('[data-r]', v).forEach(b => b.onclick = () => { const [id, m] = b.dataset.r.split('|'), s2 = lire(K, { rep: {} }); s2.rep[id] = m; ecrire(K, s2); if (APPS_R.every(a => s2.rep[a[0]])) { const ok = APPS_R.every(a => s2.rep[a[0]] === a[2]); if (ok) { earn('replication'); gagner('replication', 8); log('Réplication : bon mode pour chaque application'); } return draw(ok ? ['ok', '✔ Les quatre choix sont justes.'] : ['faute', 'Terminé avec des erreurs : lis les explications.']); } draw(); });
        const rz = H.$('#rp-rz', v); if (rz) rz.onclick = () => { const s2 = lire(K, {}); s2.rep = {}; ecrire(K, s2); draw(); };
      };
      draw();
    },
  });

  /* ======================= 36. CONTENEURS ======================= */
  const DF = [['FROM node:latest', 'latest', 'Tag « latest » : l\'image peut changer à chaque build. Il faut une version fixée (ou un condensat sha256).'], ['WORKDIR /app', '', ''], ['COPY . .', 'copy', 'Copie tout le dossier, y compris .git et .env : il faut un .dockerignore ou copier seulement le nécessaire.'], ['ENV API_KEY=sk-prod-7f3a91', 'secret', 'Secret écrit dans l\'image : il reste lisible dans ses couches. On le passe à l\'exécution via un gestionnaire de secrets.'], ['RUN npm install', '', ''], ['EXPOSE 3000', '', ''], ['USER root', 'root', 'Le conteneur tourne en root : en cas d\'évasion, l\'attaquant est root. Il faut un utilisateur non privilégié.'], ['CMD ["node", "server.js"]', '', '']];
  H.view('conteneurs', {
    title: 'Centre de gestion des conteneurs', icon: 'conteneurs', sub: 'Orchestration, auto-réparation et images sûres', zone: 'Informatique avancée',
    render(v) {
      const K = 'h51-conteneurs', D = { rep: 3, pods: null, ver: 'v1', maj: false, df: {} };
      const draw = msg => {
        const s = lire(K, D); if (!s.pods) { s.pods = Array.from({ length: s.rep }, (_, i) => ({ id: 'web-' + (hash('p' + i + Date.now()) % 9000 + 1000).toString(36), ver: s.ver, etat: 'ok' })); ecrire(K, s); }
        const pret = s.pods.filter(p => p.etat === 'ok').length;
        v.innerHTML = tete('conteneurs', '📦 Centre de gestion des conteneurs', 'Les applications du hangar tournent dans des conteneurs gérés par un orchestrateur (comme Kubernetes). On ne lui dit pas « lance ce conteneur » mais « je veux 3 copies du site web » : il crée, remplace et met à jour les copies (les pods) tout seul pour respecter cet état voulu.') + bulle(msg) +
          `<div class="grid2"><div class="card"><h3>🕹️ Déploiement « site-web »</h3><label class="sx-l">Copies voulues (replicas) : <b>${s.rep}</b><input type="range" min="1" max="8" value="${s.rep}" id="ct-rep"></label>
              <div class="stats ia-st"><div class="stat"><b>${pret} / ${s.rep}</b><span>pods prêts</span></div><div class="stat"><b>${s.ver}</b><span>version déployée</span></div></div>
              <div class="ia-pods">${s.pods.map((p, i) => `<div class="ia-pod ${p.etat}"><b>📦 ${p.id}</b><small>${p.ver} · ${p.etat === 'ok' ? '🟢 en marche' : p.etat === 'mort' ? '💥 planté' : '⏳ démarrage'}</small>${p.etat === 'ok' ? `<button class="btn" data-kill="${i}">💥 Tuer</button>` : ''}</div>`).join('')}</div>
              <div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn" id="ct-maj">⬆ Mise à jour progressive vers ${s.ver === 'v1' ? 'v2' : 'v1'}</button></div><p class="hint">Tue un pod : l'orchestrateur constate l'écart avec l'état voulu et en recrée un. La mise à jour progressive remplace les pods un par un, sans coupure.</p></div>
            <div class="card"><h3>🐳 Relire le Dockerfile</h3><p class="hint">Clique les 4 lignes qui posent un problème de sécurité.</p><pre class="ia-df">${DF.map(([l, k], i) => `<span class="${s.df[i] ? (k ? 'bon' : 'faux') : ''}" data-df="${i}">${esc(l)}</span>`).join('\n')}</pre>${DF.map(([l, k, ex], i) => s.df[i] && k ? `<p class="hint">✔ <code>${esc(l)}</code> : ${ex}</p>` : s.df[i] ? `<p class="hint">✘ <code>${esc(l)}</code> : rien d'anormal ici.</p>` : '').join('')}<button class="btn" id="ct-dfz">↺</button></div></div>`;
        const s2f = () => lire(K, D);
        H.$('#ct-rep', v).oninput = e => { const s2 = s2f(), n = +e.target.value; while (s2.pods.length < n) s2.pods.push({ id: 'web-' + (hash('n' + Math.random()) % 9000 + 1000).toString(36), ver: s2.ver, etat: 'ok' }); s2.pods = s2.pods.slice(0, n); s2.rep = n; ecrire(K, s2); draw(); };
        H.$$('[data-kill]', v).forEach(b => b.onclick = () => { const s2 = s2f(), i = +b.dataset.kill; s2.pods[i].etat = 'mort'; ecrire(K, s2); draw(['faute', `💥 ${s2.pods[i].id} a planté. L'orchestrateur réagit…`]);
          setTimeout(() => { const s3 = s2f(); s3.pods[i] = { id: 'web-' + (hash('r' + Math.random()) % 9000 + 1000).toString(36), ver: s3.ver, etat: 'boot' }; ecrire(K, s3); if (location.hash.slice(1) === 'conteneurs') draw(); setTimeout(() => { const s4 = s2f(); if (s4.pods[i]) s4.pods[i].etat = 'ok'; ecrire(K, s4); if (gagner('autorep', 5)) { earn('auto-reparation'); log('Conteneurs : pod recréé automatiquement'); } if (location.hash.slice(1) === 'conteneurs') draw(['ok', '✔ Un nouveau pod a remplacé celui qui avait planté.']); }, 900); }, 700); });
        H.$('#ct-maj', v).onclick = () => { const s2 = s2f(); s2.ver = s2.ver === 'v1' ? 'v2' : 'v1'; ecrire(K, s2); let i = 0; const pas = () => { const s3 = s2f(); if (i >= s3.pods.length) { log(`Conteneurs : mise à jour progressive vers ${s3.ver}`); return location.hash.slice(1) === 'conteneurs' && draw(['ok', `✔ Tous les pods sont en ${s3.ver}, sans coupure.`]); } s3.pods[i] = { id: 'web-' + (hash('u' + Math.random()) % 9000 + 1000).toString(36), ver: s3.ver, etat: 'ok' }; ecrire(K, s3); i++; if (location.hash.slice(1) === 'conteneurs') draw(); setTimeout(pas, 450); }; pas(); };
        H.$$('[data-df]', v).forEach(b => b.onclick = () => { const s2 = s2f(); s2.df[b.dataset.df] = 1; ecrire(K, s2); if (DF.every(([, k], i) => !k || s2.df[i]) && gagner('dockerfile', 8)) { earn('dockerfile'); log('Conteneurs : 4 failles du Dockerfile repérées'); return draw(['ok', '✔ Les quatre problèmes sont repérés.']); } draw(); });
        H.$('#ct-dfz', v).onclick = () => { const s2 = s2f(); s2.df = {}; ecrire(K, s2); draw(); };
      };
      draw();
    },
  });

  /* ======================= 37. SYSTÈMES EMBARQUÉS ======================= */
  const QE = [['Le port de débogage JTAG est resté actif sur la carte de production. Le risque ?', ['Lire le firmware et ses secrets, voire le modifier', 'Aucun, il ne sert qu\'aux développeurs', 'La carte chauffe plus'], 0, 'Un port de débogage ouvert donne souvent un accès complet à la mémoire. On le désactive (fusibles) en production.'],
    ['À quoi sert le démarrage sécurisé (secure boot) ?', ['Refuser de lancer un firmware qui n\'est pas signé par le fabricant', 'Démarrer plus vite', 'Chiffrer les communications'], 0, 'La puce vérifie la signature du firmware avant de l\'exécuter : un firmware modifié est refusé.'],
    ['Le firmware contient un mot de passe administrateur identique sur tous les appareils. Le problème ?', ['Le trouver sur un appareil les ouvre tous', 'Aucun, il est compilé donc invisible', 'Il prend trop de place'], 0, 'Les chaînes de caractères se lisent facilement dans un binaire. Il faut un secret unique par appareil.']];
  H.view('embarque', {
    title: 'Laboratoire de systèmes embarqués', icon: 'embarque', sub: 'Registres, bits et sécurité des microcontrôleurs', zone: 'Informatique avancée',
    render(v) {
      const K = 'h51-embarque', D = { port: 0, n: 0, faits: 0 }, CIBLES = [0b10100101, 0b11110000, 0b00111100, 0b10000001, 0b01010101];
      const draw = msg => {
        const s = lire(K, D), cible = CIBLES[s.n % CIBLES.length];
        const q = quiz(v, 'h51-embarque-quiz', QE, () => { if (gagner('emb-quiz', 6)) earn('firmware-sur'); });
        const leds = val => [...Array(8)].map((_, i) => 7 - i).map(b => `<i class="${val >> b & 1 ? 'on' : ''}" title="bit ${b}"></i>`).join('');
        v.innerHTML = tete('embarque', '🔧 Laboratoire de systèmes embarqués', 'Une carte à microcontrôleur pilote 8 LED par un registre de 8 bits, PORTB : chaque bit allume ou éteint une LED. En embarqué, on manipule ces bits avec des opérations logiques : OU pour allumer (|=), ET avec l\'inverse pour éteindre (&= ~), OU exclusif pour inverser (^=).') + bulle(msg) +
          `<div class="grid2"><div class="card"><h3>💡 Le registre PORTB</h3><div class="ia-leds">${leds(s.port)}</div><p class="ia-reg">PORTB = <b>0b${s.port.toString(2).padStart(8, '0')}</b> = <b>0x${s.port.toString(16).padStart(2, '0').toUpperCase()}</b> = ${s.port}</p>
              <div class="row" style="gap:6px;flex-wrap:wrap;align-items:center"><select id="em-op"><option value="or">PORTB |= masque (allumer)</option><option value="and">PORTB &amp;= ~masque (éteindre)</option><option value="xor">PORTB ^= masque (inverser)</option><option value="set">PORTB = valeur</option></select><input id="em-m" placeholder="0x0F ou 0b1010" style="width:130px"><button class="btn primary" id="em-go">▶ Exécuter</button><button class="btn" id="em-0">PORTB = 0</button></div>
              <h4>🎯 Motif à afficher (${s.faits} réussi(s))</h4><div class="ia-leds cible">${leds(cible)}</div><p class="hint">Écris l'instruction qui donne exactement ce motif (en hexadécimal ou en binaire).</p></div>
            <div class="card"><h3>🔐 Sécurité du firmware</h3>${q.html}</div></div>`;
        q.lier(draw);
        const num = t => { t = t.trim().toLowerCase(); const n = t.startsWith('0x') ? parseInt(t.slice(2), 16) : t.startsWith('0b') ? parseInt(t.slice(2), 2) : parseInt(t, 10); return Number.isFinite(n) && n >= 0 && n <= 255 ? n : null; };
        H.$('#em-go', v).onclick = () => { const m = num(H.$('#em-m', v).value), op = H.$('#em-op', v).value; if (m == null) return draw(['faute', '✘ Valeur invalide : entre 0 et 255, par exemple 0x3C ou 0b00111100.']); const s2 = lire(K, D); s2.port = op === 'or' ? s2.port | m : op === 'and' ? s2.port & ~m & 255 : op === 'xor' ? s2.port ^ m : m; let ms = null; if (s2.port === CIBLES[s2.n % CIBLES.length]) { s2.faits++; s2.n++; if (s2.faits >= 3) earn('registres'); gagner('reg-' + s2.faits, 3); log('Embarqué : motif de LED obtenu'); ms = ['ok', '✔ Motif obtenu ! Un nouveau motif t\'attend.']; } ecrire(K, s2); draw(ms); };
        H.$('#em-0', v).onclick = () => { const s2 = lire(K, D); s2.port = 0; ecrire(K, s2); draw(); };
      };
      draw();
    },
  });

  /* ======================= 38. TESTS DE COMPATIBILITÉ ======================= */
  const ENV = ['Debian 12', 'Ubuntu 24.04', 'Windows 11', 'macOS 15', 'Android 15'], LOG = ['HashLab', 'LogHunter', 'Agent SOC', 'Console web'];
  const KO = { 'HashLab|Windows 11': 'Le chemin /tmp est codé en dur : il n\'existe pas sous Windows.', 'Agent SOC|macOS 15': 'Le pilote réseau n\'est pas signé : macOS refuse de le charger.', 'Console web|Android 15': 'Un tableau trop large : affichage cassé sur petit écran.', 'LogHunter|Debian 12': 'Python 3.11 sur Debian 12, alors que le script utilise une syntaxe de Python 3.12.' };
  const SV = [['^1.4.2', ['1.9.0', '2.0.0', '1.4.1'], 0, '^ autorise les versions mineures et correctives de la même majeure : 1.x.x à partir de 1.4.2.'], ['~1.4.2', ['1.4.9', '1.5.0', '2.0.0'], 0, '~ n\'autorise que les correctifs : 1.4.x à partir de 1.4.2.'], ['Une bibliothèque passe de 3.2.1 à 4.0.0. Cela signale…', ['Un changement incompatible possible', 'Une simple correction de bug', 'Une nouvelle fonctionnalité compatible'], 0, 'Version sémantique MAJEURE.MINEURE.CORRECTIF : la majeure change quand la compatibilité est cassée.']];
  H.view('compatibilite', {
    title: 'Salle de tests de compatibilité', icon: 'compatibilite', sub: 'Matrice de tests et versions sémantiques', zone: 'Informatique avancée',
    render(v) {
      const K = 'h51-compat';
      const draw = msg => {
        const s = lire(K, { teste: {}, ok: false }), n = Object.keys(s.teste).length, trouves = Object.keys(KO).filter(k => s.teste[k]).length;
        const q = quiz(v, 'h51-semver', SV.map(([a, ch, b, ex]) => [a.startsWith('^') || a.startsWith('~') ? `Dépendance « ${a} » : quelle version est acceptée ?` : a, ch, b, ex]), () => { if (gagner('semver', 6)) earn('semver'); });
        v.innerHTML = tete('compatibilite', '🧪 Salle de tests de compatibilité', 'Avant chaque version, les logiciels du hangar passent sur un banc d\'essai : plusieurs systèmes, plusieurs versions. Un programme qui marche sur la machine du développeur peut échouer ailleurs : chemins de fichiers, versions de langage, signatures, tailles d\'écran.') + bulle(msg) +
          `<div class="card"><h3>🧮 Matrice de tests</h3><p class="hint">Lance chaque test (clique une case). Trouve les 4 incompatibilités.</p><div style="overflow-x:auto"><table class="sc-tab ia-mat"><tr><th></th>${ENV.map(e => `<th>${e}</th>`).join('')}</tr>${LOG.map(l => `<tr><th>${l}</th>${ENV.map(e => { const k = l + '|' + e, t = s.teste[k]; return `<td><button class="ia-case ${t ? (KO[k] ? 'ko' : 'ok') : ''}" data-t="${k}" title="${t && KO[k] ? esc(KO[k]) : ''}">${t ? (KO[k] ? '✘' : '✔') : '▶'}</button></td>`; }).join('')}</tr>`).join('')}</table></div>
            <p>${n} / ${ENV.length * LOG.length} tests · ${trouves} / 4 incompatibilités</p>${Object.keys(KO).filter(k => s.teste[k]).map(k => `<p class="hint">✘ <b>${k.replace('|', ' sur ')}</b> : ${KO[k]}</p>`).join('')}<button class="btn" id="cp-all">⚡ Tout lancer</button> <button class="btn" id="cp-rz">↺</button></div>
          <div class="card"><h3>🔢 Versions sémantiques</h3>${q.html}</div>`;
        q.lier(draw);
        const fin = s2 => { if (Object.keys(KO).every(k => s2.teste[k]) && gagner('matrice', 8)) { earn('testeur'); log('Compatibilité : quatre incompatibilités trouvées'); return true; } };
        H.$$('[data-t]', v).forEach(b => b.onclick = () => { const s2 = lire(K, { teste: {} }); s2.teste[b.dataset.t] = 1; ecrire(K, s2); draw(fin(s2) ? ['ok', '✔ Les quatre incompatibilités sont trouvées.'] : null); });
        H.$('#cp-all', v).onclick = () => { const s2 = lire(K, { teste: {} }); LOG.forEach(l => ENV.forEach(e => s2.teste[l + '|' + e] = 1)); ecrire(K, s2); draw(['ok', '⚡ Toute la matrice a tourné, comme le fait une CI en parallèle (le badge se gagne en lançant les tests un par un).']); };
        H.$('#cp-rz', v).onclick = () => { ecrire(K, { teste: {} }); draw(); };
      };
      draw();
    },
  });

  /* ======================= 39. COMPILATION ======================= */
  const FICH = { 'config.h': [], 'util.h': [], 'util.c': ['util.h'], 'reseau.c': ['util.h', 'config.h'], 'crypto.c': ['config.h'], 'main.c': ['util.h'] };
  H.view('compilation', {
    title: 'Centre de compilation', icon: 'compilation', sub: 'Du code source au binaire, recompilation et builds reproductibles', zone: 'Informatique avancée',
    render(v) {
      const K = 'h51-compilation', modif = ['config.h', 'util.h'][hash(jour()) % 2];
      const attendus = Object.keys(FICH).filter(f => f.endsWith('.c') && FICH[f].includes(modif));
      const draw = msg => {
        const s = lire(K, { coche: {}, fait: '' });
        const o = ordre(v, 'h51-compil-ordre', ['Préprocesseur : inclut les .h et remplace les macros', 'Compilation : traduit le C en assembleur', 'Assemblage : produit les fichiers objets .o', 'Édition de liens : assemble les .o et les bibliothèques en exécutable', 'Signature du binaire et calcul de son empreinte'], () => { if (gagner('chaine', 6)) earn('compilateur'); log('Compilation : chaîne remise dans l\'ordre'); });
        v.innerHTML = tete('compilation', '⚙️ Centre de compilation', 'Ici, le code source des outils du hangar devient des programmes exécutables. Un outil comme make ne recompile que ce qui dépend d\'un fichier modifié. Et un build reproductible donne exactement le même binaire à partir des mêmes sources : n\'importe qui peut vérifier que rien n\'a été glissé en route.') + bulle(msg) +
          `<div class="grid2"><div class="card"><h3>🔗 La chaîne de compilation</h3>${o.html}</div>
            <div class="card"><h3>🧩 Qui faut-il recompiler ?</h3><p>Ce matin, <b><code>${modif}</code></b> a été modifié. Coche les fichiers .c à recompiler.</p><svg viewBox="0 0 400 170" class="ins-svg"><rect width="400" height="170" fill="#0d1218"/>${['config.h', 'util.h'].map((h, i) => `<rect x="${80 + i * 160}" y="12" width="90" height="26" rx="4" fill="${h === modif ? '#f2994a' : '#262c35'}"/><text x="${125 + i * 160}" y="30" text-anchor="middle" fill="#fff" font-size="11">${h}</text>`).join('')}${Object.keys(FICH).filter(f => f.endsWith('.c')).map((f, i) => `${FICH[f].map(h => `<line x1="${125 + (h === 'config.h' ? 0 : 160)}" y1="38" x2="${50 + i * 100}" y2="120" stroke="#4a5260"/>`).join('')}<rect x="${10 + i * 100}" y="120" width="80" height="26" rx="4" fill="#262c35" stroke="${C}"/><text x="${50 + i * 100}" y="138" text-anchor="middle" fill="#fff" font-size="11">${f}</text>`).join('')}</svg>
              ${Object.keys(FICH).filter(f => f.endsWith('.c')).map(f => `<label class="rc-l"><input type="checkbox" data-c="${f}" ${s.coche[f] ? 'checked' : ''}> ${f}</label>`).join('')}<button class="btn primary" id="cm-go">🔨 make</button> ${s.fait === jour() ? '✅' : ''}
              <h4>🔁 Build reproductible</h4><p class="hint">Le binaire publié et celui recompilé par l'équipe à partir des mêmes sources :</p><p><code>publié&nbsp;&nbsp;: 3f9a…c27e</code><br><code>recompilé : 3f9a…c27e</code> ✔ identiques : le binaire correspond bien au code publié.</p></div></div>`;
        o.lier(draw);
        H.$$('[data-c]', v).forEach(c => c.onchange = () => { const s2 = lire(K, { coche: {} }); s2.coche[c.dataset.c] = c.checked; ecrire(K, s2); });
        H.$('#cm-go', v).onclick = () => { const s2 = lire(K, { coche: {} }), ch = Object.keys(s2.coche).filter(f => s2.coche[f]).sort(), ok = ch.join() === [...attendus].sort().join(); if (!ok) return draw(['faute', `✘ Pas tout à fait : un .c se recompile s'il inclut ${modif}, et seulement dans ce cas.`]); s2.fait = jour(); ecrire(K, s2); if (gagner('make-' + jour(), 5)) { earn('make'); log(`Compilation : recompilation minimale après ${modif}`); } draw(['ok', `✔ make recompile ${attendus.join(', ')} puis refait l'édition de liens. Le reste est réutilisé.`]); };
      };
      draw();
    },
  });

  /* ======================= 40. SYSTÈMES DISTRIBUÉS ======================= */
  const NOEUDS = ['A', 'B', 'C', 'D', 'E'];
  H.view('distribues', {
    title: 'Laboratoire de systèmes distribués', icon: 'distribues', sub: 'Quorum, élection de chef et partitions réseau', zone: 'Informatique avancée',
    render(v) {
      const K = 'h51-distribues', D = { vivants: { A: 1, B: 1, C: 1, D: 1, E: 1 }, part: false, chef: 'A', terme: 1, val: 0, ecr: [] };
      const draw = msg => {
        const s = lire(K, D), groupes = s.part ? [['A', 'B'], ['C', 'D', 'E']] : [NOEUDS], quorum = 3;
        const grp = n => groupes.find(g => g.includes(n)), vivantsDe = g => g.filter(n => s.vivants[n]);
        const chefOk = s.chef && s.vivants[s.chef] && vivantsDe(grp(s.chef)).length >= quorum;
        const pos = { A: [200, 30], B: [360, 120], C: [300, 260], D: [100, 260], E: [40, 120] };
        v.innerHTML = tete('distribues', '🕸️ Laboratoire de systèmes distribués', 'Cinq serveurs gardent ensemble une même donnée, avec un protocole de consensus (comme Raft). Un chef reçoit les écritures et ne les valide que si une majorité (le quorum : 3 sur 5) les a enregistrées. Ainsi, même si deux serveurs tombent, le cluster continue, et deux moitiés coupées l\'une de l\'autre ne peuvent jamais écrire chacune de leur côté.') + bulle(msg) +
          `<div class="grid2"><div class="card"><svg viewBox="0 0 400 300" class="ins-svg"><rect width="400" height="300" fill="#0d1218"/>${NOEUDS.flatMap((a, i) => NOEUDS.slice(i + 1).map(b => grp(a) === grp(b) ? `<line x1="${pos[a][0]}" y1="${pos[a][1]}" x2="${pos[b][0]}" y2="${pos[b][1]}" stroke="#2c3946"/>` : '')).join('')}${s.part ? '<line x1="130" y1="0" x2="330" y2="300" stroke="#eb5757" stroke-width="3" stroke-dasharray="8 6"/><text x="250" y="70" fill="#eb5757" font-size="11">partition réseau</text>' : ''}
              ${NOEUDS.map(n => `<g data-n="${n}" style="cursor:pointer"><circle cx="${pos[n][0]}" cy="${pos[n][1]}" r="24" fill="${!s.vivants[n] ? '#3a2226' : n === s.chef && chefOk ? C : '#262c35'}" stroke="${n === s.chef ? '#f2c230' : '#4a5260'}" stroke-width="${n === s.chef ? 4 : 2}"/><text x="${pos[n][0]}" y="${pos[n][1] + 5}" text-anchor="middle" fill="#fff" font-size="15" font-weight="700">${s.vivants[n] ? n : '✕'}</text>${n === s.chef ? `<text x="${pos[n][0]}" y="${pos[n][1] - 30}" text-anchor="middle" font-size="14">👑</text>` : ''}</g>`).join('')}</svg>
              <p class="hint">Clique sur un serveur pour l'arrêter ou le redémarrer.</p></div>
            <div class="card"><div class="stats ia-st"><div class="stat"><b>${NOEUDS.filter(n => s.vivants[n]).length} / 5</b><span>serveurs en marche</span></div><div class="stat"><b>${chefOk ? '👑 ' + s.chef : '—'}</b><span>chef reconnu (terme ${s.terme})</span></div><div class="stat"><b>${s.val}</b><span>valeur validée</span></div></div>
              <div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn primary" id="ds-w">✍️ Écrire valeur + 1</button><button class="btn" id="ds-el">🗳️ Lancer une élection</button><button class="btn" id="ds-p">${s.part ? '🔗 Réparer le réseau' : '✂️ Couper le réseau (A-B | C-D-E)'}</button><button class="btn" id="ds-rz">↺</button></div>
              <ul class="cm-fil">${s.ecr.slice(0, 8).map(e => `<li>${e}</li>`).join('') || '<li class="hint">Aucun événement.</li>'}</ul>
              <p class="hint">Théorème CAP : quand le réseau se coupe, un système doit choisir entre rester disponible partout ou rester cohérent. Raft choisit la cohérence : le côté minoritaire refuse d'écrire.</p></div></div>`;
        const ev = (s2, t) => { s2.ecr.unshift(t); s2.ecr = s2.ecr.slice(0, 12); };
        H.$$('[data-n]', v).forEach(g => g.onclick = () => { const s2 = lire(K, D), n = g.dataset.n; s2.vivants[n] = s2.vivants[n] ? 0 : 1; ev(s2, `${n} ${s2.vivants[n] ? 'redémarre' : 's\'arrête'}`); ecrire(K, s2); draw(); });
        H.$('#ds-w', v).onclick = () => { const s2 = lire(K, D); if (!chefOk) { ev(s2, '✘ Écriture refusée : pas de chef avec un quorum.'); ecrire(K, s2); return draw(['faute', '✘ Écriture refusée : aucun chef ne voit une majorité de serveurs. Lance une élection.']); } s2.val++; ev(s2, `✔ ${s2.chef} valide la valeur ${s2.val} (copiée sur ${vivantsDe(grp(s2.chef)).length} serveurs)`); ecrire(K, s2); const tombes = NOEUDS.filter(n => !s2.vivants[n]).length; if (tombes === 2 && gagner('quorum', 8)) { earn('quorum'); log('Systèmes distribués : écriture validée malgré deux serveurs arrêtés'); } draw(['ok', `✔ Valeur ${s2.val} validée par le quorum.`]); };
        H.$('#ds-el', v).onclick = () => { const s2 = lire(K, D), cand = NOEUDS.filter(n => s2.vivants[n]); s2.terme++; const gagnant = cand.find(n => vivantsDe(groupes.find(g => g.includes(n))).length >= quorum); if (!gagnant) { s2.chef = ''; ev(s2, `🗳️ Terme ${s2.terme} : aucun candidat n'obtient 3 votes.`); ecrire(K, s2); return draw(['faute', 'Aucune majorité possible : le cluster attend, plutôt que de risquer deux chefs.']); } s2.chef = gagnant; ev(s2, `🗳️ Terme ${s2.terme} : ${gagnant} est élu chef`); ecrire(K, s2); if (s2.part && gagnant !== 'A' && gagnant !== 'B' && gagner('partition', 8)) { earn('partition'); log('Systèmes distribués : élection côté majoritaire pendant une partition'); } draw(['ok', `👑 ${gagnant} est élu chef${s2.part ? ' du côté majoritaire C-D-E' : ''}.`]); };
        H.$('#ds-p', v).onclick = () => { const s2 = lire(K, D); s2.part = !s2.part; ev(s2, s2.part ? '✂️ Le réseau est coupé entre A-B et C-D-E' : '🔗 Réseau réparé'); ecrire(K, s2); draw(); };
        H.$('#ds-rz', v).onclick = () => { ecrire(K, D); draw(); };
      };
      draw();
    },
  });
})();
