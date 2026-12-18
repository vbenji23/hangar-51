// Le Foyer : la salle commune où chacun laisse un message
(() => {
  const LOCAL = 'h51-foyer-local', LAST = 'h51-foyer-dernier';
  const HUMEURS = ['👋', '😄', '🤔', '🔥', '☕', '🛡️', '🎉', '💡'];
  const url = () => (H.config?.foyerUrl || '').trim();
  const local = () => { try { return JSON.parse(localStorage.getItem(LOCAL) || '[]'); } catch { return []; } };

  async function fetchMessages() {
    if (!url()) return { mode: 'local', messages: local() };
    const r = await fetch(url(), { cache: 'no-store' });
    if (!r.ok) throw new Error('Le Foyer a répondu ' + r.status);
    const j = await r.json(); if (!j.ok) throw new Error(j.erreur || 'Réponse inattendue');
    return { mode: 'google', messages: j.messages || [] };
  }
  async function send(msg) {
    if (!url()) { const l = local(); l.push({ ...msg, date: new Date().toISOString() }); try { localStorage.setItem(LOCAL, JSON.stringify(l.slice(-100))); } catch {} return { ok: true, mode: 'local' }; }
    // texte brut : pas de requête préalable CORS, Google Apps Script l'accepte directement
    const r = await fetch(url(), { method: 'POST', body: JSON.stringify(msg) });
    const j = await r.json().catch(() => ({ ok: false, erreur: 'Réponse illisible' }));
    if (!j.ok) throw new Error(j.erreur || 'Envoi refusé');
    return { ok: true, mode: 'google' };
  }

  // identifiant anonyme de ce navigateur (pour ne compter qu'une réaction par personne)
  const client = () => { let c = localStorage.getItem('h51-client'); if (!c) { c = 'c-' + Math.random().toString(36).slice(2, 12) + Date.now().toString(36); try { localStorage.setItem('h51-client', c); } catch {} } return c; };
  const REACTIONS = ['👍', '🔥', '😂', '❤️'], RLOC = 'h51-foyer-reactions';
  const mesReactions = () => { try { return JSON.parse(localStorage.getItem(RLOC) || '{}'); } catch { return {}; } };
  async function reagir(id, emoji) {
    const m = mesReactions(), cle = id + emoji; if (m[cle]) return false; m[cle] = 1; try { localStorage.setItem(RLOC, JSON.stringify(m)); } catch {}
    if (!url()) { const l = local(), x = l.find((y, i) => (y.id || i + 2) === id); if (x) { x.reactions ||= {}; x.reactions[emoji] = (x.reactions[emoji] || 0) + 1; try { localStorage.setItem(LOCAL, JSON.stringify(l)); } catch {} } return true; }
    fetch(url(), { method: 'POST', body: JSON.stringify({ type: 'reaction', id, emoji, client: client() }) }).catch(() => {});
    return true;
  }
  async function poster(data) {
    if (!url()) return { ok: true, local: true };
    const r = await fetch(url(), { method: 'POST', body: JSON.stringify({ ...data, client: client() }) });
    return r.json().catch(() => ({ ok: false, erreur: 'Réponse illisible' }));
  }
  async function lireClassement() {
    if (!url()) return { local: true, joueurs: [] };
    const r = await fetch(url() + (url().includes('?') ? '&' : '?') + 'quoi=classement', { cache: 'no-store' });
    const j = await r.json(); if (!j.joueurs) return { ancien: true, joueurs: [] }; return j;
  }

  const VU = 'h51-foyer-vu';
  H.foyer = {
    fetchMessages, reagir, poster, lireClassement, client,
    vu: () => +(localStorage.getItem(VU) || 0),
    marquer: n => { try { localStorage.setItem(VU, n); } catch {} },
  };

  H.view('foyer', {
    title: 'Le Foyer', icon: 'foyer', sub: 'La salle commune : laisse un message',
    render(v) {
      v.innerHTML = `<div class="room-head"><div><div class="stencil">Quai de chargement · salle commune</div><h1>Le Foyer</h1><p>Des canapés fatigués, une machine à café et un grand mur où tout le monde laisse un mot. Passe dire bonjour, raconte ce que tu as trouvé dans le hangar ou laisse une idée de salle.</p></div>${H.banner('foyer', '#f2994a')}</div>
        <div id="fy-mode"></div>
        <div class="grid2 foyer"><div class="card"><h3>Laisser un message</h3>
          <form id="fy-form" autocomplete="off">
            <label>Pseudo <input id="fy-p" maxlength="30" required placeholder="Ton pseudo (pas ton vrai nom si tu préfères)"></label>
            <label style="margin-top:8px">Message <textarea id="fy-m" maxlength="500" required placeholder="Bonjour le hangar !" style="font-family:var(--sans);min-height:110px"></textarea></label>
            <div class="row" style="margin-top:6px;justify-content:space-between"><div class="seg" id="fy-h" role="radiogroup" aria-label="Humeur">${HUMEURS.map((h, i) => `<button type="button" data-h="${h}" class="${i ? '' : 'on'}" role="radio" aria-checked="${!i}">${h}</button>`).join('')}</div><span class="hint" id="fy-n" style="margin:0">0/500</span></div>
            <label class="hp" aria-hidden="true">Site web <input id="fy-site" tabindex="-1" autocomplete="off"></label>
            <div class="row" style="margin-top:10px"><button class="btn primary" type="submit" id="fy-go">Épingler au mur</button><span id="fy-st" class="hint" style="margin:0"></span></div>
            <p class="hint">Ton message est public : tout visiteur du hangar peut le lire. N'y mets ni mot de passe, ni adresse, ni numéro de téléphone.</p>
          </form></div>
          <div class="card mur"><div class="row" style="justify-content:space-between"><h3 style="margin:0">Le mur du Foyer</h3><button class="btn" id="fy-refresh" style="font-size:12.5px">↻ Actualiser</button></div><div id="fy-list" class="mur-list"><p class="hint">Chargement…</p></div></div></div>
        <details class="card" id="fy-owner"><summary><b>Pour le propriétaire du hangar : recevoir les messages par e-mail</b></summary>
          <ol class="tight"><li>Ouvre la feuille Google « Hangar 51 — Foyer (messages) » dans ton Drive.</li><li>Menu <b>Extensions → Apps Script</b>, colle le contenu du fichier <code>google-apps-script/Foyer.gs</code> du dépôt, enregistre.</li>
          <li><b>Déployer → Nouveau déploiement</b> → type <b>Application Web</b>, « Exécuter en tant que : Moi », « Qui a accès : Tout le monde ».</li><li>Clique sur <b>Autoriser l'accès</b> : Google te demande la permission d'écrire dans la feuille et d'envoyer des e-mails en ton nom.</li>
          <li>Copie l'URL qui finit par <code>/exec</code> et colle-la dans <code>js/config.js</code> (<code>foyerUrl</code>).</li></ol>
          <p class="hint">Ensuite chaque message arrive dans la feuille et tu reçois un e-mail. Pour cacher un message, coche la colonne « Masqué ».</p></details>`;
      const p = H.$('#fy-p', v), m = H.$('#fy-m', v), st = H.$('#fy-st', v); let humeur = HUMEURS[0];
      try { p.value = localStorage.getItem('h51-pseudo') || ''; } catch {}
      H.$('#fy-mode', v).innerHTML = url() ? '<p class="tag ok" style="display:inline-block;margin:0 0 12px">● Relié au Foyer partagé : tout le monde voit les mêmes messages</p>'
        : '<p class="tag warn" style="display:inline-block;margin:0 0 12px">● Mode local : les messages restent dans ce navigateur tant que le Foyer n\'est pas relié à Google</p>';
      if (url()) H.$('#fy-owner', v).hidden = true;
      m.oninput = () => H.$('#fy-n', v).textContent = `${m.value.length}/500`;
      H.$('#fy-h', v).onclick = e => { const t = e.target.closest('button'); if (!t) return; humeur = t.dataset.h; H.$$('#fy-h button', v).forEach(x => { x.classList.toggle('on', x === t); x.setAttribute('aria-checked', x === t); }); };
      const list = async () => {
        const box = H.$('#fy-list', v); if (!box) return;
        try {
          const r = await fetchMessages();
          H.foyer.marquer(r.messages.length);
          box.innerHTML = r.messages.length ? '' : '<p class="hint">Le mur est vide. Sois le premier à laisser un mot !</p>';
          r.messages.slice().reverse().forEach((x, i) => {
            const n = document.createElement('div'); n.className = 'postit'; n.style.setProperty('--r', ((i * 37) % 7 - 3) + 'deg'); n.style.setProperty('--c', ['#fff6b3', '#d9f0ff', '#ffd9d0', '#e1f2e5', '#f2e3ff'][i % 5]);
            n.innerHTML = '<div class="pi-h"><span class="pi-e"></span><b></b></div><p></p><span class="pi-d"></span>';
            H.$('.pi-e', n).textContent = x.humeur || '📌'; H.$('b', n).textContent = x.pseudo; H.$('p', n).textContent = x.message;
            const d = new Date(x.date); H.$('.pi-d', n).textContent = isNaN(d) ? '' : d.toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
            const id = x.id || (r.messages.length - i + 1), mine = mesReactions(), rx = document.createElement('div'); rx.className = 'pi-r';
            if (r.mode === 'local' || x.reactions) REACTIONS.forEach(em => { const b = document.createElement('button'); const nb = (x.reactions || {})[em] || 0; b.className = mine[id + em] ? 'on' : ''; b.textContent = em + (nb ? ' ' + nb : ''); b.title = 'Réagir'; b.onclick = async () => { if (await reagir(id, em)) { b.classList.add('on', 'pop'); b.textContent = em + ' ' + (nb + 1); H.journal?.earn('fan'); } }; rx.appendChild(b); });
            n.appendChild(rx);
            box.appendChild(n);
          });
        } catch (e) { box.innerHTML = `<p class="tag bad">Impossible de lire le mur (${H.esc(e.message)}).</p><p class="hint">Vérifie ta connexion. Dans l'aperçu Claude, les échanges avec Google sont bloqués : ouvre le hangar depuis GitHub Pages.</p>`; }
      };
      H.$('#fy-refresh', v).onclick = list;
      const auto = setInterval(() => { if (!v.isConnected) return clearInterval(auto); if (document.visibilityState === 'visible') list(); }, 30000);
      H.$('#fy-form', v).onsubmit = async e => {
        e.preventDefault();
        const pseudo = p.value.trim(), message = m.value.trim();
        if (!pseudo || !message) { st.textContent = 'Il faut un pseudo et un message.'; return; }
        const last = +(localStorage.getItem(LAST) || 0);
        if (Date.now() - last < 60000) { st.textContent = 'Patiente une minute entre deux messages.'; return; }
        if (/(mot de passe|password)\s*[:=]|\b\d{2}(?:[ .]?\d{2}){4}\b|[\w.+-]+@[\w-]+\.\w+/i.test(message) && v._warned !== message) { v._warned = message; st.textContent = '⚠ Ton message semble contenir une info personnelle (mot de passe, téléphone ou e-mail). Il sera public. Clique encore pour l\'envoyer quand même.'; return; }
        H.$('#fy-go', v).disabled = true; st.textContent = 'Envoi…';
        try {
          const r = await send({ pseudo, message, humeur, site: H.$('#fy-site', v).value });
          try { localStorage.setItem(LAST, Date.now()); localStorage.setItem('h51-pseudo', pseudo); } catch {}
          m.value = ''; H.$('#fy-n', v).textContent = '0/500';
          st.textContent = r.mode === 'google' ? '✓ Message épinglé au mur.' : '✓ Message épinglé (mode local).';
          H.journal?.log('foyer', 'Message laissé au Foyer'); H.journal?.earn('sociable');
          list();
        } catch (err) { st.textContent = 'Envoi impossible : ' + err.message; }
        finally { H.$('#fy-go', v).disabled = false; }
      };
      list();
    },
  });
})();
