/* 서브페이지 공용 로딩 화면 애니메이션(#loading-overlay · #loading-cv). 페이지에서 오버레이 마크업 바로 뒤에 동기로 싣는다. */
(function () {
  var overlay = document.getElementById("loading-overlay");
  var cv = document.getElementById("loading-cv");
  var ctx = cv.getContext("2d");
  var dpr = window.devicePixelRatio || 1;
  var W, H, cxL, cyL;
  function rs() {
    W = window.innerWidth;
    H = window.innerHeight;
    cv.width = W * dpr;
    cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cv.style.width = W + "px";
    cv.style.height = H + "px";
    cxL = W / 2;
    cyL = H / 2;
  }
  rs();
  window.addEventListener("resize", function () {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    rs();
  });
  var dotsEl = document.getElementById("loading-dots");
  var dc = 0;
  var dotIv = setInterval(function () {
    dc = (dc + 1) % 4;
    dotsEl.textContent = ".".repeat(dc);
  }, 500);
  var ambients = [];
  for (var i = 0; i < 30; i++) {
    ambients.push({
      x: Math.random() * 2 - 1,
      y: Math.random() * 2 - 1,
      vx: (Math.random() - 0.5) * 0.2,
      vy: (Math.random() - 0.5) * 0.2,
      size: 0.5 + Math.random() * 1.5,
      phase: Math.random() * Math.PI * 2,
    });
  }
  var trail1 = [],
    trail2 = [],
    TRAIL_MAX = 50;
  var t = 0,
    lastTime = performance.now(),
    stopped = false;
  function glow(co, bl) {
    ctx.shadowColor = co;
    ctx.shadowBlur = bl;
  }
  function noGlow() {
    ctx.shadowBlur = 0;
  }
  function sm(x) {
    return x * x * (3 - 2 * x);
  }
  function lerp(a, b, t) {
    return a + (b - a) * t;
  }
  function getPhase(time) {
    if (time < 6) return { id: 0, local: time / 6 };
    if (time < 9) return { id: 1, local: (time - 6) / 3 };
    if (time < 10.5) return { id: 2, local: (time - 9) / 1.5 };
    if (time < 12) return { id: 3, local: (time - 10.5) / 1.5 };
    return { id: 4, local: (time - 12) / 2 };
  }
  function draw(now) {
    if (stopped) return;
    var dt = Math.min(50, now - lastTime) / 1000;
    lastTime = now;
    t += dt;
    var loopT = t % 14,
      phase = getPhase(loopT);
    ctx.clearRect(0, 0, W, H);
    ambients.forEach(function (p) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (Math.abs(p.x) > 1.2) p.vx *= -1;
      if (Math.abs(p.y) > 1.2) p.vy *= -1;
      var px = cxL + p.x * cxL * 0.8,
        py = cyL + p.y * cyL * 0.8,
        tw = 0.3 + Math.sin(t * 2 + p.phase) * 0.3;
      ctx.beginPath();
      ctx.arc(px, py, p.size, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(201,169,78," + tw * 0.08 + ")";
      ctx.fill();
    });
    var baseR = Math.min(W, H) * 0.18,
      R1,
      R2,
      tilt1,
      tilt2,
      spd1,
      spd2;
    if (phase.id === 0) {
      R1 = baseR;
      R2 = baseR;
      tilt1 = 0.35;
      tilt2 = -0.35;
      spd1 = 1.8;
      spd2 = 1.8;
    } else if (phase.id === 1) {
      var e = sm(phase.local);
      R1 = lerp(baseR, baseR * 0.25, e);
      R2 = R1;
      tilt1 = lerp(0.35, 0.1, e);
      tilt2 = lerp(-0.35, -0.1, e);
      spd1 = lerp(1.8, 2.5, e);
      spd2 = spd1;
    } else if (phase.id === 2) {
      var e2 = sm(phase.local);
      R1 = lerp(baseR * 0.25, baseR * 0.05, e2);
      R2 = R1;
      tilt1 = 0.1;
      tilt2 = -0.1;
      spd1 = lerp(2.5, 3.5, e2);
      spd2 = spd1;
    } else {
      R1 = 0;
      R2 = 0;
      tilt1 = 0;
      tilt2 = 0;
      spd1 = 0;
      spd2 = 0;
    }
    if (phase.id <= 2) {
      var pa = phase.id === 2 ? 0.06 * (1 - phase.local) : 0.06;
      ctx.beginPath();
      for (var i = 0; i <= 100; i++) {
        var a = (i / 100) * Math.PI * 2,
          px = cxL + Math.cos(a) * R1,
          py =
            cyL +
            Math.sin(a) * R1 * 0.4 * Math.cos(tilt1) +
            Math.cos(a) * R1 * 0.1 * Math.sin(tilt1);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.strokeStyle = "rgba(201,169,78," + pa + ")";
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.beginPath();
      for (var j = 0; j <= 100; j++) {
        var a2 = (j / 100) * Math.PI * 2,
          px2 = cxL + Math.cos(a2) * R2 * Math.cos(tilt2 * 2),
          py2 = cyL + Math.sin(a2) * R2 * 0.4;
        if (j === 0) ctx.moveTo(px2, py2);
        else ctx.lineTo(px2, py2);
      }
      ctx.closePath();
      ctx.strokeStyle = "rgba(201,169,78," + pa + ")";
      ctx.stroke();
      var ang1 = t * spd1,
        ang2 = t * spd2 + Math.PI;
      var x1 = cxL + Math.cos(ang1) * R1,
        y1 =
          cyL +
          Math.sin(ang1) * R1 * 0.4 * Math.cos(tilt1) +
          Math.cos(ang1) * R1 * 0.1 * Math.sin(tilt1);
      var x2 = cxL + Math.cos(ang2) * R2 * Math.cos(tilt2 * 2),
        y2 = cyL + Math.sin(ang2) * R2 * 0.4;
      trail1.push({ x: x1, y: y1 });
      if (trail1.length > TRAIL_MAX) trail1.shift();
      trail2.push({ x: x2, y: y2 });
      if (trail2.length > TRAIL_MAX) trail2.shift();
      trail1.forEach(function (p, i) {
        var al = i / trail1.length;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3 * al, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(201,169,78," + al * 0.35 + ")";
        ctx.fill();
      });
      trail2.forEach(function (p, i) {
        var al = i / trail2.length;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3 * al, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(232,201,106," + al * 0.35 + ")";
        ctx.fill();
      });
      var bs = phase.id === 2 ? lerp(6, 8, sm(phase.local)) : 6;
      ctx.beginPath();
      ctx.arc(x1, y1, bs, 0, Math.PI * 2);
      glow("rgba(201,169,78,.6)", 20);
      ctx.fillStyle = "rgba(201,169,78,.9)";
      ctx.fill();
      noGlow();
      ctx.beginPath();
      ctx.arc(x1, y1, bs * 0.4, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255,240,200,.8)";
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x2, y2, bs, 0, Math.PI * 2);
      glow("rgba(232,201,106,.6)", 20);
      ctx.fillStyle = "rgba(232,201,106,.9)";
      ctx.fill();
      noGlow();
      ctx.beginPath();
      ctx.arc(x2, y2, bs * 0.4, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255,245,210,.8)";
      ctx.fill();
      var dist = Math.hypot(x1 - x2, y1 - y2);
      if (dist < baseR * 0.6) {
        var str = 1 - dist / (baseR * 0.6);
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        glow("rgba(232,201,106," + str * 0.3 + ")", 8);
        ctx.strokeStyle = "rgba(232,201,106," + str * 0.5 + ")";
        ctx.lineWidth = 1 + str * 2;
        ctx.stroke();
        noGlow();
      }
      if (phase.id === 2 && phase.local > 0.5) {
        var sp = (phase.local - 0.5) / 0.5,
          mx = (x1 + x2) / 2,
          my = (y1 + y2) / 2;
        for (var si = 0; si < 16; si++) {
          var sa = (si * Math.PI) / 8 + t * 5,
            sd = sp * 35 + Math.sin(t * 8 + si) * 5,
            sz = 2 * (1 - sp * 0.5);
          ctx.beginPath();
          ctx.arc(
            mx + Math.cos(sa) * sd,
            my + Math.sin(sa) * sd,
            sz,
            0,
            Math.PI * 2,
          );
          glow("rgba(232,201,106,.3)", 4);
          ctx.fillStyle =
            "rgba(232,201,106," + (1 - sp * 0.3) * 0.7 + ")";
          ctx.fill();
          noGlow();
        }
      }
    }
    if (phase.id === 3) {
      trail1.length = 0;
      trail2.length = 0;
      var e3 = sm(phase.local),
        oR = lerp(8, 20, e3);
      var grd = ctx.createRadialGradient(cxL, cyL, 0, cxL, cyL, oR * 3);
      grd.addColorStop(0, "rgba(255,245,210," + (0.3 + e3 * 0.4) + ")");
      grd.addColorStop(
        0.3,
        "rgba(232,201,106," + (0.2 + e3 * 0.3) + ")",
      );
      grd.addColorStop(1, "transparent");
      ctx.fillStyle = grd;
      ctx.beginPath();
      ctx.arc(cxL, cyL, oR * 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cxL, cyL, oR, 0, Math.PI * 2);
      glow("rgba(255,240,200,.8)", 30 + e3 * 20);
      ctx.fillStyle = "rgba(255,245,220," + (0.7 + e3 * 0.3) + ")";
      ctx.fill();
      noGlow();
      ctx.beginPath();
      ctx.arc(cxL, cyL, oR * 0.5, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255,252,240,.9)";
      ctx.fill();
      for (var ri = 0; ri < 12; ri++) {
        var ra = (ri * Math.PI) / 6 + t * 0.5,
          rl = (40 + e3 * 60) * (0.7 + Math.sin(t * 3 + ri) * 0.3);
        ctx.beginPath();
        ctx.moveTo(cxL + Math.cos(ra) * oR, cyL + Math.sin(ra) * oR);
        ctx.lineTo(cxL + Math.cos(ra) * rl, cyL + Math.sin(ra) * rl);
        ctx.strokeStyle =
          "rgba(232,201,106," +
          (0.1 + e3 * 0.15) * (0.5 + Math.sin(t * 4 + ri) * 0.5) +
          ")";
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
      var rR = oR + e3 * 80;
      ctx.beginPath();
      ctx.arc(cxL, cyL, rR, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(201,169,78," + (1 - e3) * 0.3 + ")";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    if (phase.id === 4) {
      var pu = 0.5 + Math.sin(t * 2) * 0.1;
      var grd2 = ctx.createRadialGradient(cxL, cyL, 0, cxL, cyL, 60);
      grd2.addColorStop(0, "rgba(255,245,210," + 0.15 * pu + ")");
      grd2.addColorStop(0.5, "rgba(232,201,106," + 0.08 * pu + ")");
      grd2.addColorStop(1, "transparent");
      ctx.fillStyle = grd2;
      ctx.beginPath();
      ctx.arc(cxL, cyL, 60, 0, Math.PI * 2);
      ctx.fill();
      var oR2 = 14 + Math.sin(t * 1.5) * 2;
      ctx.beginPath();
      ctx.arc(cxL, cyL, oR2, 0, Math.PI * 2);
      glow("rgba(232,201,106,.5)", 25);
      ctx.fillStyle = "rgba(255,245,220,.7)";
      ctx.fill();
      noGlow();
      ctx.beginPath();
      ctx.arc(cxL, cyL, oR2 * 0.4, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255,252,240,.85)";
      ctx.fill();
    }
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
  var loadStart = Date.now();
  document.addEventListener("DOMContentLoaded", function () {
    var elapsed = Date.now() - loadStart;
    var remain = Math.max(0, 300 - elapsed);
    setTimeout(function () {
      overlay.style.opacity = "0";
      setTimeout(function () {
        stopped = true;
        clearInterval(dotIv);
        overlay.remove();
      }, 600);
    }, remain);
  });
})();
