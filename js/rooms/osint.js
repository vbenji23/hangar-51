// Salle 06 — Salle OSINT : sources ouvertes
(() => {
  const DORKS = d => [
    ['Fichiers bureautiques exposés', `site:${d} (ext:pdf OR ext:docx OR ext:xlsx OR ext:pptx)`],
    ['Pages de connexion', `site:${d} (inurl:login OR inurl:admin OR inurl:signin OR intitle:"connexion")`],
    ['Sous-domaines indexés', `site:*.${d} -site:www.${d}`],
    ['Listings de répertoires', `site:${d} intitle:"index of"`],
    ['Fichiers de config / sauvegardes', `site:${d} (ext:env OR ext:bak OR ext:sql OR ext:log OR ext:conf)`],
    ['Messages d\'erreur', `site:${d} ("sql syntax" OR "warning: mysql" OR "stack trace" OR "fatal error")`],
    ['Mentions hors du site', `"${d}" -site:${d}`],
    ['Code publié sur GitHub', `site:github.com "${d}"`],
    ['Collages publics', `site:pastebin.com "${d}"`],
  ];
  const PIVOTS = d => [
    ['Certificats (sous-domaines)', `https://crt.sh/?q=%25.${d}`],
    ['Archives du site', `https://web.archive.org/web/*/${d}/*`],
    ['Scan de la page', `https://urlscan.io/search/#domain:${d}`],
    ['DNS et historique', `https://dnsdumpster.com/`],
    ['Réputation', `https://www.virustotal.com/gui/domain/${d}`],
    ['Services exposés', `https://www.shodan.io/search?query=hostname%3A${d}`],
    ['WHOIS / RDAP', `https://client.rdap.org/?type=domain&object=${d}`],
    ['Enregistrements DNS', `https://dns.google/query?name=${d}&rr_type=ANY`],
  ];
  const IP_PIVOTS = ip => [
    ['Services exposés (Shodan)', `https://www.shodan.io/host/${ip}`], ['Censys', `https://search.censys.io/hosts/${ip}`],
    ['Réputation (AbuseIPDB)', `https://www.abuseipdb.com/check/${ip}`], ['VirusTotal', `https://www.virustotal.com/gui/ip-address/${ip}`],
    ['Propriétaire (RDAP)', `https://client.rdap.org/?type=ip&object=${ip}`], ['GreyNoise', `https://viz.greynoise.io/ip/${ip}`],
  ];
  const SITES = [['GitHub','https://github.com/{u}'],['GitLab','https://gitlab.com/{u}'],['TryHackMe','https://tryhackme.com/p/{u}'],['Root-Me','https://www.root-me.org/{u}'],
    ['Hack The Box (recherche)','https://www.google.com/search?q=site%3Aapp.hackthebox.com+%22{u}%22'],['Reddit','https://www.reddit.com/user/{u}'],['X','https://x.com/{u}'],
    ['Instagram','https://www.instagram.com/{u}/'],['Twitch','https://www.twitch.tv/{u}'],['YouTube','https://www.youtube.com/@{u}'],['Medium','https://medium.com/@{u}'],
    ['Docker Hub','https://hub.docker.com/u/{u}'],['PyPI','https://pypi.org/user/{u}/'],['npm','https://www.npmjs.com/~{u}'],['Keybase','https://keybase.io/{u}']];

  // Lecteur EXIF minimal pour JPEG
  function exif(buf) {
    const dv = new DataView(buf); if (dv.getUint16(0) !== 0xffd8) throw new Error('Pas un JPEG');
    let off = 2;
    while (off < dv.byteLength - 4) {
      const marker = dv.getUint16(off), len = dv.getUint16(off + 2);
      if (marker === 0xffe1 && dv.getUint32(off + 4) === 0x45786966) return parseTiff(dv, off + 10);
      if ((marker & 0xff00) !== 0xff00) break; off += 2 + len;
    }
    return {};
  }
  const TAGS = { 0x010f: 'Fabricant', 0x0110: 'Modèle', 0x0131: 'Logiciel', 0x0132: 'Date de modification', 0x013b: 'Auteur', 0x8298: 'Copyright',
    0x9003: 'Date de prise de vue', 0xa434: 'Objectif', 0xa431: 'N° de série du boîtier', 0x010e: 'Description', 0x9c9b: 'Titre (Windows)', 0x9c9f: 'Sujet (Windows)', 0xa420: 'ID unique de l\'image' };
  function parseTiff(dv, t) {
    const le = dv.getUint16(t) === 0x4949; const u16 = o => dv.getUint16(t + o, le), u32 = o => dv.getUint32(t + o, le);
    const out = {}, gps = {};
    const val = (type, count, vo) => {
      const size = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 7: 1, 10: 8 }[type] || 1;
      const p = size * count > 4 ? u32(vo) : vo;
      if (type === 2) { let s = ''; for (let i = 0; i < count - 1; i++) s += String.fromCharCode(dv.getUint8(t + p + i)); return s.trim(); }
      if (type === 3) return count === 1 ? u16(p) : Array.from({ length: count }, (_, i) => u16(p + i * 2));
      if (type === 4) return u32(p);
      if (type === 5) return Array.from({ length: count }, (_, i) => u32(p + i * 8) / (u32(p + i * 8 + 4) || 1));
      if (type === 1) { const a = []; for (let i = 0; i < count; i++) a.push(dv.getUint8(t + p + i)); return count >= 2 && count < 1024 && a[a.length - 1] === 0 && a.length % 2 === 0 ? new TextDecoder('utf-16le').decode(new Uint8Array(a)).replace(/\0+$/, '') : a; }
      return null;
    };
    const ifd = (o, target, isGps) => {
      const n = u16(o); const ptrs = {};
      for (let i = 0; i < n; i++) {
        const e = o + 2 + i * 12, tag = u16(e), type = u16(e + 2), count = u32(e + 4);
        if (tag === 0x8769 || tag === 0x8825) { ptrs[tag] = u32(e + 8); continue; }
        if (isGps) target[tag] = val(type, count, e + 8);
        else if (TAGS[tag]) target[TAGS[tag]] = val(type, count, e + 8);
      }
      return ptrs;
    };
    const p = ifd(u32(4), out);
    if (p[0x8769]) ifd(p[0x8769], out);
    if (p[0x8825]) ifd(p[0x8825], gps, true);
    if (gps[2] && gps[4]) {
      const dms = a => a[0] + a[1] / 60 + a[2] / 3600;
      const lat = dms(gps[2]) * (gps[1] === 'S' ? -1 : 1), lon = dms(gps[4]) * (gps[3] === 'W' ? -1 : 1);
      out['GPS'] = `${lat.toFixed(6)}, ${lon.toFixed(6)}`; out._lat = lat; out._lon = lon;
    }
    if (gps[6] !== undefined) out['Altitude'] = (Array.isArray(gps[6]) ? gps[6][0] : gps[6]).toFixed(1) + ' m';
    return out;
  }

  const linkList = items => '<table class="kv">' + items.map(([n, u]) => `<tr><th style="width:40%">${n}</th><td><a href="${H.esc(u)}" target="_blank" rel="noopener noreferrer">ouvrir ↗</a></td></tr>`).join('') + '</table>';
  const cleanDomain = s => s.trim().replace(/^https?:\/\//, '').replace(/\/.*$/, '').toLowerCase();

  H.register('osint', {
    num: '06', name: 'Salle OSINT', tools: 'Dorks · Pivots · EXIF · Empreinte',
    intro: 'Un mur de liège, des punaises et du fil rouge. Tout ce qui sort d\'ici vient de sources publiques — à utiliser sur ton périmètre, ton entreprise avec mandat, ou ta propre empreinte.',
    render(v) {
      H.tabs(v, [
        { id: 'domain', label: 'Domaine', render(b) {
          b.innerHTML = `<div class="card"><h3>Cible : un domaine</h3><div class="row"><input id="os-d" style="flex:1" value="exemple.fr"><button class="btn primary" id="os-go">Générer</button></div></div><div class="grid2"><div class="card"><h3>Dorks Google</h3><div id="os-dorks"></div></div><div class="card"><h3>Pivots</h3><div id="os-piv"></div></div></div>`;
          const run = () => {
            const d = cleanDomain(H.$('#os-d', b).value); if (!d) return;
            H.$('#os-dorks', b).innerHTML = '<table class="kv">' + DORKS(d).map(([n, q]) => `<tr><th style="width:38%">${n}</th><td class="mono"><a href="https://www.google.com/search?q=${encodeURIComponent(q)}" target="_blank" rel="noopener noreferrer">${H.esc(q)}</a></td></tr>`).join('') + '</table>';
            H.$('#os-piv', b).innerHTML = linkList(PIVOTS(d));
            H.setResult('Recherche OSINT sur le domaine ' + d, DORKS(d).map(x => x[1]).join('\n'));
          };
          H.$('#os-go', b).onclick = run; run();
        }},
        { id: 'ip', label: 'Adresse IP', render(b) {
          b.innerHTML = `<div class="card"><h3>Cible : une IP</h3><div class="row"><input id="os-ip" style="flex:1" value="8.8.8.8"></div><div id="os-ipl"></div></div>`;
          const run = () => { const ip = H.$('#os-ip', b).value.trim(); H.$('#os-ipl', b).innerHTML = /^[\d.:a-f]+$/i.test(ip) ? linkList(IP_PIVOTS(ip)) : '<p class="hint">Adresse invalide.</p>'; };
          H.$('#os-ip', b).oninput = run; run();
        }},
        { id: 'exif', label: 'Métadonnées photo', render(b) {
          b.innerHTML = `<div class="card"><div class="drop" id="ex-drop">Dépose une photo JPEG (analyse locale)</div><input type="file" id="ex-f" accept="image/jpeg" hidden><div id="ex-out" style="margin-top:12px"></div>
            <p class="hint">Exercice utile : vérifie tes propres photos avant de les publier. La plupart des réseaux sociaux retirent l'EXIF, mais pas les e-mails, Discord en fichier ou les sites perso.</p></div>`;
          const drop = H.$('#ex-drop', b), f = H.$('#ex-f', b);
          drop.onclick = () => f.click();
          drop.ondragover = e => { e.preventDefault(); drop.classList.add('over'); }; drop.ondragleave = () => drop.classList.remove('over');
          const go = async file => {
            const o = H.$('#ex-out', b);
            try {
              const r = exif(await file.arrayBuffer()); const keys = Object.keys(r).filter(k => !k.startsWith('_'));
              o.innerHTML = keys.length ? '<table class="kv">' + keys.map(k => `<tr><th>${k}</th><td class="mono">${H.esc(r[k])}</td></tr>`).join('') + '</table>' + (r._lat !== undefined ? `<p><span class="tag bad">Position GPS présente</span> <a target="_blank" rel="noopener noreferrer" href="https://www.openstreetmap.org/?mlat=${r._lat}&mlon=${r._lon}#map=17/${r._lat}/${r._lon}">voir sur OpenStreetMap ↗</a></p>` : '<p><span class="tag ok">Pas de position GPS</span></p>') : '<p class="tag ok">Aucune métadonnée EXIF trouvée.</p>';
              H.setResult('Métadonnées de ' + file.name, keys.map(k => `${k}: ${r[k]}`).join('\n'));
            } catch (e) { o.innerHTML = `<p class="tag bad">${H.esc(e.message)}</p>`; }
          };
          drop.ondrop = e => { e.preventDefault(); drop.classList.remove('over'); e.dataTransfer.files[0] && go(e.dataTransfer.files[0]); };
          f.onchange = () => f.files[0] && go(f.files[0]);
        }},
        { id: 'me', label: 'Ton empreinte', render(b) {
          b.innerHTML = `<div class="card"><h3>Où ton pseudo apparaît-il ?</h3><p class="hint">Pour faire l'audit de ta propre présence en ligne : ouvre chaque lien et note ce qui est public.</p>
            <div class="row"><input id="os-u" style="flex:1" value="vbenji23"></div><div id="os-ul"></div></div>`;
          const run = () => { const u = H.$('#os-u', b).value.trim().replace(/[^\w.-]/g, ''); H.$('#os-ul', b).innerHTML = u ? linkList(SITES.map(([n, t]) => [n, t.replace('{u}', encodeURIComponent(u))])) : ''; };
          H.$('#os-u', b).oninput = run; run();
        }},
      ]);
    },
    exif,
    kb: [
      [['dork','google'], 'Les dorks combinent des opérateurs Google : site: (limiter au domaine), ext:/filetype: (type de fichier), intitle:, inurl:, et le - pour exclure. On ne fait que lire ce que Google a déjà indexé.'],
      [['sous-domaine','subdomain','crt','certificat'], 'crt.sh liste les certificats TLS émis pour un domaine (journaux Certificate Transparency) : c\'est l\'une des meilleures sources passives de sous-domaines.'],
      [['exif','gps','photo','metadonnee','métadonnée'], 'L\'EXIF d\'une photo peut contenir l\'appareil, la date et la position GPS. Pour le retirer : exiftool -all= photo.jpg, ou une capture d\'écran de la photo.'],
      [['wayback','archive'], 'La Wayback Machine garde d\'anciennes versions des pages : utile pour retrouver une page supprimée, un ancien organigramme ou un fichier JS qui exposait une API.'],
      [['shodan','censys'], 'Shodan et Censys scannent Internet en continu et indexent les bannières des services. On consulte leurs résultats sans toucher soi-même la cible : ça reste de la reconnaissance passive.'],
      [['legal','légal','ethique','éthique','droit'], 'OSINT ne veut pas dire « tout est permis » : le RGPD s\'applique aux données personnelles collectées, et cibler une personne sans raison légitime peut relever du harcèlement. Garde un cadre : mandat écrit, périmètre, et ta propre empreinte pour t\'entraîner.'],
    ],
  });
})();
