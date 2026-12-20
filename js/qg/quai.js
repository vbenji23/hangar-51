// Quai de chargement : une livraison toutes les 30 minutes, un colis par salle
(() => {
  const KEY = 'h51-quai', SLOT = 30 * 60 * 1000;
  const slotNow = () => Math.floor(Date.now() / SLOT);
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { return null; } };
  const save = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };

  const ITEMS = {
    serveurs: ['Barrette de RAM ECC', 'Câble RJ45 de 5 m', 'Disque SSD de rechange'], reseau: ['Switch 8 ports', 'Sonde réseau', 'Rouleau de câble Cat6'], linux: ['Clé USB Debian', 'Manuel « Durcir son serveur »', 'Mug « sudo make me a coffee »'],
    windows: ['Licence imprimée', 'Clé USB d\'installation', 'Guide Sysmon'], cloud: ['Carte de facturation cloud', 'Clé FIDO2 pour le compte root', 'Schéma d\'architecture'], certificats: ['Tampon officiel', 'Carte à puce', 'Lot d\'enveloppes scellées'],
    chimie: ['Fioles graduées', 'Pipettes', 'Bécher de 500 ml'], retro: ['Tournevis de précision', 'Analyseur logique', 'Station de soudage'], crypto: ['Dés de casino (pour Diceware)', 'Coffre à combinaison', 'Clé de sécurité FIDO2'],
    stegano: ['Appareil photo', 'Loupe éclairante', 'Tirages photo'], forensic: ['Bloqueur d\'écriture', 'Sachets de scellés', 'Disque de copie'], hasard: ['Dés à 20 faces', 'Pièce de monnaie truquée (pour la démo)', 'Générateur de bruit'],
    web: ['Écran supplémentaire', 'Livre sur le XSS', 'Tablette de test'], api: ['Collection de requêtes Postman imprimée', 'Téléphone de test', 'Badge développeur'], deps: ['Étagère métallique', 'Étiquettes de version', 'Inventaire papier'],
    devsecops: ['Conteneur miniature', 'Clé USB du pipeline', 'Autocollants « No secrets in git »'], vuln: ['Grille CVSS plastifiée', 'Rapport de pentest', 'Tampon « CRITIQUE »'],
    osint: ['Punaises et fil rouge', 'Carte routière', 'Jumelles'], courrier: ['Rouleau d\'étiquettes', 'Balance postale', 'Pile de lettres à trier'], vieprivee: ['Cache-webcam', 'Filtre de confidentialité pour écran', 'Brochure RGPD'],
    soc: ['Café en grains', 'Écran mural', 'Casque antibruit'], detection: ['Loupe de chasseur', 'Carnet de règles YARA', 'Échantillons étiquetés'], crise: ['Gyrophare de rechange', 'Talkie-walkie', 'Paperboard'], ecole: ['Craies', 'Manuels', 'Copies à corriger'],
  };
  const SUSPECTS = [
    ['Colis sans expéditeur qui fait tic-tac', 'Un colis sans expéditeur, inattendu et anormal ne s\'ouvre pas : on prévient la sécurité.'],
    ['Clé USB trouvée sur le parking, étiquetée « Salaires 2026 »', 'Une clé trouvée est un appât classique : elle peut contenir un programme qui s\'exécute dès qu\'on la branche.'],
    ['Paquet marqué « URGENT — à ouvrir uniquement sur un poste administrateur »', 'L\'urgence et la demande de privilèges sont deux signaux typiques d\'ingénierie sociale.'],
    ['Enveloppe dont l\'adresse de retour est un site en .top', 'Expéditeur incohérent : le même réflexe que pour un mail de phishing.'],
    ['Colis « cadeau du directeur » avec un QR code à scanner', 'Un QR code inattendu peut mener à une page de vol d\'identifiants (quishing).'],
    ['Boîte adressée à « Service Informatique » avec un chargeur de téléphone offert', 'Un câble ou un chargeur piégé peut injecter des frappes clavier dans l\'ordinateur.'],
  ];
  const RX_SUSPECT = ['minuterie', 'usb', 'usb', 'papier', 'papier', 'cable'];
  const h32 = t => { let x = 2166136261; for (const ch of String(t)) x = Math.imul(x ^ ch.charCodeAt(0), 16777619) >>> 0; return x; };
  const details = c => { const h = h32(c.id), si = SUSPECTS.findIndex(x => x[0] === c.item), rx = c.suspect ? RX_SUSPECT[si] || 'usb' : /USB/i.test(c.item) ? 'usb' : /Câble|câble|Rouleau/.test(c.item) ? 'bobine' : /Disque|SSD|RAM|Switch|Sonde|Analyseur|Station|Écran|Téléphone|Tablette|Appareil/i.test(c.item) ? 'electronique' : /Manuel|Livre|Guide|Rapport|Carte|Brochure|Copies|Lettres|Schéma|Licence|enveloppes|Tirages|Grille|Carnet|Paperboard|Inventaire|Étiquettes|imprimée/i.test(c.item) ? 'papier' : 'objet';
    const pd = .4 + (h % 60) / 10, ecart = c.suspect && ['minuterie', 'usb', 'cable'].includes(rx) ? .6 + (h % 9) / 10 : ((h >>> 3) % 7 - 3) / 100; return { pd, pr: Math.max(.1, pd + ecart), rx, suivi: 'H51-' + (h % 900000 + 100000) }; };
  const RX = {
    papier: '<rect x="18" y="16" width="60" height="44" rx="2" fill="#cfe8ff" opacity=".35"/><rect x="22" y="20" width="52" height="36" fill="#cfe8ff" opacity=".25"/>',
    objet: '<rect x="28" y="22" width="40" height="30" rx="6" fill="#cfe8ff" opacity=".45"/>',
    bobine: '<circle cx="48" cy="38" r="18" fill="none" stroke="#e6f3ff" stroke-width="6" opacity=".7"/><circle cx="48" cy="38" r="8" fill="none" stroke="#e6f3ff" stroke-width="4" opacity=".6"/>',
    electronique: '<rect x="24" y="22" width="48" height="32" rx="3" fill="#cfe8ff" opacity=".35"/><rect x="34" y="30" width="12" height="10" fill="#fff" opacity=".8"/><rect x="52" y="30" width="10" height="8" fill="#fff" opacity=".7"/><path d="M28 48h40" stroke="#fff" stroke-width="2" opacity=".6"/>',
    usb: '<rect x="36" y="32" width="22" height="10" rx="2" fill="#fff" opacity=".9"/><rect x="58" y="34" width="7" height="6" fill="#fff" opacity=".7"/><rect x="40" y="35" width="6" height="4" fill="#5aa0ff"/>',
    minuterie: '<rect x="26" y="26" width="18" height="26" rx="2" fill="#fff" opacity=".85"/><rect x="48" y="30" width="22" height="14" rx="2" fill="#fff" opacity=".7"/><path d="M35 26C40 12 60 14 60 30M44 40h4M70 37c6 0 8 8 2 12" stroke="#ffd24a" stroke-width="2" fill="none"/>',
    cable: '<path d="M18 40c10-14 20 12 30 0s20 10 26-4" stroke="#fff" stroke-width="4" fill="none" opacity=".8"/><rect x="40" y="34" width="14" height="10" rx="1" fill="#ffd24a"/><path d="M43 37h8M43 40h8" stroke="#333" stroke-width="1"/>',
  };
  const rayonsX = d => `<svg viewBox="0 0 96 76" class="qa-rx" aria-label="Image aux rayons X"><rect width="96" height="76" rx="6" fill="#0b2a52"/><rect x="10" y="10" width="76" height="56" rx="3" fill="none" stroke="#7fb6ff" stroke-dasharray="3 3"/>${RX[d.rx]}<text x="8" y="72" fill="#7fb6ff" font-size="6" font-family="monospace">RX · ${d.suivi}</text></svg>`;
  const SENDERS = ['Fournitures Valdorne', 'Atelier Orsalis', 'Logistique H51', 'Comptoir du réseau', 'Imprimerie du Nord', 'Matériel Pro Chatou', 'Bureau central'];
  const tip = id => { const kb = H.rooms[id]?.kb || []; if (!kb.length) return ''; const t = kb[Math.floor(Math.random() * kb.length)][1]; return t.split(/(?<=[.!?])\s/)[0]; };

  function newBatch(slot, prev) {
    const rooms = Object.keys(H.rooms), suspects = new Set();
    const n = 2 + Math.floor(Math.random() * 2);
    while (suspects.size < n) suspects.add(rooms[Math.floor(Math.random() * rooms.length)]);
    const colis = rooms.map((id, i) => {
      if (suspects.has(id)) { const s = SUSPECTS[Math.floor(Math.random() * SUSPECTS.length)]; return { id: slot + '-' + i, room: id, suspect: true, item: s[0], lesson: s[1], sender: ['???', 'Inconnu', 'expedition@livraison-rapide.top', 'Le directeur (?)'][i % 4], status: 'attente' }; }
      const items = ITEMS[id] || ['Carton de fournitures']; return { id: slot + '-' + i, room: id, item: items[Math.floor(Math.random() * items.length)], tip: tip(id), sender: SENDERS[(i * 7 + slot) % SENDERS.length], status: 'attente' };
    });
    const st = prev || { stats: { livres: 0, signales: 0, erreurs: 0, retours: 0, creneaux: [] }, recus: {} };
    if (prev) st.stats.retours += prev.colis.filter(c => c.status === 'attente' && !c.suspect).length;
    st.slot = slot; st.colis = colis;
    return st;
  }
  function state() {
    let s = load(); const now = slotNow();
    if (!s || s.slot !== now) { const fresh = !s || s.slot < now; s = newBatch(now, s); save(s); if (fresh && H.journal) H.journal.log('quai', `Livraison au quai : ${s.colis.length} colis`); }
    return s;
  }
  const left = () => { const ms = (slotNow() + 1) * SLOT - Date.now(), m = Math.floor(ms / 60000), sec = Math.floor(ms / 1000) % 60; return `${m} min ${String(sec).padStart(2, '0')} s`; };
  const waiting = () => state().colis.filter(c => c.status === 'attente' || c.status === 'ouvert').length;

  const noter = (s, txt) => { (s.registre = s.registre || []).unshift([new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }), txt]); s.registre = s.registre.slice(0, 30); };
  function act(c, what) {
    const s = state(), k = s.colis.find(x => x.id === c.id); if (!k) return;
    const room = H.rooms[k.room];
    if (what === 'peser') { k.pese = 1; noter(s, `Pesée du colis pour ${room.name}`); save(s); return; }
    if (what === 'rx') { k.rx = 1; noter(s, `Passage aux rayons X du colis pour ${room.name}`); save(s); return; }
    if (what === 'signaler' && k.suspect && (k.rx || k.pese)) { s.stats.inspectes = (s.stats.inspectes || 0) + 1; if (s.stats.inspectes >= 5) H.journal.earn('inspecteur-colis'); }
    noter(s, { ouvrir: `Ouverture du colis pour ${room.name}`, signaler: `Colis pour ${room.name} signalé au SOC`, livrer: `Colis livré en salle ${room.num}` }[what] || what);
    if (what === 'ouvrir') {
      if (k.suspect) { k.status = 'piege'; s.stats.erreurs++; H.toast(`💥 Colis piégé ouvert ! <br><span class="hint" style="margin:0">${H.esc(k.lesson)}</span>`); H.ambiance?.sound.alarm(); H.journal.log('quai', `Colis piégé ouvert (${k.item})`); }
      else k.status = 'ouvert';
    } else if (what === 'signaler') {
      if (k.suspect) { k.status = 'signale'; s.stats.signales++; H.toast(`🛡️ Bien vu : colis suspect signalé au SOC.<br><span class="hint" style="margin:0">${H.esc(k.lesson)}</span>`); H.journal.log('quai', `Colis suspect signalé : ${k.item}`); if (s.stats.signales >= 3) H.journal.earn('vigilant'); }
      else { k.status = 'ouvert'; s.stats.erreurs++; H.toast('Fausse alerte : ce colis était normal. Le SOC te le renvoie ouvert.'); }
    } else if (what === 'livrer') {
      k.status = 'livre'; s.stats.livres++;
      (s.recus[k.room] = s.recus[k.room] || []).unshift({ item: k.item, tip: k.tip, at: new Date().toLocaleString('fr-FR') });
      s.recus[k.room] = s.recus[k.room].slice(0, 5);
      if (!s.stats.creneaux.includes(s.slot)) s.stats.creneaux.push(s.slot);
      H.journal.log('quai', `Colis livré en salle ${room.num} — ${room.name} : ${k.item}`);
      if (s.colis.filter(x => !x.suspect).every(x => x.status === 'livre')) { H.journal.earn('livreur-quai'); H.toast('📦 Tous les colis de ce créneau sont distribués !'); }
      if (s.stats.creneaux.length >= 5) H.journal.earn('logisticien');
    }
    save(s);
  }

  const box = (c, open) => `<svg viewBox="0 0 64 52" class="colis-svg ${c.suspect ? 'sus' : ''}" aria-hidden="true">${open ? '<path d="M6 16L18 4h28l12 12" fill="#b58d55"/><path d="M6 16l-4-8 16-4M58 16l4-8-16-4" fill="#a07a44"/>' : '<rect x="6" y="10" width="52" height="8" fill="#b58d55"/>'}<rect x="6" y="16" width="52" height="34" fill="#9b7a48" stroke="#6e532e"/><path d="M32 16v34" stroke="#d9c39a" stroke-width="5"/>${open ? '' : '<rect x="27" y="10" width="10" height="8" fill="#d9c39a"/>'}<rect x="10" y="30" width="16" height="10" fill="#f5f1e6"/><path d="M12 33h12M12 36h8" stroke="#555" stroke-width="1"/>${c.suspect ? '<path d="M44 24l4 8h-8z" fill="#eb5757"/>' : ''}</svg>`;

  H.view('quai', {
    title: 'Quai de chargement', icon: 'quai', sub: 'Une livraison toutes les 30 minutes',
    render(v) {
      const s = state();
      const draw = () => {
        const st = state(), list = st.colis, filt = v._filt || 'attente';
        const shown = list.filter(c => filt === 'tout' || (filt === 'attente' ? ['attente', 'ouvert'].includes(c.status) : !['attente', 'ouvert'].includes(c.status)));
        H.$('#qa-stats', v).innerHTML = `<div class="stat"><b>${waiting()}</b><span>colis à traiter</span></div><div class="stat ok"><b>${list.filter(c => c.status === 'livre').length}</b><span>livrés ce créneau</span></div><div class="stat"><b id="qa-left">${left()}</b><span>avant la prochaine livraison</span></div><div class="stat ok"><b>${st.stats.livres}</b><span>livrés au total</span></div><div class="stat ok"><b>${st.stats.signales}</b><span>colis piégés repérés</span></div><div class="stat ${st.stats.erreurs ? 'warn' : ''}"><b>${st.stats.erreurs}</b><span>erreurs</span></div>`;
        H.$('#qa-grid', v).innerHTML = shown.map(c => {
          const r = H.rooms[c.room], op = c.status !== 'attente';
          const statusTxt = { attente: '', ouvert: '', livre: '<span class="tag ok">livré</span>', signale: '<span class="tag ok">signalé au SOC</span>', piege: '<span class="tag bad">piège ouvert</span>' }[c.status];
          return `<div class="colis ${c.status} ${c.suspect && op ? 'is-sus' : ''}" data-id="${c.id}">${box(c, op)}
            <div class="colis-info"><div class="hint" style="margin:0">Pour la salle ${r.num}</div><b>${H.esc(r.name)}</b><div class="hint" style="margin:2px 0 0">Expéditeur : ${H.esc(c.sender)}</div>
            ${(() => { const d = details(c); return `<div class="qa-etiq"><code>${d.suivi}</code> · déclaré ${d.pd.toFixed(1).replace('.', ',')} kg${c.pese ? ` · <b class="${Math.abs(d.pr - d.pd) > .3 ? 'qa-ko' : 'qa-ok'}">pesé ${d.pr.toFixed(2).replace('.', ',')} kg</b>` : ''}</div>${c.rx && c.status === 'attente' ? rayonsX(d) : ''}`; })()}
            ${c.status === 'attente' ? '<p class="colis-desc hint">Contenu inconnu : inspecte-le avant de l\'ouvrir.</p>' : `<p class="colis-desc"><b>${H.esc(c.item)}</b></p>${c.tip && c.status !== 'piege' ? `<p class="hint" style="margin:0">📝 Note glissée dans le colis : ${H.esc(c.tip)}</p>` : ''}${c.lesson && op ? `<p class="hint" style="margin:0">⚠ ${H.esc(c.lesson)}</p>` : ''}`}
            <div class="row" style="margin:8px 0 0;gap:5px;flex-wrap:wrap">${c.status === 'attente' ? `${c.pese ? '' : '<button class="btn" data-a="peser">⚖️ Peser</button>'}${c.rx ? '' : '<button class="btn" data-a="rx">☢️ Rayons X</button>'}<button class="btn" data-a="ouvrir">📂 Ouvrir</button><button class="btn" data-a="signaler">🛡️ Signaler</button>` : c.status === 'ouvert' ? `<button class="btn primary" data-a="livrer">Livrer en salle ${r.num}</button>` : statusTxt}</div></div></div>`;
        }).join('') || `<p class="hint">${filt === 'attente' ? 'Tout est traité pour ce créneau. La prochaine livraison arrive dans ' + left() + '.' : 'Rien ici.'}</p>`;
        H.$$('[data-a]', v).forEach(b => b.onclick = () => { const id = b.closest('.colis').dataset.id; act({ id }, b.dataset.a); draw(); });
      };
      v.innerHTML = `<div class="room-head"><div><div class="stencil">Quai de chargement</div><h1>Quai de chargement</h1><p>Toutes les 30 minutes, un camion se met à quai et dépose un colis pour chaque salle du hangar. Avant d\'ouvrir, inspecte : la pesée trahit un poids anormal, les rayons X montrent ce qu\'il y a dedans, et l\'étiquette dit d\'où il vient. Les colis piégés ne s\'ouvrent pas : on les signale au SOC.</p></div><div class="room-banner qa-vue" role="img" aria-label="La zone logistique vue depuis le grand hall"><span class="cv-vue-leg">📍 Logistique, vue du hall</span></div></div>
        <div class="qa-scene" id="qa-3d"></div>
        <div class="qa-camion">${(() => { const h = h32('camion' + s.slot), tr = ['Transports Valdorne', 'Fret Express Nord', 'Logistique H51', 'Rapid\'Colis'][h % 4], pl = `${'ABCDEFGHJKLMN'[h % 13]}${'PQRSTVWXYZ'[(h >>> 4) % 10]}-${String(h % 900 + 100)}-${'ABCDEFGH'[(h >>> 8) % 8]}${'KLMNPRST'[(h >>> 12) % 8]}`; return `🚚 <b>${tr}</b> · plaque <code>${pl}</code> · porte de quai n° 2 · ${s.colis.length} colis, dont quelques-uns à inspecter`; })()}</div>
        <div class="stats" id="qa-stats"></div>
        <div class="row"><div class="seg" id="qa-f"><button data-f="attente" class="on">À traiter</button><button data-f="fait">Traités</button><button data-f="tout">Tous</button></div><span class="hint" style="margin:0">Livraison n° ${s.slot % 10000} · arrivée à ${new Date(s.slot * SLOT).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</span></div>
        <div class="row" style="gap:6px;margin-top:8px"><button class="btn primary" id="qa-tout">📦 Livrer tous les colis ouverts</button><button class="btn" id="qa-reg">📒 Registre du quai</button></div><div id="qa-registre" hidden></div>
        <div class="colis-grid" id="qa-grid"></div>`;
      H.$('#qa-tout', v).onclick = () => { const ouverts = state().colis.filter(c => c.status === 'ouvert'); if (!ouverts.length) return H.toast?.('Aucun colis ouvert à livrer.'); ouverts.forEach(c => act({ id: c.id }, 'livrer')); H.toast?.(`📦 ${ouverts.length} colis livré(s) d'un coup.`); draw(); };
      H.$('#qa-reg', v).onclick = () => { const el = H.$('#qa-registre', v), reg = state().registre || []; el.hidden = !el.hidden; el.innerHTML = `<div class="card"><h3>📒 Registre du quai (créneau en cours)</h3>${reg.length ? `<table class="sc-tab">${reg.map(([t, x]) => `<tr><td><code>${t}</code></td><td>${H.esc(x)}</td></tr>`).join('')}</table>` : '<p class="hint">Rien d\'inscrit pour l\'instant.</p>'}</div>`; };
      let fait3d = false; try { fait3d = H.h3d?.ok && H.h3d.quai(H.$('#qa-3d', v), { attente: waiting(), arrivee: Date.now() - slotNow() * SLOT < 180000 }); } catch (e) { console.warn('quai 3D', e); }
      if (!fait3d) H.$('#qa-3d', v).innerHTML = H.dock?.(waiting()) || '';
      H.$('#qa-f', v).onclick = e => { const t = e.target.closest('button'); if (!t) return; v._filt = t.dataset.f; H.$$('#qa-f button', v).forEach(x => x.classList.toggle('on', x === t)); draw(); };
      draw();
      const iv = setInterval(() => { if (!v.isConnected) return clearInterval(iv); const el = H.$('#qa-left', v); if (el) el.textContent = left(); if (state().slot !== s.slot) H.rerender(); }, 1000);
    },
  });

  // colis reçus, affichés en haut de chaque salle
  H.quai = {
    state, waiting, left, slotNow,
    pourSalle: id => state().colis.some(c => c.room === id && !c.suspect && (c.status === 'attente' || c.status === 'ouvert')),
    depuis: () => Date.now() - slotNow() * SLOT,
    recus: id => (load()?.recus || {})[id] || [],
    strip(id) {
      const r = H.quai.recus(id); if (!r.length) return '';
      return `<details class="recus"><summary>📦 ${r.length} colis reçu(s) dans cette salle — dernier : ${H.esc(r[0].item)}</summary>${r.map(x => `<p style="margin:6px 0"><b>${H.esc(x.item)}</b> <span class="hint">· ${H.esc(x.at)}</span>${x.tip ? `<br><span class="hint">📝 ${H.esc(x.tip)}</span>` : ''}</p>`).join('')}</details>`;
    },
  };

  // nouvelle livraison pendant la visite : annonce au haut-parleur
  let known = (load() || {}).slot;
  setInterval(() => {
    const now = slotNow(); if (known === now) return; known = now; state();
    H.ambiance?.announce(`Livraison au quai de chargement : ${Object.keys(H.rooms).length} nouveaux colis à distribuer.`);
    H.toast?.(`🚚 Nouvelle livraison au quai : ${Object.keys(H.rooms).length} colis à distribuer.`);
    if (H.current === 'hall' || H.current === 'quai') H.rerender?.();
  }, 15000);
})();
