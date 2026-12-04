/* eslint-disable */
(function () {
  'use strict';

  const REGULATIONS = [
    ...(window.REGULATIONS_PART1 || []),
    ...(window.REGULATIONS_PART2 || [])
  ];
  const CHEATSHEET = window.CHEATSHEET_ITEMS || [];
  const QUESTIONS = window.QUESTION_BANK || [];

  const STORAGE_KEYS = {
    readRegs: 'promo_prep_read_regs_v1',
    bookmarks: 'promo_prep_bookmarks_v1',
    mistakes: 'promo_prep_mistakes_v1',
    theme: 'promo_prep_theme_v1'
  };

  const state = {
    activeView: 'regulations',
    regCategoryFilter: 'all',
    activeRegId: null,
    activeThemeId: null,
    activeChapter: 'all',
    groupByChapter: true,
    collapsedChapters: new Set(),
    bookmarksOnly: false,
    cheatFilter: 'all',
    readRegs: new Set(loadJson(STORAGE_KEYS.readRegs, [])),
    bookmarks: new Set(loadJson(STORAGE_KEYS.bookmarks, [])),
    mistakes: new Set(loadJson(STORAGE_KEYS.mistakes, [])),
    quiz: {
      questions: [],
      mode: 'practice',
      currentIndex: 0,
      userAnswers: {}, // qId -> number | number[]
      revealed: new Set(),
      submitted: false,
      timerSeconds: 0,
      timerHandle: null
    }
  };

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveSet(key, set) {
    try {
      localStorage.setItem(key, JSON.stringify(Array.from(set)));
    } catch {
      // ignore quota errors
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function highlightText(text, query) {
    const safe = escapeHtml(text);
    if (!query || !query.trim()) return safe;
    const terms = query
      .trim()
      .split(/\s+/)
      .filter((t) => t.length >= 1)
      .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    if (!terms.length) return safe;
    const re = new RegExp(`(${terms.join('|')})`, 'gi');
    return safe.replace(re, '<mark>$1</mark>');
  }

  // ==================== Theme & Navigation ====================
  function initTheme() {
    const saved = localStorage.getItem(STORAGE_KEYS.theme) || 'light';
    document.documentElement.setAttribute('data-theme', saved);
    $('#theme-toggle-btn').addEventListener('click', () => {
      const curr = document.documentElement.getAttribute('data-theme');
      const next = curr === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem(STORAGE_KEYS.theme, next);
    });
  }

  function switchView(viewName) {
    state.activeView = viewName;
    $$('.nav-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.view === viewName);
    });
    $$('.view').forEach((sec) => {
      sec.classList.toggle('active', sec.id === `view-${viewName}`);
    });
    if (viewName === 'mistakes') renderMistakesView();
    if (viewName === 'cheatsheet') renderCheatsheet();
  }

  function updateGlobalStats() {
    $('#read-reg-count').textContent = String(state.readRegs.size);
    $('#bookmark-count').textContent = String(state.bookmarks.size);
    $('#mistake-count-badge').textContent = String(state.mistakes.size);
  }

  function renderBulletItemsHtml(desc) {
    return String(desc || '')
      .split('\n')
      .map((line) => line.replace(/^[•·\-]\s*/, '').trim())
      .filter(Boolean)
      .map(
        (item) =>
          `<li class="hanging-item"><span class="hanging-dot" aria-hidden="true">•</span><span class="hanging-text">${escapeHtml(item)}</span></li>`
      )
      .join('');
  }

  function formatClauseLinesHtml(text, query) {
    const markerRe =
      /^(\(\d+\)(?:~\(\d+\))?|[（(][一二三四五六七八九十]+[）)]|[A-Za-z]\.|[一二三四五六七八九十]+[、.]|\d+(?:-\d+)?\.|•)\s*(.*)$/;
    return String(text || '')
      .split('\n')
      .map((raw) => raw.trim())
      .filter(Boolean)
      .map((line) => {
        const m = line.match(markerRe);
        if (m && m[2]) {
          return `<div class="clause-line"><span class="clause-marker">${highlightText(m[1], query)}</span><span class="clause-body">${highlightText(m[2], query)}</span></div>`;
        }
        return `<div class="clause-line"><span class="clause-body">${highlightText(line, query)}</span></div>`;
      })
      .join('');
  }

  // ==================== View 1: Regulations ====================
  function renderRegCards() {
    const grid = $('#reg-cards-grid');
    const filtered =
      state.regCategoryFilter === 'all'
        ? REGULATIONS
        : REGULATIONS.filter((r) => r.category === state.regCategoryFilter);

    grid.innerHTML = filtered
      .map((reg) => {
        const isRead = state.readRegs.has(reg.id);
        const qCount = QUESTIONS.filter((q) => q.regId === reg.id).length;
        const chCount = getRegChapters(reg).length;
        return `
          <article class="reg-card ${isRead ? 'is-read' : ''}" data-reg-id="${reg.id}" tabindex="0">
            <div class="reg-card-top">
              <span class="reg-card-icon">${reg.icon}</span>
              <div class="reg-badges">
                <span class="code-badge">${escapeHtml(reg.code)}</span>
                <span class="cat-badge">${escapeHtml(reg.categoryLabel)}</span>
                ${isRead ? '<span class="status-badge read">✓ 已讀</span>' : ''}
              </div>
            </div>
            <h3 class="reg-card-title">${escapeHtml(reg.title)}</h3>
            <ul class="reg-card-desc">${renderBulletItemsHtml(reg.description)}</ul>
            <div class="reg-card-footer">
              <span>${chCount} 章 · ${reg.themes.length} 主題 · ${reg.clauses.length} 節</span>
              <span>題庫 ${qCount} 題 · ${escapeHtml(reg.updatedDate)}</span>
            </div>
          </article>
        `;
      })
      .join('');

    grid.querySelectorAll('.reg-card').forEach((card) => {
      const open = () => openRegDetail(card.dataset.regId);
      card.addEventListener('click', open);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          open();
        }
      });
    });
  }

  function getRegChapters(reg) {
    const seen = new Map();
    reg.clauses.forEach((c) => {
      const ch = c.chapter || '未分類章節';
      seen.set(ch, (seen.get(ch) || 0) + 1);
    });
    return Array.from(seen.entries()).map(([name, count]) => ({ name, count }));
  }

  function openRegDetail(regId, targetClauseId = null) {
    const reg = REGULATIONS.find((r) => r.id === regId);
    if (!reg) return;

    state.activeRegId = regId;
    state.activeThemeId = null;
    state.activeChapter = 'all';
    state.collapsedChapters.clear();
    state.bookmarksOnly = false;
    $('#detail-search-input').value = '';
    $('#toggle-bookmarks-only-btn').classList.remove('active');
    $('#toggle-chapter-group-btn').classList.toggle('active', state.groupByChapter);

    $('#reg-grid-container').classList.add('hidden');
    $('#reg-detail-panel').classList.remove('hidden');

    const chapters = getRegChapters(reg);
    $('#detail-code').textContent = reg.code;
    $('#detail-category').textContent = reg.categoryLabel;
    $('#detail-clause-count').textContent = `${chapters.length} 章節 / ${reg.themes.length} 主題 / ${reg.clauses.length} 條黑底線原文`;
    $('#detail-title').textContent = reg.title;
    $('#detail-desc').innerHTML = renderBulletItemsHtml(reg.description);

    updateReadBtnState();
    renderThematicSummaries(reg);
    renderChapterPills(reg);
    renderClausesList(reg);

    if (targetClauseId) {
      setTimeout(() => {
        const el = document.getElementById(`clause-${targetClauseId}`);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          el.classList.add('highlight');
          setTimeout(() => el.classList.remove('highlight'), 2200);
        }
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function renderChapterPills(reg) {
    const container = $('#chapter-pills');
    const chapters = getRegChapters(reg);
    const pillsHtml = [
      `<button class="chapter-pill ${state.activeChapter === 'all' ? 'active' : ''}" data-chapter="all">全部章節完整保留 (${reg.clauses.length})</button>`,
      ...chapters.map(
        (ch) =>
          `<button class="chapter-pill ${state.activeChapter === ch.name ? 'active' : ''}" data-chapter="${escapeHtml(ch.name)}">${escapeHtml(ch.name)} (${ch.count})</button>`
      )
    ].join('');
    container.innerHTML = pillsHtml;

    container.querySelectorAll('.chapter-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.activeChapter = btn.dataset.chapter;
        state.collapsedChapters.clear();
        renderChapterPills(reg);
        renderClausesList(reg);
      });
    });
  }

  function closeRegDetail() {
    state.activeRegId = null;
    state.activeThemeId = null;
    state.activeChapter = 'all';
    $('#reg-detail-panel').classList.add('hidden');
    $('#reg-grid-container').classList.remove('hidden');
    renderRegCards();
  }

  function updateReadBtnState() {
    const btn = $('#mark-reg-read-btn');
    const isRead = state.readRegs.has(state.activeRegId);
    btn.textContent = isRead ? '✓ 已標記閱讀（點擊取消）' : '✓ 標記已讀完本規章';
    btn.classList.toggle('btn-secondary', isRead);
    btn.classList.toggle('btn-primary', !isRead);
  }

  function renderThematicSummaries(reg) {
    const grid = $('#thematic-summary-grid');
    grid.innerHTML = reg.themes
      .map((t) => {
        const active = state.activeThemeId === t.id;
        return `
          <div class="theme-card ${active ? 'active' : ''}" data-theme-id="${t.id}">
            <div class="theme-card-header">
              <span>${t.icon}</span>
              <span>${escapeHtml(t.title)}</span>
            </div>
            <ul class="theme-points">
              ${t.keyPoints.map((kp) => `<li>${escapeHtml(kp)}</li>`).join('')}
            </ul>
          </div>
        `;
      })
      .join('');

    grid.querySelectorAll('.theme-card').forEach((card) => {
      card.addEventListener('click', () => {
        const tid = card.dataset.themeId;
        state.activeThemeId = state.activeThemeId === tid ? null : tid;
        renderThematicSummaries(reg);
        renderClausesList(reg);
      });
    });
  }

  function renderClauseCard(reg, c, query, showChapterBadge) {
    const themeObj = reg.themes.find((t) => t.id === c.themeId);
    const bookmarked = state.bookmarks.has(c.id);
    const chapterBadge =
      showChapterBadge && c.chapter
        ? `<span class="chapter-badge">${escapeHtml(c.chapter)}</span>`
        : '';
    return `
      <div class="clause-item" id="clause-${c.id}">
        <div class="clause-top">
          <div class="clause-meta-tags">
            ${chapterBadge}
            <span class="code-badge">${escapeHtml(c.section)}</span>
            <span class="cat-badge">${escapeHtml(c.page)}</span>
            ${themeObj ? `<span class="count-badge">${escapeHtml(themeObj.title)}</span>` : ''}
          </div>
          <button class="bookmark-btn ${bookmarked ? 'bookmarked' : ''}" data-clause-id="${c.id}">
            ${bookmarked ? '★ 已收藏' : '☆ 收藏'}
          </button>
        </div>
        <h4 class="clause-title">${highlightText(c.title, query)}</h4>
        <div class="clause-text">${formatClauseLinesHtml(c.text, query)}</div>
      </div>
    `;
  }

  function renderClausesList(reg) {
    const query = ($('#detail-search-input').value || '').trim().toLowerCase();
    const activeTheme = reg.themes.find((t) => t.id === state.activeThemeId);
    const totalChapters = getRegChapters(reg).length;

    const tagEl = $('#active-theme-label');
    const chTagEl = $('#active-chapter-label');
    const resetBtn = $('#reset-theme-filter-btn');
    if (activeTheme) {
      tagEl.textContent = `主題：${activeTheme.title}`;
      tagEl.classList.remove('hidden');
    } else {
      tagEl.classList.add('hidden');
    }

    if (state.activeChapter !== 'all') {
      chTagEl.textContent = `章節：${state.activeChapter}`;
      chTagEl.classList.remove('hidden');
    } else {
      chTagEl.classList.add('hidden');
    }

    resetBtn.classList.toggle('hidden', !activeTheme && state.activeChapter === 'all');

    const list = reg.clauses.filter((c) => {
      if (state.activeChapter !== 'all' && (c.chapter || '未分類章節') !== state.activeChapter) {
        return false;
      }
      if (state.activeThemeId && c.themeId !== state.activeThemeId) return false;
      if (state.bookmarksOnly && !state.bookmarks.has(c.id)) return false;
      if (query) {
        const hay = `${c.chapter || ''} ${c.section} ${c.title} ${c.text}`.toLowerCase();
        return hay.includes(query);
      }
      return true;
    });

    $('#chapter-retention-summary').textContent =
      `已完整收錄全規章共 ${totalChapters} 個章節、${reg.clauses.length} 條黑色底線原文（目前顯示 ${list.length} 條）`;

    const toggleAllBtn = $('#toggle-all-chapters-btn');
    toggleAllBtn.classList.toggle('hidden', !state.groupByChapter || !list.length);

    const container = $('#clauses-list');
    if (!list.length) {
      container.innerHTML = '<div class="clause-item">沒有符合篩選條件的條文。</div>';
      return;
    }

    if (state.groupByChapter) {
      const grouped = new Map();
      list.forEach((c) => {
        const ch = c.chapter || '未分類章節';
        if (!grouped.has(ch)) grouped.set(ch, []);
        grouped.get(ch).push(c);
      });

      let idx = 0;
      container.innerHTML = Array.from(grouped.entries())
        .map(([chName, items]) => {
          idx += 1;
          const collapsed = !query && state.collapsedChapters.has(chName);
          return `
            <section class="chapter-group ${collapsed ? 'collapsed' : ''}" data-chapter="${escapeHtml(chName)}">
              <button type="button" class="chapter-group-header" data-toggle-chapter="${escapeHtml(chName)}">
                <span class="chapter-group-title">
                  <span class="chapter-badge">章節 ${idx}</span>
                  <span>${escapeHtml(chName)}</span>
                </span>
                <span class="chapter-group-meta">
                  <span>保留 ${items.length} 條黑底線</span>
                  <span>${collapsed ? '▸ 展開' : '▾ 收合'}</span>
                </span>
              </button>
              <div class="chapter-clauses">
                ${items.map((c) => renderClauseCard(reg, c, query, false)).join('')}
              </div>
            </section>
          `;
        })
        .join('');

      container.querySelectorAll('[data-toggle-chapter]').forEach((hdr) => {
        hdr.addEventListener('click', () => {
          const chName = hdr.dataset.toggleChapter;
          if (state.collapsedChapters.has(chName)) state.collapsedChapters.delete(chName);
          else state.collapsedChapters.add(chName);
          renderClausesList(reg);
        });
      });
    } else {
      container.innerHTML = list.map((c) => renderClauseCard(reg, c, query, true)).join('');
    }

    container.querySelectorAll('.bookmark-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cid = btn.dataset.clauseId;
        if (state.bookmarks.has(cid)) state.bookmarks.delete(cid);
        else state.bookmarks.add(cid);
        saveSet(STORAGE_KEYS.bookmarks, state.bookmarks);
        updateGlobalStats();
        renderClausesList(reg);
      });
    });
  }

  function buildRegPlainText(reg) {
    const lines = [
      `【${reg.title}】（代號：${reg.code}｜${reg.updatedDate}）`,
      `說明：${reg.description}`,
      '============================================================',
      ''
    ];
    const grouped = new Map();
    reg.clauses.forEach((c) => {
      const ch = c.chapter || '未分類章節';
      if (!grouped.has(ch)) grouped.set(ch, []);
      grouped.get(ch).push(c);
    });
    grouped.forEach((items, chName) => {
      lines.push(`■ ${chName}（共 ${items.length} 條黑底線原文）`);
      lines.push('------------------------------------------------------------');
      items.forEach((c, i) => {
        lines.push(`${i + 1}. [${c.section} | ${c.page}] ${c.title}`);
        lines.push(c.text);
        lines.push('');
      });
    });
    return lines.join('\n');
  }

  // ==================== Global Search ====================
  function handleGlobalSearch() {
    const input = $('#global-search-input');
    const clearBtn = $('#global-search-clear');
    const panel = $('#global-search-results');

    const run = () => {
      const q = input.value.trim();
      clearBtn.classList.toggle('hidden', !q);
      if (!q) {
        panel.classList.add('hidden');
        panel.innerHTML = '';
        return;
      }

      const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
      const hits = [];
      REGULATIONS.forEach((reg) => {
        reg.clauses.forEach((c) => {
          const hay = `${reg.title} ${c.chapter || ''} ${c.section} ${c.title} ${c.text}`.toLowerCase();
          if (terms.every((t) => hay.includes(t))) {
            hits.push({ reg, clause: c });
          }
        });
      });

      panel.classList.remove('hidden');
      if (!hits.length) {
        panel.innerHTML = `<p class="hint-text">找不到同時包含「${escapeHtml(q)}」的黑底線條文，可改用右側「Q&A 問答」進行語意檢索。</p>`;
        return;
      }

      panel.innerHTML = `
        <div class="section-subheader">
          <strong>🔍 找到 ${hits.length} 筆黑底線條文（點擊直接跳轉）</strong>
        </div>
        ${hits
          .slice(0, 15)
          .map(
            (h) => `
            <div class="search-result-item" data-reg="${h.reg.id}" data-clause="${h.clause.id}">
              <div class="clause-meta-tags">
                <span class="cat-badge">${escapeHtml(h.reg.title)}</span>
                <span class="code-badge">${escapeHtml(h.clause.section)} · ${escapeHtml(h.clause.page)}</span>
              </div>
              <div style="font-weight:700;margin:0.25rem 0;">${highlightText(h.clause.title, q)}</div>
              <div style="font-size:0.86rem;color:var(--text-secondary);">${highlightText(h.clause.text, q)}</div>
            </div>
          `
          )
          .join('')}
      `;

      panel.querySelectorAll('.search-result-item').forEach((item) => {
        item.addEventListener('click', () => {
          openRegDetail(item.dataset.reg, item.dataset.clause);
        });
      });
    };

    input.addEventListener('input', run);
    clearBtn.addEventListener('click', () => {
      input.value = '';
      run();
    });
  }

  // ==================== View 2: Cheatsheet ====================
  function renderCheatsheet() {
    const items =
      state.cheatFilter === 'all'
        ? CHEATSHEET
        : CHEATSHEET.filter((i) => i.category === state.cheatFilter);

    const grid = $('#cheatsheet-grid');
    grid.innerHTML = items
      .map(
        (item) => `
        <div class="cheat-card" data-reg-id="${item.regId}">
          <div class="reg-badges">
            <span class="cat-badge">${escapeHtml(item.categoryLabel)}</span>
            <span class="code-badge">${escapeHtml(item.regTitle)}</span>
          </div>
          <div class="cheat-metric">${escapeHtml(item.metric)}</div>
          <div class="cheat-label">${escapeHtml(item.label)}</div>
          <p class="cheat-detail">${escapeHtml(item.detail)}</p>
          <div class="cheat-source">出處：${escapeHtml(item.source)}（點此查閱原規章）</div>
        </div>
      `
      )
      .join('');

    grid.querySelectorAll('.cheat-card').forEach((card) => {
      card.addEventListener('click', () => {
        switchView('regulations');
        openRegDetail(card.dataset.regId);
      });
    });
  }

  // ==================== View 3: Quiz Engine ====================
  function initQuizSetup() {
    const scopeList = $('#quiz-scope-list');
    scopeList.innerHTML = REGULATIONS.map((r) => {
      const cnt = QUESTIONS.filter((q) => q.regId === r.id).length;
      return `
        <label class="scope-item">
          <input type="checkbox" name="q-scope" value="${r.id}" checked />
          <span>${escapeHtml(r.title)} (${cnt})</span>
        </label>
      `;
    }).join('');

    const updateAvailableCount = () => {
      const pool = getFilteredQuestionPool();
      const singleCnt = pool.filter((q) => q.type === 'single').length;
      const multiCnt = pool.filter((q) => q.type === 'multi').length;
      $('#available-q-info').textContent = `目前條件共有 ${pool.length} 題（單選 ${singleCnt} 題 ／ 複選 ${multiCnt} 題）`;
      $('#start-quiz-btn').disabled = pool.length === 0;
    };

    scopeList.addEventListener('change', updateAvailableCount);
    $$('input[name="q-type"]').forEach((r) => r.addEventListener('change', updateAvailableCount));

    $('#select-all-scope').addEventListener('click', () => {
      $$('input[name="q-scope"]').forEach((cb) => (cb.checked = true));
      updateAvailableCount();
    });

    $('#clear-all-scope').addEventListener('click', () => {
      $$('input[name="q-scope"]').forEach((cb) => (cb.checked = false));
      updateAvailableCount();
    });

    $('#start-quiz-btn').addEventListener('click', startNewQuiz);
    $('#prev-q-btn').addEventListener('click', () => moveQuizIndex(-1));
    $('#next-q-btn').addEventListener('click', () => moveQuizIndex(1));
    $('#confirm-answer-btn').addEventListener('click', confirmPracticeAnswer);
    $('#submit-exam-btn').addEventListener('click', finishQuiz);
    $('#quit-quiz-btn').addEventListener('click', () => {
      stopTimer();
      $('#quiz-runner-panel').classList.add('hidden');
      $('#quiz-setup-panel').classList.remove('hidden');
    });
    $('#new-quiz-btn').addEventListener('click', () => {
      $('#quiz-result-panel').classList.add('hidden');
      $('#quiz-setup-panel').classList.remove('hidden');
    });
    $('#retry-wrong-btn').addEventListener('click', retryWrongFromLastQuiz);

    updateAvailableCount();
  }

  function getFilteredQuestionPool() {
    const selectedRegs = new Set(
      $$('input[name="q-scope"]:checked').map((cb) => cb.value)
    );
    const typeVal = $('input[name="q-type"]:checked').value;
    return QUESTIONS.filter((q) => {
      if (!selectedRegs.has(q.regId)) return false;
      if (typeVal !== 'all' && q.type !== typeVal) return false;
      return true;
    });
  }

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function startNewQuiz() {
    const pool = shuffle(getFilteredQuestionPool());
    const countVal = $('input[name="q-count"]:checked').value;
    const count = countVal === 'all' ? pool.length : Math.min(Number(countVal), pool.length);
    const mode = $('input[name="q-mode"]:checked').value;
    launchQuiz(pool.slice(0, count), mode);
  }

  function launchQuizForReg(regId) {
    switchView('quiz');
    $$('input[name="q-scope"]').forEach((cb) => (cb.checked = cb.value === regId));
    const pool = shuffle(QUESTIONS.filter((q) => q.regId === regId));
    launchQuiz(pool, 'practice');
  }

  function launchQuiz(questions, mode) {
    if (!questions.length) return;
    stopTimer();
    state.quiz = {
      questions,
      mode,
      currentIndex: 0,
      userAnswers: {},
      revealed: new Set(),
      submitted: false,
      timerSeconds: 0,
      timerHandle: null
    };

    $('#quiz-setup-panel').classList.add('hidden');
    $('#quiz-result-panel').classList.add('hidden');
    $('#quiz-runner-panel').classList.remove('hidden');

    startTimer();
    renderCurrentQuestion();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function startTimer() {
    updateTimerDisplay();
    state.quiz.timerHandle = setInterval(() => {
      state.quiz.timerSeconds += 1;
      updateTimerDisplay();
    }, 1000);
  }

  function stopTimer() {
    if (state.quiz.timerHandle) {
      clearInterval(state.quiz.timerHandle);
      state.quiz.timerHandle = null;
    }
  }

  function updateTimerDisplay() {
    const m = String(Math.floor(state.quiz.timerSeconds / 60)).padStart(2, '0');
    const s = String(state.quiz.timerSeconds % 60).padStart(2, '0');
    $('#quiz-timer').textContent = `⏱ ${m}:${s}`;
  }

  function isAnswerCorrect(q, userAns) {
    if (q.type === 'single') {
      return userAns === q.answer;
    }
    if (!Array.isArray(userAns) || !Array.isArray(q.answer)) return false;
    if (userAns.length !== q.answer.length) return false;
    const a = [...userAns].sort((x, y) => x - y);
    const b = [...q.answer].sort((x, y) => x - y);
    return a.every((v, idx) => v === b[idx]);
  }

  function formatCorrectAnswer(q) {
    const letters = ['A', 'B', 'C', 'D', 'E', 'F'];
    if (q.type === 'single') return `${letters[q.answer]}`;
    return q.answer.map((i) => letters[i]).join('、');
  }

  function renderCurrentQuestion() {
    const { questions, currentIndex, mode, revealed, userAnswers } = state.quiz;
    const q = questions[currentIndex];
    const reg = REGULATIONS.find((r) => r.id === q.regId);
    const isRevealed = revealed.has(q.id);
    const letters = ['A', 'B', 'C', 'D', 'E', 'F'];

    $('#quiz-progress-text').textContent = `第 ${currentIndex + 1} / ${questions.length} 題`;
    $('#quiz-type-badge').textContent = q.type === 'single' ? '單選題' : '複選題（應選多項）';
    $('#quiz-source-badge').textContent = reg ? reg.title : q.source;
    $('#quiz-progress-bar').style.width = `${((currentIndex + 1) / questions.length) * 100}%`;

    $('#question-stem').textContent = q.stem;

    const currentAns = userAnswers[q.id];
    const optionsEl = $('#question-options');
    optionsEl.innerHTML = q.options
      .map((opt, idx) => {
        const selected =
          q.type === 'single'
            ? currentAns === idx
            : Array.isArray(currentAns) && currentAns.includes(idx);

        let extraClass = '';
        if (isRevealed) {
          const isRightOpt = q.type === 'single' ? q.answer === idx : q.answer.includes(idx);
          if (isRightOpt) extraClass = 'correct';
          else if (selected && !isRightOpt) extraClass = 'wrong';
        } else if (selected) {
          extraClass = 'selected';
        }

        return `
          <button type="button" class="option-btn ${extraClass}" data-idx="${idx}" ${isRevealed ? 'disabled' : ''}>
            <span class="option-marker">${letters[idx]}.</span>
            <span>${escapeHtml(opt)}</span>
          </button>
        `;
      })
      .join('');

    optionsEl.querySelectorAll('.option-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (isRevealed) return;
        const idx = Number(btn.dataset.idx);
        if (q.type === 'single') {
          state.quiz.userAnswers[q.id] = idx;
          if (mode === 'practice') {
            confirmPracticeAnswer();
            return;
          }
        } else {
          const prev = Array.isArray(state.quiz.userAnswers[q.id])
            ? state.quiz.userAnswers[q.id].slice()
            : [];
          const pos = prev.indexOf(idx);
          if (pos >= 0) prev.splice(pos, 1);
          else prev.push(idx);
          state.quiz.userAnswers[q.id] = prev;
        }
        renderCurrentQuestion();
      });
    });

    // Buttons visibility
    $('#prev-q-btn').disabled = currentIndex === 0;
    const isLast = currentIndex === questions.length - 1;
    $('#next-q-btn').classList.toggle('hidden', isLast);

    const canConfirmPractice =
      mode === 'practice' && !isRevealed && q.type === 'multi';
    $('#confirm-answer-btn').classList.toggle('hidden', !canConfirmPractice);

    const showSubmit = mode === 'exam' || isLast;
    $('#submit-exam-btn').classList.toggle('hidden', !showSubmit);

    // Feedback box
    const fb = $('#question-feedback');
    if (isRevealed) {
      const ok = isAnswerCorrect(q, currentAns);
      fb.classList.remove('hidden', 'is-correct', 'is-wrong');
      fb.classList.add(ok ? 'is-correct' : 'is-wrong');
      fb.innerHTML = `
        <strong>${ok ? '✅ 答對了！' : `❌ 答錯了！正確答案：${formatCorrectAnswer(q)}`}</strong>
        <p style="margin:0.35rem 0 0;">${escapeHtml(q.explanation)}</p>
        <div class="hint-text" style="margin-top:0.25rem;">出處：${escapeHtml(q.source)}</div>
      `;
    } else {
      fb.classList.add('hidden');
      fb.innerHTML = '';
    }

    renderQuestionDots();
  }

  function confirmPracticeAnswer() {
    const q = state.quiz.questions[state.quiz.currentIndex];
    const ans = state.quiz.userAnswers[q.id];
    if (q.type === 'multi' && (!Array.isArray(ans) || !ans.length)) {
      alert('複選題請至少選擇一個選項再確認答案。');
      return;
    }
    state.quiz.revealed.add(q.id);
    if (!isAnswerCorrect(q, ans)) {
      state.mistakes.add(q.id);
      saveSet(STORAGE_KEYS.mistakes, state.mistakes);
      updateGlobalStats();
    }
    renderCurrentQuestion();
  }

  function moveQuizIndex(delta) {
    const next = state.quiz.currentIndex + delta;
    if (next >= 0 && next < state.quiz.questions.length) {
      state.quiz.currentIndex = next;
      renderCurrentQuestion();
    }
  }

  function renderQuestionDots() {
    const { questions, currentIndex, userAnswers, revealed } = state.quiz;
    const container = $('#q-nav-dots');
    container.innerHTML = questions
      .map((q, idx) => {
        const ans = userAnswers[q.id];
        const hasAns =
          q.type === 'single'
            ? typeof ans === 'number'
            : Array.isArray(ans) && ans.length > 0;
        let cls = 'q-dot';
        if (idx === currentIndex) cls += ' current';
        if (revealed.has(q.id)) {
          cls += isAnswerCorrect(q, ans) ? ' right' : ' wrong';
        } else if (hasAns) {
          cls += ' answered';
        }
        return `<button type="button" class="${cls}" data-idx="${idx}">${idx + 1}</button>`;
      })
      .join('');

    container.querySelectorAll('.q-dot').forEach((dot) => {
      dot.addEventListener('click', () => {
        state.quiz.currentIndex = Number(dot.dataset.idx);
        renderCurrentQuestion();
      });
    });
  }

  function finishQuiz() {
    stopTimer();
    const { questions, userAnswers } = state.quiz;
    let correctCount = 0;
    const wrongIds = [];
    const perReg = {};

    questions.forEach((q) => {
      const ok = isAnswerCorrect(q, userAnswers[q.id]);
      if (ok) {
        correctCount += 1;
      } else {
        wrongIds.push(q.id);
        state.mistakes.add(q.id);
      }
      if (!perReg[q.regId]) perReg[q.regId] = { total: 0, right: 0 };
      perReg[q.regId].total += 1;
      if (ok) perReg[q.regId].right += 1;
    });

    saveSet(STORAGE_KEYS.mistakes, state.mistakes);
    updateGlobalStats();

    state.quiz.lastWrongIds = wrongIds;
    const pct = Math.round((correctCount / questions.length) * 100);
    const m = String(Math.floor(state.quiz.timerSeconds / 60)).padStart(2, '0');
    const s = String(state.quiz.timerSeconds % 60).padStart(2, '0');

    $('#quiz-runner-panel').classList.add('hidden');
    $('#quiz-result-panel').classList.remove('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    $('#result-score-pct').textContent = `${pct}%`;
    $('#result-summary-text').textContent = `共 ${questions.length} 題，答對 ${correctCount} 題，答錯 ${wrongIds.length} 題，耗時 ${m}:${s}。`;
    $('#retry-wrong-btn').disabled = wrongIds.length === 0;

    $('#result-breakdown').innerHTML = Object.entries(perReg)
      .map(([regId, stat]) => {
        const reg = REGULATIONS.find((r) => r.id === regId);
        const rPct = Math.round((stat.right / stat.total) * 100);
        return `
          <div class="breakdown-card">
            <strong>${escapeHtml(reg ? reg.title : regId)}</strong>
            <div>正確 ${stat.right} / ${stat.total} 題（${rPct}%）</div>
          </div>
        `;
      })
      .join('');

    const letters = ['A', 'B', 'C', 'D', 'E', 'F'];
    $('#result-review-list').innerHTML = questions
      .map((q, idx) => {
        const ans = userAnswers[q.id];
        const ok = isAnswerCorrect(q, ans);
        let userTxt = '未作答';
        if (q.type === 'single' && typeof ans === 'number') {
          userTxt = letters[ans];
        } else if (q.type === 'multi' && Array.isArray(ans) && ans.length) {
          userTxt = ans.map((i) => letters[i]).join('、');
        }
        return `
          <div class="review-item ${ok ? 'is-correct' : 'is-wrong'}">
            <div class="clause-meta-tags">
              <span class="code-badge">#${idx + 1} ${q.type === 'single' ? '單選' : '複選'}</span>
              <span class="cat-badge">${ok ? '✓ 正確' : '✕ 錯誤'}</span>
              <span class="hint-text">${escapeHtml(q.source)}</span>
            </div>
            <p style="font-weight:700;margin:0.45rem 0;">${escapeHtml(q.stem)}</p>
            <div style="font-size:0.86rem;margin-bottom:0.35rem;">
              你的作答：<strong>${userTxt}</strong> ｜ 正確答案：<strong>${formatCorrectAnswer(q)}</strong>
            </div>
            <div style="font-size:0.86rem;color:var(--text-secondary);">${escapeHtml(q.explanation)}</div>
          </div>
        `;
      })
      .join('');
  }

  function retryWrongFromLastQuiz() {
    const ids = state.quiz.lastWrongIds || [];
    const wrongQuestions = QUESTIONS.filter((q) => ids.includes(q.id));
    if (wrongQuestions.length) launchQuiz(shuffle(wrongQuestions), 'practice');
  }

  // ==================== View 4: Mistake Notebook ====================
  function renderMistakesView() {
    const list = QUESTIONS.filter((q) => state.mistakes.has(q.id));
    const container = $('#mistakes-list');
    $('#practice-mistakes-btn').disabled = list.length === 0;

    if (!list.length) {
      container.innerHTML =
        '<div class="review-item">目前錯題本是空的！進行模擬測驗答錯時會自動收錄至此。</div>';
      return;
    }

    container.innerHTML = list
      .map((q) => {
        const reg = REGULATIONS.find((r) => r.id === q.regId);
        return `
          <div class="review-item is-wrong">
            <div class="clause-top">
              <div class="clause-meta-tags">
                <span class="cat-badge">${escapeHtml(reg ? reg.title : '')}</span>
                <span class="code-badge">${q.type === 'single' ? '單選題' : '複選題'}</span>
                <span class="hint-text">${escapeHtml(q.source)}</span>
              </div>
              <button class="btn-small remove-mistake-btn" data-qid="${q.id}">移出錯題本</button>
            </div>
            <p style="font-weight:700;margin:0.4rem 0;">${escapeHtml(q.stem)}</p>
            <div style="font-size:0.86rem;margin-bottom:0.35rem;">
              正確答案：<strong>${formatCorrectAnswer(q)}</strong>
            </div>
            <div style="font-size:0.86rem;color:var(--text-secondary);">${escapeHtml(q.explanation)}</div>
          </div>
        `;
      })
      .join('');

    container.querySelectorAll('.remove-mistake-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.mistakes.delete(btn.dataset.qid);
        saveSet(STORAGE_KEYS.mistakes, state.mistakes);
        updateGlobalStats();
        renderMistakesView();
      });
    });
  }

  // ==================== Q&A Search & Chat Drawer ====================
  const SYNONYMS = [
    ['曠職', '曠工', '考勤異常', '未請假'],
    ['育嬰', '留停', '停薪留職', '復職'],
    ['加班', '休息日', '特別臨時', '緊急入廠', '46小時'],
    ['入廠證', '識別證', '冒用', '偽造', '刷卡', '免職解除'],
    ['酒測', '喝酒', '酒精', '飲酒', '檳榔'],
    ['授信', '超授信', '重簽', '歸零', '抵押', '質權'],
    ['成本', '費用管制', '±30%', '稽核明細', '差異反應'],
    ['非例行', '高架', '局限空間', '氧氣', '18%', '掛籤', '摘籤'],
    ['ai', '機器學習', '深度學習', '監督', '強化學習', 'svm', 'softmax', 'z分數', 'z-score', '3σ']
  ];

  function tokenizeQuery(query) {
    const clean = query
      .toLowerCase()
      .replace(/[？?。，、！!()（）「」]/g, ' ')
      .trim();
    const rawTokens = clean.split(/\s+/).filter(Boolean);
    const expanded = new Set(rawTokens);

    // Extract 2-char Chinese n-grams so natural sentences without spaces match well
    const cjkRuns = clean.match(/[\u4e00-\u9fff]{2,}/g) || [];
    cjkRuns.forEach((run) => {
      for (let i = 0; i <= run.length - 2; i++) {
        expanded.add(run.slice(i, i + 2));
      }
      if (run.length >= 3) expanded.add(run);
    });

    // Synonym expansion
    SYNONYMS.forEach((group) => {
      if (group.some((w) => clean.includes(w))) {
        group.forEach((w) => expanded.add(w));
      }
    });

    return Array.from(expanded).filter((t) => t.length >= 2 || /\d/.test(t));
  }

  function queryRegulationsQA(question, regFilter) {
    const tokens = tokenizeQuery(question);
    const candidates = [];

    REGULATIONS.forEach((reg) => {
      if (regFilter !== 'all' && reg.id !== regFilter) return;
      reg.clauses.forEach((c) => {
        const titleLower = c.title.toLowerCase();
        const textLower = c.text.toLowerCase();
        const sectionLower = c.section.toLowerCase();
        const chapterLower = (c.chapter || '').toLowerCase();
        let score = 0;

        tokens.forEach((t) => {
          if (titleLower.includes(t)) score += 6;
          if (chapterLower.includes(t)) score += 5;
          if (sectionLower.includes(t)) score += 4;
          if (textLower.includes(t)) score += 3;
        });

        if (score > 0) {
          candidates.push({ reg, clause: c, score });
        }
      });
    });

    candidates.sort((a, b) => b.score - a.score);
    return candidates.slice(0, 4);
  }

  function synthesizeDirectAnswer(question, regFilter, hits) {
    const kb = window.QA_KNOWLEDGE || [];
    const matchedKb = kb.find(
      (item) => (regFilter === 'all' || item.regId === regFilter) && item.test(question)
    );
    if (matchedKb) {
      return {
        title: matchedKb.title,
        points: matchedKb.points
      };
    }

    const tokens = tokenizeQuery(question);
    const kpCandidates = [];
    REGULATIONS.forEach((reg) => {
      if (regFilter !== 'all' && reg.id !== regFilter) return;
      reg.themes.forEach((th) => {
        th.keyPoints.forEach((kp) => {
          const lower = kp.toLowerCase();
          let score = 0;
          tokens.forEach((t) => {
            if (lower.includes(t)) score += t.length >= 3 ? 5 : 3;
          });
          if (score > 0) {
            kpCandidates.push({ text: `${kp}【${reg.title}】`, score });
          }
        });
      });
    });
    kpCandidates.sort((a, b) => b.score - a.score);

    const sentenceCandidates = [];
    hits.forEach((h, rankIdx) => {
      const segments = h.clause.text
        .split(/\n|(?<=。)/)
        .map((s) => s.trim())
        .filter((s) => s.length >= 8);
      segments.forEach((seg) => {
        const lower = seg.toLowerCase();
        let score = Math.max(0, 3 - rankIdx);
        tokens.forEach((t) => {
          if (lower.includes(t)) score += t.length >= 3 ? 5 : 3;
        });
        if (score > 3) {
          sentenceCandidates.push({
            text: `${seg}（${h.reg.title} ${h.clause.section} ${h.clause.page}）`,
            score
          });
        }
      });
    });
    sentenceCandidates.sort((a, b) => b.score - a.score);

    const points = [];
    const seen = new Set();
    const pushUnique = (str) => {
      const key = str.slice(0, 24);
      if (!seen.has(key) && points.length < 4) {
        seen.add(key);
        points.push(str);
      }
    };

    kpCandidates.slice(0, 2).forEach((c) => pushUnique(c.text));
    sentenceCandidates.slice(0, 4).forEach((c) => pushUnique(c.text));

    if (!points.length && hits.length) {
      const top = hits[0];
      const firstLines = top.clause.text
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 3);
      firstLines.forEach((l) => pushUnique(`${l}（${top.reg.title} ${top.clause.page}）`));
    }

    const topHit = hits[0];
    return {
      title: topHit
        ? `${topHit.reg.title} · ${topHit.clause.title}`
        : '依規章重點整理回答',
      points
    };
  }

  function initQADrawer() {
    const drawer = $('#qa-drawer');
    const select = $('#qa-reg-filter');

    REGULATIONS.forEach((r) => {
      const opt = document.createElement('option');
      opt.value = r.id;
      opt.textContent = r.title;
      select.appendChild(opt);
    });

    $('#qa-toggle-btn').addEventListener('click', () => {
      drawer.classList.toggle('hidden');
      if (!drawer.classList.contains('hidden')) $('#qa-input').focus();
    });

    $('#qa-close-btn').addEventListener('click', () => {
      drawer.classList.add('hidden');
    });

    $('#qa-clear-chat-btn').addEventListener('click', () => {
      $('#qa-messages').innerHTML = `
        <div class="qa-msg bot">
          <div class="qa-bubble">已清除對話紀錄。請輸入問題或點選下方提示，我會直接給你重點解答！</div>
        </div>
      `;
    });

    const submitQuestion = (qText) => {
      const q = qText.trim();
      if (!q) return;
      const msgs = $('#qa-messages');

      const userDiv = document.createElement('div');
      userDiv.className = 'qa-msg user';
      userDiv.innerHTML = `<div class="qa-bubble">${escapeHtml(q)}</div>`;
      msgs.appendChild(userDiv);

      const hits = queryRegulationsQA(q, select.value);
      const botDiv = document.createElement('div');
      botDiv.className = 'qa-msg bot';

      if (!hits.length) {
        botDiv.innerHTML = `
          <div class="qa-bubble">
            找不到與「${escapeHtml(q)}」直接相符的規章內容。建議換用具體關鍵字（例如：<strong>曠職、50公里、預告期、酒測、超授信、Z分數</strong>）或將上方「限定規章」切換為全部。
          </div>
        `;
      } else {
        const answer = synthesizeDirectAnswer(q, select.value, hits);
        const cardsHtml = hits
          .map(
            (h) => `
            <div class="qa-source-card" data-reg="${h.reg.id}" data-clause="${h.clause.id}">
              <div style="font-size:0.75rem;font-weight:700;color:var(--accent);">
                ${escapeHtml(h.reg.title)} · ${escapeHtml(h.clause.chapter || '')} · ${escapeHtml(h.clause.section)} (${escapeHtml(h.clause.page)})
              </div>
              <div style="font-weight:700;margin:0.18rem 0;">${escapeHtml(h.clause.title)}</div>
              <div style="font-size:0.82rem;color:var(--text-secondary);white-space:pre-line;">${escapeHtml(h.clause.text)}</div>
            </div>
          `
          )
          .join('');

        botDiv.innerHTML = `
          <div class="qa-bubble">
            <div class="qa-direct-title">🎯 ${escapeHtml(answer.title)}</div>
            <ul class="qa-direct-list">
              ${answer.points.map((pt) => `<li>${escapeHtml(pt)}</li>`).join('')}
            </ul>
            <div class="qa-ref-prompt">
              <span>📄 如需核對完整規定，是否要參閱答案原文？</span>
              <button type="button" class="qa-reveal-btn" data-count="${hits.length}">
                📖 參閱答案原文（${hits.length} 筆） ▾
              </button>
            </div>
            <div class="qa-sources-panel hidden">
              <div class="qa-sources-hint">點擊任一條文卡片可直接跳轉至該規章章節位置：</div>
              ${cardsHtml}
            </div>
          </div>
        `;
      }

      msgs.appendChild(botDiv);
      const revealBtn = botDiv.querySelector('.qa-reveal-btn');
      const sourcesPanel = botDiv.querySelector('.qa-sources-panel');
      if (revealBtn && sourcesPanel) {
        revealBtn.addEventListener('click', () => {
          const isHidden = sourcesPanel.classList.toggle('hidden');
          const cnt = revealBtn.dataset.count;
          revealBtn.textContent = isHidden
            ? `📖 參閱答案原文（${cnt} 筆） ▾`
            : '📖 收合答案原文 ▴';
          if (!isHidden) {
            setTimeout(() => {
              botDiv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }, 50);
          }
        });
      }

      botDiv.querySelectorAll('.qa-source-card').forEach((card) => {
        card.addEventListener('click', () => {
          switchView('regulations');
          openRegDetail(card.dataset.reg, card.dataset.clause);
        });
      });
      msgs.scrollTop = msgs.scrollHeight;
    };

    $('#qa-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const input = $('#qa-input');
      submitQuestion(input.value);
      input.value = '';
    });

    $('#qa-suggestions').querySelectorAll('.chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        submitQuestion(chip.dataset.q || chip.textContent);
      });
    });
  }

  // ==================== Bind Events & Boot ====================
  function bindEvents() {
    $$('.nav-btn').forEach((btn) => {
      btn.addEventListener('click', () => switchView(btn.dataset.view));
    });

    $$('#reg-grid-container .filter-pill').forEach((pill) => {
      pill.addEventListener('click', () => {
        state.regCategoryFilter = pill.dataset.cat;
        $$('#reg-grid-container .filter-pill').forEach((p) =>
          p.classList.toggle('active', p === pill)
        );
        renderRegCards();
      });
    });

    $$('#cheat-filter-pills .filter-pill').forEach((pill) => {
      pill.addEventListener('click', () => {
        state.cheatFilter = pill.dataset.cheat;
        $$('#cheat-filter-pills .filter-pill').forEach((p) =>
          p.classList.toggle('active', p === pill)
        );
        renderCheatsheet();
      });
    });

    $('#back-to-grid-btn').addEventListener('click', closeRegDetail);

    $('#mark-reg-read-btn').addEventListener('click', () => {
      if (!state.activeRegId) return;
      if (state.readRegs.has(state.activeRegId)) state.readRegs.delete(state.activeRegId);
      else state.readRegs.add(state.activeRegId);
      saveSet(STORAGE_KEYS.readRegs, state.readRegs);
      updateReadBtnState();
      updateGlobalStats();
    });

    $('#toggle-bookmarks-only-btn').addEventListener('click', () => {
      state.bookmarksOnly = !state.bookmarksOnly;
      $('#toggle-bookmarks-only-btn').classList.toggle('active', state.bookmarksOnly);
      const reg = REGULATIONS.find((r) => r.id === state.activeRegId);
      if (reg) renderClausesList(reg);
    });

    $('#quick-quiz-reg-btn').addEventListener('click', () => {
      if (state.activeRegId) launchQuizForReg(state.activeRegId);
    });

    $('#detail-search-input').addEventListener('input', () => {
      const reg = REGULATIONS.find((r) => r.id === state.activeRegId);
      if (reg) renderClausesList(reg);
    });

    $('#reset-theme-filter-btn').addEventListener('click', () => {
      state.activeThemeId = null;
      state.activeChapter = 'all';
      state.collapsedChapters.clear();
      const reg = REGULATIONS.find((r) => r.id === state.activeRegId);
      if (reg) {
        renderThematicSummaries(reg);
        renderChapterPills(reg);
        renderClausesList(reg);
      }
    });

    $('#toggle-chapter-group-btn').addEventListener('click', () => {
      state.groupByChapter = !state.groupByChapter;
      $('#toggle-chapter-group-btn').classList.toggle('active', state.groupByChapter);
      const reg = REGULATIONS.find((r) => r.id === state.activeRegId);
      if (reg) renderClausesList(reg);
    });

    $('#toggle-all-chapters-btn').addEventListener('click', () => {
      const reg = REGULATIONS.find((r) => r.id === state.activeRegId);
      if (!reg) return;
      const chapters = getRegChapters(reg).map((ch) => ch.name);
      const allCollapsed = chapters.every((name) => state.collapsedChapters.has(name));
      if (allCollapsed) {
        state.collapsedChapters.clear();
      } else {
        chapters.forEach((name) => state.collapsedChapters.add(name));
      }
      renderClausesList(reg);
    });

    $('#copy-reg-chapters-btn').addEventListener('click', async () => {
      const reg = REGULATIONS.find((r) => r.id === state.activeRegId);
      if (!reg) return;
      const text = buildRegPlainText(reg);
      const btn = $('#copy-reg-chapters-btn');
      const prev = btn.textContent;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(text);
        } else {
          const ta = document.createElement('textarea');
          ta.value = text;
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          document.body.removeChild(ta);
        }
        btn.textContent = '✓ 已複製全章節原文！';
      } catch {
        btn.textContent = '⚠ 複製失敗';
      }
      setTimeout(() => {
        btn.textContent = prev;
      }, 2000);
    });

    $('#download-reg-chapters-btn').addEventListener('click', () => {
      const reg = REGULATIONS.find((r) => r.id === state.activeRegId);
      if (!reg) return;
      const text = buildRegPlainText(reg);
      const blob = new Blob(['\uFEFF' + text], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${reg.title.replace(/\s+/g, '_')}_各章節黑底線完整保留.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    });

    $('#practice-mistakes-btn').addEventListener('click', () => {
      const list = QUESTIONS.filter((q) => state.mistakes.has(q.id));
      if (!list.length) return;
      switchView('quiz');
      launchQuiz(shuffle(list), 'practice');
    });

    $('#clear-mistakes-btn').addEventListener('click', () => {
      state.mistakes.clear();
      saveSet(STORAGE_KEYS.mistakes, state.mistakes);
      updateGlobalStats();
      renderMistakesView();
    });
  }

  function init() {
    initTheme();
    bindEvents();
    handleGlobalSearch();
    renderRegCards();
    renderCheatsheet();
    initQuizSetup();
    initQADrawer();
    updateGlobalStats();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
