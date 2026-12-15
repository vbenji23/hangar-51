// Salle 03 — Rétro-ingénierie : autopsie de fichiers
(() => {
  const MAGIC = [
    ['7f454c46', 'ELF (exécutable Linux)'], ['4d5a', 'PE / MZ (exécutable Windows .exe/.dll)'],
    ['cafebabe', 'Classe Java ou binaire Mach-O universel'], ['cffaedfe', 'Mach-O 64 bits (macOS)'], ['feedfacf', 'Mach-O 64 bits (big-endian)'],
    ['504b0304', 'ZIP (ou .docx, .xlsx, .apk, .jar)'], ['1f8b', 'GZIP'], ['425a68', 'BZIP2'], ['fd377a585a00', 'XZ'],
    ['377abcaf271c', '7-Zip'], ['526172211a07', 'RAR'], ['7573746172', 'TAR (à l\'offset 257)', 257],
    ['25504446', 'PDF'], ['89504e470d0a1a0a', 'PNG'], ['ffd8ff', 'JPEG'], ['474946383', 'GIF'],
    ['424d', 'BMP'], ['52494646', 'RIFF (WAV, AVI, WEBP)'], ['494433', 'MP3 (balise ID3)'], ['000000', 'MP4 / MOV probable (vérifier « ftyp » à l\'offset 4)'],
    ['d4c3b2a1', 'Capture PCAP'], ['0a0d0d0a', 'Capture PCAPNG'], ['53514c69746520666f726d6174', 'Base SQLite'],
    ['d0cf11e0a1b11ae1', 'Document Office ancien (.doc/.xls) / MSI'], ['2321', 'Script (shebang #!)'], ['dex0a', 'DEX Android'],
    ['6465780a', 'DEX Android'], ['0061736d', 'WebAssembly'],
  ];

  function identify(b) {
    const h = H.hex(b.slice(0, 300));
    const hits = MAGIC.filter(([sig, , off = 0]) => h.slice(off * 2, off * 2 + sig.length) === sig).map(m => m[1]);
    if (!hits.length) return H.printable(b.slice(0, 2048)) ? ['Texte brut (aucune signature binaire)'] : ['Inconnu — signature non répertoriée'];
    return hits;
  }

  function strings(b, min = 5) {
    const out = []; let cur = '', start = 0;
    for (let i = 0; i <= b.length; i++) {
      const x = b[i];
      if (i < b.length && x >= 32 && x < 127) { if (!cur) start = i; cur += String.fromCharCode(x); }
      else { if (cur.length >= min) out.push([start, cur]); cur = ''; }
      if (out.length >= 2000) break;
    }
    return out;
  }

  function hexdump(b, max = 4096) {
    const lines = [];
    for (let o = 0; o < Math.min(b.length, max); o += 16) {
      const row = b.slice(o, o + 16);
      const hx = [...row].map(x => x.toString(16).padStart(2, '0')).join(' ').padEnd(47, ' ');
      const asc = [...row].map(x => x >= 32 && x < 127 ? String.fromCharCode(x) : '.').join('');
      lines.push(`<span class="o">${o.toString(16).padStart(8, '0')}</span>  ${hx}  <span class="a">${H.esc(asc)}</span>`);
    }
    return lines.join('\n') + (b.length > max ? `\n… ${b.length - max} octets non affichés` : '');
  }

  const INTERESTING = [
    [/https?:\/\/[^\s"'<>]+/i, 'URL'], [/\b(?:\d{1,3}\.){3}\d{1,3}\b/, 'Adresse IP'], [/[\w.+-]+@[\w-]+\.[\w.]+/, 'E-mail'],
    [/(password|passwd|pwd|secret|token|api[_-]?key|private key)/i, 'Mot-clé sensible'], [/flag\{|ctf\{/i, 'Format de drapeau'],
    [/(\/bin\/sh|cmd\.exe|powershell)/i, 'Shell'], [/(VirtualAlloc|CreateRemoteThread|WriteProcessMemory|LoadLibrary|GetProcAddress)/, 'API Windows sensible'],
  ];

  H.register('retro', {
    num: '03', name: 'Rétro-ingénierie', tools: 'Signatures · Hexdump · Strings · Entropie',
    intro: 'Établis, loupes et tournevis de précision. Dépose un fichier : il est autopsié ici, dans ton navigateur, sans rien envoyer nulle part.',
    render(v) {
      v.innerHTML = `<div class="card"><div class="drop" id="re-drop">Dépose un fichier ici ou clique pour choisir<br><span class="hint">Analyse 100 % locale · conseillé : moins de 20 Mo</span></div>
        <input type="file" id="re-file" hidden></div><div id="re-res"></div>`;
      const drop = H.$('#re-drop', v), file = H.$('#re-file', v);
      drop.onclick = () => file.click();
      drop.ondragover = e => { e.preventDefault(); drop.classList.add('over'); };
      drop.ondragleave = () => drop.classList.remove('over');
      drop.ondrop = e => { e.preventDefault(); drop.classList.remove('over'); e.dataTransfer.files[0] && load(e.dataTransfer.files[0]); };
      file.onchange = () => file.files[0] && load(file.files[0]);

      async function load(f) {
        const b = new Uint8Array(await f.arrayBuffer());
        analyse(f.name, b);
      }
      async function analyse(name, b) {
        const types = identify(b), ent = H.entropy(b);
        const [s1, s256] = await Promise.all(['SHA-1', 'SHA-256'].map(a => crypto.subtle.digest(a, b).then(x => H.hex(new Uint8Array(x)))));
        const md5 = b.length < 50e6 ? H.md5(b) : '(trop gros)';
        const strs = strings(b);
        const flagged = strs.map(([o, s]) => [o, s, INTERESTING.filter(([re]) => re.test(s)).map(x => x[1])]).filter(x => x[2].length);
        // entropie par blocs
        const nb = Math.min(64, Math.max(1, Math.ceil(b.length / 256))), bs = Math.ceil(b.length / nb);
        const blocks = Array.from({ length: nb }, (_, i) => H.entropy(b.slice(i * bs, (i + 1) * bs)));
        const entTag = ent > 7.5 ? '<span class="tag bad">chiffré ou compressé</span>' : ent > 6 ? '<span class="tag warn">dense / encodé</span>' : '<span class="tag ok">structuré / texte</span>';
        const res = H.$('#re-res', v);
        res.innerHTML = `<div class="card"><h3>Fiche d'identité — ${H.esc(name)}</h3><table class="kv">
          <tr><th>Taille</th><td>${b.length.toLocaleString('fr-FR')} octets</td></tr>
          <tr><th>Type détecté</th><td>${types.map(H.esc).join('<br>')}</td></tr>
          <tr><th>Entropie globale</th><td>${ent.toFixed(3)} bits/octet ${entTag}</td></tr>
          <tr><th>MD5</th><td class="mono">${md5}</td></tr><tr><th>SHA-1</th><td class="mono">${s1}</td></tr><tr><th>SHA-256</th><td class="mono">${s256}</td></tr></table>
          <p class="hint">Astuce : colle le SHA-256 dans VirusTotal pour voir si le fichier est déjà connu, sans l'envoyer.</p></div>
          <div class="card"><h3>Entropie par bloc</h3><div style="display:flex;align-items:flex-end;gap:2px;height:90px">${blocks.map((e, i) => `<i title="bloc ${i}: ${e.toFixed(2)}" style="flex:1;height:${Math.max(2, e / 8 * 100)}%;background:${e > 7.5 ? 'var(--bad)' : e > 6 ? 'var(--warn)' : 'var(--ok)'}"></i>`).join('')}</div>
          <p class="hint">Un bloc rouge au milieu d'un exécutable peut signaler une section packée ou une charge chiffrée.</p></div>
          <div class="card" id="re-tabs"></div>`;
        H.tabs(H.$('#re-tabs', res), [
          { id: 'flag', label: `Chaînes suspectes (${flagged.length})`, render: x => x.innerHTML = flagged.length ? '<table class="kv"><tr><th>Offset</th><th>Chaîne</th><th>Pourquoi</th></tr>' + flagged.slice(0, 300).map(([o, s, w]) => `<tr><td class="mono">0x${o.toString(16)}</td><td class="mono">${H.esc(s.slice(0, 160))}</td><td>${w.join(', ')}</td></tr>`).join('') + '</table>' : '<p class="hint">Rien de suspect repéré dans les chaînes.</p>' },
          { id: 'str', label: `Toutes les chaînes (${strs.length})`, render: x => { x.innerHTML = '<div class="out"></div>'; x.firstChild.textContent = strs.map(([o, s]) => `0x${o.toString(16).padStart(6, '0')}  ${s}`).join('\n'); } },
          { id: 'hex', label: 'Hexdump', render: x => x.innerHTML = `<div class="hex">${hexdump(b)}</div>` },
        ]);
        H.setResult(`Analyse du fichier ${name}`, `Taille ${b.length} o\nType : ${types.join(' / ')}\nEntropie ${ent.toFixed(2)}\nSHA-256 ${s256}\nChaînes suspectes :\n${flagged.slice(0, 25).map(f => `${f[1].slice(0, 100)} (${f[2]})`).join('\n')}`);
        res.querySelector('.card').appendChild(H.askBtn(() => 'Analyse ce fichier : que dois-je regarder en priorité ?'));
      }
      v._analyse = analyse; // utilisé par les tests
    },
    identify, strings,
    kb: [
      [['magic','signature','type de fichier','extension'], 'Les « magic bytes » sont les premiers octets d\'un fichier : 7F 45 4C 46 = ELF, 4D 5A = exécutable Windows, 50 4B 03 04 = ZIP. L\'extension peut mentir, la signature beaucoup moins.'],
      [['strings','chaine','chaîne'], 'Les chaînes lisibles d\'un binaire trahissent souvent URL, IP, messages d\'erreur, clés ou noms de fonctions. C\'est le premier réflexe avant d\'ouvrir Ghidra.'],
      [['entropie','packe','packé','upx','chiffre','chiffré'], 'Entropie proche de 8 sur une grande zone = données compressées ou chiffrées. Sur un exécutable, ça évoque un packer (UPX…) : essaie « upx -d » ou analyse dynamique dans une VM.'],
      [['ghidra','desassembl','désassembl','ida','decompil','décompil'], 'Pour aller plus loin : Ghidra (gratuit, NSA) ou IDA Free pour désassembler, x64dbg/GDB pour déboguer. Commence par la fonction main et les chaînes repérées ici.'],
      [['virustotal','hash','sha256','malware'], 'Cherche le SHA-256 sur VirusTotal plutôt que d\'envoyer le fichier : si c\'est un document confidentiel, l\'envoyer le rendrait visible aux abonnés de VirusTotal.'],
      [['virtualalloc','createremotethread','api'], 'VirtualAlloc + WriteProcessMemory + CreateRemoteThread est le trio classique de l\'injection de code dans un autre processus. À elles seules ces API ne prouvent rien, mais ensemble elles méritent une analyse.'],
    ],
  });
})();
