// Salle 15 — Salle réseau : lecture de captures PCAP / PCAPNG
(() => {
  const ip4 = (b, o) => `${b[o]}.${b[o + 1]}.${b[o + 2]}.${b[o + 3]}`;
  const ip6 = (b, o) => { const p = []; for (let i = 0; i < 16; i += 2) p.push(((b[o + i] << 8) | b[o + i + 1]).toString(16)); return p.join(':').replace(/(^|:)0(:0)+(:|$)/, '::'); };
  const u16 = (b, o) => (b[o] << 8) | b[o + 1];
  const PORTS = { 20: 'FTP-données', 21: 'FTP', 22: 'SSH', 23: 'Telnet', 25: 'SMTP', 53: 'DNS', 67: 'DHCP', 68: 'DHCP', 80: 'HTTP', 110: 'POP3', 123: 'NTP', 137: 'NetBIOS', 143: 'IMAP', 161: 'SNMP', 389: 'LDAP', 443: 'HTTPS', 445: 'SMB', 514: 'Syslog', 1883: 'MQTT', 3306: 'MySQL', 3389: 'RDP', 5353: 'mDNS', 8080: 'HTTP-alt' };
  const CLEAR = { 21: 'FTP', 23: 'Telnet', 80: 'HTTP', 110: 'POP3', 143: 'IMAP', 25: 'SMTP', 1883: 'MQTT' };

  /* ---------- lecture du fichier ---------- */
  function readPackets(buf) {
    const b = new Uint8Array(buf), dv = new DataView(buf), pk = [];
    const magic = dv.getUint32(0, false);
    if (magic === 0xa1b2c3d4 || magic === 0xd4c3b2a1 || magic === 0xa1b23c4d || magic === 0x4d3cb2a1) {
      const le = magic === 0xd4c3b2a1 || magic === 0x4d3cb2a1, ns = magic === 0xa1b23c4d || magic === 0x4d3cb2a1;
      const link = dv.getUint32(20, le); let o = 24;
      while (o + 16 <= b.length) {
        const ts = dv.getUint32(o, le) + dv.getUint32(o + 4, le) / (ns ? 1e9 : 1e6), cap = dv.getUint32(o + 8, le);
        if (o + 16 + cap > b.length) break;
        pk.push({ ts, link, data: b.subarray(o + 16, o + 16 + cap) }); o += 16 + cap;
      }
      return { fmt: 'PCAP', pk };
    }
    if (magic === 0x0a0d0d0a) {
      let o = 0, le = true; const ifs = [];
      while (o + 12 <= b.length) {
        const type = dv.getUint32(o, le); let len = dv.getUint32(o + 4, le);
        if (type === 0x0a0d0d0a) { le = dv.getUint32(o + 8, true) === 0x1a2b3c4d; len = dv.getUint32(o + 4, le); }
        else if (type === 1) ifs.push(dv.getUint16(o + 8, le));
        else if (type === 6) {
          const id = dv.getUint32(o + 8, le), ts = (dv.getUint32(o + 12, le) * 2 ** 32 + dv.getUint32(o + 16, le)) / 1e6, cap = dv.getUint32(o + 20, le);
          pk.push({ ts, link: ifs[id] ?? 1, data: b.subarray(o + 28, o + 28 + cap) });
        } else if (type === 3) { const cap = dv.getUint32(o + 8, le); pk.push({ ts: 0, link: ifs[0] ?? 1, data: b.subarray(o + 12, o + 12 + Math.min(cap, len - 16)) }); }
        if (len < 12) break; o += len;
      }
      return { fmt: 'PCAPNG', pk };
    }
    throw new Error('Format non reconnu : il faut un fichier .pcap ou .pcapng (Wireshark, tcpdump -w)');
  }

  /* ---------- décodage des couches ---------- */
  function decode(p) {
    let d = p.data, o = 0, etype;
    if (p.link === 1) { etype = u16(d, 12); o = 14; while (etype === 0x8100) { etype = u16(d, o + 2); o += 4; } }
    else if (p.link === 113) { etype = u16(d, 14); o = 16; }
    else if (p.link === 101 || p.link === 228) { etype = (d[0] >> 4) === 6 ? 0x86dd : 0x0800; }
    else return { proto: 'Lien ' + p.link };
    const r = { len: p.data.length, ts: p.ts };
    if (etype === 0x0806) { r.proto = 'ARP'; r.src = ip4(d, o + 14); r.dst = ip4(d, o + 24); r.info = u16(d, o + 6) === 1 ? `Qui a ${r.dst} ? Demande ${r.src}` : `${r.src} est à ${[...d.subarray(o + 8, o + 14)].map(x => x.toString(16).padStart(2, '0')).join(':')}`; return r; }
    let l4, next;
    if (etype === 0x0800) { const ihl = (d[o] & 15) * 4; next = d[o + 9]; r.src = ip4(d, o + 12); r.dst = ip4(d, o + 16); l4 = o + ihl; r.ttl = d[o + 8]; }
    else if (etype === 0x86dd) { next = d[o + 6]; r.src = ip6(d, o + 8); r.dst = ip6(d, o + 24); l4 = o + 40; }
    else { r.proto = 'Ethertype 0x' + etype.toString(16); return r; }
    if (next === 6) {
      r.proto = 'TCP'; r.sport = u16(d, l4); r.dport = u16(d, l4 + 2); const off = (d[l4 + 12] >> 4) * 4, fl = d[l4 + 13];
      r.flags = ['FIN', 'SYN', 'RST', 'PSH', 'ACK', 'URG'].filter((_, i) => fl & (1 << i)); r.payload = d.subarray(l4 + off);
    } else if (next === 17) { r.proto = 'UDP'; r.sport = u16(d, l4); r.dport = u16(d, l4 + 2); r.payload = d.subarray(l4 + 8); }
    else if (next === 1 || next === 58) { r.proto = 'ICMP'; r.info = { 8: 'Ping (demande)', 0: 'Ping (réponse)', 3: 'Destination injoignable', 11: 'TTL dépassé', 128: 'Ping v6', 129: 'Réponse ping v6' }[d[l4]] || 'type ' + d[l4]; return r; }
    else { r.proto = 'IP proto ' + next; return r; }
    r.app = PORTS[Math.min(r.sport, r.dport)] || PORTS[r.dport] || PORTS[r.sport] || '';
    return r;
  }

  function dnsName(b, o) {
    const parts = []; let jumped = false, end = o, guard = 0;
    while (b[o] && guard++ < 60) {
      if ((b[o] & 0xc0) === 0xc0) { if (!jumped) end = o + 2; o = ((b[o] & 0x3f) << 8) | b[o + 1]; jumped = true; continue; }
      parts.push(String.fromCharCode(...b.subarray(o + 1, o + 1 + b[o]))); o += b[o] + 1;
    }
    return [parts.join('.'), jumped ? end : o + 1];
  }
  function parseDns(pl) {
    if (pl.length < 12) return null;
    const qd = u16(pl, 4), an = u16(pl, 6), resp = !!(pl[2] & 0x80); let o = 12; const q = [], a = [];
    for (let i = 0; i < qd; i++) { const [n, e] = dnsName(pl, o); q.push({ name: n, type: u16(pl, e) }); o = e + 4; }
    for (let i = 0; i < an && o < pl.length; i++) { const [n, e] = dnsName(pl, o); const type = u16(pl, e), rdl = u16(pl, e + 8), rd = e + 10; if (type === 1 && rdl === 4) a.push(n + ' → ' + ip4(pl, rd)); else if (type === 5) a.push(n + ' → ' + dnsName(pl, rd)[0]); o = rd + rdl; }
    const T = { 1: 'A', 28: 'AAAA', 5: 'CNAME', 15: 'MX', 16: 'TXT', 2: 'NS', 12: 'PTR', 33: 'SRV', 255: 'ANY' };
    return { resp, q: q.map(x => `${x.name} (${T[x.type] || x.type})`), a, rcode: pl[3] & 15 };
  }
  function sni(pl) {
    try {
      if (pl[0] !== 0x16 || pl[5] !== 1) return null;
      let o = 9 + 2 + 32; o += 1 + pl[o]; o += 2 + u16(pl, o); o += 1 + pl[o];
      const end = o + 2 + u16(pl, o); o += 2;
      while (o + 4 <= end) { const t = u16(pl, o), l = u16(pl, o + 2); if (t === 0) return String.fromCharCode(...pl.subarray(o + 9, o + 9 + u16(pl, o + 7))); o += 4 + l; }
    } catch {} return null;
  }

  function analyse(buf) {
    const { fmt, pk } = readPackets(buf);
    const rows = pk.map(decode), protos = {}, convs = {}, dns = [], http = [], creds = [], tls = [], scans = {}, findings = [], clear = {};
    const t0 = pk.find(p => p.ts)?.ts || 0;
    rows.forEach((r, i) => {
      const k = r.app || r.proto; protos[k] = (protos[k] || 0) + 1;
      if (r.src) { const c = [r.src, r.dst].sort().join(' ⇄ '); convs[c] = convs[c] || { pk: 0, bytes: 0 }; convs[c].pk++; convs[c].bytes += r.len; }
      if (r.proto === 'TCP' && r.flags.includes('SYN') && !r.flags.includes('ACK')) { const s = scans[r.src] = scans[r.src] || { ports: new Set(), dst: new Set() }; s.ports.add(r.dport); s.dst.add(r.dst); }
      const pl = r.payload; if (!pl || !pl.length) return;
      const cp = CLEAR[r.dport] || CLEAR[r.sport]; if (cp) clear[cp] = (clear[cp] || 0) + 1;
      const txt = () => String.fromCharCode(...pl.subarray(0, 1500));
      if ((r.sport === 53 || r.dport === 53 || r.sport === 5353) && r.proto === 'UDP') { const d = parseDns(pl); if (d) dns.push({ i, ...d, src: r.src }); }
      else if (r.dport === 443 || r.sport === 443) { const n = sni(pl); if (n) tls.push({ i, src: r.src, dst: r.dst, name: n }); }
      const t = txt();
      const m = t.match(/^(GET|POST|PUT|DELETE|HEAD|OPTIONS|PATCH) (\S+) HTTP\/1\.[01]\r?\n/);
      if (m) {
        const host = (t.match(/\r?\nHost: *([^\r\n]+)/i) || [])[1] || r.dst, ua = (t.match(/\r?\nUser-Agent: *([^\r\n]+)/i) || [])[1] || '';
        http.push({ i, src: r.src, method: m[1], url: 'http://' + host + m[2], ua });
        const au = t.match(/\r?\nAuthorization: *Basic +([A-Za-z0-9+/=]+)/i);
        if (au) { let dec = ''; try { dec = atob(au[1]); } catch {} creds.push({ i, proto: 'HTTP Basic', src: r.src, dst: r.dst, user: dec.split(':')[0], secret: dec.split(':').slice(1).join(':') }); }
        if (m[1] === 'POST') { const bd = t.split(/\r?\n\r?\n/)[1] || ''; const pw = bd.match(/(?:^|&)(pass(?:word)?|pwd|mdp)=([^&]*)/i); if (pw) creds.push({ i, proto: 'Formulaire HTTP', src: r.src, dst: r.dst, user: decodeURIComponent((bd.match(/(?:^|&)(user(?:name)?|login|email)=([^&]*)/i) || [])[2] || '?'), secret: decodeURIComponent(pw[2]) }); }
      }
      const cl = t.match(/^(USER|PASS|LOGIN|AUTH PLAIN) ?(.*?)\r?\n/i);
      if (cl && [21, 110, 143, 25].includes(r.dport)) {
        const proto = CLEAR[r.dport];
        if (/^USER/i.test(cl[1])) creds.push({ i, proto, src: r.src, dst: r.dst, user: cl[2], secret: '' });
        else if (/^PASS/i.test(cl[1])) { const prev = [...creds].reverse().find(c => c.proto === proto && c.src === r.src && !c.secret); if (prev) prev.secret = cl[2]; else creds.push({ i, proto, src: r.src, dst: r.dst, user: '?', secret: cl[2] }); }
        else if (/^LOGIN/i.test(cl[1])) { const [u, ...pw] = cl[2].split(' '); creds.push({ i, proto, src: r.src, dst: r.dst, user: u, secret: pw.join(' ') }); }
      }
    });
    Object.entries(scans).forEach(([src, s]) => { if (s.ports.size >= 10) findings.push(['bad', `Scan de ports probable depuis ${src} : ${s.ports.size} ports visés sur ${s.dst.size} machine(s)`]); });
    if (creds.length) findings.push(['bad', `${creds.length} identifiant(s) transmis en clair`]);
    Object.entries(clear).forEach(([p, n]) => { if (p !== 'HTTP') findings.push(['warn', `Protocole non chiffré utilisé : ${p} (${n} paquet(s) de données)`]); });
    if (http.length) findings.push(['warn', `${http.length} requête(s) HTTP non chiffrée(s)`]);
    const longDns = dns.flatMap(d => d.q).filter(q => q.split('.')[0].length > 40);
    if (longDns.length) findings.push(['bad', `Requêtes DNS anormalement longues (tunnel DNS ou exfiltration ?) : ${longDns.slice(0, 2).join(', ')}`]);
    return { fmt, rows, n: pk.length, protos, convs, dns, http, creds, tls, findings, dur: pk.length ? (pk[pk.length - 1].ts - t0) : 0, t0 };
  }

  /* ---------- capture de démonstration (fictive) ---------- */
  function demo() {
    const out = []; let t = 1765800000;
    const mac = [2, 0, 0, 0, 0, 1], mac2 = [2, 0, 0, 0, 0, 2];
    const ipb = s => s.split('.').map(Number);
    const pkt = (src, dst, proto, sport, dport, payload = [], flags = 0x18) => {
      const l4 = proto === 6 ? [sport >> 8, sport & 255, dport >> 8, dport & 255, 0, 0, 0, 1, 0, 0, 0, 0, 0x50, flags, 0xff, 0xff, 0, 0, 0, 0] : [sport >> 8, sport & 255, dport >> 8, dport & 255, (8 + payload.length) >> 8, (8 + payload.length) & 255, 0, 0];
      const tot = 20 + l4.length + payload.length;
      const ip = [0x45, 0, tot >> 8, tot & 255, 0, 0, 0x40, 0, 64, proto, 0, 0, ...ipb(src), ...ipb(dst)];
      out.push({ t: t += 0.137, d: [...mac2, ...mac, 8, 0, ...ip, ...l4, ...payload] });
    };
    const s = str => [...str].map(c => c.charCodeAt(0) & 255);
    const name = n => n.split('.').flatMap(p => [p.length, ...s(p)]).concat(0);
    const C = '192.168.1.23', SRV = '192.168.1.10', GW = '192.168.1.1';
    pkt(C, GW, 17, 51515, 53, [0x12, 0x34, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, ...name('intranet.hangar51.exemple'), 0, 1, 0, 1]);
    pkt(GW, C, 17, 53, 51515, [0x12, 0x34, 0x81, 0x80, 0, 1, 0, 1, 0, 0, 0, 0, ...name('intranet.hangar51.exemple'), 0, 1, 0, 1, 0xc0, 12, 0, 1, 0, 1, 0, 0, 1, 0, 0, 4, ...ipb(SRV)]);
    pkt(C, SRV, 6, 50100, 80, s('GET /admin/ HTTP/1.1\r\nHost: intranet.hangar51.exemple\r\nUser-Agent: Mozilla/5.0\r\nAuthorization: Basic ' + btoa('gardien:Hangar51!') + '\r\n\r\n'));
    pkt(SRV, C, 6, 80, 50100, s('HTTP/1.1 200 OK\r\nContent-Type: text/html\r\n\r\n<h1>Console</h1>'));
    pkt(C, SRV, 6, 50101, 21, s('USER benjamin\r\n')); pkt(SRV, C, 6, 21, 50101, s('331 Password required\r\n'));
    pkt(C, SRV, 6, 50101, 21, s('PASS quai-42\r\n')); pkt(SRV, C, 6, 21, 50101, s('230 Login successful\r\n'));
    const host = 'boutique.exemple.fr', ext = [0, 0, (host.length + 5) >> 8, (host.length + 5) & 255, (host.length + 3) >> 8, (host.length + 3) & 255, 0, host.length >> 8, host.length & 255, ...s(host)];
    const hello = [3, 3, ...new Array(32).fill(7), 0, 0, 2, 0x13, 1, 1, 0, ext.length >> 8, ext.length & 255, ...ext];
    pkt(C, '203.0.113.50', 6, 50200, 443, [0x16, 3, 1, (hello.length + 4) >> 8, (hello.length + 4) & 255, 1, 0, hello.length >> 8, hello.length & 255, ...hello]);
    pkt(C, GW, 17, 51516, 53, [0x22, 0x22, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, ...name('a8f3c9e1b7d24f60a91e3c5b8d7f2e4a6c1b9d3e5f7a.exfil.exemple.invalid'), 0, 16, 0, 1]);
    [21, 22, 23, 25, 53, 80, 110, 139, 143, 443, 445, 3306, 3389, 5900, 8080].forEach(p => pkt('192.168.1.66', SRV, 6, 61000, p, [], 0x02));
    const len = 24 + out.reduce((a, p) => a + 16 + p.d.length, 0), b = new Uint8Array(len), dv = new DataView(b.buffer);
    dv.setUint32(0, 0xa1b2c3d4, true); dv.setUint16(4, 2, true); dv.setUint16(6, 4, true); dv.setUint32(16, 65535, true); dv.setUint32(20, 1, true);
    let o = 24; out.forEach(p => { dv.setUint32(o, Math.floor(p.t), true); dv.setUint32(o + 4, Math.round((p.t % 1) * 1e6), true); dv.setUint32(o + 8, p.d.length, true); dv.setUint32(o + 12, p.d.length, true); b.set(p.d, o + 16); o += 16 + p.d.length; });
    return b.buffer;
  }

  H.register('reseau', {
    num: '15', name: 'Salle réseau', tools: 'Captures PCAP · DNS · HTTP · Identifiants en clair',
    intro: 'Des câbles partout, des switchs qui clignotent et un écran où défilent les paquets. Dépose une capture Wireshark : on regarde qui parle à qui, et ce qui passe en clair.',
    render(v) {
      v.innerHTML = `<div class="card"><div class="row"><div class="drop" id="pc-drop" style="flex:1">Dépose un fichier .pcap ou .pcapng — lu dans ton navigateur<br><span class="hint" id="pc-name"></span></div><button class="btn" id="pc-demo">Capture de démonstration</button></div><input type="file" id="pc-f" hidden accept=".pcap,.pcapng,.cap">
        <p class="hint">Pour capturer sur ta propre machine : <code>sudo tcpdump -i any -w capture.pcap</code> ou Wireshark → Enregistrer sous. Ne capture que des réseaux qui sont les tiens ou que tu as le droit d'écouter.</p></div><div id="pc-res"></div>`;
      const load = (name, buf) => {
        const res = H.$('#pc-res', v);
        let r; try { r = analyse(buf); } catch (e) { res.innerHTML = `<div class="card"><p class="tag bad">${H.esc(e.message)}</p></div>`; return; }
        H.$('#pc-name', v).textContent = `${name} — ${r.fmt}, ${r.n} paquets${r.dur ? ', ' + r.dur.toFixed(1) + ' s' : ''}`;
        const top = Object.entries(r.protos).sort((a, b) => b[1] - a[1]), max = top[0]?.[1] || 1;
        const convs = Object.entries(r.convs).sort((a, b) => b[1].bytes - a[1].bytes).slice(0, 10);
        res.innerHTML = `<div class="stats"><div class="stat"><b>${r.n}</b><span>paquets</span></div><div class="stat"><b>${Object.keys(r.convs).length}</b><span>conversations</span></div><div class="stat"><b>${r.dns.length}</b><span>messages DNS</span></div><div class="stat"><b>${r.http.length}</b><span>requêtes HTTP</span></div><div class="stat"><b>${r.tls.length}</b><span>connexions TLS</span></div><div class="stat ${r.creds.length ? 'bad' : 'ok'}"><b>${r.creds.length}</b><span>identifiants en clair</span></div></div>
          <div class="card"><h3>Constats</h3>${r.findings.length ? r.findings.map(([t, m]) => `<p style="margin:5px 0"><span class="tag ${t}">●</span> ${H.esc(m)}</p>`).join('') : '<p class="hint">Rien d\'anormal repéré.</p>'}</div><div id="pc-tabs" class="card"></div>`;
        H.tabs(H.$('#pc-tabs', res), [
          { id: 'vue', label: 'Vue d\'ensemble', render: b => b.innerHTML = `<div class="grid2"><div><h3>Protocoles</h3>${top.map(([p, n]) => `<div class="row" style="margin:3px 0;gap:8px"><code style="width:110px">${H.esc(p)}</code><div class="meter" style="flex:1;min-width:50px"><i style="width:${n / max * 100}%;background:var(--accent)"></i></div><span class="hint" style="margin:0">${n}</span></div>`).join('')}</div>
            <div><h3>Conversations</h3><div class="scroll"><table class="kv"><tr><th>Machines</th><th>Paquets</th><th>Octets</th></tr>${convs.map(([c, x]) => `<tr><td class="mono">${H.esc(c)}</td><td>${x.pk}</td><td>${x.bytes.toLocaleString('fr-FR')}</td></tr>`).join('')}</table></div></div></div>` },
          { id: 'creds', label: `Identifiants en clair (${r.creds.length})`, render: b => b.innerHTML = r.creds.length ? `<p class="hint">Visibles par toute personne qui écoute le réseau. La correction : passer en HTTPS, SFTP/FTPS, IMAPS, SSH… et changer ces mots de passe.</p><div class="scroll"><table class="kv"><tr><th>Paquet</th><th>Protocole</th><th>De → vers</th><th>Identifiant</th><th>Mot de passe</th></tr>${r.creds.map(c => `<tr><td>#${c.i + 1}</td><td><span class="tag bad">${c.proto}</span></td><td class="mono">${c.src} → ${c.dst}</td><td class="mono">${H.esc(c.user)}</td><td class="mono">${H.esc(c.secret)}</td></tr>`).join('')}</table></div>` : '<p class="hint">Aucun identifiant en clair trouvé.</p>' },
          { id: 'dns', label: `DNS (${r.dns.length})`, render: b => b.innerHTML = r.dns.length ? `<div class="scroll"><table class="kv"><tr><th>#</th><th>Sens</th><th>Question</th><th>Réponse</th></tr>${r.dns.map(d => `<tr><td>${d.i + 1}</td><td>${d.resp ? 'réponse' : 'requête'}</td><td class="mono">${H.esc(d.q.join(', '))}</td><td class="mono">${H.esc(d.a.join(', ')) || (d.resp && d.rcode === 3 ? 'NXDOMAIN' : '—')}</td></tr>`).join('')}</table></div>` : '<p class="hint">Pas de DNS.</p>' },
          { id: 'web', label: `HTTP et TLS (${r.http.length + r.tls.length})`, render: b => b.innerHTML = `<h3>HTTP</h3>${r.http.length ? `<div class="scroll"><table class="kv"><tr><th>#</th><th>Client</th><th>Requête</th><th>User-Agent</th></tr>${r.http.map(h => `<tr><td>${h.i + 1}</td><td class="mono">${h.src}</td><td class="mono">${h.method} ${H.esc(h.url)}</td><td class="mono">${H.esc(h.ua.slice(0, 60))}</td></tr>`).join('')}</table></div>` : '<p class="hint">Aucune.</p>'}
            <h3 style="margin-top:12px">TLS : sites visités (SNI)</h3><p class="hint">Même chiffré, le nom du site demandé passe en clair dans le Client Hello (sauf avec ECH).</p>${r.tls.length ? `<table class="kv">${r.tls.map(x => `<tr><td class="mono">${x.src} → ${x.dst}</td><td class="mono"><b>${H.esc(x.name)}</b></td></tr>`).join('')}</table>` : '<p class="hint">Aucun.</p>'}` },
          { id: 'paquets', label: 'Paquets', render: b => b.innerHTML = `<div class="scroll" style="max-height:460px"><table class="kv"><tr><th>#</th><th>Temps</th><th>Source</th><th>Destination</th><th>Proto</th><th>Infos</th></tr>${r.rows.slice(0, 800).map((x, i) => `<tr><td>${i + 1}</td><td class="mono">${x.ts ? (x.ts - r.t0).toFixed(3) : ''}</td><td class="mono">${x.src || ''}${x.sport !== undefined ? ':' + x.sport : ''}</td><td class="mono">${x.dst || ''}${x.dport !== undefined ? ':' + x.dport : ''}</td><td>${H.esc(x.app || x.proto || '')}</td><td class="mono">${H.esc(x.info || (x.flags ? '[' + x.flags.join(',') + ']' : '') + (x.payload && x.payload.length ? ' ' + x.payload.length + ' o' : ''))}</td></tr>`).join('')}</table></div>` },
        ]);
        H.setResult('Capture réseau ' + name, `${r.n} paquets\n` + r.findings.map(f => '- ' + f[1]).join('\n') + `\nDNS : ${r.dns.flatMap(d => d.q).slice(0, 10).join(', ')}\nHTTP : ${r.http.map(h => h.url).slice(0, 10).join(', ')}\nSNI : ${r.tls.map(t => t.name).join(', ')}`);
        res.querySelector('.card').appendChild(H.askBtn(() => 'Résume ce que montre cette capture et ce qu\'il faut corriger'));
      };
      const drop = H.$('#pc-drop', v), fin = H.$('#pc-f', v);
      drop.onclick = () => fin.click(); drop.ondragover = e => { e.preventDefault(); drop.classList.add('over'); }; drop.ondragleave = () => drop.classList.remove('over');
      drop.ondrop = async e => { e.preventDefault(); drop.classList.remove('over'); const f = e.dataTransfer.files[0]; if (f) load(f.name, await f.arrayBuffer()); };
      fin.onchange = async () => { const f = fin.files[0]; if (f) load(f.name, await f.arrayBuffer()); };
      H.$('#pc-demo', v).onclick = () => load('demo-hangar51.pcap (capture fictive)', demo());
      H.$('#pc-demo', v).click();
    },
    analyse, demo,
    kb: [
      [['pcap','wireshark','capture','tcpdump'], 'Une capture PCAP enregistre chaque paquet vu par la carte réseau. tcpdump -i eth0 -w fichier.pcap pour capturer, Wireshark pour explorer : filtres utiles « dns », « http.request », « tcp.flags.syn==1 && tcp.flags.ack==0 » (débuts de connexion).'],
      [['clair','identifiant','mot de passe','ftp','telnet'], 'FTP, Telnet, HTTP, POP3, IMAP et SMTP sans TLS transmettent identifiants et contenus en clair : n\'importe qui sur le chemin peut les lire. Remplace-les par SFTP, SSH, HTTPS, IMAPS, SMTPS.'],
      [['sni','tls','https'], 'Le SNI (Server Name Indication) est envoyé en clair au début de la connexion TLS pour que le serveur choisisse le bon certificat. C\'est ce qui permet aux pare-feu de filtrer par nom de site, même en HTTPS. ECH (Encrypted Client Hello) le chiffre.'],
      [['dns','tunnel','exfiltration'], 'Un tunnel DNS cache des données dans des noms de domaine très longs et aléatoires envoyés à un serveur DNS contrôlé par l\'attaquant. Signes : sous-domaines de 40+ caractères, beaucoup de requêtes TXT, un seul domaine parent très sollicité.'],
      [['scan','syn','ports'], 'Un scan SYN se voit à des paquets SYN d\'une même source vers de nombreux ports, sans suite de connexion. Dans Wireshark : Statistiques → Conversations, ou le filtre tcp.flags.syn==1 && tcp.flags.ack==0.'],
    ],
  });
})();
