/**
 * Truchet Tiles: the opening screen's background.
 * The tutorial's own idea, running in the browser: five layers of Truchet
 * tiles, each twice as fine as the last. A soft blob follows the pointer.
 * The cog opens its settings.
 * Where it is bright enough, a layer's tiles grow in; when it leaves they
 * shrink away. Two passes: a small "state" texture remembers how grown each
 * tile is (the feedback loop), and the main pass draws the tiles.
 */
(function () {
  'use strict';

  // Per layer: threshold, growth per frame, death per frame (at 60 fps).
  // Layer 0, the biggest tiles, is always on and has no state.
  var LAYERS = [
    { thresh: 0.10, growth: 0.10, death: 0.05 },
    { thresh: 0.30, growth: 0.10, death: 0.04 },
    { thresh: 0.55, growth: 0.08, death: 0.03 },
    { thresh: 0.80, growth: 0.05, death: 0.02 }
  ];

  // What the cog's panel can change. tile 0 = fit the screen.
  var DEFAULTS = { tile: 0, brush: 0.42, grow: 1, fade: 1, flip: 1 };
  var CONTROLS = [
    { id: 'tile', label: 'Tile size (px)', min: 60, max: 480, step: 4 },
    { id: 'brush', label: 'Brush size', min: 0.1, max: 1, step: 0.01 },
    { id: 'grow', label: 'Grow speed', min: 0.1, max: 3, step: 0.05 },
    { id: 'fade', label: 'Fade speed', min: 0.1, max: 3, step: 0.05 },
    { id: 'flip', label: 'Flip speed', min: 0, max: 6, step: 0.1 }
  ];

  var VERT = 'attribute vec2 aPos; void main(){ gl_Position = vec4(aPos, 0.0, 1.0); }';

  // Shared: where the blob is bright. p is in units of the biggest tile.
  var MASK = [
    'uniform vec2 uBlob;',      // blob centre, in big-tile units
    'uniform float uRadius;',   // blob radius, in big-tile units
    'uniform float uTime;',
    'float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }',
    'float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);',
    '  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y); }',
    'float maskAt(vec2 p){',
    '  float d = length(p - uBlob) / uRadius;',
    '  float m = exp(-d * d * 1.6);',
    '  m += (vnoise(p * 0.9 + vec2(uTime * 0.11, -uTime * 0.07)) - 0.5) * 0.24 * smoothstep(0.02, 0.3, m);',
    '  return m;',
    '}'
  ].join('\n');

  // State pass: one pixel per finest tile. r, g, b, a = how grown the tiles of
  // layers 1 to 4 are. Each layer decides in blocks of 2 by 2 of its own tiles.
  var STATE_FRAG = [
    'precision highp float;',
    'uniform sampler2D uPrev;',
    'uniform vec2 uStateRes;',   // state texture size, = finest tiles across and down
    'uniform vec4 uThresh; uniform vec4 uGrow; uniform vec4 uDie;',
    MASK,
    'float decide(vec2 cell16, float scale, float thresh){',
    // cell16: this pixel in finest-tile units. scale: finest tiles per block of this layer.
    '  vec2 centre = (floor(cell16 / scale) + 0.5) * scale;',
    '  return step(thresh, maskAt(centre / 16.0));',
    '}',
    'void main(){',
    '  vec2 cell = floor(gl_FragCoord.xy);',
    '  vec4 old = texture2D(uPrev, (cell + 0.5) / uStateRes);',
    '  vec4 yes = vec4(decide(cell + 0.5, 16.0, uThresh.x), decide(cell + 0.5, 8.0, uThresh.y),',
    '                  decide(cell + 0.5, 4.0, uThresh.z), decide(cell + 0.5, 2.0, uThresh.w));',
    '  gl_FragColor = clamp(old - uDie + uGrow * yes, 0.0, 1.0);',
    '}'
  ].join('\n');

  var MAIN_FRAG = [
    'precision highp float;',
    'uniform sampler2D uState;',
    'uniform vec2 uStateRes;',
    'uniform vec2 uRes;',
    'uniform float uCell;',      // size of the biggest tile, in pixels
    'uniform float uFlip;',      // the clock the tiles turn by
    'uniform vec4 uPanel;',
    'uniform float uShade;',     // 0 when the title is hidden      // the text block: centre x, y and half size, in pixels
    MASK,
    'float disc(vec2 f, vec2 c, float r, float aa){ return 1.0 - smoothstep(r - aa, r + aa, length(f - c)); }',
    // One tile. f: position in the tile picture, -0.5 to 0.5, the tile itself
    // being the middle half. p: how grown, 0 to 1. Returns colour (x) and alpha (y).
    'vec2 tile(vec2 f, float p, float aa){',
    '  float c1 = clamp(p * 3.0, 0.0, 1.0), c2 = clamp(p * 3.0 - 1.0, 0.0, 1.0), c3 = clamp(p * 3.0 - 2.0, 0.0, 1.0);',
    '  float dots = max(max(disc(f, vec2(0.25, -0.25), c1 / 6.0, aa), disc(f, vec2(-0.25, 0.25), c1 / 6.0, aa)) * step(0.001, c1),',
    '                   max(disc(f, vec2(-0.25, -0.25), c3 / 6.0, aa), disc(f, vec2(0.25, 0.25), c3 / 6.0, aa)) * step(0.001, c3));',
    // The square stops dead at the edge of its cell: its neighbour starts there.
    '  vec2 q = abs(f) - 0.25;',
    '  float body = step(max(q.x, q.y), 0.0);',
    '  body *= smoothstep(-aa, aa, length(f) - 0.37 * (1.0 - c2)) * step(0.001, c2);',
    '  float da = length(f - vec2(-0.25, -0.25)), dd = length(f - vec2(0.25, 0.25));',
    '  float cut = smoothstep(-aa, aa, min(da, dd) - 0.1628);',
    '  body *= cut;',
    '  float band = 1.0 - smoothstep(-aa, aa, abs(min(da, dd) - 0.25) - 0.0833);',
    '  float alpha = max(dots, body);',
    '  float col = 1.0 - band * body * (1.0 - dots);',
    '  return vec2(col, alpha);',
    '}',
    // A quarter turn per tile, from slow noise, so tiles flip now and then.
    'float turnOf(vec2 cell, float seed){',
    '  float t = uFlip + hash(cell + seed) * 7.0;',
    '  float n = mix(hash(cell + seed + floor(t) * 1.37), hash(cell + seed + (floor(t) + 1.0) * 1.37), smoothstep(0.35, 0.65, fract(t)));',
    '  return floor(n * 3.999);',
    '}',
    'vec2 rot(vec2 f, float k){',
    '  if (k < 0.5) return f; if (k < 1.5) return vec2(f.y, -f.x); if (k < 2.5) return -f; return vec2(-f.y, f.x);',
    '}',
    // One whole layer at pixel position p (big-tile units). n: tiles per big tile.
    'vec2 layer(vec2 p, float n, int chan, float invert){',
    '  vec2 q = p * n;',
    '  vec2 base = floor(q - 0.5);',
    '  float aa = 0.375 * n / uCell;',
    '  float accC = 0.0, accA = 0.0;',
    '  for (int j = 0; j < 2; j++) for (int i = 0; i < 2; i++) {',
    '    vec2 cell = base + vec2(float(i), float(j));',
    '    float grown = 1.0;',
    '    if (chan >= 0) {',
    '      vec4 s = texture2D(uState, ((cell + 0.5) * (16.0 / n)) / uStateRes);',
    '      grown = chan == 0 ? s.r : (chan == 1 ? s.g : (chan == 2 ? s.b : s.a));',
    '    }',
    '    if (grown <= 0.0) continue;',
    '    vec2 f = (q - (cell + 0.5)) * 0.5;',
    '    vec2 t = tile(rot(f, turnOf(cell, n)), grown, aa);',
    '    accC = accC * (1.0 - t.y) + t.x * t.y;',
    '    accA = t.y + accA * (1.0 - t.y);',
    '  }',
    '  float c = accC / max(accA, 0.0001);',
    '  return vec2(mix(c, 1.0 - c, invert), accA);',
    '}',
    'void main(){',
    '  vec2 p = gl_FragCoord.xy / uCell;',
    '  float v = 0.0;',
    '  vec2 l;',
    '  l = layer(p, 1.0, -1, 0.0); v = mix(v, l.x, l.y);',
    '  l = layer(p, 2.0, 0, 1.0);  v = mix(v, l.x, l.y);',
    '  l = layer(p, 4.0, 1, 0.0);  v = mix(v, l.x, l.y);',
    '  l = layer(p, 8.0, 2, 1.0);  v = mix(v, l.x, l.y);',
    '  l = layer(p, 16.0, 3, 0.0); v = mix(v, l.x, l.y);',
    '  vec3 col = mix(vec3(0.015, 0.02, 0.025), vec3(0.94, 0.95, 0.93), v);',
    // A soft dark panel behind the title and text, so they stay readable.
    '  vec2 d = abs(gl_FragCoord.xy - uPanel.xy) - uPanel.zw;',
    '  float box = length(max(d, 0.0)) + min(max(d.x, d.y), 0.0);',
    '  float shade = 1.0 - smoothstep(-0.02 * uRes.y, 0.14 * uRes.y, box);',
    '  col = mix(col, col * 0.16 + vec3(0.0, 0.012, 0.016), shade * 0.94 * uShade);',
    '  gl_FragColor = vec4(col, 1.0);',
    '}'
  ].join('\n');

  function compile(gl, type, src) {
    var s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      var log = gl.getShaderInfoLog(s);
      gl.deleteShader(s);
      throw new Error(log);
    }
    return s;
  }

  function program(gl, frag) {
    var p = gl.createProgram();
    gl.attachShader(p, compile(gl, gl.VERTEX_SHADER, VERT));
    gl.attachShader(p, compile(gl, gl.FRAGMENT_SHADER, frag));
    gl.bindAttribLocation(p, 0, 'aPos');
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    return p;
  }

  function TruchetHero(hero, canvas) {
    this.hero = hero;
    this.canvas = canvas;
    this.reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.pointer = { x: 0.5, y: 0.5, active: false, last: -1e9 };
    this.blob = { x: 0.7, y: 0.4 };
    this.time = 0;
    this.flipClock = 0;
    this.settings = {};
    this.reset();
    this.last = 0;
    this.visible = true;

    var gl = canvas.getContext('webgl', { antialias: false, alpha: false, premultipliedAlpha: false });
    if (!gl) throw new Error('no webgl');
    this.gl = gl;
    this.stateProg = program(gl, STATE_FRAG);
    this.mainProg = program(gl, MAIN_FRAG);

    var buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    this.targets = [null, null];
    this.flip = 0;
    this.resize();
  }

  /** Back to the defaults. */
  TruchetHero.prototype.reset = function () {
    for (var k in DEFAULTS) this.settings[k] = DEFAULTS[k];
  };

  /** The biggest tile, in screen pixels: about five across, never tiny on a phone. */
  TruchetHero.prototype.autoTile = function () {
    return Math.round(Math.max(this.hero.getBoundingClientRect().width / 5, 150));
  };

  TruchetHero.prototype.makeTarget = function (w, h) {
    var gl = this.gl;
    var tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(w * h * 4));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    var fb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return { tex: tex, fb: fb };
  };

  TruchetHero.prototype.resize = function () {
    var gl = this.gl;
    var rect = this.hero.getBoundingClientRect();
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    var w = Math.max(2, Math.round(rect.width * dpr));
    var h = Math.max(2, Math.round(rect.height * dpr));
    this.cssW = rect.width;
    this.cssH = rect.height;
    this.dpr = dpr;
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
    var cellCss = this.settings.tile || this.autoTile();
    this.cell = cellCss * dpr;
    this.across = w / this.cell;
    this.down = h / this.cell;
    var sw = Math.ceil(this.across * 16) + 2;
    var sh = Math.ceil(this.down * 16) + 2;
    if (sw !== this.stateW || sh !== this.stateH) {
      for (var i = 0; i < 2; i++) {
        if (this.targets[i]) {
          gl.deleteTexture(this.targets[i].tex);
          gl.deleteFramebuffer(this.targets[i].fb);
        }
        this.targets[i] = this.makeTarget(sw, sh);
      }
      this.stateW = sw;
      this.stateH = sh;
    }
    this.measurePanel();
  };

  // Where the title, text and button sit, so the shader can darken behind them.
  TruchetHero.prototype.measurePanel = function () {
    var hr = this.hero.getBoundingClientRect();
    var first = this.hero.querySelector('h1');
    var lastEl = this.hero.querySelector('.hero-start');
    if (!first || !lastEl) { this.panel = [0, 0, 0, 0]; return; }
    var a = first.getBoundingClientRect();
    var b = lastEl.getBoundingClientRect();
    var left = hr.width, right = 0;
    var kids = this.hero.querySelectorAll('h1, p, .hero-stages, .hero-start');
    for (var i = 0; i < kids.length; i++) {
      var r = kids[i].getBoundingClientRect();
      if (r.width === 0) continue;
      left = Math.min(left, r.left - hr.left);
      right = Math.max(right, r.right - hr.left);
    }
    // A paragraph is as wide as the screen allows; the words in it are narrower.
    var maxHalf = Math.min((right - left) / 2, 460);
    var cx = hr.width / 2;
    var top = a.top - hr.top, bottom = b.bottom - hr.top;
    var d = this.dpr;
    this.panel = [cx * d, (hr.height - (top + bottom) / 2) * d, maxHalf * d, ((bottom - top) / 2) * d];
  };

  TruchetHero.prototype.frame = function (now) {
    var gl = this.gl;
    var dt = this.last ? Math.min((now - this.last) / 1000, 0.1) : 1 / 60;
    this.last = now;
    this.time += dt;
    this.flipClock += dt * 0.035 * this.settings.flip;
    var t = this.time;

    // Where the blob wants to be: the pointer, or a slow wander when there is none.
    var idle = !this.pointer.active || now - this.pointer.last > 4000;
    var tx, ty;
    if (idle) {
      tx = 0.5 + 0.36 * Math.sin(t * 0.21) + 0.08 * Math.sin(t * 0.53 + 1.3);
      ty = 0.5 + 0.30 * Math.cos(t * 0.17 + 0.6) + 0.08 * Math.sin(t * 0.41);
    } else {
      tx = this.pointer.x;
      ty = this.pointer.y;
    }
    var ease = 1 - Math.pow(idle ? 0.25 : 0.0005, dt);
    this.blob.x += (tx - this.blob.x) * ease;
    this.blob.y += (ty - this.blob.y) * ease;

    var blobX = this.blob.x * this.across;
    var blobY = (1 - this.blob.y) * this.down;
    var radius = Math.max(0.3, Math.min(this.across, this.down) * this.settings.brush);
    var steps = dt * 60;

    // Pass 1: grow and shrink.
    var src = this.targets[this.flip], dst = this.targets[1 - this.flip];
    gl.bindFramebuffer(gl.FRAMEBUFFER, dst.fb);
    gl.viewport(0, 0, this.stateW, this.stateH);
    gl.useProgram(this.stateProg);
    var u = this.uniforms(this.stateProg);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, src.tex);
    gl.uniform1i(u('uPrev'), 0);
    gl.uniform2f(u('uStateRes'), this.stateW, this.stateH);
    gl.uniform2f(u('uBlob'), blobX, blobY);
    gl.uniform1f(u('uRadius'), radius);
    gl.uniform1f(u('uTime'), t);
    gl.uniform4f(u('uThresh'), LAYERS[0].thresh, LAYERS[1].thresh, LAYERS[2].thresh, LAYERS[3].thresh);
    // State is stored in 8 bits, so a step can never be smaller than 1/255.
    var st = this.settings;
    var g = function (v, k) { return Math.max(v * steps * k, 1.01 / 255); };
    gl.uniform4f(u('uGrow'), g(LAYERS[0].growth, st.grow), g(LAYERS[1].growth, st.grow), g(LAYERS[2].growth, st.grow), g(LAYERS[3].growth, st.grow));
    gl.uniform4f(u('uDie'), g(LAYERS[0].death, st.fade), g(LAYERS[1].death, st.fade), g(LAYERS[2].death, st.fade), g(LAYERS[3].death, st.fade));
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    this.flip = 1 - this.flip;

    // Pass 2: draw the tiles.
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.useProgram(this.mainProg);
    u = this.uniforms(this.mainProg);
    gl.bindTexture(gl.TEXTURE_2D, dst.tex);
    gl.uniform1i(u('uState'), 0);
    gl.uniform2f(u('uStateRes'), this.stateW, this.stateH);
    gl.uniform2f(u('uRes'), this.canvas.width, this.canvas.height);
    gl.uniform1f(u('uCell'), this.cell);
    gl.uniform1f(u('uTime'), t);
    gl.uniform1f(u('uFlip'), this.flipClock);
    gl.uniform2f(u('uBlob'), blobX, blobY);
    gl.uniform1f(u('uRadius'), radius);
    gl.uniform4f(u('uPanel'), this.panel[0], this.panel[1], this.panel[2], this.panel[3]);
    gl.uniform1f(u('uShade'), this.titleHidden ? 0 : 1);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };

  TruchetHero.prototype.uniforms = function (prog) {
    var gl = this.gl;
    var cache = prog.__u || (prog.__u = {});
    return function (name) {
      if (!(name in cache)) cache[name] = gl.getUniformLocation(prog, name);
      return cache[name];
    };
  };

  /** No motion: let the tiles grow to rest once, then hold the picture. */
  TruchetHero.prototype.settle = function () {
    this.last = 0;
    for (var i = 0; i < 90; i++) this.frame(1000 + i * 16.7);
  };

  TruchetHero.prototype.start = function () {
    var self = this;
    var hero = this.hero;
    var move = function (e) {
      var r = hero.getBoundingClientRect();
      self.pointer.x = (e.clientX - r.left) / r.width;
      self.pointer.y = (e.clientY - r.top) / r.height;
      self.pointer.active = true;
      self.pointer.last = performance.now();
    };
    hero.addEventListener('pointermove', move, { passive: true });
    hero.addEventListener('pointerdown', move, { passive: true });
    hero.addEventListener('pointerleave', function () { self.pointer.active = false; });
    var onResize = function () { self.resize(); if (self.onResize) self.onResize(); };
    if (window.ResizeObserver) new ResizeObserver(onResize).observe(hero);
    else window.addEventListener('resize', onResize);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { self.measurePanel(); });
    if (window.IntersectionObserver) {
      new IntersectionObserver(function (entries) { self.visible = entries[0].isIntersecting; }).observe(hero);
    }

    if (this.reducedMotion) {
      this.settle();
      return;
    }
    var loop = function (now) {
      if (self.visible && !document.hidden && hero.offsetParent !== null) self.frame(now);
      else self.last = 0;
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  };

  /** The settings window: a cog that opens a small panel. */
  function buildPanel(truchet) {
    var cog = document.getElementById('truchetSettingsToggle'), panel = document.getElementById('truchetSettings');
    if (!cog || !panel) return;
    var s = truchet.settings, html = '<h4>Truchet background</h4>';
    CONTROLS.forEach(function (c) {
      html += '<label class="truchet-row"><span>' + c.label + '</span><input type="range" id="truchet-' + c.id + '" min="' + c.min + '" max="' + c.max + '" step="' + c.step + '"><output id="truchet-' + c.id + '-out"></output></label>';
    });
    html += '<label class="truchet-row truchet-check"><span>Hide title</span><input type="checkbox" id="truchet-hide-title"></label>';
    html += '<button type="button" class="truchet-reset" id="truchet-reset">Reset</button>';
    panel.innerHTML = html;

    function show() {
      CONTROLS.forEach(function (c) {
        var v = c.id === 'tile' ? (s.tile || truchet.autoTile()) : s[c.id];
        document.getElementById('truchet-' + c.id).value = v;
        document.getElementById('truchet-' + c.id + '-out').textContent = c.step < 1 ? Number(v).toFixed(2) : v;
      });
    }
    CONTROLS.forEach(function (c) {
      document.getElementById('truchet-' + c.id).addEventListener('input', function (e) {
        s[c.id] = parseFloat(e.target.value);
        if (c.id === 'tile') truchet.resize();
        show();
        if (truchet.reducedMotion) truchet.settle();
      });
    });
    var hide = document.getElementById('truchet-hide-title');
    function setHidden(on) {
      truchet.titleHidden = on; hide.checked = on; document.documentElement.classList.toggle('title-hidden', on);
      if (truchet.reducedMotion) truchet.settle();
    }
    hide.addEventListener('change', function () { setHidden(hide.checked); });
    document.getElementById('truchet-reset').addEventListener('click', function () {
      truchet.reset(); truchet.resize(); setHidden(false); show();
      if (truchet.reducedMotion) truchet.settle();
    });

    function setOpen(open) { panel.hidden = !open; cog.setAttribute('aria-expanded', open ? 'true' : 'false'); if (open) show(); }
    cog.addEventListener('click', function (e) { e.stopPropagation(); setOpen(panel.hidden); });
    // a click or key inside the panel must not start the tutorial
    ['click', 'pointerdown', 'keydown'].forEach(function (type) { panel.addEventListener(type, function (e) { e.stopPropagation(); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });
    truchet.onResize = show;   // the fitted tile size follows the screen
    cog.hidden = false;
    show();
  }

  function init() {
    var hero = document.getElementById('heroSection');
    var canvas = document.getElementById('truchetHeroCanvas');
    if (!hero || !canvas) return;
    try {
      var t = new TruchetHero(hero, canvas);
      hero.classList.add('has-truchet');
      t.resize();
      t.start();
      buildPanel(t);
      window.truchetHero = t;
    } catch (err) {
      // No WebGL: the plain opening screen stays.
      canvas.style.display = 'none';
      if (window.console) console.warn('Truchet background not started:', err && err.message);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
