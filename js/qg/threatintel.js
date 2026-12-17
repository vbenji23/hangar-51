// Cellule Threat Intelligence : recherche d'IOC, analyse d'adresses IP et de domaines, flux de menaces
// et fiches de groupes APT. Les groupes et indicateurs sont FICTIFS (adresses de documentation, domaines .example).
(() => {
  // groupes fictifs, avec de vraies techniques MITRE ATT&CK
  const GROUPES = {
    renard: { nom: 'Renard Gris', code: 'H51-APT-01', couleur: '#9aa5b1', motiv: 'Espionnage industriel', cibles: 'Industrie, logistique, aéronautique', depuis: 2019,
      resume: 'Envoie des pièces jointes piégées très soignées, puis installe une porte dérobée en PowerShell qui communique en HTTPS avec ses serveurs.',
      ttp: [['T1566.001', 'Hameçonnage ciblé avec pièce jointe'], ['T1059.001', 'Exécution via PowerShell'], ['T1071.001', 'C2 par protocoles web'], ['T1041', 'Exfiltration par le canal C2']] },
    brume: { nom: 'Brume Noire', code: 'H51-APT-02', couleur: '#bb6bd9', motiv: 'Financière (rançongiciel)', cibles: 'PME, collectivités, hôpitaux', depuis: 2021,
      resume: 'Exploite des services exposés non mis à jour, se déplace avec des comptes valides, supprime les sauvegardes puis chiffre tout.',
      ttp: [['T1190', 'Exploitation d\'une application exposée'], ['T1078', 'Comptes valides'], ['T1490', 'Empêcher la restauration du système'], ['T1486', 'Chiffrement des données pour impact']] },
    corbeau: { nom: 'Corbeau Bleu', code: 'H51-APT-03', couleur: '#56ccf2', motiv: 'Vol d\'identifiants, revente d\'accès', cibles: 'Tous secteurs', depuis: 2020,
      resume: 'Fausses pages de connexion par liens d\'hameçonnage et force brute sur SSH et VPN. Revend les accès obtenus.',
      ttp: [['T1566.002', 'Hameçonnage ciblé avec lien'], ['T1110', 'Force brute'], ['T1539', 'Vol de cookie de session web'], ['T1078', 'Comptes valides']] },
    tisserand: { nom: 'Tisserand', code: 'H51-APT-04', couleur: '#f2c230', motiv: 'Espionnage, chaîne d\'approvisionnement', cibles: 'Éditeurs de logiciels', depuis: 2018,
      resume: 'Compromet des mises à jour de logiciels, obscurcit son code et fait sortir les données en les cachant dans des requêtes DNS.',
      ttp: [['T1195.002', 'Compromission de la chaîne logicielle'], ['T1027', 'Fichiers ou informations obscurcis'], ['T1071.004', 'C2 par DNS'], ['T1048', 'Exfiltration par un autre protocole']] },
  };
  // [valeur, type, groupe, confiance %, description]
  const IOC = [
    ['203.0.113.66', 'ip', 'renard', 90, 'Serveur C2 HTTPS de la porte dérobée PowerShell'],
    ['update-cdn.example', 'domaine', 'renard', 85, 'Domaine C2 imitant un CDN de mises à jour'],
    ['hxxps://update-cdn.example/a.ps1', 'url', 'renard', 80, 'Téléchargement de la charge PowerShell'],
    ['192.0.2.140', 'ip', 'brume', 75, 'Scanner de VPN vulnérables'],
    ['facture-urgente.example', 'domaine', 'brume', 70, 'Domaine de dépôt des notes de rançon'],
    ['198.51.100.23', 'ip', 'corbeau', 95, 'Force brute SSH massive (vue sur srv-backup)'],
    ['paypal-verif-compte.example', 'domaine', 'corbeau', 90, 'Fausse page de connexion PayPal'],
    ['203.0.113.9', 'ip', 'corbeau', 60, 'Force brute SSH, faible volume'],
    ['cdn-telemetrie.example', 'domaine', 'tisserand', 85, 'Tunnel DNS : données cachées dans les sous-domaines'],
    ['198.51.100.77', 'ip', 'tisserand', 70, 'Serveur DNS faisant autorité pour le tunnel'],
    ['support@facture-urgente.example', 'email', 'brume', 65, 'Adresse de contact des notes de rançon'],
  ];
  const tousIoc = () => [...IOC, ...(H.malware?.iocs?.() || [])];
  const chercher = val => { const x = refang(val).toLowerCase(); return tousIoc().find(i => refang(i[0]).toLowerCase() === x); };
  const refang = t => t.replace(/hxxp/gi, 'http').replace(/\[\.\]|\(\.\)|\{\.\}/g, '.').replace(/\[@\]|\[at\]/gi, '@');
  const defang = t => t.replace(/^http/i, 'hxxp').replace(/\./g, '[.]');

  // ---- extraction d'IOC ----
  function extraire(texte) {
    const t = refang(texte), vu = new Set(), out = [];
    const add = (v, type) => { const k = type + v.toLowerCase(); if (!vu.has(k)) { vu.add(k); out.push([v, type]); } };
    (t.match(/https?:\/\/[^\s"'<>]+/gi) || []).forEach(u => add(u.replace(/[),.;]+$/, ''), 'url'));
    (t.match(/\b[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,24}\b/gi) || []).forEach(e => add(e, 'email'));
    (t.match(/\b(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)\b/g) || []).forEach(ip => add(ip, 'ip'));
    (t.match(/\b[a-f0-9]{64}\b/gi) || []).forEach(h => add(h, 'sha256'));
    (t.replace(/\b[a-f0-9]{64}\b/gi, '').match(/\b[a-f0-9]{40}\b/gi) || []).forEach(h => add(h, 'sha1'));
    (t.replace(/\b[a-f0-9]{40,64}\b/gi, '').match(/\b[a-f0-9]{32}\b/gi) || []).forEach(h => add(h, 'md5'));
    const sansUrl = t.replace(/https?:\/\/[^\s"'<>]+/gi, ' ').replace(/\b[a-z0-9._%+-]+@[a-z0-9.-]+/gi, ' ');
    (sansUrl.match(/\b(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+(?:[a-z]{2,24}|xn--[a-z0-9-]+)\b/gi) || []).filter(d => !/^\d+(\.\d+)+$/.test(d) && !/\.(exe|dll|ps1|zip|pdf|docx?|xlsx?|js|txt|png|jpg)$/i.test(d)).forEach(d => add(d, 'domaine'));
    return out;
  }

  // ---- analyse d'adresse IP ----
  function analyseIP(txt) {
    const m = txt.trim().match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
    if (!m || m.slice(1).some(x => +x > 255)) return null;
    const o = m.slice(1).map(Number), n = ((o[0] << 24) >>> 0) + (o[1] << 16) + (o[2] << 8) + o[3];
    const dans = (cidr) => { const [b, l] = cidr.split('/'), bo = b.split('.').map(Number), bn = ((bo[0] << 24) >>> 0) + (bo[1] << 16) + (bo[2] << 8) + bo[3], mask = l == 0 ? 0 : (~0 << (32 - l)) >>> 0; return ((n & mask) >>> 0) === ((bn & mask) >>> 0); };
    const PLAGES = [
      ['10.0.0.0/8', 'Privée (RFC 1918)', 'Réseau interne : jamais routée sur Internet.'], ['172.16.0.0/12', 'Privée (RFC 1918)', 'Réseau interne.'], ['192.168.0.0/16', 'Privée (RFC 1918)', 'Réseau interne, typique des box et des petits réseaux.'],
      ['127.0.0.0/8', 'Boucle locale', 'La machine elle-même (localhost).'], ['169.254.0.0/16', 'Lien local (APIPA)', 'Adresse automatique quand le DHCP ne répond pas.'], ['100.64.0.0/10', 'CGNAT', 'Partagée par un opérateur entre plusieurs clients.'],
      ['192.0.2.0/24', 'Documentation (TEST-NET-1)', 'Réservée aux exemples et à la documentation.'], ['198.51.100.0/24', 'Documentation (TEST-NET-2)', 'Réservée aux exemples et à la documentation.'], ['203.0.113.0/24', 'Documentation (TEST-NET-3)', 'Réservée aux exemples et à la documentation.'],
      ['224.0.0.0/4', 'Multicast', 'Envoi à un groupe de machines.'], ['0.0.0.0/8', 'Réseau « ce réseau »', 'Adresse non valide comme destination.'], ['240.0.0.0/4', 'Réservée', 'Plage réservée pour un usage futur.'],
    ];
    const p = PLAGES.find(([c]) => dans(c)) || ['', 'Publique', 'Routable sur Internet : elle appartient à un opérateur ou à une entreprise. Un whois indique à qui.'];
    return { ip: o.join('.'), entier: n, binaire: o.map(x => x.toString(2).padStart(8, '0')).join('.'), ptr: [...o].reverse().join('.') + '.in-addr.arpa', classe: o[0] < 128 ? 'A' : o[0] < 192 ? 'B' : o[0] < 224 ? 'C' : o[0] < 240 ? 'D' : 'E', plage: p[0], type: p[1], note: p[2], ioc: chercher(o.join('.')) };
  }

  // ---- analyse de domaine ----
  const MARQUES = { paypal: ['paypal.com', 'paypal.fr'], google: ['google.com', 'google.fr'], microsoft: ['microsoft.com', 'live.com', 'office.com'], apple: ['apple.com', 'icloud.com'], amazon: ['amazon.com', 'amazon.fr'], netflix: ['netflix.com'], laposte: ['laposte.fr', 'laposte.net'], ameli: ['ameli.fr'], impots: ['impots.gouv.fr'], orange: ['orange.fr'], free: ['free.fr'], facebook: ['facebook.com'], instagram: ['instagram.com'] };
  const TLD_SUSPECTS = ['top', 'xyz', 'zip', 'mov', 'click', 'link', 'work', 'support', 'rest', 'cam'];
  const lev = (a, b) => { const d = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 1; j <= b.length; j++) d[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[a.length][b.length]; };
  const entropie = s => { const f = {}; [...s].forEach(c => f[c] = (f[c] || 0) + 1); return -Object.values(f).reduce((a, n) => a + n / s.length * Math.log2(n / s.length), 0); };
  function analyseDomaine(txt) {
    let d = refang(txt.trim().toLowerCase()).replace(/^[a-z]+:\/\//, '').split(/[/?#:]/)[0].replace(/\.$/, '');
    if (!/^[a-z0-9.-]+\.[a-z0-9-]{2,}$/.test(d)) return null;
    const lab = d.split('.'), deux = ['co.uk', 'gouv.fr', 'com.au', 'co.jp', 'com.br', 'asso.fr'], suffixe = deux.includes(lab.slice(-2).join('.')) ? 3 : 2;
    const enreg = lab.slice(-suffixe).join('.'), nom = lab[lab.length - suffixe], tld = lab[lab.length - 1], sous = lab.slice(0, -suffixe);
    const raisons = []; let score = 0;
    const homo = s => s.replace(/0/g, 'o').replace(/1/g, 'l').replace(/rn/g, 'm').replace(/vv/g, 'w');
    let marque = null;
    for (const [m, off] of Object.entries(MARQUES)) {
      if (off.includes(enreg)) { marque = [m, 'officiel']; break; }
      if (!d.includes(m) && homo(d).includes(m)) { marque = [m, 'typo']; score += 55; raisons.push(`En remplaçant les caractères trompeurs (1→l, 0→o, rn→m), on lit « ${m} » : imitation de la marque, alors que le domaine enregistré est ${enreg}.`); break; }
      if (d.includes(m)) { marque = [m, 'contient']; score += 45; raisons.push(`Contient la marque « ${m} » mais le domaine enregistré est ${enreg}, pas ${off[0]} : usurpation probable.`); break; }
      const dist = Math.min(lev(nom, m), lev(homo(nom), m));
      if (dist > 0 && dist <= 2 && m.length >= 5) { marque = [m, 'typo']; score += 50; raisons.push(`« ${nom} » ressemble à « ${m} » (${dist} caractère${dist > 1 ? 's' : ''} de différence) : typosquatting.`); break; }
    }
    if (d.includes('xn--')) { score += 30; raisons.push('Domaine en punycode (xn--) : il peut afficher des caractères qui imitent d\'autres lettres.'); }
    if (TLD_SUSPECTS.includes(tld)) { score += 15; raisons.push(`L'extension .${tld} est très utilisée par les campagnes d'hameçonnage (domaines peu chers).`); }
    if (sous.length >= 3) { score += 10; raisons.push(`${sous.length} niveaux de sous-domaines : souvent utilisé pour cacher le vrai domaine.`); }
    const plusLong = lab.reduce((a, l) => l.length > a.length ? l : a, ''), ent = entropie(plusLong);
    if (plusLong.length >= 16 && ent > 3.5) { score += 20; raisons.push(`Le libellé « ${plusLong.slice(0, 30)}${plusLong.length > 30 ? '…' : ''} » est long et aléatoire (entropie ${ent.toFixed(2)}) : domaine généré (DGA) ou tunnel DNS ?`); }
    if (/\d{3,}/.test(nom)) { score += 8; raisons.push('Beaucoup de chiffres dans le nom.'); }
    if (/(login|secure|verif|compte|account|update|support|confirm)/.test(d) && marque?.[1] !== 'officiel') { score += 12; raisons.push('Contient des mots d\'appât (login, secure, vérif, compte…).'); }
    const ioc = chercher(enreg) || chercher(d); if (ioc) { score = Math.max(score, 90); raisons.unshift(`Présent dans le flux de menaces : ${GROUPES[ioc[2]].nom} (${ioc[4]}).`); }
    if (marque?.[1] === 'officiel' && !ioc) raisons.push(`Domaine officiel de ${marque[0]}.`);
    return { d, enreg, tld, sous, nom, score: Math.min(100, score), raisons, marque, ent, plusLong };
  }

  // ---- flux de menaces (les mêmes pour tous, dates relatives à aujourd'hui) ----
  function flux() {
    return tousIoc().map((x, i) => { const d = new Date(); d.setHours(8 - (i % 5), 15 + i * 7 % 45, 0, 0); d.setDate(d.getDate() - Math.floor(i / 3)); return { t: d, v: x[0], type: x[1], g: x[2], conf: x[3], desc: x[4] }; }).sort((a, b) => b.t - a.t);
  }

  const verdictHtml = sc => sc >= 70 ? '<span class="ti-v rouge">Malveillant probable</span>' : sc >= 35 ? '<span class="ti-v jaune">Suspect</span>' : '<span class="ti-v vert">Rien de suspect détecté</span>';
  const ONGLETS = [['ioc', '🔎 Recherche d\'IOC'], ['ip', '🌐 Analyse IP'], ['domaine', '🏷️ Analyse de domaine'], ['flux', '📡 Flux de menaces'], ['apt', '🗂️ Fiches APT']];
  let onglet = 'ioc', filtreG = '';
  const EXEMPLE = `Alerte du SOC — 16/12 03:12
Connexion SSH réussie depuis 198[.]51[.]100[.]23 sur srv-backup après 24 échecs.
Le poste PC-COMPTA-04 a contacté hxxps://update-cdn[.]example/a.ps1
Pièce jointe reçue de support@facture-urgente.example
Requêtes DNS vers k3j9x0qq2m8v7w1z5r4t.cdn-telemetrie.example
Lien reçu : http://paypa1-secure-login.top/connexion`;

  H.view('threatintel', {
    title: 'Threat Intelligence', icon: 'threatintel', sub: 'IOC · IP · domaines · APT', zone: 'Laboratoires',
    render(v) {
      const draw = () => {
        let corps = '';
        if (onglet === 'ioc') corps = `<div class="card"><h3>Colle un texte : alerte, mail, journal…</h3><p class="hint">Les indicateurs (IP, domaines, URL, e-mails, empreintes MD5/SHA) sont extraits automatiquement, même « défangés » (hxxp, [.]), puis comparés au flux de menaces du hangar.</p><textarea id="ti-txt" rows="7" spellcheck="false">${H.esc(EXEMPLE)}</textarea><div class="row" style="gap:6px;margin-top:8px"><button class="btn primary" id="ti-go">🔎 Extraire et vérifier</button><button class="btn" id="ti-vide">Vider</button></div></div><div id="ti-res"></div>`;
        else if (onglet === 'ip') corps = `<div class="card"><h3>Analyse d'une adresse IPv4</h3><div class="row" style="gap:6px"><input id="ti-ip" value="198.51.100.23" style="flex:1;min-width:160px" spellcheck="false"><button class="btn primary" id="ti-ipgo">Analyser</button></div><p class="hint">Essaie aussi 192.168.1.10, 127.0.0.1, 100.64.3.2 ou 8.8.8.8.</p></div><div id="ti-res"></div>`;
        else if (onglet === 'domaine') corps = `<div class="card"><h3>Analyse d'un nom de domaine</h3><div class="row" style="gap:6px"><input id="ti-dom" value="paypa1-secure-login.top" style="flex:1;min-width:160px" spellcheck="false"><button class="btn primary" id="ti-domgo">Analyser</button></div><p class="hint">Essaie aussi www.paypal.com, microsoft-support.xyz, k3j9x0qq2m8v7w1z5r4t.cdn-telemetrie.example ou impots.gouv.fr.</p></div><div id="ti-res"></div>`;
        else if (onglet === 'flux') { const F = flux().filter(x => !filtreG || x.g === filtreG); corps = `<div class="card"><div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:6px"><h3 style="margin:0">📡 Flux du hangar · ${F.length} indicateurs</h3><select id="ti-fg"><option value="">Tous les groupes</option>${Object.entries(GROUPES).map(([k, g]) => `<option value="${k}" ${filtreG === k ? 'selected' : ''}>${g.nom}</option>`).join('')}</select></div><div class="ti-flux">${F.map(x => `<div class="ti-ligne"><span class="hint" style="margin:0">${x.t.toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</span><span class="tag">${x.type}</span><code>${H.esc(x.type === 'url' || x.type === 'domaine' || x.type === 'email' ? defang(refang(x.v)) : x.v)}</code><span class="ti-g" style="--g:${GROUPES[x.g].couleur}">${GROUPES[x.g].nom}</span><span class="ti-conf"><i style="width:${x.conf}%"></i></span><small>${H.esc(x.desc)}</small></div>`).join('')}</div><p class="hint">Dans un vrai SOC, ces flux viennent de sources comme MISP, AlienVault OTX ou les bulletins du CERT-FR. Les indicateurs du flux sont « défangés » pour qu'on ne clique pas dessus par erreur.</p></div>`; }
        else corps = `<p class="hint">Ces groupes sont <b>fictifs</b>, inventés pour le hangar. Leurs techniques, elles, sont réelles : chaque code renvoie à la base MITRE ATT&CK, où sont documentés les vrais groupes.</p><div class="ti-apt">${Object.entries(GROUPES).map(([k, g]) => `<div class="card ti-fiche" style="--g:${g.couleur}"><div class="ti-fiche-tete"><b>${g.nom}</b><span class="tag">${g.code}</span></div><p>${g.resume}</p><table class="sc-tab"><tr><td>Motivation</td><td>${g.motiv}</td></tr><tr><td>Cibles</td><td>${g.cibles}</td></tr><tr><td>Actif depuis</td><td>${g.depuis}</td></tr><tr><td>Indicateurs connus</td><td>${tousIoc().filter(x => x[2] === k).length}</td></tr></table><h4>Techniques (MITRE ATT&CK)</h4><ul class="ti-ttp">${g.ttp.map(([id, n]) => `<li><a href="https://attack.mitre.org/techniques/${id.replace('.', '/')}/" target="_blank" rel="noopener"><code>${id}</code></a> ${n}</li>`).join('')}</ul><button class="btn" data-voir="${k}">Voir ses indicateurs dans le flux</button></div>`).join('')}</div>`;

        v.innerHTML = `<div class="room-head"><div><div class="stencil" style="color:#eb5757">Laboratoires avancés</div><h1>Cellule Threat Intelligence</h1><p>La cellule qui connaît l'ennemi : on y vérifie si une adresse, un domaine ou un fichier est déjà connu comme malveillant, et à quel groupe d'attaquants il est lié. Tout est analysé dans ton navigateur, sur une base d'indicateurs fictifs.</p></div>${H.banner('threatintel', '#eb5757')}</div>
          <div class="bq-onglets">${ONGLETS.map(([id, n]) => `<button class="btn ${onglet === id ? 'primary' : ''}" data-ong="${id}">${n}</button>`).join('')}</div>${corps}`;
        H.$$('[data-ong]', v).forEach(b => b.onclick = () => { onglet = b.dataset.ong; draw(); });
        H.$$('[data-voir]', v).forEach(b => b.onclick = () => { filtreG = b.dataset.voir; onglet = 'flux'; draw(); });
        H.$('#ti-fg', v)?.addEventListener('change', e => { filtreG = e.target.value; draw(); });
        const res = H.$('#ti-res', v);
        H.$('#ti-vide', v)?.addEventListener('click', () => { H.$('#ti-txt', v).value = ''; res.innerHTML = ''; });
        H.$('#ti-go', v)?.addEventListener('click', () => {
          const L = extraire(H.$('#ti-txt', v).value); let n = 0;
          res.innerHTML = `<div class="card"><h3>${L.length} indicateur(s) trouvé(s)</h3>${L.length ? `<table class="sc-tab ti-tab"><tr><th>Type</th><th>Indicateur</th><th>Verdict</th></tr>${L.map(([val, ty]) => { const c = chercher(val); let verdict; if (c) { n++; verdict = `<span class="ti-v rouge">Connu : ${GROUPES[c[2]].nom}</span> <small>${H.esc(c[4])} · confiance ${c[3]} %</small>`; } else if (ty === 'domaine' || ty === 'url') { const a = analyseDomaine(val); verdict = a ? verdictHtml(a.score) + (a.raisons[0] ? ` <small>${H.esc(a.raisons[0])}</small>` : '') : '—'; } else if (ty === 'ip') { const a = analyseIP(val); verdict = `<span class="ti-v">${a.type}</span>`; } else verdict = '<span class="ti-v vert">Inconnu du flux</span>'; return `<tr><td><span class="tag">${ty}</span></td><td><code>${H.esc(ty === 'url' || ty === 'domaine' || ty === 'email' ? defang(val) : val)}</code></td><td>${verdict}</td></tr>`; }).join('')}</table><button class="btn" id="ti-copie">📋 Copier la liste défangée</button>` : '<p class="hint">Aucun indicateur reconnu dans ce texte.</p>'}</div>`;
          H.$('#ti-copie', v)?.addEventListener('click', () => { navigator.clipboard?.writeText(L.map(([x, t]) => `${t}\t${t === 'url' || t === 'domaine' || t === 'email' ? defang(x) : x}`).join('\n')); H.toast?.('📋 Liste copiée'); });
          H.journal?.log('ti', `Threat Intel : ${L.length} indicateur(s) extrait(s), ${n} connu(s) du flux`); if (n) H.journal?.earn('analyste-ti');
        });
        H.$('#ti-ipgo', v)?.addEventListener('click', () => {
          const a = analyseIP(H.$('#ti-ip', v).value);
          res.innerHTML = a ? `<div class="card"><h3>${a.ip} ${a.ioc ? `<span class="ti-v rouge">Connu : ${GROUPES[a.ioc[2]].nom}</span>` : ''}</h3><table class="sc-tab"><tr><td>Type</td><td><b>${a.type}</b>${a.plage ? ` (${a.plage})` : ''}<br><small>${a.note}</small></td></tr><tr><td>Classe historique</td><td>${a.classe}</td></tr><tr><td>En binaire</td><td><code>${a.binaire}</code></td></tr><tr><td>En entier</td><td><code>${a.entier}</code></td></tr><tr><td>Nom DNS inverse (PTR)</td><td><code>${a.ptr}</code></td></tr>${a.ioc ? `<tr><td>Flux de menaces</td><td>${H.esc(a.ioc[4])} · confiance ${a.ioc[3]} %</td></tr>` : ''}</table><p class="hint">Pour une vraie adresse publique, on consulterait un whois (propriétaire), la géolocalisation et des services de réputation, sans jamais scanner l'adresse soi-même.</p></div>` : '<div class="rp-bulle rpb-faute">Ce n\'est pas une adresse IPv4 valide (quatre nombres de 0 à 255 séparés par des points).</div>';
          if (a) H.journal?.log('ti', `Threat Intel : analyse de l'IP ${a.ip} (${a.type})`);
        });
        H.$('#ti-domgo', v)?.addEventListener('click', () => {
          const a = analyseDomaine(H.$('#ti-dom', v).value);
          res.innerHTML = a ? `<div class="card"><h3>${H.esc(defang(a.d))} ${verdictHtml(a.score)}</h3><div class="meter ti-score"><i style="width:${a.score}%;background:${a.score >= 70 ? '#eb5757' : a.score >= 35 ? '#f2c230' : '#6fcf7f'}"></i></div><p class="hint">Score de suspicion : ${a.score}/100</p><table class="sc-tab"><tr><td>Domaine enregistré</td><td><code>${H.esc(a.enreg)}</code></td></tr><tr><td>Extension</td><td>.${H.esc(a.tld)}</td></tr><tr><td>Sous-domaines</td><td>${a.sous.length ? `<code>${H.esc(a.sous.join('.'))}</code>` : 'aucun'}</td></tr><tr><td>Entropie du plus long libellé</td><td>${a.ent.toFixed(2)} bits/caractère</td></tr></table>${a.raisons.length ? `<h4>Pourquoi ?</h4><ul class="ax-list">${a.raisons.map(r => `<li>${H.esc(r)}</li>`).join('')}</ul>` : ''}<p class="hint">Le vrai propriétaire d'un site, c'est le domaine enregistré (juste avant l'extension), pas ce qui est écrit au début de l'adresse.</p></div>` : '<div class="rp-bulle rpb-faute">Ce nom de domaine n\'est pas valide.</div>';
          if (a) { H.journal?.log('ti', `Threat Intel : analyse du domaine ${defang(a.d)} (score ${a.score})`); if (a.marque && a.marque[1] !== 'officiel') H.journal?.earn('chasseur-typo'); }
        });
      };
      draw();
    },
  });
  H.threatintel = { chercher, extraire, analyseIP, analyseDomaine, GROUPES, refang, defang };
})();
