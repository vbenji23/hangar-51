// L'atelier : impression 3D et labo électronique. On assemble des montages en plaçant les pièces au bon endroit.
(() => {
  const KEY = 'h51-atelier';
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; } };
  const save = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };

  // chaque emplacement : [id, x %, y %, largeur %, hauteur %, libellé affiché une fois rempli]
  const PROJETS = [
    {
      id: 'rpi', nom: 'Serveur Raspberry Pi', emoji: '🍓', couleur: '#6fcf7f',
      intro: 'Un petit serveur domestique : il fera tourner un honeypot SSH ou un bloqueur de publicités pour tout le réseau.',
      base: '<rect x="40" y="40" width="420" height="260" rx="14" fill="#1f7a3d" stroke="#145a2b" stroke-width="4"/>' + [[70, 60], [430, 60], [70, 280], [430, 280]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="#e8e3d6" stroke="#145a2b" stroke-width="3"/>`).join('') + '<rect x="150" y="56" width="250" height="16" fill="#0e3d1d"/>' + Array.from({ length: 20 }, (_, i) => `<circle cx="${158 + i * 12.5}" cy="64" r="2.6" fill="#f2c230"/>`).join('') + '<path d="M120 200h80M260 200h120M180 120v80" stroke="#3aa35e" stroke-width="2" fill="none" opacity=".6"/><text x="250" y="290" text-anchor="middle" font-family="ui-monospace,monospace" font-size="12" fill="#bfe6c9">H51 PI · MODÈLE 5</text>',
      slots: [['cpu', 34, 34, 18, 22, 'Dissipateur'], ['sd', 2, 46, 13, 14, 'Carte microSD'], ['alim', 14, 80, 16, 14, 'Alimentation USB-C'], ['eth', 82, 58, 16, 22, 'Câble Ethernet'], ['ram', 58, 34, 16, 18, 'Mémoire']],
      pieces: [
        ['cpu', '🧊 Dissipateur thermique', 'Se colle sur le processeur pour évacuer la chaleur. Sans lui, le Pi ralentit tout seul quand il chauffe (throttling).'],
        ['sd', '💾 Carte microSD 64 Go', 'Contient le système (Raspberry Pi OS ou Debian). On l\'écrit avec Raspberry Pi Imager, qui permet aussi d\'activer SSH avec une clé.'],
        ['alim', '🔌 Alimentation USB-C 5 V / 5 A', 'Une alimentation trop faible provoque des plantages et corrompt la carte SD : c\'est la cause n°1 des pannes de Pi.'],
        ['eth', '🌐 Câble Ethernet', 'Pour un serveur, le câble est plus stable et plus sûr que le Wi-Fi.'],
        ['ram', '🧠 Puce mémoire 8 Go', 'Sur le vrai Pi, la mémoire est déjà soudée ; ici, on la pose pour l\'exercice.'],
        [null, '🔋 Chargeur d\'ordinateur portable 20 V', 'Piège : 20 V grilleraient la carte, qui attend du 5 V.'],
        [null, '📀 Lecteur de disquettes', 'Joli souvenir, mais aucun port pour le brancher.'],
      ],
    },
    {
      id: 'sdr', nom: 'Station radio SDR', emoji: '📡', couleur: '#56ccf2',
      intro: 'Un récepteur radio logiciel : avec lui, on écoute les avions (ADS-B), la météo par satellite ou on analyse une télécommande.',
      base: '<rect x="30" y="180" width="440" height="120" rx="10" fill="#4a3f33"/><rect x="40" y="190" width="420" height="100" rx="6" fill="#5c4f40"/><rect x="300" y="120" width="160" height="96" rx="6" fill="#0e1218" stroke="#3a4352" stroke-width="3"/><polyline points="310,190 330,170 345,182 360,140 375,186 395,160 420,176 450,150" fill="none" stroke="#56ccf2" stroke-width="2"/><text x="380" y="138" text-anchor="middle" font-family="ui-monospace,monospace" font-size="10" fill="#56ccf2">1090 MHz</text>',
      slots: [['antenne', 6, 4, 14, 52, 'Antenne'], ['coax', 18, 52, 20, 12, 'Câble coaxial'], ['dongle', 38, 54, 18, 14, 'Clé SDR'], ['pc', 58, 66, 22, 18, 'Ordinateur'], ['filtre', 6, 60, 12, 14, 'Filtre']],
      pieces: [
        ['antenne', '📶 Antenne télescopique', 'Sa longueur idéale dépend de la fréquence : environ un quart de la longueur d\'onde (7 cm pour 1090 MHz).'],
        ['coax', '〰️ Câble coaxial SMA', 'Il transporte le signal de l\'antenne au récepteur ; plus il est long, plus on perd de signal.'],
        ['dongle', '🔌 Clé SDR USB', 'Le récepteur : il numérise une bande de fréquences que le logiciel décode ensuite.'],
        ['pc', '💻 Ordinateur avec SDR++', 'Le logiciel affiche le spectre et décode. Écouter est légal dans beaucoup de cas ; émettre demande une licence.'],
        ['filtre', '🎚️ Filtre passe-bande', 'Il ne laisse passer que la bande utile et coupe les émetteurs FM trop puissants qui saturent la clé.'],
        [null, '📻 Poste à galène', 'Bel objet, mais il ne se branche pas en USB.'],
        [null, '🧲 Aimant de frigo', 'Aucun intérêt ici, et à éloigner des disques durs.'],
      ],
    },
    {
      id: 'meteo', nom: 'Station météo ESP32', emoji: '🌦️', couleur: '#f2994a',
      intro: 'Une station connectée qui envoie température et humidité au hangar. L\'occasion de voir comment sécuriser un objet connecté.',
      base: '<rect x="60" y="70" width="380" height="220" rx="8" fill="#e8e3d6" stroke="#9a9c97" stroke-width="3"/>' + Array.from({ length: 30 }, (_, i) => Array.from({ length: 16 }, (_, j) => `<circle cx="${80 + i * 12.5}" cy="${90 + j * 12.5}" r="1.6" fill="#b9b3a6"/>`).join('')).join('') + '<path d="M60 160h380" stroke="#eb5757" stroke-width="2" opacity=".5"/><path d="M60 172h380" stroke="#2f80ed" stroke-width="2" opacity=".5"/>',
      slots: [['esp', 20, 30, 22, 30, 'ESP32'], ['capteur', 60, 26, 14, 18, 'Capteur'], ['fils', 44, 40, 14, 12, 'Fils I2C'], ['batterie', 64, 62, 22, 16, 'Batterie'], ['boitier', 16, 70, 22, 14, 'Boîtier']],
      pieces: [
        ['esp', '🔲 Carte ESP32', 'Un microcontrôleur avec Wi-Fi : on change le mot de passe Wi-Fi par défaut, et on chiffre les données envoyées (MQTT sur TLS).'],
        ['capteur', '🌡️ Capteur BME280', 'Mesure température, humidité et pression, et dialogue avec l\'ESP32 par le bus I2C.'],
        ['fils', '🔗 Fils SDA / SCL', 'Les deux fils du bus I2C : données (SDA) et horloge (SCL), plus l\'alimentation 3,3 V et la masse.'],
        ['batterie', '🔋 Batterie 18650 + panneau', 'L\'ESP32 se met en sommeil profond entre deux mesures pour tenir des mois.'],
        ['boitier', '🖨️ Boîtier imprimé en 3D', 'Imprimé ici, à l\'atelier : ventilé pour la mesure, mais protégé de la pluie.'],
        [null, '🔊 Haut-parleur 100 W', 'Bien trop gourmand pour une station sur batterie.'],
        [null, '🔑 Clé USB trouvée sur le parking', 'On ne branche jamais une clé inconnue : direction le SOC.'],
      ],
    },
  ];
  const fait = () => load().faits || {};
  const terminer = p => {
    const s = load(); s.faits ||= {}; if (s.faits[p.id]) return; s.faits[p.id] = Date.now(); save(s);
    H.journal?.log('atelier', `Montage terminé à l'atelier : ${p.nom}`); H.journal?.earn('bricoleur');
    if (PROJETS.every(x => s.faits[x.id])) H.journal?.earn('maker');
  };

  H.view('atelier', {
    title: 'L\'atelier', icon: 'atelier', sub: 'Impression 3D et labo électronique', zone: 'Annexes',
    render(v) {
      let pid = PROJETS[0].id, choisi = null, place = {};
      const draw = () => {
        const p = PROJETS.find(x => x.id === pid), f = fait();
        const reste = p.pieces.filter(pc => !Object.values(place).includes(pc[1]));
        v.innerHTML = `<div class="room-head"><div><div class="stencil" style="color:#56ccf2">Annexes du hangar</div><h1>L'atelier</h1><p>L'imprimante 3D ronronne dans un coin, les fers à souder chauffent. Choisis un montage, puis place chaque pièce au bon endroit : glisse-la sur la carte, ou clique sur la pièce puis sur l'emplacement. Attention, des pièces inutiles se sont glissées dans le bac. Chaque montage réussi rejoint la vitrine du hall.</p></div>${H.banner('atelier', '#56ccf2')}</div>
          <div class="seg at-projets" role="tablist">${PROJETS.map(x => `<button data-p="${x.id}" class="${x.id === pid ? 'on' : ''}">${x.emoji} ${x.nom}${f[x.id] ? ' ✔' : ''}</button>`).join('')}</div>
          <p class="hint">${p.intro}</p>
          <div class="at-layout"><div class="at-plan"><svg viewBox="0 0 500 340" aria-hidden="true">${p.base}</svg>${p.slots.map(([id, x, y, w, h, lib]) => `<button class="at-slot ${place[id] ? 'rempli' : ''}" data-s="${id}" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%" aria-label="${place[id] ? lib : 'Emplacement vide'}">${place[id] ? `<span>${place[id].split(' ')[0]}</span><small>${lib}</small>` : '<span>?</span>'}</button>`).join('')}</div>
            <div class="card at-bac"><h3>Bac à pièces</h3><div class="at-pieces">${reste.map(pc => `<button class="at-piece ${choisi === pc[1] ? 'on' : ''}" draggable="true" data-n="${H.esc(pc[1])}">${pc[1]}</button>`).join('') || '<p class="hint">Bac vide.</p>'}</div><div id="at-fb" class="at-fb" aria-live="polite"></div>
            <p class="hint">${Object.keys(place).length} / ${p.slots.length} pièces posées${f[p.id] ? ' · déjà réussi' : ''}</p><button class="btn" id="at-reset">↺ Tout démonter</button></div></div>`;
        const fb = (html, ok) => { const e = H.$('#at-fb', v); e.innerHTML = html; e.className = 'at-fb ' + (ok ? 'ok' : 'bad'); };
        const poser = (nom, slot) => {
          const pc = p.pieces.find(x => x[1] === nom); if (!pc || place[slot]) return;
          if (pc[0] === slot) {
            place[slot] = nom; choisi = null; draw(); fb(`✔ ${pc[1]} : ${pc[2]}`, true);
            if (Object.keys(place).length === p.slots.length) { terminer(p); fb(`🎉 Montage terminé : <b>${p.nom}</b> ! Il rejoint la vitrine du hall.<br>${pc[2]}`, true); H.$('.at-plan', v).classList.add('fini'); }
          } else if (pc[0] === null) { fb(`✘ ${pc[1]} : ${pc[2]}`, false); }
          else { fb(`✘ Pas ici. Cette pièce va ailleurs sur le montage.`, false); }
        };
        H.$$('[data-p]', v).forEach(b => b.onclick = () => { pid = b.dataset.p; place = {}; choisi = null; draw(); });
        H.$$('.at-piece', v).forEach(b => {
          b.onclick = () => { choisi = choisi === b.dataset.n ? null : b.dataset.n; H.$$('.at-piece', v).forEach(x => x.classList.toggle('on', x.dataset.n === choisi)); const pc = p.pieces.find(x => x[1] === choisi); if (pc && pc[0] === null) fb(`✘ ${pc[1]} : ${pc[2]}`, false); };
          b.ondragstart = e => { e.dataTransfer.setData('text/plain', b.dataset.n); b.classList.add('drag'); };
          b.ondragend = () => b.classList.remove('drag');
        });
        H.$$('.at-slot', v).forEach(sl => {
          sl.onclick = () => { if (choisi) poser(choisi, sl.dataset.s); else if (!place[sl.dataset.s]) fb('Choisis d\'abord une pièce dans le bac.', false); };
          sl.ondragover = e => { e.preventDefault(); sl.classList.add('survol'); };
          sl.ondragleave = () => sl.classList.remove('survol');
          sl.ondrop = e => { e.preventDefault(); sl.classList.remove('survol'); poser(e.dataTransfer.getData('text/plain'), sl.dataset.s); };
        });
        H.$('#at-reset', v).onclick = () => { place = {}; choisi = null; draw(); };
      };
      draw();
    },
  });

  // la vitrine du hall : les objets fabriqués
  H.atelier = {
    PROJETS, fait,
    vitrine() {
      const f = fait();
      return `<div class="vitrine" aria-label="Vitrine de l'atelier"><span class="stencil" style="color:#56ccf2">Vitrine</span>${PROJETS.map(p => f[p.id] ? `<a class="vit-obj" href="#atelier" title="${p.nom}"><span>${p.emoji}</span><small>${p.nom}</small></a>` : `<a class="vit-obj vide" href="#atelier" title="Montage à réaliser à l'atelier"><span>?</span><small>À fabriquer</small></a>`).join('')}</div>`;
    },
  };
})();
