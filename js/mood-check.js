/* =========================================================
   樱花信树·校园版 / Sakura Wish Campus
   心情体检（js/mood-check.js）
   - 10 道本地单选题，每个选项挂一个心情标签，取值域 = wishStore.MOODS
   - 计分后归一到 4 种小结，但结果 mood 仍是 MOODS 里的合法值，可被心愿墙筛选命中
   - 结果对象 { mood, title, advice, date } 存 campusWish_moodResult，仅本机
   - 全部为本地规则，不接 AI、不做心理诊断
   ========================================================= */
(function (global) {
  'use strict';

  var RESULT_KEY = 'campusWish_moodResult';

  var MOODS_FALLBACK = ['开心', '期待', '平静', '难过', '焦虑', '疲惫'];

  /* 并列时的优先级：更需要的情绪排前面，避免"其实很难过"被"还不错"盖掉 */
  var SCORE_ORDER = ['难过', '焦虑', '疲惫', '平静', '期待', '开心'];

  var TITLES = {
    '开心': '晴朗有风',
    '期待': '晴朗有风',
    '平静': '平稳如常',
    '难过': '有点沉',
    '疲惫': '有点沉',
    '焦虑': '绷得有点紧'
  };

  var ADVICE = {
    '开心': [
      '把这份好心情记下来，低落的时候可以翻出来看看。',
      '找一个人分享今天让你开心的小事，快乐会被放大。',
      '给好状态留一点休息的余量，不用一直保持满格。'
    ],
    '期待': [
      '把期待拆成一件很小、今天就能做到的事。',
      '给自己定一个不那么紧的时间点，留出变化的余地。',
      '期待落空时，允许自己失落一会儿，再往前走。'
    ],
    '平静': [
      '保持现在的节奏就好，不用刻意给自己加码。',
      '给日常加一件小小的新鲜事，比如换条路去上课。',
      '偶尔问问自己：现在这样，待着舒服吗？'
    ],
    '难过': [
      '先不急着分析原因，允许自己难过一会儿。',
      '找信得过的朋友或室友聊聊，说出来会轻一点。',
      '如果这种低落持续了两周以上，可以去学校心理中心预约一次聊聊。'
    ],
    '焦虑': [
      '把担心的事写下来，今天只做其中能做完的那一件。',
      '试试四秒吸气、六秒呼气的慢呼吸，重复五轮。',
      '如果紧绷已经影响到睡眠或上课，可以找辅导员或学校心理中心谈谈。'
    ],
    '疲惫': [
      '今晚早一点放下手机，给自己补一次完整的睡眠。',
      '把待办减到三件以内，先完成最轻的那一件。',
      '如果休息过后还是提不起劲，去学校心理中心聊聊也可以。'
    ]
  };

  var QUESTIONS = [
    {
      q: '这周早上醒来时，你的第一感觉通常是？',
      options: [
        { text: '有点期待今天会发生什么', mood: '期待' },
        { text: '挺平静的，按部就班就好', mood: '平静' },
        { text: '有点沉，想再躺一会儿', mood: '疲惫' },
        { text: '心里发紧，一想到待办就慌', mood: '焦虑' }
      ]
    },
    {
      q: '最近上课或自习时，你的注意力更像哪种？',
      options: [
        { text: '能沉进去，还挺享受', mood: '开心' },
        { text: '大部分时间能跟上', mood: '平静' },
        { text: '经常走神，怎么都抓不住', mood: '焦虑' },
        { text: '很难提起劲，坐一会儿就想放弃', mood: '疲惫' }
      ]
    },
    {
      q: '想到这学期的作业和考试，你更接近？',
      options: [
        { text: '有点压力，但相信自己能应付', mood: '期待' },
        { text: '按计划来就好', mood: '平静' },
        { text: '一想到就心里发闷', mood: '难过' },
        { text: '反复担心会做不完、做不好', mood: '焦虑' }
      ]
    },
    {
      q: '这周和室友、同学的相处是？',
      options: [
        { text: '有说有笑，挺放松', mood: '开心' },
        { text: '各忙各的，也没什么问题', mood: '平静' },
        { text: '不太想说话，能躲就躲', mood: '难过' },
        { text: '总觉得别人对我有意见，很累', mood: '焦虑' }
      ]
    },
    {
      q: '晚上一个人的时候，你多半在？',
      options: [
        { text: '做喜欢的事，时间过得很快', mood: '开心' },
        { text: '刷刷手机就睡了', mood: '平静' },
        { text: '会想很多，越想越低落', mood: '难过' },
        { text: '明明很累却睡不着', mood: '疲惫' }
      ]
    },
    {
      q: '最近的胃口怎么样？',
      options: [
        { text: '挺好，会想吃点好吃的', mood: '开心' },
        { text: '和平时差不多', mood: '平静' },
        { text: '没什么胃口，随便应付', mood: '难过' },
        { text: '会靠吃东西来缓解情绪', mood: '焦虑' }
      ]
    },
    {
      q: '如果这周有件小事没做好，你会？',
      options: [
        { text: '有点可惜，下次再试', mood: '期待' },
        { text: '过去了就算了', mood: '平静' },
        { text: '反复想，觉得是自己的问题', mood: '难过' },
        { text: '担心会影响到后面所有事', mood: '焦虑' }
      ]
    },
    {
      q: '现在让你形容自己的状态，更像？',
      options: [
        { text: '有劲儿，想做点什么', mood: '开心' },
        { text: '平稳，像一条安静的路', mood: '平静' },
        { text: '像阴天，提不起光', mood: '难过' },
        { text: '像一直没关掉的后台程序，很耗电', mood: '疲惫' }
      ]
    },
    {
      q: '对接下来一个月的校园生活，你？',
      options: [
        { text: '有些想尝试的新事情', mood: '期待' },
        { text: '没什么特别，照常过', mood: '平静' },
        { text: '不太敢想，怕更糟', mood: '焦虑' },
        { text: '觉得怎么样都行，无所谓', mood: '疲惫' }
      ]
    },
    {
      q: '此刻如果给这棵树挂一个心愿，你最想写？',
      options: [
        { text: '希望开心的事多一点', mood: '开心' },
        { text: '希望事情都顺顺利利', mood: '期待' },
        { text: '希望能好好休息一下', mood: '疲惫' },
        { text: '希望能不那么难过', mood: '难过' }
      ]
    }
  ];

  var els = {};
  var state = { index: 0, answers: [], result: null };

  /* ---------- 基础工具 ---------- */
  function store() {
    return global.wishStore || null;
  }

  function moodList() {
    var s = store();
    return s && s.MOODS && s.MOODS.length ? s.MOODS.slice() : MOODS_FALLBACK.slice();
  }

  function toast(msg) {
    if (global.SakuraWishApp && typeof global.SakuraWishApp.toast === 'function') {
      global.SakuraWishApp.toast(msg);
    }
  }

  function pad2(n) {
    return n < 10 ? '0' + n : String(n);
  }

  function formatDate(iso) {
    var d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) +
      ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }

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

  /* ---------- 计分：归一到 MOODS 里的合法值 ---------- */
  function computeMood(answers) {
    var moods = moodList();
    var counts = {};
    var i;
    for (i = 0; i < moods.length; i++) counts[moods[i]] = 0;

    for (i = 0; i < answers.length; i++) {
      var answer = answers[i];
      if (!answer) continue;
      var mood = answer.mood;
      if (typeof counts[mood] === 'number') counts[mood] += 1;
    }

    var best = moods[0];
    var bestCount = -1;
    for (i = 0; i < SCORE_ORDER.length; i++) {
      var key = SCORE_ORDER[i];
      if (typeof counts[key] !== 'number') continue;
      if (counts[key] > bestCount) {
        bestCount = counts[key];
        best = key;
      }
    }
    return best;
  }

  function buildResult(mood) {
    var advice = ADVICE[mood] ? ADVICE[mood].slice(0, 3) : [];
    return {
      mood: mood,
      title: TITLES[mood] || '平稳如常',
      advice: advice,
      date: new Date().toISOString()
    };
  }

  /* ---------- 结果读写 ---------- */
  function isValidResult(obj) {
    if (!obj || typeof obj !== 'object') return false;
    if (moodList().indexOf(obj.mood) < 0) return false;
    if (typeof obj.title !== 'string' || !obj.title) return false;
    if (Object.prototype.toString.call(obj.advice) !== '[object Array]') return false;
    if (obj.advice.length < 1 || obj.advice.length > 3) return false;
    for (var i = 0; i < obj.advice.length; i++) {
      if (typeof obj.advice[i] !== 'string' || !obj.advice[i]) return false;
    }
    if (typeof obj.date !== 'string' || !obj.date) return false;
    if (isNaN(new Date(obj.date).getTime())) return false;
    return true;
  }

  function loadResult() {
    var raw = readRaw(RESULT_KEY);
    if (!raw) return null;
    try {
      var parsed = JSON.parse(raw);
      return isValidResult(parsed) ? parsed : null;
    } catch (e) {
      return null;
    }
  }

  function saveResult(result) {
    var ok = writeRaw(RESULT_KEY, JSON.stringify(result));
    if (!ok) toast('本机空间不足，结果没能保存');
    return ok;
  }

  /* ---------- 界面 ---------- */
  function renderResult(result) {
    state.result = result;
    els.moodQuiz.hidden = true;
    els.moodResult.hidden = false;

    els.resultTitle.textContent = result.title;
    els.resultMood.textContent = result.mood;
    els.resultDate.textContent = formatDate(result.date);

    els.resultAdvice.innerHTML = '';
    for (var i = 0; i < result.advice.length; i++) {
      var li = document.createElement('li');
      li.textContent = result.advice[i];
      els.resultAdvice.appendChild(li);
    }
  }

  function showQuiz() {
    els.moodResult.hidden = true;
    els.moodQuiz.hidden = false;
    renderQuestion(0);
  }

  function renderQuestion(index) {
    var total = QUESTIONS.length;
    var item = QUESTIONS[index];
    if (!item) return;

    state.index = index;
    els.quizStep.textContent = '第 ' + (index + 1) + ' / ' + total + ' 题';
    var percent = Math.round(((index + 1) / total) * 100);
    els.quizPercent.textContent = percent + '%';
    els.quizBar.setAttribute('aria-valuenow', String(index + 1));
    els.quizBarFill.style.width = percent + '%';

    els.quizQuestion.textContent = item.q;

    els.quizOptions.innerHTML = '';
    var chosen = state.answers[index];
    for (var i = 0; i < item.options.length; i++) {
      var option = item.options[i];
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'quiz-option';
      btn.setAttribute('aria-pressed', chosen === i ? 'true' : 'false');
      btn.setAttribute('data-mood', option.mood);

      var dot = document.createElement('span');
      dot.className = 'opt-dot';
      dot.setAttribute('aria-hidden', 'true');
      btn.appendChild(dot);

      var text = document.createElement('span');
      text.textContent = option.text;
      btn.appendChild(text);

      btn.addEventListener('click', (function (optionIndex) {
        return function () { selectOption(optionIndex); };
      })(i));

      els.quizOptions.appendChild(btn);
    }

    els.quizBack.disabled = index === 0;
    els.quizNext.textContent = index === total - 1 ? '看看结果' : '下一题';
    els.quizNext.disabled = typeof chosen !== 'number';
  }

  function selectOption(optionIndex) {
    var item = QUESTIONS[state.index];
    if (!item || !item.options[optionIndex]) return;
    state.answers[state.index] = optionIndex;

    var buttons = els.quizOptions.querySelectorAll('.quiz-option');
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].setAttribute('aria-pressed', i === optionIndex ? 'true' : 'false');
    }
    els.quizNext.disabled = false;
  }

  function goNext() {
    var total = QUESTIONS.length;
    if (typeof state.answers[state.index] !== 'number') return;

    if (state.index < total - 1) {
      renderQuestion(state.index + 1);
      return;
    }

    // 10 题全部作答后才计算并落库，未做完不留半截状态
    var answered = 0;
    for (var i = 0; i < total; i++) {
      if (typeof state.answers[i] === 'number') answered += 1;
    }
    if (answered < total) {
      for (var j = 0; j < total; j++) {
        if (typeof state.answers[j] !== 'number') {
          renderQuestion(j);
          toast('还有一题没选，先补上吧');
          return;
        }
      }
      return;
    }

    var mood = computeMood(state.answers.map(function (idx, k) {
      return QUESTIONS[k] ? QUESTIONS[k].options[idx] : null;
    }));

    var result = buildResult(mood);
    saveResult(result);
    renderResult(result);
  }

  function goBack() {
    if (state.index > 0) renderQuestion(state.index - 1);
  }

  function retry() {
    removeRaw(RESULT_KEY);
    state.answers = [];
    state.result = null;
    showQuiz();
    toast('清空结果，重新开始');
  }

  /* ---------- 初始化 ---------- */
  function init() {
    els.moodQuiz = document.getElementById('moodQuiz');
    if (!els.moodQuiz) return;

    els.moodResult = document.getElementById('moodResult');
    els.quizStep = document.getElementById('quizStep');
    els.quizPercent = document.getElementById('quizPercent');
    els.quizBar = document.getElementById('quizBar');
    els.quizBarFill = document.getElementById('quizBarFill');
    els.quizQuestion = document.getElementById('quizQuestion');
    els.quizOptions = document.getElementById('quizOptions');
    els.quizBack = document.getElementById('quizBack');
    els.quizNext = document.getElementById('quizNext');
    els.resultTitle = document.getElementById('resultTitle');
    els.resultMood = document.getElementById('resultMood');
    els.resultDate = document.getElementById('resultDate');
    els.resultAdvice = document.getElementById('resultAdvice');
    els.moodRetry = document.getElementById('moodRetry');

    if (!els.moodResult || !els.quizOptions || !els.quizNext || !els.moodRetry) return;

    for (var i = 0; i < QUESTIONS.length; i++) state.answers.push(null);

    els.quizNext.addEventListener('click', goNext);
    els.quizBack.addEventListener('click', goBack);
    els.moodRetry.addEventListener('click', retry);

    var saved = loadResult();
    if (saved) renderResult(saved);
    else showQuiz();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
