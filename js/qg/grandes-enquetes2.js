// Grandes enquêtes (2/2) : 33. Project Discovery, 34. Time Detective.
(() => {
  const { lire, ecrire, bulle } = H.kit;
  const C = '#b45309', tete = H.kit.tete('Grandes enquêtes', '🔦', C), K$ = H.kit.caisse('h51-genq2-gains');
  const log = t => H.journal?.log('enquete', t), earn = b => H.journal?.earn(b);
  const go = v => H.$$('[data-go]', v).forEach(b => b.onclick = () => { location.hash = b.dataset.go; });
  const melange = (n, cle) => { const r = H.kit.rng(cle), a = [...Array(n).keys()]; for (let k = n - 1; k > 0; k--) { const j = Math.floor(r() * (k + 1)); [a[k], a[j]] = [a[j], a[k]]; } return a; };

  /* ======================= 33. PROJECT DISCOVERY ======================= */
  // indices cachés dans d'autres salles : [salle, emoji, titre, texte]
  const INDICES = [
    ['bourse', '💹', 'Une ligne de budget étrange', 'Dans les comptes de la bourse : « HAL… : 2,4 millions, payés en crédits d\'énergie ». Le nom est coupé.'],
    ['annuaire', '📇', 'Un badge sans nom', 'Une fiche vide, juste un accès : « niveau −2, salle 7, accès 24 h / 24 ».'],
    ['hnn', '📺', 'Un reportage censuré', 'Le brouillon d\'un sujet jamais diffusé : « … le projet qui doit mettre le hangar à l\'abri des tempêtes solaires… »'],
    ['black-archives', '🗄️', 'Un tampon de déclassification', 'Sur une chemise vide : « Déclassification prévue le 21 juin 2031 ».'],
    ['special-assets', '🧰', 'Un bon de sortie', 'Quarante sacs de Faraday, destination : « …CYON ».'],
    ['matter-lab', '⚗️', 'Une commande d\'alliage', '« Blindage cuivre-nickel, 300 m², pour une cage de Faraday géante ».'],
  ];
  const QUESTIONS = [['nom', 'Quel est le nom du projet ?', null, 'HALCYON'], ['ou', 'Où se trouve-t-il ?', [['toit', 'Sur le toit du hangar'], ['sous-sol', 'Au niveau −2, salle 7'], ['spaceport', 'Au Spaceport 51']], 'sous-sol'], ['but', 'À quoi sert-il ?', [['espion', 'À espionner les voisins'], ['abri', 'À protéger les serveurs du hangar d\'une tempête solaire'], ['meteo', 'À prévoir la météo']], 'abri'], ['comment', 'Comment ?', [['faraday', 'Avec une immense cage de Faraday en cuivre-nickel'], ['laser', 'Avec des lasers'], ['eau', 'En noyant les serveurs dans l\'eau']], 'faraday']];
  const ind = () => lire('h51-discovery', {});
  // pose un indice discret dans la salle quand on la visite
  const poser = () => { const id = H.current, I = INDICES.find(x => x[0] === id); if (!I || ind()[id] || !lire('h51-discovery-on', null)) return; const v = document.getElementById('view'); if (!v || v.querySelector('.pd-indice')) return; if (getComputedStyle(v).position === 'static') v.style.position = 'relative'; const r = H.kit.rng('pd' + id), b = document.createElement('button'); b.className = 'pd-indice'; b.textContent = '✶'; b.title = 'Quelque chose brille…'; b.style.top = (80 + r() * 160) + 'px'; b.style.right = (12 + r() * 30) + '%'; b.onclick = () => { const s = ind(); s[id] = Date.now(); ecrire('h51-discovery', s); b.remove(); log(`Project Discovery : indice trouvé (${I[2]})`); K$.gagner('pd-' + id, 2); H.toast?.(`✶ <b>Indice trouvé</b> : ${I[1]} ${I[2]} · <a href="#project-discovery">voir</a>`); if (Object.keys(s).length >= INDICES.length) earn('tous-les-indices'); }; v.appendChild(b); };
  addEventListener('hashchange', () => setTimeout(poser, 1000)); setInterval(poser, 2500);
  H.view('project-discovery', {
    title: 'Project Discovery', icon: 'project-discovery', sub: 'Découvrir un projet caché grâce aux indices', zone: 'Grandes enquêtes',
    render(v) {
      const draw = msg => {
        const s = ind(), on = lire('h51-discovery-on', null), n = Object.keys(s).length, rep = lire('h51-discovery-rep', {}), fini = rep.fini;
        v.innerHTML = tete('project-discovery', '🧭 Project Discovery', 'Quelqu\'un cache un projet dans le hangar. Personne n\'en parle, aucune salle ne porte son nom… mais il laisse des traces. Six indices sont dissimulés dans six salles différentes : un petit signe ✶ qui brille quelque part sur la page. Trouve-les, puis reconstitue le projet.') + bulle(msg) +
          (!on ? `<div class="card pd-start"><p>Tu veux ouvrir l'enquête ? Les indices apparaîtront dans les salles à partir de maintenant.</p><button class="btn primary" id="pd-go">🧭 Ouvrir l'enquête</button></div>` :
          `<div class="pd-tableau">${INDICES.map(([salle, e, t, txt], k) => s[salle] ? `<div class="pd-carte ok" style="--r:${(k % 2 ? 1 : -1) * 2}deg"><span>${e}</span><b>${t}</b><p>${txt}</p><small>trouvé dans « ${H.views[salle]?.title || salle} »</small></div>` : `<div class="pd-carte" style="--r:${(k % 2 ? 1 : -1) * 2}deg"><span>✶</span><b>Indice ${k + 1}</b><p>${k < 2 || n >= 2 ? `Quelque part dans : <a href="#${salle}">${H.views[salle]?.title || salle}</a>` : 'Lieu inconnu… trouve d\'abord d\'autres indices.'}</p></div>`).join('')}</div><p class="dx-c">${n} / ${INDICES.length} indices</p>` +
          (n >= 5 ? `<div class="card"><h3>🧩 Reconstituer le projet</h3>${fini ? `<div class="pd-revele"><div class="ap-bande">SECRET · PROJET HALCYON</div><h2>🌊 Projet HALCYON</h2><p>Au niveau −2, salle 7, le hangar construit en secret une cage de Faraday géante en cuivre-nickel. Objectif : protéger ses serveurs d'une tempête solaire extrême, comme celle de 1859, qui pourrait griller les réseaux électriques de la planète. Le nom vient de l'alcyon, l'oiseau de la légende grecque qui calmait les tempêtes. Déclassification prévue le 21 juin 2031.</p></div>` : QUESTIONS.map(([k, q, opts]) => `<div class="cc-q"><b>${q}</b>${opts ? `<div class="seg" style="flex-wrap:wrap">${opts.map(([o, l]) => `<button data-q="${k}|${o}" class="${rep[k] === o ? 'on' : ''}">${l}</button>`).join('')}</div>` : `<input id="pd-nom" class="cc-in" style="width:220px" value="${H.esc(rep.nom || '')}" placeholder="Assemble les morceaux du nom">`}</div>`).join('') + '<button class="btn primary" id="pd-fin">🔓 Révéler le projet</button>'}</div>` : '') ) +
          `<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px"><button class="btn" data-go="advanced-projects">🗃️ Advanced Projects</button><button class="btn" data-go="osint-board">🔍 Enquête par recoupement</button></div>`;
        go(v); if (!H.views['osint-board']) H.$('[data-go="osint-board"]', v)?.remove();
        const g = H.$('#pd-go', v); if (g) g.onclick = () => { ecrire('h51-discovery-on', Date.now()); log('Project Discovery : enquête ouverte'); draw(['ok', 'Enquête ouverte. Commence par les deux premières salles indiquées.']); };
        H.$$('[data-q]', v).forEach(b => b.onclick = () => { const [k, o] = b.dataset.q.split('|'), r = lire('h51-discovery-rep', {}); r[k] = o; ecrire('h51-discovery-rep', r); draw(); });
        const f = H.$('#pd-fin', v); if (f) f.onclick = () => { const r = lire('h51-discovery-rep', {}); r.nom = (H.$('#pd-nom', v).value || '').trim().toUpperCase(); ecrire('h51-discovery-rep', r); const faux = QUESTIONS.filter(q => r[q[0]] !== q[3]); if (faux.length) return draw(['faute', `✖ ${faux.length} élément(s) ne collent pas avec les indices.${r.nom !== 'HALCYON' ? ' Le nom : le début est dans les comptes, la fin sur un bon de sortie.' : ''}`]); r.fini = true; ecrire('h51-discovery-rep', r); log('Project Discovery : projet HALCYON découvert'); earn('projet-decouvert'); K$.gagner('pd-fin', 8); draw(); };
      };
      draw();
    },
  });

  /* ======================= 34. TIME DETECTIVE ======================= */
  // [id, type, emoji, date affichée, texte, ordre réel (null = faux), indice de date, pourquoi faux]
  const DOCS = [
    ['banque', 'Lettre', '✉️', '12 mars 1985', 'Madame Aurèle Delmas, nous ne pouvons donner suite à votre demande de prêt pour « un laboratoire informatique dans un ancien hangar ». Cordialement, Banque du Val.', 1],
    ['carnet', 'Carnet', '📓', 'deux mois après le refus de la banque', '« Tant pis pour la banque. J\'ai trouvé un hangar d\'avions abandonné au bout de la piste. Sur le plan du cadastre, c\'est la parcelle n° 51. »', 2],
    ['acte', 'Acte de vente', '📜', '3 février 1986', 'Vente de la parcelle cadastrale n° 51 (ancien hangar aéronautique) à Mme Aurèle Delmas, pour la somme de 180 000 francs.', 3],
    ['article', 'Article de journal', '📰', '15 septembre 1986', '« Un hangar d\'avions devient laboratoire informatique. Sa fondatrice l\'appelle simplement “le 51”, comme la parcelle. »', 4],
    ['facture', 'Facture', '🧾', '2 octobre 1986', 'Livraison d\'un mini-ordinateur, avec ses bandes de sauvegarde. Nom donné par la cliente : « ATLAS-0 ».', 5],
    ['carte', 'Carte postale', '💌', 'le lendemain de la livraison d\'Atlas-0', '« Aurèle, ta machine a ronronné toute la nuit, je n\'ai pas dormi. Bravo quand même ! — Marc »', 6],
    ['note94', 'Note de service', '📋', '18 novembre 1994', '« Les bandes du projet Genesis ont disparu du coffre. Une enquête interne est ouverte. » (voir Cold Case 51)', 7],
    ['sms', 'SMS', '📱', '4 février 1986', '« Hangar acheté !! On fête ça ce soir 🎉 »', null, 'Le premier SMS a été envoyé en 1992, et les émojis n\'existaient pas. Ce document est un faux.'],
    ['email', 'E-mail', '📧', '1er janvier 1985', '« Bonne année ! Je t\'envoie en pièce jointe le plan du futur labo (plan_labo.pdf). »', null, 'Le format PDF date de 1993, et l\'e-mail n\'était pas utilisé par le grand public en 1985. Ce document est un faux.'],
  ];
  const VRAIS = DOCS.filter(d => d[5]).sort((a, b) => a[5] - b[5]);
  H.view('time-detective', {
    title: 'Time Detective', icon: 'time-detective', sub: 'Reconstituer une histoire avec des documents', zone: 'Grandes enquêtes',
    render(v) {
      const st = () => Object.assign({ faux: [], erreurs: 0, ordre: [], pourquoi: null, fini: false }, lire('h51-timedet', {}));
      const sv = s => ecrire('h51-timedet', s);
      const draw = msg => {
        const s = st(), etape = s.faux.length < 2 ? 0 : s.ordre.length < VRAIS.length ? 1 : 2;
        v.innerHTML = tete('time-detective', '🕰️ Time Detective', 'Une boîte à chaussures retrouvée au grenier du hangar : lettres, factures, articles, cartes postales. Elle raconte la naissance du hangar… mais quelqu\'un y a glissé deux faux. Repère-les grâce aux anachronismes, puis remets l\'histoire dans l\'ordre.') + bulle(msg) +
          `<div class="ia-etapes">${['🔍 Trouver les 2 faux', '🕒 Remettre dans l\'ordre', '❓ Pourquoi « 51 » ?'].map((t, k) => `<span class="${k < etape ? 'fait' : k === etape ? 'en' : ''}">${t}</span>`).join('')}</div>` +
          `<div class="td-table">${melange(DOCS.length, 'td').map(k => DOCS[k]).map(d => { const faux = s.faux.includes(d[0]), place = s.ordre.includes(d[0]); return `<button class="td-doc ${faux ? 'faux' : ''} ${place ? 'place' : ''}" data-d="${d[0]}" ${faux || place || etape === 2 ? 'disabled' : ''} style="--r:${(H.kit.hash(d[0]) % 7) - 3}deg"><small>${d[2]} ${d[1]} · ${d[3]}</small><p>${d[4]}</p>${faux ? `<em>FAUX</em>` : place ? `<em class="ok">${s.ordre.indexOf(d[0]) + 1}</em>` : ''}</button>`; }).join('')}</div>` +
          (s.faux.length ? `<div class="card"><h3>🚫 Faux démasqués</h3><ul>${s.faux.map(id => `<li>${DOCS.find(d => d[0] === id)[2]} ${DOCS.find(d => d[0] === id)[6]}</li>`).join('')}</ul></div>` : '') +
          (etape >= 1 ? `<div class="card"><h3>🕒 Frise reconstituée</h3><div class="td-frise">${s.ordre.map((id, i) => { const d = DOCS.find(x => x[0] === id); return `<div><b>${i + 1}</b><span>${d[2]}</span><small>${d[3]}</small></div>`; }).join('')}${etape === 1 ? '<div class="vide">?</div>' : ''}</div>${etape === 1 ? '<p class="hint">Clique les documents dans l\'ordre chronologique. Certaines dates sont relatives : « deux mois après… », « le lendemain de… ».</p>' : ''}</div>` : '') +
          (etape === 2 ? `<div class="card"><h3>❓ Pourquoi le hangar s'appelle-t-il « 51 » ?</h3>${s.fini ? `<p class="rp-bulle rpb-ok">✔ Parce qu'il est construit sur la parcelle n° 51 du cadastre. Aurèle l'appelait simplement « le 51 ». Pas de secret militaire, pas d'extraterrestres : juste un numéro sur un plan.</p>` : [['parcelle', 'Parce que c\'est la parcelle n° 51 du cadastre'], ['prix', 'Parce qu\'il a coûté 51 000 francs'], ['age', 'Parce qu\'Aurèle avait 51 ans'], ['zone', 'En hommage à la célèbre base militaire américaine']].map(([k, t]) => `<button class="btn sf-ch" data-w="${k}">${t}</button>`).join('')}</div>` : '') +
          `<p class="hint">Erreurs : ${s.erreurs}</p><div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px">${s.fini ? '<button class="btn" id="td-raz">↻ Rejouer</button>' : ''}<button class="btn" data-go="cold-case-51">🗃️ Cold Case 51</button><button class="btn" data-go="time-observatory">🔭 Time Observatory</button><button class="btn" data-go="time-capsule">⏳ Time Capsule</button></div>`;
        go(v);
        H.$$('[data-d]', v).forEach(b => b.onclick = () => { const s2 = st(), d = DOCS.find(x => x[0] === b.dataset.d);
          if (etape === 0) { if (!d[5]) { s2.faux.push(d[0]); sv(s2); draw(['ok', `✔ Faux démasqué ! ${d[6]}`]); } else { s2.erreurs++; sv(s2); draw(['faute', `✖ « ${d[1]} » du ${d[3]} est authentique. Cherche ce qui ne pouvait pas exister à cette date.`]); } }
          else if (etape === 1) { if (!d[5]) return; if (d[5] === s2.ordre.length + 1) { s2.ordre.push(d[0]); sv(s2); draw(); } else { s2.erreurs++; sv(s2); draw(['faute', '✖ Pas encore : quel document vient juste après ?']); } } });
        H.$$('[data-w]', v).forEach(b => b.onclick = () => { const s2 = st(); if (b.dataset.w === 'parcelle') { s2.fini = true; sv(s2); log(`Time Detective : histoire de la fondation reconstituée (${s2.erreurs} erreur(s))`); earn('detective-du-temps'); if (s2.erreurs === 0) { earn('historien-sans-faute'); K$.gagner('td-0', 5); } K$.gagner('td', 5); draw(); } else { s2.erreurs++; sv(s2); draw(['faute', '✖ Les documents disent autre chose. Relis le carnet et l\'acte de vente.']); } });
        const rz = H.$('#td-raz', v); if (rz) rz.onclick = () => { ecrire('h51-timedet', {}); draw(); };
      };
      draw();
    },
  });

  H.genq2 = { gains: K$.total };
})();
