// Annexes du hangar : le toit et son héliport, le garage des véhicules, la cafétéria et sa borne d'arcade
(() => {
  const KEY = 'h51-annexes';
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; } };
  const save = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };
  const st = () => { const s = load(); s.garage ||= {}; s.vus ||= []; s.cafes ||= 0; s.arcade ||= { best: 0, parties: 0 }; return s; };
  const vu = id => { const s = st(); if (!s.vus.includes(id)) { s.vus.push(id); save(s); } if (['toit', 'garage', 'cafeteria'].every(x => s.vus.includes(x))) H.journal?.earn('visiteur'); };
  const head = (id, titre, texte, couleur) => `<div class="room-head"><div><div class="stencil" style="color:${couleur}">Annexes du hangar</div><h1>${titre}</h1><p>${texte}</p></div>${H.banner(id, couleur)}</div>`;
  const panneau = (v, html) => { const p = H.$('.ax-info', v); p.innerHTML = html; p.classList.remove('pop'); void p.offsetWidth; p.classList.add('pop'); };

  /* ================= LE TOIT ================= */
  const CIEL = { nuit: ['#0b1220', '#1e2a3c'], aube: ['#2c3a6b', '#f2a65a'], jour: ['#7fb9e6', '#e3f0f8'], crepuscule: ['#33285a', '#f07a5a'] };
  const ETOILES = [
    ['la Grande Ourse', 'Ses sept étoiles forment une casserole. En prolongeant le bord de la casserole cinq fois, on tombe sur l\'étoile Polaire, qui indique le nord.'],
    ['Orion', 'Le chasseur, reconnaissable aux trois étoiles alignées de sa ceinture. En hiver, c\'est la constellation la plus facile à repérer.'],
    ['Cassiopée', 'Un grand W de cinq étoiles, de l\'autre côté de l\'étoile Polaire par rapport à la Grande Ourse.'],
    ['les Pléiades', 'Un petit amas d\'étoiles jeunes, comme une minuscule casserole floue. Les marins s\'en servaient comme calendrier.'],
  ];
  const VOLS = ['Navette du SOC', 'Livraison de serveurs', 'Équipe de réponse à incident', 'Visite d\'inspection', 'Renfort cryptographes', 'Rotation de nuit'];
  function toitSvg(ph, met, helico) {
    const [c0, c1] = CIEL[ph], nuit = ph === 'nuit';
    const etoiles = nuit ? Array.from({ length: 40 }, (_, i) => `<circle class="${i % 5 ? '' : 'twinkle'}" cx="${(i * 97) % 1000}" cy="${(i * 53) % 150}" r="${i % 7 ? 1 : 1.8}" fill="#fff" opacity="${.4 + (i % 4) * .15}"/>`).join('') : '';
    const pluie = met === 'pluie' ? `<g class="ax-pluie">${Array.from({ length: 50 }, (_, i) => `<path d="M${(i * 41) % 1000} ${(i * 29) % 260}l-6 14" stroke="#9fc4e0" stroke-width="1.4" opacity=".6"/>`).join('')}</g>` : met === 'neige' ? `<g class="ax-neige">${Array.from({ length: 50 }, (_, i) => `<circle cx="${(i * 41) % 1000}" cy="${(i * 29) % 260}" r="2" fill="#fff" opacity=".8"/>`).join('')}</g>` : '';
    return `<svg class="ax-scene" viewBox="0 0 1000 340" role="img" aria-label="Le toit du hangar : héliport, panneaux solaires, antennes et télescope">
      <defs><linearGradient id="tx-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c0}"/><stop offset="1" stop-color="${c1}"/></linearGradient></defs>
      <rect width="1000" height="340" fill="url(#tx-sky)"/>${etoiles}
      ${nuit ? '<circle cx="860" cy="60" r="26" fill="#f4f1e6"/><circle cx="872" cy="52" r="24" fill="' + c0 + '"/>' : ph === 'jour' ? '<circle cx="860" cy="64" r="30" fill="#ffe28a" opacity=".9"/>' : '<circle cx="860" cy="150" r="34" fill="#ffb36b" opacity=".8"/>'}
      <path d="M0 230l80-30 90 18 120-40 110 30 140-26 120 34 100-22 140 28 100-12v60H0z" fill="${nuit ? '#141a24' : '#5e6976'}" opacity=".7"/>
      <rect y="250" width="1000" height="90" fill="${nuit ? '#1c222c' : '#6e7987'}"/><rect y="250" width="1000" height="6" fill="${nuit ? '#2d3542' : '#8b95a1'}"/>
      <g data-ax="heliport" class="ax-hot" tabindex="0" role="button" aria-label="Héliport"><ellipse cx="300" cy="290" rx="150" ry="32" fill="#3a4352" stroke="#f2c230" stroke-width="4"/><text x="300" y="304" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="40" fill="#f2c230">H</text>
        ${[0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = i / 8 * Math.PI * 2; return `<circle class="blink b${i % 3 + 1}" cx="${300 + Math.cos(a) * 150}" cy="${290 + Math.sin(a) * 32}" r="3.5" fill="#6fcf7f"/>`; }).join('')}
        ${helico ? `<g class="helico ${helico}"><g transform="translate(240 200)"><path d="M10 40c0-22 20-34 50-34h40c18 0 28 14 28 30v8c0 6-4 10-10 10H22c-8 0-12-6-12-14z" fill="#c0392b"/><path d="M84 12h26c10 0 16 8 16 18H84z" fill="#9fd0ea"/><path d="M-40 24h52" stroke="#c0392b" stroke-width="7"/><rect x="-50" y="12" width="8" height="22" fill="#c0392b"/><path d="M30 54v12M100 54v12M18 66h96" stroke="#555" stroke-width="4"/><rect x="58" y="0" width="8" height="8" fill="#555"/><g class="rotor"><rect x="-30" y="-4" width="184" height="5" rx="2" fill="#333"/></g></g></g>` : ''}</g>
      <g data-ax="solaire" class="ax-hot" tabindex="0" role="button" aria-label="Panneaux solaires"><rect x="505" y="205" width="230" height="55" fill="transparent"/>${[0, 1, 2].map(i => `<g transform="translate(${520 + i * 70} 214) skewX(-18)"><rect width="60" height="34" fill="#1f3a5f" stroke="#9aa5b1" stroke-width="2"/><path d="M20 0v34M40 0v34M0 17h60" stroke="#9aa5b1" stroke-width="1"/>${ph === 'jour' ? '<rect class="reflet" width="60" height="34" fill="#fff" opacity=".18"/>' : ''}</g><path d="M${545 + i * 70} 248v10" stroke="#5b6270" stroke-width="4"/>`).join('')}</g>
      <g data-ax="antenne" class="ax-hot" tabindex="0" role="button" aria-label="Antennes radio"><rect x="748" y="80" width="136" height="180" fill="transparent"/><path d="M770 258L790 120L810 258M776 220h28M782 180h16" stroke="#9aa5b1" stroke-width="4" fill="none"/><circle class="blink b1" cx="790" cy="116" r="5" fill="#eb5757"/><g class="ondes"><path d="M770 100a28 28 0 0 1 40 0M760 88a42 42 0 0 1 60 0" stroke="#f2c230" stroke-width="2.4" fill="none"/></g>
        <g transform="translate(840 196)"><path d="M0 62v-24" stroke="#9aa5b1" stroke-width="4"/><path d="M-26 12a34 34 0 0 0 52 26z" fill="#cfd6de" stroke="#9aa5b1" stroke-width="2"/><path d="M0 26l14-18" stroke="#9aa5b1" stroke-width="2"/></g></g>
      <g data-ax="telescope" class="ax-hot" tabindex="0" role="button" aria-label="Télescope"><rect x="890" y="150" width="90" height="110" fill="transparent"/><g transform="translate(930 196)"><path d="M0 62l-14-34M0 62l14-34M0 62v-34" stroke="#cfd6de" stroke-width="3"/><g transform="rotate(-30)"><rect x="-30" y="-12" width="62" height="16" rx="3" fill="#e8e3d6" stroke="#9aa5b1"/><rect x="30" y="-14" width="8" height="20" fill="#5b6270"/></g></g></g>
      <g transform="translate(60 206)"><rect width="70" height="44" fill="#3a4352"/><rect x="6" y="6" width="58" height="14" fill="#2b313b"/>${[0, 1, 2, 3].map(i => `<path d="M${10 + i * 14} 26v14" stroke="#5b6270" stroke-width="3"/>`).join('')}<g class="ventilo" style="transform-origin:35px 13px"><path d="M35 7v12M29 13h12" stroke="#9aa5b1" stroke-width="2"/></g></g>
      ${pluie}${met === 'brouillard' ? '<rect width="1000" height="340" fill="#d8dde2" opacity=".35"/>' : ''}
    </svg>`;
  }
  H.view('toit', {
    title: 'Le toit', icon: 'toit', sub: 'Héliport, panneaux solaires, antennes et télescope', zone: 'Annexes',
    render(v) {
      vu('toit'); H.journal?.earn('grimpeur');
      const ph = H.exterior?.phase() || 'jour', met = H.exterior?.meteo() || 'degage';
      const min = new Date().getMinutes(), helico = min < 3 ? 'arrive' : min < 10 ? 'pose' : min < 12 ? 'part' : '';
      v.innerHTML = head('toit', 'Le toit du hangar', 'On monte par l\'échelle de service. D\'ici, on voit toute la piste. Un hélicoptère se pose sur l\'héliport au début de chaque heure. Clique sur les installations pour voir ce qu\'elles racontent.', '#56ccf2') +
        `<div class="ax-layout"><div class="ax-stage">${toitSvg(ph, met, helico)}</div><aside class="card ax-info" aria-live="polite"><h3>Bienvenue sur le toit</h3><p class="hint">Clique sur l'héliport, les panneaux solaires, les antennes ou le télescope.</p></aside></div>`;
      const ACT = {
        heliport() {
          const now = new Date(), next = new Date(now); next.setHours(now.getHours() + 1, 0, 0, 0);
          const m = Math.round((next - now) / 60000), vol = VOLS[now.getHours() % VOLS.length];
          return `<h3>🚁 Héliport</h3><p>${helico === 'arrive' ? 'Un hélicoptère est en approche !' : helico === 'pose' ? `L'hélicoptère est posé : <b>${vol}</b>.` : helico === 'part' ? 'L\'hélicoptère redécolle.' : 'Piste libre.'}</p><p>Prochaine arrivée dans <b>${m} min</b> : ${VOLS[(now.getHours() + 1) % VOLS.length]}.</p><p class="hint">Les balises vertes clignotent pour guider le pilote de nuit.</p>`;
        },
        solaire() {
          const base = { jour: 100, aube: 35, crepuscule: 25, nuit: 0 }[ph], coef = { degage: 1, nuageux: .55, pluie: .3, brouillard: .4, neige: .2 }[met];
          const kw = Math.round(base * coef * .42 * 10) / 10;
          return `<h3>☀️ Panneaux solaires</h3><p>Production actuelle : <b>${kw} kW</b>${ph === 'nuit' ? ' (la nuit, les serveurs tournent sur le réseau électrique)' : ''}.</p><div class="ax-jauge"><i style="width:${Math.min(100, kw / 42 * 100)}%"></i></div><p class="hint">Un serveur allumé en permanence consomme de 200 à 500 W. Le refroidissement d'une salle serveurs peut consommer presque autant que les machines elles-mêmes.</p>`;
        },
        antenne() {
          const ann = (H.journal?.data.events || []).filter(e => e.type === 'annonce').slice(0, 5);
          return `<h3>📡 Antennes</h3><p>Le relais radio du haut-parleur. Dernières annonces captées :</p>${ann.length ? '<ul class="ax-list">' + ann.map(e => `<li><span class="hint">${H.esc(e.at)}</span> ${H.esc(e.text)}</li>`).join('') + '</ul>' : '<p class="hint">Rien capté pour l\'instant. Active le haut-parleur dans la Régie.</p>'}<p class="hint">La parabole, elle, reçoit la liaison satellite de secours.</p>`;
        },
        telescope() {
          const e = ETOILES[new Date().getDate() % ETOILES.length];
          return ph === 'nuit' ? `<h3>🔭 Télescope</h3><p>Ce soir, l'objectif est pointé sur <b>${e[0]}</b>.</p><p>${e[1]}</p>` : `<h3>🔭 Télescope</h3><p>De jour, le télescope sert de longue-vue : on voit ${met === 'brouillard' ? '… pas grand-chose, à cause du brouillard' : 'la tour de contrôle, le parking et le camion H51 Express qui arrive au quai'}.</p><p class="hint">Reviens la nuit (ou force la nuit dans la Régie) pour observer les étoiles.</p>`;
        },
      };
      H.$$('[data-ax]', v).forEach(g => { const go = () => panneau(v, ACT[g.dataset.ax]()); g.onclick = go; g.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } }; });
    },
  });

  /* ================= LE GARAGE ================= */
  const H24 = 24 * 3600e3;
  const FLOTTE = [
    { id: 'camion', nom: 'Camion H51 Express', role: 'Livre les colis au quai toutes les 30 minutes', jauge: 'Carburant', usure: 3,
      stat: () => `${(H.quai?.state().stats.creneaux || []).length} livraison(s) suivie(s) · ${H.quai?.state().stats.livres || 0} colis livrés`,
      astuce: 'Les camions modernes envoient leur position et leur état en continu (télématique). Un boîtier de suivi mal protégé peut révéler les trajets d\'une entreprise : on change les mots de passe par défaut et on chiffre les données envoyées.',
      svg: '<rect x="4" y="16" width="86" height="46" rx="3" fill="#e9e6df" stroke="#8c8a84"/><text x="47" y="44" text-anchor="middle" font-family="ui-monospace,monospace" font-size="10" font-weight="700" fill="#c0392b">H51 EXPRESS</text><path d="M90 30h20l12 16v16H90z" fill="#f2c230" stroke="#8c7020"/><path d="M94 34h13l8 11H94z" fill="#9fd0ea"/><circle cx="24" cy="64" r="8" fill="#222"/><circle cx="106" cy="64" r="8" fill="#222"/>' },
    { id: 'chariot', nom: 'Chariot élévateur', role: 'Range les palettes et les caisses du quai', jauge: 'Batterie', usure: 5,
      stat: () => `${(H.quai?.state().stats.livres || 0) + (H.quai?.state().stats.signales || 0)} colis manipulés`,
      astuce: 'Les engins de manutention connectés (badges, télécommandes radio) doivent être protégés comme n\'importe quel objet connecté : un signal radio rejoué peut déclencher une commande. Les systèmes sérieux utilisent des codes tournants.',
      svg: '<path d="M14 14v50M22 14v50" stroke="#5b6270" stroke-width="4"/><path d="M14 54h-14" stroke="#5b6270" stroke-width="4"/><rect x="26" y="30" width="56" height="28" rx="4" fill="#f2c230"/><path d="M40 30v-18h30l6 18" fill="none" stroke="#333" stroke-width="3"/><circle cx="38" cy="62" r="8" fill="#222"/><circle cx="72" cy="62" r="8" fill="#222"/>' },
    { id: 'patrouille', nom: 'Voiture de patrouille', role: 'Le garde fait sa ronde autour du hangar', jauge: 'Carburant', usure: 2,
      stat: () => `${(H.journal?.data.events || []).filter(e => e.type === 'visite').length} ronde(s) enregistrée(s)`,
      astuce: 'Attaque par relais sur les clés sans contact : deux complices relaient le signal de la clé restée dans la maison jusqu\'à la voiture, qui s\'ouvre. Parade : une pochette anti-ondes (cage de Faraday) ou désactiver l\'ouverture sans contact.',
      svg: '<path d="M8 46l10-18c3-5 7-8 14-8h40c7 0 11 3 14 8l10 18v12H8z" fill="#2f4f8f"/><rect x="44" y="12" width="20" height="8" rx="2" fill="#eb5757" class="gyro"/><path d="M26 30l6-8h44l6 8z" fill="#9fd0ea"/><rect x="8" y="42" width="100" height="5" fill="#f2f2f2"/><circle cx="30" cy="60" r="8" fill="#222"/><circle cx="86" cy="60" r="8" fill="#222"/>' },
    { id: 'drone', nom: 'Drone de surveillance', role: 'Survole la piste et le parking', jauge: 'Batterie', usure: 8,
      stat: () => `${Math.max(1, Math.floor((Date.now() - new Date().setHours(0, 0, 0, 0)) / 3600e3))} vol(s) aujourd'hui`,
      astuce: 'Un drone se guide au GPS. Le leurrage GPS (spoofing) consiste à émettre de faux signaux pour lui faire croire qu\'il est ailleurs. Les drones professionnels comparent le GPS avec d\'autres capteurs (centrale inertielle, caméra) pour détecter l\'incohérence.',
      svg: '<rect x="44" y="30" width="32" height="16" rx="5" fill="#3a4352"/><path d="M44 34L20 22M76 34l24-12M44 42L20 54M76 42l24 12" stroke="#5b6270" stroke-width="4"/>' + [[20, 22], [100, 22], [20, 54], [100, 54]].map(([x, y]) => `<g class="helice" style="transform-origin:${x}px ${y}px"><ellipse cx="${x}" cy="${y}" rx="14" ry="3" fill="#9aa5b1"/></g>`).join('') + '<circle cx="60" cy="48" r="4" fill="#56ccf2"/>' },
  ];
  const niveau = (s, f) => { const t = s.garage[f.id] || 0; return Math.max(5, Math.round(100 - ((Date.now() - t) / H24) * f.usure * 10)); };
  H.view('garage', {
    title: 'Le garage', icon: 'garage', sub: 'La flotte de véhicules du hangar', zone: 'Annexes',
    render(v) {
      vu('garage');
      const draw = () => {
        const s = st();
        v.innerHTML = head('garage', 'Le garage', 'Ici dorment les véhicules du hangar. Chacun s\'use avec le temps et le travail : fais l\'entretien, et le mécanicien t\'apprend au passage comment on attaque (et protège) ce genre d\'engin.', '#9b7a48') +
          `<div class="garage-grid">${FLOTTE.map(f => { const n = s.garage[f.id] ? niveau(s, f) : 40; return `<div class="card vehicule" data-v="${f.id}"><svg viewBox="0 0 124 74" class="veh-svg" aria-hidden="true">${f.svg}</svg><div><h3>${f.nom}</h3><p class="hint" style="margin:2px 0 8px">${f.role}</p><div class="ax-jauge ${n < 30 ? 'bas' : ''}"><i style="width:${n}%"></i></div><p class="hint" style="margin:4px 0">${f.jauge} : ${n}% · ${H.esc(f.stat())}</p><button class="btn" data-entretien>🔧 Faire l'entretien</button><div class="veh-astuce"></div></div></div>`; }).join('')}</div>`;
        H.$$('[data-entretien]', v).forEach(b => b.onclick = () => {
          const card = b.closest('.vehicule'), f = FLOTTE.find(x => x.id === card.dataset.v), s2 = st();
          s2.garage[f.id] = Date.now(); save(s2);
          H.journal?.log('garage', `Entretien : ${f.nom}`);
          if (FLOTTE.every(x => s2.garage[x.id])) H.journal?.earn('mecano');
          draw();
          const c2 = H.$(`.vehicule[data-v="${f.id}"]`, v); c2.classList.add('fait');
          H.$('.veh-astuce', c2).innerHTML = `<p><b>🧰 Le mot du mécano :</b> ${f.astuce}</p>`;
        });
      };
      draw();
    },
  });

  /* ================= LA CAFÉTÉRIA ================= */
  const PLATS = [
    ['Salade de cookies', 'sans traceurs tiers'], ['Gratin de logs', 'bien filtré au grep'], ['Hachis Parmentier SHA-256', 'irréversible'], ['Soupe de paquets', 'servie en TCP, sans perte'],
    ['Pâtes au pesto', 'saltées à point (sel unique par assiette)'], ['Croque-firewall', 'deny all par défaut'], ['Burger Base64', 'facile à décoder'], ['Quiche aux ports ouverts', 'à refermer après usage'],
    ['Tarte au patch', 'appliquée sans attendre'], ['Mousse au chiffrement', 'AES-256 extra fondant'], ['Flan de sauvegarde', 'règle 3-2-1 respectée'], ['Crêpe double authentification', 'deux couches de confiture'],
  ];
  // borne d'arcade : vrai site ou piège ? (domaines d'exemple, pour apprendre à lire une adresse)
  const MANCHES = [
    ['https://www.impots.gouv.fr/accueil', false, 'Le domaine est bien impots.gouv.fr : c\'est ce qui se trouve juste avant le premier / qui compte.'],
    ['https://impots.gouv.fr.remboursement-dossier.com', true, 'Le vrai domaine est remboursement-dossier.com. « impots.gouv.fr » n\'est qu\'un sous-domaine décoratif placé devant.'],
    ['https://www.paypa1.com/signin', true, 'paypa1 avec le chiffre 1 à la place du l : un faux domaine qui imite le vrai.'],
    ['https://accounts.google.com/signin', false, 'Domaine google.com, sous-domaine accounts : c\'est l\'adresse officielle de connexion Google.'],
    ['http://login-microsoftonline.support-securite.net', true, 'Le domaine réel est support-securite.net, et la page n\'est même pas en HTTPS.'],
    ['https://www.ameli.fr/assure', false, 'ameli.fr est le site officiel de l\'Assurance maladie.'],
    ['https://ameli-remboursement.info/carte-vitale', true, 'Un domaine qui reprend le nom d\'un service officiel avec un mot en plus (remboursement, securite, support) est un signal d\'alerte.'],
    ['https://github.com/vbenji23', false, 'Domaine github.com, chemin /vbenji23 : une page de profil normale.'],
    ['https://www.laposte.fr/outils/suivre-vos-envois', false, 'laposte.fr est le domaine officiel de La Poste.'],
    ['https://laposte-colis.fr-suivi.top/frais', true, 'Le domaine est fr-suivi.top. Les SMS « colis en attente, frais à payer » sont un grand classique.'],
    ['https://www.netflix.com/login', false, 'Domaine netflix.com : la vraie page de connexion.'],
    ['https://netflix-account-update.com', true, 'Un service ne te demande jamais de « mettre à jour ton compte » depuis un autre domaine que le sien.'],
    ['https://xn--pple-43d.com', true, 'xn-- signale un domaine écrit avec des caractères spéciaux (punycode) : ici un « а » cyrillique qui imite apple.com.'],
    ['https://www.service-public.fr/particuliers', false, 'service-public.fr est le site officiel de l\'administration française.'],
    ['https://bit.ly/3xK9pQz', true, 'Un lien raccourci cache sa vraie destination : dans un message inattendu, on ne clique pas. Il faut d\'abord voir où il mène.'],
    ['https://www.amazon.fr/gp/css/order-history', false, 'Domaine amazon.fr, chemin vers l\'historique des commandes : légitime.'],
    ['https://amazon.fr@connexion-client.ru/login', true, 'Tout ce qui est avant le @ est ignoré par le navigateur : la vraie destination est connexion-client.ru.'],
    ['https://www.credit-agricole.fr/particulier', false, 'credit-agricole.fr est le domaine officiel de la banque.'],
    ['https://credit-agricole-securite.web.app/verif', true, 'web.app héberge n\'importe quel site gratuit : une banque n\'y met pas sa page de connexion.'],
    ['https://discord.com/channels/@me', false, 'Domaine discord.com : l\'application web officielle.'],
    ['https://discord-nitro-gift.com/claim', true, 'Les « cadeaux Nitro gratuits » sur un domaine qui n\'est pas discord.com volent les comptes.'],
    ['https://www.sncf-connect.com/', false, 'sncf-connect.com est le site de réservation officiel de la SNCF.'],
  ];
  const DUREE = 60;
  H.view('cafeteria', {
    title: 'La cafétéria', icon: 'cafeteria', sub: 'Machine à café, menu du jour et borne d\'arcade', zone: 'Annexes',
    render(v) {
      vu('cafeteria');
      const s = st(), j = new Date(), seed = j.getFullYear() * 400 + j.getMonth() * 31 + j.getDate();
      const menu = [0, 5, 9].map(k => PLATS[(seed + k) % PLATS.length]);
      v.innerHTML = head('cafeteria', 'La cafétéria', 'Le coin pause du hangar : un café, le menu du jour au tableau, et au fond, une vieille borne d\'arcade qui clignote. Son jeu : repérer les adresses piégées avant la fin du chrono.', '#f2994a') +
        `<div class="grid2"><div class="card cafe"><h3>☕ Machine à café</h3><svg viewBox="0 0 120 120" class="cafe-svg" aria-hidden="true"><rect x="20" y="8" width="80" height="104" rx="6" fill="#3a4352"/><rect x="30" y="18" width="60" height="22" rx="3" fill="#0e1218"/><text x="60" y="34" text-anchor="middle" font-family="ui-monospace,monospace" font-size="11" fill="#6fcf7f" id="cf-ecran">PRÊT</text><rect x="38" y="52" width="44" height="40" rx="3" fill="#2b313b"/><path d="M56 52v8M64 52v8" stroke="#5b6270" stroke-width="3"/><g id="cf-gobelet" opacity="0"><path d="M50 72h20l-3 18H53z" fill="#f2f2f2"/><path class="steam" d="M56 68c-2-3 2-4 0-7M64 68c-2-3 2-4 0-7" stroke="#cfd6de" fill="none" stroke-width="1.5"/></g><path id="cf-filet" d="M60 60v12" stroke="#6b4423" stroke-width="3" opacity="0"/></svg>
          <button class="btn primary" id="cf-go">Un café, s'il te plaît</button><p class="hint" id="cf-n">${s.cafes} café(s) servi(s) au total</p><div id="cf-astuce"></div></div>
          <div class="card menu"><h3>🧾 Menu du jour</h3><p class="hint" style="margin-top:0">${j.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}</p><ul class="menu-list">${menu.map(([p, d]) => `<li><b>${p}</b><span>${d}</span></li>`).join('')}</ul><p class="hint">Dessert offert à qui a livré tous ses colis.${H.quai?.waiting() === 0 ? ' <b>C\'est ton cas, sers-toi !</b> 🍮' : ''}</p></div></div>
        <div class="card arcade"><div class="arcade-ecran"><div class="arcade-titre">HAMEÇON EXPRESS</div><div id="ar-zone"><p>Une adresse s'affiche. Vrai site ou piège ? Tu as ${DUREE} secondes.</p><p class="hint">Meilleur score : <b>${s.arcade.best}</b> · parties jouées : ${s.arcade.parties}</p><button class="btn primary" id="ar-go">▶ INSÉRER UNE PIÈCE</button></div></div></div><div id="pf-borne"></div>`;
      H.surprises?.borne(H.$('#pf-borne', v));
      // café
      H.$('#cf-go', v).onclick = () => {
        const b = H.$('#cf-go', v); b.disabled = true; const ec = H.$('#cf-ecran', v), fi = H.$('#cf-filet', v), go = H.$('#cf-gobelet', v);
        ec.textContent = 'CAFÉ…'; go.setAttribute('opacity', 1); fi.setAttribute('opacity', 1); fi.classList.add('coule');
        H.ambiance?.sound?.on && H.ambiance.sound.chime?.();
        setTimeout(() => {
          fi.setAttribute('opacity', 0); ec.textContent = 'SERVI'; b.disabled = false;
          const s2 = st(); s2.cafes++; save(s2); H.$('#cf-n', v).textContent = `${s2.cafes} café(s) servi(s) au total`;
          H.journal?.log('cafe', 'Un café à la cafétéria'); if (s2.cafes >= 10) H.journal?.earn('cafeine');
          const rooms = Object.values(H.rooms).filter(r => r.kb?.length), r = rooms[Math.floor(Math.random() * rooms.length)], k = r.kb[Math.floor(Math.random() * r.kb.length)];
          H.$('#cf-astuce', v).innerHTML = `<p><b>☕ Astuce de la salle ${H.esc(r.name)} :</b></p><p>${H.esc(k[1])}</p>`;
        }, 1800);
      };
      // arcade
      const zone = H.$('#ar-zone', v);
      const partie = () => {
        const tirage = MANCHES.slice().sort(() => Math.random() - .5); let i = 0, score = 0, serie = 0, fin = Date.now() + DUREE * 1000, erreurs = [];
        const tick = setInterval(() => { const t = H.$('#ar-t', v); if (!t || !t.isConnected) return clearInterval(tick); const r = Math.max(0, Math.ceil((fin - Date.now()) / 1000)); t.textContent = r + ' s'; if (r <= 0) { clearInterval(tick); bilan(); } }, 250);
        const manche = () => {
          if (i >= tirage.length) { clearInterval(tick); return bilan(); }
          const [url] = tirage[i];
          zone.innerHTML = `<div class="ar-hud"><span>SCORE ${score}</span><span>SÉRIE ×${serie}</span><span id="ar-t">${Math.ceil((fin - Date.now()) / 1000)} s</span></div><div class="ar-url"></div><div class="row" style="justify-content:center"><button class="btn ar-ok" data-r="0">✅ Vrai site</button><button class="btn ar-ko" data-r="1">🎣 Piège</button></div><div id="ar-fb" class="hint"></div><p class="hint">Raccourcis : ← vrai · → piège</p>`;
          H.$('.ar-url', zone).textContent = url;
          H.$$('[data-r]', zone).forEach(b => b.onclick = () => repond(b.dataset.r === '1'));
        };
        const repond = piege => {
          if (Date.now() > fin) return;
          const [url, vrai, expl] = tirage[i]; i++;
          if (piege === vrai) { serie++; score += serie >= 3 ? 2 : 1; } else { serie = 0; erreurs.push([url, vrai, expl]); }
          const fb = H.$('#ar-fb', zone); fb.textContent = (piege === vrai ? '✔ ' : '✘ ') + expl; fb.className = piege === vrai ? 'ok' : 'bad';
          H.$$('[data-r]', zone).forEach(b => b.disabled = true);
          setTimeout(manche, piege === vrai ? 900 : 2200);
        };
        const clavier = e => { if (!zone.isConnected) return document.removeEventListener('keydown', clavier); if (!H.$('[data-r]', zone) || H.$('[data-r]', zone).disabled) return; if (e.key === 'ArrowLeft') repond(false); if (e.key === 'ArrowRight') repond(true); };
        document.addEventListener('keydown', clavier);
        const bilan = () => {
          document.removeEventListener('keydown', clavier);
          const s2 = st(), record = score > s2.arcade.best; s2.arcade.parties++; if (record) s2.arcade.best = score; save(s2);
          H.journal?.log('arcade', `Hameçon Express : ${score} points${record ? ' (record !)' : ''}`);
          if (score >= 15) H.journal?.earn('arcade');
          zone.innerHTML = `<div class="arcade-titre">GAME OVER</div><p>Score : <b>${score}</b>${record ? ' · <b>NOUVEAU RECORD !</b>' : ` · record : ${s2.arcade.best}`}</p>${erreurs.length ? `<details><summary>Revoir tes ${erreurs.length} erreur(s)</summary><ul class="ax-list">${erreurs.map(([u, vr, ex]) => `<li><code>${H.esc(u)}</code> était ${vr ? 'un piège' : 'un vrai site'}. ${H.esc(ex)}</li>`).join('')}</ul></details>` : '<p>Aucune erreur, tu as l\'œil !</p>'}<p class="hint">La règle d'or : lis le domaine juste avant le premier « / », de droite à gauche.</p><button class="btn primary" id="ar-go">▶ REJOUER</button>`;
          H.$('#ar-go', zone).onclick = partie;
        };
        manche();
      };
      H.$('#ar-go', v).onclick = partie;
    },
  });

  H.annexes = { st };
})();
