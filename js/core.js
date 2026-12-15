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

  // Résultat que l'utilisateur pourra envoyer à Atlas ou épingler au carnet
  setResult(label, text) {
    H.lastResult = `${label}\n${String(text).slice(0, 3000)}`;
    if (H.rooms[H.current]) H.journal?.onResult(label, String(text));
  },
  views: {},       // vues du Quartier général (journal de bord)
  view(id, def) { H.views[id] = def; },

  // boutons standard « Demander à Atlas » + « Épingler au carnet »
  askBtn(question) {
    const w = document.createElement('div'); w.className = 'row actions'; w.style.marginTop = '10px';
    const b = document.createElement('button');
    b.className = 'btn ask'; b.textContent = '◉ Demander à Atlas';
    b.addEventListener('click', () => Atlas.ask(question(), true));
    const p = document.createElement('button');
    p.className = 'btn pin'; p.textContent = '📌 Épingler au journal';
    p.addEventListener('click', () => { if (H.notebook.add()) { p.textContent = '✓ Épinglé'; setTimeout(() => p.textContent = '📌 Épingler au journal', 1500); } });
    w.append(b, p);
    return w;
  },

  wantTab: null,   // onglet demandé par l'URL (#salle-onglet) ou la recherche
  tabs(container, defs) {
    const bar = document.createElement('div'); bar.className = 'tabs'; bar.setAttribute('role', 'tablist');
    const body = document.createElement('div');
    const open = (d, t, push) => {
      H.$$('.tab', bar).forEach(x => { x.classList.toggle('active', x === t); x.setAttribute('aria-selected', x === t); });
      body.innerHTML = ''; H.lastResult = ''; d.render(body);
      if (push && H.current !== 'hall') history.replaceState(null, '', '#' + H.current + '-' + d.id);
    };
    let first = 0;
    defs.forEach((d, i) => {
      const t = document.createElement('button'); t.className = 'tab'; t.textContent = d.label; t.setAttribute('role', 'tab');
      t.dataset.tab = d.id;
      t.addEventListener('click', () => open(d, t, true));
      bar.appendChild(t);
      if (d.id === H.wantTab) first = i;
    });
    H.wantTab = null;
    container.append(bar, body);
    open(defs[first], bar.children[first], false);
  },

  // carnet de bord : résultats épinglés, gardés dans le navigateur
  notebook: {
    key: 'h51-carnet',
    list() { try { return JSON.parse(localStorage.getItem(this.key) || '[]'); } catch { return []; } },
    save(l) { try { localStorage.setItem(this.key, JSON.stringify(l)); } catch {} H.notebook.onchange?.(); },
    add(label, text) {
      const raw = text !== undefined ? label + '\n' + text : H.lastResult;
      if (!raw) return false;
      const [title, ...rest] = raw.split('\n');
      const room = H.rooms[H.current];
      const l = this.list(); l.unshift({ id: Date.now(), at: new Date().toLocaleString('fr-FR'), room: room ? room.name : 'Hall', title, body: rest.join('\n'), note: '' });
      this.save(l.slice(0, 200)); H.journal?.log('pin', `Résultat épinglé : ${title}`); return true;
    },
    remove(id) { this.save(this.list().filter(e => e.id !== id)); },
    update(id, note) { const l = this.list(); const e = l.find(x => x.id === id); if (e) { e.note = note; this.save(l); } },
    markdown() {
      return '# Carnet de bord — Hangar 51\n\n' + this.list().map(e => `## ${e.title}\n*${e.room} · ${e.at}*\n\n${e.note ? e.note + '\n\n' : ''}\`\`\`\n${e.body}\n\`\`\`\n`).join('\n');
    },
  },

  register(id, room) { H.rooms[id] = room; },
};
