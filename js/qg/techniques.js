// Bâtiments techniques : sous-station électrique, traitement des eaux, ventilation, centrale de secours,
// centre de récupération des composants, tunnel technique, centre anti-incendie, machinerie des ascenseurs.
(() => {
  const lire = (k, d) => { try { const x = JSON.parse(localStorage.getItem(k) || 'null'); return x == null ? structuredClone(d) : { ...structuredClone(d), ...x }; } catch { return structuredClone(d); } };
  const ecrire = (k, s) => { try { localStorage.setItem(k, JSON.stringify(s)); } catch {} };
  const esc = s => H.esc(String(s ?? ''));
  const C = '#e8a33d';
  const tete = (id, t, p) => `<div class="room-head"><div><div class="stencil" style="color:${C}">🏭 Bâtiments techniques</div><h1>${t}</h1><p>${p}</p></div>${H.banner(id, C)}</div>`;
  const bulle = m => m ? `<div class="rp-bulle rpb-${m[0]}">${m[1]}</div>` : '';
  const jour = (d = Date.now()) => new Date(d).toISOString().slice(0, 10);
  const hash = s => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const KG = 'h51-techniques-gains';
  const gagner = (cle, n) => { const g = lire(KG, {}); if (g[cle]) return false; g[cle] = n; ecrire(KG, g); H.toast?.(`💶 +${n} € à la boutique`); return true; };
  H.techniques = { gains: () => Object.values(lire(KG, {})).reduce((a, x) => a + x, 0) };
  const log = t => H.journal?.log('technique', t), earn = b => H.journal?.earn(b);
  const ordre = (v, K, ETAPES, fini) => {
    // exercice « remettre dans l'ordre » réutilisable
    const s = lire(K, { fait: [] }), reste = ETAPES.map((_, i) => i).filter(i => !s.fait.includes(i)).sort((a, b) => hash(K + a) - hash(K + b));
    return { html: `<ol class="sc-ordre">${s.fait.map(i => `<li>✔ ${ETAPES[i]}</li>`).join('')}</ol>${reste.length ? `<div class="ins-ch">${reste.map(i => `<button class="btn" data-or="${i}">${ETAPES[i]}</button>`).join('')}</div>` : ''}<button class="btn" data-or-rz>↺ Recommencer</button>`,
      lier: redraw => { H.$$('[data-or]', v).forEach(b => b.onclick = () => { const s2 = lire(K, { fait: [] }), i = +b.dataset.or; if (i !== s2.fait.length) return redraw(['faute', '✘ Pas dans cet ordre : qu\'est-ce qui doit venir avant ?']); s2.fait.push(i); ecrire(K, s2); if (s2.fait.length === ETAPES.length) { fini(); return redraw(['ok', '✔ Procédure complète et dans le bon ordre.']); } redraw(); }); const rz = H.$('[data-or-rz]', v); if (rz) rz.onclick = () => { ecrire(K, { fait: [] }); redraw(); }; } };
  };

  /* ======================= 1. SOUS-STATION ÉLECTRIQUE ======================= */
  const DEPARTS = [['Serveurs', 210], ['Climatisation', 160], ['Éclairage', 35], ['Prises et bureaux', 60], ['Ascenseurs', 40], ['Ventilation', 45]];
  H.view('sous-station', {
    title: 'Sous-station électrique', icon: 'sous-station', sub: 'Distribution de l\'énergie', zone: 'Bâtiments techniques',
    render(v) {
      const K = 'h51-sousstation';
      const draw = msg => {
        const s = lire(K, { ligne: 'A', defaut: null, t1: true, t2: true, departs: {} }), h = new Date().getHours(), f = .55 + .45 * Math.max(0, Math.sin((h - 6) / 24 * Math.PI * 2 * .9)) ;
        const charges = DEPARTS.map(([n, p]) => [n, s.departs[n] === false ? 0 : Math.round(p * (n === 'Serveurs' ? .9 + .1 * f : f))]), total = charges.reduce((a, x) => a + x[1], 0);
        const nT = (s.t1 ? 1 : 0) + (s.t2 ? 1 : 0), parT = nT ? total / nT : 0, pct = Math.round(parT / 400 * 100), alimente = !s.defaut || s.defaut !== s.ligne;
        const col = x => x > 100 ? '#eb5757' : x > 80 ? '#f2994a' : '#6fcf7f';
        const svg = `<svg viewBox="0 0 760 300" class="ins-svg"><rect width="760" height="300" fill="#0d1218"/>
          ${['A', 'B'].map((l, i) => `<g><line x1="${120 + i * 260}" y1="20" x2="${120 + i * 260}" y2="80" stroke="${s.defaut === l ? '#eb5757' : '#f2c230'}" stroke-width="4" stroke-dasharray="${s.defaut === l ? '6 5' : '0'}"/><text x="${130 + i * 260}" y="38" fill="#f2c230" font-size="12">Arrivée 20 kV ${l}${s.defaut === l ? ' ⚠ défaut' : ''}</text><rect x="${108 + i * 260}" y="72" width="24" height="16" fill="${s.ligne === l ? '#6fcf7f' : '#3a4552'}" rx="3"/><text x="${140 + i * 260}" y="85" fill="#9aa5b1" font-size="10">${s.ligne === l ? 'fermé' : 'ouvert'}</text></g>`).join('')}
          <line x1="60" y1="100" x2="700" y2="100" stroke="${alimente ? '#f2c230' : '#55606b'}" stroke-width="6"/><text x="604" y="94" fill="#9aa5b1" font-size="10">jeu de barres 20 kV</text>
          ${['T1', 'T2'].map((t, i) => { const on = s[t.toLowerCase()]; return `<g transform="translate(${200 + i * 300},100)"><line y1="0" y2="40" stroke="${on && alimente ? '#f2c230' : '#55606b'}" stroke-width="4"/><circle cy="58" r="16" fill="none" stroke="${on ? col(pct) : '#55606b'}" stroke-width="3"/><circle cy="78" r="16" fill="none" stroke="${on ? col(pct) : '#55606b'}" stroke-width="3"/><text x="24" y="70" fill="#e6edf3" font-size="12">${t} · 20 kV / 400 V · ${on ? (alimente ? pct + ' %' : 'hors tension') : 'consigné'}</text><line y1="94" y2="130" stroke="${on && alimente ? '#6fcf7f' : '#55606b'}" stroke-width="4"/></g>`; }).join('')}
          <line x1="60" y1="230" x2="700" y2="230" stroke="${alimente && nT ? '#6fcf7f' : '#55606b'}" stroke-width="6"/><text x="64" y="222" fill="#9aa5b1" font-size="10">TGBT 400 V</text>
          ${charges.map(([n, kw], i) => `<g transform="translate(${90 + i * 110},230)"><line y2="34" stroke="${kw && alimente && nT ? '#6fcf7f' : '#55606b'}" stroke-width="3"/><text y="50" text-anchor="middle" fill="#e6edf3" font-size="10">${n}</text><text y="64" text-anchor="middle" fill="#9aa5b1" font-size="10">${kw} kW</text></g>`).join('')}</svg>`;
        const consig = ordre(v, 'h51-consignation', ['Séparer : ouvrir l\'organe de coupure', 'Condamner : cadenas et pancarte « ne pas manœuvrer »', 'Identifier l\'ouvrage sur lequel on va travailler', 'Vérifier l\'absence de tension (VAT)', 'Mettre à la terre et en court-circuit'], () => { gagner('consignation', 15); log('Sous-station : consignation réussie'); earn('consignateur'); });
        v.innerHTML = tete('sous-station', '⚡ Sous-station électrique', 'Le poste de livraison du hangar : deux arrivées 20 kV, deux transformateurs 20 kV / 400 V, puis le tableau général basse tension (TGBT) qui distribue l\'énergie aux départs. En cas de défaut sur une arrivée, il faut basculer sur l\'autre ; pour intervenir sur un transformateur, il faut le consigner.') + bulle(msg) +
          `<div class="stats"><div class="stat"><b>${total} kW</b><span>appel de puissance</span></div><div class="stat"><b style="color:${col(pct)}">${pct} %</b><span>charge par transformateur (${nT} en service)</span></div><div class="stat"><b style="color:${alimente ? '#6fcf7f' : '#eb5757'}">${alimente ? 'Normal' : 'Sur onduleurs'}</b><span>alimentation du hangar</span></div></div>
          <div class="card">${svg}</div>
          <div class="grid2"><div class="card"><h3>🎛️ Manœuvres</h3><div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn ${s.ligne === 'A' ? 'primary' : ''}" data-l="A">Alimenter par A</button><button class="btn ${s.ligne === 'B' ? 'primary' : ''}" data-l="B">Alimenter par B</button>${['t1', 't2'].map(t => `<button class="btn" data-t="${t}">${s[t] ? '🔒 Consigner' : '🔓 Remettre en service'} ${t.toUpperCase()}</button>`).join('')}</div>
              <h4>Départs</h4><div class="row" style="gap:5px;flex-wrap:wrap">${DEPARTS.map(([n]) => `<button class="btn ${s.departs[n] === false ? '' : 'primary'}" data-d="${n}">${s.departs[n] === false ? '⏻' : '⚡'} ${n}</button>`).join('')}</div>
              <p class="hint">Un seul transformateur ne tient pas toute la charge en journée : délester des départs non vitaux (éclairage, prises) avant d'en consigner un.</p>
              ${s.defaut ? '' : '<button class="btn" id="ss-def">⚠ Simuler un défaut sur l\'arrivée en service</button>'}</div>
            <div class="card"><h3>🔒 Exercice : consigner un transformateur</h3><p class="hint">Remets les cinq étapes de la consignation électrique dans l'ordre.</p>${consig.html}</div></div>`;
        consig.lier(draw);
        H.$$('[data-l]', v).forEach(b => b.onclick = () => { const s2 = lire(K, {}); s2.ligne = b.dataset.l; const repare = s2.defaut && s2.defaut !== s2.ligne; ecrire(K, s2); log(`Sous-station : bascule sur l'arrivée ${b.dataset.l}`); if (repare) { gagner('bascule-' + jour(), 10); earn('bascule'); } draw(repare ? ['ok', `✔ Bascule sur ${b.dataset.l} : le hangar est de nouveau alimenté.`] : null); });
        H.$$('[data-t]', v).forEach(b => b.onclick = () => { const s2 = lire(K, { t1: true, t2: true, departs: {} }), t = b.dataset.t; if (s2[t] && !s2[t === 't1' ? 't2' : 't1']) return draw(['faute', '✘ L\'autre transformateur est déjà consigné : tout le hangar serait coupé.']); s2[t] = !s2[t]; ecrire(K, s2); log(`Sous-station : ${t.toUpperCase()} ${s2[t] ? 'remis en service' : 'consigné'}`); draw(); });
        H.$$('[data-d]', v).forEach(b => b.onclick = () => { const s2 = lire(K, { departs: {} }); s2.departs[b.dataset.d] = s2.departs[b.dataset.d] === false; ecrire(K, s2); draw(); });
        const df = H.$('#ss-def', v); if (df) df.onclick = () => { const s2 = lire(K, { ligne: 'A' }); s2.defaut = s2.ligne; ecrire(K, s2); log(`Sous-station : défaut sur l'arrivée ${s2.ligne}`); H.interphone?.annoncer?.('Défaut sur l\'arrivée électrique. Le hangar passe sur onduleurs.'); draw(['faute', `⚠ Défaut sur l'arrivée ${s2.ligne} : le hangar tient sur les onduleurs. Bascule sur l'autre arrivée !`]); };
      };
      draw();
    },
  });

  /* ======================= 2. STATION DE TRAITEMENT DES EAUX ======================= */
  const PARAMS = [['ph', 'pH', 7.6, 7.0, 8.0, .04, ''], ['cond', 'Conductivité', 900, 0, 1500, 35, 'µS/cm'], ['biocide', 'Biocide', 1.0, .5, 1.5, -.06, 'mg/L'], ['turb', 'Turbidité', 1.5, 0, 5, .25, 'NTU'], ['temp', 'Température de la boucle', 27, 0, 32, .15, '°C']];
  H.view('traitement-eaux', {
    title: 'Station de traitement des eaux', icon: 'traitement-eaux', sub: 'Gestion des ressources', zone: 'Bâtiments techniques',
    render(v) {
      const K = 'h51-eaux';
      const etat = () => { const s = lire(K, { val: {}, t: Date.now(), distant: true, pluie: 0 }), h = (Date.now() - s.t) / 3600e3; PARAMS.forEach(([id, , def, , , d]) => { s.val[id] = (s.val[id] ?? def) + d * Math.min(h, 72); }); s.val.ph = Math.min(9.5, s.val.ph); s.val.biocide = Math.max(0, s.val.biocide); s.val.temp = Math.min(40, s.val.temp); s.t = Date.now(); s.pluie = (s.pluie || 0) + Math.round(h * 120); ecrire(K, s); return s; };
      const draw = msg => {
        const s = etat(), hors = PARAMS.filter(([id, , , mn, mx]) => s.val[id] < mn || s.val[id] > mx);
        v.innerHTML = tete('traitement-eaux', '💧 Station de traitement des eaux', 'L\'eau de la boucle de refroidissement doit rester propre et équilibrée : sinon le tartre, la corrosion et les bactéries (dont les légionelles, qui aiment l\'eau tiède) s\'installent. Les valeurs dérivent avec le temps ; à toi de doser, purger et laver le filtre. Les plages cibles sont simplifiées pour le jeu.') + bulle(msg) +
          `<div class="stats"><div class="stat"><b style="color:${hors.length ? '#eb5757' : '#6fcf7f'}">${hors.length ? hors.length + ' alarme(s)' : 'Tout est dans la plage'}</b><span>état de l'eau</span></div><div class="stat"><b>${(s.pluie / 1000).toFixed(1)} m³</b><span>eau de pluie récupérée</span></div></div>
          <div class="te-grille">${PARAMS.map(([id, nom, , mn, mx, , u]) => { const x = s.val[id], ok = x >= mn && x <= mx, pos = Math.max(0, Math.min(100, (x - mn) / ((mx - mn) || 1) * 70 + 15)); return `<div class="card te ${ok ? '' : 'alarme'}"><small>${nom}</small><b>${id === 'cond' ? Math.round(x) : x.toFixed(id === 'ph' ? 2 : 1)} ${u}</b><div class="te-jauge"><span style="left:15%;width:70%"></span><i style="left:${pos}%"></i></div><small class="hint" style="margin:0">cible ${mn}–${mx} ${u}</small></div>`; }).join('')}</div>
          <div class="grid2"><div class="card"><h3>🧪 Actions</h3><div class="ins-ch"><button class="btn" data-a="acide">⬇ Injecter de l'acide (baisse le pH)</button><button class="btn" data-a="purge">🚿 Purger une partie de la boucle (baisse la conductivité)</button><button class="btn" data-a="biocide">🧴 Doser le biocide</button><button class="btn" data-a="filtre">🧽 Laver le filtre à sable (turbidité)</button><button class="btn" data-a="tour">🌬️ Forcer la tour de refroidissement (température)</button></div><button class="btn primary" id="te-ronde" style="margin-top:8px">📋 Valider la ronde du jour</button></div>
            <div class="card"><h3>🔐 Cybersécurité de l'automate de dosage</h3><p>L'automate qui dose les produits est accessible à distance par le prestataire, avec un mot de passe partagé.</p><p>Accès distant : <b style="color:${s.distant ? '#eb5757' : '#6fcf7f'}">${s.distant ? 'ouvert en permanence' : 'fermé, ouvert à la demande via le bastion'}</b></p>${s.distant ? '<button class="btn" id="te-dist">🔒 Fermer l\'accès distant permanent</button>' : ''}<p class="hint">Un automate de dosage piraté peut surdoser un produit chimique : ces systèmes se protègent comme des systèmes industriels (segmentation, accès à la demande, journalisation).</p></div></div>`;
        H.$$('[data-a]', v).forEach(b => b.onclick = () => { const s2 = etat(), a = b.dataset.a; if (a === 'acide') s2.val.ph -= .5; if (a === 'purge') { s2.val.cond = Math.max(300, s2.val.cond - 500); s2.val.biocide -= .2; s2.val.temp -= 1; } if (a === 'biocide') s2.val.biocide += .5; if (a === 'filtre') s2.val.turb = .8; if (a === 'tour') s2.val.temp -= 3; ecrire(K, s2); draw(); });
        H.$('#te-ronde', v).onclick = () => { const s2 = etat(), h2 = PARAMS.filter(([id, , , mn, mx]) => s2.val[id] < mn || s2.val[id] > mx); if (h2.length) return draw(['faute', `✘ Encore hors plage : ${h2.map(p => p[1]).join(', ')}.`]); const neuf = gagner('eaux-' + jour(), 10); log('Traitement des eaux : ronde validée, tout est dans la plage'); earn('maitre-des-eaux'); draw(['ok', `✔ Ronde validée.${neuf ? '' : ' (déjà récompensée aujourd\'hui)'}`]); };
        const di = H.$('#te-dist', v); if (di) di.onclick = () => { const s2 = etat(); s2.distant = false; ecrire(K, s2); log('Traitement des eaux : accès distant de l\'automate fermé'); gagner('eaux-distant', 15); earn('automate-protege'); draw(['ok', '✔ L\'accès distant passe désormais par le bastion, à la demande.']); };
      };
      draw();
    },
  });

  /* ======================= 3. CENTRE DE VENTILATION ======================= */
  const ZONES_V = [['datacenter', '🖥️ Salle des serveurs', 2], ['soc', '🛡️ Open space SOC', 8], ['cafeteria', '☕ Cafétéria', 10], ['atelier', '🛠️ Atelier', 4], ['soussol', '🏚️ Sous-sol', 2], ['hall', '🏛️ Hall', 6]];
  H.view('ventilation', {
    title: 'Centre de ventilation', icon: 'ventilation', sub: 'Contrôle de l\'air', zone: 'Bâtiments techniques',
    render(v) {
      const K = 'h51-ventilation';
      const draw = msg => {
        const s = lire(K, { debit: {}, filtre: {}, desenf: 0 }), now = Date.now(), h = new Date().getHours();
        const Z = ZONES_V.map(([id, nom, cap]) => { const occ = Math.round(cap * (h >= 8 && h < 19 ? .7 : .15)) + (H.employes?.ici?.(id) || []).length, d = s.debit[id] ?? 60, f = s.filtre[id] || now - 50 * 864e5, enc = Math.min(100, Math.round((now - f) / (90 * 864e5) * 100)), eff = d * (1 - enc / 200), co2 = Math.round(420 + occ * 900 / (eff + 15)); return { id, nom, occ, d, enc, co2 }; });
        const conso = Z.reduce((a, z) => a + Math.round(z.d * z.d / 400), 0), q = c => c < 800 ? ['bon', '#6fcf7f'] : c < 1000 ? ['moyen', '#f2c94c'] : ['mauvais', '#eb5757'];
        v.innerHTML = tete('ventilation', '🌬️ Centre de ventilation', 'Les centrales de traitement d\'air renouvellent l\'air de chaque zone. Plus il y a de monde, plus le CO₂ monte ; plus les filtres sont encrassés, moins l\'air circule. Repère courant : sous 800 ppm c\'est bien, au-delà de 1 000 ppm il faut aérer davantage. Mais chaque point de débit coûte de l\'énergie.') + bulle(msg) +
          `<div class="stats"><div class="stat"><b>${conso} kW</b><span>consommation des ventilateurs</span></div><div class="stat"><b style="color:${Z.some(z => z.co2 >= 1000) ? '#eb5757' : '#6fcf7f'}">${Z.filter(z => z.co2 >= 1000).length}</b><span>zone(s) au-dessus de 1 000 ppm</span></div><div class="stat"><b>${s.desenf ? new Date(s.desenf).toLocaleDateString('fr-FR') : 'jamais'}</b><span>dernier essai de désenfumage</span></div></div>
          <div class="vt-grille">${Z.map(z => { const [n, c] = q(z.co2); return `<div class="card vt" style="--c:${c}"><h4>${z.nom}</h4><b>${z.co2} ppm</b><small>air ${n} · ${z.occ} personne(s)</small><label class="pro-f"><span>Débit : ${z.d} %</span><input type="range" min="20" max="100" step="10" value="${z.d}" data-z="${z.id}"></label><small>Filtre encrassé à ${z.enc} %</small>${z.enc >= 60 ? `<button class="btn" data-f="${z.id}">🔄 Changer le filtre</button>` : ''}</div>`; }).join('')}</div>
          <div class="card"><h3>🔥 Désenfumage</h3><p>En cas d'incendie, la ventilation passe en mode désenfumage : extraction maximale dans la zone sinistrée, soufflage coupé ailleurs pour ne pas propager la fumée. Le système s'essaie régulièrement.</p><button class="btn" id="vt-des">▶ Lancer un essai de désenfumage</button> <a href="#anti-incendie">Centre anti-incendie →</a></div>`;
        H.$$('[data-z]', v).forEach(i => i.onchange = () => { const s2 = lire(K, { debit: {} }); s2.debit[i.dataset.z] = +i.value; ecrire(K, s2); draw(); const ok = H.$$('.vt b', v).every(b => parseInt(b.textContent) < 1000); if (ok) { gagner('ventilation-' + jour(), 10); earn('air-pur'); } });
        H.$$('[data-f]', v).forEach(b => b.onclick = () => { const ok = H.entrepot?.consommer?.('clim'); if (H.entrepot && ok === false) return draw(['faute', '✘ Plus de filtres en stock : commande-les à l\'entrepôt.']); const s2 = lire(K, { filtre: {} }); s2.filtre[b.dataset.f] = Date.now(); ecrire(K, s2); log(`Ventilation : filtre changé (${ZONES_V.find(z => z[0] === b.dataset.f)[1]})`); draw(['ok', '✔ Filtre neuf installé.']); });
        H.$('#vt-des', v).onclick = () => { const s2 = lire(K, {}); s2.desenf = Date.now(); ecrire(K, s2); log('Ventilation : essai de désenfumage réussi'); gagner('desenfumage', 10); draw(['ok', '✔ Essai réussi : volets de désenfumage ouverts, extraction à 100 %, soufflage coupé.']); };
      };
      draw();
    },
  });

  /* ======================= 4. CENTRALE DE SECOURS ======================= */
  const ESSAI = ['Prévenir l\'équipe et le SOC de l\'essai', 'Simuler la perte du réseau (ouvrir l\'arrivée)', 'Vérifier le démarrage du groupe en moins de 10 secondes', 'Vérifier la bascule de l\'inverseur de sources', 'Laisser tourner en charge pendant 30 minutes', 'Revenir sur le réseau et laisser le groupe refroidir', 'Consigner l\'essai dans le registre'];
  H.view('centrale-secours', {
    title: 'Centrale de secours', icon: 'centrale-secours', sub: 'Alimentation en cas de panne', zone: 'Bâtiments techniques',
    render(v) {
      const K = 'h51-centrale-secours';
      const draw = msg => {
        const s = lire(K, { fioul: 8200, essai: 0, batt: 92 }), conso = 140, auto = s.fioul / conso, onduleur = H.maintenance?.enPanne?.('onduleur'), jours = s.essai ? Math.floor((Date.now() - s.essai) / 864e5) : null;
        const essai = ordre(v, 'h51-essai-groupe', ESSAI, () => { const s2 = lire(K, { fioul: 8200 }); s2.essai = Date.now(); s2.fioul -= 70; ecrire(K, s2); gagner('essai-' + jour(), 15); log('Centrale de secours : essai mensuel du groupe en charge réussi'); earn('essai-groupe'); });
        v.innerHTML = tete('centrale-secours', '🔋 Centrale de secours', 'La chaîne qui garde le hangar allumé quand le réseau tombe : les onduleurs tiennent les premières minutes, l\'inverseur bascule, les groupes électrogènes démarrent et prennent la charge, alimentés par la cuve de fioul. Un secours qui n\'est jamais essayé n\'est pas un secours : l\'essai en charge se fait chaque mois.') + bulle(msg) +
          `<div class="cs-chaine"><div class="${onduleur ? 'ko' : ''}"><span>🔋</span><b>Onduleurs</b><small>${onduleur ? 'batteries défaillantes !' : `batteries ${s.batt} % · environ 12 min`}</small></div><i>→</i><div><span>🔀</span><b>Inverseur</b><small>bascule automatique</small></div><i>→</i><div class="${jours == null || jours > 31 ? 'warn' : ''}"><span>⚙️</span><b>Groupes G1 et G2</b><small>${jours == null ? 'jamais essayés' : `essai il y a ${jours} j`}</small></div><i>→</i><div class="${auto < 24 ? 'warn' : ''}"><span>🛢️</span><b>Cuve de fioul</b><small>${s.fioul.toLocaleString('fr-FR')} L · ${Math.round(auto)} h d'autonomie</small></div></div>
          <div class="grid2"><div class="card"><h3>🧪 Essai mensuel en charge</h3><p class="hint">Remets les étapes dans l'ordre.</p>${essai.html}</div>
            <div class="card"><h3>🛢️ Cuve</h3><div class="meter" style="height:14px"><i style="width:${s.fioul / 100}%;background:${auto < 24 ? '#f2994a' : '#6fcf7f'}"></i></div><p>${s.fioul.toLocaleString('fr-FR')} L sur 10 000 L · consommation en charge : ${conso} L/h</p><button class="btn" id="cs-plein">🚚 Commander un plein</button>
              <h3>🔗 Voir aussi</h3><p><a href="#groupe">Groupe électrogène du sous-sol</a> · <a href="#electricite">Tableau électrique</a> · <a href="#sous-station">Sous-station</a> · <a href="#maintenance">Maintenance de l'onduleur</a></p></div></div>`;
        essai.lier(draw);
        H.$('#cs-plein', v).onclick = () => { const s2 = lire(K, { fioul: 8200 }); s2.fioul = 10000; ecrire(K, s2); log('Centrale de secours : plein de fioul livré'); draw(['ok', '✔ Cuve pleine : environ 71 heures d\'autonomie en charge.']); };
      };
      draw();
    },
  });

  /* ======================= 5. CENTRE DE RÉCUPÉRATION DES COMPOSANTS ======================= */
  const APPAREILS = [
    ['pc', '🖥️ PC de bureau', [['Débrancher et appuyer sur le bouton marche pour vider les condensateurs', 1], ['Porter un bracelet antistatique', 1], ['Le disque dur : effacement sécurisé (méthode reconnue, comme NIST SP 800-88) ou destruction', 1], ['Le disque dur : un simple formatage rapide suffit', 0]], { puce: 2, cable: 2, vis: 4 }, 'ssd'],
    ['serveur', '🗄️ Serveur 1U', [['Vérifier que le serveur est retiré de l\'inventaire et du réseau', 1], ['Effacer ou détruire les disques et tracer leur numéro de série', 1], ['Récupérer les barrettes de mémoire et les alimentations', 1], ['Garder les disques tels quels pour gagner du temps', 0]], { puce: 3, cable: 3, aimant: 1, vis: 6 }, 'pate'],
    ['telephone', '📱 Téléphone d\'entreprise', [['Réinitialiser l\'appareil et le retirer de la gestion de flotte', 1], ['Retirer la carte SIM et la carte mémoire', 1], ['Confier la batterie lithium à une filière spécialisée (risque d\'incendie)', 1], ['Percer la batterie pour la vider', 0]], { puce: 1, cellule: 1, antenne: 1 }, null],
    ['routeur', '📡 Vieux routeur', [['Effacer la configuration (elle contient des mots de passe et des clés)', 1], ['Noter le modèle pour vérifier qu\'il n\'est plus utilisé ailleurs', 1], ['Récupérer les antennes et l\'alimentation', 1], ['Le revendre avec sa configuration', 0]], { antenne: 2, cable: 2, puce: 1 }, null],
    ['onduleur', '🔋 Vieil onduleur', [['Le débrancher et le laisser se décharger', 1], ['Retirer les batteries au plomb pour la filière de recyclage dédiée', 1], ['Récupérer le cuivre du transformateur', 1], ['Jeter les batteries avec les déchets ordinaires', 0]], { aimant: 2, cable: 3, vis: 3 }, null],
  ];
  H.view('recup-composants', {
    title: 'Centre de recyclage et de récupération', icon: 'recup-composants', sub: 'Récupération des composants', zone: 'Bâtiments techniques',
    render(v) {
      const K = 'h51-recup';
      let cours = null;
      const draw = msg => {
        const s = lire(K, { jour: '', faits: 0, total: {}, appareils: 0 }); if (s.jour !== jour()) { s.jour = jour(); s.faits = 0; ecrire(K, s); }
        const a = cours && APPAREILS.find(x => x[0] === cours.id);
        v.innerHTML = tete('recup-composants', '♻️ Centre de recyclage et de récupération', 'Les appareils triés au point de collecte DEEE arrivent ici pour être démontés. On récupère ce qui peut resservir (puces, câbles, aimants, antennes, pièces de rechange) et on traite le reste dans la bonne filière. Règle d\'or : aucune donnée ne quitte le hangar, donc les supports de stockage sont effacés de façon sûre ou détruits. Ce que tu récupères alimente l\'atelier de fabrication et l\'entrepôt.') + bulle(msg) +
          `<div class="stats"><div class="stat"><b>${s.appareils}</b><span>appareils démontés</span></div><div class="stat"><b>${3 - s.faits}</b><span>démontages restants aujourd'hui</span></div>${Object.entries(s.total).slice(0, 4).map(([k, n]) => `<div class="stat"><b>${n}</b><span>${H.reco?.MAT?.[k]?.[1] || k} récupéré(s)</span></div>`).join('')}</div>` +
          (a ? `<div class="card"><h3>${a[1]}</h3><p>Coche toutes les bonnes pratiques, et seulement elles.</p>${a[2].map(([t], i) => `<label class="rc-l"><input type="checkbox" data-c="${i}"> ${esc(t)}</label>`).join('')}<div class="row" style="gap:6px;margin-top:8px"><button class="btn primary" id="rc-ok">🔧 Démonter</button><button class="btn" id="rc-ab">Annuler</button></div></div>`
            : `<div class="rc-app">${APPAREILS.map(x => `<button class="card rc-carte" data-app="${x[0]}" ${s.faits >= 3 ? 'disabled' : ''}><span>${x[1].split(' ')[0]}</span><b>${x[1].slice(x[1].indexOf(' ') + 1)}</b><small>${Object.entries(x[3]).map(([k, n]) => `${H.reco?.MAT?.[k]?.[0] || ''} ${n}`).join(' ')}${x[4] ? ` · + ${x[4] === 'ssd' ? '💾 SSD' : '🧴 pâte thermique'} pour l'entrepôt` : ''}</small></button>`).join('')}</div><p class="hint">Les appareils viennent du <a href="#recyclage">point de collecte DEEE</a>. Les matériaux vont à l'<a href="#fabrication">atelier de fabrication</a>.</p>`);
        H.$$('[data-app]', v).forEach(b => b.onclick = () => { cours = { id: b.dataset.app }; draw(); });
        const ab = H.$('#rc-ab', v); if (ab) ab.onclick = () => { cours = null; draw(); };
        const ok = H.$('#rc-ok', v); if (ok) ok.onclick = () => {
          const coche = H.$$('[data-c]', v).map(c => c.checked), juste = a[2].every(([, b], i) => !!b === coche[i]);
          if (!juste) return draw(['faute', '✘ Pas tout à fait : relis chaque étape. Une erreur de sécurité ou une donnée oubliée et c\'est raté.']);
          const s2 = lire(K, { faits: 0, total: {}, appareils: 0 }), reco = lire('h51-reco', { mat: {} }); reco.mat ||= {};
          Object.entries(a[3]).forEach(([k, n]) => { reco.mat[k] = (reco.mat[k] || 0) + n; s2.total[k] = (s2.total[k] || 0) + n; }); ecrire('h51-reco', reco);
          if (a[4]) { const e = lire('h51-entrepot', { stock: null, commandes: [], conso: [] }); if (!e.stock) e.stock = Object.fromEntries((H.entrepot?.PIECES || []).map(p => [p[0], p[4]])); e.stock[a[4]] = (e.stock[a[4]] || 0) + 1; ecrire('h51-entrepot', e); }
          s2.faits++; s2.appareils++; ecrire(K, s2); cours = null; gagner(`recup-${jour()}-${s2.faits}`, 5); log(`Récupération : ${a[1]} démonté proprement`); earn('recuperateur');
          draw(['ok', `✔ ${esc(a[1])} démonté : ${Object.entries(a[3]).map(([k, n]) => `${n} ${H.reco?.MAT?.[k]?.[1]?.toLowerCase() || k}`).join(', ')}${a[4] ? ' et une pièce pour l\'entrepôt' : ''}.`]);
        };
      };
      draw();
    },
  });

  /* ======================= 6. TUNNEL TECHNIQUE ======================= */
  const TN = [['hall', '🏛️ Hall', 380, 40], ['quai', '📦 Quai', 120, 90], ['garage', '🚐 Garage', 60, 220], ['sous-station', '⚡ Sous-station', 240, 200], ['centrale-secours', '🔋 Centrale de secours', 250, 330], ['datacenter', '🖥️ Data center', 520, 200], ['ventilation', '🌬️ Ventilation', 520, 70], ['traitement-eaux', '💧 Eaux', 680, 150], ['anti-incendie', '🧯 Anti-incendie', 680, 300], ['machinerie-ascenseurs', '🛗 Ascenseurs', 400, 300], ['bunker', '🪖 Bunker', 520, 400]];
  const TG = [['hall', 'quai', 140], ['hall', 'ventilation', 120], ['hall', 'machinerie-ascenseurs', 160], ['quai', 'garage', 90], ['quai', 'sous-station', 110], ['garage', 'centrale-secours', 150], ['sous-station', 'centrale-secours', 80], ['sous-station', 'datacenter', 180], ['sous-station', 'machinerie-ascenseurs', 120], ['ventilation', 'datacenter', 90], ['ventilation', 'traitement-eaux', 140], ['datacenter', 'traitement-eaux', 100], ['datacenter', 'anti-incendie', 130], ['traitement-eaux', 'anti-incendie', 90], ['machinerie-ascenseurs', 'bunker', 130], ['anti-incendie', 'bunker', 160], ['centrale-secours', 'machinerie-ascenseurs', 110]];
  const ANOM = ['💧 Fuite sur une canalisation', '🔌 Câble à la gaine abîmée', '🚪 Porte coupe-feu calée ouverte', '🐀 Traces de rongeurs près des câbles', '📟 Capteur de température hors ligne', '🔦 Éclairage de secours en panne', '📦 Cartons stockés dans le passage'];
  function chemin(a, b) { const d = {}, p = {}, Q = new Set(TN.map(n => n[0])); TN.forEach(n => d[n[0]] = Infinity); d[a] = 0; while (Q.size) { let u = null; Q.forEach(x => { if (u === null || d[x] < d[u]) u = x; }); Q.delete(u); if (u === b) break; TG.filter(e => e[0] === u || e[1] === u).forEach(([x, y, w]) => { const o = x === u ? y : x; if (d[u] + w < d[o]) { d[o] = d[u] + w; p[o] = u; } }); } const L = [b]; while (L[0] !== a && p[L[0]]) L.unshift(p[L[0]]); return { L: L[0] === a ? L : [], m: d[b] }; }
  H.view('tunnel', {
    title: 'Tunnel technique', icon: 'tunnel', sub: 'Circulation entre les installations', zone: 'Bâtiments techniques',
    render(v) {
      const K = 'h51-tunnel';
      let de = 'hall', vers = 'datacenter';
      const draw = msg => {
        const j = jour(), s = lire(K, { jour: '', inspectes: [], trouves: [] }); if (s.jour !== j) { s.jour = j; s.inspectes = []; s.trouves = []; ecrire(K, s); }
        const piege = TG.map((e, i) => i).sort((x, y) => hash(j + x) - hash(j + y)).slice(0, 4), C2 = chemin(de, vers), pos = id => TN.find(n => n[0] === id);
        const surC = (a, b) => C2.L.some((x, i) => i && ((C2.L[i - 1] === a && x === b) || (C2.L[i - 1] === b && x === a)));
        const svg = `<svg viewBox="0 0 760 440" class="ins-svg"><rect width="760" height="440" fill="#14110d"/>${TG.map(([a, b], i) => { const A = pos(a), B = pos(b), ins = s.inspectes.includes(i), tr = s.trouves.includes(i); return `<g data-g="${i}" style="cursor:pointer"><line x1="${A[2]}" y1="${A[3]}" x2="${B[2]}" y2="${B[3]}" stroke="#2a241c" stroke-width="22" stroke-linecap="round"/><line x1="${A[2]}" y1="${A[3]}" x2="${B[2]}" y2="${B[3]}" stroke="${surC(a, b) ? '#e8a33d' : tr ? '#eb5757' : ins ? '#6fcf7f' : '#6b5a44'}" stroke-width="${surC(a, b) ? 6 : 3}" stroke-dasharray="${ins ? '0' : '6 6'}"/>${tr ? `<text x="${(A[2] + B[2]) / 2}" y="${(A[3] + B[3]) / 2 + 5}" text-anchor="middle" font-size="16">⚠️</text>` : ''}</g>`; }).join('')}${TN.map(([id, nom, x, y]) => `<g transform="translate(${x},${y})"><rect x="-14" y="-14" width="28" height="28" rx="6" fill="#211c15" stroke="${id === de || id === vers ? '#e8a33d' : '#6b5a44'}" stroke-width="2"/><text y="5" text-anchor="middle" font-size="14">${nom.split(' ')[0]}</text><text y="30" text-anchor="middle" font-size="10" fill="#d9c8ad">${nom.slice(nom.indexOf(' ') + 1)}</text></g>`).join('')}</svg>`;
        v.innerHTML = tete('tunnel', '🚇 Tunnel technique', 'Sous le hangar, un réseau de galeries relie les installations techniques : c\'est par là que passent les câbles, les canalisations et les techniciens. Calcule l\'itinéraire le plus court entre deux installations, et fais la ronde d\'inspection du jour : quatre galeries cachent une anomalie. Clique sur une galerie pour l\'inspecter.') + bulle(msg) +
          `<div class="card row" style="gap:6px;flex-wrap:wrap"><b>Itinéraire :</b><select id="tn-de">${TN.map(n => `<option value="${n[0]}" ${n[0] === de ? 'selected' : ''}>${n[1]}</option>`).join('')}</select>→<select id="tn-vers">${TN.map(n => `<option value="${n[0]}" ${n[0] === vers ? 'selected' : ''}>${n[1]}</option>`).join('')}</select><span>${C2.L.length ? `<b>${C2.m} m</b>, environ ${Math.max(1, Math.round(C2.m / 70))} min à pied, par ${C2.L.map(x => pos(x)[1].slice(pos(x)[1].indexOf(' ') + 1)).join(' → ')}` : ''}</span></div>
          <div class="card">${svg}</div>
          <div class="grid2"><div class="card"><h3>🔦 Ronde d'inspection du jour</h3><p>${s.inspectes.length} galerie(s) inspectée(s) sur ${TG.length} · <b>${s.trouves.length}/4</b> anomalie(s) trouvée(s).</p><ul class="cm-fil">${s.trouves.map(i => `<li>${ANOM[hash(j + 'a' + i) % ANOM.length]} entre ${pos(TG[i][0])[1]} et ${pos(TG[i][1])[1]}</li>`).join('') || '<li class="hint">Rien pour l\'instant.</li>'}</ul></div>
            <div class="card"><h3>🧭 Légende</h3><p>Orange : ton itinéraire. Pointillés : galerie pas encore inspectée. Vert : inspectée, rien à signaler. Rouge : anomalie trouvée.</p></div></div>`;
        H.$('#tn-de', v).onchange = e => { de = e.target.value; draw(); }; H.$('#tn-vers', v).onchange = e => { vers = e.target.value; draw(); };
        H.$$('[data-g]', v).forEach(g => g.onclick = () => { const i = +g.dataset.g, s2 = lire(K, { inspectes: [], trouves: [] }); if (s2.inspectes.includes(i)) return; s2.inspectes.push(i); let m = ['ok', 'Galerie inspectée : rien à signaler.']; if (piege.includes(i)) { s2.trouves.push(i); const an = ANOM[hash(j + 'a' + i) % ANOM.length]; log(`Tunnel technique : ${an}`); m = ['faute', `⚠️ ${an} ! Signalé à la maintenance.`]; if (s2.trouves.length === 4) { gagner('tunnel-' + j, 15); earn('ronde-tunnel'); m = ['ok', `⚠️ ${an}. ✔ Ronde terminée : les quatre anomalies du jour sont signalées.`]; } } ecrire(K, s2); draw(m); });
      };
      draw();
    },
  });

  /* ======================= 7. CENTRE ANTI-INCENDIE ======================= */
  const ZONES_F = [['Z1', '🖥️ Salle des serveurs', 'Détection très précoce par aspiration + extinction automatique par gaz inerte'], ['Z2', '🛡️ Bureaux et SOC', 'Détecteurs optiques de fumée + extincteurs à eau et à CO₂'], ['Z3', '🛠️ Atelier', 'Détecteurs de chaleur + extincteurs à poudre et à CO₂'], ['Z4', '🚐 Garage', 'Détecteurs de chaleur + extincteurs à poudre'], ['Z5', '🏚️ Sous-sol et archives', 'Détecteurs optiques + robinets d\'incendie armés']];
  const CLASSES = [['A', 'Papier, bois, carton (feux de solides)', ['eau ou mousse', 'CO₂', 'rien, on attend'], 0], ['B', 'Essence, solvants, peinture (feux de liquides)', ['mousse ou CO₂', 'eau en jet', 'couverture de laine'], 0], ['C', 'Gaz (propane, butane)', ['couper l\'arrivée de gaz, puis poudre', 'eau', 'souffler dessus'], 0], ['D', 'Métaux (lithium, magnésium)', ['poudre spéciale classe D', 'eau', 'CO₂'], 0], ['F', 'Huiles de cuisson', ['extincteur classe F ou couvercle', 'eau', 'poudre ABC'], 0], ['⚡', 'Matériel électrique sous tension', ['CO₂', 'eau en jet', 'mousse'], 0]];
  H.view('anti-incendie', {
    title: 'Centre anti-incendie', icon: 'anti-incendie', sub: 'Protection des infrastructures', zone: 'Bâtiments techniques',
    render(v) {
      const K = 'h51-incendie';
      const draw = msg => {
        const s = lire(K, { tests: {}, quiz: {}, permis: [] }), now = Date.now();
        const st = z => { const t = s.tests[z]; return t ? Math.floor((now - t) / 864e5) : null; };
        v.innerHTML = tete('anti-incendie', '🧯 Centre anti-incendie', 'Le système de sécurité incendie (SSI) surveille cinq zones. Chacune a sa détection et ses moyens d\'extinction adaptés : dans la salle des serveurs, on n\'utilise pas d\'eau mais un gaz inerte qui étouffe le feu sans abîmer le matériel. Teste les détecteurs, révise les classes de feux et prépare les permis de feu pour les travaux par points chauds.') + bulle(msg) +
          `<div class="ai-zones">${ZONES_F.map(([z, n, d]) => { const j = st(z); return `<div class="card ai-z ${j == null || j > 90 ? 'warn' : ''}"><b>${z} · ${n}</b><p>${d}</p><small>${j == null ? '⚠️ jamais testée' : `✔ testée il y a ${j} j`}</small><button class="btn" data-test="${z}">🔔 Tester la détection</button></div>`; }).join('')}</div>
          <div class="grid2"><div class="card"><h3>🔥 Quel moyen pour quel feu ?</h3>${CLASSES.map(([c, t, ch, b], i) => { const r = s.quiz[i]; return `<div class="cf-q"><b>Classe ${c} : ${t}</b><div class="cf-ch">${ch.map((x, k) => [x, k]).sort((p, q) => hash(c + p[0]) - hash(c + q[0])).map(([x, k]) => `<button class="btn ${r != null ? (k === b ? 'bon' : r === k ? 'faux' : '') : ''}" data-q="${i}:${k}" ${r != null ? 'disabled' : ''}>${x}</button>`).join('')}</div></div>`; }).join('')}<button class="btn" id="ai-rz">↺ Recommencer</button></div>
            <div class="card"><h3>📝 Permis de feu</h3><p class="hint">Obligatoire avant des travaux par points chauds (soudure, meulage, découpe) : on retire ou protège ce qui peut brûler, on prévoit un extincteur, et on surveille la zone après les travaux.</p><label class="pro-f"><span>Lieu</span><input id="pf-l" placeholder="ex. local de la sous-station"></label><label class="pro-f"><span>Travaux</span><input id="pf-t" placeholder="ex. soudure d'un support"></label><label class="rc-l"><input type="checkbox" id="pf-1"> Combustibles retirés ou protégés dans un rayon de 10 m</label><label class="rc-l"><input type="checkbox" id="pf-2"> Extincteur adapté à portée de main</label><label class="rc-l"><input type="checkbox" id="pf-3"> Détection de la zone neutralisée puis rétablie après</label><label class="rc-l"><input type="checkbox" id="pf-4"> Surveillance de la zone après la fin des travaux</label><button class="btn primary" id="pf-go">Délivrer le permis</button>
              ${s.permis.length ? `<ul class="cm-fil">${s.permis.slice(0, 5).map(p => `<li><small>${new Date(p.t).toLocaleDateString('fr-FR')}</small> ${esc(p.t2)} · ${esc(p.l)}</li>`).join('')}</ul>` : ''}<p><a href="#secours">Exercices d'urgence au centre de secours →</a></p></div></div>`;
        H.$$('[data-test]', v).forEach(b => b.onclick = () => { const s2 = lire(K, { tests: {} }); s2.tests[b.dataset.test] = Date.now(); ecrire(K, s2); log(`Anti-incendie : détection de la zone ${b.dataset.test} testée`); if (ZONES_F.every(z => s2.tests[z[0]])) { gagner('incendie-zones', 15); earn('pompier'); } draw(['ok', `✔ Zone ${b.dataset.test} : alarme reçue au tableau de signalisation, puis réarmée.`]); });
        H.$$('[data-q]', v).forEach(b => b.onclick = () => { const [i, k] = b.dataset.q.split(':').map(Number), s2 = lire(K, { quiz: {} }); s2.quiz[i] = k; ecrire(K, s2); if (CLASSES.every((c, j) => s2.quiz[j] === c[3])) { gagner('classes-feu', 15); earn('classes-feu'); } draw(k === CLASSES[i][3] ? null : ['faute', `✘ Pour la classe ${CLASSES[i][0]} : ${CLASSES[i][2][CLASSES[i][3]]}.`]); });
        H.$('#ai-rz', v).onclick = () => { const s2 = lire(K, { quiz: {} }); s2.quiz = {}; ecrire(K, s2); draw(); };
        H.$('#pf-go', v).onclick = () => { const l = H.$('#pf-l', v).value.trim(), t2 = H.$('#pf-t', v).value.trim(); if (!l || !t2) return draw(['faute', 'Indique le lieu et les travaux.']); if (![1, 2, 3, 4].every(i => H.$('#pf-' + i, v).checked)) return draw(['faute', '✘ Toutes les mesures doivent être en place avant de délivrer le permis.']); const s2 = lire(K, { permis: [] }); s2.permis.unshift({ t: Date.now(), l, t2 }); ecrire(K, s2); log(`Permis de feu délivré : ${t2} (${l})`); draw(['ok', '✔ Permis de feu délivré.']); };
      };
      draw();
    },
  });

  /* ======================= 8. STATION DES ASCENSEURS ======================= */
  const CABINES = [['A1', '🛗 Ascenseur des personnes', 1, -1, 630], ['A2', '📦 Monte-charge du quai', 0, -1, 2000], ['A3', '🪖 Ascenseur du bunker', -1, -3, 630]];
  const DECOINC = ['Rassurer les personnes par l\'interphone de la cabine', 'Mettre l\'ascenseur à l\'arrêt et le consigner', 'Faire intervenir le technicien formé ou l\'ascensoriste', 'Ramener la cabine à un palier par la manœuvre de secours', 'Ouvrir les portes et faire sortir les personnes', 'Noter l\'incident et faire vérifier l\'appareil'];
  H.view('machinerie-ascenseurs', {
    title: 'Station des ascenseurs', icon: 'machinerie-ascenseurs', sub: 'Gestion des niveaux', zone: 'Bâtiments techniques',
    render(v) {
      const K = 'h51-machinerie';
      const draw = msg => {
        const s = lire(K, { pompier: false, essais: {}, bloque: null }), t = Date.now() / 1000, now = new Date();
        const etage = (c, i) => { const n = c[2] - c[3] + 1, k = Math.floor(t / 20 + i * 7) % (n * 2 - 2 || 1); return c[2] - (k < n ? k : 2 * n - 2 - k); };
        const voyages = c => 40 + (hash(jour() + c[0]) % 60) + now.getHours() * 3;
        v.innerHTML = tete('machinerie-ascenseurs', '🛗 Station des ascenseurs', 'La salle des machines des trois ascenseurs du hangar : position des cabines, trafic de la journée, essais réglementaires et procédures. En mode pompier, les cabines reviennent au niveau d\'accès et seuls les secours peuvent les utiliser. L\'ascenseur se prend, lui, depuis la salle « Ascenseur ».') + bulle(msg) +
          `<div class="as-cabines">${CABINES.map((c, i) => { const e = s.pompier ? Math.max(c[3], Math.min(c[2], 0)) : etage(c, i), bl = s.bloque === c[0], N = []; for (let n = c[2]; n >= c[3]; n--) N.push(n); return `<div class="card as-c ${bl ? 'bloque' : ''}"><h4>${c[1]}</h4><div class="as-gaine">${N.map(n => `<div class="${n === e ? 'ici' : ''}"><small>${n > 0 ? '+' + n : n}</small>${n === e ? (bl ? '⚠️' : '🟩') : ''}</div>`).join('')}</div><p class="hint">${bl ? 'bloquée entre deux niveaux !' : s.pompier ? 'mode pompier' : `${voyages(c)} voyages aujourd'hui`} · charge max ${c[4]} kg</p><p class="hint">Dernier essai des freins : ${s.essais[c[0]] ? new Date(s.essais[c[0]]).toLocaleDateString('fr-FR') : 'jamais'}</p><button class="btn" data-ess="${c[0]}">🔧 Essai des freins et des parachutes</button></div>`; }).join('')}</div>
          <div class="grid2"><div class="card"><h3>🚒 Mode pompier</h3><p>${s.pompier ? '🔴 Actif : cabines rappelées, appels palier ignorés.' : '🟢 Inactif.'}</p><button class="btn" id="as-pomp">${s.pompier ? 'Désactiver' : 'Activer'} le mode pompier</button>${s.bloque ? '' : '<p><button class="btn" id="as-blo">⚠️ Simuler une cabine bloquée</button></p>'}</div>
            <div class="card"><h3>🆘 Personne bloquée${s.bloque ? ` dans ${s.bloque}` : ''}</h3>${s.bloque ? (() => { const o = ordre(v, 'h51-decoincement', DECOINC, () => { const s2 = lire(K, {}); s2.bloque = null; ecrire(K, s2); gagner('decoincement-' + jour(), 15); log('Ascenseurs : personne désincarcérée selon la procédure'); earn('ascensoriste'); }); setTimeout(() => o.lier(draw)); return '<p class="hint">Remets la procédure de dégagement dans l\'ordre.</p>' + o.html; })() : '<p class="hint">Aucune cabine bloquée. Les exercices complets sont au <a href="#secours">centre de secours</a>.</p>'}</div></div>`;
        H.$$('[data-ess]', v).forEach(b => b.onclick = () => { const s2 = lire(K, { essais: {} }); s2.essais[b.dataset.ess] = Date.now(); ecrire(K, s2); log(`Ascenseurs : essai des freins de ${b.dataset.ess}`); if (CABINES.every(c => s2.essais[c[0]])) gagner('essais-ascenseurs', 10); draw(['ok', `✔ ${b.dataset.ess} : freins et parachute conformes.`]); });
        H.$('#as-pomp', v).onclick = () => { const s2 = lire(K, {}); s2.pompier = !s2.pompier; ecrire(K, s2); log(`Ascenseurs : mode pompier ${s2.pompier ? 'activé' : 'désactivé'}`); draw(); };
        const bl = H.$('#as-blo', v); if (bl) bl.onclick = () => { const s2 = lire(K, {}); s2.bloque = 'A1'; ecrire(K, s2); ecrire('h51-decoincement', { fait: [] }); H.interphone?.annoncer?.('Alarme ascenseur. Une personne est bloquée dans la cabine A1.'); draw(['faute', '⚠️ L\'alarme de la cabine A1 sonne : une personne est bloquée.']); };
      };
      draw();
      const tm = setInterval(() => { if (location.hash !== '#machinerie-ascenseurs') return clearInterval(tm); if (!v.contains(document.activeElement)) draw(); }, 20000);
    },
  });
})();
