// Systèmes du hangar partagés par plusieurs lieux :
//  - H.acces : les autorisations du badge personnel (utilisées par l'ascenseur, le terminal, le badge)
//  - H.maintenance : l'usure des machines du hangar, leurs pannes et les interventions
//  - H.interphone : les annonces générales, visibles dans toutes les installations
(() => {
  /* ================= AUTORISATIONS DU BADGE ================= */
  const ACCES = () => [
    ['surface', '🏭 Surface', 'Hall, salles, QG, quai, annexes, laboratoires', true, ''],
    ['toit', '🌤️ Toit', 'Héliport, serre, télescope', true, ''],
    ['n1', '⚡ Niveau -1', 'Data center, énergie, archives, cœur', true, ''],
    ['direction', '🗝️ Bureau du directeur', 'Bureau et coffre de la direction', !!H.directeur?.ouvert(), 'grade Expert'],
    ['n2', '🕶️ Niveau -2', 'Sous-sol secret', !!H.secret?.ouvert(), '2 missions terminées ou passe-partout'],
    ['n3', '🔐 Niveau -3 · Bunker', 'Abri souterrain et salle de crise', !!H.bunker?.ouvert(), 'code du bunker trouvé'],
  ];
  H.acces = { liste: ACCES, a: id => !!ACCES().find(x => x[0] === id)?.[3] };
  // ajoute les autorisations sur la page du badge d'employé
  const ajouterAuBadge = () => {
    const vb = H.views?.badge; if (!vb || vb._acces) return; const r = vb.render; vb._acces = true;
    vb.render = function (v) { r.call(this, v); v.insertAdjacentHTML('beforeend', `<div class="card bd-acces"><h3>🔑 Autorisations de ton badge</h3><p class="hint">Le lecteur de l'ascenseur et des portes vérifie ces droits. Ils s'ajoutent automatiquement quand tu progresses.</p><div class="bd-liste">${ACCES().map(([, n, d, ok, cond]) => `<div class="bd-a ${ok ? 'ok' : ''}"><b>${ok ? '✅' : '🔒'} ${n}</b><small>${d}${ok ? '' : ` · il faut : ${cond}`}</small></div>`).join('')}</div></div>`); };
  };
  ajouterAuBadge(); setTimeout(ajouterAuBadge, 0);

  /* ================= MAINTENANCE ================= */
  const KM = 'h51-maintenance';
  // [id, emoji, nom, lieu, durée de vie (heures), symptôme, [bonne procédure, mauvaises…], explication]
  const MACHINES = [
    ['ascenseur', '🛗', 'Ascenseur', 'Hall', 30, 'La cabine s\'arrête entre deux étages et les portes ne s\'ouvrent plus.', ['Couper et consigner l\'alimentation (cadenas), puis remplacer le contacteur de porte', 'Forcer les portes au pied-de-biche', 'Appuyer sur tous les boutons en même temps'], 'Avant de toucher une machine électrique, on coupe et on « consigne » l\'alimentation pour que personne ne la remette en marche pendant l\'intervention.'],
    ['cameras', '📹', 'Caméras de surveillance', 'PC Sécurité', 20, 'Tous les écrans du mur de caméras affichent « PAS DE SIGNAL ».', ['Vérifier l\'alimentation PoE du switch des caméras, puis redémarrer l\'enregistreur', 'Changer tous les objectifs', 'Débrancher l\'enregistreur sans le sauvegarder'], 'Les caméras IP sont souvent alimentées par le câble réseau (PoE) : si le switch tombe, toutes s\'éteignent d\'un coup.'],
    ['clim', '❄️', 'Climatisation du data center', 'Niveau -1', 26, 'La température des baies grimpe : 34 °C et ça monte.', ['Nettoyer les filtres et faire vérifier le circuit frigorigène par un technicien habilité', 'Ouvrir les portes du data center en grand', 'Éteindre la moitié des serveurs au hasard'], 'Des filtres encrassés étouffent la clim. Le fluide frigorigène, lui, ne se manipule qu\'avec une habilitation.'],
    ['convoyeur', '📦', 'Convoyeur du quai', 'Quai', 18, 'Le tapis patine et les colis s\'entassent en bout de ligne.', ['Arrêt d\'urgence, puis retendre la courroie et graisser les rouleaux', 'Pousser les colis à la main sans arrêter le tapis', 'Augmenter la vitesse au maximum'], 'On n\'intervient jamais sur une machine en mouvement : arrêt d\'urgence d\'abord.'],
    ['imprimante3d', '🖨️', 'Imprimante 3D de l\'atelier', 'Atelier', 22, 'Le filament ne sort plus et la tête fait « clac clac ».', ['Chauffer la buse, la déboucher, puis recalibrer le plateau', 'Taper sur la tête d\'impression', 'Changer de couleur de filament'], 'Une buse bouchée se débouche à chaud ; le recalibrage évite que la pièce suivante se décolle.'],
    ['distributeur', '🥤', 'Distributeur de boissons', 'Hall', 16, 'Il avale les pièces et ne rend rien.', ['Ouvrir la trappe de service, retirer la pièce coincée dans le monnayeur et détartrer', 'Secouer la machine', 'Le débrancher pour toujours'], 'Secouer un distributeur est la cause d\'accidents chaque année : on ouvre la trappe de service.'],
    ['onduleur', '🔋', 'Onduleur principal', 'Niveau -1', 40, 'Bip continu : « batterie défectueuse ».', ['Faire un test de décharge et remplacer les batteries en fin de vie', 'Couper le bip et ignorer l\'alarme', 'Brancher une multiprise de plus dessus'], 'Les batteries d\'onduleur s\'usent (3 à 5 ans). Sans elles, à la prochaine coupure, les serveurs s\'éteignent brutalement.'],
  ];
  const mload = () => { let s; try { s = JSON.parse(localStorage.getItem(KM) || 'null'); } catch {} if (!s) { s = { dern: {}, gains: 0, faits: 0, attente: {} }; const now = Date.now(); MACHINES.forEach((m, i) => s.dern[m[0]] = now - (m[4] * 3600e3) * (.25 + ((i * 37) % 50) / 100)); try { localStorage.setItem(KM, JSON.stringify(s)); } catch {} } return { dern: {}, gains: 0, faits: 0, attente: {}, ...s }; };
  const msave = s => { try { localStorage.setItem(KM, JSON.stringify(s)); } catch {} };
  const usure = id => { const m = MACHINES.find(x => x[0] === id), s = mload(); return Math.min(100, Math.round((Date.now() - (s.dern[id] || Date.now())) / (m[4] * 3600e3) * 100)); };
  const enPanne = id => usure(id) >= 100;
  H.maintenance = { MACHINES, usure, enPanne, pannes: () => MACHINES.filter(m => enPanne(m[0])), gains: () => mload().gains };

  H.view('maintenance', {
    title: 'Maintenance', icon: 'maintenance', sub: 'Machines, usure et interventions', zone: 'Zone restreinte',
    render(v) {
      const draw = (msg) => {
        const s = mload(), P = MACHINES.filter(m => enPanne(m[0])).length;
        v.innerHTML = `<div class="room-head"><div><div class="stencil" style="color:#f2994a">🚧 Zone restreinte</div><h1>Le bureau de maintenance</h1><p>Chaque machine du hangar s'use avec le temps, en vrai : au-delà de 100 %, elle tombe en panne et ça se voit ailleurs (caméras coupées, ascenseur bloqué…). Choisis la bonne procédure d'intervention. Une maintenance préventive avant la panne compte aussi !</p></div>${H.banner('maintenance', '#f2994a')}</div>
          <div class="stats"><div class="stat"><b style="color:${P ? '#eb5757' : 'inherit'}">${P}</b><span>machine(s) en panne</span></div><div class="stat"><b>${s.faits}</b><span>interventions réussies</span></div><div class="stat"><b>${s.gains} €</b><span>primes de maintenance</span></div></div>
          ${msg ? `<div class="rp-bulle rpb-${msg[0]}">${msg[1]}</div>` : ''}
          <div class="mt-liste">${MACHINES.map(([id, e, n, lieu, vie, symp, procs, expl]) => { const u = usure(id), p = u >= 100, att = (s.attente[id] || 0) > Date.now(), ordre = [...procs].map((t, k) => [t, k]).sort((a, b) => ((a[0].length * 7 + id.length) % 5) - ((b[0].length * 7 + id.length) % 5));
            return `<div class="card mt-m ${p ? 'panne' : u >= 75 ? 'usee' : ''}"><div class="mt-tete"><span class="mt-e">${e}</span><div><b>${n}</b><small>${lieu} · durée de vie ${vie} h</small></div><span class="tag">${p ? '🔴 EN PANNE' : u >= 75 ? '🟠 usée' : '🟢 OK'}</span></div>
              <div class="meter"><i style="width:${u}%;background:${p ? '#eb5757' : u >= 75 ? '#f2994a' : '#6fcf7f'}"></i></div><small class="hint">Usure : ${u} %</small>
              ${p ? `<p class="mt-symp">⚠️ ${symp}</p>` : ''}
              ${p || u >= 50 ? `<details ${p ? 'open' : ''}><summary>🔧 ${p ? 'Intervenir' : 'Maintenance préventive'}</summary>${att ? '<p class="hint">⏳ Le chef d\'atelier vérifie ton dernier essai… réessaie dans quelques secondes.</p>' : `<div class="mt-procs">${ordre.map(([t, k]) => `<button class="btn" data-m="${id}" data-p="${k}">${t}</button>`).join('')}</div>`}</details>` : '<p class="hint">Rien à faire pour l\'instant.</p>'}</div>`; }).join('')}</div>`;
        H.$$('[data-m]', v).forEach(b => b.onclick = () => {
          const id = b.dataset.m, m = MACHINES.find(x => x[0] === id), s2 = mload(), etaitPanne = enPanne(id);
          if (+b.dataset.p === 0) { const piece = H.entrepot?.consommer(id); if (piece === false) { const P = H.entrepot.PIECES.find(x => x[5] === id); return draw(['faute', `✔ Bonne procédure… mais il n'y a plus de pièce en stock (${P[1].replace(/^\S+\s/, '').toLowerCase()}). <a href="#entrepot">Commande-la à l'entrepôt →</a>`]); } s2.dern[id] = Date.now(); s2.faits++; const g = etaitPanne ? 8 : 4; s2.gains += g; msave(s2); H.journal?.log('maintenance', `Maintenance : ${m[2]} ${etaitPanne ? 'réparé' : 'entretenu'}`); H.journal?.earn('technicien-maintenance'); if (s2.faits >= 10) H.journal?.earn('maintenance-pro'); H.ambiance?.sound?.chime?.(); draw(['ok', `✔ ${m[1]} ${m[2]} : intervention réussie (+${g} €). ${m[7]}`]); }
          else { s2.attente[id] = Date.now() + 15000; msave(s2); draw(['faute', `✘ Mauvaise procédure pour ${m[2].toLowerCase()}. ${m[7]}`]); setTimeout(() => v.isConnected && H.current === 'maintenance' && draw(), 15500); }
        });
      };
      draw();
    },
  });

  /* ================= INTERPHONE GÉNÉRAL ================= */
  const KI = 'h51-interphone';
  const iload = () => { try { return { histo: [], voix: true, ...JSON.parse(localStorage.getItem(KI) || '{}') }; } catch { return { histo: [], voix: true }; } };
  const isave = s => { try { localStorage.setItem(KI, JSON.stringify(s)); } catch {} };
  function carillon() { try { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; const c = new C(), t = c.currentTime; [[659, 0], [523, .35], [392, .7]].forEach(([f, d]) => { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f; o.type = 'sine'; g.gain.setValueAtTime(0, t + d); g.gain.linearRampToValueAtTime(.18, t + d + .02); g.gain.exponentialRampToValueAtTime(.001, t + d + .9); o.connect(g).connect(c.destination); o.start(t + d); o.stop(t + d + 1); }); setTimeout(() => c.close(), 2500); } catch {} }
  function annoncer(texte, zones = 'Toutes les installations') {
    texte = String(texte).trim().slice(0, 200); if (!texte) return;
    const s = iload(); s.histo.unshift([Date.now(), zones, texte]); s.histo.length = Math.min(s.histo.length, 20); isave(s);
    carillon(); H.journal?.log('annonce', `Interphone (${zones}) : ${texte}`); H.journal?.earn('speaker');
    document.querySelector('.ip-bandeau')?.remove();
    const b = document.createElement('div'); b.className = 'ip-bandeau'; b.setAttribute('role', 'status');
    b.innerHTML = `<span class="ip-ic">📢</span><div><small>INTERPHONE · ${H.esc(zones.toUpperCase())}</small><b>${H.esc(texte)}</b></div>`;
    document.body.appendChild(b); setTimeout(() => b.classList.add('out'), 8000); setTimeout(() => b.remove(), 8600);
    if (s.voix && 'speechSynthesis' in window) setTimeout(() => { try { const u = new SpeechSynthesisUtterance(texte); u.lang = 'fr-FR'; u.rate = .95; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch {} }, 1300);
  }
  const MODELES = ['Exercice d\'évacuation dans 10 minutes. Merci de rejoindre le point de rassemblement.', 'Le camion de livraison est arrivé au quai de chargement.', 'Rappel : verrouillez votre session quand vous quittez votre poste.', 'Le café est prêt à la cafétéria.', 'Maintenance de l\'ascenseur en cours. Merci d\'utiliser l\'escalier.', 'Alerte phishing : ne cliquez pas sur le mail « Facture impayée ».'];
  const ZONES = ['Toutes les installations', 'Hall et salles', 'Quartier général', 'Quai de chargement', 'Annexes', 'Laboratoires', 'Sous-sol', 'Zone restreinte'];
  H.interphone = { annoncer };
  H.view('interphone', {
    title: 'Interphone général', icon: 'interphone', sub: 'Annonces dans toutes les installations', zone: 'Zone restreinte',
    render(v) {
      const draw = () => {
        const s = iload();
        v.innerHTML = `<div class="room-head"><div><div class="stencil" style="color:#f2994a">🚧 Zone restreinte</div><h1>Interphone général</h1><p>Le micro de la régie : ton annonce s'affiche en bandeau dans toutes les pages du hangar, avec le carillon, et peut être lue à voix haute par la synthèse vocale de ton navigateur.</p></div>${H.banner('interphone', '#f2994a')}</div>
          <div class="grid2"><div class="card"><h3>🎙️ Nouvelle annonce</h3><label>Zones<select id="ip-z">${ZONES.map(z => `<option>${z}</option>`).join('')}</select></label><textarea id="ip-t" rows="3" maxlength="200" placeholder="Ton annonce (200 caractères maximum)"></textarea><div class="row" style="gap:8px;align-items:center;margin-top:8px"><button class="btn primary" id="ip-go">📢 Diffuser</button><label class="rp-switch bq-filtre"><input type="checkbox" id="ip-v" ${s.voix ? 'checked' : ''}> Lire à voix haute</label></div>
            <h4>Annonces prêtes</h4><div class="ip-modeles">${MODELES.map((m, i) => `<button class="ip-m" data-i="${i}">${H.esc(m)}</button>`).join('')}</div></div>
          <div class="card"><h3>🗒️ Dernières annonces</h3>${s.histo.length ? `<ul class="cm-fil">${s.histo.map(([t, z, x]) => `<li><small>${new Date(t).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</small><span class="tag">${H.esc(z)}</span> ${H.esc(x)}</li>`).join('')}</ul>` : '<p class="hint">Aucune annonce diffusée.</p>'}</div></div>`;
        H.$('#ip-go', v).onclick = () => { const t = H.$('#ip-t', v).value; if (!t.trim()) return H.toast?.('Écris d\'abord ton annonce.'); annoncer(t, H.$('#ip-z', v).value); draw(); };
        H.$('#ip-v', v).onchange = e => { const s2 = iload(); s2.voix = e.target.checked; isave(s2); };
        H.$$('.ip-m', v).forEach(b => b.onclick = () => { H.$('#ip-t', v).value = MODELES[+b.dataset.i]; });
      };
      draw();
    },
  });
})();
