// Salle 02 — Labo de chimie des données : on enchaîne des « réactifs » (encodages)
(() => {
  // chaque réactif prend et rend des octets
  const R = {
    'b64e':  { n: 'Base64 →',   f: b => H.toBytes(H.b64(b)) },
    'b64d':  { n: '← Base64',   f: b => H.fromB64(H.toText(b)) },
    'hexe':  { n: 'Hex →',      f: b => H.toBytes(H.hex(b)) },
    'hexd':  { n: '← Hex',      f: b => H.fromHex(H.toText(b)) },
    'urle':  { n: 'URL →',      f: b => H.toBytes(encodeURIComponent(H.toText(b))) },
    'urld':  { n: '← URL',      f: b => H.toBytes(decodeURIComponent(H.toText(b).replace(/\+/g, ' '))) },
    'bine':  { n: 'Binaire →',  f: b => H.toBytes([...b].map(x => x.toString(2).padStart(8, '0')).join(' ')) },
    'bind':  { n: '← Binaire',  f: b => { const s = H.toText(b).replace(/[^01]/g, ''); return new Uint8Array(s.match(/.{8}/g)?.map(x => parseInt(x, 2)) || []); } },
    'b32e':  { n: 'Base32 →',   f: b => { const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'; let bits = '', o = ''; b.forEach(x => bits += x.toString(2).padStart(8, '0')); for (let i = 0; i < bits.length; i += 5) o += A[parseInt(bits.slice(i, i + 5).padEnd(5, '0'), 2)]; while (o.length % 8) o += '='; return H.toBytes(o); } },
    'b32d':  { n: '← Base32',   f: b => { const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'; const s = H.toText(b).toUpperCase().replace(/[=\s]/g, ''); let bits = ''; for (const c of s) { const i = A.indexOf(c); if (i < 0) throw new Error('Caractère Base32 invalide : ' + c); bits += i.toString(2).padStart(5, '0'); } return new Uint8Array(bits.match(/.{8}/g)?.map(x => parseInt(x, 2)) || []); } },
    'gzipd': { n: '← Gzip',     f: async b => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()) },
    'gzipe': { n: 'Gzip →',     f: async b => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()) },
    'morsed':{ n: '← Morse',    f: b => { const M = {'.-':'A','-...':'B','-.-.':'C','-..':'D','.':'E','..-.':'F','--.':'G','....':'H','..':'I','.---':'J','-.-':'K','.-..':'L','--':'M','-.':'N','---':'O','.--.':'P','--.-':'Q','.-.':'R','...':'S','-':'T','..-':'U','...-':'V','.--':'W','-..-':'X','-.--':'Y','--..':'Z','-----':'0','.----':'1','..---':'2','...--':'3','....-':'4','.....':'5','-....':'6','--...':'7','---..':'8','----.':'9'}; return H.toBytes(H.toText(b).trim().split(/\s*\/\s*|\s{3,}/).map(w => w.split(/\s+/).map(c => M[c] || '?').join('')).join(' ')); } },
    'html':  { n: '← Entités HTML', f: b => { const t = document.createElement('textarea'); t.innerHTML = H.toText(b); return H.toBytes(t.value); } },
    'rot13': { n: 'ROT13',      f: b => rot(b, 13) },
    'rotn':  { n: 'ROT n',      p: { k: 'Décalage', v: '3' }, f: (b, p) => rot(b, +p || 0) },
    'xor':   { n: 'XOR',        p: { k: 'Clé (texte ou 0x..)', v: '0x2a' }, f: (b, p) => {
      const key = /^0x[0-9a-f]+$/i.test(p) ? H.fromHex(p) : H.toBytes(p);
      if (!key.length) throw new Error('Clé XOR vide'); return b.map((x, i) => x ^ key[i % key.length]); } },
    'rev':   { n: 'Inverser',   f: b => H.toBytes([...H.toText(b)].reverse().join('')) },
    'up':    { n: 'MAJUSCULES', f: b => H.toBytes(H.toText(b).toUpperCase()) },
    'low':   { n: 'minuscules', f: b => H.toBytes(H.toText(b).toLowerCase()) },
  };
  function rot(b, n) {
    n = ((n % 26) + 26) % 26;
    return b.map(x => x >= 65 && x <= 90 ? (x - 65 + n) % 26 + 65 : x >= 97 && x <= 122 ? (x - 97 + n) % 26 + 97 : x);
  }

  // réaction automatique : on essaie de deviner les couches d'encodage
  function autoReact(text) {
    const steps = []; let cur = H.toBytes(text.trim());
    for (let depth = 0; depth < 8; depth++) {
      const s = H.toText(cur).trim(); let next = null, name = null;
      try {
        if (/^[01\s]+$/.test(s) && s.replace(/\s/g, '').length % 8 === 0 && s.length >= 8) { next = R.bind.f(cur); name = '← Binaire'; }
        else if (/^(0x)?[0-9a-f\s]+$/i.test(s) && s.replace(/\s|0x/gi, '').length % 2 === 0 && s.length >= 4) { next = H.fromHex(s); name = '← Hex'; }
        else if (/%[0-9a-f]{2}/i.test(s)) { next = R.urld.f(cur); name = '← URL'; }
        else if (/^[A-Za-z0-9+/_-]+={0,2}$/.test(s) && s.length >= 8 && s.length % 4 !== 1) { const d = H.fromB64(s); if (H.printable(d) || depth < 6) { next = d; name = '← Base64'; } }
      } catch { next = null; }
      if (!next || !next.length || (!H.printable(next) && !/^[A-Za-z0-9+/=]+$/.test(H.toText(next)))) break;
      steps.push(name); cur = next;
    }
    // dernière chance : ROT13 si on obtient plus de mots courants
    const t = H.toText(cur), r = H.toText(rot(cur, 13));
    const score = s => (s.toLowerCase().match(/\b(the|and|flag|le|la|les|de|et|pour|est|password|admin)\b/g) || []).length;
    if (score(r) > score(t)) { steps.push('ROT13'); cur = rot(cur, 13); }
    return { steps, out: cur };
  }

  H.register('chimie', {
    num: '02', name: 'Labo de chimie', tools: 'Encodages · XOR · Réaction auto',
    intro: 'Paillasses, fioles et hottes aspirantes. Chaque fiole est une transformation : on les verse dans l\'ordre pour faire réagir les données.',
    render(v) {
      let bench = [{ id: 'b64d' }];
      v.innerHTML = `<div class="grid2">
        <div class="card"><h3>Échantillon (entrée)</h3><textarea id="ch-in">SGFuZ2FyIDUxIDogYmllbnZlbnVlIGF1IGxhYm8gIQ==</textarea></div>
        <div class="card"><h3>Produit (sortie)</h3><div class="out" id="ch-out"></div><p class="hint" id="ch-meta"></p></div></div>
        <div class="card"><h3>Paillasse — ordre des réactifs</h3><div class="bench" id="ch-bench"></div>
        <div class="shelf" id="ch-shelf"></div>
        <div class="row" style="margin-top:12px"><button class="btn primary" id="ch-auto">⚗ Réaction automatique</button><button class="btn" id="ch-clear">Vider la paillasse</button><button class="btn" id="ch-save">Mémoriser la recette</button><select id="ch-recipes" style="max-width:220px"><option value="">Recettes mémorisées…</option></select><span class="hint" id="ch-auto-out"></span></div></div>`;
      const shelf = H.$('#ch-shelf', v);
      Object.entries(R).forEach(([id, r]) => {
        const b = document.createElement('button'); b.className = 'btn'; b.textContent = '+ ' + r.n; b.dataset.r = id;
        b.onclick = () => { bench.push({ id, p: r.p?.v }); draw(); }; shelf.appendChild(b);
      });
      const draw = () => {
        const bz = H.$('#ch-bench', v); bz.innerHTML = bench.length ? '' : '<span class="hint">Ajoute des réactifs depuis l\'étagère ci-dessous.</span>';
        bench.forEach((s, i) => {
          const r = R[s.id]; const d = document.createElement('span'); d.className = 'vial';
          d.innerHTML = `${i + 1}. ${r.n}` + (r.p ? ` <input value="${H.esc(s.p)}" style="width:90px;padding:2px 6px" title="${r.p.k}">` : '') + ' <button title="Retirer">✕</button>';
          if (r.p) H.$('input', d).oninput = e => { s.p = e.target.value; run(); };
          H.$('button', d).onclick = () => { bench.splice(i, 1); draw(); };
          bz.appendChild(d);
        });
        run();
      };
      let runId = 0;
      const run = async () => {
        const me = ++runId;
        let b = H.toBytes(H.$('#ch-in', v).value); const out = H.$('#ch-out', v), meta = H.$('#ch-meta', v);
        try {
          for (const s of bench) b = await R[s.id].f(b, s.p);
          if (me !== runId) return;
          const txt = H.printable(b) ? H.toText(b) : '(binaire) ' + H.hex(b);
          out.textContent = txt; out.style.color = '';
          meta.textContent = `${b.length} octets · entropie ${H.entropy(b).toFixed(2)} bits/octet`;
          H.setResult('Chaîne de réactifs : ' + bench.map(s => R[s.id].n).join(' → '), 'Entrée : ' + H.$('#ch-in', v).value.slice(0, 500) + '\nSortie : ' + txt);
        } catch (e) { if (me !== runId) return; out.textContent = 'Réaction impossible : ' + e.message; out.style.color = 'var(--bad)'; meta.textContent = ''; }
      };
      H.$('#ch-in', v).oninput = run;
      H.$('#ch-clear', v).onclick = () => { bench = []; draw(); };
      const RK = 'h51-recettes', getR = () => { try { return JSON.parse(localStorage.getItem(RK) || '{}'); } catch { return {}; } };
      const fillR = () => { const sel = H.$('#ch-recipes', v); sel.innerHTML = '<option value="">Recettes mémorisées…</option>' + Object.keys(getR()).map(k => `<option>${H.esc(k)}</option>`).join(''); };
      H.$('#ch-save', v).onclick = () => { if (!bench.length) return; const name = bench.map(s => R[s.id].n).join(' → ').slice(0, 60); const r = getR(); r[name] = bench; try { localStorage.setItem(RK, JSON.stringify(r)); } catch {} fillR(); H.$('#ch-recipes', v).value = name; };
      H.$('#ch-recipes', v).onchange = e => { const r = getR()[e.target.value]; if (r) { bench = r.map(x => ({ ...x })); draw(); } };
      fillR();
      H.$('#ch-auto', v).onclick = () => {
        const { steps } = autoReact(H.$('#ch-in', v).value);
        bench = steps.map(n => { const id = Object.keys(R).find(k => R[k].n === n); return { id }; });
        H.$('#ch-auto-out', v).textContent = steps.length ? `${steps.length} couche(s) détectée(s)` : 'Aucune couche reconnue — essaie à la main ou demande à Atlas.';
        draw();
      };
      draw();
      v.querySelector('.card:last-child').appendChild(H.askBtn(() => 'Que penses-tu de ce résultat ? Quelle transformation essayer ensuite ?'));
    },
    autoReact,
    kb: [
      [['base64','b64','=='], 'Base64 utilise A-Z, a-z, 0-9, + et /, avec du remplissage = à la fin. Longueur multiple de 4. Ce n\'est pas du chiffrement : n\'importe qui le décode.'],
      [['hex','hexadecimal','hexadécimal'], 'L\'hexadécimal écrit chaque octet avec deux caractères 0-9a-f. « 48 61 6e » = « Han ».'],
      [['xor'], 'XOR avec une clé : appliquer deux fois la même clé redonne l\'original. Si tu connais une partie du texte clair (ex. « flag{ »), XOR-le avec le chiffré pour retrouver la clé.'],
      [['rot','cesar','césar','rot13'], 'ROT13 décale chaque lettre de 13 : l\'appliquer deux fois revient au départ. Pour un autre décalage, utilise ROT n ou la salle Crypto qui teste les 25 décalages.'],
      [['automatique','auto','reaction','réaction'], 'La réaction automatique reconnaît binaire, hex, URL, Base64 et ROT13, en boucle jusqu\'à 8 couches. Si elle s\'arrête, regarde l\'entropie : proche de 8 = données chiffrées ou compressées.'],
      [['entropie'], 'L\'entropie mesure le désordre : texte français ≈ 4 à 4,5 bits/octet, Base64 ≈ 6, chiffré ou compressé ≈ 7,9 à 8.'],
    ],
  });
})();
