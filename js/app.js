/* =========================================================
   樱花信树·校园版 / Sakura Wish Campus
   页面骨架：屏幕切换、hash 路由、toast、樱花主视觉
   数据层（js/wish-store.js）在本阶段尚未接入，读取时做兜底
   ========================================================= */
(function () {
  'use strict';

  var SCREEN_IDS = ['home', 'wish-post', 'wish-wall', 'mood-check', 'about'];
  var DEFAULT_SCREEN = 'home';

  var sections = {};
  var tabs = [];
  var toastEl = null;
  var toastTimer = 0;

  function $all(sel) {
    return Array.prototype.slice.call(document.querySelectorAll(sel));
  }

  /* ---------- 数据层兜底：wish-store.js 未接入时返回 0 ---------- */
  function readWishCount() {
    try {
      if (typeof window.wishStore === 'undefined' || !window.wishStore) return 0;
      if (typeof window.wishStore.count !== 'function') return 0;
      var n = window.wishStore.count();
      if (typeof n !== 'number' || !isFinite(n) || n <= 0) return 0;
      return Math.floor(n);
    } catch (e) {
      return 0;
    }
  }

  function readWishMeta() {
    var fallback = { myWatered: 0, warm: 0 };
    try {
      var s = window.wishStore;
      if (!s || typeof s.getMeta !== 'function') return fallback;
      var meta = s.getMeta();
      var threshold = typeof s.WARM_THRESHOLD === 'number' ? s.WARM_THRESHOLD : 3;
      var warm = 0;
      var list = typeof s.listWishes === 'function' ? s.listWishes() : null;
      if (list && list.ok && list.data) {
        for (var i = 0; i < list.data.length; i++) {
          if (list.data[i].waterCount >= threshold) warm += 1;
        }
      }
      return {
        myWatered: meta && meta.ok ? meta.data.myWatered : 0,
        warm: warm
      };
    } catch (e) {
      return fallback;
    }
  }

  function renderWishCount() {
    var n = readWishCount();
    var el = document.getElementById('wishCountNum');
    if (el) el.textContent = String(n);

    var meta = readWishMeta();
    var mineEl = document.getElementById('myWateredNum');
    var warmEl = document.getElementById('warmCountNum');
    if (mineEl) mineEl.textContent = String(meta.myWatered);
    if (warmEl) warmEl.textContent = String(meta.warm);

    // 花簇数量与首页计数同源，都来自 wishStore.count()
    if (window.SakuraScene && typeof window.SakuraScene.setWishCount === 'function') {
      window.SakuraScene.setWishCount(n);
    }
  }

  /* ---------- toast ---------- */
  function toast(msg) {
    if (!toastEl || !msg) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-show');
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toastEl.classList.remove('is-show');
      toastTimer = 0;
    }, 1900);
  }

  /* ---------- 屏幕切换 ---------- */
  function normalize(name) {
    return SCREEN_IDS.indexOf(name) >= 0 ? name : DEFAULT_SCREEN;
  }

  function showScreen(name, opts) {
    var target = normalize(name);
    var i;
    var key;
    var sec;

    for (i = 0; i < SCREEN_IDS.length; i++) {
      key = SCREEN_IDS[i];
      sec = sections[key];
      if (!sec) continue;
      var on = key === target;
      if (on) sec.classList.add('is-active');
      else sec.classList.remove('is-active');
      sec.setAttribute('aria-hidden', on ? 'false' : 'true');
      if (on && opts && opts.resetScroll) sec.scrollTop = 0;
    }

    for (i = 0; i < tabs.length; i++) {
      var tab = tabs[i];
      var isOn = tab.getAttribute('data-go') === target;
      if (isOn) {
        tab.classList.add('is-active');
        tab.setAttribute('aria-current', 'page');
      } else {
        tab.classList.remove('is-active');
        tab.removeAttribute('aria-current');
      }
    }

    // 通知各屏做懒渲染（心愿墙等）
    try {
      window.dispatchEvent(new CustomEvent('sakura:screen', { detail: { screen: target } }));
    } catch (e) {
      // 忽略不支持 CustomEvent 的环境
    }
  }

  function go(name, pushHash) {
    var target = normalize(name);
    showScreen(target, { resetScroll: true });
    if (pushHash && window.location.hash !== '#/' + target) {
      window.history.pushState(null, '', '#/' + target);
    }
    if (target === 'home') renderWishCount();
  }

  function screenFromHash() {
    var raw = (window.location.hash || '').replace(/^#\/?/, '');
    return normalize(raw);
  }

  /* ---------- 事件绑定 ---------- */
  function bindTriggers() {
    var triggers = $all('[data-go]');
    for (var i = 0; i < triggers.length; i++) {
      (function (el) {
        el.addEventListener('click', function () {
          go(el.getAttribute('data-go'), true);
        });
      })(triggers[i]);
    }
  }

  function initScene() {
    var canvas = document.getElementById('scene');
    if (!canvas || !window.SakuraScene) return;
    if (typeof window.SakuraScene.init !== 'function') return;
    window.SakuraScene.init(canvas);
    if (typeof window.SakuraScene.setCards === 'function') {
      window.SakuraScene.setCards(['#F7A1B8', '#E87A9E', '#F3C6D8', '#D98BA6', '#EFB3C8', '#E39AB4']);
    }
    if (typeof window.SakuraScene.setWishCount === 'function') {
      window.SakuraScene.setWishCount(readWishCount());
    }
  }

  function init() {
    toastEl = document.getElementById('toast');

    for (var i = 0; i < SCREEN_IDS.length; i++) {
      var sec = document.getElementById('screen-' + SCREEN_IDS[i]);
      if (sec) sections[SCREEN_IDS[i]] = sec;
    }
    tabs = $all('.tab');

    bindTriggers();
    showScreen(screenFromHash(), { resetScroll: true });
    renderWishCount();
    initScene();

    window.addEventListener('hashchange', function () {
      showScreen(screenFromHash(), { resetScroll: true });
    });
    window.addEventListener('popstate', function () {
      showScreen(screenFromHash(), { resetScroll: true });
    });
    window.addEventListener('storage', function () {
      renderWishCount();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  window.SakuraWishApp = {
    go: go,
    toast: toast,
    refreshWishCount: renderWishCount
  };
})();
