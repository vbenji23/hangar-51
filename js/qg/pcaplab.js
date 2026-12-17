// Laboratoire réseau PCAP : des captures d'entraînement à explorer comme dans Wireshark (liste de paquets,
// filtres d'affichage, détail des couches, statistiques), avec des questions pour apprendre à repérer
// un tunnel DNS, une balise C2 (« beacon ») et un scan de ports. Pour un vrai fichier .pcap : la salle réseau.
(() => {
  const KEY = 'h51-pcaplab';
  const load = () => { try { return { rep: {}, gains: 0, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { rep: {}, gains: 0 }; } };
  const save = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };
  const rnd = seed => () => { seed = (seed * 1103515245 + 12345) >>> 0; return seed / 4294967296; };

  // ---- génération des captures (fictives, adresses de documentation) ----
  function capture(id) {
    const P = [], r = rnd(id.length * 977 + 13); let t = 0;
    const add = (dt, p) => { t += dt; P.push({ no: P.length + 1, t, len: 60, ...p }); };
    const dnsQ = (src, q, type = 'A', srv = '10.0.0.1') => { const sp = 50000 + Math.floor(r() * 9000); add(.05 + r() * .4, { src, dst: srv, proto: 'DNS', l4: 'udp', sport: sp, dport: 53, len: 70 + q.length, dns: { q, type } }); add(.01 + r() * .03, { src: srv, dst: src, proto: 'DNS', l4: 'udp', sport: 53, dport: sp, len: 90 + q.length, dns: { q, type, rep: type === 'TXT' ? '"ok"' : type === 'A' ? `198.51.100.${10 + Math.floor(r() * 200)}` : '' } }); };
    const http = (src, dst, host, uri, ua, code = 200, ln = 420) => { const sp = 49152 + Math.floor(r() * 9000); add(.02, { src, dst, proto: 'TCP', l4: 'tcp', sport: sp, dport: 80, flags: 'SYN' }); add(.02, { src: dst, dst: src, proto: 'TCP', l4: 'tcp', sport: 80, dport: sp, flags: 'SYN,ACK' }); add(.01, { src, dst, proto: 'TCP', l4: 'tcp', sport: sp, dport: 80, flags: 'ACK' }); add(.01, { src, dst, proto: 'HTTP', l4: 'tcp', sport: sp, dport: 80, flags: 'PSH,ACK', len: 180 + uri.length, http: { method: 'GET', host, uri, ua } }); add(.05 + r() * .1, { src: dst, dst: src, proto: 'HTTP', l4: 'tcp', sport: 80, dport: sp, flags: 'PSH,ACK', len: ln, http: { code } }); };
    const tls = (src, dst, sni) => { const sp = 49152 + Math.floor(r() * 9000); add(.02, { src, dst, proto: 'TCP', l4: 'tcp', sport: sp, dport: 443, flags: 'SYN' }); add(.02, { src: dst, dst: src, proto: 'TCP', l4: 'tcp', sport: 443, dport: sp, flags: 'SYN,ACK' }); add(.01, { src, dst, proto: 'TLS', l4: 'tcp', sport: sp, dport: 443, flags: 'PSH,ACK', len: 517, tls: { sni } }); add(.03, { src: dst, dst: src, proto: 'TLS', l4: 'tcp', sport: 443, dport: sp, flags: 'PSH,ACK', len: 1400, tls: {} }); };
    if (id === 'dns') {
      const sites = ['intranet.h51.example', 'www.wikipedia.org', 'mail.h51.example', 'cdn.jsdelivr.net', 'www.service-public.fr'];
      const alpha = 'abcdefghijklmnopqrstuvwxyz0123456789';
      for (let i = 0; i < 26; i++) {
        if (i % 3 === 0) dnsQ(['10.0.0.12', '10.0.0.31', '10.0.0.8'][i % 3], sites[i % sites.length]);
        const lab = Array.from({ length: 40 + Math.floor(r() * 16) }, () => alpha[Math.floor(r() * 36)]).join('');
        dnsQ('10.0.0.42', `${lab}.cdn-telemetrie.example`, 'TXT');
        if (i === 9) tls('10.0.0.12', '198.51.100.80', 'www.wikipedia.org');
      }
    } else if (id === 'beacon') {
      for (let k = 0; k < 8; k++) {
        t = k * 60 + .5;
        http('10.0.0.17', '203.0.113.66', 'update-cdn.example', '/beacon?id=PC-COMPTA-04&seq=' + k, 'Mozilla/5.0 (H51-Updater)', 200, 212);
        if (k % 2 === 0) http(['10.0.0.12', '10.0.0.31'][k % 2 ? 1 : 0], '198.51.100.40', 'intranet.h51.example', ['/', '/planning', '/menu-cantine', '/annuaire'][k / 2], 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Firefox/133.0', 200, 1300 + Math.floor(r() * 4000));
        if (k % 3 === 1) dnsQ('10.0.0.31', 'www.service-public.fr');
      }
    } else {
      const ports = [21, 22, 23, 25, 53, 80, 110, 135, 139, 143, 443, 445, 993, 1433, 3306, 3389, 5432, 5900, 8080, 8443];
      const ouverts = [22, 80, 443];
      dnsQ('10.0.0.31', 'intranet.h51.example');
      ports.forEach((p, i) => {
        const sp = 40000 + i;
        add(.002 + r() * .004, { src: '192.0.2.140', dst: '10.0.0.5', proto: 'TCP', l4: 'tcp', sport: sp, dport: p, flags: 'SYN', len: 58 });
        if (ouverts.includes(p)) { add(.001, { src: '10.0.0.5', dst: '192.0.2.140', proto: 'TCP', l4: 'tcp', sport: p, dport: sp, flags: 'SYN,ACK', len: 58 }); add(.001, { src: '192.0.2.140', dst: '10.0.0.5', proto: 'TCP', l4: 'tcp', sport: sp, dport: p, flags: 'RST', len: 54 }); }
        else add(.001, { src: '10.0.0.5', dst: '192.0.2.140', proto: 'TCP', l4: 'tcp', sport: p, dport: sp, flags: 'RST,ACK', len: 54 });
        if (i === 7) add(.05, { src: '10.0.0.31', dst: '10.0.0.5', proto: 'ICMP', l4: 'icmp', len: 74, icmp: 'Echo (ping) request' });
        if (i === 7) add(.001, { src: '10.0.0.5', dst: '10.0.0.31', proto: 'ICMP', l4: 'icmp', len: 74, icmp: 'Echo (ping) reply' });
      });
    }
    P.sort((a, b) => a.t - b.t).forEach((p, i) => p.no = i + 1);
    return P;
  }
  const info = p => p.dns ? (p.dns.rep === undefined ? `Standard query ${p.dns.type} ${p.dns.q}` : `Standard query response ${p.dns.type} ${p.dns.q}${p.dns.rep ? ' ' + p.dns.type + ' ' + p.dns.rep : ''}`)
    : p.http ? (p.http.method ? `${p.http.method} ${p.http.uri} HTTP/1.1` : `HTTP/1.1 ${p.http.code} ${p.http.code === 200 ? 'OK' : ''}`)
    : p.tls ? (p.tls.sni ? `Client Hello (SNI=${p.tls.sni})` : 'Server Hello, Certificate, Application Data') : p.icmp ? p.icmp : `${p.sport} → ${p.dport} [${p.flags}]`;

  // ---- filtres d'affichage (sous-ensemble de la syntaxe Wireshark) ----
  function champ(p, f) {
    switch (f) {
      case 'ip.src': return [p.src]; case 'ip.dst': return [p.dst]; case 'ip.addr': return [p.src, p.dst];
      case 'tcp.port': return p.l4 === 'tcp' ? [p.sport, p.dport] : []; case 'udp.port': return p.l4 === 'udp' ? [p.sport, p.dport] : [];
      case 'tcp.srcport': return p.l4 === 'tcp' ? [p.sport] : []; case 'tcp.dstport': return p.l4 === 'tcp' ? [p.dport] : [];
      case 'tcp.flags.syn': return p.l4 === 'tcp' ? [/SYN/.test(p.flags) ? 1 : 0] : []; case 'tcp.flags.ack': return p.l4 === 'tcp' ? [/ACK/.test(p.flags) ? 1 : 0] : []; case 'tcp.flags.reset': return p.l4 === 'tcp' ? [/RST/.test(p.flags) ? 1 : 0] : [];
      case 'dns.qry.name': return p.dns ? [p.dns.q] : []; case 'dns.qry.type': return p.dns ? [p.dns.type] : [];
      case 'http.host': return p.http?.host ? [p.http.host] : []; case 'http.request.uri': return p.http?.uri ? [p.http.uri] : []; case 'http.user_agent': return p.http?.ua ? [p.http.ua] : [];
      case 'http.request.method': return p.http?.method ? [p.http.method] : []; case 'http.response.code': return p.http?.code ? [p.http.code] : [];
      case 'tls.handshake.extensions_server_name': return p.tls?.sni ? [p.tls.sni] : []; case 'frame.len': return [p.len];
      default: throw new Error(`Champ inconnu : ${f}`);
    }
  }
  const PROTOS = { tcp: p => p.l4 === 'tcp', udp: p => p.l4 === 'udp', dns: p => !!p.dns, http: p => !!p.http, tls: p => !!p.tls, icmp: p => p.l4 === 'icmp', 'http.request': p => !!p.http?.method, 'dns.flags.response': p => p.dns?.rep !== undefined };
  function compiler(expr) {
    const tok = []; const re = /\s*(\(|\)|&&|\|\||!=|==|>=|<=|>|<|!|"[^"]*"|[A-Za-z0-9_.:\-\/?=&]+)/y; let m;
    expr = expr.trim(); re.lastIndex = 0;
    while (re.lastIndex < expr.length && (m = re.exec(expr))) tok.push(m[1]);
    if (re.lastIndex < expr.length && expr.slice(re.lastIndex).trim()) throw new Error('Caractère inattendu : ' + expr.slice(re.lastIndex).trim()[0]);
    let i = 0; const peek = () => tok[i], next = () => tok[i++];
    const ou = () => { let a = et(); while (peek() === '||' || peek() === 'or') { next(); const b = et(), x = a; a = p => x(p) || b(p); } return a; };
    const et = () => { let a = non(); while (peek() === '&&' || peek() === 'and') { next(); const b = non(), x = a; a = p => x(p) && b(p); } return a; };
    const non = () => { if (peek() === '!' || peek() === 'not') { next(); const a = non(); return p => !a(p); } return prim(); };
    const prim = () => {
      const t = next(); if (t === undefined) throw new Error('Filtre incomplet.');
      if (t === '(') { const a = ou(); if (next() !== ')') throw new Error('Parenthèse non fermée.'); return a; }
      const op = peek();
      if (['==', '!=', '>', '<', '>=', '<=', 'contains', 'eq', 'ne'].includes(op)) {
        next(); let val = next(); if (val === undefined) throw new Error('Valeur manquante après ' + op); val = val.replace(/^"|"$/g, '');
        champ({ l4: 'x' }, t); // vérifie que le champ existe
        const num = v => typeof v === 'number' ? v : isNaN(+v) ? v : +v;
        return p => { const vs = champ(p, t); return op === '!=' || op === 'ne' ? vs.length > 0 && vs.every(x => String(x) !== val) : vs.some(x => op === 'contains' ? String(x).toLowerCase().includes(val.toLowerCase()) : op === '==' || op === 'eq' ? String(x).toLowerCase() === val.toLowerCase() : op === '>' ? num(x) > +val : op === '<' ? num(x) < +val : op === '>=' ? num(x) >= +val : num(x) <= +val); };
      }
      if (op === '=') throw new Error('Pour comparer, utilise deux signes égal : ' + t + ' == …');
      if (PROTOS[t]) return PROTOS[t];
      throw new Error(`« ${t} » : protocole ou champ inconnu.`);
    };
    if (!tok.length) return () => true;
    const f = ou(); if (i < tok.length) throw new Error('Je ne comprends pas « ' + tok.slice(i).join(' ') + ' ».'); return f;
  }

  // ---- scénarios ----
  const norm = x => String(x).toLowerCase().replace(/\s+/g, '').replace(/[.;]$/, '');
  const SCEN = [
    { id: 'dns', titre: '🕳️ Le tunnel DNS', pitch: 'Le poste d\'un développeur fait beaucoup de requêtes DNS. Trop ? Les données de l\'entreprise sortent peut-être, cachées dans des noms de domaine.', aide: 'dns.qry.type == TXT', q: [
      ['Quel domaine reçoit les requêtes anormales (domaine enregistré, sans les sous-domaines) ?', ['cdn-telemetrie.example'], 'Filtre dns et regarde les noms très longs : la partie stable à la fin est le domaine.'],
      ['Quelle machine interne envoie ces requêtes ?', ['10.0.0.42'], 'Filtre dns.qry.name contains telemetrie et regarde la colonne Source.'],
      ['Quel type d\'enregistrement DNS ces requêtes demandent-elles ?', ['txt'], 'Regarde le détail d\'un paquet, ligne « Type ». Ce type permet de recevoir du texte en réponse.'],
    ] },
    { id: 'beacon', titre: '📡 La balise du poste compta', pitch: 'Un poste de la comptabilité contacte régulièrement un serveur inconnu, même la nuit. Un logiciel malveillant qui « appelle la maison » ?', aide: 'http.request && ip.src == 10.0.0.17', q: [
      ['Quelle est l\'adresse IP du serveur contacté (le C2) ?', ['203.0.113.66'], 'Filtre http.request et cherche les requêtes vers /beacon.'],
      ['Toutes les combien de secondes le poste contacte-t-il ce serveur ?', ['60', '60s', '1min', '1minute'], 'Compare la colonne Temps de deux requêtes /beacon qui se suivent.'],
      ['Quel est le nom du poste infecté, envoyé dans l\'adresse demandée ?', ['pc-compta-04'], 'Regarde le paramètre id= dans http.request.uri.'],
    ] },
    { id: 'scan', titre: '🔍 Le scan de ports', pitch: 'Le serveur 10.0.0.5 reçoit une rafale de connexions venant de l\'extérieur, port après port. Quelqu\'un cherche des portes ouvertes.', aide: 'tcp.flags.syn == 1 && tcp.flags.ack == 1', q: [
      ['Quelle est l\'adresse IP du scanner ?', ['192.0.2.140'], 'Filtre tcp.flags.syn == 1 && tcp.flags.ack == 0 : qui envoie tous ces SYN ?'],
      ['Combien de ports sont ouverts sur 10.0.0.5 ?', ['3', 'trois'], 'Un port ouvert répond SYN,ACK ; un port fermé répond RST,ACK.'],
      ['Lesquels ? (numéros séparés par des virgules, dans l\'ordre croissant)', ['22,80,443'], 'Filtre les SYN,ACK et regarde le port source de 10.0.0.5.'],
    ] },
  ];

  let sc = 'dns', filtre = '', choisi = null;
  H.view('pcaplab', {
    title: 'Laboratoire réseau PCAP', icon: 'pcaplab', sub: 'Filtres Wireshark · tunnels · scans', zone: 'Laboratoires',
    render(v) {
      const draw = () => {
        const S = SCEN.find(x => x.id === sc), P = capture(sc), st = load();
        let F = P, err = '';
        try { const f = compiler(filtre); F = P.filter(f); } catch (e) { err = e.message; }
        const sel = choisi && P.find(p => p.no === choisi);
        const conv = {}; F.forEach(p => { const k = [p.src, p.dst].sort().join(' ↔ '); conv[k] = (conv[k] || 0) + 1; });
        const proto = {}; F.forEach(p => proto[p.proto] = (proto[p.proto] || 0) + 1);
        const bons = S.q.filter((_, i) => st.rep[sc + i]).length;
        v.innerHTML = `<div class="room-head"><div><div class="stencil" style="color:#eb5757">Laboratoires avancés</div><h1>Laboratoire réseau PCAP</h1><p>Trois captures d'entraînement à explorer comme dans Wireshark : liste des paquets, <b>filtres d'affichage</b>, détail de chaque couche et statistiques. Pour analyser ta propre capture .pcap, direction la <a href="#reseau">salle réseau</a>.</p></div>${H.banner('pcaplab', '#eb5757')}</div>
          <div class="bq-onglets">${SCEN.map(x => `<button class="btn ${x.id === sc ? 'primary' : ''}" data-sc="${x.id}">${x.titre} ${x.q.every((_, i) => st.rep[x.id + i]) ? '✅' : ''}</button>`).join('')}</div>
          <div class="card"><p style="margin-top:0">${S.pitch}</p><div class="pl-filtre ${err ? 'err' : filtre ? 'ok' : ''}"><span>Filtre</span><input id="pl-f" value="${H.esc(filtre)}" placeholder="ex. ${H.esc(S.aide)}" spellcheck="false" autocomplete="off"><button class="btn" id="pl-go">Appliquer</button><button class="btn" id="pl-x">✕</button></div>
          <p class="hint pl-err">${err ? '⚠ ' + H.esc(err) : `${F.length} paquet(s) affiché(s) sur ${P.length}. Exemples : <code>dns</code>, <code>http.request</code>, <code>ip.addr == 10.0.0.5</code>, <code>tcp.port == 443</code>, <code>dns.qry.name contains example</code>, <code>!tcp</code>, <code>tcp.flags.syn == 1 &amp;&amp; tcp.flags.ack == 0</code>`}</p>
          <div class="pl-liste"><table><thead><tr><th>N°</th><th>Temps</th><th>Source</th><th>Destination</th><th>Protocole</th><th>Taille</th><th>Infos</th></tr></thead><tbody>${F.slice(0, 500).map(p => `<tr class="pl-${p.proto.toLowerCase()} ${p.no === choisi ? 'sel' : ''} ${/RST/.test(p.flags || '') ? 'rst' : ''}" data-no="${p.no}"><td>${p.no}</td><td>${p.t.toFixed(3)}</td><td>${p.src}</td><td>${p.dst}</td><td>${p.proto}</td><td>${p.len}</td><td>${H.esc(info(p))}</td></tr>`).join('')}</tbody></table></div>
          ${sel ? `<div class="pl-detail"><details open><summary>Trame ${sel.no} : ${sel.len} octets</summary>Temps relatif : ${sel.t.toFixed(6)} s</details><details open><summary>Internet Protocol Version 4, Src: ${sel.src}, Dst: ${sel.dst}</summary>TTL : ${sel.src.startsWith('10.') ? 128 : 52} · Protocole : ${sel.l4.toUpperCase()}</details>${sel.l4 !== 'icmp' ? `<details open><summary>${sel.l4 === 'tcp' ? 'Transmission Control Protocol' : 'User Datagram Protocol'}, Src Port: ${sel.sport}, Dst Port: ${sel.dport}</summary>${sel.flags ? 'Drapeaux : ' + sel.flags : ''}</details>` : '<details open><summary>Internet Control Message Protocol</summary>' + sel.icmp + '</details>'}${sel.dns ? `<details open><summary>Domain Name System (${sel.dns.rep === undefined ? 'requête' : 'réponse'})</summary>Nom : <code>${H.esc(sel.dns.q)}</code><br>Type : ${sel.dns.type}${sel.dns.rep ? '<br>Réponse : ' + H.esc(sel.dns.rep) : ''}<br>Longueur du nom : ${sel.dns.q.length} caractères</details>` : ''}${sel.http ? `<details open><summary>Hypertext Transfer Protocol</summary>${sel.http.method ? `${sel.http.method} <code>${H.esc(sel.http.uri)}</code><br>Host : ${H.esc(sel.http.host)}<br>User-Agent : ${H.esc(sel.http.ua)}` : 'Code de réponse : ' + sel.http.code}</details>` : ''}${sel.tls ? `<details open><summary>Transport Layer Security</summary>${sel.tls.sni ? 'Server Name Indication : <code>' + H.esc(sel.tls.sni) + '</code> (visible malgré le chiffrement)' : 'Contenu chiffré'}</details>` : ''}</div>` : '<p class="hint">Clique sur un paquet pour voir le détail de ses couches.</p>'}</div>
          <div class="grid2"><div class="card"><h3>📊 Statistiques (paquets affichés)</h3><h4>Protocoles</h4><div class="pl-barres">${Object.entries(proto).sort((a, b) => b[1] - a[1]).map(([k, n]) => `<div><span>${k}</span><i style="width:${n / F.length * 100}%"></i><b>${n}</b></div>`).join('')}</div><h4>Conversations</h4><table class="sc-tab">${Object.entries(conv).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, n]) => `<tr><td><code>${k}</code></td><td style="text-align:right">${n}</td></tr>`).join('')}</table></div>
          <div class="card"><h3>❓ L'enquête (${bons}/${S.q.length})</h3>${S.q.map(([q, , ind], i) => { const ok = st.rep[sc + i]; return `<div class="pl-q ${ok ? 'ok' : ''}"><b>${i + 1}. ${q}</b>${ok ? `<p class="mono" style="color:var(--ok);margin:4px 0">✔ ${H.esc(ok)}</p>` : `<div class="row" style="gap:6px;margin-top:4px"><input class="pl-r" data-i="${i}" placeholder="Ta réponse" style="flex:1;min-width:120px"><button class="btn" data-ok="${i}">OK</button><button class="btn" data-ind="${i}">💡</button></div><p class="hint pl-fb" data-fb="${i}"></p>`}</div>`; }).join('')}<p class="hint">10 € par bonne réponse.</p></div></div>`;
        H.$$('[data-sc]', v).forEach(b => b.onclick = () => { sc = b.dataset.sc; filtre = ''; choisi = null; draw(); });
        const appli = () => { filtre = H.$('#pl-f', v).value; choisi = null; draw(); H.$('#pl-f', v).focus(); };
        H.$('#pl-go', v).onclick = appli; H.$('#pl-f', v).onkeydown = e => { if (e.key === 'Enter') appli(); };
        H.$('#pl-x', v).onclick = () => { filtre = ''; draw(); };
        H.$$('[data-no]', v).forEach(tr => tr.onclick = () => { choisi = +tr.dataset.no; draw(); });
        H.$$('[data-ok]', v).forEach(b => {
          const i = +b.dataset.ok, inp = H.$(`.pl-r[data-i="${i}"]`, v), fb = H.$(`[data-fb="${i}"]`, v);
          const ok = () => {
            if (S.q[i][1].map(norm).includes(norm(inp.value))) {
              const s2 = load(); if (!s2.rep[sc + i]) { s2.rep[sc + i] = inp.value.trim(); s2.gains += 10; save(s2); }
              H.journal?.log('pcaplab', `Labo PCAP « ${S.titre.slice(3)} » : question ${i + 1} résolue`);
              if (SCEN.every(x => x.q.every((_, k) => s2.rep[x.id + k]))) H.journal?.earn('pcap-detective');
              H.ambiance?.sound?.chime?.(); draw();
            } else { fb.textContent = inp.value.trim() ? '✘ Pas tout à fait.' : 'Écris une réponse.'; fb.style.color = 'var(--warn)'; }
          };
          b.onclick = ok; inp.onkeydown = e => { if (e.key === 'Enter') ok(); };
        });
        H.$$('[data-ind]', v).forEach(b => b.onclick = () => { const f = H.$(`[data-fb="${b.dataset.ind}"]`, v); f.textContent = '💡 ' + S.q[+b.dataset.ind][2]; f.style.color = ''; });
      };
      draw();
    },
  });
  H.pcaplab = { gains: () => load().gains, compiler, capture };
})();
