// ===== main.js =====
// Bootstraps the assistant on github.com: intercepts the official search box,
// the "/" shortcut, and a floating launcher button.

(function () {
  if (window.__GHSA_MOUNTED__) return;
  window.__GHSA_MOUNTED__ = true;

  const SEARCH_SELECTORS = [
    '#search-input',
    '.header-search-button',
    '[data-target="qbsearch-input.inputButtonText"]',
    '[data-target="qbsearch-input.inputButton"]',
    '.search-input',
    '.search-input-container',
    '[role="search"] button',
    'button[aria-label*="Search" i]',
    'button[aria-label*="搜索"]',
    'button[data-testid="search-button"]',
    'input[data-testid="search-input"]',
    '[data-testid="global-nav"] button[aria-label*="Search" i]',
    'header input[name="q"]',
    '.AppHeader input[name="q"]',
  ];

  let assistant = null;
  let mountedHost = null;

  function inHeader(el) {
    return !!(el.closest('header, [role="banner"], .AppHeader, .Header, .js-header-wrapper, [data-testid="global-nav"]'));
  }

  function findSearchTrigger(target) {
    if (!target || !target.closest) return null;
    for (const sel of SEARCH_SELECTORS) {
      let el;
      try { el = target.closest(sel); } catch (e) { continue; }
      if (!el) continue;
      // Only hijack the site header's search entry. The in-page search field
      // (e.g. on /search) must keep its native behaviour, so every matched
      // element has to live inside the global header/banner.
      if (!inHeader(el)) continue;
      return el;
    }
    return null;
  }

  // Routes that are never an owner/repo pair.
  const RESERVED_FIRST_SEGMENTS = {
    search: 1, explore: 1, topics: 1, trending: 1, marketplace: 1, settings: 1,
    notifications: 1, issues: 1, pulls: 1, sponsors: 1, orgs: 1, users: 1,
    login: 1, join: 1, about: 1, pricing: 1, features: 1, enterprise: 1, site: 1,
    security: 1, contact: 1, readme: 1, apps: 1, collections: 1, events: 1,
    'customer-stories': 1, solutions: 1, resources: 1, 'open-source': 1, team: 1,
    'premium-support': 1, account: 1, sessions: 1, dashboard: 1,
    new: 1, import: 1, organizations: 1, mentions: 1,
  };

  // Detect the "current scope" (this repository / organization) so opening the
  // search panel on a repo page starts scoped to that repo, like GitHub's own
  // search scope selector does.
  function currentScope() {
    try {
      const u = new URL(window.location.href);
      if (u.hostname === 'gist.github.com') return null;
      if (u.pathname === '/search' || u.pathname === '/') return null;
      const seg = u.pathname.replace(/^\/+/, '').split('/').filter(Boolean);
      if (!seg.length) return null;
      if (seg[0] === 'orgs' && seg[1]) {
        return { qualifier: 'org', value: decodeURIComponent(seg[1]) };
      }
      if (seg.length >= 2 && !RESERVED_FIRST_SEGMENTS[seg[0]] && !seg[0].includes('.') && !seg[1].includes('.')) {
        return { qualifier: 'repo', value: decodeURIComponent(seg[0]) + '/' + decodeURIComponent(seg[1]) };
      }
      // User / organization profile pages: confirm via the profile meta tags so we
      // never mistake an unrelated single-segment page for a profile.
      if (seg.length === 1 && !RESERVED_FIRST_SEGMENTS[seg[0]] && !seg[0].includes('.')) {
        const login = seg[0];
        const meta = (key, attr) => {
          const el = document.querySelector('meta[' + attr + '="' + key + '"]');
          return el ? String(el.getAttribute('content') || '') : '';
        };
        const profileUser = meta('profile:username', 'property');
        if (profileUser && profileUser.toLowerCase() === login.toLowerCase()) {
          const subject = meta('hovercard-subject-tag', 'name');
          if (/^organization:/i.test(subject)) return { qualifier: 'org', value: decodeURIComponent(login) };
          return { qualifier: 'user', value: decodeURIComponent(login) };
        }
      }
      return null;
    } catch (e) { return null; }
  }

  // Read the search the user is currently looking at, so clicking GitHub's
  // search box re-opens the panel filled in with exactly those conditions.
  function currentPrefill() {
    try {
      const u = new URL(window.location.href);
      const out = {};
      const t = u.searchParams.get('type');
      if (t && TYPE_PARAM_MAP[t]) out.type = TYPE_PARAM_MAP[t];
      // Infer the search type from the current page path when no explicit type is set.
      if (!out.type) {
        const p = u.pathname;
        if (u.hostname === 'gist.github.com') out.type = 'gists';
        else if (/^\/topics(\/|$)/.test(p)) out.type = 'topics';
        else if (/^\/marketplace(\/|$)/.test(p)) out.type = 'marketplace';
        else if (/^\/[^/]+\/[^/]+\/issues(\/|$)/.test(p)) out.type = 'issues';
        else if (/^\/[^/]+\/[^/]+\/pulls?(\/|$)/.test(p)) out.type = 'pullrequests';
        else if (/^\/[^/]+\/[^/]+\/discussions(\/|$)/.test(p)) out.type = 'discussions';
        else if (/^\/[^/]+\/[^/]+\/commits(\/|$)/.test(p)) out.type = 'commits';
      }
      if (u.pathname === '/search') {
        const q = u.searchParams.get('q');
        if (q) out.query = q;
        // keep the chosen sort so the panel reflects what is displayed
        const sortParam = (window.__GHSA__ && window.__GHSA__.sortParamFor)
          ? window.__GHSA__.sortParamFor(out.type || 'repositories') : 's';
        const sv = u.searchParams.get(sortParam);
        if (sv) out.sort = sv;
        const ov = u.searchParams.get('o');
        if (ov === 'asc' || ov === 'desc') out.sortOrder = ov;
      }
      return out;
    } catch (e) { return {}; }
  }

  function openAssistant(extra) {
    if (!assistant) return;
    const prefill = Object.assign({}, currentPrefill(), extra || {});
    // If we're on a repository/organization page (and not already on a search
    // results page), start scoped to it.
    if (!prefill.query) {
      const scope = currentScope();
      if (scope) prefill.scope = scope;
    }
    assistant.open(prefill);
  }

  function onClickCapture(e) {
    // ignore if clicking inside our own shadow host (handled internally)
    const trigger = findSearchTrigger(e.target);
    if (!trigger) return;
    e.preventDefault();
    e.stopPropagation();
    openAssistant();
  }

  function isEditable(el) {
    if (!el) return false;
    const tag = (el.tagName || '').toLowerCase();
    return tag === 'input' || tag === 'textarea' || tag === 'select' || el.isContentEditable;
  }

  function onKeydown(e) {
    if (e.defaultPrevented) return;
    // Global: Ctrl/⌘ + Shift + K opens the assistant anywhere on GitHub.
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'k' || e.key === 'K')) {
      e.preventDefault();
      e.stopPropagation();
      if (assistant && assistant.isOpen()) return;
      openAssistant();
      return;
    }
    if (e.key !== '/') return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    // Events from inside our Shadow DOM are retargeted to the host element, so
    // `e.target` looks like a <div>. Use the composed path to find the real
    // element; a "/" typed into any of our inputs/textareas must not be treated
    // as the global shortcut (that used to re-open the panel and steal focus).
    const path = typeof e.composedPath === 'function' ? e.composedPath() : [];
    const realTarget = path.length ? path[0] : e.target;
    if (isEditable(realTarget) || isEditable(e.target)) return;
    if (assistant && assistant.isOpen()) return;
    e.preventDefault();
    openAssistant();
  }

  function ensureMounted() {
    if (!assistant) return;
    if (mountedHost && !mountedHost.isConnected && document.body) {
      document.body.appendChild(mountedHost);
    }
  }

  function boot() {
    if (!document.body) { setTimeout(boot, 100); return; }
    assistant = mountAssistant({ defaultType: 'repositories' });
    mountedHost = assistant.host;
    document.addEventListener('click', onClickCapture, true);
    document.addEventListener('keydown', onKeydown, true);

    // Keep the widget alive across GitHub Turbo/SPA navigations.
    try {
      const mo = new MutationObserver(ensureMounted);
      mo.observe(document.body, { childList: true });
    } catch (e) {}
    document.addEventListener('turbo:load', ensureMounted);
    document.addEventListener('pjax:end', ensureMounted);

    window.__GHSA__ = assistant;
    try { console.info('[GitHub 搜索助手] 已加载。点击 GitHub 搜索框或按 / 打开。'); } catch (e) {}
    maybeShowChangelog();
  }

  // Show the "what's new" dialog once per version change.
  function maybeShowChangelog() {
    try {
      const KEY = 'ghsa:lastVersion';
      const cur = (typeof currentVersion === 'function') ? currentVersion()
        : ((typeof APP_VERSION !== 'undefined' && APP_VERSION) ? APP_VERSION : '');
      if (!cur) return;
      let last = null;
      try { last = window.localStorage.getItem(KEY); } catch (e) { last = null; }
      if (last === cur) return;
      let entries = [];
      try { entries = (typeof entriesToShow === 'function') ? entriesToShow(last, cur) : []; } catch (e) { entries = []; }
      if (entries.length) {
        const title = last ? ('已更新到 v' + cur) : ('欢迎使用 v' + cur + ' · 更新内容');
        setTimeout(() => { try { assistant.showChangelog(entries, title); } catch (e) {} }, 600);
      }
      try { window.localStorage.setItem(KEY, cur); } catch (e) {}
    } catch (e) {}
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();
