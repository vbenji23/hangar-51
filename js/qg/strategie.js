// Stratégie et commandement : salle de stratégie, bunker de commandement (11-12).
(() => {
  const { lire, ecrire, bulle } = H.kit;
  const C = '#d1495b', tete = H.kit.tete('Stratégie et commandement', '🎖️', C), K$ = H.kit.caisse('h51-strat-gains');
  H.strat = { gains: K$.total };
  const log = t => H.journal?.log('strat', t), earn = b => H.journal?.earn(b);
  const INK = '#2b2340';
  const liens = v => H.$$('[data-go]', v).forEach(b => b.onclick = () => { location.hash = b.dataset.go; });

  /* ======================= 11. SALLE DE STRATÉGIE ======================= */
  const TACHES = [['A', 'Cartographier le réseau', 2, []], ['B', 'Inventorier les serveurs', 3, ['A']], ['C', 'Former les équipes', 2, []], ['D', 'Durcir les serveurs', 4, ['B']], ['E', 'Installer la sonde de détection', 2, ['A']], ['F', 'Exercice de crise', 1, ['C', 'D', 'E']], ['G', 'Bilan et rapport', 1, ['F']]];
  const calc = () => { const deb = {}, fin = {}; TACHES.forEach(([id, , d, pre]) => { deb[id] = Math.max(0, ...pre.map(p => fin[p])); fin[id] = deb[id] + d; }); const total = Math.max(...Object.values(fin)); const crit = new Set(); const marque = id => { crit.add(id); const t = TACHES.find(x => x[0] === id); t[3].filter(p => fin[p] === deb[id]).forEach(marque); }; TACHES.filter(t => fin[t[0]] === total).forEach(t => marque(t[0])); return { deb, fin, total, crit }; };
  H.view('salle-strategie', {
    title: 'Salle de stratégie', icon: 'salle-strategie', sub: 'Planifier une opération', zone: 'Stratégie',
    render(v) {
      const K = 'h51-strategie', P = calc();
      let sel = new Set();
      const draw = msg => {
        const s = lire(K, { ok: false }), J = 13, w = 34;
        v.innerHTML = tete('salle-strategie', '♟️ Salle de stratégie', 'Autour de la grande table, on planifie l\'opération « Bouclier » : renforcer la défense du campus. Certaines tâches doivent attendre que d\'autres soient finies. Le diagramme de Gantt place chaque tâche au plus tôt. À toi de trouver la durée totale de l\'opération et son chemin critique : les tâches qui, si elles prennent un seul jour de retard, retardent tout le reste.') + bulle(msg) +
          `<div class="card"><div class="st-gwrap"><svg viewBox="0 0 ${120 + J * w} ${30 + TACHES.length * 34}" class="st-gantt">${Array.from({ length: J + 1 }, (_, j) => `<line x1="${120 + j * w}" x2="${120 + j * w}" y1="18" y2="${30 + TACHES.length * 34}" stroke="#c9c3d6"/>${j < J ? `<text x="${120 + j * w + w / 2}" y="13" text-anchor="middle" font-size="10" font-family="Fredoka,sans-serif" fill="currentColor">J${j + 1}</text>` : ''}`).join('')}
              ${TACHES.map(([id, n, d], i) => `<g data-t="${id}" style="cursor:pointer"><text x="4" y="${44 + i * 34}" font-size="11" font-family="Fredoka,sans-serif" font-weight="600" fill="currentColor">${id}. ${n.length > 16 ? n.slice(0, 15) + '…' : n}</text><rect x="${120 + P.deb[id] * w + 2}" y="${28 + i * 34}" width="${d * w - 4}" height="24" rx="6" fill="${s.ok && P.crit.has(id) ? '#ff6b6b' : sel.has(id) ? '#ffcb3b' : '#8fb3ff'}" stroke="${INK}" stroke-width="2.5"/><text x="${120 + P.deb[id] * w + d * w / 2}" y="${44 + i * 34}" text-anchor="middle" font-size="11" font-family="Fredoka,sans-serif" fill="${INK}">${d} j</text></g>`).join('')}</svg></div>
            <table class="sc-tab"><tr><th>Tâche</th><th>Durée</th><th>Doit attendre</th></tr>${TACHES.map(([id, n, d, pre]) => `<tr><td><b>${id}</b>. ${n}</td><td>${d} j</td><td>${pre.join(', ') || '—'}</td></tr>`).join('')}</table></div>
          <div class="card"><h3>🎯 Le plan</h3>${s.ok ? `<p>✅ Durée totale : ${P.total} jours. Chemin critique : ${[...P.crit].sort().join(' → ')}. Les tâches C et E ont de la marge.</p>` : `<p>Clique sur le diagramme les tâches du chemin critique (sélectionnées : ${[...sel].sort().join(', ') || 'aucune'}).</p><div class="row" style="gap:6px;flex-wrap:wrap"><label>Durée totale : <input type="number" id="st-tot" min="1" max="20" style="width:80px"> jours</label><button class="btn primary" id="st-ok">Valider le plan</button><button class="btn" id="st-rz">↺ Désélectionner</button></div>`}</div>`;
        H.$$('[data-t]', v).forEach(g => g.onclick = () => { if (lire(K, { ok: false }).ok) return; const id = g.dataset.t; sel.has(id) ? sel.delete(id) : sel.add(id); draw(); });
        const rz = H.$('#st-rz', v); if (rz) rz.onclick = () => { sel = new Set(); draw(); };
        const ok = H.$('#st-ok', v); if (ok) ok.onclick = () => {
          const tot = +H.$('#st-tot', v).value;
          if (tot !== P.total) return draw(['faute', '✘ Ce n\'est pas la durée totale : regarde où finit la dernière tâche.']);
          const manque = [...P.crit].filter(x => !sel.has(x)), trop = [...sel].filter(x => !P.crit.has(x));
          if (trop.length) return draw(['faute', `✘ ${trop.join(', ')} ${trop.length > 1 ? 'ont' : 'a'} de la marge : un petit retard ne change pas la date de fin.`]);
          if (manque.length) return draw(['faute', `✘ Il manque ${manque.length} tâche(s) au chemin critique.`]);
          ecrire(K, { ok: true }); earn('stratege'); K$.gagner('strategie', 6); log(`Salle de stratégie : opération planifiée en ${P.total} jours`); draw(['ok', '✔ Plan validé. Les moyens supplémentaires iront en priorité sur le chemin critique.']);
        };
      };
      draw();
    },
  });

  /* ======================= 12. BUNKER DE COMMANDEMENT ======================= */
  const INJ = [
    ['08:02', '⚡ Coupure de courant générale sur le campus. Les serveurs sont sur batteries pour encore 10 minutes.', [['groupe', 'Démarrer le groupe électrogène et délester le non essentiel', 1], ['attendre', 'Attendre le retour du réseau électrique', 0], ['eteindre', 'Tout éteindre tout de suite', 0]], 'Le groupe électrogène prend le relais ; on coupe ce qui n\'est pas vital pour tenir plus longtemps.'],
    ['08:40', '🦠 Deux postes de la comptabilité affichent une demande de rançon. Les fichiers partagés commencent à être chiffrés.', [['isoler', 'Isoler ces postes et le partage du réseau', 1], ['redemarrer', 'Redémarrer les deux postes', 0], ['payer', 'Payer tout de suite pour gagner du temps', 0]], 'Confinement d\'abord : couper la propagation. Un redémarrage peut effacer des traces utiles.'],
    ['09:15', '📞 Un journaliste appelle trois personnes différentes du hangar pour avoir des détails.', [['porte', 'Une seule voix : tout passe par le porte-parole de la cellule', 1], ['chacun', 'Chacun répond ce qu\'il sait', 0], ['nier', 'Démentir : « il ne se passe rien »', 0]], 'En crise, une seule voix parle à l\'extérieur, avec des messages validés. Mentir se retourne toujours contre l\'organisation.'],
    ['10:30', '🏛️ Des données personnelles des employés ont peut-être été copiées.', [['autorites', 'Prévenir la CNIL sous 72 heures et porter plainte', 1], ['cacher', 'Ne rien dire tant que ce n\'est pas sûr', 0], ['effacer', 'Effacer les journaux pour limiter l\'affaire', 0]], 'Le RGPD impose de notifier la CNIL dans les 72 heures. Les journaux sont des preuves : on les garde.'],
    ['18:00', '😮‍💨 Les sauvegardes hors ligne sont saines : la restauration est en cours. L\'équipe travaille depuis 10 heures.', [['relève', 'Organiser une relève et planifier le retour d\'expérience', 1], ['continuer', 'Tout le monde continue jusqu\'au bout de la nuit', 0], ['fin', 'Déclarer la crise terminée et rentrer', 0]], 'Une équipe épuisée fait des erreurs. La crise se clôt par un retour d\'expérience, pas par un simple « c\'est fini ».']];
  H.view('bunker-commandement', {
    title: 'Bunker de commandement', icon: 'bunker-commandement', sub: 'Le centre de crise', zone: 'Stratégie',
    render(v) {
      const K = 'h51-bunker-cmd', D = { i: 0, score: 0, main: [], fin: false, record: 0 };
      const draw = msg => {
        const s = lire(K, D), cur = INJ[s.i];
        v.innerHTML = tete('bunker-commandement', '🪖 Bunker de commandement', 'Sous le campus, la cellule de crise s\'active. Tu la diriges. Les événements tombent les uns après les autres (on les appelle des « injects »), et chaque décision est notée dans la main courante : le registre horodaté de la crise. Le bunker lui-même et la salle de gestion de crise se visitent aussi séparément.') + bulle(msg) +
          `<div class="grid2"><div class="card bc-ecran"><div class="row" style="justify-content:space-between"><b class="mc-t">${cur ? cur[0] : 'FIN'}</b><span>Décisions justes : ${s.score} / ${INJ.length}</span></div>${cur ? `<p class="bc-inj">${cur[1]}</p><div class="bc-ch">${cur[2].map(([k, l]) => `<button class="btn" data-a="${k}">${l}</button>`).join('')}</div>` : `<p class="bc-inj">${s.score === INJ.length ? '🏅 Crise maîtrisée de bout en bout.' : 'Crise terminée. Relis la main courante, puis recommence pour un sans-faute.'}</p><button class="btn primary" id="bc-rz">↺ Nouvel exercice</button>`}</div>
            <div class="card"><h3>📒 Main courante</h3><ol class="bc-main">${s.main.map(([h, t, ok, ex]) => `<li class="${ok ? 'bon' : 'faux'}"><b>${h}</b> ${t}<br><small class="hint">${ok ? '✔' : '✘'} ${ex}</small></li>`).join('') || '<li class="hint">Rien pour l\'instant. Le café est chaud.</li>'}</ol><p class="hint">Meilleur score : ${s.record} / ${INJ.length}</p></div></div>
          <p><button class="btn" data-go="bunker">🛡️ Le bunker</button> <button class="btn" data-go="crise">🚨 Gestion de crise</button> <button class="btn" data-go="centrale-secours">⚡ Centrale de secours</button> <button class="btn" data-go="salle-strategie">♟️ Salle de stratégie</button></p>`;
        liens(v);
        H.$$('[data-a]', v).forEach(b => b.onclick = () => {
          const s2 = lire(K, D), inj = INJ[s2.i], ch = inj[2].find(x => x[0] === b.dataset.a), bon = !!ch[2];
          s2.main.push([inj[0], ch[1], bon, inj[3]]); s2.score += bon ? 1 : 0; s2.i++;
          if (s2.i >= INJ.length) { s2.record = Math.max(s2.record, s2.score); if (s2.score === INJ.length) { earn('chef-de-crise'); K$.gagner('bunker-cmd', 8); log('Bunker de commandement : crise maîtrisée sans faute'); } }
          ecrire(K, s2); draw(bon ? ['ok', '✔ Décision notée.'] : ['faute', '✘ Décision risquée, notée dans la main courante.']);
        });
        const rz = H.$('#bc-rz', v); if (rz) rz.onclick = () => { const s2 = lire(K, D); ecrire(K, { ...D, record: s2.record }); draw(); };
      };
      draw();
    },
  });
})();
