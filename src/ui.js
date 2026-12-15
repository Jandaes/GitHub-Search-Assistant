// ===== ui.js =====
// Builds the modal UI inside a Shadow DOM and wires it to the query builder.
// Depends (after build concatenation) on: CSS, SEARCH_TYPES, SEARCH_TYPE_MAP,
// buildQuery, buildSearchUrl, createState.

export const ICONS = {
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>',
  repo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4a2 2 0 0 1 2-2h12v18H6a2 2 0 0 1-2-2z"/><path d="M4 6h14"/><path d="M9 22V6"/></svg>',
  code: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>',
  issue: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>',
  pr: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="6" r="2.5"/><circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M6 8.5v7"/><path d="M18 15.5V9a3 3 0 0 0-3-3h-3"/><path d="m14 3-3 3 3 3"/></svg>',
  discuss: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a3 3 0 0 1-3 3H8l-4 3V6a3 3 0 0 1 3-3h11a3 3 0 0 1 3 3z"/><line x1="8" y1="9" x2="16" y2="9"/><line x1="8" y1="13" x2="13" y2="13"/></svg>',
  user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
  commit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><line x1="2" y1="12" x2="8" y2="12"/><line x1="16" y1="12" x2="22" y2="12"/></svg>',
  topic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.6 13.4 12 22l-9-9V4a1 1 0 0 1 1-1h9z"/><circle cx="7.5" cy="7.5" r="1.5"/></svg>',
  market: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9h18l-1.5 10a2 2 0 0 1-2 1.7H6.5a2 2 0 0 1-2-1.7z"/><path d="M8 9V6a4 4 0 0 1 8 0v3"/></svg>',
  package: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>',
  sliders: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/></svg>',
  wiki: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
  gist: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2 3 7v10l9 5 9-5V7z"/><path d="M3 7l9 5 9-5"/><path d="M12 12v10"/></svg>',
  close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
  chevron: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 6 15 12 9 18"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
  copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
  github: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 .5C5.7.5.5 5.7.5 12c0 5.1 3.3 9.4 7.9 10.9.6.1.8-.3.8-.6v-2c-3.2.7-3.9-1.5-3.9-1.5-.5-1.3-1.3-1.7-1.3-1.7-1.1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.7 1.3 3.4 1 .1-.8.4-1.3.7-1.6-2.6-.3-5.3-1.3-5.3-5.8 0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0c2.3-1.5 3.3-1.2 3.3-1.2.6 1.6.2 2.8.1 3.1.8.8 1.2 1.8 1.2 3.1 0 4.5-2.7 5.5-5.3 5.8.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6 4.6-1.5 7.9-5.8 7.9-10.9C23.5 5.7 18.3.5 12 .5z"/></svg>',
};

// Official GitHub syntax documentation links (used by the footer "查看语法文档").
const SYNTAX_DOC_GENERAL = 'https://docs.github.com/zh/search-github/getting-started-with-searching-on-github/understanding-the-search-syntax';
const SYNTAX_DOC_CODE = 'https://docs.github.com/zh/search-github/github-code-search/understanding-github-code-search-syntax';

const QUICK_EXAMPLES = [
  { label: '热门 Python 仓库', type: 'repositories', query: 'language:Python stars:>1000' },
  { label: '待我审的 PR', type: 'pullrequests', query: 'is:pr review-requested:@me' },
  { label: '好上手的 issue', type: 'issues', query: 'is:open label:"good first issue"' },
];

const TEMPLATES = [
  { group: '仓库', label: '热门 Python 仓库', type: 'repositories', query: 'language:Python stars:>1000' },
  { group: '仓库', label: '高星新项目', type: 'repositories', query: 'created:>2026-01-01 stars:>500' },
  { group: '仓库', label: '我的仓库', type: 'repositories', query: 'user:@me' },
  { group: '仓库', label: '某组织项目', type: 'repositories', query: 'org:vercel topic:nextjs' },
  { group: 'Issues', label: '好上手的 issue', type: 'issues', query: 'is:issue is:open label:"good first issue"' },
  { group: 'Issues', label: '无人认领的 bug', type: 'issues', query: 'is:issue is:open label:bug no:assignee' },
  { group: 'Issues', label: '我提的 issue', type: 'issues', query: 'is:issue author:@me' },
  { group: 'Pull requests', label: '待我审的 PR', type: 'pullrequests', query: 'is:pr review-requested:@me' },
  { group: 'Pull requests', label: '我提的 PR', type: 'pullrequests', query: 'is:pr author:@me' },
  { group: 'Pull requests', label: '已合并的 PR', type: 'pullrequests', query: 'is:pr is:merged' },
  { group: 'Pull requests', label: '关闭未合并的 PR', type: 'pullrequests', query: 'is:pr is:closed is:unmerged' },
  { group: '代码', label: '仓库内搜关键词', type: 'code', query: 'repo:facebook/react "useEffect" language:JavaScript' },
  { group: '代码', label: '按文件名查找', type: 'code', query: 'filename:*.config.js language:JavaScript' },
  { group: '讨论', label: '已回答的讨论', type: 'discussions', query: 'is:discussion answered' },
  { group: '用户', label: '高影响力用户', type: 'users', query: 'followers:>1000' },
  { group: '提交', label: '我最近的提交', type: 'commits', query: 'author:@me' },
];

const DEFAULT_SUBTITLE = '选择规则、输入关键词，即可组合出 GitHub 搜索语句';

const PROJECT_URL = 'https://github.com/Jandaes/GitHub-Search-Assistant';
const GREASYFORK_URL = 'https://greasyfork.org/zh-CN/scripts/607419';

const OP_LIST = [
  { value: '>', label: '>' },
  { value: '>=', label: '>=' },
  { value: '<', label: '<' },
  { value: '<=', label: '<=' },
  { value: '=', label: '=' },
  { value: 'range', label: '区间' },
];

function isDarkMode() {
  const de = document.documentElement;
  const mode = de.getAttribute('data-color-mode') || de.getAttribute('data-theme') || '';
  if (/dark/i.test(mode)) return true;
  if (/light/i.test(mode)) return false;
  return !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
}

// tiny DOM helpers -----------------------------------------------------------
function h(tag, props, children) {
  const n = document.createElement(tag);
  if (props) {
    for (const k in props) {
      if (k === 'class') n.className = props[k];
      else if (k === 'text') n.textContent = props[k];
      else if (k === 'html') n.innerHTML = props[k];
      else if (k === 'style') n.setAttribute('style', props[k]);
      else if (k.startsWith('on') && typeof props[k] === 'function') n.addEventListener(k.slice(2), props[k]);
      else if (props[k] !== undefined && props[k] !== false) n.setAttribute(k, props[k] === true ? '' : props[k]);
    }
  }
  if (children) {
    (Array.isArray(children) ? children : [children]).forEach((c) => {
      if (c == null) return;
      n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    });
  }
  return n;
}
function svg(name) {
  const span = document.createElement('span');
  span.style.display = 'inline-flex';
  span.innerHTML = ICONS[name] || '';
  return span.firstChild;
}
function safeText(s) {
  return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}

function timeAgoShort(ts) {
  const t = typeof ts === 'number' ? ts : 0;
  if (!t) return '';
  const mins = Math.floor((Date.now() - t) / 60000);
  if (mins < 1) return '刚刚';
  if (mins < 60) return mins + 'm';
  const hours = Math.floor(mins / 60);
  if (hours < 24) return hours + 'h';
  const days = Math.floor(hours / 24);
  if (days < 30) return days + 'd';
  return new Date(t).toLocaleDateString();
}

// ---------------------------------------------------------------------------

