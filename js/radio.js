// Hangar FM : une radio dont la musique est composée en direct par le navigateur (Web Audio), donc libre de droits
(() => {
  const STATIONS = {
    lofi: { nom: 'Lo-fi du quai', bpm: 74, gammes: [[57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 65], [52, 55, 59, 62]], onde: 'triangle', lead: 'sine', swing: .14, kick: [0, 7], snare: [4, 12], hat: 2, couleur: '#bb6bd9' },
    synth: { nom: 'Synthwave de la piste', bpm: 104, gammes: [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]], onde: 'sawtooth', lead: 'square', swing: 0, kick: [0, 4, 8, 12], snare: [4, 12], hat: 2, couleur: '#56ccf2' },
    chip: { nom: '8 bits du sous-sol', bpm: 132, gammes: [[60, 64, 67], [65, 69, 72], [67, 71, 74], [64, 67, 71]], onde: 'square', lead: 'square', swing: 0, kick: [0, 8], snare: [4, 12], hat: 4, couleur: '#6fcf7f' },
  };
  const MOTS1 = ['Nuit', 'Pluie', 'Néon', 'Câble', 'Paquet', 'Signal', 'Ventilo', 'Quai', 'Octet', 'Ronde'], MOTS2 = ['sur la piste', 'au sous-sol', 'en salle serveurs', 'de minuit', 'du hangar', 'chiffré', 'en boucle', 'sans fil', 'à 3 h du matin', 'perdu'];
  const R = { ctx: null, on: false, st: 'lofi', t: 0, pas: 0, timer: 0, master: null, mesure: 0, titre: '' };
  const pref = (k, d) => { try { return localStorage.getItem(k) ?? d; } catch { return d; } };
  const freq = n => 440 * Math.pow(2, (n - 69) / 12);
  let bruit = null;
  function note(t, f, dur, type, vol, filtre) {
    const o = R.ctx.createOscillator(), g = R.ctx.createGain(); o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    let n = o.connect(g); if (filtre) { const fl = R.ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = filtre; n = n.connect(fl); } n.connect(R.master); o.start(t); o.stop(t + dur + .05);
  }
  function percu(t, type) {
    if (type === 'kick') { const o = R.ctx.createOscillator(), g = R.ctx.createGain(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(40, t + .18); g.gain.setValueAtTime(.7, t); g.gain.exponentialRampToValueAtTime(.001, t + .25); o.connect(g).connect(R.master); o.start(t); o.stop(t + .3); return; }
    const s = R.ctx.createBufferSource(), f = R.ctx.createBiquadFilter(), g = R.ctx.createGain(); s.buffer = bruit;
    f.type = type === 'hat' ? 'highpass' : 'bandpass'; f.frequency.value = type === 'hat' ? 7000 : 1800;
    const d = type === 'hat' ? .05 : .16; g.gain.setValueAtTime(type === 'hat' ? .12 : .35, t); g.gain.exponentialRampToValueAtTime(.001, t + d);
    s.connect(f).connect(g).connect(R.master); s.start(t); s.stop(t + d + .02);
  }
  function nouveauTitre() { const r = Math.random; R.titre = `${MOTS1[Math.floor(r() * MOTS1.length)]} ${MOTS2[Math.floor(r() * MOTS2.length)]}`; maj(); }
  // séquenceur : 16 doubles-croches par mesure, programmées un peu à l'avance
  function tick() {
    if (!R.on) return;
    const S = STATIONS[R.st], dc = 60 / S.bpm / 4;
    while (R.t < R.ctx.currentTime + .2) {
      const p = R.pas % 16, accord = S.gammes[R.mesure % S.gammes.length], t = R.t + (p % 2 ? S.swing * dc : 0);
      if (p === 0) accord.forEach(n => note(t, freq(n), dc * 15, S.onde, .045, R.st === 'synth' ? 1400 : 2200));
      if (p === 0 || p === 8) note(t, freq(accord[0] - 24), dc * 6, R.st === 'chip' ? 'square' : 'sine', .22, 400);
      if (S.kick.includes(p)) percu(t, 'kick');
      if (S.snare.includes(p)) percu(t, 'snare');
      if (p % S.hat === 0) percu(t, 'hat');
      if (Math.random() < (R.st === 'lofi' ? .28 : .42) && p % 2 === 0) { const n = accord[Math.floor(Math.random() * accord.length)] + 12 * (Math.random() < .5 ? 1 : 0); note(t, freq(n), dc * (R.st === 'lofi' ? 3 : 2), S.lead, R.st === 'chip' ? .05 : .07, R.st === 'lofi' ? 1800 : 5000); }
      R.t += dc; R.pas++; if (R.pas % 16 === 0) { R.mesure++; if (R.mesure % 32 === 0) nouveauTitre(); }
    }
    R.timer = setTimeout(tick, 50);
  }
  function jouer() {
    try { R.ctx = R.ctx || new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
    R.ctx.resume?.();
    if (!bruit) { bruit = R.ctx.createBuffer(1, R.ctx.sampleRate * .5, R.ctx.sampleRate); const d = bruit.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    R.master = R.ctx.createGain(); R.master.gain.value = +pref('h51-radio-vol', .5) * .6; R.master.connect(R.ctx.destination);
    R.on = true; R.t = R.ctx.currentTime + .05; R.pas = 0; nouveauTitre(); tick(); maj();
    H.journal?.earn('auditeur');
  }
  function arreter() { R.on = false; clearTimeout(R.timer); try { R.master?.gain.linearRampToValueAtTime(0, R.ctx.currentTime + .3); const m = R.master; setTimeout(() => m?.disconnect(), 400); } catch {} maj(); }
  function maj() {
    const b = document.getElementById('radio-btn'); if (b) { b.classList.toggle('on', R.on); b.title = R.on ? `Hangar FM : ${STATIONS[R.st].nom}` : 'Allumer Hangar FM'; }
    const p = document.getElementById('radio-pop'); if (!p) return;
    p.querySelector('.rd-titre').textContent = R.on ? `♪ « ${R.titre} »` : 'Radio éteinte';
    p.querySelector('.rd-go').textContent = R.on ? '⏸ Couper' : '▶ Allumer';
    p.querySelectorAll('[data-st]').forEach(x => x.classList.toggle('on', x.dataset.st === R.st));
    p.style.setProperty('--rc', STATIONS[R.st].couleur); p.classList.toggle('joue', R.on);
  }
  function popover() {
    let p = document.getElementById('radio-pop'); if (p) { p.hidden = !p.hidden; return; }
    p = document.createElement('div'); p.id = 'radio-pop'; p.className = 'radio-pop'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', 'Hangar FM');
    p.innerHTML = `<div class="rd-tete"><b>📻 HANGAR FM</b><span class="rd-eq"><i></i><i></i><i></i><i></i></span><button class="rd-x" aria-label="Fermer">✕</button></div><div class="rd-titre"></div>
      <div class="seg rd-st">${Object.entries(STATIONS).map(([k, s]) => `<button data-st="${k}">${s.nom}</button>`).join('')}</div>
      <div class="row"><button class="btn primary rd-go"></button><label class="rd-vol">🔉 <input type="range" min="0" max="1" step=".05" value="${pref('h51-radio-vol', .5)}"></label></div>
      <p class="hint" style="margin:6px 0 0">Musique composée en direct par ton navigateur : jamais deux fois la même, et libre de droits.</p>`;
    document.body.appendChild(p);
    p.querySelector('.rd-x').onclick = () => { p.hidden = true; };
    p.querySelector('.rd-go').onclick = () => R.on ? arreter() : jouer();
    p.querySelectorAll('[data-st]').forEach(b => b.onclick = () => { R.st = b.dataset.st; try { localStorage.setItem('h51-radio', R.st); } catch {} if (R.on) { arreter(); setTimeout(jouer, 350); } else maj(); });
    p.querySelector('input').oninput = e => { try { localStorage.setItem('h51-radio-vol', e.target.value); } catch {} if (R.master) R.master.gain.value = e.target.value * .6; };
    maj();
  }
  R.st = pref('h51-radio', 'lofi'); if (!STATIONS[R.st]) R.st = 'lofi';
  document.addEventListener('click', e => { if (e.target.closest('#radio-btn')) popover(); });
  addEventListener('visibilitychange', () => { if (document.hidden && R.on) { /* on laisse jouer, comme une vraie radio */ } });
  H.radio = { jouer, arreter, get on() { return R.on; }, STATIONS };
})();
