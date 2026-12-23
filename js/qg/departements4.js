// Départements spéciaux (4/4) : 28. Special Assets, 29. Black Archives, 30. Project Oversight.
(() => {
  const { lire, ecrire, bulle } = H.kit;
  const C = '#7c3aed', tete = H.kit.tete('Départements spéciaux', '🗄️', C), K$ = H.kit.caisse('h51-dpx4-gains');
  const log = t => H.journal?.log('departement', t), earn = b => H.journal?.earn(b);
  const go = v => H.$$('[data-go]', v).forEach(b => b.onclick = () => { location.hash = b.dataset.go; });
  const av = (id, t) => H.ops?.av ? H.ops.av(id, t) : '';
  const nom = id => H.ops?.nomDe?.(id) || id;

  /* ======================= 28. SPECIAL ASSETS ======================= */
  const ACTIFS = [['sdr', '📻', 'Radio logicielle SDR-X', 'Radio', 'AS-001'], ['faraday', '🧳', 'Sac de Faraday', 'Forensic', 'AS-002'], ['forensic', '💻', 'PC d\'investigation durci', 'Forensic', 'AS-003'], ['fido', '🔑', 'Clés de sécurité FIDO2 (lot de 5)', 'Identité', 'AS-004'], ['oscillo', '📟', 'Oscilloscope 4 voies', 'Électronique', 'AS-005'], ['drone', '🚁', 'Drone d\'inspection', 'Terrain', 'AS-006'], ['satphone', '🛰️', 'Téléphone satellite', 'Crise', 'AS-007'], ['rfid', '🏷️', 'Lecteur-copieur RFID de test', 'Intrusion', 'AS-008'], ['golden', '💿', 'Disque « image de référence » scellé', 'Infrastructure', 'AS-009']];
  // demandes : [qui, actif, motif, valide, explication]
  const DEMANDES = [
    ['hugo', 'rfid', 'Test d\'intrusion physique de l\'Opération Verrou (autorisation signée OM-001).', true, 'Mission autorisée, matériel adapté : accordé.'],
    ['tom', 'rfid', 'Je voudrais essayer de copier le badge de mon immeuble.', false, 'Usage personnel et sans autorisation : copier un badge qui n\'est pas à toi est illégal.'],
    ['sofia', 'forensic', 'Analyse de la clé USB de l\'affaire AI-01.', true, 'Enquête en cours : c\'est exactement l\'usage prévu.'],
    ['ines', 'faraday', 'Saisir le téléphone d\'un poste compromis sans qu\'il puisse être effacé à distance.', true, 'Le sac bloque les ondes : le téléphone ne peut pas recevoir d\'ordre d\'effacement. Accordé.'],
    ['karim', 'drone', 'Filmer le barbecue du personnel samedi.', false, 'Un équipement sensible n\'est pas un jouet, et filmer des gens demande leur accord.'],
    ['yanis', 'golden', 'Je copie l\'image de référence sur ma clé perso pour bosser du week-end.', false, 'Une image de référence contient toute la configuration : elle ne quitte jamais son coffre.'],
    ['nora', 'satphone', 'Exercice de crise « panne totale » de jeudi (sans Internet ni réseau mobile).', true, 'Moyen de communication de secours, pour un exercice prévu : accordé.'],
    ['lea', 'sdr', 'Audit des fréquences radio des badges du hangar (ticket validé par le RSSI).', true, 'Mission interne validée : accordé.'],
  ];
  H.view('special-assets', {
    title: 'Special Assets', icon: 'special-assets', sub: 'Gérer les équipements rares', zone: 'Départements spéciaux',
    render(v) {
      let onglet = 'stock', audit = null;
      const etat = () => Object.assign({ jour: 1, sorties: {}, traitees: {}, journal: [] }, lire('h51-assets', {}));
      const draw = msg => {
        const s = etat(), du = DEMANDES.map((d, k) => [d, k]).filter(([, k]) => !s.traitees[k]).slice(0, 3);
        v.innerHTML = tete('special-assets', '🧰 Special Assets', 'Le magasin des équipements rares du hangar : radio logicielle, copieur de badges, PC d\'investigation, téléphone satellite… Des outils puissants, qu\'on ne prête qu\'avec un vrai motif, et dont chaque sortie est tracée. Tu es le gardien du magasin.') + bulle(msg) +
          `<div class="seg" style="margin:10px 0"><button data-on="stock" class="${onglet === 'stock' ? 'on' : ''}">📦 Stock et demandes</button><button data-on="audit" class="${onglet === 'audit' ? 'on' : ''}">🔍 Audit d'inventaire</button></div>` +
          (onglet === 'stock' ? `<div class="sa-grille">${ACTIFS.map(([id, e, n, cat, tag]) => { const o = s.sorties[id]; return `<div class="sa-item ${o ? 'sorti' : ''} ${o && o.retour < s.jour ? 'retard' : ''}"><span>${e}</span><b>${n}</b><small>${tag} · ${cat}</small><i>${o ? `${o.retour < s.jour ? '⏰ En retard · ' : ''}Sorti : ${nom(o.qui).split(' ')[0]} · retour jour ${o.retour}` : '✅ Disponible'}</i>${o ? `<button class="btn" data-ret="${id}">↩️ Enregistrer le retour</button>` : ''}</div>`; }).join('')}</div>
            <div class="grid2"><div class="card"><h3>📥 Demandes · jour ${s.jour}</h3>${du.length ? du.map(([[qui, a, motif], k]) => { const A = ACTIFS.find(x => x[0] === a), pris = !!s.sorties[a]; return `<div class="sa-dem">${av(qui, 34)}<div><b>${nom(qui)}</b> demande <b>${A[1]} ${A[2]}</b><p>« ${motif} »</p>${pris ? '<small class="dn">⚠ Cet équipement est déjà sorti.</small>' : ''}<div class="row" style="gap:6px"><button class="btn" data-dm="${k}|1" ${pris ? 'disabled' : ''}>✔ Prêter (3 jours)</button><button class="btn" data-dm="${k}|0">✖ Refuser</button></div></div></div>`; }).join('') : '<p>Plus de demande en attente. 👍</p>'}<button class="btn" id="sa-jour">🌙 Fin de journée</button></div>
              <div class="card"><h3>📒 Registre des sorties</h3><ul class="cm-fil">${s.journal.slice(0, 12).map(x => `<li><small>J${x[0]}</small> ${H.esc(x[1])}</li>`).join('') || '<li class="hint">Vide.</li>'}</ul></div></div>`
          : (() => { const reg = ACTIFS.map(a => a[4]), physique = reg.filter(t => t !== 'AS-004'), ajout = 'AS-012'; return `<div class="card"><h3>🔍 Audit : le registre et le magasin correspondent-ils ?</h3><p>Compare le registre officiel et ce qui a été réellement trouvé sur les étagères. Clique l'écart.</p><div class="grid2"><div><h4>📒 Registre (${reg.length})</h4>${reg.map(t => `<button class="sa-tag" data-au="${t}">${t} · ${ACTIFS.find(a => a[4] === t)[2]}</button>`).join('')}</div><div><h4>📦 Trouvé sur les étagères (${physique.length + 1})</h4>${[...physique, ajout].map(t => `<button class="sa-tag" data-au="${t}">${t}${t === ajout ? ' · Clé USB sans étiquette' : ' · ' + ACTIFS.find(a => a[4] === t)[2]}</button>`).join('')}</div></div>${audit ? `<p class="rp-bulle ${audit.ok ? 'rpb-ok' : 'rpb-faute'}">${audit.txt}</p>` : ''}</div>`; })()) +
          `<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px"><button class="btn" data-go="inventaire-it">🖥️ Inventaire du parc</button><button class="btn" data-go="stockage-pieces">🔩 Stockage des pièces</button><button class="btn" data-go="mission-authorization">✍️ Mission Authorization</button></div>`;
        go(v);
        H.$$('[data-on]', v).forEach(b => b.onclick = () => { onglet = b.dataset.on; draw(); });
        H.$$('[data-dm]', v).forEach(b => b.onclick = () => { const [k, x] = b.dataset.dm.split('|'), D = DEMANDES[k], s2 = etat(), oui = x === '1', juste = oui === D[3]; s2.traitees[k] = { oui, juste }; if (oui) { s2.sorties[D[1]] = { qui: D[0], retour: s2.jour + 3 }; s2.journal.unshift([s2.jour, `Sortie ${ACTIFS.find(a => a[0] === D[1])[4]} → ${nom(D[0])}`]); } else s2.journal.unshift([s2.jour, `Refus : ${ACTIFS.find(a => a[0] === D[1])[2]} pour ${nom(D[0])}`]); ecrire('h51-assets', s2); if (Object.keys(s2.traitees).length === DEMANDES.length) { const n = Object.values(s2.traitees).filter(t => t.juste).length; log(`Special Assets : ${n} / ${DEMANDES.length} bonnes décisions`); if (n === DEMANDES.length) { earn('gardien-du-magasin'); K$.gagner('sa-dem', 5); } } draw([juste ? 'ok' : 'faute', (juste ? '✔ ' : '✖ ') + D[4]]); });
        H.$$('[data-ret]', v).forEach(b => b.onclick = () => { const s2 = etat(), id = b.dataset.ret, o = s2.sorties[id]; delete s2.sorties[id]; s2.journal.unshift([s2.jour, `Retour ${ACTIFS.find(a => a[0] === id)[4]} par ${nom(o.qui)}${o.retour < s2.jour ? ' (en retard)' : ''} · état vérifié`]); ecrire('h51-assets', s2); draw(); });
        const j = H.$('#sa-jour', v); if (j) j.onclick = () => { const s2 = etat(); s2.jour++; const retard = Object.entries(s2.sorties).filter(([, o]) => o.retour < s2.jour); ecrire('h51-assets', s2); draw(retard.length ? ['faute', `⏰ ${retard.length} équipement(s) en retard : relance l'emprunteur.`] : null); };
        H.$$('[data-au]', v).forEach(b => b.onclick = () => { const t = b.dataset.au; if (t === 'AS-004') { audit = { ok: true, txt: '✔ Les clés FIDO2 (AS-004) sont au registre mais introuvables, et aucune sortie n\'est enregistrée : déclaration de perte, et révocation des 5 clés dans tous les comptes.' }; earn('auditeur-inventaire'); K$.gagner('sa-audit', 4); } else if (t === 'AS-012') audit = { ok: true, txt: '✔ Bien vu aussi : une clé USB inconnue sur une étagère. On ne la branche surtout pas : direction l\'analyse en environnement isolé. Mais il manque encore quelque chose…' }; else audit = { ok: false, txt: `✖ ${t} est bien présent des deux côtés.` }; draw(); });
      };
      draw();
    },
  });

  /* ======================= 29. BLACK ARCHIVES ======================= */
  // [[p:...]] personnel · [[s:...]] technique sensible · reste : publiable
  const DOCS = [
    ['BA-1986-07', 'Rapport sur la panne du serveur Atlas-0 (1986)', 1986, 'Le 3 mars 1986, le serveur Atlas-0 s\'arrête pendant six heures. Le technicien [[p:Jean-Marc Ollier]] (tél. [[p:01 99 00 00 08]]) relance la machine avec le mot de passe [[s:ATLAS-ROOT-86]]. Cause : une surchauffe de la salle. Le serveur était joignable à l\'adresse [[s:10.0.1.5]]. Décision : installer une climatisation.'],
    ['BA-1999-12', 'Note sur le passage à l\'an 2000', 1999, 'Le hangar a testé tous ses systèmes pour le bug de l\'an 2000. Deux programmes stockaient l\'année sur deux chiffres. Le correctif a été écrit par [[p:Sylvie Marchetti]], dont l\'adresse personnelle est [[p:12 rue des Tilleuls, Villebrune]]. Le code d\'accès du coffre des sauvegardes était [[s:7731-B]]. Aucune panne n\'a eu lieu le 1er janvier 2000.'],
    ['BA-2012-03', 'Compte rendu de l\'exercice « Nuit blanche »', 2012, 'Exercice de crise simulant une coupure électrique de 12 heures. Le groupe électrogène a démarré en 40 secondes. Le réseau de secours utilisait la clé Wi-Fi [[s:NuitBlanche2012!]] sur le point d\'accès [[s:192.168.50.1]]. L\'équipe de [[p:Karim Diallo]] a été félicitée. Leçon retenue : tester le carburant tous les mois.'],
  ];
  const SCELLES = [['BA-2019-11', 'Projet Orphée, phase 0', 2049], ['BA-2023-02', 'Incident « Miroir »', 2043], ['BA-2025-09', 'Accords avec l\'Agence orbitale', 2055]];
  const parse = txt => { const T = []; let i = 0; for (const m of txt.matchAll(/\[\[([ps]):([^\]]+)\]\]/g)) { if (m.index > i) txt.slice(i, m.index).split(/(\s+)/).forEach(w => w && T.push([w, null])); T.push([m[2], m[1]]); i = m.index + m[0].length; } txt.slice(i).split(/(\s+)/).forEach(w => w && T.push([w, null])); return T; };
  H.view('black-archives', {
    title: 'Black Archives', icon: 'black-archives', sub: 'Les dossiers classifiés (fictifs)', zone: 'Départements spéciaux',
    render(v) {
      let doc = null, noir = new Set(), resultat = null;
      const draw = msg => {
        const s = lire('h51-blackarch', {}), an = new Date().getFullYear();
        if (!doc) {
          v.innerHTML = tete('black-archives', '🗄️ Black Archives', 'Les archives noires du hangar : des dossiers classifiés (fictifs), rangés dans un coffre. Certains arrivent à leur date de déclassification : avant de les rendre publics, il faut les caviarder. Tu dois masquer tout ce qui est personnel ou dangereux, sans effacer l\'histoire.') + bulle(msg) +
            `<div class="bk-coffre">${DOCS.map(([id, t, a]) => `<button class="bk-tiroir ${s[id] ? 'fait' : 'pret'}" data-doc="${id}"><b>${id}</b><span>${t}</span><small>${s[id] ? `📤 Déclassifié · note ${s[id]} %` : '🔓 Déclassifiable : à caviarder'}</small></button>`).join('')}${SCELLES.map(([id, t, a]) => `<div class="bk-tiroir scelle"><b>${id}</b><span>${t}</span><small>🔒 Scellé jusqu'en ${a} (encore ${a - an} ans)</small></div>`).join('')}</div>
            <div class="card"><h3>📏 Les règles du caviardage</h3><ul><li>⬛ Masquer : noms et coordonnées de personnes, mots de passe, codes, adresses IP, clés.</li><li>📄 Garder : les faits, les dates, les décisions, les leçons : c'est l'histoire.</li><li>⚠️ Trop masquer rend le document inutile ; pas assez met des gens ou des systèmes en danger.</li></ul></div>
            <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px"><button class="btn" data-go="archives-interdites">🗃️ Archives interdites</button><button class="btn" data-go="advanced-projects">🗃️ Advanced Projects</button><button class="btn" data-go="time-capsule">⏳ Time Capsule</button></div>`;
          go(v); H.$$('[data-doc]', v).forEach(b => b.onclick = () => { doc = DOCS.find(d => d[0] === b.dataset.doc); noir = new Set(); resultat = null; draw(); }); return;
        }
        const T = parse(doc[3]);
        v.innerHTML = tete('black-archives', `🗄️ ${doc[0]}`, doc[1] + '. Clique les mots à masquer, puis publie.') + bulle(msg) +
          `<div class="bk-feuille"><div class="bk-entete"><span>HANGAR 51 · ARCHIVES</span><span>${doc[0]}</span><span class="bk-tampon">${resultat ? 'DÉCLASSIFIÉ' : 'SECRET'}</span></div><p class="bk-texte">${T.map(([w, k], i) => /^\s+$/.test(w) ? w : `<span class="bk-mot ${noir.has(i) ? 'noir' : ''} ${resultat ? (k && !noir.has(i) ? 'oubli' : !k && noir.has(i) ? 'trop' : '') : ''}" data-i="${i}">${H.esc(w)}</span>`).join('')}</p></div>
          ${resultat ? `<p class="rp-bulle ${resultat.note >= 90 ? 'rpb-ok' : 'rpb-faute'}">Note : <b>${resultat.note} %</b> · ${resultat.oubli} élément(s) sensible(s) oublié(s) (en rouge) · ${resultat.trop} mot(s) masqué(s) pour rien (en orange).</p>` : ''}
          <div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn primary" id="bk-pub" ${resultat ? 'disabled' : ''}>📤 Publier le document</button><button class="btn" id="bk-raz">↻ Recommencer</button><button class="btn" id="bk-ret">← Coffre</button></div>`;
        H.$$('[data-i]', v).forEach(m => m.onclick = () => { if (resultat) return; const i = +m.dataset.i; noir.has(i) ? noir.delete(i) : noir.add(i); m.classList.toggle('noir'); });
        H.$('#bk-pub', v).onclick = () => { const sens = T.map((t, i) => [t, i]).filter(([t]) => t[1]), oubli = sens.filter(([, i]) => !noir.has(i)).length, trop = [...noir].filter(i => !T[i][1]).length, note = Math.max(0, Math.round(100 - oubli * 20 - trop * 4)); resultat = { note, oubli, trop }; const s2 = lire('h51-blackarch', {}); s2[doc[0]] = Math.max(s2[doc[0]] || 0, note); ecrire('h51-blackarch', s2); log(`Black Archives : ${doc[0]} déclassifié (${note} %)`); earn('archiviste-noir'); if (note === 100) { earn('caviardage-parfait'); K$.gagner('bk-' + doc[0], 4); } draw(); };
        H.$('#bk-raz', v).onclick = () => { noir = new Set(); resultat = null; draw(); };
        H.$('#bk-ret', v).onclick = () => { doc = null; draw(); };
      };
      draw();
    },
  });

  /* ======================= 30. PROJECT OVERSIGHT ======================= */
  // [id, emoji, nom, statut déclaré, PV, EV, AC (k€), avancement déclaré, constats, bon statut, bonne action, explication]
  const PROJETS = [
    ['eclipse', '🌒', 'Projet Eclipse', 'vert', 800, 500, 720, 85, ['Le chef de projet annonce 85 % d\'avancement.', 'Seulement 3 des 6 lots sont livrés et testés.', 'Deux recrutements prévus n\'ont pas eu lieu.'], 'rouge', 'plan', 'Un « projet pastèque » : vert dehors, rouge dedans. SPI 0,63 et CPI 0,69 : en retard et trop cher. Il faut un plan de redressement.'],
    ['basalte', '🪨', 'Projet Basalte', 'vert', 300, 306, 312, 60, ['Les postes sont durcis par vagues, comme prévu.', 'Les incidents liés aux postes ont baissé de 30 %.'], 'vert', 'continuer', 'SPI 1,02 et CPI 0,98 : dans les clous. Le statut vert est mérité.'],
    ['heron', '🚀', 'Projet Héron', 'orange', 1200, 1080, 990, 90, ['Le lancement a glissé de deux semaines (météo).', 'Les dépenses sont sous le budget.'], 'orange', 'continuer', 'SPI 0,90 (léger retard) mais CPI 1,09 (économies). Orange honnête : on continue en surveillant.'],
    ['chimera', '🧬', 'Projet Chimera', 'vert', 600, 640, 1150, 70, ['Les prototypes avancent plus vite que prévu.', 'Les achats de composants ont explosé (+80 %).', 'Personne ne valide les commandes au-dessus de 10 k€.'], 'rouge', 'plan', 'En avance (SPI 1,07) mais CPI 0,56 : chaque euro de travail en coûte presque deux. Il faut reprendre le contrôle des dépenses.'],
    ['lumen', '💡', 'Projet Lumen', 'orange', 900, 270, 680, 40, ['Le besoin qui justifiait le projet a disparu (le client a changé d\'outil).', 'L\'équipe continue « pour finir ce qui est commencé ».'], 'rouge', 'arreter', 'SPI 0,30, CPI 0,40, et surtout plus aucun besoin : arrêter est la bonne décision. Continuer serait le piège des coûts déjà engagés.'],
  ];
  const ACTIONS = { continuer: '▶ Continuer', plan: '🛠️ Plan de redressement', arreter: '⏹️ Arrêter le projet' }, RAG = { vert: '🟢 Vert', orange: '🟠 Orange', rouge: '🔴 Rouge' };
  H.view('project-oversight', {
    title: 'Project Oversight', icon: 'project-oversight', sub: 'Vérifier l\'avancement des projets', zone: 'Départements spéciaux',
    render(v) {
      let sel = 'eclipse', calc = {};
      const draw = msg => {
        const s = lire('h51-oversight', {}), P = PROJETS.find(p => p[0] === sel), [id, e, n, decl, PV, EV, AC, pct, constats, bonS, bonA, ex] = P, r = s[id], spi = EV / PV, cpi = EV / AC;
        v.innerHTML = tete('project-oversight', '🔎 Project Oversight', 'Le comité de contrôle des projets. Chaque mois, les chefs de projet présentent leur statut, souvent plus optimiste que la réalité. Ton travail : vérifier les chiffres, avec la méthode de la valeur acquise, et dire la vérité à la direction.') + bulle(msg) +
          `<div class="seg" style="margin:10px 0;flex-wrap:wrap">${PROJETS.map(p => `<button data-p="${p[0]}" class="${sel === p[0] ? 'on' : ''}">${s[p[0]] ? (s[p[0]].ok ? '✔' : '✖') : p[1]} ${p[2]}</button>`).join('')}</div>
          <div class="grid2"><div class="card"><h3>${e} ${n} · rapport du chef de projet</h3><p>Statut déclaré : <b>${RAG[decl]}</b> · avancement annoncé : <b>${pct} %</b></p><ul>${constats.map(c => `<li>${c}</li>`).join('')}</ul>
              <table class="sc-tab"><tr><td>Valeur planifiée (PV)</td><td>${PV} k€ <small>travail prévu à date</small></td></tr><tr><td>Valeur acquise (EV)</td><td>${EV} k€ <small>travail réellement fait</small></td></tr><tr><td>Coût réel (AC)</td><td>${AC} k€ <small>argent dépensé</small></td></tr></table>
              ${calc[id] || r ? `<div class="po-ind"><div class="${spi < .9 ? 'r' : spi < .97 ? 'o' : 'v'}"><small>SPI = EV / PV</small><b>${spi.toFixed(2)}</b><span>${spi < 1 ? 'en retard' : 'dans les temps'}</span></div><div class="${cpi < .9 ? 'r' : cpi < .97 ? 'o' : 'v'}"><small>CPI = EV / AC</small><b>${cpi.toFixed(2)}</b><span>${cpi < 1 ? 'au-dessus du budget' : 'dans le budget'}</span></div></div>` : '<button class="btn" id="po-calc">🧮 Calculer les indicateurs</button>'}</div>
            <div class="card"><h3>📊 Courbes</h3><svg viewBox="0 0 300 160" class="po-g"><line x1="20" y1="140" x2="290" y2="140" stroke="#94a3b8"/><line x1="20" y1="10" x2="20" y2="140" stroke="#94a3b8"/>${(() => { const mx = Math.max(PV, AC, EV) * 1.1, Y = val => 140 - val / mx * 125; return `<polyline points="20,140 290,${Y(PV * 1.6)}" stroke="#64748b" stroke-dasharray="5 4" fill="none"/><line x1="200" y1="10" x2="200" y2="140" stroke="#cbd5e1"/><polyline points="20,140 200,${Y(PV)}" stroke="#64748b" stroke-width="3" fill="none"/><polyline points="20,140 200,${Y(EV)}" stroke="#16a34a" stroke-width="3" fill="none"/><polyline points="20,140 200,${Y(AC)}" stroke="#dc2626" stroke-width="3" fill="none"/><text x="204" y="${Y(PV) + 4}" font-size="10" fill="#64748b">PV</text><text x="204" y="${Y(EV) + 4}" font-size="10" fill="#16a34a">EV</text><text x="204" y="${Y(AC) + 4}" font-size="10" fill="#dc2626">AC</text><text x="196" y="154" font-size="9" fill="#64748b">aujourd'hui</text>`; })()}</svg><p class="hint">Si la courbe verte (fait) est sous la grise (prévu), le projet est en retard. Si la rouge (dépensé) passe au-dessus de la verte, il coûte trop cher.</p></div></div>
          <div class="card"><h3>⚖️ Avis du comité</h3>${r ? `<p class="rp-bulle ${r.ok ? 'rpb-ok' : 'rpb-faute'}">Ton avis : ${RAG[r.statut]} · ${ACTIONS[r.action]}. ${r.ok ? '✔' : `✖ Attendu : ${RAG[bonS]} · ${ACTIONS[bonA]}.`} ${ex}</p><button class="btn" id="po-re">↻ Revoir</button>` : `<p>Statut réel :</p><div class="seg" id="po-s">${Object.entries(RAG).map(([k, l]) => `<button data-st="${k}">${l}</button>`).join('')}</div><p>Décision :</p><div class="seg" id="po-a">${Object.entries(ACTIONS).map(([k, l]) => `<button data-ac="${k}">${l}</button>`).join('')}</div><button class="btn primary" id="po-ok" style="margin-top:10px">✔ Rendre l'avis</button>`}</div>
          <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px"><button class="btn" data-go="advanced-projects">🗃️ Advanced Projects</button><button class="btn" data-go="projets">📋 Bureau des projets</button><button class="btn" data-go="executive-dashboard">🏛️ Executive Dashboard</button></div>`;
        go(v);
        H.$$('[data-p]', v).forEach(b => b.onclick = () => { sel = b.dataset.p; draw(); });
        const c = H.$('#po-calc', v); if (c) c.onclick = () => { calc[id] = 1; draw(); };
        let st = null, ac = null;
        H.$$('[data-st]', v).forEach(b => b.onclick = () => { st = b.dataset.st; H.$$('[data-st]', v).forEach(x => x.classList.toggle('on', x === b)); });
        H.$$('[data-ac]', v).forEach(b => b.onclick = () => { ac = b.dataset.ac; H.$$('[data-ac]', v).forEach(x => x.classList.toggle('on', x === b)); });
        const okb = H.$('#po-ok', v); if (okb) okb.onclick = () => { if (!st || !ac) return draw(['faute', 'Choisis un statut et une décision.']); const s2 = lire('h51-oversight', {}); s2[id] = { statut: st, action: ac, ok: st === bonS && ac === bonA }; ecrire('h51-oversight', s2); log(`Project Oversight : avis rendu sur ${n}`); if (s2[id].ok && decl === 'vert' && bonS === 'rouge') earn('detecteur-pasteque'); if (PROJETS.every(p => s2[p[0]]?.ok)) { earn('comite-de-controle'); K$.gagner('po-tous', 6); } draw(); };
        const re = H.$('#po-re', v); if (re) re.onclick = () => { const s2 = lire('h51-oversight', {}); delete s2[id]; ecrire('h51-oversight', s2); draw(); };
      };
      draw();
    },
  });

  H.dpx4 = { gains: K$.total };
})();
