// The page can be read without this file. With it, every scene follows the scroll.
{
  const $ = (q, e = document) => e.querySelector(q), all = (q, e = document) => [...e.querySelectorAll(q)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), part = (v, a, b) => clamp((v - a) / (b - a)), ease = (u) => u * u * (3 - 2 * u), mix = (a, b, u) => a + (b - a) * u;
  const css = (e, k, v) => e.style.setProperty(k, v), alpha = (e, a) => { e.style.opacity = a; e.style.visibility = a > .01 ? '' : 'hidden'; };
  // words come up, stay, and go: from a to b of the scene. A scene's last words stay
  const talk = (list, p, times) => list.forEach((e, i) => { const [a, b] = times[i], u = (a <= 0 ? 1 : part(p, a, a + .05)) * (b >= 1 ? 1 : 1 - part(p, b - .05, b)); alpha(e, u); if (!calm) e.style.translate = `0 ${(1 - part(p, a, a + .07)) * (a > 0 ? 28 : 0)}px`; });

  /* ---------- real and 3D ---------- */
  for (const p of all('.pair')) {
    const names = all('b', p), line = document.createElement('i'), r = Object.assign(document.createElement('input'), { type: 'range', min: 0, max: 100, step: 1, value: 50 }); let moved = false;
    r.setAttribute('aria-label', `Compare ${p.dataset.name}: ${names[0].textContent} and ${names[1].textContent}`);
    const set = (v) => { css(p, '--x', v + '%'); names[0].style.opacity = v > 20 ? 1 : 0; names[1].style.opacity = v < 84 ? 1 : 0; r.setAttribute('aria-valuetext', `${Math.round(v)}% ${names[0].textContent}`); };
    r.addEventListener('input', () => { moved = true; set(+r.value); }); p.append(line, r); set(50); if (calm) continue;
    const seen = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; seen.disconnect(); const t0 = performance.now(), go = (t) => { if (moved) return; const u = clamp((t - t0) / 2200); set(50 + 34 * Math.sin(u * Math.PI * 2) * (1 - u * .35)); if (u < 1) requestAnimationFrame(go); else set(50); }; requestAnimationFrame(go); }, { threshold: .55 }); seen.observe(p);
  }
  const wave = new IntersectionObserver((l) => l.forEach((e) => e.isIntersecting && e.target.classList.add('in-view')), { threshold: .9 }); all('.guide').forEach((e) => wave.observe(e));

  /* ---------- what was wrong, as cards ---------- */
  const row = $('.row'), [back, next] = all('.nav button'), stepBy = () => row.children[1].offsetLeft - row.children[0].offsetLeft;
  const ends = () => { back.disabled = row.scrollLeft < 8; next.disabled = row.scrollLeft > row.scrollWidth - row.clientWidth - 8; };
  back.onclick = () => row.scrollBy({ left: -stepBy(), behavior: calm ? 'auto' : 'smooth' }); next.onclick = () => row.scrollBy({ left: stepBy(), behavior: calm ? 'auto' : 'smooth' }); row.addEventListener('scroll', ends, { passive: true }); ends();
  for (const e of all('.turn')) { const l = all('img', e); let i = 0, timer; new IntersectionObserver(([v]) => { clearInterval(timer); if (v.isIntersecting) timer = setInterval(() => { l[i].classList.remove('on'); i = (i + 1) % l.length; l[i].classList.add('on'); }, 2000); }, { threshold: .5 }).observe(e); }

  /* ---------- the old things, moving while they are on the screen ---------- */
  for (const f of all('[data-loop]')) { let v = null; new IntersectionObserver(([e]) => { if (calm) return; if (e.isIntersecting && !v) { v = Object.assign(document.createElement('video'), { muted: true, loop: true, playsInline: true }); v.setAttribute('aria-hidden', 'true'); v.className = 'fill'; v.style.opacity = 0; v.onplaying = () => { v.style.opacity = 1; }; import(`./${f.dataset.loop}.js`).then((m) => { v.src = m.default; v.play().catch(() => {}); }).catch(() => {}); f.insertBefore(v, $('figcaption', f)); } else if (v) e.isIntersecting ? v.play().catch(() => {}) : v.pause(); }, { threshold: .25 }).observe(f); }

  /* ---------- the dots: real ones, from the old video ---------- */
  const canvas = $('#stage'), gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  let W = 1, H = 1, ratio = 1, ready = false; const DOTS = 13000, WALLS = 27000, ROOF = 12000, ALL = WALLS + ROOF;
  // where the phone was, every third picture: x, y, height, turn, tilt
  const PATH = [[2.78,6.32,1.41,-2.7,-0.21],[2.85,6.22,1.41,-2.58,-0.21],[2.95,6.1,1.4,-2.42,-0.2],[3.07,5.95,1.39,-2.24,-0.2],[3.23,5.78,1.39,-2.07,-0.19],[3.4,5.61,1.38,-1.9,-0.18],[3.6,5.45,1.37,-1.76,-0.17],[3.8,5.3,1.37,-1.63,-0.17],[4.02,5.2,1.36,-1.51,-0.16],[4.23,5.14,1.36,-1.4,-0.16],[4.42,5.12,1.37,-1.3,-0.16],[4.6,5.14,1.37,-1.22,-0.16],[4.76,5.17,1.38,-1.16,-0.17],[4.92,5.21,1.38,-1.14,-0.17],[5.08,5.23,1.39,-1.18,-0.18],[5.26,5.25,1.39,-1.28,-0.18],[5.46,5.26,1.4,-1.42,-0.18],[5.67,5.27,1.4,-1.58,-0.18],[5.89,5.27,1.41,-1.7,-0.17],[6.12,5.28,1.42,-1.76,-0.16],[6.34,5.28,1.43,-1.75,-0.16],[6.55,5.29,1.44,-1.67,-0.15],[6.75,5.29,1.44,-1.55,-0.15],[6.94,5.31,1.44,-1.4,-0.16],[7.11,5.34,1.44,-1.22,-0.16],[7.27,5.39,1.45,-1.03,-0.15],[7.41,5.44,1.45,-0.82,-0.15],[7.52,5.5,1.47,-0.62,-0.13],[7.62,5.55,1.48,-0.46,-0.12],[7.7,5.6,1.5,-0.34,-0.1],[7.77,5.65,1.51,-0.28,-0.08],[7.84,5.69,1.53,-0.28,-0.07],[7.94,5.71,1.53,-0.32,-0.06],[8.05,5.72,1.53,-0.38,-0.06],[8.19,5.72,1.53,-0.47,-0.06],[8.34,5.72,1.52,-0.56,-0.06],[8.51,5.73,1.52,-0.65,-0.07],[8.69,5.74,1.52,-0.75,-0.08],[8.88,5.75,1.51,-0.85,-0.08],[9.07,5.74,1.51,-0.97,-0.09],[9.27,5.72,1.51,-1.1,-0.1],[9.47,5.67,1.51,-1.24,-0.12],[9.68,5.6,1.5,-1.37,-0.13],[9.88,5.53,1.5,-1.49,-0.14],[10.09,5.45,1.49,-1.59,-0.16],[10.29,5.37,1.48,-1.65,-0.17],[10.49,5.32,1.48,-1.64,-0.18],[10.66,5.29,1.48,-1.53,-0.18],[10.77,5.3,1.49,-1.31,-0.16],[10.8,5.36,1.51,-1.02,-0.14],[10.76,5.47,1.53,-0.72,-0.1],[10.67,5.61,1.55,-0.51,-0.07],[10.56,5.78,1.57,-0.42,-0.03],[10.45,5.97,1.59,-0.45,0.01],[10.35,6.16,1.61,-0.56,0.05],[10.25,6.34,1.63,-0.73,0.1],[10.16,6.51,1.66,-0.92,0.14],[10.08,6.67,1.68,-1.1,0.17],[10.0,6.82,1.7,-1.25,0.19],[9.94,6.96,1.72,-1.37,0.19],[9.89,7.09,1.73,-1.44,0.18],[9.87,7.23,1.73,-1.48,0.15],[9.89,7.37,1.72,-1.48,0.12],[9.94,7.52,1.71,-1.47,0.07],[10.03,7.68,1.7,-1.46,0.02],[10.14,7.83,1.68,-1.45,-0.04],[10.29,7.96,1.66,-1.45,-0.09],[10.46,8.07,1.65,-1.46,-0.14],[10.64,8.15,1.63,-1.46,-0.18],[10.82,8.2,1.62,-1.45,-0.22],[10.96,8.24,1.61,-1.43,-0.24]];
  const ROOMS = [[0, 4.7, 0, 6.3], [-2.6, -.2, 3.6, 6.3], [-2.6, -.2, 6.5, 10.2], [0, 4.7, 6.5, 10.2], [4.9, 7.1, 3.6, 6.3], [4.9, 7.1, 6.5, 10.2], [7.3, 11.2, 3.6, 10.2], [11.4, 15.9, 1.1, 6.9], [11.4, 15.9, 7.1, 10.2], [16.1, 18, 6.6, 11.1]];

  const VS = `attribute vec3 home; attribute vec3 tint; attribute vec3 dot0; attribute vec4 dc; attribute vec2 plan; attribute vec2 rnd;
    uniform mat4 view; uniform vec4 lens; uniform vec2 size; uniform float small, now, seen, flat_, rise, roof, fly, real, dotsOn;
    varying vec4 c; float ez(float u) { u = clamp(u, 0., 1.); return u * u * (3. - 2. * u); }
    void main() { float isRoof = step(1.5, rnd.y), hasDot = dc.w >= 0. ? 1. : 0.; vec3 gold = vec3(1., .70, .32);
      float born = hasDot * clamp((seen - dc.w) * .35, 0., 1.);
      vec3 p = dot0 + .05 * vec3(sin(now + rnd.x * 60.), cos(now * .8 + rnd.x * 90.), sin(now * .7 + rnd.x * 40.)) * dotsOn;
      float f = ez(flat_ * 1.7 - rnd.x * .7); p = mix(p, vec3(plan, .02), f); float a = mix(born, 1., f * f) * dotsOn; vec3 col = mix(mix(gold, dc.rgb * 1.3, .30), gold, f);
      float up = ez(rise * 2.1 - clamp(home.z + .5, 0., 3.4) / 3.4 * .75 - rnd.x * .35); p = mix(p, home, up); vec3 own = pow(tint, vec3(.78)) * 1.12 + .02;
      col = mix(col, own, smoothstep(.55, 1., up)); a = mix(a, 1., up);
      if (isRoof > .5) { float r = ez(roof * 1.8 - rnd.x * .8); p = home + vec3(0., 0., (1. - r) * (5. + 3. * rnd.x)); a = r; col = mix(gold, own, smoothstep(.5, 1., r)); }
      if (real > .5) { p = home * vec3(1., 1., 1.075); a = 1.; col = mix(gold, own * vec3(.62, .72, 1.05), .35); float g = ez(fly * 1.5 - rnd.x * .5); p += g * vec3(sin(rnd.x * 40.) * 3., -2. - 5. * rnd.x, 2.5 + 6. * fract(rnd.x * 17.)); a *= 1. - g; }
      vec4 v = view * vec4(p, 1.); float z = -v.z; gl_Position = vec4((lens.xy + lens.z * vec2(v.x, v.y) / z) / size * 2. * z - vec2(1., 1.) * z, (z - .1) * 1.004 - .1, z);
      if (z < .15 || a < .01) gl_Position = vec4(2., 2., 2., 1.);
      float full = max(max(ez((rise - .2) * 2.), real), step(1.5, rnd.y)); gl_PointSize = clamp(mix(.030, .064, full) * lens.z / z, mix(2.0, 1.7, full) * small, mix(9., 14., full) * small); c = vec4(col, a * mix(.62, 1., full)); }`;
  const FS = `precision mediump float; varying vec4 c; uniform float solid; void main() { float d = length(gl_PointCoord - .5) * 2.; float a = c.a * (1. - smoothstep(.55, 1., d)); if (a < .02) discard; gl_FragColor = vec4(c.rgb * a, a * solid); }`;
  const LV = `attribute vec4 at; uniform mat4 view; uniform vec4 lens; uniform vec2 size; varying float k; void main() { vec4 v = view * vec4(at.xyz, 1.); float z = -v.z; k = at.w; gl_Position = vec4((lens.xy + lens.z * v.xy / z) / size * 2. * z - z, (z - .1) * 1.004 - .1, z); }`;
  const LF = `precision mediump float; varying float k; uniform float draw, a; void main() { if (k > draw) discard; gl_FragColor = vec4(vec3(1., .76, .40) * a, a * .4); }`;
  let P, Q, buf, lines, doorCount = 0, planCount = 0; const uni = new Map(), u = (p, n) => { const k = p.id0 + n; if (!uni.has(k)) uni.set(k, gl.getUniformLocation(p, n)); return uni.get(k); };
  function program(v, f, id) { const p = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const q = gl.createShader(k); gl.shaderSource(q, s); gl.compileShader(q); if (!gl.getShaderParameter(q, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(q)); gl.attachShader(p, q); } gl.linkProgram(p); p.id0 = id; return p; }
  function rand(seed) { let s = seed; return () => (s = s * 16807 % 2147483647) / 2147483647; }

  function setUp(data) {
    P = program(VS, FS, 'p'); Q = program(LV, LF, 'q'); const d = new DataView(data), N = 17, A = new Float32Array(ALL * N), rnd = rand(11);
    const edge = ROOMS.flatMap(([a, b, c, e]) => [[a, c, b, c], [b, c, b, e], [b, e, a, e], [a, e, a, c]]), len = edge.map(([a, b, c, e]) => Math.hypot(c - a, e - b)), sum = len.reduce((a, b) => a + b);
    // every dot gets a place in the walls, picked at random
    const order = Uint32Array.from({ length: WALLS }, (_, i) => i); for (let i = WALLS - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    const read = (o) => [d.getInt16(o, true) / 1e3, d.getInt16(o + 2, true) / 1e3, d.getInt16(o + 4, true) / 1e3, d.getUint8(o + 6) / 255, d.getUint8(o + 7) / 255, d.getUint8(o + 8) / 255, d.getUint8(o + 9)];
    for (let i = 0; i < ALL; i++) { const h = read((DOTS + i) * 10), o = i * N; A.set(h.slice(0, 6), o); A[o + 15] = rnd(); A[o + 16] = i < WALLS ? 0 : 2; A[o + 12] = -1; }
    order.forEach((i, n) => { const o = i * N, q = read((n % DOTS) * 10); A.set(q.slice(0, 6), o + 6); if (n < DOTS) A[o + 12] = q[6]; let w = rnd() * sum, e = 0; while (w > len[e] && e < edge.length - 1) w -= len[e++]; const t = w / len[e], s = edge[e]; A[o + 13] = mix(s[0], s[2], t); A[o + 14] = mix(s[1], s[3], t); });
    buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, A, gl.STATIC_DRAW);
    const L = [], seg = (a, b, k0, k1) => L.push(...a, k0, ...b, k1), D = 11.19;
    for (const o of [0, .008, -.008, .016]) { seg([D, 7.6 + o, 0], [D, 7.6 + o, 2 + o], 0, .35); seg([D, 7.6 + o, 2 + o], [D, 8.4 - o, 2 + o], .35, .5); seg([D, 8.4 - o, 2 + o], [D, 8.4 - o, 0], .5, .85); seg([D, 8.4 - o, o], [D, 7.6 + o, o], .85, 1); }
    doorCount = L.length / 4; edge.forEach(([a, b, c, e], i) => { const k = i / edge.length * .7; seg([a, b, .02], [c, e, .02], k, k + .3); }); planCount = L.length / 4 - doorCount;
    lines = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, lines); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(L), gl.STATIC_DRAW); ready = true;
  }

  // a camera: place, turn, tilt, roll (radians), length of the lens in points of the screen, and where its middle falls
  function matrix(p, yaw, pitch, roll) { const [cy, sy, cp, sp, cr, sr] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch), Math.cos(roll), Math.sin(roll)];
    const r = [cy * cr + sy * sp * sr, cp * sr, -sy * cr + cy * sp * sr], q = [-cy * sr + sy * sp * cr, cp * cr, sy * sr + cy * sp * cr], b = [sy * cp, -sp, cy * cp], c = [p[0], p[2], -p[1]], dot = (a) => -(a[0] * c[0] + a[1] * c[1] + a[2] * c[2]);
    // house axes are x, y to the back, height; the camera's are x, height, -y
    return new Float32Array([r[0], q[0], b[0], 0, -r[2], -q[2], -b[2], 0, r[1], q[1], b[1], 0, dot(r), dot(q), dot(b), 1]); }
  const aim = (a, b) => { const x = b[0] - a[0], y = b[1] - a[1], h = b[2] - a[2]; return [Math.atan2(-x, y), Math.atan2(h, Math.hypot(x, y))]; };
  function walk(i) { const k = clamp(i / 3, 0, PATH.length - 1.001), n = Math.floor(k), f = k - n; return PATH[n].map((v, m) => mix(v, PATH[n + 1][m], f)); }
  function above(target, turn, tilt, wide, deep, f) { const d = Math.max(wide * f / (W * (W < H ? .96 : .70)), deep * f / (H * .50)); return [[target[0] + d * Math.sin(turn) * Math.cos(tilt), target[1] - d * Math.cos(turn) * Math.cos(tilt), target[2] + d * Math.sin(tilt)], target]; }

  const S = { view: null, lens: [0, 0, 1], seen: 0, flat: 0, door: 0, on: false };
  const dotSays = all('#dots .say');
  function dots(p) {
    talk(dotSays, p, [[0, .30], [.34, .66], [.71, 2]]); const n = mix(.1, 3.75, part(p, 0, .97)), tall = W < H * 1.1, f = (tall ? H : Math.min(W, H * 1.15)) / 2 / Math.tan(33.5 * Math.PI / 180), w = walk(mix(24, 100, part(n, .1, 2.6)));
    let eye = w.slice(0, 3), to = [w[0] - 3.4 * Math.sin(w[3]) * Math.cos(w[4]), w[1] + 3.4 * Math.cos(w[3]) * Math.cos(w[4]), w[2] + 3.4 * Math.sin(w[4])]; const e = ease(part(n, 2.6, 3.2)), a = tall ? [6.6, 7.7, 1.35] : [7.45, 7.45, 1.35]; eye = eye.map((v, m) => mix(v, a[m], e)); to = to.map((v, m) => mix(v, [11.2, 8, 1.05][m], e));
    S.seen = mix(6, 212, part(n, .1, 2.7)); S.door = part(n, 3.05, 3.45); const [yaw, pitch] = aim(eye, to); S.view = matrix(eye, yaw, pitch, 0); S.lens = [W * (tall ? .5 : .68), H - H * (tall ? .32 : .48), f]; canvas.style.opacity = 1 - part(p, .955, 1);
  }
  function paint(now) {
    if (!ready || !S.on || !S.view) return; gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(8 / 255, 9 / 255, 11 / 255, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.DEPTH_TEST);
    const common = (p) => { gl.useProgram(p); gl.uniformMatrix4fv(u(p, 'view'), false, S.view); gl.uniform4f(u(p, 'lens'), S.lens[0] * ratio, S.lens[1] * ratio, S.lens[2] * ratio, 0); gl.uniform2f(u(p, 'size'), canvas.width, canvas.height); };
    common(P); gl.bindBuffer(gl.ARRAY_BUFFER, buf); let off = 0; for (const [n, k] of [['home', 3], ['tint', 3], ['dot0', 3], ['dc', 4], ['plan', 2], ['rnd', 2]]) { const l = gl.getAttribLocation(P, n); if (l >= 0) { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, k, gl.FLOAT, false, 68, off * 4); } off += k; }
    for (const [n, v] of Object.entries({ small: ratio, now: calm ? 0 : now / 1000, seen: S.seen, flat_: 0, rise: 0, roof: 0, fly: 0, real: 0, dotsOn: 1, solid: 0 })) gl.uniform1f(u(P, n), v); gl.drawArrays(gl.POINTS, 0, ALL);
    if (S.door > 0) { common(Q); gl.bindBuffer(gl.ARRAY_BUFFER, lines); for (let k = 0; k < 6; k++) gl.disableVertexAttribArray(k); const l = gl.getAttribLocation(Q, 'at'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 16, 0); gl.uniform1f(u(Q, 'draw'), S.door); gl.uniform1f(u(Q, 'a'), 1); gl.drawArrays(gl.LINES, 0, doorCount); gl.disableVertexAttribArray(l); }
  }

  /* ---------- the house rises: 64 pictures, and where we are in them follows the scroll ---------- */
  const reel = $('#reel'), pen = reel.getContext('2d', { alpha: false }), COUNT = 64; let kind = '', pics = [], drawn = '', want = 0;
  function load() { const k = innerWidth < innerHeight * .8 ? 't' : 'w'; if (k === kind) return; kind = k; pics = []; drawn = ''; const mine = kind; // a few across the whole move first, then the ones between
    const order = []; for (const step of [16, 8, 4, 2, 1]) for (let i = 0; i < COUNT; i += step) if (!order.includes(i)) order.push(i); order.splice(1, 0, COUNT - 1);
    const next = () => { if (mine !== kind || !order.length) return; const i = order.shift(); if (pics[i]) return next(); const m = new Image(); m.decoding = 'async'; m.onload = () => { if (mine === kind) { pics[i] = m; drawn = ''; ask(); } next(); }; m.onerror = next; m.src = `seq/${mine}${String(i).padStart(2, '0')}.webp`; };
    for (let n = 0; n < 6; n++) next(); }
  const near = (i, d) => { for (let k = i; k >= 0 && k < COUNT; k += d) if (pics[k]) return k; return -1; };
  function house(p) {
    talk(buildSays, p, [[.02, .25], [.30, .70], [.76, 2]]); want = part(p, 0, .93) * (COUNT - 1); let a = near(Math.floor(want), -1), b = near(Math.ceil(want), 1); if (a < 0) a = b; if (b < 0) b = a; if (a < 0) return;
    const f = a === b ? 0 : (want - a) / (b - a), key = a + ' ' + b + ' ' + f.toFixed(2) + reel.width; if (key === drawn) return; drawn = key;
    const put = (m, o) => { const s = Math.max(reel.width / m.naturalWidth, reel.height / m.naturalHeight), w = m.naturalWidth * s, h = m.naturalHeight * s; pen.globalAlpha = o; pen.drawImage(m, (reel.width - w) / 2, (reel.height - h) * .5, w, h); };
    put(pics[a], 1); if (f > .02) put(pics[b], f); pen.globalAlpha = 1; for (const k of [a - 2, b + 1, b + 2, b + 3]) pics[k]?.decode?.().catch(() => {});
  }
  const buildSays = all('#build .say');

  /* ---------- the other scenes ---------- */
  const frame = $('#frame'), title = $('#open .t'), first = $('#open .say'), pic = $('#frame picture'), skip = $('#skip'), notes = $('#notes');
  function open(p) { const e = ease(part(p, 0, .62)), tall = innerWidth < innerHeight * .8; css(frame, '--t', (1 - e) * (tall ? 46 : 52) + '%'); css(frame, '--s', (1 - e) * (tall ? 6 : 15) + '%'); css(frame, '--r', (1 - e) * 30 + 'px'); css(frame, '--k', part(p, .6, .8)); pic.style.cssText = `position:absolute;inset:0;transform:translateY(${(1 - e) * (tall ? 13 : 27)}%) scale(${mix(tall ? 1 : .86, 1, e)})`; title.style.opacity = 1 - part(p, .12, .42); talk([first], p, [[.70, 2]]); }
  const cell = $('.cell'), glass = all('.glass img'), lines3 = all('.words>div');
  function phone(p) { talk(lines3, p, [[0, .32], [.36, .66], [.70, 2]]); if (!calm) { css(cell, '--y', mix(-46, 16, ease(part(p, 0, 1))) + 'deg'); css(cell, '--z', mix(9, -2, ease(p)) + 'deg'); css(cell, '--g', mix(-90, 90, p) + '%'); } glass.forEach((m, i) => { if (i) m.style.opacity = part(p, i * .185, i * .185 + .025); }); }
  const night = all('#end .l'), last = $('#end .say'), endPin = $('#end .pin');
  function end(p) { night[0].style.opacity = ease(part(p, .06, .34)); night[1].style.opacity = ease(part(p, .34, .66)); css(endPin, '--k', part(p, .5, .72)); talk([last], p, [[.64, 2]]); }

  /* ---------- one loop for all of it ---------- */
  const scenes = [['#open', open], ['#phone', phone], ['#dots', dots], ['#build', house], ['#end', end]].map(([q, f]) => ({ e: $(q), f })); let slow = 0, before = 0, asked = false;
  const ask = () => { if (!asked) { asked = true; requestAnimationFrame(tick); } };
  function fit() { const c = canvas.clientWidth, h = canvas.clientHeight; if (c !== W || h !== H || !canvas.dataset.r) { W = c; H = h; canvas.dataset.r = 1; canvas.width = Math.round(W * ratio); canvas.height = Math.round(H * ratio); } const q = Math.min(1.5, devicePixelRatio || 1), a = Math.round(reel.clientWidth * q), b = Math.round(reel.clientHeight * q); if (reel.width !== a || reel.height !== b) { reel.width = a; reel.height = b; drawn = ''; } }
  function tick(t) {
    asked = false; const h = innerHeight; S.on = false;
    for (const { e, f } of scenes) { const r = e.getBoundingClientRect(); if (f === house && r.top < h * 3 && r.bottom > -h) load(); if (r.top > h || r.bottom < 0) continue; if (f === dots) S.on = r.top < h * .98; f(clamp(-r.top / (r.height - h))); }
    skip.classList.toggle('off', notes.getBoundingClientRect().top < h * .3); // always there, until the notes are
    paint(t);
    if (S.on && ready && !calm && !document.hidden) { const gap = t - before; if (gap > 45 && gap < 400) { if (++slow === 12 && ratio > 1) { ratio = Math.max(1, ratio * .7); delete canvas.dataset.r; fit(); slow = 0; } } else if (slow) slow -= .5; ask(); } before = t;
  }
  ratio = Math.min(2, devicePixelRatio || 1); fit(); addEventListener('scroll', ask, { passive: true }); addEventListener('resize', () => { fit(); kind && load(); ask(); }); ask();
  if (gl) import('./points.js').then((m) => { setUp(Uint8Array.from(atob(m.default), (c) => c.charCodeAt(0)).buffer); ask(); }).catch((e) => console.warn(e)); else canvas.remove();
}
