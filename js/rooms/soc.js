// Salle 07 — Centre SOC : analyse de journaux SSH et web
(() => {
  const WEB_RULES = [
    ['Injection SQL', 'haute', /(\bunion\b.{0,20}\bselect\b|'\s*or\s*'?\d|'\s*or\s+1\s*=\s*1|sleep\(\d|benchmark\(|information_schema|%27|--\s*$)/i],
    ['XSS', 'haute', /(<script|%3cscript|onerror\s*=|onload\s*=|javascript:|alert\()/i],
    ['Traversée de répertoire / LFI', 'haute', /(\.\.\/|\.\.%2f|%2e%2e|\/etc\/passwd|\/proc\/self|win\.ini|php:\/\/filter)/i],
    ['Injection de commande', 'critique', /(;|\||`|\$\()\s*(id|whoami|cat|uname|wget|curl|nc|bash)\b|%3b(id|whoami|cat)/i],
    ['Fichier sensible visé', 'moyenne', /\/(\.env|\.git\/|\.htaccess|\.DS_Store|backup|dump\.sql|config\.php\.bak|id_rsa|wp-config\.php)/i],
    ['Interface d\'admin visée', 'basse', /\/(wp-login\.php|wp-admin|phpmyadmin|admin|manager\/html|xmlrpc\.php)/i],
    ['Webshell probable', 'critique', /\/(shell|cmd|c99|r57|wso|up)\.php|[?&]cmd=/i],
  ];
  const SCANNERS = /(sqlmap|nikto|nmap|masscan|gobuster|dirbuster|feroxbuster|ffuf|wpscan|nuclei|zgrab|acunetix|hydra|python-requests|curl\/)/i;
  const SEV = { critique: 4, haute: 3, moyenne: 2, basse: 1 };
  const SEV_TAG = { critique: 'bad', haute: 'bad', moyenne: 'warn', basse: 'ok' };

  function parse(text) {
    const events = [], ips = {};
    const hit = (ip) => (ips[ip] = ips[ip] || { ip, total: 0, fail: 0, ok: 0, e404: 0, alerts: 0, users: new Set(), ua: new Set() });
    text.split(/\r?\n/).forEach((line, n) => {
      let m;
      if ((m = line.match(/^(\w{3}\s+\d+\s+(\d{2}):\d{2}:\d{2}).*sshd\[\d+\]:\s+Failed (?:password|publickey) for (invalid user )?(\S+) from ([\d.a-f:]+)/i))) {
        const r = hit(m[5]); r.total++; r.fail++; r.users.add(m[4]);
        events.push({ n, kind: 'ssh-fail', ip: m[5], hour: +m[2], user: m[4], invalid: !!m[3], time: m[1], line });
      } else if ((m = line.match(/^(\w{3}\s+\d+\s+(\d{2}):\d{2}:\d{2}).*sshd\[\d+\]:\s+Accepted (\w+) for (\S+) from ([\d.a-f:]+)/i))) {
        const r = hit(m[5]); r.total++; r.ok++; r.users.add(m[4]);
        events.push({ n, kind: 'ssh-ok', ip: m[5], hour: +m[2], user: m[4], method: m[3], time: m[1], line });
      } else if ((m = line.match(/^([\d.a-f:]+) \S+ \S+ \[(\d+\/\w+\/\d+):(\d{2}):\d{2}:\d{2}[^\]]*\] "(\S+) (\S+)[^"]*" (\d{3}) (\S+)(?: "([^"]*)" "([^"]*)")?/i))) {
        const r = hit(m[1]); r.total++; if (m[6] === '404') r.e404++; if (m[9]) r.ua.add(m[9]);
        let path = m[5]; try { path = decodeURIComponent(m[5]); } catch {}
        events.push({ n, kind: 'web', ip: m[1], hour: +m[3], method: m[4], path, raw: m[5], status: +m[6], ua: m[9] || '', time: m[2] + ' ' + m[3] + 'h', line });
      }
    });
    return { events, ips };
  }

  function analyse(text) {
    const { events, ips } = parse(text); const alerts = [];
    const add = (sev, type, ip, detail, n) => { alerts.push({ sev, type, ip, detail, n }); if (ips[ip]) ips[ip].alerts++; };
    // règles web
    events.filter(e => e.kind === 'web').forEach(e => {
      WEB_RULES.forEach(([type, sev, re]) => { if (re.test(e.path) || re.test(e.raw)) add(sev, type, e.ip, `${e.method} ${e.path.slice(0, 120)} → ${e.status}`, e.n); });
      if (SCANNERS.test(e.ua)) add('moyenne', 'Outil d\'attaque automatisé', e.ip, e.ua.slice(0, 80), e.n);
    });
    // agrégats
    Object.values(ips).forEach(r => {
      if (r.fail >= 5) add(r.fail >= 20 ? 'haute' : 'moyenne', 'Force brute SSH', r.ip, `${r.fail} échecs, ${r.users.size} compte(s) tentés : ${[...r.users].slice(0, 6).join(', ')}`);
      if (r.fail >= 5 && r.ok > 0) {
        const ok = events.find(e => e.kind === 'ssh-ok' && e.ip === r.ip);
        add('critique', 'Connexion réussie après force brute', r.ip, `Compte « ${ok.user} » ouvert (${ok.method}) après ${r.fail} échecs — compromission probable`, ok.n);
      }
      if (r.e404 >= 10) add('moyenne', 'Énumération de répertoires', r.ip, `${r.e404} réponses 404`);
    });
    // succès web d'une attaque (200 sur une requête malveillante)
    alerts.filter(a => a.n !== undefined && (a.type === 'Injection SQL' || a.type === 'Traversée de répertoire / LFI' || a.type === 'Injection de commande' || a.type === 'Webshell probable'))
      .forEach(a => { if (/→ 200$/.test(a.detail)) a.detail += '  ⚠ réponse 200 : à vérifier'; });
    // regrouper les alertes moyennes/basses répétées (même type, même IP)
    const grouped = [], seen = {};
    alerts.forEach(a => {
      if (SEV[a.sev] >= 3) return grouped.push(a);
      const k = a.type + '|' + a.ip;
      if (!seen[k]) { seen[k] = { ...a, items: [] }; grouped.push(seen[k]); }
      const d = a.detail.replace(/ → \d{3}$/, '');
      if (!seen[k].items.includes(d)) seen[k].items.push(d);
    });
    grouped.forEach(g => { if (g.items && g.items.length > 1) g.detail = `${g.items.length} × : ${g.items.slice(0, 5).join(' · ')}${g.items.length > 5 ? ' …' : ''}`; delete g.items; });
    alerts.length = 0; alerts.push(...grouped);
    alerts.sort((a, b) => SEV[b.sev] - SEV[a.sev]);
    const hours = new Array(24).fill(0); events.forEach(e => hours[e.hour]++);
    return { events, ips, alerts, hours };
  }

  // échantillon : un serveur ordinaire, un scan web et une force brute qui réussit
  const SAMPLE = (() => {
    const L = [];
    const pad = n => String(n).padStart(2, '0');
    L.push('Dec 15 02:58:11 web01 sshd[1022]: Accepted publickey for benjamin from 10.0.0.12 port 50122 ssh2');
    ['root','admin','test','oracle','ubuntu','pi','postgres','deploy','git','user','admin','root','support','guest','ftp','backup','root','admin','www-data','deploy','root','test'].forEach((u, i) =>
      L.push(`Dec 15 03:${pad(10 + Math.floor(i / 3))}:${pad((i * 7) % 60)} web01 sshd[${2100 + i}]: Failed password for ${['root','deploy'].includes(u) ? '' : 'invalid user '}${u} from 185.220.101.47 port ${40000 + i} ssh2`));
    L.push('Dec 15 03:19:42 web01 sshd[2140]: Accepted password for deploy from 185.220.101.47 port 40099 ssh2');
    L.push('Dec 15 08:02:03 web01 sshd[3001]: Failed password for benjamin from 10.0.0.12 port 50200 ssh2');
    L.push('Dec 15 08:02:09 web01 sshd[3002]: Accepted password for benjamin from 10.0.0.12 port 50201 ssh2');
    const web = (ip, h, m, req, st, ua) => L.push(`${ip} - - [15/Dec/2026:${pad(h)}:${pad(m)}:${pad((m * 13) % 60)} +0100] "${req} HTTP/1.1" ${st} ${st === 200 ? 5120 : 196} "-" "${ua}"`);
    const ff = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:133.0) Gecko/20100101 Firefox/133.0';
    [['GET /', 200], ['GET /css/main.css', 200], ['GET /produits', 200], ['GET /produit.php?id=12', 200], ['GET /panier', 200]].forEach(([r, s], i) => web('86.247.12.9', 9, 10 + i, r, s, ff));
    ['/admin', '/backup', '/.git/config', '/.env', '/wp-login.php', '/phpmyadmin', '/old', '/test', '/dev', '/api', '/uploads', '/config.php.bak'].forEach((p, i) =>
      web('45.155.205.233', 4, 5 + i, 'GET ' + p, ['/api', '/uploads'].includes(p) ? 301 : 404, 'gobuster/3.6'));
    web('45.155.205.233', 4, 30, "GET /produit.php?id=12'%20UNION%20SELECT%20username,password%20FROM%20users--", 200, 'sqlmap/1.8.11#stable (https://sqlmap.org)');
    web('45.155.205.233', 4, 31, 'GET /produit.php?id=12%20AND%20SLEEP(5)', 200, 'sqlmap/1.8.11#stable (https://sqlmap.org)');
    web('45.155.205.233', 4, 40, 'GET /download.php?file=../../../../etc/passwd', 200, ff);
    web('45.155.205.233', 4, 44, 'GET /uploads/shell.php?cmd=whoami', 200, ff);
    web('91.92.109.17', 13, 2, 'GET /recherche?q=%3Cscript%3Ealert(1)%3C/script%3E', 200, ff);
    web('86.247.12.9', 13, 20, 'POST /commande', 302, ff);
    return L.join('\n');
  })();

  function blockCmds(list) {
    return list.map(ip => `sudo iptables -A INPUT -s ${ip} -j DROP`).join('\n') +
      '\n\n# Ou avec fail2ban, bannir à la main :\n' + list.map(ip => `sudo fail2ban-client set sshd banip ${ip}`).join('\n');
  }

  H.register('soc', {
    num: '07', name: 'Centre SOC', tools: 'Logs SSH/web · Alertes · Chronologie',
    intro: 'Un mur d\'écrans, du café froid et une alerte qui clignote. Colle tes journaux : le SOC les trie et te sort les incidents par ordre de gravité.',
    render(v) {
      v.innerHTML = `<div class="card"><h3>Journaux à analyser</h3><p class="hint">Formats reconnus : <code>/var/log/auth.log</code> (sshd) et journaux d'accès Apache/Nginx (format combined). L'exemple ci-dessous est fictif.</p>
        <textarea id="soc-in" style="min-height:180px">${H.esc(SAMPLE)}</textarea>
        <div class="row" style="margin-top:8px"><button class="btn primary" id="soc-go">Analyser</button><label class="btn" style="flex-direction:row;cursor:pointer">Charger un fichier<input type="file" id="soc-file" hidden accept=".log,.txt,text/*"></label></div></div>
        <div id="soc-res"></div>`;
      H.$('#soc-file', v).onchange = async e => { const f = e.target.files[0]; if (f) { H.$('#soc-in', v).value = await f.text(); run(); } };
      const run = () => {
        const r = analyse(H.$('#soc-in', v).value), res = H.$('#soc-res', v);
        const counts = { critique: 0, haute: 0, moyenne: 0, basse: 0 }; r.alerts.forEach(a => counts[a.sev]++);
        const top = Object.values(r.ips).sort((a, b) => b.alerts - a.alerts || b.total - a.total).slice(0, 8);
        const maxT = Math.max(1, ...top.map(t => t.total)), maxH = Math.max(1, ...r.hours);
        const bad = Object.values(r.ips).filter(i => r.alerts.some(a => a.ip === i.ip && SEV[a.sev] >= 3)).map(i => i.ip);
        res.innerHTML = `<div class="stats">${Object.entries(counts).map(([k, n]) => `<div class="stat ${SEV_TAG[k]}"><b>${n}</b><span>${k}</span></div>`).join('')}<div class="stat"><b>${r.events.length}</b><span>lignes reconnues</span></div><div class="stat"><b>${Object.keys(r.ips).length}</b><span>adresses IP</span></div></div>
          <div class="card"><h3>Alertes</h3>${r.alerts.length ? `<div class="scroll"><table class="kv"><tr><th>Gravité</th><th>Type</th><th>IP</th><th>Détail</th></tr>${r.alerts.map(a => `<tr><td><span class="tag ${SEV_TAG[a.sev]}">${a.sev}</span></td><td>${H.esc(a.type)}</td><td class="mono">${H.esc(a.ip)}</td><td class="mono">${H.esc(a.detail)}</td></tr>`).join('')}</table></div>` : '<p class="hint">Aucune alerte : rien de suspect dans ces lignes.</p>'}</div>
          <div class="grid2"><div class="card"><h3>IP les plus actives</h3>${top.map(t => `<div class="row" style="margin:4px 0;gap:8px"><code style="width:130px">${H.esc(t.ip)}</code><div class="meter" style="flex:1;min-width:60px"><i style="width:${t.total / maxT * 100}%;background:var(--${t.alerts ? 'bad' : 'ok'})"></i></div><span class="hint" style="margin:0;white-space:nowrap">${t.total} lignes · ${t.alerts} alerte(s)</span></div>`).join('')}</div>
          <div class="card"><h3>Activité par heure</h3><div style="display:flex;align-items:flex-end;gap:2px;height:110px">${r.hours.map((n, h) => `<i title="${h}h : ${n} ligne(s)" style="flex:1;height:${Math.max(n ? 4 : 1, n / maxH * 100)}%;background:${h < 6 ? 'var(--warn)' : 'var(--accent)'};opacity:${n ? 1 : .25}"></i>`).join('')}</div>
          <div class="row hint" style="justify-content:space-between;margin:4px 0 0"><span>0h</span><span>6h</span><span>12h</span><span>18h</span><span>23h</span></div><p class="hint">En orange : la nuit (0h–6h), quand l'activité humaine devrait être faible.</p></div></div>
          ${bad.length ? `<div class="card"><h3>Réponse : bloquer les IP à gravité haute ou critique</h3><div class="out">${H.esc(blockCmds(bad))}</div><p class="hint">Bloquer ne suffit pas après une connexion réussie : change les mots de passe, vérifie <code>~/.ssh/authorized_keys</code>, les crontabs et les processus lancés depuis.</p></div>` : ''}`;
        H.setResult('Analyse SOC', `${r.events.length} lignes, ${r.alerts.length} alertes\n` + r.alerts.slice(0, 20).map(a => `[${a.sev}] ${a.type} — ${a.ip} — ${a.detail}`).join('\n'));
        res.querySelector('.card').appendChild(H.askBtn(() => 'Rédige-moi un rapport d\'incident à partir de ces alertes : chronologie, impact, actions'));
      };
      H.$('#soc-go', v).onclick = run; run();
    },
    analyse,
    kb: [
      [['force brute','brute','bruteforce','failed password'], 'Une force brute SSH se voit à de nombreux « Failed password » depuis la même IP, souvent sur des comptes génériques (root, admin, test). Parades : désactiver l\'authentification par mot de passe (PasswordAuthentication no), fail2ban, et PermitRootLogin no.'],
      [['reussie','réussie','accepted','compromission','compromis'], 'Un « Accepted » juste après une série d\'échecs depuis la même IP est l\'alerte la plus grave : l\'attaquant a trouvé le mot de passe. Isole la machine, change le mot de passe, regarde ~/.ssh/authorized_keys, crontab -l, last, les processus et les fichiers modifiés depuis l\'heure de connexion.'],
      [['sqlmap','scanner','gobuster','nikto','outil'], 'Le User-Agent trahit souvent l\'outil (sqlmap, gobuster, nikto). Un attaquant prudent le change, donc l\'absence de ces noms ne prouve rien : regarde aussi le rythme des requêtes et les 404 en rafale.'],
      [['rapport','incident'], 'Un rapport d\'incident tient en 5 parties : résumé, chronologie horodatée, périmètre et impact, actions menées (confinement, éradication, restauration), recommandations. Les heures des alertes du SOC donnent directement la chronologie.'],
      [['fail2ban','iptables','bloquer'], 'fail2ban surveille les journaux et bannit automatiquement une IP après N échecs (maxretry) pendant une durée donnée (bantime). C\'est mieux qu\'un blocage iptables manuel qui ne se lève jamais.'],
      [['siem','soc'], 'Un SOC centralise les journaux dans un SIEM (Splunk, Elastic, Wazuh), applique des règles de détection et trie les alertes par gravité. Cette salle fait la même chose en miniature, dans ton navigateur.'],
    ],
  });
})();
