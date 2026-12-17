// Le tableau électrique : gérer l'alimentation des zones (circuits, disjoncteurs, délestage)
// et les sources d'énergie (réseau, groupe électrogène avec carburant, onduleur).
// Toutes les 15 minutes, un pic de charge frappe un circuit ; en cas de panne au sous-sol, le réseau devient instable.
(() => {
  const KEY = 'h51-electricite';
  const VIDE = () => ({ off: {}, rearme: {}, source: 'reseau', groupe: { etape: 0, depuis: 0 }, carbu: 80, gains: 0 });
  const load = () => { try { const s = { ...VIDE(), ...JSON.parse(localStorage.getItem(KEY) || '{}') }; return s; } catch { return VIDE(); } };
  const save = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };
  const CALIBRE = 32;
  // [id, nom, [appareil, ampères, essentiel]]
  const CIRCUITS = [
    ['dc', '🗄️ Data center', [['Baies de serveurs', 14, 1], ['Climatisation', 9, 1], ['Éclairage', 2, 0]]],
    ['secu', '🛡️ Sécurité', [['Caméras (PoE)', 4, 1], ['Lecteurs de badge', 2, 1], ['PC Sécurité', 3, 1], ['Chauffage d\'appoint', 8, 0]]],
    ['labos', '🧬 Laboratoires', [['Postes d\'analyse', 8, 1], ['Écrans muraux', 5, 0], ['Machine à café', 4, 0], ['Imprimante laser', 5, 0]]],
    ['annexes', '☕ Annexes', [['Imprimante 3D', 6, 0], ['Distributeur', 3, 0], ['Borne d\'arcade', 4, 0], ['Four de la cafétéria', 9, 0]]],
    ['quai', '📦 Quai', [['Convoyeur', 10, 1], ['Recharge du chariot', 8, 0], ['Éclairage', 3, 1]]],
    ['hall', '🏭 Hall', [['Éclairage', 6, 1], ['Enseigne néon', 2, 0], ['Ascenseur', 12, 1], ['Guirlandes', 2, 0]]],
  ];
  const CAUSES = ['un radiateur électrique branché en douce', 'le démarrage d\'un compresseur', 'une bouilloire et un grille-pain en même temps', 'la recharge de trois trottinettes', 'un aspirateur industriel', 'un sèche-cheveux (on ne demande pas pourquoi)'];
  const slot = () => Math.floor(Date.now() / 900e3);
  function pic() { const s = slot(), x = (s * 2654435761) >>> 0; return { slot: s, circuit: CIRCUITS[x % CIRCUITS.length][0], amp: 8 + (x >>> 8) % 9, cause: CAUSES[(x >>> 4) % CAUSES.length] }; }
  const charge = (s, c, avecPic = true) => { const C = CIRCUITS.find(x => x[0] === c), p = pic(); return C[2].reduce((a, [n, A], i) => a + (s.off[c + i] ? 0 : A), 0) + (avecPic && p.circuit === c ? p.amp : 0); };
  const declenche = (s, c) => { const p = pic(); return p.circuit === c && !s.rearme[p.slot + c] && charge(s, c) > CALIBRE; };
  const reseauOk = () => !H.soussol?.active();
  const CAP = { reseau: 160, groupe: 110 };
  function carburant(s) { if (s.source !== 'groupe' || !s.groupe.depuis) return s.carbu; return Math.max(0, Math.round(s.carbu - (Date.now() - s.groupe.depuis) / 60e3)); }

  H.view('electricite', {
    title: 'Tableau électrique', icon: 'electricite', sub: 'Circuits, pannes et générateurs', zone: 'Sous-sol',
    render(v) {
      const draw = msg => {
        const s = load(), p = pic(), total = CIRCUITS.reduce((a, [c]) => a + (declenche(s, c) ? 0 : charge(s, c)), 0), rOk = reseauOk(), carb = carburant(s);
        const alim = s.source === 'reseau' ? (rOk ? 'reseau' : 'onduleur') : (carb > 0 && s.groupe.etape === 3 ? 'groupe' : 'onduleur');
        const cap = alim === 'onduleur' ? 60 : CAP[alim], surcharge = total > cap;
        v.innerHTML = `<div class="room-head"><div><div class="stencil" style="color:#bb6bd9">▼ Sous-sol · niveau -1</div><h1>Le tableau électrique</h1><p>Toute l'énergie du hangar passe par ici. Chaque zone a son circuit protégé par un disjoncteur de ${CALIBRE} A. Toutes les 15 minutes, un pic de charge frappe un circuit : s'il dépasse ${CALIBRE} A, ça disjoncte. Et si le réseau tombe, il faut démarrer le groupe électrogène.</p></div>${H.banner('electricite', '#bb6bd9')}</div>
          <div class="grid2"><div class="card el-sources"><h3>⚡ Sources d'énergie</h3>
            <div class="el-src ${alim === 'reseau' ? 'on' : ''} ${rOk ? '' : 'ko'}"><b>🔌 Réseau électrique</b><small>${rOk ? 'Tension normale · 160 A disponibles' : '⚠️ Réseau instable (panne au sous-sol) : bascule sur le groupe !'}</small><button class="btn" data-src="reseau" ${s.source === 'reseau' ? 'disabled' : ''}>Utiliser le réseau</button></div>
            <div class="el-src ${alim === 'groupe' ? 'on' : ''}"><b>🛢️ Groupe électrogène</b><small>110 A · carburant ${carb} %${s.source === 'groupe' && s.groupe.etape === 3 ? ' · en marche (1 % par minute)' : ''}</small>
              <div class="el-seq">${['1. Préchauffage', '2. Démarrage', '3. Bascule de source'].map((n, k) => `<button class="btn ${s.groupe.etape > k ? 'primary' : ''}" data-g="${k + 1}" ${s.groupe.etape === k ? '' : 'disabled'}>${s.groupe.etape > k ? '✔ ' : ''}${n}</button>`).join('')}</div>
              <div class="meter"><i style="width:${carb}%;background:${carb < 20 ? '#eb5757' : '#f2c230'}"></i></div><button class="btn" id="el-plein" ${carb >= 100 ? 'disabled' : ''}>⛽ Faire le plein</button>${s.groupe.etape ? ' <button class="btn" id="el-stop">Arrêter le groupe</button>' : ''}</div>
            <div class="el-src ${alim === 'onduleur' ? 'on ko' : ''}"><b>🔋 Onduleur</b><small>${alim === 'onduleur' ? '⚠️ Les serveurs tiennent sur batterie : quelques minutes seulement ! 60 A max.' : 'En veille, prêt à prendre le relais instantanément.'}${H.maintenance?.enPanne('onduleur') ? ' · 🔴 batteries défectueuses (voir maintenance)' : ''}</small></div></div>
          <div class="card"><h3>📊 Charge totale</h3><div class="el-total ${surcharge ? 'ko' : ''}"><b>${total} A</b> / ${cap} A</div><div class="meter"><i style="width:${Math.min(100, total / cap * 100)}%;background:${surcharge ? '#eb5757' : total / cap > .8 ? '#f2c230' : '#6fcf7f'}"></i></div>
            <p class="hint">${surcharge ? '⚠️ Surcharge de la source ! Délestage : éteins des appareils non essentiels.' : 'Tout va bien.'}</p>
            <div class="el-pic"><b>⏱️ Pic de charge en cours</b><br>Sur le circuit <b>${CIRCUITS.find(c => c[0] === p.circuit)[1]}</b> : +${p.amp} A, à cause d'${p.cause}. Prochain pic dans ${Math.ceil((900e3 - Date.now() % 900e3) / 60e3)} min.</div></div></div>
          ${msg ? `<div class="rp-bulle rpb-${msg[0]}">${msg[1]}</div>` : ''}
          <div class="el-tableau">${CIRCUITS.map(([c, n, apps]) => { const dj = declenche(s, c), ch = charge(s, c), pc = p.circuit === c && !s.rearme[p.slot + c];
            return `<div class="card el-c ${dj ? 'dj' : ''}"><div class="el-tete"><b>${n}</b><span class="el-dj ${dj ? 'bas' : ''}" title="Disjoncteur ${CALIBRE} A"><i></i></span></div><div class="el-a ${ch > CALIBRE ? 'ko' : ''}">${ch} A <small>/ ${CALIBRE} A${pc ? ` (dont pic +${p.amp} A)` : ''}</small></div>
              <ul class="el-apps">${apps.map(([a, A, ess], i) => `<li class="${s.off[c + i] ? 'eteint' : ''}"><label><input type="checkbox" data-app="${c + i}" ${s.off[c + i] ? '' : 'checked'} ${ess ? 'disabled title="Appareil essentiel"' : ''}> ${a}</label><small>${A} A${ess ? ' · essentiel' : ''}</small></li>`).join('')}</ul>
              ${dj ? `<p class="el-msg">💥 Disjoncté ! Le circuit est coupé. Éteins des appareils non essentiels pour passer sous ${CALIBRE} A, puis réarme.</p><button class="btn primary" data-rearme="${c}">🔁 Réarmer le disjoncteur</button>` : ''}</div>`; }).join('')}</div>`;
        H.$$('[data-src]', v).forEach(b => b.onclick = () => { const s2 = load(); s2.carbu = carburant(s2); s2.source = 'reseau'; s2.groupe = { etape: 0, depuis: 0 }; save(s2); draw(['ok', '🔌 Retour sur le réseau.']); });
        H.$$('[data-g]', v).forEach(b => b.onclick = () => { const s2 = load(), k = +b.dataset.g; if (s2.groupe.etape !== k - 1) return; if (k === 2 && s2.carbu <= 0) return draw(['faute', 'Réservoir vide : fais le plein d\'abord.']); s2.groupe.etape = k; if (k === 3) { s2.source = 'groupe'; s2.groupe.depuis = Date.now(); H.journal?.log('electricite', 'Groupe électrogène démarré et couplé'); H.journal?.earn('electricien'); if (!reseauOk()) { const k = JSON.stringify(H.soussol.active()), paye = s2.relaisPaye !== k; if (paye) { s2.relaisPaye = k; s2.gains += 10; } save(s2); draw(['ok', `🛢️ Le groupe a pris le relais pendant la panne du réseau !${paye ? ' +10 €' : ''}`]); return; } } save(s2); draw(); });
        H.$('#el-plein', v).onclick = () => { const s2 = load(); s2.carbu = 100; if (s2.groupe.depuis) s2.groupe.depuis = Date.now(); save(s2); draw(['ok', '⛽ Plein fait.']); };
        H.$('#el-stop', v)?.addEventListener('click', () => { const s2 = load(); s2.carbu = carburant(s2); s2.groupe = { etape: 0, depuis: 0 }; s2.source = 'reseau'; save(s2); draw(); });
        H.$$('[data-app]', v).forEach(c => c.onchange = () => { const s2 = load(); if (c.checked) delete s2.off[c.dataset.app]; else s2.off[c.dataset.app] = 1; save(s2); const y = scrollY; draw(); scrollTo(0, y); });
        H.$$('[data-rearme]', v).forEach(b => b.onclick = () => {
          const s2 = load(), c = b.dataset.rearme, p2 = pic();
          if (charge(s2, c) > CALIBRE) return draw(['faute', `✘ Le disjoncteur saute aussitôt : le circuit tire encore ${charge(s2, c)} A. Éteins d'autres appareils non essentiels.`]);
          s2.rearme[p2.slot + c] = 1; s2.gains += 5; save(s2); H.journal?.log('electricite', `Disjoncteur réarmé (${CIRCUITS.find(x => x[0] === c)[1]})`); H.journal?.earn('disjoncteur'); H.ambiance?.sound?.chime?.(); draw(['ok', '✔ Circuit réarmé et stable. +5 €. Le délestage a marché : on coupe le confort, jamais l\'essentiel.']);
        });
      };
      draw();
    },
  });
  H.electricite = { gains: () => load().gains, disjonctes: () => { const s = load(); return CIRCUITS.filter(([c]) => declenche(s, c)).map(c => c[1]); } };
})();
