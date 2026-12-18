/* GRAV1 astral object: a faceted crystal with orbit rings, drawn live. It is the page's jewel: scroll zooms it in and slides it left.
   window.grav1Dive() sends it spinning into the briefing. */
(function () {
  var c = document.getElementById('jewel'); if (!c) return;
  c.play = function () { return Promise.resolve(); }; c.paused = false;
  var W = 1600, H = 900; c.width = W; c.height = H;
  var g = c.getContext('2d'), reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var stars = []; for (var i = 0; i < 260; i++) stars.push([Math.random() * W, Math.random() * H, Math.random() * 1.4 + .3, Math.random() * 6.28]);
  // crystal: apex, 6 upper, 6 lower, apex (a cut gem)
  var V = [[0, -1.25, 0]], n = 6, k;
  for (k = 0; k < n; k++) { var a = k / n * 6.2832; V.push([Math.cos(a) * .85, -.35, Math.sin(a) * .85]); }
  for (k = 0; k < n; k++) { var b = (k + .5) / n * 6.2832; V.push([Math.cos(b) * .95, .2, Math.sin(b) * .95]); }
  V.push([0, 1.35, 0]);
  var F = [];
  for (k = 0; k < n; k++) { F.push([0, 1 + k, 1 + (k + 1) % n]); F.push([1 + k, 7 + k, 7 + (k + n - 1) % n]); F.push([1 + k, 1 + (k + 1) % n, 7 + k]); F.push([13, 7 + k, 7 + (k + 1) % n]); }
  var rings = [[2.2, .55, .35, 0, 1], [2.9, 1.05, -.25, 1.2, -.8], [3.5, .15, .8, 2.1, .55]];
  function rot(p, ax, ay, az) {
    var x = p[0], y = p[1], z = p[2], t;
    t = y * Math.cos(ax) - z * Math.sin(ax); z = y * Math.sin(ax) + z * Math.cos(ax); y = t;
    t = x * Math.cos(ay) + z * Math.sin(ay); z = -x * Math.sin(ay) + z * Math.cos(ay); x = t;
    t = x * Math.cos(az) - y * Math.sin(az); y = x * Math.sin(az) + y * Math.cos(az); x = t;
    return [x, y, z];
  }
  var S0 = 235, t0 = performance.now(), dive = 0, diving = false, dstart = 0, flash = null, done = false;
  function proj(p, s) { var f = 6 / (6 + p[2] * .7); return [W / 2 + p[0] * s * f, H / 2 + p[1] * s * f, f]; }
  function draw(now) { try { frame(now); } catch (e) { if (window.console) console.warn('jewel', e); } requestAnimationFrame(draw); }
  function frame(now) {
    var t = (now - t0) / 1000;
    if (diving) { dive = Math.min(1, (now - dstart) / 4200); if (dive >= 1 && !done) { done = true; location.href = 'presentation/'; } }
    var d = dive * dive, spin = 1 + d * 14, s = S0 * (1 + d * d * 22);
    g.clearRect(0, 0, W, H);
    var gl = g.createRadialGradient(W / 2, H / 2, 10, W / 2, H / 2, 520 * (1 + d * 3));
    gl.addColorStop(0, 'rgba(190,160,255,' + (.55 + d * .4) + ')'); gl.addColorStop(.4, 'rgba(110,70,220,.22)'); gl.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gl; g.fillRect(W / 2 - 700, H / 2 - 700, 1400, 1400);
    stars.forEach(function (q) { g.globalAlpha = .35 + .35 * Math.sin(t * 1.3 + q[3]); g.fillStyle = '#fff'; g.fillRect(q[0], q[1], q[2], q[2]); }); g.globalAlpha = 1;
    var ph = reduce ? 0 : t * .35 * spin, tilt = -.35 + Math.sin(t * .2) * .08 + d * 1.1;
    // rings behind, crystal, rings in front
    function ringsPass(front) {
      rings.forEach(function (r, ri) {
        var pts = [], N = 120, i, p, q;
        for (i = 0; i <= N; i++) {
          var a = i / N * 6.2832; p = [Math.cos(a) * r[0], 0, Math.sin(a) * r[0] * .62];
          p = rot(p, r[1] + ph * .15 * r[4], ph * .5 * r[4] + r[3], r[2] + tilt * .3); pts.push(p);
        }
        for (i = 0; i < N; i++) {
          var z = (pts[i][2] + pts[i + 1][2]) / 2; if ((z > 0) !== front) continue;
          var A = proj(pts[i], s * .72), B = proj(pts[i + 1], s * .72);
          g.strokeStyle = ri === 1 ? 'rgba(255,209,102,' + (.45 + .4 * (front ? 1 : .3)) + ')' : 'rgba(210,200,255,' + (.35 + .45 * (front ? 1 : .3)) + ')';
          g.lineWidth = front ? 3 : 1.6; g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.stroke();
          if (i % 6 === 0) { var C = proj(pts[i], s * .72 * 1.04); g.lineWidth = 1; g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(C[0], C[1]); g.stroke(); }
        }
        // a small body riding the ring
        var u = (t * .18 * (ri + 1) * spin + ri) % 1, bi = Math.floor(u * N), bp = pts[bi]; if ((bp[2] > 0) === front) {
          var P = proj(bp, s * .72), gr = g.createRadialGradient(P[0], P[1], 0, P[0], P[1], 18);
          gr.addColorStop(0, ri === 1 ? 'rgba(255,230,160,1)' : 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
          g.fillStyle = gr; g.fillRect(P[0] - 18, P[1] - 18, 36, 36);
        }
      });
    }
    ringsPass(false);
    var ay = reduce ? .6 : t * .45 * spin, P = V.map(function (v) { return rot(v, tilt, ay, .18); }), faces = F.map(function (f) {
      var a = P[f[0]], b = P[f[1]], c2 = P[f[2]], ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c2[0] - a[0], vy = c2[1] - a[1], vz = c2[2] - a[2];
      var nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = Math.hypot(nx, ny, nz) || 1;
      return { f: f, z: (a[2] + b[2] + c2[2]) / 3, n: [nx / l, ny / l, nz / l] };
    }).sort(function (a, b) { return b.z - a.z; });
    faces.forEach(function (o) {
      var L = Math.max(0, o.n[0] * -.4 + o.n[1] * -.6 + o.n[2] * -.7), sp = Math.pow(Math.max(0, o.n[2] * -1), 6);
      var pa = proj(P[o.f[0]], s), pb = proj(P[o.f[1]], s), pc = proj(P[o.f[2]], s), hue = 250 + (o.n[0] + o.n[1]) * 40;
      g.beginPath(); g.moveTo(pa[0], pa[1]); g.lineTo(pb[0], pb[1]); g.lineTo(pc[0], pc[1]); g.closePath();
      g.fillStyle = 'hsla(' + hue + ',' + (60 + L * 30) + '%,' + (30 + L * 55 + sp * 20) + '%,' + (.42 + L * .4) + ')'; g.fill();
      g.strokeStyle = 'rgba(255,255,255,' + (.35 + L * .5) + ')'; g.lineWidth = 1.6; g.stroke();
    });
    var cg = g.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, 120 * (1 + d * 10));
    cg.addColorStop(0, 'rgba(255,255,255,' + (.95) + ')'); cg.addColorStop(.35, 'rgba(210,190,255,.45)'); cg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = cg; g.fillRect(W / 2 - 700, H / 2 - 700, 1400, 1400);
    ringsPass(true);
    if (diving) { if (!flash) { flash = document.createElement('div'); flash.style.cssText = 'position:fixed;inset:0;z-index:2000;background:#fff;opacity:0;pointer-events:none'; document.body.appendChild(flash); } flash.style.opacity = Math.max(0, (dive - .72) / .28); }
  }
  requestAnimationFrame(draw);
  window.grav1Dive = function () {
    if (diving) return; diving = true; dstart = performance.now();
    document.getElementById('stage').classList.add('diving');
    var sh = document.getElementById('shade'); if (sh) sh.style.opacity = 0;
    document.querySelectorAll('main, nav').forEach(function (e) { e.style.transition = 'opacity 1.2s'; e.style.opacity = 0; });
  };
})();
