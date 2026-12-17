// Le réseau informatique du hangar : VLAN, sous-réseaux, hôtes, pare-feu, tests de flux et incidents simulés
// qui modifient l'état du réseau. Tout est fictif (adresses privées et plages de documentation).
(() => {
  const K = 'h51-reseau';
  const VL = [
    ['admin', 10, 'Administration', '10.51.10.0/24', '#bb6bd9'],
    ['serveurs', 20, 'Serveurs', '10.51.20.0/24', '#4f7fe0'],
    ['postes', 30, 'Postes de travail', '10.51.30.0/24', '#6fcf7f'],
    ['iot', 40, 'IoT et caméras', '10.51.40.0/24', '#f2c230'],
    ['invites', 50, 'Wi-Fi invités', '10.51.50.0/24', '#56ccf2'],
    ['dmz', 99, 'DMZ', '172.16.51.0/24', '#f2994a'],
  ];
  const HOTES = [
    ['10.51.10.5', 'pc-admin-01', 'admin', '💻', [22]], ['10.51.10.10', 'bastion', 'admin', '🖥️', [22]],
    ['10.51.20.10', 'dc01', 'serveurs', '🗂️', [53, 88, 389, 445]], ['10.51.20.20', 'srv-fichiers', 'serveurs', '🖥️', [445]], ['10.51.20.30', 'srv-bdd', 'serveurs', '🗄️', [5432]], ['10.51.20.40', 'srv-backup', 'serveurs', '💾', [22]], ['10.51.20.50', 'siem', 'serveurs', '📡', [443, 514]],
    ['10.51.30.11', 'pc-compta-07', 'postes', '💻', []], ['10.51.30.12', 'pc-rh-02', 'postes', '💻', []], ['10.51.30.13', 'pc-ines', 'postes', '💻', []], ['10.51.30.14', 'pc-hugo', 'postes', '💻', []], ['10.51.30.15', 'pc-margot', 'postes', '💻', []],
    ['10.51.40.21', 'cam-quai', 'iot', '📷', [80, 554]], ['10.51.40.22', 'cam-hall', 'iot', '📷', [80, 554]], ['10.51.40.30', 'badgeuse', 'iot', '🪪', [443]], ['10.51.40.40', 'thermostat-dc', 'iot', '🌡️', [80]],
    ['10.51.50.100', 'tel-visiteur', 'invites', '📱', []],
    ['172.16.51.10', 'web-h51', 'dmz', '🌐', [80, 443]], ['172.16.51.20', 'relais-mail', 'dmz', '✉️', [25]], ['172.16.51.30', 'vpn-gw', 'dmz', '🔐', [443]],
  ];
  const INTRUS = ['10.51.40.66', 'esp-inconnu', 'iot', '❓', [23, 80]];
  const REGLES0 = [
    ['internet', 'dmz', '443', 'allow', 'Site web en HTTPS'], ['internet', 'dmz', '80', 'allow', 'Redirection HTTP vers HTTPS'], ['internet', 'dmz', '25', 'allow', 'Relais de messagerie'],
    ['dmz', 'serveurs', '5432', 'allow', 'Le site web lit la base'], ['postes', 'serveurs', '53,88,389,445', 'allow', 'Annuaire, DNS et partages'], ['admin', 'any', 'any', 'allow', 'Administration'],
    ['any', 'serveurs', '514', 'allow', 'Journaux vers le SIEM'], ['postes', 'internet', '80,443', 'allow', 'Navigation web'], ['serveurs', 'internet', '443', 'allow', 'Mises à jour'],
    ['invites', 'serveurs', 'any', 'allow', 'TEMPORAIRE salon 2024'], ['iot', 'internet', 'any', 'allow', 'Mises à jour des caméras'],
  ];
  const ZN = { internet: 'Internet', any: 'tout' }; VL.forEach(v => ZN[v[0]] = v[2]);
  const SCEN = {
    ver: ['🪱 Ver sur les postes', 'P1', 'Un ver se propage de poste en poste dans le VLAN Postes, puis vers les serveurs de fichiers si le partage SMB est ouvert.', 'Isole chaque machine compromise (ou tout le VLAN), puis nettoie-les.'],
    scan: ['🔦 Scan depuis le Wi-Fi invités', 'P2', 'Le téléphone d\'un visiteur balaie les ports des serveurs. Une règle temporaire laisse passer le Wi-Fi invités vers les serveurs.', 'Supprime ou bloque la règle Invités → Serveurs, ou isole l\'appareil.'],
    intrus: ['❓ Appareil inconnu sur le VLAN IoT', 'P2', 'Un appareil inconnu (10.51.40.66) est apparu sur le VLAN des caméras et envoie des données vers Internet.', 'Isole l\'appareil inconnu.'],
    ddos: ['🌊 Déni de service sur la DMZ', 'P1', 'Le site web reçoit un flot de requêtes : il ralentit puis tombe.', 'Active la limitation de débit et le filtrage en amont.'],
  };
  const lire = () => { try { return { hotes: {}, regles: REGLES0.map(r => [...r]), incident: null, mitig: false, log: [], resolus: {}, auto: true, dernier: Date.now(), ...JSON.parse(localStorage.getItem(K) || '{}') }; } catch { return { hotes: {}, regles: REGLES0.map(r => [...r]), incident: null, mitig: false, log: [], resolus: {}, auto: true, dernier: Date.now() }; } };
  const ecrire = s => { try { localStorage.setItem(K, JSON.stringify(s)); } catch {} };
  const ev = (s, t) => { s.log.unshift([Date.now(), t]); s.log.length = Math.min(s.log.length, 60); };
  const tous = s => [...HOTES, ...(s.incident?.type === 'intrus' || s.hotes[INTRUS[0]] ? [INTRUS] : [])];
  const etat = (s, ip) => s.hotes[ip] || {};
  const hote = (s, x) => tous(s).find(h => h[0] === x || h[1] === x);
  const zoneIP = ip => /^10\.51\.(\d+)\./.test(ip) ? (VL.find(v => v[1] === +ip.split('.')[2]) || [])[0] : /^172\.16\.51\./.test(ip) ? 'dmz' : 'internet';
  const portOk = (r, p) => r === 'any' || String(r).split(',').map(x => x.trim()).includes(String(p));
  const zoneOk = (r, z) => r === 'any' || r === z;
  function flux(s, src, dst, port) {
    const zs = zoneIP(src), zd = zoneIP(dst);
    if (etat(s, src).isole) return { ok: false, raison: `${src} est isolé.` };
    if (etat(s, dst).isole) return { ok: false, raison: `${dst} est isolé.` };
    if (zs === zd && zs !== 'internet') return { ok: true, raison: 'Même VLAN : le trafic est commuté sans passer par le pare-feu.' };
    const i = s.regles.findIndex(r => zoneOk(r[0], zs) && zoneOk(r[1], zd) && portOk(r[2], port));
    if (i < 0) return { ok: false, raison: 'Aucune règle ne correspond : refus par défaut.' };
    return { ok: s.regles[i][3] === 'allow', regle: i, raison: `Règle n° ${i + 1} (${s.regles[i][4] || 'sans commentaire'}) : ${s.regles[i][3] === 'allow' ? 'autorisé' : 'bloqué'}.` };
  }
  function audit(s) {
    const R = [];
    s.regles.forEach((r, i) => {
      if (r[3] !== 'allow') return;
      const n = `Règle ${i + 1} (${ZN[r[0]]} → ${ZN[r[1]]}, ${r[2]})`;
      if (r[0] === 'any' && r[1] === 'any') R.push(['critique', `${n} : tout est autorisé partout.`]);
      if (r[0] === 'invites' && r[1] !== 'internet') R.push(['élevée', `${n} : le Wi-Fi invités ne doit atteindre qu'Internet.`]);
      if (r[0] === 'internet' && r[1] !== 'dmz') R.push(['critique', `${n} : Internet ne doit entrer que dans la DMZ.`]);
      if (r[0] === 'iot' && r[2] === 'any') R.push(['moyenne', `${n} : les objets connectés devraient sortir uniquement vers des destinations et ports précis.`]);
      if (r[2] === 'any' && r[1] === 'serveurs' && r[0] !== 'admin') R.push(['élevée', `${n} : tous les ports ouverts vers les serveurs.`]);
      if (r[0] === 'dmz' && r[1] === 'admin') R.push(['critique', `${n} : la DMZ ne doit jamais joindre l'administration.`]);
    });
    return R;
  }
  function demarrer(s, type, auto) {
    if (s.incident) return false;
    s.incident = { type, t0: Date.now(), auto: !!auto };
    if (type === 'ver') { s.hotes['10.51.30.11'] = { ...etat(s, '10.51.30.11'), comp: 1 }; }
    if (type === 'intrus') { s.hotes[INTRUS[0]] = { comp: 1 }; }
    if (type === 'scan') { s.hotes['10.51.50.100'] = { ...etat(s, '10.51.50.100'), scan: 1 }; }
    if (type === 'ddos') { s.hotes['172.16.51.10'] = { ...etat(s, '172.16.51.10'), degrade: 1 }; s.mitig = false; }
    ev(s, `🚨 Incident ${auto ? 'détecté' : 'simulé'} : ${SCEN[type][0]}`); H.journal?.log('reseau', `Réseau : ${SCEN[type][0]}`);
    H.interphone?.annoncer?.(`Alerte réseau. ${SCEN[type][0].replace(/^\S+\s/, '')}.`);
    return true;
  }
  // évolution dans le temps + détection de la résolution
  function tick() {
    const s = lire(), I = s.incident, now = Date.now(); let chg = false;
    if (!I) {
      if (s.auto && now - (s.dernier || 0) > 45 * 60000 && Math.random() < .02) { const T = Object.keys(SCEN); demarrer(s, T[Math.floor(Math.random() * T.length)], true); chg = true; }
      if (chg) ecrire(s); return s;
    }
    const el = (now - I.t0) / 1000;
    if (I.type === 'ver') {
      const postes = HOTES.filter(h => h[2] === 'postes'), nb = 1 + Math.floor(el / 20);
      postes.slice(0, nb).forEach(h => { const e = etat(s, h[0]); if (!e.comp && !e.isole && !e.propre) { s.hotes[h[0]] = { ...e, comp: 1 }; ev(s, `🪱 ${h[1]} infecté`); chg = true; } });
      const source = postes.find(h => etat(s, h[0]).comp && !etat(s, h[0]).isole);
      if (el > 60 && source && flux(s, source[0], '10.51.20.20', 445).ok && !etat(s, '10.51.20.20').comp && !etat(s, '10.51.20.20').isole) { s.hotes['10.51.20.20'] = { ...etat(s, '10.51.20.20'), comp: 1 }; ev(s, '🪱 srv-fichiers infecté par le partage SMB'); chg = true; }
      if (!tous(s).some(h => etat(s, h[0]).comp && !etat(s, h[0]).isole)) return resoudre(s, 'ver', 'endiguement');
    }
    if (I.type === 'scan') { if (!flux(s, '10.51.50.100', '10.51.20.10', 445).ok) { delete s.hotes['10.51.50.100']?.scan; return resoudre(s, 'scan', 'portier-reseau'); } }
    if (I.type === 'intrus') { if (etat(s, INTRUS[0]).isole) return resoudre(s, 'intrus', 'chasseur-intrus'); }
    if (I.type === 'ddos') { if (s.mitig) { delete s.hotes['172.16.51.10'].degrade; return resoudre(s, 'ddos', 'anti-ddos'); } if (el > 40 && !etat(s, '172.16.51.10').hs) { s.hotes['172.16.51.10'].hs = 1; ev(s, '🌊 web-h51 ne répond plus'); chg = true; } }
    if (chg) ecrire(s); return s;
  }
  function resoudre(s, type, badge) {
    const d = Math.round((Date.now() - s.incident.t0) / 1000);
    ev(s, `✅ Incident maîtrisé : ${SCEN[type][0]} (${Math.floor(d / 60)} min ${d % 60} s)`); s.resolus[type] = (s.resolus[type] || 0) + 1; s.incident = null; s.dernier = Date.now();
    if (type === 'ddos') delete s.hotes['172.16.51.10'].hs;
    ecrire(s); H.journal?.log('reseau', `Réseau : incident maîtrisé (${SCEN[type][0]})`); H.journal?.earn(badge); H.toast?.(`✅ Incident réseau maîtrisé : +25 € à la boutique`);
    return s;
  }
  setInterval(tick, 5000); setTimeout(tick, 4000);
  const anomalies = () => { const s = lire(); return s.incident ? [['reseau-' + s.incident.type, `Réseau : ${SCEN[s.incident.type][0].replace(/^\S+\s/, '')}`, SCEN[s.incident.type][1], 'Réseau', 'ines', 'reseau-hangar']] : []; };
  H.reseau = {
    VL, ZN, lire, anomalies, zoneIP, tick,
    hotes: () => { const s = lire(); return tous(s).map(h => ({ ip: h[0], nom: h[1], vlan: h[2], ic: h[3], ports: h[4], ...etat(s, h[0]) })); },
    trouver: x => { const s = lire(), h = hote(s, x); return h ? { ip: h[0], nom: h[1], vlan: h[2], ports: h[4], ...etat(s, h[0]) } : null; },
    flux: (a, b, p) => flux(lire(), a, b, p),
    incident: () => { const s = lire(); return s.incident ? { ...s.incident, nom: SCEN[s.incident.type][0] } : null; },
    gains: () => Object.values(lire().resolus).reduce((a, x) => a + x, 0) * 25,
    audit: () => audit(lire()), regles: () => lire().regles, SCEN,
    simuler: type => { const s = lire(); if (!SCEN[type] || !demarrer(s, type, false)) return false; ecrire(s); return true; },
    isoler: ip => { const s = lire(), h = hote(s, ip); if (!h) return false; s.hotes[h[0]] = { ...etat(s, h[0]), isole: 1 }; ev(s, `🚧 ${h[1]} isolé (validé depuis Atlas Autopilot)`); ecrire(s); tick(); return true; },
    majRegle: (i, action) => { const s = lire(); if (!s.regles[i]) return false; s.regles[i][3] = action; ev(s, `🧱 Règle ${i + 1} passée en « ${action} » (validé depuis Atlas Autopilot)`); ecrire(s); tick(); return true; },
  };

  H.view('reseau-hangar', {
    title: 'Le réseau du hangar', icon: 'reseau-hangar', sub: 'VLAN, sous-réseaux, pare-feu et incidents', zone: 'Infrastructure',
    render(v) {
      let sel = null, msg = null, test = { a: '10.51.50.100', b: '10.51.20.10', p: '445' };
      const W = 760, Hh = 430, POS = { admin: [110, 120], serveurs: [380, 360], postes: [650, 120], iot: [650, 300], invites: [110, 300], dmz: [380, 95] };
      const svg = s => {
        const fw = [380, 220];
        return `<svg viewBox="0 0 ${W} ${Hh}" class="rh-svg" xmlns="http://www.w3.org/2000/svg" font-family="system-ui,sans-serif">
          <rect width="${W}" height="${Hh}" fill="#0d1218"/>
          <g transform="translate(380,24)"><ellipse rx="70" ry="18" fill="#1b2530" stroke="#56ccf2"/><text y="5" text-anchor="middle" fill="#9fd8ef" font-size="12">☁️ Internet</text></g>
          <line x1="380" y1="42" x2="${fw[0]}" y2="${fw[1]}" stroke="#56ccf2" stroke-width="2" stroke-dasharray="${s.incident?.type === 'ddos' && !s.mitig ? '2 3' : '0'}" class="${s.incident?.type === 'ddos' && !s.mitig ? 'rh-flot' : ''}"/>
          ${VL.map(([id, , , , c]) => { const [x, y] = POS[id]; return `<line x1="${fw[0]}" y1="${fw[1]}" x2="${x}" y2="${y}" stroke="${c}" stroke-width="2" opacity=".6"/>`; }).join('')}
          <g transform="translate(${fw[0]},${fw[1]})"><rect x="-46" y="-22" width="92" height="44" rx="8" fill="#2a1c12" stroke="#eb5757" stroke-width="2"/><text y="-3" text-anchor="middle" font-size="15">🧱</text><text y="15" text-anchor="middle" fill="#f2b8b8" font-size="10">pare-feu cœur</text></g>
          ${VL.map(([id, n, nom, sub, c]) => { const [x, y] = POS[id], L = tous(s).filter(h => h[2] === id), w = Math.max(150, L.length * 38 + 20); return `<g transform="translate(${x - w / 2},${y - 38})"><rect width="${w}" height="76" rx="10" fill="#0d1218"/><rect width="${w}" height="76" rx="10" fill="${c}14" stroke="${c}"/><text x="8" y="14" fill="${c}" font-size="11" font-weight="700">VLAN ${n} · ${nom}</text><text x="8" y="26" fill="#8a96a3" font-size="9">${sub}</text>${L.map((h, i) => { const e = etat(s, h[0]), col = e.isole ? '#5a6470' : e.comp ? '#eb5757' : e.scan ? '#f2994a' : e.hs ? '#eb5757' : e.degrade ? '#f2c94c' : '#6fcf7f'; return `<g data-h="${h[0]}" class="rh-h ${e.comp && !e.isole ? 'rh-alarme' : ''}" transform="translate(${24 + i * 38},52)" style="cursor:pointer"><circle r="13" fill="#141b22" stroke="${col}" stroke-width="${sel === h[0] ? 3.5 : 2}" ${e.isole ? 'stroke-dasharray="3 2"' : ''}/><text y="5" text-anchor="middle" font-size="12">${h[3]}</text><title>${h[1]} · ${h[0]}</title></g>`; }).join('')}</g>`; }).join('')}</svg>`;
      };
      const draw = () => {
        const s = tick(), A = audit(s), I = s.incident, H2 = tous(s), comp = H2.filter(h => etat(s, h[0]).comp && !etat(s, h[0]).isole).length, iso = H2.filter(h => etat(s, h[0]).isole).length;
        const hs = sel && hote(s, sel), he = hs && etat(s, hs[0]);
        const tr = flux(s, test.a, test.b, test.p);
        v.innerHTML = `<div class="room-head"><div><div class="stencil" style="color:#4f7fe0">🏗️ Infrastructure</div><h1>Le réseau du hangar</h1><p>Six VLAN, chacun dans son sous-réseau, reliés par un pare-feu cœur. Les règles décident qui peut parler à qui. Les incidents simulés changent l'état du réseau : à toi de les contenir. Un incident en cours ouvre aussi un ticket au centre des incidents.</p></div>${H.banner('reseau-hangar', '#4f7fe0')}</div>
          <div class="stats"><div class="stat"><b>${H2.length}</b><span>hôtes</span></div><div class="stat"><b>${VL.length}</b><span>VLAN</span></div><div class="stat"><b>${s.regles.length}</b><span>règles</span></div><div class="stat"><b style="color:${comp ? '#eb5757' : 'inherit'}">${comp}</b><span>compromis</span></div><div class="stat"><b>${iso}</b><span>isolés</span></div><div class="stat"><b style="color:${A.length ? '#f2994a' : '#6fcf7f'}">${A.length}</b><span>alertes d'audit</span></div></div>
          ${msg ? `<div class="rp-bulle rpb-${msg[0]}">${msg[1]}</div>` : ''}
          ${I ? `<div class="card rh-inc"><h3>${SCEN[I.type][0]} <small class="hint">depuis ${Math.round((Date.now() - I.t0) / 1000)} s</small></h3><p>${SCEN[I.type][2]}</p><p class="hint">💡 ${SCEN[I.type][3]}</p>${I.type === 'ddos' ? `<button class="btn primary" id="rh-mitig">🛡️ Activer limitation de débit + filtrage amont</button>` : ''}${I.type === 'ver' ? `<button class="btn" id="rh-quar">🚧 Mettre tout le VLAN Postes en quarantaine</button>` : ''}</div>`
            : `<div class="card row" style="gap:8px;flex-wrap:wrap"><b>🧪 Simuler un incident :</b>${Object.entries(SCEN).map(([k, x]) => `<button class="btn" data-sim="${k}">${x[0]}</button>`).join('')}<label class="row" style="gap:4px;margin:0"><input type="checkbox" id="rh-auto" ${s.auto ? 'checked' : ''}> incidents spontanés</label></div>`}
          <div class="rh-wrap"><div class="rh-carte">${svg(s)}<p class="hint">Clique sur un hôte. Vert : sain · rouge : compromis · orange : activité suspecte · pointillés : isolé.</p></div>
            <div class="card">${hs ? `<h3>${hs[3]} ${hs[1]}</h3><p><code>${hs[0]}</code> · VLAN ${VL.find(x => x[0] === hs[2])[1]} (${ZN[hs[2]]})<br>Ports ouverts : ${hs[4].join(', ') || 'aucun'}</p><p>État : <b>${he.isole ? '🚧 isolé' : he.comp ? '🔴 compromis' : he.scan ? '🟠 scanne le réseau' : he.hs ? '🔴 hors service' : he.degrade ? '🟡 dégradé' : '🟢 sain'}</b></p>
              <div class="row" style="gap:6px;flex-wrap:wrap">${he.isole ? `<button class="btn" data-act="reint">↩ Réintégrer</button>` : `<button class="btn primary" data-act="isoler">🚧 Isoler</button>`}${he.comp ? `<button class="btn" data-act="nettoyer" ${he.isole ? '' : 'disabled title="Isole d\'abord la machine"'}>🧽 Nettoyer et réinstaller</button>` : ''}<a class="btn" href="#h51os">🖥️ Ouvrir H51 OS</a></div>`
              : '<h3>🔎 Hôte</h3><p class="hint">Sélectionne un hôte sur la carte.</p>'}
              <h3>🚦 Tester un flux</h3><div class="row" style="gap:5px;flex-wrap:wrap"><select id="rh-a">${H2.map(h => `<option value="${h[0]}" ${h[0] === test.a ? 'selected' : ''}>${h[1]}</option>`).join('')}<option value="203.0.113.50" ${test.a === '203.0.113.50' ? 'selected' : ''}>Internet</option></select>→<select id="rh-b">${H2.map(h => `<option value="${h[0]}" ${h[0] === test.b ? 'selected' : ''}>${h[1]}</option>`).join('')}<option value="203.0.113.50" ${test.b === '203.0.113.50' ? 'selected' : ''}>Internet</option></select><input id="rh-p" value="${test.p}" style="width:64px" placeholder="port"></div>
              <div class="rp-bulle rpb-${tr.ok ? 'ok' : 'faute'} rh-res">${tr.ok ? '✔ Autorisé' : '✘ Bloqué'} : ${tr.raison}</div></div></div>
          <div class="card"><h3>🧱 Règles du pare-feu <small class="hint">lues de haut en bas, la première qui correspond s'applique ; tout le reste est refusé</small></h3>
            <div class="rh-regles">${s.regles.map((r, i) => `<div class="rh-r ${r[3]}"><span>${i + 1}</span><select data-r="${i}:0">${['any', 'internet', ...VL.map(x => x[0])].map(z => `<option value="${z}" ${r[0] === z ? 'selected' : ''}>${ZN[z]}</option>`).join('')}</select><b>→</b><select data-r="${i}:1">${['any', 'internet', ...VL.map(x => x[0])].map(z => `<option value="${z}" ${r[1] === z ? 'selected' : ''}>${ZN[z]}</option>`).join('')}</select><input data-r="${i}:2" value="${H.esc(r[2])}" title="ports (any ou liste)"><select data-r="${i}:3"><option value="allow" ${r[3] === 'allow' ? 'selected' : ''}>✅ autoriser</option><option value="deny" ${r[3] === 'deny' ? 'selected' : ''}>⛔ bloquer</option></select><input data-r="${i}:4" value="${H.esc(r[4])}" class="rh-com"><span><button class="icon-btn" data-up="${i}">▲</button><button class="icon-btn" data-del="${i}">🗑️</button></span></div>`).join('')}</div>
            <div class="row" style="gap:6px;margin-top:8px"><button class="btn" id="rh-add">➕ Règle</button><button class="btn" id="rh-reset">↺ Règles d'origine</button></div></div>
          <div class="grid2"><div class="card"><h3>🔍 Audit de segmentation</h3>${A.map(([sv, t]) => `<div class="cmp-a" style="--c:${{ critique: '#eb5757', élevée: '#f2994a', moyenne: '#f2c94c' }[sv]}"><b>${sv}</b> ${H.esc(t)}</div>`).join('') || '<div class="rp-bulle rpb-ok">✔ Segmentation propre : chaque zone n\'a que les accès dont elle a besoin.</div>'}</div>
            <div class="card"><h3>📜 Journal réseau</h3><ul class="cm-fil">${s.log.slice(0, 14).map(([t, x]) => `<li><small>${new Date(t).toLocaleTimeString('fr-FR')}</small> ${H.esc(x)}</li>`).join('') || '<li class="hint">Rien à signaler.</li>'}</ul></div></div>`;
        const maj = f => { const s2 = lire(); f(s2); ecrire(s2); draw(); };
        H.$$('[data-h]', v).forEach(g => g.onclick = () => { sel = g.dataset.h; msg = null; draw(); });
        H.$$('[data-act]', v).forEach(b => b.onclick = () => maj(s2 => {
          const e = s2.hotes[hs[0]] = { ...etat(s2, hs[0]) };
          if (b.dataset.act === 'isoler') { e.isole = 1; ev(s2, `🚧 ${hs[1]} isolé du réseau`); H.journal?.log('reseau', `Réseau : ${hs[1]} isolé`); }
          if (b.dataset.act === 'reint') { if (e.comp) { msg = ['faute', '✘ Cette machine est encore compromise : nettoie-la avant de la réintégrer.']; return; } delete e.isole; ev(s2, `↩ ${hs[1]} réintégré`); }
          if (b.dataset.act === 'nettoyer') { delete e.comp; e.propre = 1; ev(s2, `🧽 ${hs[1]} nettoyé et réinstallé`); if (hs[0] === INTRUS[0]) { delete s2.hotes[INTRUS[0]]; sel = null; } }
        }));
        const mi = H.$('#rh-mitig', v); if (mi) mi.onclick = () => maj(s2 => { s2.mitig = true; ev(s2, '🛡️ Limitation de débit et filtrage amont activés'); });
        const qu = H.$('#rh-quar', v); if (qu) qu.onclick = () => maj(s2 => { HOTES.filter(h => h[2] === 'postes').forEach(h => { s2.hotes[h[0]] = { ...etat(s2, h[0]), isole: 1 }; }); ev(s2, '🚧 VLAN Postes en quarantaine'); });
        H.$$('[data-sim]', v).forEach(b => b.onclick = () => maj(s2 => { demarrer(s2, b.dataset.sim, false); msg = null; }));
        const au = H.$('#rh-auto', v); if (au) au.onchange = () => maj(s2 => { s2.auto = au.checked; });
        ['a', 'b'].forEach(k => H.$('#rh-' + k, v).onchange = e => { test[k] = e.target.value; draw(); });
        H.$('#rh-p', v).onchange = e => { test.p = e.target.value.trim() || 'any'; H.journal?.earn('testeur-flux'); draw(); };
        H.$$('[data-r]', v).forEach(i => i.onchange = () => maj(s2 => { const [n, k] = i.dataset.r.split(':').map(Number); s2.regles[n][k] = i.value; ev(s2, `🧱 Règle ${n + 1} modifiée`); if (!audit(s2).length) H.journal?.earn('reseau-segmente'); }));
        H.$$('[data-up]', v).forEach(b => b.onclick = () => maj(s2 => { const i = +b.dataset.up; if (i) [s2.regles[i - 1], s2.regles[i]] = [s2.regles[i], s2.regles[i - 1]]; }));
        H.$$('[data-del]', v).forEach(b => b.onclick = () => maj(s2 => { const r = s2.regles.splice(+b.dataset.del, 1)[0]; ev(s2, `🗑️ Règle supprimée : ${ZN[r[0]]} → ${ZN[r[1]]} (${r[2]})`); if (!audit(s2).length) H.journal?.earn('reseau-segmente'); }));
        H.$('#rh-add', v).onclick = () => maj(s2 => { s2.regles.push(['postes', 'serveurs', '443', 'deny', 'Nouvelle règle']); });
        H.$('#rh-reset', v).onclick = () => { if (confirm('Revenir aux règles d\'origine ?')) maj(s2 => { s2.regles = REGLES0.map(r => [...r]); ev(s2, '↺ Règles d\'origine restaurées'); }); };
      };
      draw();
      const t = setInterval(() => { if (!document.body.contains(v) || location.hash !== '#reseau-hangar') return clearInterval(t); if (lire().incident && !v.contains(document.activeElement)) draw(); }, 5000);
    },
  });
})();
