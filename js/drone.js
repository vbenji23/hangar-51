// Le drone livreur : de temps en temps, un drone traverse le ciel au-dessus du hangar avec un colis.
// L'attraper (clic) rapporte 5 €, cinq fois par jour au maximum.
(() => {
  const KEY = 'h51-drone', MAX = 5;
  const jour = () => new Date().toDateString();
  const load = () => { try { return { gains: 0, jour: '', n: 0, total: 0, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { gains: 0, jour: '', n: 0, total: 0 }; } };
  const save = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };
  const restant = () => { const s = load(); return MAX - (s.jour === jour() ? s.n : 0); };
  const COLIS = ['des pièces détachées pour l\'atelier', 'un disque dur de secours', 'des croissants pour le directeur', 'un câble RJ45 de 50 mètres', 'des graines pour la serre', 'une carte réseau neuve', 'des croquettes pour le chat', 'un badge d\'accès tout neuf'];

  let timer = 0;
  function lancer() {
    const f = document.querySelector('.facade');
    if (!f || document.hidden || location.hash.length > 1 || f.querySelector('.drone-vol')) return;
    const sens = Math.random() < .5, y = 30 + Math.round(Math.random() * 50), dur = 14 + Math.round(Math.random() * 6), dispo = restant() > 0;
    const ns = 'http://www.w3.org/2000/svg', g = document.createElementNS(ns, 'g');
    g.setAttribute('class', 'drone-vol' + (dispo ? ' attrapable' : ''));
    g.style.cssText = `--y:${y}px;--dur:${dur}s;animation-name:${sens ? 'drone-d' : 'drone-g'}`;
    g.innerHTML = `<title>${dispo ? 'Drone livreur : clique pour l\'attraper (+5 €)' : 'Drone livreur'}</title><g class="drone-corps"><rect x="-26" y="-14" width="52" height="40" fill="transparent"/>
      <path d="M-20 -8h40" stroke="#3a4352" stroke-width="2.4"/><ellipse class="helice" cx="-20" cy="-10" rx="9" ry="1.6" fill="#9aa5b1"/><ellipse class="helice" cx="20" cy="-10" rx="9" ry="1.6" fill="#9aa5b1"/>
      <rect x="-9" y="-8" width="18" height="9" rx="3" fill="#f2c230"/><circle cx="0" cy="-3.5" r="1.8" fill="#15181c"/><circle class="drone-led" cx="7" cy="-6" r="1.2" fill="#eb5757"/>
      <path d="M-5 1v5M5 1v5" stroke="#3a4352" stroke-width="1.2"/><rect x="-8" y="6" width="16" height="12" rx="1" fill="#b98a55" stroke="#7a5a3a"/><path d="M-8 12h16M0 6v12" stroke="#e0c08a" stroke-width="1.2"/></g>`;
    f.appendChild(g);
    g.addEventListener('animationend', () => g.remove());
    if (dispo) g.addEventListener('click', () => attraper(g), { once: true });
  }
  function attraper(g) {
    const s = load(); if (s.jour !== jour()) { s.jour = jour(); s.n = 0; }
    if (s.n >= MAX) return;
    s.n++; s.total++; s.gains += 5; save(s);
    const c = COLIS[Math.floor(Math.random() * COLIS.length)];
    g.classList.add('attrape'); setTimeout(() => g.remove(), 700);
    H.toast?.(`🚁 Drone attrapé ! Il livrait ${c}. <b>+5 €</b> <span class="hint" style="margin:0">(${MAX - s.n} encore aujourd'hui)</span>`);
    H.ambiance?.sound?.chime?.(); H.journal?.log('drone', `Drone livreur attrapé : il livrait ${c}`); H.journal?.earn('attrape-drone');
  }
  // un drone toutes les 40 à 90 secondes quand on est dans le hall
  function planifier() { clearTimeout(timer); timer = setTimeout(() => { lancer(); planifier(); }, 40000 + Math.random() * 50000); }
  planifier();
  setTimeout(lancer, 8000);
  H.drone = { lancer, gains: () => load().gains, restant, total: () => load().total };
})();
