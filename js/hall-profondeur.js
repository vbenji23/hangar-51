// Grand hall en profondeur : la photo du hall est rejouée en WebGL avec une carte de profondeur
// (effet « photo 3D ») — parallaxe qui suit la souris, brume qui dérive, rayons de lumière, globe qui pulse.
(() => {
  const VS = `attribute vec2 p; varying vec2 uv; void main(){ uv = p * .5 + .5; uv.y = 1. - uv.y; gl_Position = vec4(p, 0., 1.); }`;
  const FS = `precision highp float;
  uniform sampler2D img, dep; uniform vec2 off; uniform float t, nuit, zoom; uniform vec4 amb; varying vec2 uv;
  float h1(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float bruit(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
  float fbm(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 5; i++){ s += a * bruit(p); p *= 2.03; a *= .5; } return s; }
  void main(){
    vec2 p = .5 + (uv - .5) / zoom, q = p; float h = .4;
    for (int i = 0; i < 10; i++){ h = texture2D(dep, q).r; q = p - off * (h - .42); }
    // le globe tourne lentement sur lui-même
    vec2 G = vec2(.5, .44), R = vec2(.079, .14); vec2 v = (q - G) / R; float lv = length(v);
    if (lv < 1.){ float z = sqrt(1. - lv * lv), an = .55 * sin(t * .21); float xr = v.x * cos(an) - z * sin(an), zr = v.x * sin(an) + z * cos(an);
      vec2 qg = G + vec2(zr > 0. ? xr : v.x, v.y) * R; q = mix(qg, q, smoothstep(.9, 1., lv)); }
    vec3 c = texture2D(img, q).rgb;
    // écrans qui scintillent, voyants qui clignotent
    float ecr = smoothstep(.5, .8, c.b) * smoothstep(.02, .18, c.b - c.r);
    c *= 1. + ecr * .16 * (h1(floor(q * vec2(70., 40.)) + floor(t * 2.5)) - .5) * 2.;
    float vif = smoothstep(.78, .97, max(c.r, max(c.g, c.b)));
    c *= 1. + vif * .22 * sin(t * 5. + h1(floor(q * 420.)) * 60.);
    float loin = 1. - h;
    float n = fbm(q * vec2(4., 2.6) + vec2(t * .018, -t * .006)), n2 = fbm(q * vec2(9., 5.) - vec2(t * .03, 0.));
    c += vec3(.16, .42, .85) * loin * loin * (.10 + .16 * n) * (.8 + .4 * n2);
    vec2 d = q - vec2(.5, .07); float a = atan(d.x, d.y);
    float r = pow(max(0., sin(a * 22. + t * .25 + sin(a * 7. - t * .4)) * .5 + .5), 10.) * smoothstep(.95, .15, length(d * vec2(1., .7)));
    c += vec3(.35, .65, 1.) * r * .07 * (.6 + loin);
    float g = exp(-pow(length((q - vec2(.5, .44)) * vec2(1., .56)) * 8.5, 2.));
    c += vec3(.18, .5, 1.) * g * (.10 + .07 * sin(t * 1.9));
    float fai = exp(-pow((q.x - .5) * 70., 2.)) * smoothstep(.4, .15, q.y) * smoothstep(.12, .2, q.y);
    c += vec3(.4, .8, 1.) * fai * (.18 + .1 * sin(t * 13.) * sin(t * 5.7));
    c = mix(c, c * amb.rgb, amb.a); c *= 1. - .34 * nuit * (1. - vif); c += vec3(1., .8, .5) * vif * .28 * nuit;
    c += (h1(uv * 900. + t) - .5) * .018;
    gl_FragColor = vec4(c, 1.);
  }`;
  const charger = src => new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = src; });

  H.hallProfondeur = async (scene) => {
    if (!scene || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const cv = document.createElement('canvas'), gl = cv.getContext('webgl', { antialias: false, premultipliedAlpha: false });
    if (!gl) return;
    const img0 = scene.querySelector('img');
    let image, prof;
    try { [image, prof] = await Promise.all([charger(img0.currentSrc || img0.src), charger('img/hall-51-profondeur.png')]); } catch { return; }
    if (!scene.isConnected) return;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    const pr = gl.createProgram();
    try { gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); } catch (e) { console.warn('hall 3D', e); return; }
    gl.useProgram(pr);
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const lp = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0);
    const texture = (el, unit) => { const tx = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tx); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, el); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return tx; };
    texture(image, 0); texture(prof, 1);
    gl.uniform1i(gl.getUniformLocation(pr, 'img'), 0); gl.uniform1i(gl.getUniformLocation(pr, 'dep'), 1);
    const U = n => gl.getUniformLocation(pr, n), uOff = U('off'), uT = U('t'), uZ = U('zoom'), uAmb = U('amb'), uNuit = U('nuit'); let amb = { rgb: [1, 1, 1], a: 0, nuit: 0, act: 1 }, ambT = -9;
    // profondeur aux points cliquables, pour qu'ils suivent le décor
    const pc = document.createElement('canvas'); pc.width = prof.width; pc.height = prof.height; const px = pc.getContext('2d', { willReadFrequently: true }); px.drawImage(prof, 0, 0);
    const zones = [...scene.querySelectorAll('.hp-zone')].map(z => { const x = parseFloat(z.style.left) / 100, y = parseFloat(z.style.top) / 100; return [z, x, y, px.getImageData(Math.min(pc.width - 1, x * pc.width) | 0, Math.min(pc.height - 1, y * pc.height) | 0, 1, 1).data[0] / 255]; });
    cv.className = 'hp-gl'; cv.setAttribute('aria-hidden', 'true'); scene.insertBefore(cv, img0.nextSibling); scene.classList.add('hp-gl-on');
    let cible = [0, 0], cur = [0, 0], dernierMvt = 0, vu = true;
    const io = new IntersectionObserver(([e]) => { vu = e.isIntersecting; }); io.observe(scene);
    scene.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const r = scene.getBoundingClientRect(); cible = [((e.clientX - r.left) / r.width - .5) * 2, ((e.clientY - r.top) / r.height - .5) * 2]; dernierMvt = performance.now(); });
    scene.addEventListener('pointerleave', () => { cible = [0, 0]; });
    const taille = () => { const r = scene.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d); gl.viewport(0, 0, cv.width, cv.height); };
    const ro = new ResizeObserver(taille); ro.observe(scene); taille();
    // ---- les gens qui circulent dans le hall (silhouettes animées, à l'échelle de la perspective)
    const pc2 = document.createElement('canvas'); pc2.className = 'hp-gens'; pc2.setAttribute('aria-hidden', 'true'); cv.after(pc2); const g2 = pc2.getContext('2d');
    const prof01 = (x, y) => px.getImageData(Math.max(0, Math.min(pc.width - 1, x * pc.width | 0)), Math.max(0, Math.min(pc.height - 1, y * pc.height | 0)), 1, 1).data[0] / 255;
    const CHEMINS = [
      { a: [.47, .745], b: [.43, .975], h: [.022, .068], n: 3 }, { a: [.53, .745], b: [.575, .975], h: [.022, .068], n: 3 }, { a: [.5, .76], b: [.505, .95], h: [.024, .06], n: 1 },
      { a: [.36, .885], b: [.64, .885], h: [.05, .05], n: 2 }, { a: [.33, .556], b: [.67, .556], h: [.02, .02], n: 4 }, { a: [.41, .505], b: [.59, .505], h: [.017, .017], n: 3 },
      { a: [.09, .284], b: [.91, .284], h: [.016, .016], n: 5 }, { a: [.03, .466], b: [.3, .466], h: [.019, .019], n: 3, blouse: true }, { a: [.7, .47], b: [.97, .47], h: [.019, .019], n: 3 },
      { a: [.04, .662], b: [.3, .662], h: [.022, .022], n: 2 }, { a: [.69, .69], b: [.96, .69], h: [.022, .022], n: 3 },
      { a: [.06, .935], b: [.33, .935], h: [.042, .042], n: 2, blouse: true }, { a: [.66, .955], b: [.95, .955], h: [.048, .048], n: 2 }];
    let graine = 51; const alea = () => (graine = (graine * 16807) % 2147483647) / 2147483647;
    const TEINTES = ['#0b0f18', '#101622', '#141a26', '#1a2130', '#0e1320'];
    const gens = CHEMINS.flatMap(c => Array.from({ length: c.n }, () => ({ c, u: alea(), dir: alea() < .5 ? 1 : -1, v: .02 + alea() * .03, phase: alea() * 6.3, pause: 0, teinte: c.blouse && alea() < .7 ? '#c9d3dd' : TEINTES[Math.floor(alea() * TEINTES.length)], taille: .9 + alea() * .2, sac: alea() < .25, rang: alea() })));
    const silhouette = (x, y, H, ph, dir, teinte, marche, sac) => {
      const k = H / 100, pas = Math.sin(ph) * marche, bob = Math.abs(Math.cos(ph)) * 1.5 * marche * k;
      g2.save(); g2.translate(x, y - bob); g2.scale(dir * k, k);
      // ombre au sol et reflet sur le sol brillant
      g2.save(); g2.scale(1, .25); g2.fillStyle = 'rgba(0,0,0,.35)'; g2.beginPath(); g2.ellipse(0, bob / k * 4, 16, 9, 0, 0, 7); g2.fill(); g2.restore();
      g2.fillStyle = teinte; g2.strokeStyle = teinte; g2.lineCap = 'round';
      const jambe = (ang, ombre) => { g2.save(); g2.translate(0, -48); g2.rotate(ang); g2.globalAlpha = ombre ? .8 : 1; g2.lineWidth = 11; g2.beginPath(); g2.moveTo(0, 0); g2.lineTo(0, 24); g2.stroke(); g2.translate(0, 24); g2.rotate(Math.max(0, -ang) * 1.2); g2.lineWidth = 9; g2.beginPath(); g2.moveTo(0, 0); g2.lineTo(0, 23); g2.stroke(); g2.fillRect(-4, 21, 12, 5); g2.restore(); };
      jambe(-pas * .45, true); jambe(pas * .45, false);
      g2.beginPath(); g2.moveTo(-10, -48); g2.lineTo(10, -48); g2.lineTo(13, -80); g2.quadraticCurveTo(13, -87, 6, -88); g2.lineTo(-6, -88); g2.quadraticCurveTo(-13, -87, -13, -80); g2.closePath(); g2.fill();
      const bras = (ang) => { g2.save(); g2.translate(0, -84); g2.rotate(ang); g2.lineWidth = 7.5; g2.beginPath(); g2.moveTo(0, 0); g2.lineTo(0, 32); g2.stroke(); g2.restore(); };
      bras(pas * .5); bras(-pas * .5);
      if (sac) { g2.fillRect(-15, -80, 7, 20); }
      g2.fillRect(-3.5, -92, 7, 6); g2.beginPath(); g2.ellipse(0, -98, 8, 9.5, 0, 0, 7); g2.fill();
      // liseré de lumière bleue (personnages à contre-jour)
      g2.globalCompositeOperation = 'source-atop'; g2.fillStyle = 'rgba(120,190,255,.28)'; g2.fillRect(4, -104, 8, 104); g2.globalCompositeOperation = 'source-over';
      g2.restore();
    };
    const drone = { x: -.1, v: .035 };
    const dessinerGens = (t, dt, ox, oy, zoom, w, h) => {
      const dpr = pc2.width / w; g2.setTransform(dpr, 0, 0, dpr, 0, 0); g2.clearRect(0, 0, w, h);
      const ecran = (x, y) => { const d = prof01(x, y), k = (d - .42) * zoom; return [(.5 + (x - .5) * zoom + ox * k) * w, (.5 + (y - .5) * zoom + oy * k) * h]; };
      const liste = gens.filter(p => p.rang <= Math.max(.15, amb.act)).map(p => { if (p.pause > 0) p.pause -= dt; else { p.u += p.dir * p.v * dt / Math.max(.25, Math.hypot(p.c.b[0] - p.c.a[0], p.c.b[1] - p.c.a[1]) * 3); p.phase += dt * 7.5; if (p.u > 1 || p.u < 0) { p.u = Math.max(0, Math.min(1, p.u)); p.dir *= -1; p.pause = alea() < .5 ? 1 + alea() * 4 : 0; } else if (alea() < dt * .03) p.pause = 1.5 + alea() * 4; }
        const x = p.c.a[0] + (p.c.b[0] - p.c.a[0]) * p.u, y = p.c.a[1] + (p.c.b[1] - p.c.a[1]) * p.u, H2 = (p.c.h[0] + (p.c.h[1] - p.c.h[0]) * p.u) * p.taille; return [y, x, H2, p]; }).sort((a, b) => a[0] - b[0]);
      for (const [y, x, H2, p] of liste) { const [sx, sy] = ecran(x, y), dx = p.c.b[0] - p.c.a[0], dy = p.c.b[1] - p.c.a[1], lateral = Math.abs(dx) > Math.abs(dy); silhouette(sx, sy, H2 * h * zoom, p.phase, lateral ? (p.dir > 0 ? 1 : -1) : 1, p.teinte, p.pause > 0 ? 0 : (lateral ? 1 : .55), p.sac); }
      drone.x += drone.v * dt; if (drone.x > 1.1) drone.x = -.1; const [dxp, dyp] = ecran(drone.x, .19 + Math.sin(t * .8) * .01), s = w * .006;
      g2.fillStyle = '#0d121b'; g2.fillRect(dxp - s * 1.6, dyp - s * .25, s * 3.2, s * .5); g2.fillRect(dxp - s * .5, dyp - s * .5, s, s * .7);
      g2.fillStyle = Math.sin(t * 9) > 0 ? '#ff3b30' : '#22c55e'; g2.beginPath(); g2.arc(dxp, dyp + s * .4, Math.max(1.2, s * .22), 0, 7); g2.fill();
      g2.fillStyle = 'rgba(160,200,255,.35)'; [-1.6, 1.6].forEach(k => { g2.beginPath(); g2.ellipse(dxp + k * s, dyp - s * .35, s * .9, s * .12, 0, 0, 7); g2.fill(); });
    };
    const t0 = performance.now(), AMP = [.022, .014], ZOOM = 1.05; let tPrec = t0;
    const boucle = now => {
      if (!scene.isConnected) { ro.disconnect(); io.disconnect(); return; }
      requestAnimationFrame(boucle);
      if (!vu || document.hidden) return;
      const t = (now - t0) / 1000, libre = now - dernierMvt > 2500;
      const c = libre ? [Math.sin(t * .13) * .55, Math.sin(t * .09 + 1) * .35] : cible;
      cur[0] += (c[0] - cur[0]) * .05; cur[1] += (c[1] - cur[1]) * .05;
      const ox = cur[0] * AMP[0], oy = cur[1] * AMP[1];
      if (t - ambT > 1) { ambT = t; amb = H.cycle?.ambiance() || amb; }
      gl.uniform4f(uAmb, amb.rgb[0], amb.rgb[1], amb.rgb[2], amb.a); gl.uniform1f(uNuit, amb.nuit);
      gl.uniform2f(uOff, ox, oy); gl.uniform1f(uT, t); gl.uniform1f(uZ, ZOOM + .012 * Math.sin(t * .05));
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      const w = scene.clientWidth, h = scene.clientHeight;
      if (pc2.width !== cv.width) { pc2.width = cv.width; pc2.height = cv.height; }
      const dt = Math.min(.1, (now - tPrec) / 1000); tPrec = now; dessinerGens(t, dt, ox, oy, ZOOM + .012 * Math.sin(t * .05), w, h);
      for (const [z, x, y, d] of zones) { const k = (d - .42) * ZOOM; z.style.transform = `translate(${(ox * k * w).toFixed(1)}px,${(oy * k * h).toFixed(1)}px)`; z.style.left = ((.5 + (x - .5) * ZOOM) * 100).toFixed(2) + '%'; z.style.top = ((.5 + (y - .5) * ZOOM) * 100).toFixed(2) + '%'; }
    };
    requestAnimationFrame(boucle);
  };
})();
