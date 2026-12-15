// Mode nuit vivant : la nuit, le hangar passe en veille. Lumières par zones, néons capricieux, chat, livraisons spéciales.
(() => {
  const KEY = 'h51-nuit';
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; } };
  const save = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };
  const nuit = () => (H.exterior?.phase() || 'jour') === 'nuit';
  const reduit = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SPECIAUX = [
    ['🎁', 'Un colis sans expéditeur… qui contient une boîte de chocolats pour l\'équipe de nuit.'],
    ['🌙', 'Une lampe frontale neuve pour le garde. Il était temps.'],
    ['📼', 'Une vieille cassette marquée « sauvegarde 1998 ». Direction la salle des archives.'],
    ['🧦', 'Des chaussettes chauffantes. Le sous-sol est frais la nuit.'],
    ['🔭', 'Une lentille neuve pour le télescope du toit.'],
  ];
  let timer = 0, host = null;
  function compter(type) {
    const s = load(); s[type] = (s[type] || 0) + 1; s.total = (s.total || 0) + 1; save(s);
    if (s.total >= 3) H.journal?.earn('noctambule');
  }
  function chat() {
    const c = document.createElement('button'); c.className = 'nuit-chat'; c.setAttribute('aria-label', 'Un chat traverse le hangar');
    c.innerHTML = '<svg viewBox="0 0 60 36" width="60" height="36"><path d="M8 26c0-8 8-14 20-14s18 4 20 10l6-12 2 14c0 6-4 10-10 10H14c-4 0-6-4-6-8z" fill="#1d1f22"/><path d="M48 14l3-8 3 8z" fill="#1d1f22"/><circle cx="51" cy="17" r="1.6" fill="#f2c230"/><path class="queue" d="M10 24c-6-2-8-10-4-14" stroke="#1d1f22" stroke-width="3.5" fill="none" stroke-linecap="round"/><g class="pattes"><path d="M16 34v-6M24 34v-6M38 34v-6M44 34v-6" stroke="#1d1f22" stroke-width="3" stroke-linecap="round"/></g></svg>';
    c.style.top = (20 + Math.random() * 70) + '%';
    c.onclick = () => { c.classList.add('miaou'); H.toast?.('🐈‍⬛ Miaou ! Le chat du hangar se laisse caresser, puis repart faire sa ronde.'); H.journal?.log('nuit', 'Le chat noir du hangar s\'est laissé caresser'); H.journal?.earn('ami-chat'); };
    host.appendChild(c); setTimeout(() => c.remove(), 13000);
    compter('chat'); H.journal?.log('nuit', 'Un chat noir a traversé le hangar');
  }
  function neon() {
    const zones = H.$$('.wing, .qg', host); if (!zones.length) return;
    const z = zones[Math.floor(Math.random() * zones.length)]; z.classList.add('neon-panne');
    setTimeout(() => z.classList.remove('neon-panne'), 4200);
    const nom = (H.$('header .stencil', z) || H.$('.stencil', z))?.textContent || 'une aile';
    H.toast?.(`💡 Le néon grésille au-dessus de : <b>${H.esc(nom.trim())}</b>`); compter('neon'); H.journal?.log('nuit', `Panne de néon : ${nom.trim()}`);
  }
  function livraison() {
    const q = H.$('.quai-zone', host); if (!q || H.$('.colis-nuit', host)) return;
    const [e, txt] = SPECIAUX[Math.floor(Math.random() * SPECIAUX.length)];
    const b = document.createElement('button'); b.className = 'colis-nuit'; b.innerHTML = `<span>📦</span><small>Livraison spéciale</small>`; b.setAttribute('aria-label', 'Ouvrir la livraison spéciale de nuit');
    b.onclick = () => { b.remove(); H.toast?.(`${e} <b>Livraison spéciale de nuit</b><br><span class="hint" style="margin:0">${txt}</span>`); H.journal?.log('nuit', `Livraison spéciale ouverte : ${txt}`); H.journal?.earn('livraison-nuit'); };
    q.appendChild(b); setTimeout(() => b.remove(), 60000);
    compter('livraison'); H.ambiance?.announce?.('Livraison spéciale de nuit au quai de chargement.');
  }
  function evenement() {
    if (!host || !host.isConnected || !nuit() || document.hidden) return;
    const r = Math.random(); r < .45 ? chat() : r < .8 ? neon() : livraison();
  }
  function planifier() { clearTimeout(timer); timer = setTimeout(() => { evenement(); if (host?.isConnected) planifier(); }, 35000 + Math.random() * 35000); }

  H.nuit = {
    actif: nuit,
    // appelé à chaque affichage du hall
    hall(h) {
      host = h; clearTimeout(timer);
      if (!h) return;
      h.classList.toggle('veille', nuit());
      if (!nuit() || reduit()) return;
      if (!H.$('.veille-tag', h)) { const t = document.createElement('div'); t.className = 'veille-tag'; t.textContent = '🌙 Hangar en veille de nuit'; h.appendChild(t); }
      setTimeout(evenement, 6000 + Math.random() * 6000); planifier();
    },
    stop() { clearTimeout(timer); host = null; },
    _test: { chat, neon, livraison },
  };
})();
