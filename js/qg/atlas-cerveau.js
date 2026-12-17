// Le cerveau d'Atlas : avatar holographique, émotions simulées, surveillance des installations,
// déplacements selon la situation, mémoire des réussites et des erreurs, et missions urgentes surprises.
(() => {
  const KEY = 'h51-atlas-cerveau';
  const load = () => { try { return { avatar: true, gains: 0, urg: { faites: 0, ratees: 0 }, en: null, prochaine: 0, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { avatar: true, gains: 0, urg: { faites: 0, ratees: 0 }, en: null, prochaine: 0 }; } };
  const save = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };
  const nomLieu = id => !id ? 'le hall' : H.rooms?.[id]?.name || H.views?.[id]?.title || id;

  /* ---------- surveillance : ce qu'Atlas détecte ---------- */
  function anomalies() {
    const A = [];
    try {
      const p = H.soussol?.active(); if (p) A.push(['panne-' + p.lieu, 'serieux', `Panne au sous-sol : ${H.soussol.PANNES?.[p.lieu] || p.lieu}.`, p.lieu]);
      if (H.securite?.alerte?.()) A.push(['intrusion', 'crise', 'Intrusion en cours : un badge anormal a été détecté.', 'securite']);
      (H.maintenance?.pannes() || []).forEach(m => A.push(['maint-' + m[0], 'inquiet', `${m[2]} en panne.`, 'maintenance']));
      (H.electricite?.disjonctes() || []).forEach(c => A.push(['dj-' + c, 'inquiet', `Disjoncteur déclenché : ${c}.`, 'electricite']));
      if ((H.quai?.waiting() || 0) >= 8) A.push(['quai', 'inquiet', `${H.quai.waiting()} colis s'entassent au quai.`, 'quai']);
      if (H.serre?.soif()) A.push(['serre', 'inquiet', 'Des plantes ont soif à la serre du toit.', 'serre']);
    } catch {}
    return A;
  }
  /* ---------- mémoire : missions, réussites et erreurs ---------- */
  const evs = () => H.journal?.data?.events || [];
  function memoire() {
    let st = {}; try { st = JSON.parse(localStorage.getItem('h51-missions') || '{}'); } catch {}
    const M = H.views?.missions?.MISSIONS || [];
    const missions = M.filter(m => m.steps.every((_, i) => st[m.id + i])).map(m => m.titre);
    const erreurs = evs().filter(e => /mauvaise réponse|code erroné|refusé|erron|raté/i.test(e.text)).slice(0, 12);
    const reussites = evs().filter(e => e.type === 'badge').slice(0, 12);
    return { missions, erreurs, reussites };
  }
  /* ---------- émotions simulées ---------- */
  function humeur() {
    const A = anomalies();
    if (A.some(a => a[1] === 'crise')) return 'crise';
    if (A.some(a => a[1] === 'serieux')) return 'serieux';
    if (A.length) return 'inquiet';
    const b = evs().find(e => e.type === 'badge'); if (b && Date.now() - b.t < 5 * 60e3) return 'enthousiaste';
    return 'calme';
  }
  const HUMEURS = { calme: ['#56ccf2', 'Calme', 'M14 27q6 3 12 0'], enthousiaste: ['#6fcf7f', 'Enthousiaste', 'M12 25q8 8 16 0'], inquiet: ['#f2994a', 'Inquiet', 'M14 28q6-3 12 0'], serieux: ['#f2c230', 'Sérieux', 'M14 27h12'], crise: ['#eb5757', 'En alerte', 'M14 29q6-4 12 0'] };
  function tete(h = humeur(), t = 64) {
    const [c, , bouche] = HUMEURS[h];
    return `<svg viewBox="0 0 40 40" width="${t}" height="${t}" class="aa-svg aa-${h}" aria-hidden="true"><defs><radialGradient id="aa-g-${h}"><stop offset="0" stop-color="${c}" stop-opacity=".55"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient></defs><circle cx="20" cy="20" r="19" fill="url(#aa-g-${h})"/><circle cx="20" cy="20" r="14" fill="#0b1a2e" stroke="${c}" stroke-width="1.6"/><ellipse class="aa-anneau" cx="20" cy="20" rx="18" ry="6" fill="none" stroke="${c}" stroke-opacity=".6" stroke-dasharray="3 3"/>${h === 'inquiet' || h === 'crise' ? `<path d="M12 15.5l5-2.5M28 15.5l-5-2.5" stroke="${c}" stroke-width="1.5"/>` : ''}<circle class="aa-oeil" cx="15" cy="19" r="2.2" fill="${c}"/><circle class="aa-oeil" cx="25" cy="19" r="2.2" fill="${c}"/><path d="${bouche}" stroke="${c}" stroke-width="1.8" fill="none" stroke-linecap="round"/></svg>`;
  }

  /* ---------- l'avatar flottant ---------- */
  let el = null, dit = new Set(JSON.parse(sessionStorage.getItem('h51-aa-dit') || '[]'));
  const memoDit = () => { try { sessionStorage.setItem('h51-aa-dit', JSON.stringify([...dit])); } catch {} };
  function monter() {
    if (el || !load().avatar) return;
    el = document.createElement('div'); el.className = 'atlas-avatar';
    el.innerHTML = `<div class="aa-bulle" hidden><span class="aa-txt"></span><button class="aa-aller" hidden>Y aller →</button></div><button class="aa-corps" aria-label="Atlas : ouvrir l'assistant"><span class="aa-tete"></span><span class="aa-lieu"></span></button>`;
    document.body.appendChild(el);
    el.querySelector('.aa-corps').onclick = () => { if (typeof Atlas !== 'undefined') Atlas.open(); };
    maj();
  }
  function demonter() { el?.remove(); el = null; }
  function maj() { if (!el) return; const h = humeur(); el.querySelector('.aa-tete').innerHTML = tete(h, 58); el.className = 'atlas-avatar h-' + h; el.querySelector('.aa-lieu').textContent = `Atlas · ${HUMEURS[h][1]}`; }
  function bulle(txt, lieu, duree = 9000) {
    if (!el) return; const b = el.querySelector('.aa-bulle'), a = el.querySelector('.aa-aller');
    b.querySelector('.aa-txt').textContent = txt; b.hidden = false; a.hidden = !lieu || location.hash.slice(1) === lieu;
    a.onclick = () => { location.hash = lieu; b.hidden = true; };
    clearTimeout(b._t); b._t = setTimeout(() => b.hidden = true, duree);
  }
  H.atlasCerveau = { anomalies, memoire, humeur, tete, HUMEURS, bulle, load, save, monter, demonter };

  // surveillance toutes les 20 secondes : Atlas signale chaque nouvelle anomalie, et « se déplace » vers elle
  function surveiller() {
    maj();
    const A = anomalies(), neuves = A.filter(a => !dit.has(a[0]));
    if (neuves.length) { const a = neuves[0]; dit.add(a[0]); memoDit(); bulle(`${a[1] === 'crise' ? '🚨' : '⚠️'} ${a[2]} Je me rends sur place : ${nomLieu(a[3])}.`, a[3]); H.journal?.earn('veille-atlas'); }
    // une anomalie résolue sort de la liste : Atlas pourra la signaler si elle revient
    [...dit].forEach(k => { if (!A.find(a => a[0] === k) && !k.startsWith('salle-')) dit.delete(k); }); memoDit();
    urgence();
  }
  // Atlas « apparaît » dans les salles : une remarque selon le lieu et ses souvenirs
  function situation() {
    const id = location.hash.slice(1) || 'hall'; if (dit.has('salle-' + id)) return; dit.add('salle-' + id); memoDit();
    const A = anomalies().find(a => a[3] === id); if (A) return bulle(`Je suis là avec toi. ${A[2]} On s'en occupe ?`);
    const m = memoire(), err = m.erreurs.find(e => (e.room || '').toLowerCase() === nomLieu(id).toLowerCase());
    if (err) return bulle(`La dernière fois ici, tu as noté : « ${err.text.slice(0, 70)} ». On retente ?`);
    if (Math.random() < .35 && H.rooms?.[id]) bulle(`Je te rejoins dans ${H.rooms[id].name}. Lance un outil, je t'aide à lire le résultat.`, null, 6000);
  }

  /* ---------- missions urgentes surprises ---------- */
  const URG = [
    ['panne', () => !!H.soussol?.active(), () => !H.soussol?.active(), 'Panne critique au sous-sol : rétablis le système en moins de 10 minutes !', 'datacenter'],
    ['colis', () => (H.quai?.waiting() || 0) > 0, () => !(H.quai?.waiting()), 'Un client attend ses colis : vide le quai de chargement en moins de 10 minutes !', 'quai'],
    ['maint', () => (H.maintenance?.pannes().length || 0) > 0, () => !H.maintenance?.pannes().length, 'Une machine est en panne et bloque la production : répare-la en moins de 10 minutes !', 'maintenance'],
    ['dj', () => (H.electricite?.disjonctes().length || 0) > 0, () => !H.electricite?.disjonctes().length, 'Un disjoncteur a sauté : rétablis le courant en moins de 10 minutes !', 'electricite'],
    ['coeur', () => { try { const s = JSON.parse(localStorage.getItem('h51-coeur') || '{}'), d = new Date(); return !(s.stable || {})[`${d.toDateString()}#${d.getHours()}`]; } catch { return true; } }, () => { try { const s = JSON.parse(localStorage.getItem('h51-coeur') || '{}'), d = new Date(); return !!(s.stable || {})[`${d.toDateString()}#${d.getHours()}`]; } catch { return false; } }, 'Le noyau du cœur informatique devient instable : stabilise-le en moins de 10 minutes !', 'coeur'],
    ['quiz', () => (H.quiz?.restantes() || 0) > 0, () => !H.quiz?.restantes(), 'Audit surprise des connaissances : termine les questions du jour à la borne quiz en moins de 10 minutes !', 'quiz'],
  ];
  function urgence() {
    const s = load(), now = Date.now();
    if (s.en) {
      const u = URG.find(x => x[0] === s.en.id); if (!u) { s.en = null; save(s); return; }
      if (u[2]()) { s.en = null; s.urg.faites++; s.gains += 20; s.prochaine = now + (30 + Math.random() * 20) * 60e3; save(s); bulle('✅ Mission urgente accomplie ! +20 €. Beau travail, je note ça dans ma mémoire.'); H.journal?.log('atlas', 'Mission urgente d\'Atlas accomplie : ' + u[3]); H.journal?.earn('urgentiste'); document.querySelector('.au-bandeau')?.remove(); return; }
      if (now > s.en.fin) { s.en = null; s.urg.ratees++; s.prochaine = now + 40 * 60e3; save(s); bulle('⌛ Temps écoulé pour la mission urgente. Ce n\'est pas grave : on fera mieux la prochaine fois.'); H.journal?.log('atlas', 'Mission urgente d\'Atlas ratée (temps écoulé)'); document.querySelector('.au-bandeau')?.remove(); return; }
      bandeau(u, s.en.fin); return;
    }
    if (!s.prochaine) { s.prochaine = now + 15 * 60e3; save(s); return; }
    if (now < s.prochaine || document.hidden || navigator.webdriver) return;
    const dispo = URG.filter(u => u[1]()); if (!dispo.length) { s.prochaine = now + 10 * 60e3; save(s); return; }
    const u = dispo[Math.floor(Math.random() * dispo.length)]; s.en = { id: u[0], fin: now + 10 * 60e3 }; save(s);
    H.journal?.log('atlas', 'Mission urgente lancée par Atlas : ' + u[3]); bulle('🚨 MISSION URGENTE ! ' + u[3], u[4], 15000); bandeau(u, s.en.fin);
  }
  function bandeau(u, fin) {
    let b = document.querySelector('.au-bandeau'); if (!b) { b = document.createElement('a'); b.className = 'au-bandeau'; document.body.appendChild(b); }
    b.href = '#' + u[4]; const r = Math.max(0, fin - Date.now()); b.innerHTML = `🚨 <b>Mission urgente d'Atlas</b> · ${H.esc(u[3])} <span>${Math.floor(r / 60e3)}:${String(Math.floor(r / 1000) % 60).padStart(2, '0')}</span>`;
  }
  H.atlasCerveau.urgence = urgence; H.atlasCerveau.URG = URG;
  function urgenceForcee() { const s = load(), dispo = URG.filter(u => u[1]()); if (!dispo.length) return false; const u = dispo[0]; s.en = { id: u[0], fin: Date.now() + 10 * 60e3 }; save(s); bulle('🚨 MISSION URGENTE ! ' + u[3], u[4], 15000); bandeau(u, s.en.fin); return true; }
  H.atlasCerveau.urgenceForcee = urgenceForcee;

  setTimeout(() => { monter(); surveiller(); situation(); }, 1500);
  setInterval(surveiller, 20000);
  setInterval(() => { const s = load(); if (s.en) { const u = URG.find(x => x[0] === s.en.id); if (u) bandeau(u, s.en.fin); } }, 1000);
  addEventListener('hashchange', () => setTimeout(() => { maj(); situation(); }, 600));
})();
