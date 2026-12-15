// Hangar 51 — plan du hangar, navigation, recherche, carnet, copie
(() => {
  const LAYOUT = ['serveurs', 'chimie', 'retro', 'crypto', 'web', 'osint', 'soc', 'devsecops', 'courrier', 'windows', 'vuln', 'detection', 'certificats', 'stegano'];

  /* ---------- hall ---------- */
  function hall(v) {
    const visited = (() => { try { return JSON.parse(localStorage.getItem('h51-visites') || '[]'); } catch { return []; } })();
    v.innerHTML = `<div class="hall-intro"><div><div class="stencil">Zone 51 · accès autorisé</div><h1>Bienvenue dans le hangar</h1>
      <p>Quatorze salles, chacune un atelier d'outils de cybersécurité qui tournent dans ton navigateur. Atlas, l'assistant IA du hangar, te suit de salle en salle et connaît ce que tu viens d'analyser.</p></div>
      <div class="row"><button class="btn" id="hall-search">⌕ Chercher un outil <kbd>Ctrl K</kbd></button><button class="btn primary" id="hall-atlas">◉ Parler à Atlas</button></div></div>
      <div class="plan" id="plan"></div>
      <p class="hint" style="margin-top:10px">${visited.length}/${LAYOUT.length} salles visitées · voyant vert : salle déjà ouverte.</p>`;
    const plan = H.$('#plan', v);
    LAYOUT.forEach(id => {
      const r = H.rooms[id]; const t = document.createElement('button');
      t.className = 'room-tile'; t.dataset.room = id;
      t.innerHTML = `<i class="led ${visited.includes(id) ? '' : 'off'}"></i><div><div class="num">SALLE ${r.num}</div><div class="name">${r.name}</div></div><div class="tools">${r.tools}</div>`;
      t.onclick = () => go(id); plan.appendChild(t);
    });
    const dock = document.createElement('div'); dock.className = 'dock';
    dock.innerHTML = '<b>▲</b> QUAI DE CHARGEMENT · ENTRÉE <b>▲</b>'; plan.appendChild(dock);
    H.$('#hall-atlas', v).onclick = () => Atlas.open();
    H.$('#hall-search', v).onclick = () => palette.open();
  }

  /* ---------- carnet de bord ---------- */
  function carnet(v) {
    const draw = () => {
      const l = H.notebook.list();
      v.innerHTML = `<div class="room-head"><div><div class="stencil">Bureau du chef d'équipe</div><h1>Carnet de bord</h1>
        <p>Les résultats que tu as épinglés depuis les salles. Ils restent dans ce navigateur ; exporte-les en Markdown pour un rapport ou un write-up.</p></div>
        <div class="row"><button class="btn primary" id="nb-dl">Télécharger .md</button><button class="btn" id="nb-copy">Copier en Markdown</button><button class="btn" id="nb-clear">Tout effacer</button></div></div>
        ${l.length ? '' : '<div class="card"><p class="hint" style="margin:0">Carnet vide. Dans une salle, lance un outil puis clique sur « 📌 Épingler au carnet ».</p></div>'}
        <div id="nb-list"></div>`;
      const list = H.$('#nb-list', v);
      l.forEach(e => {
        const c = document.createElement('div'); c.className = 'card';
        c.innerHTML = `<div class="row" style="justify-content:space-between"><div><b>${H.esc(e.title)}</b><div class="hint" style="margin:0">${H.esc(e.room)} · ${H.esc(e.at)}</div></div><button class="icon-btn" title="Supprimer">✕</button></div>
          <div class="out"></div><textarea placeholder="Ta note : ce que tu en conclus, la suite…" style="min-height:54px;margin-top:8px;font-family:var(--sans)"></textarea>`;
        H.$('.out', c).textContent = e.body;
        const ta = H.$('textarea', c); ta.value = e.note || '';
        ta.onchange = () => H.notebook.update(e.id, ta.value);
        H.$('.icon-btn', c).onclick = () => { H.notebook.remove(e.id); draw(); };
        list.appendChild(c);
      });
      H.$('#nb-copy', v).onclick = e => { H.copy(H.notebook.markdown()); e.target.textContent = '✓ Copié'; };
      H.$('#nb-dl', v).onclick = () => {
        const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([H.notebook.markdown()], { type: 'text/markdown' }));
        a.download = 'carnet-hangar51.md'; document.body.appendChild(a); a.click(); a.remove();
      };
      H.$('#nb-clear', v).onclick = () => { if (H.$('#nb-clear', v).dataset.sure) { H.notebook.save([]); draw(); } else { H.$('#nb-clear', v).dataset.sure = 1; H.$('#nb-clear', v).textContent = 'Confirmer l\'effacement'; } };
    };
    draw();
  }

  /* ---------- routeur ---------- */
  function render() {
    const raw = location.hash.slice(1) || 'hall';
    const [id, tab] = raw.split(/-(.+)/);
    const v = H.$('#view'); v.innerHTML = ''; window.scrollTo(0, 0);
    const room = H.rooms[id];
    H.current = room ? id : raw === 'carnet' ? 'carnet' : 'hall'; H.lastResult = '';
    H.$('#crumbs').innerHTML = room ? `<a href="#">Hall</a> / Salle ${room.num} — ${room.name}` : raw === 'carnet' ? '<a href="#">Hall</a> / Carnet de bord' : '';
    if (raw === 'carnet') carnet(v);
    else if (!room) hall(v);
    else {
      try { const s = new Set(JSON.parse(localStorage.getItem('h51-visites') || '[]')); s.add(id); localStorage.setItem('h51-visites', JSON.stringify([...s])); } catch {}
      H.wantTab = tab || null;
      const head = document.createElement('div'); head.className = 'room-head';
      head.innerHTML = `<div><div class="stencil">Salle ${room.num}</div><h1>${room.name}</h1><p>${room.intro}</p></div>`;
      const body = document.createElement('div'); v.append(head, body); room.render(body);
    }
    Atlas.setRoom(H.current);
  }
  function go(id, tab) { location.hash = id === 'hall' ? '' : id + (tab ? '-' + tab : ''); }

  /* ---------- recherche rapide (Ctrl K) ---------- */
  const palette = (() => {
    // inventaire : on rend chaque salle hors écran une fois pour lister ses onglets
    const items = [];
    const saved = H.current;
    LAYOUT.forEach(id => {
      const r = H.rooms[id], tmp = document.createElement('div');
      H.current = 'hall';
      try { r.render(tmp); } catch {}
      const tabs = H.$$('.tab', tmp).map(t => [t.dataset.tab, t.textContent]);
      const kw = (r.kb || []).flatMap(k => k[0]).join(' ');
      if (!tabs.length) items.push({ id, tab: null, label: r.name, sub: r.tools, kw });
      tabs.forEach(([tid, tl]) => items.push({ id, tab: tid, label: tl, sub: `Salle ${r.num} · ${r.name}`, kw: kw + ' ' + r.tools }));
    });
    H.current = saved; H.lastResult = '';
    items.push({ id: 'carnet', tab: null, label: 'Carnet de bord', sub: 'Résultats épinglés · export Markdown', kw: 'notes rapport export' });
    items.push({ id: 'atlas', tab: null, label: 'Parler à Atlas', sub: 'Assistant IA', kw: 'ia aide question ollama' });

    const box = document.createElement('div'); box.className = 'palette'; box.hidden = true;
    box.innerHTML = '<div class="palette-box" role="dialog" aria-label="Rechercher un outil"><input id="pal-in" placeholder="Rechercher un outil : jwt, sous-réseau, exif, logs…" autocomplete="off"><div id="pal-list" role="listbox"></div><div class="hint" style="margin:6px 2px 0">↑ ↓ pour choisir · Entrée pour ouvrir · Échap pour fermer</div></div>';
    document.body.appendChild(box);
    const input = H.$('#pal-in', box), list = H.$('#pal-list', box); let sel = 0, shown = [];
    const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    const draw = () => {
      const q = norm(input.value.trim()).split(/\s+/).filter(Boolean);
      shown = items.map(it => {
        const hay = norm(`${it.label} ${it.sub} ${it.kw}`), head = norm(it.label + ' ' + it.sub);
        let s = 0; for (const w of q) { if (head.includes(w)) s += 3; else if (hay.includes(w)) s += 1; else return null; }
        return [s, it];
      }).filter(Boolean).sort((a, b) => b[0] - a[0]).map(x => x[1]).slice(0, 12);
      sel = Math.min(sel, Math.max(0, shown.length - 1));
      list.innerHTML = shown.map((it, i) => `<div class="pal-item ${i === sel ? 'sel' : ''}" data-i="${i}" role="option"><b>${H.esc(it.label)}</b><span>${H.esc(it.sub)}</span></div>`).join('') || '<div class="hint" style="padding:10px">Aucun outil trouvé.</div>';
    };
    const pick = i => {
      const it = shown[i]; if (!it) return; close();
      if (it.id === 'atlas') return Atlas.open();
      if (it.id === 'carnet') return void (location.hash = 'carnet');
      const target = it.id + (it.tab ? '-' + it.tab : '');
      if (location.hash.slice(1) === target) render(); else go(it.id, it.tab);
    };
    const open = () => { box.hidden = false; input.value = ''; sel = 0; draw(); input.focus(); };
    const close = () => { box.hidden = true; };
    input.oninput = () => { sel = 0; draw(); };
    input.onkeydown = e => {
      if (e.key === 'ArrowDown') { sel = Math.min(sel + 1, shown.length - 1); draw(); e.preventDefault(); }
      else if (e.key === 'ArrowUp') { sel = Math.max(sel - 1, 0); draw(); e.preventDefault(); }
      else if (e.key === 'Enter') pick(sel);
      else if (e.key === 'Escape') close();
    };
    list.onclick = e => { const el = e.target.closest('.pal-item'); if (el) pick(+el.dataset.i); };
    box.onclick = e => { if (e.target === box) close(); };
    return { open, close, items };
  })();
  H.palette = palette;

  /* ---------- boutons Copier sur toutes les sorties ---------- */
  const addCopy = root => H.$$('.out, .hex', root).forEach(o => {
    if (o.dataset.cp || o.closest('.atlas')) return; o.dataset.cp = 1;
    const w = document.createElement('div'); w.className = 'outwrap'; o.replaceWith(w); w.appendChild(o);
    const b = document.createElement('button'); b.className = 'copy-btn'; b.textContent = 'Copier'; b.type = 'button';
    b.onclick = () => { H.copy(o.innerText); b.textContent = '✓'; setTimeout(() => b.textContent = 'Copier', 1200); };
    w.appendChild(b);
  });
  new MutationObserver(() => addCopy(H.$('#view'))).observe(H.$('#view'), { childList: true, subtree: true });

  /* ---------- barre du haut ---------- */
  const nbBtn = H.$('#carnet-btn');
  const nbCount = () => { nbBtn.innerHTML = `📒 <span class="hide-sm">Carnet </span>(${H.notebook.list().length})`; };
  H.notebook.onchange = nbCount; nbCount();
  nbBtn.onclick = () => { location.hash = 'carnet'; };
  H.$('#search-btn').onclick = () => palette.open();
  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); palette.open(); }
    else if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); palette.open(); }
  });

  window.addEventListener('hashchange', render);
  document.addEventListener('click', e => { if (e.target.closest('[data-go="hall"]')) { e.preventDefault(); go('hall'); } });
  render();
})();
