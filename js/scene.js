(function () {
  'use strict';

  var W = 480;
  var H = 853;
  var DEG = Math.PI / 180;

  var canvas = null;
  var ctx = null;
  var video = null;
  var dpr = 1;
  var view = { scale: 1, offsetX: 0, offsetY: 0 };
  var running = false;
  var lastTime = 0;
  var time = 0;
  var rafId = 0;

  var cards = [];          // 挂签颜色（数量随本机心愿数变化）
  var cardsPulse = -1;
  var pulseUntil = 0;

  var wishCount = 0;       // 本机心愿数，来自 wishStore.count()
  var clusterCount = 0;    // 花簇数
  var openness = 0.5;      // 开花程度 0.5 含苞 / 1 盛放
  var palette = ['#f7a1b8', '#e87a9e', '#f3c6d8', '#d98ba6', '#efb3c8', '#e39ab4'];

  var petals = [];
  var PETAL_TOTAL = 32;

  var reduceMotion = false;

  /* 树根位置：整树呼吸感围绕它做极小角度旋转 */
  var PIVOT = { x: 240, y: 500 };

  var ANCHORS = [
    { x: 150, y: 305, drop: 50, phase: 0.2, speed: 0.85 },
    { x: 318, y: 315, drop: 56, phase: 1.9, speed: 0.72 },
    { x: 198, y: 368, drop: 44, phase: 3.1, speed: 0.95 },
    { x: 288, y: 378, drop: 52, phase: 4.4, speed: 0.78 },
    { x: 240, y: 262, drop: 64, phase: 5.3, speed: 0.66 },
    { x: 118, y: 358, drop: 40, phase: 2.6, speed: 0.9 }
  ];

  /* 花簇候选点：按"心愿越多越往外、往下长"的顺序排列 */
  var CLUSTER_POINTS = [
    { x: 240, y: 300, r: 52 },
    { x: 158, y: 318, r: 46 },
    { x: 326, y: 322, r: 44 },
    { x: 196, y: 366, r: 42 },
    { x: 288, y: 368, r: 42 },
    { x: 116, y: 352, r: 36 },
    { x: 372, y: 356, r: 34 },
    { x: 168, y: 404, r: 30 },
    { x: 318, y: 402, r: 30 }
  ];

  var DEFAULT_CARD_COLORS = ['#f7a1b8', '#e87a9e', '#f3c6d8', '#d98ba6', '#efb3c8', '#e39ab4'];

  function roundRect(c, x, y, w, h, r) {
    var rr = Math.min(r, w / 2, h / 2);
    c.beginPath();
    c.moveTo(x + rr, y);
    c.lineTo(x + w - rr, y);
    c.quadraticCurveTo(x + w, y, x + w, y + rr);
    c.lineTo(x + w, y + h - rr);
    c.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    c.lineTo(x + rr, y + h);
    c.quadraticCurveTo(x, y + h, x, y + h - rr);
    c.lineTo(x, y + rr);
    c.quadraticCurveTo(x, y, x + rr, y);
    c.closePath();
  }

  function resize() {
    if (!canvas) return;
    var rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    var sx = rect.width / W;
    var sy = rect.height / H;
    var s = Math.max(sx, sy);
    view.scale = s;
    view.offsetX = (rect.width - W * s) / 2;
    view.offsetY = (rect.height - H * s) / 2;
  }

  /* ---------- 整树呼吸感：±1.2° 主周期 7s，叠加 4.3s 次相位 ---------- */
  function sceneSway() {
    var main = Math.sin(time * (Math.PI * 2 / 7)) * 1.2;
    var sub = Math.sin(time * (Math.PI * 2 / 4.3) + 1.1) * 0.45;
    return (main + sub) * DEG;
  }

  /* ---------- 花簇 ---------- */
  function drawClusters() {
    for (var i = 0; i < clusterCount && i < CLUSTER_POINTS.length; i++) {
      var point = CLUSTER_POINTS[i];
      var sway = Math.sin(time * (Math.PI * 2 / 5.2) + i * 0.9) * 0.035;
      drawCluster(point.x, point.y, point.r, i, sway);
    }
  }

  function hash(i, k) {
    var s = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
    return s - Math.floor(s);
  }

  function drawCluster(cx, cy, radius, index, sway) {
    // 含苞时花少而小，盛放时密而大
    var count = 12 + Math.round(openness * 12);
    var spread = radius * (0.62 + openness * 0.42);
    var alphaBase = 0.34 + openness * 0.3;

    for (var k = 0; k < count; k++) {
      var angle = hash(k, index) * Math.PI * 2 + sway * 2;
      var dist = spread * Math.sqrt(hash(k + 31, index));
      var px = cx + Math.cos(angle) * dist;
      var py = cy + Math.sin(angle) * dist * 0.68;
      var pr = radius * (0.075 + 0.085 * hash(k + 77, index)) * (0.7 + openness * 0.5);

      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(angle);
      ctx.scale(1, 0.74);
      ctx.globalAlpha = alphaBase * (0.62 + 0.38 * hash(k + 13, index));
      ctx.fillStyle = palette[k % palette.length];
      ctx.beginPath();
      ctx.arc(0, 0, pr, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 花心高光，压住"泡泡感"
    for (var h = 0; h < 3; h++) {
      var hx = cx + (hash(h + 5, index) - 0.5) * radius * 0.5;
      var hy = cy + (hash(h + 9, index) - 0.5) * radius * 0.4;
      ctx.save();
      ctx.globalAlpha = 0.18 + openness * 0.16;
      ctx.fillStyle = '#ffeaf4';
      ctx.beginPath();
      ctx.arc(hx, hy, radius * (0.05 + 0.04 * hash(h, index)), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  /* ---------- 挂签 ---------- */
  function drawCard(anchor, color, pulseAmount) {
    var ang = Math.sin(time * anchor.speed + anchor.phase) * 0.045;
    var drop = anchor.drop;
    var cw = 25;
    var ch = 35;

    ctx.save();
    ctx.translate(anchor.x, anchor.y);
    ctx.rotate(ang);

    ctx.strokeStyle = 'rgba(226,196,132,0.9)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(2, drop * 0.5, 0, drop);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(226,196,132,0.5)';
    ctx.lineWidth = 1;
    for (var t = -2; t <= 2; t++) {
      ctx.beginPath();
      ctx.moveTo(0, drop - 4);
      ctx.lineTo(t * 1.6, drop + 6);
      ctx.stroke();
    }

    ctx.translate(0, drop + ch / 2);

    if (pulseAmount > 0) {
      ctx.save();
      ctx.globalAlpha = 0.5 * pulseAmount;
      var glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 48);
      glow.addColorStop(0, 'rgba(255,226,240,0.95)');
      glow.addColorStop(1, 'rgba(255,190,220,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, 48, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    var scale = 1 + pulseAmount * 0.16;
    ctx.scale(scale, scale);

    ctx.save();
    ctx.shadowColor = 'rgba(40,8,14,0.45)';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 3;
    var grad = ctx.createLinearGradient(0, -ch / 2, 0, ch / 2);
    grad.addColorStop(0, '#C0392B');
    grad.addColorStop(0.45, color);
    grad.addColorStop(1, '#5E1118');
    ctx.fillStyle = grad;
    roundRect(ctx, -cw / 2, -ch / 2, cw, ch, 4);
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = 'rgba(226,196,132,0.95)';
    ctx.lineWidth = 1.2;
    roundRect(ctx, -cw / 2 + 1.6, -ch / 2 + 1.6, cw - 3.2, ch - 3.2, 3);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(226,196,132,0.35)';
    ctx.lineWidth = 0.6;
    roundRect(ctx, -cw / 2 + 3.6, -ch / 2 + 3.6, cw - 7.2, ch - 7.2, 2);
    ctx.stroke();

    var shine = ctx.createLinearGradient(-cw / 2, -ch / 2, cw / 2, ch / 2);
    shine.addColorStop(0, 'rgba(255,235,240,0.2)');
    shine.addColorStop(0.5, 'rgba(255,235,240,0)');
    ctx.fillStyle = shine;
    roundRect(ctx, -cw / 2 + 2, -ch / 2 + 2, cw - 4, ch - 4, 3);
    ctx.fill();

    ctx.strokeStyle = 'rgba(255,224,205,0.3)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(-cw / 2 + 3, -ch / 2 + 3);
    ctx.lineTo(0, 1);
    ctx.lineTo(cw / 2 - 3, -ch / 2 + 3);
    ctx.stroke();

    var seal = ctx.createRadialGradient(-0.6, ch / 2 - 8.6, 0.2, 0, ch / 2 - 8, 3.2);
    seal.addColorStop(0, '#F0D98A');
    seal.addColorStop(1, '#9C7A24');
    ctx.fillStyle = seal;
    ctx.beginPath();
    ctx.arc(0, ch / 2 - 8, 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  /* ---------- 花瓣 ---------- */
  function resetPetal(petal, initial) {
    var swayPx = Math.sin(sceneSway()) * 90;
    petal.x = 240 + swayPx + (Math.random() - 0.5) * 280;
    petal.y = initial ? Math.random() * H : -20 - Math.random() * 60;
    petal.vy = 18 + Math.random() * 12;
    petal.vx = (Math.random() - 0.5) * 28;
    petal.freq = 0.28 + Math.random() * 0.22;
    petal.phase = Math.random() * Math.PI * 2;
    petal.size = 2 + Math.random() * 2.2;
    petal.rot = Math.random() * Math.PI;
    petal.spin = (Math.random() - 0.5) * 1.6;
    petal.alpha = 0.45 + Math.random() * 0.35;
    petal.color = palette[Math.floor(Math.random() * palette.length)];
  }

  function initPetals() {
    petals = [];
    for (var i = 0; i < PETAL_TOTAL; i++) {
      var petal = {};
      resetPetal(petal, true);
      petals.push(petal);
    }
  }

  function updatePetals(dt) {
    for (var i = 0; i < petals.length; i++) {
      var p = petals[i];
      var wind = Math.sin(time * p.freq * Math.PI * 2 + p.phase) * 11;
      p.x += (p.vx + wind) * dt;
      p.y += p.vy * dt;
      p.rot += p.spin * dt;
      if (p.y > H + 24 || p.x < -40 || p.x > W + 40) resetPetal(p, false);
    }
  }

  function drawPetals() {
    for (var i = 0; i < petals.length; i++) {
      var p = petals[i];
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.ellipse ? ctx.ellipse(0, 0, p.size, p.size * 0.62, 0, 0, Math.PI * 2)
                  : ctx.arc(0, 0, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  /* ---------- 绘制 ---------- */
  function draw() {
    if (!ctx) return;
    var s = view.scale * dpr;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(s, 0, 0, s, view.offsetX * dpr, view.offsetY * dpr);

    var now = performance.now();
    var pulse = cardsPulse >= 0 && now < pulseUntil ? Math.sin((pulseUntil - now) / 520 * Math.PI) : 0;

    // 整树呼吸感：花簇与挂签一起做极小角度旋转，视频背景保持不动
    ctx.save();
    ctx.translate(PIVOT.x, PIVOT.y);
    ctx.rotate(sceneSway());
    ctx.translate(-PIVOT.x, -PIVOT.y);

    drawClusters();

    for (var c = 0; c < cards.length; c++) {
      var anchor = ANCHORS[c];
      if (!anchor) continue;
      drawCard(anchor, cards[c], c === cardsPulse ? pulse : 0);
    }
    ctx.restore();

    drawPetals();
  }

  function loop(ts) {
    if (!running) return;
    if (!lastTime) lastTime = ts;
    var dt = Math.min((ts - lastTime) / 1000, 0.05);
    lastTime = ts;
    time += dt;
    updatePetals(dt);
    draw();
    rafId = window.requestAnimationFrame(loop);
  }

  function start() {
    if (running || reduceMotion) return;
    running = true;
    lastTime = 0;
    rafId = window.requestAnimationFrame(loop);
  }

  function stop() {
    running = false;
    if (rafId) window.cancelAnimationFrame(rafId);
    rafId = 0;
  }

  /* 心愿数 → 花簇 / 挂签 / 开花程度 */
  function applyTier(n) {
    var count = typeof n === 'number' && isFinite(n) && n > 0 ? Math.floor(n) : 0;
    wishCount = count;

    if (count === 0) {
      clusterCount = 3;
      openness = 0.5;
    } else if (count <= 3) {
      clusterCount = 3 + count;
      openness = 0.62 + count * 0.09;
    } else {
      clusterCount = Math.min(CLUSTER_POINTS.length, 6 + (count - 3));
      openness = 0.92;
    }

    var tagTotal = Math.min(ANCHORS.length, count);
    var list = [];
    for (var i = 0; i < tagTotal; i++) {
      list.push(palette[i % palette.length]);
    }
    cards = list;
  }

  function setWishCount(n) {
    applyTier(n);
    if (reduceMotion) draw();
  }

  function setCards(colors) {
    var src = colors && colors.length ? colors : DEFAULT_CARD_COLORS;
    palette = [];
    for (var i = 0; i < src.length; i++) palette.push(src[i]);
    applyTier(wishCount);
    if (reduceMotion) draw();
  }

  function pulse(index) {
    cardsPulse = index;
    pulseUntil = performance.now() + 2200;
    window.setTimeout(function () {
      if (performance.now() >= pulseUntil) cardsPulse = -1;
    }, 2400);
  }

  function init(el) {
    canvas = el;
    if (!canvas || !canvas.getContext) return;
    ctx = canvas.getContext('2d');
    if (!ctx) return;

    video = document.getElementById('bgVideo');
    reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    resize();
    applyTier(0);
    if (!reduceMotion) initPetals();
    start();
    if (reduceMotion) {
      time = 1.6;
      draw();
    }

    if (video) {
      video.addEventListener('playing', function () {
        video.classList.add('is-playing');
      });
      var tryPlay = function () {
        var p = video.play();
        if (p && p.catch) {
          p.catch(function () {
            // 自动播放被拦截时保留静态清晰帧
          });
        }
      };
      tryPlay();
      document.addEventListener('click', tryPlay, { once: true });
    }

    window.addEventListener('resize', function () {
      resize();
      if (reduceMotion) draw();
    });

    if (window.ResizeObserver) {
      try {
        var ro = new ResizeObserver(function () {
          resize();
          if (reduceMotion) draw();
        });
        ro.observe(canvas);
      } catch (e2) {
        // 忽略
      }
    }

    if (window.matchMedia) {
      try {
        var mq = window.matchMedia('(prefers-reduced-motion: reduce)');
        var onChange = function () {
          reduceMotion = !!mq.matches;
          if (reduceMotion) {
            stop();
            draw();
          } else {
            if (!petals.length) initPetals();
            start();
          }
        };
        if (mq.addEventListener) mq.addEventListener('change', onChange);
        else if (mq.addListener) mq.addListener(onChange);
      } catch (e3) {
        // 忽略
      }
    }

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        stop();
        if (video) video.pause();
      } else {
        start();
        if (video) {
          var p = video.play();
          if (p && p.catch) p.catch(function () {});
        }
      }
    });
  }

  window.SakuraScene = {
    init: init,
    setCards: setCards,
    setWishCount: setWishCount,
    pulse: pulse
  };
})();
