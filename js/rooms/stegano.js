// Salle 14 — Labo de stéganographie : plans de bits, LSB, données après la fin
(() => {
  const MAGIC = [0x48, 0x35, 0x31]; // « H51 » : en-tête du format de ce labo

  /* ---------- LSB ---------- */
  function extract(data, chans, bit = 0, maxBytes = 1 << 20) {
    const out = []; let cur = 0, n = 0;
    for (let p = 0; p < data.length && out.length < maxBytes; p += 4)
      for (const c of chans) { cur = (cur << 1) | ((data[p + c] >> bit) & 1); if (++n === 8) { out.push(cur); cur = 0; n = 0; if (out.length >= maxBytes) break; } }
    return new Uint8Array(out);
  }
  function readHangar(bytes) {
    if (bytes[0] !== MAGIC[0] || bytes[1] !== MAGIC[1] || bytes[2] !== MAGIC[2]) return null;
    const len = (bytes[3] << 24 | bytes[4] << 16 | bytes[5] << 8 | bytes[6]) >>> 0;
    if (len > bytes.length - 7) return null;
    return H.toText(bytes.subarray(7, 7 + len));
  }
  function embed(img, text) {
    const msg = H.toBytes(text), len = msg.length;
    const payload = new Uint8Array(7 + len); payload.set(MAGIC); payload.set([len >>> 24 & 255, len >>> 16 & 255, len >>> 8 & 255, len & 255], 3); payload.set(msg, 7);
    const cap = Math.floor(img.width * img.height * 3 / 8);
    if (payload.length > cap) throw new Error(`Message trop long : ${payload.length} octets pour une capacité de ${cap}`);
    const d = new Uint8ClampedArray(img.data); let bitI = 0;
    for (let p = 0; p < d.length; p += 4) {
      d[p + 3] = 255;
      for (let c = 0; c < 3; c++) {
        if (bitI < payload.length * 8) { const bv = (payload[bitI >> 3] >> (7 - (bitI & 7))) & 1; d[p + c] = (d[p + c] & 0xfe) | bv; bitI++; }
      }
    }
    return new ImageData(d, img.width, img.height);
  }

  /* ---------- données après la fin ---------- */
  function trailing(b) {
    const find = (sig, from = 0) => { outer: for (let i = from; i <= b.length - sig.length; i++) { for (let j = 0; j < sig.length; j++) if (b[i + j] !== sig[j]) continue outer; return i; } return -1; };
    if (b[0] === 0x89 && b[1] === 0x50) { const i = find([0x49, 0x45, 0x4e, 0x44]); return i < 0 ? null : { fmt: 'PNG', end: i + 8 }; }
    if (b[0] === 0xff && b[1] === 0xd8) { const sos = find([0xff, 0xda]); const i = find([0xff, 0xd9], sos < 0 ? 2 : sos); return i < 0 ? null : { fmt: 'JPEG', end: i + 2 }; }
    if (b[0] === 0x47 && b[1] === 0x49) return { fmt: 'GIF', end: null };
    return { fmt: '?', end: null };
  }

  /* ---------- image de démonstration ---------- */
  async function demo() {
    const w = 480, h = 270, cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const x = cv.getContext('2d');
    const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#1d2b45'); g.addColorStop(1, '#e3874d'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.fillStyle = '#121417'; x.beginPath(); x.moveTo(60, 230); x.quadraticCurveTo(240, 40, 420, 230); x.fill();
    x.fillRect(0, 228, w, 42);
    for (let i = 0; i < w; i += 24) { x.fillStyle = (i / 24) % 2 ? '#111' : '#f2c230'; x.fillRect(i, 236, 12, 6); }
    x.fillStyle = '#f2c230'; x.font = 'bold 40px monospace'; x.textAlign = 'center'; x.fillText('51', 240, 205);
    x.fillStyle = '#2b3240'; x.fillRect(205, 212, 70, 18);
    for (let i = 0; i < 60; i++) { x.fillStyle = `rgba(255,255,255,${(i * 37 % 10) / 14})`; x.fillRect((i * 97) % w, (i * 53) % 120, 2, 2); }
    let img = x.getImageData(0, 0, w, h);
    img = embed(img, 'Bravo ! Tu as extrait le message caché dans les bits de poids faible de cette image. — Atlas, Hangar 51');
    x.putImageData(img, 0, 0);
    const png = new Uint8Array(await (await new Promise(r => cv.toBlob(r, 'image/png'))).arrayBuffer());
    const tail = H.toBytes('\n--- données ajoutées après la fin du PNG ---\nNote de l\'équipe : le mot de passe du coffre de la salle crypto change lundi.\n');
    const all = new Uint8Array(png.length + tail.length); all.set(png); all.set(tail, png.length);
    return all;
  }

  async function toImageData(bytes) {
    const bmp = await createImageBitmap(new Blob([bytes]));
    const cv = document.createElement('canvas'); cv.width = bmp.width; cv.height = bmp.height;
    const x = cv.getContext('2d', { willReadFrequently: true }); x.drawImage(bmp, 0, 0);
    return x.getImageData(0, 0, bmp.width, bmp.height);
  }

  H.register('stegano', {
    num: '14', name: 'Labo de stéganographie', tools: 'Plans de bits · Extraction LSB · Fin de fichier · Cacher',
    intro: 'Une chambre noire et des loupes. Une image peut en cacher une autre, un texte, ou tout un fichier collé derrière sa fin.',
    render(v) {
      let file = null, img = null;
      v.innerHTML = `<div class="card"><div class="row"><div class="drop" id="st-drop" style="flex:1">Dépose une image (PNG, JPEG, BMP, GIF) — analyse locale<br><span class="hint" id="st-name"></span></div>
        <button class="btn" id="st-demo">Image de démonstration</button></div><input type="file" id="st-f" accept="image/*" hidden></div>
        <div id="st-body"></div>`;
      const body = H.$('#st-body', v);
      const load = async (name, bytes) => {
        file = { name, bytes };
        try { img = await toImageData(bytes); } catch { body.innerHTML = '<div class="card"><p class="tag bad">Image illisible par le navigateur.</p></div>'; return; }
        H.$('#st-name', v).textContent = `${name} — ${img.width}×${img.height} px — ${bytes.length.toLocaleString('fr-FR')} octets`;
        draw();
      };
      const draw = () => {
        body.innerHTML = '';
        H.tabs(body, [
          { id: 'plans', label: 'Plans de bits', render(b) {
            b.innerHTML = `<div class="card"><div class="row"><span class="hint" style="margin:0">Canal</span><div class="seg" id="st-ch">${['Rouge', 'Vert', 'Bleu', 'Alpha'].map((c, i) => `<button data-c="${i}" class="${i === 0 ? 'on' : ''}">${c}</button>`).join('')}</div>
              <span class="hint" style="margin:0">Bit</span><div class="seg" id="st-bit">${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<button data-b="${i}" class="${i === 0 ? 'on' : ''}">${i}</button>`).join('')}</div></div>
              <div class="grid2" style="margin-top:12px"><div><p class="hint">Original</p><canvas id="st-orig" class="stcv"></canvas></div><div><p class="hint" id="st-lbl"></p><canvas id="st-plane" class="stcv"></canvas></div></div>
              <p class="hint">Le bit 0 (poids faible) d'une photo normale ressemble à du bruit uniforme. Des zones régulières, un bloc en haut de l'image ou un motif net signalent souvent des données cachées.</p></div>`;
            const o = H.$('#st-orig', b), pl = H.$('#st-plane', b);
            [o, pl].forEach(c => { c.width = img.width; c.height = img.height; });
            o.getContext('2d').putImageData(img, 0, 0);
            let ch = 0, bit = 0;
            const plane = () => {
              const d = new ImageData(img.width, img.height), s = img.data;
              for (let p = 0; p < s.length; p += 4) { const v2 = (s[p + ch] >> bit) & 1 ? 255 : 0; d.data[p] = d.data[p + 1] = d.data[p + 2] = v2; d.data[p + 3] = 255; }
              pl.getContext('2d').putImageData(d, 0, 0);
              H.$('#st-lbl', b).textContent = `${['Rouge', 'Vert', 'Bleu', 'Alpha'][ch]} — bit ${bit}`;
            };
            H.$('#st-ch', b).onclick = e => { const t = e.target.closest('button'); if (!t) return; ch = +t.dataset.c; H.$$('#st-ch button', b).forEach(x => x.classList.toggle('on', x === t)); plane(); };
            H.$('#st-bit', b).onclick = e => { const t = e.target.closest('button'); if (!t) return; bit = +t.dataset.b; H.$$('#st-bit button', b).forEach(x => x.classList.toggle('on', x === t)); plane(); };
            plane();
          }},
          { id: 'lsb', label: 'Extraire (LSB)', render(b) {
            b.innerHTML = `<div class="card"><div class="row">${['R', 'G', 'B', 'A'].map((c, i) => `<label style="flex-direction:row;align-items:center;gap:6px;color:var(--text)"><input type="checkbox" data-c="${i}" ${i < 3 ? 'checked' : ''}> ${c}</label>`).join('')}
              <label style="flex-direction:row;align-items:center;gap:6px">Bit <select id="lsb-bit">${[0, 1, 2].map(i => `<option>${i}</option>`).join('')}</select></label><button class="btn primary" id="lsb-go">Extraire</button></div>
              <div id="lsb-out"></div><p class="hint">Les outils de CTF (zsteg, stegsolve) testent toutes les combinaisons de canaux, de bits et d'ordres ; ici l'ordre est ligne par ligne, canal par canal.</p></div>`;
            const run = () => {
              const chans = H.$$('input[data-c]', b).filter(c => c.checked).map(c => +c.dataset.c);
              const o = H.$('#lsb-out', b); if (!chans.length) { o.innerHTML = '<p class="hint">Choisis au moins un canal.</p>'; return; }
              const bytes = extract(img.data, chans, +H.$('#lsb-bit', b).value, 4096), msg = readHangar(bytes);
              const head = bytes.subarray(0, 512), printable = [...head].filter(x => x >= 32 && x < 127 || x === 10).length / head.length;
              o.innerHTML = msg !== null ? `<p><span class="tag bad">Message trouvé</span> (format Hangar 51 : en-tête « H51 » + longueur)</p><div class="out"></div>`
                : `<p>${printable > .85 ? '<span class="tag warn">Texte lisible au début</span>' : '<span class="tag ok">Rien de lisible avec ces réglages</span>'} · ${(printable * 100).toFixed(0)} % de caractères imprimables · entropie ${H.entropy(head).toFixed(2)}</p><div class="out"></div>`;
              H.$('.out', o).textContent = msg !== null ? msg : [...head].map(x => x >= 32 && x < 127 ? String.fromCharCode(x) : '.').join('');
              H.setResult('Extraction LSB (' + chans.map(c => 'RGBA'[c]).join('') + ', bit ' + H.$('#lsb-bit', b).value + ') sur ' + file.name, msg !== null ? 'Message : ' + msg : 'Début : ' + H.$('.out', o).textContent.slice(0, 300));
              o.appendChild(H.askBtn(() => 'Comment chercher d\'autres données cachées dans cette image ?'));
            };
            H.$('#lsb-go', b).onclick = run; run();
          }},
          { id: 'fin', label: 'Après la fin du fichier', render(b) {
            const t = trailing(file.bytes), extra = t && t.end !== null ? file.bytes.subarray(t.end) : null;
            b.innerHTML = `<div class="card"><table class="kv"><tr><th>Format</th><td>${t ? t.fmt : '?'}</td></tr><tr><th>Fin officielle de l'image</th><td>${t && t.end !== null ? 'octet ' + t.end.toLocaleString('fr-FR') + ' (0x' + t.end.toString(16) + ')' : 'non déterminée pour ce format'}</td></tr>
              <tr><th>Octets après la fin</th><td>${extra ? `<span class="tag ${extra.length ? 'bad' : 'ok'}">${extra.length.toLocaleString('fr-FR')}</span>` : '—'}</td></tr>
              ${extra && extra.length ? `<tr><th>Type des données ajoutées</th><td>${H.rooms.retro.identify(extra).map(H.esc).join(', ')}</td></tr>` : ''}</table>
              ${extra && extra.length ? '<h3 style="margin-top:12px">Aperçu</h3><div class="out" id="fin-out"></div><p class="hint">Pour séparer les fichiers en ligne de commande : <code>binwalk -e image.png</code> ou <code>tail -c +' + (t.end + 1) + ' image.png > extrait.bin</code>.</p>' : '<p class="hint" style="margin-top:10px">Rien après la fin : pas de fichier collé derrière l\'image.</p>'}</div>`;
            if (extra && extra.length) {
              H.$('#fin-out', b).textContent = H.printable(extra.subarray(0, 2048)) ? H.toText(extra.subarray(0, 2048)) : H.hex(extra.subarray(0, 512)).match(/.{1,32}/g).join('\n');
              H.setResult('Données après la fin de ' + file.name, `${extra.length} octets, type : ${H.rooms.retro.identify(extra).join(', ')}\n` + H.$('#fin-out', b).textContent.slice(0, 500));
              b.firstElementChild.appendChild(H.askBtn(() => 'Que faire de ces données trouvées après la fin de l\'image ?'));
            }
          }},
          { id: 'cacher', label: 'Cacher un message', render(b) {
            const cap = Math.floor(img.width * img.height * 3 / 8) - 7;
            b.innerHTML = `<div class="grid2"><div class="card"><h3>Message à cacher dans cette image</h3><textarea id="hd-msg" style="min-height:120px;font-family:var(--sans)">Rendez-vous au quai de chargement à 23 h.</textarea>
              <p class="hint">Capacité : ${cap.toLocaleString('fr-FR')} octets (1 bit par canal R, V, B). Le résultat est un PNG : le JPEG recompresse l'image et détruirait le message.</p>
              <button class="btn primary" id="hd-go">Cacher et créer le PNG</button></div><div class="card"><h3>Résultat</h3><canvas id="hd-cv" class="stcv"></canvas><div id="hd-out"></div></div></div>`;
            H.$('#hd-go', b).onclick = async () => {
              const o = H.$('#hd-out', b);
              try {
                const out = embed(img, H.$('#hd-msg', b).value), cv = H.$('#hd-cv', b); cv.width = out.width; cv.height = out.height; cv.getContext('2d').putImageData(out, 0, 0);
                const blob = await new Promise(r => cv.toBlob(r, 'image/png')); const bytes = new Uint8Array(await blob.arrayBuffer());
                const check = readHangar(extract(out.data, [0, 1, 2], 0, 7 + H.toBytes(H.$('#hd-msg', b).value).length));
                o.innerHTML = `<p><span class="tag ${check !== null ? 'ok' : 'bad'}">${check !== null ? 'Message vérifié' : 'Échec de vérification'}</span> L'image paraît identique à l'œil nu.</p><div class="row"><a class="btn" id="hd-dl">Télécharger le PNG</a><button class="btn" id="hd-re">Analyser ce PNG</button></div>`;
                const a = H.$('#hd-dl', o); a.href = URL.createObjectURL(blob); a.download = 'hangar51-message.png';
                H.$('#hd-re', o).onclick = () => load('hangar51-message.png', bytes);
              } catch (e) { o.innerHTML = `<p class="tag bad">${H.esc(e.message)}</p>`; }
            };
          }},
        ]);
      };
      const drop = H.$('#st-drop', v), fin = H.$('#st-f', v);
      drop.onclick = () => fin.click(); drop.ondragover = e => { e.preventDefault(); drop.classList.add('over'); }; drop.ondragleave = () => drop.classList.remove('over');
      drop.ondrop = async e => { e.preventDefault(); drop.classList.remove('over'); const f = e.dataTransfer.files[0]; if (f) load(f.name, new Uint8Array(await f.arrayBuffer())); };
      fin.onchange = async () => { const f = fin.files[0]; if (f) load(f.name, new Uint8Array(await f.arrayBuffer())); };
      H.$('#st-demo', v).onclick = async () => load('demo-hangar51.png (image fictive)', await demo());
      if (v.isConnected) H.$('#st-demo', v).click();
    },
    extract, readHangar, embed, trailing, demo,
    kb: [
      [['lsb','poids faible','stegano','stéganographie','steganographie'], 'Stéganographie LSB : on remplace le bit de poids faible de chaque composante de couleur par un bit du message. Chaque valeur change d\'au plus 1 sur 255 : invisible à l\'œil, mais visible dans le plan de bits 0 et détectable par analyse statistique.'],
      [['zsteg','stegsolve','binwalk','steghide','outil'], 'Outils classiques en CTF : zsteg (LSB sur PNG/BMP, toutes combinaisons), stegsolve (plans de bits, filtres), binwalk (fichiers collés ou intégrés), steghide et stegseek (JPEG protégé par mot de passe), exiftool (métadonnées).'],
      [['fin','iend','ffd9','apres','après','colle','collé'], 'Un PNG se termine par le bloc IEND, un JPEG par FF D9. Les visionneuses s\'arrêtent là, donc on peut coller un ZIP ou un texte derrière sans que l\'image change. binwalk -e les extrait.'],
      [['jpeg','jpg','compression'], 'Le LSB ne survit pas au JPEG : la compression modifie les pixels. Les outils pour JPEG (steghide, F5) cachent les données dans les coefficients DCT. C\'est aussi pourquoi les réseaux sociaux, qui recompressent, détruisent la plupart des messages cachés.'],
      [['detecter','détecter','steganalyse','stéganalyse'], 'Stéganalyse : comparer les plans de bits, l\'analyse du chi carré sur les paires de valeurs, la taille du fichier par rapport à sa compression attendue, et chercher des octets après la fin.'],
    ],
  });
})();
