// Surprises du hangar : calendrier de l'Avent (cadeau du jour le reste de l'année), borne d'arcade « Pare-feu », carte postale
(() => {
  const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || 'null') ?? d; } catch { return d; } };
  const set = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

  /* ================= CALENDRIER DE L'AVENT / CADEAU DU JOUR ================= */
  const ASTUCES = [
    'Active la double authentification sur ta boîte mail : c\'est la clé de tous tes autres comptes.', 'Un gestionnaire de mots de passe retient pour toi un mot de passe différent par site.',
    'Les mises à jour corrigent des failles connues : les reporter, c\'est laisser la porte ouverte.', 'Survole un lien avant de cliquer : le vrai domaine est juste avant le premier « / ».',
    'Une phrase de passe de 5 mots au hasard est plus solide qu\'un mot compliqué de 8 caractères.', 'Le Wi-Fi public : pas de banque ni d\'achat sans VPN ou partage de connexion.',
    'Sauvegarde 3-2-1 : trois copies, deux supports, une hors site.', 'Une clé USB trouvée ne se branche pas : elle part au service informatique.',
    'Verrouille ton écran (Windows + L) dès que tu quittes ton poste.', 'Les « codes de vérification » ne se donnent jamais au téléphone, même à « ta banque ».',
    'HTTPS chiffre la connexion, mais ne prouve pas que le site est honnête.', 'Le principe du moindre privilège : chaque compte n\'a que les droits dont il a besoin.',
    'Un antivirus ne remplace pas la prudence : la plupart des attaques passent par un clic.', 'Désactive le Bluetooth et le Wi-Fi quand tu ne t\'en sers pas.',
    'Les questions secrètes (« ville de naissance ») se trouvent souvent sur les réseaux sociaux : réponds-y par un faux mot de passe.', 'Un mail urgent qui demande de payer vite ? Appelle la personne par un numéro que tu connais déjà.',
    'Chiffre le disque de ton portable (BitLocker, FileVault) : un vol ne devient pas une fuite.', 'Les mots de passe par défaut des box et caméras se changent dès l\'installation.',
    'Regarde les permissions d\'une appli avant de l\'installer : une lampe torche n\'a pas besoin de tes contacts.', 'Les journaux (logs) sont la mémoire d\'un système : sans eux, pas d\'enquête.',
    'Une attaque par force brute s\'arrête avec un verrouillage après quelques essais.', 'Le phishing par SMS s\'appelle le smishing : colis, amende, Ameli… méfiance.',
    'Un VPN cache ton trafic à ton fournisseur, pas à tout le monde.', 'Joyeux Noël : le meilleur cadeau, c\'est la double authentification pour toute la famille !',
  ];
  const auj = () => { const d = new Date(); return { y: d.getFullYear(), m: d.getMonth() + 1, j: d.getDate(), cle: d.toISOString().slice(0, 10) }; };
  const avent = () => { const a = auj(); return a.m === 12 && a.j <= 24; };
  const cal = () => get('h51-calendrier', { ouverts: {}, bonus: 0 });
  const prime = (j) => 10 + ((j * 7) % 4) * 5;
  function ouvrir(cle, jour) {
    const c = cal(); if (c.ouverts[cle]) return null;
    const p = prime(jour); c.ouverts[cle] = Date.now(); c.bonus = (c.bonus || 0) + p; set('h51-calendrier', c);
    H.journal?.log('cadeau', `Case ${jour} du calendrier ouverte : +${p} €`); H.journal?.earn('cadeau');
    if (avent() && Array.from({ length: 24 }, (_, i) => `${auj().y}-12-${String(i + 1).padStart(2, '0')}`).every(k => c.ouverts[k])) H.journal?.earn('avent-complet');
    return p;
  }
  const dispo = () => { const a = auj(); if (avent()) { const c = cal(); for (let j = 1; j <= a.j; j++) if (!c.ouverts[`${a.y}-12-${String(j).padStart(2, '0')}`]) return true; return false; } return !cal().ouverts[a.cle]; };

  H.view('calendrier', {
    title: avent() ? 'Calendrier de l\'Avent' : 'Cadeau du jour', icon: 'calendrier', sub: 'Une surprise par jour',
    render(v) {
      const a = auj(), c = cal();
      if (avent()) {
        const ordre = [7, 15, 2, 20, 11, 4, 23, 9, 17, 1, 13, 24, 6, 19, 3, 10, 22, 14, 5, 18, 8, 21, 12, 16];
        v.innerHTML = `<div class="room-head"><div><div class="stencil" style="color:#eb5757">Quartier général · décembre</div><h1>🎄 Calendrier de l'Avent du hangar</h1><p>Une case par jour jusqu'au 24 décembre : une astuce de cybersécurité et une prime pour la boutique. Les jours passés que tu as ratés peuvent encore s'ouvrir, mais les jours à venir restent scellés.</p></div>${H.banner('calendrier', '#eb5757')}</div>
          <div class="avent">${ordre.map(j => { const cle = `${a.y}-12-${String(j).padStart(2, '0')}`, ouvert = c.ouverts[cle], ok = j <= a.j; return `<button class="case ${ouvert ? 'ouverte' : ''} ${ok ? '' : 'scellee'} ${j === a.j ? 'aujourdhui' : ''}" data-j="${j}" ${ok ? '' : 'disabled'}><span class="num">${j}</span>${ouvert ? `<span class="contenu">💶 +${prime(j)} €</span>` : ok ? '<span class="noeud">🎀</span>' : '<span class="noeud">🔒</span>'}</button>`; }).join('')}</div>
          <div id="cal-msg"></div>`;
        H.$$('.case:not(.scellee)', v).forEach(b => b.onclick = () => {
          const j = +b.dataset.j, cle = `${a.y}-12-${String(j).padStart(2, '0')}`, p = ouvrir(cle, j);
          const msg = H.$('#cal-msg', v); msg.className = 'card cal-msg'; msg.innerHTML = `<h3>🎁 Case ${j}${p ? ` : +${p} € pour la boutique` : ''}</h3><p></p>`; msg.querySelector('p').textContent = ASTUCES[j - 1];
          b.classList.add('ouverte', 'anim'); b.innerHTML = `<span class="num">${j}</span><span class="contenu">💶 +${prime(j)} €</span>`;
          if (p) H.ambiance?.sound?.chime?.();
        });
      } else {
        const fait = c.ouverts[a.cle], astuce = ASTUCES[(a.j + a.m * 3) % ASTUCES.length];
        v.innerHTML = `<div class="room-head"><div><div class="stencil">Quartier général</div><h1>🎁 Cadeau du jour</h1><p>Chaque jour, un colis t'attend au Quartier général : une astuce de cybersécurité et une petite prime pour la boutique. En décembre, il devient un calendrier de l'Avent.</p></div>${H.banner('calendrier', '#f2c230')}</div>
          <div class="card cadeau-jour"><div class="gros-cadeau ${fait ? 'ouvert' : ''}">🎁</div>${fait ? '<p>Tu as déjà ouvert le cadeau d\'aujourd\'hui. Reviens demain !</p>' : '<button class="btn primary" id="cad-go">Ouvrir le cadeau</button>'}<div id="cal-msg"></div></div>`;
        H.$('#cad-go', v)?.addEventListener('click', () => { const p = ouvrir(a.cle, a.j); const m = H.$('#cal-msg', v); m.innerHTML = `<h3>+${p} € pour la boutique</h3><p></p>`; m.querySelector('p').textContent = astuce; H.$('.gros-cadeau', v).classList.add('ouvert'); H.$('#cad-go', v).remove(); H.ambiance?.sound?.chime?.(); });
      }
    },
  });

  /* ================= BORNE D'ARCADE « PARE-FEU » ================= */
  // règles de filtrage affichées sur la borne : on n'autorise que ce qui est prévu, tout le reste est bloqué
  const REGLES = [['HTTPS (443) → serveur web', true], ['DNS (53) → résolveur interne', true], ['SMTP (25) → serveur mail', true], ['SSH (22) depuis le VPN', true], ['Tout le reste', false]];
  const PAQUETS = [
    ['Internet', 'serveur web', 'TCP 443', true, 'HTTPS vers le serveur web : autorisé par la règle 1.'],
    ['Internet', 'serveur web', 'TCP 80', false, 'HTTP en clair (80) n\'est pas dans les règles : bloqué.'],
    ['Poste interne', 'résolveur interne', 'UDP 53', true, 'Requête DNS vers le résolveur interne : règle 2.'],
    ['Poste interne', '8.8.8.8', 'UDP 53', false, 'DNS vers un résolveur extérieur : pas prévu, on bloque (risque de tunnel DNS).'],
    ['Internet', 'serveur mail', 'TCP 25', true, 'Courrier entrant vers le serveur mail : règle 3.'],
    ['VPN', 'serveur Linux', 'TCP 22', true, 'SSH depuis le VPN : règle 4.'],
    ['Internet', 'serveur Linux', 'TCP 22', false, 'SSH directement depuis Internet : bloqué, il faut passer par le VPN.'],
    ['Internet', 'partage de fichiers', 'TCP 445', false, 'SMB (445) ouvert sur Internet : la porte d\'entrée des rançongiciels. Bloqué !'],
    ['Internet', 'poste interne', 'TCP 3389', false, 'Bureau à distance (RDP) depuis Internet : bloqué, cible favorite des attaquants.'],
    ['Internet', 'base de données', 'TCP 3306', false, 'Base de données MySQL exposée : jamais directement sur Internet.'],
    ['Internet', 'caméra IP', 'TCP 23', false, 'Telnet vers une caméra : protocole en clair et botnets Mirai. Bloqué.'],
    ['Internet', 'serveur web', 'TCP 8080', false, 'Port 8080 non prévu : bloqué (règle « tout le reste »).'],
    ['Poste interne', 'serveur mail', 'TCP 25', true, 'Envoi de courrier vers le serveur mail : règle 3.'],
    ['Internet', 'serveur web', 'TCP 443', true, 'Encore du HTTPS vers le site : autorisé.'],
  ];
  const DUREE = 45;
  function borne(host) {
    const st = get('h51-parefeu', { best: 0, parties: 0 });
    host.innerHTML = `<div class="card arcade pf"><div class="arcade-ecran pf-ecran"><div class="arcade-titre">PARE-FEU</div><div id="pf-zone"><p>Des paquets arrivent. Autorise ceux que les règles prévoient et <b>bloque tout le reste</b>. ${DUREE} secondes.</p><ol class="pf-regles">${REGLES.map(([r, ok]) => `<li class="${ok ? 'ok' : 'ko'}">${ok ? 'AUTORISER' : 'BLOQUER'} · ${r}</li>`).join('')}</ol><p class="hint">Meilleur score : <b>${st.best}</b> · parties : ${st.parties}</p><button class="btn primary" id="pf-go">▶ INSÉRER UNE PIÈCE</button></div></div></div>`;
    const zone = host.querySelector('#pf-zone');
    host.querySelector('#pf-go').onclick = function partie() {
      let score = 0, serie = 0, i = 0, fin = Date.now() + DUREE * 1000, erreurs = [], tirage = [];
      const suivant = () => { if (!tirage.length) tirage = PAQUETS.slice().sort(() => Math.random() - .5); return tirage.pop(); };
      let p = suivant();
      const rendu = () => {
        zone.innerHTML = `<div class="ar-hud"><span>SCORE ${score}</span><span>SÉRIE ×${serie}</span><span id="pf-t">${Math.ceil((fin - Date.now()) / 1000)} s</span></div><ol class="pf-regles mini">${REGLES.map(([r, ok]) => `<li class="${ok ? 'ok' : 'ko'}">${r}</li>`).join('')}</ol><div class="pf-paquet"><span class="pf-src"></span> ➜ <span class="pf-dst"></span><b class="pf-port"></b></div><div class="row" style="justify-content:center"><button class="btn ar-ok" data-r="1">✅ Autoriser</button><button class="btn ar-ko" data-r="0">⛔ Bloquer</button></div><div id="pf-fb" class="hint"></div><p class="hint">Raccourcis : ← autoriser · → bloquer</p>`;
        zone.querySelector('.pf-src').textContent = p[0]; zone.querySelector('.pf-dst').textContent = p[1]; zone.querySelector('.pf-port').textContent = p[2];
        zone.querySelectorAll('[data-r]').forEach(b => b.onclick = () => rep(b.dataset.r === '1'));
      };
      const rep = ok => {
        if (Date.now() > fin || !zone.querySelector('[data-r]') || zone.querySelector('[data-r]').disabled) return;
        const bon = ok === p[3]; if (bon) { serie++; score += serie >= 4 ? 2 : 1; } else { serie = 0; erreurs.push(p); }
        const fb = zone.querySelector('#pf-fb'); fb.textContent = (bon ? '✔ ' : '✘ ') + p[4]; fb.className = bon ? 'ok' : 'bad';
        zone.querySelectorAll('[data-r]').forEach(b => b.disabled = true);
        setTimeout(() => { p = suivant(); if (Date.now() < fin) rendu(); }, bon ? 650 : 1900);
      };
      const clavier = e => { if (!zone.isConnected) return document.removeEventListener('keydown', clavier); if (e.key === 'ArrowLeft') rep(true); if (e.key === 'ArrowRight') rep(false); };
      document.addEventListener('keydown', clavier);
      const tic = setInterval(() => { const t = zone.querySelector('#pf-t'); if (!zone.isConnected) return clearInterval(tic); const r = Math.max(0, Math.ceil((fin - Date.now()) / 1000)); if (t) t.textContent = r + ' s'; if (r <= 0) { clearInterval(tic); bilan(); } }, 250);
      const bilan = () => {
        document.removeEventListener('keydown', clavier);
        const s2 = get('h51-parefeu', { best: 0, parties: 0 }), record = score > s2.best; s2.parties++; if (record) s2.best = score; set('h51-parefeu', s2);
        H.journal?.log('arcade', `Pare-feu : ${score} points${record ? ' (record !)' : ''}`); if (score >= 20) H.journal?.earn('firewall');
        zone.innerHTML = `<div class="arcade-titre">GAME OVER</div><p>Score : <b>${score}</b>${record ? ' · <b>NOUVEAU RECORD !</b>' : ` · record : ${s2.best}`}</p>${erreurs.length ? `<details><summary>Revoir tes ${erreurs.length} erreur(s)</summary><ul class="ax-list">${erreurs.map(e => `<li>${e[0]} ➜ ${e[1]} (${e[2]}) : ${e[4]}</li>`).join('')}</ul></details>` : '<p>Aucune erreur, réseau parfaitement filtré !</p>'}<p class="hint">Un bon pare-feu fonctionne en liste blanche : on autorise le nécessaire, et la dernière règle bloque tout le reste.</p><button class="btn primary" id="pf-re">▶ REJOUER</button>`;
        zone.querySelector('#pf-re').onclick = partie;
      };
      rendu();
    };
  }

  /* ================= CARTE POSTALE ================= */
  function cartePostale() {
    const f = document.querySelector('.facade'); if (!f) return;
    const clone = f.cloneNode(true); clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); clone.setAttribute('width', 1200); clone.setAttribute('height', 300);
    // les animations CSS ne passent pas dans l'image : on fige la scène telle quelle
    const data = new XMLSerializer().serializeToString(clone), img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas'); c.width = 1300; c.height = 520; const x = c.getContext('2d');
      x.fillStyle = '#f4f1e6'; x.fillRect(0, 0, 1300, 520); x.drawImage(img, 50, 50, 1200, 300);
      x.strokeStyle = '#15181c'; x.lineWidth = 3; x.strokeRect(50, 50, 1200, 300);
      x.fillStyle = '#15181c'; x.font = 'bold 44px Georgia, serif'; x.fillText('Bons baisers du Hangar 51', 50, 425);
      x.font = '20px monospace'; x.fillStyle = '#5b6270'; const m = H.meteoReelle?.infos(); x.fillText(`${new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} · ${new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}${m ? ` · ${m.ville} ${m.temp} °C` : ''}`, 50, 465);
      x.fillStyle = '#f2c230'; x.fillRect(1090, 390, 110, 80); x.fillStyle = '#15181c'; x.font = 'bold 34px monospace'; x.fillText('H51', 1110, 442);
      for (let i = 0; i < 26; i++) { x.fillStyle = i % 2 ? '#15181c' : '#f2c230'; x.fillRect(i * 50, 0, 50, 14); x.fillRect(i * 50 + 25, 506, 50, 14); }
      const a = document.createElement('a'); a.download = `carte-postale-hangar-51-${auj().cle}.png`; a.href = c.toDataURL('image/png'); a.click();
      H.journal?.earn('photographe'); H.journal?.log('cadeau', 'Carte postale du hangar envoyée'); H.toast?.('📸 Carte postale enregistrée dans tes téléchargements');
    };
    img.onerror = () => H.toast?.('Impossible de créer la carte postale sur ce navigateur.');
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(data);
  }

  H.surprises = { dispo, avent, borne, cartePostale, bonus: () => cal().bonus || 0, arcade: () => (get('h51-parefeu', { best: 0 }).best || 0) + ((get('h51-annexes', {}).arcade || {}).best || 0) };
})();
