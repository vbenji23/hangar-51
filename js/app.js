// Hangar 51 — plan du hangar et navigation (#salle)
(() => {
  const LAYOUT = [['serveurs', 'wide'], ['chimie'], ['retro'], ['crypto'], ['web'], ['osint', 'wide']];

  function hall(v) {
    v.innerHTML = `<div class="hall-intro"><div><div class="stencil">Zone 51 · accès autorisé</div><h1>Bienvenue dans le hangar</h1>
      <p>Chaque salle est un atelier d'outils de cybersécurité qui tournent dans ton navigateur. Atlas, l'assistant IA du hangar, te suit de salle en salle et connaît ce que tu viens d'analyser.</p></div>
      <button class="btn primary" id="hall-atlas">◉ Parler à Atlas</button></div>
      <div class="plan" id="plan"></div>`;
    const plan = H.$('#plan', v);
    LAYOUT.forEach(([id, size]) => {
      const r = H.rooms[id]; const t = document.createElement('button');
      t.className = 'room-tile' + (size ? ' ' + size : ''); t.dataset.room = id;
      t.innerHTML = `<i class="led"></i><div><div class="num">SALLE ${r.num}</div><div class="name">${r.name}</div></div><div class="tools">${r.tools}</div>`;
      t.onclick = () => go(id); plan.appendChild(t);
    });
    const dock = document.createElement('div'); dock.className = 'dock';
    dock.innerHTML = '<b>▲</b> QUAI DE CHARGEMENT · ENTRÉE <b>▲</b>'; plan.appendChild(dock);
    H.$('#hall-atlas', v).onclick = () => Atlas.open();
  }

  function render() {
    const id = location.hash.slice(1) || 'hall';
    const v = H.$('#view'); v.innerHTML = ''; window.scrollTo(0, 0);
    const room = H.rooms[id];
    H.current = room ? id : 'hall'; H.lastResult = '';
    H.$('#crumbs').innerHTML = room ? `<a href="#">Hall</a> / Salle ${room.num} — ${room.name}` : '';
    if (!room) hall(v);
    else {
      const head = document.createElement('div'); head.className = 'room-head';
      head.innerHTML = `<div><div class="stencil">Salle ${room.num}</div><h1>${room.name}</h1><p>${room.intro}</p></div>`;
      const body = document.createElement('div'); v.append(head, body); room.render(body);
    }
    Atlas.setRoom(H.current);
  }
  function go(id) { location.hash = id === 'hall' ? '' : id; }

  window.addEventListener('hashchange', render);
  document.addEventListener('click', e => { if (e.target.closest('[data-go="hall"]')) { e.preventDefault(); go('hall'); } });
  render();
})();
