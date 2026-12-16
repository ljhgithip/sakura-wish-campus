/* =========================================================
   樱花信树·校园版 / Sakura Wish Campus
   心愿墙数据层（js/wish-store.js）
   - 纯本地：只读写 localStorage，无任何网络请求
   - 键名统一 campusWish_ 前缀，与抖音版 sakuraLetter_ 完全隔离
   - 内存缓存 + 同步落盘；落盘失败回滚缓存并返回 {ok:false, reason}
   - 除 count() 直接返回数字外，其余 API 统一返回 {ok, data | reason}
   ========================================================= */
(function (global) {
  'use strict';

  /* ---------- 常量 ---------- */
  var PREFIX = 'campusWish_';
  var KEYS = {
    wishes: PREFIX + 'wishes_v1',
    meta: PREFIX + 'meta_v1'
  };

  var SCHEMA_VERSION = 1;
  var MAX_WISHES = 500;
  var MAX_CONTENT = 200;
  var MAX_AUTHOR = 24;
  var MAX_REPLIES = 50;
  var MAX_WATER = 999999;
  var WARM_THRESHOLD = 3;

  var MOODS = ['开心', '期待', '平静', '难过', '焦虑', '疲惫'];
  var PETAL_COLORS = ['#f7a1b8', '#e87a9e', '#f3c6d8', '#d98ba6', '#efb3c8', '#e39ab4'];

  /* 本地演示版占位过滤：不联网拉取，仅做基础劝退与广告词遮蔽。
     命中后替换为 * 并标记 flagged，不丢弃内容。 */
  var SENSITIVE_WORDS = [
    '傻逼', '煞笔', '操你', '草你', '尼玛', '你妈', '妈的', '滚蛋',
    '贱人', '废物', '垃圾堆', '约炮', '色情', '裸聊', '代写', '刷单',
    '日结', '贷款', '博彩', '赌球'
  ];

  /* ---------- 内存态 ---------- */
  var state = {
    wishes: [],
    meta: { myWatered: [], totalWatered: 0, createdAt: 0 }
  };
  var loaded = false;

  /* ---------- 基础工具 ---------- */
  function isArray(v) {
    return Object.prototype.toString.call(v) === '[object Array]';
  }

  function isNum(v) {
    return typeof v === 'number' && isFinite(v);
  }

  function clone(v) {
    try {
      return JSON.parse(JSON.stringify(v));
    } catch (e) {
      return null;
    }
  }

  function now() {
    return Date.now();
  }

  function charLen(str) {
    // 用 Array.from 计码点，避免 emoji 被算成两个字
    try {
      return Array.from(str).length;
    } catch (e) {
      return str.length;
    }
  }

  function trimStr(v) {
    return typeof v === 'string' ? v.replace(/^[\s\u3000]+|[\s\u3000]+$/g, '') : '';
  }

  function makeId(prefix) {
    return prefix + now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  function hexColor(v) {
    return typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v) ? v.toLowerCase() : '';
  }

  /* ---------- localStorage 读写（异常兜底） ---------- */
  function readRaw(key) {
    try {
      return global.localStorage.getItem(key);
    } catch (e) {
      return null;
    }
  }

  function writeRaw(key, value) {
    try {
      global.localStorage.setItem(key, value);
      return true;
    } catch (e) {
      return false;
    }
  }

  function removeRaw(key) {
    try {
      global.localStorage.removeItem(key);
      return true;
    } catch (e) {
      return false;
    }
  }

  function persist() {
    var wishesOk = writeRaw(KEYS.wishes, JSON.stringify(state.wishes));
    if (!wishesOk) return false;
    var metaOk = writeRaw(KEYS.meta, JSON.stringify(state.meta));
    return metaOk;
  }

  /* ---------- 敏感词与文本校验 ---------- */
  function maskSensitive(text) {
    var out = text;
    var hit = false;
    for (var i = 0; i < SENSITIVE_WORDS.length; i++) {
      var w = SENSITIVE_WORDS[i];
      if (w && out.indexOf(w) >= 0) {
        var stars = new Array(w.length + 1).join('*');
        out = out.split(w).join(stars);
        hit = true;
      }
    }
    return { text: out, flagged: hit };
  }

  /* mode: 'strict' 用于新增/更新（超长直接拒绝）；'lenient' 用于加载/导入（截断保留） */
  function normalizeContent(raw, mode) {
    var text = trimStr(raw);
    if (!text) return { ok: false, reason: 'empty' };
    var len = charLen(text);
    if (len > MAX_CONTENT) {
      if (mode === 'strict') return { ok: false, reason: 'too_long' };
      text = Array.from(text).slice(0, MAX_CONTENT).join('');
    }
    var masked = maskSensitive(text);
    return { ok: true, text: masked.text, flagged: masked.flagged };
  }

  function normalizeAuthor(raw) {
    var name = trimStr(raw);
    if (!name) return '';
    if (charLen(name) > MAX_AUTHOR) name = Array.from(name).slice(0, MAX_AUTHOR).join('');
    return name;
  }

  function normalizeMood(raw) {
    return MOODS.indexOf(raw) >= 0 ? raw : MOODS[1];
  }

  /* ---------- 心愿条目规范化 ---------- */
  function normalizeReply(raw) {
    if (!raw || typeof raw !== 'object') return null;
    var content = normalizeContent(raw.content, 'lenient');
    if (!content.ok) return null;
    return {
      id: typeof raw.id === 'string' && raw.id ? raw.id : makeId('r_'),
      content: content.text,
      anonymous: raw.anonymous !== false,
      author: normalizeAuthor(raw.author),
      createdAt: isNum(raw.createdAt) && raw.createdAt > 0 ? Math.round(raw.createdAt) : now(),
      flagged: !!raw.flagged || content.flagged
    };
  }

  function normalizeWish(raw, mode) {
    if (!raw || typeof raw !== 'object') return { ok: false, reason: 'bad_item' };
    var content = normalizeContent(raw.content, mode);
    if (!content.ok) return content;

    var replies = [];
    if (isArray(raw.replies)) {
      for (var i = 0; i < raw.replies.length && replies.length < MAX_REPLIES; i++) {
        var r = normalizeReply(raw.replies[i]);
        if (r) replies.push(r);
      }
    }

    var water = isNum(raw.waterCount) ? Math.floor(raw.waterCount) : 0;
    if (water < 0) water = 0;
    if (water > MAX_WATER) water = MAX_WATER;

    var created = isNum(raw.createdAt) && raw.createdAt > 0 ? Math.round(raw.createdAt) : now();

    return {
      ok: true,
      wish: {
        id: typeof raw.id === 'string' && raw.id ? raw.id : makeId('w_'),
        content: content.text,
        anonymous: raw.anonymous !== false,
        author: raw.anonymous === false ? normalizeAuthor(raw.author) : '',
        mood: normalizeMood(raw.mood),
        petalColor: hexColor(raw.petalColor) || PETAL_COLORS[0],
        createdAt: created,
        waterCount: water,
        replies: replies,
        myWateredAt: isNum(raw.myWateredAt) && raw.myWateredAt > 0 ? Math.round(raw.myWateredAt) : null,
        flagged: !!raw.flagged || content.flagged
      }
    };
  }

  function normalizeMeta(raw) {
    var meta = { myWatered: [], totalWatered: 0, createdAt: now() };
    if (!raw || typeof raw !== 'object') return meta;
    if (isArray(raw.myWatered)) {
      for (var i = 0; i < raw.myWatered.length && meta.myWatered.length < MAX_WISHES; i++) {
        if (typeof raw.myWatered[i] === 'string' && raw.myWatered[i]) meta.myWatered.push(raw.myWatered[i]);
      }
    }
    meta.totalWatered = isNum(raw.totalWatered) && raw.totalWatered >= 0 ? Math.floor(raw.totalWatered) : 0;
    meta.createdAt = isNum(raw.createdAt) && raw.createdAt > 0 ? Math.round(raw.createdAt) : now();
    return meta;
  }

  /* ---------- 加载 ---------- */
  function load() {
    if (loaded) return;
    loaded = true;

    var rawWishes = readRaw(KEYS.wishes);
    if (rawWishes) {
      try {
        var parsed = JSON.parse(rawWishes);
        if (isArray(parsed)) {
          for (var i = 0; i < parsed.length && state.wishes.length < MAX_WISHES; i++) {
            var item = normalizeWish(parsed[i], 'lenient');
            if (item.ok) state.wishes.push(item.wish);
          }
        }
      } catch (e) {
        state.wishes = [];
      }
    }

    var rawMeta = readRaw(KEYS.meta);
    if (rawMeta) {
      try {
        state.meta = normalizeMeta(JSON.parse(rawMeta));
      } catch (e) {
        state.meta = normalizeMeta(null);
      }
    } else {
      state.meta = normalizeMeta(null);
    }

    syncWateredFlag();
  }

  /* 用 meta.myWatered 校正每条心愿的 myWateredAt，避免两处记录不一致 */
  function syncWateredFlag() {
    if (!state.meta.myWatered.length) return;
    for (var i = 0; i < state.wishes.length; i++) {
      var w = state.wishes[i];
      if (!w.myWateredAt && state.meta.myWatered.indexOf(w.id) >= 0) w.myWateredAt = w.createdAt;
    }
  }

  function findIndex(id) {
    for (var i = 0; i < state.wishes.length; i++) {
      if (state.wishes[i].id === id) return i;
    }
    return -1;
  }

  function sortList(list, order) {
    var arr = list.slice();
    if (order === 'warmest') {
      arr.sort(function (a, b) {
        if (b.waterCount !== a.waterCount) return b.waterCount - a.waterCount;
        return b.createdAt - a.createdAt;
      });
    } else {
      arr.sort(function (a, b) {
        return b.createdAt - a.createdAt;
      });
    }
    return arr;
  }

  /* ---------- 对外 API ---------- */
  function addWish(input) {
    load();
    var data = input && typeof input === 'object' ? input : {};
    if (state.wishes.length >= MAX_WISHES) return { ok: false, reason: 'limit' };

    var item = normalizeWish({
      content: data.content,
      anonymous: data.anonymous !== false,
      author: data.author,
      mood: data.mood,
      petalColor: data.petalColor,
      waterCount: 0,
      replies: []
    }, 'strict');
    if (!item.ok) return item;

    var wish = item.wish;
    wish.createdAt = now();
    state.wishes.unshift(wish);

    if (!persist()) {
      state.wishes.shift();
      return { ok: false, reason: 'storage' };
    }
    return { ok: true, data: clone(wish) };
  }

  function listWishes() {
    load();
    return { ok: true, data: sortList(state.wishes, 'latest') };
  }

  function count() {
    try {
      load();
      return state.wishes.length;
    } catch (e) {
      return 0;
    }
  }

  function deleteWish(id) {
    load();
    var idx = findIndex(id);
    if (idx < 0) return { ok: false, reason: 'not_found' };

    var removed = state.wishes.splice(idx, 1)[0];
    var metaIdx = state.meta.myWatered.indexOf(id);
    var hadWatered = metaIdx >= 0;
    if (hadWatered) state.meta.myWatered.splice(metaIdx, 1);

    if (!persist()) {
      state.wishes.splice(idx, 0, removed);
      if (hadWatered) state.meta.myWatered.push(id);
      return { ok: false, reason: 'storage' };
    }
    return { ok: true, data: { id: removed.id } };
  }

  function updateWish(id, patch) {
    load();
    var idx = findIndex(id);
    if (idx < 0) return { ok: false, reason: 'not_found' };
    if (!patch || typeof patch !== 'object') return { ok: false, reason: 'bad_item' };

    var target = state.wishes[idx];
    var snapshot = clone(target);
    var next = clone(target);
    var normalized = null;

    if (patch.content !== undefined) {
      normalized = normalizeContent(patch.content, 'strict');
      if (!normalized.ok) return normalized;
      next.content = normalized.text;
      if (normalized.flagged) next.flagged = true;
    }
    if (patch.anonymous !== undefined) {
      next.anonymous = patch.anonymous !== false;
      if (next.anonymous) next.author = '';
    }
    if (patch.author !== undefined) next.author = next.anonymous ? '' : normalizeAuthor(patch.author);
    if (patch.mood !== undefined) next.mood = normalizeMood(patch.mood);
    if (patch.petalColor !== undefined) next.petalColor = hexColor(patch.petalColor) || target.petalColor;

    state.wishes[idx] = next;
    if (!persist()) {
      state.wishes[idx] = snapshot;
      return { ok: false, reason: 'storage' };
    }
    return { ok: true, data: clone(next) };
  }

  function waterWish(id) {
    load();
    var idx = findIndex(id);
    if (idx < 0) return { ok: false, reason: 'not_found' };
    if (state.meta.myWatered.indexOf(id) >= 0) return { ok: false, reason: 'already' };

    var target = state.wishes[idx];
    var prevWater = target.waterCount;
    var prevAt = target.myWateredAt;

    target.waterCount = prevWater >= MAX_WATER ? MAX_WATER : prevWater + 1;
    target.myWateredAt = now();
    state.meta.myWatered.push(id);
    state.meta.totalWatered += 1;

    if (!persist()) {
      target.waterCount = prevWater;
      target.myWateredAt = prevAt;
      state.meta.myWatered.pop();
      state.meta.totalWatered = Math.max(0, state.meta.totalWatered - 1);
      return { ok: false, reason: 'storage' };
    }

    return {
      ok: true,
      data: {
        id: target.id,
        waterCount: target.waterCount,
        warm: target.waterCount >= WARM_THRESHOLD
      }
    };
  }

  function addReply(id, input) {
    load();
    var idx = findIndex(id);
    if (idx < 0) return { ok: false, reason: 'not_found' };

    var data = input && typeof input === 'object' ? input : {};
    var target = state.wishes[idx];
    if (target.replies.length >= MAX_REPLIES) return { ok: false, reason: 'limit' };

    var normalized = normalizeContent(data.content, 'strict');
    if (!normalized.ok) return normalized;

    var reply = {
      id: makeId('r_'),
      content: normalized.text,
      anonymous: data.anonymous !== false,
      author: data.anonymous === false ? normalizeAuthor(data.author) : '',
      createdAt: now(),
      flagged: normalized.flagged
    };
    target.replies.push(reply);

    if (!persist()) {
      target.replies.pop();
      return { ok: false, reason: 'storage' };
    }
    return { ok: true, data: clone(reply) };
  }

  function filterByMood(mood) {
    load();
    var list = [];
    var want = MOODS.indexOf(mood) >= 0 ? mood : '';
    if (!want) return { ok: true, data: list };
    for (var i = 0; i < state.wishes.length; i++) {
      if (state.wishes[i].mood === want) list.push(clone(state.wishes[i]));
    }
    return { ok: true, data: list };
  }

  function sortBy(order) {
    load();
    if (order !== 'latest' && order !== 'warmest') return { ok: false, reason: 'bad_sort' };
    return { ok: true, data: sortList(state.wishes, order) };
  }

  function getMeta() {
    load();
    var meta = clone(state.meta) || { myWatered: [], totalWatered: 0 };
    return {
      ok: true,
      data: {
        total: state.wishes.length,
        myWatered: meta.myWatered.length,
        totalWatered: meta.totalWatered,
        warmThreshold: WARM_THRESHOLD
      }
    };
  }

  function exportJSON() {
    load();
    var payload = {
      version: SCHEMA_VERSION,
      exportedAt: now(),
      wishes: sortList(state.wishes, 'latest'),
      meta: clone(state.meta)
    };
    return { ok: true, data: JSON.stringify(payload) };
  }

  function importJSON(payload, options) {
    load();
    var opts = options && typeof options === 'object' ? options : {};
    var mode = opts.mode === 'replace' ? 'replace' : 'merge';

    var source = payload;
    if (typeof source === 'string') {
      try {
        source = JSON.parse(source);
      } catch (e) {
        return { ok: false, reason: 'bad_json' };
      }
    }
    if (!source || typeof source !== 'object') return { ok: false, reason: 'bad_json' };

    var incoming = isArray(source) ? source : source.wishes;
    if (!isArray(incoming)) return { ok: false, reason: 'bad_json' };

    var snapshotWishes = clone(state.wishes);
    var snapshotMeta = clone(state.meta);

    var nextList = mode === 'replace' ? [] : state.wishes.slice();
    var seen = {};
    var i;
    for (i = 0; i < nextList.length; i++) seen[nextList[i].id] = true;

    var stats = { added: 0, skipped: 0, duplicates: 0, overLimit: 0 };
    var limit = Math.min(incoming.length, MAX_WISHES);

    for (i = 0; i < incoming.length; i++) {
      if (i >= limit) {
        stats.overLimit = incoming.length - limit;
        break;
      }
      var item = normalizeWish(incoming[i], 'lenient');
      if (!item.ok) {
        stats.skipped += 1;
        continue;
      }
      if (seen[item.wish.id]) {
        stats.duplicates += 1;
        continue;
      }
      if (nextList.length >= MAX_WISHES) {
        stats.skipped += 1;
        continue;
      }
      seen[item.wish.id] = true;
      nextList.push(item.wish);
      stats.added += 1;
    }

    var nextMeta = clone(state.meta) || { myWatered: [], totalWatered: 0 };
    if (source.meta && typeof source.meta === 'object') {
      var incomingMeta = normalizeMeta(source.meta);
      if (mode === 'replace') {
        nextMeta = incomingMeta;
      } else {
        for (i = 0; i < incomingMeta.myWatered.length; i++) {
          if (nextMeta.myWatered.indexOf(incomingMeta.myWatered[i]) < 0) {
            nextMeta.myWatered.push(incomingMeta.myWatered[i]);
          }
        }
        nextMeta.totalWatered += incomingMeta.totalWatered;
      }
    }

    state.wishes = sortList(nextList, 'latest');
    state.meta = nextMeta;
    syncWateredFlag();

    if (!persist()) {
      state.wishes = normalizeWishList(snapshotWishes);
      state.meta = normalizeMeta(snapshotMeta);
      return { ok: false, reason: 'storage' };
    }

    return {
      ok: true,
      data: {
        added: stats.added,
        skipped: stats.skipped,
        duplicates: stats.duplicates,
        overLimit: stats.overLimit,
        total: state.wishes.length
      }
    };
  }

  function normalizeWishList(list) {
    var out = [];
    if (!isArray(list)) return out;
    for (var i = 0; i < list.length; i++) {
      var item = normalizeWish(list[i], 'lenient');
      if (item.ok) out.push(item.wish);
    }
    return out;
  }

  function clearAll() {
    load();
    var snapshotWishes = clone(state.wishes);
    var snapshotMeta = clone(state.meta);
    state.wishes = [];
    state.meta = normalizeMeta(null);
    removeRaw(KEYS.wishes);
    removeRaw(KEYS.meta);
    if (!persist()) {
      state.wishes = snapshotWishes;
      state.meta = snapshotMeta;
      return { ok: false, reason: 'storage' };
    }
    return { ok: true, data: { total: 0 } };
  }

  /* ---------- 挂到全局 ---------- */
  global.wishStore = {
    KEYS: KEYS,
    VERSION: SCHEMA_VERSION,
    MAX_WISHES: MAX_WISHES,
    MAX_CONTENT: MAX_CONTENT,
    WARM_THRESHOLD: WARM_THRESHOLD,
    MOODS: MOODS,
    PETAL_COLORS: PETAL_COLORS,

    addWish: addWish,
    listWishes: listWishes,
    count: count,
    deleteWish: deleteWish,
    updateWish: updateWish,
    waterWish: waterWish,
    addReply: addReply,
    filterByMood: filterByMood,
    sortBy: sortBy,
    getMeta: getMeta,
    exportJSON: exportJSON,
    importJSON: importJSON,
    clearAll: clearAll
  };
})(window);
