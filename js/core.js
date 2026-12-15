// Hangar 51 — utilitaires communs
const H = {
  rooms: {},           // salles enregistrées par rooms.js
  current: 'hall',
  lastResult: '',      // dernier résultat affiché, pour « Demander à Atlas »

  $(sel, root = document) { return root.querySelector(sel); },
  $$(sel, root = document) { return [...root.querySelectorAll(sel)]; },
  esc(s) { return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); },

  enc: new TextEncoder(),
  dec: new TextDecoder('utf-8', { fatal: false }),
  toBytes(s) { return H.enc.encode(s); },
  toText(b) { return H.dec.decode(b); },
  hex(b) { return [...b].map(x => x.toString(16).padStart(2, '0')).join(''); },
  fromHex(s) {
    const c = s.replace(/0x|[^0-9a-f]/gi, '');
    if (c.length % 2) throw new Error('Hexadécimal de longueur impaire');
    return new Uint8Array(c.match(/../g)?.map(h => parseInt(h, 16)) || []);
  },
  b64(b) { let s = ''; b.forEach(x => s += String.fromCharCode(x)); return btoa(s); },
  fromB64(s) {
    let c = s.trim().replace(/-/g, '+').replace(/_/g, '/').replace(/\s/g, '');
    while (c.length % 4) c += '=';
    const bin = atob(c); return Uint8Array.from(bin, ch => ch.charCodeAt(0));
  },
  printable(b) {
    if (!b.length) return true;
    let ok = 0; b.forEach(x => { if ((x >= 32 && x < 127) || x === 9 || x === 10 || x === 13 || x >= 0xc2) ok++; });
    return ok / b.length > 0.95;
  },
  entropy(b) {
    if (!b.length) return 0;
    const f = new Array(256).fill(0); b.forEach(x => f[x]++);
    let e = 0; f.forEach(n => { if (n) { const p = n / b.length; e -= p * Math.log2(p); } });
    return e;
  },
  copy(text) { navigator.clipboard?.writeText(text); },

  // Résultat que l'utilisateur pourra envoyer à Atlas
  setResult(label, text) { H.lastResult = `${label}\n${String(text).slice(0, 3000)}`; },

  // bouton standard « Demander à Atlas »
  askBtn(question) {
    const b = document.createElement('button');
    b.className = 'btn ask'; b.textContent = '◉ Demander à Atlas';
    b.addEventListener('click', () => Atlas.ask(question(), true));
    return b;
  },

  tabs(container, defs) {
    const bar = document.createElement('div'); bar.className = 'tabs';
    const body = document.createElement('div');
    defs.forEach((d, i) => {
      const t = document.createElement('button'); t.className = 'tab' + (i ? '' : ' active'); t.textContent = d.label;
      t.dataset.tab = d.id;
      t.addEventListener('click', () => {
        H.$$('.tab', bar).forEach(x => x.classList.toggle('active', x === t));
        body.innerHTML = ''; d.render(body);
      });
      bar.appendChild(t);
    });
    container.append(bar, body);
    defs[0].render(body);
  },

  register(id, room) { H.rooms[id] = room; },
};
