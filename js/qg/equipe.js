// Quêtes de la semaine et badge d'employé du hangar
(() => {
  /* ================= EXPÉRIENCE ET GRADE ================= */
  const GRADES = [[0, 'Stagiaire'], [150, 'Technicien'], [400, 'Analyste'], [800, 'Expert'], [1400, 'Chef d\'équipe'], [2200, 'Chef de hangar'], [3500, 'Légende du hangar']];
  const QKEY = 'h51-quetes';
  const qload = () => { try { return JSON.parse(localStorage.getItem(QKEY) || '{}'); } catch { return {}; } };
  const qsave = s => { try { localStorage.setItem(QKEY, JSON.stringify(s)); } catch {} };
  function xp() {
    const d = H.journal?.data || { badges: {}, stats: {}, events: [] }, q = qload();
    return Object.keys(d.badges).length * 50 + (d.stats.visited || []).length * 10 + Object.keys(q.faites || {}).length * 40 + (d.stats.pannes || 0) * 25 + Math.min(300, d.events.length);
  }
  function grade(x = xp()) {
    let i = 0; GRADES.forEach(([s], k) => { if (x >= s) i = k; });
    const next = GRADES[i + 1];
    return { nom: GRADES[i][1], niveau: i + 1, xp: x, prochain: next ? next[1] : null, reste: next ? next[0] - x : 0, pct: next ? Math.round((x - GRADES[i][0]) / (next[0] - GRADES[i][0]) * 100) : 100 };
  }

  /* ================= QUÊTES DE LA SEMAINE ================= */
  const lundi = () => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d; };
  const semaine = () => { const l = lundi(), j1 = new Date(l.getFullYear(), 0, 1); return l.getFullYear() + '-S' + String(Math.ceil(((l - j1) / 864e5 + j1.getDay() + 1) / 7)).padStart(2, '0'); };
  const evs = () => { const t = lundi().getTime(); return (H.journal?.data.events || []).filter(e => e.t >= t); };
  const compte = (type, re) => evs().filter(e => e.type === type && (!re || re.test(e.text))).length;
  const POOL = [
    { id: 'livrer', titre: n => `Livrer ${n} colis aux salles`, n: [10, 20, 30], val: () => compte('quai', /^Colis livré/) },
    { id: 'signaler', titre: n => `Signaler ${n} colis piégés au SOC`, n: [2, 3, 5], val: () => compte('quai', /suspect signalé/) },
    { id: 'salles', titre: n => `Ouvrir ${n} salles différentes`, n: [5, 8, 12], val: () => new Set(evs().filter(e => e.type === 'visite').map(e => e.text)).size },
    { id: 'pannes', titre: n => `Réparer ${n} panne(s) au sous-sol`, n: [1, 2, 3], val: () => compte('panne', /^Panne réparée/) },
    { id: 'arcade', titre: n => `Marquer ${n} points en une partie d'Hameçon Express`, n: [8, 12, 16], val: () => Math.max(0, ...evs().filter(e => e.type === 'arcade').map(e => +(e.text.match(/(\d+) points/) || [0, 0])[1])) },
    { id: 'parties', titre: n => `Jouer ${n} parties à la borne d'arcade`, n: [2, 3, 5], val: () => compte('arcade') },
    { id: 'cafes', titre: n => `Boire ${n} cafés à la cafétéria`, n: [3, 5, 8], val: () => compte('cafe') },
    { id: 'epingles', titre: n => `Épingler ${n} résultats au journal`, n: [2, 3, 5], val: () => compte('pin') },
    { id: 'garage', titre: n => `Faire ${n} entretiens au garage`, n: [2, 4, 6], val: () => compte('garage') },
    { id: 'foyer', titre: () => 'Laisser un message au Foyer', n: [1, 1, 1], val: () => compte('foyer') },
    { id: 'missions', titre: n => `Trouver ${n} indice(s) de mission`, n: [1, 2, 3], val: () => compte('mission', /indice/) },
    { id: 'repa', titre: n => `Réussir ${n} réparation(s) à l'atelier réparation`, n: [1, 2, 3], val: () => compte('reparation') },
    { id: 'capsules', titre: n => `Décoder ${n} capsules du pneumatique`, n: [2, 4, 6], val: () => compte('pneumatique') },
    { id: 'quiz', titre: n => `Répondre à ${n} questions de la borne quiz`, n: [3, 5, 10], val: () => compte('quiz') },
    { id: 'brassage', titre: n => `Câbler ${n} niveau(x) de la baie de brassage`, n: [1, 2, 3], val: () => compte('brassage') },
    { id: 'mots', titre: n => `Trouver ${n} mot(s) du jour`, n: [1, 2, 3], val: () => compte('motdujour', /trouvé/) },
    { id: 'tri', titre: n => `Trier ${n} palette(s) au point de collecte DEEE`, n: [1, 2, 3], val: () => compte('recyclage') },
    { id: 'reco', titre: n => `Envoyer ${n} fois le drone de reconnaissance`, n: [2, 4, 6], val: () => compte('reco') },
    { id: 'malware', titre: n => `Analyser ${n} fichier(s) au labo malware`, n: [1, 2, 4], val: () => compte('malware') },
    { id: 'labos', titre: n => `Valider ${n} étape(s) dans les labos DFIR, cloud ou AD`, n: [2, 4, 6], val: () => evs().filter(e => ['dfir', 'cloud', 'ad'].includes(e.type)).length },
    { id: 'atlas', titre: n => `Poser ${n} questions à Atlas`, n: [3, 5, 8], val: () => compte('atlas') },
  ];
  function quetes() {
    const w = semaine(), seed = [...w].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 17), pris = [], out = [];
    while (out.length < 3) {
      let i = (seed + out.length * 7) % POOL.length; while (pris.includes(POOL[i].id)) i = (i + 1) % POOL.length;
      const q = POOL[i]; pris.push(q.id);
      const n = q.n[(seed >> (out.length * 2)) % 3], v = Math.min(n, q.val());
      out.push({ cle: w + ':' + q.id, titre: q.titre(n), n, v, ok: v >= n, xp: 40 });
    }
    return out;
  }
  // vérifie les quêtes et distribue les récompenses une seule fois
  function verifier() {
    if (!H.journal) return;
    const s = qload(); s.faites ||= {}; let neuf = false;
    quetes().forEach(q => { if (q.ok && !s.faites[q.cle]) { s.faites[q.cle] = Date.now(); neuf = true; H.toast?.(`🎯 Quête accomplie : <b>${q.titre}</b><br><span class="hint" style="margin:0">+${q.xp} points d'expérience</span>`); H.journal.data.events.unshift({ t: Date.now(), at: new Date().toLocaleString('fr-FR'), type: 'quete', room: 'Quartier général', text: `Quête de la semaine accomplie : ${q.titre}` }); } });
    if (neuf) {
      qsave(s); H.journal.persist(); H.journal.earn('quete');
      if (quetes().every(q => s.faites[q.cle])) H.journal.earn('hebdo');
      const g = grade(); if (s.grade && g.niveau > s.grade) H.toast?.(`🎖️ Promotion ! Tu passes <b>${g.nom}</b>.`); s.grade = g.niveau; qsave(s);
    }
  }
  setInterval(verifier, 5000);

  H.view('quetes', {
    title: 'Quêtes', icon: 'quetes', sub: 'Trois défis qui changent chaque lundi',
    render(v) {
      verifier();
      const qs = quetes(), fin = new Date(lundi().getTime() + 7 * 864e5), j = Math.ceil((fin - Date.now()) / 864e5), s = qload(), g = grade();
      v.innerHTML = `<div class="room-head"><div><div class="stencil">Quartier général</div><h1>Quêtes de la semaine</h1><p>Chaque lundi, le chef de hangar affiche trois nouveaux défis au tableau. Chaque quête accomplie rapporte de l'expérience et fait monter ton grade sur ton badge d'employé.</p></div>${H.banner('quetes', '#f2c230')}</div>
        <div class="stats"><div class="stat"><b>${qs.filter(q => q.ok).length}/3</b><span>quêtes de la semaine ${semaine().split('-')[1]}</span></div><div class="stat"><b>${j} jour(s)</b><span>avant les nouvelles quêtes</span></div><div class="stat"><b>${Object.keys(s.faites || {}).length}</b><span>quêtes accomplies au total</span></div><div class="stat"><b>${g.nom}</b><span>${g.xp} points d'expérience</span></div></div>
        <div class="quetes">${qs.map((q, i) => `<div class="card quete ${q.ok ? 'ok' : ''}"><div class="q-num">${q.ok ? '✔' : i + 1}</div><div style="flex:1;min-width:0"><h3>${q.titre}</h3><div class="ax-jauge"><i style="width:${q.n ? q.v / q.n * 100 : 0}%"></i></div><p class="hint" style="margin:6px 0 0">${q.v} / ${q.n} · récompense : ${q.xp} points</p></div></div>`).join('')}</div>
        <p class="hint">Les quêtes comptent ce que tu fais depuis lundi. Les trois accomplies dans la même semaine débloquent le succès « Semaine parfaite ».</p>`;
    },
  });

  /* ================= BADGE D'EMPLOYÉ ================= */
  const BKEY = 'h51-badge';
  const bload = () => { try { return { casque: '#f2c230', tenue: '#2f80ed', peau: '#e8b48a', accessoire: 'aucun', service: 'Aile nord', ...JSON.parse(localStorage.getItem(BKEY) || '{}') }; } catch { return {}; } };
  const bsave = b => { try { localStorage.setItem(BKEY, JSON.stringify(b)); } catch {} };
  const CASQUES = ['#f2c230', '#eb5757', '#56ccf2', '#6fcf7f', '#bb6bd9', '#f2f2f2'];
  const TENUES = ['#2f80ed', '#3a4352', '#27ae60', '#c0392b', '#9b51e0', '#f2994a'];
  const PEAUX = ['#f6d5b8', '#e8b48a', '#c98b5e', '#a0673f', '#6b4423'];
  const ACCESS = [['aucun', 'Aucun'], ['lunettes', 'Lunettes'], ['casque-audio', 'Casque audio'], ['moustache', 'Moustache'], ['badge-or', 'Insigne doré']];
  const SERVICES = ['Aile nord', 'Aile ouest', 'Aile est', 'Aile sud', 'Formation', 'Quai de chargement', 'Sous-sol', 'Quartier général'];
  const hash = s => [...s].reduce((a, c) => (Math.imul(a, 31) + c.charCodeAt(0)) >>> 0, 2166136261);
  function avatar(b) {
    const acc = { lunettes: '<g fill="none" stroke="#1d1f22" stroke-width="2.5"><circle cx="40" cy="46" r="7"/><circle cx="60" cy="46" r="7"/><path d="M47 46h6"/></g>', 'casque-audio': '<path d="M26 48a24 24 0 0 1 48 0" fill="none" stroke="#1d1f22" stroke-width="4"/><rect x="21" y="44" width="9" height="14" rx="3" fill="#1d1f22"/><rect x="70" y="44" width="9" height="14" rx="3" fill="#1d1f22"/>', moustache: '<path d="M38 60c4-4 8-3 12 0 4-3 8-4 12 0-4 3-8 2-12 0-4 2-8 3-12 0z" fill="#4a3426"/>', 'badge-or': '<circle cx="64" cy="94" r="6" fill="#f2c230" stroke="#b8901a" stroke-width="2"/>' }[b.accessoire] || '';
    return `<rect width="100" height="110" fill="#dfe6ec"/><path d="M14 110c2-22 16-30 36-30s34 8 36 30z" fill="${b.tenue}"/><path d="M44 80l6 10 6-10" fill="#f2f2f2"/><rect x="43" y="66" width="14" height="14" fill="${b.peau}"/><ellipse cx="50" cy="48" rx="20" ry="22" fill="${b.peau}"/><circle cx="43" cy="47" r="2.4" fill="#1d1f22"/><circle cx="57" cy="47" r="2.4" fill="#1d1f22"/><path d="M44 58q6 5 12 0" fill="none" stroke="#1d1f22" stroke-width="2" stroke-linecap="round"/><path d="M28 40c0-16 10-24 22-24s22 8 22 24z" fill="${b.casque}"/><rect x="25" y="38" width="50" height="6" rx="3" fill="${b.casque}" stroke="#0002"/><rect x="46" y="18" width="8" height="12" rx="2" fill="#0002"/>${acc}`;
  }
  function carte(b, pseudo) {
    const g = grade(), mat = 'H51-' + String(hash(pseudo || 'anonyme') % 100000).padStart(5, '0'), bits = hash(mat + pseudo).toString(2).padStart(32, '0') + hash(pseudo + mat).toString(2).padStart(32, '0');
    const qr = Array.from({ length: 64 }, (_, i) => bits[i] === '1' ? `<rect x="${(i % 8) * 6}" y="${Math.floor(i / 8) * 6}" width="6" height="6"/>` : '').join('');
    const barres = Array.from({ length: 34 }, (_, i) => `<rect x="${i * 5}" width="${1 + (hash(mat + i) % 3)}" height="22"/>`).join('');
    const nbB = Object.keys(H.journal?.data.badges || {}).length;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 540 340" class="badge-svg" font-family="Inter,Segoe UI,Arial,sans-serif" role="img" aria-label="Badge d'employé du Hangar 51">
      <defs><linearGradient id="bg-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1d222a"/><stop offset="1" stop-color="#2b313b"/></linearGradient><pattern id="bg-haz" width="20" height="10" patternUnits="userSpaceOnUse" patternTransform="skewX(-35)"><rect width="10" height="10" fill="#f2c230"/><rect x="10" width="10" height="10" fill="#15181c"/></pattern><clipPath id="bg-ph"><rect x="30" y="86" width="150" height="165" rx="8"/></clipPath></defs>
      <rect width="540" height="340" rx="22" fill="url(#bg-g)"/><rect y="0" width="540" height="62" rx="22" fill="#f2c230"/><rect y="40" width="540" height="22" fill="#f2c230"/><rect y="62" width="540" height="8" fill="url(#bg-haz)"/>
      <rect x="230" y="14" width="80" height="12" rx="6" fill="#15181c" opacity=".35"/>
      <text x="30" y="44" font-size="26" font-weight="800" fill="#15181c" letter-spacing="2">HANGAR 51</text><text x="510" y="42" font-size="13" font-weight="700" fill="#15181c" text-anchor="end" letter-spacing="3">ACCÈS AUTORISÉ</text>
      <g clip-path="url(#bg-ph)"><g transform="translate(30 86) scale(1.5)">${avatar(b)}</g></g><rect x="30" y="86" width="150" height="165" rx="8" fill="none" stroke="#f2c230" stroke-width="3"/>
      <text x="205" y="108" font-size="12" fill="#9a9c97" letter-spacing="2">EMPLOYÉ</text><text x="205" y="138" font-size="28" font-weight="800" fill="#f4f1e6"></text>
      <text x="205" y="170" font-size="12" fill="#9a9c97" letter-spacing="2">GRADE</text><text x="205" y="192" font-size="20" font-weight="700" fill="#f2c230">${g.nom}</text>
      <text x="205" y="222" font-size="12" fill="#9a9c97" letter-spacing="2">SERVICE</text><text x="205" y="242" font-size="16" fill="#f4f1e6">${b.service}</text>
      <text x="380" y="222" font-size="12" fill="#9a9c97" letter-spacing="2">SUCCÈS</text><text x="380" y="242" font-size="16" fill="#f4f1e6">${nbB} / ${H.journal?.BADGES.length || 0}</text>
      <g transform="translate(462 96)" fill="#f4f1e6"><rect x="-4" y="-4" width="56" height="56" fill="#f4f1e6"/><g fill="#15181c">${qr}</g></g>
      <text x="30" y="290" font-size="13" fill="#9a9c97" font-family="ui-monospace,monospace" letter-spacing="2">MATRICULE ${mat} · NIV. ${g.niveau}</text>
      <g transform="translate(340 278)" fill="#f4f1e6">${barres}</g>
      <rect x="30" y="306" width="480" height="8" rx="4" fill="#3a4352"/><rect x="30" y="306" width="${Math.max(8, 4.8 * g.pct)}" height="8" rx="4" fill="#f2c230"/>
    </svg>`;
  }
  H.view('badge', {
    title: 'Badge d\'employé', icon: 'badge', sub: 'Ta carte du hangar et ton grade',
    render(v) {
      verifier();
      const b = bload(); let pseudo = ''; try { pseudo = localStorage.getItem('h51-pseudo') || ''; } catch {}
      const g = grade();
      const opts = (arr, cle) => `<div class="swatches" data-k="${cle}">${arr.map(c => `<button type="button" class="sw ${b[cle] === c ? 'on' : ''}" data-c="${c}" style="--c:${c}" aria-label="${c}"></button>`).join('')}</div>`;
      v.innerHTML = `<div class="room-head"><div><div class="stencil">Quartier général</div><h1>Badge d'employé</h1><p>Ta carte d'accès au Hangar 51. Compose ton avatar, choisis ton service. Ton grade monte tout seul avec tes succès, tes quêtes, les salles visitées et les pannes réparées.</p></div>${H.banner('badge', '#f2c230')}</div>
        <div class="badge-layout"><div><div id="bd-carte"></div><div class="row" style="margin-top:12px"><button class="btn primary" id="bd-png">⬇ Télécharger en image</button></div>
          <div class="card" style="margin-top:14px"><h3>Grade : ${g.nom} (niveau ${g.niveau})</h3><div class="ax-jauge"><i style="width:${g.pct}%"></i></div><p class="hint">${g.prochain ? `${g.xp} points · encore ${g.reste} pour passer <b>${g.prochain}</b>` : `${g.xp} points · grade maximal atteint !`}</p><ul class="ax-list hint"><li>Succès débloqué : 50 points</li><li>Quête de la semaine : 40 points</li><li>Panne réparée : 25 points</li><li>Salle visitée : 10 points</li><li>Chaque événement du journal : 1 point (300 max)</li></ul></div></div>
          <div class="card"><h3>Personnaliser</h3><label>Nom sur le badge</label><input id="bd-p" maxlength="22" placeholder="Ton pseudo" value="">
            <label>Couleur du casque</label>${opts(CASQUES, 'casque')}<label>Tenue</label>${opts(TENUES, 'tenue')}<label>Peau</label>${opts(PEAUX, 'peau')}
            <label>Accessoire</label><select id="bd-acc">${ACCESS.map(([k, n]) => `<option value="${k}" ${b.accessoire === k ? 'selected' : ''}>${n}</option>`).join('')}</select>
            <label>Service</label><select id="bd-srv">${SERVICES.map(s => `<option ${b.service === s ? 'selected' : ''}>${s}</option>`).join('')}</select>
            <p class="hint">Le même pseudo sert au Foyer.</p></div></div>`;
      const inp = H.$('#bd-p', v); inp.value = pseudo;
      const draw = () => { const box = H.$('#bd-carte', v); box.innerHTML = carte(b, inp.value.trim()); box.querySelectorAll('text')[3].textContent = (inp.value.trim() || 'Anonyme').slice(0, 22); };
      draw();
      inp.oninput = () => { try { localStorage.setItem('h51-pseudo', inp.value.trim()); } catch {} draw(); };
      H.$$('.swatches', v).forEach(w => w.onclick = e => { const t = e.target.closest('.sw'); if (!t) return; b[w.dataset.k] = t.dataset.c; bsave(b); H.$$('.sw', w).forEach(x => x.classList.toggle('on', x === t)); draw(); });
      H.$('#bd-acc', v).onchange = e => { b.accessoire = e.target.value; bsave(b); draw(); };
      H.$('#bd-srv', v).onchange = e => { b.service = e.target.value; bsave(b); draw(); };
      H.$('#bd-png', v).onclick = () => {
        const svg = H.$('#bd-carte svg', v), data = new XMLSerializer().serializeToString(svg), img = new Image();
        img.onload = () => { const c = document.createElement('canvas'); c.width = 1080; c.height = 680; c.getContext('2d').drawImage(img, 0, 0, 1080, 680); const a = document.createElement('a'); a.download = 'badge-hangar-51.png'; a.href = c.toDataURL('image/png'); a.click(); H.journal?.earn('identifie'); };
        img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(data);
      };
      if (inp.value.trim()) H.journal?.earn('identifie');
    },
  });

  H.equipe = { xp, grade, quetes, verifier };
})();
