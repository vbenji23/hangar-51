// Salle 22 — Salle vie privée : ce que ton navigateur révèle de toi
(() => {
  async function sha(s) { return H.hex(new Uint8Array(await crypto.subtle.digest('SHA-256', H.toBytes(s)))).slice(0, 16); }
  function canvasPrint() {
    try {
      const c = document.createElement('canvas'); c.width = 240; c.height = 60; const x = c.getContext('2d');
      x.textBaseline = 'top'; x.font = '16px Arial'; x.fillStyle = '#f60'; x.fillRect(100, 1, 62, 20);
      x.fillStyle = '#069'; x.fillText('Hangar 51 ✈ 😀 éà', 2, 15); x.fillStyle = 'rgba(102,204,0,.7)'; x.fillText('Hangar 51 ✈ 😀 éà', 4, 17);
      x.globalCompositeOperation = 'multiply'; x.fillStyle = 'rgb(255,0,255)'; x.beginPath(); x.arc(50, 30, 25, 0, Math.PI * 2); x.fill();
      return c.toDataURL();
    } catch { return ''; }
  }
  function webgl() {
    try {
      const gl = document.createElement('canvas').getContext('webgl'); if (!gl) return null;
      const d = gl.getExtension('WEBGL_debug_renderer_info');
      return { vendor: d ? gl.getParameter(d.UNMASKED_VENDOR_WEBGL) : gl.getParameter(gl.VENDOR), renderer: d ? gl.getParameter(d.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER) };
    } catch { return null; }
  }
  const FONTS = ['Arial', 'Calibri', 'Cambria', 'Comic Sans MS', 'Consolas', 'Courier New', 'Georgia', 'Helvetica Neue', 'Impact', 'Lucida Console', 'Segoe UI', 'Tahoma', 'Times New Roman', 'Trebuchet MS', 'Verdana', 'Ubuntu', 'DejaVu Sans', 'Liberation Sans', 'Noto Sans', 'Roboto', 'Open Sans', 'Fira Code', 'JetBrains Mono', 'Source Code Pro', 'San Francisco', 'Menlo', 'Monaco', 'Avenir', 'Futura', 'Garamond', 'Palatino', 'Book Antiqua', 'Franklin Gothic', 'Century Gothic', 'Cantarell', 'Hack', 'Cascadia Code', 'Papyrus', 'Wingdings', 'Bahnschrift'];
  function fonts() {
    const c = document.createElement('canvas').getContext('2d'), txt = 'mmmmmmmmmmlli1WQ@#', base = ['monospace', 'sans-serif', 'serif'];
    const w = f => { c.font = `72px ${f}`; return c.measureText(txt).width; };
    const ref = base.map(w);
    return FONTS.filter(f => base.some((b, i) => w(`'${f}',${b}`) !== ref[i]));
  }

  async function collect() {
    const n = navigator, s = screen, tz = Intl.DateTimeFormat().resolvedOptions();
    const gl = webgl(), cv = canvasPrint(), fl = fonts();
    const items = [
      ['Navigateur', 'User-Agent', n.userAgent, 10, 'Version exacte du navigateur et du système'],
      ['Navigateur', 'Langues', (n.languages || [n.language]).join(', '), 5, 'Combinées au fuseau, elles situent ta région'],
      ['Navigateur', 'Fuseau horaire', `${tz.timeZone} (UTC${-new Date().getTimezoneOffset() / 60 >= 0 ? '+' : ''}${-new Date().getTimezoneOffset() / 60})`, 4, 'Indique ta zone géographique sans demander de permission'],
      ['Navigateur', 'Ne pas suivre (DNT) / GPC', `${n.doNotTrack === '1' ? 'DNT activé' : 'DNT désactivé'} · ${n.globalPrivacyControl ? 'GPC activé' : 'GPC désactivé'}`, 1, 'Paradoxe : un réglage rare te distingue un peu plus'],
      ['Navigateur', 'Cookies', n.cookieEnabled ? 'autorisés' : 'bloqués', 1, ''],
      ['Matériel', 'Écran', `${s.width}×${s.height} px, zone utile ${s.availWidth}×${s.availHeight}, ${s.colorDepth} bits, densité ×${devicePixelRatio}`, 6, 'Les résolutions rares identifient bien'],
      ['Matériel', 'Cœurs du processeur', n.hardwareConcurrency ?? 'masqué', 3, ''],
      ['Matériel', 'Mémoire (approx.)', n.deviceMemory ? n.deviceMemory + ' Go' : 'non exposée par ce navigateur', 2, ''],
      ['Matériel', 'Écran tactile', n.maxTouchPoints ? `oui (${n.maxTouchPoints} points)` : 'non', 2, ''],
      ['Matériel', 'Carte graphique (WebGL)', gl ? `${gl.vendor} — ${gl.renderer}` : 'WebGL indisponible', gl ? 9 : 1, 'Souvent le modèle exact de GPU'],
      ['Empreinte', 'Empreinte canvas', cv ? await sha(cv) : 'bloquée', cv ? 10 : 1, 'Le même dessin rendu par ta carte graphique, ton système et tes polices donne une image légèrement unique'],
      ['Empreinte', 'Polices installées détectées', `${fl.length} : ${fl.join(', ')}`, Math.min(12, 2 + fl.length / 2), 'La liste des polices révèle logiciels installés et système'],
      ['Réseau', 'Type de connexion', n.connection ? `${n.connection.effectiveType || '?'}${n.connection.downlink ? ', ~' + n.connection.downlink + ' Mb/s' : ''}` : 'non exposé', 1, ''],
      ['Réseau', 'Page précédente (Referer)', document.referrer || 'aucune', 0, 'Les sites voient souvent d\'où tu viens'],
    ];
    const id = await sha(items.map(x => x[2]).join('|'));
    return { items, id, bits: Math.min(33, items.reduce((a, x) => a + x[3], 0) * 0.45) };
  }

  function webrtc() {
    return new Promise(res => {
      try {
        const pc = new RTCPeerConnection({ iceServers: [] }), ips = new Set();
        pc.createDataChannel('h51'); pc.onicecandidate = e => { if (!e.candidate) { pc.close(); res([...ips]); return; } const m = e.candidate.candidate.match(/(\d{1,3}(?:\.\d{1,3}){3}|[\w-]+\.local)/); if (m) ips.add(m[1]); };
        pc.createOffer().then(o => pc.setLocalDescription(o)).catch(() => res(null));
        setTimeout(() => { try { pc.close(); } catch {} res([...ips]); }, 2500);
      } catch { res(null); }
    });
  }

  H.register('vieprivee', {
    num: '22', name: 'Salle vie privée', tools: 'Empreinte du navigateur · Fuites · Conseils',
    intro: 'Un miroir sans tain. De l\'autre côté, un site web ordinaire : voici tout ce qu\'il peut apprendre de toi sans rien te demander.',
    render(v) {
      v.innerHTML = `<div class="card"><p style="margin:0">Tout est calculé ici, dans ta page, et <b>rien n'est envoyé</b> : c'est ce qu'un site pourrait collecter, pas ce que le hangar collecte.</p><div class="row" style="margin-top:10px"><button class="btn primary" id="vp-go">Analyser mon navigateur</button></div></div><div id="vp-out"></div>`;
      H.$('#vp-go', v).onclick = async () => {
        const o = H.$('#vp-out', v); o.innerHTML = '<div class="card"><p class="hint">Analyse…</p></div>';
        const r = await collect(), ips = await webrtc();
        const groups = [...new Set(r.items.map(x => x[0]))];
        const tone = r.bits > 18 ? 'bad' : r.bits > 12 ? 'warn' : 'ok';
        const local = (ips || []).filter(ip => /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(ip));
        o.innerHTML = `<div class="grid2"><div class="card"><h3>Ton empreinte</h3><div class="row"><span class="mono" style="font-size:22px;color:var(--accent)">${r.id}</span></div>
          <p>Identifiabilité estimée : <span class="tag ${tone}">≈ ${Math.round(r.bits)} bits</span></p><div class="meter"><i style="width:${Math.min(100, r.bits / 33 * 100)}%;background:var(--${tone})"></i></div>
          <p class="hint">33 bits suffisent à distinguer une personne parmi 8 milliards. Estimation grossière : pour une mesure sur une vraie population, compare avec <a href="https://coveryourtracks.eff.org" target="_blank" rel="noopener noreferrer">Cover Your Tracks (EFF)</a> ou <a href="https://amiunique.org" target="_blank" rel="noopener noreferrer">AmIUnique</a>.</p>
          <p class="hint">Cette empreinte ne dépend pas des cookies : elle reste la même en navigation privée, et après avoir vidé l'historique.</p></div>
          <div class="card"><h3>Fuite d'adresse IP locale (WebRTC)</h3>${ips === null ? '<p class="hint">WebRTC indisponible ou bloqué ici : rien ne fuit par ce canal.</p>' : local.length ? `<p><span class="tag bad">Adresse locale visible</span> <span class="mono">${local.map(H.esc).join(', ')}</span></p><p class="hint">Un site peut connaître ton adresse sur ton réseau local. Les navigateurs récents la masquent normalement derrière un nom en « .local ».</p>` : `<p><span class="tag ok">Pas d'IP locale exposée</span> ${ips.length ? `<span class="hint">(adresse masquée : ${ips.map(H.esc).join(', ')})</span>` : ''}</p>`}
          <h3 style="margin-top:14px">Réduire ton empreinte</h3><ul class="tight"><li><b>Firefox</b> : protection renforcée contre le pistage en mode strict ; <code>privacy.resistFingerprinting</code> uniformise beaucoup de ces valeurs.</li><li><b>Brave</b> brouille canvas, WebGL et polices par défaut.</li><li><b>Tor Browser</b> : tous les utilisateurs se ressemblent, c'est la protection la plus forte.</li><li>Un bloqueur comme uBlock Origin coupe la plupart des scripts de pistage.</li><li>Moins d'extensions et de polices exotiques = moins unique.</li></ul></div></div>
          ${groups.map(g => `<div class="card"><h3>${g}</h3><table class="kv">${r.items.filter(x => x[0] === g).map(([, k, val, w, why]) => `<tr><th style="width:26%">${k}</th><td class="mono">${H.esc(val)}</td><td style="width:30%"><span class="hint" style="margin:0">${H.esc(why)}</span></td></tr>`).join('')}</table></div>`).join('')}`;
        H.setResult('Empreinte du navigateur', `Identifiant ${r.id}, ≈ ${Math.round(r.bits)} bits\n` + r.items.map(x => `${x[1]} : ${String(x[2]).slice(0, 100)}`).join('\n') + `\nWebRTC : ${ips === null ? 'indisponible' : local.length ? 'IP locale exposée' : 'masquée'}`);
        o.querySelector('.card').appendChild(H.askBtn(() => 'Comment rendre mon navigateur moins identifiable sans tout casser ?'));
      };
    },
    collect,
    kb: [
      [['empreinte','fingerprint','fingerprinting'], 'L\'empreinte (fingerprinting) combine des dizaines de caractéristiques du navigateur (écran, polices, carte graphique, langue…) pour te reconnaître sans cookie. Elle survit à la navigation privée et à l\'effacement des cookies.'],
      [['canvas','webgl'], 'Empreinte canvas : le site fait dessiner un texte et des formes, puis lit les pixels. De minuscules différences de rendu (GPU, pilote, polices, anticrénelage) produisent un résultat presque unique.'],
      [['webrtc','ip locale'], 'WebRTC sert aux appels vidéo et doit découvrir tes adresses réseau. Les navigateurs récents remplacent l\'IP locale par un nom aléatoire en .local ; avec un VPN mal configuré, l\'IP publique réelle pouvait aussi fuiter.'],
      [['tor','brave','firefox','proteger','protéger'], 'Deux stratégies contre l\'empreinte : ressembler à tout le monde (Tor Browser, resistFingerprinting de Firefox) ou brouiller les valeurs à chaque visite (Brave). Les extensions anti-pistage aident, mais trop d\'extensions rendent… plus unique.'],
      [['rgpd','cnil','consentement'], 'En Europe, le pistage par empreinte est soumis au consentement comme les cookies (directive ePrivacy, lignes directrices de la CNIL). Un site qui le fait sans demander est en infraction.'],
    ],
  });
})();
