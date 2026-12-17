// Gestion du hangar : entrepôt logistique, direction financière, centre des accès, gestion du personnel,
// salle de planification et bureau des projets. Tout est fictif et stocké dans le navigateur.
(() => {
  const lire = (k, d) => { try { return { ...d, ...JSON.parse(localStorage.getItem(k) || '{}') }; } catch { return { ...d }; } };
  const ecrire = (k, s) => { try { localStorage.setItem(k, JSON.stringify(s)); } catch {} };
  const tete = (c, t, p) => `<div class="room-head"><div><div class="stencil" style="color:${c}">🏢 Gestion du hangar</div><h1>${t}</h1><p>${p}</p></div>${H.banner(location.hash.slice(1), c)}</div>`;
  const EMP = () => H.employes?.EMP || [];
  const eur = n => Math.round(n).toLocaleString('fr-FR') + ' €';

  /* ================= DIRECTION FINANCIÈRE ================= */
  const KF = 'h51-finances', BUDGET = 25000;
  const fload = () => lire(KF, { lignes: [], invest: {} });
  const INVEST = [
    ['clim', '❄️ Unité de climatisation supplémentaire', 8000, 'Les serveurs tournent 3 °C plus frais.'],
    ['serveur', '🖥️ Serveur supplémentaire', 6000, 'La charge des serveurs baisse de 8 points.'],
    ['onduleur', '🔋 Batteries d\'onduleur neuves', 2500, 'L\'onduleur principal repart à 0 % d\'usure.'],
    ['robot', '🤖 Mise à niveau de R-51', 4000, 'Le robot de maintenance peut faire une ronde toutes les heures.'],
    ['formation', '🎓 Formation de l\'équipe', 3000, 'Toute l\'équipe suit une formation : prime de 50 € à la boutique.'],
  ];
  function moisCourant() { const d = new Date(); return `${d.getFullYear()}-${d.getMonth()}`; }
  function energieMois() { const d = new Date(), h = (d.getDate() - 1) * 24 + d.getHours(); return (H.infra?.energie().total || 12) * h * .2; }
  function resume() {
    const s = fload(), m = moisCourant(), L = s.lignes.filter(l => l.m === m);
    const parCat = { 'Énergie (estimée)': energieMois() }; L.forEach(l => parCat[l.cat] = (parCat[l.cat] || 0) + l.montant);
    const total = Object.values(parCat).reduce((a, x) => a + x, 0); return { budget: BUDGET, total, reste: BUDGET - total, parCat, lignes: L };
  }
  function depenser(cat, montant, libelle) { const s = fload(); s.lignes.unshift({ t: Date.now(), m: moisCourant(), cat, montant, libelle }); s.lignes.length = Math.min(s.lignes.length, 200); ecrire(KF, s); }
  H.finances = { resume, depenser, invest: id => !!fload().invest[id] };
  H.view('finances', {
    title: 'Direction financière', icon: 'finances', sub: 'Budget, dépenses et investissements', zone: 'Gestion',
    render(v) {
      const draw = msg => {
        const r = resume(), s = fload(), pct = Math.min(100, r.total / r.budget * 100);
        v.innerHTML = tete('#c9a227', 'Direction financière', `Le budget de fonctionnement du hangar (fictif) : ${eur(BUDGET)} par mois. L'énergie, les pièces commandées à l'entrepôt et les investissements le consomment. Investir améliore vraiment le hangar.`) +
          `<div class="stats"><div class="stat"><b>${eur(r.budget)}</b><span>budget du mois</span></div><div class="stat"><b>${eur(r.total)}</b><span>dépensé</span></div><div class="stat"><b style="color:${r.reste < 0 ? '#eb5757' : 'inherit'}">${eur(r.reste)}</b><span>restant</span></div></div>
          <div class="card"><div class="meter" style="height:14px"><i style="width:${pct}%;background:${pct > 90 ? '#eb5757' : pct > 70 ? '#f2994a' : '#6fcf7f'}"></i></div></div>
          ${msg ? `<div class="rp-bulle rpb-${msg[0]}">${msg[1]}</div>` : ''}
          <div class="grid2"><div class="card"><h3>📊 Dépenses par catégorie</h3>${Object.entries(r.parCat).map(([c, x]) => `<div class="ba-dom"><span>${c}</span><div class="meter"><i style="width:${x / Math.max(1, r.total) * 100}%;background:#c9a227"></i></div><b style="min-width:70px">${eur(x)}</b></div>`).join('')}<h4>Dernières opérations</h4>${r.lignes.length ? `<ul class="cm-fil">${r.lignes.slice(0, 8).map(l => `<li><small>${new Date(l.t).toLocaleDateString('fr-FR')}</small> ${H.esc(l.libelle)} <b>−${eur(l.montant)}</b></li>`).join('')}</ul>` : '<p class="hint">Aucune dépense ce mois-ci, hors énergie.</p>'}</div>
          <div class="card"><h3>🏗️ Investissements</h3>${INVEST.map(([id, n, p, eff]) => `<div class="fi-inv ${s.invest[id] ? 'fait' : ''}"><div><b>${n}</b><small>${eff}</small></div>${s.invest[id] ? '<span class="tag">✔ réalisé</span>' : `<button class="btn" data-inv="${id}">${eur(p)}</button>`}</div>`).join('')}<p class="hint">Un investissement est définitif. Vérifie qu'il reste du budget !</p></div></div>`;
        H.$$('[data-inv]', v).forEach(b => b.onclick = () => {
          const [id, n, p] = INVEST.find(x => x[0] === b.dataset.inv), r2 = resume();
          if (r2.reste < p) return draw(['faute', `Budget insuffisant : il reste ${eur(r2.reste)}, il faut ${eur(p)}.`]);
          const s2 = fload(); s2.invest[id] = Date.now(); ecrire(KF, s2); depenser('Investissements', p, n.replace(/^\S+\s/, ''));
          if (id === 'clim' || id === 'serveur') { const i = H.infra.load(); i.invest[id] = true; H.infra.save(i); }
          if (id === 'onduleur') { const m = lire('h51-maintenance', {}); if (m.dern) { m.dern.onduleur = Date.now(); ecrire('h51-maintenance', m); } }
          if (id === 'robot') { const r = lire('h51-robot', {}); r.dern = 0; ecrire('h51-robot', r); }
          if (id === 'formation') { const bq = lire('h51-boutique', {}); bq.remb = (bq.remb || 0) + 50; bq.histo = [[Date.now(), 'Prime de formation', 50], ...(bq.histo || [])]; ecrire('h51-boutique', bq); }
          H.journal?.log('finances', `Investissement : ${n.replace(/^\S+\s/, '')} (${eur(p)})`); H.journal?.earn('investisseur-hangar'); draw(['ok', `✔ ${n} : investissement réalisé.`]);
        });
      };
      draw();
    },
  });

  /* ================= ENTREPÔT LOGISTIQUE ================= */
  const KE = 'h51-entrepot';
  // [id, nom, seuil d'alerte, prix unitaire, stock initial, machine qui l'utilise]
  const PIECES = [
    ['contacteur', '🔌 Contacteurs d\'ascenseur', 2, 120, 3, 'ascenseur'], ['poe', '🧱 Switchs PoE', 1, 450, 2, 'cameras'], ['filtre', '🌬️ Filtres de climatisation', 3, 60, 4, 'clim'],
    ['courroie', '➰ Courroies de convoyeur', 2, 90, 2, 'convoyeur'], ['buse', '🖨️ Buses d\'imprimante 3D', 3, 25, 5, 'imprimante3d'], ['monnayeur', '🪙 Kits monnayeur', 1, 40, 2, 'distributeur'],
    ['batterie', '🔋 Batteries d\'onduleur', 4, 180, 4, 'onduleur'], ['pate', '🧴 Pâte thermique', 5, 12, 10, null], ['ssd', '💾 SSD de rechange', 3, 110, 6, null],
    ['rj45', '🔗 Câbles RJ45', 10, 4, 40, null], ['badge', '🪪 Badges vierges', 10, 3, 25, null], ['carbu', '🛢️ Jerricans de carburant', 2, 70, 3, null],
  ];
  const eload = () => { const s = lire(KE, { stock: null, commandes: [], conso: [] }); if (!s.stock) s.stock = Object.fromEntries(PIECES.map(p => [p[0], p[4]])); return s; };
  function livrer() { const s = eload(), now = Date.now(); let n = 0; s.commandes = s.commandes.filter(c => { if (c.arrivee <= now) { s.stock[c.id] = (s.stock[c.id] || 0) + c.q; n++; return false; } return true; }); if (n) { ecrire(KE, s); H.journal?.log('entrepot', `Entrepôt : ${n} livraison(s) réceptionnée(s)`); } return s; }
  function consommer(machine) { const p = PIECES.find(x => x[5] === machine); if (!p) return null; const s = livrer(); if ((s.stock[p[0]] || 0) <= 0) return false; s.stock[p[0]]--; s.conso.unshift([Date.now(), p[1]]); s.conso.length = Math.min(s.conso.length, 30); ecrire(KE, s); return p[1]; }
  const bas = () => { const s = livrer(); return PIECES.filter(p => (s.stock[p[0]] || 0) <= p[2]); };
  H.entrepot = { consommer, bas, PIECES, stock: id => livrer().stock[id] || 0 };
  H.view('entrepot', {
    title: 'Entrepôt logistique', icon: 'entrepot', sub: 'Pièces, stocks et commandes', zone: 'Gestion',
    render(v) {
      const draw = msg => {
        const s = livrer(), B = bas();
        v.innerHTML = tete('#f2994a', 'Entrepôt logistique', 'Les pièces détachées et consommables du hangar. Chaque intervention de maintenance consomme une pièce ; sous le seuil d\'alerte, il faut recommander (le coût est pris sur le budget du hangar, la livraison arrive en 3 minutes).') +
          `<div class="stats"><div class="stat"><b>${PIECES.length}</b><span>références</span></div><div class="stat"><b style="color:${B.length ? '#f2994a' : 'inherit'}">${B.length}</b><span>stock(s) sous le seuil</span></div><div class="stat"><b>${s.commandes.length}</b><span>commande(s) en route</span></div></div>
          ${msg ? `<div class="rp-bulle rpb-${msg[0]}">${msg[1]}</div>` : ''}
          <div class="card"><table class="sc-tab en-tab"><tr><th>Pièce</th><th>Stock</th><th>Seuil</th><th>Prix</th><th>Utilisée pour</th><th></th></tr>${PIECES.map(([id, n, seuil, prix, , m]) => { const q = s.stock[id] || 0, enRoute = s.commandes.filter(c => c.id === id).reduce((a, c) => a + c.q, 0); return `<tr class="${q <= seuil ? 'bas' : ''}"><td>${n}</td><td><b>${q}</b>${enRoute ? ` <small class="hint">(+${enRoute} en route)</small>` : ''}</td><td>${seuil}</td><td>${eur(prix)}</td><td><small>${m ? H.maintenance?.MACHINES.find(x => x[0] === m)?.[2] || m : 'divers'}</small></td><td><button class="btn" data-cmd="${id}">Commander 5</button></td></tr>`; }).join('')}</table></div>
          <div class="grid2"><div class="card"><h3>🚚 Commandes en route</h3>${s.commandes.length ? `<ul class="cm-fil">${s.commandes.map(c => `<li>${H.esc(PIECES.find(p => p[0] === c.id)[1])} × ${c.q} · arrivée dans ${Math.max(0, Math.ceil((c.arrivee - Date.now()) / 60e3))} min</li>`).join('')}</ul>` : '<p class="hint">Aucune commande en cours.</p>'}</div><div class="card"><h3>📤 Dernières sorties de stock</h3>${s.conso.length ? `<ul class="cm-fil">${s.conso.slice(0, 8).map(([t, n]) => `<li><small>${new Date(t).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</small> ${H.esc(n)}</li>`).join('')}</ul>` : '<p class="hint">Aucune pièce utilisée pour l\'instant.</p>'}</div></div>`;
        H.$$('[data-cmd]', v).forEach(b => b.onclick = () => {
          const p = PIECES.find(x => x[0] === b.dataset.cmd), cout = p[3] * 5;
          if (resume().reste < cout) return draw(['faute', `Budget insuffisant pour cette commande (${eur(cout)}).`]);
          const s2 = eload(); s2.commandes.push({ id: p[0], q: 5, arrivee: Date.now() + 3 * 60e3 }); ecrire(KE, s2); depenser('Pièces détachées', cout, `${p[1].replace(/^\S+\s/, '')} × 5`);
          H.journal?.log('entrepot', `Entrepôt : commande de 5 ${p[1].replace(/^\S+\s/, '').toLowerCase()}`); H.journal?.earn('magasinier'); draw(['ok', `✔ Commande passée (${eur(cout)}). Livraison dans 3 minutes.`]);
        });
      };
      draw();
    },
  });

  /* ================= CENTRE DES ACCÈS ================= */
  const KA = 'h51-acces-centre';
  const ZONES = [['hall', 'Hall'], ['qg', 'QG'], ['dc', 'Data center'], ['labos', 'Laboratoires'], ['quai', 'Quai'], ['direction', 'Direction'], ['n2', 'Niveau -2'], ['bunker', 'Bunker']];
  // droits par défaut, avec quelques excès à corriger (moindre privilège)
  const DEFAUT = { ines: 'hall qg dc labos', hugo: 'hall qg labos bunker', margot: 'hall qg dc n2 bunker', karim: 'hall dc quai', lea: 'hall qg dc labos', tom: 'hall quai dc direction', sofia: 'hall qg labos', yanis: 'hall qg dc labos', agnes: 'hall qg dc labos quai direction n2 bunker', pierre: 'hall qg dc labos direction' };
  const EXCES = [['hugo', 'bunker', 'Un pentesteur n\'a rien à faire dans le bunker.'], ['tom', 'dc', 'Un stagiaire n\'a pas besoin d\'entrer seul au data center.'], ['tom', 'direction', 'Un stagiaire n\'a pas accès au bureau de la direction.'], ['pierre', '*', 'Pierre Martin a quitté l\'entreprise il y a deux mois : son badge doit être désactivé.']];
  const aload = () => { const s = lire(KA, { droits: null, visiteurs: [], desactives: {} }); if (!s.droits) s.droits = Object.fromEntries(Object.entries(DEFAUT).map(([k, z]) => [k, z.split(' ')])); return s; };
  const PERS = () => [...EMP().map(e => [e[0], e[1], e[2]]), ['pierre', 'Pierre Martin', 'Ancien comptable (parti)']];
  H.acces2 = { visiteursActifs: () => aload().visiteurs.filter(x => x.fin > Date.now()).length };
  H.view('acces-centre', {
    title: 'Centre des accès', icon: 'acces-centre', sub: 'Badges, autorisations, visiteurs', zone: 'Gestion',
    render(v) {
      const draw = msg => {
        const s = aload(), P = PERS(), restants = EXCES.filter(([p, z]) => z === '*' ? !s.desactives[p] : s.droits[p]?.includes(z) && !s.desactives[p]);
        const journal = EMP().map(e => { const l = H.employes.lieu(e); if (!l) return null; const z = ['datacenter', 'groupe', 'archives', 'brassage', 'electricite', 'coeur'].includes(l) ? 'dc' : ['directeur', 'commandement'].includes(l) ? 'direction' : l === 'bunker' ? 'bunker' : ['threatintel', 'malware', 'pcaplab', 'dfir', 'cloudlab', 'adlab'].includes(l) ? 'labos' : 'hall'; const ok = !s.desactives[e[0]] && s.droits[e[0]]?.includes(z); return [e[1], ZONES.find(x => x[0] === z)[1], ok]; }).filter(Boolean);
        v.innerHTML = tete('#56ccf2', 'Centre des accès', 'Qui peut entrer où ? Ici on gère les badges, la matrice des autorisations par zone et les badges visiteurs. Principe du moindre privilège : chacun n\'a accès qu\'à ce dont il a besoin. La matrice par défaut contient des erreurs : à toi de les trouver.') +
          `${msg ? `<div class="rp-bulle rpb-${msg[0]}">${msg[1]}</div>` : ''}<div class="card"><h3>🗝️ Matrice des autorisations</h3><div class="ac-mat"><table><tr><th>Personne</th>${ZONES.map(([, n]) => `<th>${n}</th>`).join('')}<th>Badge</th></tr>${P.map(([id, n, r]) => `<tr class="${s.desactives[id] ? 'off' : ''}"><td><b>${n}</b><small>${r}</small></td>${ZONES.map(([z]) => `<td><input type="checkbox" data-d="${id}|${z}" ${s.droits[id]?.includes(z) ? 'checked' : ''} ${s.desactives[id] ? 'disabled' : ''} aria-label="${n} : ${z}"></td>`).join('')}<td><button class="btn" data-off="${id}">${s.desactives[id] ? 'Réactiver' : 'Désactiver'}</button></td></tr>`).join('')}</table></div>
            <div class="row" style="gap:8px;align-items:center;margin-top:8px"><button class="btn primary" id="ac-audit">🔍 Lancer l'audit des droits</button><span class="hint" style="margin:0">Indice : un stagiaire, un pentesteur et un ancien employé…</span></div></div>
          <div class="grid2"><div class="card"><h3>🧑‍💼 Badges visiteurs</h3><div class="ac-form"><input id="ac-n" placeholder="Nom du visiteur"><input id="ac-s" placeholder="Société"><select id="ac-h">${EMP().map(e => `<option value="${e[0]}">Accompagné par ${e[1]}</option>`).join('')}</select><select id="ac-z">${ZONES.slice(0, 5).map(([z, n]) => `<option value="${z}">${n}</option>`).join('')}</select><select id="ac-d"><option value="2">2 heures</option><option value="4">4 heures</option><option value="8">Journée</option></select><button class="btn primary" id="ac-go">🪪 Créer le badge</button></div>
            ${s.visiteurs.length ? `<ul class="cm-fil">${s.visiteurs.slice(0, 8).map((x, i) => `<li class="${x.fin < Date.now() ? 'exp' : ''}"><b>${x.num}</b> ${H.esc(x.nom)} (${H.esc(x.soc || '—')}) · ${ZONES.find(z => z[0] === x.zone)[1]} · ${x.fin < Date.now() ? 'expiré' : 'jusqu\'à ' + new Date(x.fin).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })} ${x.fin > Date.now() ? `<button class="btn" data-rev="${i}">Révoquer</button>` : ''}</li>`).join('')}</ul>` : '<p class="hint">Aucun visiteur.</p>'}</div>
          <div class="card"><h3>📜 Journal des lecteurs de badge (en direct)</h3><ul class="cm-fil">${journal.map(([n, z, ok]) => `<li>${ok ? '🟢' : '🔴'} ${n} → ${z} ${ok ? 'autorisé' : '<b style="color:#eb5757">REFUSÉ</b>'}</li>`).join('') || '<li class="hint">Personne dans le hangar.</li>'}${H.securite?.alerte?.() ? '<li>🔴 <b>Badge inconnu</b> → couloir est <b style="color:#eb5757">anomalie détectée</b> <a href="#securite">PC Sécurité →</a></li>' : ''}</ul></div></div>`;
        H.$$('[data-d]', v).forEach(c => c.onchange = () => { const s2 = aload(), [p, z] = c.dataset.d.split('|'); s2.droits[p] = c.checked ? [...new Set([...(s2.droits[p] || []), z])] : (s2.droits[p] || []).filter(x => x !== z); ecrire(KA, s2); });
        H.$$('[data-off]', v).forEach(b => b.onclick = () => { const s2 = aload(), p = b.dataset.off; s2.desactives[p] = !s2.desactives[p]; ecrire(KA, s2); draw(); });
        H.$('#ac-audit', v).onclick = () => { if (!restants.length) { const s3 = aload(), trop = PERS().filter(([id]) => id !== 'agnes' && !s3.desactives[id] && !(s3.droits[id] || []).includes('hall')).length; H.journal?.earn('moindre-privilege'); H.journal?.log('acces', 'Centre des accès : audit des droits réussi'); draw(['ok', `🏆 Audit réussi : plus aucun droit excessif, et le badge de l'ancien employé est désactivé. C'est le principe du moindre privilège.${trop ? ' (Attention : certaines personnes n\'ont même plus accès au hall !)' : ''}`]); } else draw(['faute', `🔍 L'audit trouve encore ${restants.length} problème(s). Par exemple : ${restants[0][2]}`]); };
        H.$('#ac-go', v).onclick = () => { const nom = H.$('#ac-n', v).value.trim(); if (!nom) return draw(['faute', 'Indique le nom du visiteur.']); const s2 = aload(); s2.visiteurs.unshift({ num: 'VIS-' + String(1000 + s2.visiteurs.length + 1), nom, soc: H.$('#ac-s', v).value.trim(), hote: H.$('#ac-h', v).value, zone: H.$('#ac-z', v).value, fin: Date.now() + +H.$('#ac-d', v).value * 3600e3 }); ecrire(KA, s2); const e2 = lire('h51-entrepot', {}); if (e2.stock?.badge > 0) { e2.stock.badge--; ecrire('h51-entrepot', e2); } H.journal?.log('acces', `Badge visiteur créé pour ${nom}`); H.journal?.earn('accueil-visiteur'); draw(['ok', `✔ Badge ${s2.visiteurs[0].num} imprimé pour ${nom}. Un visiteur est toujours accompagné.`]); };
        H.$$('[data-rev]', v).forEach(b => b.onclick = () => { const s2 = aload(); s2.visiteurs[+b.dataset.rev].fin = Date.now() - 1; ecrire(KA, s2); draw(['ok', 'Badge révoqué.']); });
      };
      draw();
    },
  });

  /* ================= GESTION DU PERSONNEL ================= */
  const KP = 'h51-personnel';
  const SHIFTS = { defaut: ['Horaires habituels', null], matin: ['Matin (6 h – 14 h)', [6, 14]], aprem: ['Après-midi (14 h – 22 h)', [14, 22]], nuit: ['Nuit (22 h – 6 h)', [22, 6]], repos: ['Repos', [0, 0]] };
  const ROLES = ['Poste habituel', 'Astreinte', 'Responsable incidents', 'Formation', 'Projet spécial'];
  const pload = () => lire(KP, { shift: {}, role: {}, equipe: {} });
  H.personnel = { horaires: id => { const sh = pload().shift[id]; return sh && sh !== 'defaut' ? SHIFTS[sh][1] : null; }, role: id => pload().role[id] || ROLES[0], equipe: id => pload().equipe[id] || '—' };
  H.view('personnel', {
    title: 'Gestion du personnel', icon: 'personnel', sub: 'Rôles, équipes et horaires', zone: 'Gestion',
    render(v) {
      const draw = () => {
        const s = pload(), E = EMP(), h = e => H.personnel.horaires(e[0]) || e[7];
        const couvert = hh => E.filter(e => { const [a, b] = h(e); return a === b ? false : a < b ? hh >= a && hh < b : hh >= a || hh < b; });
        const trous = Array.from({ length: 24 }, (_, k) => k).filter(k => !couvert(k).some(e => ['ines'].includes(e[0]) || s.role[e[0]] === 'Astreinte'));
        v.innerHTML = tete('#6fcf7f', 'Gestion du personnel', 'Affecte les rôles, organise les équipes et règle les horaires. Les changements s\'appliquent vraiment : un employé en repos disparaît des installations. Règle d\'or du SOC : il faut toujours quelqu\'un de garde.') +
          `${trous.length ? `<div class="rp-bulle rpb-faute">⚠️ Personne de garde au SOC (Inès ou une personne d'astreinte) de ${trous[0]} h à ${(trous[trous.length - 1] + 1) % 24} h. Ajoute une astreinte ou modifie les horaires.</div>` : '<div class="rp-bulle rpb-ok">✔ Le SOC est couvert 24 h sur 24.</div>'}
          <div class="card"><table class="sc-tab pe-tab"><tr><th>Employé</th><th>Équipe</th><th>Rôle</th><th>Horaires</th></tr>${E.map(e => `<tr><td>${H.employes.avatar(e, 26)} <b>${e[1]}</b><br><small class="hint">${e[2]}</small></td><td><select data-eq="${e[0]}">${['—', 'Alpha', 'Bravo', 'Charlie'].map(x => `<option ${s.equipe[e[0]] === x ? 'selected' : ''}>${x}</option>`).join('')}</select></td><td><select data-ro="${e[0]}">${ROLES.map(x => `<option ${(s.role[e[0]] || ROLES[0]) === x ? 'selected' : ''}>${x}</option>`).join('')}</select></td><td><select data-sh="${e[0]}">${Object.entries(SHIFTS).map(([k, [n]]) => `<option value="${k}" ${(s.shift[e[0]] || 'defaut') === k ? 'selected' : ''}>${k === 'defaut' ? `Habituels (${e[7][0]} h – ${e[7][1]} h)` : n}</option>`).join('')}</select></td></tr>`).join('')}</table></div>
          <div class="card"><h3>🗓️ Planning sur 24 heures</h3><div class="pe-planning">${E.map(e => { const [a, b] = h(e); return `<div class="pe-l"><span>${e[1].split(' ')[0]}</span><div class="pe-barre">${Array.from({ length: 24 }, (_, k) => { const on = a === b ? false : a < b ? k >= a && k < b : k >= a || k < b; return `<i class="${on ? 'on' : ''}" style="--c:${e[5]}" title="${k} h"></i>`; }).join('')}</div></div>`; }).join('')}<div class="pe-l"><span></span><div class="pe-heures">${[0, 6, 12, 18, 23].map(k => `<small style="left:${k / 24 * 100}%">${k} h</small>`).join('')}</div></div></div></div>`;
        const maj = (k, att) => H.$$(`[data-${att}]`, v).forEach(sel => sel.onchange = () => { const s2 = pload(); s2[k][sel.dataset[att]] = sel.value; ecrire(KP, s2); H.journal?.log('personnel', `Personnel : ${EMP().find(e => e[0] === sel.dataset[att])[1]} → ${sel.selectedOptions[0].textContent}`); H.journal?.earn('rh'); draw(); });
        maj('equipe', 'eq'); maj('role', 'ro'); maj('shift', 'sh');
      };
      draw();
    },
  });

  /* ================= SALLE DE PLANIFICATION ================= */
  const KO = 'h51-planification';
  const oload = () => lire(KO, { ops: [] });
  H.view('planification', {
    title: 'Salle de planification', icon: 'planification', sub: 'Préparer des opérations', zone: 'Gestion',
    render(v) {
      let sel = null;
      const draw = msg => {
        const s = oload(), o = sel != null ? s.ops[sel] : null;
        v.innerHTML = tete('#4f7fe0', 'Salle de planification', 'Une grande table, des cartes et un tableau blanc : ici on prépare les opérations avant de les lancer. Objectif, ressources, risques, étapes… puis compte rendu une fois l\'opération terminée.') +
          `${msg ? `<div class="rp-bulle rpb-${msg[0]}">${msg[1]}</div>` : ''}<div class="grid2"><div class="card"><h3>➕ Nouvelle opération</h3><div class="pl-form"><input id="op-n" placeholder="Nom de code (ex. Opération Coquille)"><textarea id="op-o" rows="2" placeholder="Objectif"></textarea><label>Ressources (équipe)</label><div class="op-res">${EMP().map(e => `<label><input type="checkbox" value="${e[0]}"> ${e[1].split(' ')[0]}</label>`).join('')}</div><textarea id="op-e" rows="3" placeholder="Étapes, une par ligne"></textarea><textarea id="op-r" rows="2" placeholder="Risques, un par ligne"></textarea><button class="btn primary" id="op-go">📋 Créer l'opération</button></div></div>
          <div class="card"><h3>🗂️ Opérations</h3>${s.ops.length ? s.ops.map((x, i) => `<button class="op-item ${i === sel ? 'on' : ''}" data-op="${i}"><b>${H.esc(x.nom)}</b><small>${x.statut} · ${x.etapes.filter(e => e.ok).length}/${x.etapes.length} étapes</small></button>`).join('') : '<p class="hint">Aucune opération planifiée.</p>'}</div></div>
          ${o ? `<div class="card op-detail"><h3>🎯 ${H.esc(o.nom)} <span class="tag">${o.statut}</span></h3><p><b>Objectif :</b> ${H.esc(o.obj)}</p><p><b>Ressources :</b> ${o.res.map(id => EMP().find(e => e[0] === id)?.[1]).filter(Boolean).join(', ') || '—'}</p>
            <h4>Étapes</h4>${o.etapes.map((e, k) => `<label class="op-et"><input type="checkbox" data-et="${k}" ${e.ok ? 'checked' : ''}> ${H.esc(e.t)}</label>`).join('')}
            <h4>Risques</h4><table class="sc-tab"><tr><th>Risque</th><th>Probabilité</th><th>Impact</th></tr>${o.risques.map((r, k) => `<tr><td>${H.esc(r.t)}</td><td><select data-rp="${k}">${['faible', 'moyenne', 'forte'].map(x => `<option ${r.p === x ? 'selected' : ''}>${x}</option>`).join('')}</select></td><td><select data-ri="${k}">${['faible', 'moyen', 'fort'].map(x => `<option ${r.i === x ? 'selected' : ''}>${x}</option>`).join('')}</select></td></tr>`).join('')}</table>
            <h4>Compte rendu</h4><textarea id="op-cr" rows="3" placeholder="Ce qui s'est passé, ce qu'on retient">${H.esc(o.cr || '')}</textarea><div class="row" style="gap:6px;margin-top:6px"><button class="btn primary" id="op-fin">✅ Clôturer l'opération</button><button class="btn" id="op-md">⬇️ Exporter (.md)</button><button class="btn" id="op-sup">🗑️ Supprimer</button></div></div>` : ''}`;
        H.$('#op-go', v).onclick = () => { const nom = H.$('#op-n', v).value.trim(); if (!nom) return draw(['faute', 'Donne un nom à l\'opération.']); const s2 = oload(); s2.ops.unshift({ nom, obj: H.$('#op-o', v).value.trim(), res: H.$$('.op-res input:checked', v).map(c => c.value), etapes: H.$('#op-e', v).value.split('\n').map(t => t.trim()).filter(Boolean).map(t => ({ t, ok: false })), risques: H.$('#op-r', v).value.split('\n').map(t => t.trim()).filter(Boolean).map(t => ({ t, p: 'moyenne', i: 'moyen' })), statut: 'Planifiée', t: Date.now() }); ecrire(KO, s2); sel = 0; H.journal?.log('planif', `Opération planifiée : ${nom}`); H.journal?.earn('planificateur'); draw(['ok', 'Opération créée.']); };
        H.$$('[data-op]', v).forEach(b => b.onclick = () => { sel = +b.dataset.op; draw(); });
        const majO = f => { const s2 = oload(); f(s2.ops[sel]); ecrire(KO, s2); };
        H.$$('[data-et]', v).forEach(c => c.onchange = () => { majO(o2 => { o2.etapes[+c.dataset.et].ok = c.checked; if (o2.statut === 'Planifiée') o2.statut = 'En cours'; }); draw(); });
        H.$$('[data-rp]', v).forEach(c => c.onchange = () => majO(o2 => o2.risques[+c.dataset.rp].p = c.value));
        H.$$('[data-ri]', v).forEach(c => c.onchange = () => majO(o2 => o2.risques[+c.dataset.ri].i = c.value));
        H.$('#op-cr', v)?.addEventListener('input', e => majO(o2 => o2.cr = e.target.value));
        H.$('#op-fin', v)?.addEventListener('click', () => { majO(o2 => o2.statut = 'Terminée'); H.journal?.log('planif', `Opération terminée : ${o.nom}`); draw(['ok', 'Opération clôturée.']); });
        H.$('#op-sup', v)?.addEventListener('click', () => { if (!confirm('Supprimer cette opération ?')) return; const s2 = oload(); s2.ops.splice(sel, 1); ecrire(KO, s2); sel = null; draw(); });
        H.$('#op-md', v)?.addEventListener('click', () => { const x = oload().ops[sel], md = `# ${x.nom}\n\n**Statut :** ${x.statut}\n\n## Objectif\n${x.obj}\n\n## Ressources\n${x.res.map(id => '- ' + (EMP().find(e => e[0] === id)?.[1] || id)).join('\n')}\n\n## Étapes\n${x.etapes.map(e => `- [${e.ok ? 'x' : ' '}] ${e.t}`).join('\n')}\n\n## Risques\n| Risque | Probabilité | Impact |\n|---|---|---|\n${x.risques.map(r => `| ${r.t} | ${r.p} | ${r.i} |`).join('\n')}\n\n## Compte rendu\n${x.cr || ''}\n`; const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([md], { type: 'text/markdown' })); a.download = x.nom.replace(/[^\w-]+/g, '-').toLowerCase() + '.md'; a.click(); });
      };
      draw();
    },
  });

  /* ================= BUREAU DES PROJETS ================= */
  const KJ = 'h51-projets';
  const jload = () => { const s = lire(KJ, { projets: null }); if (!s.projets) s.projets = [{ nom: 'Migration vers la MFA pour tous', taches: [['Inventaire des comptes', 'fait', 'yanis'], ['Choix de la solution', 'fait', 'agnes'], ['Déploiement au SOC', 'cours', 'ines'], ['Déploiement à la compta', 'afaire', 'yanis'], ['Formation des utilisateurs', 'afaire', 'tom']] }]; return s; };
  const COL = [['afaire', '📋 À faire'], ['cours', '⚙️ En cours'], ['fait', '✅ Terminé']];
  H.view('projets', {
    title: 'Bureau des projets', icon: 'projets', sub: 'Projets, tâches et avancement', zone: 'Gestion',
    render(v) {
      let p = 0;
      const draw = () => {
        const s = jload(), P = s.projets[p];
        v.innerHTML = tete('#bb6bd9', 'Bureau des projets', 'Les projets d\'amélioration du hangar : chaque projet a ses tâches, chacune assignée à un membre de l\'équipe et rangée dans une colonne. Fais avancer les cartes d\'une colonne à l\'autre.') +
          `<div class="bq-onglets">${s.projets.map((x, i) => { const f = x.taches.filter(t => t[1] === 'fait').length; return `<button class="btn ${i === p ? 'primary' : ''}" data-p="${i}">${H.esc(x.nom)} · ${x.taches.length ? Math.round(f / x.taches.length * 100) : 0} %</button>`; }).join('')}<input id="pj-n" placeholder="Nouveau projet…" style="max-width:220px"><button class="btn" id="pj-add">➕</button></div>
          ${P ? `<div class="meter" style="height:10px;margin:6px 0 12px"><i style="width:${P.taches.length ? P.taches.filter(t => t[1] === 'fait').length / P.taches.length * 100 : 0}%;background:#bb6bd9"></i></div><div class="pj-kanban">${COL.map(([c, n]) => `<div class="pj-col"><h4>${n}</h4>${P.taches.map((t, k) => t[1] !== c ? '' : `<div class="pj-carte"><b>${H.esc(t[0])}</b><small>${EMP().find(e => e[0] === t[2])?.[1] || 'non assignée'}</small><div class="row" style="gap:4px">${c !== 'afaire' ? `<button class="btn" data-mv="${k}|-1">◀</button>` : ''}${c !== 'fait' ? `<button class="btn" data-mv="${k}|1">▶</button>` : ''}<button class="btn" data-del="${k}">✕</button></div></div>`).join('')}</div>`).join('')}</div>
          <div class="card row" style="gap:6px;flex-wrap:wrap"><input id="pj-t" placeholder="Nouvelle tâche" style="flex:1;min-width:160px"><select id="pj-a">${EMP().map(e => `<option value="${e[0]}">${e[1]}</option>`).join('')}</select><button class="btn primary" id="pj-tadd">Ajouter la tâche</button></div>` : ''}`;
        H.$$('[data-p]', v).forEach(b => b.onclick = () => { p = +b.dataset.p; draw(); });
        H.$('#pj-add', v).onclick = () => { const n = H.$('#pj-n', v).value.trim(); if (!n) return; const s2 = jload(); s2.projets.push({ nom: n, taches: [] }); ecrire(KJ, s2); p = s2.projets.length - 1; H.journal?.log('projets', `Projet créé : ${n}`); draw(); };
        H.$('#pj-tadd', v)?.addEventListener('click', () => { const t = H.$('#pj-t', v).value.trim(); if (!t) return; const s2 = jload(); s2.projets[p].taches.push([t, 'afaire', H.$('#pj-a', v).value]); ecrire(KJ, s2); draw(); });
        H.$$('[data-mv]', v).forEach(b => b.onclick = () => { const [k, d] = b.dataset.mv.split('|').map(Number), s2 = jload(), t = s2.projets[p].taches[k], i = COL.findIndex(c => c[0] === t[1]); t[1] = COL[i + d][0]; ecrire(KJ, s2); if (t[1] === 'fait') { H.journal?.log('projets', `Tâche terminée : ${t[0]}`); H.journal?.earn('chef-projet'); } draw(); });
        H.$$('[data-del]', v).forEach(b => b.onclick = () => { const s2 = jload(); s2.projets[p].taches.splice(+b.dataset.del, 1); ecrire(KJ, s2); draw(); });
      };
      draw();
    },
  });
})();
