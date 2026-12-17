// Les employés du hangar (personnages fictifs), le robot de maintenance R-51 et le personnage mystérieux « ◐ ».
(() => {
  /* ================= LES EMPLOYÉS ================= */
  // [id, prénom nom, métier, personnalité, spécialité, couleur, lieux de travail, horaires [début, fin], répliques]
  const EMP = [
    ['ines', 'Inès Benali', 'Analyste SOC', 'Calme et méthodique', 'Détection et réponse', '#56ccf2', ['soc', 'securite', 'threatintel', 'cameras'], [7, 23], ['Une alerte isolée, c\'est du bruit. Trois alertes qui racontent la même histoire, c\'est un incident.', 'Mon outil préféré ? Une bonne requête dans les journaux… et un café.', 'Je prends la garde de nuit cette semaine. Le hangar ne dort jamais.']],
    ['hugo', 'Hugo Marchand', 'Pentesteur', 'Blagueur et curieux', 'Sécurité web', '#eb5757', ['web', 'api', 'vuln', 'cafeteria'], [9, 19], ['Un champ de formulaire, c\'est une porte. Je toque poliment… avec une apostrophe.', 'Je n\'attaque que ce qu\'on m\'autorise à attaquer. Le contrat d\'abord, le café ensuite.', 'Tu savais que le score CVSS d\'une faille ne dit pas tout ? Le contexte compte.']],
    ['margot', 'Margot Aubert', 'Archiviste', 'Discrète, travaille surtout la nuit', 'Histoire de l\'informatique', '#bb6bd9', ['archives', 'histoire', 'abandonne', 'bunker'], [20, 6], ['Les archives se souviennent de tout. Même de ce que les gens ont oublié.', 'Avant le hangar, il y avait d\'autres laboratoires ici. Ne cherche pas trop.', 'Trois copies, deux supports, une hors site. Je le répète, encore et encore.']],
    ['karim', 'Karim Diallo', 'Technicien de maintenance', 'Bricoleur et toujours de bonne humeur', 'Matériel et énergie', '#f2994a', ['maintenance', 'reparation', 'electricite', 'groupe'], [6, 15], ['On coupe, on consigne, on vérifie. Ensuite seulement, on touche.', 'R-51, mon robot, est plus rapide que moi… mais il ne sait pas faire le café.', 'Une machine qu\'on entretient ne tombe pas en panne le vendredi soir.']],
    ['lea', 'Léa Fontaine', 'Ingénieure réseau', 'Perfectionniste', 'Réseaux et VLAN', '#6fcf7f', ['reseau', 'brassage', 'datacenter', 'pcaplab'], [8, 17], ['Un câble mal étiqueté, c\'est une heure de perdue dans six mois.', 'Les caméras dans le VLAN de l\'administration ? Plus jamais tant que je suis là.', 'Wireshark ne ment jamais. Les gens, parfois.']],
    ['tom', 'Tom Rivière', 'Stagiaire', 'Enthousiaste, pose mille questions', 'Un peu de tout', '#f2c230', ['quai', 'cafeteria', 'quiz', 'boutique', 'foyer'], [9, 18], ['J\'ai fait 5/5 au quiz ce matin ! Enfin… 4/5. Bon, 3.', 'C\'est vrai qu\'il y a un bunker sous le parking ?', 'Je livre les colis du quai. Sauf ceux qui clignotent bizarrement.']],
    ['sofia', 'Sofia Petrov', 'Experte DFIR', 'Sérieuse et précise', 'Forensic et malware', '#9aa5b1', ['forensic', 'dfir', 'malware', 'retro'], [10, 20], ['Une chronologie bien faite répond à toutes les questions. Il suffit de la lire.', 'On n\'exécute jamais un échantillon sur son poste. Jamais.', 'Le journal de sécurité a été effacé ? C\'est déjà une preuve.']],
    ['yanis', 'Yanis Moreau', 'Ingénieur DevSecOps', 'Toujours pressé', 'Cloud et automatisation', '#4f7fe0', ['devsecops', 'cloudlab', 'deps', 'cloud'], [9, 18], ['Un secret dans un dépôt Git, c\'est un secret publié.', 'Si tu dois le faire deux fois, automatise-le. Si c\'est dangereux, vérifie-le deux fois.', 'Le moindre privilège, même pour les robots du pipeline.']],
    ['agnes', 'Agnès Leroy', 'Directrice du hangar', 'Exigeante mais juste', 'Gouvernance et gestion de crise', '#c9a227', ['directeur', 'commandement', 'crise', 'bureau-atlas'], [8, 19], ['Une crise, ça se prépare quand tout va bien.', 'Je ne veux pas des héros. Je veux des procédures qui marchent.', 'Atlas me fait un rapport tous les matins. Il est plus ponctuel que moi.']],
  ];
  const nomLieu = id => H.rooms?.[id]?.name || H.views?.[id]?.title || id;
  function present(e, d = new Date()) { const h = d.getHours(), [a, b] = H.personnel?.horaires(e[0]) || e[7]; if (a === b) return false; return a < b ? h >= a && h < b : h >= a || h < b; }
  function lieu(e, d = new Date()) { if (!present(e, d)) return null; const L = e[6].filter(id => H.rooms?.[id] || H.views?.[id]); const k = Math.floor(d.getTime() / (45 * 60e3)) + e[0].length; return L[k % L.length] || L[0]; }
  const ici = id => EMP.filter(e => lieu(e) === id);
  const avatar = (e, t = 46) => `<svg viewBox="0 0 40 40" width="${t}" height="${t}" aria-hidden="true"><circle cx="20" cy="20" r="19" fill="${e[5]}33" stroke="${e[5]}" stroke-width="2"/><circle cx="20" cy="16" r="7" fill="#e8c4a0"/><path d="M8 34c2-7 7-10 12-10s10 3 12 10" fill="${e[5]}"/><path d="M13 14c1-6 13-6 14 0-4-3-10-3-14 0z" fill="#3b2a1f"/></svg>`;
  H.employes = { EMP, lieu, ici, present, avatar, trouver: id => EMP.find(e => e[0] === id) };

  /* ================= ROBOT DE MAINTENANCE R-51 ================= */
  const KR = 'h51-robot';
  const rload = () => { try { return { dern: 0, rapports: [], ...JSON.parse(localStorage.getItem(KR) || '{}') }; } catch { return { dern: 0, rapports: [] }; } };
  const rsave = s => { try { localStorage.setItem(KR, JSON.stringify(s)); } catch {} };
  const ROBOT_SVG = '<svg viewBox="0 0 44 54" width="40" height="49" aria-hidden="true"><rect x="10" y="4" width="24" height="18" rx="6" fill="#cfd6de"/><rect x="14" y="9" width="16" height="7" rx="3" fill="#15181c"/><circle class="r51-oeil" cx="18" cy="12.5" r="2" fill="#56ccf2"/><circle class="r51-oeil" cx="26" cy="12.5" r="2" fill="#56ccf2"/><path d="M22 4V0" stroke="#9aa5b1" stroke-width="2"/><circle cx="22" cy="0" r="1.6" fill="#eb5757" class="robot-led"/><rect x="8" y="24" width="28" height="18" rx="4" fill="#f2994a"/><text x="22" y="36" text-anchor="middle" font-family="ui-monospace,monospace" font-size="7" font-weight="800" fill="#15181c">R-51</text><rect x="12" y="44" width="20" height="5" rx="2" fill="#3a4352"/><circle cx="15" cy="50" r="3.5" fill="#15181c"/><circle cx="29" cy="50" r="3.5" fill="#15181c"/><path d="M8 28l-5 8M36 28l5 8" stroke="#9aa5b1" stroke-width="2.5" stroke-linecap="round"/></svg>';
  function inspection() {
    const M = H.maintenance?.MACHINES || []; if (!M.length) return null;
    const pire = [...M].sort((a, b) => H.maintenance.usure(b[0]) - H.maintenance.usure(a[0]))[0], u = H.maintenance.usure(pire[0]);
    return { m: pire, u, txt: u >= 100 ? `🔴 ${pire[2]} en panne ! Intervention humaine requise : procédure trop délicate pour moi.` : u >= 75 ? `🟠 ${pire[2]} usé à ${u} %. Je recommande une maintenance préventive.` : `🟢 Ronde terminée. Machine la plus usée : ${pire[2]} (${u} %). Rien d'urgent.` };
  }
  function envoyerRobot() {
    const s = rload(), cd = (H.finances?.invest('robot') ? 1 : 2) * 3600e3; if (Date.now() - s.dern < cd) return `R-51 recharge ses batteries. Prochaine ronde dans ${Math.ceil((cd - (Date.now() - s.dern)) / 60e3)} min.`;
    const i = inspection(); if (!i) return 'R-51 ne trouve aucune machine.';
    let txt = i.txt;
    if (i.u >= 50 && i.u < 100) { try { const m = JSON.parse(localStorage.getItem('h51-maintenance')); m.dern[i.m[0]] = Date.now() - i.m[4] * 3600e3 * .1; localStorage.setItem('h51-maintenance', JSON.stringify(m)); } catch {} txt = `🤖 R-51 a fait l'entretien préventif de : ${i.m[2]} (était à ${i.u} %, maintenant 10 %).`; }
    s.dern = Date.now(); s.rapports.unshift([Date.now(), txt]); s.rapports.length = Math.min(s.rapports.length, 15); rsave(s);
    H.journal?.log('maintenance', 'Robot R-51 : ' + txt.replace(/^\S+\s/, '')); H.journal?.earn('robot-r51'); return txt;
  }
  H.robot = { inspection, envoyer: envoyerRobot, SVG: ROBOT_SVG, rapports: () => rload().rapports };
  // le robot se promène dans le hall et répond quand on clique dessus
  const hallOrig = H.interieur?.hall;
  if (hallOrig) H.interieur.hall = function (host) {
    hallOrig.call(this, host);
    if (!host || host.querySelector('.r51')) return;
    const r = document.createElement('button'); r.className = 'r51'; r.title = 'R-51, le robot de maintenance'; r.setAttribute('aria-label', 'R-51, le robot de maintenance : demander son rapport'); r.innerHTML = ROBOT_SVG + '<span class="r51-bulle" hidden></span>';
    host.appendChild(r);
    requestAnimationFrame(() => { const a = host.querySelectorAll('.allee'), al = a[2] || a[0]; if (al) r.style.top = (parseFloat(al.style.top) + parseFloat(al.style.height) / 2 - 26) + 'px'; });
    r.onclick = () => { const b = r.querySelector('.r51-bulle'), i = inspection(); b.textContent = 'BIP ! ' + (i ? i.txt : 'Tout va bien.'); b.hidden = false; clearTimeout(r._t); r._t = setTimeout(() => b.hidden = true, 6000); H.journal?.earn('robot-r51'); };
  };

  /* ================= LA VUE « L'ÉQUIPE » ================= */
  let parle = {};
  H.view('equipe-hangar', {
    title: 'L\'équipe du hangar', icon: 'equipe-hangar', sub: 'Les employés et le robot R-51',
    render(v) {
      const draw = msg => {
        const i = inspection(), rr = rload();
        v.innerHTML = `<div class="room-head"><div><div class="stencil">Quartier général</div><h1>L'équipe du hangar</h1><p>Ils travaillent ici (personnages fictifs) : chacun a son métier, sa personnalité et sa spécialité. Ils se déplacent dans les installations selon leurs horaires. Clique sur « Parler » pour échanger avec eux.</p></div>${H.banner('equipe-hangar', '#f2c230')}</div>
          <div class="ep-grille">${EMP.map(e => { const l = lieu(e); return `<div class="card ep-c" style="--c:${e[5]}"><div class="ep-tete">${avatar(e)}<div><b>${e[1]}</b><small>${e[2]}</small></div><span class="ep-statut ${l ? 'on' : ''}">${l ? '● présent' : '○ absent'}</span></div>
            <table class="sc-tab"><tr><td>Personnalité</td><td>${e[3]}</td></tr><tr><td>Spécialité</td><td>${e[4]}</td></tr><tr><td>Horaires</td><td>${e[7][0]} h – ${e[7][1]} h</td></tr><tr><td>En ce moment</td><td>${l ? `<a href="#${l}">${H.esc(nomLieu(l))}</a>` : 'chez lui·elle'}</td></tr></table>
            ${parle[e[0]] ? `<div class="ep-bulle">« ${H.esc(parle[e[0]])} »</div>` : ''}<button class="btn" data-parle="${e[0]}" ${l ? '' : 'disabled title="Absent pour le moment"'}>💬 Parler</button></div>`; }).join('')}</div>
          <div class="grid2" style="margin-top:12px"><div class="card ep-robot"><h3>🤖 R-51, le robot de maintenance</h3><div class="row" style="gap:12px;align-items:center">${ROBOT_SVG.replace('width="40" height="49"', 'width="70" height="86"')}<p style="margin:0">${i ? H.esc(i.txt) : 'En veille.'}</p></div><button class="btn primary" id="r51-go">🔧 Envoyer R-51 en ronde</button>${msg ? `<div class="rp-bulle rpb-info">${H.esc(msg)}</div>` : ''}<p class="hint">Toutes les 2 heures, R-51 peut faire l'entretien préventif de la machine la plus usée (entre 50 et 99 %). Les vraies pannes demandent un humain, au <a href="#maintenance">bureau de maintenance</a>.</p></div>
          <div class="card"><h3>📋 Rapports de R-51</h3>${rr.rapports.length ? `<ul class="cm-fil">${rr.rapports.map(([t, x]) => `<li><small>${new Date(t).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</small> ${H.esc(x)}</li>`).join('')}</ul>` : '<p class="hint">Aucune ronde pour l\'instant.</p>'}</div></div>`;
        H.$$('[data-parle]', v).forEach(b => b.onclick = () => { const e = EMP.find(x => x[0] === b.dataset.parle), L = e[8]; let t = L[Math.floor(Math.random() * L.length)]; if (t === parle[e[0]]) t = L[(L.indexOf(t) + 1) % L.length]; parle[e[0]] = t; H.journal?.earn('collegue'); draw(); });
        H.$('#r51-go', v).onclick = () => draw(envoyerRobot());
      };
      draw();
    },
  });

  /* ================= LE PERSONNAGE MYSTÉRIEUX « ◐ » ================= */
  const KI = 'h51-inconnu';
  const iload = () => { try { return { trouves: {}, resolu: false, essais: 0, ...JSON.parse(localStorage.getItem(KI) || '{}') }; } catch { return { trouves: {}, resolu: false, essais: 0 }; } };
  const isave = s => { try { localStorage.setItem(KI, JSON.stringify(s)); } catch {} };
  const INDICES = [
    ['foyer', 'Je vous observe depuis longtemps. Bien avant ce hangar, il y avait le laboratoire 7.'],
    ['archives', 'Les archives ne mentent pas. Cherchez qui travaille ici quand tout le monde dort.'],
    ['cafeteria', 'Le café de minuit est toujours pour moi. Deux sucres, comme en 1989.'],
    ['abandonne', 'ÉCHO n\'est pas mort. Celle qui l\'a construit non plus.'],
    ['securite', 'Vos caméras ne me voient jamais : je connais leurs angles morts.'],
    ['boiteauxlettres', 'Mes initiales sont celles du laboratoire 7 : M. A. Le reste se trouve dans l\'équipe.'],
    ['equipe-hangar', 'Je suis plus près que vous ne le pensez. Je range, je classe, je me souviens.'],
  ];
  H.inconnu = { INDICES, load: iload };
  // dépose la note dans la page si un indice s'y trouve
  function deposer() {
    const id = location.hash.slice(1), ind = INDICES.find(x => x[0] === id), v = document.getElementById('view');
    if (!ind || !v || v.querySelector('.ic-note')) return;
    const s = iload(), deja = s.trouves[id];
    const n = document.createElement('div'); n.className = 'ic-note' + (deja ? ' lue' : '');
    n.innerHTML = deja ? `<span>◐</span><div><b>Message de ◐</b><i>« ${H.esc(ind[1])} »</i></div>` : '<button class="ic-btn">📩 Un papier plié en quatre dépasse d\'ici… <b>Le lire</b></button>';
    const tete = v.querySelector('.room-head'); tete ? tete.after(n) : v.prepend(n);
    n.querySelector('.ic-btn')?.addEventListener('click', () => { const s2 = iload(); s2.trouves[id] = Date.now(); isave(s2); H.journal?.log('inconnu', `Message de ◐ trouvé (${nomLieu(id)}) : « ${ind[1]} »`); H.journal?.earn('premier-indice'); n.remove(); deposer(); H.ambiance?.sound?.chime?.(); });
  }
  const planifier = () => [450, 1200, 2400].forEach(t => setTimeout(deposer, t));
  addEventListener('hashchange', planifier); planifier();

  H.view('inconnu', {
    title: 'Le dossier ◐', icon: 'inconnu', sub: 'Qui laisse ces messages ?',
    render(v) {
      const draw = msg => {
        const s = iload(), n = Object.keys(s.trouves).length;
        v.innerHTML = `<div class="room-head"><div><div class="stencil">Quartier général</div><h1>Le dossier ◐</h1><p>Depuis quelques semaines, quelqu'un laisse des messages pliés en quatre dans le hangar, toujours signés d'un demi-cercle : ◐. Personne ne l'a jamais vu. Trouve ses messages (ils sont cachés dans différents lieux), puis démasque-le parmi l'équipe.</p></div>${H.banner('inconnu', '#bb6bd9')}</div>
          <div class="stats"><div class="stat"><b>${n}/${INDICES.length}</b><span>messages trouvés</span></div><div class="stat"><b>${s.resolu ? '✔' : '?'}</b><span>identité</span></div></div>
          <div class="grid2"><div class="card"><h3>📨 Les messages</h3>${INDICES.map(([id, t], k) => s.trouves[id] ? `<div class="ic-l"><span>◐</span><div><i>« ${H.esc(t)} »</i><small>trouvé : ${H.esc(nomLieu(id))}</small></div></div>` : `<div class="ic-l cache"><span>?</span><div><i>Message n° ${k + 1} : pas encore trouvé.</i><small>${k < 2 ? 'Indice : ' + (k ? 'là où l\'on range les vieilles bandes' : 'là où tout le monde laisse des messages') : ''}</small></div></div>`).join('')}</div>
          <div class="card"><h3>🕵️ Démasquer ◐</h3>${s.resolu ? `<div class="rp-bulle rpb-ok">✔ ◐ est <b>Margot Aubert</b>, l'archiviste… de son vrai nom <b>Dr Margaux Aubertin</b>, la créatrice du Projet ÉCHO en 1989. Elle est revenue sous un autre nom pour veiller sur le hangar, la nuit, depuis les archives. Son dernier message : « On ne protège bien que ce qu'on observe. »</div>` : n < 3 ? '<p>Trouve au moins 3 messages avant d\'accuser quelqu\'un.</p>' : `<p>Qui est ◐ ? Choisis un membre de l'équipe.</p><div class="ic-suspects">${EMP.map(e => `<button class="ic-s" data-s="${e[0]}">${avatar(e, 34)}<span>${e[1]}<small>${e[2]}</small></span></button>`).join('')}</div>`}${msg ? `<div class="rp-bulle rpb-faute">${msg}</div>` : ''}</div></div>`;
        H.$$('[data-s]', v).forEach(b => b.onclick = () => {
          const s2 = iload(); s2.essais++;
          if (b.dataset.s === 'margot') { s2.resolu = true; isave(s2); let bq; try { bq = JSON.parse(localStorage.getItem('h51-boutique') || '{}'); bq.remb = (bq.remb || 0) + 50; bq.histo = [[Date.now(), '◐ démasqué : prime', 50], ...(bq.histo || [])]; localStorage.setItem('h51-boutique', JSON.stringify(bq)); } catch {} H.journal?.log('inconnu', 'Le personnage mystérieux ◐ est démasqué'); H.journal?.earn('demasque'); H.ambiance?.sound?.chime?.(); draw(); }
          else { isave(s2); const e = EMP.find(x => x[0] === b.dataset.s); draw(`✘ Ce n'est pas ${e[1]}. ${e[7][0] < e[7][1] ? 'Elle ou il ne travaille pas la nuit.' : 'Relis les messages.'}`); }
        });
      };
      draw();
    },
  });
})();
