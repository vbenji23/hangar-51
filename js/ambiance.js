// Hangar 51 — ambiance : sons, haut-parleur, événements du hall, horloge murale
(() => {
  const pref = (k, d) => { try { return localStorage.getItem(k) ?? d; } catch { return d; } };
  const setPref = (k, v) => { try { localStorage.setItem(k, v); } catch {} };

  /* ================= sons (générés, aucun fichier) ================= */
  const S = { ctx: null, master: null, nodes: [], beepT: 0, on: false };
  function noise(ctx, kind) {
    const len = ctx.sampleRate * 2, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; if (kind === 'brun') { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; } else d[i] = w; }
    const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true; return src;
  }
  function layer(kind, type, freq, gain, q = 0.7) {
    const src = noise(S.ctx, kind), f = S.ctx.createBiquadFilter(), g = S.ctx.createGain();
    f.type = type; f.frequency.value = freq; f.Q.value = q; g.gain.value = 0;
    src.connect(f).connect(g).connect(S.master); src.start();
    g.gain.linearRampToValueAtTime(gain, S.ctx.currentTime + 1.5);
    S.nodes.push({ src, g });
  }
  function tone(freq, start, dur, vol = .05, type = 'sine') {
    if (!S.ctx) return;
    const o = S.ctx.createOscillator(), g = S.ctx.createGain(), t = S.ctx.currentTime + start;
    o.type = type; o.frequency.value = freq; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g).connect(S.master); o.start(t); o.stop(t + dur + .05);
  }
  function soundStart() {
    if (S.on) return;
    try { S.ctx = S.ctx || new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
    S.ctx.resume?.();
    S.master = S.ctx.createGain(); S.master.gain.value = +pref('h51-volume', .6); S.master.connect(S.ctx.destination);
    layer('brun', 'lowpass', 260, .5);                       // ventilation / bourdonnement
    const w = H.exterior?.meteo();
    if (w === 'pluie') layer('blanc', 'bandpass', 1400, H.exterior?.orage() ? .32 : .22, .5);
    const v = H.exterior?.vent?.() || 0; if (v > 12) layer('brun', 'bandpass', 380, Math.min(.45, v / 90), .9); // vent qui siffle sur la tôle
    if (w === 'neige' || w === 'brouillard') layer('brun', 'bandpass', 500, .35, .3);
    S.on = true; scheduleBeep();
  }
  function soundStop() {
    S.on = false; clearTimeout(S.beepT);
    S.nodes.forEach(n => { try { n.g.gain.linearRampToValueAtTime(0, S.ctx.currentTime + .4); n.src.stop(S.ctx.currentTime + .5); } catch {} });
    S.nodes = []; try { S.master?.disconnect(); } catch {}
  }
  function scheduleBeep() {
    clearTimeout(S.beepT); if (!S.on) return;
    S.beepT = setTimeout(() => { if (!document.hidden) { const f = 1400 + Math.random() * 900; tone(f, 0, .07, .018, 'square'); if (Math.random() < .4) tone(f * 1.25, .1, .07, .015, 'square'); } scheduleBeep(); }, 3500 + Math.random() * 6000);
  }
  const chime = () => { if (!S.on) return; tone(659, 0, .9, .06); tone(523, .45, 1.2, .06); };
  const tonnerre = () => {
    if (!S.on || !S.ctx) return;
    const src = noise(S.ctx, 'brun'), f = S.ctx.createBiquadFilter(), g = S.ctx.createGain(), t = S.ctx.currentTime;
    f.type = 'lowpass'; f.frequency.setValueAtTime(900, t); f.frequency.exponentialRampToValueAtTime(80, t + 2.5);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1.6, t + .08); g.gain.exponentialRampToValueAtTime(.001, t + 3.2);
    src.connect(f).connect(g).connect(S.master); src.start(t); src.stop(t + 3.3);
  };
  const alarm = () => { if (!S.on) return; [0, .5, 1].forEach(t => { tone(880, t, .25, .035, 'sawtooth'); tone(660, t + .25, .25, .035, 'sawtooth'); }); };
  const soundWanted = () => pref('h51-son', 'off') === 'on';
  function setSound(onOff) {
    setPref('h51-son', onOff ? 'on' : 'off');
    if (onOff) soundStart(); else soundStop();
    const b = document.getElementById('sound-btn'); if (b) { b.textContent = onOff ? '🔊' : '🔈'; b.setAttribute('aria-pressed', onOff); b.title = onOff ? 'Couper les sons d\'ambiance' : 'Activer les sons d\'ambiance'; }
  }
  // les navigateurs exigent un clic avant de jouer un son : on démarre au premier clic si l'option est active
  document.addEventListener('pointerdown', () => { if (soundWanted() && !S.on) soundStart(); }, { once: true });
  document.addEventListener('visibilitychange', () => { if (!S.ctx) return; if (document.hidden) S.ctx.suspend?.(); else if (S.on) S.ctx.resume?.(); });

  /* ================= haut-parleur et événements ================= */
  const A = { timer: 0, evTimer: 0, clockT: 0, host: null, pa: null, periode: null, heure: null };
  // moments de la journée, reliés à l'horloge
  const PERIODES = [
    { id: 'nuit', de: 22, a: 6, nom: 'Nuit', ic: '🌙', salut: 'Bonne nuit' },
    { id: 'matin', de: 6, a: 11, nom: 'Matin', ic: '🌅', salut: 'Bonjour' },
    { id: 'journee', de: 11, a: 14, nom: 'Pleine journée', ic: '☀️', salut: 'Bonjour' },
    { id: 'apresmidi', de: 14, a: 18, nom: 'Après-midi', ic: '🌤️', salut: 'Bon après-midi' },
    { id: 'soir', de: 18, a: 22, nom: 'Soir', ic: '🌆', salut: 'Bonsoir' },
  ];
  const periode = (d = new Date()) => { const h = d.getHours(); return PERIODES.find(p => p.de < p.a ? h >= p.de && h < p.a : h >= p.de || h < p.a); };
  const MOTS = {
    matin: ['Ouverture des ailes du hangar. Les équipes du matin prennent leur poste.', 'Le café est prêt au Quartier général. Bonne matinée à tous.', 'Point du matin : vérifiez les alertes de la nuit au Centre SOC.'],
    journee: ['Pleine journée au hangar : toutes les salles sont ouvertes.', 'La cafétéria sert le menu du jour.', 'Pic d\'activité : le quai de chargement tourne à plein régime.'],
    apresmidi: ['Bon après-midi. Les livraisons continuent toutes les trente minutes au quai.', 'Après-midi calme : c\'est le bon moment pour une quête de la semaine.', 'Rappel de l\'après-midi : un correctif appliqué vaut mieux que dix reportés.'],
    soir: ['Bonsoir. Les équipes de jour terminent, pensez à verrouiller vos postes.', 'Le soleil se couche sur la piste. Les balises de l\'héliport s\'allument.', 'Ce soir, la salle des archives lance les sauvegardes.'],
    nuit: ['Le hangar passe en veille de nuit. Le garde commence sa ronde.', 'Équipe de nuit, le chat du hangar rôde dans les couloirs.', 'Nuit calme sur la piste. Les serveurs du sous-sol veillent.'],
  };
  const annoncesOn = () => pref('h51-annonces', 'on') !== 'off';
  const pick = l => l[Math.floor(Math.random() * l.length)];
  const roomName = id => H.rooms[id] ? `la salle ${H.rooms[id].num} — ${H.rooms[id].name}` : 'le hangar';
  function announce(text) {
    if (!A.pa || !annoncesOn()) return;
    chime();
    const box = A.pa.querySelector('.pa-txt'); box.textContent = ''; A.pa.classList.add('live');
    const id = (A.seq = (A.seq || 0) + 1); let i = 0; const type = () => { if (!A.pa || id !== A.seq) return; box.textContent = text.slice(0, ++i); if (i < text.length) setTimeout(type, 22); };
    type(); clearTimeout(A.pa._t); A.pa._t = setTimeout(() => A.pa?.classList.remove('live'), 9000);
    H.journal?.log('annonce', text);
  }
  function generic() {
    const d = new Date(), h = d.getHours(), m = String(d.getMinutes()).padStart(2, '0'), w = H.exterior?.meteo(), rooms = Object.keys(H.rooms), r = pick(rooms);
    const l = [
      `Il est ${h} h ${m}. Merci de ne pas laisser de session ouverte sur les postes partagés.`,
      `Rappel : le mot de passe du Wi-Fi invité ne se colle pas sur l'écran.`,
      `Le chariot élévateur circule dans l'aile ${pick(['Nord', 'Ouest', 'Est', 'Sud'])}, prudence dans les couloirs.`,
      `Les sauvegardes de la nuit sont terminées. Pensez à tester une restauration.`,
      `Atlas est disponible à la tour de contrôle pour toute question.`,
      `Nouvelle note de service : tout changement de RIB se confirme par téléphone.`,
      `${roomName(r)[0].toUpperCase() + roomName(r).slice(1)} recherche un volontaire pour un audit.`,
      `Exercice d'évacuation ce vendredi. Ceci n'est pas un exercice… de phishing.`,
      `Merci de verrouiller votre poste avec Windows + L en quittant votre bureau.`,
    ];
    if (w === 'pluie') l.push('Il pleut sur la piste : les livraisons du quai sont ralenties.');
    if (w === 'neige') l.push('Neige sur le tarmac : le chasse-neige passe avant le prochain atterrissage.');
    if (w === 'brouillard') l.push('Brouillard sur la piste : la tour de contrôle passe en procédure basse visibilité.');
    if (h >= 12 && h < 14) l.push('La cantine du Quartier général est ouverte.');
    if (h >= 18 || h < 6) l.push('Relève de l\'équipe de nuit. Le gardien commence sa ronde.');
    l.push(...MOTS[periode(d).id], ...MOTS[periode(d).id]);
    return pick(l);
  }
  function event() {
    if (!A.host) return;
    const tiles = [...A.host.querySelectorAll('.room-tile')]; if (!tiles.length) return;
    const kind = pick(['alerte', 'livraison', 'livraison', 'pause', 'annonce', 'annonce']);
    const tile = pick(tiles), id = tile.dataset.room;
    const say = (type, text) => { const a = (H.life?.agents || []).filter(x => x.type === type && !x.bubble); const ag = pick(a); if (!ag) return false; const b = document.createElement('div'); b.className = 'bubble'; b.textContent = text; ag.el.appendChild(b); ag.bubble = b; ag.pause = 3; setTimeout(() => { b.remove(); ag.bubble = null; }, 3200); return true; };
    if (kind === 'alerte') {
      tile.classList.add('alarm'); setTimeout(() => tile.classList.remove('alarm'), 7000);
      alarm(); announce(`Alerte dans ${roomName(id)} : l'équipe de garde intervient.`);
      say('guard', 'J\'arrive !') || say('worker', 'On y va !');
    } else if (kind === 'livraison') {
      A.host.querySelector('.dock')?.classList.add('delivery'); setTimeout(() => A.host?.querySelector('.dock')?.classList.remove('delivery'), 8000);
      announce(`Livraison au quai de chargement : un colis pour ${roomName(id)}.`);
      say('forklift', `Colis pour ${H.rooms[id]?.name || 'le hangar'} !`);
    } else if (kind === 'pause') {
      announce('Pause café au Quartier général dans cinq minutes.');
      say('worker', 'Café !'); setTimeout(() => say('worker', 'J\'arrive !'), 1200);
    } else announce(generic());
  }
  function hall(host) {
    stop();
    A.host = host;
    // panneau du haut-parleur
    A.pa = document.createElement('div'); A.pa.className = 'pa'; A.pa.setAttribute('role', 'status'); A.pa.setAttribute('aria-live', 'polite');
    A.pa.innerHTML = '<span class="pa-ic" aria-hidden="true">📢</span><span class="pa-lbl">Haut-parleur</span><span class="pa-txt"></span><span class="pa-moment" aria-label="Moment de la journée"></span>';
    host.parentElement.insertBefore(A.pa, host.previousElementSibling); // au-dessus de l'extérieur
    if (!annoncesOn()) A.pa.hidden = true;
    // horloge murale
    const clock = document.createElement('div'); clock.className = 'wall-clock'; clock.setAttribute('aria-hidden', 'true');
    A.periode = periode().id; A.heure = new Date().getHours();
    const tick = () => {
      const d = new Date(), p = periode(d), hh = String(d.getHours()).padStart(2, '0'), mm = String(d.getMinutes()).padStart(2, '0');
      clock.innerHTML = `<b>${hh}<i>:</i>${mm}</b><span>${d.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' })}</span><em>${p.ic} ${p.nom}</em>`;
      document.documentElement.dataset.periode = p.id;
      const m = A.pa?.querySelector('.pa-moment'); if (m) { m.innerHTML = `<span>${p.ic}</span><b>${p.nom}</b><time>${hh}:${mm}</time>`; m.dataset.p = p.id; }
      // l'horloge pilote le haut-parleur : changement de moment, puis carillon à chaque heure pile
      if (p.id !== A.periode) { A.periode = p.id; A.heure = d.getHours(); announce(`Il est ${d.getHours()} heures. ${p.salut} : le hangar passe en mode ${p.nom.toLowerCase()}. ${pick(MOTS[p.id])}`); }
      else if (d.getHours() !== A.heure) { A.heure = d.getHours(); announce(`Il est ${d.getHours()} heures. ${pick(MOTS[p.id])}`); }
    };
    tick(); A.clockT = setInterval(tick, 1000); host.appendChild(clock);
    if (Date.now() - (A.accueil || 0) > 10 * 60e3) { A.accueil = Date.now(); setTimeout(() => announce(first()), 1500); }
    const loop = () => { A.timer = setTimeout(() => { if (!document.hidden) event(); loop(); }, 22000 + Math.random() * 20000); };
    loop();
  }
  function first() {
    const d = new Date(), p = periode(d);
    const w = H.exterior?.meteo(), lbl = { degage: 'ciel dégagé', nuageux: 'temps nuageux', pluie: 'pluie', brouillard: 'brouillard', neige: 'neige' }[w] || '';
    return `${p.salut} et bienvenue au Hangar 51. Il est ${d.getHours()} h ${String(d.getMinutes()).padStart(2, '0')}, ${p.nom.toLowerCase()} au hangar. Météo sur la piste : ${lbl}.`;
  }
  function stop() { clearTimeout(A.timer); clearInterval(A.clockT); A.pa?.remove(); A.pa = null; A.host = null; }

  H.ambiance = {
    hall, stop, announce, event, periode, PERIODES,
    sound: { set: setSound, wanted: soundWanted, get on() { return S.on; }, volume(v) { setPref('h51-volume', v); if (S.master) S.master.gain.value = +v; }, chime, alarm, tonnerre },
    annonces: { on: annoncesOn, set(v) { setPref('h51-annonces', v ? 'on' : 'off'); if (A.pa) A.pa.hidden = !v; } },
  };
})();
