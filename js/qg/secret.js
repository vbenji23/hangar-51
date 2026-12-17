// Le sous-sol secret (niveau -2) : une zone cachée qui s'ouvre après deux missions terminées,
// ou avec le passe-partout fabriqué à l'atelier. Elle contient quatre défis avancés.
(() => {
  const KEY = 'h51-secret';
  const load = () => { try { return { ok: {}, gains: 0, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { ok: {}, gains: 0 }; } };
  const save = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };
  const norm = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim();
  const hash = async t => H.hex(new Uint8Array(await crypto.subtle.digest('SHA-256', H.toBytes(norm(t))))).slice(0, 24);

  function missionsFinies() {
    let st = {}; try { st = JSON.parse(localStorage.getItem('h51-missions') || '{}'); } catch {}
    return (H.views?.missions?.MISSIONS || []).filter(m => m.steps.every((_, i) => st[m.id + i])).length;
  }
  const ouvert = () => missionsFinies() >= 2 || !!H.fabrication?.a('passe');

  // journal d'authentification fictif pour le défi 3
  function journalAuth() {
    const L = [], pad = n => String(n).padStart(2, '0');
    const ligne = (h, m, s, t) => L.push(`Dec 16 ${pad(h)}:${pad(m)}:${pad(s)} srv-backup sshd[${2000 + L.length * 7}]: ${t}`);
    ligne(1, 58, 2, 'Accepted publickey for gardien from 10.0.0.12 port 51022 ssh2');
    ligne(2, 4, 40, 'Disconnected from user gardien 10.0.0.12 port 51022');
    const users = ['admin', 'root', 'test', 'oracle', 'admin', 'svc_backup', 'root', 'svc_backup', 'ubuntu', 'svc_backup'];
    let m = 11, s = 3;
    for (let i = 0; i < 24; i++) { const u = users[i % users.length]; ligne(3, m, s, `Failed password for ${u === 'oracle' || u === 'test' ? 'invalid user ' : ''}${u} from 198.51.100.23 port ${40000 + i * 13} ssh2`); s += 1 + (i % 3); if (s >= 60) { s -= 60; m++; } }
    ligne(3, 12, 44, 'Accepted password for svc_backup from 198.51.100.23 port 40377 ssh2');
    ligne(3, 12, 45, 'pam_unix(sshd:session): session opened for user svc_backup(uid=1003) by (uid=0)');
    ligne(3, 13, 2, 'Failed password for root from 203.0.113.9 port 55210 ssh2');
    ligne(7, 30, 12, 'Accepted publickey for alice from 10.0.0.31 port 50110 ssh2');
    return L.join('\n');
  }

  // [id, titre, difficulté, énoncé (HTML), donnée à analyser, empreinte de la réponse, indice]
  const DEFIS = [
    ['poupee', '🪆 La poupée russe', '★★☆', 'Ce message a été enveloppé dans <b>trois couches</b> successives. Retire-les une par une, dans le bon ordre, pour lire la phrase d\'origine.', 'mZnb652dgcWZiFHIyFGIl5Gdh5WdgIXe', '29b49f9f5f971ee04cfb7d2a', 'Commence par regarder la fin du message : les « = » du Base64 sont normalement à la fin… ici, tout est à l\'envers. Ensuite Base64, puis un vieux chiffre très connu (décalage de 13).'],
    ['xor', '⊕ Le XOR à un octet', '★★★', 'Ce drapeau (format <code>H51{…}</code>) a été « chiffré » avec un XOR utilisant une seule clé d\'un octet, soit 256 possibilités. Utilise le testeur de clés ci-dessous pour retrouver le drapeau.', '621f1b515245587544754f595e755a4b59755f44754942434c4c584f474f445e57', 'c18943e62e83c361e6c7740b', 'Le drapeau commence par « H ». Le premier octet chiffré est 0x62. Que vaut 0x62 XOR la clé pour donner « H » (0x48) ?'],
    ['logs', '📜 La nuit du serveur de sauvegarde', '★★☆', 'Voici le journal SSH du serveur <code>srv-backup</code> cette nuit. Une attaque par force brute a réussi. <b>Quel compte a été compromis ?</b>', null, 'bbd6bfb2f752164deab98719', 'Cherche la ligne « Accepted » qui vient de la même adresse IP que la rafale de « Failed password ».'],
    ['pin', '🔢 Le PIN du coffre', '★★★', 'L\'empreinte MD5 du code PIN à 4 chiffres du coffre a fuité. MD5 est rapide et un PIN n\'a que 10 000 possibilités : retrouve-le.', '88cf91a1aef212f3c2cd12406983427d', 'e25f201f9014599e00073db5', 'Ouvre la console du navigateur (F12) et colle : for(let i=0;i<10000;i++){const p=String(i).padStart(4,"0");if(H.md5(H.toBytes(p))==="88cf91a1aef212f3c2cd12406983427d")console.log(p)}'],
  ];

  H.view('secret', {
    title: 'Sous-sol secret', icon: 'secret', sub: 'Niveau -2 · défis avancés', zone: 'Sous-sol',
    render(v) {
      if (!ouvert()) {
        const mf = missionsFinies(), fr = H.reco?.load().frag || 0;
        v.innerHTML = `<div class="sc-porte"><div class="sc-cadenas">🔒</div><div class="stencil" style="color:#eb5757">Niveau -2 · accès interdit</div><h1>Une porte blindée</h1><p>Derrière la chaufferie, une porte sans poignée. Une plaque indique seulement « -2 ». Pour l'ouvrir, il faut <b>l'une</b> de ces deux clés :</p>
          <div class="grid2"><div class="card"><h3>🗺️ Les missions</h3><p>Termine <b>2 missions</b> au Quartier général.</p><div class="meter"><i style="width:${Math.min(100, mf * 50)}%;background:var(--accent)"></i></div><p class="hint">${mf}/2 missions terminées · <a href="#missions">Voir les missions</a></p></div>
          <div class="card"><h3>🗝️ Le passe-partout</h3><p>Fabrique-le à l'atelier avec <b>3 fragments du plan</b> (rapportés par le drone de reconnaissance), 2 aimants et 1 puce.</p><div class="meter"><i style="width:${fr / 3 * 100}%;background:#56ccf2"></i></div><p class="hint">${fr}/3 fragments · <a href="#reconnaissance">Envoyer le drone</a> · <a href="#fabrication">Atelier</a></p></div></div></div>`;
        return;
      }
      H.journal?.earn('cave-secrete');
      const s = load(), faits = DEFIS.filter(d => s.ok[d[0]]).length;
      v.innerHTML = `<div class="room-head sc-tete"><div><div class="stencil" style="color:#eb5757">▼▼ Sous-sol secret · niveau -2</div><h1>La salle sans nom</h1><p>Néons rouges, une table en acier et quatre dossiers marqués « confidentiel ». Les défis d'ici sont plus durs : peu d'aide, à toi d'utiliser les outils du hangar (le labo de chimie et la salle crypto seront utiles). 50 € par défi réussi.</p></div>${H.banner('secret', '#eb5757')}</div>
        <div class="stats"><div class="stat"><b>${faits}/${DEFIS.length}</b><span>défis résolus</span></div><div class="stat"><b>${s.gains} €</b><span>gagnés ici</span></div></div>
        <div class="sc-defis">${DEFIS.map(([id, t, diff, txt, data, , ind]) => `<div class="card sc-defi ${s.ok[id] ? 'ok' : ''}" data-d="${id}"><div class="row" style="justify-content:space-between"><h3 style="margin:0">${t}</h3><span class="tag">${s.ok[id] ? '✔ Résolu' : diff}</span></div><p>${txt}</p>
          ${id === 'logs' ? `<pre class="sc-data sc-log">${H.esc(journalAuth())}</pre>` : `<pre class="sc-data">${H.esc(data)}</pre>`}
          ${id === 'xor' ? `<div class="sc-xor row"><label>Clé (0 à 255) <input type="number" min="0" max="255" value="0" class="sc-cle"></label><code class="sc-sortie"></code></div>` : ''}
          ${s.ok[id] ? `<p class="mono" style="color:var(--ok)">✔ ${H.esc(s.ok[id])}</p>` : `<div class="row" style="margin-top:8px"><input class="sc-rep" placeholder="Ta réponse" style="flex:1;min-width:160px"><button class="btn primary sc-ok">Valider</button><button class="btn sc-ind">Indice</button></div><p class="sc-fb hint"></p>`}</div>`).join('')}</div>`;
      H.$$('.sc-defi', v).forEach(c => {
        const d = DEFIS.find(x => x[0] === c.dataset.d), inp = H.$('.sc-rep', c), fb = H.$('.sc-fb', c);
        const cle = H.$('.sc-cle', c);
        if (cle) { const maj = () => { const k = Math.max(0, Math.min(255, +cle.value || 0)), b = d[4].match(/../g).map(x => parseInt(x, 16) ^ k); H.$('.sc-sortie', c).textContent = b.map(x => x >= 32 && x < 127 ? String.fromCharCode(x) : '·').join(''); }; cle.oninput = maj; maj(); }
        if (!inp) return;
        const valider = async () => {
          if (await hash(inp.value) === d[5]) {
            const s2 = load(); if (!s2.ok[d[0]]) { s2.ok[d[0]] = inp.value.trim(); s2.gains += 50; save(s2); }
            H.journal?.log('secret', `Sous-sol secret : défi « ${d[1].slice(2).trim()} » résolu`);
            if (DEFIS.every(x => s2.ok[x[0]])) H.journal?.earn('expert-secret');
            H.ambiance?.sound?.chime?.(); H.rerender();
          } else { fb.textContent = inp.value.trim() ? '✘ Non. Vérifie chaque étape.' : 'Écris une réponse.'; fb.style.color = 'var(--warn)'; }
        };
        H.$('.sc-ok', c).onclick = valider; inp.onkeydown = e => e.key === 'Enter' && valider();
        H.$('.sc-ind', c).onclick = () => { fb.textContent = '💡 ' + d[6]; fb.style.color = ''; };
      });
    },
  });
  H.secret = { ouvert, gains: () => load().gains, missionsFinies };
})();
