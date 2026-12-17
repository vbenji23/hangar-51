// Transitions entre les lieux : portes coulissantes pour entrer dans une salle, ascenseur pour descendre au sous-sol
(() => {
  const SOUS_SOL = ['datacenter', 'groupe', 'archives', 'brassage', 'secret', 'coeur', 'abandonne', 'bunker', 'electricite'];
  let avant = location.hash.replace('#', '').split('-')[0];
  addEventListener('hashchange', () => {
    const id = location.hash.replace('#', '').split('-')[0], prec = avant; avant = id;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || id === prec) return;
    document.querySelector('.trans')?.remove();
    const t = document.createElement('div'); t.setAttribute('aria-hidden', 'true');
    const versSS = SOUS_SOL.includes(id) && !SOUS_SOL.includes(prec), depuisSS = SOUS_SOL.includes(prec) && !SOUS_SOL.includes(id);
    if (versSS || depuisSS) {
      t.className = 'trans ascenseur';
      t.innerHTML = `<div class="asc-porte g"></div><div class="asc-porte d"></div><div class="asc-ind"><span class="asc-fl">${versSS ? '▼' : '▲'}</span><b>${versSS ? '0' : '-1'}</b></div>`;
      document.body.appendChild(t);
      setTimeout(() => { const b = t.querySelector('b'); if (b) b.textContent = versSS ? '-1' : '0'; H.ambiance?.sound?.chime?.(); }, 650);
      setTimeout(() => t.classList.add('ouvre'), 900); setTimeout(() => t.remove(), 1700);
    } else if (id && (H.rooms?.[id] || H.views?.[id])) {
      t.className = 'trans portes'; t.innerHTML = '<div class="pt g"></div><div class="pt d"></div>';
      document.body.appendChild(t); requestAnimationFrame(() => requestAnimationFrame(() => t.classList.add('ouvre'))); setTimeout(() => t.remove(), 800);
    } else {
      t.className = 'trans fondu'; document.body.appendChild(t); setTimeout(() => t.remove(), 500);
    }
  });
})();
