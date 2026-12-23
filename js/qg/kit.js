// Petits outils partagés par les salles récentes (labos, jeux, exploration).
(() => {
  const lire = (k, d) => { try { const x = JSON.parse(localStorage.getItem(k) || 'null'); return x == null ? structuredClone(d) : (typeof x !== 'object' || Array.isArray(x) || d === null || typeof d !== 'object' || Array.isArray(d)) ? x : { ...structuredClone(d), ...x }; } catch { return structuredClone(d); } };
  const ecrire = (k, s) => { try { localStorage.setItem(k, JSON.stringify(s)); } catch {} };
  const hash = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const rng = seed => { let a = hash(seed) || 1; return () => { a ^= a << 13; a ^= a >>> 17; a ^= a << 5; return ((a >>> 0) % 1e6) / 1e6; }; };
  const jour = (d = Date.now()) => new Date(d).toISOString().slice(0, 10);
  const bulle = m => m ? `<div class="rp-bulle rpb-${m[0]}">${m[1]}</div>` : '';
  const tete = (zone, ic, col) => (id, t, p) => `<div class="room-head"><div><div class="stencil" style="color:${col}">${ic} ${zone}</div><h1>${t}</h1><p>${p}</p></div>${H.banner(id, col)}</div>`;
  const caisse = KG => ({ gagner: (cle, n) => { const g = lire(KG, {}); if (g[cle]) return false; g[cle] = n; ecrire(KG, g); H.toast?.(`💶 +${n} € à la boutique`); return true; }, total: () => Object.values(lire(KG, {})).reduce((a, x) => a + x, 0) });
  const ordre = (v, K, ETAPES, fini) => {
    const s = lire(K, { fait: [] }), reste = ETAPES.map((_, i) => i).filter(i => !s.fait.includes(i)).sort((a, b) => hash(K + a) - hash(K + b));
    return { html: `<ol class="sc-ordre">${s.fait.map(i => `<li>✔ ${ETAPES[i]}</li>`).join('')}</ol>${reste.length ? `<div class="ins-ch">${reste.map(i => `<button class="btn" data-or="${i}">${ETAPES[i]}</button>`).join('')}</div>` : ''}<button class="btn" data-or-rz>↺ Recommencer</button>`,
      lier: redraw => { H.$$('[data-or]', v).forEach(b => b.onclick = () => { const s2 = lire(K, { fait: [] }), i = +b.dataset.or; if (i !== s2.fait.length) return redraw(['faute', '✘ Pas dans cet ordre : qu\'est-ce qui doit venir avant ?']); s2.fait.push(i); ecrire(K, s2); if (s2.fait.length === ETAPES.length) { fini(); return redraw(['ok', '✔ Bon ordre, bravo.']); } redraw(); }); const rz = H.$('[data-or-rz]', v); if (rz) rz.onclick = () => { ecrire(K, { fait: [] }); redraw(); }; } };
  };
  const decisions = (v, K, CAS, CHOIX, fini) => {
    const s = lire(K, { rep: {} }), n = CAS.filter(c => s.rep[c[0]] != null).length, bons = CAS.filter(c => s.rep[c[0]] === c[2]).length;
    const html = `<div class="ss-cas">${CAS.map(([id, txt, bon, expl]) => { const r = s.rep[id]; return `<div class="card ss-c ${r == null ? '' : r === bon ? 'bon' : 'faux'}"><p>${txt}</p>${r == null ? `<div class="row" style="gap:5px;flex-wrap:wrap">${CHOIX.map(([k, l]) => `<button class="btn" data-dc="${id}|${k}">${l}</button>`).join('')}</div>` : `<p><b>${r === bon ? '✔' : '✘'} ${CHOIX.find(x => x[0] === bon)[1]}</b><br><small class="hint">${expl}</small></p>`}</div>`; }).join('')}</div><p>${n} / ${CAS.length} traités · ${bons} juste(s) <button class="btn" data-dc-rz>↺ Recommencer</button></p>`;
    return { html, lier: redraw => { H.$$('[data-dc]', v).forEach(b => b.onclick = () => { const [id, k] = b.dataset.dc.split('|'), s2 = lire(K, { rep: {} }); s2.rep[id] = k; ecrire(K, s2); if (CAS.every(c => s2.rep[c[0]] != null)) { const tous = CAS.every(c => s2.rep[c[0]] === c[2]); if (tous) fini(); return redraw(tous ? ['ok', '✔ Tout est juste.'] : ['faute', 'Terminé, avec des erreurs : lis les explications puis recommence.']); } redraw(); }); H.$('[data-dc-rz]', v).onclick = () => { ecrire(K, { rep: {} }); redraw(); }; } };
  };
  H.kit = { lire, ecrire, hash, rng, jour, bulle, tete, caisse, ordre, decisions, esc: s => H.esc(String(s ?? '')) };
})();
