// Salle 01 — Salle des serveurs : réseau
(() => {
  const PORTS = [
    [20,'TCP','FTP (données)','Transfert en clair'],[21,'TCP','FTP','Identifiants en clair, accès anonyme à tester'],
    [22,'TCP','SSH','Accès distant chiffré ; vérifier auth par mot de passe et version'],[23,'TCP','Telnet','Tout en clair, à fermer'],
    [25,'TCP','SMTP','Relais ouvert, énumération VRFY/EXPN'],[53,'TCP/UDP','DNS','Transfert de zone AXFR à tester'],
    [67,'UDP','DHCP (serveur)',''],[69,'UDP','TFTP','Pas d\'authentification'],[80,'TCP','HTTP','Web en clair'],
    [88,'TCP/UDP','Kerberos','Indique un contrôleur de domaine AD'],[110,'TCP','POP3','Mails en clair'],
    [111,'TCP/UDP','RPCbind','Liste les services RPC (NFS…)'],[123,'UDP','NTP',''],[135,'TCP','MS-RPC','Windows'],
    [137,'UDP','NetBIOS-NS',''],[139,'TCP','NetBIOS-SSN','Partages Windows anciens'],[143,'TCP','IMAP',''],
    [161,'UDP','SNMP','Communauté « public » par défaut'],[389,'TCP','LDAP','Annuaire, bind anonyme à tester'],
    [443,'TCP','HTTPS','Vérifier TLS et certificat'],[445,'TCP','SMB','Partages, signature SMB, versions vulnérables'],
    [465,'TCP','SMTPS',''],[514,'UDP','Syslog',''],[587,'TCP','SMTP (soumission)',''],[636,'TCP','LDAPS',''],
    [873,'TCP','rsync','Modules accessibles sans mot de passe'],[993,'TCP','IMAPS',''],[995,'TCP','POP3S',''],
    [1433,'TCP','MS SQL Server',''],[1521,'TCP','Oracle DB',''],[1883,'TCP','MQTT','IoT, souvent sans authentification'],
    [2049,'TCP','NFS','Exports trop permissifs'],[2375,'TCP','Docker API','Sans TLS = prise de contrôle de l\'hôte'],
    [3306,'TCP','MySQL / MariaDB',''],[3389,'TCP','RDP','Bureau à distance Windows'],[5432,'TCP','PostgreSQL',''],
    [5900,'TCP','VNC','Parfois sans mot de passe'],[5985,'TCP','WinRM (HTTP)','Administration Windows à distance'],
    [6379,'TCP','Redis','Souvent sans mot de passe'],[8080,'TCP','HTTP alternatif','Consoles d\'admin, proxys'],
    [8443,'TCP','HTTPS alternatif',''],[9200,'TCP','Elasticsearch','API REST parfois ouverte'],
    [11211,'TCP/UDP','Memcached',''],[27017,'TCP','MongoDB','Instances sans authentification'],
  ];

  const ip2n = ip => ip.split('.').reduce((a, o) => (a << 8 >>> 0) + (+o), 0) >>> 0;
  const n2ip = n => [24,16,8,0].map(s => (n >>> s) & 255).join('.');
  const validIp = ip => /^(\d{1,3}\.){3}\d{1,3}$/.test(ip) && ip.split('.').every(o => +o <= 255);

  function cidr(input) {
    const m = input.trim().match(/^([\d.]+)\s*(?:\/\s*(\d{1,2})|\s+([\d.]+))?$/);
    if (!m || !validIp(m[1])) throw new Error('Format attendu : 192.168.1.10/24 ou 192.168.1.10 255.255.255.0');
    let pfx;
    if (m[2] !== undefined) pfx = +m[2];
    else if (m[3]) {
      if (!validIp(m[3])) throw new Error('Masque invalide');
      const mk = ip2n(m[3]); pfx = mk.toString(2).replace(/0+$/, '').length;
      if (mk.toString(2).padStart(32, '0').replace(/^1*/, '').includes('1')) throw new Error('Masque non contigu');
    } else pfx = 32;
    if (pfx > 32) throw new Error('Préfixe entre 0 et 32');
    const ip = ip2n(m[1]);
    const mask = pfx ? (0xffffffff << (32 - pfx)) >>> 0 : 0;
    const net = (ip & mask) >>> 0, bc = (net | ~mask) >>> 0;
    const total = 2 ** (32 - pfx);
    const hosts = pfx >= 31 ? total : total - 2;
    const first = pfx >= 31 ? net : net + 1, last = pfx >= 31 ? bc : bc - 1;
    const o1 = ip >>> 24;
    const cls = o1 < 128 ? 'A' : o1 < 192 ? 'B' : o1 < 224 ? 'C' : o1 < 240 ? 'D (multicast)' : 'E';
    const priv = (o1 === 10) || (o1 === 172 && ((ip >>> 16) & 255) >= 16 && ((ip >>> 16) & 255) <= 31) || (o1 === 192 && ((ip >>> 16) & 255) === 168);
    const special = o1 === 127 ? 'Boucle locale' : (o1 === 169 && ((ip >>> 16) & 255) === 254) ? 'Lien local (APIPA)' : (o1 === 100 && ((ip>>>16)&255) >= 64 && ((ip>>>16)&255) <= 127) ? 'CGNAT' : priv ? 'Privée (RFC 1918)' : 'Publique';
    return { 'Adresse': n2ip(ip), 'Préfixe': '/' + pfx, 'Masque': n2ip(mask), 'Masque inverse (wildcard)': n2ip(~mask >>> 0),
      'Réseau': n2ip(net), 'Diffusion': n2ip(bc), 'Première machine': n2ip(first), 'Dernière machine': n2ip(last),
      'Machines utilisables': hosts.toLocaleString('fr-FR'), 'Classe historique': cls, 'Type': special,
      'Binaire': n2ip(ip).split('.').map(o => (+o).toString(2).padStart(8, '0')).join('.') };
  }

  function split(input, newPfx) {
    const r = cidr(input); const base = ip2n(r['Réseau']); const pfx = +r['Préfixe'].slice(1);
    if (newPfx <= pfx || newPfx > 32) throw new Error(`Le nouveau préfixe doit être entre /${pfx + 1} et /32`);
    const n = 2 ** (newPfx - pfx); if (n > 256) throw new Error(`${n} sous-réseaux : limite d'affichage à 256`);
    const size = 2 ** (32 - newPfx);
    return Array.from({ length: n }, (_, i) => { const s = base + i * size; return `${n2ip(s)}/${newPfx}  →  ${n2ip(s)} – ${n2ip(s + size - 1)}`; });
  }

  H.register('serveurs', {
    num: '01', name: 'Salle des serveurs', tools: 'Sous-réseaux · Ports · nmap',
    intro: 'Les baies clignotent, la clim souffle. Ici on parle adresses, masques et services qui écoutent.',
    render(v) {
      H.tabs(v, [
        { id: 'cidr', label: 'Calculateur IPv4', render(b) {
          b.innerHTML = `<div class="card"><h3>Calculateur de sous-réseau</h3>
            <div class="row"><input id="cidr-in" value="192.168.10.37/26" style="flex:1;min-width:220px"><button class="btn primary" id="cidr-go">Calculer</button></div>
            <div id="cidr-out"></div></div>
            <div class="card"><h3>Découper le réseau</h3>
            <div class="row"><label>Nouveau préfixe <input id="split-p" type="number" value="28" min="1" max="32" style="width:90px"></label><button class="btn" id="split-go" style="align-self:flex-end">Découper</button></div>
            <div class="out" id="split-out"></div></div>`;
          const run = () => {
            const o = H.$('#cidr-out', b);
            try {
              const r = cidr(H.$('#cidr-in', b).value);
              o.innerHTML = '<table class="kv">' + Object.entries(r).map(([k, x]) => `<tr><th>${k}</th><td class="mono">${H.esc(x)}</td></tr>`).join('') + '</table>';
              H.setResult('Calcul de sous-réseau', Object.entries(r).map(([k, x]) => `${k}: ${x}`).join('\n'));
              o.appendChild(H.askBtn(() => 'Explique-moi ce résultat de sous-réseau'));
            } catch (e) { o.innerHTML = `<p class="tag bad">${H.esc(e.message)}</p>`; }
          };
          H.$('#cidr-go', b).onclick = run; H.$('#cidr-in', b).onkeydown = e => e.key === 'Enter' && run(); run();
          H.$('#split-go', b).onclick = () => {
            try { H.$('#split-out', b).textContent = split(H.$('#cidr-in', b).value, +H.$('#split-p', b).value).join('\n'); }
            catch (e) { H.$('#split-out', b).textContent = e.message; }
          };
        }},
        { id: 'ports', label: 'Ports & services', render(b) {
          b.innerHTML = `<div class="card"><h3>Annuaire des ports</h3>
            <div class="row"><input id="port-q" placeholder="Numéro ou nom (ex. 445, redis, ssh)" style="flex:1"></div>
            <table class="kv" id="port-t"></table></div>`;
          const draw = () => {
            const q = H.$('#port-q', b).value.trim().toLowerCase();
            const rows = PORTS.filter(p => !q || String(p[0]) === q || p[2].toLowerCase().includes(q) || p[3].toLowerCase().includes(q));
            H.$('#port-t', b).innerHTML = '<tr><th>Port</th><th>Proto</th><th>Service</th><th>À surveiller</th></tr>' +
              (rows.map(p => `<tr><td class="mono">${p[0]}</td><td>${p[1]}</td><td>${p[2]}</td><td>${p[3] || '—'}</td></tr>`).join('') || '<tr><td colspan="4">Aucun port connu dans l\'annuaire.</td></tr>');
          };
          H.$('#port-q', b).oninput = draw; draw();
        }},
        { id: 'nmap', label: 'Constructeur nmap', render(b) {
          const opts = [
            ['-sS', 'Scan SYN (furtif, root)'], ['-sT', 'Scan connect (sans root)'], ['-sU', 'Ports UDP'], ['-sV', 'Versions des services'],
            ['-sC', 'Scripts par défaut'], ['-O', 'Détection de l\'OS'], ['-Pn', 'Ne pas pinger (hôte supposé actif)'], ['-p-', 'Les 65 535 ports'],
            ['--top-ports 100', '100 ports les plus courants'], ['-T4', 'Rythme rapide'], ['-oA scan', 'Sauver en 3 formats'], ['--reason', 'Afficher pourquoi un port est ouvert'],
          ];
          b.innerHTML = `<div class="card"><h3>Construire une commande nmap</h3>
            <p class="hint">À utiliser uniquement sur tes machines, ton labo ou un périmètre où tu as une autorisation écrite.</p>
            <div class="row"><label style="flex:1">Cible <input id="nm-t" value="192.168.56.0/24"></label></div>
            <div class="grid2">${opts.map((o, i) => `<label style="flex-direction:row;align-items:center;gap:8px;color:var(--text)"><input type="checkbox" data-o="${i}" ${[0,3].includes(i) ? 'checked' : ''}> <code>${o[0]}</code> ${o[1]}</label>`).join('')}</div>
            <div class="out" id="nm-out" style="margin-top:12px"></div></div>`;
          const draw = () => {
            const sel = H.$$('input[data-o]', b).filter(c => c.checked).map(c => opts[c.dataset.o][0]);
            const cmd = `${sel.includes('-sS') || sel.includes('-O') || sel.includes('-sU') ? 'sudo ' : ''}nmap ${sel.join(' ')} ${H.$('#nm-t', b).value}`.replace(/\s+/g, ' ');
            H.$('#nm-out', b).textContent = cmd; H.setResult('Commande nmap', cmd);
          };
          b.addEventListener('input', draw); draw();
          b.querySelector('.card').appendChild(H.askBtn(() => 'Explique chaque option de cette commande nmap'));
        }},
      ]);
    },
    kb: [
      [['masque','cidr','prefixe','préfixe','/24','sous-reseau','sous-réseau'], 'Le préfixe /n indique combien de bits sont réservés au réseau. /24 = 255.255.255.0 = 256 adresses dont 254 utilisables (on retire l\'adresse réseau et la diffusion). Chaque bit en plus divise le réseau par deux : /25 = 126 machines, /26 = 62, /27 = 30.'],
      [['diffusion','broadcast'], 'L\'adresse de diffusion est la dernière du réseau (tous les bits machine à 1). Un paquet envoyé là atteint toutes les machines du sous-réseau.'],
      [['privee','privée','rfc 1918','publique'], 'Plages privées (RFC 1918) : 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16. Elles ne sont pas routées sur Internet : on passe par du NAT.'],
      [['nmap','-ss','syn','scan'], 'nmap -sS envoie un SYN et lit la réponse : SYN/ACK = ouvert, RST = fermé, rien = filtré. -sV interroge le service pour sa version, -sC lance les scripts NSE par défaut. Ne scanne que ce que tu as le droit de scanner.'],
      [['port','service','445','smb','3389','rdp'], 'Tape le numéro dans l\'onglet « Ports & services ». Réflexe : un port d\'admin (22, 3389, 5985, 2375) exposé sur Internet est une priorité à fermer ou filtrer.'],
    ],
  });
})();
