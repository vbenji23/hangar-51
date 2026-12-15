// Salle 12 — Labo de détection : règles YARA (sous-ensemble) et expressions régulières
(() => {
  const latin1 = b => { let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode.apply(null, b.subarray(i, i + 8192)); return s; };
  const reEsc = s => s.replace(/[.*+?^${}()|[\]\\/-]/g, '\\$&');
  const hx = n => '\\x' + n.toString(16).padStart(2, '0');

  /* ---------- compilation des chaînes ---------- */
  function hexToRe(body) {
    const t = body.replace(/\s+/g, ' ').trim().match(/\[\s*\d*\s*-?\s*\d*\s*\]|\(|\)|\||[0-9a-f?]{2}/gi);
    if (!t) throw new Error('Chaîne hexadécimale vide');
    return t.map(tok => {
      if (tok === '(') return '(?:'; if (tok === ')' || tok === '|') return tok;
      if (tok[0] === '[') { const m = tok.match(/\[\s*(\d*)\s*(-?)\s*(\d*)\s*\]/); return m[2] ? `[\\s\\S]{${m[1] || 0},${m[3]}}` : `[\\s\\S]{${m[1]}}`; }
      if (tok === '??') return '[\\s\\S]';
      if (tok.includes('?')) {
        const opts = []; for (let i = 0; i < 16; i++) opts.push(parseInt(tok[0] === '?' ? i.toString(16) + tok[1] : tok[0] + i.toString(16), 16));
        return '[' + opts.map(hx).join('') + ']';
      }
      return hx(parseInt(tok, 16));
    }).join('');
  }
  function compileString(def) {
    let m;
    if ((m = def.match(/^"((?:[^"\\]|\\.)*)"\s*(.*)$/))) {
      const mods = m[2].toLowerCase(), raw = m[1].replace(/\\n/g, '\n').replace(/\\t/g, '\t').replace(/\\x([0-9a-f]{2})/gi, (_, h) => String.fromCharCode(parseInt(h, 16))).replace(/\\(.)/g, '$1');
      const forms = []; const bytesStr = latin1(H.toBytes(raw));
      if (!/wide/.test(mods) || /ascii/.test(mods)) forms.push(reEsc(bytesStr));
      if (/wide/.test(mods)) forms.push([...bytesStr].map(c => reEsc(c) + '\\x00').join(''));
      let src = forms.join('|'); if (/fullword/.test(mods)) src = `(?<![A-Za-z0-9_])(?:${src})(?![A-Za-z0-9_])`;
      return { kind: 'texte', re: new RegExp(src, 'g' + (/nocase/.test(mods) ? 'i' : '')) };
    }
    if ((m = def.match(/^\{([\s\S]*)\}\s*$/))) return { kind: 'hex', re: new RegExp(hexToRe(m[1]), 'g') };
    if ((m = def.match(/^\/((?:[^/\\]|\\.)+)\/([is]*)\s*(.*)$/))) return { kind: 'regex', re: new RegExp(m[1], 'g' + m[2] + (/nocase/.test(m[3]) ? 'i' : '')) };
    throw new Error('Chaîne non reconnue : ' + def.slice(0, 40));
  }

  /* ---------- lecture des règles ---------- */
  function parseRules(text) {
    const clean = text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:"\\])\/\/[^\n]*/g, '$1');
    const chunks = clean.split(/^\s*(?:private\s+|global\s+)*rule\s+/m).slice(1);
    if (!chunks.length) throw new Error('Aucune règle trouvée (mot-clé « rule »)');
    return chunks.map(c => {
      const name = c.match(/^(\w+)/)?.[1] || '?';
      const body = c.slice(c.indexOf('{') + 1, c.lastIndexOf('}'));
      const sec = k => { const r = body.match(new RegExp('\\b' + k + ':([\\s\\S]*?)(?=\\b(?:meta|strings|condition):|$)')); return r ? r[1] : ''; };
      const meta = {}; sec('meta').split('\n').forEach(l => { const r = l.match(/^\s*(\w+)\s*=\s*"?([^"]*)"?/); if (r) meta[r[1]] = r[2]; });
      const strings = {}; const sb = sec('strings');
      const re = /(\$\w*)\s*=\s*("(?:[^"\\]|\\.)*"[^\n]*|\{[^}]*\}|\/(?:[^/\\\n]|\\.)+\/[is]*[^\n]*)/g; let m, anon = 0;
      while ((m = re.exec(sb))) { const id = m[1] === '$' ? '$_' + (anon++) : m[1]; strings[id] = { def: m[2].trim(), ...compileString(m[2].trim()) }; }
      const cond = sec('condition').trim();
      if (!cond) throw new Error(`Règle ${name} : section condition vide`);
      return { name, meta, strings, cond };
    });
  }

  /* ---------- condition : analyse et évaluation ---------- */
  function tokenize(s) {
    const t = []; const re = /\s*(0x[0-9a-f]+|\d+(?:KB|MB)?|[$#@]\w*\*?|\w+|==|!=|<=|>=|[()<>,])/gi; let m, last = 0;
    while ((m = re.exec(s))) { if (m.index !== last && s.slice(last, m.index).trim()) throw new Error('Symbole inattendu : ' + s.slice(last, m.index).trim()); t.push(m[1]); last = re.lastIndex; }
    if (s.slice(last).trim()) throw new Error('Symbole inattendu : ' + s.slice(last).trim());
    return t;
  }
  function evaluate(rule, ctx) {
    const t = tokenize(rule.cond); let i = 0;
    const peek = () => (t[i] || '').toLowerCase(), next = () => t[i++], expect = x => { if (peek() !== x) throw new Error(`« ${x} » attendu dans la condition`); i++; };
    const ids = Object.keys(rule.strings);
    const setOf = () => {
      if (peek() === 'them') { i++; return ids; }
      expect('('); const out = [];
      for (;;) { const tok = next(); if (!tok) throw new Error('Parenthèse non fermée'); if (tok.endsWith('*')) out.push(...ids.filter(x => x.startsWith(tok.slice(0, -1)))); else out.push(tok); if (peek() === ',') { i++; continue; } break; }
      expect(')'); return out;
    };
    const num = tok => { const m = String(tok ?? '').match(/^(0x[0-9a-f]+|\d+)(KB|MB)?$/i); if (!m) return null; return Number(m[1]) * (m[2] ? (m[2].toUpperCase() === 'KB' ? 1024 : 1048576) : 1); };
    const hits = id => { if (!(id in ctx.matches)) throw new Error(`Chaîne ${id} non définie`); return ctx.matches[id]; };
    function primary() {
      const p = peek(), tok = t[i];
      if (p === '(') { i++; const v = orE(); expect(')'); return v; }
      if (p === 'true') { i++; return true; } if (p === 'false') { i++; return false; }
      if (p === 'filesize') { i++; return ctx.size; }
      if (/^u?int(8|16|32)(be)?$/.test(p)) { i++; expect('('); const off = orE(); expect(')'); const n = +p.match(/\d+/)[0] / 8; const be = p.endsWith('be'); let v = 0; for (let k = 0; k < n; k++) v += (ctx.bytes[off + (be ? n - 1 - k : k)] || 0) * 2 ** (8 * k); return v; }
      if (['any', 'all', 'none'].includes(p) || (num(tok) !== null && (t[i + 1] || '').toLowerCase() === 'of')) {
        i++; const q = p; expect('of'); const set = setOf(); const n = set.filter(id => hits(id).length).length;
        return q === 'any' ? n > 0 : q === 'all' ? n === set.length : q === 'none' ? n === 0 : n >= num(tok);
      }
      if (tok && tok[0] === '$') { i++; const h = hits(tok); if (peek() === 'at') { i++; const off = primary(); return h.includes(off); } return h.length > 0; }
      if (tok && tok[0] === '#') { i++; return hits('$' + tok.slice(1)).length; }
      if (tok && num(tok) !== null) { i++; return num(tok); }
      throw new Error('Condition non comprise près de « ' + (tok || 'fin') + ' »');
    }
    function cmp() { let a = primary(); const op = peek(); if (['==', '!=', '<', '>', '<=', '>='].includes(op)) { i++; const b = primary(); a = { '==': a === b, '!=': a !== b, '<': a < b, '>': a > b, '<=': a <= b, '>=': a >= b }[op]; } return a; }
    function notE() { if (peek() === 'not') { i++; return !notE(); } return cmp(); }
    function andE() { let v = notE(); while (peek() === 'and') { i++; const r = notE(); v = v && r; } return v; }
    function orE() { let v = andE(); while (peek() === 'or') { i++; const r = andE(); v = v || r; } return v; }
    const v = orE(); if (i < t.length) throw new Error('Fin de condition inattendue : ' + t[i]);
    return !!v;
  }
  function scan(rulesText, bytes) {
    const rules = parseRules(rulesText), hay = latin1(bytes);
    return rules.map(r => {
      const matches = {}; const detail = {};
      Object.entries(r.strings).forEach(([id, s]) => {
        const offs = [], samples = []; s.re.lastIndex = 0; let m;
        while ((m = s.re.exec(hay)) && offs.length < 200) { offs.push(m.index); if (samples.length < 3) samples.push(m[0]); if (m[0] === '') s.re.lastIndex++; }
        matches[id] = offs; detail[id] = { kind: s.kind, def: s.def, offs, samples };
      });
      let ok, err; try { ok = evaluate(r, { matches, size: bytes.length, bytes }); } catch (e) { err = e.message; }
      return { name: r.name, meta: r.meta, cond: r.cond, ok, err, detail };
    });
  }

  const SAMPLE_RULE = `rule HangarRAT_demo : rat
{
    meta:
        auteur = "Hangar 51"
        description = "Détecte le faux malware de démonstration HangarRAT"
    strings:
        $nom    = "HangarRAT" nocase
        $gate   = /https?:\\/\\/[a-z0-9.-]+\\/gate\\.php/
        $cle    = { 48 35 31 ?? 4B 45 59 }
        $wide   = "persist" wide
    condition:
        uint16(0) == 0x5A4D and filesize < 1MB and 2 of ($nom, $gate, $cle) and #nom >= 1
}

rule Script_telechargement
{
    strings:
        $a = "DownloadString" nocase
        $b = "Invoke-Expression" nocase
        $c = "IEX" fullword
    condition:
        $a and ($b or $c)
}`;
  function demoFile() {
    const parts = ['MZ', '\x90\x00\x03\x00', '\x00'.repeat(56), 'This program cannot be run in DOS mode.', '\x00'.repeat(32), 'HangarRAT v1.2 (démo inoffensive)', '\x00', 'http://c2.exemple.invalid/gate.php', '\x00', 'H51\x7fKEY', '\x00'];
    const b = []; parts.forEach(p => { for (const c of p) b.push(c.charCodeAt(0) & 255); });
    for (const c of 'persist') b.push(c.charCodeAt(0), 0);
    return new Uint8Array(b);
  }

  /* ---------- regex ---------- */
  const LIB = [
    ['Adresse IPv4', '\\b(?:(?:25[0-5]|2[0-4]\\d|1?\\d?\\d)\\.){3}(?:25[0-5]|2[0-4]\\d|1?\\d?\\d)\\b'],
    ['E-mail', '[\\w.+-]+@[\\w-]+(?:\\.[\\w-]+)+'],
    ['URL', 'https?:\\/\\/[^\\s"\'<>]+'],
    ['Hash MD5', '\\b[a-fA-F0-9]{32}\\b'], ['Hash SHA-256', '\\b[a-fA-F0-9]{64}\\b'],
    ['CVE', '\\bCVE-\\d{4}-\\d{4,7}\\b'],
    ['Clé AWS', '\\b(?:AKIA|ASIA)[0-9A-Z]{16}\\b'],
    ['JWT', '\\beyJ[\\w-]+\\.eyJ[\\w-]+\\.[\\w-]+'],
    ['Téléphone FR', '(?:\\+33\\s?|0)[1-9](?:[\\s.-]?\\d{2}){4}'],
    ['IBAN FR', '\\bFR\\d{2}(?:\\s?\\d{4}){5}\\s?\\d{3}\\b'],
    ['Domaine', '\\b(?:[a-z0-9-]+\\.)+[a-z]{2,}\\b'],
    ['Date ISO', '\\b\\d{4}-\\d{2}-\\d{2}(?:[T ]\\d{2}:\\d{2}(?::\\d{2})?)?\\b'],
  ];
  const SAMPLE_TEXT = `[2026-12-15 03:12:44] alerte : connexion de 185.220.101.47 vers http://c2.exemple.invalid/gate.php
Contact : soc@hangar51.exemple, tél. 01 23 45 67 89
Hash du fichier : 5f4dcc3b5aa765d61d8327deb882cf99
Référence : CVE-2021-44228 (Log4Shell), serveur 10.0.0.12
SHA-256 : 2726eb35864608ff34969fbf45ef4afcbba95eefed5ce5653c9c0124c4cd26cf
Clé trouvée dans un dépôt : ${'AKIA' + 'IOSFODNN7' + 'EXAMPLE'} · IBAN d'exemple : FR76 3000 6000 0112 3456 7890 189
Jeton : eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJkZW1vIn0.c2lnbmF0dXJl`;

  H.register('detection', {
    num: '12', name: 'Labo de détection', tools: 'Règles YARA · Testeur de regex · Bibliothèque',
    intro: 'Paillasse de l\'ingénierie de détection : on écrit des règles, on les teste sur des échantillons, et on les affine jusqu\'à ce qu\'elles ne ratent rien et n\'accusent personne à tort.',
    render(v) {
      H.tabs(v, [
        { id: 'yara', label: 'Règles YARA', render(b) {
          let file = { name: 'demo-hangarrat.bin (échantillon fictif)', bytes: demoFile() };
          b.innerHTML = `<div class="grid2"><div class="card"><h3>Règles</h3><textarea id="ya-r" style="min-height:330px">${H.esc(SAMPLE_RULE)}</textarea>
            <p class="hint">Gère : chaînes texte (nocase, wide, ascii, fullword), hexadécimales (??, jokers, [n-m], alternatives) et regex ; conditions and/or/not, any/all/N of, #compte, $a at N, filesize, uint8/16/32.</p></div>
            <div class="card"><h3>Échantillon</h3><div class="drop" id="ya-drop">Dépose un fichier à scanner<br><span class="hint" id="ya-name"></span></div><input type="file" id="ya-f" hidden>
            <div class="row" style="margin-top:8px"><button class="btn" id="ya-demo">Recharger l'échantillon fictif</button><button class="btn" id="ya-txt">Scanner du texte collé…</button></div>
            <textarea id="ya-text" hidden placeholder="Colle ici le texte à scanner" style="margin-top:8px"></textarea>
            <button class="btn primary" id="ya-go" style="margin-top:10px">Lancer le scan</button></div></div><div id="ya-out"></div>`;
          const setName = () => H.$('#ya-name', b).textContent = `${file.name} — ${file.bytes.length.toLocaleString('fr-FR')} octets`;
          const drop = H.$('#ya-drop', b), fin = H.$('#ya-f', b);
          drop.onclick = () => fin.click(); drop.ondragover = e => { e.preventDefault(); drop.classList.add('over'); }; drop.ondragleave = () => drop.classList.remove('over');
          const load = async f => { file = { name: f.name, bytes: new Uint8Array(await f.arrayBuffer()) }; H.$('#ya-text', b).hidden = true; setName(); run(); };
          drop.ondrop = e => { e.preventDefault(); drop.classList.remove('over'); e.dataTransfer.files[0] && load(e.dataTransfer.files[0]); };
          fin.onchange = () => fin.files[0] && load(fin.files[0]);
          H.$('#ya-demo', b).onclick = () => { file = { name: 'demo-hangarrat.bin (échantillon fictif)', bytes: demoFile() }; H.$('#ya-text', b).hidden = true; setName(); run(); };
          H.$('#ya-txt', b).onclick = () => { const ta = H.$('#ya-text', b); ta.hidden = false; ta.focus(); };
          H.$('#ya-text', b).oninput = e => { file = { name: 'texte collé', bytes: H.toBytes(e.target.value) }; setName(); };
          const run = () => {
            const o = H.$('#ya-out', b);
            try {
              const res = scan(H.$('#ya-r', b).value, file.bytes);
              o.innerHTML = res.map(r => `<div class="card"><div class="row" style="justify-content:space-between"><h3 style="margin:0">${H.esc(r.name)}</h3>${r.err ? `<span class="tag bad">erreur</span>` : r.ok ? '<span class="tag bad" style="font-size:14px">✔ DÉTECTÉ</span>' : '<span class="tag ok" style="font-size:14px">pas de correspondance</span>'}</div>
                ${r.meta.description ? `<p class="hint">${H.esc(r.meta.description)}</p>` : ''}${r.err ? `<p class="tag bad">${H.esc(r.err)}</p>` : ''}
                <p class="mono" style="font-size:13px;margin:8px 0">condition : ${H.esc(r.cond)}</p>
                <div class="scroll"><table class="kv"><tr><th>Chaîne</th><th>Type</th><th>Occurrences</th><th>Offsets</th><th>Extrait</th></tr>${Object.entries(r.detail).map(([id, d]) => `<tr><td class="mono">${H.esc(id)}</td><td>${d.kind}</td><td><span class="tag ${d.offs.length ? 'warn' : 'ok'}">${d.offs.length}${d.offs.length >= 200 ? '+' : ''}</span></td><td class="mono">${d.offs.slice(0, 4).map(x => '0x' + x.toString(16)).join(', ')}${d.offs.length > 4 ? '…' : ''}</td><td class="mono">${H.esc(d.samples.map(s => s.replace(/[^\x20-\x7e]/g, '.')).join(' | ').slice(0, 60))}</td></tr>`).join('')}</table></div></div>`).join('');
              H.setResult('Scan YARA sur ' + file.name, res.map(r => `${r.name} : ${r.err ? 'erreur ' + r.err : r.ok ? 'DÉTECTÉ' : 'non'} — ${Object.entries(r.detail).map(([id, d]) => id + '×' + d.offs.length).join(', ')}`).join('\n'));
              o.firstElementChild?.appendChild(H.askBtn(() => 'Comment améliorer ces règles YARA pour éviter les faux positifs ?'));
            } catch (e) { o.innerHTML = `<div class="card"><p class="tag bad">Règle illisible : ${H.esc(e.message)}</p></div>`; }
          };
          H.$('#ya-go', b).onclick = run; setName(); run();
        }},
        { id: 'regex', label: 'Testeur de regex', render(b) {
          b.innerHTML = `<div class="card"><h3>Expression régulière</h3><div class="row"><span class="mono">/</span><input id="rx-p" style="flex:1" class="mono" value="${H.esc(LIB[0][1])}"><span class="mono">/</span><input id="rx-f" style="width:70px" class="mono" value="g" title="Drapeaux : g i m s u"></div>
            <div class="shelf">${LIB.map((l, i) => `<button class="btn" data-l="${i}">${l[0]}</button>`).join('')}</div></div>
            <div class="grid2"><div class="card"><h3>Texte</h3><textarea id="rx-t" style="min-height:200px">${H.esc(SAMPLE_TEXT)}</textarea></div>
            <div class="card"><h3>Correspondances <span id="rx-n" class="tag warn"></span></h3><div class="out" id="rx-hl" style="white-space:pre-wrap"></div><div id="rx-g" style="margin-top:10px"></div></div></div>`;
          const run = () => {
            const p = H.$('#rx-p', b).value, f = H.$('#rx-f', b).value.replace(/[^gimsuy]/g, ''), t = H.$('#rx-t', b).value, hl = H.$('#rx-hl', b);
            let re; try { re = new RegExp(p, f.includes('g') ? f : f + 'g'); } catch (e) { hl.textContent = 'Regex invalide : ' + e.message; H.$('#rx-n', b).textContent = ''; H.$('#rx-g', b).innerHTML = ''; return; }
            const ms = []; let m; while ((m = re.exec(t)) && ms.length < 500) { ms.push(m); if (m[0] === '') re.lastIndex++; }
            let html = '', last = 0; ms.forEach(x => { html += H.esc(t.slice(last, x.index)) + `<mark>${H.esc(x[0])}</mark>`; last = x.index + x[0].length; }); html += H.esc(t.slice(last));
            hl.innerHTML = html; H.$('#rx-n', b).textContent = ms.length;
            const hasGroups = ms.some(x => x.length > 1);
            H.$('#rx-g', b).innerHTML = ms.length ? `<table class="kv"><tr><th>#</th><th>Position</th><th>Texte</th>${hasGroups ? '<th>Groupes</th>' : ''}</tr>${ms.slice(0, 50).map((x, i) => `<tr><td>${i + 1}</td><td class="mono">${x.index}</td><td class="mono">${H.esc(x[0])}</td>${hasGroups ? `<td class="mono">${x.slice(1).map((g, k) => `${k + 1}: ${H.esc(g ?? '∅')}`).join('<br>')}</td>` : ''}</tr>`).join('')}</table>` : '<p class="hint">Aucune correspondance.</p>';
            H.setResult('Test de regex /' + p + '/' + f, ms.length + ' correspondance(s) : ' + ms.slice(0, 20).map(x => x[0]).join(', '));
          };
          ['#rx-p', '#rx-f', '#rx-t'].forEach(s => H.$(s, b).oninput = run);
          H.$$('[data-l]', b).forEach(x => x.onclick = () => { H.$('#rx-p', b).value = LIB[+x.dataset.l][1]; run(); });
          run();
          b.querySelector('.card').appendChild(H.askBtn(() => 'Explique cette regex morceau par morceau'));
        }},
      ]);
    },
    scan, parseRules, demoFile,
    kb: [
      [['yara','regle','règle'], 'Une règle YARA = des chaînes à chercher (texte, hexadécimal, regex) + une condition. Bonnes pratiques : ancrer avec la signature du format (uint16(0) == 0x5A4D pour un exécutable Windows), limiter filesize, et exiger plusieurs chaînes (« 2 of them ») pour éviter les faux positifs.'],
      [['faux positif','faux positifs','affiner'], 'Pour réduire les faux positifs : choisir des chaînes rares (pas « http » ou « kernel32 »), combiner plusieurs indices, ajouter des conditions de format et de taille, et tester la règle sur un corpus de fichiers sains (goodware) avant de la déployer.'],
      [['hex','joker','??'], 'Dans une chaîne hexadécimale YARA : ?? = n\'importe quel octet, 4? = un demi-octet joker, [2-4] = saut de 2 à 4 octets, (AA|BB) = alternative. Pratique pour du code machine dont les adresses changent.'],
      [['wide','nocase','fullword'], 'Modificateurs YARA : nocase ignore la casse, wide cherche la version UTF-16 (chaînes Windows), ascii garde la version normale, fullword exige que la chaîne ne soit pas collée à d\'autres lettres.'],
      [['regex','expression reguliere','expression régulière'], 'En regex, \\b = frontière de mot, \\d = chiffre, (?:…) = groupe sans capture, {4,7} = de 4 à 7 fois, ? après un quantificateur = le moins possible. Teste toujours sur des exemples qui ne doivent PAS correspondre.'],
      [['sigma'], 'Sigma est à la détection dans les journaux ce que YARA est aux fichiers : des règles en YAML converties ensuite pour Splunk, Elastic ou Wazuh. La salle SOC applique des règles du même esprit.'],
    ],
  });
})();
