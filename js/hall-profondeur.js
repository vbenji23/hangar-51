// Grand hall en profondeur : la photo du hall est rejouée en WebGL avec une carte de profondeur
// (effet « photo 3D ») — parallaxe qui suit la souris, brume qui dérive, rayons de lumière, globe qui pulse.
(() => {
  const VS = `attribute vec2 p; varying vec2 uv; void main(){ uv = p * .5 + .5; uv.y = 1. - uv.y; gl_Position = vec4(p, 0., 1.); }`;
  const FS = `precision highp float;
  uniform sampler2D img, dep; uniform vec2 off; uniform float t, nuit, zoom; varying vec2 uv;
  float h1(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float bruit(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
  float fbm(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 5; i++){ s += a * bruit(p); p *= 2.03; a *= .5; } return s; }
  void main(){
    vec2 p = .5 + (uv - .5) / zoom, q = p; float h = .4;
    for (int i = 0; i < 10; i++){ h = texture2D(dep, q).r; q = p - off * (h - .42); }
    vec3 c = texture2D(img, q).rgb;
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
    const U = n => gl.getUniformLocation(pr, n), uOff = U('off'), uT = U('t'), uZ = U('zoom');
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
    const t0 = performance.now(), AMP = [.022, .014], ZOOM = 1.05;
    const boucle = now => {
      if (!scene.isConnected) { ro.disconnect(); io.disconnect(); return; }
      requestAnimationFrame(boucle);
      if (!vu || document.hidden) return;
      const t = (now - t0) / 1000, libre = now - dernierMvt > 2500;
      const c = libre ? [Math.sin(t * .13) * .55, Math.sin(t * .09 + 1) * .35] : cible;
      cur[0] += (c[0] - cur[0]) * .05; cur[1] += (c[1] - cur[1]) * .05;
      const ox = cur[0] * AMP[0], oy = cur[1] * AMP[1];
      gl.uniform2f(uOff, ox, oy); gl.uniform1f(uT, t); gl.uniform1f(uZ, ZOOM + .012 * Math.sin(t * .05));
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      const w = scene.clientWidth, h = scene.clientHeight;
      for (const [z, x, y, d] of zones) { const k = (d - .42) * ZOOM; z.style.transform = `translate(${(ox * k * w).toFixed(1)}px,${(oy * k * h).toFixed(1)}px)`; z.style.left = ((.5 + (x - .5) * ZOOM) * 100).toFixed(2) + '%'; z.style.top = ((.5 + (y - .5) * ZOOM) * 100).toFixed(2) + '%'; }
    };
    requestAnimationFrame(boucle);
  };
})();
