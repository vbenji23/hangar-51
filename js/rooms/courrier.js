// Salle 09 — Salle courrier : mails de phishing et liens suspects
(() => {
  const BRANDS = ['paypal','microsoft','office365','outlook','google','gmail','apple','icloud','amazon','netflix','facebook','instagram','linkedin','laposte','colissimo','chronopost','ameli','impots','franceconnect','antai','caf','creditagricole','boursorama','societegenerale','bnpparibas','labanquepostale','orange','free','sfr','bouyguestelecom','leboncoin','vinted','dhl','ups','fedex','docusign','dropbox','wetransfer','github','steam','binance'];
  const SHORTENERS = ['bit.ly','tinyurl.com','t.co','goo.gl','ow.ly','is.gd','cutt.ly','rebrand.ly','shorturl.at','tiny.cc','rb.gy'];
  const BAD_TLDS = ['zip','mov','top','xyz','click','country','gq','tk','ml','cf','ga','work','support','rest','cam','icu','buzz','sbs'];
  const URGENT = /(urgent|imm[ée]diat|suspendu|bloqu[ée]|dernier rappel|v[ée]rifi(er|ez|cation)|confirm(er|ez)|action requise|expir|amende|remboursement|colis en attente|mot de passe|password|verify|suspended|unusual activity)/i;

  const lev = (a, b) => {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[a.length][b.length];
  };
  // domaine « enregistrable » approximatif (gère .co.uk, .com.fr…)
  const regDomain = host => {
    const p = host.toLowerCase().replace(/\.$/, '').split('.');
    if (p.length <= 2) return p.join('.');
    const two = p.slice(-2).join('.');
    return /^(co|com|org|net|gouv|ac|gov)\.[a-z]{2}$/.test(two) ? p.slice(-3).join('.') : two;
  };
  const domainOf = addr => { const a = String(addr); const inner = a.match(/<([^<>]*@[^<>]*)>\s*$/); return ((inner ? inner[1] : a).match(/@([\w.-]+)/) || [])[1]?.toLowerCase() || ''; };

  function analyseUrl(raw) {
    let u; const flags = [];
    const s = raw.trim().replace(/^hxxp/i, 'http').replace(/\[\.\]/g, '.');
    try { u = new URL(/^[a-z]+:\/\//i.test(s) ? s : 'http://' + s); } catch { return { error: 'URL illisible' }; }
    const host = u.hostname.toLowerCase(), reg = regDomain(host), label = reg.split('.')[0].replace(/-/g, '');
    const add = (pts, t) => flags.push([pts, t]);
    if (u.protocol === 'http:') add(10, 'Pas de HTTPS');
    if (/^\d+\.\d+\.\d+\.\d+$/.test(host) || host.startsWith('[')) add(25, 'Adresse IP à la place d\'un nom de domaine');
    if (host.includes('xn--')) add(30, 'Domaine en punycode (xn--) : peut imiter un nom avec des lettres étrangères (homoglyphes)');
    if (/[^\x00-\x7f]/.test(raw)) add(30, 'Caractères non latins dans l\'adresse : risque d\'homoglyphe (а cyrillique ≠ a latin)');
    if (u.username || raw.includes('@')) add(25, '« @ » dans l\'URL : tout ce qui précède est ignoré par le navigateur');
    if (SHORTENERS.includes(host)) add(15, 'Raccourcisseur d\'URL : la vraie destination est masquée');
    const tld = host.split('.').pop(); if (BAD_TLDS.includes(tld)) add(15, `Extension .${tld} très utilisée pour le phishing`);
    if (host.split('.').length > 4) add(10, `${host.split('.').length - 2} niveaux de sous-domaines`);
    if ((host.replace(/xn--/g, '').match(/-/g) || []).length >= 3) add(10, 'Beaucoup de tirets dans le domaine');
    if (raw.length > 120) add(5, 'URL très longue');
    if (/(login|signin|verify|verif|secure|account|compte|update|confirm|banking|webscr|password|wallet|connexion|identifiant)/i.test(u.pathname + u.search + host)) add(10, 'Mots-clés d\'authentification dans l\'adresse');
    if (/\.(exe|scr|js|vbs|hta|iso|img|zip|rar|7z|msi|lnk|docm|xlsm)(\?|$)/i.test(u.pathname)) add(25, 'Lien direct vers un fichier potentiellement dangereux');
    // marques
    BRANDS.forEach(b => {
      if (label === b) return;
      const sub = host.slice(0, host.length - reg.length);
      if (sub.replace(/[.-]/g, '').includes(b)) add(30, `La marque « ${b} » apparaît dans un sous-domaine, mais le vrai domaine est ${reg}`);
      else if (label.includes(b) && label !== b) add(20, `Le domaine contient « ${b} » sans être le domaine officiel (${reg})`);
      else if (reg.split('.')[0].split('-').concat(label).some(t => t.length >= 4 && t !== b && lev(t, b) <= (b.length > 6 ? 2 : 1))) add(35, `« ${reg.split('.')[0]} » imite « ${b} » : typosquatting probable`);
    });
    const score = Math.min(100, flags.reduce((a, f) => a + f[0], 0));
    return { href: u.href, host, reg, flags, score, defanged: u.href.replace(/^http/, 'hxxp').replace(/\./g, '[.]') };
  }

  function parseHeaders(raw) {
    const unfolded = raw.replace(/\r?\n[ \t]+/g, ' ');
    const h = []; unfolded.split(/\r?\n/).forEach(l => { const m = l.match(/^([\w-]+):\s*(.*)$/); if (m) h.push([m[1].toLowerCase(), m[2]]); });
    const get = k => h.filter(x => x[0] === k).map(x => x[1]);
    return { h, get };
  }

  function analyseMail(raw) {
    const { get } = parseHeaders(raw); const flags = [];
    const add = (sev, t) => flags.push([sev, t]);
    const from = get('from')[0] || '', rp = get('return-path')[0] || '', reply = get('reply-to')[0] || '', subject = get('subject')[0] || '';
    const fromD = domainOf(from), rpD = domainOf(rp), replyD = domainOf(reply);
    const auth = get('authentication-results').join(' ; ') + ' ' + get('received-spf').join(' ');
    const res = k => (auth.match(new RegExp(k + '\\s*=\\s*(\\w+)', 'i')) || [])[1]?.toLowerCase() || (k === 'spf' && /received-spf/i.test(raw) ? ((get('received-spf')[0] || '').split(/\s/)[0] || '').toLowerCase() : '');
    const spf = res('spf'), dkim = res('dkim'), dmarc = res('dmarc');
    [['SPF', spf, 'le serveur d\'envoi n\'est pas autorisé par le domaine'], ['DKIM', dkim, 'la signature du message est absente ou invalide'], ['DMARC', dmarc, 'le domaine affiché n\'est pas aligné avec SPF/DKIM']].forEach(([n, v, why]) => {
      if (!v) add('warn', `${n} : résultat absent des en-têtes`);
      else if (!/pass/.test(v)) add('bad', `${n} = ${v} : ${why}`);
    });
    if (fromD && rpD && regDomain(fromD) !== regDomain(rpD)) add('warn', `Expéditeur affiché (${fromD}) ≠ adresse de retour (${rpD})`);
    if (replyD && fromD && regDomain(replyD) !== regDomain(fromD)) add('bad', `Les réponses partent vers ${replyD}, pas vers ${fromD}`);
    const disp = from.match(/^\s*"([^"]*)"\s*</) || from.match(/^\s*([^<"]+)</);
    if (disp && /@/.test(disp[1]) && (disp[1].match(/@([\w.-]+)/) || [])[1]?.toLowerCase() !== fromD) add('bad', `Le nom affiché contient une fausse adresse (${(disp[1].match(/[\w.+-]+@[\w.-]+/) || [''])[0]}) ; la vraie adresse est sur ${fromD}`);
    if (disp && fromD) BRANDS.forEach(b => { if (disp[1].toLowerCase().replace(/\s/g, '').includes(b) && !regDomain(fromD).startsWith(b)) add('bad', `Le nom affiché se réclame de « ${b} » mais l'adresse vient de ${fromD}`); });
    if (fromD) { const ua = analyseUrl(fromD); ua.flags?.filter(f => /typosquatting|contient|punycode/.test(f[1])).forEach(f => add('bad', 'Domaine expéditeur : ' + f[1])); }
    if (URGENT.test(subject)) add('warn', `Objet alarmiste : « ${subject} »`);
    const mid = domainOf(get('message-id')[0] || ''); if (mid && fromD && regDomain(mid) !== regDomain(fromD)) add('warn', `Message-ID généré par ${mid}, pas par ${fromD}`);
    const mailer = get('x-mailer')[0]; if (mailer && /(phpmailer|swiftmailer|python|sendinblue|mass)/i.test(mailer)) add('warn', `Logiciel d'envoi : ${mailer}`);
    // chaîne Received (du premier au dernier serveur)
    const hops = get('received').reverse().map(r => {
      const f = (r.match(/from\s+(\S+)/i) || [])[1] || '?', by = (r.match(/by\s+(\S+)/i) || [])[1] || '?';
      const ip = (r.match(/\[(\d{1,3}(?:\.\d{1,3}){3})\]/) || r.match(/\((?:[^)]*?)(\d{1,3}(?:\.\d{1,3}){3})/) || [])[1] || '';
      const date = r.split(';').pop().trim(); const t = Date.parse(date);
      return { from: f, by, ip, date, t };
    });
    hops.forEach((x, i) => { x.delay = i && !isNaN(x.t) && !isNaN(hops[i - 1].t) ? Math.round((x.t - hops[i - 1].t) / 1000) : null; });
    const origin = hops.find(x => x.ip && !/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|127\.)/.test(x.ip));
    const score = Math.min(100, flags.reduce((a, f) => a + (f[0] === 'bad' ? 25 : 10), 0));
    return { from, fromD, rp, reply, subject, spf, dkim, dmarc, flags, hops, origin, score };
  }

  const SAMPLE_MAIL = `Return-Path: <bounce-7731@mailer.fastsend-pro.xyz>
Received: from mx.guardia-demo.fr (mx.guardia-demo.fr [10.1.2.3])
        by mail.guardia-demo.fr with ESMTP id 8F2A1; Mon, 15 Dec 2026 09:14:07 +0100
Received: from mailer.fastsend-pro.xyz (unknown [193.32.161.77])
        by mx.guardia-demo.fr with ESMTP id 41C9E; Mon, 15 Dec 2026 09:14:05 +0100
Received: from localhost (localhost [127.0.0.1])
        by mailer.fastsend-pro.xyz (Postfix); Mon, 15 Dec 2026 08:13:58 +0000
Authentication-Results: mx.guardia-demo.fr;
        spf=softfail smtp.mailfrom=fastsend-pro.xyz;
        dkim=none;
        dmarc=fail header.from=paypa1-securite.com
From: "PayPal Service Client <service@paypal.fr>" <alerte@paypa1-securite.com>
Reply-To: support-compte@protonmail.com
To: benjamin@guardia-demo.fr
Subject: Action requise : votre compte sera suspendu sous 24h
Message-ID: <20261215081358.7731@mailer.fastsend-pro.xyz>
X-Mailer: PHPMailer 6.8.1
Date: Mon, 15 Dec 2026 08:13:58 +0000`;

  H.register('courrier', {
    num: '09', name: 'Salle courrier', tools: 'En-têtes de mail · SPF/DKIM/DMARC · Liens piégés',
    intro: 'Le tri postal du hangar. Chaque enveloppe passe au rayon X avant d\'être ouverte : d\'où vient-elle vraiment, et où mène ce lien ?',
    render(v) {
      H.tabs(v, [
        { id: 'mail', label: 'Analyser un mail', render(b) {
          b.innerHTML = `<div class="card"><h3>En-têtes du message</h3><p class="hint">Gmail : ⋮ → « Afficher l'original ». Outlook : Fichier → Propriétés → En-têtes Internet. Thunderbird : Ctrl+U. L'exemple est fictif.</p>
            <textarea id="ml-in" style="min-height:220px">${H.esc(SAMPLE_MAIL)}</textarea><button class="btn primary" id="ml-go" style="margin-top:8px">Analyser</button></div><div id="ml-out"></div>`;
          const run = () => {
            const r = analyseMail(H.$('#ml-in', b).value), o = H.$('#ml-out', b);
            const tone = r.score >= 50 ? 'bad' : r.score >= 20 ? 'warn' : 'ok';
            const verdict = r.score >= 50 ? 'Phishing très probable' : r.score >= 20 ? 'Suspect : à vérifier' : 'Pas d\'indice fort de phishing';
            const auth = v => v ? `<span class="tag ${/pass/.test(v) ? 'ok' : 'bad'}">${H.esc(v)}</span>` : '<span class="tag warn">absent</span>';
            o.innerHTML = `<div class="card"><div class="row" style="justify-content:space-between"><h3 style="margin:0">Verdict : ${verdict}</h3><span class="tag ${tone}" style="font-size:16px;padding:3px 12px">${r.score}/100</span></div>
              <div class="meter" style="margin:10px 0"><i style="width:${r.score}%;background:var(--${tone})"></i></div>
              <table class="kv"><tr><th>Expéditeur affiché</th><td class="mono">${H.esc(r.from)}</td></tr><tr><th>Adresse de retour</th><td class="mono">${H.esc(r.rp) || '—'}</td></tr><tr><th>Répondre à</th><td class="mono">${H.esc(r.reply) || '—'}</td></tr><tr><th>Objet</th><td>${H.esc(r.subject)}</td></tr>
              <tr><th>Authentification</th><td>SPF ${auth(r.spf)} · DKIM ${auth(r.dkim)} · DMARC ${auth(r.dmarc)}</td></tr>
              <tr><th>Serveur d'origine</th><td class="mono">${r.origin ? `${H.esc(r.origin.from)} [${r.origin.ip}] <a href="https://www.abuseipdb.com/check/${r.origin.ip}" target="_blank" rel="noopener noreferrer">réputation ↗</a>` : '—'}</td></tr></table>
              <h3 style="margin-top:14px">Indices</h3>${r.flags.length ? r.flags.map(([t, x]) => `<p style="margin:5px 0"><span class="tag ${t}">●</span> ${H.esc(x)}</p>`).join('') : '<p class="hint">Aucun indice relevé.</p>'}</div>
              <div class="card"><h3>Trajet du message (${r.hops.length} sauts)</h3><div class="hops">${r.hops.map((x, i) => `<div class="hop"><b>${i + 1}</b><div><span class="mono">${H.esc(x.from)}</span> → <span class="mono">${H.esc(x.by)}</span>${x.ip ? ` <span class="tag warn">${x.ip}</span>` : ''}<div class="hint" style="margin:0">${H.esc(x.date)}${x.delay !== null ? ` · ${x.delay < 0 ? '⚠ horloge incohérente (' + x.delay + ' s)' : '+' + x.delay + ' s'}` : ''}</div></div></div>`).join('')}</div></div>`;
            H.setResult('Analyse de mail (' + r.score + '/100)', `De : ${r.from}\nRetour : ${r.rp}\nRépondre à : ${r.reply}\nObjet : ${r.subject}\nSPF ${r.spf} DKIM ${r.dkim} DMARC ${r.dmarc}\n` + r.flags.map(f => '- ' + f[1]).join('\n'));
            o.querySelector('.card').appendChild(H.askBtn(() => 'Explique-moi pourquoi ce mail est (ou n\'est pas) du phishing, et que faire'));
          };
          H.$('#ml-go', b).onclick = run; run();
        }},
        { id: 'lien', label: 'Analyser un lien', render(b) {
          b.innerHTML = `<div class="card"><h3>Lien suspect</h3><p class="hint">Colle le lien sans cliquer dessus (clic droit → Copier l'adresse). L'analyse ne contacte pas le site. Les liens « désamorcés » (hxxp, [.]) sont acceptés.</p>
            <div class="row"><input id="ln-in" style="flex:1" value="https://secure-login.paypal.com.verif-compte.top/webscr?cmd=_login"><button class="btn primary" id="ln-go">Analyser</button></div>
            <div class="row hint" style="margin:0">Essaie aussi : <a href="#" data-ex="http://micros0ft-office365.com/login">micros0ft-office365.com</a> · <a href="#" data-ex="https://xn--pypal-4ve.com/">xn--pypal-4ve.com</a> · <a href="#" data-ex="https://www.impots.gouv.fr/accueil">impots.gouv.fr</a></div><div id="ln-out"></div></div>`;
          const run = () => {
            const r = analyseUrl(H.$('#ln-in', b).value), o = H.$('#ln-out', b);
            if (r.error) { o.innerHTML = `<p class="tag bad">${r.error}</p>`; return; }
            const tone = r.score >= 50 ? 'bad' : r.score >= 20 ? 'warn' : 'ok';
            o.innerHTML = `<div class="row" style="margin-top:12px"><span class="tag ${tone}" style="font-size:16px;padding:3px 12px">${r.score}/100</span><b>${r.score >= 50 ? 'Dangereux' : r.score >= 20 ? 'Suspect' : 'Pas d\'indice fort'}</b></div>
              <table class="kv"><tr><th>Domaine réel</th><td class="mono"><b>${H.esc(r.reg)}</b></td></tr><tr><th>Hôte complet</th><td class="mono">${H.esc(r.host)}</td></tr><tr><th>Version désamorcée</th><td class="mono">${H.esc(r.defanged)}</td></tr>
              <tr><th>Vérifier sans cliquer</th><td><a href="https://www.virustotal.com/gui/search/${encodeURIComponent(r.href)}" target="_blank" rel="noopener noreferrer">VirusTotal ↗</a> · <a href="https://urlscan.io/search/#${encodeURIComponent(r.host)}" target="_blank" rel="noopener noreferrer">urlscan ↗</a> · <a href="https://client.rdap.org/?type=domain&object=${encodeURIComponent(r.reg)}" target="_blank" rel="noopener noreferrer">date de création (RDAP) ↗</a></td></tr></table>
              ${r.flags.map(([p, t]) => `<p style="margin:5px 0"><span class="tag ${p >= 25 ? 'bad' : 'warn'}">+${p}</span> ${H.esc(t)}</p>`).join('') || '<p class="hint">Aucun indice relevé. Ça ne garantit pas que le site est sûr : un domaine légitime peut être compromis.</p>'}`;
            H.setResult('Analyse de lien (' + r.score + '/100)', r.defanged + '\nDomaine réel : ' + r.reg + '\n' + r.flags.map(f => '- ' + f[1]).join('\n'));
            o.appendChild(H.askBtn(() => 'Ce lien est-il dangereux ? Explique les indices'));
          };
          H.$('#ln-go', b).onclick = run; H.$('#ln-in', b).onkeydown = e => e.key === 'Enter' && run();
          H.$$('[data-ex]', b).forEach(a => a.onclick = e => { e.preventDefault(); H.$('#ln-in', b).value = a.dataset.ex; run(); });
          run();
        }},
      ]);
    },
    analyseUrl, analyseMail,
    kb: [
      [['spf'], 'SPF : le domaine publie en DNS (TXT) la liste des serveurs autorisés à envoyer pour lui. « softfail » ou « fail » = le serveur d\'envoi n\'est pas dans la liste.'],
      [['dkim'], 'DKIM : le serveur d\'envoi signe le message avec une clé privée ; la clé publique est en DNS. « none » = pas de signature, « fail » = message modifié ou signature forgée.'],
      [['dmarc'], 'DMARC vérifie que le domaine affiché dans « From » correspond à celui validé par SPF ou DKIM, et dit quoi faire en cas d\'échec (p=none, quarantine, reject). C\'est lui qui bloque l\'usurpation du domaine affiché.'],
      [['received','trajet','saut','origine'], 'Les en-têtes Received se lisent de bas en haut : le plus bas est le premier serveur. Seuls ceux ajoutés par tes propres serveurs sont fiables ; les plus bas peuvent être inventés par l\'expéditeur.'],
      [['typosquatting','homoglyphe','punycode','xn--'], 'Typosquatting : un domaine qui ressemble au vrai (paypa1, rnicrosoft). Homoglyphe : une lettre étrangère identique à l\'œil (а cyrillique). Le navigateur l\'affiche parfois en punycode « xn-- ». Regarde toujours le domaine juste avant le premier « / ».'],
      [['phishing','hameconnage','hameçonnage','que faire','signaler'], 'Mail de phishing : ne clique pas et ne réponds pas. Signale-le (bouton « Signaler » de ta messagerie, ou signal-spam.fr ; les SMS au 33700), préviens ton service informatique, et si tu as saisi un mot de passe, change-le partout où il servait et active la double authentification.'],
      [['reply-to','repondre','répondre'], 'Un Reply-To différent du From est un grand classique de l\'arnaque au président ou à la facture : le mail semble venir du bon domaine, mais ta réponse part chez l\'attaquant.'],
    ],
  });
})();
