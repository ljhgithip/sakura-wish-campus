/* =========================================================
   樱花信树·校园版 / Sakura Wish Campus
   页面交互层（js/wish-ui.js）
   - 挂心愿屏：心情标签、匿名开关、内容计数、花瓣颜色、提交
   - 心愿墙屏：卡片列表、心情筛选、最新/最暖排序、浇水、鼓励回应
   - 标签与颜色全部取自 wishStore.MOODS / PETAL_COLORS，不另造
   - 写操作后只重渲染列表，保留筛选/排序状态与滚动位置
   ========================================================= */
(function (global) {
  'use strict';

  var MAX_CONTENT = 200;
  var MAX_AUTHOR = 24;
  var WARM_FALLBACK = 3;

  var MOODS_FALLBACK = ['开心', '期待', '平静', '难过', '焦虑', '疲惫'];
  var COLORS_FALLBACK = ['#f7a1b8', '#e87a9e', '#f3c6d8', '#d98ba6', '#efb3c8', '#e39ab4'];

  var els = {};
  var post = { mood: '', color: '' };
  var wall = { mood: '', sort: 'latest' };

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

  function warmThreshold() {
    var s = store();
    return s && typeof s.WARM_THRESHOLD === 'number' ? s.WARM_THRESHOLD : WARM_FALLBACK;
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

  function pad2(n) {
    return n < 10 ? '0' + n : String(n);
  }

  function timeAgo(ts) {
    var diff = Date.now() - ts;
    if (!isFinite(diff) || diff < 0) return '刚刚';
    var min = Math.floor(diff / 60000);
    if (min < 1) return '刚刚';
    if (min < 60) return min + ' 分钟前';
    var hour = Math.floor(min / 60);
    if (hour < 24) return hour + ' 小时前';
    var day = Math.floor(hour / 24);
    if (day < 30) return day + ' 天前';
    var d = new Date(ts);
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }

  /* ================= 挂心愿屏 ================= */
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
    setMood(e.currentTarget.getAttribute('data-mood'));
  }

  function setMood(mood) {
    post.mood = mood;
    var chips = els.moodChips.querySelectorAll('.chip');
    for (var i = 0; i < chips.length; i++) {
      var on = chips[i].getAttribute('data-mood') === mood;
      chips[i].setAttribute('aria-checked', on ? 'true' : 'false');
    }
  }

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
    post.color = color;
    var petals = els.petalRow.querySelectorAll('.petal');
    for (var i = 0; i < petals.length; i++) {
      var on = petals[i].getAttribute('data-color') === color;
      petals[i].setAttribute('aria-checked', on ? 'true' : 'false');
    }
  }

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

  function postReasonText(reason) {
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

  function onPostSubmit(e) {
    e.preventDefault();

    var s = store();
    if (!s || typeof s.addWish !== 'function') {
      toast('数据层没加载成功，刷新页面再试试');
      return;
    }

    var check = updateCounter();
    if (check.over) {
      toast('心愿最多 ' + MAX_CONTENT + ' 字，精简一点再提交');
      return;
    }

    var anon = els.anonToggle.checked;
    var res;
    try {
      res = s.addWish({
        content: els.contentInput.value,
        anonymous: anon,
        author: anon ? '' : els.authorInput.value,
        mood: post.mood,
        petalColor: post.color
      });
    } catch (err) {
      toast('心愿没能保存，请稍后再试');
      return;
    }

    if (!res || !res.ok) {
      toast(postReasonText(res && res.reason));
      return;
    }

    // 数据层返回的打码标记要让用户看得见，不静默处理
    if (res.data && res.data.flagged) {
      toast('心愿已挂上树，含敏感词已自动打码');
    } else {
      toast('心愿已挂上树');
    }

    resetPostForm();
    refreshCount();
    appGo('wish-wall');
  }

  function resetPostForm() {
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

  function initPost() {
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
    els.form.addEventListener('submit', onPostSubmit);
  }

  /* ================= 心愿墙 ================= */
  function buildWallFilters() {
    var list = moodList();
    var all = document.createElement('button');
    all.type = 'button';
    all.className = 'chip';
    all.setAttribute('role', 'radio');
    all.setAttribute('aria-checked', 'true');
    all.setAttribute('data-mood', '');
    all.textContent = '全部';
    all.addEventListener('click', onWallMoodClick);
    els.wallMoodChips.appendChild(all);

    for (var i = 0; i < list.length; i++) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chip';
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', 'false');
      btn.setAttribute('data-mood', list[i]);
      btn.textContent = list[i];
      btn.addEventListener('click', onWallMoodClick);
      els.wallMoodChips.appendChild(btn);
    }
  }

  function onWallMoodClick(e) {
    wall.mood = e.currentTarget.getAttribute('data-mood') || '';
    var chips = els.wallMoodChips.querySelectorAll('.chip');
    for (var i = 0; i < chips.length; i++) {
      chips[i].setAttribute('aria-checked', chips[i].getAttribute('data-mood') === wall.mood ? 'true' : 'false');
    }
    renderWall();
  }

  function onSortClick(e) {
    var next = e.currentTarget.getAttribute('data-sort');
    if (next !== 'latest' && next !== 'warmest') return;
    wall.sort = next;
    var btns = document.querySelectorAll('.sort-btn');
    for (var i = 0; i < btns.length; i++) {
      var on = btns[i].getAttribute('data-sort') === next;
      if (on) btns[i].classList.add('is-active');
      else btns[i].classList.remove('is-active');
      btns[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    renderWall();
  }

  /* 排序走 sortBy()，筛选走 filterByMood()，两者交集保证顺序与筛选都来自数据层 */
  function currentList() {
    var s = store();
    if (!s) return [];

    var sorted = [];
    try {
      var r = s.sortBy(wall.sort);
      sorted = r && r.ok && r.data ? r.data : [];
    } catch (e) {
      sorted = [];
    }

    if (!wall.mood) return sorted;

    var allowed = {};
    try {
      var f = s.filterByMood(wall.mood);
      var items = f && f.ok && f.data ? f.data : [];
      for (var i = 0; i < items.length; i++) allowed[items[i].id] = true;
    } catch (e2) {
      return [];
    }

    var out = [];
    for (var j = 0; j < sorted.length; j++) {
      if (allowed[sorted[j].id]) out.push(sorted[j]);
    }
    return out;
  }

  function readMeta() {
    var s = store();
    var fallback = { total: 0, myWatered: 0, totalWatered: 0, warmThreshold: warmThreshold() };
    if (!s || typeof s.getMeta !== 'function') return fallback;
    try {
      var r = s.getMeta();
      if (r && r.ok && r.data) return r.data;
    } catch (e) {
      // 忽略，用兜底
    }
    return fallback;
  }

  function buildFlower(color) {
    var flower = document.createElement('span');
    flower.className = 'wish-flower';
    flower.setAttribute('aria-hidden', 'true');
    for (var i = 0; i < 5; i++) {
      var dot = document.createElement('i');
      dot.className = 'petal-dot';
      dot.style.background = color;
      flower.appendChild(dot);
    }
    return flower;
  }

  function buildCard(wish) {
    var card = document.createElement('article');
    card.className = 'wish-card' + (wish.waterCount >= warmThreshold() ? ' is-warm' : '');
    card.setAttribute('data-id', wish.id);

    var head = document.createElement('div');
    head.className = 'wish-card-head';
    head.appendChild(buildFlower(wish.petalColor));

    var mood = document.createElement('span');
    mood.className = 'wish-mood';
    mood.textContent = wish.mood;
    head.appendChild(mood);

    var author = document.createElement('span');
    author.className = 'wish-author';
    author.textContent = wish.anonymous || !wish.author ? '匿名同学' : wish.author;
    head.appendChild(author);

    var time = document.createElement('span');
    time.className = 'wish-time';
    time.textContent = timeAgo(wish.createdAt);
    head.appendChild(time);

    card.appendChild(head);

    var text = document.createElement('p');
    text.className = 'wish-text';
    text.textContent = wish.content;
    card.appendChild(text);

    var foot = document.createElement('div');
    foot.className = 'wish-foot';

    var watered = !!wish.myWateredAt;
    var waterBtn = document.createElement('button');
    waterBtn.type = 'button';
    waterBtn.className = 'water-btn' + (watered ? ' is-watered' : '');
    waterBtn.setAttribute('aria-disabled', watered ? 'true' : 'false');
    waterBtn.setAttribute('aria-label', watered ? '今天已经浇过水' : '给这条心愿浇水');

    var label = document.createElement('span');
    label.textContent = watered ? '今天浇过了' : '浇水';
    waterBtn.appendChild(label);

    var waterNum = document.createElement('span');
    waterNum.className = 'water-count num';
    waterNum.textContent = String(wish.waterCount);
    waterBtn.appendChild(waterNum);

    // 已浇过仍可点击：点了只给"今天已经浇过啦"的提示，不重复计数
    waterBtn.addEventListener('click', function () {
      onWater(wish.id);
    });
    foot.appendChild(waterBtn);

    if (wish.waterCount >= warmThreshold()) {
      var badge = document.createElement('span');
      badge.className = 'warm-badge';
      badge.textContent = '今日暖心';
      foot.appendChild(badge);
    }

    card.appendChild(foot);

    if (wish.replies && wish.replies.length) {
      var replyList = document.createElement('div');
      replyList.className = 'reply-list';
      for (var i = 0; i < wish.replies.length; i++) {
        var reply = wish.replies[i];
        var item = document.createElement('div');
        item.className = 'reply-item';

        var rText = document.createElement('p');
        rText.className = 'reply-text';
        rText.textContent = reply.content;
        item.appendChild(rText);

        var rMeta = document.createElement('p');
        rMeta.className = 'reply-meta';
        var who = reply.anonymous || !reply.author ? '匿名同学' : reply.author;
        rMeta.textContent = who + ' · ' + timeAgo(reply.createdAt);
        item.appendChild(rMeta);

        replyList.appendChild(item);
      }
      card.appendChild(replyList);
    }

    var form = document.createElement('form');
    form.className = 'reply-form';

    var input = document.createElement('input');
    input.type = 'text';
    input.className = 'reply-input';
    input.setAttribute('placeholder', '写一句鼓励…');
    input.setAttribute('aria-label', '给这条心愿写一句鼓励');

    var send = document.createElement('button');
    send.type = 'submit';
    send.className = 'reply-send';
    send.textContent = '送出';

    form.appendChild(input);
    form.appendChild(send);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      onReply(wish.id, input.value);
    });

    card.appendChild(form);
    return card;
  }

  /* 重渲染前记下未发送的草稿，避免浇水/回应把别处正在打的字冲掉 */
  function snapshotDrafts() {
    var drafts = {};
    if (!els.wishList) return drafts;
    var inputs = els.wishList.querySelectorAll('.reply-input');
    for (var i = 0; i < inputs.length; i++) {
      var value = inputs[i].value;
      if (!value) continue;
      var card = inputs[i].closest('.wish-card');
      if (card) drafts[card.getAttribute('data-id')] = value;
    }
    return drafts;
  }

  function restoreFocusId() {
    var active = document.activeElement;
    if (!active || !active.classList || !active.classList.contains('reply-input')) return '';
    var card = active.closest('.wish-card');
    return card ? card.getAttribute('data-id') : '';
  }

  function renderWall() {
    if (!els.wishList) return;

    var screenEl = document.getElementById('screen-wish-wall');
    var prevScroll = screenEl ? screenEl.scrollTop : 0;
    var focusId = restoreFocusId();
    var drafts = snapshotDrafts();
    var meta = readMeta();

    els.wallTotal.textContent = String(meta.total || 0);
    els.wallMine.textContent = String(meta.myWatered || 0);

    var list = currentList();
    els.wishList.innerHTML = '';
    for (var i = 0; i < list.length; i++) {
      var card = buildCard(list[i]);
      var draft = drafts[list[i].id];
      if (draft) {
        var input = card.querySelector('.reply-input');
        if (input) input.value = draft;
      }
      els.wishList.appendChild(card);
    }

    if (list.length === 0) {
      els.wallEmpty.hidden = false;
      if (!meta.total) {
        els.wallEmptyEmoji.textContent = '🌱';
        els.wallEmptyTitle.textContent = '树上还没有心愿';
        els.wallEmptyNote.textContent = '写下此刻最想实现的事，让它成为这棵树上的第一朵花。';
        els.wallEmptyPost.hidden = false;
        els.wallResetFilter.hidden = true;
      } else {
        els.wallEmptyEmoji.textContent = '🎐';
        els.wallEmptyTitle.textContent = '这个心情下还没有心愿';
        els.wallEmptyNote.textContent = '换一个心情看看，或者再挂一个属于此刻的心愿。';
        els.wallEmptyPost.hidden = true;
        els.wallResetFilter.hidden = false;
      }
    } else {
      els.wallEmpty.hidden = true;
    }

    if (screenEl) screenEl.scrollTop = prevScroll;

    if (focusId) {
      var next = els.wishList.querySelector('.wish-card[data-id="' + focusId + '"] .reply-input');
      if (next) next.focus();
    }
  }

  function onWater(id) {
    var s = store();
    if (!s || typeof s.waterWish !== 'function') {
      toast('数据层没加载成功，刷新页面再试试');
      return;
    }

    var res;
    try {
      res = s.waterWish(id);
    } catch (e) {
      toast('浇水没成功，再试一次吧');
      return;
    }

    if (res && res.ok) {
      var cardIndex = 0;
      var cards = els.wishList.querySelectorAll('.wish-card');
      for (var i = 0; i < cards.length; i++) {
        if (cards[i].getAttribute('data-id') === id) { cardIndex = i; break; }
      }
      renderWall();
      if (res.data && res.data.warm) {
        // 浇水到阈值：首页挂签脉冲一下（回到首页时可见）
        if (global.SakuraScene && typeof global.SakuraScene.pulse === 'function') {
          global.SakuraScene.pulse(Math.min(cardIndex, 5));
        }
        toast('这棵心愿被你点亮成「今日暖心」');
      } else {
        toast('已浇水，心愿更暖了一点');
      }
      refreshCount();
      return;
    }

    var reason = res && res.reason;
    if (reason === 'already') toast('今天已经浇过啦');
    else if (reason === 'storage') toast('本机空间不足，浇水没记上');
    else if (reason === 'not_found') toast('这条心愿已经不在了');
    else toast('浇水没成功，再试一次吧');
    renderWall();
  }

  function onReply(id, raw) {
    var s = store();
    if (!s || typeof s.addReply !== 'function') {
      toast('数据层没加载成功，刷新页面再试试');
      return;
    }

    var text = typeof raw === 'string' ? raw : '';
    if (/^[\s\u3000]*$/.test(text)) {
      toast('写一句鼓励再发送');
      return;
    }

    var res;
    try {
      res = s.addReply(id, { content: text, anonymous: true, author: '' });
    } catch (e) {
      toast('鼓励没能送出，再试一次吧');
      return;
    }

    if (!res || !res.ok) {
      if (res && res.reason === 'too_long') toast('鼓励最多 ' + MAX_CONTENT + ' 字，说短一点也可以');
      else if (res && res.reason === 'limit') toast('这条心愿的鼓励已经写满了');
      else if (res && res.reason === 'storage') toast('本机空间不足，鼓励没能保存');
      else if (res && res.reason === 'not_found') toast('这条心愿已经不在了');
      else toast('鼓励没能送出，再试一次吧');
      return;
    }

    // 送出成功：先清空这张卡片的草稿，再重渲染，避免草稿被当成未发送内容还原
    var cardEl = els.wishList.querySelector('.wish-card[data-id="' + id + '"]');
    if (cardEl) {
      var draftInput = cardEl.querySelector('.reply-input');
      if (draftInput) draftInput.value = '';
    }

    renderWall();
    toast('鼓励已送到');
    var next = els.wishList.querySelector('.wish-card[data-id="' + id + '"] .reply-input');
    if (next) next.focus();
  }

  function initWall() {
    els.wishList = document.getElementById('wishList');
    if (!els.wishList) return;

    els.wallTotal = document.getElementById('wallTotal');
    els.wallMine = document.getElementById('wallMine');
    els.wallMoodChips = document.getElementById('wallMoodChips');
    els.wallEmpty = document.getElementById('wallEmpty');
    els.wallEmptyEmoji = document.getElementById('wallEmptyEmoji');
    els.wallEmptyTitle = document.getElementById('wallEmptyTitle');
    els.wallEmptyNote = document.getElementById('wallEmptyNote');
    els.wallEmptyPost = document.getElementById('wallEmptyPost');
    els.wallResetFilter = document.getElementById('wallResetFilter');

    buildWallFilters();

    var sortBtns = document.querySelectorAll('.sort-btn');
    for (var i = 0; i < sortBtns.length; i++) {
      sortBtns[i].addEventListener('click', onSortClick);
    }

    if (els.wallResetFilter) {
      els.wallResetFilter.addEventListener('click', function () {
        wall.mood = '';
        var chips = els.wallMoodChips.querySelectorAll('.chip');
        for (var k = 0; k < chips.length; k++) {
          chips[k].setAttribute('aria-checked', chips[k].getAttribute('data-mood') === '' ? 'true' : 'false');
        }
        renderWall();
      });
    }

    window.addEventListener('sakura:screen', function (e) {
      if (e && e.detail && e.detail.screen === 'wish-wall') renderWall();
    });

    renderWall();
  }

  /* ---------- 初始化 ---------- */
  function init() {
    initPost();
    initWall();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
