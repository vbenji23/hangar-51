// Le cœur informatique : le serveur central qui supervise toutes les installations du hangar.
// Il affiche l'état réel de chaque lieu, et il faut répartir sa puissance entre les systèmes
// (les besoins changent chaque heure) pour le garder stable.
(() => {
  const KEY = 'h51-coeur';
  const load = () => { try { return { alloc: { dc: 20, secu: 20, clim: 20, labos: 20, lumiere: 20 }, stable: {}, gains: 0, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { alloc: { dc: 20, secu: 20, clim: 20, labos: 20, lumiere: 20 }, stable: {}, gains: 0 }; } };
  const save = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };
  const SYS = [['dc', '🗄️ Data center'], ['secu', '🛡️ Sécurité'], ['clim', '❄️ Climatisation'], ['labos', '🧬 Laboratoires'], ['lumiere', '💡 Éclairage']];
  const heure = () => { const d = new Date(); return `${d.toDateString()}#${d.getHours()}`; };

  // besoins (min–max) de chaque système pour l'heure en cours, influencés par l'état du hangar
  function besoins() {
    const d = new Date(), h = d.getHours(), seed = [...heure()].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 5), r = k => ((seed >> k) & 7);
    const nuit = h < 7 || h >= 21, panne = !!H.soussol?.active(), alerte = !!H.securite?.alerte?.();
    const B = {
      dc: [18 + r(1), 26 + r(1)], secu: alerte ? [26, 34] : [12 + r(4), 20 + r(4)], clim: [10 + r(7) + (d.getMonth() >= 5 && d.getMonth() <= 7 ? 8 : 0), 18 + r(7) + (d.getMonth() >= 5 && d.getMonth() <= 7 ? 8 : 0)],
      labos: nuit ? [6, 12] : [14 + r(10), 22 + r(10)], lumiere: nuit ? [4, 9] : [10 + r(13) % 4, 16 + r(13) % 4],
    };
    if (panne) B.dc = [B.dc[0] + 6, B.dc[1] + 6];
    // garantir qu'une solution existe : somme des minimums ≤ 100 ≤ somme des maximums
    const ids = Object.keys(B); let sMin = ids.reduce((a, k) => a + B[k][0], 0), sMax = ids.reduce((a, k) => a + B[k][1], 0);
    for (let i = 0; sMax < 100; i++) { B[ids[i % 5]][1]++; sMax++; }
    for (let i = 0; sMin > 100; i++) { const k = ids[i % 5]; if (B[k][0] > 2) { B[k][0]--; sMin--; } }
    return { B, nuit, panne, alerte };
  }
  // état des installations, lu dans les autres modules
  function etats() {
    const L = [];
    const add = (ic, nom, ok, txt, lien) => L.push([ic, nom, ok, txt, lien]);
    add('📦', 'Quai de chargement', !(H.quai?.waiting() > 0), H.quai?.waiting() ? `${H.quai.waiting()} colis en attente` : 'à jour', 'quai');
    const p = H.soussol?.active(); add('⚡', 'Sous-sol', !p, p ? `panne : ${H.soussol.PANNES?.[p.lieu] || p.lieu}` : 'tous systèmes OK', p ? p.lieu : 'datacenter');
    add('🚨', 'PC Sécurité', !H.securite?.alerte?.(), H.securite?.alerte?.() ? 'intrusion en cours' : 'aucune intrusion', 'securite');
    if (H.serre) { const so = H.serre.soif(), pr = H.serre.pretes(); add('🌱', 'Serre du toit', !so, so ? `${so} plante(s) assoiffée(s)` : pr ? `${pr} récolte(s) prête(s)` : 'tout pousse', 'serre'); }
    if (H.reco) add('🛸', 'Drone de reconnaissance', true, H.reco.enVol() ? 'en vol' : `${Math.max(0, H.reco.sortiesRestantes())} sortie(s) dispo`, 'reconnaissance');
    if (H.pneumatique) add('📜', 'Pneumatique', !H.pneumatique.dispo(), H.pneumatique.dispo() ? `${H.pneumatique.dispo()} capsule(s) à décoder` : 'rien en attente', 'pneumatique');
    add('🕶️', 'Sous-sol secret', true, H.secret?.ouvert() ? 'ouvert' : 'verrouillé', 'secret');
    add('🔐', 'Bunker', true, H.bunker?.ouvert() ? 'ouvert' : 'porte blindée fermée', 'bunker');
    return L;
  }

  let raf = 0;
  H.view('coeur', {
    title: 'Le cœur informatique', icon: 'coeur', sub: 'Le serveur central du hangar', zone: 'Zone restreinte',
    render(v) {
      cancelAnimationFrame(raf);
      const draw = msg => {
        const s = load(), { B, nuit, panne, alerte } = besoins(), tot = Object.values(s.alloc).reduce((a, x) => a + x, 0);
        const ok = id => s.alloc[id] >= B[id][0] && s.alloc[id] <= B[id][1], nOk = SYS.filter(([id]) => ok(id)).length, stable = nOk === SYS.length && tot === 100;
        const E = etats(), alertes = E.filter(e => !e[2]).length;
        const temp = Math.round(38 + (SYS.length - nOk) * 9 + Math.abs(100 - tot) * .6);
        v.innerHTML = `<div class="room-head"><div><div class="stencil" style="color:#56ccf2">🚧 Zone restreinte</div><h1>Le cœur informatique</h1><p>Au centre du hangar, derrière trois sas, un cylindre de verre et de lumière : le serveur central. Il supervise toutes les installations et distribue la puissance. À toi de garder le cœur stable : chaque heure, les besoins des systèmes changent.</p></div>${H.banner('coeur', '#56ccf2')}</div>
          <div class="grid2"><div class="card co-scene ${stable ? 'stable' : 'instable'}"><svg viewBox="0 0 400 300" class="co-svg" aria-hidden="true">
            <defs><radialGradient id="co-g"><stop offset="0" stop-color="${stable ? '#bff3ff' : '#ffd6c2'}"/><stop offset=".5" stop-color="${stable ? '#3fb8e6' : '#eb7a57'}" stop-opacity=".7"/><stop offset="1" stop-color="#0a1426" stop-opacity="0"/></radialGradient></defs>
            <rect width="400" height="300" fill="#071021"/>${Array.from({ length: 8 }, (_, i) => `<rect x="${i < 4 ? 10 + i * 22 : 300 + (i - 4) * 22}" y="40" width="18" height="200" fill="#0e1d36" stroke="#1f3a63"/>${Array.from({ length: 10 }, (_, k) => `<rect class="co-led" style="animation-delay:-${(i * 7 + k * 3) % 20 / 10}s" x="${(i < 4 ? 14 + i * 22 : 304 + (i - 4) * 22)}" y="${50 + k * 18}" width="3" height="3" fill="${(i + k) % 5 ? '#56ccf2' : '#f2c230'}"/>`).join('')}`).join('')}
            <ellipse cx="200" cy="250" rx="110" ry="22" fill="#102544" stroke="#2c5a91"/><ellipse cx="200" cy="244" rx="80" ry="14" fill="#163866"/>
            <rect x="160" y="40" width="80" height="204" rx="10" fill="url(#co-g)" opacity=".55"/><rect x="190" y="30" width="20" height="214" fill="${stable ? '#d6f7ff' : '#ffb59a'}" class="co-faisceau"/>
            <circle class="co-noyau" cx="200" cy="130" r="${stable ? 34 : 40}" fill="url(#co-g)"/><circle cx="200" cy="130" r="54" fill="none" stroke="${stable ? '#56ccf2' : '#eb7a57'}" stroke-dasharray="4 8" class="co-anneau"/><circle cx="200" cy="130" r="70" fill="none" stroke="${stable ? '#56ccf2' : '#eb7a57'}" stroke-opacity=".5" stroke-dasharray="20 14" class="co-anneau r2"/>
            <text x="200" y="290" text-anchor="middle" font-family="ui-monospace,monospace" font-size="12" fill="${stable ? '#6fcf7f' : '#eb7a57'}">${stable ? 'NOYAU STABLE' : 'NOYAU INSTABLE'} · ${temp} °C</text></svg></div>
          <div class="card"><h3>📡 État des installations</h3><p class="hint">${alertes ? `⚠️ ${alertes} installation(s) demandent ton attention.` : '✅ Toutes les installations sont nominales.'}</p><div class="co-etats">${E.map(([ic, n, ok, t, l]) => `<a class="co-e ${ok ? '' : 'alerte'}" href="#${l}"><span>${ic}</span><b>${n}</b><small>${H.esc(t)}</small><i>${ok ? '●' : '▲'}</i></a>`).join('')}</div></div></div>
          <div class="card"><h3>⚙️ Répartition de la puissance (${tot}/100 unités)</h3><p class="hint">Chaque système doit recevoir une puissance comprise dans sa plage, et le total doit faire exactement 100. Contexte de cette heure : ${nuit ? '🌙 nuit (labos et éclairage au ralenti)' : '☀️ journée'}${panne ? ' · ⚡ panne au sous-sol : le data center tourne sur onduleurs et réclame plus' : ''}${alerte ? ' · 🚨 intrusion : la sécurité a besoin de renfort' : ''}.</p>
            ${SYS.map(([id, n]) => `<div class="co-sys ${ok(id) ? 'ok' : ''}"><span>${n}</span><input type="range" min="0" max="60" value="${s.alloc[id]}" data-sys="${id}" aria-label="Puissance ${n}"><b>${s.alloc[id]}</b><small>besoin ${B[id][0]}–${B[id][1]}</small><div class="co-jauge"><i class="plage" style="left:${B[id][0] / 60 * 100}%;width:${(B[id][1] - B[id][0]) / 60 * 100}%"></i><i class="curseur" style="left:${s.alloc[id] / 60 * 100}%"></i></div></div>`).join('')}
            <div class="row" style="gap:8px;margin-top:10px;align-items:center"><button class="btn primary" id="co-val">🔒 Verrouiller la répartition</button><span class="hint" style="margin:0">${nOk}/5 systèmes dans leur plage · total ${tot}${tot !== 100 ? ` (${tot > 100 ? 'surcharge' : 'il reste ' + (100 - tot)})` : ''}</span></div>
            ${msg ? `<div class="rp-bulle rpb-${msg[0]}">${msg[1]}</div>` : ''}</div>`;
        H.$$('[data-sys]', v).forEach(r => {
          r.oninput = () => { const ligne = r.closest('.co-sys'), x = +r.value, [mn, mx] = B[r.dataset.sys]; ligne.querySelector('b').textContent = x; ligne.querySelector('.curseur').style.left = x / 60 * 100 + '%'; ligne.classList.toggle('ok', x >= mn && x <= mx); };
          r.onchange = () => { const s2 = load(); s2.alloc[r.dataset.sys] = +r.value; save(s2); const y = scrollY; draw(); scrollTo(0, y); H.$(`[data-sys="${r.dataset.sys}"]`, v)?.focus(); };
        });
        H.$('#co-val', v).onclick = () => {
          if (!stable) return draw(['faute', tot !== 100 ? `Le total doit faire exactement 100 unités (actuellement ${tot}).` : `${5 - nOk} système(s) hors de leur plage.`]);
          const s2 = load(), h = heure(); let txt = '✔ Noyau stabilisé pour cette heure.';
          if (!s2.stable[h]) { s2.stable[h] = 1; const j = new Date().toDateString(), dejaJour = Object.keys(s2.stable).filter(k => k.startsWith(j)).length; if (dejaJour <= 3) { s2.gains += 10; txt += ' +10 €'; } else txt += ' (prime maximale du jour atteinte)'; }
          save(s2); H.journal?.log('coeur', 'Cœur informatique : noyau stabilisé'); H.journal?.earn('coeur-stable'); if (Object.keys(s2.stable).length >= 5) H.journal?.earn('ingenieur-coeur');
          H.ambiance?.sound?.chime?.(); draw(['ok', txt + ' Reviens à l\'heure suivante : les besoins auront changé.']);
        };
      };
      draw();
    },
  });
  H.coeur = { gains: () => load().gains, etats };
})();
