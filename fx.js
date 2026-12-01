(function () {
  "use strict";

  var hasReduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  function rnd(a, b) { return a + Math.random() * (b - a); }

  window.ImmersiveFX = function (theme) {
    var cv = document.createElement("canvas");
    cv.id = "fx";
    cv.style.cssText = "position:fixed;inset:0;width:100%;height:100%;z-index:2;pointer-events:none";
    document.body.appendChild(cv);
    var g = cv.getContext("2d");
    var W = 0, H = 0, DPR = 1;

    function resize() {
      DPR = Math.min(devicePixelRatio || 1, 2);
      W = innerWidth; H = innerHeight;
      cv.width = Math.floor(W * DPR); cv.height = Math.floor(H * DPR);
      g.setTransform(DPR, 0, 0, DPR, 0, 0);
    }
    addEventListener("resize", resize);
    resize();

    var items = [];
    var last = 0, spawnAcc = 0, ripple = null, lastZone = -1;

    function zoneOf(d, n) { return Math.min(n - 1, Math.floor(d * n)); }

    /* ---------------- 深海 ---------------- */
    function fish(it, t) {
      var y = it.y + Math.sin(t * 1.6 + it.wob) * it.s * 0.9;
      var s = it.s;
      g.save();
      g.translate(it.x, y);
      g.scale(it.dir, 1);
      g.globalAlpha = it.alpha;
      g.fillStyle = it.col;
      if (it.band >= 2) { g.shadowColor = "rgba(150,240,255,.85)"; g.shadowBlur = s * 2.2; }
      var wob = Math.sin(t * 6 + it.wob) * 0.18;
      g.beginPath();
      g.ellipse(0, 0, s * 1.45, s * 0.52, wob, 0, 6.2832);
      g.fill();
      g.beginPath();
      g.moveTo(-s * 1.25, 0);
      g.lineTo(-s * 2.15, -s * 0.62);
      g.lineTo(-s * 2.15, s * 0.62);
      g.closePath();
      g.fill();
      g.restore();
    }

    function jelly(it, t) {
      var y = it.y + Math.sin(t * 0.8 + it.wob) * 18;
      g.save();
      g.translate(it.x, y);
      g.globalAlpha = it.alpha;
      g.strokeStyle = "rgba(170,235,255,.55)";
      g.fillStyle = "rgba(140,220,255,.10)";
      g.shadowColor = "rgba(140,230,255,.9)";
      g.shadowBlur = 26;
      g.beginPath();
      g.ellipse(0, 0, it.s * 1.5, it.s, 0, Math.PI, 0);
      g.closePath();
      g.fill(); g.stroke();
      g.shadowBlur = 10;
      for (var i = 0; i < 5; i++) {
        var x0 = -it.s * 1.1 + i * it.s * 0.55;
        g.beginPath();
        g.moveTo(x0, 0);
        g.bezierCurveTo(x0 + Math.sin(t + i) * 8, it.s * 2, x0 - Math.sin(t + i) * 8, it.s * 4, x0 + Math.sin(t * 0.7 + i) * 6, it.s * 6);
        g.stroke();
      }
      g.restore();
    }

    function bubble(it, t) {
      g.save();
      g.globalAlpha = it.alpha;
      g.strokeStyle = "rgba(200,245,255,.6)";
      g.lineWidth = 1;
      g.beginPath();
      g.arc(it.x + Math.sin(t * 2 + it.wob) * 6, it.y, it.s, 0, 6.2832);
      g.stroke();
      g.restore();
    }

    /* ---------------- 空 ---------------- */
    function balloon(it, t) {
      var y = it.y + Math.sin(t * 0.6 + it.wob) * 5;
      g.save();
      g.translate(it.x, y);
      g.globalAlpha = it.alpha;
      g.fillStyle = "#2a1d16";
      g.strokeStyle = "rgba(42,29,22,.9)";
      g.lineWidth = 1;
      g.beginPath(); g.ellipse(0, -it.s * 1.3, it.s, it.s * 1.15, 0, 0, 6.2832); g.fill();
      g.beginPath();
      g.moveTo(-it.s * 0.45, -it.s * 0.25); g.lineTo(-it.s * 0.22, it.s * 0.35);
      g.moveTo(it.s * 0.45, -it.s * 0.25); g.lineTo(it.s * 0.22, it.s * 0.35);
      g.stroke();
      g.fillRect(-it.s * 0.26, it.s * 0.35, it.s * 0.52, it.s * 0.34);
      g.restore();
    }

    function wisp(it, t) {
      g.save();
      g.globalAlpha = it.alpha;
      g.fillStyle = "rgba(255,235,215,.5)";
      g.beginPath();
      g.ellipse(it.x, it.y + Math.sin(t * 0.4 + it.wob) * 6, it.s * 3.2, it.s * 0.55, 0, 0, 6.2832);
      g.fill();
      g.restore();
    }

    function star(it, t) {
      g.save();
      g.globalAlpha = it.alpha * (0.6 + 0.4 * Math.sin(t * 3 + it.wob));
      g.strokeStyle = "rgba(230,245,255,.9)";
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(it.x, it.y);
      g.lineTo(it.x + it.len, it.y + it.len * 0.35);
      g.stroke();
      g.restore();
    }

    /* ---------------- 地下 ---------------- */
    function dust(it, t) {
      g.save();
      g.globalAlpha = it.alpha;
      g.fillStyle = "rgba(255,205,150,.8)";
      g.beginPath();
      g.arc(it.x + Math.sin(t * 0.6 + it.wob) * 3, it.y, it.s, 0, 6.2832);
      g.fill();
      g.restore();
    }

    function drip(it, t) {
      g.save();
      g.globalAlpha = it.alpha;
      g.fillStyle = "rgba(200,230,255,.75)";
      g.beginPath();
      g.ellipse(it.x, it.y, it.s * 0.5, it.s * 1.5, 0, 0, 6.2832);
      g.fill();
      g.restore();
    }

    function crystal(it, t) {
      var a = it.alpha * (0.5 + 0.5 * Math.sin(t * 2 + it.wob));
      g.save();
      g.globalAlpha = a;
      g.fillStyle = "rgba(255,170,90,.9)";
      g.shadowColor = "rgba(255,150,70,.9)";
      g.shadowBlur = 14;
      g.beginPath();
      g.moveTo(it.x, it.y - it.s);
      g.lineTo(it.x + it.s * 0.6, it.y);
      g.lineTo(it.x, it.y + it.s);
      g.lineTo(it.x - it.s * 0.6, it.y);
      g.closePath();
      g.fill();
      g.restore();
    }

    /* ---------------- 生成 ---------------- */
    function spawn(d) {
      if (theme === "deep") {
        var band = zoneOf(d, 4); // 0..3
        if (Math.random() < (band === 0 ? 0.55 : 0.35)) {
          var n = 2 + Math.floor(Math.random() * 4);
          var dir = Math.random() < 0.5 ? -1 : 1;
          var y = rnd(H * 0.2, H * 0.85);
          var base = H / 800;
          var size = (band === 0 ? rnd(6, 13) : band === 1 ? rnd(5, 10) : band === 2 ? rnd(3, 6) : rnd(2, 4)) * base;
          var sp = (band >= 2 ? rnd(8, 18) : rnd(22, 55)) * base;
          for (var i = 0; i < n; i++) {
            items.push({
              k: "fish", x: dir > 0 ? -50 - i * rnd(12, 30) : W + 50 + i * rnd(12, 30),
              y: y + rnd(-26, 26), s: size * rnd(0.85, 1.15), dir: dir, vx: dir * sp,
              wob: rnd(0, 6.28), band: band, alpha: 0.12 + band * 0.06,
              col: band >= 3 ? "#cdf6ff" : band >= 2 ? "#8fe6f5" : "#a9d6d2"
            });
          }
        }
        if (band >= 2 && Math.random() < 0.12) {
          items.push({ k: "jelly", x: rnd(0, W), y: H + 60, s: rnd(10, 24) * (H / 800), vx: 0, vy: -rnd(6, 14), wob: rnd(0, 6.28), alpha: 0.55 });
        }
        if (band === 0 && Math.random() < 0.5) {
          items.push({ k: "bubble", x: rnd(0, W), y: H + 20, s: rnd(1.5, 5), vy: -rnd(30, 70), wob: rnd(0, 6.28), alpha: 0.35 });
        }
      } else if (theme === "sky") {
        var b = zoneOf(d, 4);
        if (d < 0.05 && items.filter(function (o) { return o.k === "balloon"; }).length === 0 && Math.random() < 0.5) {
          var dd = Math.random() < 0.5 ? -1 : 1;
          items.push({ k: "balloon", x: dd > 0 ? -40 : W + 40, y: rnd(H * 0.6, H * 0.8), s: rnd(9, 16) * (H / 800), dir: dd, vx: dd * rnd(8, 16) * (H / 800), wob: rnd(0, 6.28), alpha: 0.5 });
        }
        if (b >= 1 && Math.random() < 0.18) {
          items.push({ k: "wisp", x: W + 120, y: rnd(H * 0.45, H * 0.8), s: rnd(18, 46) * (H / 800), vx: -rnd(26, 60), wob: rnd(0, 6.28), alpha: 0.18 });
        }
        if (b >= 3 && Math.random() < 0.05) {
          items.push({ k: "star", x: rnd(0, W), y: rnd(0, H * 0.5), len: rnd(40, 90), vx: -rnd(220, 380), vy: rnd(60, 120), alpha: 0.9 });
        }
      } else {
        var zb = zoneOf(d, 4);
        if (Math.random() < 0.9) {
          items.push({ k: "dust", x: rnd(0, W), y: rnd(0, H), s: rnd(1.0, 2.6), vy: -rnd(4, 12), wob: rnd(0, 6.28), alpha: rnd(0.22, 0.55) });
        }
        if (Math.random() < 0.10) {
          items.push({ k: "drip", x: rnd(0, W), y: -10, s: rnd(1.5, 3), vy: rnd(90, 190), alpha: 0.5 });
        }
        if (zb >= 2 && Math.random() < 0.20) {
          items.push({ k: "crystal", x: rnd(0, W), y: rnd(H * 0.55, H * 0.95), s: rnd(2, 6), alpha: 0.8, wob: rnd(0, 6.28) });
        }
      }
    }

    /* ---------------- 描画 ---------------- */
    function frame(d, t) {
      var now = t * 1000;
      var dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
      last = now;

      g.clearRect(0, 0, W, H);

      // 深度帯の変わり目でリング
      var z = zoneOf(d, theme === "deep" ? 4 : theme === "sky" ? 4 : 4);
      if (z !== lastZone) {
        if (lastZone !== -1) ripple = { r: 0, a: 0.55, x: W / 2, y: H / 2 };
        lastZone = z;
      }
      if (ripple) {
        ripple.r += dt * 620;
        ripple.a -= dt * 0.75;
        if (ripple.a <= 0) ripple = null;
        else {
          g.save();
          g.globalAlpha = Math.max(0, ripple.a) * 0.18;
          g.strokeStyle = theme === "sky" ? "rgba(255,220,180,.8)" : theme === "deep" ? "rgba(160,240,255,.8)" : "rgba(255,180,110,.8)";
          g.lineWidth = 1.2;
          g.beginPath(); g.arc(ripple.x, ripple.y, ripple.r, 0, 6.2832); g.stroke();
          g.beginPath(); g.arc(ripple.x, ripple.y, ripple.r * 0.62, 0, 6.2832); g.stroke();
          g.restore();
        }
      }

      // 生成
      var rate = theme === "strata" ? 8 : theme === "sky" ? 2 : 2.6;
      spawnAcc += dt * rate;
      while (spawnAcc > 1) { spawnAcc -= 1; if (items.length < 60) spawn(d); }

      // 更新・描画
      for (var i = items.length - 1; i >= 0; i--) {
        var it = items[i];
        it.x += (it.vx || 0) * dt;
        it.y += (it.vy || 0) * dt;
        if (it.k === "star") { it.vy += 40 * dt; }

        if (theme === "deep") {
          if (it.k === "fish") fish(it, t);
          else if (it.k === "jelly") jelly(it, t);
          else bubble(it, t);
        } else if (theme === "sky") {
          if (it.k === "balloon") balloon(it, t);
          else if (it.k === "wisp") wisp(it, t);
          else star(it, t);
        } else {
          if (it.k === "dust") dust(it, t);
          else if (it.k === "drip") drip(it, t);
          else crystal(it, t);
        }

        var out = it.x < -140 || it.x > W + 140 || it.y < -160 || it.y > H + 160;
        if (out) items.splice(i, 1);
      }
    }

    return { frame: frame };
  };
})();
