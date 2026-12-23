// Identité du hangar (1/2) : 51. Bourse, 52. Annuaire, 53. Réputation, 54. Guerre des départements, 55. Classement global.
(() => {
  const { lire, ecrire, hash, bulle } = H.kit;
  const C = '#eab308', tete = H.kit.tete('Identité du hangar', '🪪', C), K$ = H.kit.caisse('h51-identite-gains');
  const log = t => H.journal?.log('identite', t), earn = b => H.journal?.earn(b);
  const go = v => H.$$('[data-go]', v).forEach(b => b.onclick = () => { location.hash = b.dataset.go; });
  const garde = (v, id) => { const j = {}; v._jeton = j; return () => v._jeton === j && H.current === id; };
  const J = k => lire(k, {});
  const fmt = n => Math.round(n).toLocaleString('fr-FR');

  /* ---------- les faits du hangar, lus une fois pour toutes les salles d'identité ---------- */
  const faits = () => {
    const d = H.journal?.data || {}, ev = H.evtSpeciaux?.etat?.() || J('h51-evts'), r2 = J('h51-evts2');
    return {
      badges: Object.keys(d.badges || {}).length, visites: (d.stats?.visited || []).length + Object.keys(J('h51-passeport').vues || {}).length, evenements: (d.events || []),
      codeRed: J('h51-codered').meilleur?.score || 0, blackout: J('h51-blackout').fois || 0, transmission: (J('h51-transmission').etape || 0) >= 4 || !!J('h51-transmission').deja,
      ghost: !!(ev.ghost?.resolu || ev.ghost?.deja), resolus2: Object.keys(r2).length, eclipse: !!r2['project-eclipse'], contact: !!r2['first-contact'],
      sceaux: H.classifie?.sceaux?.() || 0, omega: !!J('h51-classifie').omega, bunker: !!J('h51-bunker-alpha').fini, secteur13: !!J('h51-classifie').s13ouvert,
      affaires: Object.keys(J('h51-detective').resolu || {}).length, affairesSansFaute: Object.entries(J('h51-detective').essais || {}).filter(([k, n]) => n === 1 && J('h51-detective').resolu?.[k]).length,
      escape: Object.values(J('h51-escape').p || {}).filter(x => x?.fini).length, epoques: Object.keys(J('h51-time').vus || {}).length,
      robots: (J('h51-robots').liste || []).length, ocean: Object.keys(J('h51-ocean').trouves || {}).length, lance: !!J('h51-spaceport').lance,
      cityJours: J('h51-cybercity').jour || 1, citySim: !!J('h51-citysim').mille, chantiers: J('h51-economie').chantiers || {}, final: !!J('h51-final').fait,
      colis: J('h51-quai').stats?.livres || 0, cafes: Object.values(J('h51-foyer-cafe')).reduce((a, b) => a + b, 0), secrets: Object.keys(J('h51-succes-secrets')).length,
      politiques: J('h51-politiques'),
    };
  };
  H.identite = { faits, gains: K$.total };

  /* ======================= 51. HANGAR STOCK EXCHANGE ======================= */
  const ACTIFS = [['NRG', '⚡', 'Énergie du hangar', 120], ['DATA', '💾', 'Stockage de données', 80], ['CPU', '🧠', 'Heures de calcul', 150], ['PCS', '🔩', 'Pièces détachées', 45], ['CAFE', '☕', 'Café du Foyer', 12], ['ATLS', '🤖', 'Parts d\'Atlas Corp', 300]];
  const DB = () => ({ prix: Object.fromEntries(ACTIFS.map(a => [a[0], a[3]])), histo: Object.fromEntries(ACTIFS.map(a => [a[0], [a[3]]])), t: Date.now(), port: {}, ops: [], news: [], tuyau: null, pieges: 0 });
  const bourse = () => Object.assign(DB(), lire('h51-bourse', DB()));
  const credits = () => H.economie?.etat?.().credits ?? (J('h51-economie').credits || 0);
  const payer = d => { const e = H.economie?.etat?.() || J('h51-economie'); e.credits = (e.credits || 0) + d; ecrire('h51-economie', e); };
  const frais = () => (H.reputation?.niveau?.('hackers') >= 3 ? .0025 : .005);
  function tick(s, n) {
    const ev = H.centreEvenements?.EVS?.filter(e => H.centreEvenements.etat(e) === 'actif').map(e => e[0]) || [], pol = J('h51-politiques'), nuit = (H.cycle?.ambiance?.().nuit || 0) > .5;
    for (let k = 0; k < n; k++) ACTIFS.forEach(([id]) => {
      let drift = 0, vol = .018; if (id === 'NRG') { drift += (ev.includes('blackout') ? .02 : 0) - (nuit ? .004 : 0) - (pol.vert === 'A' ? .003 : 0); } if (id === 'CPU') drift += (ev.includes('code-red') ? .015 : 0) + (pol.budget === 'A' ? .002 : 0); if (id === 'DATA') drift += ev.includes('ghost-atlas') ? -.01 : .001; if (id === 'PCS') drift += Object.keys(J('h51-economie').chantiers || {}).length * .0008; if (id === 'ATLS') { vol = .03; drift += ev.includes('ghost-atlas') ? -.025 : .002; } if (id === 'CAFE') vol = .01;
      if (s.tuyau?.actif === id) { const age = (Date.now() - s.tuyau.t) / 1000; drift += age < 60 ? .04 : -.09; if (age > 140) s.tuyau = null; }
      const p = Math.max(1, s.prix[id] * (1 + drift + (Math.random() - .5) * 2 * vol)); s.prix[id] = +p.toFixed(2); s.histo[id] = [...(s.histo[id] || []), s.prix[id]].slice(-80);
    });
    if (!s.tuyau && Math.random() < .04 * n) { const a = ['ATLS', 'DATA', 'PCS'][Math.floor(Math.random() * 3)]; s.tuyau = { actif: a, t: Date.now() }; s.news.unshift([Date.now(), `📩 Message anonyme : « Achetez ${a} MAINTENANT, ça va faire ×10 avant ce soir. Ne le dites à personne. »`, 'tuyau']); }
    if (ev.length && Math.random() < .3) s.news.unshift([Date.now(), `📰 ${ev.includes('blackout') ? 'Blackout en cours : le prix de l\'énergie s\'envole.' : ev.includes('code-red') ? 'Code Red : la demande en calcul explose au SOC.' : ev.includes('ghost-atlas') ? 'Comportement étrange d\'Atlas : les parts d\'Atlas Corp chutent.' : 'Événement en cours dans le hangar : les marchés sont nerveux.'}`, 'info']);
    s.news = s.news.slice(0, 14); return s;
  }
  const majBourse = () => { const s = bourse(); if ((s.histo.NRG || []).length < 30) { ACTIFS.forEach(([id, , , p0]) => { const h = [p0]; for (let k = 0; k < 40; k++) h.unshift(+(h[0] * (1 + (Math.random() - .5) * .04)).toFixed(2)); s.histo[id] = h; s.prix[id] = p0; }); ecrire('h51-bourse', s); } { n = Math.min(120, Math.floor((Date.now() - s.t) / 20000)); if (n > 0) { tick(s, n); s.t = Date.now(); ecrire('h51-bourse', s); } return s; } };
  const valeur = s => Object.entries(s.port).reduce((a, [k, q]) => a + q * (s.prix[k] || 0), 0);
  H.bourse = { etat: majBourse, valeur };
  H.view('bourse', {
    title: 'Hangar Stock Exchange', icon: 'bourse', sub: 'La bourse interne des ressources', zone: 'Identité',
    render(v) {
      const ok = garde(v, 'bourse'); let sel = lire('h51-bourse-sel', { a: 'NRG' }).a, qte = 1;
      const draw = msg => {
        const s = majBourse(), cr = credits(), A = ACTIFS.find(a => a[0] === sel), h = s.histo[sel] || [], mn = Math.min(...h), mx = Math.max(...h), var1 = h.length > 1 ? (h.at(-1) / h[0] - 1) * 100 : 0;
        const pts = h.map((p, i) => `${i / Math.max(1, h.length - 1) * 600},${150 - (p - mn) / Math.max(.01, mx - mn) * 130}`).join(' '), port = valeur(s);
        v.innerHTML = tete('bourse', '📈 Hangar Stock Exchange', 'La corbeille du hangar : on y échange l\'énergie, le stockage, le calcul, les pièces… et même le café. Les cours bougent toutes les 20 secondes, et réagissent à ce qui se passe dans le hangar : un blackout fait flamber l\'énergie, un Code Red fait monter le calcul. Tu joues avec les crédits de l\'économie interne. Méfie-toi des tuyaux trop beaux.') + bulle(msg) +
          `<div class="bx-tick">${ACTIFS.map(([id, e]) => { const hh = s.histo[id] || [], d = hh.length > 1 ? (hh.at(-1) / hh.at(-2) - 1) * 100 : 0; return `<button data-a="${id}" class="${id === sel ? 'on' : ''}"><span>${e} ${id}</span><b>${s.prix[id].toFixed(2)}</b><i class="${d >= 0 ? 'up' : 'dn'}">${d >= 0 ? '▲' : '▼'} ${Math.abs(d).toFixed(2)} %</i></button>`; }).join('')}</div>
          <div class="grid2"><div class="card bx-graph"><h3>${A[1]} ${A[2]} <small class="${var1 >= 0 ? 'up' : 'dn'}">${var1 >= 0 ? '+' : ''}${var1.toFixed(1)} % sur la séance</small></h3><svg viewBox="0 0 600 160" preserveAspectRatio="none"><defs><linearGradient id="bxg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${var1 >= 0 ? '#22c55e' : '#ef4444'}" stop-opacity=".35"/><stop offset="1" stop-color="${var1 >= 0 ? '#22c55e' : '#ef4444'}" stop-opacity="0"/></linearGradient></defs><polygon fill="url(#bxg)" points="0,160 ${pts} 600,160"/><polyline fill="none" stroke="${var1 >= 0 ? '#22c55e' : '#ef4444'}" stroke-width="2.5" points="${pts}"/></svg><div class="bx-ordre"><label>Quantité <input type="number" id="bx-q" min="1" max="999" value="${qte}"></label><button class="btn primary" id="bx-a">Acheter · ${fmt(s.prix[sel] * qte * (1 + frais()))} cr</button><button class="btn" id="bx-v" ${(s.port[sel] || 0) >= 1 ? '' : 'disabled'}>Vendre · ${fmt(s.prix[sel] * qte * (1 - frais()))} cr</button></div><p class="hint">Frais de courtage : ${(frais() * 100).toFixed(2)} %${frais() < .005 ? ' (réduits grâce à ta réputation chez les hackers éthiques)' : ''}.</p></div>
            <div class="card"><h3>💼 Mon portefeuille</h3><div class="stats ia-st"><div class="stat"><b>${fmt(cr)}</b><span>crédits disponibles</span></div><div class="stat"><b>${fmt(port)}</b><span>valeur des titres</span></div></div><ul class="cm-fil">${Object.entries(s.port).filter(([, q]) => q > 0).map(([k, q]) => `<li>${ACTIFS.find(a => a[0] === k)[1]} <b>${q}</b> ${k} · ${fmt(q * s.prix[k])} cr</li>`).join('') || '<li class="hint">Aucun titre pour l\'instant.</li>'}</ul><p class="hint"><a href="#economie">💹 Économie interne</a> : c'est là que tes crédits sont produits.</p></div></div>
          <div class="card"><h3>📰 Fil des marchés</h3><ul class="cm-fil bx-news">${s.news.map(([t, x, k]) => `<li class="${k}"><small>${new Date(t).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</small> ${H.esc(x)}</li>`).join('') || '<li class="hint">Calme plat.</li>'}</ul></div>`;
        go(v);
        H.$$('[data-a]', v).forEach(b => b.onclick = () => { sel = b.dataset.a; ecrire('h51-bourse-sel', { a: sel }); draw(); });
        H.$('#bx-q', v).onchange = e => { qte = Math.max(1, Math.min(999, +e.target.value || 1)); draw(); };
        H.$('#bx-a', v).onclick = () => { const s2 = majBourse(), cout = s2.prix[sel] * qte * (1 + frais()); if (credits() < cout) return draw(['faute', 'Pas assez de crédits.']); payer(-cout); s2.port[sel] = (s2.port[sel] || 0) + qte; s2.ops.unshift([Date.now(), 'achat', sel, qte, s2.prix[sel]]); const piege = s2.tuyau?.actif === sel && Date.now() - s2.tuyau.t < 90000; if (piege) s2.pieges++; ecrire('h51-bourse', s2); K$.gagner('bx-premier', 3); log(`Bourse : achat de ${qte} ${sel}`); draw(piege ? ['faute', `⚠️ Tu as acheté juste après un « tuyau » anonyme. C'est le schéma classique du « pump and dump » : des inconnus font monter un cours, puis revendent tout d'un coup sur ceux qui ont suivi. Surveille la suite…`] : ['ok', `✔ ${qte} ${sel} achetés.`]); };
        H.$('#bx-v', v).onclick = () => { const s2 = majBourse(), q = Math.min(qte, s2.port[sel] || 0); if (!q) return; const gain = s2.prix[sel] * q * (1 - frais()); payer(gain); s2.port[sel] -= q; s2.ops.unshift([Date.now(), 'vente', sel, q, s2.prix[sel]]); ecrire('h51-bourse', s2); if (valeur(s2) + credits() > 5000) earn('trader'); draw(['ok', `✔ ${q} ${sel} vendus pour ${fmt(gain)} crédits.`]); };
      };
      draw();
      const t = setInterval(() => { if (!ok()) return clearInterval(t); if (document.activeElement?.id === 'bx-q') return; draw(); }, 20000);
    },
  });

  /* ======================= 52. PERSONNEL DIRECTORY ======================= */
  const DEPTS = { dir: ['🏛️', 'Direction', '#a16207'], def: ['🛡️', 'Défense et SOC', '#3b82f6'], off: ['⚔️', 'Équipe offensive', '#ef4444'], infra: ['🏗️', 'Infrastructure', '#f59e0b'], rech: ['🔬', 'Recherche', '#a855f7'], log: ['📦', 'Logistique et support', '#22c55e'] };
  const CHEFS = [['agnes', 'Agnès Leroy', 'Directrice du hangar', 'dir', null, 'Exigeante et bienveillante', 'Je préfère une mauvaise nouvelle tout de suite qu\'une bonne nouvelle trop tard.', 'présente'], ['samir', 'Samir Haddad', 'Responsable sécurité (RSSI)', 'def', 'agnes', 'Pédagogue, ne s\'énerve jamais', 'Mon travail, c\'est que tu n\'aies jamais besoin de moi en urgence.', 'présent'], ['jmorel', 'Julien Morel', 'Chef du projet Eclipse', 'dir', 'agnes', 'Enthousiaste, un peu distrait', 'Promis, je vérifie mes partages maintenant.', 'présent'], ['nora', 'Nora Kessler', 'Ingénieure énergie', 'infra', 'agnes', 'Autonome, aime les défis', 'Soixante-douze heures sans réseau, et j\'ai adoré.', 'présente'], ['marc', 'Marc Lefèvre', 'Ancien responsable logistique', 'log', 'agnes', '—', '—', 'a quitté le hangar']];
  const deptDe = e => /SOC|surveillance|sécurité|garde/i.test(e[2] + e[4]) ? 'def' : /pentest|offensi|red/i.test(e[2] + e[4]) ? 'off' : /archiv|histoire|recherche|labo|chimi/i.test(e[2] + e[4]) ? 'rech' : /logist|quai|magasin|cuisin|accueil/i.test(e[2] + e[4]) ? 'log' : 'infra';
  const personnes = () => { const E = H.employes?.EMP || [], nomsChefs = CHEFS.map(c => c[1]); return [...CHEFS.map(([id, n, r, d, chef, car, cit, st]) => ({ id, nom: n, role: r, dept: d, chef, caractere: car, citation: cit, statut: st, couleur: DEPTS[d][2], emp: E.find(e => e[1] === n) || null })), ...E.filter(e => !nomsChefs.includes(e[1])).map(e => ({ id: e[0], nom: e[1], role: e[2], dept: deptDe(e), chef: { def: 'samir', off: 'samir', rech: 'agnes', log: 'agnes', infra: 'nora' }[deptDe(e)], caractere: e[3], domaine: e[4], citation: e[8][0], couleur: e[5], emp: e }))]; };
  H.view('annuaire', {
    title: 'Personnel Directory', icon: 'annuaire', sub: 'Fiches détaillées du personnel', zone: 'Identité',
    render(v) {
      let q = '', sel = null, publique = false;
      const draw = () => {
        const P = personnes(), L = P.filter(p => !q || (p.nom + p.role + DEPTS[p.dept][1]).toLowerCase().includes(q.toLowerCase())), F = sel && P.find(p => p.id === sel);
        const av = (p, t) => p.emp && H.employes?.avatar ? H.employes.avatar(p.emp, t) : `<span class="an-av" style="--c:${p.couleur};width:${t}px;height:${t}px;font-size:${t * .42}px">${p.nom.split(' ').map(x => x[0]).join('')}</span>`;
        const ici = p => { if (!p.emp || !H.employes?.lieu) return p.statut || ''; const l = H.employes.lieu(p.emp, H.cycle?.date?.() || new Date()); return l ? `en ce moment : ${H.views[l]?.title || l}` : 'absent·e en ce moment'; };
        const comp = p => { const r = H.kit.rng(hash(p.id)); return [['Technique', 40 + r() * 60], ['Communication', 30 + r() * 70], ['Gestion de crise', 20 + r() * 80]]; };
        v.innerHTML = tete('annuaire', '📇 Personnel Directory', 'L\'annuaire interne du hangar : qui fait quoi, qui dépend de qui, et où trouver chacun. Bascule en « vue publique » pour voir ce qu\'un inconnu pourrait apprendre du personnel en ligne. C\'est exactement ce qu\'utilise un attaquant pour préparer un hameçonnage ciblé.') +
          `<div class="rech-barre"><input id="an-q" type="search" placeholder="🔎 Nom, poste, département" value="${H.esc(q)}"><label class="an-sw"><input type="checkbox" id="an-pub" ${publique ? 'checked' : ''}>${publique ? '<b>Vue publique (OSINT)</b>' : 'Vue interne'}</label></div>
          <div class="an-org">${Object.entries(DEPTS).map(([k, [e, n, c]]) => { const M = L.filter(p => p.dept === k); return M.length ? `<div class="an-dep" style="--c:${c}"><h4>${e} ${n}</h4>${M.map(p => `<button class="an-p ${sel === p.id ? 'on' : ''} ${p.statut === 'a quitté le hangar' ? 'parti' : ''}" data-p="${p.id}">${av(p, 36)}<span><b>${p.nom}</b><small>${p.role}</small></span></button>`).join('')}</div>` : ''; }).join('')}</div>
          ${F ? `<div class="card an-fiche ${publique ? 'pub' : ''}" style="--c:${F.couleur}"><div class="an-ft">${av(F, 72)}<div><small>${DEPTS[F.dept][0]} ${DEPTS[F.dept][1]}</small><h3>${F.nom}</h3><p>${F.role}</p></div></div>
              <div class="grid2"><div><table class="sc-tab"><tr><td>Matricule</td><td>${publique ? '███████' : 'H51-' + String(hash(F.id) % 9000 + 1000)}</td></tr><tr><td>Responsable</td><td>${F.chef ? P.find(p => p.id === F.chef)?.nom || '—' : '—'}</td></tr><tr><td>Arrivée</td><td>${2012 + hash(F.id) % 13}</td></tr><tr><td>Poste téléphonique</td><td>${publique ? '███' : '51' + String(hash(F.id + 't') % 90 + 10)}</td></tr><tr><td>Habilitation</td><td>${publique ? '███' : ['N1', 'N2', 'N3', 'N4'][hash(F.id + 'h') % 4]}</td></tr><tr><td>Localisation</td><td>${publique ? '███' : H.esc(ici(F))}</td></tr><tr><td>Caractère</td><td>${H.esc(F.caractere || '—')}</td></tr></table></div>
              <div>${comp(F).map(([n, x]) => `<div class="rb-stats"><div><span>${n}</span><div class="meter"><i style="width:${x}%;background:${F.couleur}"></i></div><b></b></div></div>`).join('')}<p class="an-cit">« ${H.esc(F.citation || '…')} »</p>${publique ? '<p class="rp-bulle rpb-faute">🔓 Visible en ligne : nom, poste, employeur, responsable. Avec ça, un attaquant peut écrire « De la part d\'Agnès Leroy, merci de valider ce virement » à la bonne personne. Ce qui est caché ici doit le rester.</p>' : ''}</div></div></div>` : '<p class="hint">Clique une personne pour ouvrir sa fiche.</p>'}` + `<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px"><button class="btn" data-go="equipe-hangar">👥 L'équipe et R-51</button><button class="btn" data-go="vie-personnel">🗺️ Où sont-ils ?</button></div>`;
        go(v);
        const qi = H.$('#an-q', v); qi.oninput = () => { q = qi.value; draw(); const n = H.$('#an-q', v); n.focus(); n.setSelectionRange(q.length, q.length); };
        H.$('#an-pub', v).onchange = e => { publique = e.target.checked; if (publique) earn('osint-interne'); draw(); };
        H.$$('[data-p]', v).forEach(b => b.onclick = () => { sel = b.dataset.p; const s = J('h51-annuaire'); s[sel] = 1; ecrire('h51-annuaire', s); if (Object.keys(s).length >= 14) earn('annuaire-complet'); draw(); });
      };
      draw();
    },
  });

  /* ======================= 53. HANGAR REPUTATION ======================= */
  const NIVEAUX = [[0, 'Inconnu', '#9ca3af'], [20, 'Neutre', '#a3a3a3'], [50, 'Apprécié', '#22c55e'], [100, 'Respecté', '#3b82f6'], [180, 'Honoré', '#a855f7'], [300, 'Légendaire', '#eab308']];
  const ORGS = [
    ['cert', '🛡️', 'CERT-Nord', 'Centre fictif de réponse aux incidents de la région', f => f.resolus2 * 12 + f.codeRed * .6 + f.blackout * 10 + (f.ghost ? 15 : 0), 'Réponds bien aux événements spéciaux', 'centre-evenements', 'Les alertes du CERT arrivent dans le fil de la bourse.'],
    ['clients', '🏢', 'Les PME clientes', 'Les entreprises qui confient leur sécurité au hangar', f => f.badges * 2 + f.colis * .5 + (f.politiques['portes-ouvertes'] === 'A' ? 25 : 0), 'Gagne des succès et livre des colis', 'quai', 'De nouveaux clients affichent leur logo dans le hall.'],
    ['presse', '📰', 'La presse tech', 'Les journalistes qui suivent le hangar', f => (f.eclipse ? 40 : 0) + (f.final ? 60 : 0) + (f.politiques['portes-ouvertes'] === 'A' ? 40 : 0) + Math.min(60, f.visites), 'Gère une crise avec transparence', 'hnn', 'HNN te consacre des reportages.'],
    ['recherche', '🔬', 'Les laboratoires universitaires', 'Les chercheurs qui collaborent avec le hangar', f => f.epoques * 8 + (f.contact ? 40 : 0) + (f.transmission ? 30 : 0) + f.ocean * 4, 'Explore, observe, décode', 'time-observatory', 'Des pièces rares rejoignent le musée des technologies.'],
    ['spatial', '🚀', 'L\'Agence orbitale (fictive)', 'Les partenaires du Spaceport 51', f => (f.lance ? 60 : 0) + (f.transmission ? 40 : 0) + f.robots * 8, 'Lance des vaisseaux, construis des robots', 'spaceport-51', 'Accès prioritaire aux fenêtres de tir.'],
    ['hackers', '🧑‍💻', 'Les hackers éthiques', 'La communauté qui partage ses découvertes', f => f.affaires * 15 + f.escape * 12 + f.secrets * 10 + f.affairesSansFaute * 10, 'Résous des enquêtes, trouve des secrets', 'detective-room', 'Frais de bourse réduits de moitié.'],
    ['ville', '🏙️', 'La mairie de Cyber City', 'Les élus de ta ville virtuelle', f => Math.min(120, f.cityJours * 3) + (f.citySim ? 50 : 0) + (f.bunker ? 20 : 0), 'Fais grandir et protège ta ville', 'cyber-city', 'La ville porte ton nom sur une plaque.'],
  ];
  const niv = x => NIVEAUX.reduce((a, n, i) => x >= n[0] ? i : a, 0);
  const scores = () => { const f = faits(), bonus = J('h51-rep-bonus'); return Object.fromEntries(ORGS.map(o => [o[0], Math.round(o[4](f) + (bonus[o[0]] || 0))])); };
  H.reputation = { scores, niveau: id => niv(scores()[id] || 0), bonus: (id, n) => { const b = J('h51-rep-bonus'); b[id] = (b[id] || 0) + n; ecrire('h51-rep-bonus', b); } };
  H.view('reputation', {
    title: 'Hangar Reputation', icon: 'reputation', sub: 'Réputation auprès des organisations', zone: 'Identité',
    render(v) {
      const S = scores(), hier = J('h51-rep-histo'), jour = new Date().toISOString().slice(0, 10), ref = hier.jour !== jour ? (hier.dernier || S) : (hier.veille || S);
      if (hier.jour !== jour) ecrire('h51-rep-histo', { jour, veille: hier.dernier || S, dernier: S }); else ecrire('h51-rep-histo', { ...hier, dernier: S });
      const legendes = ORGS.filter(o => niv(S[o[0]]) >= 5).length; if (ORGS.some(o => niv(S[o[0]]) >= 3)) earn('respecte'); if (legendes) earn('legende-hangar');
      v.innerHTML = tete('reputation', '🏅 Hangar Reputation', 'Le hangar n\'est pas seul au monde. Sept organisations (fictives) observent ce que tu y fais, et leur opinion évolue avec tes actions : enquêtes résolues, crises bien gérées, découvertes, ville protégée… Chaque niveau débloque un avantage.') +
        `<div class="rp-grille">${ORGS.map(([id, e, n, d, , comment, salle, perk]) => { const x = S[id], k = niv(x), N = NIVEAUX[k], P = NIVEAUX[k + 1], dv = x - (ref[id] || 0); return `<div class="card rp-org" style="--c:${N[2]}"><div class="rp-t"><span>${e}</span><div><b>${n}</b><small>${d}</small></div></div><div class="rp-niv"><b>${N[1]}</b><span>${x} pts ${dv ? `<i class="${dv > 0 ? 'up' : 'dn'}">${dv > 0 ? '▲' : '▼'} ${Math.abs(dv)}</i>` : ''}</span></div><div class="meter"><i style="width:${P ? Math.min(100, (x - N[0]) / (P[0] - N[0]) * 100) : 100}%;background:${N[2]}"></i></div><p class="hint">${P ? `Prochain niveau « ${P[1]} » à ${P[0]} pts. ${comment}.` : 'Niveau maximal.'}</p><p class="rp-perk ${k >= 3 ? 'ok' : ''}">${k >= 3 ? '🎁' : '🔒'} ${perk}${k >= 3 ? '' : ' (au niveau Respecté)'}</p><button class="btn" data-go="${salle}">Agir →</button></div>`; }).join('')}</div>`;
      go(v);
    },
  });

  /* ======================= 54. DEPARTMENT WARS ======================= */
  const DEPS = [['def', '🛡️', 'Défense', '#3b82f6'], ['off', '⚔️', 'Offensif', '#ef4444'], ['infra', '🏗️', 'Infrastructure', '#f59e0b'], ['rech', '🔬', 'Recherche', '#a855f7'], ['log', '📦', 'Logistique', '#22c55e']];
  const DEP_TYPE = { incident: 'def', badge: null, mystere: 'rech', immersion: 'rech', territoire: 'infra', vivant: 'infra', identite: 'log', visite: null };
  const DEP_SALLES = { def: ['soc', 'soc-command', 'code-red', 'centre-evenements', 'securite', 'ghost-atlas'], off: ['web', 'vuln', 'api', 'bug-bounty', 'escape-sector', 'detective-room'], infra: ['datacenter', 'electricite', 'blackout', 'economie', 'city-simulator', 'bunker-alpha'], rech: ['time-observatory', 'transmission', 'first-contact', 'deep-ocean', 'labo-cryo', 'robot-factory'], log: ['quai', 'foyer', 'bourse', 'annuaire', 'vie-personnel', 'spaceport-51'] };
  const semaine = (d = new Date()) => { const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())), j = (t.getUTCDay() + 6) % 7; t.setUTCDate(t.getUTCDate() - j + 3); const a = new Date(Date.UTC(t.getUTCFullYear(), 0, 4)); return `${t.getUTCFullYear()}-S${1 + Math.round(((t - a) / 864e5 - 3 + ((a.getUTCDay() + 6) % 7)) / 7)}`; };
  const debutSemaine = () => { const d = new Date(), j = (d.getDay() + 6) % 7; d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - j); return d.getTime(); };
  function classementDeps() {
    const s = J('h51-deps'), moi = s.moi, t0 = debutSemaine(), ecoule = (Date.now() - t0) / 864e5, sem = semaine();
    const evs = (H.journal?.data?.events || []).filter(e => (e.t || 0) >= t0);
    const pts = Object.fromEntries(DEPS.map(([k]) => [k, Math.round((40 + hash(sem + k) % 35) * ecoule + (hash(sem + k + 'b') % 40))]));
    let perso = 0; evs.forEach(e => { const d = DEP_TYPE[e.type] || (e.type === 'visite' ? Object.entries(DEP_SALLES).find(([, L]) => L.some(id => (H.views[id]?.title && e.text.includes(H.views[id].title))))?.[0] : null); const p = e.type === 'badge' ? 12 : e.type === 'visite' ? 2 : 6; perso += d === moi ? p * 2 : p; });
    const defis = (s.defis?.[new Date().toISOString().slice(0, 10)] || []).length * 15; if (moi) pts[moi] += perso + defis;
    return { pts, perso: perso + defis, moi, sem };
  }
  H.view('guerre-departements', {
    title: 'Department Wars', icon: 'guerre-departements', sub: 'Compétitions entre départements', zone: 'Identité',
    render(v) {
      const draw = msg => {
        const s = J('h51-deps'), { pts, perso, moi, sem } = classementDeps(), tri = DEPS.slice().sort((a, b) => pts[b[0]] - pts[a[0]]), mx = Math.max(...Object.values(pts), 1), jour = new Date().toISOString().slice(0, 10);
        if (s.sem && s.sem !== sem && s.moi) { const h = J('h51-deps-palmares'); h[s.sem] = s.dernierPremier; ecrire('h51-deps-palmares', h); if (s.dernierPremier === s.moi) earn('champion-departement'); }
        ecrire('h51-deps', { ...s, sem, dernierPremier: tri[0][0] });
        const defis = moi ? DEP_SALLES[moi].filter((_, i) => (hash(jour + moi) >> i) & 1).slice(0, 3) : []; const faitsJ = s.defis?.[jour] || [];
        const pal = J('h51-deps-palmares'), fin = new Date(debutSemaine() + 7 * 864e5);
        v.innerHTML = tete('guerre-departements', '⚔️ Department Wars', 'Chaque semaine, les cinq départements du hangar s\'affrontent. Rejoins-en un : chacune de tes actions lui rapporte des points (le double dans son domaine), et ses défis du jour aussi. Les autres départements avancent tout seuls… Le classement repart à zéro chaque lundi.') + bulle(msg) +
          (!moi ? `<div class="card"><h3>Choisis ton département</h3><div class="dw-choix">${DEPS.map(([k, e, n, c]) => `<button class="dw-dep" data-dep="${k}" style="--c:${c}"><span>${e}</span><b>${n}</b><small>${DEP_SALLES[k].slice(0, 3).map(id => H.views[id]?.title || id).join(', ')}…</small></button>`).join('')}</div></div>` :
          `<div class="dw-haut"><div><small>Semaine</small><b>${sem}</b></div><div><small>Fin de la saison</small><b>${fin.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}</b></div><div><small>Mon département</small><b>${DEPS.find(d => d[0] === moi)[1]} ${DEPS.find(d => d[0] === moi)[2]}</b></div><div><small>Ma contribution</small><b>${perso} pts</b></div></div>
          <div class="card"><h3>🏆 Classement de la semaine</h3>${tri.map(([k, e, n, c], i) => `<div class="dw-l ${k === moi ? 'moi' : ''}"><span class="dw-r">${['🥇', '🥈', '🥉', '4', '5'][i]}</span><span>${e} ${n}</span><div class="dw-b"><i style="width:${pts[k] / mx * 100}%;background:${c}"></i></div><b>${pts[k]}</b></div>`).join('')}</div>
          <div class="grid2"><div class="card"><h3>🎯 Défis du jour (${faitsJ.length} / ${defis.length})</h3>${defis.map(id => `<div class="dw-defi ${faitsJ.includes(id) ? 'ok' : ''}"><span>${faitsJ.includes(id) ? '✔' : '○'} Passer par « ${H.views[id]?.title || id} »</span>${faitsJ.includes(id) ? '<b>+15</b>' : `<button class="btn" data-go="${id}">Y aller</button>`}</div>`).join('')}<p class="hint">Un défi est validé dès que tu ouvres la salle aujourd'hui.</p></div>
            <div class="card"><h3>📜 Palmarès</h3>${Object.keys(pal).length ? `<ul class="cm-fil">${Object.entries(pal).reverse().slice(0, 8).map(([w, k]) => `<li>${w} : ${DEPS.find(d => d[0] === k)?.[1]} ${DEPS.find(d => d[0] === k)?.[2]}${k === moi ? ' ⭐' : ''}</li>`).join('')}</ul>` : '<p class="hint">Première saison en cours.</p>'}<button class="btn" id="dw-quit" style="font-size:12px">Changer de département</button></div></div>`);
        go(v);
        H.$$('[data-dep]', v).forEach(b => b.onclick = () => { ecrire('h51-deps', { ...J('h51-deps'), moi: b.dataset.dep }); log(`Department Wars : rejoint le département ${DEPS.find(d => d[0] === b.dataset.dep)[2]}`); draw(['ok', 'Bienvenue dans l\'équipe !']); });
        const q = H.$('#dw-quit', v); if (q) q.onclick = () => { if (!confirm('Changer de département ? Ta contribution de la semaine reste à ton ancien département.')) return; const s2 = J('h51-deps'); delete s2.moi; ecrire('h51-deps', s2); draw(); };
      };
      draw();
    },
  });
  // les défis du jour se valident en ouvrant les salles
  addEventListener('hashchange', () => { const s = J('h51-deps'); if (!s.moi) return; const id = location.hash.slice(1), jour = new Date().toISOString().slice(0, 10); if (!DEP_SALLES[s.moi].includes(id)) return; const d = s.defis?.[jour] || []; const defis = DEP_SALLES[s.moi].filter((_, i) => (hash(jour + s.moi) >> i) & 1).slice(0, 3); if (!defis.includes(id) || d.includes(id)) return; s.defis = { [jour]: [...d, id] }; ecrire('h51-deps', s); H.toast?.(`⚔️ Défi du jour validé : +15 pts pour ton département`); });

  /* ======================= 55. GLOBAL RANKING ======================= */
  const CATEG = [['explo', '🧭', 'Explorateurs', 'salles visitées', f => f.visites], ['enquete', '🕵️', 'Enquêteurs', 'enquêtes et événements résolus', f => f.affaires * 3 + f.resolus2 * 2 + (f.ghost ? 2 : 0) + (f.transmission ? 2 : 0) + f.escape * 2], ['defense', '🛡️', 'Défenseurs', 'points de défense', f => Math.round(f.codeRed / 2) + f.blackout * 10 + (f.bunker ? 20 : 0) + (J('h51-evts2')['sector-lockdown'] ? 15 : 0)], ['succes', '🏅', 'Collectionneurs', 'succès', f => f.badges], ['secrets', '🗝️', 'Chasseurs de secrets', 'secrets percés', f => f.sceaux * 2 + (f.omega ? 5 : 0) + f.secrets * 3 + (f.secteur13 ? 3 : 0)]];
  const PSEUDOS = ['Nyx', 'ByteFox', 'Kryptos', 'Lambda7', 'Echo-9', 'Pixel', 'Orion', 'Mira', 'Zero-Day', 'Hexa', 'Sentinel', 'Volt', 'Kali', 'Nova', 'Glitch', 'Atari', 'Cipher', 'Raven', 'Iris', 'Turing51', 'Quartz', 'Ada', 'Neon', 'Talon', 'Sherlock', 'Bastion', 'Vega', 'Rook', 'Juno', 'Delta', 'Sable', 'Comet', 'Lynx', 'Onyx', 'Tesla', 'Hopper', 'Patch', 'Wisp', 'Flux', 'Ember'];
  H.view('classement-global', {
    title: 'Global Ranking', icon: 'classement-global', sub: 'Classement des visiteurs et enquêteurs', zone: 'Identité',
    render(v) {
      let cat = 'explo';
      const draw = () => {
        const f = faits(), C2 = CATEG.find(c => c[0] === cat), moiV = C2[4](f), pseudo = (() => { try { return localStorage.getItem('h51-pseudo') || 'Toi'; } catch { return 'Toi'; } })();
        const base = { explo: 120, enquete: 30, defense: 70, succes: 90, secrets: 25 }[cat];
        const L = PSEUDOS.map((p, i) => [p, Math.max(0, Math.round(base * Math.pow(1 - i / PSEUDOS.length, 1.6) * (.85 + (hash(p + cat) % 30) / 100))), false]).concat([[pseudo, moiV, true]]).sort((a, b) => b[1] - a[1]);
        const rang = L.findIndex(x => x[2]) + 1, pct = Math.round((1 - (rang - 1) / L.length) * 100);
        if (rang <= 10) earn('top-10'); if (rang === 1) earn('numero-un');
        v.innerHTML = tete('classement-global', '🌐 Global Ranking', 'Le classement de tous les visiteurs et enquêteurs du réseau des hangars, par spécialité. Les autres noms sont des agents des hangars partenaires (fictifs) ; pour te comparer à de vrais visiteurs, publie ton score dans le classement partagé.') +
          `<div class="seg gr-cats">${CATEG.map(([k, e, n]) => `<button data-c="${k}" class="${k === cat ? 'on' : ''}">${e} ${n}</button>`).join('')}</div>
          <div class="grid2"><div class="card gr-moi"><small>${C2[1]} ${C2[2]}</small><b class="gr-rang">${rang}<sup>${rang === 1 ? 'er' : 'e'}</sup></b><span>sur ${L.length} agents · top ${100 - pct + 1} %</span><p><b>${moiV}</b> ${C2[3]}</p>${rang > 1 ? `<p class="hint">Encore ${L[rang - 2][1] - moiV + 1} pour dépasser ${L[rang - 2][0]}.</p>` : '<p>👑 Tu es en tête !</p>'}<button class="btn" data-go="classement">🏆 Classement partagé (vrais visiteurs)</button></div>
            <div class="card"><ol class="gr-liste">${L.slice(0, 12).map(([p, s, m], i) => `<li class="${m ? 'moi' : ''}"><span>${['🥇', '🥈', '🥉'][i] || i + 1}</span><b>${H.esc(p)}</b><i>${s}</i></li>`).join('')}${rang > 12 ? `<li class="gr-sep">…</li><li class="moi"><span>${rang}</span><b>${H.esc(pseudo)}</b><i>${moiV}</i></li>` : ''}</ol></div></div>`;
        go(v);
        H.$$('[data-c]', v).forEach(b => b.onclick = () => { cat = b.dataset.c; draw(); });
      };
      draw();
    },
  });
})();
