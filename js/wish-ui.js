/* =========================================================
   樱花信树·校园版 / Sakura Wish Campus
   页面交互层（js/wish-ui.js）
   - 挂心愿屏：心情标签、匿名开关、内容计数、花瓣颜色、提交
   - 全部取值来自 wishStore.MOODS / PETAL_COLORS，不另造标签与颜色
   - 提交成功手动调用 SakuraWishApp.refreshWishCount()，addWish 不会自动刷新计数
   ========================================================= */
(function (global) {
  'use strict';

  var MAX_CONTENT = 200;
  var MAX_AUTHOR = 24;

  var MOODS_FALLBACK = ['开心', '期待', '平静', '难过', '焦虑', '疲惫'];
  var COLORS_FALLBACK = ['#f7a1b8', '#e87a9e', '#f3c6d8', '#d98ba6', '#efb3c8', '#e39ab4'];

  var els = {};
  var state = { mood: '', color: '' };

  /* ---------- 兜底与工具 ---------- */
  function store() {
    return global.wishStore || null;
  }

  function moodList() {
    var s = store();
    return s && s.MOODS && s.MOODS.length ? s.MOODS.slice() : MOODS_FALLBACK.slice();
  }

  function colorList() {
    var s = store();
    return s && s.PETAL_COLORS && s.PETAL_COLORS.length ? s.PETAL_COLORS.slice() : COLORS_FALLBACK.slice();
  }

  function charLen(str) {
    try {
      return Array.from(str).length;
    } catch (e) {
      return str.length;
    }
  }

  function toast(msg) {
    if (global.SakuraWishApp && typeof global.SakuraWishApp.toast === 'function') {
      global.SakuraWishApp.toast(msg);
    }
  }

  function appGo(name) {
    if (global.SakuraWishApp && typeof global.SakuraWishApp.go === 'function') {
      global.SakuraWishApp.go(name, true);
    }
  }

  function refreshCount() {
    if (global.SakuraWishApp && typeof global.SakuraWishApp.refreshWishCount === 'function') {
      global.SakuraWishApp.refreshWishCount();
    }
  }

  /* ---------- 心情标签 ---------- */
  function buildMoodChips() {
    var list = moodList();
    var frag = document.createDocumentFragment();
    for (var i = 0; i < list.length; i++) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chip';
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', 'false');
      btn.setAttribute('data-mood', list[i]);
      btn.textContent = list[i];
      btn.addEventListener('click', onMoodClick);
      frag.appendChild(btn);
    }
    els.moodChips.appendChild(frag);
    // 默认心情与数据层一致：MOODS[1]（期待）
    setMood(list.length > 1 ? list[1] : list[0]);
  }

  function onMoodClick(e) {
    var mood = e.currentTarget.getAttribute('data-mood');
    setMood(mood);
  }

  function setMood(mood) {
    state.mood = mood;
    var chips = els.moodChips.querySelectorAll('.chip');
    for (var i = 0; i < chips.length; i++) {
      var on = chips[i].getAttribute('data-mood') === mood;
      chips[i].setAttribute('aria-checked', on ? 'true' : 'false');
    }
  }

  /* ---------- 花瓣颜色 ---------- */
  function buildPetals() {
    var list = colorList();
    var frag = document.createDocumentFragment();
    for (var i = 0; i < list.length; i++) {
      var color = list[i];
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'petal';
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', 'false');
      btn.setAttribute('data-color', color);
      btn.setAttribute('aria-label', '花瓣颜色 ' + (i + 1));
      btn.style.background = color;
      btn.addEventListener('click', onPetalClick);
      frag.appendChild(btn);
    }
    els.petalRow.appendChild(frag);
    setColor(list[0]);
  }

  function onPetalClick(e) {
    setColor(e.currentTarget.getAttribute('data-color'));
  }

  function setColor(color) {
    state.color = color;
    var petals = els.petalRow.querySelectorAll('.petal');
    for (var i = 0; i < petals.length; i++) {
      var on = petals[i].getAttribute('data-color') === color;
      petals[i].setAttribute('aria-checked', on ? 'true' : 'false');
    }
  }

  /* ---------- 匿名 / 署名 ---------- */
  function syncAuthorState() {
    var anon = els.anonToggle.checked;
    if (anon) {
      // 切到匿名立即清空，避免切回署名时残留旧名字
      els.authorInput.value = '';
      els.authorInput.disabled = true;
    } else {
      els.authorInput.disabled = false;
    }
  }

  /* ---------- 字数统计 ---------- */
  function updateCounter() {
    var len = charLen(els.contentInput.value);
    var over = len > MAX_CONTENT;
    els.counter.textContent = len + ' / ' + MAX_CONTENT;
    if (over) els.counter.classList.add('is-over');
    else els.counter.classList.remove('is-over');

    if (over) {
      els.contentHint.textContent = '超出 ' + (len - MAX_CONTENT) + ' 字，精简到 ' + MAX_CONTENT + ' 字以内再挂上树。';
      els.contentHint.hidden = false;
      els.submitWish.disabled = true;
    } else {
      els.contentHint.hidden = true;
      els.submitWish.disabled = false;
    }
    return { len: len, over: over };
  }

  /* ---------- reason → 友好文案 ---------- */
  function reasonText(reason) {
    switch (reason) {
      case 'empty':
        return '先写一句心愿，再挂上樱枝吧';
      case 'too_long':
        return '心愿最多 ' + MAX_CONTENT + ' 字，精简一点再提交';
      case 'limit':
        return '本机心愿已到 500 条上限，删掉几条再挂吧';
      case 'storage':
        return '本机空间不足，心愿没能保存';
      default:
        return '心愿没能保存，请稍后再试';
    }
  }

  /* ---------- 提交 ---------- */
  function onSubmit(e) {
    e.preventDefault();

    var s = store();
    if (!s || typeof s.addWish !== 'function') {
      toast('数据层没加载成功，刷新页面再试试');
      return;
    }

    var content = els.contentInput.value;
    var check = updateCounter();
    if (check.over) {
      toast('心愿最多 ' + MAX_CONTENT + ' 字，精简一点再提交');
      return;
    }

    var anon = els.anonToggle.checked;
    var payload = {
      content: content,
      anonymous: anon,
      author: anon ? '' : els.authorInput.value,
      mood: state.mood,
      petalColor: state.color
    };

    var res;
    try {
      res = s.addWish(payload);
    } catch (err) {
      toast('心愿没能保存，请稍后再试');
      return;
    }

    if (!res || !res.ok) {
      toast(reasonText(res && res.reason));
      return;
    }

    // 数据层返回的打码标记要让用户看得见，不静默处理
    if (res.data && res.data.flagged) {
      toast('心愿已挂上树，含敏感词已自动打码');
    } else {
      toast('心愿已挂上树');
    }

    resetForm();
    refreshCount();
    appGo('wish-wall');
  }

  function resetForm() {
    var moods = moodList();
    els.contentInput.value = '';
    els.authorInput.value = '';
    els.anonToggle.checked = true;
    syncAuthorState();
    setMood(moods.length > 1 ? moods[1] : moods[0]);
    setColor(colorList()[0]);
    els.submitWish.disabled = false;
    updateCounter();
  }

  /* ---------- 初始化 ---------- */
  function init() {
    els.form = document.getElementById('wishForm');
    if (!els.form) return;

    els.moodChips = document.getElementById('moodChips');
    els.petalRow = document.getElementById('petalRow');
    els.anonToggle = document.getElementById('anonToggle');
    els.authorInput = document.getElementById('authorInput');
    els.contentInput = document.getElementById('contentInput');
    els.counter = document.getElementById('contentCounter');
    els.contentHint = document.getElementById('contentHint');
    els.submitWish = document.getElementById('submitWish');

    if (!els.moodChips || !els.petalRow || !els.anonToggle || !els.authorInput ||
        !els.contentInput || !els.counter || !els.submitWish) return;

    buildMoodChips();
    buildPetals();
    syncAuthorState();
    updateCounter();

    els.anonToggle.addEventListener('change', syncAuthorState);
    els.contentInput.addEventListener('input', updateCounter);
    els.authorInput.setAttribute('maxlength', String(MAX_AUTHOR));
    els.form.addEventListener('submit', onSubmit);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
