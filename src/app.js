(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var all = function (sel, root) { return [].slice.call((root || document).querySelectorAll(sel)); };
  var norm = function (s) { return (s || "").normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase(); };
  function readJSON(id) { try { return JSON.parse($(id).textContent); } catch (e) { return null; } }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }

  /* theme: system by default, remembered per viewer */
  var tb = $("theme-btn"), root = document.documentElement;
  function isDark() { var t = root.dataset.theme; return t ? t === "dark" : !window.matchMedia("(prefers-color-scheme: light)").matches; }
  function label() { if (tb) tb.textContent = isDark() ? "Daylight" : "Night"; }
  if (tb) { label(); tb.addEventListener("click", function () { var n = isDark() ? "light" : "dark"; root.dataset.theme = n; store("finale-theme", n); label(); }); }

  /* reading progress */
  var pr = $("progress");
  if (pr) window.addEventListener("scroll", function () {
    var h = document.documentElement, max = h.scrollHeight - h.clientHeight;
    pr.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + "%";
  }, { passive: true });

  /* footnotes: hover or focus shows the source title */
  all("sup.fn a").forEach(function (a) {
    var li = $("src-" + a.dataset.n); if (li) a.title = li.textContent.trim();
  });

  /* chip groups + search filter helper */
  function filter(input, chipsSel, items, attrS, attrK) {
    var q = $(input), k = "", chips = all(chipsSel);
    function go() {
      var t = norm(q ? q.value.trim() : ""), n = 0;
      items.forEach(function (el) {
        var m = (!t || norm(el.dataset[attrS] || el.textContent).indexOf(t) > -1) && (!k || el.dataset[attrK] === k);
        el.classList.toggle("hide", !m); if (m) n++;
      });
      return n;
    }
    chips.forEach(function (b) { b.addEventListener("click", function () { k = b.dataset[attrK]; chips.forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); }); after(go()); }); });
    var cnt = null, after = function (n) { if (cnt) cnt.textContent = n + " of " + items.length; };
    if (q) q.addEventListener("input", function () { after(go()); });
    return function (c) { cnt = c; after(go()); };
  }
  [["co", "#colors"], ["sh", "#shells"], ["ef", "#effects"], ["la", "#laws"], ["in", "#incidents"]].forEach(function (t) {
    var rows = all("#" + t[0] + "-list tr");
    if (rows.length) filter(t[0] + "-q", t[1] + " .chips button", rows, "s", "k")($(t[0] + "-cnt"));
  });
  var gl = all("#gl-list li");
  if (gl.length) filter("gl-q", "#glossary .chips button", gl, "s", "x")(null);
  var tl = all("#tl-list li");
  if (tl.length) filter(null, "#timeline .chips button", tl, "s", "era")(null);

  /* fire control: pick an element and a shell, fire, and the burst blooms in that element's color */
  var cv = $("sky");
  if (cv && cv.getContext) {
    var ctx = cv.getContext("2d"), W = 0, H = 0, D = 1, parts = [], rockets = [], stars = [];
    var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches, running = false;
    var color = "#ff2d3a", elName = "Strontium", elLabel = "red", shell = "peony", read = $("lt-read");
    function size() {
      var r = cv.getBoundingClientRect(); D = Math.min(2, window.devicePixelRatio || 1);
      W = cv.width = Math.max(2, Math.round(r.width * D)); H = cv.height = Math.max(2, Math.round(r.height * D));
      stars = []; for (var i = 0; i < 60; i++) stars.push([Math.random() * W, Math.random() * H * .8, Math.random() * 1.2 * D + .3]);
    }
    function rgb(h) { var n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
    function burst(x, y) {
      var c = rgb(color), n = shell === "ring" ? 64 : shell === "crossette" ? 18 : 90, sp = Math.min(W, H) * (shell === "willow" ? .0065 : .0085);
      for (var i = 0; i < n; i++) {
        var a = shell === "ring" ? (i / n) * Math.PI * 2 : Math.random() * Math.PI * 2, v = shell === "ring" ? sp : sp * (.35 + Math.random() * .75);
        var vx = Math.cos(a) * v, vy = Math.sin(a) * v * (shell === "ring" ? .45 : 1);
        parts.push({ x: x, y: y, vx: vx, vy: vy, life: 1, decay: shell === "willow" ? .0055 : .008 + Math.random() * .005, c: shell === "willow" ? [255, 196, 90] : c, g: shell === "willow" ? .012 : .028, split: shell === "crossette" ? 1 : 0, drag: shell === "willow" ? .985 : .975 });
      }
    }
    function fire() {
      if (!W) size();
      var x = W * (.3 + Math.random() * .4), ty = H * (.22 + Math.random() * .16);
      if (still) { burst(x, ty); for (var k = 0; k < 40; k++) step(); paint(); return; }
      rockets.push({ x: W / 2, y: H, tx: x, ty: ty, t: 0 });
      if (!running) { running = true; requestAnimationFrame(loop); }
    }
    function step() {
      for (var r = rockets.length - 1; r >= 0; r--) {
        var R = rockets[r]; R.t += .035;
        R.cx = W / 2 + (R.tx - W / 2) * R.t; R.cy = H - (H - R.ty) * (1 - Math.pow(1 - R.t, 2));
        if (R.t >= 1) { burst(R.tx, R.ty); rockets.splice(r, 1); }
      }
      for (var i = parts.length - 1; i >= 0; i--) {
        var p = parts[i]; p.vx *= p.drag; p.vy = p.vy * p.drag + p.g * D; p.x += p.vx; p.y += p.vy; p.life -= p.decay;
        if (p.split && p.life < .62) {
          p.split = 0;
          for (var q = 0; q < 4; q++) { var a = Math.atan2(p.vy, p.vx) + q * Math.PI / 2 + Math.PI / 4; parts.push({ x: p.x, y: p.y, vx: Math.cos(a) * 1.6 * D, vy: Math.sin(a) * 1.6 * D, life: .6, decay: .016, c: p.c, g: .028, split: 0, drag: .97 }); }
        }
        if (p.life <= 0) parts.splice(i, 1);
      }
    }
    function paint() {
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "rgba(7,8,21,.24)"; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "rgba(255,246,224,.5)"; stars.forEach(function (s) { ctx.fillRect(s[0], s[1], s[2], s[2]); });
      ctx.globalCompositeOperation = "lighter";
      rockets.forEach(function (R) { ctx.fillStyle = "#fff6e0"; ctx.beginPath(); ctx.arc(R.cx, R.cy, 1.8 * D, 0, 7); ctx.fill(); });
      parts.forEach(function (p) {
        ctx.fillStyle = "rgba(" + p.c[0] + "," + p.c[1] + "," + p.c[2] + "," + Math.max(0, p.life) + ")";
        ctx.beginPath(); ctx.arc(p.x, p.y, (1.3 + p.life * 1.9) * D, 0, 7); ctx.fill();
      });
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "#1a1c33"; ctx.fillRect(W / 2 - 6 * D, H - 18 * D, 12 * D, 18 * D);
    }
    function loop() { step(); paint(); if (parts.length || rockets.length) requestAnimationFrame(loop); else running = false; }
    function setRead() { if (read) read.textContent = elName + " · " + elLabel + " · " + shell; }
    all(".launch .el").forEach(function (b) {
      b.addEventListener("click", function () {
        color = b.dataset.c; elName = b.dataset.n; elLabel = b.dataset.l;
        all(".launch .el").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); }); setRead(); fire();
      });
    });
    all(".launch .sh").forEach(function (b) {
      b.addEventListener("click", function () { shell = b.dataset.s; all(".launch .sh").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); }); setRead(); });
    });
    var fb = $("fire"); if (fb) fb.addEventListener("click", fire);
    size(); setRead(); paint();
    window.addEventListener("resize", function () { size(); paint(); });
    setTimeout(fire, 500);
  }
  /* quiz */
  var qd = readJSON("quiz-data"), qz = $("quiz");
  if (qd && qz) {
    var score = 0, done = 0;
    qd.forEach(function (q, i) {
      var d = document.createElement("div"); d.className = "q";
      d.innerHTML = "<p><b>" + (i + 1) + ".</b> " + q.q.replace(/</g, "&lt;") + "</p>";
      q.options.forEach(function (o, j) {
        var b = document.createElement("button"); b.type = "button"; b.textContent = o;
        b.addEventListener("click", function () {
          if (d.dataset.done) return; d.dataset.done = 1; done++;
          if (j === q.answer) { score++; b.classList.add("right"); } else { b.classList.add("wrong"); d.querySelectorAll("button")[q.answer].classList.add("right"); }
          var w = document.createElement("p"); w.className = "why";
          w.innerHTML = q.why.replace(/</g, "&lt;") + (q.section ? ' <a href="/' + q.section + '/">Read more</a>' : "") + (done === qd.length ? " <b>Score: " + score + " of " + qd.length + ".</b>" : "");
          d.appendChild(w);
        });
        d.appendChild(b);
      });
      qz.appendChild(d);
    });
  }
})();
