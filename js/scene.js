(function () {
  'use strict';

  var W = 480;
  var H = 853;

  var canvas = null;
  var ctx = null;
  var video = null;
  var dpr = 1;
  var view = { scale: 1, offsetX: 0, offsetY: 0 };
  var running = false;
  var lastTime = 0;
  var time = 0;
  var cards = [];
  var cardsPulse = -1;
  var pulseUntil = 0;
  var rafId = 0;

  var ANCHORS = [
    { x: 150, y: 305, drop: 50, phase: 0.2, speed: 0.85 },
    { x: 318, y: 315, drop: 56, phase: 1.9, speed: 0.72 },
    { x: 198, y: 368, drop: 44, phase: 3.1, speed: 0.95 },
    { x: 288, y: 378, drop: 52, phase: 4.4, speed: 0.78 },
    { x: 240, y: 262, drop: 64, phase: 5.3, speed: 0.66 },
    { x: 118, y: 358, drop: 40, phase: 2.6, speed: 0.9 }
  ];

  var DEFAULT_CARD_COLORS = ['#8E1B24', '#A3242E', '#8E1B24', '#B33B2E', '#A3242E'];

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

  function drawCard(anchor, color, pulseAmount) {
    var ang = Math.sin(time * anchor.speed + anchor.phase) * 0.15;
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

  function draw() {
    if (!ctx) return;
    var s = view.scale * dpr;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(s, 0, 0, s, view.offsetX * dpr, view.offsetY * dpr);

    var now = performance.now();
    var pulse = cardsPulse >= 0 && now < pulseUntil ? Math.sin((pulseUntil - now) / 520 * Math.PI) : 0;
    for (var c = 0; c < cards.length; c++) {
      var anchor = ANCHORS[c];
      if (!anchor) continue;
      drawCard(anchor, cards[c], c === cardsPulse ? pulse : 0);
    }
  }

  function loop(ts) {
    if (!running) return;
    if (!lastTime) lastTime = ts;
    var dt = Math.min((ts - lastTime) / 1000, 0.05);
    lastTime = ts;
    time += dt;
    draw();
    rafId = window.requestAnimationFrame(loop);
  }

  function start() {
    if (running) return;
    running = true;
    lastTime = 0;
    rafId = window.requestAnimationFrame(loop);
  }

  function stop() {
    running = false;
    if (rafId) window.cancelAnimationFrame(rafId);
    rafId = 0;
  }

  function setCards(colors) {
    var list = [];
    var src = colors && colors.length ? colors : DEFAULT_CARD_COLORS;
    var count = Math.min(ANCHORS.length, Math.max(5, src.length));
    for (var i = 0; i < count; i++) {
      list.push(src[i % src.length]);
    }
    cards = list;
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
    resize();
    setCards([]);
    start();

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
    });

    if (window.ResizeObserver) {
      try {
        var ro = new ResizeObserver(function () { resize(); });
        ro.observe(canvas);
      } catch (e2) {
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
    pulse: pulse
  };
})();
