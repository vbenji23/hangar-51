// Salle 13 — Salle des certificats : X.509 et suites de chiffrement TLS
(() => {
  /* ---------- lecteur ASN.1 DER minimal ---------- */
  function der(b, off = 0, end = b.length) {
    const out = [];
    while (off < end) {
      const tag = b[off]; let len = b[off + 1], hl = 2;
      if (len & 0x80) { const n = len & 0x7f; len = 0; for (let i = 0; i < n; i++) len = len * 256 + b[off + 2 + i]; hl = 2 + n; }
      const start = off + hl, node = { tag, cls: tag >> 6, cons: !!(tag & 0x20), num: tag & 0x1f, start, len, end: start + len, raw: b.subarray(off, start + len), val: b.subarray(start, start + len) };
      if (start + len > end) throw new Error('Structure DER tronquée');
      if (node.cons) node.kids = der(b, start, start + len);
      out.push(node); off = start + len;
    }
    return out;
  }
  const OIDS = {
    '2.5.4.3': 'CN', '2.5.4.6': 'C', '2.5.4.7': 'L', '2.5.4.8': 'ST', '2.5.4.10': 'O', '2.5.4.11': 'OU', '2.5.4.5': 'serialNumber', '1.2.840.113549.1.9.1': 'E',
    '1.2.840.113549.1.1.1': 'RSA', '1.2.840.10045.2.1': 'EC', '1.3.101.112': 'Ed25519', '1.3.101.113': 'Ed448',
    '1.2.840.113549.1.1.4': 'md5WithRSA', '1.2.840.113549.1.1.5': 'sha1WithRSA', '1.2.840.113549.1.1.11': 'sha256WithRSA', '1.2.840.113549.1.1.12': 'sha384WithRSA', '1.2.840.113549.1.1.13': 'sha512WithRSA', '1.2.840.113549.1.1.10': 'RSASSA-PSS',
    '1.2.840.10045.4.3.2': 'ecdsa-with-SHA256', '1.2.840.10045.4.3.3': 'ecdsa-with-SHA384', '1.2.840.10045.4.1': 'ecdsa-with-SHA1',
    '1.2.840.10045.3.1.7': 'P-256', '1.3.132.0.34': 'P-384', '1.3.132.0.35': 'P-521',
    '2.5.29.17': 'Noms alternatifs (SAN)', '2.5.29.19': 'Contraintes de base', '2.5.29.15': 'Usage de la clé', '2.5.29.37': 'Usage étendu', '2.5.29.14': 'Identifiant de clé du sujet', '2.5.29.35': 'Identifiant de clé de l\'autorité', '2.5.29.31': 'Points de distribution CRL', '1.3.6.1.5.5.7.1.1': 'Accès aux infos de l\'autorité (OCSP)', '2.5.29.32': 'Politiques de certificat', '1.3.6.1.4.1.11129.2.4.2': 'Preuves Certificate Transparency (SCT)',
    '1.3.6.1.5.5.7.3.1': 'Authentification serveur', '1.3.6.1.5.5.7.3.2': 'Authentification client', '1.3.6.1.5.5.7.3.3': 'Signature de code', '1.3.6.1.5.5.7.3.4': 'Protection des e-mails', '1.3.6.1.5.5.7.3.8': 'Horodatage', '1.3.6.1.5.5.7.3.9': 'Signature OCSP',
  };
  const oid = v => { const p = [Math.floor(v[0] / 40), v[0] % 40]; let n = 0; for (let i = 1; i < v.length; i++) { n = n * 128 + (v[i] & 0x7f); if (!(v[i] & 0x80)) { p.push(n); n = 0; } } return p.join('.'); };
  const str = v => H.toText(v);
  const time = n => { const s = str(n.val); const y = n.num === 23 ? (+s.slice(0, 2) >= 50 ? '19' : '20') + s.slice(0, 2) : s.slice(0, 4); const r = n.num === 23 ? s.slice(2) : s.slice(4); return new Date(Date.UTC(+y, +r.slice(0, 2) - 1, +r.slice(2, 4), +r.slice(4, 6), +r.slice(6, 8), +r.slice(8, 10) || 0)); };
  const name = n => n.kids.map(set => set.kids.map(atv => [OIDS[oid(atv.kids[0].val)] || oid(atv.kids[0].val), str(atv.kids[1].val)])).flat();
  const nameStr = n => name(n).map(([k, v]) => `${k}=${v}`).join(', ');
  const KU = ['Signature numérique', 'Non-répudiation', 'Chiffrement de clé', 'Chiffrement de données', 'Accord de clé', 'Signature de certificats', 'Signature de CRL', 'Chiffrement seul', 'Déchiffrement seul'];

  function pemToDer(text) {
    const m = text.match(/-----BEGIN CERTIFICATE-----([\s\S]*?)-----END CERTIFICATE-----/);
    if (m) return H.fromB64(m[1]);
    const t = text.trim();
    if (/^[A-Za-z0-9+/=\s]+$/.test(t) && t.length > 100) return H.fromB64(t);
    throw new Error('Colle un certificat au format PEM (-----BEGIN CERTIFICATE-----)');
  }

  async function decode(bytes) {
    const cert = der(bytes)[0]; if (!cert || !cert.kids) throw new Error('Ce n\'est pas un certificat X.509');
    const tbs = cert.kids[0].kids; let i = 0;
    let version = 1; if (tbs[0].cls === 2 && tbs[0].num === 0) { version = tbs[0].kids[0].val[0] + 1; i++; }
    const serial = H.hex(tbs[i++].val).replace(/^00/, '').toUpperCase().match(/../g).join(':');
    const sigAlg = OIDS[oid(tbs[i++].kids[0].val)] || '?';
    const issuer = tbs[i++], validity = tbs[i++], subject = tbs[i++], spki = tbs[i++];
    const notBefore = time(validity.kids[0]), notAfter = time(validity.kids[1]);
    const keyAlgOid = oid(spki.kids[0].kids[0].val); let keyAlg = OIDS[keyAlgOid] || keyAlgOid, keyBits = null;
    if (keyAlg === 'RSA') { const rsa = der(spki.kids[1].val, 1)[0]; let mod = rsa.kids[0].val; if (mod[0] === 0) mod = mod.subarray(1); keyBits = mod.length * 8 - Math.clz32(mod[0]) + 24; }
    else if (keyAlg === 'EC') { const c = spki.kids[0].kids[1]; const curve = OIDS[oid(c.val)] || oid(c.val); keyAlg = 'EC ' + curve; keyBits = { 'P-256': 256, 'P-384': 384, 'P-521': 521 }[curve] || null; }
    else if (keyAlg === 'Ed25519') keyBits = 256;
    const ext = {}; const san = []; let isCA = null, ku = [], eku = [];
    const extBlock = tbs.slice(i).find(n => n.cls === 2 && n.num === 3);
    if (extBlock) extBlock.kids[0].kids.forEach(e => {
      const id = oid(e.kids[0].val), crit = e.kids.length === 3 && e.kids[1].val[0] === 0xff, val = e.kids[e.kids.length - 1].val;
      ext[id] = { name: OIDS[id] || id, crit };
      try {
        if (id === '2.5.29.17') der(val)[0].kids.forEach(g => { if (g.num === 2) san.push('DNS:' + str(g.val)); else if (g.num === 7) san.push('IP:' + (g.val.length === 4 ? [...g.val].join('.') : H.hex(g.val))); else if (g.num === 1) san.push('E-mail:' + str(g.val)); else if (g.num === 6) san.push('URI:' + str(g.val)); });
        if (id === '2.5.29.19') { const s = der(val)[0]; isCA = !!(s.kids && s.kids[0] && s.kids[0].tag === 1 && s.kids[0].val[0]); }
        if (id === '2.5.29.15') { const bs = der(val)[0].val; const bits = ((bs[1] || 0) << 8 | (bs[2] || 0)); KU.forEach((k, j) => { if (bits & (0x8000 >> j)) ku.push(k); }); }
        if (id === '2.5.29.37') eku = der(val)[0].kids.map(k => OIDS[oid(k.val)] || oid(k.val));
      } catch {}
    });
    const [f1, f256] = await Promise.all(['SHA-1', 'SHA-256'].map(a => crypto.subtle.digest(a, bytes).then(x => H.hex(new Uint8Array(x)).toUpperCase().match(/../g).join(':'))));
    const subjectN = name(subject), cn = (subjectN.find(x => x[0] === 'CN') || [])[1] || '';
    const now = new Date(), days = Math.round((notAfter - notBefore) / 864e5), left = Math.round((notAfter - now) / 864e5);
    const checks = [];
    const chk = (t, msg) => checks.push([t, msg]);
    if (now < notBefore) chk('bad', `Pas encore valide (à partir du ${notBefore.toLocaleDateString('fr-FR')})`);
    else if (now > notAfter) chk('bad', `Expiré depuis le ${notAfter.toLocaleDateString('fr-FR')}`);
    else chk(left < 30 ? 'warn' : 'ok', `Valide encore ${left} jour(s)`);
    if (days > 398) chk('warn', `Durée de ${days} jours : les navigateurs refusent les certificats publics de plus de 398 jours`);
    if (nameStr(subject) === nameStr(issuer)) chk('warn', 'Auto-signé : aucun navigateur ne lui fait confiance par défaut (normal pour un labo, pas pour un site public)');
    if (/md5|sha1/i.test(sigAlg)) chk('bad', `Signature ${sigAlg} : algorithme cassé`); else chk('ok', `Signature ${sigAlg}`);
    if (keyAlg === 'RSA' && keyBits < 2048) chk('bad', `Clé RSA ${keyBits} bits : trop courte`); else chk('ok', `Clé ${keyAlg}${keyBits ? ' ' + keyBits + ' bits' : ''}`);
    if (!san.length) chk('bad', 'Pas de SAN : les navigateurs ignorent le CN et exigent les noms dans le SAN');
    else if (cn && !san.some(s => s.toLowerCase() === 'dns:' + cn.toLowerCase())) chk('warn', `Le CN ${cn} n'est pas repris dans le SAN`);
    if (san.some(s => s.startsWith('DNS:*.'))) chk('warn', 'Certificat joker (*.domaine) : si sa clé fuit, tous les sous-domaines sont exposés');
    if (isCA) chk('warn', 'CA:TRUE : ce certificat peut signer d\'autres certificats');
    if (version !== 3) chk('warn', `Version X.509 v${version} (v3 attendue)`);
    return { version, serial, sigAlg, issuer: nameStr(issuer), subject: nameStr(subject), notBefore, notAfter, days, left, keyAlg, keyBits, san, isCA, ku, eku, ext, f1, f256, checks };
  }

  /* ---------- suites de chiffrement ---------- */
  function suite(name) {
    const n = name.trim().toUpperCase().replace(/-/g, '_'); if (!n) return null;
    const r = { name: name.trim(), notes: [], level: 'ok' };
    const bad = m => { r.notes.push(['bad', m]); r.level = 'bad'; }, warn = m => { r.notes.push(['warn', m]); if (r.level === 'ok') r.level = 'warn'; }, ok = m => r.notes.push(['ok', m]);
    if (/^TLS_(AES_\d+_GCM|CHACHA20_POLY1305|AES_128_CCM)/.test(n)) { ok('Suite TLS 1.3 : échange de clé éphémère et chiffrement authentifié imposés'); return r; }
    if (/NULL/.test(n)) bad('Aucun chiffrement (NULL)');
    if (/EXPORT|EXP_/.test(n)) bad('Suite « export » volontairement affaiblie (FREAK, Logjam)');
    if (/ANON|ADH|AECDH/.test(n)) bad('Pas d\'authentification du serveur (anonyme) : homme du milieu trivial');
    if (/RC4/.test(n)) bad('RC4 : biais statistiques, interdit (RFC 7465)');
    if (/(^|_)DES(_|$)|DES_CBC|3DES|DES_EDE|DES_CBC3/.test(n)) bad('DES/3DES : blocs de 64 bits, attaque Sweet32');
    if (/MD5/.test(n)) bad('MAC MD5');
    if (/IDEA|SEED|CAMELLIA/.test(n)) warn('Algorithme rare, peu audité');
    if (/ECDHE|DHE|EDH/.test(n)) ok('Échange de clé éphémère : confidentialité persistante (PFS)');
    else if (/^(TLS_)?RSA_|^AES|^RSA/.test(n) || /_RSA_WITH_/.test(n) && !/DHE/.test(n)) warn('Échange de clé RSA statique : pas de confidentialité persistante, une fuite de la clé déchiffre tout le trafic passé');
    if (/GCM|CHACHA20|POLY1305|CCM/.test(n)) ok('Chiffrement authentifié (AEAD)');
    else if (/CBC|AES(128|256)?_SHA|AES_\d+_SHA|_SHA$|SHA1$|SHA256$|SHA384$/.test(n) && !/NULL/.test(n)) warn('Mode CBC : historique d\'attaques (Lucky13, POODLE en SSLv3), préférer GCM ou ChaCha20');
    if (/_SHA$|SHA1$/.test(n) && !/MD5/.test(n)) warn('MAC SHA-1');
    if (/^DHE|_DHE_|EDH/.test(n) && !/ECDHE/.test(n)) warn('DHE classique : sûr seulement avec des groupes de 2048 bits ou plus');
    if (!r.notes.length) warn('Suite non reconnue');
    return r;
  }
  const SAMPLE_SUITES = `TLS_AES_256_GCM_SHA384
ECDHE-RSA-AES128-GCM-SHA256
ECDHE-ECDSA-CHACHA20-POLY1305
DHE-RSA-AES256-SHA256
AES128-SHA
ECDHE-RSA-DES-CBC3-SHA
RC4-MD5
EXP-RC4-MD5
ADH-AES256-GCM-SHA384`;

  const SAMPLE_PEM = `-----BEGIN CERTIFICATE-----
MIIDzjCCAragAwIBAgIUHeFoAtYpIqW84SKSQwWYBhYgcWwwDQYJKoZIhvcNAQEL
BQAwRzELMAkGA1UEBhMCRlIxGTAXBgNVBAoMEEhhbmdhciA1MSAoZGVtbykxHTAb
BgNVBAMMFHd3dy5oYW5nYXI1MS5leGVtcGxlMB4XDTI2MTIxNTEwNTAwN1oXDTI5
MDMxOTEwNTAwN1owRzELMAkGA1UEBhMCRlIxGTAXBgNVBAoMEEhhbmdhciA1MSAo
ZGVtbykxHTAbBgNVBAMMFHd3dy5oYW5nYXI1MS5leGVtcGxlMIIBIjANBgkqhkiG
9w0BAQEFAAOCAQ8AMIIBCgKCAQEAsWG+D0L5xIQBbnsFEx7Zrq5PsauVvKj35DzZ
u4WR2MT1ZYoT94oCDrTpm0NLOLRlsybgzvZYm/g+9CmKuHI/GyWISK1MRrFOF2N3
CgEZ7mXxY4c80ISw0r4XlSU8F4lhMqGqrWXMMTEMB/HK9JauUWNjaVvVwb4y/Cl3
EB51Tp9HTife7tEEE997VfbenhDW9JXSCuHive5T7D9MTiszKy34NJIAqkjCvnlZ
K0/yhu9QzIjOER4ZWugsVcwCL36WhwPfRJpNrUJJRxxMrKIk1W3jPAV0SacIK/nN
6rrN0xaKHEENOtfb/yj6ecDhEQVKqBOFuYXgkMV86htZXXosawIDAQABo4GxMIGu
MB0GA1UdDgQWBBTnpDiT3Oo1pkKv1htI5vMs6T8yUDAfBgNVHSMEGDAWgBTnpDiT
3Oo1pkKv1htI5vMs6T8yUDAPBgNVHRMBAf8EBTADAQH/MDkGA1UdEQQyMDCCFHd3
dy5oYW5nYXI1MS5leGVtcGxlghIqLmhhbmdhcjUxLmV4ZW1wbGWHBAoAAAwwCwYD
VR0PBAQDAgWgMBMGA1UdJQQMMAoGCCsGAQUFBwMBMA0GCSqGSIb3DQEBCwUAA4IB
AQCeoO7kz9YZdHLwAIyDxKtYsFxmzoz07YQgLR+p8R/aHjsjKscdnIr8n4qgNDr9
fAnV5XhPZ0STOiJcnmhX8lCCx2gxzH54Tqv2ibSAUrIxDXpt2XAMMQU9tUmfc8Ob
t00gfPYVm/mIDhX+FYwh3evKfK4sqKMzANI/xdBJaAGTHdeThR0Qfw88PRrDohwS
bS3gfQS7so80N0z24oJKqKCBzeAhs10Rvua4hnI2c/lI2ODLivzdRhSFFrKIi6LM
OGO/eID4mKvVfjj6QsJkni5lqqRdEPg8PYp0klgtUwLBT+Q5JLTq/L0HGceTwBj9
aNk3tm8z5betzC3ACW0b3atC
-----END CERTIFICATE-----`;

  H.register('certificats', {
    num: '13', name: 'Salle des certificats', tools: 'Décodeur X.509 · Diagnostic · Suites TLS',
    intro: 'Le guichet des passeports du hangar. Chaque serveur présente son certificat : on vérifie qui l\'a signé, pour qui, jusqu\'à quand, et avec quels algorithmes.',
    render(v) {
      H.tabs(v, [
        { id: 'x509', label: 'Décoder un certificat', render(b) {
          b.innerHTML = `<div class="card"><h3>Certificat PEM</h3><p class="hint">Récupère celui d'un site avec <code>openssl s_client -connect site:443 -servername site &lt;/dev/null | openssl x509</code>, ou depuis le cadenas du navigateur → Exporter. L'exemple est un certificat auto-signé fictif.</p>
            <textarea id="x5-in" style="min-height:160px">${SAMPLE_PEM}</textarea>
            <div class="row" style="margin-top:8px"><button class="btn primary" id="x5-go">Décoder</button><label class="btn" style="flex-direction:row;cursor:pointer">Charger .pem / .crt / .der<input type="file" id="x5-f" hidden accept=".pem,.crt,.cer,.der"></label></div></div><div id="x5-out"></div>`;
          const show = async bytes => {
            const o = H.$('#x5-out', b);
            try {
              const r = await decode(bytes);
              o.innerHTML = `<div class="grid2"><div class="card"><h3>Identité</h3><table class="kv">
                <tr><th>Sujet</th><td class="mono">${H.esc(r.subject)}</td></tr><tr><th>Émetteur</th><td class="mono">${H.esc(r.issuer)}</td></tr>
                <tr><th>Noms couverts (SAN)</th><td class="mono">${r.san.map(H.esc).join('<br>') || '—'}</td></tr>
                <tr><th>Valide du</th><td>${r.notBefore.toLocaleString('fr-FR')}</td></tr><tr><th>Au</th><td>${r.notAfter.toLocaleString('fr-FR')} (${r.days} jours)</td></tr>
                <tr><th>Numéro de série</th><td class="mono">${r.serial}</td></tr><tr><th>Version</th><td>v${r.version}</td></tr></table></div>
                <div class="card"><h3>Diagnostic</h3>${r.checks.map(([t, m]) => `<p style="margin:5px 0"><span class="tag ${t}">●</span> ${H.esc(m)}</p>`).join('')}</div></div>
                <div class="card"><h3>Technique</h3><table class="kv"><tr><th>Clé publique</th><td>${r.keyAlg}${r.keyBits ? ' — ' + r.keyBits + ' bits' : ''}</td></tr><tr><th>Algorithme de signature</th><td>${r.sigAlg}</td></tr>
                <tr><th>Autorité de certification</th><td>${r.isCA === null ? '—' : r.isCA ? 'oui (CA:TRUE)' : 'non'}</td></tr><tr><th>Usage de la clé</th><td>${r.ku.join(', ') || '—'}</td></tr><tr><th>Usage étendu</th><td>${r.eku.join(', ') || '—'}</td></tr>
                <tr><th>Extensions</th><td>${Object.values(r.ext).map(e => H.esc(e.name) + (e.crit ? ' <span class="tag warn">critique</span>' : '')).join('<br>')}</td></tr>
                <tr><th>Empreinte SHA-256</th><td class="mono" style="word-break:break-all">${r.f256}</td></tr><tr><th>Empreinte SHA-1</th><td class="mono" style="word-break:break-all">${r.f1}</td></tr></table>
                <p class="hint">Cherche les autres certificats émis pour ces noms sur <a href="https://crt.sh/?q=${encodeURIComponent((r.san.find(s => s.startsWith('DNS:')) || 'DNS:').slice(4).replace(/^\*\./, ''))}" target="_blank" rel="noopener noreferrer">crt.sh ↗</a> (journaux Certificate Transparency).</p></div>`;
              H.setResult('Certificat ' + r.subject, `Émetteur : ${r.issuer}\nSAN : ${r.san.join(', ')}\nValidité : ${r.notBefore.toISOString()} → ${r.notAfter.toISOString()}\nClé : ${r.keyAlg} ${r.keyBits || ''}\nSignature : ${r.sigAlg}\n` + r.checks.map(c => '- ' + c[1]).join('\n'));
              o.querySelector('.card:last-child').appendChild(H.askBtn(() => 'Ce certificat pose-t-il problème ? Explique le diagnostic'));
            } catch (e) { o.innerHTML = `<div class="card"><p class="tag bad">${H.esc(e.message)}</p></div>`; }
          };
          H.$('#x5-go', b).onclick = () => { try { show(pemToDer(H.$('#x5-in', b).value)); } catch (e) { H.$('#x5-out', b).innerHTML = `<div class="card"><p class="tag bad">${H.esc(e.message)}</p></div>`; } };
          H.$('#x5-f', b).onchange = async e => { const f = e.target.files[0]; if (!f) return; const bytes = new Uint8Array(await f.arrayBuffer()); if (bytes[0] === 0x30) show(bytes); else { H.$('#x5-in', b).value = H.toText(bytes); H.$('#x5-go', b).click(); } };
          H.$('#x5-go', b).click();
        }},
        { id: 'suites', label: 'Suites de chiffrement', render(b) {
          b.innerHTML = `<div class="card"><h3>Suites proposées par un serveur</h3><p class="hint">Une par ligne, au format IANA (TLS_ECDHE_…) ou OpenSSL (ECDHE-RSA-…). Pour lister celles d'un serveur que tu as le droit de tester : <code>nmap --script ssl-enum-ciphers -p 443 hôte</code> ou <code>testssl.sh hôte</code>.</p>
            <textarea id="cs-in" style="min-height:170px">${SAMPLE_SUITES}</textarea></div><div class="card"><div class="scroll"><table class="kv" id="cs-t"></table></div></div>`;
          const run = () => {
            const rows = H.$('#cs-in', b).value.split(/\r?\n/).map(suite).filter(Boolean);
            const lbl = { ok: 'Recommandée', warn: 'Acceptable / à éviter', bad: 'À désactiver' };
            H.$('#cs-t', b).innerHTML = '<tr><th>Suite</th><th>Verdict</th><th>Pourquoi</th></tr>' + rows.map(r => `<tr><td class="mono">${H.esc(r.name)}</td><td><span class="tag ${r.level}">${lbl[r.level]}</span></td><td>${r.notes.map(([t, m]) => `<div><span class="tag ${t}" style="padding:0 5px">●</span> ${m}</div>`).join('')}</td></tr>`).join('');
            H.setResult('Analyse de suites TLS', rows.map(r => `${r.name} : ${lbl[r.level]}`).join('\n'));
          };
          H.$('#cs-in', b).oninput = run; run();
          b.lastElementChild.appendChild(H.askBtn(() => 'Donne-moi une configuration TLS moderne pour Nginx et explique-la'));
        }},
      ]);
    },
    decode, pemToDer, suite,
    kb: [
      [['certificat','x509','x.509'], 'Un certificat X.509 lie une clé publique à une identité (les noms du SAN), et une autorité de certification le signe. Le navigateur vérifie : la chaîne jusqu\'à une racine de confiance, les dates, que le nom visité est dans le SAN, et que le certificat n\'est pas révoqué.'],
      [['san','cn','nom'], 'Depuis des années, les navigateurs ne lisent plus le CN pour valider le nom : seul le SAN (Subject Alternative Name) compte. Un certificat sans SAN est rejeté.'],
      [['auto-signe','auto-signé','self-signed'], 'Auto-signé = l\'émetteur est le sujet lui-même. Normal pour un labo ou un réseau interne avec sa propre autorité ; sur un site public, c\'est une alerte (ou une interception par un proxy).'],
      [['pfs','persistante','forward secrecy','ecdhe'], 'La confidentialité persistante (PFS) vient d\'un échange de clé éphémère (ECDHE/DHE) : même si la clé privée du serveur fuit plus tard, le trafic enregistré avant reste illisible. TLS 1.3 l\'impose.'],
      [['tls 1.3','tls1.3','protocole','ssl'], 'Configuration actuelle recommandée : TLS 1.2 et 1.3 seulement (SSLv3, TLS 1.0 et 1.1 désactivés), suites ECDHE + AES-GCM ou ChaCha20, HSTS activé. Le générateur de configuration de Mozilla (ssl-config.mozilla.org) donne la config prête pour Nginx/Apache.'],
      [['transparency','crt.sh','ct'], 'Certificate Transparency : chaque certificat public est inscrit dans des journaux publics. crt.sh permet de les consulter, ce qui sert autant à surveiller ses propres domaines qu\'à découvrir des sous-domaines en OSINT.'],
    ],
  });
})();
