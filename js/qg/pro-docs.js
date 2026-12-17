// Cabinet pro (1/2) : CV cyber, rapport de pentest, gestionnaire CVE, calculateur CVSS 3.1,
// gestionnaire de preuves, PCA/PRA, procédures et portfolio. Tout reste dans le navigateur.
(() => {
  const lire = (k, d) => { try { const x = JSON.parse(localStorage.getItem(k) || 'null'); return x == null ? structuredClone(d) : (Array.isArray(d) ? x : { ...structuredClone(d), ...x }); } catch { return structuredClone(d); } };
  const ecrire = (k, s) => { try { localStorage.setItem(k, JSON.stringify(s)); } catch {} };
  const C = '#2bb3a3', esc = s => H.esc(String(s ?? ''));
  const tete = (t, p, c = C) => `<div class="room-head"><div><div class="stencil" style="color:${c}">💼 Cabinet pro</div><h1>${t}</h1><p>${p}</p></div>${H.banner(location.hash.slice(1), c)}</div>`;
  const uid = () => Math.random().toString(36).slice(2, 9);
  const auj = () => new Date().toISOString().slice(0, 10);
  function telecharger(nom, txt, type = 'text/markdown') {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: type + ';charset=utf-8' })); a.download = nom;
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 800);
  }
  // mini Markdown -> HTML (titres, listes, tableaux, gras, code)
  function md2html(md) {
    const inl = t => esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`([^`]+)`/g, '<code>$1</code>');
    const L = md.split('\n'), out = []; let i = 0;
    while (i < L.length) {
      const l = L[i];
      if (/^\|/.test(l)) { const rows = []; while (i < L.length && /^\|/.test(L[i])) { if (!/^\|\s*-/.test(L[i])) rows.push(L[i].replace(/^\||\|$/g, '').split('|').map(c => c.trim())); i++; } out.push('<table>' + rows.map((r, j) => '<tr>' + r.map(c => j ? `<td>${inl(c)}</td>` : `<th>${inl(c)}</th>`).join('') + '</tr>').join('') + '</table>'); continue; }
      if (/^\s*[-*] /.test(l)) { const it = []; while (i < L.length && /^\s*[-*] /.test(L[i])) it.push(L[i++].replace(/^\s*[-*] /, '')); out.push('<ul>' + it.map(x => `<li>${inl(x)}</li>`).join('') + '</ul>'); continue; }
      if (/^\d+\. /.test(l)) { const it = []; while (i < L.length && /^\d+\. /.test(L[i])) it.push(L[i++].replace(/^\d+\. /, '')); out.push('<ol>' + it.map(x => `<li>${inl(x)}</li>`).join('') + '</ol>'); continue; }
      const h = l.match(/^(#{1,4}) (.*)/); if (h) out.push(`<h${h[1].length}>${inl(h[2])}</h${h[1].length}>`);
      else if (/^> /.test(l)) out.push(`<blockquote>${inl(l.slice(2))}</blockquote>`);
      else if (l.trim()) out.push(`<p>${inl(l)}</p>`);
      i++;
    }
    return out.join('\n');
  }
  const DOC_CSS = `body{font:14px/1.5 system-ui,Segoe UI,Arial,sans-serif;color:#1d232b;max-width:820px;margin:28px auto;padding:0 20px}h1{font-size:24px;border-bottom:3px solid ${C};padding-bottom:6px}h2{font-size:17px;color:#16786e;margin-top:22px}h3{font-size:15px}table{border-collapse:collapse;width:100%;margin:8px 0}th,td{border:1px solid #c9d1d9;padding:5px 7px;text-align:left;vertical-align:top;font-size:13px}th{background:#eef5f4}code{background:#f1f3f5;padding:1px 4px;border-radius:3px}blockquote{border-left:3px solid ${C};margin:8px 0;padding:4px 10px;color:#555}.pied{margin-top:30px;font-size:11px;color:#888}@media print{body{margin:0}}`;
  const docHTML = (titre, corps) => `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><title>${esc(titre)}</title><style>${DOC_CSS}</style></head><body>${corps}<p class="pied">Généré dans le navigateur par le Cabinet pro du Hangar 51.</p></body></html>`;
  function imprimer(html) {
    const f = document.createElement('iframe'); f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0'; document.body.appendChild(f);
    f.contentDocument.open(); f.contentDocument.write(html); f.contentDocument.close();
    setTimeout(() => { try { f.contentWindow.focus(); f.contentWindow.print(); } catch {} setTimeout(() => f.remove(), 2000); }, 300);
  }
  const KG = 'h51-pro-gains';
  const gagner = (cle, n) => { const g = lire(KG, {}); if (g[cle]) return false; g[cle] = n; ecrire(KG, g); return true; };
  const gains = () => Object.values(lire(KG, {})).reduce((a, x) => a + x, 0);
  const log = t => H.journal?.log('pro', t);
  const earn = id => H.journal?.earn(id);
  // lie les champs [data-k] à un objet ; maj() redessine seulement l'aperçu (le focus reste)
  const lier = (v, s, save, maj) => H.$$('[data-k]', v).forEach(i => { const ev = i.tagName === 'SELECT' || i.type === 'checkbox' ? 'onchange' : 'oninput'; i[ev] = () => { s[i.dataset.k] = i.type === 'checkbox' ? i.checked : i.value; save(); maj && maj(); }; });
  const fld = (k, lab, val, opt = {}) => opt.area ? `<label class="pro-f ${opt.cls || ''}"><span>${lab}</span><textarea data-k="${k}" rows="${opt.rows || 3}" placeholder="${esc(opt.ph || '')}">${esc(val)}</textarea></label>`
    : opt.sel ? `<label class="pro-f ${opt.cls || ''}"><span>${lab}</span><select data-k="${k}">${opt.sel.map(([a, b]) => `<option value="${a}" ${a == val ? 'selected' : ''}>${b}</option>`).join('')}</select></label>`
      : `<label class="pro-f ${opt.cls || ''}"><span>${lab}</span><input data-k="${k}" type="${opt.type || 'text'}" value="${esc(val)}" placeholder="${esc(opt.ph || '')}"></label>`;
  const bulle = msg => msg ? `<div class="rp-bulle rpb-${msg[0]}">${msg[1]}</div>` : '';
  H.pro = { lire, ecrire, tete, telecharger, md2html, docHTML, imprimer, gagner, gains, log, earn, lier, fld, bulle, uid, auj, esc, C };

  /* ======================= 38. CALCULATEUR CVSS 3.1 ======================= */
  const MET = [
    ['AV', 'Vecteur d\'attaque', [['N', 'Réseau', .85], ['A', 'Adjacent', .62], ['L', 'Local', .55], ['P', 'Physique', .2]], 'D\'où l\'attaquant doit-il agir ? Plus c\'est lointain, plus c\'est grave.'],
    ['AC', 'Complexité', [['L', 'Faible', .77], ['H', 'Élevée', .44]], 'Faut-il des conditions particulières hors du contrôle de l\'attaquant (course, configuration rare) ?'],
    ['PR', 'Privilèges requis', [['N', 'Aucun', .85], ['L', 'Faibles', .62], ['H', 'Élevés', .27]], 'De quel compte l\'attaquant a-t-il besoin avant l\'attaque ?'],
    ['UI', 'Interaction utilisateur', [['N', 'Aucune', .85], ['R', 'Requise', .62]], 'Une victime doit-elle cliquer, ouvrir, visiter ?'],
    ['S', 'Portée', [['U', 'Inchangée', 0], ['C', 'Changée', 1]], 'L\'impact dépasse-t-il le composant vulnérable (ex. évasion d\'un bac à sable, XSS touchant le navigateur) ?'],
    ['C', 'Confidentialité', [['H', 'Haute', .56], ['L', 'Basse', .22], ['N', 'Aucune', 0]], 'Quelles données l\'attaquant peut-il lire ?'],
    ['I', 'Intégrité', [['H', 'Haute', .56], ['L', 'Basse', .22], ['N', 'Aucune', 0]], 'Que peut-il modifier ?'],
    ['A', 'Disponibilité', [['H', 'Haute', .56], ['L', 'Basse', .22], ['N', 'Aucune', 0]], 'Peut-il rendre le service indisponible ?'],
  ];
  const roundup = x => { const n = Math.round(x * 100000); return n % 10000 === 0 ? n / 100000 : (Math.floor(n / 10000) + 1) / 10; };
  function cvss(m) {
    const g = (k) => { const def = MET.find(x => x[0] === k); const o = def[2].find(o => o[0] === m[k]); return o ? o[2] : null; };
    if (MET.some(([k]) => !m[k] || g(k) === null)) return null;
    const ch = m.S === 'C', pr = m.PR === 'N' ? .85 : m.PR === 'L' ? (ch ? .68 : .62) : (ch ? .5 : .27);
    const iss = 1 - (1 - g('C')) * (1 - g('I')) * (1 - g('A'));
    const imp = ch ? 7.52 * (iss - .029) - 3.25 * Math.pow(iss - .02, 15) : 6.42 * iss;
    const exp = 8.22 * g('AV') * g('AC') * pr * g('UI');
    const score = imp <= 0 ? 0 : ch ? roundup(Math.min(1.08 * (imp + exp), 10)) : roundup(Math.min(imp + exp, 10));
    return { score, imp: Math.max(0, imp), exp, sev: severite(score) };
  }
  function severite(s) { return s === 0 ? ['Aucune', '#8a94a6'] : s < 4 ? ['Faible', '#6fcf7f'] : s < 7 ? ['Moyenne', '#f2c94c'] : s < 9 ? ['Élevée', '#f2994a'] : ['Critique', '#eb5757']; }
  const vecteur = m => 'CVSS:3.1/' + MET.map(([k]) => `${k}:${m[k]}`).join('/');
  function parse(v) { const m = {}; String(v || '').replace(/^CVSS:3\.[01]\//, '').split('/').forEach(p => { const [k, x] = p.split(':'); if (k && x) m[k.trim()] = x.trim().toUpperCase(); }); return m; }
  const scoreVect = v => cvss(parse(v));
  H.cvss = { calc: cvss, parse, vecteur, scoreVect, severite };

  const SCEN = [
    ['sqli', 'Le formulaire de connexion d\'une boutique en ligne fictive est vulnérable à une injection SQL. Sans compte, on peut lire et modifier toute la base clients. Le site reste en ligne.', 'AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:N'],
    ['xss', 'Un utilisateur connecté place un script dans son profil. Quand un administrateur consulte ce profil, le script s\'exécute dans son navigateur et peut lire et modifier un peu de contenu de sa session.', 'AV:N/AC:L/PR:L/UI:R/S:C/C:L/I:L/A:N'],
    ['usb', 'Un équipement réseau a un port console accessible en façade. En s\'y branchant, on obtient un shell administrateur sans mot de passe, avec tous les droits.', 'AV:P/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H'],
    ['privesc', 'Sur un serveur, un utilisateur local sans privilège peut remplacer l\'exécutable d\'un service mal configuré et devenir administrateur complet de la machine.', 'AV:L/AC:L/PR:L/UI:N/S:U/C:H/I:H/A:H'],
  ];
  H.view('cvss', {
    title: 'Calculateur CVSS', icon: 'cvss', sub: 'Évaluer la criticité d\'une vulnérabilité', zone: 'Cabinet pro',
    render(v) {
      const K = 'h51-cvss', st = lire(K, { m: parse('AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H'), histo: [], scen: {}, mode: 'calc' });
      const pre = localStorage.getItem('h51-cvss-pre'); if (pre) { st.m = parse(pre); localStorage.removeItem('h51-cvss-pre'); }
      const save = () => ecrire(K, st);
      let sc = null, rep = {};
      const draw = msg => {
        const r = cvss(st.m), retour = localStorage.getItem('h51-cvss-retour');
        const grille = (m, attr) => MET.map(([k, n, opts, aide]) => `<div class="cv-met"><div><b>${n}</b> <small class="hint" style="margin:0">(${k})</small><div class="hint" style="margin:0">${aide}</div></div><div class="cv-opts">${opts.map(([c, l]) => `<button class="cv-o ${m[k] === c ? 'on' : ''}" data-${attr}="${k}:${c}">${l}</button>`).join('')}</div></div>`).join('');
        v.innerHTML = tete('Calculateur CVSS 3.1', 'Le Common Vulnerability Scoring System note la gravité technique d\'une vulnérabilité de 0 à 10. Choisis chaque métrique de base : le score, la sévérité et le vecteur se calculent avec les formules officielles de la spécification 3.1.') +
          `<div class="tabs"><button class="tab ${st.mode === 'calc' ? 'active' : ''}" data-mode="calc">🧮 Calculateur</button><button class="tab ${st.mode === 'scen' ? 'active' : ''}" data-mode="scen">🎯 Entraînement (${Object.keys(st.scen).length}/${SCEN.length})</button></div>${bulle(msg)}` +
          (st.mode === 'calc' ? `<div class="grid2"><div class="card">${grille(st.m, 'm')}</div>
          <div><div class="card cv-res" style="--sv:${r ? r.sev[1] : '#888'}"><div class="cv-score">${r ? r.score.toFixed(1) : '—'}</div><div class="cv-sev">${r ? r.sev[0] : 'incomplet'}</div>
            <div class="hint">Impact ${r ? r.imp.toFixed(2) : '—'} · Exploitabilité ${r ? r.exp.toFixed(2) : '—'}</div>
            <label class="pro-f"><span>Vecteur</span><input id="cv-vec" value="${esc(vecteur(st.m))}" spellcheck="false"></label>
            <div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn" id="cv-copier">📋 Copier</button><button class="btn" id="cv-garder">💾 Garder</button>${retour ? `<button class="btn primary" id="cv-retour">↩ Renvoyer au rapport</button>` : `<button class="btn" id="cv-rapport">📝 Nouveau constat</button>`}</div></div>
            <div class="card"><h3>Échelle</h3><div class="cv-echelle">${[['Aucune', '0'], ['Faible', '0,1–3,9'], ['Moyenne', '4,0–6,9'], ['Élevée', '7,0–8,9'], ['Critique', '9,0–10']].map(([n, x], i) => `<span style="--c:${['#8a94a6', '#6fcf7f', '#f2c94c', '#f2994a', '#eb5757'][i]}"><b>${n}</b>${x}</span>`).join('')}</div>
            <p class="hint">Le score de base ne dit pas tout : une faille exploitée activement (catalogue KEV de la CISA) ou un actif très exposé passe avant une faille notée plus haut mais théorique.</p></div>
            ${st.histo.length ? `<div class="card"><h3>Vecteurs gardés</h3><ul class="cm-fil">${st.histo.map((h, i) => `<li><a href="#" data-h="${i}"><code>${esc(h.v)}</code></a> <b>${h.s.toFixed(1)}</b> ${esc(h.n || '')}</li>`).join('')}</ul></div>` : ''}</div></div>`
            : `<div class="grid2"><div class="card"><h3>Scénarios</h3>${SCEN.map(([id, t], i) => `<button class="cv-sc ${sc === i ? 'on' : ''}" data-sc="${i}"><b>${st.scen[id] ? '✅' : '◻️'} Scénario ${i + 1}</b><span>${t.slice(0, 90)}…</span></button>`).join('')}<p class="hint">10 € à la boutique la première fois que tu trouves la bonne sévérité.</p></div>
            <div class="card">${sc === null ? '<p class="hint">Choisis un scénario à noter.</p>' : `<p>${SCEN[sc][1]}</p>${grille(rep, 'r')}<button class="btn primary" id="cv-verif">Vérifier</button>`}</div></div>`);
        H.$$('[data-mode]', v).forEach(b => b.onclick = () => { st.mode = b.dataset.mode; save(); draw(); });
        H.$$('[data-m]', v).forEach(b => b.onclick = () => { const [k, c] = b.dataset.m.split(':'); st.m[k] = c; save(); draw(); });
        H.$$('[data-r]', v).forEach(b => b.onclick = () => { const [k, c] = b.dataset.r.split(':'); rep[k] = c; draw(); });
        H.$$('[data-sc]', v).forEach(b => b.onclick = () => { sc = +b.dataset.sc; rep = {}; draw(); });
        H.$$('[data-h]', v).forEach(a => a.onclick = e => { e.preventDefault(); st.m = parse(st.histo[+a.dataset.h].v); save(); draw(); });
        const vec = H.$('#cv-vec', v); if (vec) vec.onchange = () => { const m = parse(vec.value); if (cvss(m)) { st.m = m; save(); draw(); } else draw(['ko', 'Vecteur incomplet ou mal formé. Exemple : CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H']); };
        const cp = H.$('#cv-copier', v); if (cp) cp.onclick = () => { navigator.clipboard?.writeText(vecteur(st.m)); H.toast?.('📋 Vecteur copié'); };
        const gd = H.$('#cv-garder', v); if (gd) gd.onclick = () => { const r2 = cvss(st.m); if (!r2) return; const n = prompt('Nom de cette vulnérabilité (facultatif) :', '') || ''; st.histo.unshift({ v: vecteur(st.m), s: r2.score, n }); st.histo.length = Math.min(st.histo.length, 12); save(); log(`CVSS : ${vecteur(st.m)} = ${r2.score}`); earn('evaluateur-cvss'); draw(['ok', '✔ Vecteur gardé.']); };
        const rt = H.$('#cv-retour', v); if (rt) rt.onclick = () => { const id = localStorage.getItem('h51-cvss-retour'); localStorage.removeItem('h51-cvss-retour'); H.pro.majFinding?.(id, { vecteur: vecteur(st.m) }); earn('evaluateur-cvss'); location.hash = 'rapport-pentest'; };
        const rp = H.$('#cv-rapport', v); if (rp) rp.onclick = () => { H.pro.ajouterFinding?.({ titre: 'Nouveau constat', vecteur: vecteur(st.m) }); location.hash = 'rapport-pentest'; };
        const vf = H.$('#cv-verif', v); if (vf) vf.onclick = () => {
          const r2 = cvss(rep); if (!r2) return draw(['ko', 'Choisis une valeur pour les 8 métriques.']);
          const [id, , att] = SCEN[sc], bon = scoreVect(att), diff = MET.filter(([k]) => parse(att)[k] !== rep[k]).map(([k, n]) => n);
          if (r2.sev[0] === bon.sev[0]) { const neuf = !st.scen[id]; st.scen[id] = 1; save(); if (neuf && gagner('cvss-' + id, 10)) H.toast?.('💶 +10 € à la boutique'); if (Object.keys(st.scen).length === SCEN.length) earn('cvss-entraine'); draw(['ok', `✔ Bonne sévérité : ${bon.sev[0]}. Ton score ${r2.score.toFixed(1)}, le corrigé ${bon.score.toFixed(1)} (<code>${att}</code>).${diff.length ? ' Métriques différentes : ' + diff.join(', ') + '.' : ' Vecteur identique !'}`]); }
          else draw(['ko', `✘ Tu obtiens ${r2.score.toFixed(1)} (${r2.sev[0]}). Relis le scénario : ${diff.length} métrique(s) à revoir.`]);
        };
      };
      draw();
    },
  });

  /* ======================= 37. GESTIONNAIRE CVE ======================= */
  const BASE_CVE = [
    ['CVE-2021-44228', 'Log4Shell', 'Apache Log4j 2', 'AV:N/AC:L/PR:N/UI:N/S:C/C:H/I:H/A:H', 1, 'Une chaîne journalisée contenant une recherche JNDI fait charger et exécuter du code distant.'],
    ['CVE-2014-0160', 'Heartbleed', 'OpenSSL', 'AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:N/A:N', 1, 'Lecture de la mémoire du serveur via l\'extension Heartbeat de TLS (clés, mots de passe).'],
    ['CVE-2019-0708', 'BlueKeep', 'Bureau à distance Windows (RDP)', 'AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H', 1, 'Exécution de code sans authentification sur le service RDP de vieux Windows.'],
    ['CVE-2014-6271', 'Shellshock', 'GNU Bash', 'AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H', 1, 'Des commandes placées après une définition de fonction dans une variable d\'environnement sont exécutées.'],
    ['CVE-2017-0144', 'EternalBlue', 'Windows SMBv1', 'AV:N/AC:H/PR:N/UI:N/S:U/C:H/I:H/A:H', 1, 'Exécution de code à distance via SMBv1, utilisée par WannaCry et NotPetya.'],
    ['CVE-2020-1472', 'Zerologon', 'Netlogon (contrôleur de domaine)', 'AV:N/AC:L/PR:N/UI:N/S:C/C:H/I:H/A:H', 1, 'Une faiblesse cryptographique de Netlogon permet de prendre le contrôle du domaine.'],
    ['CVE-2021-34527', 'PrintNightmare', 'Spouleur d\'impression Windows', 'AV:N/AC:L/PR:L/UI:N/S:U/C:H/I:H/A:H', 1, 'Un utilisateur authentifié peut faire exécuter du code avec les droits SYSTEM par le spouleur.'],
    ['CVE-2022-22965', 'Spring4Shell', 'Spring Framework', 'AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H', 1, 'Liaison de données abusive menant à l\'exécution de code sur certaines configurations.'],
    ['CVE-2023-34362', 'MOVEit', 'Progress MOVEit Transfer', 'AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H', 1, 'Injection SQL sur l\'application web, exploitée massivement pour voler des données.'],
    ['CVE-2023-4966', 'Citrix Bleed', 'Citrix NetScaler ADC / Gateway', 'AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:N/A:N', 1, 'Fuite de mémoire révélant des jetons de session réutilisables.'],
    ['CVE-2024-3094', 'Porte dérobée xz', 'XZ Utils 5.6.0 / 5.6.1', 'AV:N/AC:L/PR:N/UI:N/S:C/C:H/I:H/A:H', 0, 'Code malveillant glissé dans l\'archive de publication, visant sshd via liblzma.'],
  ];
  const STATUTS = [['analyser', '🔍 À analyser', '#56ccf2'], ['corriger', '🛠️ À corriger', '#f2994a'], ['corrige', '✅ Corrigé', '#6fcf7f'], ['accepte', '⚖️ Risque accepté', '#bb6bd9'], ['nc', '➖ Non concerné', '#8a94a6']];
  H.view('cve', {
    title: 'Gestionnaire CVE', icon: 'cve', sub: 'Rechercher, prioriser et suivre les vulnérabilités', zone: 'Cabinet pro',
    render(v) {
      const K = 'h51-cve', st = lire(K, { suivi: {}, perso: [], q: '', fsev: '', fst: '' }), save = () => ecrire(K, st);
      const tout = () => [...BASE_CVE.map(c => ({ id: c[0], nom: c[1], produit: c[2], vecteur: c[3], kev: !!c[4], desc: c[5], base: 1 })), ...st.perso];
      const prio = c => { const r = scoreVect(c.vecteur), s = st.suivi[c.id] || {}; return (r ? r.score : 0) + (c.kev ? 3 : 0) + (s.expose ? 2 : 0) - (['corrige', 'nc', 'accepte'].includes(s.statut) ? 20 : 0); };
      let ouvert = null;
      const draw = msg => {
        const L = tout().filter(c => { const r = scoreVect(c.vecteur), s = st.suivi[c.id] || {}; const q = st.q.toLowerCase(); return (!q || (c.id + c.nom + c.produit + c.desc).toLowerCase().includes(q)) && (!st.fsev || (r && r.sev[0] === st.fsev)) && (!st.fst || (s.statut || 'analyser') === st.fst); }).sort((a, b) => prio(b) - prio(a));
        const cpt = s => tout().filter(c => (st.suivi[c.id]?.statut || 'analyser') === s).length;
        v.innerHTML = tete('Gestionnaire CVE', 'Ta base de vulnérabilités : recherche, filtre, statut de traitement, actifs concernés. La liste est triée par priorité : score CVSS, +3 si la faille est exploitée activement (catalogue KEV de la CISA), +2 si l\'actif est exposé sur Internet. Les fiches de base sont de vraies CVE célèbres ; vérifie toujours les détails sur la NVD.') +
          `<div class="stats">${STATUTS.map(([k, n, c]) => `<div class="stat"><b style="color:${c}">${cpt(k)}</b><span>${n}</span></div>`).join('')}</div>${bulle(msg)}
          <div class="card row" style="gap:8px;flex-wrap:wrap"><input id="cve-q" placeholder="🔎 CVE, nom, produit…" value="${esc(st.q)}" style="flex:1;min-width:180px"><select id="cve-fsev"><option value="">Toutes sévérités</option>${['Critique', 'Élevée', 'Moyenne', 'Faible'].map(x => `<option ${st.fsev === x ? 'selected' : ''}>${x}</option>`).join('')}</select><select id="cve-fst"><option value="">Tous statuts</option>${STATUTS.map(([k, n]) => `<option value="${k}" ${st.fst === k ? 'selected' : ''}>${n}</option>`).join('')}</select><button class="btn" id="cve-add">➕ Ajouter une CVE</button><button class="btn" id="cve-csv">⬇ CSV</button></div>
          <div class="cve-liste">${L.map(c => { const r = scoreVect(c.vecteur), s = st.suivi[c.id] || {}, stt = STATUTS.find(x => x[0] === (s.statut || 'analyser')); return `<div class="cve-it ${ouvert === c.id ? 'ouvert' : ''}" style="--sv:${r ? r.sev[1] : '#888'}">
            <button class="cve-tete" data-o="${c.id}"><span class="cve-sc">${r ? r.score.toFixed(1) : '?'}</span><span><b>${esc(c.id)}</b> ${esc(c.nom)}<small>${esc(c.produit)}</small></span>${c.kev ? '<span class="tag" style="background:#eb575733;color:#eb5757">KEV</span>' : ''}<span class="tag" style="background:${stt[2]}33;color:${stt[2]}">${stt[1]}</span></button>
            ${ouvert === c.id ? `<div class="cve-det"><p>${esc(c.desc)}</p><p><code>${esc(c.vecteur)}</code> · ${r ? r.sev[0] : ''}</p>
              <div class="row" style="gap:8px;flex-wrap:wrap"><select data-st="${c.id}">${STATUTS.map(([k, n]) => `<option value="${k}" ${(s.statut || 'analyser') === k ? 'selected' : ''}>${n}</option>`).join('')}</select><label class="row" style="gap:4px"><input type="checkbox" data-ex="${c.id}" ${s.expose ? 'checked' : ''}> actif exposé sur Internet</label></div>
              <label class="pro-f"><span>Actifs concernés et notes</span><textarea data-note="${c.id}" rows="2" placeholder="srv-web-01, version 2.14…">${esc(s.note || '')}</textarea></label>
              <div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn" data-calc="${c.id}">🧮 Ouvrir dans CVSS</button><button class="btn" data-rap="${c.id}">📝 Ajouter au rapport</button><a class="btn" href="https://nvd.nist.gov/vuln/detail/${encodeURIComponent(c.id)}" target="_blank" rel="noopener">NVD ↗</a>${c.base ? '' : `<button class="btn" data-del="${c.id}">🗑️</button>`}</div></div>` : ''}</div>`; }).join('') || '<p class="hint">Aucune CVE ne correspond.</p>'}</div>`;
        const q = H.$('#cve-q', v); q.oninput = () => { st.q = q.value; save(); clearTimeout(q._t); q._t = setTimeout(() => { draw(); const n = H.$('#cve-q', v); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }, 350); };
        H.$('#cve-fsev', v).onchange = e => { st.fsev = e.target.value; save(); draw(); };
        H.$('#cve-fst', v).onchange = e => { st.fst = e.target.value; save(); draw(); };
        H.$$('[data-o]', v).forEach(b => b.onclick = () => { ouvert = ouvert === b.dataset.o ? null : b.dataset.o; draw(); });
        H.$$('[data-st]', v).forEach(s => s.onchange = () => { const id = s.dataset.st; (st.suivi[id] ||= {}).statut = s.value; save(); log(`CVE : ${id} → ${STATUTS.find(x => x[0] === s.value)[1]}`); if (s.value === 'corrige') earn('patcheur'); draw(); });
        H.$$('[data-ex]', v).forEach(s => s.onchange = () => { (st.suivi[s.dataset.ex] ||= {}).expose = s.checked; save(); draw(); });
        H.$$('[data-note]', v).forEach(t => t.oninput = () => { (st.suivi[t.dataset.note] ||= {}).note = t.value; save(); });
        H.$$('[data-calc]', v).forEach(b => b.onclick = () => { localStorage.setItem('h51-cvss-pre', tout().find(c => c.id === b.dataset.calc).vecteur); location.hash = 'cvss'; });
        H.$$('[data-rap]', v).forEach(b => b.onclick = () => { const c = tout().find(x => x.id === b.dataset.rap), s = st.suivi[c.id] || {}; H.pro.ajouterFinding({ titre: `${c.nom} (${c.id})`, vecteur: c.vecteur, actif: s.note || c.produit, desc: c.desc, reco: `Appliquer le correctif de l'éditeur pour ${c.produit}. En attendant, réduire l'exposition (filtrage, désactivation du composant).` }); draw(['ok', `✔ ${c.id} ajoutée au <a href="#rapport-pentest">rapport de pentest</a>.`]); });
        H.$$('[data-del]', v).forEach(b => b.onclick = () => { st.perso = st.perso.filter(c => c.id !== b.dataset.del); save(); draw(); });
        H.$('#cve-add', v).onclick = () => {
          const id = (prompt('Identifiant (CVE-AAAA-NNNN) :', 'CVE-') || '').trim().toUpperCase(); if (!/^CVE-\d{4}-\d{4,}$/.test(id)) return draw(['ko', 'Format attendu : CVE-2024-12345.']);
          if (tout().some(c => c.id === id)) return draw(['ko', 'Cette CVE est déjà dans la base.']);
          const nom = prompt('Nom court :', '') || id, produit = prompt('Produit concerné :', '') || '?', vec = prompt('Vecteur CVSS 3.1 :', 'CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H') || '';
          if (!scoreVect(vec)) return draw(['ko', 'Vecteur CVSS non valide.']);
          st.perso.push({ id, nom, produit, vecteur: vec.replace(/^CVSS:3\.[01]\//, ''), kev: confirm('Est-elle dans le catalogue KEV (exploitée activement) ?'), desc: prompt('Description :', '') || '' }); save(); ouvert = id; log(`CVE ajoutée : ${id}`); draw(['ok', '✔ CVE ajoutée.']);
        };
        H.$('#cve-csv', v).onclick = () => telecharger('cve-suivi.csv', 'id;nom;produit;score;severite;kev;statut;expose;notes\n' + tout().map(c => { const r = scoreVect(c.vecteur), s = st.suivi[c.id] || {}; return [c.id, c.nom, c.produit, r?.score, r?.sev[0], c.kev ? 'oui' : 'non', s.statut || 'analyser', s.expose ? 'oui' : 'non', (s.note || '').replace(/[\n;]/g, ' ')].join(';'); }).join('\n'), 'text/csv');
      };
      draw();
    },
  });

  /* ======================= 36. RAPPORT DE PENTEST ======================= */
  const KR = 'h51-rapport';
  const RDEF = { client: 'Valdorne Logistique (fictif)', titre: 'Test d\'intrusion de l\'application web', auditeur: '', debut: auj(), fin: auj(), perimetre: 'https://app.valdorne.example\n198.51.100.10–20', methodo: 'OWASP WSTG, PTES', contexte: 'Test en boîte grise avec un compte utilisateur standard.', findings: [] };
  const rload = () => lire(KR, RDEF), rsave = s => ecrire(KR, s);
  const BIBLIO = [
    ['Injection SQL', 'AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:N', 'Le paramètre est concaténé directement dans une requête SQL.', 'Lecture et modification de toute la base de données.', 'Utiliser des requêtes préparées ; appliquer le moindre privilège au compte de base de données.'],
    ['XSS stockée', 'AV:N/AC:L/PR:L/UI:R/S:C/C:L/I:L/A:N', 'Une saisie utilisateur est réaffichée sans encodage dans une page vue par d\'autres.', 'Exécution de script dans le navigateur des victimes, vol de session possible.', 'Encoder les sorties selon le contexte ; ajouter une politique CSP ; cookies HttpOnly.'],
    ['Contrôle d\'accès défaillant (IDOR)', 'AV:N/AC:L/PR:L/UI:N/S:U/C:H/I:N/A:N', 'Changer l\'identifiant dans l\'URL donne accès aux objets d\'autres utilisateurs.', 'Accès aux données de tous les clients.', 'Vérifier côté serveur que l\'objet appartient à l\'utilisateur à chaque requête.'],
    ['Mots de passe faibles autorisés', 'AV:N/AC:L/PR:N/UI:N/S:U/C:L/I:L/A:N', 'La politique accepte des mots de passe courts et courants, sans limitation des tentatives.', 'Prise de contrôle de comptes par essais répétés.', 'Longueur minimale de 12 caractères, liste de mots de passe interdits, limitation des tentatives, MFA.'],
    ['TLS obsolète', 'AV:N/AC:H/PR:N/UI:N/S:U/C:L/I:N/A:N', 'Le serveur accepte TLS 1.0 et 1.1.', 'Affaiblissement de la confidentialité des échanges.', 'N\'autoriser que TLS 1.2 et 1.3 avec des suites modernes.'],
    ['En-têtes de sécurité manquants', 'AV:N/AC:H/PR:N/UI:R/S:U/C:L/I:N/A:N', 'Absence de Content-Security-Policy, HSTS et X-Content-Type-Options.', 'Facilite d\'autres attaques côté client.', 'Ajouter les en-têtes recommandés par l\'OWASP Secure Headers Project.'],
    ['Divulgation d\'informations', 'AV:N/AC:L/PR:N/UI:N/S:U/C:L/I:N/A:N', 'Les pages d\'erreur affichent la pile d\'exécution et les versions logicielles.', 'Aide l\'attaquant à cibler ses attaques.', 'Désactiver le mode débogage, afficher des erreurs génériques.'],
    ['Signature SMB non exigée', 'AV:A/AC:H/PR:N/UI:N/S:U/C:H/I:H/A:N', 'Les serveurs du domaine n\'exigent pas la signature SMB.', 'Relais d\'authentification possible depuis le réseau interne.', 'Exiger la signature SMB par stratégie de groupe.'],
  ];
  H.pro.ajouterFinding = f => { const s = rload(); s.findings.push({ id: uid(), titre: '', vecteur: 'AV:N/AC:L/PR:N/UI:N/S:U/C:N/I:N/A:N', actif: '', desc: '', impact: '', preuve: '', reco: '', statut: 'ouvert', ...f }); rsave(s); localStorage.setItem('h51-rapport-ouvert', s.findings.at(-1).id); };
  H.pro.majFinding = (id, p) => { const s = rload(), f = s.findings.find(x => x.id === id); if (f) Object.assign(f, p); rsave(s); localStorage.setItem('h51-rapport-ouvert', id); };
  H.pro.rapportStats = () => rload().findings.length;
  function rapportMD(s) {
    const F = s.findings.map(f => ({ ...f, r: scoreVect(f.vecteur) })).sort((a, b) => (b.r?.score || 0) - (a.r?.score || 0));
    const n = k => F.filter(f => f.r?.sev[0] === k).length, max = F[0]?.r;
    return `# ${s.titre}\n\n**Client :** ${s.client}  \n**Auditeur :** ${s.auditeur || '—'}  \n**Période :** du ${s.debut} au ${s.fin}  \n**Méthodologie :** ${s.methodo}\n\n> Document confidentiel. Exercice réalisé dans le Hangar 51 : client et constats fictifs.\n\n## 1. Synthèse\n\n${s.contexte}\n\n${F.length} constat(s) : ${['Critique', 'Élevée', 'Moyenne', 'Faible'].map(k => `${n(k)} ${k.toLowerCase()}`).join(', ')}. Niveau de risque global : **${max ? max.sev[0] : 'aucun'}**.\n\n| # | Constat | Sévérité | CVSS | Statut |\n|---|---|---|---|---|\n${F.map((f, i) => `| ${i + 1} | ${f.titre || '(sans titre)'} | ${f.r?.sev[0] || '?'} | ${f.r?.score.toFixed(1) || '?'} | ${f.statut} |`).join('\n')}\n\n## 2. Périmètre\n\n${s.perimetre.split('\n').filter(Boolean).map(l => `- ${l}`).join('\n')}\n\n## 3. Constats détaillés\n\n${F.map((f, i) => `### 3.${i + 1} ${f.titre || '(sans titre)'}\n\n| Sévérité | Score | Vecteur | Actif |\n|---|---|---|---|\n| ${f.r?.sev[0] || '?'} | ${f.r?.score.toFixed(1) || '?'} | \`CVSS:3.1/${f.vecteur.replace(/^CVSS:3\.[01]\//, '')}\` | ${f.actif || '—'} |\n\n**Description.** ${f.desc || '—'}\n\n**Impact.** ${f.impact || '—'}\n\n**Preuve.** ${f.preuve || '—'}\n\n**Recommandation.** ${f.reco || '—'}\n`).join('\n')}\n## 4. Plan de remédiation\n\n${F.map((f, i) => `${i + 1}. ${f.r && f.r.score >= 9 ? 'Immédiat' : f.r && f.r.score >= 7 ? 'Sous 30 jours' : f.r && f.r.score >= 4 ? 'Sous 90 jours' : 'Prochaine maintenance'} : ${f.titre}`).join('\n')}\n`;
  }
  H.view('rapport-pentest', {
    title: 'Générateur de rapports pentest', icon: 'rapport-pentest', sub: 'Produire un rapport structuré', zone: 'Cabinet pro',
    render(v) {
      const s = rload(), save = () => rsave(s);
      let ouvert = localStorage.getItem('h51-rapport-ouvert'); localStorage.removeItem('h51-rapport-ouvert');
      const draw = msg => {
        const F = s.findings, f = F.find(x => x.id === ouvert);
        v.innerHTML = tete('Générateur de rapports pentest', 'Remplis le contexte, ajoute tes constats (de zéro, depuis la bibliothèque ou depuis le gestionnaire CVE), note-les avec le calculateur CVSS : le rapport se construit tout seul, avec la synthèse, le tableau des constats et le plan de remédiation.') + bulle(msg) +
          `<div class="grid2"><div class="card"><h3>📄 Contexte</h3><div class="pro-form">${fld('client', 'Client', s.client)}${fld('titre', 'Titre', s.titre)}${fld('auditeur', 'Auditeur', s.auditeur, { ph: 'Ton nom' })}${fld('methodo', 'Méthodologie', s.methodo)}${fld('debut', 'Début', s.debut, { type: 'date' })}${fld('fin', 'Fin', s.fin, { type: 'date' })}${fld('perimetre', 'Périmètre (une ligne par cible)', s.perimetre, { area: 1, cls: 'large' })}${fld('contexte', 'Contexte et synthèse', s.contexte, { area: 1, cls: 'large' })}</div></div>
          <div class="card"><h3>🐞 Constats (${F.length})</h3>${F.map((x, i) => { const r = scoreVect(x.vecteur); return `<div class="rp-f ${x.id === ouvert ? 'on' : ''}" style="--sv:${r ? r.sev[1] : '#888'}"><button data-f="${x.id}"><span class="cve-sc">${r ? r.score.toFixed(1) : '?'}</span>${esc(x.titre || '(sans titre)')}</button><span><button class="icon-btn" data-up="${i}" title="Monter">▲</button><button class="icon-btn" data-sup="${x.id}" title="Supprimer">🗑️</button></span></div>`; }).join('') || '<p class="hint">Aucun constat pour l\'instant.</p>'}
            <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px"><button class="btn" id="rp-new">➕ Constat vide</button><select id="rp-bib"><option value="">📚 Depuis la bibliothèque…</option>${BIBLIO.map((b, i) => `<option value="${i}">${b[0]}</option>`).join('')}</select></div>
            <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:12px"><button class="btn primary" id="rp-print">🖨️ Imprimer / PDF</button><button class="btn" id="rp-md">⬇ Markdown</button><button class="btn" id="rp-json">⬇ JSON</button><label class="btn">⬆ Importer JSON<input type="file" id="rp-imp" accept=".json" hidden></label></div></div></div>
          ${f ? `<div class="card rp-ed"><h3>✏️ Constat : ${esc(f.titre || '(sans titre)')}</h3><div class="pro-form">${['titre:Titre', 'actif:Actif concerné'].map(x => { const [k, l] = x.split(':'); return `<label class="pro-f"><span>${l}</span><input data-fk="${k}" value="${esc(f[k])}"></label>`; }).join('')}
            <label class="pro-f"><span>Vecteur CVSS</span><div class="row" style="gap:6px"><input data-fk="vecteur" value="${esc(f.vecteur)}" style="flex:1"><button class="btn" id="rp-cvss">🧮</button></div></label>
            <label class="pro-f"><span>Statut</span><select data-fk="statut">${['ouvert', 'corrigé', 'accepté'].map(x => `<option ${f.statut === x ? 'selected' : ''}>${x}</option>`).join('')}</select></label>
            ${['desc:Description', 'impact:Impact', 'preuve:Preuve (requête, capture décrite…)', 'reco:Recommandation'].map(x => { const [k, l] = x.split(':'); return `<label class="pro-f large"><span>${l}</span><textarea data-fk="${k}" rows="3">${esc(f[k])}</textarea></label>`; }).join('')}</div><span id="rp-sc" class="hint"></span></div>` : ''}
          <div class="card"><h3>👁️ Aperçu</h3><div class="pro-apercu" id="rp-ap"></div></div>`;
        const ap = () => { H.$('#rp-ap', v).innerHTML = md2html(rapportMD(s)); const sc = H.$('#rp-sc', v); if (sc && f) { const r = scoreVect(f.vecteur); sc.textContent = r ? `Score ${r.score.toFixed(1)} · ${r.sev[0]}` : 'Vecteur incomplet'; } };
        lier(v, s, save, ap); ap();
        H.$$('[data-fk]', v).forEach(i => i[i.tagName === 'SELECT' ? 'onchange' : 'oninput'] = () => { f[i.dataset.fk] = i.value; save(); ap(); });
        H.$$('[data-f]', v).forEach(b => b.onclick = () => { ouvert = ouvert === b.dataset.f ? null : b.dataset.f; draw(); });
        H.$$('[data-sup]', v).forEach(b => b.onclick = () => { if (!confirm('Supprimer ce constat ?')) return; s.findings = s.findings.filter(x => x.id !== b.dataset.sup); save(); draw(); });
        H.$$('[data-up]', v).forEach(b => b.onclick = () => { const i = +b.dataset.up; if (i) { [s.findings[i - 1], s.findings[i]] = [s.findings[i], s.findings[i - 1]]; save(); draw(); } });
        H.$('#rp-new', v).onclick = () => { const x = { id: uid(), titre: 'Nouveau constat', vecteur: 'AV:N/AC:L/PR:N/UI:N/S:U/C:L/I:N/A:N', actif: '', desc: '', impact: '', preuve: '', reco: '', statut: 'ouvert' }; s.findings.push(x); ouvert = x.id; save(); draw(); };
        H.$('#rp-bib', v).onchange = e => { const b = BIBLIO[+e.target.value]; if (!b) return; const x = { id: uid(), titre: b[0], vecteur: b[1], actif: '', desc: b[2], impact: b[3], preuve: '', reco: b[4], statut: 'ouvert' }; s.findings.push(x); ouvert = x.id; save(); log(`Rapport pentest : constat « ${b[0]} » ajouté`); draw(); };
        const cv = H.$('#rp-cvss', v); if (cv) cv.onclick = () => { localStorage.setItem('h51-cvss-pre', f.vecteur); localStorage.setItem('h51-cvss-retour', f.id); location.hash = 'cvss'; };
        const fin = () => { log(`Rapport de pentest généré (${s.findings.length} constats)`); if (s.findings.length >= 3) earn('redacteur-pentest'); };
        H.$('#rp-print', v).onclick = () => { imprimer(docHTML(s.titre, md2html(rapportMD(s)))); fin(); };
        H.$('#rp-md', v).onclick = () => { telecharger('rapport-pentest.md', rapportMD(s)); fin(); };
        H.$('#rp-json', v).onclick = () => telecharger('rapport-pentest.json', JSON.stringify(s, null, 2), 'application/json');
        H.$('#rp-imp', v).onchange = async e => { try { const d = JSON.parse(await e.target.files[0].text()); if (!Array.isArray(d.findings)) throw 0; Object.assign(s, RDEF, d); save(); draw(['ok', '✔ Rapport importé.']); } catch { draw(['ko', 'Fichier JSON non reconnu.']); } };
      };
      draw();
    },
  });

  /* ======================= 35. CV CYBER ======================= */
  const KCV = 'h51-cv';
  const CVDEF = { nom: '', titre: 'Étudiant en cybersécurité, à la recherche d\'un stage', email: '', tel: '', ville: '', liens: '', resume: '', competences: '', certifs: '', experiences: '', formations: '', projets: '', langues: 'Français (natif)', theme: 'sobre' };
  const SUG_COMP = ['Pentest web', 'Analyse de logs', 'SIEM', 'Wireshark', 'Nmap', 'Burp Suite', 'Python', 'Bash', 'Linux', 'Windows / Active Directory', 'Réseaux TCP/IP', 'Cryptographie', 'OSINT', 'Forensic', 'Reverse engineering', 'DevSecOps', 'Docker', 'ISO 27001', 'Gestion des vulnérabilités', 'Rédaction de rapports'];
  const SUG_CERT = ['SecNumacadémie (ANSSI)', 'TryHackMe : parcours Pre Security', 'Root-Me', 'CompTIA Security+', 'eJPT', 'CCNA', 'ISO 27001 Foundation'];
  const lignes = t => String(t || '').split('\n').map(x => x.trim()).filter(Boolean);
  function cvCorps(s) {
    const comp = String(s.competences || '').split(',').map(x => x.trim()).filter(Boolean);
    const sec = (t, c) => c ? `<section><h2>${t}</h2>${c}</section>` : '';
    const parts = l => l.split('|').map(x => x.trim());
    return `<header class="cv-h"><h1>${esc(s.nom || 'Ton nom')}</h1><p class="cv-t">${esc(s.titre)}</p><p class="cv-c">${[s.ville, s.email, s.tel].filter(Boolean).map(esc).join(' · ')}</p>${lignes(s.liens).length ? `<p class="cv-c">${lignes(s.liens).map(esc).join(' · ')}</p>` : ''}</header>
      ${sec('Profil', s.resume ? `<p>${esc(s.resume)}</p>` : '')}
      ${sec('Compétences', comp.length ? `<p class="cv-chips">${comp.map(c => `<span>${esc(c)}</span>`).join('')}</p>` : '')}
      ${sec('Expériences', lignes(s.experiences).map(l => { const [p, po, e, d] = parts(l); return `<div class="cv-l"><b>${esc(po || l)}</b>${e ? ` — ${esc(e)}` : ''}<span>${esc(p || '')}</span>${d ? `<p>${esc(d)}</p>` : ''}</div>`; }).join(''))}
      ${sec('Projets', lignes(s.projets).map(l => { const [n, d, li] = parts(l); return `<div class="cv-l"><b>${esc(n)}</b>${li ? ` <span>${esc(li)}</span>` : ''}${d ? `<p>${esc(d)}</p>` : ''}</div>`; }).join(''))}
      ${sec('Formation', lignes(s.formations).map(l => { const [p, n, e] = parts(l); return `<div class="cv-l"><b>${esc(n || l)}</b>${e ? ` — ${esc(e)}` : ''}<span>${esc(n ? p : '')}</span></div>`; }).join(''))}
      ${sec('Certifications et plateformes', lignes(s.certifs).length ? `<ul>${lignes(s.certifs).map(c => `<li>${esc(c)}</li>`).join('')}</ul>` : '')}
      ${sec('Langues', s.langues ? `<p>${esc(s.langues)}</p>` : '')}`;
  }
  const CV_THEMES = { sobre: ['#1d232b', '#2bb3a3', '#fff'], terminal: ['#c8facc', '#39d353', '#0d1117'], bleu: ['#1b2a41', '#2f6fdf', '#fff'] };
  const cvCSS = th => { const [t, a, b] = CV_THEMES[th] || CV_THEMES.sobre; return `body{font:13px/1.45 system-ui,Segoe UI,Arial,sans-serif;color:${t};background:${b};max-width:780px;margin:24px auto;padding:0 22px;${th === 'terminal' ? 'font-family:ui-monospace,Consolas,monospace;' : ''}}h1{margin:0;font-size:26px}.cv-t{margin:2px 0;color:${a};font-weight:600;font-size:15px}.cv-c{margin:2px 0;opacity:.8}h2{font-size:13px;text-transform:uppercase;letter-spacing:.08em;color:${a};border-bottom:2px solid ${a};padding-bottom:3px;margin:16px 0 8px}.cv-chips span{display:inline-block;border:1px solid ${a};border-radius:10px;padding:1px 8px;margin:2px 3px 2px 0;font-size:12px}.cv-l{margin:0 0 8px}.cv-l span{float:right;opacity:.7;font-size:12px}.cv-l p{margin:2px 0 0}ul{margin:4px 0;padding-left:18px}@media print{body{margin:0}}`; };
  H.view('cv-cyber', {
    title: 'CV Cyber', icon: 'cv-cyber', sub: 'Créer un CV orienté cybersécurité', zone: 'Cabinet pro',
    render(v) {
      const s = lire(KCV, CVDEF), save = () => ecrire(KCV, s);
      const conseils = () => {
        const comp = String(s.competences).split(',').filter(x => x.trim()).length, R = [];
        if (!s.nom || !s.email) R.push(['ko', 'Ajoute ton nom et un moyen de contact.']);
        if ((s.resume || '').length < 80) R.push(['ko', 'Le profil doit dire en 2 ou 3 phrases ce que tu cherches (type de poste, durée, dates) et ce que tu sais faire.']);
        if (comp < 6) R.push(['ko', `Seulement ${comp} compétence(s) : vise 8 à 12 compétences concrètes (outils, domaines).`]);
        if (!lignes(s.projets).length) R.push(['ko', 'En cyber, les projets comptent énormément : ajoute 2 ou 3 projets avec un lien GitHub.']);
        else if (!lignes(s.projets).some(l => /github|gitlab|http/i.test(l))) R.push(['ko', 'Mets un lien vers tes projets (GitHub) pour que le recruteur puisse vérifier.']);
        if (!lignes(s.liens).some(l => /linkedin|tryhackme|root-me|github/i.test(l))) R.push(['ko', 'Ajoute tes profils LinkedIn, GitHub, TryHackMe ou Root-Me.']);
        if (!lignes(s.certifs).length) R.push(['ok', 'Astuce : la SecNumacadémie de l\'ANSSI est gratuite et reconnue.']);
        return R.length ? R : [['ok', '✔ Ton CV a tout ce qu\'il faut. Relis l\'orthographe et garde-le sur une page.']];
      };
      const draw = () => {
        v.innerHTML = tete('CV Cyber', 'Remplis les rubriques : l\'aperçu se met à jour en direct. Pour les expériences, projets et formations, une ligne par élément, avec les parties séparées par « | ». Tout reste dans ton navigateur.') +
          `<div class="grid2"><div class="card"><div class="pro-form">${fld('nom', 'Nom', s.nom)}${fld('titre', 'Titre', s.titre)}${fld('email', 'Email', s.email, { type: 'email' })}${fld('tel', 'Téléphone', s.tel)}${fld('ville', 'Ville', s.ville)}${fld('theme', 'Style', s.theme, { sel: [['sobre', 'Sobre'], ['terminal', 'Terminal'], ['bleu', 'Bleu marine']] })}
            ${fld('liens', 'Liens (un par ligne)', s.liens, { area: 1, rows: 2, cls: 'large', ph: 'github.com/…\nlinkedin.com/in/…' })}${fld('resume', 'Profil', s.resume, { area: 1, cls: 'large', ph: 'Étudiant en 2e année de cybersécurité, je recherche un stage de deux mois…' })}
            ${fld('competences', 'Compétences (séparées par des virgules)', s.competences, { area: 1, rows: 2, cls: 'large' })}<div class="large cv-sug">${SUG_COMP.map(c => `<button class="tag" data-comp="${esc(c)}">+ ${esc(c)}</button>`).join('')}<button class="tag" id="cv-hangar">◉ depuis mes niveaux du hangar</button></div>
            ${fld('experiences', 'Expériences : période | poste | entreprise | détail', s.experiences, { area: 1, cls: 'large', ph: 'Juin–juillet 2025 | Stagiaire | Entreprise | Ce que tu as fait' })}
            ${fld('projets', 'Projets : nom | description | lien', s.projets, { area: 1, cls: 'large', ph: 'Hangar 51 | Boîte à outils cyber dans le navigateur | github.com/…' })}
            ${fld('formations', 'Formation : période | diplôme | école', s.formations, { area: 1, rows: 2, cls: 'large' })}
            ${fld('certifs', 'Certifications et plateformes (une par ligne)', s.certifs, { area: 1, rows: 2, cls: 'large' })}<div class="large cv-sug">${SUG_CERT.map(c => `<button class="tag" data-cert="${esc(c)}">+ ${esc(c)}</button>`).join('')}</div>
            ${fld('langues', 'Langues', s.langues, { cls: 'large' })}</div></div>
          <div><div class="card"><h3>◉ Conseils d'Atlas</h3><div id="cv-cons"></div><div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn primary" id="cv-print">🖨️ Imprimer / PDF</button><button class="btn" id="cv-html">⬇ HTML</button><button class="btn" id="cv-json">⬇ Sauvegarde</button><label class="btn">⬆ Restaurer<input type="file" id="cv-imp" accept=".json" hidden></label></div></div>
          <div class="card"><div class="pf-cadre cv-cadre"><iframe id="cv-ap" title="Aperçu du CV"></iframe></div></div></div></div>`;
        const html = () => `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><title>CV ${esc(s.nom)}</title><style>${cvCSS(s.theme)}</style></head><body>${cvCorps(s)}</body></html>`;
        let tm; const ap = () => { H.$('#cv-cons', v).innerHTML = conseils().map(([c, t]) => `<div class="rp-bulle rpb-${c}">${t}</div>`).join(''); clearTimeout(tm); tm = setTimeout(() => { const f = H.$('#cv-ap', v); if (f) f.srcdoc = html(); }, 250); };
        lier(v, s, save, ap); ap();
        const ajout = (k, x, sep) => { const cur = k === 'competences' ? String(s[k]).split(',').map(y => y.trim()).filter(Boolean) : lignes(s[k]); if (!cur.includes(x)) cur.push(x); s[k] = cur.join(sep); save(); draw(); };
        H.$$('[data-comp]', v).forEach(b => b.onclick = () => ajout('competences', b.dataset.comp, ', '));
        H.$$('[data-cert]', v).forEach(b => b.onclick = () => ajout('certifs', b.dataset.cert, '\n'));
        H.$('#cv-hangar', v).onclick = () => { const N = H.bureauAtlas?.niveaux() || {}, L = Object.values(N).filter(n => n.score >= 30).map(n => n.nom.replace(/^\S+\s/, '')); if (!L.length) return H.toast?.('◉ Pas encore assez d\'activité dans le hangar : explore les salles d\'abord.'); L.forEach(x => { const cur = String(s.competences).split(',').map(y => y.trim()).filter(Boolean); if (!cur.includes(x)) { cur.push(x); s.competences = cur.join(', '); } }); save(); draw(); };
        const fin = () => { log('CV cyber généré'); earn('cv-pret'); };
        H.$('#cv-print', v).onclick = () => { imprimer(html()); fin(); };
        H.$('#cv-html', v).onclick = () => { telecharger('cv-cyber.html', html(), 'text/html'); fin(); };
        H.$('#cv-json', v).onclick = () => telecharger('cv-cyber.json', JSON.stringify(s, null, 2), 'application/json');
        H.$('#cv-imp', v).onchange = async e => { try { Object.assign(s, JSON.parse(await e.target.files[0].text())); save(); draw(); } catch { H.toast?.('Fichier non reconnu'); } };
      };
      draw();
    },
  });

  /* ======================= 43. GESTIONNAIRE DE PREUVES ======================= */
  const KP = 'h51-preuves';
  const PDEF = { dossiers: [{ id: 'demo', nom: 'Incident Valdorne (démo)', ref: 'DFIR-2026-014', ouvert: '2026-03-12', preuves: [
    { id: 'p1', nom: 'Image disque PC-COMPTA-07', type: 'Image disque', desc: 'Copie bit à bit du disque du poste de la comptabilité.', source: 'PC-COMPTA-07', collecteur: 'Analyste SOC', date: '2026-03-12T09:40', sha256: 'f3b1c0a2e7d94b6a5c8e1f20d3a4b5c6d7e8f90112233445566778899aabbcc', taille: 256060514304, tags: 'disque, poste', custody: [{ t: '2026-03-12T09:40', qui: 'Analyste SOC', action: 'Collecte avec bloqueur d\'écriture' }, { t: '2026-03-12T11:05', qui: 'Analyste SOC', action: 'Scellé n° 0412 et rangement au coffre' }] },
    { id: 'p2', nom: 'Pièce jointe facture_2026.pdf.exe', type: 'Fichier', desc: 'Pièce jointe du courriel de hameçonnage initial.', source: 'Boîte de compta@', collecteur: 'Analyste SOC', date: '2026-03-12T10:02', sha256: '0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e', taille: 48128, tags: 'malware, courriel', custody: [{ t: '2026-03-12T10:02', qui: 'Analyste SOC', action: 'Extraction depuis la messagerie' }] },
  ] }], actif: 'demo' };
  const sha256 = async buf => [...new Uint8Array(await crypto.subtle.digest('SHA-256', buf))].map(b => b.toString(16).padStart(2, '0')).join('');
  const taille = n => n > 1e9 ? (n / 1e9).toFixed(1) + ' Go' : n > 1e6 ? (n / 1e6).toFixed(1) + ' Mo' : n > 1e3 ? (n / 1e3).toFixed(1) + ' ko' : n + ' o';
  H.view('preuves', {
    title: 'Gestionnaire de preuves', icon: 'preuves', sub: 'Organiser les éléments d\'une investigation', zone: 'Cabinet pro',
    render(v) {
      const s = lire(KP, PDEF), save = () => ecrire(KP, s); let sel = null;
      const draw = msg => {
        const d = s.dossiers.find(x => x.id === s.actif) || s.dossiers[0], p = d?.preuves.find(x => x.id === sel);
        v.innerHTML = tete('Gestionnaire de preuves', 'Chaque élément d\'une investigation est enregistré avec son empreinte SHA-256 et sa chaîne de possession (qui l\'a eu, quand, pour quoi faire). Le fichier n\'est jamais envoyé ni stocké : seule son empreinte est calculée dans ton navigateur, pour vérifier plus tard qu\'il n\'a pas changé.') + bulle(msg) +
          `<div class="card row" style="gap:8px;flex-wrap:wrap"><select id="pv-dos">${s.dossiers.map(x => `<option value="${x.id}" ${x.id === d?.id ? 'selected' : ''}>📁 ${esc(x.nom)} (${x.preuves.length})</option>`).join('')}</select><button class="btn" id="pv-newdos">➕ Nouveau dossier</button><button class="btn" id="pv-md">⬇ Registre (Markdown)</button><a class="btn" href="#dfir">🔬 Labo DFIR</a></div>
          ${d ? `<div class="grid2"><div class="card"><h3>${esc(d.nom)} <small class="hint">${esc(d.ref)} · ouvert le ${esc(d.ouvert)}</small></h3>
            <div class="pv-depot" id="pv-depot">📥 Dépose un fichier ici (ou clique) pour l'enregistrer comme preuve<input type="file" id="pv-file" hidden></div><button class="btn" id="pv-note" style="margin-top:6px">📝 Preuve sans fichier (témoignage, constat…)</button>
            <div class="pv-liste">${d.preuves.map(x => `<button class="pv-it ${x.id === sel ? 'on' : ''}" data-p="${x.id}"><b>${esc(x.nom)}</b><small>${esc(x.type)} · ${x.taille ? taille(x.taille) : 'sans fichier'} · ${x.custody.length} mouvement(s)</small>${x.sha256 ? `<code>${x.sha256.slice(0, 16)}…</code>` : ''}</button>`).join('') || '<p class="hint">Aucune preuve.</p>'}</div></div>
            <div class="card">${p ? `<h3>🔖 ${esc(p.nom)}</h3><div class="pro-form">${['nom:Nom', 'type:Type', 'source:Source (machine, compte…)', 'collecteur:Collecté par', 'tags:Étiquettes'].map(x => { const [k, l] = x.split(':'); return `<label class="pro-f"><span>${l}</span><input data-pk="${k}" value="${esc(p[k])}"></label>`; }).join('')}<label class="pro-f large"><span>Description</span><textarea data-pk="desc" rows="2">${esc(p.desc)}</textarea></label></div>
              ${p.sha256 ? `<p><b>SHA-256</b><br><code class="pv-hash">${p.sha256}</code></p><label class="btn">🔁 Vérifier l'intégrité<input type="file" id="pv-verif" hidden></label>` : ''}
              <h4>⛓️ Chaîne de possession</h4><ol class="pv-chaine">${p.custody.map(c => `<li><b>${new Date(c.t).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })}</b> · ${esc(c.qui)} : ${esc(c.action)}</li>`).join('')}</ol>
              <div class="row" style="gap:6px;flex-wrap:wrap"><input id="pv-qui" placeholder="Qui" style="width:120px"><select id="pv-act"><option>Transfert</option><option>Copie de travail</option><option>Analyse</option><option>Scellé</option><option>Restitution</option></select><input id="pv-det" placeholder="Détail" style="flex:1;min-width:100px"><button class="btn" id="pv-add">Ajouter</button></div>
              <button class="btn" id="pv-sup" style="margin-top:10px">🗑️ Supprimer la preuve</button>` : '<p class="hint">Sélectionne une preuve pour voir sa fiche et sa chaîne de possession.</p><h4>Les bons réflexes</h4><ul class="hint"><li>Calculer l\'empreinte dès la collecte.</li><li>Travailler sur une copie, jamais sur l\'original.</li><li>Noter chaque transfert : qui, quand, pourquoi.</li><li>Collecter du plus volatil (mémoire) au moins volatil (disque).</li></ul>'}</div></div>` : ''}`;
        H.$('#pv-dos', v).onchange = e => { s.actif = e.target.value; sel = null; save(); draw(); };
        H.$('#pv-newdos', v).onclick = () => { const n = prompt('Nom du dossier :'); if (!n) return; const id = uid(); s.dossiers.push({ id, nom: n, ref: 'DOS-' + new Date().getFullYear() + '-' + String(s.dossiers.length + 1).padStart(3, '0'), ouvert: auj(), preuves: [] }); s.actif = id; save(); draw(); };
        H.$('#pv-md', v).onclick = () => { telecharger(`registre-${d.ref}.md`, `# Registre des preuves : ${d.nom}\n\nRéférence ${d.ref}, ouvert le ${d.ouvert}.\n\n` + d.preuves.map((x, i) => `## ${i + 1}. ${x.nom}\n\n- Type : ${x.type}\n- Source : ${x.source || '—'}\n- Collecté par : ${x.collecteur || '—'} le ${x.date}\n- Taille : ${x.taille ? taille(x.taille) : '—'}\n- SHA-256 : \`${x.sha256 || '—'}\`\n- Description : ${x.desc || '—'}\n\n### Chaîne de possession\n\n${x.custody.map(c => `- ${c.t.replace('T', ' ')} · ${c.qui} : ${c.action}`).join('\n')}\n`).join('\n')); log(`Registre des preuves exporté (${d.nom})`); };
        if (!d) return;
        const ajouterFichier = async file => { const h = await sha256(await file.arrayBuffer()), qui = prompt('Collecté par :', 'Moi') || 'Moi', t = new Date().toISOString().slice(0, 16); const x = { id: uid(), nom: file.name, type: 'Fichier', desc: '', source: '', collecteur: qui, date: t, sha256: h, taille: file.size, tags: '', custody: [{ t, qui, action: 'Collecte et calcul de l\'empreinte' }] }; d.preuves.push(x); sel = x.id; save(); log(`Preuve enregistrée : ${file.name}`); earn('gardien-preuves'); draw(['ok', `✔ Empreinte SHA-256 calculée : <code>${h.slice(0, 20)}…</code>`]); };
        const dep = H.$('#pv-depot', v), fi = H.$('#pv-file', v);
        dep.onclick = () => fi.click(); fi.onchange = () => fi.files[0] && ajouterFichier(fi.files[0]);
        dep.ondragover = e => { e.preventDefault(); dep.classList.add('sur'); }; dep.ondragleave = () => dep.classList.remove('sur');
        dep.ondrop = e => { e.preventDefault(); dep.classList.remove('sur'); const f = e.dataTransfer.files[0]; if (f) ajouterFichier(f); };
        H.$('#pv-note', v).onclick = () => { const n = prompt('Intitulé de la preuve :'); if (!n) return; const t = new Date().toISOString().slice(0, 16), x = { id: uid(), nom: n, type: 'Constat', desc: '', source: '', collecteur: 'Moi', date: t, sha256: '', taille: 0, tags: '', custody: [{ t, qui: 'Moi', action: 'Création de la fiche' }] }; d.preuves.push(x); sel = x.id; save(); draw(); };
        H.$$('[data-p]', v).forEach(b => b.onclick = () => { sel = sel === b.dataset.p ? null : b.dataset.p; draw(); });
        if (!p) return;
        H.$$('[data-pk]', v).forEach(i => i.oninput = () => { p[i.dataset.pk] = i.value; save(); });
        const vf = H.$('#pv-verif', v); if (vf) vf.onchange = async () => { const h = await sha256(await vf.files[0].arrayBuffer()), ok = h === p.sha256; p.custody.push({ t: new Date().toISOString().slice(0, 16), qui: 'Moi', action: `Vérification d'intégrité : ${ok ? 'conforme' : 'NON CONFORME'}` }); save(); draw(ok ? ['ok', '✔ Empreinte identique : la preuve n\'a pas été modifiée.'] : ['ko', `✘ Empreinte différente (<code>${h.slice(0, 16)}…</code>) : ce n'est pas le même fichier, ou il a été modifié.`]); };
        H.$('#pv-add', v).onclick = () => { const qui = H.$('#pv-qui', v).value.trim() || 'Moi', det = H.$('#pv-det', v).value.trim(); p.custody.push({ t: new Date().toISOString().slice(0, 16), qui, action: H.$('#pv-act', v).value + (det ? ' : ' + det : '') }); save(); draw(); };
        H.$('#pv-sup', v).onclick = () => { if (!confirm('Supprimer cette preuve du registre ?')) return; d.preuves = d.preuves.filter(x => x.id !== p.id); sel = null; save(); draw(); };
      };
      draw();
    },
  });

  /* ======================= 44. GÉNÉRATEUR PCA / PRA ======================= */
  const KPCA = 'h51-pca';
  const PCADEF = { org: 'Hangar 51', resp: '', activites: [
    { nom: 'Messagerie', crit: 3, rto: 8, rpo: 4, dep: 'Annuaire, Internet', resp: '' },
    { nom: 'Facturation', crit: 4, rto: 24, rpo: 1, dep: 'Base de données, ERP', resp: '' },
    { nom: 'Site web vitrine', crit: 2, rto: 72, rpo: 24, dep: 'Hébergeur', resp: '' },
  ], scen: { ransomware: true, panne: true }, copies: 3, supports: 2, horsSite: true, horsLigne: false, testees: false, freq: 24, site: 'froid', contacts: 'Cellule de crise : direction, DSI, communication\nPrestataire de réponse à incident\nCERT-FR / ANSSI (si nécessaire)\nCNIL (violation de données personnelles, 72 h)\nAssureur cyber' };
  const SCEN_PCA = {
    ransomware: ['🔒 Rançongiciel', ['Isoler les machines touchées du réseau (sans les éteindre).', 'Activer la cellule de crise et prévenir l\'assureur.', 'Préserver les preuves (mémoire, journaux).', 'Vérifier que les sauvegardes hors ligne sont saines.', 'Reconstruire les systèmes depuis des images propres, puis restaurer les données.', 'Changer tous les mots de passe et comptes de service.']],
    panne: ['⚡ Panne électrique longue', ['Basculer sur l\'onduleur puis le groupe électrogène.', 'Arrêter proprement les systèmes non prioritaires.', 'Suivre l\'autonomie en carburant.', 'Redémarrer dans l\'ordre des priorités au retour du courant.']],
    incendie: ['🔥 Incendie ou inondation de la salle serveurs', ['Mettre les personnes en sécurité.', 'Déclencher le site de secours.', 'Restaurer depuis les copies hors site.', 'Rediriger les accès (DNS, VPN) vers le site de secours.']],
    cloud: ['☁️ Indisponibilité d\'un fournisseur cloud', ['Vérifier l\'état publié par le fournisseur.', 'Activer le mode dégradé ou la région de secours.', 'Prévenir les utilisateurs.', 'Faire le bilan contractuel (SLA) après l\'incident.']],
    pandemie: ['🦠 Absence massive de personnel', ['Activer le télétravail.', 'Appliquer la liste des suppléants par activité.', 'Reporter les activités non critiques.']],
    fuite: ['📤 Fuite de données', ['Contenir la fuite (accès, comptes).', 'Qualifier les données touchées.', 'Notifier la CNIL sous 72 h si des données personnelles sont concernées.', 'Informer les personnes si le risque est élevé.']],
  };
  const SITES = { aucun: ['Aucun site de secours', 1e9], froid: ['Site froid (locaux vides, matériel à installer)', 120], tiede: ['Site tiède (matériel prêt, données à restaurer)', 24], chaud: ['Site chaud (réplication en continu)', 2], cloud: ['Reprise dans le cloud', 8] };
  function pcaMD(s) {
    const A = [...s.activites].sort((a, b) => b.crit - a.crit || a.rto - b.rto), cap = SITES[s.site][1];
    const ecarts = [];
    A.forEach(a => { if (a.rto < cap) ecarts.push(`${a.nom} : RTO de ${a.rto} h impossible avec « ${SITES[s.site][0]} » (≈ ${cap >= 1e9 ? '∞' : cap + ' h'}).`); if (a.rpo < s.freq) ecarts.push(`${a.nom} : RPO de ${a.rpo} h mais sauvegarde toutes les ${s.freq} h.`); });
    if (s.copies < 3) ecarts.push('Moins de 3 copies des données (règle 3-2-1).'); if (s.supports < 2) ecarts.push('Moins de 2 supports différents.'); if (!s.horsSite) ecarts.push('Aucune copie hors site.'); if (!s.horsLigne) ecarts.push('Aucune copie hors ligne ou immuable : un rançongiciel peut tout chiffrer.'); if (!s.testees) ecarts.push('Les restaurations ne sont pas testées.');
    return { md: `# Plan de continuité et de reprise d'activité\n\n**Organisation :** ${s.org}  \n**Responsable du plan :** ${s.resp || '—'}  \n**Version du :** ${auj()}\n\n## 1. Objet\n\nCe plan décrit comment ${s.org} maintient ses activités essentielles pendant une crise (PCA) et les redémarre après un sinistre (PRA).\n\n## 2. Bilan d'impact (BIA)\n\n| Activité | Criticité | RTO | RPO | Dépendances | Responsable |\n|---|---|---|---|---|---|\n${A.map(a => `| ${a.nom} | ${['', 'Faible', 'Moyenne', 'Haute', 'Vitale'][a.crit]} | ${a.rto} h | ${a.rpo} h | ${a.dep || '—'} | ${a.resp || '—'} |`).join('\n')}\n\nRTO : durée maximale d'interruption admissible. RPO : perte de données maximale admissible.\n\n## 3. Ordre de reprise\n\n${A.map((a, i) => `${i + 1}. ${a.nom} (objectif : ${a.rto} h)`).join('\n')}\n\n## 4. Scénarios et procédures\n\n${Object.keys(s.scen).filter(k => s.scen[k] && SCEN_PCA[k]).map(k => `### ${SCEN_PCA[k][0]}\n\n${SCEN_PCA[k][1].map((x, i) => `${i + 1}. ${x}`).join('\n')}\n`).join('\n')}\n## 5. Sauvegardes et secours\n\n- Copies des données : ${s.copies}, sur ${s.supports} support(s) différent(s)\n- Copie hors site : ${s.horsSite ? 'oui' : 'non'} ; copie hors ligne ou immuable : ${s.horsLigne ? 'oui' : 'non'}\n- Fréquence : toutes les ${s.freq} h ; restaurations testées : ${s.testees ? 'oui' : 'non'}\n- Site de secours : ${SITES[s.site][0]}\n\n## 6. Écarts à traiter\n\n${ecarts.length ? ecarts.map(e => `- ${e}`).join('\n') : '- Aucun écart détecté.'}\n\n## 7. Cellule de crise et contacts\n\n${lignes(s.contacts).map(c => `- ${c}`).join('\n')}\n\n## 8. Tests et mise à jour\n\n- Exercice de crise sur table : tous les 6 mois\n- Test de restauration complète : une fois par an\n- Revue du plan après chaque incident ou changement important\n`, ecarts };
  }
  H.view('pca-pra', {
    title: 'Générateur PCA / PRA', icon: 'pca-pra', sub: 'Continuité et reprise d\'activité', zone: 'Cabinet pro',
    render(v) {
      const s = lire(KPCA, PCADEF), save = () => ecrire(KPCA, s);
      const draw = () => {
        v.innerHTML = tete('Générateur PCA / PRA', 'Liste les activités, fixe pour chacune sa criticité, son RTO (durée d\'arrêt tolérable) et son RPO (perte de données tolérable), décris tes sauvegardes : le plan se rédige et Atlas repère les écarts entre tes objectifs et tes moyens.') +
          `<div class="grid2"><div><div class="card"><div class="pro-form">${fld('org', 'Organisation', s.org)}${fld('resp', 'Responsable du plan', s.resp)}</div>
            <h3>📋 Activités (BIA)</h3><div class="pca-t"><div class="pca-l pca-h"><span>Activité</span><span>Criticité</span><span>RTO (h)</span><span>RPO (h)</span><span>Dépendances</span><span></span></div>${s.activites.map((a, i) => `<div class="pca-l"><input data-a="${i}:nom" value="${esc(a.nom)}"><select data-a="${i}:crit">${[1, 2, 3, 4].map(n => `<option value="${n}" ${a.crit == n ? 'selected' : ''}>${['', 'Faible', 'Moyenne', 'Haute', 'Vitale'][n]}</option>`).join('')}</select><input type="number" min="0" data-a="${i}:rto" value="${a.rto}"><input type="number" min="0" data-a="${i}:rpo" value="${a.rpo}"><input data-a="${i}:dep" value="${esc(a.dep)}"><button class="icon-btn" data-sa="${i}">🗑️</button></div>`).join('')}</div><button class="btn" id="pca-add">➕ Activité</button></div>
            <div class="card"><h3>🎯 Scénarios couverts</h3><div class="pca-sc">${Object.entries(SCEN_PCA).map(([k, [n]]) => `<label><input type="checkbox" data-sc="${k}" ${s.scen[k] ? 'checked' : ''}> ${n}</label>`).join('')}</div></div>
            <div class="card"><h3>💾 Sauvegardes et secours</h3><div class="pro-form">${fld('copies', 'Nombre de copies', s.copies, { type: 'number' })}${fld('supports', 'Supports différents', s.supports, { type: 'number' })}${fld('freq', 'Sauvegarde toutes les (h)', s.freq, { type: 'number' })}${fld('site', 'Site de secours', s.site, { sel: Object.entries(SITES).map(([k, [n]]) => [k, n]) })}
              <label class="pro-f"><span>Copie hors site</span><input type="checkbox" data-k="horsSite" ${s.horsSite ? 'checked' : ''}></label><label class="pro-f"><span>Copie hors ligne / immuable</span><input type="checkbox" data-k="horsLigne" ${s.horsLigne ? 'checked' : ''}></label><label class="pro-f"><span>Restaurations testées</span><input type="checkbox" data-k="testees" ${s.testees ? 'checked' : ''}></label>
              ${fld('contacts', 'Cellule de crise et contacts (un par ligne)', s.contacts, { area: 1, cls: 'large' })}</div></div></div>
          <div><div class="card"><h3>◉ Écarts repérés</h3><div id="pca-ec"></div><div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn primary" id="pca-print">🖨️ Imprimer / PDF</button><button class="btn" id="pca-md">⬇ Markdown</button></div></div><div class="card"><div class="pro-apercu" id="pca-ap"></div></div></div></div>`;
        const ap = () => { ['copies', 'supports', 'freq'].forEach(k => s[k] = +s[k] || 0); const r = pcaMD(s); H.$('#pca-ap', v).innerHTML = md2html(r.md); H.$('#pca-ec', v).innerHTML = r.ecarts.length ? r.ecarts.map(e => `<div class="rp-bulle rpb-ko">${esc(e)}</div>`).join('') : '<div class="rp-bulle rpb-ok">✔ Tes moyens couvrent tes objectifs.</div>'; };
        lier(v, s, save, ap); ap();
        H.$$('[data-a]', v).forEach(i => i[i.tagName === 'SELECT' ? 'onchange' : 'oninput'] = () => { const [n, k] = i.dataset.a.split(':'); s.activites[+n][k] = ['crit', 'rto', 'rpo'].includes(k) ? +i.value : i.value; save(); ap(); });
        H.$$('[data-sa]', v).forEach(b => b.onclick = () => { s.activites.splice(+b.dataset.sa, 1); save(); draw(); });
        H.$$('[data-sc]', v).forEach(c => c.onchange = () => { s.scen[c.dataset.sc] = c.checked; save(); ap(); });
        H.$('#pca-add', v).onclick = () => { s.activites.push({ nom: 'Nouvelle activité', crit: 2, rto: 48, rpo: 24, dep: '', resp: '' }); save(); draw(); };
        const fin = () => { const r = pcaMD(s); log(`PCA/PRA généré (${s.activites.length} activités, ${r.ecarts.length} écarts)`); earn('continuite'); if (!r.ecarts.length) earn('plan-sans-faille'); };
        H.$('#pca-print', v).onclick = () => { imprimer(docHTML('PCA/PRA ' + s.org, md2html(pcaMD(s).md))); fin(); };
        H.$('#pca-md', v).onclick = () => { telecharger('pca-pra.md', pcaMD(s).md); fin(); };
      };
      draw();
    },
  });

  /* ======================= 49. GÉNÉRATEUR DE PROCÉDURES ======================= */
  const KPR = 'h51-procedures';
  const MODELES = {
    arrivee: ['Arrivée d\'un collaborateur', 'Donner à un nouvel arrivant les accès dont il a besoin, et seulement ceux-là.', 'Service RH, administrateur système, manager', ['Recevoir la fiche d\'arrivée validée par le manager.', 'Créer le compte dans l\'annuaire avec un mot de passe temporaire à changer.', 'Ajouter le compte aux groupes du métier (moindre privilège).', 'Activer l\'authentification multifacteur.', 'Remettre le badge et le matériel ; noter les numéros de série.', 'Faire signer la charte informatique et suivre la sensibilisation.'], 'Le collaborateur se connecte, voit ses dossiers et rien d\'autre.', 'Désactiver le compte et récupérer le matériel.'],
    depart: ['Départ d\'un collaborateur', 'Couper tous les accès le jour du départ.', 'Service RH, administrateur système', ['Recevoir la date de départ des RH.', 'Le jour J, désactiver le compte et révoquer les sessions et jetons.', 'Retirer le compte de tous les groupes ; transférer les fichiers au manager.', 'Désactiver le badge et récupérer le matériel.', 'Changer les mots de passe partagés connus de la personne.', 'Supprimer le compte après la durée de conservation prévue.'], 'Aucune connexion possible ; le badge est refusé.', 'Réactiver temporairement si une erreur de date est constatée.'],
    sauvegarde: ['Test de restauration des sauvegardes', 'Prouver chaque mois que les sauvegardes sont utilisables.', 'Administrateur système', ['Choisir au hasard un serveur et un jeu de fichiers.', 'Restaurer dans un environnement isolé.', 'Comparer les empreintes avec l\'original.', 'Mesurer le temps de restauration et le comparer au RTO.', 'Consigner le résultat dans le registre.'], 'Les fichiers restaurés sont identiques et le délai respecte le RTO.', 'Sans objet (environnement isolé).'],
    phishing: ['Réponse à un hameçonnage signalé', 'Traiter rapidement un courriel suspect signalé par un utilisateur.', 'Analyste SOC', ['Récupérer le courriel original avec ses en-têtes.', 'Analyser expéditeur, liens et pièces jointes dans un environnement sûr.', 'Rechercher le même courriel dans toutes les boîtes et le supprimer.', 'Bloquer les domaines et adresses malveillants.', 'Si quelqu\'un a saisi son mot de passe : le réinitialiser et vérifier les connexions.', 'Remercier l\'utilisateur et partager l\'alerte.'], 'Plus aucune copie du courriel ; indicateurs bloqués.', 'Débloquer un domaine bloqué à tort.'],
    patch: ['Application d\'un correctif sur un serveur', 'Corriger une vulnérabilité sans casser le service.', 'Administrateur système, responsable applicatif', ['Lire le bulletin de l\'éditeur et la CVE concernée.', 'Tester le correctif en préproduction.', 'Prévenir les utilisateurs du créneau.', 'Faire un instantané ou une sauvegarde du serveur.', 'Appliquer le correctif et redémarrer si nécessaire.', 'Vérifier le service et la version installée.'], 'Le service fonctionne et la version corrigée est installée.', 'Restaurer l\'instantané pris avant l\'intervention.'],
    revue: ['Revue trimestrielle des accès', 'Vérifier que chacun n\'a que les droits nécessaires.', 'Managers, responsable sécurité', ['Extraire la liste des comptes et de leurs groupes.', 'Envoyer à chaque manager la liste de son équipe.', 'Faire valider ou retirer chaque droit.', 'Désactiver les comptes inactifs depuis 90 jours.', 'Appliquer les retraits et archiver les validations.'], 'Chaque droit restant a été validé par un manager.', 'Rétablir un droit retiré par erreur après validation.'],
  };
  const procMD = p => `# ${p.titre}\n\n| Version | Date | Rédacteur | Validé par |\n|---|---|---|---|\n| ${p.version} | ${p.date} | ${p.redac || '—'} | ${p.valid || '—'} |\n\n## Objectif\n\n${p.objectif}\n\n## Acteurs\n\n${p.roles}\n\n## Prérequis\n\n${lignes(p.prereq).map(x => `- ${x}`).join('\n') || '- Aucun'}\n\n## Étapes\n\n${p.etapes.map((e, i) => `${i + 1}. ${e}`).join('\n')}\n\n## Vérification\n\n${p.verif}\n\n## Retour arrière\n\n${p.rollback}\n`;
  H.view('procedures', {
    title: 'Générateur de procédures', icon: 'procedures', sub: 'Créer des procédures techniques', zone: 'Cabinet pro',
    render(v) {
      const s = lire(KPR, { liste: [], actif: null }), save = () => ecrire(KPR, s);
      const draw = msg => {
        const p = s.liste.find(x => x.id === s.actif);
        v.innerHTML = tete('Générateur de procédures', 'Une bonne procédure se suit sans réfléchir un jour de crise : un objectif, des acteurs, des étapes numérotées, une vérification et un retour arrière. Pars d\'un modèle ou d\'une page blanche.') + bulle(msg) +
          `<div class="grid2"><div class="card"><h3>📚 Mes procédures (${s.liste.length})</h3>${s.liste.map(x => `<button class="pv-it ${x.id === s.actif ? 'on' : ''}" data-pr="${x.id}"><b>${esc(x.titre)}</b><small>v${esc(x.version)} · ${x.etapes.length} étapes</small></button>`).join('') || '<p class="hint">Aucune procédure.</p>'}
            <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px"><select id="pr-mod"><option value="">📄 Partir d'un modèle…</option>${Object.entries(MODELES).map(([k, m]) => `<option value="${k}">${m[0]}</option>`).join('')}</select><button class="btn" id="pr-vide">➕ Page blanche</button></div></div>
          ${p ? `<div class="card"><div class="pro-form">${fld('titre', 'Titre', p.titre, { cls: 'large' })}${fld('version', 'Version', p.version)}${fld('date', 'Date', p.date, { type: 'date' })}${fld('redac', 'Rédacteur', p.redac)}${fld('valid', 'Validé par', p.valid)}${fld('objectif', 'Objectif', p.objectif, { area: 1, rows: 2, cls: 'large' })}${fld('roles', 'Acteurs', p.roles, { cls: 'large' })}${fld('prereq', 'Prérequis (un par ligne)', p.prereq, { area: 1, rows: 2, cls: 'large' })}</div>
            <h4>Étapes</h4><ol class="pr-et">${p.etapes.map((e, i) => `<li><input data-e="${i}" value="${esc(e)}"><button class="icon-btn" data-em="${i}">▲</button><button class="icon-btn" data-es="${i}">✕</button></li>`).join('')}</ol><button class="btn" id="pr-et">➕ Étape</button>
            <div class="pro-form">${fld('verif', 'Vérification', p.verif, { area: 1, rows: 2, cls: 'large' })}${fld('rollback', 'Retour arrière', p.rollback, { area: 1, rows: 2, cls: 'large' })}</div>
            <div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn primary" id="pr-print">🖨️ Imprimer / PDF</button><button class="btn" id="pr-md">⬇ Markdown</button><button class="btn" id="pr-ver">⤴ Nouvelle version</button><button class="btn" id="pr-sup">🗑️</button></div><div id="pr-qual"></div></div>` : '<div class="card"><p class="hint">Choisis ou crée une procédure.</p></div>'}</div>`;
        H.$$('[data-pr]', v).forEach(b => b.onclick = () => { s.actif = b.dataset.pr; save(); draw(); });
        const creer = m => { const x = { id: uid(), titre: m ? m[0] : 'Nouvelle procédure', objectif: m ? m[1] : '', roles: m ? m[2] : '', prereq: '', etapes: m ? [...m[3]] : ['Première étape'], verif: m ? m[4] : '', rollback: m ? m[5] : '', version: '1.0', date: auj(), redac: '', valid: '' }; s.liste.push(x); s.actif = x.id; save(); log(`Procédure créée : ${x.titre}`); earn('procedurier'); draw(); };
        H.$('#pr-mod', v).onchange = e => e.target.value && creer(MODELES[e.target.value]);
        H.$('#pr-vide', v).onclick = () => creer(null);
        if (!p) return;
        const qual = () => { const R = []; if (p.etapes.length < 3) R.push('Moins de 3 étapes : est-ce assez détaillé ?'); if (p.etapes.some(e => e.length > 160)) R.push('Une étape trop longue : coupe-la en deux.'); if (!p.verif) R.push('Comment sait-on que c\'est réussi ? Remplis la vérification.'); if (!p.rollback) R.push('Que faire si ça tourne mal ? Remplis le retour arrière.'); if (!p.valid) R.push('Une procédure non validée n\'est pas encore officielle.'); H.$('#pr-qual', v).innerHTML = R.map(r => `<div class="rp-bulle rpb-ko">${r}</div>`).join('') || '<div class="rp-bulle rpb-ok">✔ Procédure complète.</div>'; };
        lier(v, p, save, qual); qual();
        H.$$('[data-e]', v).forEach(i => i.oninput = () => { p.etapes[+i.dataset.e] = i.value; save(); qual(); });
        H.$$('[data-em]', v).forEach(b => b.onclick = () => { const i = +b.dataset.em; if (i) { [p.etapes[i - 1], p.etapes[i]] = [p.etapes[i], p.etapes[i - 1]]; save(); draw(); } });
        H.$$('[data-es]', v).forEach(b => b.onclick = () => { p.etapes.splice(+b.dataset.es, 1); save(); draw(); });
        H.$('#pr-et', v).onclick = () => { p.etapes.push(''); save(); draw(); const L = H.$$('[data-e]', v); L.at(-1)?.focus(); };
        H.$('#pr-print', v).onclick = () => imprimer(docHTML(p.titre, md2html(procMD(p))));
        H.$('#pr-md', v).onclick = () => telecharger(p.titre.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.md', procMD(p));
        H.$('#pr-ver', v).onclick = () => { const [a, b] = String(p.version).split('.').map(Number); p.version = `${a || 1}.${(b || 0) + 1}`; p.date = auj(); p.valid = ''; save(); draw(['ok', `Version ${p.version} : pense à la faire valider.`]); };
        H.$('#pr-sup', v).onclick = () => { if (!confirm('Supprimer cette procédure ?')) return; s.liste = s.liste.filter(x => x.id !== p.id); s.actif = null; save(); draw(); };
      };
      draw();
    },
  });

  /* ======================= 50. PORTFOLIO PROFESSIONNEL ======================= */
  const KPF = 'h51-portfolio';
  H.view('portfolio', {
    title: 'Portfolio professionnel', icon: 'portfolio', sub: 'Missions et compétences acquises', zone: 'Cabinet pro',
    render(v) {
      const s = lire(KPF, { nom: '', titre: 'Étudiant en cybersécurité', bio: '', github: '', linkedin: '', autre: '', projets: '', montrer: { niveaux: true, badges: true, cabinet: true, missions: true } }), save = () => ecrire(KPF, s);
      const collecte = () => {
        const J = H.journal?.data || { badges: {}, events: [], stats: {} }, B = (H.journal?.BADGES || []).filter(b => J.badges[b[0]]);
        const N = H.bureauAtlas?.niveaux?.() || {};
        const ev = J.events || [], missions = ev.filter(e => e.type === 'mission').slice(0, 8);
        const cab = [['🐞 Constats de pentest rédigés', lire(KR, RDEF).findings.length], ['🧾 Procédures écrites', lire(KPR, { liste: [] }).liste.length], ['🔖 Preuves enregistrées', lire(KP, PDEF).dossiers.reduce((a, d) => a + d.preuves.length, 0)], ['🛡️ Règles YARA', (lire('h51-yara', { regles: [] }).regles || []).length], ['📡 Règles Sigma', (lire('h51-sigma', { regles: [] }).regles || []).length], ['🗺️ Diagrammes réseau', lire('h51-diagramme', { noeuds: [] }).noeuds?.length ? 1 : 0], ['🧮 Vecteurs CVSS gardés', (lire('h51-cvss', { histo: [] }).histo || []).length]];
        return { B, N, missions, cab, salles: (J.stats.visited || []).length };
      };
      const corps = c => `<header><h1>${esc(s.nom || 'Ton nom')}</h1><p class="pf-t">${esc(s.titre)}</p><p>${[s.github, s.linkedin, s.autre].filter(Boolean).map(l => `<a href="${esc(/^https?:/.test(l) ? l : 'https://' + l)}">${esc(l)}</a>`).join(' · ')}</p>${s.bio ? `<p>${esc(s.bio)}</p>` : ''}</header>
        ${lignes(s.projets).length ? `<h2>Projets</h2><div class="pf-g">${lignes(s.projets).map(l => { const [n, d, li] = l.split('|').map(x => x.trim()); return `<div class="pf-c"><b>${esc(n)}</b><p>${esc(d || '')}</p>${li ? `<a href="${esc(/^https?:/.test(li) ? li : 'https://' + li)}">${esc(li)}</a>` : ''}</div>`; }).join('')}</div>` : ''}
        ${s.montrer.niveaux && Object.keys(c.N).length ? `<h2>Compétences pratiquées au Hangar 51</h2>${Object.values(c.N).sort((a, b) => b.score - a.score).map(n => `<div class="pf-n"><span>${esc(n.nom)}</span><i><b style="width:${n.score}%"></b></i><small>${n.score}/100</small></div>`).join('')}` : ''}
        ${s.montrer.cabinet ? `<h2>Livrables produits</h2><ul>${c.cab.filter(x => x[1]).map(([n, x]) => `<li>${n} : <b>${x}</b></li>`).join('') || '<li>Aucun pour l\'instant.</li>'}</ul>` : ''}
        ${s.montrer.missions && c.missions.length ? `<h2>Dernières missions</h2><ul>${c.missions.map(e => `<li>${esc(e.text)} <small>(${new Date(e.t).toLocaleDateString('fr-FR')})</small></li>`).join('')}</ul>` : ''}
        ${s.montrer.badges && c.B.length ? `<h2>Succès (${c.B.length})</h2><p class="pf-b">${c.B.slice(0, 40).map(b => `<span title="${esc(b[3])}">${b[1]} ${esc(b[2])}</span>`).join('')}</p>` : ''}
        <p class="pf-pied">${c.salles} salles et lieux explorés au Hangar 51 · généré le ${new Date().toLocaleDateString('fr-FR')}</p>`;
      const css = `body{font:14px/1.5 system-ui,Segoe UI,Arial,sans-serif;background:#0f1419;color:#e6edf3;max-width:860px;margin:0 auto;padding:30px 22px}a{color:#2bb3a3}h1{margin:0;font-size:30px}.pf-t{color:#2bb3a3;font-weight:600;margin:2px 0 8px}h2{font-size:14px;text-transform:uppercase;letter-spacing:.08em;color:#2bb3a3;margin:24px 0 10px;border-bottom:1px solid #2bb3a355;padding-bottom:4px}.pf-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:10px}.pf-c{background:#161d25;border:1px solid #26313d;border-radius:8px;padding:10px}.pf-c p{margin:4px 0;opacity:.85;font-size:13px}.pf-n{display:grid;grid-template-columns:200px 1fr 60px;gap:8px;align-items:center;margin:5px 0}.pf-n i{height:8px;background:#26313d;border-radius:4px;overflow:hidden}.pf-n b{display:block;height:100%;background:#2bb3a3}.pf-b span{display:inline-block;background:#161d25;border:1px solid #26313d;border-radius:12px;padding:2px 9px;margin:3px;font-size:12px}.pf-pied{margin-top:30px;opacity:.6;font-size:12px}`;
      const html = () => `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Portfolio ${esc(s.nom)}</title><style>${css}</style></head><body>${corps(collecte())}</body></html>`;
      const draw = () => {
        v.innerHTML = tete('Portfolio professionnel', 'Ton portfolio se remplit tout seul avec ce que tu fais au Hangar 51 : niveaux par domaine, livrables du Cabinet pro, missions et succès. Ajoute ton profil et tes projets, puis télécharge une page HTML autonome à publier (par exemple sur GitHub Pages).') +
          `<div class="grid2"><div class="card"><div class="pro-form">${fld('nom', 'Nom', s.nom)}${fld('titre', 'Titre', s.titre)}${fld('github', 'GitHub', s.github, { ph: 'github.com/…' })}${fld('linkedin', 'LinkedIn', s.linkedin, { ph: 'linkedin.com/in/…' })}${fld('autre', 'Autre profil', s.autre, { ph: 'tryhackme.com/p/…' })}${fld('bio', 'Présentation', s.bio, { area: 1, cls: 'large' })}${fld('projets', 'Projets : nom | description | lien', s.projets, { area: 1, rows: 4, cls: 'large' })}</div>
            <h4>Sections affichées</h4><div class="pca-sc">${[['niveaux', 'Compétences'], ['cabinet', 'Livrables'], ['missions', 'Missions'], ['badges', 'Succès']].map(([k, n]) => `<label><input type="checkbox" data-mo="${k}" ${s.montrer[k] ? 'checked' : ''}> ${n}</label>`).join('')}</div>
            <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px"><button class="btn primary" id="pf-dl">⬇ Télécharger la page HTML</button><button class="btn" id="pf-print">🖨️ Imprimer</button></div></div>
          <div class="card"><div class="pf-cadre"><iframe id="pf-ap" title="Aperçu du portfolio"></iframe></div></div></div>`;
        const ap = () => { const f = H.$('#pf-ap', v); if (f) f.srcdoc = html(); };
        let t; lier(v, s, save, () => { clearTimeout(t); t = setTimeout(ap, 300); }); ap();
        H.$$('[data-mo]', v).forEach(c => c.onchange = () => { s.montrer[c.dataset.mo] = c.checked; save(); ap(); });
        H.$('#pf-dl', v).onclick = () => { telecharger('portfolio.html', html(), 'text/html'); log('Portfolio professionnel téléchargé'); earn('portfolio-pret'); };
        H.$('#pf-print', v).onclick = () => imprimer(html());
      };
      draw();
    },
  });
})();
