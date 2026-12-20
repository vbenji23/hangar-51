// Le drone de reconnaissance : on l'envoie explorer une salle du hangar. Au retour, il rapporte des matériaux
// (pour l'atelier de fabrication), un indice sur la salle, et parfois un fragment du plan du sous-sol secret.
(() => {
  const KEY = 'h51-reco';
  const VIDE = () => ({ mat: {}, frag: 0, jour: '', n: 0, vol: null, carnet: [], sorties: 0, visites: {} });
  const load = () => { try { return { ...VIDE(), ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return VIDE(); } };
  const save = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };
  const jour = () => new Date().toDateString();
  const DUREE = 20; // secondes de vol

  // matériaux : [emoji, nom, poids de tirage, rare]
  const MAT = {
    vis: ['🔩', 'Vis', 10], cable: ['🔌', 'Câble', 9], puce: ['💾', 'Puce', 7], cellule: ['🔋', 'Cellule de batterie', 6],
    aimant: ['🧲', 'Aimant', 5], antenne: ['📡', 'Antenne', 4], lentille: ['🔍', 'Lentille', 1.5, true], quartz: ['💠', 'Cristal de quartz', 1, true],
  };
  // destinations : [id, nom, indice rapporté]
  const LIEUX = [
    ['serveurs', 'Salle des serveurs', 'La caméra filme un écran : « uptime 412 days ». Un serveur jamais redémarré, c\'est souvent un serveur jamais mis à jour.'],
    ['reseau', 'Salle réseau', 'Le drone capte une requête DNS vers un sous-domaine de 60 caractères. Des noms aussi longs peuvent cacher un tunnel DNS.'],
    ['crypto', 'Salle crypto', 'Un post-it sur l\'écran : « ROT13 appliqué deux fois = texte d\'origine ».'],
    ['chimie', 'Labo de chimie', 'Sur une fiole : « Base64 n\'est PAS un chiffrement ». Quelqu\'un l\'a souligné trois fois.'],
    ['retro', 'Salle rétro-ingénierie', 'Le drone lit les deux premiers octets d\'un fichier : 4D 5A, soit « MZ ». C\'est un exécutable Windows.'],
    ['osint', 'Salle OSINT', 'Une photo épinglée au mur a encore ses données EXIF : coordonnées GPS comprises.'],
    ['web', 'Salle web', 'Un formulaire de test affiche une erreur SQL complète. Les messages d\'erreur détaillés aident les attaquants.'],
    ['soc', 'Centre SOC', 'Le drone voit 40 échecs de connexion SSH en 2 minutes, puis une réussite. Classique force brute.'],
    ['linux', 'Salle Linux', 'Un fichier /etc/shadow traîne en 644 sur un poste de test. Il devrait être lisible par root seulement.'],
    ['windows', 'Salle Windows', 'Le journal affiche l\'événement 1102 : quelqu\'un a effacé le journal de sécurité.'],
    ['datacenter', 'Le data center', 'Le chat dort sur la baie 7, qui est à 41 °C. Le drone conseille de vérifier la climatisation.'],
    ['archives', 'La salle des archives', 'Une étiquette sur une bande : « Sauvegarde hors ligne — ne pas brancher au réseau ». Parfait contre les rançongiciels.'],
    ['garage', 'Le garage', 'Le chariot élévateur a un badge accroché au rétroviseur. Un badge qui traîne, c\'est une porte ouverte.'],
    ['toit', 'Le toit', 'De là-haut, le drone repère une borne Wi-Fi nommée « H51-Invites » sans mot de passe.'],
    ['quai', 'Le quai de chargement', 'Un colis sans expéditeur clignote. Le drone préfère ne pas s\'en approcher.'],
    ['brassage', 'La baie de brassage', 'Un câble jaune pend dans le vide : un port du VLAN 99 est libre. À surveiller !'],
  ];

  const maxSorties = () => 3 + (H.fabrication?.a('batterie') ? 2 : 0);
  const sortiesRestantes = (s = load()) => maxSorties() - (s.jour === jour() ? s.n : 0);
  const lieux = () => LIEUX.filter(([id]) => H.rooms?.[id] || H.views?.[id]);

  function butin(lieu) {
    const rare = H.fabrication?.a('thermique') ? 2 : 1, tab = Object.entries(MAT).map(([k, [, , w, r]]) => [k, r ? w * rare : w]);
    const tot = tab.reduce((a, [, w]) => a + w, 0), out = {};
    const n = 2 + Math.floor(Math.random() * 3);
    for (let i = 0; i < n; i++) { let r = Math.random() * tot; for (const [k, w] of tab) { r -= w; if (r <= 0) { out[k] = (out[k] || 0) + 1; break; } } }
    const frag = Math.random() < (H.fabrication?.a('thermique') ? .3 : .18);
    return { out, frag, indice: LIEUX.find(x => x[0] === lieu)[2] };
  }

  // atterrissage : appelé à l'affichage si le vol est terminé
  function atterrir(s) {
    if (!s.vol || Date.now() < s.vol.fin) return null;
    const b = butin(s.vol.lieu), nom = LIEUX.find(x => x[0] === s.vol.lieu)[1];
    Object.entries(b.out).forEach(([k, q]) => s.mat[k] = (s.mat[k] || 0) + q);
    if (b.frag && s.frag < 3) s.frag++; else b.frag = false;
    s.carnet.unshift([Date.now(), nom, b.indice]); s.carnet.length = Math.min(s.carnet.length, 30);
    s.visites[s.vol.lieu] = (s.visites[s.vol.lieu] || 0) + 1; s.sorties++;
    const res = { ...b, nom }; s.vol = null; save(s);
    H.journal?.log('reco', `Drone de reconnaissance revenu de ${nom} : ${Object.entries(b.out).map(([k, q]) => `${q} ${MAT[k][1].toLowerCase()}`).join(', ')}${b.frag ? ', + un fragment de plan !' : ''}`);
    H.journal?.earn('pilote'); if (s.frag >= 3) H.journal?.earn('cartographe'); if (lieux().every(([id]) => s.visites[id])) H.journal?.earn('explorateur-drone');
    return res;
  }

  let tick = 0, dernier = null;
  H.view('reconnaissance', {
    title: 'Drone de reconnaissance', icon: 'reconnaissance', sub: 'Explorer les salles du hangar', zone: 'Annexes',
    render(v) {
      clearInterval(tick);
      const draw = () => {
        const s = load(), r = atterrir(s); if (r) dernier = r;
        const s2 = load(), rest = sortiesRestantes(s2), vol = s2.vol, L = lieux();
        const pct = vol ? Math.min(100, (Date.now() - vol.debut) / (vol.fin - vol.debut) * 100) : 0;
        v.innerHTML = `<div class="room-head"><div><div class="stencil" style="color:#56ccf2">Annexes du hangar</div><h1>Drone de reconnaissance</h1><p>Choisis une salle, envoie le drone : il fait le tour en ${DUREE} secondes et revient avec des <b>matériaux</b> pour l'atelier de fabrication, un <b>indice</b> filmé sur place, et parfois un <b>fragment du plan du sous-sol secret</b>.</p></div>${H.banner('reconnaissance', '#56ccf2')}</div>
          <div class="stats"><div class="stat"><b>${Math.max(0, rest)}/${maxSorties()}</b><span>sorties restantes aujourd'hui</span></div><div class="stat"><b>${s2.frag}/3</b><span>fragments du plan secret</span></div><div class="stat"><b>${Object.keys(s2.visites).length}/${L.length}</b><span>salles explorées</span></div><div class="stat"><b>${s2.sorties}</b><span>sorties en tout</span></div></div>
          <div class="grid2"><div class="card rd-ciel">${vol ? `<h3>🛸 En vol vers ${H.esc(LIEUX.find(x => x[0] === vol.lieu)[1])}…</h3><div class="rd-piste"><span class="rd-drone" style="left:${pct}%">🚁</span></div><div class="meter"><i style="width:${pct}%;background:#56ccf2"></i></div><p class="hint">Retour dans ${Math.max(0, Math.ceil((vol.fin - Date.now()) / 1000))} s. Tu peux visiter le hangar en attendant : il reviendra tout seul.</p>`
            : `<h3>🗺️ Où envoyer le drone ?</h3>${rest > 0 ? `<div class="rd-lieux">${L.map(([id, n]) => `<button class="rd-lieu ${s2.visites[id] ? 'vu' : ''}" data-lieu="${id}"><span class="qg-ic">${H.icon(id)}</span>${H.esc(n)}${s2.visites[id] ? '<i>✓</i>' : ''}</button>`).join('')}</div>` : `<p>🔋 Batterie à plat pour aujourd'hui. Reviens demain${H.fabrication?.a('batterie') ? '' : ', ou fabrique une batterie longue durée à l\'atelier'}.</p>`}`}</div>
          <div class="card"><h3>🎒 Soute du drone</h3><div class="rd-mat">${Object.entries(MAT).map(([k, [e, n, , rare]]) => `<span class="rd-m ${rare ? 'rare' : ''} ${s2.mat[k] ? '' : 'zero'}" title="${n}${rare ? ' (rare)' : ''}">${e}<b>${s2.mat[k] || 0}</b><small>${n}</small></span>`).join('')}<span class="rd-m ${s2.frag ? 'rare' : 'zero'}" title="Fragments du plan du sous-sol secret">🗺️<b>${s2.frag}/3</b><small>Plan secret</small></span></div><p class="hint">Les matériaux servent à l'<a href="#fabrication">atelier de fabrication</a>.</p></div></div>
          ${dernier ? `<div class="card rd-retour"><h3>📦 Retour de ${H.esc(dernier.nom)}</h3><p>${Object.entries(dernier.out).map(([k, q]) => `${MAT[k][0]} ${q} ${MAT[k][1].toLowerCase()}`).join(' · ')}${dernier.frag ? ' · <b class="rd-frag">🗺️ Un fragment du plan du sous-sol secret !</b>' : ''}</p><p class="rd-indice">🎥 ${H.esc(dernier.indice)}</p></div>` : ''}
          <div class="card"><h3>📓 Carnet de vol</h3>${s2.carnet.length ? `<ul class="rd-carnet">${s2.carnet.slice(0, 10).map(([t, n, i]) => `<li><b>${H.esc(n)}</b> <span class="hint" style="margin:0">${new Date(t).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</span><br>${H.esc(i)}</li>`).join('')}</ul>` : '<p class="hint">Aucun vol pour l\'instant.</p>'}</div>`;
        H.$$('[data-lieu]', v).forEach(b => b.onclick = () => {
          const s3 = load(); if (s3.vol || sortiesRestantes(s3) <= 0) return;
          if (s3.jour !== jour()) { s3.jour = jour(); s3.n = 0; }
          s3.n++; s3.vol = { lieu: b.dataset.lieu, debut: Date.now(), fin: Date.now() + DUREE * 1000 }; save(s3); dernier = null;
          H.ambiance?.sound?.chime?.(); draw();
        });
      };
      draw();
      tick = setInterval(() => { if (!v.isConnected || H.current !== 'reconnaissance') return clearInterval(tick); if (load().vol) draw(); }, 1000);
    },
  });
  H.reco = { MAT, load, save, maxSorties, sortiesRestantes, enVol: () => !!load().vol };
})();
