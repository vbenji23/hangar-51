// Le terminal central : une console qui pilote les fonctionnalités du hangar
// (navigation, annonces, météo, lumière, radio, ascenseur, état des systèmes…).
(() => {
  const KEY = 'h51-terminal';
  const hist = () => { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; } };
  let lignes = null, pos = -1;
  const nom = id => H.rooms?.[id]?.name || H.views?.[id]?.title || id;
  const tous = () => [...Object.keys(H.rooms || {}), ...Object.keys(H.views || {})];
  const trouver = q => { q = q.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); const n = x => x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); return tous().find(id => id === q) || tous().find(id => n(nom(id)).includes(q)); };

  const CMD = {
    help: ['Affiche cette aide', () => Object.entries(CMD).map(([k, [d, , u]]) => `  ${(u || k).padEnd(26)} ${d}`).join('\n')],
    status: ['État général du hangar', () => {
      const L = []; const p = H.soussol?.active();
      L.push(`Quai ............ ${H.quai?.waiting() ? H.quai.waiting() + ' colis en attente' : 'à jour'}`);
      L.push(`Sous-sol ........ ${p ? 'PANNE : ' + (H.soussol.PANNES?.[p.lieu] || p.lieu) : 'OK'}`);
      L.push(`Sécurité ........ ${H.securite?.alerte?.() ? 'INTRUSION EN COURS' : 'calme'}`);
      L.push(`Électricité ..... ${H.electricite?.disjonctes().length ? 'disjoncté : ' + H.electricite.disjonctes().join(', ') : 'tous circuits OK'}`);
      L.push(`Maintenance ..... ${H.maintenance?.pannes().length ? H.maintenance.pannes().map(m => m[2]).join(', ') + ' en panne' : 'aucune panne'}`);
      L.push(`Météo ........... ${H.exterior?.meteo?.()} (mode ${H.meteoStation?.mode?.() || 'réel'})`);
      L.push(`Porte-monnaie ... ${H.boutique?.solde?.() ?? '?'} €`);
      L.push(`Grade ........... ${H.equipe?.grade?.().nom || '?'}`);
      return L.join('\n');
    }],
    ls: ['Liste les lieux du hangar', () => tous().map(id => `  ${id.padEnd(16)} ${nom(id)}`).join('\n')],
    goto: ['Aller dans un lieu', a => { if (!a) return 'Usage : goto <lieu>   (ex. goto crypto, goto bunker)'; if (/^(hall|accueil)$/.test(a)) { location.hash = ''; return 'Direction le hall…'; } const id = trouver(a); if (!id) return `Lieu introuvable : ${a}. Tape ls.`; setTimeout(() => location.hash = id, 400); return `Direction : ${nom(id)}…`; }, 'goto <lieu>'],
    annonce: ['Diffuse une annonce par l\'interphone', a => { if (!a) return 'Usage : annonce <texte>'; H.interphone?.annoncer(a); return 'Annonce diffusée dans toutes les installations.'; }, 'annonce <texte>'],
    meteo: ['Change la météo', a => { const T = H.meteoStation?.TYPES || {}; if (!a) return `Usage : meteo reel | auto | ${Object.keys(T).join(' | ')}`; if (a === 'reel' || a === 'auto') { H.meteoStation.set(a); return `Station météo en mode ${a}.`; } if (!T[a]) return 'Temps inconnu.'; H.meteoStation.set('manuel', a); return `Météo forcée : ${T[a][1]}.`; }, 'meteo <type>'],
    lumiere: ['Jour, nuit ou automatique', a => { if (!['jour', 'nuit', 'auto'].includes(a)) return 'Usage : lumiere jour | nuit | auto'; H.theme?.set(a); return 'Ambiance lumineuse : ' + a; }, 'lumiere jour|nuit|auto'],
    radio: ['Allume ou éteint Hangar FM', a => { if (a === 'off') { H.radio?.arreter(); return 'Radio éteinte.'; } if (!H.radio) return 'Radio indisponible.'; H.radio.jouer(a && H.radio.STATIONS?.[a] ? a : undefined); return 'Hangar FM en marche. (radio off pour couper)'; }, 'radio on|off'],
    ascenseur: ['Ouvre l\'ascenseur', () => { setTimeout(() => location.hash = 'ascenseur', 300); return 'Appel de l\'ascenseur…'; }],
    cameras: ['Ouvre le mur de caméras', () => { setTimeout(() => location.hash = 'cameras', 300); return H.maintenance?.enPanne('cameras') ? 'Attention : les caméras sont en panne.' : 'Connexion aux caméras…'; }],
    badge: ['Affiche tes autorisations', () => (H.acces?.liste() || []).map(([, n, , ok, c]) => `  ${ok ? '[OK]' : '[--]'} ${n}${ok ? '' : '  (il faut : ' + c + ')'}`).join('\n')],
    pannes: ['Machines en panne et usure', () => (H.maintenance?.MACHINES || []).map(m => `  ${m[2].padEnd(30)} ${String(H.maintenance.usure(m[0])).padStart(3)} %${H.maintenance.enPanne(m[0]) ? '  <-- EN PANNE' : ''}`).join('\n')],
    courant: ['État du tableau électrique', () => { const d = H.electricite?.disjonctes() || []; return d.length ? 'Disjoncté : ' + d.join(', ') + '\nTape goto electricite pour réarmer.' : 'Tous les circuits sont sous tension.'; }],
    drone: ['État du drone de reconnaissance', () => H.reco ? (H.reco.enVol() ? 'Drone en vol.' : `${Math.max(0, H.reco.sortiesRestantes())} sortie(s) disponible(s) aujourd'hui.`) : 'Drone indisponible.'],
    quetes: ['Quêtes de la semaine', () => (H.equipe?.quetes() || []).map(q => `  ${q.ok ? '[x]' : '[ ]'} ${q.titre} (${q.v}/${q.n})`).join('\n')],
    whoami: ['Qui suis-je ?', () => { let p = ''; try { p = localStorage.getItem('h51-pseudo') || ''; } catch {} return `${p || 'agent anonyme'} · ${H.equipe?.grade?.().nom || 'Stagiaire'}`; }],
    date: ['Date et heure', () => new Date().toLocaleString('fr-FR')],
    history: ['Dernières commandes', () => hist().slice(-15).map((c, i) => `  ${i + 1}  ${c}`).join('\n') || '(vide)'],
    clear: ['Efface l\'écran', () => { lignes = []; return null; }],
  };
  function exec(txt) {
    const [c, ...r] = txt.trim().split(/\s+/), a = r.join(' ');
    lignes.push('h51@central:~$ ' + txt);
    if (!c) return;
    try { const h = hist(); h.push(txt); localStorage.setItem(KEY, JSON.stringify(h.slice(-50))); } catch {}
    const f = CMD[c.toLowerCase()];
    if (!f) { lignes.push(`${c} : commande introuvable. Tape help.`); return; }
    const out = f[1](c.toLowerCase() === 'annonce' ? a : a.toLowerCase()); if (out != null) lignes.push(out);
    H.journal?.earn('console'); if (Object.keys(CMD).every(k => hist().some(x => x.split(/\s+/)[0] === k))) H.journal?.earn('sysadmin');
    if (lignes.length > 200) lignes = lignes.slice(-200);
  }

  H.view('terminal', {
    title: 'Terminal central', icon: 'terminal', sub: 'La console qui pilote le hangar', zone: 'Zone restreinte',
    render(v) {
      if (!lignes) lignes = ['HANGAR 51 · TERMINAL CENTRAL v4.2', `Connexion établie ${new Date().toLocaleString('fr-FR')}`, 'Tape help pour la liste des commandes, status pour l\'état du hangar.', ''];
      const draw = () => {
        v.innerHTML = `<div class="room-head"><div><div class="stencil" style="color:#6fcf7f">🚧 Zone restreinte</div><h1>Le terminal central</h1><p>La console d'administration du hangar : d'ici, on peut tout piloter au clavier. Flèches ↑ ↓ pour l'historique, Tab pour compléter une commande.</p></div>${H.banner('terminal', '#6fcf7f')}</div>
          <div class="tc-ecran" id="tc"><pre>${H.esc(lignes.join('\n'))}</pre><div class="ab-ligne"><span>h51@central:~$</span><input id="tc-in" autocomplete="off" spellcheck="false" aria-label="Commande"></div></div>
          <div class="tc-raccourcis">${['status', 'help', 'badge', 'pannes', 'courant', 'meteo auto', 'lumiere nuit', 'goto commandement'].map(c => `<button class="btn" data-c="${c}">${c}</button>`).join('')}</div>`;
        const t = H.$('#tc', v), inp = H.$('#tc-in', v); t.scrollTop = t.scrollHeight; inp.focus({ preventScroll: true });
        t.onclick = () => inp.focus();
        inp.onkeydown = e => {
          const h = hist();
          if (e.key === 'Enter') { exec(inp.value); pos = -1; draw(); }
          else if (e.key === 'ArrowUp') { e.preventDefault(); pos = pos < 0 ? h.length - 1 : Math.max(0, pos - 1); inp.value = h[pos] || ''; }
          else if (e.key === 'ArrowDown') { e.preventDefault(); pos = pos < 0 ? -1 : pos + 1; inp.value = pos >= 0 && pos < h.length ? h[pos] : ''; if (pos >= h.length) pos = -1; }
          else if (e.key === 'Tab') { e.preventDefault(); const m = Object.keys(CMD).filter(k => k.startsWith(inp.value.trim())); if (m.length === 1) inp.value = m[0] + ' '; else if (m.length) { lignes.push(m.join('  ')); draw(); H.$('#tc-in', v).value = inp.value; } }
        };
        H.$$('[data-c]', v).forEach(b => b.onclick = () => { exec(b.dataset.c); draw(); });
      };
      draw();
    },
  });
  H.terminal = { exec: t => { if (!lignes) lignes = []; exec(t); return lignes; } };
})();
// raccourci clavier : touche ² (ou `) pour ouvrir le terminal central
document.addEventListener('keydown', e => { if ((e.key === '²' || e.key === '`') && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName) && !e.ctrlKey && !e.metaKey) { e.preventDefault(); location.hash = 'terminal'; } });
