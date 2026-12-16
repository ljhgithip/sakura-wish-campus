(function () {
  'use strict';

  /* ================= 常量与配置 ================= */

  var STORE_PREFIX = 'campusWish_';
  var KEYS = {
    letters: STORE_PREFIX + 'letters_v1',
    words: STORE_PREFIX + 'words_v1',
    admin: STORE_PREFIX + 'admin_session_v1'
  };

  var ADMIN_PASS = 'sakura2026';
  var SALT = 'sakura-letter-tree::';
  var BASE_COUNT = 6000;

  /* 纯离线作品：零网络请求，数据只走本机存储与信笺码。 */
  var CODE_PREFIX_LETTER = 'SHK1:';
  var CODE_PREFIX_NOTIFY = 'SHN1:';

  var PAPER_OPTIONS = [
    { id: 'paper-1', name: '素白栀子', file: '038d3f624297dc9cf8f4354fd943e245.png', box: { left: 20, right: 3, top: 13, bottom: 9 } },
    { id: 'paper-2', name: '蓝山水彩', file: '5ff21065941387236096d7ea98380df8.png', box: { left: 17, right: 17, top: 15, bottom: 24 } },
    { id: 'paper-3', name: '淡绿雏菊', file: '31002ab3f4d954faf1316e0b98a556ea.png', box: { left: 12, right: 12, top: 10, bottom: 10 } },
    { id: 'paper-4', name: '粉樱花瓣', file: '46ebcbf97dc095ba914f1963fd89b7af.png', box: { left: 8, right: 8, top: 9, bottom: 8 } },
    { id: 'paper-5', name: '暖黄便签', file: '6825a1b6df541b2977d813e5af29cab8.png', box: { left: 14, right: 6, top: 8, bottom: 8 } },
    { id: 'paper-6', name: '星空心语', file: 'a516538450b01383118c629ba7a6e33f.png', box: { left: 12, right: 12, top: 10, bottom: 10 } }
  ];

  var ENVELOPE_OPTIONS = [
    { id: 'envelope-1', name: '火漆红封', file: '3ae644daf32762395f89074714135df7.png' },
    { id: 'envelope-2', name: '经典红封', file: 'd99a5e52498c83341ddcd710f3a4d722.png' },
    { id: 'envelope-3', name: '青绿卡通', file: '13c3a1f1b77fc62c24b9a84c2c7c86bf.png' }
  ];

  var FONT_OPTIONS = [
    { id: 'f1', name: '霞鹜文楷', family: '"LXGW WenKai","KaiTi","STKaiti",serif' },
    { id: 'f2', name: '圆润可爱', family: '"ZCOOL KuaiLe","YouYuan","Microsoft YaHei",sans-serif' },
    { id: 'f3', name: '东方大楷', family: '"Alimama DongFangDaKai","STXingkai","KaiTi",serif' },
    { id: 'f4', name: '古风刀隶', family: '"Alimama DaoLiTi","STXinwei","KaiTi",serif' },
    { id: 'f5', name: '现代标黑', family: '"YouSheBiaoTiHei","Microsoft YaHei","PingFang SC",sans-serif' },
    { id: 'f6', name: '思源宋体', family: '"Noto Serif SC","Source Han Serif SC","SimSun",serif' },
    { id: 'f7', name: '思源黑体', family: '"Noto Sans SC","Source Han Sans SC","Microsoft YaHei",sans-serif' },
    { id: 'f8', name: '系统楷体', family: '"KaiTi","STKaiti",serif' },
    { id: 'f9', name: '系统行书', family: '"STXingkai","Xingkai SC","KaiTi",cursive' },
    { id: 'f10', name: '系统幼圆', family: '"YouYuan","Yuanti SC","Microsoft YaHei",sans-serif' },
    { id: 'f11', name: '系统仿宋', family: '"FangSong","STFangsong",serif' },
    { id: 'f12', name: '系统新魏', family: '"STXinwei","Weibei SC","KaiTi",serif' },
    { id: 'f13', name: '手写英文', family: '"Caveat","Segoe Script","Bradley Hand",cursive' },
    { id: 'f14', name: '花体英文', family: '"Great Vibes","Segoe Script","Brush Script MT",cursive' },
    { id: 'f15', name: '经典宋体', family: '"SimSun","Songti SC",serif' }
  ];

  var COLOR_OPTIONS = [
    { name: '樱粉', value: '#F7A1B8' },
    { name: '正红', value: '#D7263D' },
    { name: '鎏金', value: '#D4AF37' },
    { name: '雾蓝', value: '#6C8EBF' },
    { name: '烟紫', value: '#9B6FB0' },
    { name: '竹绿', value: '#6FA98A' },
    { name: '暖橙', value: '#E08A4B' },
    { name: '奶白', value: '#FFF6EE' }
  ];

  var DEFAULT_WORDS = ['傻', '蠢', '滚', '去死', '废物', '垃圾', '骗子', '赌博', '色情', '暴力', '恐怖', '加微信', '二维码', '转账', '毒品', '自杀'];

  var COUPLES = [
    {
      id: 'couple-1',
      names: '阿泽 & 小满',
      days: 1000,
      quote: '把每一天都写成情书',
      avatars: [{ ch: '泽', bg: 'linear-gradient(140deg,#E8A6BE,#C96F92)' }, { ch: '满', bg: 'linear-gradient(140deg,#F3C98B,#C99A4E)' }],
      paperStyle: 'paper-4',
      fontStyle: 'f1',
      blessing: '愿你被这世界温柔以待',
      content: '小满：\n\n见字如面。\n今天路过我们第一次见面的那家小店，门口的樱花开得正盛，风一吹，花瓣落在肩上，像你那天回头笑的样子。\n\n我总说日子过得太快，可和你在一起的每一天，都想慢慢过。早上你把牛奶热好，晚上我把灯留着，这些普通的小事，攒起来就是一整个春天。\n\n等花再落一次，我们就去看海，好不好？',
      sign: '阿泽'
    },
    {
      id: 'couple-2',
      names: '陆沉 & 星野',
      days: 730,
      quote: '山高路远，信会先到',
      avatars: [{ ch: '陆', bg: 'linear-gradient(140deg,#8FA9CF,#5C7BA6)' }, { ch: '星', bg: 'linear-gradient(140deg,#B9A0D8,#8A6AB0)' }],
      paperStyle: 'paper-6',
      fontStyle: 'f8',
      blessing: '此去山高水长，记得想我',
      content: '星野：\n\n我又出发了，这一次去更远的地方。\n车窗外的山一层叠着一层，天黑下来的时候，星星特别亮，我忽然就想起你。\n\n你总问我，跑那么远值得吗。我想，值得的。因为每到一个新的地方，我都会想，下次要带你来看看。\n\n信比人快，先到你手里。等我回来，带你去吃那家你说想吃的面。',
      sign: '陆沉'
    },
    {
      id: 'couple-3',
      names: '陈屿 & 南栀',
      days: 520,
      quote: '你是我所有春天的名字',
      avatars: [{ ch: '屿', bg: 'linear-gradient(140deg,#86B7A6,#4E8A78)' }, { ch: '栀', bg: 'linear-gradient(140deg,#F2C8D6,#D890AC)' }],
      paperStyle: 'paper-2',
      fontStyle: 'f2',
      blessing: '春天来了，你也来了',
      content: '南栀：\n\n楼下的玉兰开了，白得像你晾在阳台上的那件衬衫。\n我摘了一小枝，夹在这封信里，虽然寄到你手里时大概已经干了，但还是想让你闻闻这个春天。\n\n你走之后，我把我们的合照洗了出来，放在书桌边。加班到很晚的时候抬头看一眼，就觉得没那么累了。\n\n等你回来，我们去看一场樱花吧。',
      sign: '陈屿'
    },
    {
      id: 'couple-4',
      names: '周野 & 禾禾',
      days: 365,
      quote: '每天想你一遍，就是我的日常',
      avatars: [{ ch: '野', bg: 'linear-gradient(140deg,#D9A47E,#B0714B)' }, { ch: '禾', bg: 'linear-gradient(140deg,#C8D59C,#8FA35B)' }],
      paperStyle: 'paper-5',
      fontStyle: 'f5',
      blessing: '今天的你也辛苦了',
      content: '禾禾：\n\n今天是我们在一起的第一年。\n我数了数，我们一起吃了很多顿饭，看了很多场电影，也吵过几次小架，但每次都是你先笑，然后我也忍不住笑。\n\n谢谢你愿意陪我把日子过得这么具体。\n以后还有很多个一年，我想和你一个一个地过。',
      sign: '周野'
    }
  ];

  /* ================= 状态 ================= */

  var letters = [];
  var displayedCount = null;
  var sensitiveWords = DEFAULT_WORDS.slice();
  var draft = {};
  var writeStep = 1;
  var receiveStep = 'search';
  var searchResults = [];
  var currentLetter = null;
  var successLetter = null;
  var imageReturnScreen = 'screen-letter';
  var lastPaint = null;
  var resizeTimer = 0;
  var adminKeyword = '';
  var adminLogged = false;
  var detailLetterId = '';
  var confirmResolver = null;
  var successCode = '';
  var toastTimer = 0;
  var adminPressTimer = 0;
  var imageCache = {};

  /* ================= 通用工具 ================= */

  function $(id) {
    return document.getElementById(id);
  }

  function clearNode(node) {
    if (!node) return;
    while (node.firstChild) node.removeChild(node.firstChild);
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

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

  function readJSON(key, fallback) {
    try {
      var raw = window.localStorage.getItem(key);
      if (!raw) return fallback;
      var val = JSON.parse(raw);
      return val === null || val === undefined ? fallback : val;
    } catch (e) {
      return fallback;
    }
  }

  function writeJSON(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      toast('本地空间不足，暂时无法保存');
      return false;
    }
  }

  function formatTime(ts) {
    var d = new Date(ts);
    var pad = function (n) { return n < 10 ? '0' + n : '' + n; };
    return d.getFullYear() + '年' + (d.getMonth() + 1) + '月' + d.getDate() + '日 ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  }

  function toast(message, duration) {
    var node = $('toast');
    if (!node) return;
    node.textContent = message;
    node.classList.add('show');
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      node.classList.remove('show');
    }, duration || 2400);
  }

  function askConfirm(title, message, okText, cancelText) {
    var modal = $('modal-confirm');
    $('confirmTitle').textContent = title || '提示';
    $('confirmMessage').textContent = message || '';
    $('confirmOk').textContent = okText || '确认';
    $('confirmCancel').textContent = cancelText || '取消';
    modal.classList.add('active');
    modal.setAttribute('aria-hidden', 'false');
    return new Promise(function (resolve) {
      confirmResolver = resolve;
    });
  }

  function resolveConfirm(value) {
    var modal = $('modal-confirm');
    modal.classList.remove('active');
    modal.setAttribute('aria-hidden', 'true');
    if (confirmResolver) {
      var fn = confirmResolver;
      confirmResolver = null;
      fn(value);
    }
  }

  function hideAllScreens() {
    var screens = document.querySelectorAll('.screen');
    for (var i = 0; i < screens.length; i++) {
      screens[i].classList.remove('active');
      screens[i].setAttribute('aria-hidden', 'true');
    }
  }

  function showScreen(id) {
    hideAllScreens();
    var target = $(id);
    if (!target) return;
    target.classList.add('active');
    target.setAttribute('aria-hidden', 'false');
  }

  /* ================= 答案归一化与哈希 ================= */

  function normalizeAnswer(input) {
    var s = String(input === undefined || input === null ? '' : input).trim().toLowerCase();
    s = s.replace(/[\uFF01-\uFF5E]/g, function (ch) {
      return String.fromCharCode(ch.charCodeAt(0) - 0xFEE0);
    });
    s = s.replace(/\u3000/g, ' ');
    var map = {
      '，': ',', '。': '.', '！': '!', '？': '?', '、': ',', '；': ';', '：': ':',
      '“': '"', '”': '"', '‘': "'", '’': "'", '（': '(', '）': ')', '【': '[', '】': ']',
      '《': '<', '》': '>', '—': '-', '－': '-', '～': '~', '·': '.', '•': '.', '「': '"', '」': '"'
    };
    s = s.replace(/[，。！？、；：“”‘’（）【】《》—－～·•「」]/g, function (ch) {
      return map[ch] || ch;
    });
    s = s.replace(/\s+/g, '');
    return s;
  }

  function sha256Hex(message) {
    function rotr(x, n) { return (x >>> n) | (x << (32 - n)); }
    var K = [
      0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
      0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
      0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
      0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
      0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
      0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
      0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
      0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
    ];
    var bytes = new TextEncoder().encode(String(message));
    var len = bytes.length;
    var total = (((len + 8) >> 6) + 1) * 64;
    var buffer = new Uint8Array(total);
    buffer.set(bytes);
    buffer[len] = 0x80;
    var view = new DataView(buffer.buffer);
    var bitLen = len * 8;
    view.setUint32(total - 4, bitLen >>> 0);
    view.setUint32(total - 8, Math.floor(bitLen / 4294967296));
    var h = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
    var w = new Uint32Array(64);
    for (var i = 0; i < total; i += 64) {
      for (var j = 0; j < 16; j++) w[j] = view.getUint32(i + j * 4);
      for (j = 16; j < 64; j++) {
        var s0 = rotr(w[j - 15], 7) ^ rotr(w[j - 15], 18) ^ (w[j - 15] >>> 3);
        var s1 = rotr(w[j - 2], 17) ^ rotr(w[j - 2], 19) ^ (w[j - 2] >>> 10);
        w[j] = (w[j - 16] + s0 + w[j - 7] + s1) >>> 0;
      }
      var a = h[0], b = h[1], c = h[2], d = h[3], e = h[4], f = h[5], g = h[6], hh = h[7];
      for (j = 0; j < 64; j++) {
        var S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
        var ch = (e & f) ^ ((~e) & g);
        var t1 = (hh + S1 + ch + K[j] + w[j]) >>> 0;
        var S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
        var maj = (a & b) ^ (a & c) ^ (b & c);
        var t2 = (S0 + maj) >>> 0;
        hh = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = b; b = a; a = (t1 + t2) >>> 0;
      }
      h[0] = (h[0] + a) >>> 0; h[1] = (h[1] + b) >>> 0; h[2] = (h[2] + c) >>> 0; h[3] = (h[3] + d) >>> 0;
      h[4] = (h[4] + e) >>> 0; h[5] = (h[5] + f) >>> 0; h[6] = (h[6] + g) >>> 0; h[7] = (h[7] + hh) >>> 0;
    }
    return h.map(function (x) {
      return ('00000000' + x.toString(16)).slice(-8);
    }).join('');
  }

  function hashAnswer(answer) {
    return sha256Hex(SALT + normalizeAnswer(answer));
  }

  /* ================= 数据读写 ================= */

  function loadData() {
    letters = readJSON(KEYS.letters, []);
    if (!Array.isArray(letters)) letters = [];
    letters.forEach(function (item) {
      if (typeof item.notified !== 'boolean') item.notified = false;
      if (item.status !== 'approved' && item.status !== 'rejected') item.status = 'approved';
    });
    var words = readJSON(KEYS.words, null);
    if (Array.isArray(words) && words.length) {
      sensitiveWords = words;
    } else {
      sensitiveWords = DEFAULT_WORDS.slice();
    }
  }

  function saveLetters() {
    writeJSON(KEYS.letters, letters);
    refreshSceneCards();
  }

  /* ================= 信笺码 / 告知请求码（纯离线 LZ + Base64） ================= */

  function buildLetterCode(data) {
    var payload = {
      s: data.senderName,
      r: data.recipientName,
      q: data.question,
      a: data.answer,
      c: data.content,
      b: data.blessing,
      p: data.paperStyle,
      f: data.fontStyle,
      k: data.cardColor,
      e: data.envelopeStyle,
      t: data.createdAt
    };
    return CODE_PREFIX_LETTER + LZString.compressToBase64(JSON.stringify(payload));
  }

  function parseLetterCode(raw) {
    var text = String(raw || '').replace(/\s+/g, '');
    if (text.indexOf(CODE_PREFIX_LETTER) !== 0) {
      throw new Error('不是有效的信笺码（应以 SHK1: 开头）');
    }
    var body = text.slice(CODE_PREFIX_LETTER.length);
    if (!body) throw new Error('信笺码内容为空');
    var json = LZString.decompressFromBase64(body);
    if (!json) throw new Error('信笺码已损坏或不完整，请重新复制');
    var obj = JSON.parse(json);
    if (!obj || typeof obj !== 'object' || !obj.s || !obj.q || typeof obj.c !== 'string') {
      throw new Error('信笺码内容不完整');
    }
    return {
      id: 'C' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      createdAt: Number(obj.t) || Date.now(),
      senderName: String(obj.s),
      recipientName: String(obj.r || ''),
      question: String(obj.q),
      answer: String(obj.a || ''),
      content: String(obj.c),
      blessing: String(obj.b || ''),
      paperStyle: obj.p || 'paper-4',
      fontStyle: obj.f || '',
      cardColor: obj.k || '#C0392B',
      envelopeStyle: obj.e || 'envelope-1',
      status: 'approved',
      fromCode: true
    };
  }

  function buildNotifyCode(data) {
    var payload = { r: data.recipientName, c: data.contact, n: data.need, t: data.createdAt };
    return CODE_PREFIX_NOTIFY + LZString.compressToBase64(JSON.stringify(payload));
  }

  function selectAllIn(nodeId, okText) {
    var node = $(nodeId);
    if (!node || !node.value) {
      toast('暂无可复制的内容');
      return;
    }
    try {
      node.focus();
      node.setSelectionRange(0, node.value.length);
    } catch (e) { /* 忽略 */ }
    toast(okText || '已全选，请长按文字选择「复制」');
  }

  /* ---------- 告知请求（生成请求码，不上传） ---------- */

  function openNotify() {
    ['inputNotifyRecipient', 'inputNotifyContact', 'inputNotifyNeed'].forEach(function (id) {
      $(id).value = '';
    });
    $('countNotifyNeed').textContent = '0';
    $('notifyCodeBox').hidden = true;
    $('notifyCodeText').value = '';
    showScreen('screen-notify');
  }

  function submitNotifyRequest() {
    var recipient = $('inputNotifyRecipient').value.trim();
    var contact = $('inputNotifyContact').value.trim();
    var need = $('inputNotifyNeed').value.trim();
    if (!recipient || !contact || !need) {
      toast('请填写收件人姓名、联系方式和联系需求');
      return;
    }
    var code = buildNotifyCode({
      recipientName: recipient,
      contact: contact,
      need: need,
      createdAt: Date.now()
    });
    $('notifyCodeBox').hidden = false;
    $('notifyCodeText').value = code;
    toast('请求码已生成，请复制后与信笺码一起发给作者');
  }

  function totalCount() {
    return BASE_COUNT + letters.length;
  }

  function updateCounter(animate) {
    var numNode = $('letterCountNum');
    var box = $('letterCount');
    if (!numNode || !box) return;
    var target = totalCount();
    if (displayedCount === null || !animate) {
      displayedCount = target;
      numNode.textContent = String(target);
      return;
    }
    if (displayedCount === target) return;
    var from = displayedCount;
    displayedCount = target;
    box.classList.remove('bump');
    void box.offsetWidth;
    box.classList.add('bump');
    var startTime = performance.now();
    var duration = 680;
    var tick = function (now) {
      var t = Math.min((now - startTime) / duration, 1);
      var eased = 1 - Math.pow(1 - t, 3);
      numNode.textContent = String(Math.round(from + (target - from) * eased));
      if (t < 1) window.requestAnimationFrame(tick);
    };
    window.requestAnimationFrame(tick);
  }

  function visibleLetters() {
    return letters.filter(function (item) {
      return item.status === 'approved';
    });
  }

  function refreshSceneCards() {
    if (!window.SakuraScene) return;
    var approved = visibleLetters().sort(function (a, b) { return b.createdAt - a.createdAt; }).slice(0, 6);
    var colors = approved.map(function (item) { return item.cardColor || '#C0392B'; });
    window.SakuraScene.setCards(colors);
  }

  /* ================= 首页与入口 ================= */

  function initHome() {
    $('btnWrite').addEventListener('click', openWrite);
    $('btnReceive').addEventListener('click', openReceive);
    $('btnNotifyRequest').addEventListener('click', openNotify);
    bindAdminEntry();
  }

  function bindAdminEntry() {
    var btn = $('adminEntry');
    var tapCount = 0;
    var tapTimer = 0;
    var startTimer = function () {
      if (adminPressTimer) window.clearTimeout(adminPressTimer);
      adminPressTimer = window.setTimeout(function () {
        adminPressTimer = 0;
        openAdmin();
      }, 3000);
    };
    var cancelTimer = function () {
      if (adminPressTimer) {
        window.clearTimeout(adminPressTimer);
        adminPressTimer = 0;
      }
    };
    btn.addEventListener('pointerdown', startTimer);
    btn.addEventListener('pointerup', cancelTimer);
    btn.addEventListener('pointercancel', cancelTimer);
    btn.addEventListener('pointerleave', cancelTimer);
    btn.addEventListener('click', function () {
      tapCount += 1;
      if (tapTimer) window.clearTimeout(tapTimer);
      tapTimer = window.setTimeout(function () {
        tapCount = 0;
      }, 2000);
      if (tapCount >= 6) {
        tapCount = 0;
        openAdmin();
      }
    });
    btn.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  }

  /* ================= 写信流程 ================= */

  function buildProgress() {
    var host = $('writeProgress');
    clearNode(host);
    for (var i = 0; i < 5; i++) {
      host.appendChild(el('i'));
    }
  }

  function buildOptionGrids() {
    var paperGrid = $('paperGrid');
    clearNode(paperGrid);
    PAPER_OPTIONS.forEach(function (opt) {
      var btn = el('button', 'opt-thumb');
      btn.type = 'button';
      btn.setAttribute('data-value', opt.id);
      var img = el('img');
      img.src = 'assets/' + opt.file;
      img.alt = opt.name + '信纸';
      var label = el('span', '', opt.name);
      btn.appendChild(img);
      btn.appendChild(label);
      btn.addEventListener('click', function () {
        draft.paperStyle = opt.id;
        markSelected(paperGrid, opt.id);
        updateLivePreview();
        refreshNextState();
      });
      paperGrid.appendChild(btn);
    });

    var fontGrid = $('fontGrid');
    clearNode(fontGrid);
    FONT_OPTIONS.forEach(function (opt) {
      var btn = el('button', 'font-opt');
      btn.type = 'button';
      btn.setAttribute('data-value', opt.id);
      var sample = el('span', 'font-sample ' + opt.id, '见字如面');
      var name = el('span', 'font-name', opt.name);
      btn.appendChild(sample);
      btn.appendChild(name);
      btn.addEventListener('click', function () {
        draft.fontStyle = opt.id;
        markSelected(fontGrid, opt.id);
        updateLivePreview();
        refreshNextState();
      });
      fontGrid.appendChild(btn);
    });

    var colorGrid = $('colorGrid');
    clearNode(colorGrid);
    COLOR_OPTIONS.forEach(function (opt) {
      var btn = el('button', 'color-opt');
      btn.type = 'button';
      btn.setAttribute('data-value', opt.value);
      btn.setAttribute('aria-label', opt.name);
      btn.style.backgroundColor = opt.value;
      btn.title = opt.name;
      btn.addEventListener('click', function () {
        draft.cardColor = opt.value;
        markColorSelected(opt.value);
        $('inputHex').value = '';
        refreshNextState();
      });
      colorGrid.appendChild(btn);
    });

    var envGrid = $('envelopeGrid');
    clearNode(envGrid);
    ENVELOPE_OPTIONS.forEach(function (opt) {
      var btn = el('button', 'opt-thumb');
      btn.type = 'button';
      btn.setAttribute('data-value', opt.id);
      var img = el('img');
      img.src = 'assets/' + opt.file;
      img.alt = opt.name + '信封';
      var label = el('span', '', opt.name);
      btn.appendChild(img);
      btn.appendChild(label);
      btn.addEventListener('click', function () {
        draft.envelopeStyle = opt.id;
        markSelected(envGrid, opt.id);
        refreshNextState();
      });
      envGrid.appendChild(btn);
    });
  }

  function markSelected(container, value) {
    var nodes = container.querySelectorAll('[data-value]');
    for (var i = 0; i < nodes.length; i++) {
      if (nodes[i].getAttribute('data-value') === value) {
        nodes[i].classList.add('selected');
      } else {
        nodes[i].classList.remove('selected');
      }
    }
  }

  function markColorSelected(value) {
    var container = $('colorGrid');
    var nodes = container.querySelectorAll('[data-value]');
    var matched = false;
    for (var i = 0; i < nodes.length; i++) {
      var same = nodes[i].getAttribute('data-value').toUpperCase() === String(value).toUpperCase();
      if (same) matched = true;
      if (same) {
        nodes[i].classList.add('selected');
      } else {
        nodes[i].classList.remove('selected');
      }
    }
    if (!matched) {
      $('colorNote').textContent = '已选择自定义颜色 ' + value + '，答对密题后信卡就是它。';
    } else {
      $('colorNote').textContent = '答对密题后，树上出现的信卡就是这个颜色。';
    }
  }

  function openWrite() {
    draft = {
      paperStyle: 'paper-4',
      fontStyle: 'f1',
      cardColor: '#D7263D',
      envelopeStyle: 'envelope-1'
    };
    writeStep = 1;
    var ids = ['inputQuestion', 'inputAnswer', 'inputContent', 'inputSender', 'inputRecipient', 'inputBlessing', 'inputHex'];
    ids.forEach(function (id) {
      $(id).value = '';
    });
    updateCounters();
    markSelected($('paperGrid'), 'paper-4');
    markSelected($('fontGrid'), 'f1');
    markColorSelected('#D7263D');
    markSelected($('envelopeGrid'), 'envelope-1');
    $('colorNote').textContent = '答对密题后，树上出现的信卡就是这个颜色。';
    updateLivePreview();
    applyStep(1, true);
    showScreen('screen-write');
  }

  function updateCounters() {
    $('countQuestion').textContent = String($('inputQuestion').value.length);
    $('countAnswer').textContent = String($('inputAnswer').value.length);
    $('countContent').textContent = String($('inputContent').value.length);
    $('countBlessing').textContent = String($('inputBlessing').value.length);
  }

  function stepValid(step) {
    if (step === 1) {
      return $('inputQuestion').value.trim().length > 0 && $('inputAnswer').value.trim().length > 0;
    }
    if (step === 2) {
      return $('inputContent').value.trim().length > 0;
    }
    if (step === 3) {
      return $('inputSender').value.trim().length > 0 &&
        $('inputRecipient').value.trim().length > 0 &&
        $('inputBlessing').value.trim().length > 0;
    }
    if (step === 4) {
      return !!draft.paperStyle && !!draft.fontStyle && !!draft.cardColor && !!draft.envelopeStyle;
    }
    return true;
  }

  function refreshNextState() {
    var next = $('writeNext');
    if (writeStep === 5) {
      next.disabled = false;
      return;
    }
    next.disabled = !stepValid(writeStep);
  }

  function applyStep(step, silent) {
    writeStep = step;
    for (var i = 1; i <= 5; i++) {
      var panel = $('writeStep' + i);
      if (!panel) continue;
      if (i === step) {
        panel.classList.add('active');
      } else {
        panel.classList.remove('active');
      }
    }
    var bars = $('writeProgress').querySelectorAll('i');
    for (var j = 0; j < bars.length; j++) {
      if (j < step) {
        bars[j].classList.add('on');
      } else {
        bars[j].classList.remove('on');
      }
    }
    $('writeStepLabel').textContent = '第 ' + step + ' / 5 步';
    $('writePrev').textContent = step === 1 ? '取消' : '上一步';
    $('writeNext').textContent = step === 5 ? '封存这封信' : '下一步';
    refreshNextState();
    if (step === 4) updateLivePreview();
    var body = $('screen-write').querySelector('.panel-body');
    if (body && !silent) body.scrollTop = 0;
  }

  function draftTouched() {
    if (writeStep > 1) return true;
    return ['inputQuestion', 'inputAnswer', 'inputContent', 'inputSender', 'inputRecipient', 'inputBlessing'].some(function (id) {
      return $(id).value.trim().length > 0;
    });
  }

  function closeWriteWithConfirm() {
    if (!draftTouched()) {
      hideAllScreens();
      return;
    }
    askConfirm('内容还没封存', '离开后这封信的内容会丢失，确定要离开吗？', '确定离开', '继续写').then(function (ok) {
      if (ok) hideAllScreens();
    });
  }

  function goNextStep() {
    if (!stepValid(writeStep)) {
      toast(stepHintText(writeStep));
      return;
    }
    if (writeStep === 5) {
      submitLetter();
      return;
    }
    if (writeStep === 4) buildPreview();
    applyStep(writeStep + 1);
  }

  function stepHintText(step) {
    if (step === 1) return '请先填写密题和答案';
    if (step === 2) return '请先写下正文';
    if (step === 3) return '请填写写信人、收信人和寄语';
    if (step === 4) return '请把信纸、字体、颜色和信封都选好';
    return '';
  }

  function goPrevStep() {
    if (writeStep === 1) {
      closeWriteWithConfirm();
      return;
    }
    applyStep(writeStep - 1);
  }

  function applyPaperSurface(paperEl, writingEl, paperId) {
    var paper = findPaper(paperId);
    if (!paperEl || !writingEl) return;
    paperEl.style.backgroundImage = 'url("assets/' + paper.file + '")';
    paperEl.style.backgroundSize = '100% 100%';
    var box = paper.box;
    writingEl.style.left = box.left + '%';
    writingEl.style.right = box.right + '%';
    writingEl.style.top = box.top + '%';
    writingEl.style.bottom = box.bottom + '%';
  }

  function renderLinedText(rowsEl, paperId, text, fontId, placeholder) {
    if (!rowsEl) return;
    clearNode(rowsEl);
    var font = findFont(fontId);
    var writing = rowsEl.closest ? rowsEl.closest('.paper-writing') : null;
    var width = writing ? writing.clientWidth : (rowsEl.parentNode ? rowsEl.parentNode.clientWidth : 320);
    if (!width) width = 320;
    var fontSize = Math.max(16, Math.round(width * 0.046));
    var lineHeight = Math.round(fontSize * 1.9);
    var padX = Math.max(6, Math.round(width * 0.022));
    var available = Math.max(40, width - padX * 2 - 2);
    var content = String(text === undefined || text === null ? '' : text).replace(/\r/g, '');
    var hasContent = content.trim().length > 0;
    var display = hasContent ? content : (placeholder || '');
    var fontSpec = fontSize + 'px ' + font.family;
    var lines = wrapText(display, available * 0.98, fontSpec, fontSize);
    rowsEl.style.fontFamily = font.family;
    for (var i = 0; i < lines.length; i++) {
      var row = el('div', 'writing-row');
      row.style.height = lineHeight + 'px';
      row.style.fontSize = fontSize + 'px';
      row.style.lineHeight = (lineHeight - 2) + 'px';
      row.style.paddingLeft = padX + 'px';
      row.style.paddingRight = padX + 'px';
      if (!hasContent) row.style.color = '#B49A9A';
      row.textContent = lines[i] || '';
      rowsEl.appendChild(row);
    }
    if (rowsEl.parentNode) rowsEl.parentNode.scrollTop = 0;
  }

  function updateLivePreview() {
    if (!$('livePreview') || !$('liveWriting') || !$('liveRows')) return;
    applyPaperSurface($('livePreview'), $('liveWriting'), draft.paperStyle);
    renderLinedText($('liveRows'), draft.paperStyle, $('inputContent').value, draft.fontStyle, '写下的正文会显示在这里');
  }

  function buildPreview() {
    var paper = findPaper(draft.paperStyle);
    var envelope = findEnvelope(draft.envelopeStyle);
    $('previewEnvelope').src = 'assets/' + envelope.file;
    $('previewTo').textContent = '致 ' + $('inputRecipient').value.trim();
    $('previewBlessing').textContent = '「' + $('inputBlessing').value.trim() + '」';
    $('previewFrom').textContent = $('inputSender').value.trim() + ' 寄';
    applyPaperSurface($('previewPaper'), $('previewWriting'), draft.paperStyle);
    renderLinedText($('previewRows'), draft.paperStyle, $('inputContent').value, draft.fontStyle, '');
    $('previewPaperName').textContent = '信纸 · ' + paper.name;
    $('previewFontName').textContent = '字体 · ' + findFont(draft.fontStyle).name;
    $('previewColorName').textContent = '信卡 · ' + draft.cardColor;
  }

  function findPaper(id) {
    for (var i = 0; i < PAPER_OPTIONS.length; i++) {
      if (PAPER_OPTIONS[i].id === id) return PAPER_OPTIONS[i];
    }
    return PAPER_OPTIONS[3];
  }

  function findEnvelope(id) {
    for (var i = 0; i < ENVELOPE_OPTIONS.length; i++) {
      if (ENVELOPE_OPTIONS[i].id === id) return ENVELOPE_OPTIONS[i];
    }
    return ENVELOPE_OPTIONS[0];
  }

  function findFont(id) {
    for (var i = 0; i < FONT_OPTIONS.length; i++) {
      if (FONT_OPTIONS[i].id === id) return FONT_OPTIONS[i];
    }
    return FONT_OPTIONS[0];
  }

  function scanSensitive(text) {
    var hits = [];
    var lower = String(text).toLowerCase();
    for (var i = 0; i < sensitiveWords.length; i++) {
      var word = sensitiveWords[i];
      if (!word) continue;
      if (lower.indexOf(String(word).toLowerCase()) !== -1 && hits.indexOf(word) === -1) {
        hits.push(word);
      }
    }
    return hits;
  }

  function submitLetter() {
    var question = $('inputQuestion').value.trim();
    var answer = $('inputAnswer').value.trim();
    var content = $('inputContent').value.trim();
    var sender = $('inputSender').value.trim();
    var recipient = $('inputRecipient').value.trim();
    var blessing = $('inputBlessing').value.trim();

    if (!question || !answer || !content || !sender || !recipient || !blessing) {
      toast('还有内容没有填写完整');
      return;
    }
    if (content.length > 3000) {
      toast('正文最多 3000 字');
      return;
    }

    var hits = scanSensitive([question, content, blessing, sender, recipient].join(' '));
    var proceed = function () {
      var letter = {
        id: 'L' + Date.now().toString(36) + Math.floor(Math.random() * 9999).toString(36),
        createdAt: Date.now(),
        senderName: sender,
        recipientName: recipient,
        question: question,
        answerHash: hashAnswer(answer),
        content: content,
        blessing: blessing,
        paperStyle: draft.paperStyle,
        fontStyle: draft.fontStyle,
        cardColor: draft.cardColor,
        envelopeStyle: draft.envelopeStyle,
        status: 'approved',
        reviewNote: '',
        notified: false
      };
      letters.push(letter);
      saveLetters();
      updateCounter(true);
      successLetter = letter;
      successCode = buildLetterCode({
        senderName: sender,
        recipientName: recipient,
        question: question,
        answer: answer,
        content: content,
        blessing: blessing,
        paperStyle: letter.paperStyle,
        fontStyle: letter.fontStyle,
        cardColor: letter.cardColor,
        envelopeStyle: letter.envelopeStyle,
        createdAt: letter.createdAt
      });
      letter.letterCode = successCode;
      draft = {};
      writeStep = 1;
      showSuccess(letter);
    };

    if (hits.length) {
      askConfirm('有些词需要留意', '内容里出现了：' + hits.slice(0, 5).join('、') + '。建议修改后再封存，仍要提交吗？', '仍然提交', '返回修改').then(function (ok) {
        if (ok) proceed();
      });
    } else {
      proceed();
    }
  }

  /* ================= 收信流程 ================= */

  function openReceive() {
    receiveStep = 'search';
    searchResults = [];
    currentLetter = null;
    $('inputLetterCode').value = '';
    $('inputReply').value = '';
    $('wrongTip').classList.remove('show');
    $('searchEmptyTip').classList.remove('show');
    showReceiveStep('search');
    showScreen('screen-receive');
  }

  function showReceiveStep(step) {
    receiveStep = step;
    var map = { search: 'recvSearch', list: 'recvList', question: 'recvQuestion', envelope: 'recvEnvelope' };
    Object.keys(map).forEach(function (key) {
      var node = $(map[key]);
      if (key === step) {
        node.classList.add('active');
      } else {
        node.classList.remove('active');
      }
    });
    var labels = { search: '寻找来信', list: '选择信件', question: '回答密题', envelope: '信封已开启' };
    $('receiveStepLabel').textContent = labels[step] || '';
  }

  function doSearch() {
    var raw = $('inputLetterCode').value.trim();
    if (!raw) {
      toast('请先粘贴信笺码');
      return;
    }
    var parts = raw.split(/[\r\n]+/).map(function (s) { return s.trim(); }).filter(Boolean);
    var parsed = [];
    var failed = 0;
    parts.forEach(function (part) {
      try {
        parsed.push(parseLetterCode(part));
      } catch (e) {
        failed += 1;
      }
    });
    if (!parsed.length) {
      $('searchEmptyTip').classList.add('show');
      toast('信笺码无法识别，请检查是否复制完整');
      return;
    }
    $('searchEmptyTip').classList.remove('show');
    searchResults = parsed;
    if (parsed.length === 1) {
      openQuestion(parsed[0]);
    } else {
      renderLetterList();
      showReceiveStep('list');
    }
    if (failed) toast('有 ' + failed + ' 段信笺码无法识别，已跳过');
  }

  function renderLetterList() {
    var host = $('letterList');
    clearNode(host);
    $('listTitle').textContent = '共 ' + searchResults.length + ' 封信，点一封来答题';
    searchResults.forEach(function (item) {
      var btn = el('button', 'letter-item');
      btn.type = 'button';
      var dot = el('span', 'letter-dot');
      dot.style.backgroundColor = item.cardColor || '#C0392B';
      var main = el('span', 'letter-main');
      var top = el('span', 'letter-item-top');
      top.appendChild(el('span', 'letter-from', '来自 ' + item.senderName));
      top.appendChild(el('span', 'letter-time', formatTime(item.createdAt)));
      main.appendChild(top);
      // 安全：列表只渲染写信人、密题、时间、信卡颜色，绝不渲染答案 / 正文 / 寄语
      main.appendChild(el('span', 'letter-question', item.question));
      var arrow = el('span', 'letter-arrow', '›');
      btn.appendChild(dot);
      btn.appendChild(main);
      btn.appendChild(arrow);
      btn.addEventListener('click', function () {
        openQuestion(item);
      });
      host.appendChild(btn);
    });
  }

  function openQuestion(letter) {
    currentLetter = letter;
    $('questionFrom').textContent = '来自 ' + letter.senderName + ' 的信';
    $('questionText').textContent = letter.question;
    $('inputReply').value = '';
    $('wrongTip').classList.remove('show');
    showReceiveStep('question');
  }

  function verifyAnswer() {
    if (!currentLetter) return;
    var reply = $('inputReply').value;
    if (!reply.trim()) {
      toast('请先写下你的答案');
      return;
    }
    if (normalizeAnswer(reply) === normalizeAnswer(currentLetter.answer)) {
      $('wrongTip').classList.remove('show');
      onAnswerCorrect(currentLetter);
    } else {
      $('wrongTip').classList.add('show');
      var field = $('inputReply').parentNode;
      field.classList.remove('shake');
      void field.offsetWidth;
      field.classList.add('shake');
      window.setTimeout(function () {
        field.classList.remove('shake');
      }, 460);
      toast('答案不对，再想想～');
    }
  }

  function onAnswerCorrect(letter) {
    var fx = $('revealFx');
    var card = $('revealCard');
    card.style.background = 'linear-gradient(160deg, ' + letter.cardColor + ', rgba(90,20,26,0.92))';
    fx.classList.add('active');
    if (window.SakuraScene) {
      try { window.SakuraScene.pulse(0); } catch (e) { /* 忽略 */ }
    }
    window.setTimeout(function () {
      fx.classList.remove('active');
      showEnvelope(letter);
    }, 1500);
  }

  function showEnvelope(letter) {
    var envelope = findEnvelope(letter.envelopeStyle);
    var img = $('bigEnvelope');
    img.src = 'assets/' + envelope.file;
    img.classList.remove('opening');
    $('envTo').textContent = '致 ' + letter.recipientName;
    $('envBlessing').textContent = '「' + letter.blessing + '」';
    $('envFrom').textContent = letter.senderName + ' 寄';
    showReceiveStep('envelope');
  }

  function paintUserLetter(letter) {
    applyPaperSurface($('letterPaper'), $('letterWriting'), letter.paperStyle);
    $('letterMeta').textContent = '致 ' + letter.recipientName + ' · ' + formatTime(letter.createdAt);
    $('letterBlessing').textContent = '「' + letter.blessing + '」';
    $('letterSign').textContent = '—— ' + letter.senderName;
    renderLinedText($('letterRows'), letter.paperStyle, letter.content, letter.fontStyle, '');
    lastPaint = { kind: 'letter', data: letter };
  }

  function openLetterView() {
    if (!currentLetter) return;
    paintUserLetter(currentLetter);
    showScreen('screen-letter');
  }

  function openLetterWithAnimation() {
    var img = $('bigEnvelope');
    img.classList.add('opening');
    window.setTimeout(function () {
      img.classList.remove('opening');
      openLetterView();
    }, 680);
  }

  /* ================= 信件导出为图片 ================= */

  var measureCanvas = document.createElement('canvas');
  var measureCtx = measureCanvas.getContext('2d');

  function loadImage(src) {
    if (imageCache[src]) return Promise.resolve(imageCache[src]);
    return new Promise(function (resolve, reject) {
      var img = new Image();
      img.onload = function () {
        imageCache[src] = img;
        resolve(img);
      };
      img.onerror = function () {
        reject(new Error('image load failed'));
      };
      img.src = src;
    });
  }

  function wrapText(text, maxWidth, font, fontSize) {
    measureCtx.font = font;
    var paragraphs = String(text).split('\n');
    var lines = [];
    for (var p = 0; p < paragraphs.length; p++) {
      var para = paragraphs[p];
      if (!para.length) {
        lines.push('');
        continue;
      }
      var line = '';
      for (var i = 0; i < para.length; i++) {
        var test = line + para.charAt(i);
        if (measureCtx.measureText(test).width > maxWidth && line.length) {
          lines.push(line);
          line = para.charAt(i);
        } else {
          line = test;
        }
      }
      lines.push(line);
    }
    return lines;
  }

  function buildLetterImage(letter) {
    var paper = findPaper(letter.paperStyle);
    var font = findFont(letter.fontStyle);
    return loadImage('assets/' + paper.file).then(function (img) {
      var width = 900;
      var baseH = Math.round(width * img.naturalHeight / img.naturalWidth);
      var box = paper.box;
      var panelX = width * box.left / 100;
      var panelW = width - panelX - width * box.right / 100;
      var panelTop = baseH * box.top / 100;
      var fontSize = Math.max(26, Math.round(panelW * 0.046));
      var lineHeight = Math.round(fontSize * 1.9);
      var padX = Math.round(panelW * 0.022);
      var available = panelW - padX * 2 - 4;
      var fontSpec = fontSize + 'px ' + font.family;
      var content = String(letter.content || '').replace(/\r/g, '');
      var lines = wrapText(content, available * 0.98, fontSpec, fontSize);
      var headerH = Math.round(fontSize * 2.9);
      var signH = Math.round(fontSize * 2.4);
      var panelH = headerH + lines.length * lineHeight + signH;
      var needed = Math.max(baseH, panelTop + panelH + baseH * box.bottom / 100 + 30);

      var canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = needed;
      var c = canvas.getContext('2d');
      c.drawImage(img, 0, 0, width, needed);

      c.fillStyle = 'rgba(255,251,246,0.84)';
      roundRect(c, panelX, panelTop, panelW, panelH, 18);
      c.fill();
      c.strokeStyle = 'rgba(150,120,110,0.18)';
      c.lineWidth = 1;
      roundRect(c, panelX, panelTop, panelW, panelH, 18);
      c.stroke();

      c.textAlign = 'left';
      c.textBaseline = 'alphabetic';
      c.fillStyle = '#9A7E7E';
      c.font = Math.round(fontSize * 0.62) + 'px "KaiTi","STKaiti",serif';
      c.fillText('致 ' + letter.recipientName + ' · ' + formatTime(letter.createdAt), panelX + padX, panelTop + fontSize * 1.25, available);
      c.fillStyle = '#8A5A6A';
      c.fillText('「' + letter.blessing + '」', panelX + padX, panelTop + fontSize * 2.1, available);

      c.fillStyle = '#4A3A3A';
      c.font = fontSpec;
      for (var i = 0; i < lines.length; i++) {
        var rowTop = panelTop + headerH + i * lineHeight;
        var ruleY = rowTop + lineHeight - 2;
        c.strokeStyle = 'rgba(150,120,110,0.32)';
        c.lineWidth = 1;
        c.beginPath();
        c.moveTo(panelX + 2, ruleY);
        c.lineTo(panelX + panelW - 2, ruleY);
        c.stroke();
        c.fillText(lines[i] || '', panelX + padX, ruleY - 3, available);
      }

      c.textAlign = 'right';
      c.fillStyle = '#6A4753';
      c.font = Math.round(fontSize * 0.62) + 'px "KaiTi","STKaiti",serif';
      c.fillText('—— ' + letter.senderName, panelX + panelW - padX, panelTop + headerH + lines.length * lineHeight + fontSize * 1.6);

      c.textAlign = 'center';
      c.fillStyle = '#A99093';
      c.font = '20px "PingFang SC","Microsoft YaHei",sans-serif';
      c.fillText('樱花信树 · 一纸心事，托樱枝寄出', width / 2, needed - 40);
      return canvas.toDataURL('image/png');
    });
  }

  function buildNoticeImage(letter) {
    return loadImage('assets/sakura_ref.jpg').then(function (img) {
      var width = 900;
      var height = 1200;
      var canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      var c = canvas.getContext('2d');

      var base = c.createLinearGradient(0, 0, 0, height);
      base.addColorStop(0, '#4A4363');
      base.addColorStop(0.35, '#A87C9C');
      base.addColorStop(0.62, '#C98FB0');
      base.addColorStop(1, '#5E3350');
      c.fillStyle = base;
      c.fillRect(0, 0, width, height);

      var dw = width;
      var dh = width * img.naturalHeight / img.naturalWidth;
      var dy = 300;
      c.globalAlpha = 0.55;
      try { c.filter = 'blur(18px)'; } catch (e0) { /* 忽略 */ }
      c.drawImage(img, 0, dy - 30, width, height - dy + 120);
      c.filter = 'none';
      c.globalAlpha = 1;
      c.drawImage(img, 0, dy, dw, dh);

      var mist = c.createLinearGradient(0, dy - 50, 0, dy + 40);
      mist.addColorStop(0, 'rgba(200,150,180,0)');
      mist.addColorStop(0.5, 'rgba(200,150,180,0.35)');
      mist.addColorStop(1, 'rgba(200,150,180,0)');
      c.fillStyle = mist;
      c.fillRect(0, dy - 50, width, 90);

      var mist2 = c.createLinearGradient(0, dy + dh - 50, 0, dy + dh + 60);
      mist2.addColorStop(0, 'rgba(200,150,180,0)');
      mist2.addColorStop(0.5, 'rgba(200,150,180,0.35)');
      mist2.addColorStop(1, 'rgba(200,150,180,0)');
      c.fillStyle = mist2;
      c.fillRect(0, dy + dh - 50, width, 110);

      var shade = c.createLinearGradient(0, 0, 0, height);
      shade.addColorStop(0, 'rgba(24,12,30,0.5)');
      shade.addColorStop(0.45, 'rgba(24,12,30,0.16)');
      shade.addColorStop(1, 'rgba(24,12,30,0.66)');
      c.fillStyle = shade;
      c.fillRect(0, 0, width, height);

      c.strokeStyle = 'rgba(226,196,132,0.55)';
      c.lineWidth = 2;
      roundRect(c, 22, 22, width - 44, height - 44, 22);
      c.stroke();

      c.textAlign = 'center';
      c.fillStyle = 'rgba(255,238,245,0.92)';
      c.font = '24px "KaiTi","STKaiti",serif';
      c.fillText('樱 花 信 树', width / 2, 118);

      c.fillStyle = 'rgba(240,214,150,0.9)';
      c.fillRect(width / 2 - 34, 140, 68, 1);

      c.fillStyle = '#FFF7FB';
      c.font = '52px "KaiTi","STKaiti",serif';
      c.fillText('我给你挂了一封信', width / 2, 254);

      c.fillStyle = 'rgba(255,238,246,0.92)';
      c.font = '28px "PingFang SC","Microsoft YaHei",sans-serif';
      c.fillText('把信笺码发给 ta', width / 2, 332);
      c.fillText('在收信页粘贴，答对密题就能读到', width / 2, 380);

      var qFont = '30px "KaiTi","STKaiti",serif';
      var qLines = wrapText('密题：' + letter.question, 680, qFont, 30);
      var qh = 88 + qLines.length * 48;
      var qy = 470;
      c.fillStyle = 'rgba(255,250,246,0.14)';
      roundRect(c, 100, qy, width - 200, qh, 18);
      c.fill();
      c.strokeStyle = 'rgba(226,196,132,0.45)';
      c.lineWidth = 1;
      roundRect(c, 100, qy, width - 200, qh, 18);
      c.stroke();
      c.fillStyle = 'rgba(240,214,150,0.95)';
      c.font = '20px "PingFang SC","Microsoft YaHei",sans-serif';
      c.fillText('只属于你们的密题', width / 2, qy + 36);
      c.fillStyle = '#FFF4F8';
      c.font = qFont;
      for (var i = 0; i < qLines.length; i++) {
        c.fillText(qLines[i], width / 2, qy + 84 + i * 48, 640);
      }

      var codeText = letter.letterCode || '';
      if (codeText && codeText.length <= 900) {
        var codeFont = '18px "PingFang SC","Microsoft YaHei",sans-serif';
        var codeLines = wrapText(codeText, 650, codeFont, 18);
        var codeY = qy + qh + 36;
        var codeH = 54 + codeLines.length * 26;
        c.fillStyle = 'rgba(255,250,246,0.12)';
        roundRect(c, 100, codeY, width - 200, codeH, 14);
        c.fill();
        c.strokeStyle = 'rgba(226,196,132,0.4)';
        c.lineWidth = 1;
        roundRect(c, 100, codeY, width - 200, codeH, 14);
        c.stroke();
        c.fillStyle = 'rgba(240,214,150,0.95)';
        c.font = '18px "PingFang SC","Microsoft YaHei",sans-serif';
        c.textAlign = 'left';
        c.fillText('信笺码', 122, codeY + 28);
        c.fillStyle = '#FFF4F8';
        c.font = codeFont;
        for (var ci = 0; ci < codeLines.length; ci++) {
          c.fillText(codeLines[ci], 122, codeY + 52 + ci * 26);
        }
        c.textAlign = 'center';
      } else if (codeText) {
        c.fillStyle = 'rgba(255,238,246,0.9)';
        c.font = '20px "PingFang SC","Microsoft YaHei",sans-serif';
        c.fillText('信笺码较长，请在作品内复制文本发送', width / 2, qy + qh + 70);
      }

      c.fillStyle = '#F3D8A6';
      c.font = '30px "KaiTi","STKaiti",serif';
      c.fillText('—— 写信人：' + letter.senderName, width / 2, height - 150);

      c.fillStyle = 'rgba(255,232,242,0.6)';
      c.font = '20px "PingFang SC","Microsoft YaHei",sans-serif';
      c.fillText('长按图片可保存，发给 ta 来收信', width / 2, height - 92);

      return canvas.toDataURL('image/png');
    });
  }

  function saveLetterImage() {
    if (!currentLetter) return;
    imageReturnScreen = 'screen-letter';
    toast('正在生成信件图片…');
    buildLetterImage(currentLetter).then(function (dataUrl) {
      $('letterImage').src = dataUrl;
      showScreen('screen-image');
    }).catch(function () {
      toast('图片生成失败，请稍后再试');
    });
  }

  /* ================= 通知与模范情侣 ================= */

  function showSuccess(letter) {
    $('successText').textContent = '已为「' + letter.recipientName + '」写好一封信。把信笺码发给 ta，ta 在收信页粘贴即可打开。';
    $('letterCodeText').value = successCode || '';
    showScreen('screen-success');
  }

  function markNotified(letter) {
    if (!letter) return;
    if (!letter.notified) {
      letter.notified = true;
      saveLetters();
    }
  }

  function showPoster(letter) {
    if (!letter) return;
    imageReturnScreen = 'screen-success';
    toast('正在生成信笺海报…');
    buildNoticeImage(letter).then(function (dataUrl) {
      $('letterImage').src = dataUrl;
      showScreen('screen-image');
    }).catch(function () {
      toast('海报生成失败，请稍后再试');
    });
  }

  function renderCouples() {
    var track = $('couplesTrack');
    if (!track) return;
    clearNode(track);
    COUPLES.forEach(function (couple) {
      var btn = el('button', 'couple-card');
      btn.type = 'button';
      var top = el('div', 'couple-top');
      var avatars = el('div', 'couple-avatars');
      couple.avatars.forEach(function (item) {
        var a = el('span', 'couple-avatar', item.ch);
        a.style.background = item.bg;
        avatars.appendChild(a);
      });
      top.appendChild(avatars);
      top.appendChild(el('span', 'couple-names', couple.names));
      btn.appendChild(top);
      btn.appendChild(el('div', 'couple-days', '在一起 ' + couple.days + ' 天'));
      btn.appendChild(el('div', 'couple-quote', '「' + couple.quote + '」'));
      btn.addEventListener('click', function () {
        openCouple(couple);
      });
      track.appendChild(btn);
    });
  }

  function paintCouple(couple) {
    applyPaperSurface($('couplePaper'), $('coupleWriting'), couple.paperStyle);
    $('coupleMeta').textContent = '模范情侣 · ' + couple.names + ' · 在一起 ' + couple.days + ' 天';
    $('coupleBlessing').textContent = '「' + couple.blessing + '」';
    $('coupleSign').textContent = '—— ' + couple.sign;
    renderLinedText($('coupleRows'), couple.paperStyle, couple.content, couple.fontStyle, '');
    lastPaint = { kind: 'couple', data: couple };
  }

  function openCouple(couple) {
    paintCouple(couple);
    showScreen('screen-couple');
  }

  function repaintOnResize() {
    if (!lastPaint) return;
    if (document.getElementById('screen-letter').classList.contains('active') && currentLetter) {
      paintUserLetter(currentLetter);
    } else if (document.getElementById('screen-couple').classList.contains('active')) {
      paintCouple(lastPaint.data);
    }
  }

  /* ================= 后台管理 ================= */

  function openAdmin() {
    if (adminLogged) {
      showAdminPanel();
      showScreen('screen-admin');
      return;
    }
    $('adminPass').value = '';
    $('adminPassTip').classList.remove('show');
    $('adminGate').style.display = '';
    $('adminPanel').hidden = true;
    showScreen('screen-admin');
  }

  function loginAdmin() {
    var pass = $('adminPass').value;
    if (pass === ADMIN_PASS) {
      adminLogged = true;
      $('adminPassTip').classList.remove('show');
      showAdminPanel();
      toast('已进入后台');
    } else {
      $('adminPassTip').classList.add('show');
      var gate = $('adminGate');
      gate.classList.remove('shake');
      void gate.offsetWidth;
      gate.classList.add('shake');
    }
  }

  function showAdminPanel() {
    $('adminGate').style.display = 'none';
    $('adminPanel').hidden = false;
    $('sensitiveWords').value = sensitiveWords.join('，');
    renderAdminList();
  }

  function statusText(status) {
    if (status === 'pending') return '待审';
    if (status === 'approved') return '已通过';
    if (status === 'rejected') return '已驳回';
    return '未知';
  }

  function statusClass(status) {
    if (status === 'pending') return 'status-pending';
    if (status === 'approved') return 'status-approved';
    return 'status-rejected';
  }

  function renderAdminList() {
    var host = $('adminList');
    clearNode(host);
    var keyword = adminKeyword.trim().toLowerCase();
    var list = letters.slice().sort(function (a, b) { return b.createdAt - a.createdAt; });
    if (keyword) {
      list = list.filter(function (item) {
        var pool = [item.senderName, item.recipientName, item.content, item.blessing, item.question].join(' ').toLowerCase();
        return pool.indexOf(keyword) !== -1;
      });
    }
    $('adminCount').textContent = '共 ' + list.length + ' 封信';
    if (!list.length) {
      var empty = el('p', 'admin-hint', '还没有信件，去写第一封吧。');
      host.appendChild(empty);
      return;
    }
    list.forEach(function (item) {
      var btn = el('button', 'admin-item');
      btn.type = 'button';
      var dot = el('span', 'letter-dot');
      dot.style.backgroundColor = item.cardColor || '#C0392B';
      var main = el('span', 'admin-item-main');
      var title = el('span', 'admin-item-title', item.senderName + ' 写给 ' + item.recipientName);
      var pill = el('span', 'status-pill ' + statusClass(item.status), statusText(item.status));
      title.appendChild(pill);
      title.appendChild(el('span', 'status-pill ' + (item.notified ? 'pill-notified' : 'pill-unnotified'), item.notified ? '已通知' : '未通知'));
      main.appendChild(title);
      main.appendChild(el('span', 'admin-item-sub', formatTime(item.createdAt)));
      main.appendChild(el('span', 'admin-item-preview', item.content.slice(0, 42)));
      btn.appendChild(dot);
      btn.appendChild(main);
      btn.addEventListener('click', function () {
        openDetail(item.id);
      });
      host.appendChild(btn);
    });
  }

  function openDetail(id) {
    detailLetterId = id;
    var letter = findLetterById(id);
    if (!letter) return;
    $('detailStatus').textContent = statusText(letter.status);
    var meta = $('detailMeta');
    clearNode(meta);
    meta.appendChild(buildMetaLine('写信人', letter.senderName));
    meta.appendChild(buildMetaLine('收信人', letter.recipientName));
    meta.appendChild(buildMetaLine('寄语', letter.blessing));
    meta.appendChild(buildMetaLine('时间', formatTime(letter.createdAt)));
    meta.appendChild(buildMetaLine('信纸', findPaper(letter.paperStyle).name + ' · ' + findFont(letter.fontStyle).name));
    meta.appendChild(buildMetaLine('通知', letter.notified ? '已通知收信人' : '未通知'));
    $('detailQuestion').textContent = letter.question;
    var contentNode = $('detailContent');
    clearNode(contentNode);
    appendHighlighted(contentNode, letter.content);
    showScreen('screen-admin-detail');
  }

  function buildMetaLine(label, value) {
    var p = el('p');
    p.appendChild(el('b', '', label + '：'));
    p.appendChild(document.createTextNode(value));
    return p;
  }

  function appendHighlighted(container, text) {
    var lower = String(text).toLowerCase();
    var pos = 0;
    while (pos < text.length) {
      var bestIndex = -1;
      var bestWord = '';
      for (var i = 0; i < sensitiveWords.length; i++) {
        var word = sensitiveWords[i];
        if (!word) continue;
        var idx = lower.indexOf(String(word).toLowerCase(), pos);
        if (idx !== -1 && (bestIndex === -1 || idx < bestIndex || (idx === bestIndex && word.length > bestWord.length))) {
          bestIndex = idx;
          bestWord = word;
        }
      }
      if (bestIndex === -1) {
        container.appendChild(document.createTextNode(text.slice(pos)));
        break;
      }
      if (bestIndex > pos) {
        container.appendChild(document.createTextNode(text.slice(pos, bestIndex)));
      }
      container.appendChild(el('mark', '', text.slice(bestIndex, bestIndex + bestWord.length)));
      pos = bestIndex + bestWord.length;
    }
  }

  function findLetterById(id) {
    for (var i = 0; i < letters.length; i++) {
      if (letters[i].id === id) return letters[i];
    }
    return null;
  }

  function updateLetterStatus(status) {
    var letter = findLetterById(detailLetterId);
    if (!letter) return;
    letter.status = status;
    saveLetters();
    $('detailStatus').textContent = statusText(status);
    renderAdminList();
    toast(status === 'approved' ? '已审核通过' : '已驳回');
  }

  function removeLetter() {
    var letter = findLetterById(detailLetterId);
    if (!letter) return;
    askConfirm('删除这封信', '删除后无法恢复，确定要删除吗？', '确定删除', '取消').then(function (ok) {
      if (!ok) return;
      letters = letters.filter(function (item) { return item.id !== detailLetterId; });
      saveLetters();
      updateCounter(false);
      detailLetterId = '';
      renderAdminList();
      showScreen('screen-admin');
      toast('信件已删除');
    });
  }

  function saveWords() {
    var raw = $('sensitiveWords').value || '';
    var parts = raw.split(/[,，\n\r、]/);
    var list = [];
    parts.forEach(function (part) {
      var word = part.trim();
      if (word && list.indexOf(word) === -1) list.push(word);
    });
    sensitiveWords = list.length ? list : DEFAULT_WORDS.slice();
    writeJSON(KEYS.words, sensitiveWords);
    $('sensitiveWords').value = sensitiveWords.join('，');
    toast('敏感词库已保存');
  }

  /* ================= 事件绑定 ================= */

  function bindEvents() {
    buildProgress();
    buildOptionGrids();

    var writeInputs = ['inputQuestion', 'inputAnswer', 'inputContent', 'inputSender', 'inputRecipient', 'inputBlessing'];
    writeInputs.forEach(function (id) {
      var node = $(id);
      node.addEventListener('input', function () {
        updateCounters();
        updateLivePreview();
        refreshNextState();
      });
    });

    $('writeNext').addEventListener('click', goNextStep);
    $('writePrev').addEventListener('click', goPrevStep);

    $('inputHex').addEventListener('input', function () {
      var val = $('inputHex').value.trim();
      if (/^#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})$/.test(val)) {
        draft.cardColor = val.length === 4
          ? '#' + val.charAt(1) + val.charAt(1) + val.charAt(2) + val.charAt(2) + val.charAt(3) + val.charAt(3)
          : val;
        markColorSelected(draft.cardColor);
        refreshNextState();
      }
    });

    var closers = document.querySelectorAll('[data-close]');
    for (var i = 0; i < closers.length; i++) {
      closers[i].addEventListener('click', function () {
        var target = this.getAttribute('data-close');
        if (target === 'write') {
          closeWriteWithConfirm();
        } else if (target === 'receive') {
          hideAllScreens();
        } else if (target === 'admin') {
          hideAllScreens();
        } else if (target === 'notify') {
          hideAllScreens();
        }
      });
    }

    $('btnSearch').addEventListener('click', doSearch);
    $('inputLetterCode').addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) doSearch();
    });
    $('btnBackSearch').addEventListener('click', function () {
      showReceiveStep('search');
      $('searchEmptyTip').classList.remove('show');
    });
    $('btnBackList').addEventListener('click', function () {
      // 多封时返回信件列表；单封直进答题时没有列表可回，退回到搜索页
      if (searchResults.length > 1) {
        showReceiveStep('list');
      } else {
        showReceiveStep('search');
      }
    });
    $('btnVerify').addEventListener('click', verifyAnswer);
    $('inputReply').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') verifyAnswer();
    });
    $('btnOpenLetter').addEventListener('click', openLetterWithAnimation);
    $('btnEnvelopeBack').addEventListener('click', function () {
      hideAllScreens();
    });
    $('btnSaveImage').addEventListener('click', saveLetterImage);
    $('btnLetterClose').addEventListener('click', function () {
      hideAllScreens();
    });
    $('btnImageClose').addEventListener('click', function () {
      showScreen(imageReturnScreen || 'screen-letter');
    });

    $('btnNotifyCopy').addEventListener('click', function () {
      if (!successCode) { toast('暂无信笺码'); return; }
      markNotified(successLetter);
      selectAllIn('letterCodeText', '已全选信笺码，请长按选择「复制」');
    });
    $('btnNotifyCard').addEventListener('click', function () {
      if (successLetter) showPoster(successLetter);
    });
    $('btnSuccessHome').addEventListener('click', function () {
      hideAllScreens();
    });
    $('btnCopyClose').addEventListener('click', function () {
      showScreen('screen-success');
    });
    $('btnCopySelect').addEventListener('click', function () {
      var node = $('copyText');
      node.focus();
      node.setSelectionRange(0, node.value.length);
      toast('已全选，长按选择复制');
    });
    $('btnCoupleClose').addEventListener('click', function () {
      hideAllScreens();
    });
    $('btnCoupleUse').addEventListener('click', function () {
      hideAllScreens();
      openWrite();
    });

    $('adminLogin').addEventListener('click', loginAdmin);
    $('adminPass').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') loginAdmin();
    });
    $('adminSearch').addEventListener('input', function () {
      adminKeyword = $('adminSearch').value;
      renderAdminList();
    });
    $('btnSaveWords').addEventListener('click', saveWords);
    $('btnDetailBack').addEventListener('click', function () {
      showScreen('screen-admin');
    });
    $('btnApprove').addEventListener('click', function () {
      updateLetterStatus('approved');
    });
    $('btnReject').addEventListener('click', function () {
      updateLetterStatus('rejected');
    });
    $('btnDelete').addEventListener('click', removeLetter);

    // 告知请求
    $('inputNotifyNeed').addEventListener('input', function () {
      $('countNotifyNeed').textContent = String($('inputNotifyNeed').value.length);
    });
    $('btnSubmitNotify').addEventListener('click', submitNotifyRequest);
    $('btnCopyNotifyCode').addEventListener('click', function () {
      selectAllIn('notifyCodeText', '已全选请求码，请长按选择「复制」');
    });

    $('confirmOk').addEventListener('click', function () {
      resolveConfirm(true);
    });
    $('confirmCancel').addEventListener('click', function () {
      resolveConfirm(false);
    });
    $('modal-confirm').addEventListener('click', function (e) {
      if (e.target === this) resolveConfirm(false);
    });
  }

  /* ================= 启动 ================= */

  function boot() {
    loadData();
    bindEvents();
    initHome();
    renderCouples();
    updateCounter(false);

    window.addEventListener('resize', function () {
      if (resizeTimer) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(function () {
        repaintOnResize();
        if (document.getElementById('screen-write').classList.contains('active')) {
          if (writeStep === 4) updateLivePreview();
          if (writeStep === 5) buildPreview();
        }
      }, 220);
    });
    try {
      if (window.SakuraScene) {
        window.SakuraScene.init($('scene'));
        refreshSceneCards();
      }
    } catch (e) {
      // 场景初始化失败时保持可用
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
