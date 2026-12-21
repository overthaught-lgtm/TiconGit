(function () {
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  var bar = document.getElementById("progress");
  function upd() {
    var h = document.documentElement;
    bar.style.transform = "scaleX(" + (h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight)) + ")";
  }
  addEventListener("scroll", upd, { passive: true }); upd();

  document.querySelectorAll(".platform-card, .ecosystem-card").forEach(function (c) {
    var s = document.createElement("span"); s.className = "spot"; s.setAttribute("aria-hidden", "true");
    c.prepend(s);
    function move(e) {
      var r = c.getBoundingClientRect(), p = e.touches ? e.touches[0] : e;
      c.style.setProperty("--mx", (p.clientX - r.left) + "px");
      c.style.setProperty("--my", (p.clientY - r.top) + "px");
    }
    c.addEventListener("pointermove", move);
    c.addEventListener("touchstart", function (e) { c.classList.add("touch"); move(e); }, { passive: true });
    c.addEventListener("touchend", function () { setTimeout(function () { c.classList.remove("touch"); }, 600); });
  });

  var bg = document.querySelector(".hero-bg");
  if (!bg) return;
  var cv = document.createElement("canvas");
  cv.className = "chain-canvas"; cv.setAttribute("aria-hidden", "true");
  bg.insertBefore(cv, bg.querySelector(".hero-vignette"));
  var ctx = cv.getContext("2d");
  var W, H, dpr, nodes = [], mouse = { x: -999, y: -999 };
  function hex() {
    var s = "";
    for (var i = 0; i < 6; i++) s += "0123456789abcdef"[Math.random() * 16 | 0];
    return s;
  }

  function size() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var n = Math.max(14, Math.min(34, W / 46 | 0));
    nodes = [];
    for (var i = 0; i < n; i++) nodes.push({
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() - .5) * .22, vy: (Math.random() - .5) * .22,
      s: 3 + Math.random() * 3, h: hex(), t: Math.random() * 6.28, i: i
    });
  }

  function frame() {
    ctx.clearRect(0, 0, W, H);
    var link = Math.min(190, W / 4.2), a, b, d, i, j;
    for (i = 0; i < nodes.length; i++) {
      a = nodes[i];
      a.x += a.vx; a.y += a.vy; a.t += .02;
      if (a.x < -20) a.x = W + 20; if (a.x > W + 20) a.x = -20;
      if (a.y < -20) a.y = H + 20; if (a.y > H + 20) a.y = -20;
      var dx = a.x - mouse.x, dy = a.y - mouse.y; d = Math.hypot(dx, dy);
      if (d < 130 && d > 0) { a.x += dx / d * .9; a.y += dy / d * .9; }
    }
    for (i = 0; i < nodes.length; i++) for (j = i + 1; j < nodes.length; j++) {
      a = nodes[i]; b = nodes[j]; d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d < link) {
        ctx.strokeStyle = "rgba(197,160,89," + ((1 - d / link) * .34) + ")"; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
    }
    ctx.font = "10px ui-monospace, Menlo, monospace";
    for (i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      var p = .55 + Math.sin(n.t) * .35, near = Math.hypot(n.x - mouse.x, n.y - mouse.y) < 130;
      ctx.save(); ctx.translate(n.x, n.y); ctx.rotate(Math.PI / 4);
      ctx.fillStyle = "rgba(241,213,146," + (near ? 1 : p * .8) + ")";
      ctx.shadowColor = "rgba(241,213,146,.9)"; ctx.shadowBlur = near ? 16 : 8;
      ctx.fillRect(-n.s / 2, -n.s / 2, n.s, n.s); ctx.restore();
      if (near || n.i % 4 === 0) {
        ctx.fillStyle = "rgba(197,160,89," + (near ? .85 : .32) + ")";
        ctx.fillText(n.h, n.x + 9, n.y + 3);
      }
      if (Math.random() < .0008) n.h = hex();
    }
    if (!reduce) requestAnimationFrame(frame);
  }

  size(); frame();
  var rt; addEventListener("resize", function () {
    clearTimeout(rt);
    rt = setTimeout(function () { size(); if (reduce) frame(); }, 150);
  });
  var heroEl = document.querySelector(".hero");
  heroEl.addEventListener("pointermove", function (e) {
    var r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
  });
  heroEl.addEventListener("pointerleave", function () { mouse.x = mouse.y = -999; });
})();
