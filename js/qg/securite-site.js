// Installations de sécurité : biométrie, badges, périmètre, contrôle d'accès réseau (NAC), poste visiteurs,
// salle des alarmes, incidents physiques, confinement informatique, vérification des équipements, protection des données.
(() => {
  const lire = (k, d) => { try { const x = JSON.parse(localStorage.getItem(k) || 'null'); return x == null ? structuredClone(d) : { ...structuredClone(d), ...x }; } catch { return structuredClone(d); } };
  const ecrire = (k, s) => { try { localStorage.setItem(k, JSON.stringify(s)); } catch {} };
  const esc = s => H.esc(String(s ?? ''));
  const C = '#e0565b';
  const tete = (id, t, p) => `<div class="room-head"><div><div class="stencil" style="color:${C}">🛡️ Installations de sécurité</div><h1>${t}</h1><p>${p}</p></div>${H.banner(id, C)}</div>`;
  const bulle = m => m ? `<div class="rp-bulle rpb-${m[0]}">${m[1]}</div>` : '';
  const jour = (d = Date.now()) => new Date(d).toISOString().slice(0, 10);
  const hash = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const rng = seed => { let a = hash(seed) || 1; return () => { a ^= a << 13; a ^= a >>> 17; a ^= a << 5; return ((a >>> 0) % 1e6) / 1e6; }; };
  const melanger = (L, seed) => { const r = rng(seed); return [...L].map(x => [r(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]); };
  const KG = 'h51-secu-gains';
  const gagner = (cle, n) => { const g = lire(KG, {}); if (g[cle]) return false; g[cle] = n; ecrire(KG, g); H.toast?.(`💶 +${n} € à la boutique`); return true; };
  H.securiteSite = { gains: () => Object.values(lire(KG, {})).reduce((a, x) => a + x, 0) };
  const log = t => H.journal?.log('securite-site', t), earn = b => H.journal?.earn(b);
  const ordre = (v, K, ETAPES, fini) => {
    const s = lire(K, { fait: [] }), reste = ETAPES.map((_, i) => i).filter(i => !s.fait.includes(i)).sort((a, b) => hash(K + a) - hash(K + b));
    return { html: `<ol class="sc-ordre">${s.fait.map(i => `<li>✔ ${ETAPES[i]}</li>`).join('')}</ol>${reste.length ? `<div class="ins-ch">${reste.map(i => `<button class="btn" data-or="${i}">${ETAPES[i]}</button>`).join('')}</div>` : ''}<button class="btn" data-or-rz>↺ Recommencer</button>`,
      lier: redraw => { H.$$('[data-or]', v).forEach(b => b.onclick = () => { const s2 = lire(K, { fait: [] }), i = +b.dataset.or; if (i !== s2.fait.length) return redraw(['faute', '✘ Pas dans cet ordre : qu\'est-ce qui doit venir avant ?']); s2.fait.push(i); ecrire(K, s2); if (s2.fait.length === ETAPES.length) { fini(); return redraw(['ok', '✔ Procédure complète et dans le bon ordre.']); } redraw(); }); const rz = H.$('[data-or-rz]', v); if (rz) rz.onclick = () => { ecrire(K, { fait: [] }); redraw(); }; } };
  };
  // jeu de décisions : liste de cas, chaque cas a des choix dont un bon
  const decisions = (v, K, CAS, CHOIX, fini) => {
    const s = lire(K, { rep: {} }), n = CAS.filter(c => s.rep[c[0]] != null).length, bons = CAS.filter(c => s.rep[c[0]] === c[2]).length;
    const html = `<div class="ss-cas">${CAS.map(([id, txt, bon, expl, ic]) => { const r = s.rep[id]; return `<div class="card ss-c ${r == null ? '' : r === bon ? 'bon' : 'faux'}"><p>${ic ? ic + ' ' : ''}${txt}</p>${r == null ? `<div class="row" style="gap:5px;flex-wrap:wrap">${CHOIX.map(([k, l]) => `<button class="btn" data-dc="${id}|${k}">${l}</button>`).join('')}</div>` : `<p><b>${r === bon ? '✔' : '✘'} ${CHOIX.find(x => x[0] === bon)[1]}</b><br><small class="hint">${expl}</small></p>`}</div>`; }).join('')}</div><p>${n} / ${CAS.length} traités · ${bons} bonne(s) décision(s) <button class="btn" data-dc-rz>↺ Recommencer</button></p>`;
    return { html, lier: redraw => { H.$$('[data-dc]', v).forEach(b => b.onclick = () => { const [id, k] = b.dataset.dc.split('|'), s2 = lire(K, { rep: {} }); s2.rep[id] = k; ecrire(K, s2); if (CAS.every(c => s2.rep[c[0]] != null)) { const tous = CAS.every(c => s2.rep[c[0]] === c[2]); if (tous) fini(); return redraw(tous ? ['ok', '✔ Toutes les décisions sont justes.'] : ['faute', 'Terminé, avec des erreurs : lis les explications puis recommence.']); } redraw(); }); H.$('[data-dc-rz]', v).onclick = () => { ecrire(K, { rep: {} }); redraw(); }; } };
  };
  const pct = x => (x * 100).toFixed(x < .01 ? 2 : 1).replace('.', ',') + ' %';

  /* ======================= 21. CONTRÔLE BIOMÉTRIQUE ======================= */
  const erf = x => { const t = 1 / (1 + .3275911 * Math.abs(x)), y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - .284496736) * t + .254829592) * t * Math.exp(-x * x); return x >= 0 ? y : -y; };
  const Phi = (x, m, sd) => .5 * (1 + erf((x - m) / (sd * Math.SQRT2)));
  const QB = [['Pourquoi stocke-t-on un « gabarit » plutôt que la photo de l\'empreinte ?', ['Pour limiter ce qu\'un voleur de base de données récupère', 'Parce que la photo prend trop de place', 'Parce que c\'est plus joli'], 0, 'Le gabarit ne garde que des points caractéristiques ; il vaut mieux encore le stocker sur la carte de la personne que dans une base centrale.'],
    ['Une empreinte digitale a fuité. Que peut faire la victime ?', ['Pas grand-chose : on ne change pas de doigts', 'La réinitialiser comme un mot de passe', 'Demander une nouvelle empreinte à la mairie'], 0, 'C\'est la grande faiblesse de la biométrie : elle est irrévocable. Elle doit compléter un autre facteur, pas le remplacer.'],
    ['Que vérifie la détection du vivant (liveness) ?', ['Que le doigt ou le visage présenté n\'est pas une copie (moulage, photo, écran)', 'Que la personne est de bonne humeur', 'Que le capteur est branché'], 0, 'Sans elle, un moulage ou une photo imprimée suffit parfois à tromper un capteur.'],
    ['En France, les données biométriques sont…', ['Des données sensibles au sens du RGPD (article 9)', 'Des données publiques', 'Des données comme les autres'], 0, 'Leur traitement est en principe interdit, sauf exceptions encadrées, et la CNIL demande de justifier sa nécessité.']];
  H.view('biometrie', {
    title: 'Poste de contrôle biométrique', icon: 'biometrie', sub: 'Seuils, faux acceptés et faux rejets', zone: 'Installations de sécurité',
    render(v) {
      const K = 'h51-biometrie', LG = [.74, .08], IM = [.38, .1];
      const draw = msg => {
        const s = lire(K, { seuil: 50, q: {}, eer: false }), t = s.seuil / 100, far = 1 - Phi(t, ...IM), frr = Phi(t, ...LG);
        const g = (x, m, sd) => Math.exp(-((x - m) ** 2) / (2 * sd * sd));
        const courbe = (m, sd) => Array.from({ length: 101 }, (_, i) => `${20 + i * 4},${170 - g(i / 100, m, sd) * 140}`).join(' ');
        const bonsQ = QB.filter((q, i) => s.q[i] === q[2]).length;
        v.innerHTML = tete('biometrie', '🖐️ Poste de contrôle biométrique', 'Le lecteur d\'empreintes du sas du data center compare chaque doigt présenté au gabarit enregistré et donne un score de ressemblance. Tout dépend du seuil : trop bas, des imposteurs entrent (faux acceptés, FAR) ; trop haut, les employés restent dehors (faux rejets, FRR).') + bulle(msg) +
          `<div class="card"><h3>🎚️ Régler le seuil</h3><input type="range" min="20" max="95" value="${s.seuil}" id="bi-s" style="width:100%">
            <div class="stats"><div class="stat"><b>${t.toFixed(2).replace('.', ',')}</b><span>seuil d'acceptation</span></div><div class="stat"><b style="color:${far > .001 ? '#eb5757' : '#6fcf7f'}">${pct(far)}</b><span>FAR : imposteurs acceptés</span></div><div class="stat"><b style="color:${frr > .05 ? '#f2994a' : '#6fcf7f'}">${pct(frr)}</b><span>FRR : employés refusés</span></div></div>
            <svg viewBox="0 0 440 190" class="ins-svg"><rect width="440" height="190" fill="#0d1218"/><polyline points="${courbe(...IM)}" fill="#eb575722" stroke="#eb5757" stroke-width="2"/><polyline points="${courbe(...LG)}" fill="#6fcf7f22" stroke="#6fcf7f" stroke-width="2"/><line x1="${20 + s.seuil * 4}" x2="${20 + s.seuil * 4}" y1="10" y2="175" stroke="#f2c230" stroke-width="3"/><text x="40" y="20" fill="#eb5757" font-size="11">imposteurs</text><text x="330" y="20" fill="#6fcf7f" font-size="11">employés</text><text x="20" y="186" fill="#9aa5b1" font-size="10">score 0</text><text x="400" y="186" fill="#9aa5b1" font-size="10">1</text></svg>
            <p class="hint">Défi 1 : trouve le point d'égal taux d'erreur (EER), où FAR ≈ FRR. Défi 2 : pour le data center, il faut FAR sous 0,1 % : combien d'employés seront refusés ? (Ils réessaieront ou utiliseront le badge + code.) ${s.eer ? '✅ EER trouvé' : ''}</p></div>
          <div class="card"><h3>❓ Biométrie et vie privée</h3>${QB.map(([q, ch, b, ex], i) => `<div class="cf-q"><b>${q}</b><div class="cf-ch">${ch.map((c, j) => `<button class="btn ${s.q[i] == null ? '' : j === b ? 'bon' : s.q[i] === j ? 'faux' : ''}" data-q="${i}:${j}" ${s.q[i] != null ? 'disabled' : ''}>${c}</button>`).join('')}</div>${s.q[i] != null ? `<small class="hint">${ex}</small>` : ''}</div>`).join('')}<p>${bonsQ} / ${QB.length}</p></div>`;
        H.$('#bi-s', v).oninput = e => { const s2 = lire(K, {}); s2.seuil = +e.target.value; const t2 = s2.seuil / 100, a = 1 - Phi(t2, ...IM), b = Phi(t2, ...LG); let m = null; if (!s2.eer && Math.abs(a - b) < .01) { s2.eer = true; earn('eer'); gagner('eer', 8); log('Biométrie : point d\'égal taux d\'erreur trouvé'); m = ['ok', `✔ EER trouvé : environ ${pct((a + b) / 2)} d'erreurs de chaque côté.`]; } ecrire(K, s2); draw(m); };
        H.$$('[data-q]', v).forEach(b => b.onclick = () => { const [i, j] = b.dataset.q.split(':').map(Number), s2 = lire(K, { q: {} }); s2.q[i] = j; ecrire(K, s2); if (QB.every((q, k) => s2.q[k] === q[2]) && gagner('bio-quiz', 6)) earn('vie-privee-bio'); draw(); });
      };
      draw();
    },
  });

  /* ======================= 22. GESTION DES BADGES ======================= */
  const PARC = [['B-1001', 'Inès Benali', 'Analyste SOC', 'DESFire EV3', 'actif', ''], ['B-1002', 'Hugo Marchand', 'Pentesteur', 'DESFire EV3', 'actif', ''], ['B-1003', 'Karim Haddad', 'Technicien', 'DESFire EV3', 'actif', ''],
    ['B-0877', 'Lucas Fernand', 'Ancien stagiaire (parti en juin)', 'DESFire EV3', 'actif', 'orphelin'], ['B-0912', 'Margot Aubert', 'Archiviste', 'Proximité 125 kHz', 'actif', 'techno'],
    ['B-1010', 'Société NetClim (prestataire)', 'Contrat terminé le mois dernier', 'DESFire EV3', 'actif', 'contrat'], ['B-1004', 'Léa Moreau', 'Réseau, a déclaré son badge perdu hier', 'DESFire EV3', 'actif', 'perdu'],
    ['B-1005', 'Sofia Lemaire', 'DFIR', 'DESFire EV3', 'actif', ''], ['B-0999', 'Badge générique « MAINTENANCE »', 'Partagé, sans titulaire nominatif', 'DESFire EV3', 'actif', 'partage']];
  const ANO = { orphelin: 'Titulaire parti : badge à désactiver et récupérer', techno: 'Technologie 125 kHz sans chiffrement, facilement copiable : à remplacer', contrat: 'Contrat terminé : accès à révoquer', perdu: 'Badge perdu : révocation immédiate et nouveau badge', partage: 'Badge partagé : impossible de savoir qui est entré, à remplacer par des badges nominatifs' };
  H.view('badges-centre', {
    title: 'Centre de gestion des badges', icon: 'badges-centre', sub: 'Cycle de vie et audit du parc de badges', zone: 'Installations de sécurité',
    render(v) {
      const K = 'h51-badges-centre';
      const draw = msg => {
        const s = lire(K, { marque: {}, valide: false });
        const cyc = ordre(v, 'h51-badges-cycle', ['Demande d\'accès par le responsable', 'Validation selon le besoin (moindre privilège)', 'Enrôlement : photo, droits par zone, date de fin', 'Remise du badge contre signature', 'Revue périodique des droits', 'Restitution et désactivation au départ'], () => { gagner('badge-cycle', 8); log('Badges : cycle de vie remis dans l\'ordre'); });
        v.innerHTML = tete('badges-centre', '🪪 Centre de gestion des badges', 'Le parc de badges du hangar. Un badge actif dont personne ne se soucie est une clé qui traîne : départs non traités, badges perdus, prestataires terminés, badges partagés ou vieilles technologies copiables. La matrice des droits se règle au Centre des accès.') + bulle(msg) +
          `<div class="card"><h3>🔍 Audit du parc</h3><p class="hint">Coche les badges qui posent problème, puis valide l'audit.</p><table class="sc-tab"><tr><th></th><th>N°</th><th>Titulaire</th><th>Situation</th><th>Technologie</th><th>État</th></tr>${PARC.map(b => `<tr class="${s.valide && b[5] ? 'bg-ano' : ''}"><td><input type="checkbox" data-m="${b[0]}" ${s.marque[b[0]] ? 'checked' : ''} ${s.valide ? 'disabled' : ''}></td><td><code>${b[0]}</code></td><td>${b[1]}</td><td>${b[2]}</td><td>${b[3]}</td><td>${s.valide && b[5] ? '⛔ révoqué' : b[4]}</td></tr>${s.valide && b[5] ? `<tr><td></td><td colspan="5"><small class="hint">→ ${ANO[b[5]]}</small></td></tr>` : ''}`).join('')}</table>
            ${s.valide ? '<button class="btn" id="bg-rz">↺ Refaire l\'audit</button>' : '<button class="btn primary" id="bg-go">✅ Valider l\'audit</button>'} <button class="btn" data-go="acces-centre">🗝️ Centre des accès</button></div>
          <div class="card"><h3>♻️ Le cycle de vie d'un badge</h3>${cyc.html}</div>`;
        cyc.lier(draw);
        H.$$('[data-m]', v).forEach(c => c.onchange = () => { const s2 = lire(K, { marque: {} }); s2.marque[c.dataset.m] = c.checked; ecrire(K, s2); });
        H.$$('[data-go]', v).forEach(b => b.onclick = () => { location.hash = b.dataset.go; });
        const go = H.$('#bg-go', v); if (go) go.onclick = () => { const s2 = lire(K, { marque: {} }), manque = PARC.filter(b => b[5] && !s2.marque[b[0]]), trop = PARC.filter(b => !b[5] && s2.marque[b[0]]); if (manque.length || trop.length) return draw(['faute', `✘ ${manque.length} badge(s) à risque oublié(s), ${trop.length} badge(s) sain(s) coché(s) à tort.`]); s2.valide = true; ecrire(K, s2); earn('parc-badges'); gagner('audit-badges', 12); log('Badges : audit du parc, 5 badges révoqués'); draw(['ok', '✔ Audit parfait : 5 badges à risque révoqués.']); };
        const rz = H.$('#bg-rz', v); if (rz) rz.onclick = () => { ecrire(K, { marque: {}, valide: false }); draw(); };
      };
      draw();
    },
  });

  /* ======================= 23. SURVEILLANCE PÉRIMÉTRIQUE ======================= */
  const SECTEURS = [['N', 'Clôture nord', 'câble détecteur de chocs'], ['NE', 'Portail des livraisons', 'barrière infrarouge'], ['E', 'Clôture est', 'câble détecteur de chocs'], ['SE', 'Parking', 'caméra thermique'], ['S', 'Entrée principale', 'barrière infrarouge'], ['SO', 'Zone des groupes électrogènes', 'radar'], ['O', 'Clôture ouest (bois)', 'câble détecteur de chocs'], ['NO', 'Héliport', 'radar']];
  const CAUSES = [['vent', 'Une branche secouée par le vent frappe la clôture.', false, '🌬️'], ['renard', 'Un renard passe sous la barrière infrarouge.', false, '🦊'], ['pluie', 'De fortes gouttes déclenchent le capteur, rien ne bouge.', false, '🌧️'], ['oiseau', 'Un oiseau se pose sur le capteur.', false, '🐦'], ['intrus', 'Une silhouette escalade la clôture avec un sac.', true, '🧍'], ['coupe', 'Le grillage a été découpé, des traces de pas mènent vers le bâtiment.', true, '✂️'], ['vehicule', 'Une camionnette sans logo stationne phares éteints contre le portail.', true, '🚐']];
  H.view('perimetre', {
    title: 'Salle de surveillance périmétrique', icon: 'perimetre', sub: 'Clôture, détecteurs et levée de doute', zone: 'Installations de sécurité',
    render(v) {
      const K = 'h51-perimetre';
      const nuit = s => { const r = rng('per' + s.nuit), met = H.exterior?.meteo?.() || 'degage'; return Array.from({ length: 6 }, (_, i) => { const sec = SECTEURS[Math.floor(r() * 8)]; let c = CAUSES[Math.floor(r() * CAUSES.length)]; if (met === 'pluie' && r() < .3) c = CAUSES[2]; if (i === 3 && !c[2]) c = CAUSES[4 + Math.floor(r() * 3)]; return { h: `${String((22 + Math.floor(i * 1.3)) % 24).padStart(2, '0')}:${String(Math.floor(r() * 60)).padStart(2, '0')}`, sec, c }; }); };
      let vu = null;
      const draw = msg => {
        const s = lire(K, { nuit: 1, rep: {}, total: 0 }), EV = nuit(s);
        const pos = { N: [150, 20], NE: [255, 45], E: [280, 150], SE: [255, 255], S: [150, 280], SO: [45, 255], O: [20, 150], NO: [45, 45] };
        const alarme = new Set(EV.filter((e, i) => s.rep[i] == null).map(e => e.sec[0]));
        v.innerHTML = tete('perimetre', '🚧 Salle de surveillance périmétrique', 'La clôture du site est découpée en 8 secteurs, chacun équipé d\'un détecteur. Un détecteur ne sait pas pourquoi il sonne : l\'opérateur doit faire une « levée de doute » avec la caméra avant d\'envoyer une équipe. Trop de fausses alarmes, et on finit par ignorer la vraie.') + bulle(msg) +
          `<div class="grid2"><div class="card"><svg viewBox="0 0 300 300" class="ins-svg"><rect width="300" height="300" fill="#0d1218"/><polygon points="150,20 255,45 280,150 255,255 150,280 45,255 20,150 45,45" fill="none" stroke="#4a5260" stroke-width="3" stroke-dasharray="6 3"/><rect x="105" y="115" width="90" height="70" rx="4" fill="#262c35" stroke="#4a5260"/><text x="150" y="155" text-anchor="middle" fill="#9aa5b1" font-size="11">Hangar 51</text>${SECTEURS.map(([id]) => `<g><circle cx="${pos[id][0]}" cy="${pos[id][1]}" r="13" fill="${alarme.has(id) ? '#eb5757' : '#1f6f3f'}" class="${alarme.has(id) ? 'pe-clign' : ''}"/><text x="${pos[id][0]}" y="${pos[id][1] + 4}" text-anchor="middle" fill="#fff" font-size="10">${id}</text></g>`).join('')}</svg>
              <ul class="cm-fil">${SECTEURS.map(([id, n, d]) => `<li><b>${id}</b> ${n} · <small class="hint">${d}</small></li>`).join('')}</ul></div>
            <div class="card"><h3>🚨 Alarmes de la nuit n° ${s.nuit}</h3>${EV.map((e, i) => { const r = s.rep[i]; return `<div class="pe-ev ${r == null ? '' : r === e.c[2] ? 'bon' : 'faux'}"><b>${e.h}</b> · secteur <b>${e.sec[0]}</b> (${e.sec[1]}), ${e.sec[2]}
                ${r != null ? `<p>${e.c[3]} ${e.c[1]} <b>${r === e.c[2] ? '✔' : '✘'}</b></p>` : vu === i ? `<p class="pe-cam">📹 ${e.c[3]} ${e.c[1]}</p><div class="row" style="gap:5px;flex-wrap:wrap"><button class="btn" data-r="${i}|0">✅ Fausse alarme : acquitter</button><button class="btn primary" data-r="${i}|1">🚓 Intrusion : envoyer l'équipe</button></div>` : `<div><button class="btn" data-cam="${i}">📹 Levée de doute</button></div>`}</div>`; }).join('')}
              ${EV.every((e, i) => s.rep[i] != null) ? '<button class="btn" id="pe-n">🌙 Nuit suivante</button>' : ''}<p class="hint">Nuits sans erreur : ${s.total}</p></div></div>`;
        H.$$('[data-cam]', v).forEach(b => b.onclick = () => { vu = +b.dataset.cam; draw(); });
        H.$$('[data-r]', v).forEach(b => b.onclick = () => { const [i, x] = b.dataset.r.split('|').map(Number), s2 = lire(K, { nuit: 1, rep: {}, total: 0 }); s2.rep[i] = !!x; vu = null; const E2 = nuit(s2); if (E2.every((e, k) => s2.rep[k] != null)) { const ok = E2.every((e, k) => s2.rep[k] === e.c[2]); if (ok) { s2.total++; earn('vigie-perimetre'); gagner('perim-' + jour() + s2.nuit, 6); log(`Périmètre : nuit ${s2.nuit} traitée sans erreur`); } ecrire(K, s2); return draw(ok ? ['ok', '✔ Nuit sans erreur : aucune patrouille pour rien, aucun intrus raté.'] : ['faute', 'Nuit terminée avec des erreurs.']); } ecrire(K, s2); draw(); });
        const n = H.$('#pe-n', v); if (n) n.onclick = () => { const s2 = lire(K, { nuit: 1 }); s2.nuit++; s2.rep = {}; ecrire(K, s2); draw(); };
      };
      draw();
    },
  });

  /* ======================= 24. CONTRÔLE D'ACCÈS RÉSEAU (NAC) ======================= */
  const VLANS = [['prod', '🟢 VLAN production'], ['iot', '🔵 VLAN objets connectés'], ['invite', '🟡 VLAN invités'], ['quar', '🟠 Quarantaine (remédiation)'], ['refus', '⛔ Refus']];
  const APP = [['a1', '💻 Portable d\'Inès', 'Certificat 802.1X valide · système à jour · antivirus actif', 'prod', 'Machine gérée et conforme : accès normal.'],
    ['a2', '💻 Portable de Hugo', 'Certificat 802.1X valide · <b>correctifs en retard de 45 jours</b>', 'quar', 'Machine de l\'entreprise mais non conforme : on l\'isole le temps d\'appliquer les mises à jour.'],
    ['a3', '🖨️ Imprimante du 1er étage', 'Pas de 802.1X · adresse MAC connue dans l\'inventaire (MAB)', 'iot', 'Les équipements sans 802.1X passent par l\'authentification MAC, dans un VLAN restreint.'],
    ['a4', '📱 Téléphone personnel d\'un employé', 'Aucun certificat · demande le Wi-Fi', 'invite', 'Un appareil personnel n\'a rien à faire sur le réseau interne : réseau invités, accès Internet seul.'],
    ['a5', '📟 Boîtier inconnu branché sous un bureau', 'Aucun certificat · adresse MAC qui imite celle d\'une imprimante, mais système Linux détecté', 'refus', 'Usurpation d\'adresse MAC : le profil ne correspond pas. On bloque le port et on prévient le SOC.'],
    ['a6', '📷 Caméra IP du parking', 'Pas de 802.1X · MAC inventoriée · firmware à jour', 'iot', 'Objet connecté connu : VLAN dédié, sans accès aux serveurs.'],
    ['a7', '💻 Portable d\'un prestataire', 'Aucun certificat · rendez-vous enregistré à l\'accueil', 'invite', 'Un prestataire passe par le réseau invités, ou un accès dédié et limité si sa mission l\'exige.']];
  H.view('nac', {
    title: 'Centre de contrôle des accès réseau', icon: 'nac', sub: '802.1X, conformité et VLAN', zone: 'Installations de sécurité',
    render(v) {
      const K = 'h51-nac';
      const draw = msg => {
        const s = lire(K, { rep: {}, parfait: 0 }), fini = APP.every(a => s.rep[a[0]]);
        v.innerHTML = tete('nac', '🔌 Centre de contrôle des accès réseau', 'Tout ce qui se branche sur une prise ou le Wi-Fi du hangar passe par le contrôle d\'accès réseau (NAC). Le commutateur demande une identité (802.1X avec un certificat, ou à défaut l\'adresse MAC), vérifie la conformité, puis place l\'appareil dans le bon VLAN.') + bulle(msg) +
          `<div class="card"><h3>📥 Appareils en attente de connexion</h3>${APP.map(([id, n, d, bon, ex]) => { const r = s.rep[id]; return `<div class="nac-a ${r ? (r === bon ? 'bon' : 'faux') : ''}"><div><b>${n}</b><br><small>${d}</small></div><div>${r ? `<b>${r === bon ? '✔' : '✘'} ${VLANS.find(x => x[0] === bon)[1]}</b><br><small class="hint">${ex}</small>` : `<select data-a="${id}"><option value="">— affecter —</option>${VLANS.map(([k, l]) => `<option value="${k}">${l}</option>`).join('')}</select>`}</div></div>`; }).join('')}
            ${fini ? '<button class="btn" id="nac-rz">↺ Recommencer</button>' : ''}<p class="hint">Sans faute : ${s.parfait}</p></div>
          <div class="card"><h3>📘 Les trois questions du NAC</h3><ol><li><b>Qui es-tu ?</b> Un certificat 802.1X, ou l'adresse MAC pour les appareils qui ne savent pas faire mieux (moins fiable : elle se copie).</li><li><b>Es-tu en bon état ?</b> Correctifs, antivirus, chiffrement du disque : c'est le contrôle de posture.</li><li><b>Où as-tu le droit d'aller ?</b> Le VLAN et les règles de pare-feu qui vont avec. Une machine non conforme part en quarantaine, avec juste accès au serveur de mises à jour.</li></ol></div>`;
        H.$$('[data-a]', v).forEach(c => c.onchange = () => { if (!c.value) return; const s2 = lire(K, { rep: {}, parfait: 0 }); s2.rep[c.dataset.a] = c.value; if (APP.every(a => s2.rep[a[0]])) { const ok = APP.every(a => s2.rep[a[0]] === a[3]); if (ok) { s2.parfait++; earn('portier-nac'); gagner('nac', 10); log('NAC : 7 appareils affectés sans erreur'); } ecrire(K, s2); return draw(ok ? ['ok', '✔ Tous les appareils sont au bon endroit.'] : ['faute', 'Terminé avec des erreurs : lis les explications.']); } ecrire(K, s2); draw(); });
        const rz = H.$('#nac-rz', v); if (rz) rz.onclick = () => { const s2 = lire(K, {}); s2.rep = {}; ecrire(K, s2); draw(); };
      };
      draw();
    },
  });

  /* ======================= 25. POSTE DE SÉCURITÉ DES VISITEURS ======================= */
  const VIS = [['v1', 'Un livreur insiste pour remettre un colis « en mains propres » au data center.', 'refuser', 'Le colis est réceptionné à l\'accueil ou au quai ; un livreur n\'entre jamais en zone sensible.', '📦'],
    ['v2', 'Un technicien en gilet fluo dit être « envoyé par le siège » pour la climatisation, sans ticket d\'intervention.', 'verifier', 'Le gilet ne prouve rien. On rappelle le service concerné via un numéro connu, pas celui donné par le visiteur.', '🦺'],
    ['v3', 'Une auditrice a rendez-vous avec Agnès, son nom figure sur la liste du jour et sa pièce d\'identité correspond.', 'accueillir', 'Rendez-vous vérifié : badge visiteur, hôte prévenu, accompagnement permanent.', '🧑‍💼'],
    ['v4', 'Un homme chargé de cartons suit de près un employé pour passer la porte sans badger.', 'refuser', 'C\'est du talonnage (tailgating) : on l\'arrête poliment, chacun badge pour soi.', '📦'],
    ['v5', 'Un ancien employé revient « récupérer ses affaires » et connaît tout le monde.', 'verifier', 'Son accès a pris fin avec son contrat : on prévient son ancien responsable, qui lui apporte ses affaires à l\'accueil.', '👋'],
    ['v6', 'Une candidate arrive 20 minutes en avance pour un entretien prévu au planning.', 'accueillir', 'Rendez-vous réel : elle attend à l\'accueil avec un badge visiteur jusqu\'à l\'arrivée de son hôte.', '📝']];
  H.view('poste-visiteurs', {
    title: 'Poste de sécurité des visiteurs', icon: 'poste-visiteurs', sub: 'Accueil, vérifications et ingénierie sociale', zone: 'Installations de sécurité',
    render(v) {
      const K = 'h51-poste-visiteurs';
      const draw = msg => {
        const d = decisions(v, K, VIS, [['accueillir', '✅ Accueillir (badge visiteur)'], ['verifier', '📞 Vérifier d\'abord'], ['refuser', '⛔ Refuser l\'accès']], () => { earn('accueil-securite'); gagner('visiteurs', 10); log('Poste visiteurs : six situations bien gérées'); });
        v.innerHTML = tete('poste-visiteurs', '🛂 Poste de sécurité des visiteurs', 'Le premier filtre du hangar. Les attaquants comptent sur la politesse, l\'urgence et l\'uniforme pour entrer : l\'agent d\'accueil vérifie toujours par un autre canal, sans se laisser presser. Les badges visiteurs s\'impriment au Centre des accès.') + bulle(msg) + `<div class="card">${d.html}</div><div class="card"><h3>📏 Les règles du poste</h3><ul><li>Pas de rendez-vous vérifié, pas d'entrée.</li><li>On rappelle via un numéro de l'annuaire interne, jamais celui donné par le visiteur.</li><li>Un visiteur est accompagné en permanence et rend son badge à la sortie.</li><li>Chacun badge pour soi, même la direction.</li></ul><button class="btn" data-go="acces-centre">🗝️ Imprimer un badge visiteur</button></div>`;
        d.lier(draw); H.$$('[data-go]', v).forEach(b => b.onclick = () => { location.hash = b.dataset.go; });
      };
      draw();
    },
  });

  /* ======================= 26. SALLE DE CONTRÔLE DES ALARMES ======================= */
  const AL = [['P1', 'Incendie', 'Détecteur de fumée déclenché dans la salle des onduleurs', 'traiter'], ['P1', 'Intrusion', 'Porte du data center forcée, aucun badge présenté', 'traiter'], ['P2', 'Technique', 'Température salle serveurs : 31 °C et en hausse', 'traiter'], ['P2', 'Cyber', 'Le SOC signale un rançongiciel probable sur un poste', 'escalader'],
    ['P3', 'Technique', 'Filtre de ventilation encrassé zone 3', 'traiter'], ['P4', 'Intrusion', 'Détecteur du hall : agent d\'entretien connu, planning confirmé', 'acquitter'], ['P4', 'Technique', 'Alerte « porte ouverte » du local poubelles, capteur connu pour être défectueux', 'acquitter'], ['P3', 'Cyber', 'Échecs de connexion répétés sur le VPN depuis l\'étranger', 'escalader']];
  const PRIO = { P1: 1, P2: 2, P3: 3, P4: 4 };
  H.view('centrale-alarmes', {
    title: 'Salle de contrôle des alarmes', icon: 'centrale-alarmes', sub: 'Prioriser, traiter, escalader', zone: 'Installations de sécurité',
    render(v) {
      const K = 'h51-centrale-alarmes', D = { faits: [], fautes: 0, choix: null, total: 0 };
      const draw = msg => {
        const s = lire(K, D), file = melanger(AL.map((a, i) => [i, ...a]), 'al' + s.total), reste = file.filter(a => !s.faits.includes(a[0]));
        v.innerHTML = tete('centrale-alarmes', '🚨 Salle de contrôle des alarmes', 'Toutes les alarmes du site arrivent ici : incendie, intrusion, technique et cyber. Il faut d\'abord traiter la plus grave (P1), puis choisir la bonne suite : traiter sur place, escalader vers l\'équipe compétente, ou acquitter une fausse alarme connue.') + bulle(msg) +
          `<div class="stats"><div class="stat"><b>${reste.length}</b><span>alarmes en attente</span></div><div class="stat"><b>${s.fautes}</b><span>erreurs de priorité ou d'action</span></div><div class="stat"><b>${s.total}</b><span>services sans erreur</span></div></div>
          <div class="card"><h3>📟 File d'alarmes</h3>${reste.length ? reste.map(([i, p, t, txt]) => `<div class="ca-al ca-${p}"><span class="ca-p">${p}</span><div><b>${t}</b> · ${txt}</div>${s.choix === i ? `<div class="row" style="gap:5px;flex-wrap:wrap"><button class="btn" data-ac="traiter">🛠️ Traiter</button><button class="btn" data-ac="escalader">📞 Escalader</button><button class="btn" data-ac="acquitter">✅ Acquitter</button></div>` : `<button class="btn" data-pr="${i}">Prendre</button>`}</div>`).join('') : `<p>✔ File vide. ${s.fautes ? '' : 'Service parfait.'}</p><button class="btn" id="ca-n">🔁 Service suivant</button>`}</div>
          <p class="hint">Escalader, c'est confier à l'équipe qui sait faire (le SOC pour le cyber). Acquitter n'est permis que pour une cause connue et vérifiée. Le piège : à force d'acquitter, on finit par rater la vraie alarme (fatigue d'alerte).</p>`;
        H.$$('[data-pr]', v).forEach(b => b.onclick = () => { const s2 = lire(K, D), i = +b.dataset.pr, min = Math.min(...reste.map(a => PRIO[a[1]])); if (PRIO[AL[i][0]] > min) { s2.fautes++; ecrire(K, s2); return draw(['faute', `✘ Il reste une alarme ${'P' + min} : elle passe avant.`]); } s2.choix = i; ecrire(K, s2); draw(); });
        H.$$('[data-ac]', v).forEach(b => b.onclick = () => { const s2 = lire(K, D), a = AL[s2.choix]; let m = null; if (b.dataset.ac !== a[3]) { s2.fautes++; m = ['faute', `✘ Pour « ${a[2]} », il fallait : ${a[3]}.`]; } else m = ['ok', `✔ ${a[3][0].toUpperCase() + a[3].slice(1)} : bonne réponse.`]; s2.faits.push(s2.choix); s2.choix = null; if (s2.faits.length === AL.length && !s2.fautes) { earn('operateur-alarmes'); gagner('alarmes-' + jour(), 10); log('Alarmes : service sans erreur'); } ecrire(K, s2); draw(m); });
        const n = H.$('#ca-n', v); if (n) n.onclick = () => { const s2 = lire(K, D); if (!s2.fautes) s2.total++; s2.faits = []; s2.fautes = 0; s2.choix = null; ecrire(K, s2); draw(); };
      };
      draw();
    },
  });

  /* ======================= 27. INCIDENTS PHYSIQUES ======================= */
  const SCEN = [['eau', '💧 Fuite d\'eau au-dessus de la salle serveurs', ['Couper l\'arrivée d\'eau du secteur', 'Prévenir l\'équipe technique et le SOC', 'Protéger les baies exposées (bâches) sans toucher aux équipements sous tension', 'Basculer les services critiques si une baie doit être arrêtée', 'Noter l\'heure et les actions dans la main courante', 'Faire constater les dégâts et réparer la cause']],
    ['vol', '💻 Vol d\'un ordinateur portable dans un bureau', ['Recueillir les faits : quoi, où, quand, qui l\'a vu', 'Désactiver les comptes et révoquer les accès de l\'appareil', 'Déclencher l\'effacement à distance si possible', 'Visionner les caméras et le journal des badges', 'Déposer plainte et prévenir l\'assurance', 'Évaluer la fuite de données (disque chiffré ou non ?)']],
    ['porte', '🚪 Porte coupe-feu du couloir trouvée bloquée ouverte par une cale', ['Retirer la cale et vérifier la fermeture automatique', 'Chercher pourquoi elle était calée (passage de chariots ?)', 'Vérifier les caméras : quelqu\'un est-il entré par là ?', 'Noter l\'événement dans la main courante', 'Proposer une solution durable (ventouse reliée à l\'alarme incendie)']],
    ['coupure', '⚡ Coupure électrique d\'une aile', ['Vérifier que les onduleurs et le groupe ont pris le relais', 'Faire le tour des ascenseurs : personne bloquée ?', 'Prévenir les équipes de l\'aile', 'Identifier la cause avec la sous-station', 'Rétablir et noter la durée dans la main courante']]];
  H.view('incidents-physiques', {
    title: 'Centre de gestion des incidents physiques', icon: 'incidents-physiques', sub: 'Main courante et procédures', zone: 'Installations de sécurité',
    render(v) {
      const K = 'h51-incidents-physiques';
      let sc = SCEN[0][0];
      const draw = msg => {
        const s = lire(K, { mc: [], faits: {} }), S = SCEN.find(x => x[0] === sc);
        const o = ordre(v, 'h51-ip-' + sc, S[2], () => { const s2 = lire(K, { mc: [], faits: {} }); s2.faits[sc] = 1; s2.mc.unshift({ t: Date.now(), txt: `Exercice « ${S[1].slice(2)} » : procédure appliquée.` }); ecrire(K, s2); gagner('ip-' + sc, 6); log(`Incidents physiques : ${S[1].slice(2)}`); if (Object.keys(s2.faits).length === SCEN.length) earn('main-courante'); });
        v.innerHTML = tete('incidents-physiques', '🧯 Centre de gestion des incidents physiques', 'Les incidents qui ne viennent pas d\'un clavier : fuite d\'eau, vol, porte forcée, coupure électrique. Chaque scénario a sa procédure, et tout est consigné dans la main courante : un registre horodaté qui sert ensuite de preuve et de retour d\'expérience.') + bulle(msg) +
          `<div class="row" style="gap:6px;flex-wrap:wrap;margin-bottom:10px">${SCEN.map(([id, n]) => `<button class="btn ${id === sc ? 'primary' : ''}" data-sc="${id}">${s.faits[id] ? '✅ ' : ''}${n}</button>`).join('')}</div>
          <div class="grid2"><div class="card"><h3>${S[1]}</h3><p class="hint">Remets la procédure dans l'ordre.</p>${o.html}</div>
            <div class="card"><h3>📒 Main courante</h3><div class="row" style="gap:6px"><input id="ip-txt" placeholder="Nouvel événement…" style="flex:1"><button class="btn" id="ip-add">Ajouter</button></div><ul class="cm-fil">${s.mc.slice(0, 12).map(e => `<li><b>${new Date(e.t).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</b> ${esc(e.txt)}</li>`).join('') || '<li class="hint">Aucune entrée.</li>'}</ul><p class="hint">Une bonne entrée dit quoi, où, quand, qui, et ce qui a été fait. On n'efface jamais : on corrige par une nouvelle ligne.</p></div></div>`;
        o.lier(draw);
        H.$$('[data-sc]', v).forEach(b => b.onclick = () => { sc = b.dataset.sc; draw(); });
        H.$('#ip-add', v).onclick = () => { const t = H.$('#ip-txt', v).value.trim(); if (!t) return; const s2 = lire(K, { mc: [] }); s2.mc.unshift({ t: Date.now(), txt: t }); ecrire(K, s2); draw(); };
      };
      draw();
    },
  });

  /* ======================= 28. SALLE DE CONFINEMENT INFORMATIQUE ======================= */
  const CAGES = [['C1', 'Poste RH-07', 'Rançongiciel suspecté'], ['C2', 'Clé USB trouvée', 'Contenu inconnu'], ['C3', 'Serveur web de test', 'Webshell découvert'], ['C4', '—', 'Libre']];
  H.view('confinement', {
    title: 'Salle de confinement informatique', icon: 'confinement', sub: 'Isoler, préserver les preuves, analyser', zone: 'Installations de sécurité',
    render(v) {
      const K = 'h51-confinement', r = rng('conf' + jour()), bad = Math.floor(r() * 3);
      const H0 = ['9f2c4e7a1b0d3f56', 'b41e07c9d2a85f13', '5d8a3c1e9b7f2046'], H1 = H0.map((h, i) => i === bad ? h.slice(0, 10) + 'e3' + h.slice(12) : h);
      const draw = msg => {
        const s = lire(K, { hash: '' });
        const o = ordre(v, 'h51-confinement-ordre', ['Débrancher le câble réseau (sans éteindre la machine)', 'Photographier et étiqueter la machine', 'Capturer la mémoire vive', 'Copier le disque avec un bloqueur d\'écriture', 'Calculer l\'empreinte (hash) de la copie', 'Remplir la fiche de chaîne de possession', 'Analyser la copie dans un bac à sable isolé', 'Réinstaller ou restaurer la machine d\'origine'], () => { earn('confinement'); gagner('conf-ordre', 10); log('Confinement : procédure de saisie appliquée'); });
        v.innerHTML = tete('confinement', '🧪 Salle de confinement informatique', 'Les machines suspectes arrivent ici, dans des cages blindées (cages de Faraday) sans aucun réseau. Le principe : isoler sans détruire les preuves. On n\'éteint pas une machine infectée, car la mémoire vive contient souvent les clés et les traces de l\'attaque.') + bulle(msg) +
          `<div class="cf-cages">${CAGES.map(([id, n, e]) => `<div class="card cf-cage ${n === '—' ? 'libre' : ''}"><b>🔒 ${id}</b><span>${n}</span><small class="hint">${e}</small></div>`).join('')}</div>
          <div class="grid2"><div class="card"><h3>📋 Procédure de saisie</h3>${o.html}</div>
            <div class="card"><h3>#️⃣ Vérifier l'intégrité des copies</h3><p class="hint">On compare l'empreinte calculée à la saisie et celle recalculée avant l'analyse. Si elles diffèrent, la copie a été modifiée : elle ne vaut plus comme preuve.</p><table class="sc-tab"><tr><th>Copie</th><th>Hash à la saisie</th><th>Hash avant analyse</th><th></th></tr>${CAGES.slice(0, 3).map(([id, n], i) => `<tr><td>${id} · ${n}</td><td><code>${H0[i]}</code></td><td><code>${H1[i]}</code></td><td><button class="btn" data-h="${i}">⚠ Altérée</button></td></tr>`).join('')}</table>${s.hash === jour() ? '<p>✅ Copie altérée repérée aujourd\'hui.</p>' : ''}</div></div>`;
        o.lier(draw);
        H.$$('[data-h]', v).forEach(b => b.onclick = () => { if (+b.dataset.h !== bad) return draw(['faute', '✘ Ces deux empreintes sont identiques : compare-les caractère par caractère.']); const s2 = lire(K, {}); s2.hash = jour(); ecrire(K, s2); gagner('hash-' + jour(), 6); earn('integrite'); log('Confinement : copie altérée repérée par son hash'); draw(['ok', '✔ Bien vu : deux caractères diffèrent. Il faut refaire la copie depuis l\'original.']); });
      };
      draw();
    },
  });

  /* ======================= 29. VÉRIFICATION DES ÉQUIPEMENTS ======================= */
  const EQ = [['e1', 'Une clé USB trouvée sur le parking, étiquetée « Salaires 2027 ».', 'detruire', 'Classique de l\'ingénierie sociale : on ne la branche jamais. Elle part au confinement ou à la destruction.', '🔑'],
    ['e2', 'Le portable d\'un commercial, de retour d\'un salon à l\'étranger, a été laissé à l\'hôtel.', 'analyser', 'Il a pu être manipulé : contrôle à la station blanche, vérification de l\'intégrité du système avant de le reconnecter.', '💻'],
    ['e3', 'Un commutateur neuf livré avec le scellé du carton déchiré.', 'analyser', 'Possible interception dans la chaîne logistique : on vérifie le numéro de série auprès du fabricant et le firmware avant installation.', '📦'],
    ['e4', 'Un câble USB-C offert sur un stand, avec une petite bosse près de la prise.', 'detruire', 'Certains câbles piégés cachent un microcontrôleur qui tape des commandes. Dans le doute, on ne l\'utilise pas.', '🔌'],
    ['e5', 'Un disque neuf commandé chez le fournisseur habituel, scellé intact, numéro de série conforme au bon de livraison.', 'accepter', 'Tout est cohérent : il entre au stock, comme d\'habitude.', '💽'],
    ['e6', 'Un firmware de pare-feu téléchargé : son hash SHA-256 correspond à celui publié par l\'éditeur.', 'accepter', 'La vérification du hash publié par l\'éditeur prouve que le fichier n\'a pas été modifié.', '🧩']];
  H.view('verif-equipements', {
    title: 'Poste de vérification des équipements', icon: 'verif-equipements', sub: 'Matériel entrant, station blanche et intégrité', zone: 'Installations de sécurité',
    render(v) {
      const K = 'h51-verif-equip';
      const draw = msg => {
        const d = decisions(v, K, EQ, [['accepter', '✅ Accepter'], ['analyser', '🔬 Station blanche'], ['detruire', '🗑️ Écarter / détruire']], () => { earn('controle-materiel'); gagner('verif-equip', 10); log('Vérification des équipements : six décisions justes'); });
        v.innerHTML = tete('verif-equipements', '🔎 Poste de vérification des équipements', 'Tout matériel qui entre dans le hangar passe ici. Une clé USB, un câble ou un équipement réseau peut être piégé avant même d\'arriver. La « station blanche » est un poste isolé qui analyse les supports amovibles avant qu\'ils touchent le réseau.') + bulle(msg) + `<div class="card">${d.html}</div>`;
        d.lier(draw);
      };
      draw();
    },
  });

  /* ======================= 30. PROTECTION DES DONNÉES ======================= */
  const DOCS = [['d1', 'Plaquette de présentation du hangar', 'public'], ['d2', 'Planning de la cafétéria', 'interne'], ['d3', 'Fichier des salaires', 'confidentiel'], ['d4', 'Clés privées de l\'autorité de certification', 'secret'], ['d5', 'Rapport de pentest d\'un client', 'confidentiel'], ['d6', 'Organigramme interne', 'interne'], ['d7', 'Communiqué de presse publié', 'public'], ['d8', 'Mots de passe du coffre-fort numérique de secours', 'secret']];
  const NIV = [['public', '🟢 Public'], ['interne', '🔵 Interne'], ['confidentiel', '🟠 Confidentiel'], ['secret', '🔴 Secret']];
  H.view('protection-donnees', {
    title: 'Centre de protection des données', icon: 'protection-donnees', sub: 'Classification, sauvegardes 3-2-1 et RGPD', zone: 'Installations de sécurité',
    render(v) {
      const K = 'h51-protection-donnees';
      const draw = msg => {
        const s = lire(K, { cl: {}, copies: 1, supports: 1, horsSite: false, horsLigne: false });
        const ok321 = s.copies >= 3 && s.supports >= 2 && s.horsSite, fini = DOCS.every(d => s.cl[d[0]]);
        v.innerHTML = tete('protection-donnees', '🗄️ Centre de protection des données', 'On ne protège bien que ce qu\'on a classé : chaque donnée reçoit un niveau (public, interne, confidentiel, secret) qui décide qui y accède, si elle est chiffrée et comment elle est sauvegardée. Les données personnelles relèvent en plus du RGPD.') + bulle(msg) +
          `<div class="grid2"><div class="card"><h3>🏷️ Classer les données</h3>${DOCS.map(([id, n, b]) => { const r = s.cl[id]; return `<div class="pd-d ${r ? (r === b ? 'bon' : 'faux') : ''}"><span>${n}</span><select data-cl="${id}"><option value="">—</option>${NIV.map(([k, l]) => `<option value="${k}" ${r === k ? 'selected' : ''}>${l}</option>`).join('')}</select></div>`; }).join('')}<p class="hint">${fini ? `${DOCS.filter(d => s.cl[d[0]] === d[2]).length} / ${DOCS.length} bien classées.` : 'Secret : sa fuite mettrait le hangar en danger. Confidentiel : préjudice grave ou données personnelles sensibles.'}</p></div>
            <div class="card"><h3>💾 Règle de sauvegarde 3-2-1</h3><label class="sx-l">Nombre de copies (original compris) : <b>${s.copies}</b><input type="range" min="1" max="4" value="${s.copies}" data-k="copies"></label><label class="sx-l">Types de supports différents : <b>${s.supports}</b><input type="range" min="1" max="3" value="${s.supports}" data-k="supports"></label>
              <label class="rc-l"><input type="checkbox" data-c="horsSite" ${s.horsSite ? 'checked' : ''}> Une copie dans un autre bâtiment ou un autre site</label><label class="rc-l"><input type="checkbox" data-c="horsLigne" ${s.horsLigne ? 'checked' : ''}> Une copie hors ligne ou immuable (contre les rançongiciels)</label>
              <p>${ok321 ? '✅ 3-2-1 respecté' : '❌ Pas encore : 3 copies, 2 supports, 1 hors site.'}${ok321 && s.horsLigne ? ' · ✅ et même 3-2-1-1 (copie hors ligne).' : ''}</p>
              <p class="hint">Une sauvegarde qu'on n'a jamais restaurée n'est qu'un espoir : testez la restauration régulièrement.</p></div></div>
          <div class="card"><h3>⚖️ RGPD en bref</h3><ul><li><b>Minimisation</b> : ne collecter que ce qui sert vraiment.</li><li><b>Durée de conservation</b> fixée à l'avance, puis suppression.</li><li><b>Registre des traitements</b> : qui traite quoi, pourquoi, combien de temps.</li><li>En cas de violation de données personnelles : notification à la CNIL dans les <b>72 heures</b> si elle présente un risque pour les personnes.</li></ul></div>`;
        H.$$('[data-cl]', v).forEach(c => c.onchange = () => { const s2 = lire(K, { cl: {} }); s2.cl[c.dataset.cl] = c.value; ecrire(K, s2); if (DOCS.every(d => s2.cl[d[0]] === d[2]) && gagner('classif', 8)) { earn('classificateur'); log('Protection des données : huit documents bien classés'); return draw(['ok', '✔ Classification parfaite.']); } draw(); });
        H.$$('[data-k]', v).forEach(c => c.oninput = () => { const s2 = lire(K, {}); s2[c.dataset.k] = +c.value; ecrire(K, s2); fin321(s2); draw(); });
        H.$$('[data-c]', v).forEach(c => c.onchange = () => { const s2 = lire(K, {}); s2[c.dataset.c] = c.checked; ecrire(K, s2); fin321(s2); draw(); });
        function fin321(s2) { if (s2.copies >= 3 && s2.supports >= 2 && s2.horsSite && s2.horsLigne && gagner('321', 8)) { earn('sauvegarde-3211'); log('Protection des données : stratégie 3-2-1-1 en place'); } }
      };
      draw();
    },
  });
})();