export function mountAssistant(options) {
  options = options || {};
  const states = new Map(); // typeId -> state
  let activeTypeId = options.defaultType || 'repositories';
  try {
    const savedType = window.localStorage.getItem('ghsa:lastType');
    if (savedType && SEARCH_TYPE_MAP[savedType]) activeTypeId = savedType;
  } catch (e) { /* ignore */ }
  let overlayEl = null;
  let modalEl = null;
  let bodyEl = null;
  let previewCodeEl = null;
  let rawWrapEl = null;
  let rawEl = null;
  let rawHighlightEl = null;
  let autocompleteEl = null;
  let acItems = [];
  let acActive = 0;
  let acToken = null;
  let filterEl = null;
  let queryLenEl = null;
  let subtitleEl = null;
  let fieldFilter = '';
  let onlyActive = false;
  let historyQuery = '';
  let undoData = null;
  let _qualifierNames = null;
  let themeMode = 'auto';
  let themeToggleLink = null;
  let scopeEl = null;
  let countEl = null;
  let historyEl = null;
  let conflictEl = null;
  let returnFocus = null;
  let launcherEl = null;
  let launcherMenuEl = null;
  let launcherToggleLink = null;
  let launcherUserHidden = false;
  let suppressLauncherClick = false;
  let openFlag = false;
  let histStore = null;
  let presetStore = null;
  let presetEditing = false;
  let presetEditingId = null;
  let presetEditingName = '';
  let historyFilter = 'all';
  let historyExpanded = false;
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      if (typeof createHistoryStore === 'function') histStore = createHistoryStore(window.localStorage);
      if (typeof createPresetStore === 'function') presetStore = createPresetStore(window.localStorage);
    }
  } catch (e) { histStore = null; presetStore = null; }

  // host + shadow
  const host = document.createElement('div');
  host.id = 'ghsa-host';
  host.style.cssText = 'all:initial;';
  (document.body || document.documentElement).appendChild(host);
  const shadow = host.attachShadow({ mode: 'open' });
  const styleEl = document.createElement('style');
  styleEl.textContent = CSS;
  shadow.appendChild(styleEl);
  const root = h('div', { class: 'ghsa-root' });
  const THEME_KEY = 'ghsa:theme';
  themeMode = readTheme();
  applyTheme();
  watchTheme();
  shadow.appendChild(root);

  function readTheme() {
    try {
      const v = window.localStorage.getItem(THEME_KEY);
      return (v === 'light' || v === 'dark') ? v : 'auto';
    } catch (e) { return 'auto'; }
  }
  function applyTheme() {
    const dark = themeMode === 'dark' || (themeMode === 'auto' && isDarkMode());
    root.classList.toggle('ghsa-dark', dark);
    root.setAttribute('data-ghsa-theme', dark ? 'dark' : 'light');
    if (themeToggleLink) {
      const label = themeMode === 'auto' ? '自动' : (themeMode === 'dark' ? '深色' : '浅色');
      themeToggleLink.textContent = '主题：' + label;
      themeToggleLink.title = '切换主题（自动 / 浅色 / 深色），当前：' + label;
    }
  }
  function cycleTheme() {
    themeMode = themeMode === 'auto' ? 'light' : (themeMode === 'light' ? 'dark' : 'auto');
    try { window.localStorage.setItem(THEME_KEY, themeMode); } catch (e) { /* ignore */ }
    applyTheme();
  }
  function watchTheme() {
    try {
      const mo = new MutationObserver(() => { if (themeMode === 'auto') applyTheme(); });
      mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-color-mode', 'data-theme'] });
    } catch (e) { /* ignore */ }
    try {
      const mq = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)');
      if (mq && mq.addEventListener) mq.addEventListener('change', () => { if (themeMode === 'auto') applyTheme(); });
    } catch (e) { /* ignore */ }
  }

  function typeDef() { return SEARCH_TYPE_MAP[activeTypeId]; }
  function state() {
    if (!states.has(activeTypeId)) {
      const st = createState();
      try {
        const saved = window.localStorage.getItem('ghsa:sort:' + activeTypeId);
        const t = SEARCH_TYPE_MAP[activeTypeId];
        const valid = saved !== null && t && t.sort && t.sort.options && t.sort.options.some((o) => o.value === saved);
        if (valid) st.sort = saved;
        const groupsRaw = window.localStorage.getItem('ghsa:groups:' + activeTypeId);
        if (groupsRaw) {
          const map = JSON.parse(groupsRaw);
          if (map && typeof map === 'object' && !Array.isArray(map)) st._open = map;
        }
        const savedOrder = window.localStorage.getItem('ghsa:sortOrder:' + activeTypeId);
        if (savedOrder === 'asc' || savedOrder === 'desc') st.sortOrder = savedOrder;
      } catch (e) { /* ignore */ }
      states.set(activeTypeId, st);
    }
    return states.get(activeTypeId);
  }

  function getQuery() {
    const st = state();
    if (st.manual !== undefined && st.manual !== null) return String(st.manual);
    return buildQuery(typeDef(), st);
  }

  // ---------- launcher (draggable + hideable) ----------
  launcherEl = h('button', {
    class: 'ghsa-launcher', type: 'button',
    title: 'GitHub 搜索助手 (按 / 打开；可拖动，右键可隐藏)',
    'aria-label': 'GitHub 搜索助手',
  }, [svg('search')]);
  root.appendChild(launcherEl);
  setupLauncher();

  function setupLauncher() {
    setLauncherHidden(readLauncherHidden(), false);
    try {
      const raw = window.localStorage.getItem('ghsa:launcherPos');
      if (raw) {
        const p = JSON.parse(raw);
        if (p && isFinite(p.x) && isFinite(p.y)) placeLauncher(p.x, p.y);
      }
    } catch (e) { /* ignore */ }

    let longPressTimer = null;

    launcherEl.addEventListener('pointerdown', (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      const startX = e.clientX;
      const startY = e.clientY;
      const rect = launcherEl.getBoundingClientRect();
      const startLeft = rect.left;
      const startTop = rect.top;
      let moved = false;
      const pointerId = e.pointerId;

      if (e.pointerType === 'touch') {
        clearTimeout(longPressTimer);
        longPressTimer = setTimeout(() => {
          if (!moved) {
            showLauncherMenu(e.clientX, e.clientY);
            suppressLauncherClick = true;
            setTimeout(() => { suppressLauncherClick = false; }, 400);
          }
        }, 550);
      }

      const onMove = (ev) => {
        if (pointerId !== undefined && ev.pointerId !== undefined && ev.pointerId !== pointerId) return;
        const dx = ev.clientX - startX;
        const dy = ev.clientY - startY;
        if (!moved && Math.hypot(dx, dy) < 5) return;
        if (!moved) {
          moved = true;
          launcherEl.classList.add('ghsa-dragging');
          try { if (launcherEl.setPointerCapture) launcherEl.setPointerCapture(pointerId); } catch (err) { /* ignore */ }
        }
        if (ev.cancelable) ev.preventDefault();
        placeLauncher(startLeft + dx, startTop + dy);
      };
      const onUp = () => {
        document.removeEventListener('pointermove', onMove, true);
        document.removeEventListener('pointerup', onUp, true);
        document.removeEventListener('pointercancel', onUp, true);
        launcherEl.classList.remove('ghsa-dragging');
        clearTimeout(longPressTimer);
        if (moved) {
          saveLauncherPos();
          suppressLauncherClick = true;
          setTimeout(() => { suppressLauncherClick = false; }, 80);
        }
      };
      document.addEventListener('pointermove', onMove, true);
      document.addEventListener('pointerup', onUp, true);
      document.addEventListener('pointercancel', onUp, true);
    });

    launcherEl.addEventListener('click', (e) => {
      if (suppressLauncherClick) { e.preventDefault(); e.stopPropagation(); return; }
      if (launcherMenuEl) { hideLauncherMenu(); return; }
      open();
    });

    launcherEl.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      e.stopPropagation();
      showLauncherMenu(e.clientX, e.clientY);
    });

    launcherEl.addEventListener('keydown', (e) => {
      if (e.key === 'ContextMenu' || (e.shiftKey && e.key === 'F10')) {
        e.preventDefault();
        const r = launcherEl.getBoundingClientRect();
        showLauncherMenu(r.left, r.bottom + 4);
      }
    });

    window.addEventListener('resize', clampLauncher);
  }

  function readLauncherHidden() {
    try { return window.localStorage.getItem('ghsa:launcherHidden') === '1'; } catch (e) { return false; }
  }

  function setLauncherHidden(hidden, persist) {
    launcherUserHidden = !!hidden;
    if (launcherEl) {
      launcherEl.classList.toggle('ghsa-user-hidden', launcherUserHidden);
      launcherEl.setAttribute('aria-hidden', launcherUserHidden ? 'true' : 'false');
    }
    if (persist !== false) {
      try { window.localStorage.setItem('ghsa:launcherHidden', launcherUserHidden ? '1' : '0'); } catch (e) { /* ignore */ }
    }
    updateLauncherToggleUI();
  }

  function updateLauncherToggleUI() {
    if (!launcherToggleLink) return;
    launcherToggleLink.textContent = launcherUserHidden ? '显示图标' : '隐藏图标';
    launcherToggleLink.title = launcherUserHidden
      ? '显示右下角悬浮图标'
      : '隐藏右下角悬浮图标（仍可点击搜索框或按 / 打开）';
  }

  function placeLauncher(left, top) {
    if (!launcherEl) return { x: left, y: top };
    const pad = 8;
    const w = launcherEl.offsetWidth || 48;
    const h = launcherEl.offsetHeight || 48;
    const maxLeft = Math.max(pad, window.innerWidth - w - pad);
    const maxTop = Math.max(pad, window.innerHeight - h - pad);
    const x = Math.min(Math.max(pad, left), maxLeft);
    const y = Math.min(Math.max(pad, top), maxTop);
    launcherEl.style.left = x + 'px';
    launcherEl.style.top = y + 'px';
    launcherEl.style.right = 'auto';
    launcherEl.style.bottom = 'auto';
    return { x, y };
  }

  function clampLauncher() {
    if (!launcherEl || !launcherEl.style.left) return;
    placeLauncher(parseFloat(launcherEl.style.left) || 0, parseFloat(launcherEl.style.top) || 0);
  }

  function saveLauncherPos() {
    try {
      const x = parseFloat(launcherEl.style.left);
      const y = parseFloat(launcherEl.style.top);
      if (isFinite(x) && isFinite(y)) window.localStorage.setItem('ghsa:launcherPos', JSON.stringify({ x, y }));
    } catch (e) { /* ignore */ }
  }

  function showLauncherMenu(x, y) {
    hideLauncherMenu();
    const menu = h('div', { class: 'ghsa-menu', role: 'menu' });
    menu.appendChild(h('button', {
      class: 'ghsa-menu-item', type: 'button', role: 'menuitem',
      onclick: () => { setLauncherHidden(true); hideLauncherMenu(); },
    }, ['隐藏图标']));
    menu.appendChild(h('button', {
      class: 'ghsa-menu-item', type: 'button', role: 'menuitem',
      onclick: () => {
        try { window.localStorage.removeItem('ghsa:launcherPos'); } catch (e) { /* ignore */ }
        launcherEl.style.left = ''; launcherEl.style.top = '';
        launcherEl.style.right = ''; launcherEl.style.bottom = '';
        hideLauncherMenu();
      },
    }, ['重置位置']));
    root.appendChild(menu);
    launcherMenuEl = menu;
    const place = () => {
      if (!launcherMenuEl) return;
      const r = menu.getBoundingClientRect();
      menu.style.left = Math.max(8, Math.min(x, window.innerWidth - r.width - 8)) + 'px';
      menu.style.top = Math.max(8, Math.min(y, window.innerHeight - r.height - 8)) + 'px';
    };
    place();
    if (typeof requestAnimationFrame === 'function') requestAnimationFrame(place);
    setTimeout(() => {
      document.addEventListener('mousedown', onLauncherMenuDown, true);
      document.addEventListener('keydown', onLauncherMenuKey, true);
    }, 0);
  }

  function onLauncherMenuDown(e) {
    if (!launcherMenuEl) return;
    const path = (typeof e.composedPath === 'function') ? e.composedPath() : [];
    if (path.indexOf(launcherMenuEl) === -1) hideLauncherMenu();
  }

  function onLauncherMenuKey(e) {
    if (e.key === 'Escape') { e.preventDefault(); hideLauncherMenu(); }
  }

  function hideLauncherMenu() {
    if (launcherMenuEl && launcherMenuEl.parentNode) launcherMenuEl.parentNode.removeChild(launcherMenuEl);
    launcherMenuEl = null;
    document.removeEventListener('mousedown', onLauncherMenuDown, true);
    document.removeEventListener('keydown', onLauncherMenuKey, true);
  }

  // ---------- overlay skeleton ----------
  function buildSkeleton() {
    overlayEl = h('div', { class: 'ghsa-overlay', style: 'display:none' });
    overlayEl.addEventListener('mousedown', (e) => { if (e.target === overlayEl) close(); });

    const closeBtn = h('button', { class: 'ghsa-close', title: '关闭 (Esc)', 'aria-label': '关闭', onclick: () => close() }, [svg('close')]);
    const header = h('div', { class: 'ghsa-header' }, [
      h('div', { class: 'ghsa-logo', html: ICONS.github }),
      h('div', { class: 'ghsa-heading' }, [
        h('h2', { class: 'ghsa-title', text: 'GitHub 高级搜索' }),
        (subtitleEl = h('p', { class: 'ghsa-subtitle', text: DEFAULT_SUBTITLE })),
      ]),
      closeBtn,
    ]);

    bodyEl = h('div', { class: 'ghsa-body', role: 'tabpanel', id: 'ghsa-panel' });

    const copyBtn = h('button', { class: 'ghsa-toggle-raw', title: '复制查询语句', 'aria-label': '复制查询语句' }, ['复制']);
    copyBtn.addEventListener('click', () => copyQuery(copyBtn));
    const linkBtn = h('button', { class: 'ghsa-toggle-raw', title: '复制搜索结果链接', 'aria-label': '复制搜索结果链接' }, ['链接']);
    linkBtn.addEventListener('click', () => copyUrl(linkBtn));
    const summaryBtn = h('button', { class: 'ghsa-toggle-raw', title: '复制查询摘要（类型 / 关键词 / 查询 / 链接）', 'aria-label': '复制查询摘要' }, ['摘要']);
    summaryBtn.addEventListener('click', () => copySummary(summaryBtn));
    const preview = h('div', { class: 'ghsa-preview' }, [
      h('span', { class: 'ghsa-preview-label', text: '查询' }),
      (previewCodeEl = h('div', { class: 'ghsa-preview-code', 'aria-live': 'polite' })),
      (countEl = h('span', { class: 'ghsa-count', title: '已启用的条件数量（点击清空）', role: 'button', tabindex: '0' }, ['未设条件'])),
      (queryLenEl = h('span', { class: 'ghsa-query-len' })),
      h('button', { class: 'ghsa-toggle-raw', title: '直接编辑最终查询语句', onclick: () => toggleRaw() }, ['手改']),
      copyBtn,
      linkBtn,
      summaryBtn,
    ]);

    if (countEl) {
      countEl.addEventListener('click', () => resetCurrent());
      countEl.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); resetCurrent(); } });
    }

    rawWrapEl = h('div', { class: 'ghsa-raw-wrap' }, [
      (rawEl = h('textarea', { class: 'ghsa-raw', rows: '2', placeholder: '直接编辑最终 GitHub 查询语句…' })),
      (autocompleteEl = h('div', { class: 'ghsa-ac', style: 'display:none', role: 'listbox', 'aria-label': '补全建议' })),
      h('div', { class: 'ghsa-raw-caption', text: '语法高亮预览（只读）' }),
      (rawHighlightEl = h('pre', { class: 'ghsa-raw-highlight', 'aria-hidden': 'true' })),
    ]);
    rawEl.addEventListener('input', () => {
      const s = state();
      s.manual = rawEl.value;
      s.rawOpen = true; // editing implies the raw editor is active
      updatePreview();
      updateRawHighlight();
      updateAutocomplete();
    });
    rawEl.addEventListener('keydown', onRawKeydown);
    rawEl.addEventListener('blur', () => { setTimeout(hideAutocomplete, 120); });

    // A real hyperlink to the official GitHub search-syntax documentation.
    const docsLink = h('a', {
      class: 'ghsa-docs-link',
      href: SYNTAX_DOC_GENERAL,
      target: '_blank',
      rel: 'noopener noreferrer',
      text: '查看官方语法文档 ↗',
    });
    const ver = (typeof APP_VERSION !== 'undefined' && APP_VERSION) ? APP_VERSION : ((typeof CHANGELOG !== 'undefined' && CHANGELOG[0] && CHANGELOG[0].version) || '');
    const versionLink = h('a', { class: 'ghsa-version', href: '#', title: '查看更新日志', text: ver ? ('v' + ver) : '更新日志' });
    versionLink.addEventListener('click', (e) => {
      e.preventDefault();
      openChangelog((typeof CHANGELOG !== 'undefined' ? CHANGELOG : []), '更新日志');
    });
    const exportLink = h('a', { class: 'ghsa-version', href: '#', title: '导出历史与预设（JSON）', text: '导出配置' });
    exportLink.addEventListener('click', (e) => { e.preventDefault(); exportConfig(); });
    const importLink = h('a', { class: 'ghsa-version', href: '#', title: '导入配置（JSON）', text: '导入配置' });
    importLink.addEventListener('click', (e) => { e.preventDefault(); importConfigFile(); });
    launcherToggleLink = h('a', { class: 'ghsa-version', href: '#', text: '隐藏图标' });
    launcherToggleLink.addEventListener('click', (e) => {
      e.preventDefault();
      setLauncherHidden(!launcherUserHidden);
    });
    themeToggleLink = h('a', { class: 'ghsa-version', href: '#', text: '主题：自动' });
    themeToggleLink.addEventListener('click', (e) => { e.preventDefault(); cycleTheme(); });
    const tplLink = h('a', { class: 'ghsa-version', href: '#', title: '打开搜索模板库', text: '模板' });
    tplLink.addEventListener('click', (e) => { e.preventDefault(); openTemplates(); });
    const helpLink = h('a', { class: 'ghsa-version', href: '#', title: '查看快捷键', text: '快捷键' });
    helpLink.addEventListener('click', (e) => { e.preventDefault(); openHelp(); });
    const repoLink = h('a', { class: 'ghsa-version', href: PROJECT_URL, target: '_blank', rel: 'noopener noreferrer', title: 'GitHub 仓库', text: 'GitHub' });
    const gfLink = h('a', { class: 'ghsa-version', href: GREASYFORK_URL, target: '_blank', rel: 'noopener noreferrer', title: 'GreasyFork 安装 / 更新页', text: 'GreasyFork' });
    const hint = h('div', { class: 'ghsa-hint' }, [
      docsLink, h('span', { class: 'ghsa-sep', text: ' · ' }), repoLink,
      h('span', { class: 'ghsa-sep', text: ' · ' }), gfLink,
      h('span', { class: 'ghsa-sep', text: ' · ' }), versionLink,
      h('span', { class: 'ghsa-sep', text: ' · ' }), exportLink,
      h('span', { class: 'ghsa-sep', text: ' · ' }), importLink,
      h('span', { class: 'ghsa-sep', text: ' · ' }), launcherToggleLink,
      h('span', { class: 'ghsa-sep', text: ' · ' }), themeToggleLink,
      h('span', { class: 'ghsa-sep', text: ' · ' }), tplLink,
      h('span', { class: 'ghsa-sep', text: ' · ' }), helpLink,
    ]);
    applyTheme();
    updateLauncherToggleUI();

    const actions = h('div', { class: 'ghsa-actions' }, [
      hint,
      h('div', { class: 'ghsa-spacer' }),
      h('button', {
        class: 'ghsa-btn ghsa-btn-ghost', title: '把当前条件保存为预设',
        onclick: () => {
          if (!getQuery().trim()) { focusFirstKeyword(); return; }
          presetEditing = true;
          presetEditingId = null;
          presetEditingName = '';
          renderHistory();
        },
      }, ['存为预设']),
      h('button', { class: 'ghsa-btn ghsa-btn-ghost', onclick: () => resetCurrent() }, ['重置']),
      h('button', { class: 'ghsa-btn', onclick: () => close() }, ['取消']),
      (() => {
        const searchBtn = h('button', {
          class: 'ghsa-btn ghsa-btn-primary', title: '搜索（Ctrl/⌘+Enter 或中键在新标签打开）',
          onclick: (e) => doSearch(e && (e.ctrlKey || e.metaKey)),
        }, [svg('search'), '搜索']);
        searchBtn.addEventListener('auxclick', (e) => {
          if (e.button === 1) { e.preventDefault(); doSearch(true); }
        });
        const newTabBtn = h('button', {
          class: 'ghsa-btn ghsa-btn-ghost', title: '在新标签打开搜索结果（Ctrl/⌘+Enter 或 Shift+Enter）',
          onclick: () => doSearch(true),
        }, ['新标签']);
        return h('div', { class: 'ghsa-search-group', style: 'display:flex;gap:8px' }, [newTabBtn, searchBtn]);
      })(),
    ]);

    const footer = h('div', { class: 'ghsa-footer' }, [preview, rawWrapEl, actions]);

    scopeEl = h('div', { class: 'ghsa-scope', style: 'display:none', role: 'status' });
    historyEl = h('div', { class: 'ghsa-history', style: 'display:none' });
    conflictEl = h('div', { class: 'ghsa-conflict', style: 'display:none', role: 'status' });
    const fieldSearchInput = h('input', { class: 'ghsa-field-search', type: 'text', placeholder: '筛选规则（如 stars、日期、license）…', 'aria-label': '筛选规则字段' });
    const onlyActiveBtn = h('button', {
      class: 'ghsa-filter-toggle', type: 'button', text: '只看已选', title: '只显示已设置的条件',
      'aria-pressed': 'false',
    });
    onlyActiveBtn.addEventListener('click', () => {
      onlyActive = !onlyActive;
      onlyActiveBtn.classList.toggle('on', onlyActive);
      onlyActiveBtn.setAttribute('aria-pressed', onlyActive ? 'true' : 'false');
      renderBody();
    });
    const expandAllBtn = h('button', { class: 'ghsa-filter-toggle', type: 'button', text: '展开全部', title: '展开全部规则分组', onclick: () => setAllGroups(true) });
    const collapseAllBtn = h('button', { class: 'ghsa-filter-toggle', type: 'button', text: '收起全部', title: '收起全部规则分组', onclick: () => setAllGroups(false) });
    filterEl = h('div', { class: 'ghsa-field-filter', style: 'display:none' }, [
      svg('search'),
      fieldSearchInput,
      onlyActiveBtn,
      expandAllBtn,
      collapseAllBtn,
      h('button', {
        class: 'ghsa-field-clear', type: 'button', title: '清除筛选', text: '×',
        onclick: () => { fieldSearchInput.value = ''; fieldFilter = ''; renderBody(); fieldSearchInput.focus(); },
      }),
    ]);
    fieldSearchInput.addEventListener('input', () => {
      fieldFilter = fieldSearchInput.value.trim().toLowerCase();
      renderBody();
    });
    fieldSearchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && String(fieldSearchInput.value || '').trim()) {
        e.preventDefault();
        e.stopPropagation();
        fieldSearchInput.value = '';
        fieldFilter = '';
        renderBody();
      }
    });
    modalEl = h('div', { class: 'ghsa-modal', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'GitHub 高级搜索' }, [header, buildTabs(), historyEl, scopeEl, conflictEl, filterEl, bodyEl, footer]);

    // CRITICAL: keep keystrokes that happen inside the panel from leaking to
    // GitHub's global single-key shortcuts. Because our inputs live in a Shadow
    // DOM, GitHub sees the event target as the host <div> (event retargeting),
    // concludes the user is NOT typing, and fires shortcuts like "s" (focus
    // search) / "t" / "g", calling preventDefault() — which swallowed letters
    // typed into our fields. Stopping propagation in the bubble phase keeps
    // typing intact while our own document-capture handlers (Esc/Tab) still work.
    ['keydown', 'keypress', 'keyup'].forEach((type) => {
      modalEl.addEventListener(type, (e) => { e.stopPropagation(); }, false);
    });
    overlayEl.appendChild(modalEl);
    root.appendChild(overlayEl);
  }

  // ---------- tabs ----------
  function buildTabs() {
    const bar = h('div', { class: 'ghsa-tabs', role: 'tablist', 'aria-label': '搜索类型' });
    SEARCH_TYPES.forEach((t) => {
      const btn = h('button', { class: 'ghsa-tab', role: 'tab', id: 'ghsa-tab-' + t.id, 'data-type': t.id, 'aria-controls': 'ghsa-panel', 'aria-selected': 'false', tabindex: '-1', title: t.hint || t.label }, [svg(t.icon), t.label]);
      btn.addEventListener('click', () => setType(t.id));
      bar.appendChild(btn);
    });
    bar.addEventListener('keydown', (e) => {
      const keys = ['ArrowRight', 'ArrowLeft', 'Home', 'End'];
      if (keys.indexOf(e.key) === -1) return;
      const tabs = Array.prototype.slice.call(bar.querySelectorAll('.ghsa-tab'));
      let idx = tabs.indexOf(shadow.activeElement);
      if (idx < 0) idx = tabs.findIndex((b) => b.getAttribute('data-type') === activeTypeId);
      if (idx < 0) return;
      e.preventDefault();
      let next = idx;
      if (e.key === 'ArrowRight') next = (idx + 1) % tabs.length;
      else if (e.key === 'ArrowLeft') next = (idx - 1 + tabs.length) % tabs.length;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = tabs.length - 1;
      tabs[next].focus();
      setType(tabs[next].getAttribute('data-type'));
    });
    return bar;
  }

  function setType(id) {
    if (!SEARCH_TYPE_MAP[id]) return;
    const prevId = activeTypeId;
    activeTypeId = id;
    if (prevId !== id) {
      // Type-specific view state should not leak into another type's form.
      fieldFilter = '';
      onlyActive = false;
      if (filterEl) {
        const fi = filterEl.querySelector('.ghsa-field-search');
        if (fi) fi.value = '';
        const oa = filterEl.querySelector('.ghsa-filter-toggle');
        if (oa) { oa.classList.remove('on'); oa.setAttribute('aria-pressed', 'false'); }
      }
    }
    try { window.localStorage.setItem('ghsa:lastType', id); } catch (e) { /* ignore */ }
    overlayEl.querySelectorAll('.ghsa-tab').forEach((b) => {
      const on = b.getAttribute('data-type') === id;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
      b.tabIndex = on ? 0 : -1;
    });
    // Point the footer doc link at the matching official syntax reference.
    const docsLink = overlayEl.querySelector('.ghsa-docs-link');
    const td = SEARCH_TYPE_MAP[id];
    if (docsLink) {
      docsLink.href = id === 'code' ? SYNTAX_DOC_CODE : ((td && td.docs) || SYNTAX_DOC_GENERAL);
    }
    if (subtitleEl) subtitleEl.textContent = (td && td.hint) || DEFAULT_SUBTITLE;
    if (bodyEl) bodyEl.setAttribute('aria-labelledby', 'ghsa-tab-' + id);
    // Keep the raw editor's visibility in sync with this type's own state.
    if (rawWrapEl) rawWrapEl.classList.toggle('show', !!state().rawOpen);
    syncScopeBar();
    renderBody();
    if (bodyEl) bodyEl.scrollTop = 0;
    updatePreview();
  }

  // ---------- preview ----------
  function updateTabBadges() {
    if (!overlayEl) return;
    overlayEl.querySelectorAll('.ghsa-tab').forEach((btn) => {
      const id = btn.getAttribute('data-type');
      const st = states.get(id);
      const n = st ? countActive(st, SEARCH_TYPE_MAP[id]) : 0;
      let badge = btn.querySelector('.ghsa-tab-badge');
      if (n > 0) {
        if (!badge) { badge = h('span', { class: 'ghsa-tab-badge' }); btn.appendChild(badge); }
        badge.textContent = String(n);
      } else if (badge) {
        badge.remove();
      }
    });
  }

  function updatePreview() {
    if (!previewCodeEl) return;
    const st = state();
    // The 手改 box's visibility is authoritative from state: once opened it
    // stays open (until the user toggles it), so it can never be closed by an
    // incidental re-render / re-open while the user is editing.
    if (rawWrapEl) rawWrapEl.classList.toggle('show', !!st.rawOpen);
    const q = getQuery();
    if (queryLenEl) {
      const len = (q || '').length;
      queryLenEl.textContent = len ? (len + ' 字符') : '';
      queryLenEl.classList.toggle('warn', len > 256);
      queryLenEl.title = len > 256 ? '查询较长，GitHub 可能会截断' : '';
    }
    if (!q) {
      previewCodeEl.innerHTML = '<span class="ph">在下方选择规则或输入关键词，这里实时显示查询语句…</span>';
    } else {
      previewCodeEl.innerHTML = highlightQuery(q);
    }
    if (rawEl && shadow.activeElement !== rawEl) {
      rawEl.value = (st.manual == null) ? q : st.manual;
      updateRawHighlight();
    }
    if (countEl) {
      const n = countActive(st);
      countEl.textContent = n ? `${n} 项条件` : '未设条件';
      countEl.classList.toggle('empty', n === 0);
    }
    updateTabBadges();
    if (conflictEl) {
      const conflicts = (typeof findConflicts === 'function') ? findConflicts(typeDef(), st) : [];
      const queryText = getQuery();
      const warnings = []
        .concat((typeof findQueryWarnings === 'function') ? findQueryWarnings(queryText) : [])
        .concat((typeof findSyntaxWarnings === 'function') ? findSyntaxWarnings(queryText) : [])
        .concat((typeof findFieldWarnings === 'function') ? findFieldWarnings(typeDef(), st) : []);
      const all = conflicts.map((t) => ({ error: true, text: t }))
        .concat(warnings.map((t) => ({ error: false, text: t })));
      conflictEl.style.display = all.length ? 'block' : 'none';
      if (all.length) {
        conflictEl.innerHTML = '';
        all.forEach((w) => conflictEl.appendChild(h('div', {
          class: 'ghsa-conflict-item' + (w.error ? '' : ' info'),
          text: (w.error ? '⚠ ' : '💡 ') + w.text,
        })));
      }
    }
  }

  function countActive(st, td) {
    td = td || typeDef();
    let n = 0;
    ((st.keywords && st.keywords.rows) || []).forEach((r) => {
      if (String(r.value || '').trim()) n += 1;
    });
    (td.groups || []).forEach((g) => (g.items || []).forEach((it) => {
      if (isItemActive(st, it)) n += 1;
    }));
    if (st.extra && String(st.extra).trim()) n += 1;
    return n;
  }

  // ---------- current-page scope (this repo / org) ----------
  function applyScope(sc, td) {
    if (!sc || !sc.qualifier || !sc.value) return;
    let found = null;
    (td.groups || []).forEach((g) => (g.items || []).forEach((it) => {
      if (!found && it.qualifier === sc.qualifier && (it.kind === 'text' || it.kind === 'combo')) found = it;
    }));
    if (!found) return;
    const st = state();
    st.quals[found.key] = sc.value;
    st.scope = { qualifier: sc.qualifier, value: sc.value, itemKey: found.key };
  }

  function syncScopeBar() {
    if (!scopeEl) return;
    const st = state();
    const sc = st.scope;
    const active = !!(sc && st.quals[sc.itemKey] != null && String(st.quals[sc.itemKey]).trim() !== '');
    scopeEl.style.display = active ? 'flex' : 'none';
    if (!active) return;
    scopeEl.innerHTML = '';
    scopeEl.appendChild(h('span', { class: 'ghsa-scope-label', text: '当前范围' }));
    scopeEl.appendChild(h('code', { class: 'ghsa-scope-value', text: `${sc.qualifier}:${st.quals[sc.itemKey]}` }));
    scopeEl.appendChild(h('button', {
      class: 'ghsa-scope-clear', type: 'button', title: '移除当前范围',
      onclick: () => {
        const s2 = state();
        if (s2.scope) { delete s2.quals[s2.scope.itemKey]; s2.scope = null; }
        syncScopeBar();
        renderBody();
        updatePreview();
      },
    }, ['移除']));
  }

  function updateRawHighlight() {
    if (!rawHighlightEl || !rawEl) return;
    rawHighlightEl.innerHTML = (typeof highlightQuery === 'function') ? highlightQuery(rawEl.value) : '';
  }

  function qualifierNames() {
    if (!_qualifierNames && typeof collectQualifiers === 'function') {
      _qualifierNames = collectQualifiers(SEARCH_TYPES);
    }
    return _qualifierNames || [];
  }

  function acContext() {
    return {
      qualifiers: qualifierNames(),
      languages: (typeof LANGUAGES !== 'undefined') ? LANGUAGES : [],
      licenses: (typeof LICENSE_KEYWORDS !== 'undefined') ? LICENSE_KEYWORDS : [],
    };
  }

  function hideAutocomplete() {
    if (autocompleteEl) autocompleteEl.style.display = 'none';
    acItems = [];
    acActive = 0;
  }

  function updateAutocomplete() {
    if (!autocompleteEl || !rawEl) return;
    if (!state().rawOpen) return hideAutocomplete();
    const tok = (typeof getTokenAt === 'function') ? getTokenAt(rawEl.value, rawEl.selectionStart) : null;
    if (!tok || !tok.token) return hideAutocomplete();
    const items = (typeof getSuggestions === 'function') ? getSuggestions(tok.token, acContext()) : [];
    if (!items.length) return hideAutocomplete();
    acItems = items;
    acActive = 0;
    acToken = tok;
    autocompleteEl.innerHTML = '';
    items.forEach((item, i) => {
      const btn = h('button', {
        class: 'ghsa-ac-item' + (i === acActive ? ' active' : ''),
        type: 'button', role: 'option', text: item,
      });
      btn.addEventListener('mousedown', (e) => e.preventDefault());
      btn.addEventListener('click', (e) => { e.preventDefault(); applySuggestion(item); });
      autocompleteEl.appendChild(btn);
    });
    autocompleteEl.style.display = 'block';
  }

  function paintAutocomplete() {
    if (!autocompleteEl) return;
    Array.prototype.forEach.call(autocompleteEl.children, (el, i) => {
      el.classList.toggle('active', i === acActive);
    });
  }

  function applySuggestion(item) {
    if (!rawEl || !acToken) return;
    const val = rawEl.value;
    rawEl.value = val.slice(0, acToken.start) + item + val.slice(acToken.end);
    const caret = acToken.start + item.length;
    try { rawEl.setSelectionRange(caret, caret); } catch (e) { /* ignore */ }
    hideAutocomplete();
    const st = state();
    st.manual = rawEl.value;
    st.rawOpen = true;
    updatePreview();
    updateRawHighlight();
  }

  function onRawKeydown(e) {
    if (!autocompleteEl || autocompleteEl.style.display === 'none') return;
    if (e.key === 'ArrowDown') { e.preventDefault(); acActive = (acActive + 1) % acItems.length; paintAutocomplete(); return; }
    if (e.key === 'ArrowUp') { e.preventDefault(); acActive = (acActive - 1 + acItems.length) % acItems.length; paintAutocomplete(); return; }
    if (e.key === 'Tab' || e.key === 'Enter') {
      if (acItems.length) { e.preventDefault(); applySuggestion(acItems[acActive]); }
      return;
    }
    if (e.key === 'Escape') { e.preventDefault(); hideAutocomplete(); }
  }

  function toggleRaw() {
    const st = state();
    const show = !st.rawOpen;
    st.rawOpen = show;
    rawWrapEl.classList.toggle('show', show);
    if (show) {
      if (st.manual == null) rawEl.value = buildQuery(typeDef(), st);
      updateRawHighlight();
      rawEl.focus();
    } else {
      hideAutocomplete();
      try { rawEl.blur(); } catch (e) {}
    }
  }

  function copyText(text, btn) {
    const done = () => {
      if (!btn) return;
      const old = btn.innerHTML;
      btn.innerHTML = '';
      btn.appendChild(svg('check'));
      setTimeout(() => { btn.innerHTML = old; }, 1200);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, done);
    } else {
      const ta = document.createElement('textarea');
      ta.value = text; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); } catch (e) {}
      ta.remove(); done();
    }
  }
  function copyQuery(btn) { copyText(getQuery(), btn); }
  function copyUrl(btn) { copyText(buildSearchUrl(typeDef(), getQuery(), state().sort, state().sortOrder), btn); }
  function copySummary(btn) {
    const st = state();
    const t = typeDef();
    const kws = ((st.keywords && st.keywords.rows) || []).map((r) => String(r.value || '').trim()).filter(Boolean);
    const q = getQuery().trim();
    const lines = [
      '类型：' + (t.label || activeTypeId),
      '关键词：' + (kws.length ? kws.join(' ') : '（无）'),
      '查询：' + (q || '（空）'),
      '链接：' + buildSearchUrl(t, q, st.sort, st.sortOrder),
    ];
    copyText(lines.join('\n'), btn);
  }

  // ---------- body ----------
  function inferTypeFromQuery(q) {
    if (/(^|\s)is:(pr|pullrequest)\b/i.test(q)) return 'pullrequests';
    if (/(^|\s)is:issue\b/i.test(q)) return 'issues';
    if (/(^|\s)is:discussion\b/i.test(q)) return 'discussions';
    return null;
  }

  function itemMatches(it, q, group) {
    if (!q) return true;
    let hay = (it.label || '') + ' ' + (it.qualifier || '') + ' ' + (it.placeholder || '');
    if (group) hay += ' ' + (group.title || '') + ' ' + (group.desc || '');
    return hay.toLowerCase().indexOf(q) !== -1;
  }

  function renderBody() {
    if (!bodyEl) return;
    const prevScroll = bodyEl.scrollTop;
    try { renderBodyInner(); }
    finally { try { bodyEl.scrollTop = prevScroll; } catch (e) { /* ignore */ } }
  }

  function renderBodyInner() {
    if (!bodyEl) return;
    bodyEl.innerHTML = '';
    const t = typeDef();
    if (!t) return;
    const hasGroups = !!(t.groups && t.groups.length);
    if (filterEl) filterEl.style.display = hasGroups ? 'flex' : 'none';

    if (!fieldFilter) {
      bodyEl.appendChild(renderKeywords(state(), t));
      if (t.sort && t.sort.options && t.sort.options.length) {
        bodyEl.appendChild(renderSort(state(), t));
      }
    }

    if (!hasGroups) {
      bodyEl.appendChild(h('div', { class: 'ghsa-empty' }, [
        h('div', {}, [h('b', { text: t.label })]),
        h('div', { style: 'margin-top:6px', text: '此搜索类型主要使用关键词 + 限定符，直接输入关键词即可搜索。' }),
      ]));
      return;
    }

    let groups = fieldFilter
      ? t.groups
        .map((g) => Object.assign({}, g, { items: (g.items || []).filter((it) => itemMatches(it, fieldFilter, g)) }))
        .filter((g) => g.items.length)
      : t.groups;
    if (onlyActive) {
      const st = state();
      groups = groups
        .map((g) => Object.assign({}, g, { items: (g.items || []).filter((it) => isFieldActive(st, it)) }))
        .filter((g) => g.items.length);
    }

    if (!groups.length) {
      bodyEl.appendChild(h('div', { class: 'ghsa-empty' }, [
        h('div', {}, [h('b', { text: onlyActive && !fieldFilter ? '还没有已选条件' : '没有匹配的规则' })]),
        h('div', { style: 'margin-top:6px', text: onlyActive && !fieldFilter ? '先设置一些条件，或点「只看已选」退出该视图。' : '换个关键词试试，或点右侧 × 清除筛选。' }),
      ]));
      return;
    }
    groups.forEach((g) => bodyEl.appendChild(renderGroup(g, state())));
  }

  function renderSort(st, t) {
    const sel = h('select', { class: 'ghsa-select' });
    t.sort.options.forEach((o) => {
      const opt = h('option', { value: o.value, text: o.label });
      if (st.sort === o.value) opt.selected = true;
      sel.appendChild(opt);
    });
    sel.addEventListener('change', () => {
      st.sort = sel.value;
      markManualOff(st);
      try { window.localStorage.setItem('ghsa:sort:' + activeTypeId, st.sort); } catch (e) { /* ignore */ }
      renderBody();
      updatePreview();
    });
    const row = h('div', { class: 'ghsa-sort-row' }, [h('label', { text: '排序' }), sel]);
    const current = t.sort.options.find((o) => o.value === st.sort);
    if (current && current.order) {
      const orderBtn = h('button', {
        class: 'ghsa-sort-order', type: 'button', title: '切换升序 / 降序',
      }, [st.sortOrder === 'asc' ? '↑ 升序' : '↓ 降序']);
      orderBtn.addEventListener('click', () => {
        st.sortOrder = st.sortOrder === 'asc' ? 'desc' : 'asc';
        try { window.localStorage.setItem('ghsa:sortOrder:' + activeTypeId, st.sortOrder); } catch (e) { /* ignore */ }
        renderBody();
        updatePreview();
      });
      row.appendChild(orderBtn);
    }
    return row;
  }

  function renderKeywords(st, t) {
    const list = h('div', { class: 'ghsa-kw-list' });
    if (!st.keywords || !Array.isArray(st.keywords.rows) || !st.keywords.rows.length) {
      st.keywords = { rows: [{ connector: '', value: '', mode: 'normal' }] };
    }
    st.keywords.rows.forEach((row, i) => list.appendChild(renderKeywordRow(st, t, row, i)));
    const addBtn = h('button', { class: 'ghsa-btn ghsa-btn-ghost', style: 'padding:5px 10px;font-size:12px', onclick: () => {
      if (st.keywords.rows.length >= 8) return;
      st.keywords.rows.push({ connector: 'AND', value: '', mode: 'normal' });
      renderBody(); updatePreview();
      const inputs = bodyEl.querySelectorAll('.ghsa-kw-input');
      const last = inputs[inputs.length - 1];
      if (last) last.focus();
    } }, [svg('plus'), '添加关键词']);
    const actions = h('div', { class: 'ghsa-kw-actions' }, [addBtn]);
    const top = h('div', { class: 'ghsa-keywords-top' }, [h('span', { class: 'ghsa-label-sm', text: '关键词 / 搜索内容' })]);
    return h('div', { class: 'ghsa-keywords' }, [top, list, actions]);
  }

  function renderKeywordRow(st, t, row, i) {
    const rowEl = h('div', { class: 'ghsa-kw-row' });
    if (i === 0) {
      rowEl.appendChild(h('span', { class: 'ghsa-connector', style: 'visibility:hidden', text: 'AND' }));
    } else {
      const conn = h('select', { class: 'ghsa-connector' });
      ['AND', 'OR', 'NOT'].forEach((v) => {
        const o = h('option', { value: v, text: v });
        if ((row.connector || 'AND') === v) o.selected = true;
        conn.appendChild(o);
      });
      conn.addEventListener('change', () => { row.connector = conn.value; markManualOff(st); updatePreview(); });
      rowEl.appendChild(conn);
    }
    const input = h('input', { class: 'ghsa-input ghsa-kw-input', type: 'text', placeholder: i === 0 ? (t.keywordLabel || '输入关键词…') : '追加关键词…', enterkeyhint: 'search', autocapitalize: 'off', autocomplete: 'off', spellcheck: 'false' });
    input.value = row.value || '';
    input.addEventListener('input', () => { row.value = input.value; markManualOff(st); updatePreview(); });
    // Keep the visual builder in sync once the user leaves a hand-edited regex.
    input.addEventListener('blur', () => {
      if (row.mode !== 'regex' || !row.builderOpen || !row._rbApi) return;
      const parsed = parseRegexToSteps(row.value || '');
      if (parsed) { row.steps = parsed.length ? parsed : [{ type: 'text', value: '', quant: '1' }]; row.stepsError = ''; }
      else { row.steps = []; row.stepsError = '无法解析当前正则（可能包含环视/反向引用）。'; }
      row._rbApi.rerender();
    });
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); doSearch(e.ctrlKey || e.metaKey || e.shiftKey); } });
    input.addEventListener('paste', (e) => {
      try {
        const cd = e.clipboardData || (window.clipboardData || null);
        const text = cd ? cd.getData('text') : '';
        const parsed = (typeof parseSearchUrl === 'function') ? parseSearchUrl(text) : null;
        if (parsed) {
          const typeId = TYPE_PARAM_MAP[parsed.typeParam] || 'repositories';
          e.preventDefault();
          activeTypeId = typeId;
          const ns = restoreState(typeDef(), parsed.query || '');
          states.set(activeTypeId, ns);
          if (parsed.sort) ns.sort = parsed.sort;
          setType(activeTypeId);
          updatePreview();
          flashNote('已从链接解析搜索条件');
          return;
        }
        // Pasted a bare query string such as "is:issue is:open label:bug".
        const qualifierTokens = text.match(/(^|\s)-?[A-Za-z][A-Za-z-]*:\S+/g) || [];
        if (qualifierTokens.length >= 2) {
          e.preventDefault();
          const inferred = inferTypeFromQuery(text);
          if (inferred) activeTypeId = inferred;
          const ns = restoreState(typeDef(), text);
          states.set(activeTypeId, ns);
          setType(activeTypeId);
          updatePreview();
          flashNote('已解析粘贴的查询语句');
        }
      } catch (err) { /* ignore */ }
    });
    rowEl.appendChild(input);

    const mode = h('select', { class: 'ghsa-select', style: 'width:78px;flex:0 0 auto' });
    [['normal', '普通'], ['exact', '精确'], ['regex', '正则']].forEach(([v, l]) => {
      const o = h('option', { value: v, text: l });
      if ((row.mode || 'normal') === v) o.selected = true;
      mode.appendChild(o);
    });
    mode.addEventListener('change', () => {
      row.mode = mode.value;
      if (row.mode === 'regex') { row.builderOpen = true; ensureBuilderSteps(row); }
      else { row.builderOpen = false; }
      markManualOff(st);
      renderBody();
      updatePreview();
    });
    rowEl.appendChild(mode);

    if ((row.mode || 'normal') === 'regex') {
      rowEl.appendChild(h('button', {
        class: 'ghsa-rb-toggle' + (row.builderOpen ? ' on' : ''), type: 'button',
        title: '可视化正则编辑器（用鼠标拼出正则）',
        onclick: () => {
          row.builderOpen = !row.builderOpen;
          if (row.builderOpen) ensureBuilderSteps(row);
          renderBody(); updatePreview();
        },
      }, [svg('sliders'), '可视化']));
    }

    if (st.keywords.rows.length > 1) {
      rowEl.appendChild(h('button', { class: 'ghsa-kw-remove', title: '移除', onclick: () => {
        st.keywords.rows.splice(i, 1); renderBody(); updatePreview();
      } }, [svg('x')]));
    } else {
      rowEl.appendChild(h('span', { style: 'width:28px;flex:0 0 auto' }));
    }

    const block = h('div', { class: 'ghsa-kw-block' }, [rowEl]);
    if ((row.mode || 'normal') === 'regex' && row.builderOpen) {
      block.appendChild(buildRegexBuilder(st, row));
    }
    return block;
  }

  function ensureBuilderSteps(row) {
    if (Array.isArray(row.steps)) return;
    const parsed = parseRegexToSteps(row.value || '');
    if (parsed) {
      row.steps = parsed.length ? parsed : [{ type: 'text', value: '', quant: '1' }];
      row.stepsError = '';
    } else {
      row.steps = [];
      row.stepsError = '当前正则包含可视化编辑器暂不支持的语法（如环视、反向引用）。你可以直接在上方输入框手动修改。';
    }
  }

  // ---------- visual regex builder ----------
  function buildRegexBuilder(st, row) {
    const panel = h('div', { class: 'ghsa-rb' });

    const preset = h('select', { class: 'ghsa-select ghsa-rb-preset' });
    preset.appendChild(h('option', { value: '', text: '常用正则…' }));
    REGEX_PRESETS.forEach((p) => preset.appendChild(h('option', { value: p.value, text: p.label })));
    preset.addEventListener('change', () => {
      if (!preset.value) return;
      row.value = preset.value;
      row.steps = parseRegexToSteps(preset.value) || [];
      row.stepsError = '';
      syncInput(); rerender(); commit();
      preset.value = '';
    });

    const syncBtn = h('button', {
      class: 'ghsa-rb-mini', type: 'button', title: '把上方输入框里的正则同步成可视化片段',
      onclick: () => {
        const parsed = parseRegexToSteps(row.value || '');
        if (parsed) {
          row.steps = parsed.length ? parsed : [{ type: 'text', value: '', quant: '1' }];
          row.stepsError = '';
        } else {
          row.steps = [];
          row.stepsError = '无法解析当前正则（可能包含环视/反向引用）。';
        }
        rerender(); commit();
      },
    }, ['同步手写']);

    panel.appendChild(h('div', { class: 'ghsa-rb-head' }, [
      h('span', { class: 'ghsa-rb-title', text: '可视化正则' }),
      h('span', { class: 'ghsa-rb-hint', text: '按顺序拼接片段，自动生成上方正则；不熟悉正则也能用' }),
      preset,
      syncBtn,
    ]));

    const stepsEl = h('div', { class: 'ghsa-rb-steps' });
    panel.appendChild(stepsEl);

    panel.appendChild(h('button', {
      class: 'ghsa-rb-add', type: 'button',
      onclick: () => { row.steps.push({ type: 'any', quant: '1' }); rerender(); commit(); },
    }, [svg('plus'), '添加片段']));

    const descEl = h('div', { class: 'ghsa-rb-desc' });
    const errEl = h('div', { class: 'ghsa-rb-err' });
    panel.appendChild(descEl);
    panel.appendChild(errEl);

    const ta = h('textarea', { class: 'ghsa-rb-test', rows: '2', placeholder: '粘贴一段示例文本，实时查看匹配结果…' });
    ta.value = row.testText || '';
    const out = h('div', { class: 'ghsa-rb-out' });
    panel.appendChild(h('div', { class: 'ghsa-rb-testwrap' }, [
      h('div', { class: 'ghsa-rb-testlabel', text: '测试文本' }), ta, out,
    ]));
    ta.addEventListener('input', () => { row.testText = ta.value; updateTest(); });

    function syncInput() {
      const block = panel.closest('.ghsa-kw-block');
      const inp = block && block.querySelector('.ghsa-kw-input');
      if (inp) inp.value = row.value || '';
    }
    function commit() {
      row.value = buildRegexFromSteps(row.steps || []);
      syncInput();
      markManualOff(st);
      updatePreview();
      updateTest();
    }
    function updateTest() {
      const pattern = buildRegexFromSteps(row.steps || []);
      if (!pattern) { out.innerHTML = '<span class="ph">添加片段后，在这里测试匹配…</span>'; return; }
      if (!ta.value) { out.innerHTML = '<span class="ph">粘贴示例文本，查看高亮匹配…</span>'; return; }
      const res = testRegex(pattern, ta.value);
      if (!res.ok) { out.innerHTML = '<span class="ghsa-rb-err">正则无效：' + safeText(res.error) + '</span>'; return; }
      out.innerHTML = '<div class="ghsa-rb-count">' + res.count + ' 处匹配</div><pre>' + res.html + '</pre>';
    }
    function rerender() {
      stepsEl.innerHTML = '';
      (row.steps || []).forEach((step, idx) => stepsEl.appendChild(renderRegexStep(row, step, idx, { rerender, commit })));
      descEl.textContent = '说明：' + describeSteps(row.steps || []);
      errEl.textContent = row.stepsError || '';
      updateTest();
    }

    row._rbApi = { rerender, commit };
    rerender();
    return panel;
  }

  function renderRegexStep(row, step, idx, api) {
    const type = step.type || 'text';
    const line = h('div', { class: 'ghsa-rb-step' });
    line.appendChild(h('span', { class: 'ghsa-rb-idx', text: String(idx + 1) }));

    const typeSel = h('select', { class: 'ghsa-select ghsa-rb-type' });
    REGEX_TYPES.forEach((t) => {
      const o = h('option', { value: t.value, text: t.label });
      if (type === t.value) o.selected = true;
      typeSel.appendChild(o);
    });
    typeSel.addEventListener('change', () => {
      step.type = typeSel.value;
      if (['text', 'class', 'group'].includes(step.type) && step.value == null) step.value = '';
      if (['start', 'end', 'boundary'].includes(step.type)) step.quant = '1';
      api.rerender(); api.commit();
    });
    line.appendChild(typeSel);

    if (['text', 'class', 'group'].includes(type)) {
      const val = h('input', {
        class: 'ghsa-input ghsa-rb-val', type: 'text',
        placeholder: type === 'class' ? '如 a-z0-9_' : type === 'group' ? '用 | 分隔，如 cat|dog' : '要匹配的文字（自动转义）',
      });
      val.value = step.value == null ? '' : step.value;
      val.addEventListener('input', () => { step.value = val.value; api.commit(); });
      line.appendChild(val);
    }

    const isAnchor = ['start', 'end', 'boundary'].includes(type);
    const quant = h('select', { class: 'ghsa-select ghsa-rb-quant' });
    REGEX_QUANTS.forEach((q) => {
      const o = h('option', { value: q.value, text: q.label });
      if ((step.quant || '1') === q.value) o.selected = true;
      quant.appendChild(o);
    });
    if (isAnchor) quant.disabled = true;
    quant.addEventListener('change', () => {
      step.quant = quant.value;
      if (step.quant === 'n' && (step.n == null || step.n === '')) step.n = 1;
      if (step.quant === 'range') {
        if (step.n == null || step.n === '') step.n = 1;
        if (step.m == null || step.m === '') step.m = 3;
      }
      api.rerender(); api.commit();
    });
    line.appendChild(quant);

    if (step.quant === 'n') {
      const n = h('input', { class: 'ghsa-num', type: 'number', min: '1', value: step.n || 1 });
      n.addEventListener('input', () => { step.n = n.value; api.commit(); });
      line.appendChild(n);
    } else if (step.quant === 'range') {
      const n = h('input', { class: 'ghsa-num', type: 'number', min: '0', placeholder: 'N', value: step.n == null ? '' : step.n });
      const m = h('input', { class: 'ghsa-num', type: 'number', min: '0', placeholder: 'M', value: step.m == null ? '' : step.m });
      n.addEventListener('input', () => { step.n = n.value; api.commit(); });
      m.addEventListener('input', () => { step.m = m.value; api.commit(); });
      line.appendChild(n);
      line.appendChild(h('span', { class: 'ghsa-rb-dash', text: '至' }));
      line.appendChild(m);
    }

    line.appendChild(h('button', {
      class: 'ghsa-rb-del', type: 'button', title: '删除此片段',
      onclick: () => { row.steps.splice(idx, 1); api.rerender(); api.commit(); },
    }, [svg('x')]));
    return line;
  }

  function saveGroups(st) {
    try { window.localStorage.setItem('ghsa:groups:' + activeTypeId, JSON.stringify(st._open || {})); } catch (e) { /* ignore */ }
  }

  function setAllGroups(open) {
    const t = typeDef();
    if (!t || !t.groups) return;
    const st = state();
    if (!st._open) st._open = {};
    t.groups.forEach((g) => { st._open[g.id] = open; });
    saveGroups(st);
    renderBody();
  }

  function clearGroup(st, items) {
    rememberUndo();
    (items || []).forEach((it) => {
      delete st.quals[it.key];
      if (st.negated) delete st.negated[it.key];
      if (st._negValues) delete st._negValues[it.key];
    });
    renderBody();
    updatePreview();
    flashNote('已清空该分组', false, { label: '撤销', fn: undoLast });
  }

  function renderGroup(group, st) {
    if (!st._open) st._open = {};
    // default open if configured, or if it already contains an active value
    const defaultOpen = !!group.open || (group.items || []).some((it) => isItemActive(st, it));
    const open = fieldFilter ? true : ((group.id in st._open) ? !!st._open[group.id] : defaultOpen);
    const wrap = h('div', { class: 'ghsa-group' + (open ? ' open' : '') });
    const chev = h('span', { class: 'ghsa-chevron', html: ICONS.chevron });
    const title = h('div', { class: 'ghsa-group-title' }, [
      document.createTextNode(group.title),
      group.desc ? h('span', { class: 'ghsa-group-desc', text: group.desc }) : null,
    ]);
    const groupActive = (group.items || []).filter((it) => isFieldActive(st, it)).length;
    const headChildren = [chev, title];
    if (groupActive) headChildren.push(h('span', { class: 'ghsa-group-count', title: '本组已选条件数', text: String(groupActive) }));
    if (groupActive) {
      headChildren.push(h('button', {
        class: 'ghsa-group-clear', type: 'button', title: '清空本组条件',
        onclick: (e) => { e.stopPropagation(); clearGroup(st, group.items); },
      }, ['清空']));
    }
    const head = h('div', { class: 'ghsa-group-head', role: 'button', tabindex: '0', 'aria-expanded': open ? 'true' : 'false' }, headChildren);
    const toggle = () => {
      const now = wrap.classList.toggle('open');
      head.setAttribute('aria-expanded', now ? 'true' : 'false');
      st._open[group.id] = now;
      saveGroups(st);
    };
    head.addEventListener('click', toggle);
    head.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
    const body = h('div', { class: 'ghsa-group-body' });
    (group.items || []).forEach((it) => body.appendChild(renderField(it, st)));
    wrap.appendChild(head);
    wrap.appendChild(body);
    return wrap;
  }

  function isItemActive(st, it) {
    const v = st.quals[it.key];
    if (it.kind === 'toggle') return !!v;
    if (it.kind === 'number' || it.kind === 'date') return !!(v && (v.v1 || v.v2));
    if (Array.isArray(v)) return v.length > 0;
    return v !== undefined && v !== null && String(v).trim() !== '';
  }

  function isFieldActive(st, it) {
    return isItemActive(st, it)
      || !!(st.negated && st.negated[it.key])
      || !!(st._negValues && st._negValues[it.key] && st._negValues[it.key].length);
  }

  function markManualOff(st) { if ('manual' in st) st.manual = null; }

  function renderField(it, st) {
    const field = h('div', { class: 'ghsa-field' });
    const labelEl = h('div', { class: 'ghsa-field-label' }, [document.createTextNode(it.label)]);
    if (it.help) labelEl.appendChild(h('span', { class: 'ghsa-field-help', text: it.help }));
    field.appendChild(labelEl);

    const control = h('div', { class: 'ghsa-field-control' });
    const onChange = () => { markManualOff(st); syncScopeBar(); updatePreview(); };

    switch (it.kind) {
      case 'text':
      case 'combo': {
        const inp = h('input', { class: 'ghsa-input', type: 'text', placeholder: it.placeholder || '' });
        inp.style.flex = '1 1 220px';
        inp.value = st.quals[it.key] != null ? st.quals[it.key] : '';
        if (it.kind === 'combo' && it.options) {
          const listId = 'ghsa-dl-' + activeTypeId + '-' + it.key;
          inp.setAttribute('list', listId);
          const dl = h('datalist', { id: listId });
          it.options.forEach((o) => dl.appendChild(h('option', { value: o.value })));
          control.appendChild(dl);
        }
        inp.addEventListener('input', () => { st.quals[it.key] = inp.value; onChange(); });
        control.appendChild(inp);
        break;
      }
      case 'select': {
        const sel = h('select', { class: 'ghsa-select' });
        sel.style.minWidth = '150px';
        sel.appendChild(h('option', { value: '', text: '不限' }));
        (it.options || []).forEach((o) => {
          const opt = h('option', { value: o.value, text: o.label });
          if (st.quals[it.key] === o.value) opt.selected = true;
          sel.appendChild(opt);
        });
        sel.addEventListener('change', () => { st.quals[it.key] = sel.value; onChange(); });
        control.appendChild(sel);
        break;
      }
      case 'multiCsv': {
        const chips = h('div', { class: 'ghsa-chips', role: 'group' });
        (it.options || []).forEach((o) => {
          let arr = Array.isArray(st.quals[it.key]) ? st.quals[it.key].slice() : [];
          const chip = h('button', { type: 'button', class: 'ghsa-chip' + (arr.includes(o.value) ? ' active' : ''), 'aria-pressed': arr.includes(o.value) ? 'true' : 'false', text: o.label });
          chip.addEventListener('click', () => {
            arr = Array.isArray(st.quals[it.key]) ? st.quals[it.key].slice() : [];
            const idx = arr.indexOf(o.value);
            if (idx >= 0) arr.splice(idx, 1); else arr.push(o.value);
            st.quals[it.key] = arr;
            chip.classList.toggle('active', arr.includes(o.value));
            chip.setAttribute('aria-pressed', arr.includes(o.value) ? 'true' : 'false');
            onChange();
          });
          chips.appendChild(chip);
        });
        control.appendChild(chips);
        break;
      }
      case 'multiOr': {
        if (!Array.isArray(st.quals[it.key])) {
          const v = st.quals[it.key];
          st.quals[it.key] = (v !== undefined && v !== null && String(v).trim() !== '') ? [String(v)] : [];
        }
        control.appendChild(buildTagInput(it, st, onChange));
        break;
      }
      case 'multiRepeat': {
        control.appendChild(buildTagInput(it, st, onChange));
        break;
      }
      case 'number':
      case 'date': {
        control.appendChild(buildOpInput(it, st, onChange));
        break;
      }
      case 'toggle': {
        const sw = h('div', { class: 'ghsa-switch' + (st.quals[it.key] ? ' on' : ''), role: 'switch', tabindex: '0', 'aria-checked': st.quals[it.key] ? 'true' : 'false' }, [
          h('div', { class: 'track' }), h('span', { text: st.quals[it.key] ? '已启用' : '未启用' }),
        ]);
        const flip = () => {
          st.quals[it.key] = !st.quals[it.key];
          sw.classList.toggle('on', !!st.quals[it.key]);
          sw.setAttribute('aria-checked', st.quals[it.key] ? 'true' : 'false');
          sw.querySelector('span').textContent = st.quals[it.key] ? '已启用' : '未启用';
          onChange();
        };
        sw.addEventListener('click', flip);
        sw.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); } });
        control.appendChild(sw);
        break;
      }
      default:
        control.appendChild(document.createTextNode('未知字段类型: ' + it.kind));
    }

    if (it.allowNegate) {
      const neg = h('button', { type: 'button', class: 'ghsa-negate' + (st.negated[it.key] ? ' on' : ''), 'aria-pressed': st.negated[it.key] ? 'true' : 'false' }, [
        h('span', { class: 'dot' }), h('span', { text: '排除' }),
      ]);
      neg.addEventListener('click', (e) => {
        e.preventDefault();
        st.negated[it.key] = !st.negated[it.key];
        neg.classList.toggle('on', !!st.negated[it.key]);
        neg.setAttribute('aria-pressed', st.negated[it.key] ? 'true' : 'false');
        onChange();
      });
      control.appendChild(neg);
    }

    field.appendChild(control);
    return field;
  }

  function buildTagInput(it, st, onChange) {
    if (!Array.isArray(st.quals[it.key])) st.quals[it.key] = [];
    const box = h('div', { class: 'ghsa-taginput' });
    const input = h('input', { type: 'text', placeholder: it.placeholder || '输入后回车' });
    if (it.options && it.options.length) {
      const listId = 'ghsa-dl-' + activeTypeId + '-' + it.key;
      input.setAttribute('list', listId);
      const dl = h('datalist', { id: listId });
      it.options.forEach((o) => dl.appendChild(h('option', { value: o.value })));
      box.appendChild(dl);
    }
    function rerender() {
      box.querySelectorAll('.ghsa-tag').forEach((n) => n.remove());
      st.quals[it.key].forEach((v, idx) => {
        const tag = h('span', { class: 'ghsa-tag' }, [
          document.createTextNode(v),
          h('button', { type: 'button', title: '移除', onclick: (e) => {
            e.stopPropagation(); st.quals[it.key].splice(idx, 1); rerender(); onChange();
          } }, ['×']),
        ]);
        box.insertBefore(tag, input);
      });
    }
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ',' || e.key === '，') {
        e.preventDefault();
        const v = input.value.trim().replace(/,$/, '');
        if (v && !st.quals[it.key].includes(v)) { st.quals[it.key].push(v); input.value = ''; rerender(); onChange(); }
      } else if (e.key === 'Backspace' && !input.value && st.quals[it.key].length) {
        st.quals[it.key].pop(); rerender(); onChange();
      }
    });
    box.appendChild(input);
    rerender();
    return box;
  }

  function buildOpInput(it, st, onChange) {
    const isDate = it.kind === 'date';
    let cur = st.quals[it.key];
    if (!cur || typeof cur !== 'object') cur = { op: it.opDefault || (isDate ? '>=' : '>'), v1: '', v2: '' };
    if (!cur.op) cur.op = it.opDefault || (isDate ? '>=' : '>');
    st.quals[it.key] = cur;

    const wrap = h('div', { style: 'display:flex;gap:8px;align-items:center;flex-wrap:wrap' });
    const opSel = h('select', { class: 'ghsa-op' });
    OP_LIST.forEach((o) => {
      const opt = h('option', { value: o.value, text: o.label });
      if (cur.op === o.value) opt.selected = true;
      opSel.appendChild(opt);
    });
    const mk = (val) => h('input', { class: isDate ? 'ghsa-date' : 'ghsa-num', type: isDate ? 'date' : 'number', inputmode: isDate ? undefined : 'numeric', value: val || '' });
    const v1 = mk(cur.v1);
    const sep = h('span', { text: '..', style: 'color:var(--fg-faint)' });
    const v2 = mk(cur.v2);
    const unit = it.unit ? h('span', { class: 'ghsa-hint', text: it.unit }) : null;

    function refreshRangeUI() {
      const isRange = cur.op === 'range';
      sep.style.display = isRange ? '' : 'none';
      v2.style.display = isRange ? '' : 'none';
      if (unit) unit.style.display = isRange ? 'none' : '';
    }
    opSel.addEventListener('change', () => { cur.op = opSel.value; st.quals[it.key] = cur; refreshRangeUI(); onChange(); });
    v1.addEventListener('input', () => { cur.v1 = v1.value; onChange(); });
    v2.addEventListener('input', () => { cur.v2 = v2.value; onChange(); });
    refreshRangeUI();

    if (isDate) {
      const quick = h('select', { class: 'ghsa-date-quick', 'aria-label': '日期快捷' });
      DATE_QUICK_OPTIONS.forEach((o) => quick.appendChild(h('option', { value: o.value, text: o.label })));
      quick.addEventListener('change', () => {
        const r = quickDateRange(quick.value, new Date());
        if (!r) return;
        cur.op = r.op; cur.v1 = r.v1; cur.v2 = r.v2 || '';
        st.quals[it.key] = cur;
        renderBody();
        updatePreview();
      });
      wrap.appendChild(quick);
    }
    wrap.appendChild(opSel); wrap.appendChild(v1); wrap.appendChild(sep); wrap.appendChild(v2);
    if (unit) wrap.appendChild(unit);

    const QUICK_NUM = {
      stars: [100, 1000, 10000], forks: [10, 100, 1000], followers: [100, 1000, 10000],
      comments: [5, 10, 50], reactions: [10, 100, 1000], interactions: [10, 100, 1000],
    };
    if (!isDate && QUICK_NUM[it.qualifier]) {
      const quick = h('div', { class: 'ghsa-num-quick', role: 'group', 'aria-label': '数值快捷' });
      QUICK_NUM[it.qualifier].forEach((n) => {
        quick.appendChild(h('button', {
          class: 'ghsa-num-chip', type: 'button', text: '>' + n,
          onclick: () => { cur.op = '>'; cur.v1 = String(n); cur.v2 = ''; st.quals[it.key] = cur; renderBody(); updatePreview(); },
        }));
      });
      wrap.appendChild(quick);
    }
    return wrap;
  }

  // ---------- actions ----------
  function cloneStateData() {
    const st = state();
    return JSON.parse(JSON.stringify({
      quals: st.quals || {}, negated: st.negated || {},
      keywords: st.keywords || { rows: [{ connector: '', value: '', mode: 'normal' }] },
      sort: st.sort || '', sortOrder: st.sortOrder || '', extra: st.extra || '',
    }));
  }

  function applyStateData(d) {
    const st = state();
    st.quals = d.quals || {};
    st.negated = d.negated || {};
    st.keywords = d.keywords || { rows: [{ connector: '', value: '', mode: 'normal' }] };
    st.sort = d.sort || '';
    st.sortOrder = d.sortOrder || '';
    st.extra = d.extra || '';
    renderBody();
    updatePreview();
  }

  function rememberUndo() {
    undoData = { data: cloneStateData(), type: activeTypeId };
  }

  function undoLast() {
    if (!undoData) return;
    if (undoData.type !== activeTypeId) { activeTypeId = undoData.type; setType(activeTypeId); }
    applyStateData(undoData.data);
    undoData = null;
    flashNote('已撤销');
  }

  function resetCurrent() {
    rememberUndo();
    states.set(activeTypeId, createState());
    syncScopeBar();
    renderBody(); updatePreview();
    flashNote('已重置当前条件', false, { label: '撤销', fn: undoLast });
  }

  function doSearch(newTab) {
    const q = getQuery().trim();
    if (!q) { focusFirstKeyword(); return; }
    try { if (histStore) histStore.add({ type: activeTypeId, query: q, sort: state().sort, sortOrder: state().sortOrder }); } catch (e) {}
    const url = buildSearchUrl(typeDef(), q, state().sort, state().sortOrder);
    if (newTab) {
      try { window.open(url, '_blank', 'noopener'); } catch (e) { window.location.assign(url); }
      return;
    }
    try { window.location.assign(url); } catch (e) { window.open(url, '_blank', 'noopener'); }
  }

  function focusFirstKeyword() {
    // Never steal focus while the raw (手改) editor is in use.
    if (state().rawOpen) return;
    const inp = bodyEl && bodyEl.querySelector('.ghsa-kw-input');
    if (inp) inp.focus();
  }

  // ---------- open / close ----------
  function open(opts) {
    opts = opts || {};
    // If the panel is already open, never reset the user's in-progress edits.
    // (A stray re-open used to clear state.manual / hide the 手改 box / steal
    // focus back to the top keyword field — that is the bug we guard against.)
    if (openFlag) {
      if (opts.type && SEARCH_TYPE_MAP[opts.type]) setType(opts.type);
      return;
    }
    if (!overlayEl) buildSkeleton();
    if (opts.type && SEARCH_TYPE_MAP[opts.type]) activeTypeId = opts.type;
    returnFocus = document.activeElement;

    // Re-populate from an existing query: either the one we were handed (the
    // current /search?q=... URL) or a raw query in "手改" mode.
    if (opts.query) {
      states.set(activeTypeId, restoreState(typeDef(), String(opts.query)));
    } else if (opts.fresh) {
      states.set(activeTypeId, createState());
    }
    const st = state();
    if (opts.sort) st.sort = String(opts.sort);
    if (opts.sortOrder) st.sortOrder = String(opts.sortOrder);
    if (opts.scope) applyScope(opts.scope, typeDef());
    setType(activeTypeId);
    overlayEl.style.display = 'flex';
    openFlag = true;
    setPageInert(true);
    launcherEl.classList.add('ghsa-hidden');
    if (rawEl && st.manual != null) rawEl.value = st.manual;
    updateRawHighlight();
    updatePreview();
    if (opts.query) flashRestored();
    renderHistory();
    setTimeout(() => {
      const s = state();
      // Never steal focus away from an open raw editor / active manual edit.
      if (s.rawOpen) { if (rawEl) rawEl.focus(); }
      else if (s.manual == null) focusFirstKeyword();
    }, 0);
  }

  // Turn a query string into structured state; keep it raw-editable too so a
  // user can still see/edit the exact text they arrived with.
  function restoreState(td, query) {
    const parsed = parseQuery(td, query);
    parsed.rawOpen = false;
    return parsed;
  }

  // Brief confirmation that the current search was pulled into the form.
  function flashRestored() {
    if (!bodyEl) return;
    const old = bodyEl.querySelector('.ghsa-restored');
    if (old) old.remove();
    const note = h('div', { class: 'ghsa-restored', role: 'status' }, ['已回填当前搜索条件，可继续调整']);
    bodyEl.insertBefore(note, bodyEl.firstChild);
    setTimeout(() => { if (note.parentNode) note.remove(); }, 3200);
  }

  // ---------- shortcuts help dialog ----------
  function openHelp() {
    const HELP_ITEMS = [
      { keys: '/', text: '打开面板（GitHub 搜索框聚焦时）' },
      { keys: 'Esc', text: '关闭面板或弹窗' },
      { keys: 'Ctrl/⌘ + Enter', text: '在新标签打开搜索结果（Shift+Enter 也可）' },
      { keys: 'Ctrl/⌘ + Shift + K', text: '在任意页面打开面板' },
      { keys: '?', text: '在面板内打开本快捷键帮助（非输入状态）' },
      { keys: '← / →', text: '在类型标签上切换搜索类型' },
      { keys: 'Home / End', text: '跳到第一个 / 最后一个搜索类型' },
      { keys: 'Tab / Shift+Tab', text: '在面板内移动焦点' },
      { keys: '拖动图标', text: '移动右下角悬浮图标（位置会保存）' },
      { keys: '右键 / 长按图标', text: '隐藏图标或重置位置' },
    ];
    const overlay = h('div', { class: 'ghsa-overlay ghsa-cl-overlay' });
    overlay.addEventListener('mousedown', (e) => { if (e.target === overlay) closeHelp(); });
    const modal = h('div', { class: 'ghsa-modal ghsa-cl-modal', role: 'dialog', 'aria-modal': 'true', 'aria-label': '快捷键' });
    function closeHelp() {
      if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
      document.removeEventListener('keydown', onHelpKey, true);
    }
    function onHelpKey(e) { if (e.key === 'Escape') { e.preventDefault(); closeHelp(); } }
    document.addEventListener('keydown', onHelpKey, true);
    const header = h('div', { class: 'ghsa-header' }, [
      h('div', { class: 'ghsa-logo', html: ICONS.github }),
      h('div', { class: 'ghsa-heading' }, [
        h('h2', { class: 'ghsa-title', text: '快捷键' }),
        h('p', { class: 'ghsa-subtitle', text: '键盘操作与悬浮图标手势' }),
      ]),
      h('button', { class: 'ghsa-close', title: '关闭 (Esc)', 'aria-label': '关闭', onclick: closeHelp }, [svg('close')]),
    ]);
    const body = h('div', { class: 'ghsa-cl-body' });
    HELP_ITEMS.forEach((it) => {
      body.appendChild(h('div', { class: 'ghsa-help-row' }, [
        h('kbd', { class: 'ghsa-kbd', text: it.keys }),
        h('span', { text: it.text }),
      ]));
    });
    const docsLink2 = h('a', {
      class: 'ghsa-version', href: 'https://github.com/Jandaes/GitHub-Search-Assistant/blob/main/docs/coverage.md',
      target: '_blank', rel: 'noopener noreferrer', text: '官方覆盖对照',
    });
    const footer = h('div', { class: 'ghsa-cl-footer' }, [
      docsLink2,
      h('div', { class: 'ghsa-spacer' }),
      h('button', { class: 'ghsa-btn ghsa-btn-primary', onclick: closeHelp }, ['我知道了']),
    ]);
    modal.appendChild(header); modal.appendChild(body); modal.appendChild(footer);
    overlay.appendChild(modal);
    root.appendChild(overlay);
  }

  // ---------- search templates dialog ----------
  function openTemplates() {
    const overlay = h('div', { class: 'ghsa-overlay ghsa-cl-overlay' });
    overlay.addEventListener('mousedown', (e) => { if (e.target === overlay) closeTpl(); });
    const modal = h('div', { class: 'ghsa-modal ghsa-cl-modal', role: 'dialog', 'aria-modal': 'true', 'aria-label': '搜索模板' });
    function closeTpl() {
      if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
      document.removeEventListener('keydown', onTplKey, true);
    }
    function onTplKey(e) { if (e.key === 'Escape') { e.preventDefault(); closeTpl(); } }
    document.addEventListener('keydown', onTplKey, true);

    const header = h('div', { class: 'ghsa-header' }, [
      h('div', { class: 'ghsa-logo', html: ICONS.github }),
      h('div', { class: 'ghsa-heading' }, [
        h('h2', { class: 'ghsa-title', text: '搜索模板' }),
        h('p', { class: 'ghsa-subtitle', text: '点一下即可套用到面板，再按需微调' }),
      ]),
      h('button', { class: 'ghsa-close', title: '关闭 (Esc)', 'aria-label': '关闭', onclick: closeTpl }, [svg('close')]),
    ]);
    const body = h('div', { class: 'ghsa-cl-body' });
    const groups = {};
    TEMPLATES.forEach((tpl) => { (groups[tpl.group] = groups[tpl.group] || []).push(tpl); });
    Object.keys(groups).forEach((g) => {
      body.appendChild(h('div', { class: 'ghsa-tpl-title', text: g }));
      const list = h('div', { class: 'ghsa-tpl-list' });
      groups[g].forEach((tpl) => {
        const item = h('button', { class: 'ghsa-tpl-item', type: 'button' }, [
          h('span', { class: 'ghsa-tpl-label', text: tpl.label }),
          h('code', { class: 'ghsa-tpl-query', text: tpl.query }),
        ]);
        item.addEventListener('click', () => { closeTpl(); applyHistory({ type: tpl.type, query: tpl.query, sort: '' }); });
        list.appendChild(item);
      });
      body.appendChild(list);
    });
    const footer = h('div', { class: 'ghsa-cl-footer' }, [
      h('div', { class: 'ghsa-spacer' }),
      h('button', { class: 'ghsa-btn ghsa-btn-primary', onclick: closeTpl }, ['关闭']),
    ]);
    modal.appendChild(header); modal.appendChild(body); modal.appendChild(footer);
    overlay.appendChild(modal);
    root.appendChild(overlay);
  }

  // ---------- changelog dialog ----------
  function openChangelog(entries, title) {
    entries = (Array.isArray(entries) && entries.length) ? entries : (typeof CHANGELOG !== 'undefined' ? CHANGELOG : []);
    if (!entries.length) return;
    const overlay = h('div', { class: 'ghsa-overlay ghsa-cl-overlay' });
    overlay.addEventListener('mousedown', (e) => { if (e.target === overlay) closeCl(); });
    const modal = h('div', { class: 'ghsa-modal ghsa-cl-modal', role: 'dialog', 'aria-modal': 'true', 'aria-label': '更新日志' });

    function closeCl() {
      if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
      document.removeEventListener('keydown', onClKey, true);
    }
    function onClKey(e) { if (e.key === 'Escape') { e.preventDefault(); closeCl(); } }
    document.addEventListener('keydown', onClKey, true);

    const header = h('div', { class: 'ghsa-header' }, [
      h('div', { class: 'ghsa-logo', html: ICONS.github }),
      h('div', { class: 'ghsa-heading' }, [
        h('h2', { class: 'ghsa-title', text: title || '更新日志' }),
        h('p', { class: 'ghsa-subtitle', text: '以下是最近的版本更新内容' }),
      ]),
      h('button', { class: 'ghsa-close', title: '关闭 (Esc)', 'aria-label': '关闭', onclick: closeCl }, [svg('close')]),
    ]);

    const body = h('div', { class: 'ghsa-cl-body' });
    entries.forEach((en) => {
      const item = h('div', { class: 'ghsa-cl-entry' });
      item.appendChild(h('div', { class: 'ghsa-cl-head' }, [
        h('span', { class: 'ghsa-cl-ver', text: 'v' + en.version }),
        en.date ? h('span', { class: 'ghsa-cl-date', text: en.date }) : null,
      ]));
      const ul = h('ul', { class: 'ghsa-cl-list' });
      (en.highlights || []).forEach((t) => ul.appendChild(h('li', { text: t })));
      item.appendChild(ul);
      body.appendChild(item);
    });

    const footer = h('div', { class: 'ghsa-cl-footer' }, [
      h('a', {
        class: 'ghsa-cl-link',
        href: 'https://github.com/Jandaes/GitHub-Search-Assistant/blob/main/CHANGELOG.md',
        target: '_blank', rel: 'noopener noreferrer', text: '查看完整更新日志 ↗',
      }),
      h('div', { class: 'ghsa-spacer' }),
      h('button', { class: 'ghsa-btn ghsa-btn-primary', onclick: closeCl }, ['我知道了']),
    ]);

    modal.appendChild(header);
    modal.appendChild(body);
    modal.appendChild(footer);
    overlay.appendChild(modal);
    root.appendChild(overlay);
    setTimeout(() => { const b = modal.querySelector('.ghsa-btn-primary'); if (b) b.focus(); }, 0);
  }

  // ---------- recent searches & saved presets ----------
  function applyHistory(item) {
    if (!item || !SEARCH_TYPE_MAP[item.type]) return;
    activeTypeId = item.type;
    states.set(activeTypeId, restoreState(typeDef(), item.query || ''));
    const st = state();
    if (item.sort) st.sort = item.sort;
    if (item.sortOrder === 'asc' || item.sortOrder === 'desc') st.sortOrder = item.sortOrder;
    setType(activeTypeId);
    updatePreview();
    const label = (SEARCH_TYPE_MAP[item.type] && SEARCH_TYPE_MAP[item.type].label) || item.type;
    try { flashNote('已应用：' + label); } catch (e) { /* ignore */ }
  }

  function renderHistory() {
    if (!historyEl) return;
    const presets = presetStore ? presetStore.list() : [];
    const items = histStore ? histStore.list() : [];
    const hadHistFocus = !!(shadow.activeElement && shadow.activeElement.classList
      && shadow.activeElement.classList.contains('ghsa-hist-search'));
    historyEl.innerHTML = '';
    let collapsed = false;
    try { collapsed = window.localStorage.getItem('ghsa:historyCollapsed') === '1'; } catch (e) { /* ignore */ }
    if (collapsed && (presets.length || items.length) && !presetEditing) {
      historyEl.style.display = 'flex';
      const expand = h('button', {
        class: 'ghsa-hist-collapse', type: 'button', title: '展开快速栏', text: '快速栏 ▸',
        onclick: () => { try { window.localStorage.removeItem('ghsa:historyCollapsed'); } catch (e) {} renderHistory(); },
      });
      historyEl.appendChild(expand);
      return;
    }
    if (!presets.length && !items.length && !presetEditing) {
      // First-run / empty state: offer a few clickable examples instead of a blank bar.
      historyEl.style.display = 'flex';
      historyEl.appendChild(h('span', { class: 'ghsa-hist-title', text: '试试' }));
      const ex = h('div', { class: 'ghsa-hist-chips' });
      QUICK_EXAMPLES.forEach((example) => {
        const td = SEARCH_TYPE_MAP[example.type];
        const chip = h('div', { class: 'ghsa-hist-chip', role: 'button', tabindex: '0', title: example.query });
        chip.appendChild(svg(td ? td.icon : 'search'));
        chip.appendChild(h('span', { class: 'ghsa-hist-label', text: example.label }));
        const go = () => applyHistory({ type: example.type, query: example.query, sort: '' });
        chip.addEventListener('click', go);
        chip.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
        ex.appendChild(chip);
      });
      historyEl.appendChild(ex);
      return;
    }
    historyEl.style.display = 'flex';
    historyEl.appendChild(h('span', { class: 'ghsa-hist-title', text: '快速' }));
    if (presets.length || items.length) {
      historyEl.appendChild(h('button', {
        class: 'ghsa-hist-collapse', type: 'button', title: '收起快速栏', text: '收起',
        onclick: () => { try { window.localStorage.setItem('ghsa:historyCollapsed', '1'); } catch (e) {} renderHistory(); },
      }));
    }

    const types = [];
    items.forEach((it) => { if (types.indexOf(it.type) === -1) types.push(it.type); });
    if (historyFilter !== 'all' && types.indexOf(historyFilter) === -1) historyFilter = 'all';
    if (types.length > 1) {
      const filterSel = h('select', { class: 'ghsa-hist-filter', 'aria-label': '按类型筛选历史' });
      filterSel.appendChild(h('option', { value: 'all', text: '全部' }));
      types.forEach((t) => filterSel.appendChild(h('option', { value: t, text: (SEARCH_TYPE_MAP[t] ? SEARCH_TYPE_MAP[t].label : t) })));
      filterSel.value = historyFilter;
      filterSel.addEventListener('change', () => { historyFilter = filterSel.value; renderHistory(); });
      historyEl.appendChild(filterSel);
    }

    if (items.length > 4) {
      const histSearch = h('input', { class: 'ghsa-hist-search', type: 'search', placeholder: '搜索历史…', 'aria-label': '搜索历史' });
      histSearch.value = historyQuery;
      histSearch.addEventListener('input', () => {
        historyQuery = histSearch.value.trim().toLowerCase();
        renderHistory();
      });
      historyEl.appendChild(histSearch);
    } else {
      historyQuery = '';
    }

    let matching = items;
    if (historyQuery) {
      matching = matching.filter((it) => (it.query || '').toLowerCase().indexOf(historyQuery) !== -1
        || String((SEARCH_TYPE_MAP[it.type] && SEARCH_TYPE_MAP[it.type].label) || '').toLowerCase().indexOf(historyQuery) !== -1);
    }
    const filtered = historyFilter === 'all' ? matching : matching.filter((it) => it.type === historyFilter);
    const shownItems = historyExpanded ? filtered : filtered.slice(0, 12);
    const chips = h('div', { class: 'ghsa-hist-chips' });

    if (presetEditing) {
      const input = h('input', { class: 'ghsa-input ghsa-hist-name', type: 'text', placeholder: '给这组条件起个名字，如“待审 PR”…' });
      input.value = presetEditingName || '';
      chips.appendChild(input);
      chips.appendChild(h('button', {
        class: 'ghsa-hist-save', type: 'button',
        onclick: () => {
          const name = (input.value || '').trim();
          if (presetStore) {
            if (presetEditingId) presetStore.rename(presetEditingId, name);
            else presetStore.add({ name, type: activeTypeId, query: getQuery(), sort: state().sort, sortOrder: state().sortOrder });
          }
          presetEditing = false;
          presetEditingId = null;
          presetEditingName = '';
          renderHistory();
        },
      }, ['保存']));
      chips.appendChild(h('button', {
        class: 'ghsa-hist-clear', type: 'button',
        onclick: () => { presetEditing = false; presetEditingId = null; presetEditingName = ''; renderHistory(); },
      }, ['取消']));
      setTimeout(() => { try { input.focus(); input.select(); } catch (e) {} }, 0);
    } else {
      presets.forEach((p) => {
        const td = SEARCH_TYPE_MAP[p.type];
        const chip = h('div', { class: 'ghsa-hist-chip preset', role: 'button', tabindex: '0', title: p.query || p.name });
        chip.appendChild(h('span', { class: 'ghsa-hist-star on', text: '★' }));
        chip.appendChild(svg(td ? td.icon : 'search'));
        chip.appendChild(h('span', { class: 'ghsa-hist-label', text: p.name }));
        chip.appendChild(h('button', {
          class: 'ghsa-hist-edit', type: 'button', title: '重命名预设', text: '✎',
          onclick: (e) => { e.stopPropagation(); presetEditing = true; presetEditingId = p.id; presetEditingName = p.name; renderHistory(); },
        }));
        chip.appendChild(h('button', {
          class: 'ghsa-hist-del', type: 'button', title: '删除预设',
          onclick: (e) => { e.stopPropagation(); if (presetStore) { presetStore.remove(p.id); renderHistory(); } },
        }, ['×']));
        chip.addEventListener('click', () => applyHistory(p));
        chip.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); applyHistory(p); } });
        chips.appendChild(chip);
      });
      shownItems.forEach((item) => {
        const td = SEARCH_TYPE_MAP[item.type];
        const label = (td ? td.label : item.type) + ' · ' + (item.query || '（无条件）');
        const chip = h('div', { class: 'ghsa-hist-chip' + (item.pinned ? ' pinned' : ''), role: 'button', tabindex: '0', title: item.query || item.type });
        chip.appendChild(svg(td ? td.icon : 'search'));
        chip.appendChild(h('span', { class: 'ghsa-hist-label', text: label }));
        if (item.ts) chip.appendChild(h('span', { class: 'ghsa-hist-time', text: timeAgoShort(item.ts) }));
        chip.appendChild(h('button', {
          class: 'ghsa-hist-star', type: 'button', title: item.pinned ? '取消收藏' : '收藏',
          onclick: (e) => { e.stopPropagation(); if (histStore) { histStore.togglePin(item.key); renderHistory(); } },
        }, [item.pinned ? '★' : '☆']));
        chip.appendChild(h('button', {
          class: 'ghsa-hist-del', type: 'button', title: '删除',
          onclick: (e) => { e.stopPropagation(); if (histStore) { histStore.remove(item.key); renderHistory(); } },
        }, ['×']));
        chip.addEventListener('click', () => applyHistory(item));
        chip.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); applyHistory(item); } });
        chips.appendChild(chip);
      });
    }

    historyEl.appendChild(chips);

    if (!presetEditing && filtered.length > 12) {
      historyEl.appendChild(h('button', {
        class: 'ghsa-hist-more', type: 'button',
        onclick: () => { historyExpanded = !historyExpanded; renderHistory(); },
      }, [historyExpanded ? '收起' : '更多 ' + (filtered.length - 12)]));
    }

    if (!presetEditing && items.length) {
      const clearLabel = historyFilter === 'all' ? '清空历史' : '清空该类型';
      const clearTitle = historyFilter === 'all' ? '清空全部历史（保留收藏）' : '只清空当前筛选类型的历史（保留收藏）';
      historyEl.appendChild(h('button', {
        class: 'ghsa-hist-clear', type: 'button', title: clearTitle,
        onclick: () => {
          if (histStore) {
            if (historyFilter === 'all') histStore.clear(true);
            else histStore.clearType(historyFilter, true);
            historyQuery = '';
            renderHistory();
          }
        },
      }, [clearLabel]));
    }

    if (hadHistFocus) {
      const ni = historyEl.querySelector('.ghsa-hist-search');
      if (ni) { try { ni.focus(); ni.setSelectionRange(ni.value.length, ni.value.length); } catch (e) { /* ignore */ } }
    }
  }

  // ---------- notes / config import-export ----------
  function flashNote(text, isError, action) {
    if (!bodyEl) return;
    const oldNote = bodyEl.querySelector('.ghsa-restored');
    if (oldNote) oldNote.remove();
    const note = h('div', { class: 'ghsa-restored' + (isError ? ' error' : ''), role: 'status' }, [text]);
    if (action && typeof action.fn === 'function') {
      const link = h('a', { class: 'ghsa-note-action', href: '#', text: action.label || '撤销' });
      link.addEventListener('click', (e) => { e.preventDefault(); action.fn(); });
      note.appendChild(document.createTextNode(' '));
      note.appendChild(link);
    }
    bodyEl.insertBefore(note, bodyEl.firstChild);
    setTimeout(() => { if (note.parentNode) note.remove(); }, 4200);
  }

  function currentSettings() {
    const s = {};
    try {
      const theme = window.localStorage.getItem('ghsa:theme');
      if (theme) s.theme = theme;
      const lastType = window.localStorage.getItem('ghsa:lastType');
      if (lastType) s.lastType = lastType;
      if (window.localStorage.getItem('ghsa:launcherHidden') === '1') s.launcherHidden = true;
      if (window.localStorage.getItem('ghsa:historyCollapsed') === '1') s.historyCollapsed = true;
      const pos = window.localStorage.getItem('ghsa:launcherPos');
      if (pos) s.launcherPos = JSON.parse(pos);
      const sorts = {};
      const sortOrders = {};
      const groups = {};
      SEARCH_TYPES.forEach((t) => {
        const v = window.localStorage.getItem('ghsa:sort:' + t.id);
        if (v !== null) sorts[t.id] = v;
        const so = window.localStorage.getItem('ghsa:sortOrder:' + t.id);
        if (so === 'asc' || so === 'desc') sortOrders[t.id] = so;
        const g = window.localStorage.getItem('ghsa:groups:' + t.id);
        if (g) { try { groups[t.id] = JSON.parse(g); } catch (e) { /* ignore */ } }
      });
      s.sorts = sorts;
      s.sortOrders = sortOrders;
      s.groups = groups;
    } catch (e) { /* ignore */ }
    return s;
  }

  function applySettings(settings) {
    if (!settings || typeof settings !== 'object') return;
    try {
      if (settings.theme === 'auto' || settings.theme === 'light' || settings.theme === 'dark') {
        window.localStorage.setItem('ghsa:theme', settings.theme);
        themeMode = settings.theme;
        applyTheme();
      }
      if (settings.lastType && SEARCH_TYPE_MAP[settings.lastType]) {
        window.localStorage.setItem('ghsa:lastType', settings.lastType);
      }
      if (settings.launcherPos && isFinite(settings.launcherPos.x) && isFinite(settings.launcherPos.y)) {
        window.localStorage.setItem('ghsa:launcherPos', JSON.stringify(settings.launcherPos));
        placeLauncher(settings.launcherPos.x, settings.launcherPos.y);
      }
      if (typeof settings.launcherHidden === 'boolean') {
        setLauncherHidden(settings.launcherHidden);
      }
      if (typeof settings.historyCollapsed === 'boolean') {
        if (settings.historyCollapsed) window.localStorage.setItem('ghsa:historyCollapsed', '1');
        else window.localStorage.removeItem('ghsa:historyCollapsed');
      }
      if (settings.sorts && typeof settings.sorts === 'object') {
        Object.keys(settings.sorts).forEach((k) => {
          if (SEARCH_TYPE_MAP[k] && typeof settings.sorts[k] === 'string') {
            window.localStorage.setItem('ghsa:sort:' + k, settings.sorts[k]);
          }
        });
      }
      if (settings.sortOrders && typeof settings.sortOrders === 'object') {
        Object.keys(settings.sortOrders).forEach((k) => {
          if (SEARCH_TYPE_MAP[k] && (settings.sortOrders[k] === 'asc' || settings.sortOrders[k] === 'desc')) {
            window.localStorage.setItem('ghsa:sortOrder:' + k, settings.sortOrders[k]);
            const st = states.get(k);
            if (st) st.sortOrder = settings.sortOrders[k];
          }
        });
      }
      if (settings.groups && typeof settings.groups === 'object') {
        Object.keys(settings.groups).forEach((k) => {
          if (SEARCH_TYPE_MAP[k] && settings.groups[k] && typeof settings.groups[k] === 'object') {
            window.localStorage.setItem('ghsa:groups:' + k, JSON.stringify(settings.groups[k]));
            const st = states.get(k);
            if (st) st._open = JSON.parse(JSON.stringify(settings.groups[k]));
          }
        });
      }
    } catch (e) { /* ignore */ }
  }

  function exportConfig() {
    let data;
    try {
      data = (typeof buildConfig === 'function')
        ? buildConfig(histStore ? histStore.list() : [], presetStore ? presetStore.list() : [], currentSettings())
        : { history: [], presets: [] };
    } catch (e) { flashNote('导出失败：' + (e && e.message ? e.message : e), true); return; }
    let downloaded = false;
    try {
      if (typeof downloadJson === 'function' && typeof Blob !== 'undefined' && typeof URL !== 'undefined' && URL.createObjectURL) {
        downloadJson('github-search-assistant-config-' + new Date().toISOString().slice(0, 10) + '.json', data);
        downloaded = true;
      }
    } catch (e) { downloaded = false; }
    if (!downloaded) copyText(JSON.stringify(data, null, 2), null);
    flashNote('配置已导出（历史 ' + data.history.length + ' 条，预设 ' + data.presets.length + ' 个）');
  }

  function importConfigFile() {
    try {
      const inp = document.createElement('input');
      inp.type = 'file';
      inp.accept = '.json,application/json';
      inp.addEventListener('change', () => {
        const f = inp.files && inp.files[0];
        if (!f) return;
        const r = new FileReader();
        r.onload = () => importConfigText(String(r.result));
        r.onerror = () => flashNote('读取文件失败', true);
        r.readAsText(f);
      });
      inp.click();
    } catch (e) { flashNote('无法打开文件选择器', true); }
  }

  function importConfigText(text) {
    const res = (typeof parseConfig === 'function') ? parseConfig(text) : { ok: false, error: '当前版本不支持导入' };
    if (!res.ok) { flashNote('导入失败：' + res.error, true); return res; }
    if (histStore) histStore.importEntries(res.history);
    if (presetStore) presetStore.importEntries(res.presets);
    applySettings(res.settings);
    renderHistory();
    renderBody();
    updatePreview();
    flashNote('已导入：历史 ' + res.history.length + ' 条，预设 ' + res.presets.length + ' 个');
    return res;
  }

  function setPageInert(on) {
    if (!document.body) return;
    const children = Array.prototype.slice.call(document.body.children);
    children.forEach((el) => {
      if (el === host) return;
      if (on) {
        if (!el.hasAttribute('data-ghsa-inert')) {
          el.setAttribute('data-ghsa-inert', '1');
          el.setAttribute('inert', '');
          el.setAttribute('aria-hidden', 'true');
        }
      } else if (el.hasAttribute('data-ghsa-inert')) {
        el.removeAttribute('inert');
        el.removeAttribute('data-ghsa-inert');
        el.removeAttribute('aria-hidden');
      }
    });
  }

  function close() {
    if (!overlayEl) return;
    overlayEl.style.display = 'none';
    openFlag = false;
    setPageInert(false);
    launcherEl.classList.remove('ghsa-hidden');
    if (returnFocus && returnFocus.focus) { try { returnFocus.focus(); } catch (e) {} }
  }

  function toggle() { openFlag ? close() : open(); }

  // keyboard: Esc to close + focus trap
  function onKeydown(e) {
    if (!openFlag) return;
    const pathEl = (typeof e.composedPath === 'function' ? e.composedPath()[0] : e.target);
    const tag = pathEl && pathEl.tagName;
    const editableTarget = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || !!(pathEl && pathEl.isContentEditable);
    if (e.key === '?' && !editableTarget) { e.preventDefault(); openHelp(); return; }
    if (e.key === 'Escape') {
      const target = (typeof e.composedPath === 'function' ? e.composedPath()[0] : e.target);
      if (target && target.classList && target.classList.contains('ghsa-field-search') && String(target.value || '').trim()) {
        e.preventDefault();
        target.value = '';
        fieldFilter = '';
        renderBody();
        return;
      }
      e.preventDefault();
      close();
      return;
    }
    if (e.key === 'Tab') {
      const focusables = Array.prototype.slice.call(
        modalEl.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')
      ).filter((n) => !n.disabled && n.offsetParent !== null);
      if (!focusables.length) return;
      const first = focusables[0], last = focusables[focusables.length - 1];
      const active = shadow.activeElement;
      if (!active || !modalEl.contains(active)) { e.preventDefault(); first.focus(); return; }
      if (e.shiftKey && active === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && active === last) { e.preventDefault(); first.focus(); }
    }
  }

  document.addEventListener('keydown', onKeydown, true);

  return {
    open, close, toggle,
    isOpen: () => openFlag,
    setType,
    sortParamFor: (typeId) => {
      const t = SEARCH_TYPE_MAP[typeId];
      return (t && t.sort && t.sort.param) ? t.sort.param : 's';
    },
    getQuery,
    getSearchUrl: () => buildSearchUrl(typeDef(), getQuery(), state().sort, state().sortOrder),
    showChangelog: (entries, title) => openChangelog(entries, title),
    importConfigText,
    exportConfigJSON: () => JSON.stringify(buildConfig(histStore ? histStore.list() : [], presetStore ? presetStore.list() : [], currentSettings()), null, 2),
    host,
    destroy() {
      document.removeEventListener('keydown', onKeydown, true);
      setPageInert(false);
      if (host.parentNode) host.parentNode.removeChild(host);
    },
  };
}
