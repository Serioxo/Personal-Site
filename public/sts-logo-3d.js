/*!
 * <sts-logo-3d> — spinning voxel (3D pixel) Serio Technical Solutions logo
 * Zero dependencies. Drop in with:
 *   <script src="sts-logo-3d.js" defer></script>
 *   <sts-logo-3d style="width:256px;height:256px"></sts-logo-3d>
 *
 * Attributes (all optional):
 *   resolution  internal render size in pixels; lower = chunkier   (default 128)
 *   speed       spin speed in degrees per second; 0 = still        (default 60)
 *   tilt        forward tilt in degrees                            (default 14)
 *   depth       logo thickness in voxels                           (default 4)
 *   outline     outline colour, or "none"                          (default #1b0736)
 *   dither      "off" to disable the retro ordered-dither shading  (default on)
 *   interactive "off" to disable drag-to-spin                      (default on)
 *   backside    "mirror" to show the true mirrored back; by default
 *               the logo reads correctly from both sides            (default logo)
 */
(function () {
  'use strict';

  // 40-column voxel map sampled from the logo.
  // '.' empty · '0'-'5' face colours (dark → light) · 'a','b' recessed shadow bands
  var PALETTE = ["#7d19c9", "#821ece", "#8722d4", "#8d27da", "#932de1", "#9932e8"];
  var SHADOW = ["#6d14b3", "#7f1bcd"];
  var ROWS = [
    '...........222111111110000000000........',
    '..........22222111111110000000000.......',
    '..........2222221111111100000000........',
    '.........222222.........................',
    '.........322............................',
    '........333.............................',
    '........33..............................',
    '.......33........aaaaaaaaaaaaaaaaaaaaaa.',
    '.......3.......aaaaaaaaaaaaaaaaaaaaaaaaa',
    '......33......aa122222222111111100000000',
    '......44......b333222222221111111100000.',
    '.....444.....a3333322222222111111110000.',
    '.....443.....b3333332222222211111111000.',
    '....444b.....2333333322222222111111110..',
    '....4443......333333332222222221111111..',
    '...54444b...................222211111...',
    '...55444bbbb...................221111...',
    '...555444bbbbbbaaaaaaaaaaa......2211....',
    '..555554443bbbbbbbbbbbaaaaa.....2221....',
    '..55555554444444444333333ba.....222.....',
    '.5555555554444444444333333b.....222.....',
    '.5555555555444444444433333......22......',
    '55555555555544444444443333......22......',
    '5555555555555444444444433.......3.......',
    '.5555555555555544444444........b3.......',
    '..............................a2........',
    '.............................ab3........',
    '............................ab3.........',
    '.........................bbab33.........',
    '........bbbbbbbbbbbbbbbbbbbb444.........',
    '.......bbbbbbbbbbbbbbbbbb34444..........',
    '........555555555555555444444...........'
  ];

  var BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hexToRgb(h) {
    var n = parseInt(h.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  // ---- Build voxel mesh once (exposed faces only) -------------------------
  function buildMesh(depth) {
    var H = ROWS.length, W = ROWS[0].length;
    var full = Math.max(2, depth | 0), half = full / 2;
    var inset = full >= 4 ? 1 : 0;               // shadow bands sit 1 voxel deeper
    var filled = {}, cols = [];
    function key(x, y, z) { return x + ',' + y + ',' + z; }
    for (var j = 0; j < H; j++) {
      for (var i = 0; i < W; i++) {
        var ch = ROWS[j][i];
        if (ch === '.') continue;
        var isShadow = ch === 'a' || ch === 'b';
        var hex = isShadow ? SHADOW[ch === 'a' ? 0 : 1] : PALETTE[+ch];
        var z0 = isShadow ? inset : 0, z1 = isShadow ? full - inset : full;
        for (var z = z0; z < z1; z++) filled[key(i, j, z)] = 1;
        cols.push({ i: i, j: j, z0: z0, z1: z1, rgb: hexToRgb(hex) });
      }
    }
    // face definitions: normal + 4 corners (unit cube offsets)
    var FACES = [
      { n: [0, 0, 1],  d: [0, 0, 1],  v: [[0,0,1],[1,0,1],[1,1,1],[0,1,1]] },
      { n: [0, 0, -1], d: [0, 0, -1], v: [[0,0,0],[0,1,0],[1,1,0],[1,0,0]] },
      { n: [1, 0, 0],  d: [1, 0, 0],  v: [[1,0,0],[1,1,0],[1,1,1],[1,0,1]] },
      { n: [-1, 0, 0], d: [-1, 0, 0], v: [[0,0,0],[0,0,1],[0,1,1],[0,1,0]] },
      { n: [0, 1, 0],  d: [0, -1, 0], v: [[0,1,0],[0,1,1],[1,1,1],[1,1,0]] }, // up (row above)
      { n: [0, -1, 0], d: [0, 1, 0],  v: [[0,0,0],[1,0,0],[1,0,1],[0,0,1]] }  // down
    ];
    var faces = [];
    cols.forEach(function (c) {
      for (var z = c.z0; z < c.z1; z++) {
        FACES.forEach(function (f) {
          if (filled[key(c.i + f.d[0], c.j + f.d[1], z + f.d[2])]) return;
          var pts = f.v.map(function (o) {
            // world: x right, y up, z toward viewer; centred on origin
            return [c.i + o[0] - W / 2, H / 2 - c.j - (1 - o[1]), z + o[2] - half];
          });
          faces.push({ n: f.n, p: pts, rgb: c.rgb });
        });
      }
    });
    return { faces: faces, extent: Math.max(W, H) / 2 };
  }

  // ---- Element -------------------------------------------------------------
  var Base = typeof HTMLElement !== 'undefined' ? HTMLElement : function () {};

  class StsLogo3D extends Base {
    static get observedAttributes() {
      return ['resolution', 'speed', 'tilt', 'depth', 'outline', 'dither', 'interactive', 'backside'];
    }

    constructor() {
      super();
      var root = this.attachShadow({ mode: 'open' });
      root.innerHTML =
        '<style>:host{display:inline-block;width:256px;height:256px;touch-action:pan-y}' +
        'canvas{width:100%;height:100%;display:block;image-rendering:pixelated;' +
        'image-rendering:crisp-edges;cursor:grab}canvas.drag{cursor:grabbing}</style>' +
        '<canvas part="canvas" role="img" aria-label="Serio Technical Solutions logo"></canvas>';
      this._canvas = root.querySelector('canvas');
      this._ctx = this._canvas.getContext('2d');
      this._angle = 0.6;
      this._vel = 0;          // extra angular velocity from dragging (rad/s)
      this._visible = true;
      this._last = 0;
      this._tick = this._tick.bind(this);
    }

    connectedCallback() {
      this._setup();
      var self = this;
      this._reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if ('IntersectionObserver' in window) {
        this._io = new IntersectionObserver(function (e) {
          self._visible = e[0].isIntersecting;
          if (self._visible) self._start();
        });
        this._io.observe(this);
      }
      this._bindDrag();
      this._render();
      this._start();
    }

    disconnectedCallback() {
      cancelAnimationFrame(this._raf); this._raf = 0;
      if (this._io) this._io.disconnect();
    }

    attributeChangedCallback() {
      if (this.isConnected) { this._setup(); this._render(); this._start(); }
    }

    _num(name, def) {
      var v = parseFloat(this.getAttribute(name));
      return isFinite(v) ? v : def;
    }

    _setup() {
      var res = Math.max(32, Math.min(512, this._num('resolution', 128) | 0));
      var depth = Math.max(2, Math.min(12, this._num('depth', 4) | 0));
      if (!this._mesh || this._depth !== depth) { this._mesh = buildMesh(depth); this._depth = depth; }
      if (this._res !== res) {
        this._res = res;
        this._canvas.width = this._canvas.height = res;
        this._img = this._ctx.createImageData(res, res);
        this._zbuf = new Float32Array(res * res);
      }
      this._speed = this._num('speed', 60) * Math.PI / 180;
      this._tilt = this._num('tilt', 14) * Math.PI / 180;
      var ol = this.getAttribute('outline');
      this._outline = ol === 'none' ? null : hexToRgb(ol && ol[0] === '#' && ol.length === 7 ? ol : '#1b0736');
      this._dither = this.getAttribute('dither') !== 'off';
      this._interactive = this.getAttribute('interactive') !== 'off';
      this._twoSided = this.getAttribute('backside') !== 'mirror';
    }

    _bindDrag() {
      if (this._dragBound) return;
      this._dragBound = true;
      var self = this, c = this._canvas, lastX = 0, lastT = 0, dragging = false;
      c.addEventListener('pointerdown', function (e) {
        if (!self._interactive) return;
        dragging = true; lastX = e.clientX; lastT = performance.now();
        c.setPointerCapture(e.pointerId); c.classList.add('drag');
        self._vel = 0; self._dragging = true;
      });
      c.addEventListener('pointermove', function (e) {
        if (!dragging) return;
        var now = performance.now(), dx = e.clientX - lastX;
        var rad = dx / Math.max(1, c.clientWidth) * Math.PI * 1.5;
        self._angle += rad;
        var dt = Math.max(1, now - lastT) / 1000;
        self._vel = rad / dt - (self._reduced ? 0 : self._speed);
        lastX = e.clientX; lastT = now;
        self._render(); self._start();
      });
      function end(e) {
        if (!dragging) return;
        dragging = false; self._dragging = false; c.classList.remove('drag');
        if (performance.now() - lastT > 80) self._vel = 0;
        self._start();
      }
      c.addEventListener('pointerup', end);
      c.addEventListener('pointercancel', end);
    }

    _start() {
      if (!this._raf && this._visible && this.isConnected) {
        this._last = 0;
        this._raf = requestAnimationFrame(this._tick);
      }
    }

    _tick(t) {
      this._raf = 0;
      var dt = this._last ? Math.min(0.1, (t - this._last) / 1000) : 0;
      this._last = t;
      var spin = this._reduced ? 0 : this._speed;
      if (!this._dragging) {
        this._angle += (spin + this._vel) * dt;
        this._vel *= Math.pow(0.04, dt);        // inertia decays after a flick
        if (Math.abs(this._vel) < 0.01) this._vel = 0;
      }
      this._render();
      var moving = spin !== 0 || this._vel !== 0 || this._dragging;
      if (moving && this._visible) this._raf = requestAnimationFrame(this._tick);
    }

    _render() {
      var R = this._res, img = this._img, px = img.data, zb = this._zbuf;
      px.fill(0); zb.fill(0);
      var mesh = this._mesh, ext = mesh.extent;
      var ca = Math.cos(this._angle), sa = Math.sin(this._angle);
      var fx = this._twoSided && ca < 0 ? -1 : 1;  // mirror the model while its back faces us
      var ct = Math.cos(this._tilt), st = Math.sin(this._tilt);
      var camD = ext * 4.2;                                   // camera distance
      var scale = (R * 0.47) / ext * (camD - ext) / camD;     // fit with margin
      var cx = R / 2, cy = R / 2;
      // light fixed relative to the viewer (upper-left, in front)
      var L = [-0.45, 0.6, 0.66], ll = Math.hypot(L[0], L[1], L[2]);
      L = [L[0] / ll, L[1] / ll, L[2] / ll];
      var dither = this._dither;

      function rot(p) { // spin about Y, then tilt about X
        var px0 = p[0] * fx;
        var x = px0 * ca + p[2] * sa, z = -px0 * sa + p[2] * ca, y = p[1];
        return [x, y * ct - z * st, y * st + z * ct];
      }
      var sx = new Float32Array(4), sy = new Float32Array(4), iz = new Float32Array(4);

      for (var f = 0; f < mesh.faces.length; f++) {
        var face = mesh.faces[f];
        var n = rot(face.n);
        var r0 = rot(face.p[0]);
        // back-face cull: camera at (0,0,camD)
        if (n[0] * -r0[0] + n[1] * -r0[1] + n[2] * (camD - r0[2]) <= 0) continue;
        for (var k = 0; k < 4; k++) {
          var r = k === 0 ? r0 : rot(face.p[k]);
          var w = camD / (camD - r[2]);
          sx[k] = cx + r[0] * scale * w;
          sy[k] = cy - r[1] * scale * w;
          iz[k] = 1 / (camD - r[2]);
        }
        var lam = n[0] * L[0] + n[1] * L[1] + n[2] * L[2];
        var shade = 0.5 + 0.62 * Math.max(0, lam) + 0.12 * Math.max(0, n[2]);
        var rgb = face.rgb;
        tri(0, 1, 2); tri(0, 2, 3);
      }

      function tri(a, b, c) {
        var x0 = sx[a], y0 = sy[a], x1 = sx[b], y1 = sy[b], x2 = sx[c], y2 = sy[c];
        var area = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0);
        if (Math.abs(area) < 1e-6) return;
        var minX = Math.max(0, Math.floor(Math.min(x0, x1, x2)));
        var maxX = Math.min(R - 1, Math.ceil(Math.max(x0, x1, x2)));
        var minY = Math.max(0, Math.floor(Math.min(y0, y1, y2)));
        var maxY = Math.min(R - 1, Math.ceil(Math.max(y0, y1, y2)));
        var inv = 1 / area, eps = -1e-4;
        for (var y = minY; y <= maxY; y++) {
          var py = y + 0.5;
          for (var x = minX; x <= maxX; x++) {
            var pxx = x + 0.5;
            var w0 = ((x1 - pxx) * (y2 - py) - (x2 - pxx) * (y1 - py)) * inv;
            var w1 = ((x2 - pxx) * (y0 - py) - (x0 - pxx) * (y2 - py)) * inv;
            var w2 = 1 - w0 - w1;
            if (w0 < eps || w1 < eps || w2 < eps) continue;
            var z = w0 * iz[a] + w1 * iz[b] + w2 * iz[c];
            var idx = y * R + x;
            if (z <= zb[idx]) continue;
            zb[idx] = z;
            var s = shade;
            if (dither) { // retro ordered dither into ~10% steps
              var q = 0.1, th = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
              s = Math.floor(s / q + th) * q;
            }
            var o = idx * 4;
            px[o] = Math.min(255, rgb[0] * s);
            px[o + 1] = Math.min(255, rgb[1] * s);
            px[o + 2] = Math.min(255, rgb[2] * s);
            px[o + 3] = 255;
          }
        }
      }

      // 1-pixel sprite outline around the silhouette
      var oc = this._outline;
      if (oc) {
        for (var y = 0; y < R; y++) {
          for (var x = 0; x < R; x++) {
            var i4 = (y * R + x) * 4;
            if (px[i4 + 3] === 255) continue;
            if ((x > 0 && px[i4 - 1] === 255) || (x < R - 1 && px[i4 + 7] === 255) ||
                (y > 0 && px[i4 - R * 4 + 3] === 255) || (y < R - 1 && px[i4 + R * 4 + 3] === 255)) {
              px[i4] = oc[0]; px[i4 + 1] = oc[1]; px[i4 + 2] = oc[2]; px[i4 + 3] = 254;
            }
          }
        }
      }
      this._ctx.putImageData(img, 0, 0);
    }
  }

  if (typeof customElements !== 'undefined' && !customElements.get('sts-logo-3d')) {
    customElements.define('sts-logo-3d', StsLogo3D);
  }
})();
