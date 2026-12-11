/**
 * ASCII Tiles: the opening screen's background.
 *
 * The same idea as the tutorial, in the browser:
 *   - every letter of the text is drawn once into a texture (the "stack"),
 *   - each cell of a grid picks one letter from a pattern,
 *   - the pattern is a diagonal ramp blended with moving noise,
 *   - the mouse paints a soft trail that fades, and the trail pushes the pattern along.
 *
 * No libraries. If WebGL is not available the opening screen stays plain.
 */
(function () {
  'use strict';

  var DEFAULTS = {
    text: 'TRUE FIASCO ',
    tileW: 20,          // the size of one cell, in screen pixels
    tileH: 20,
    blend: 0.75,        // 0 = diagonal text, 1 = noise
    brushSize: 0.18,    // radius, as a fraction of the screen height
    brushIntensity: 1,
    noiseAmp: 4,
    noiseSpeed: 0.5
  };
  var CONTROLS = [
    { id: 'tileW', label: 'Tile width (px)', min: 8, max: 80, step: 1 },
    { id: 'tileH', label: 'Tile height (px)', min: 8, max: 80, step: 1 },
    { id: 'blend', label: 'Diagonal / noise', min: 0, max: 1, step: 0.01 },
    { id: 'brushSize', label: 'Brush size', min: 0.02, max: 0.6, step: 0.01 },
    { id: 'brushIntensity', label: 'Brush intensity', min: 0, max: 2, step: 0.01 },
    { id: 'noiseAmp', label: 'Noise amp', min: 0, max: 10, step: 0.05 },
    { id: 'noiseSpeed', label: 'Noise speed', min: 0, max: 3, step: 0.01 }
  ];
  var MAX_CHARS = 64;
  var TRAIL_WIDTH = 256;      // the trail is soft, so a small buffer is enough
  var TRAIL_FADE_SECONDS = 1.4;

  var VERT = 'attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }';

  // Pass 1: the mouse trail. Fade what was there, then stamp a soft brush
  // along the line the mouse travelled since the last frame.
  var TRAIL_FRAG = [
    'precision mediump float;',
    'uniform sampler2D uPrev; uniform vec2 uSize; uniform vec2 uA; uniform vec2 uB;',
    'uniform float uActive; uniform float uRadius; uniform float uAspect; uniform float uDecay;',
    'void main(){',
    '  vec2 uv = gl_FragCoord.xy / uSize;',
    '  float v = max(0.0, texture2D(uPrev, uv).r * uDecay - 0.002);',
    '  vec2 s = vec2(uAspect, 1.0);',
    '  vec2 pa = (uv - uA) * s; vec2 ba = (uB - uA) * s;',
    '  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-6), 0.0, 1.0);',
    '  vec2 d = pa - ba * h;',
    '  float b = exp(-dot(d, d) / (uRadius * uRadius)) * uActive;',
    '  gl_FragColor = vec4(max(v, b), 0.0, 0.0, 1.0);',
    '}'
  ].join('\n');

  // Pass 2: the grid of letters, and the title as frosted glass in front of it.
  var MAIN_FRAG = [
    'precision highp float;',
    'uniform sampler2D uAtlas; uniform sampler2D uTrail; uniform sampler2D uTitle;',
    'uniform vec2 uRes; uniform vec2 uGrid; uniform vec2 uAtlasGrid; uniform vec2 uInset;',
    'uniform float uNum; uniform float uBlend; uniform float uNoiseAmp; uniform float uTz; uniform float uIntensity; uniform float uHasTitle; uniform float uQuiet; uniform float uTime;',
    'float hash(vec3 p){ p = fract(p * 0.3183099 + vec3(0.1, 0.2, 0.3)); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }',
    'float vnoise(vec3 x){',
    '  vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);',
    '  return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),',
    '             mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);',
    '}',
    'float fbm(vec3 p){ return (vnoise(p) * 0.57 + vnoise(p * 2.0 + 7.1) * 0.29 + vnoise(p * 4.0 + 13.7) * 0.14) * 2.0 - 1.0; }',
    // how bright the letter grid is at one point of the screen
    'float letters(vec2 uv){',
    '  vec2 g = uv * uGrid; vec2 cell = floor(g); vec2 cuv = fract(g);',
    '  vec2 centre = (cell + 0.5) / uGrid;',
    // the diagonal: one letter per cell along a row, and down a column
    '  float diagonal = (cell.x + (uGrid.y - 1.0 - cell.y)) / uNum;',
    '  float aspect = uRes.x / uRes.y;',
    '  float noise = 0.5 + uNoiseAmp * 0.5 * fbm(vec3(centre.x * aspect * 2.2, centre.y * 2.2, uTz));',
    '  float v = mix(diagonal, noise, uBlend) + texture2D(uTrail, centre).r * uIntensity;',
    // snap to one letter (the Limit TOP in the tutorial)
    '  float idx = min(floor(fract(v) * uNum), uNum - 1.0);',
    '  float col = mod(idx, uAtlasGrid.x); float row = floor(idx / uAtlasGrid.x);',
    '  vec2 c = clamp(cuv, uInset, 1.0 - uInset);',
    '  return texture2D(uAtlas, vec2((col + c.x) / uAtlasGrid.x, 1.0 - (row + 1.0 - c.y) / uAtlasGrid.y)).r;',
    '}',
    'void main(){',
    '  vec2 uv = gl_FragCoord.xy / uRes;',
    '  float trail = texture2D(uTrail, uv).r;',
    '  float glow = clamp(trail * (0.4 + uIntensity), 0.0, 1.0);',
    // keep the middle darker so the title stays readable
    '  vec2 m = (uv - 0.5) * vec2(1.0, 1.25);',
    '  float quiet = mix(1.0, mix(0.45, 1.0, smoothstep(0.12, 0.55, length(m))), uQuiet);',
    '  vec3 base = vec3(0.62, 0.68, 0.72) * 0.34 * quiet;',
    '  vec3 lit = vec3(0.35, 1.0, 1.0);',
    '  vec3 colour = mix(base, lit, glow) * letters(uv) + vec3(0.0, 0.05, 0.06) * glow * 0.6;',
    '  if (uHasTitle > 0.5) {',
    '    vec3 t = texture2D(uTitle, uv).rgb;',          // r: the title, g: a soft halo round it, b: the description
    '    vec2 px = 1.0 / uRes;',
    '    vec3 gold = vec3(1.0, 0.8, 0.2);',
    // the same slow sparkle the Tesseract title has
    '    vec2 st = (uv - 0.5) * 2.0; st.x *= uRes.x / uRes.y;',
    '    float sparkle = pow(max(sin(st.x * 15.0 + uTime * 3.0) * sin(st.y * 15.0 + uTime * 2.5), 0.0), 3.0);',
    '    float mask = t.r; float halo = t.g;',
    '    if (halo > 0.003) {',
    // what is behind the title, blurred, so the gold is not flat
    '      float blur = 0.0;',
    '      for (int k = 0; k < 8; k++) {',
    '        float a = float(k) * 0.7854 + 0.4;',
    '        float r = (mod(float(k), 2.0) < 0.5 ? 10.5 : 22.5) * max(1.0, uRes.y / 720.0);',
    '        blur += letters(uv + vec2(cos(a), sin(a)) * r * px);',
    '      }',
    '      blur = (blur + letters(uv)) / 9.0;',
    // a rim of light on the upper left edge
    '      float rim = clamp(mask - texture2D(uTitle, uv + vec2(-1.5, 1.5) * px).r, 0.0, 1.0);',
    // dark gold: 70% darker over plain black, 30% darker where there are grey letters behind
    '      float behind = clamp(blur * 3.5, 0.0, 1.0);',
    '      vec3 letter = gold * mix(0.30, 0.70, behind) + gold * glow * 1.5;',
    '      letter += vec3(1.0, 0.9, 0.3) * rim * (0.35 + 0.65 * glow);',
    '      letter += sparkle * 0.3 * vec3(1.0, 0.8, 0.4);',
    '      letter = mix(letter, vec3(1.0, 0.95, 0.62), glow * 0.55);',
    // the letters glow when what is behind them lights up
    '      colour += gold * max(halo - mask, 0.0) * (0.06 + 1.0 * glow);',
    '      colour = mix(colour, letter, mask);',
    '    }',
    // the description: a soft dark shadow behind it, then the same gold
    '    float shade = 0.0;',
    '    for (int k = 0; k < 8; k++) {',
    '      float a = float(k) * 0.7854;',
    '      float r = (mod(float(k), 2.0) < 0.5 ? 2.5 : 6.0) * max(1.0, uRes.y / 720.0);',
    '      shade += texture2D(uTitle, uv + vec2(cos(a), sin(a)) * r * px).b;',
    '    }',
    '    shade = clamp(shade / 8.0 * 2.2 + t.b, 0.0, 1.0);',
    '    colour *= 1.0 - 0.82 * shade;',
    '    if (t.b > 0.003) {',
    '      vec3 word = vec3(1.0, 0.86, 0.42) * (0.88 + 0.5 * glow) + sparkle * 0.25 * vec3(1.0, 0.8, 0.4);',
    '      word = mix(word, vec3(1.0, 0.97, 0.75), glow * 0.5);',
    '      colour = mix(colour, word, t.b);',
    '    }',
    '  }',
    '  gl_FragColor = vec4(colour, 1.0);',
    '}'
  ].join('\n');

  function AsciiHero(hero, canvas) {
    this.hero = hero;
    this.canvas = canvas;
    this.settings = {};
    this.reset();
    this.mouse = { x: 0.5, y: 0.5, px: 0.5, py: 0.5, active: 0, fresh: false };
    this.tz = 0;
    this.last = 0;
    this.atlasKey = '';
    this.reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  /** Back to the defaults. */
  AsciiHero.prototype.reset = function () {
    for (var k in DEFAULTS) this.settings[k] = DEFAULTS[k];
  };

  /**
   * How many cells fit the screen at the chosen tile size. The grid always
   * fills the screen edge to edge, so cells are near the tile size, not exactly it.
   */
  AsciiHero.prototype.grid = function () {
    var r = this.hero.getBoundingClientRect(), tw = Math.max(4, this.settings.tileW), th = Math.max(4, this.settings.tileH);
    return [Math.max(1, Math.round(r.width / tw)), Math.max(1, Math.round(r.height / th))];
  };

  AsciiHero.prototype.start = function () {
    var gl = this.canvas.getContext('webgl', { antialias: false, alpha: false, premultipliedAlpha: false });
    if (!gl) return false;
    this.gl = gl;
    this.trailProg = this.program(VERT, TRAIL_FRAG);
    this.mainProg = this.program(VERT, MAIN_FRAG);
    if (!this.trailProg || !this.mainProg) return false;

    var quad = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

    this.atlasTex = gl.createTexture();
    this.glyphCanvas = document.createElement('canvas');
    this.titleTex = gl.createTexture();
    this.titleCanvas = document.createElement('canvas');
    this.title = this.hero.querySelector('h1');
    this.description = this.hero.querySelector('h1 + p');
    this.resize();
    this.bind();
    var self = this;
    this.frame = function (t) { self.render(t); self.raf = requestAnimationFrame(self.frame); };
    this.raf = requestAnimationFrame(this.frame);
    return true;
  };

  AsciiHero.prototype.program = function (vs, fs) {
    var gl = this.gl, prog = gl.createProgram(), ok = true;
    [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(function (pair) {
      var s = gl.createShader(pair[0]);
      gl.shaderSource(s, pair[1]); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.error('ASCII hero shader:', gl.getShaderInfoLog(s)); ok = false; }
      gl.attachShader(prog, s);
    });
    gl.bindAttribLocation(prog, 0, 'p');
    gl.linkProgram(prog);
    if (!ok || !gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
    var uniforms = {}, n = gl.getProgramParameter(prog, gl.ACTIVE_UNIFORMS);
    for (var i = 0; i < n; i++) { var info = gl.getActiveUniform(prog, i); uniforms[info.name] = gl.getUniformLocation(prog, info.name); }
    return { prog: prog, u: uniforms };
  };

  AsciiHero.prototype.makeTarget = function (w, h) {
    var gl = this.gl, tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    var fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return { tex: tex, fbo: fbo };
  };

  AsciiHero.prototype.resize = function () {
    var gl = this.gl, rect = this.hero.getBoundingClientRect();
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = Math.max(2, Math.round(rect.width * dpr)), h = Math.max(2, Math.round(rect.height * dpr));
    if (w === this.canvas.width && h === this.canvas.height && this.trailA) return;
    this.canvas.width = w; this.canvas.height = h;
    this.trailW = TRAIL_WIDTH; this.trailH = Math.max(2, Math.round(TRAIL_WIDTH * h / w));
    if (this.trailA) [this.trailA, this.trailB].forEach(function (t) { gl.deleteTexture(t.tex); gl.deleteFramebuffer(t.fbo); });
    this.trailA = this.makeTarget(this.trailW, this.trailH);
    this.trailB = this.makeTarget(this.trailW, this.trailH);
    this.buildTitle();
  };

  /**
   * Draw the page's own title and description into a texture, letter for
   * letter where the browser put them, so the shader can draw them in gold.
   * Red is the title, green a soft halo round it, blue the description.
   * The real text stays in the page, unseen.
   */
  AsciiHero.prototype.buildTitle = function () {
    var gl = this.gl, hero = this.hero;
    this.hasTitle = false;
    if (!this.title || !document.createRange) return;
    var heroRect = hero.getBoundingClientRect();
    if (!heroRect.width || !heroRect.height) return;
    var scale = Math.min(this.canvas.width, 2048) / heroRect.width;
    var c = this.titleCanvas;
    c.width = Math.round(heroRect.width * scale); c.height = Math.round(heroRect.height * scale);
    var ctx = c.getContext('2d');
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, heroRect.width, heroRect.height);
    ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
    ctx.globalCompositeOperation = 'lighter';

    // every visible character of an element, with where its baseline starts
    function glyphsOf(el) {
      var cs = getComputedStyle(el), size = parseFloat(cs.fontSize);
      ctx.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + size + 'px ' + cs.fontFamily;
      var metrics = ctx.measureText('M');
      var ascent = metrics.fontBoundingBoxAscent || size * 0.8, descent = metrics.fontBoundingBoxDescent || size * 0.2;
      var out = [], range = document.createRange(), walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), node;
      while ((node = walker.nextNode())) {
        for (var i = 0; i < node.length; i++) {
          var ch = node.data.charAt(i);
          if (!ch.trim()) continue;
          range.setStart(node, i); range.setEnd(node, i + 1);
          var r = range.getBoundingClientRect();
          if (!r.width) continue;
          // the baseline sits where the font's ascent ends, inside the letter's own box
          var base = r.top + (r.height - (ascent + descent)) / 2 + ascent;
          out.push([cs.textTransform === 'uppercase' ? ch.toUpperCase() : ch, r.left - heroRect.left, base - heroRect.top]);
        }
      }
      return { glyphs: out, font: ctx.font, size: size };
    }
    function draw(set, colour, blur) {
      ctx.font = set.font; ctx.fillStyle = colour;
      ctx.shadowColor = blur ? colour : 'transparent'; ctx.shadowBlur = blur;
      set.glyphs.forEach(function (g) { ctx.fillText(g[0], g[1], g[2]); });
      ctx.shadowBlur = 0; ctx.shadowColor = 'transparent';
    }

    var title = glyphsOf(this.title);
    if (!title.glyphs.length) { ctx.globalCompositeOperation = 'source-over'; return; }
    draw(title, '#00ff00', title.size * 0.45 * scale);   // the halo
    draw(title, '#ff0000', 0);                           // the letters
    if (this.description) draw(glyphsOf(this.description), '#0000ff', 0);
    ctx.globalCompositeOperation = 'source-over';

    gl.bindTexture(gl.TEXTURE_2D, this.titleTex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    this.hasTitle = true;
  };

  /** Draw each letter once into a texture: the browser's version of the Texture 3D. */
  AsciiHero.prototype.buildAtlas = function () {
    var s = this.settings, gl = this.gl;
    var chars = Array.from(s.text || '').slice(0, MAX_CHARS);
    if (!chars.join('').trim()) chars = Array.from(DEFAULTS.text);
    var grid = this.grid();
    var gw = Math.min(160, Math.max(8, Math.ceil(this.canvas.width / grid[0])));
    var gh = Math.min(160, Math.max(8, Math.ceil(this.canvas.height / grid[1])));
    var key = chars.join('') + '|' + gw + '|' + gh;
    if (key === this.atlasKey) return;
    this.atlasKey = key;
    var cols = Math.ceil(Math.sqrt(chars.length)), rows = Math.ceil(chars.length / cols);
    var c = this.glyphCanvas; c.width = cols * gw; c.height = rows * gh;
    var ctx = c.getContext('2d');
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    var size = Math.floor(gh * 0.86);
    ctx.font = '700 ' + size + 'px Verdana, "DejaVu Sans", Arial, sans-serif';
    chars.forEach(function (ch, i) {
      var x = (i % cols) * gw, y = Math.floor(i / cols) * gh;
      var wide = ctx.measureText(ch).width, squeeze = Math.min(1, (gw * 0.92) / Math.max(wide, 1));
      ctx.save();
      ctx.beginPath(); ctx.rect(x, y, gw, gh); ctx.clip();
      ctx.translate(x + gw / 2, y + gh / 2 + size * 0.04); ctx.scale(squeeze, 1);
      ctx.fillText(ch, 0, 0);
      ctx.restore();
    });
    gl.bindTexture(gl.TEXTURE_2D, this.atlasTex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    this.atlas = { num: chars.length, cols: cols, rows: rows, gw: gw, gh: gh };
  };

  AsciiHero.prototype.bind = function () {
    var self = this, hero = this.hero, m = this.mouse;
    function move(e) {
      var r = hero.getBoundingClientRect();
      m.x = (e.clientX - r.left) / r.width; m.y = 1 - (e.clientY - r.top) / r.height;
      if (!m.active) { m.px = m.x; m.py = m.y; }
      m.active = 1; m.fresh = true;
    }
    hero.addEventListener('pointermove', move, { passive: true });
    hero.addEventListener('pointerdown', move, { passive: true });
    hero.addEventListener('pointerleave', function () { m.active = 0; });
    if (window.ResizeObserver) new ResizeObserver(function () { self.resize(); self.buildTitle(); }).observe(hero);
    else window.addEventListener('resize', function () { self.resize(); self.buildTitle(); });
    // the title's font arrives after the page: draw the glass again once it has
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { self.buildTitle(); });
  };

  AsciiHero.prototype.render = function (now) {
    // nothing to draw while the tutorial is open or the tab is in the background
    if (document.hidden || window.tutorialOpen || !this.hero.offsetParent) { this.last = now; return; }
    var gl = this.gl, s = this.settings, m = this.mouse;
    var dt = Math.min(0.1, Math.max(0, (now - (this.last || now)) / 1000));
    this.last = now;
    if (!this.reducedMotion) this.tz += dt * s.noiseSpeed * 0.3;
    this.buildAtlas();

    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    // pass 1: the trail, from one buffer into the other
    var t = this.trailProg;
    gl.useProgram(t.prog);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.trailB.fbo);
    gl.viewport(0, 0, this.trailW, this.trailH);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.trailA.tex);
    gl.uniform1i(t.u.uPrev, 0);
    gl.uniform2f(t.u.uSize, this.trailW, this.trailH);
    gl.uniform2f(t.u.uA, m.px, m.py);
    gl.uniform2f(t.u.uB, m.x, m.y);
    gl.uniform1f(t.u.uActive, m.active);
    gl.uniform1f(t.u.uRadius, s.brushSize);
    gl.uniform1f(t.u.uAspect, this.canvas.width / this.canvas.height);
    gl.uniform1f(t.u.uDecay, Math.exp(-dt / TRAIL_FADE_SECONDS));
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    m.px = m.x; m.py = m.y;
    var swap = this.trailA; this.trailA = this.trailB; this.trailB = swap;

    // pass 2: the letters
    var p = this.mainProg, a = this.atlas;
    gl.useProgram(p.prog);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.atlasTex);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.trailA.tex);
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, this.titleTex);
    gl.uniform1i(p.u.uAtlas, 0); gl.uniform1i(p.u.uTrail, 1); gl.uniform1i(p.u.uTitle, 2);
    gl.uniform1f(p.u.uHasTitle, this.hasTitle && !this.titleHidden ? 1 : 0);
    gl.uniform1f(p.u.uQuiet, this.titleHidden ? 0 : 1);
    gl.uniform1f(p.u.uTime, this.reducedMotion ? 0 : (now / 1000) % 1000);
    gl.uniform2f(p.u.uRes, this.canvas.width, this.canvas.height);
    var grid = this.grid();
    gl.uniform2f(p.u.uGrid, grid[0], grid[1]);
    gl.uniform2f(p.u.uAtlasGrid, a.cols, a.rows);
    gl.uniform2f(p.u.uInset, 0.5 / a.gw, 0.5 / a.gh);
    gl.uniform1f(p.u.uNum, a.num);
    gl.uniform1f(p.u.uBlend, s.blend);
    gl.uniform1f(p.u.uNoiseAmp, s.noiseAmp);
    gl.uniform1f(p.u.uTz, this.tz);
    gl.uniform1f(p.u.uIntensity, s.brushIntensity);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };

  /** The settings window: a cog that opens a small panel. */
  function buildPanel(heroEl, ascii) {
    var cog = document.getElementById('asciiSettingsToggle'), panel = document.getElementById('asciiSettings');
    if (!cog || !panel) return;
    var s = ascii.settings, html = '<h4>ASCII background</h4>';
    html += '<label class="ascii-row ascii-text"><span>Text</span><input type="text" id="ascii-text" maxlength="' + MAX_CHARS + '" autocomplete="off" spellcheck="false"></label>';
    CONTROLS.forEach(function (c) {
      html += '<label class="ascii-row"><span>' + c.label + '</span><input type="range" id="ascii-' + c.id + '" min="' + c.min + '" max="' + c.max + '" step="' + c.step + '"><output id="ascii-' + c.id + '-out"></output></label>';
    });
    html += '<label class="ascii-row ascii-check"><span>Hide title</span><input type="checkbox" id="ascii-hide-title"></label>';
    html += '<button type="button" class="ascii-reset" id="ascii-reset">Reset</button>';
    panel.innerHTML = html;

    var text = document.getElementById('ascii-text');
    function show() {
      text.value = s.text;
      CONTROLS.forEach(function (c) {
        document.getElementById('ascii-' + c.id).value = s[c.id];
        document.getElementById('ascii-' + c.id + '-out').textContent = c.step < 1 ? Number(s[c.id]).toFixed(2) : s[c.id];
      });
    }
    text.addEventListener('input', function () { s.text = text.value; });
    CONTROLS.forEach(function (c) {
      document.getElementById('ascii-' + c.id).addEventListener('input', function (e) { s[c.id] = parseFloat(e.target.value); show(); });
    });
    var hide = document.getElementById('ascii-hide-title');
    function setHidden(on) { ascii.titleHidden = on; hide.checked = on; document.documentElement.classList.toggle('title-hidden', on); }
    hide.addEventListener('change', function () { setHidden(hide.checked); });
    document.getElementById('ascii-reset').addEventListener('click', function () { ascii.reset(); setHidden(false); show(); });

    function setOpen(open) { panel.hidden = !open; cog.setAttribute('aria-expanded', open ? 'true' : 'false'); }
    cog.addEventListener('click', function (e) { e.stopPropagation(); setOpen(panel.hidden); });
    // a click or key inside the panel must not start the tutorial
    ['click', 'pointerdown', 'keydown'].forEach(function (type) { panel.addEventListener(type, function (e) { e.stopPropagation(); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });
    cog.hidden = false;
    show();
  }

  function init() {
    var hero = document.getElementById('heroSection'), canvas = document.getElementById('asciiHeroCanvas');
    if (!hero || !canvas) return;
    var ascii = new AsciiHero(hero, canvas);
    var ok = false;
    try { ok = ascii.start(); } catch (error) { console.error('The ASCII background failed to start:', error); }
    if (!ok) { canvas.remove(); return; }
    hero.classList.add('has-ascii');
    if (ascii.hasTitle) hero.classList.add('has-glass-title');
    buildPanel(hero, ascii);
    window.asciiHero = ascii;
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
