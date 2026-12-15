// ==UserScript==
// @name         GitHub 搜索助手 · 可视化高级搜索
// @name:en      GitHub Search Assistant
// @namespace    https://github.com/Jandaes/GitHub-Search-Assistant
// @version      1.48.0
// @description  点击 GitHub 官方搜索框弹出可视化面板，按规则(仓库/代码/Issues/PR/用户/提交/话题等)组合 GitHub 搜索语法，只需输入搜索内容即可。
// @description:en  Visual advanced search builder for GitHub: click the search box to compose GitHub search qualifiers visually.
// @author       janda
// @license      MIT
// @match        https://github.com/*
// @match        https://gist.github.com/*
// @icon         data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjMDk2OWRhIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCI+PGNpcmNsZSBjeD0iMTEiIGN5PSIxMSIgcj0iNyIvPjxwYXRoIGQ9Im0yMSAyMS00LjMtNC4zIi8+PC9zdmc+
// @grant        none
// @run-at       document-idle
// @supportURL   https://github.com/Jandaes/GitHub-Search-Assistant/issues
// @homepageURL  https://github.com/Jandaes/GitHub-Search-Assistant
// @source       https://github.com/Jandaes/GitHub-Search-Assistant
// @website      https://greasyfork.org/zh-CN/scripts/607419
// @updateURL    https://raw.githubusercontent.com/Jandaes/GitHub-Search-Assistant/main/github-search-assistant.user.js
// @downloadURL  https://raw.githubusercontent.com/Jandaes/GitHub-Search-Assistant/main/github-search-assistant.user.js
// ==/UserScript==

/*
 * GitHub 搜索助手 · 可视化高级搜索
 * 语法参考: https://docs.github.com/zh/search-github/github-code-search/understanding-github-code-search-syntax
 * 本文件由 build.mjs 自动生成，请勿直接编辑；源码见 src/。
 */

(function () {
  'use strict';
const APP_VERSION = "1.48.0";

// ================= src/styles.js =================
// ===== styles.js =====
// CSS injected into the shadow root. Scoped, theme-aware (light/dark).

const CSS = `
:host { all: initial; }
.ghsa-root {
  --bg: #ffffff;
  --bg-subtle: #f6f8fa;
  --bg-inset: #f0f3f6;
  --fg: #1f2328;
  --fg-muted: #59636e;
  --fg-faint: #66707a;
  --border: #d1d9e0;
  --border-strong: #b7c0c9;
  --accent: #0969da;
  --accent-hover: #0757b3;
  --accent-soft: #ddf4ff;
  --accent-fg: #ffffff;
  --danger: #cf222e;
  --shadow: 0 16px 48px rgba(31, 35, 40, 0.18), 0 4px 12px rgba(31, 35, 40, 0.12);
  --radius: 14px;
  --radius-sm: 9px;
  --radius-xs: 7px;
  --mono: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace;
  --sans: -apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans", Helvetica, Arial, "PingFang SC", "Microsoft YaHei", sans-serif;
  font-family: var(--sans);
  color: var(--fg);
}
.ghsa-root.ghsa-dark {
  --bg: #161b22;
  --bg-subtle: #1c2129;
  --bg-inset: #0d1117;
  --fg: #e6edf3;
  --fg-muted: #9aa4af;
  --fg-faint: #8b949e;
  --border: #30363d;
  --border-strong: #424a53;
  --accent: #4493f8;
  --accent-hover: #6cb0ff;
  --accent-soft: #121d2f;
  --accent-fg: #ffffff;
  --danger: #f85149;
  --shadow: 0 16px 48px rgba(1, 4, 9, 0.6), 0 4px 12px rgba(1, 4, 9, 0.5);
}

.ghsa-overlay {
  position: fixed; inset: 0; z-index: 2147483646;
  display: flex; align-items: flex-start; justify-content: center;
  padding: 6vh 16px 16px;
  background: rgba(15, 20, 26, 0.55);
  -webkit-backdrop-filter: blur(4px); backdrop-filter: blur(4px);
  animation: ghsa-fade 140ms ease-out;
  overflow: auto;
}
@keyframes ghsa-fade { from { opacity: 0 } to { opacity: 1 } }
@keyframes ghsa-pop { from { opacity: 0; transform: translateY(8px) scale(.985) } to { opacity: 1; transform: none } }
@media (prefers-reduced-motion: reduce) { .ghsa-overlay, .ghsa-modal { animation: none !important } }

.ghsa-modal {
  width: min(940px, 100%);
  max-height: 88vh;
  display: flex; flex-direction: column;
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
  overflow: hidden;
  animation: ghsa-pop 160ms cubic-bezier(.2,.8,.2,1);
  color: var(--fg);
}

/* ---------- header ---------- */
.ghsa-header {
  display: flex; align-items: center; gap: 12px;
  padding: 16px 18px 12px;
  border-bottom: 1px solid var(--border);
}
.ghsa-logo {
  width: 34px; height: 34px; flex: 0 0 auto;
  display: grid; place-items: center;
  border-radius: 9px;
  background: var(--accent-soft); color: var(--accent);
}
.ghsa-logo svg { width: 20px; height: 20px; }
.ghsa-heading { flex: 1 1 auto; min-width: 0; }
.ghsa-title { margin: 0; font-size: 15.5px; font-weight: 650; letter-spacing: .1px; }
.ghsa-subtitle { margin: 2px 0 0; font-size: 12px; color: var(--fg-muted); }
.ghsa-close {
  flex: 0 0 auto; width: 30px; height: 30px; border-radius: 8px;
  border: 1px solid transparent; background: transparent; color: var(--fg-muted);
  cursor: pointer; display: grid; place-items: center;
}
.ghsa-close:hover { background: var(--bg-subtle); color: var(--fg); border-color: var(--border); }
.ghsa-close svg { width: 16px; height: 16px; }

/* ---------- tabs ---------- */
.ghsa-tabs {
  display: flex; gap: 4px; padding: 10px 12px;
  overflow-x: auto; border-bottom: 1px solid var(--border);
  background: var(--bg-subtle);
  scrollbar-width: thin;
}
.ghsa-tab {
  flex: 0 0 auto; display: inline-flex; align-items: center; gap: 6px;
  padding: 7px 12px; border-radius: 999px;
  border: 1px solid transparent; background: transparent;
  color: var(--fg-muted); font-size: 13px; font-weight: 550;
  cursor: pointer; white-space: nowrap;
  transition: background .12s, color .12s, border-color .12s;
}
.ghsa-tab:hover { background: var(--bg); color: var(--fg); }
.ghsa-tab-badge {
  flex: 0 0 auto; min-width: 15px; height: 15px; padding: 0 4px; margin-left: 2px;
  border-radius: 8px; background: var(--accent); color: var(--accent-fg);
  font: 600 9.5px var(--sans); display: inline-grid; place-items: center;
}

.ghsa-tab.active {
  background: var(--bg); color: var(--accent);
  border-color: var(--border); box-shadow: 0 1px 0 rgba(0,0,0,.02);
}
.ghsa-tab svg { width: 15px; height: 15px; }

/* ---------- body ---------- */
.ghsa-body { padding: 16px 18px 4px; overflow-y: auto; flex: 1 1 auto; scrollbar-width: thin; }
.ghsa-body::-webkit-scrollbar, .ghsa-tabs::-webkit-scrollbar { height: 8px; width: 8px; }
.ghsa-body::-webkit-scrollbar-thumb, .ghsa-tabs::-webkit-scrollbar-thumb { background: var(--border-strong); border-radius: 8px; }

/* restored-from-URL hint */
.ghsa-restored {
  display: flex; align-items: center; gap: 8px;
  margin-bottom: 12px; padding: 8px 12px;
  font-size: 12px; font-weight: 550;
  color: var(--accent); background: var(--accent-soft);
  border: 1px solid transparent; border-radius: var(--radius-xs);
  animation: ghsa-fade 160ms ease-out;
}
.ghsa-restored::before { content: '✓'; font-weight: 700; }

/* current-page scope bar */
.ghsa-scope {
  display: flex; align-items: center; gap: 8px;
  padding: 8px 14px; border-bottom: 1px solid var(--border);
  background: var(--accent-soft); color: var(--accent);
  font-size: 12px;
}
.ghsa-scope-label { font-weight: 600; flex: 0 0 auto; }
.ghsa-scope-value {
  font-family: var(--mono); font-size: 12px;
  background: var(--bg); border: 1px solid var(--border); border-radius: 6px;
  padding: 2px 7px; color: var(--fg); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.ghsa-scope-clear {
  margin-left: auto; flex: 0 0 auto; font-family: var(--sans); font-size: 11.5px;
  border: 1px solid var(--border); background: var(--bg); color: var(--fg-muted);
  border-radius: 6px; padding: 3px 8px; cursor: pointer;
}
.ghsa-scope-clear:hover { color: var(--danger); border-color: var(--danger); }

/* active-condition counter */
.ghsa-count {
  flex: 0 0 auto; font-size: 11px; font-weight: 600; color: var(--fg-muted);
  background: var(--bg-inset); border: 1px solid var(--border);
  border-radius: 999px; padding: 3px 9px; white-space: nowrap;
}
.ghsa-count.empty { color: var(--fg-faint); }

/* keyword area */
.ghsa-keywords {
  border: 1px solid var(--border); border-radius: var(--radius-sm);
  background: var(--bg-subtle); padding: 12px;
  margin-bottom: 14px;
}
.ghsa-keywords-top { display:flex; align-items:center; justify-content:space-between; margin-bottom: 8px; }
.ghsa-label-sm { font-size: 12px; font-weight: 600; color: var(--fg-muted); text-transform: none; letter-spacing: .2px; }
.ghsa-kw-list { display: flex; flex-direction: column; gap: 8px; }
.ghsa-kw-row { display: flex; align-items: center; gap: 8px; }
.ghsa-kw-row .ghsa-connector {
  flex: 0 0 auto; font: 600 11px var(--mono); color: var(--accent);
  background: var(--accent-soft); border: 1px solid transparent; border-radius: 6px;
  padding: 5px 7px; min-width: 46px; text-align: center; cursor: pointer;
}
select.ghsa-connector { appearance: none; }
.ghsa-kw-input { flex: 1 1 auto; }
.ghsa-kw-remove {
  flex: 0 0 auto; width: 28px; height: 28px; border-radius: 6px; border: 1px solid var(--border);
  background: var(--bg); color: var(--fg-faint); cursor: pointer; display: grid; place-items: center;
}
.ghsa-kw-remove:hover { color: var(--danger); border-color: var(--danger); }
.ghsa-kw-remove svg { width: 14px; height: 14px; }
.ghsa-kw-actions { display: flex; align-items: center; gap: 8px; margin-top: 8px; }
.ghsa-kw-mode {
  display: inline-flex; border: 1px solid var(--border); border-radius: 7px; overflow: hidden;
  background: var(--bg);
}
.ghsa-kw-mode button {
  border: 0; background: transparent; color: var(--fg-muted); font-size: 11.5px; font-weight: 550;
  padding: 5px 9px; cursor: pointer;
}
.ghsa-kw-mode button.active { background: var(--accent); color: var(--accent-fg); }

/* inputs */
.ghsa-input, .ghsa-select, .ghsa-op, .ghsa-num, .ghsa-date {
  font-family: var(--sans); font-size: 13px; color: var(--fg);
  background: var(--bg); border: 1px solid var(--border); border-radius: var(--radius-xs);
  padding: 7px 9px; outline: none; min-width: 0;
  transition: border-color .12s, box-shadow .12s;
}
.ghsa-input:focus, .ghsa-select:focus, .ghsa-op:focus, .ghsa-num:focus, .ghsa-date:focus {
  border-color: var(--accent); box-shadow: 0 0 0 3px var(--accent-soft);
}
.ghsa-input::placeholder { color: var(--fg-faint); }
.ghsa-select { appearance: none; -webkit-appearance: none;
  background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%23818b98' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'><polyline points='6 9 12 15 18 9'/></svg>");
  background-repeat: no-repeat; background-position: right 8px center; padding-right: 26px;
}
.ghsa-op { flex: 0 0 auto; width: 100px; }
.ghsa-num { width: 92px; }
.ghsa-date { width: 138px; }

/* groups */
.ghsa-group { border: 1px solid var(--border); border-radius: var(--radius-sm); margin-bottom: 10px; overflow: hidden; background: var(--bg); }
.ghsa-group-head {
  display: flex; align-items: center; gap: 8px; padding: 11px 13px;
  cursor: pointer; user-select: none; background: var(--bg-subtle);
}
.ghsa-group-head:hover { background: var(--bg-inset); }
.ghsa-group-count {
  flex: 0 0 auto; min-width: 18px; height: 18px; padding: 0 5px; border-radius: 9px;
  background: var(--accent-soft); color: var(--accent);
  font: 600 10.5px var(--sans); display: inline-grid; place-items: center;
}
.ghsa-group-clear {
  flex: 0 0 auto; border: 1px solid var(--border); background: var(--bg); color: var(--fg-muted);
  font: 11px var(--sans); padding: 2px 8px; border-radius: 6px; cursor: pointer;
}
.ghsa-group-clear:hover { color: var(--danger); border-color: var(--danger); }
.ghsa-group-title { font-size: 13px; font-weight: 600; flex: 1 1 auto; }
.ghsa-group-desc { font-size: 11.5px; color: var(--fg-faint); font-weight: 400; margin-left: 6px; }
.ghsa-chevron { width: 16px; height: 16px; color: var(--fg-faint); transition: transform .15s; flex: 0 0 auto; }
.ghsa-group.open .ghsa-chevron { transform: rotate(90deg); }
.ghsa-group-body { display: none; padding: 12px 13px; border-top: 1px solid var(--border); }
.ghsa-group.open .ghsa-group-body { display: block; }
.ghsa-badge { font: 600 10px var(--mono); color: var(--fg-muted); background: var(--bg-inset); border-radius: 5px; padding: 2px 6px; }

/* fields */
.ghsa-field { display: flex; align-items: flex-start; gap: 12px; padding: 7px 0; }
.ghsa-field + .ghsa-field { border-top: 1px dashed var(--border); }
.ghsa-field-label { flex: 0 0 168px; padding-top: 6px; font-size: 12.5px; color: var(--fg); line-height: 1.3; }
.ghsa-field-label code { font: 600 11px var(--mono); color: var(--accent); background: var(--accent-soft); padding: 1px 5px; border-radius: 4px; }
.ghsa-field-help { display:block; font-size: 11px; color: var(--fg-faint); margin-top: 3px; }
.ghsa-field-control { flex: 1 1 auto; display: flex; flex-wrap: wrap; align-items: center; gap: 8px; min-width: 0; }
.ghsa-negate {
  display: inline-flex; align-items: center; gap: 5px; font-family: var(--sans); font-size: 11px; color: var(--fg-faint);
  border: 1px solid var(--border); border-radius: 999px; padding: 3px 8px 3px 6px; cursor: pointer;
  background: var(--bg); user-select: none; -webkit-appearance: none;
}
.ghsa-negate.on { color: var(--danger); border-color: var(--danger); }
.ghsa-negate .dot { width: 12px; height: 12px; border-radius: 50%; border: 2px solid currentColor; display:inline-block; }

/* chips */
.ghsa-chips { display: flex; flex-wrap: wrap; gap: 6px; }
.ghsa-chip {
  font-family: var(--sans); font-size: 12px; padding: 5px 10px; border-radius: 999px; cursor: pointer;
  border: 1px solid var(--border); background: var(--bg); color: var(--fg-muted);
  transition: all .1s; user-select: none; -webkit-appearance: none;
}
.ghsa-chip:hover { border-color: var(--border-strong); color: var(--fg); }
.ghsa-chip.active { background: var(--accent); border-color: var(--accent); color: var(--accent-fg); font-weight: 550; }

/* switch */
.ghsa-switch {
  display: inline-flex; align-items: center; gap: 8px; cursor: pointer; user-select: none; font-size: 12.5px; color: var(--fg-muted);
}
.ghsa-switch .track {
  width: 34px; height: 20px; border-radius: 999px; background: var(--border-strong); position: relative; transition: background .15s;
}
.ghsa-switch .track::after {
  content: ''; position: absolute; top: 2px; left: 2px; width: 16px; height: 16px; border-radius: 50%;
  background: #fff; box-shadow: 0 1px 2px rgba(0,0,0,.3); transition: transform .15s;
}
.ghsa-switch.on .track { background: var(--accent); }
.ghsa-switch.on .track::after { transform: translateX(14px); }

/* tag input */
.ghsa-taginput {
  flex: 1 1 auto; display: flex; flex-wrap: wrap; gap: 6px; align-items: center;
  border: 1px solid var(--border); border-radius: var(--radius-xs); padding: 5px 6px; background: var(--bg); min-height: 34px;
}
.ghsa-taginput:focus-within { border-color: var(--accent); box-shadow: 0 0 0 3px var(--accent-soft); }
.ghsa-tag { display: inline-flex; align-items: center; gap: 5px; font-size: 12px; background: var(--accent-soft); color: var(--accent); border-radius: 6px; padding: 3px 4px 3px 8px; }
.ghsa-tag button { border: 0; background: transparent; color: inherit; cursor: pointer; font-size: 13px; line-height: 1; padding: 1px 3px; border-radius: 4px; }
.ghsa-tag button:hover { background: rgba(0,0,0,.08); }
.ghsa-taginput input { flex: 1 1 120px; border: 0; outline: 0; background: transparent; font: inherit; font-size: 12.5px; color: var(--fg); padding: 3px; min-width: 80px; }

/* footer */
.ghsa-footer {
  border-top: 1px solid var(--border); background: var(--bg-subtle);
  padding: 12px 18px 14px; display: flex; flex-direction: column; gap: 10px;
}
.ghsa-preview { display: flex; align-items: center; gap: 10px; }
.ghsa-preview-label { font-size: 11px; font-weight: 600; color: var(--fg-faint); flex: 0 0 auto; text-transform: uppercase; letter-spacing: .4px; }
.ghsa-preview-code {
  flex: 1 1 auto; font: 12.5px var(--mono); color: var(--fg);
  background: var(--bg-inset); border: 1px solid var(--border); border-radius: var(--radius-xs);
  padding: 8px 10px; white-space: nowrap; overflow-x: auto; min-height: 34px; display: flex; align-items: center;
}
.ghsa-preview-code .ph { color: var(--fg-faint); font-style: italic; }
.ghsa-preview-code .tok { color: var(--accent); }
.ghsa-hl-key { color: var(--accent); }
.ghsa-hl-val { color: var(--fg); }
.ghsa-hl-bool { color: #8250df; font-weight: 600; }
.ghsa-hl-neg { color: var(--danger); }
.ghsa-hl-quote { color: #0a7d4d; }
.ghsa-hl-op { color: #bc4c00; }
.ghsa-dark .ghsa-hl-bool { color: #d2a8ff; }
.ghsa-dark .ghsa-hl-quote { color: #7ee787; }
.ghsa-dark .ghsa-hl-op { color: #ffa657; }
.ghsa-ac {
  margin-top: 4px; border: 1px solid var(--border); border-radius: var(--radius-xs);
  background: var(--bg); max-height: 150px; overflow: auto; box-shadow: var(--shadow);
}
.ghsa-ac-item {
  display: block; width: 100%; text-align: left; font: 12px var(--mono);
  padding: 6px 10px; border: 0; background: transparent; color: var(--fg); cursor: pointer;
}
.ghsa-ac-item.active, .ghsa-ac-item:hover { background: var(--accent-soft); color: var(--accent); }

.ghsa-raw-caption { margin-top: 6px; font-size: 11px; color: var(--fg-faint); }
.ghsa-raw-highlight {
  margin: 4px 0 0; padding: 8px 10px; border: 1px dashed var(--border);
  border-radius: var(--radius-xs); background: var(--bg-subtle);
  font: 12.5px var(--mono); white-space: pre-wrap; word-break: break-word;
  max-height: 120px; overflow: auto; color: var(--fg);
}
.ghsa-toggle-raw { font-size: 11px; color: var(--fg-muted); cursor: pointer; border: 1px solid var(--border); background: var(--bg); border-radius: 6px; padding: 4px 7px; }
.ghsa-raw-wrap { display: none; }
.ghsa-raw-wrap.show { display: block; }
.ghsa-raw { width: 100%; box-sizing: border-box; font: 12.5px var(--mono); color: var(--fg); background: var(--bg); border: 1px solid var(--border); border-radius: var(--radius-xs); padding: 8px 10px; resize: vertical; min-height: 38px; outline: none; }
.ghsa-raw:focus { border-color: var(--accent); box-shadow: 0 0 0 3px var(--accent-soft); }

.ghsa-actions { display: flex; align-items: center; gap: 8px; justify-content: flex-end; flex-wrap: wrap; }
.ghsa-spacer { flex: 1 1 auto; }
.ghsa-hint { font-size: 11.5px; color: var(--fg-faint); }
.ghsa-hint a { color: var(--accent); text-decoration: none; }
.ghsa-hint a:hover { text-decoration: underline; }
.ghsa-btn {
  display: inline-flex; align-items: center; gap: 6px;
  font-size: 13px; font-weight: 600; padding: 8px 14px; border-radius: 8px; cursor: pointer;
  border: 1px solid var(--border); background: var(--bg); color: var(--fg);
  transition: background .12s, border-color .12s;
}
.ghsa-btn:hover { background: var(--bg-inset); }
.ghsa-btn svg { width: 15px; height: 15px; }
.ghsa-btn-ghost { color: var(--fg-muted); border-color: transparent; background: transparent; }
.ghsa-btn-ghost:hover { background: var(--bg-inset); }
.ghsa-btn-primary { background: var(--accent); border-color: var(--accent); color: var(--accent-fg); }
.ghsa-btn-primary:hover { background: var(--accent-hover); border-color: var(--accent-hover); }
.ghsa-btn:disabled { opacity: .5; cursor: not-allowed; }

.ghsa-sort-row { display: flex; align-items: center; gap: 8px; margin-bottom: 12px; }
.ghsa-sort-row label { font-size: 12px; color: var(--fg-muted); }
.ghsa-sort-row .ghsa-select { min-width: 150px; }
.ghsa-sort-order {
  font-family: var(--sans); font-size: 11px; padding: 3px 8px; border-radius: 6px;
  border: 1px solid var(--border); background: var(--bg); color: var(--fg-muted); cursor: pointer;
}
.ghsa-sort-order:hover { border-color: var(--accent); color: var(--accent); }

/* floating launcher */
.ghsa-launcher {
  position: fixed; right: 22px; bottom: 22px; z-index: 2147483640;
  width: 48px; height: 48px; border-radius: 50%;
  display: grid; place-items: center; cursor: pointer;
  background: var(--accent); color: #fff; border: none;
  box-shadow: 0 6px 20px rgba(9, 105, 218, .4), 0 2px 6px rgba(0,0,0,.2);
  transition: transform .12s, box-shadow .12s, opacity .15s;
  touch-action: none; -webkit-user-select: none; user-select: none;
}
.ghsa-launcher.ghsa-dragging { transition: none; cursor: grabbing; transform: none !important; }
.ghsa-launcher.ghsa-user-hidden { display: none !important; }
.ghsa-launcher:hover { transform: translateY(-2px) scale(1.04); box-shadow: 0 10px 26px rgba(9,105,218,.5); }
.ghsa-launcher svg { width: 22px; height: 22px; }
.ghsa-launcher.ghsa-hidden { opacity: 0; pointer-events: none; transform: scale(.6); }

/* launcher context menu */
.ghsa-menu {
  position: fixed; z-index: 2147483647; min-width: 140px; padding: 4px;
  border-radius: 8px; border: 1px solid var(--border); background: var(--bg);
  box-shadow: 0 10px 30px rgba(0, 0, 0, .25); font-family: var(--sans);
}
.ghsa-menu-item {
  display: block; width: 100%; text-align: left; font-family: var(--sans);
  font-size: 12px; padding: 7px 10px; border: 0; background: transparent;
  color: var(--fg); cursor: pointer; border-radius: 5px;
}
.ghsa-menu-item:hover { background: var(--bg-subtle); color: var(--accent); }

.ghsa-empty { padding: 28px 12px; text-align: center; color: var(--fg-muted); font-size: 13px; }
.ghsa-empty b { color: var(--fg); }

/* ---------- visual regex builder ---------- */
.ghsa-kw-block { display: flex; flex-direction: column; gap: 8px; }
.ghsa-kw-row { flex-wrap: wrap; }
.ghsa-kw-input { min-width: 160px; }
.ghsa-rb-toggle {
  flex: 0 0 auto; display: inline-flex; align-items: center; gap: 4px;
  font-family: var(--sans); font-size: 11.5px; padding: 5px 8px; border-radius: 6px;
  border: 1px solid var(--border); background: var(--bg); color: var(--fg-muted); cursor: pointer;
}
.ghsa-rb-toggle:hover { color: var(--accent); border-color: var(--accent); }
.ghsa-rb-toggle.on { color: var(--accent); border-color: var(--accent); background: var(--accent-soft); }
.ghsa-rb-toggle svg { width: 13px; height: 13px; }
.ghsa-rb {
  display: flex; flex-direction: column; gap: 8px;
  border: 1px solid var(--border); border-radius: var(--radius-sm);
  background: var(--bg-subtle); padding: 10px 12px;
}
.ghsa-rb-head { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.ghsa-rb-title { font-size: 12px; font-weight: 650; color: var(--accent); flex: 0 0 auto; }
.ghsa-rb-hint { font-size: 11px; color: var(--fg-faint); flex: 1 1 auto; min-width: 120px; }
.ghsa-rb-preset { max-width: 150px; font-size: 12px; padding: 5px 8px; }
.ghsa-rb-mini {
  font-family: var(--sans); font-size: 11px; padding: 4px 8px; border-radius: 6px;
  border: 1px solid var(--border); background: var(--bg); color: var(--fg-muted); cursor: pointer;
}
.ghsa-rb-mini:hover { color: var(--fg); border-color: var(--border-strong); }
.ghsa-rb-steps { display: flex; flex-direction: column; gap: 6px; }
.ghsa-rb-step {
  display: flex; align-items: center; gap: 6px; flex-wrap: wrap;
  background: var(--bg); border: 1px solid var(--border); border-radius: var(--radius-xs); padding: 6px 8px;
}
.ghsa-rb-idx {
  flex: 0 0 auto; width: 18px; height: 18px; border-radius: 50%;
  background: var(--accent-soft); color: var(--accent); font: 600 10px var(--mono);
  display: grid; place-items: center;
}
.ghsa-rb-type { min-width: 140px; }
.ghsa-rb-val { flex: 1 1 140px; min-width: 100px; }
.ghsa-rb-quant { width: 110px; flex: 0 0 auto; }
.ghsa-rb-step .ghsa-num { width: 64px; }
.ghsa-rb-dash { font-size: 11px; color: var(--fg-faint); }
.ghsa-rb-del {
  flex: 0 0 auto; width: 24px; height: 24px; border: 1px solid transparent;
  background: transparent; color: var(--fg-faint); border-radius: 6px; cursor: pointer;
  display: grid; place-items: center;
}
.ghsa-rb-del:hover { color: var(--danger); border-color: var(--danger); }
.ghsa-rb-del svg { width: 13px; height: 13px; }
.ghsa-rb-add {
  align-self: flex-start; display: inline-flex; align-items: center; gap: 5px;
  font-family: var(--sans); font-size: 11.5px; padding: 4px 9px; border-radius: 6px;
  border: 1px dashed var(--border-strong); background: transparent; color: var(--fg-muted); cursor: pointer;
}
.ghsa-rb-add:hover { color: var(--accent); border-color: var(--accent); }
.ghsa-rb-add svg { width: 13px; height: 13px; }
.ghsa-rb-desc { font-size: 11.5px; color: var(--fg-muted); line-height: 1.5; }
.ghsa-rb-err { font-size: 11.5px; color: var(--danger); }
.ghsa-rb-err:empty { display: none; }
.ghsa-rb-testwrap { display: flex; flex-direction: column; gap: 6px; }
.ghsa-rb-testlabel { font-size: 11px; font-weight: 600; color: var(--fg-faint); }
.ghsa-rb-test {
  width: 100%; box-sizing: border-box; font: 12px var(--mono); color: var(--fg);
  background: var(--bg); border: 1px solid var(--border); border-radius: var(--radius-xs);
  padding: 7px 9px; resize: vertical; min-height: 44px; outline: none;
}
.ghsa-rb-test:focus { border-color: var(--accent); box-shadow: 0 0 0 3px var(--accent-soft); }
.ghsa-rb-out { font: 12px var(--mono); }
.ghsa-rb-out .ph { color: var(--fg-faint); font-style: italic; font-family: var(--sans); }
.ghsa-rb-out pre {
  margin: 4px 0 0; padding: 8px 10px; background: var(--bg-inset);
  border: 1px solid var(--border); border-radius: var(--radius-xs);
  white-space: pre-wrap; word-break: break-word; max-height: 140px; overflow: auto;
}
.ghsa-rb-out mark { background: var(--accent-soft); color: var(--accent); border-radius: 3px; padding: 0 1px; }
.ghsa-rb-count { font: 600 11px var(--sans); color: var(--accent); }

/* ---------- changelog dialog ---------- */
.ghsa-version { color: var(--accent); cursor: pointer; }
.ghsa-sep { color: var(--fg-faint); }
.ghsa-cl-overlay { z-index: 2147483647; align-items: center; padding-top: 8vh; }
.ghsa-cl-modal { width: min(640px, 100%); max-height: 84vh; }
.ghsa-cl-body { padding: 14px 18px; overflow-y: auto; }
.ghsa-cl-entry { padding: 10px 0; border-bottom: 1px dashed var(--border); }
.ghsa-cl-entry:last-child { border-bottom: 0; }
.ghsa-cl-head { display: flex; align-items: baseline; gap: 10px; margin-bottom: 6px; }
.ghsa-cl-ver { font: 700 13px var(--mono); color: var(--accent); background: var(--accent-soft); padding: 2px 8px; border-radius: 6px; }
.ghsa-cl-date { font-size: 11.5px; color: var(--fg-faint); }
.ghsa-cl-list { margin: 0; padding-left: 18px; }
.ghsa-cl-list li { font-size: 12.5px; line-height: 1.7; color: var(--fg); }
.ghsa-cl-footer { display: flex; align-items: center; gap: 10px; padding: 12px 18px; border-top: 1px solid var(--border); background: var(--bg-subtle); }
.ghsa-cl-link { font-size: 12px; color: var(--accent); text-decoration: none; }
.ghsa-cl-link:hover { text-decoration: underline; }

/* ---------- recent searches ---------- */
.ghsa-history {
  display: flex; align-items: center; gap: 8px;
  padding: 8px 12px; border-bottom: 1px solid var(--border);
  background: var(--bg-subtle); overflow: hidden;
}
.ghsa-hist-title { flex: 0 0 auto; font-size: 11px; font-weight: 600; color: var(--fg-faint); }
.ghsa-hist-chips { display: flex; gap: 6px; overflow-x: auto; flex: 1 1 auto; scrollbar-width: thin; padding-bottom: 2px; }
.ghsa-hist-chip {
  flex: 0 0 auto; display: inline-flex; align-items: center; gap: 5px; max-width: 240px;
  font-size: 11.5px; padding: 4px 6px 4px 8px; border: 1px solid var(--border);
  background: var(--bg); border-radius: 999px; cursor: pointer; color: var(--fg-muted);
}
.ghsa-hist-chip:hover { border-color: var(--border-strong); color: var(--fg); }
.ghsa-hist-chip.pinned { border-color: var(--accent); color: var(--accent); }
.ghsa-hist-chip > svg { width: 13px; height: 13px; flex: 0 0 auto; }
.ghsa-hist-label { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ghsa-hist-time { flex: 0 0 auto; font-size: 9.5px; color: var(--fg-faint); }

.ghsa-hist-edit {
  border: 0; background: transparent; cursor: pointer; font-size: 11px; line-height: 1;
  padding: 1px 3px; border-radius: 4px; color: var(--fg-faint);
}
.ghsa-hist-edit:hover { color: var(--accent); }

.ghsa-hist-star, .ghsa-hist-del {
  border: 0; background: transparent; cursor: pointer; font-size: 12px; line-height: 1;
  padding: 1px 3px; border-radius: 4px; color: var(--fg-faint);
}
.ghsa-hist-star:hover { color: #d4a72c; }
.ghsa-hist-del:hover { color: var(--danger); }
.ghsa-hist-collapse {
  flex: 0 0 auto; font-family: var(--sans); font-size: 10.5px; padding: 2px 7px;
  border: 1px solid var(--border); border-radius: 6px; background: var(--bg);
  color: var(--fg-muted); cursor: pointer;
}
.ghsa-hist-collapse:hover { border-color: var(--accent); color: var(--accent); }

.ghsa-hist-search {
  flex: 0 1 120px; min-width: 90px; font-family: var(--sans); font-size: 11px; padding: 3px 6px;
  border: 1px solid var(--border); border-radius: 6px; background: var(--bg); color: var(--fg); outline: none;
}
.ghsa-hist-search:focus { border-color: var(--accent); box-shadow: 0 0 0 3px var(--accent-soft); }
.ghsa-filter-toggle {
  flex: 0 0 auto; font-family: var(--sans); font-size: 11px; padding: 3px 8px; border-radius: 6px;
  border: 1px solid var(--border); background: var(--bg); color: var(--fg-muted); cursor: pointer;
}
.ghsa-filter-toggle.on { border-color: var(--accent); color: var(--accent); background: var(--accent-soft); }

.ghsa-hist-filter {
  flex: 0 0 auto; font-family: var(--sans); font-size: 11px; padding: 3px 6px;
  border: 1px solid var(--border); border-radius: 6px; background: var(--bg); color: var(--fg-muted);
}
.ghsa-hist-more {
  flex: 0 0 auto; font-family: var(--sans); font-size: 11px; padding: 3px 8px; border-radius: 6px;
  border: 1px solid var(--border); background: var(--bg); color: var(--accent); cursor: pointer;
}
.ghsa-hist-more:hover { border-color: var(--accent); }
.ghsa-conflict-item.info { color: var(--fg-muted); }

.ghsa-hist-clear {
  flex: 0 0 auto; font-family: var(--sans); font-size: 11px; padding: 3px 8px; border-radius: 6px;
  border: 1px solid var(--border); background: var(--bg); color: var(--fg-muted); cursor: pointer;
}
.ghsa-hist-clear:hover { color: var(--danger); border-color: var(--danger); }
.ghsa-date-quick { width: 118px; flex: 0 0 auto; }

/* saved presets + numeric quick chips */
.ghsa-hist-chip.preset { border-color: var(--accent); color: var(--accent); background: var(--accent-soft); }
.ghsa-hist-star.on { color: #d4a72c; }
.ghsa-hist-name { flex: 0 1 220px; min-width: 140px; font-size: 12px; padding: 5px 8px; }
.ghsa-hist-save {
  flex: 0 0 auto; font-family: var(--sans); font-size: 11.5px; font-weight: 600;
  padding: 4px 10px; border-radius: 6px; border: 1px solid var(--accent);
  background: var(--accent); color: var(--accent-fg); cursor: pointer;
}
.ghsa-hist-save:hover { background: var(--accent-hover); border-color: var(--accent-hover); }
.ghsa-num-quick { display: flex; gap: 5px; flex-wrap: wrap; }
.ghsa-num-chip {
  font-family: var(--sans); font-size: 11px; padding: 3px 8px; border-radius: 999px;
  border: 1px solid var(--border); background: var(--bg-subtle); color: var(--fg-muted); cursor: pointer;
}
.ghsa-num-chip:hover { border-color: var(--accent); color: var(--accent); }

/* field filter */
.ghsa-field-filter { display: flex; align-items: center; gap: 8px; padding: 8px 12px; border-bottom: 1px solid var(--border); background: var(--bg); }
.ghsa-field-filter > svg { width: 14px; height: 14px; color: var(--fg-faint); flex: 0 0 auto; }
.ghsa-field-search {
  flex: 1 1 auto; font-family: var(--sans); font-size: 12px; padding: 5px 8px;
  border: 1px solid var(--border); border-radius: 6px; background: var(--bg); color: var(--fg); outline: none;
}
.ghsa-field-search:focus { border-color: var(--accent); box-shadow: 0 0 0 3px var(--accent-soft); }
.ghsa-field-clear { border: 0; background: transparent; color: var(--fg-faint); cursor: pointer; font-size: 15px; line-height: 1; padding: 2px 6px; border-radius: 4px; }
.ghsa-field-clear:hover { color: var(--danger); }

/* search templates */
.ghsa-tpl-title { font-size: 12px; font-weight: 700; color: var(--fg-muted); margin: 12px 0 6px; }
.ghsa-tpl-title:first-child { margin-top: 2px; }
.ghsa-tpl-list { display: flex; flex-direction: column; gap: 6px; }
.ghsa-tpl-item {
  display: flex; align-items: baseline; gap: 8px; text-align: left; width: 100%;
  border: 1px solid var(--border); background: var(--bg); border-radius: 8px;
  padding: 8px 10px; cursor: pointer; color: var(--fg);
}
.ghsa-tpl-item:hover { border-color: var(--accent); background: var(--accent-soft); }
.ghsa-tpl-label { font: 600 12px var(--sans); flex: 0 0 auto; }
.ghsa-tpl-query { font: 11px var(--mono); color: var(--fg-muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

/* query length + shortcuts help */
.ghsa-query-len { flex: 0 0 auto; font-size: 10.5px; color: var(--fg-faint); }
.ghsa-query-len.warn { color: var(--danger); font-weight: 600; }
.ghsa-help-row { display: flex; align-items: baseline; gap: 10px; padding: 7px 0; border-bottom: 1px dashed var(--border); font-size: 12px; }
.ghsa-help-row:last-child { border-bottom: 0; }
.ghsa-kbd {
  flex: 0 0 auto; font: 600 11px var(--mono); padding: 2px 7px; border-radius: 5px;
  border: 1px solid var(--border); background: var(--bg-subtle); color: var(--fg);
}

/* conflict warnings + error notes */
.ghsa-conflict {
  display: none; padding: 8px 12px; border-bottom: 1px solid var(--border);
  background: #fff8c5; color: #7d4e00;
}
.ghsa-dark .ghsa-conflict { background: #3a2a00; color: #f0c674; }
.ghsa-conflict-item { font-size: 11.5px; line-height: 1.6; }
.ghsa-note-action { color: var(--accent); font-weight: 600; text-decoration: underline; cursor: pointer; }

.ghsa-restored.error { color: var(--danger); background: transparent; border-color: var(--danger); }
.ghsa-restored.error::before { content: '⚠'; }

/* ---------- responsive ---------- */
@media (max-width: 640px) {
  .ghsa-overlay { padding: 2vh 6px 6px; }
  .ghsa-modal { max-height: 96vh; border-radius: 12px; }
  .ghsa-header { padding: 12px 12px 10px; gap: 10px; }
  .ghsa-subtitle { display: none; }
  .ghsa-body { padding: 12px 12px 2px; }
  .ghsa-footer { padding: 10px 12px 12px; }
  .ghsa-field { flex-direction: column; gap: 6px; }
  .ghsa-field-label { flex: none; padding-top: 0; }
  .ghsa-field-control { width: 100%; }
  .ghsa-preview { flex-wrap: wrap; }
  .ghsa-preview-code { flex: 1 1 100%; order: 3; }
  .ghsa-kw-row { flex-wrap: wrap; }
  .ghsa-kw-input { flex: 1 1 100%; }
  .ghsa-tabs { padding: 8px; }
  .ghsa-actions { justify-content: stretch; }
  .ghsa-actions .ghsa-btn { flex: 1 1 auto; justify-content: center; }
}
`;

// ================= src/qualifiers.js =================
// ===== qualifiers.js =====
// Declarative dataset describing every GitHub search type and its qualifiers.
// Schema is defined in SPEC.md. Values are rendered by query-builder.js.
//
// Coverage is aligned with the official docs:
//   /search-github/searching-on-github/* (repos, code, issues/PR, discussions,
//   users, commits, topics, marketplace, packages, wikis, gists)
//   /search-github/getting-started-with-searching-on-github/sorting-search-results

const LANGUAGES = [
  'JavaScript', 'TypeScript', 'Python', 'Java', 'Go', 'Rust', 'C', 'C++', 'C#',
  'PHP', 'Ruby', 'Swift', 'Kotlin', 'Scala', 'Shell', 'PowerShell', 'HTML', 'CSS',
  'SCSS', 'Vue', 'Dart', 'Lua', 'Perl', 'Haskell', 'Elixir', 'Erlang', 'Clojure',
  'Objective-C', 'R', 'Julia', 'Matlab', 'Groovy', 'Zig', 'Nim', 'OCaml', 'Lisp',
  'Assembly', 'Dockerfile', 'Makefile', 'Vim script', 'Jupyter Notebook', 'TeX',
  'CoffeeScript', 'PureScript', 'Elm', 'Gleam', 'Solidity', 'Tcl', 'Verilog',
  'VHDL', 'Fortran', 'COBOL', 'Prolog', 'Scheme', 'Racket', 'Awk', 'Less', 'Stylus',
];

// GitHub license search keywords (SPDX-ish). The field is a free-text combo so
// anything not in this suggestion list can still be typed.
const LICENSE_KEYWORDS = [
  'mit', 'apache-2.0', 'gpl-3.0', 'gpl-2.0', 'lgpl-3.0', 'lgpl-2.1', 'agpl-3.0',
  'mpl-2.0', 'bsd-3-clause', 'bsd-2-clause', 'bsd-3-clause-clear', 'isc', 'unlicense',
  'cc0-1.0', 'cc-by-4.0', 'cc-by-sa-4.0', 'cc-by-3.0', 'cc-by-sa-3.0', 'epl-2.0',
  'epl-1.0', 'artistic-2.0', 'ofl-1.1', 'ofl-1.0', 'wtfpl', 'zlib', 'ms-pl', 'ms-rl',
  'postgresql', 'eupl-1.1', 'eupl-1.2', 'apsl-2.0', 'bsl-1.0', 'ncsa', 'cecill-2.1',
  'odbl-1.0', 'openssl', 'php-3.0', 'python-2.0', 'vim', 'zpl-2.1', 'x11', 'json',
  'libpng-2.0', 'sleepycat', 'sgi-b-2.0', 'hpnd', 'ijg', '0bsd', 'mit-0', 'upl-1.0',
];

const langOptions = LANGUAGES.map((l) => ({ value: l, label: l }));
const licenseOptions = LICENSE_KEYWORDS.map((l) => ({ value: l, label: l }));

const REACTIONS = [
  { key: 'reactionsPlus1', qualifier: 'reactions-+1', label: '👍 (+1)' },
  { key: 'reactionsMinus1', qualifier: 'reactions--1', label: '👎 (-1)' },
  { key: 'reactionsSmile', qualifier: 'reactions-smile', label: '😄 笑脸' },
  { key: 'reactionsTada', qualifier: 'reactions-tada', label: '🎉 欢呼' },
  { key: 'reactionsHeart', qualifier: 'reactions-heart', label: '❤️ 爱心' },
  { key: 'reactionsRocket', qualifier: 'reactions-rocket', label: '🚀 火箭' },
  { key: 'reactionsEyes', qualifier: 'reactions-eyes', label: '👀 眼睛' },
  { key: 'reactionsThinking', qualifier: 'reactions-thinking_face', label: '🤔 思考' },
];

// ---------- shared block builders ----------

function ownerBlock() {
  return {
    id: 'owner',
    title: '归属范围',
    desc: '限定在某个用户 / 组织 / 仓库内搜索',
    items: [
      { key: 'user', label: '用户 user:', kind: 'text', qualifier: 'user', placeholder: '用户名，或用 @me', allowNegate: true },
      { key: 'org', label: '组织 org:', kind: 'text', qualifier: 'org', placeholder: '组织名', allowNegate: true },
      { key: 'repo', label: '仓库 repo:', kind: 'text', qualifier: 'repo', placeholder: 'owner/name', allowNegate: true },
    ],
  };
}

function languageBlock() {
  return {
    id: 'language',
    title: '语言',
    items: [
      { key: 'language', label: '语言 language:', kind: 'multiOr', qualifier: 'language', options: langOptions, placeholder: '输入语言后回车，可多选', allowNegate: true },
    ],
  };
}

function visibilityItem(keyPrefix) {
  return {
    key: keyPrefix || 'visibility',
    label: '可见性 is:',
    kind: 'select',
    qualifier: 'is',
    options: [
      { value: 'public', label: '公开 public' },
      { value: 'private', label: '私有 private' },
    ],
  };
}

function issueGroups() {
  return [
    {
      id: 'status',
      title: '状态与类型',
      open: true,
      items: [
        {
          key: 'state', label: '状态', kind: 'select', qualifier: 'is',
          options: [
            { value: 'open', label: '打开 open' },
            { value: 'closed', label: '关闭 closed' },
          ],
        },
        {
          key: 'kindIs', label: '类型', kind: 'select', qualifier: 'is',
          options: [
            { value: 'issue', label: '仅 Issue' },
            { value: 'pr', label: '仅 Pull Request' },
          ],
        },
        { key: 'isMerged', label: '已合并 (is:merged)', kind: 'toggle', qualifier: 'is', value: 'merged' },
        { key: 'isUnmerged', label: '未合并 (is:unmerged)', kind: 'toggle', qualifier: 'is', value: 'unmerged' },
        { key: 'isQueued', label: '合并队列 (is:queued)', kind: 'toggle', qualifier: 'is', value: 'queued' },
        { key: 'isDraft', label: '草稿 (is:draft)', kind: 'toggle', qualifier: 'is', value: 'draft' },
        { key: 'isArchived', label: '已归档 (is:archived)', kind: 'toggle', qualifier: 'is', value: 'archived' },
        { key: 'isLocked', label: '已锁定 (is:locked)', kind: 'toggle', qualifier: 'is', value: 'locked' },
        { key: 'hasStatus', label: '有状态 has:status', kind: 'toggle', qualifier: 'has', value: 'status' },
        {
          key: 'reason', label: '关闭原因 reason:', kind: 'select', qualifier: 'reason',
          options: [
            { value: 'completed', label: '已完成 completed' },
            { value: 'not planned', label: '未计划 not planned' },
            { value: 'reopened', label: '重新打开 reopened' },
          ],
        },
        visibilityItem('visibility'),
      ],
    },
    {
      id: 'in',
      title: '搜索位置',
      items: [
        {
          key: 'in', label: '匹配于 in:', kind: 'multiCsv', qualifier: 'in',
          options: [
            { value: 'title', label: '标题' },
            { value: 'body', label: '正文' },
            { value: 'comments', label: '评论' },
          ],
        },
      ],
    },
    ownerBlock(),
    {
      id: 'people',
      title: '相关人员',
      items: [
        { key: 'author', label: '作者 author:', kind: 'text', qualifier: 'author', placeholder: '用户名或 @me', allowNegate: true },
        { key: 'assignee', label: '受理人 assignee:', kind: 'text', qualifier: 'assignee', placeholder: '用户名或 @me', allowNegate: true },
        { key: 'mentions', label: '提及 mentions:', kind: 'text', qualifier: 'mentions', placeholder: '用户名', allowNegate: true },
        { key: 'commenter', label: '评论者 commenter:', kind: 'text', qualifier: 'commenter', placeholder: '用户名', allowNegate: true },
        { key: 'involves', label: '涉及 involves:', kind: 'text', qualifier: 'involves', placeholder: '用户名', allowNegate: true },
        { key: 'team', label: '团队 team:', kind: 'text', qualifier: 'team', placeholder: 'org/team' },
      ],
    },
    {
      id: 'meta',
      title: '标签与元数据',
      items: [
        { key: 'label', label: '标签 label:', kind: 'multiRepeat', qualifier: 'label', placeholder: '输入标签后回车', help: '回车添加下一个；多个标签为 AND 关系', allowNegate: true },
        { key: 'milestone', label: '里程碑 milestone:', kind: 'text', qualifier: 'milestone', placeholder: '里程碑名', allowNegate: true },
        { key: 'project', label: '项目 project:', kind: 'text', qualifier: 'project', placeholder: 'org/编号' },
        { key: 'linked', label: '关联 linked:', kind: 'select', qualifier: 'linked', options: [{ value: 'pr', label: 'PR' }, { value: 'issue', label: 'Issue' }] },
        {
          key: 'no', label: '缺失元数据 no:', kind: 'select', qualifier: 'no',
          options: [
            { value: 'label', label: '无标签' },
            { value: 'assignee', label: '无受理人' },
            { value: 'milestone', label: '无里程碑' },
            { value: 'project', label: '无项目' },
            { value: 'status', label: '无状态' },
          ],
        },
      ],
    },
    {
      id: 'counts',
      title: '数量指标',
      items: [
        { key: 'comments', label: '评论数 comments:', kind: 'number', qualifier: 'comments', opDefault: '>' },
        { key: 'interactions', label: '交互数 interactions:', kind: 'number', qualifier: 'interactions', opDefault: '>' },
        { key: 'reactions', label: '反应总数 reactions:', kind: 'number', qualifier: 'reactions', opDefault: '>' },
        ...REACTIONS.map((r) => ({ key: r.key, label: `${r.label} ${r.qualifier}:`, kind: 'number', qualifier: r.qualifier, opDefault: '>' })),
      ],
    },
    {
      id: 'time',
      title: '时间范围',
      desc: '日期格式 YYYY-MM-DD，支持 >、>=、<、<=、区间',
      items: [
        { key: 'created', label: '创建 created:', kind: 'date', qualifier: 'created', opDefault: '>=' },
        { key: 'updated', label: '更新 updated:', kind: 'date', qualifier: 'updated', opDefault: '>=' },
        { key: 'closedAt', label: '关闭 closed:', kind: 'date', qualifier: 'closed', opDefault: '>=' },
        { key: 'mergedAt', label: '合并 merged:', kind: 'date', qualifier: 'merged', opDefault: '>=' },
      ],
    },
    {
      id: 'review',
      title: '审查与提交状态',
      items: [
        {
          key: 'review', label: '审查结论 review:', kind: 'select', qualifier: 'review',
          options: [
            { value: 'approved', label: '通过 approved' },
            { value: 'changes_requested', label: '请求修改' },
            { value: 'required', label: '需要审查' },
            { value: 'none', label: '无审查 none' },
          ],
        },
        { key: 'reviewedBy', label: '审查人 reviewed-by:', kind: 'text', qualifier: 'reviewed-by', placeholder: '用户名或 @me' },
        { key: 'reviewRequested', label: '待审 review-requested:', kind: 'text', qualifier: 'review-requested', placeholder: '用户名或 @me' },
        {
          key: 'status', label: '提交状态 status:', kind: 'select', qualifier: 'status',
          options: [
            { value: 'pending', label: '等待中 pending' },
            { value: 'success', label: '成功 success' },
            { value: 'failure', label: '失败 failure' },
          ],
        },
        { key: 'head', label: '源分支 head:', kind: 'text', qualifier: 'head', placeholder: '分支名' },
        { key: 'base', label: '目标分支 base:', kind: 'text', qualifier: 'base', placeholder: '分支名' },
      ],
    },
  ];
}

// ---------- SEARCH_TYPES ----------

const SEARCH_TYPES = [
  {
    id: 'repositories',
    label: '仓库',
    icon: 'repo',
    docs: 'https://docs.github.com/zh/search-github/searching-on-github/searching-for-repositories',
    keywordLabel: '搜索仓库名称 / 描述 / README…',
    hint: '默认搜索仓库名称、描述与主题；使用 in: 可扩展到 README。',
    sort: {
      param: 's',
      orderParam: 'o',
      options: [
        { value: '', label: '最佳匹配' },
        { value: 'stars', label: 'Star 最多', order: 'desc' },
        { value: 'forks', label: 'Fork 最多', order: 'desc' },
        { value: 'updated', label: '最近更新', order: 'desc' },
      ],
    },
    groups: [
      {
        id: 'in',
        title: '搜索位置',
        open: true,
        items: [
          {
            key: 'in', label: '匹配于 in:', kind: 'multiCsv', qualifier: 'in',
            options: [
              { value: 'name', label: '名称' },
              { value: 'description', label: '描述' },
              { value: 'readme', label: 'README' },
              { value: 'topics', label: '主题' },
            ],
          },
        ],
      },
      ownerBlock(),
      {
        id: 'metrics',
        title: '数据指标',
        items: [
          { key: 'stars', label: 'Star 数 stars:', kind: 'number', qualifier: 'stars', opDefault: '>' },
          { key: 'forks', label: 'Fork 数 forks:', kind: 'number', qualifier: 'forks', opDefault: '>' },
          { key: 'followers', label: '关注数 followers:', kind: 'number', qualifier: 'followers', opDefault: '>' },
          { key: 'size', label: '大小 size:', kind: 'number', qualifier: 'size', opDefault: '<', unit: 'KB' },
          { key: 'topicsCount', label: '主题数 topics:', kind: 'number', qualifier: 'topics', opDefault: '>' },
          { key: 'goodFirstIssues', label: '好上手 issue 数:', kind: 'number', qualifier: 'good-first-issues', opDefault: '>' },
          { key: 'helpWantedIssues', label: '求助 issue 数:', kind: 'number', qualifier: 'help-wanted-issues', opDefault: '>' },
        ],
      },
      languageBlock(),
      {
        id: 'topic',
        title: '主题与许可',
        items: [
          { key: 'topic', label: '主题 topic:', kind: 'text', qualifier: 'topic', placeholder: '如 react', allowNegate: true },
          { key: 'license', label: '许可 license:', kind: 'combo', qualifier: 'license', options: licenseOptions, placeholder: '如 mit / apache-2.0', allowNegate: true },
        ],
      },
      {
        id: 'attrs',
        title: '属性与可见性',
        items: [
          {
            key: 'fork', label: 'Fork', kind: 'select', qualifier: 'fork',
            options: [
              { value: 'true', label: '包含 fork (fork:true)' },
              { value: 'only', label: '仅 fork (fork:only)' },
            ],
            allowNegate: true,
          },
          visibilityItem('visibility'),
          { key: 'archived', label: '已归档 (archived:true)', kind: 'toggle', qualifier: 'archived', value: 'true', allowNegate: true },
          { key: 'mirror', label: '镜像 (mirror:true)', kind: 'toggle', qualifier: 'mirror', value: 'true', allowNegate: true },
          { key: 'template', label: '模板 (template:true)', kind: 'toggle', qualifier: 'template', value: 'true', allowNegate: true },
          { key: 'sponsorable', label: '可赞助 (is:sponsorable)', kind: 'toggle', qualifier: 'is', value: 'sponsorable' },
          { key: 'fundingFile', label: '含赞助文件 (has:funding-file)', kind: 'toggle', qualifier: 'has', value: 'funding-file' },
          { key: 'deployable', label: '可部署 (deployable:true)', kind: 'toggle', qualifier: 'deployable', value: 'true' },
          { key: 'deployed', label: '已部署 (deployed:true)', kind: 'toggle', qualifier: 'deployed', value: 'true' },
        ],
      },
      {
        id: 'time',
        title: '时间范围',
        desc: '日期格式 YYYY-MM-DD',
        items: [
          { key: 'created', label: '创建 created:', kind: 'date', qualifier: 'created', opDefault: '>=' },
          { key: 'pushed', label: '推送 pushed:', kind: 'date', qualifier: 'pushed', opDefault: '>=' },
        ],
      },
    ],
  },

  {
    id: 'code',
    label: '代码',
    icon: 'code',
    docs: 'https://docs.github.com/zh/search-github/github-code-search/understanding-github-code-search-syntax',
    keywordLabel: '要搜索的代码内容…',
    hint: '代码搜索：支持正则 /表达式/、精确 "短语"、布尔 AND/OR/NOT；排除用 NOT。',
    groups: [
      ownerBlock(),
      {
        id: 'enterprise',
        title: '企业',
        items: [{ key: 'enterprise', label: '企业 enterprise:', kind: 'text', qualifier: 'enterprise', placeholder: '企业名' }],
      },
      languageBlock(),
      {
        id: 'path',
        title: '路径、符号与内容',
        items: [
          { key: 'pathText', label: '路径 path:', kind: 'text', qualifier: 'path', placeholder: '如 src/**/*.js 或 /README\\.md$/', help: '支持 glob 与正则' },
          { key: 'filename', label: '文件名 filename:', kind: 'text', qualifier: 'filename', placeholder: '如 *.config.js 或 package.json', help: '匹配文件名，支持通配符' },
          { key: 'extension', label: '扩展名 extension:', kind: 'text', qualifier: 'extension', placeholder: '如 js / py / md', help: '按文件扩展名过滤' },
          { key: 'symbol', label: '符号 symbol:', kind: 'text', qualifier: 'symbol', placeholder: '函数 / 类名，支持正则' },
          { key: 'content', label: '仅内容 content:', kind: 'text', qualifier: 'content', placeholder: '只匹配文件内容，不含路径' },
        ],
      },
      {
        id: 'codeLicense',
        title: '许可证',
        items: [
          { key: 'license', label: '许可 license:', kind: 'combo', qualifier: 'license', options: licenseOptions, placeholder: '如 mit / apache-2.0', allowNegate: true },
        ],
      },
      {
        id: 'codeAttrs',
        title: '文件属性 (is:)',
        desc: '排除请开启右侧“排除”，生成 NOT is:xxx',
        items: [
          { key: 'isArchived', label: '已归档', kind: 'toggle', qualifier: 'is', value: 'archived', allowNegate: true },
          { key: 'isFork', label: 'Fork', kind: 'toggle', qualifier: 'is', value: 'fork', allowNegate: true },
          { key: 'isVendored', label: '第三方依赖', kind: 'toggle', qualifier: 'is', value: 'vendored', allowNegate: true },
          { key: 'isGenerated', label: '生成代码', kind: 'toggle', qualifier: 'is', value: 'generated', allowNegate: true },
        ],
      },
    ],
  },

  {
    id: 'issues',
    label: 'Issues',
    icon: 'issue',
    docs: 'https://docs.github.com/zh/search-github/searching-on-github/searching-issues-and-pull-requests',
    keywordLabel: '搜索 Issue 标题 / 正文 / 评论…',
    hint: '默认同时搜索 Issue 与 PR，可用“类型”限定。',
    sort: {
      param: 's', orderParam: 'o',
      options: [
        { value: '', label: '最佳匹配' },
        { value: 'created', label: '最新创建', order: 'desc' },
        { value: 'updated', label: '最近更新', order: 'desc' },
        { value: 'comments', label: '评论最多', order: 'desc' },
        { value: 'reactions', label: '反应最多', order: 'desc' },
      ],
    },
    groups: issueGroups(),
  },

  {
    id: 'pullrequests',
    label: 'Pull requests',
    icon: 'pr',
    docs: 'https://docs.github.com/zh/search-github/searching-on-github/searching-issues-and-pull-requests',
    keywordLabel: '搜索 Pull Request…',
    hint: '已默认限定为 Pull Request；可叠加审查状态、分支等。',
    sort: {
      param: 's', orderParam: 'o',
      options: [
        { value: '', label: '最佳匹配' },
        { value: 'created', label: '最新创建', order: 'desc' },
        { value: 'updated', label: '最近更新', order: 'desc' },
        { value: 'comments', label: '评论最多', order: 'desc' },
      ],
    },
    groups: [
      { id: 'prDefault', title: '类型', open: true, items: [{ key: 'isPr', label: '仅 PR (is:pr)', kind: 'toggle', qualifier: 'is', value: 'pr' }] },
      ...issueGroups(),
      {
        id: 'prReviewExtra',
        title: '团队 / 个人待审',
        items: [
          { key: 'userReviewRequested', label: '仅个人待审 user-review-requested:', kind: 'text', qualifier: 'user-review-requested', placeholder: '用户名或 @me' },
          { key: 'teamReviewRequested', label: '团队待审 team-review-requested:', kind: 'text', qualifier: 'team-review-requested', placeholder: '团队名' },
          { key: 'teamReviewRequestedUser', label: '团队成员待审 team-review-requested-user:', kind: 'text', qualifier: 'team-review-requested-user', placeholder: '用户名' },
          { key: 'reviewInvolves', label: '参与审查 review-involves:', kind: 'text', qualifier: 'review-involves', placeholder: '用户名' },
        ],
      },
    ],
  },

  {
    id: 'discussions',
    label: '讨论',
    icon: 'discuss',
    docs: 'https://docs.github.com/zh/search-github/searching-on-github/searching-discussions',
    keywordLabel: '搜索 Discussion…',
    groups: [
      {
        id: 'status',
        title: '状态与类型',
        open: true,
        items: [
          {
            key: 'state', label: '状态', kind: 'select', qualifier: 'is',
            options: [{ value: 'open', label: '打开 open' }, { value: 'closed', label: '关闭 closed' }],
          },
          { key: 'answered', label: '已回答 (is:answered)', kind: 'toggle', qualifier: 'is', value: 'answered' },
          { key: 'unanswered', label: '未回答 (is:unanswered)', kind: 'toggle', qualifier: 'is', value: 'unanswered' },
          { key: 'isLocked', label: '已锁定 (is:locked)', kind: 'toggle', qualifier: 'is', value: 'locked' },
          { key: 'isUnlocked', label: '未锁定 (is:unlocked)', kind: 'toggle', qualifier: 'is', value: 'unlocked' },
          visibilityItem('visibility'),
        ],
      },
      {
        id: 'in',
        title: '搜索位置',
        items: [
          {
            key: 'in', label: '匹配于 in:', kind: 'multiCsv', qualifier: 'in',
            options: [{ value: 'title', label: '标题' }, { value: 'body', label: '正文' }, { value: 'comments', label: '评论' }],
          },
        ],
      },
      ownerBlock(),
      {
        id: 'people',
        title: '相关人员',
        items: [
          { key: 'author', label: '作者 author:', kind: 'text', qualifier: 'author', placeholder: '用户名或 @me', allowNegate: true },
          { key: 'commenter', label: '评论者 commenter:', kind: 'text', qualifier: 'commenter', placeholder: '用户名', allowNegate: true },
          { key: 'answeredBy', label: '回答者 answered-by:', kind: 'text', qualifier: 'answered-by', placeholder: '用户名', allowNegate: true },
          { key: 'involves', label: '涉及 involves:', kind: 'text', qualifier: 'involves', placeholder: '用户名', allowNegate: true },
          { key: 'team', label: '团队 team:', kind: 'text', qualifier: 'team', placeholder: 'org/team' },
        ],
      },
      {
        id: 'meta',
        title: '标签与分类',
        items: [
          { key: 'label', label: '标签 label:', kind: 'multiRepeat', qualifier: 'label', placeholder: '输入标签后回车' },
          { key: 'category', label: '分类 category:', kind: 'text', qualifier: 'category', placeholder: '分类名' },
          { key: 'comments', label: '评论数 comments:', kind: 'number', qualifier: 'comments', opDefault: '>' },
        ],
      },
      {
        id: 'time',
        title: '时间范围',
        items: [
          { key: 'created', label: '创建 created:', kind: 'date', qualifier: 'created', opDefault: '>=' },
          { key: 'updated', label: '更新 updated:', kind: 'date', qualifier: 'updated', opDefault: '>=' },
        ],
      },
      {
        id: 'sortGroup',
        title: '排序',
        items: [
          {
            key: 'sortOrder', label: '排序 sort:', kind: 'select', qualifier: 'sort',
            options: [
              { value: 'created-desc', label: '最新创建' },
              { value: 'created-asc', label: '最早创建' },
              { value: 'updated-desc', label: '最近更新' },
              { value: 'updated-asc', label: '最久未更新' },
              { value: 'comments-desc', label: '评论最多' },
              { value: 'comments-asc', label: '评论最少' },
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'users',
    label: '用户',
    icon: 'user',
    docs: 'https://docs.github.com/zh/search-github/searching-on-github/searching-users',
    keywordLabel: '搜索用户名 / 名称 / 邮箱…',
    sort: {
      param: 's', orderParam: 'o',
      options: [
        { value: '', label: '最佳匹配' },
        { value: 'followers', label: '粉丝最多', order: 'desc' },
        { value: 'repositories', label: '仓库最多', order: 'desc' },
        { value: 'joined', label: '最新加入', order: 'desc' },
      ],
    },
    groups: [
      {
        id: 'in',
        title: '搜索位置',
        open: true,
        items: [
          {
            key: 'in', label: '匹配于 in:', kind: 'multiCsv', qualifier: 'in',
            options: [
              { value: 'login', label: '登录名' },
              { value: 'name', label: '昵称' },
              { value: 'email', label: '邮箱' },
              { value: 'fullname', label: '全名' },
            ],
          },
        ],
      },
      {
        id: 'type',
        title: '账号类型与名称',
        items: [
          {
            key: 'type', label: '类型 type:', kind: 'select', qualifier: 'type',
            options: [{ value: 'user', label: '个人用户' }, { value: 'org', label: '组织' }],
          },
          { key: 'user', label: '用户名 user:', kind: 'text', qualifier: 'user', placeholder: '用户名', allowNegate: true },
          { key: 'org', label: '组织名 org:', kind: 'text', qualifier: 'org', placeholder: '组织名', allowNegate: true },
          { key: 'fullname', label: '全名 fullname:', kind: 'text', qualifier: 'fullname', placeholder: '名 姓（空格敏感）' },
        ],
      },
      {
        id: 'metrics',
        title: '数据指标',
        items: [
          { key: 'repos', label: '仓库数 repos:', kind: 'number', qualifier: 'repos', opDefault: '>' },
          { key: 'followers', label: '粉丝数 followers:', kind: 'number', qualifier: 'followers', opDefault: '>' },
          { key: 'followings', label: '关注数 followings:', kind: 'number', qualifier: 'followings', opDefault: '>' },
        ],
      },
      {
        id: 'profile',
        title: '资料',
        items: [
          languageBlock().items[0],
          { key: 'location', label: '位置 location:', kind: 'text', qualifier: 'location', placeholder: '城市 / 地区' },
          { key: 'sponsorable', label: '可赞助 (is:sponsorable)', kind: 'toggle', qualifier: 'is', value: 'sponsorable' },
        ],
      },
      {
        id: 'time',
        title: '时间',
        items: [{ key: 'created', label: '注册 created:', kind: 'date', qualifier: 'created', opDefault: '>=' }],
      },
    ],
  },

  {
    id: 'commits',
    label: '提交',
    icon: 'commit',
    docs: 'https://docs.github.com/zh/search-github/searching-on-github/searching-commits',
    keywordLabel: '搜索提交信息…',
    groups: [
      ownerBlock(),
      {
        id: 'people',
        title: '作者与提交者',
        items: [
          { key: 'author', label: '作者 author:', kind: 'text', qualifier: 'author', placeholder: '用户名', allowNegate: true },
          { key: 'committer', label: '提交者 committer:', kind: 'text', qualifier: 'committer', placeholder: '用户名', allowNegate: true },
          { key: 'authorName', label: '作者名 author-name:', kind: 'text', qualifier: 'author-name', placeholder: '姓名' },
          { key: 'authorEmail', label: '作者邮箱 author-email:', kind: 'text', qualifier: 'author-email', placeholder: 'name@example.com' },
          { key: 'committerName', label: '提交者名 committer-name:', kind: 'text', qualifier: 'committer-name', placeholder: '姓名' },
          { key: 'committerEmail', label: '提交者邮箱 committer-email:', kind: 'text', qualifier: 'committer-email', placeholder: 'name@example.com' },
        ],
      },
      {
        id: 'hash',
        title: '哈希与合并',
        items: [
          { key: 'hash', label: '提交哈希 hash:', kind: 'text', qualifier: 'hash', placeholder: '完整 SHA' },
          { key: 'parent', label: '父提交 parent:', kind: 'text', qualifier: 'parent', placeholder: '父 SHA' },
          { key: 'tree', label: '树 tree:', kind: 'text', qualifier: 'tree', placeholder: '树 SHA' },
          {
            key: 'merge', label: '合并提交 merge:', kind: 'select', qualifier: 'merge',
            options: [
              { value: 'true', label: '合并提交 (merge:true)' },
              { value: 'false', label: '非合并 (merge:false)' },
            ],
          },
        ],
      },
      {
        id: 'visibility',
        title: '可见性',
        items: [visibilityItem('visibility')],
      },
      {
        id: 'time',
        title: '时间',
        items: [
          { key: 'authorDate', label: '作者时间 author-date:', kind: 'date', qualifier: 'author-date', opDefault: '>=' },
          { key: 'committerDate', label: '提交时间 committer-date:', kind: 'date', qualifier: 'committer-date', opDefault: '>=' },
        ],
      },
      {
        id: 'sortGroup',
        title: '排序',
        items: [
          {
            key: 'sortOrder', label: '排序 sort:', kind: 'select', qualifier: 'sort',
            options: [
              { value: 'author-date-desc', label: '作者时间 新→旧' },
              { value: 'author-date-asc', label: '作者时间 旧→新' },
              { value: 'committer-date-desc', label: '提交时间 新→旧' },
              { value: 'committer-date-asc', label: '提交时间 旧→新' },
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'topics',
    label: '话题',
    icon: 'topic',
    docs: 'https://docs.github.com/zh/search-github/searching-on-github/searching-topics',
    keywordLabel: '搜索话题名称…',
    groups: [
      {
        id: 'attrs',
        title: '话题属性',
        open: true,
        items: [
          {
            key: 'isCurated', label: '精选 is:', kind: 'select', qualifier: 'is',
            options: [
              { value: 'curated', label: '精选 (is:curated)' },
              { value: 'not-curated', label: '非精选 (is:not-curated)' },
            ],
          },
          {
            key: 'isFeatured', label: '推荐 is:', kind: 'select', qualifier: 'is',
            options: [
              { value: 'featured', label: '推荐 (is:featured)' },
              { value: 'not-featured', label: '非推荐 (is:not-featured)' },
            ],
          },
          { key: 'repositories', label: '关联仓库数 repositories:', kind: 'number', qualifier: 'repositories', opDefault: '>' },
        ],
      },
      {
        id: 'time',
        title: '时间',
        items: [{ key: 'created', label: '创建 created:', kind: 'date', qualifier: 'created', opDefault: '>=' }],
      },
    ],
  },

  {
    id: 'marketplace',
    label: 'Marketplace',
    icon: 'market',
    docs: 'https://docs.github.com/zh/search-github/searching-on-github/searching-github-marketplace',
    keywordLabel: '搜索 Marketplace 应用 / Action…',
    hint: 'Marketplace 按关键词搜索，结果页可再用侧栏筛选分类、价格、类型。',
    groups: [],
  },

  {
    id: 'RegistryPackages',
    label: '软件包',
    icon: 'package',
    docs: 'https://docs.github.com/zh/search-github/searching-on-github/searching-for-packages',
    keywordLabel: '搜索软件包名称…',
    groups: [
      {
        id: 'owner',
        title: '归属范围',
        open: true,
        items: [
          { key: 'user', label: '用户 user:', kind: 'text', qualifier: 'user', placeholder: '用户名', allowNegate: true },
          { key: 'org', label: '组织 org:', kind: 'text', qualifier: 'org', placeholder: '组织名', allowNegate: true },
        ],
      },
      {
        id: 'visibility',
        title: '可见性',
        items: [visibilityItem('visibility')],
      },
    ],
  },

  {
    id: 'wikis',
    label: 'Wiki',
    icon: 'wiki',
    docs: 'https://docs.github.com/zh/search-github/searching-on-github/searching-wikis',
    keywordLabel: '搜索 Wiki 内容…',
    groups: [
      ownerBlock(),
      {
        id: 'in',
        title: '搜索位置',
        items: [
          {
            key: 'in', label: '匹配于 in:', kind: 'multiCsv', qualifier: 'in',
            options: [{ value: 'title', label: '标题' }, { value: 'body', label: '正文' }],
          },
        ],
      },
      {
        id: 'time',
        title: '时间',
        items: [{ key: 'updated', label: '更新 updated:', kind: 'date', qualifier: 'updated', opDefault: '>=' }],
      },
    ],
  },

  {
    id: 'gists',
    label: 'Gist',
    icon: 'gist',
    baseUrl: 'https://gist.github.com/search',
    docs: 'https://docs.github.com/zh/search-github/searching-on-github/searching-gists',
    keywordLabel: '搜索 Gist 内容…',
    groups: [
      {
        id: 'owner',
        title: '归属与属性',
        open: true,
        items: [
          { key: 'user', label: '用户 user:', kind: 'text', qualifier: 'user', placeholder: '用户名' },
          { key: 'stars', label: 'Star 数 stars:', kind: 'number', qualifier: 'stars', opDefault: '>' },
          { key: 'size', label: '大小 size:', kind: 'number', qualifier: 'size', opDefault: '>', unit: 'KB' },
          { key: 'anon', label: '包含匿名 (anon:true)', kind: 'toggle', qualifier: 'anon', value: 'true' },
          { key: 'forkOnly', label: '仅 fork (fork:only)', kind: 'toggle', qualifier: 'fork', value: 'only' },
        ],
      },
      {
        id: 'content',
        title: '内容筛选',
        items: [
          { key: 'filename', label: '文件名 filename:', kind: 'text', qualifier: 'filename', placeholder: '如 .bashrc' },
          { key: 'language', label: '语言 language:', kind: 'multiOr', qualifier: 'language', options: langOptions, placeholder: '输入语言后回车，可多选' },
          { key: 'extension', label: '扩展名 extension:', kind: 'text', qualifier: 'extension', placeholder: '如 coffee' },
        ],
      },
    ],
  },
];

// Map GitHub `?type=` values (and common aliases) to internal type ids.
const TYPE_PARAM_MAP = {
  repositories: 'repositories',
  Repositories: 'repositories',
  code: 'code',
  Code: 'code',
  issues: 'issues',
  Issues: 'issues',
  pullrequests: 'pullrequests',
  pullRequests: 'pullrequests',
  discussions: 'discussions',
  Discussions: 'discussions',
  users: 'users',
  Users: 'users',
  commits: 'commits',
  Commits: 'commits',
  topics: 'topics',
  Topics: 'topics',
  marketplace: 'marketplace',
  Marketplace: 'marketplace',
  wikis: 'wikis',
  Wikis: 'wikis',
  RegistryPackages: 'RegistryPackages',
  registrypackages: 'RegistryPackages',
  packages: 'RegistryPackages',
};

const SEARCH_TYPE_MAP = SEARCH_TYPES.reduce((acc, t) => {
  acc[t.id] = t;
  return acc;
}, {});

// ================= src/query-builder.js =================
// ===== query-builder.js =====
// Pure functions: turn a UI state into a GitHub search query string / URL.
// No DOM access here, so it can be unit-tested in Node.

const GHS_QUOTE_RE_EXACT = /^".*"$/s;
const GHS_QUOTE_RE_REGEX = /^\/.*\/$/s;

/** Quote a single value the way GitHub search expects. */
function quoteValue(raw) {
  if (raw === null || raw === undefined) return '';
  let v = String(raw).trim();
  if (v === '') return '';
  if (GHS_QUOTE_RE_EXACT.test(v) || GHS_QUOTE_RE_REGEX.test(v)) return v;
  if (/[\s"]/u.test(v)) {
    return '"' + v.replace(/"/g, '\\"') + '"';
  }
  return v;
}

/** Escape a value for use inside an exact-match quoted string. */
function escapeExact(raw) {
  return '"' + String(raw).replace(/\\/g, '\\\\').replace(/"/g, '\\"') + '"';
}

/** Build the `a:b` prefix for a term, honouring the negate flag. */
function applyNegate(term, key, state, isCode) {
  if (!term) return '';
  if (state && state.negated && state.negated[key]) {
    return isCode ? 'NOT ' + term : '-' + term;
  }
  return term;
}

/** Build one item's term(s) from its current value. Returns a string or ''. */
function buildItemTerm(item, value, state, isCode) {
  if (value === undefined || value === null) return '';
  const q = item.qualifier || '';
  let term = '';

  switch (item.kind) {
    case 'text':
    case 'combo': {
      const v = String(value).trim();
      if (!v) return '';
      term = q ? `${q}:${quoteValue(v)}` : quoteValue(v);
      break;
    }
    case 'select': {
      const v = String(value).trim();
      if (!v) return '';
      // quote values that contain whitespace (e.g. reason:"not planned")
      term = `${q}:${quoteValue(v)}`;
      break;
    }
    case 'multiCsv': {
      const arr = Array.isArray(value) ? value.map((v) => String(v).trim()).filter(Boolean) : [];
      if (!arr.length) return '';
      term = `${q}:${arr.join(',')}`;
      break;
    }
    case 'multiOr': {
      let vals;
      if (Array.isArray(value)) vals = value.map((v) => String(v).trim()).filter(Boolean);
      else if (value !== undefined && value !== null && String(value).trim() !== '') vals = [String(value).trim()];
      else vals = [];
      if (!vals.length) return '';
      const negPrefix = isCode ? 'NOT ' : '-';
      const negAll = !!(state && state.negated && state.negated[item.key]);
      const negList = (state && state._negValues && state._negValues[item.key]) || [];
      const terms = vals.map((v) => `${q}:${quoteValue(v)}`);
      const anyNeg = negAll || vals.some((v) => negList.indexOf(v) !== -1);
      if (anyNeg) {
        // excluding multiple values is an AND of exclusions
        return terms.map((t) => negPrefix + t).join(' ');
      }
      return terms.join(' OR ');
    }
    case 'multiRepeat': {
      const arr = Array.isArray(value) ? value.filter((x) => String(x).trim() !== '') : [];
      if (!arr.length) return '';
      const negAll = !!(state && state.negated && state.negated[item.key]);
      const negList = (state && state._negValues && state._negValues[item.key]) || [];
      const negPrefix = isCode ? 'NOT ' : '-';
      const terms = arr.map((v) => {
        const t = `${q}:${quoteValue(v)}`;
        const isNeg = negAll || negList.indexOf(String(v)) !== -1;
        return isNeg ? negPrefix + t : t;
      });
      return terms.join(' ');
    }
    case 'number': {
      const o = value || {};
      const op = o.op || item.opDefault || '>';
      const v1 = o.v1 !== undefined && o.v1 !== null ? String(o.v1).trim() : '';
      const v2 = o.v2 !== undefined && o.v2 !== null ? String(o.v2).trim() : '';
      if (op === 'range') {
        if (!v1 && !v2) return '';
        term = `${q}:${v1 || '*'}..${v2 || '*'}`;
      } else {
        if (!v1) return '';
        term = `${q}:${op === '=' ? '' : op}${v1}`;
      }
      break;
    }
    case 'date': {
      const o = value || {};
      const op = o.op || item.opDefault || '>=';
      const v1 = o.v1 ? String(o.v1).trim() : '';
      const v2 = o.v2 ? String(o.v2).trim() : '';
      if (op === 'range') {
        if (!v1 && !v2) return '';
        term = `${q}:${v1 || '*'}..${v2 || '*'}`;
      } else {
        if (!v1) return '';
        term = `${q}:${op === '=' ? '' : op}${v1}`;
      }
      break;
    }
    case 'toggle': {
      if (!value) return '';
      term = `${q}:${item.value !== undefined ? item.value : 'true'}`;
      break;
    }
    default:
      return '';
  }

  if (!term) return '';
  // multiRepeat already applied negate itself.
  if (item.kind === 'multiRepeat') return term;
  return applyNegate(term, item.key, state, isCode);
}

/** Build the keyword part (supports AND/OR/NOT + exact/regex). */
function buildKeywords(keywords) {
  if (!keywords || !Array.isArray(keywords.rows)) return '';
  const parts = [];
  keywords.rows.forEach((row, i) => {
    const raw = row && row.value !== undefined ? String(row.value).trim() : '';
    if (!raw) return;
    let token;
    if (row.mode === 'exact') token = escapeExact(raw);
    else if (row.mode === 'regex') token = '/' + raw.replace(/\//g, '\\/') + '/';
    else token = quoteValue(raw);
    // A leading NOT is meaningful (`NOT foo`); a leading AND/OR is not.
    const conn = parts.length === 0
      ? (row.connector === 'NOT' ? 'NOT' : '')
      : (row.connector || 'AND');
    parts.push(conn ? `${conn} ${token}` : token);
  });
  return parts.join(' ');
}

/** Main entry: build the full query string. */
function buildQuery(typeDef, state) {
  if (!typeDef) return '';
  const isCode = typeDef.id === 'code';
  const terms = [];

  const kw = buildKeywords(state && state.keywords);
  if (kw) terms.push(kw);

  (typeDef.groups || []).forEach((group) => {
    (group.items || []).forEach((item) => {
      const val = state && state.quals ? state.quals[item.key] : undefined;
      const term = buildItemTerm(item, val, state, isCode);
      if (term) terms.push(term);
    });
  });

  if (state && state.extra) {
    const extra = String(state.extra).trim();
    if (extra) terms.push(extra);
  }

  return terms.join(' ').replace(/\s+/g, ' ').trim();
}

/** Build the final GitHub search URL. */
function buildSearchUrl(typeDef, query, sortValue, sortOrder) {
  if (!typeDef) return 'https://github.com/search';
  const isGist = (typeDef.baseUrl || '').indexOf('gist.github.com') !== -1;
  const base = typeDef.baseUrl || 'https://github.com/search';
  const enc = encodeURIComponent(query || '');

  if (isGist) {
    return `${base}?q=${enc}`;
  }

  let url = `${base}?q=${enc}&type=${encodeURIComponent(typeDef.id)}`;
  if (sortValue && typeDef.sort && Array.isArray(typeDef.sort.options)) {
    const opt = typeDef.sort.options.find((o) => o.value === sortValue);
    if (opt && opt.value) {
      const p = typeDef.sort.param || 's';
      url += `&${p}=${encodeURIComponent(opt.value)}`;
      const order = (sortOrder === 'asc' || sortOrder === 'desc') ? sortOrder : opt.order;
      if (order) {
        const op = typeDef.sort.orderParam || 'o';
        url += `&${op}=${encodeURIComponent(order)}`;
      }
    }
  }
  return url;
}

/** Fresh, empty state. */
function createState() {
  return { keywords: { rows: [{ connector: '', value: '', mode: 'normal' }] }, quals: {}, negated: {}, sort: '', extra: '' };
}

// ===== parsing: query string -> UI state =====
// Lets the panel be re-populated from an existing GitHub search URL so the
// user can continue editing with checkboxes/inputs instead of raw text.

/** Split a query into tokens, keeping "quoted phrases" and /regex/ intact. */
function tokenizeQuery(query) {
  const s = String(query || '');
  const tokens = [];
  let i = 0;
  while (i < s.length) {
    const ch = s[i];
    if (/\s/.test(ch)) { i += 1; continue; }
    let tok = '';
    if (ch === '"') {
      tok = '"';
      i += 1;
      while (i < s.length) {
        const c = s[i];
        if (c === '\\' && i + 1 < s.length) { tok += c + s[i + 1]; i += 2; continue; }
        tok += c; i += 1;
        if (c === '"') break;
      }
      // allow `qualifier:"a b"` to be assembled below via the ":" lookback
    } else if (ch === '/') {
      tok = '/';
      i += 1;
      while (i < s.length) {
        const c = s[i];
        if (c === '\\' && i + 1 < s.length) { tok += c + s[i + 1]; i += 2; continue; }
        tok += c; i += 1;
        if (c === '/') break;
      }
    } else {
      while (i < s.length && !/\s/.test(s[i])) {
        const c = s[i];
        // a qualifier may be followed directly by a quoted phrase / regex
        if (c === ':' && (s[i + 1] === '"' || s[i + 1] === '/')) {
          tok += c; i += 1;
          const q = s[i];
          tok += q; i += 1;
          while (i < s.length) {
            const d = s[i];
            if (d === '\\' && i + 1 < s.length) { tok += d + s[i + 1]; i += 2; continue; }
            tok += d; i += 1;
            if (d === q) break;
          }
          break;
        }
        tok += c; i += 1;
      }
    }
    if (tok) tokens.push(tok);
  }
  return tokens;
}

/** Remove the wrapping quotes of a quoted value (handles \" and \\) . */
function unquote(raw) {
  const v = String(raw || '');
  if (v.length >= 2 && v[0] === '"' && v[v.length - 1] === '"') {
    return v.slice(1, -1).replace(/\\"/g, '"').replace(/\\\\/g, '\\');
  }
  if (v.length >= 2 && v[0] === '/' && v[v.length - 1] === '/') {
    return v;
  }
  return v;
}

function splitQualifier(token) {
  const idx = token.indexOf(':');
  if (idx <= 0) return null;
  const name = token.slice(0, idx);
  if (!/^[A-Za-z0-9_.+-]+$/.test(name)) return null;
  return { name: name.toLowerCase(), value: token.slice(idx + 1) };
}

/**
 * Parse a GitHub query into a UI state for the given search type.
 * Values that map onto structured fields fill `quals`/`negated`; anything that
 * cannot be represented is preserved verbatim in `state.extra` so nothing is
 * lost. The first plain terms become keyword rows.
 */
function parseQuery(typeDef, query) {
  const st = createState();
  if (!typeDef) { st.extra = String(query || '').trim(); return st; }
  const isCode = typeDef.id === 'code';
  const tokens = tokenizeQuery(query);

  // index every item by its qualifier name (may be several items per name)
  const byName = {};
  (typeDef.groups || []).forEach((g) => (g.items || []).forEach((it) => {
    const q = (it.qualifier || '').toLowerCase();
    if (!q) return;
    (byName[q] = byName[q] || []).push(it);
  }));

  const keywords = [];
  const extras = [];
  let pendingConnector = '';
  // A leading NOT applies to the NEXT term only. For code search GitHub spells
  // negation as `NOT is:fork` rather than `-is:fork`, so it must be honoured.
  let pendingNot = false;

  const isBool = (t) => t === 'AND' || t === 'OR' || t === 'NOT';

  for (let idx = 0; idx < tokens.length; idx += 1) {
    const tok = tokens[idx];
    if (isBool(tok)) {
      pendingConnector = tok;
      if (tok === 'NOT') pendingNot = true;
      continue;
    }

    let negated = pendingNot;
    pendingNot = false;
    let body = tok;
    if (body[0] === '-' && body.length > 1) { negated = true; body = body.slice(1); }
    else if (body[0] === '-' && body.length === 1) { continue; }

    const qp = splitQualifier(body);
    // `fullname:` is whitespace-sensitive in GitHub's syntax: the value is the
    // rest of the plain words (e.g. `fullname:nat friedman`), not just one token.
    if (qp && qp.name === 'fullname' && qp.value && !/\s/.test(qp.value)) {
      const parts = [qp.value];
      while (idx + 1 < tokens.length) {
        const nxt = tokens[idx + 1];
        if (isBool(nxt) || nxt[0] === '-' || splitQualifier(nxt)) break;
        parts.push(nxt);
        idx += 1;
      }
      qp.value = parts.join(' ');
    }
    if (!qp) {
      // plain search term
      const mode = /^\/.*\/$/s.test(body) ? 'regex' : (/^".*"$/s.test(body) ? 'exact' : 'normal');
      const conn = negated ? 'NOT' : pendingConnector;
      keywords.push({ connector: conn, value: unquote(body), mode });
      pendingConnector = '';
      continue;
    }

    // `sort:` is either the URL-sort option (repos/issues/users) or an in-query
    // sort item (commits/discussions). Prefer the URL-sort mapping when present.
    if (qp.name === 'sort') {
      const base = unquote(qp.value).replace(/-(asc|desc)$/i, '').toLowerCase();
      if (typeDef.sort && (typeDef.sort.options || []).some((o) => String(o.value).toLowerCase() === base)) {
        const opt = typeDef.sort.options.find((o) => String(o.value).toLowerCase() === base);
        st.sort = opt.value;
        pendingConnector = '';
        continue;
      }
    }

    // `type:pr` / `type:issue` are accepted aliases for `is:pr` / `is:issue`
    // in issue/PR search (unless the type has its own `type` field, e.g. users).
    if (qp.name === 'type' && !(byName.type && byName.type.length)) {
      const aliasVal = unquote(qp.value).toLowerCase();
      if (aliasVal === 'pr' || aliasVal === 'issue') {
        const aliasItem = (byName.is || []).find((it) => it.key === 'kindIs');
        if (aliasItem) { st.quals[aliasItem.key] = aliasVal; pendingConnector = ''; continue; }
      }
    }

    const items = byName[qp.name];
    if (!items || !items.length) {
      // unknown qualifier -> keep it verbatim so nothing is lost
      extras.push((negated ? '-' : '') + body);
      pendingConnector = '';
      continue;
    }

    const rawVal = qp.value;
    const item = items.find((it) => canConsume(it, rawVal, isCode)) || items[0];
    if (!assignItemValue(st, item, rawVal, negated)) {
      extras.push((negated ? '-' : '') + body);
    }
    pendingConnector = '';
  }

  if (keywords.length) {
    st.keywords.rows = keywords.map((k, i) => ({
      connector: i === 0 ? (k.connector === 'NOT' ? 'NOT' : '') : (k.connector || 'AND'),
      value: k.value,
      mode: k.mode,
    }));
  }
  st.extra = extras.join(' ');
  return st;
}

/** Can this item represent the given raw value? Used to disambiguate shared names. */
function canConsume(item, rawVal, isCode) {
  const val = unquote(rawVal);
  switch (item.kind) {
    case 'select':
      return (item.options || []).some((o) => String(o.value).toLowerCase() === val.toLowerCase());
    case 'toggle':
      return String(item.value).toLowerCase() === val.toLowerCase();
    case 'multiCsv':
      return val.split(',').every((v) => (item.options || []).some((o) => String(o.value).toLowerCase() === v.trim().toLowerCase()));
    case 'number':
      return /^[<>]=?/.test(val) || /\.\./.test(val) || /^\d+$/.test(val);
    case 'date':
      return /\d{4}-\d{2}-\d{2}/.test(val);
    default:
      return true;
  }
}

/** Write one parsed qualifier into the state. Returns false if it doesn't fit. */
function assignItemValue(st, item, rawVal, negated) {
  const val = unquote(rawVal);
  switch (item.kind) {
    case 'select': {
      const opt = (item.options || []).find((o) => String(o.value).toLowerCase() === val.toLowerCase());
      if (!opt) return false;
      if (negated) {
        // only offer the排除 flag when the field actually supports it
        if (!item.allowNegate) return false;
        st.negated[item.key] = true;
      }
      st.quals[item.key] = opt.value;
      return true;
    }
    case 'toggle': {
      if (String(item.value).toLowerCase() !== val.toLowerCase()) return false;
      st.quals[item.key] = true;
      if (negated) st.negated[item.key] = true;
      return true;
    }
    case 'multiCsv': {
      const arr = val.split(',').map((v) => v.trim()).filter(Boolean);
      if (!arr.length) return false;
      if (negated) return false; // `-in:name,body` has no UI form; keep verbatim
      st.quals[item.key] = arr;
      return true;
    }
    case 'multiOr': {
      const cur = st.quals[item.key];
      if (Array.isArray(cur)) cur.push(val);
      else if (cur !== undefined && cur !== null && String(cur).trim() !== '') st.quals[item.key] = [String(cur), val];
      else st.quals[item.key] = val; // keep a single value as a string (round-trips exactly)
      if (negated) {
        st._negValues = st._negValues || {};
        st._negValues[item.key] = st._negValues[item.key] || [];
        st._negValues[item.key].push(val);
      }
      return true;
    }
    case 'multiRepeat': {
      const cur = Array.isArray(st.quals[item.key]) ? st.quals[item.key] : [];
      cur.push(val);
      st.quals[item.key] = cur;
      if (negated) {
        // mixed polarity (label:a -label:b) can't be expressed by the single
        // per-field flag; remember which values were negated.
        st._negValues = st._negValues || {};
        st._negValues[item.key] = st._negValues[item.key] || [];
        st._negValues[item.key].push(val);
      }
      return true;
    }
    case 'number': {
      const m = val.match(/^(>=|<=|>|<)?(.*)$/);
      const op = m && m[1] ? m[1] : '=';
      const rest = m ? m[2] : val;
      const range = rest.split('..');
      if (range.length === 2) {
        st.quals[item.key] = { op: 'range', v1: range[0] === '*' ? '' : range[0], v2: range[1] === '*' ? '' : range[1] };
      } else {
        if (!/^-?\d+(\.\d+)?$/.test(rest)) return false;
        st.quals[item.key] = { op: op, v1: rest, v2: '' };
      }
      if (negated) st.negated[item.key] = true;
      return true;
    }
    case 'date': {
      const m = val.match(/^(>=|<=|>|<)?(.*)$/);
      const op = m && m[1] ? m[1] : '=';
      const rest = (m ? m[2] : val).split('T')[0];
      const range = rest.split('..');
      if (range.length === 2) {
        st.quals[item.key] = { op: 'range', v1: range[0] === '*' ? '' : range[0], v2: range[1] === '*' ? '' : range[1] };
      } else {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(rest)) return false;
        st.quals[item.key] = { op: op, v1: rest, v2: '' };
      }
      if (negated) st.negated[item.key] = true;
      return true;
    }
    default: {
      st.quals[item.key] = val;
      if (negated) st.negated[item.key] = true;
      return true;
    }
  }
}

/** Parse a GitHub search URL into { typeParam, query, sort }; null when not a search URL. */
function parseSearchUrl(text) {
  const s = String(text || '').trim();
  if (!s) return null;
  let u;
  try { u = new URL(s); } catch (e) { return null; }
  if (!/(^|\.)github\.com$/i.test(u.hostname)) return null;
  if (u.pathname !== '/search') return null;
  const q = u.searchParams.get('q');
  if (q == null) return null;
  return {
    typeParam: u.searchParams.get('type') || '',
    query: q,
    sort: u.searchParams.get('s') || '',
  };
}

// ================= src/regex-builder.js =================
// ===== regex-builder.js =====
// A mouse-friendly regex builder for people who don't know regex.
// Produces GitHub-code-search-compatible regex (no look-around).
//
// A "step" is one fragment of the pattern, e.g.:
//   { type: 'digit', quant: 'range', n: 1, m: 3 }  ->  \d{1,3}
//   { type: 'text', value: 'error', quant: '1' }   ->  error
//   { type: 'start' }                              ->  ^

const REGEX_TYPES = [
  { value: 'text', label: '文本（原样匹配）' },
  { value: 'any', label: '任意字符' },
  { value: 'digit', label: '数字 0-9' },
  { value: 'letter', label: '字母 a-z / A-Z' },
  { value: 'lower', label: '小写字母' },
  { value: 'upper', label: '大写字母' },
  { value: 'alnum', label: '字母或数字' },
  { value: 'word', label: '字母/数字/下划线' },
  { value: 'space', label: '空白字符' },
  { value: 'class', label: '自定义字符集合' },
  { value: 'group', label: '分组 / 或' },
  { value: 'start', label: '行首 ^' },
  { value: 'end', label: '行尾 $' },
  { value: 'boundary', label: '单词边界' },
];

const REGEX_QUANTS = [
  { value: '1', label: '1 次' },
  { value: '?', label: '0 或 1 次' },
  { value: '*', label: '0 次或更多' },
  { value: '+', label: '1 次或更多' },
  { value: 'n', label: '正好 N 次' },
  { value: 'range', label: 'N 到 M 次' },
];

// Ready-made patterns for common needs (kept GitHub-regex compatible).
const REGEX_PRESETS = [
  { label: '电子邮箱', value: '[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}' },
  { label: '网址 URL', value: 'https?://[^\\s]+' },
  { label: 'IPv4 地址', value: '\\d{1,3}\\.\\d{1,3}\\.\\d{1,3}\\.\\d{1,3}' },
  { label: '日期 YYYY-MM-DD', value: '\\d{4}-\\d{1,2}-\\d{1,2}' },
  { label: '时间 HH:MM', value: '\\d{1,2}:\\d{2}' },
  { label: '十六进制颜色', value: '#[0-9a-fA-F]{3,8}' },
  { label: '中文字符', value: '[\\u4e00-\\u9fa5]+' },
  { label: '单词 TODO', value: '\\bTODO\\b' },
  { label: '版本号 x.y.z', value: '\\d+\\.\\d+\\.\\d+' },
];

/** Escape a literal string so it matches itself in a regex. */
function escapeRegex(s) {
  return String(s == null ? '' : s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function stepToRegex(step) {
  if (!step) return '';
  const t = step.type || 'text';
  if (t === 'start') return '^';
  if (t === 'end') return '$';
  if (t === 'boundary') return '\\b';

  let core;
  switch (t) {
    case 'any': core = '.'; break;
    case 'digit': core = '\\d'; break;
    case 'word': core = '\\w'; break;
    case 'space': core = '\\s'; break;
    case 'letter': core = '[a-zA-Z]'; break;
    case 'lower': core = '[a-z]'; break;
    case 'upper': core = '[A-Z]'; break;
    case 'alnum': core = '[a-zA-Z0-9]'; break;
    case 'class': {
      const cv = String(step.value == null ? '' : step.value);
      core = cv ? '[' + cv + ']' : '';
      break;
    }
    case 'group': core = '(?:' + String(step.value == null ? '' : step.value) + ')'; break;
    case 'text':
    default:
      core = escapeRegex(step.value);
      break;
  }

  if (!core) return '';
  const q = step.quant || '1';
  if (q === '1') return core;

  // A quantifier binds to the last character only, so wrap multi-char literals.
  let base = core;
  if (t === 'text' && core.length > 1) base = '(?:' + core + ')';

  if (q === '?') return base + '?';
  if (q === '*') return base + '*';
  if (q === '+') return base + '+';
  const n = Math.max(0, parseInt(step.n, 10) || 0);
  if (q === 'n') return base + '{' + Math.max(1, n) + '}';
  if (q === 'range') {
    // An empty upper bound means "n or more" (e.g. {2,}).
    if (step.m === '' || step.m === null || step.m === undefined) {
      return base + '{' + n + ',}';
    }
    const m = Math.max(0, parseInt(step.m, 10) || 0);
    return base + '{' + n + ',' + m + '}';
  }
  return base;
}

/** Build the regex string from an ordered list of steps. */
function buildRegexFromSteps(steps) {
  if (!Array.isArray(steps)) return '';
  return steps.map(stepToRegex).join('');
}

const TYPE_LABEL = {
  text: '文本',
  any: '任意字符',
  digit: '数字',
  letter: '字母',
  lower: '小写字母',
  upper: '大写字母',
  alnum: '字母或数字',
  word: '字母/数字/下划线',
  space: '空白字符',
  class: '字符集合',
  group: '分组',
  start: '行首',
  end: '行尾',
  boundary: '单词边界',
};

function quantLabel(step) {
  const q = step.quant || '1';
  if (q === '1') return '1次';
  if (q === '?') return '0或1次';
  if (q === '*') return '0次或更多';
  if (q === '+') return '1次或更多';
  if (q === 'n') return `正好${step.n || 1}次`;
  if (q === 'range') return `${step.n || 0}到${step.m || 0}次`;
  return '';
}

/** Human-readable Chinese description, e.g. “任意字符（1次），然后 数字（1到3次）”. */
function describeSteps(steps) {
  if (!Array.isArray(steps) || !steps.length) return '（还没有片段）';
  return steps.map((s) => {
    const t = s.type || 'text';
    let label = TYPE_LABEL[t] || t;
    if (t === 'text' && s.value) label += `“${s.value}”`;
    else if (t === 'class' && s.value) label += ` [${s.value}]`;
    else if (t === 'group' && s.value) label += ` (${s.value})`;
    if (t === 'start' || t === 'end' || t === 'boundary') return label;
    return `${label}（${quantLabel(s)}）`;
  }).join('，然后 ');
}

/**
 * Best-effort conversion of an existing regex into builder steps.
 * Returns null when the pattern uses constructs the builder can't represent
 * (look-around, backreferences, ...), so the UI can fall back to raw editing.
 */
function parseRegexToSteps(pattern) {
  let s = String(pattern == null ? '' : pattern).trim();
  // tolerate surrounding slashes from the keyword UI
  if (s.length > 1 && s[0] === '/' && s[s.length - 1] === '/') s = s.slice(1, -1);
  if (!s) return [];

  const steps = [];
  let i = 0;

  const readQuant = () => {
    const c = s[i];
    if (c === '?') { i += 1; return { quant: '?' }; }
    if (c === '*') { i += 1; return { quant: '*' }; }
    if (c === '+') { i += 1; return { quant: '+' }; }
    if (c === '{') {
      const m = /^\{(\d+)(,(\d*))?\}/.exec(s.slice(i));
      if (m) {
        i += m[0].length;
        if (m[2] === undefined) return { quant: 'n', n: m[1] };
        return { quant: 'range', n: m[1], m: m[3] || '' };
      }
    }
    return null;
  };

  const pushWithQuant = (step) => {
    const q = readQuant();
    if (q) Object.assign(step, q);
    else step.quant = '1';
    steps.push(step);
  };

  while (i < s.length) {
    const c = s[i];

    if (c === '^') { steps.push({ type: 'start' }); i += 1; continue; }
    if (c === '$') { steps.push({ type: 'end' }); i += 1; continue; }

    if (c === '\\') {
      const n = s[i + 1];
      if (n === 'd') { i += 2; pushWithQuant({ type: 'digit' }); continue; }
      if (n === 'w') { i += 2; pushWithQuant({ type: 'word' }); continue; }
      if (n === 's') { i += 2; pushWithQuant({ type: 'space' }); continue; }
      if (n === 'b') { i += 2; steps.push({ type: 'boundary' }); continue; }
      if (n === undefined) return null;
      // escaped literal character (e.g. \. \+ \\)
      i += 2;
      pushWithQuant({ type: 'text', value: n });
      continue;
    }

    if (c === '.') { i += 1; pushWithQuant({ type: 'any' }); continue; }

    if (c === '[') {
      const end = s.indexOf(']', i + 1);
      if (end < 0) return null;
      const body = s.slice(i + 1, end);
      i = end + 1;
      let type = 'class';
      let value = body;
      if (body === 'a-zA-Z') { type = 'letter'; value = ''; }
      else if (body === 'a-z') { type = 'lower'; value = ''; }
      else if (body === 'A-Z') { type = 'upper'; value = ''; }
      else if (body === 'a-zA-Z0-9' || body === '0-9a-zA-Z') { type = 'alnum'; value = ''; }
      else if (body === '0-9') { type = 'digit'; value = ''; }
      pushWithQuant({ type, value, quant: '1' });
      continue;
    }

    if (c === '(') {
      let depth = 0;
      let j = i;
      for (; j < s.length; j += 1) {
        if (s[j] === '(') depth += 1;
        else if (s[j] === ')') { depth -= 1; if (depth === 0) break; }
      }
      if (j >= s.length) return null;
      let inner = s.slice(i + 1, j);
      if (inner.startsWith('?:')) inner = inner.slice(2);
      if (inner.startsWith('?')) return null; // look-around / flags unsupported
      i = j + 1;
      pushWithQuant({ type: 'group', value: inner, quant: '1' });
      continue;
    }

    if (c === '|' || c === ')') return null; // top-level alternation handled only inside groups

    // literal run
    let j = i;
    let lit = '';
    while (j < s.length && !'^$\\.[()?*+{|'.includes(s[j])) { lit += s[j]; j += 1; }
    if (!lit) return null;
    i = j;
    const q = readQuant();
    if (q && lit.length > 1) {
      // In a regex the quantifier binds to the LAST character only, so keep
      // `https?` as `http` + `s?` instead of grouping the whole word.
      steps.push({ type: 'text', value: lit.slice(0, -1), quant: '1' });
      steps.push({ type: 'text', value: lit.slice(-1), ...q });
    } else {
      steps.push({ type: 'text', value: lit, quant: '1', ...(q || {}) });
    }
  }

  return steps;
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}

/** Highlight matches of `pattern` inside `text` (safe HTML). */
function testRegex(pattern, text) {
  let re;
  try {
    re = new RegExp(pattern, 'gm');
  } catch (e) {
    return { ok: false, error: e.message };
  }
  const src = String(text == null ? '' : text);
  let out = '';
  let last = 0;
  let count = 0;
  let m;
  while ((m = re.exec(src)) !== null) {
    count += 1;
    out += escapeHtml(src.slice(last, m.index));
    out += '<mark>' + escapeHtml(m[0]) + '</mark>';
    last = m.index + m[0].length;
    if (m[0] === '') re.lastIndex += 1; // avoid an infinite loop on empty matches
    if (count > 5000) break;
  }
  out += escapeHtml(src.slice(last));
  return { ok: true, count, html: out };
}

// ================= src/date-quick.js =================
// ===== date-quick.js =====
// Turn "最近 7 天 / 本月 / 今年…" into concrete GitHub date filters.
// Pure function with an injected `now` so it is deterministic & testable.

const DATE_QUICK_OPTIONS = [
  { value: '', label: '日期快捷…' },
  { value: 'today', label: '今天' },
  { value: 'yesterday', label: '昨天' },
  { value: 'last7', label: '最近 7 天' },
  { value: 'last30', label: '最近 30 天' },
  { value: 'last90', label: '最近 90 天' },
  { value: 'thisMonth', label: '本月' },
  { value: 'lastMonth', label: '上个月' },
  { value: 'thisYear', label: '今年' },
  { value: 'lastYear', label: '去年' },
];

function fmt(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** Returns { op, v1, v2 } or null. `now` defaults to new Date(). */
function quickDateRange(key, now) {
  const base = now ? new Date(now.getTime()) : new Date();
  const today = new Date(base.getFullYear(), base.getMonth(), base.getDate());
  const daysAgo = (n) => { const d = new Date(today); d.setDate(d.getDate() - n); return d; };

  switch (key) {
    case 'today': return { op: '=', v1: fmt(today), v2: '' };
    case 'yesterday': return { op: '=', v1: fmt(daysAgo(1)), v2: '' };
    case 'last7': return { op: 'range', v1: fmt(daysAgo(6)), v2: fmt(today) };
    case 'last30': return { op: 'range', v1: fmt(daysAgo(29)), v2: fmt(today) };
    case 'last90': return { op: 'range', v1: fmt(daysAgo(89)), v2: fmt(today) };
    case 'thisMonth': return { op: 'range', v1: fmt(new Date(today.getFullYear(), today.getMonth(), 1)), v2: fmt(today) };
    case 'lastMonth': {
      const first = new Date(today.getFullYear(), today.getMonth() - 1, 1);
      const last = new Date(today.getFullYear(), today.getMonth(), 0);
      return { op: 'range', v1: fmt(first), v2: fmt(last) };
    }
    case 'thisYear': return { op: 'range', v1: fmt(new Date(today.getFullYear(), 0, 1)), v2: fmt(today) };
    case 'lastYear': return { op: 'range', v1: fmt(new Date(today.getFullYear() - 1, 0, 1)), v2: fmt(new Date(today.getFullYear() - 1, 11, 31)) };
    default: return null;
  }
}

// ================= src/history.js =================
// ===== history.js =====
// Recent-search history + favorites, persisted in localStorage.
// Pure logic with an injected storage object so it can be unit-tested.

const KEY = 'ghsa:history';
const MAX = 30;

function historyKey(type, query, sort) {
  return String(type || '') + '|' + String(query || '') + '|' + String(sort || '');
}

function createHistoryStore(storage) {
  const store = storage || { getItem() { return null; }, setItem() {}, removeItem() {} };

  function read() {
    try {
      const raw = store.getItem(KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr.filter((e) => e && e.type) : [];
    } catch (e) { return []; }
  }
  function write(arr) {
    try { store.setItem(KEY, JSON.stringify(arr.slice(0, MAX))); } catch (e) { /* storage full/blocked */ }
  }
  function list() {
    return read().sort((a, b) => ((b.pinned ? 1 : 0) - (a.pinned ? 1 : 0)) || ((b.ts || 0) - (a.ts || 0)));
  }
  function add(entry) {
    if (!entry || !entry.type) return list();
    const arr = read();
    const key = historyKey(entry.type, entry.query, entry.sort);
    const found = arr.find((e) => e.key === key);
    if (found) {
      found.ts = entry.ts || Date.now();
    } else {
      arr.push({
        key,
        type: entry.type,
        query: entry.query || '',
        sort: entry.sort || '',
        sortOrder: entry.sortOrder || '',
        ts: entry.ts || Date.now(),
        pinned: false,
      });
    }
    write(arr);
    return list();
  }
  function remove(key) {
    write(read().filter((e) => e.key !== key));
    return list();
  }
  function togglePin(key) {
    const arr = read();
    const found = arr.find((e) => e.key === key);
    if (found) found.pinned = !found.pinned;
    write(arr);
    return list();
  }
  function clearType(type, keepPinned) {
    if (!type || type === 'all') return clear(keepPinned);
    const arr = read().filter((e) => !(e.type === type && !(keepPinned && e.pinned)));
    write(arr);
    return list();
  }

  function clear(keepPinned) {
    write(keepPinned ? read().filter((e) => e.pinned) : []);
    return list();
  }
  /** Merge imported entries (dedupe by type+query+sort). */
  function importEntries(entries) {
    const arr = read();
    (Array.isArray(entries) ? entries : []).forEach((e) => {
      if (!e || !e.type) return;
      const key = historyKey(e.type, e.query, e.sort);
      const found = arr.find((x) => x.key === key);
      if (found) {
        found.ts = Math.max(found.ts || 0, e.ts || 0);
        found.pinned = !!(found.pinned || e.pinned);
      } else {
        arr.push({ key, type: e.type, query: e.query || '', sort: e.sort || '', sortOrder: e.sortOrder || '', ts: e.ts || Date.now(), pinned: !!e.pinned });
      }
    });
    write(arr);
    return list();
  }
  return { list, add, remove, togglePin, clear, clearType, importEntries };
}

// ================= src/presets.js =================
// ===== presets.js =====
// Named, user-saved searches ("presets"). Stored locally, never uploaded.

const PRESET_KEY = 'ghsa:presets';
const PRESET_MAX = 50;

function createPresetStore(storage) {
  const store = storage || { getItem() { return null; }, setItem() {}, removeItem() {} };

  function read() {
    try {
      const raw = store.getItem(PRESET_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr.filter((e) => e && e.name && e.type) : [];
    } catch (e) { return []; }
  }
  function write(arr) {
    try { store.setItem(PRESET_KEY, JSON.stringify(arr.slice(0, PRESET_MAX))); } catch (e) { /* ignore */ }
  }
  function list() {
    return read().sort((a, b) => (b.ts || 0) - (a.ts || 0));
  }
  function add(entry) {
    if (!entry || !entry.type) return list();
    const arr = read();
    const name = String(entry.name || '').trim() || '未命名预设';
    const found = arr.find((e) => e.name === name);
    if (found) {
      found.type = entry.type;
      found.query = entry.query || '';
      found.sort = entry.sort || '';
      found.sortOrder = entry.sortOrder || '';
      found.ts = entry.ts || Date.now();
    } else {
      arr.push({
        id: 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
        name,
        type: entry.type,
        query: entry.query || '',
        sort: entry.sort || '',
        sortOrder: entry.sortOrder || '',
        ts: entry.ts || Date.now(),
      });
    }
    write(arr);
    return list();
  }
  function remove(id) {
    write(read().filter((e) => e.id !== id));
    return list();
  }
  function rename(id, name) {
    const newName = String(name || '').trim();
    if (!newName) return list();
    const arr = read();
    const target = arr.find((e) => e.id === id);
    if (!target) return list();
    const clash = arr.find((e) => e.name === newName && e.id !== id);
    target.name = newName;
    target.ts = Date.now();
    write(clash ? arr.filter((e) => e.id !== clash.id) : arr);
    return list();
  }

  /** Merge imported presets (same name updates the existing one). */
  function importEntries(entries) {
    const arr = read();
    (Array.isArray(entries) ? entries : []).forEach((e) => {
      if (!e || !e.name || !e.type) return;
      const name = String(e.name);
      const found = arr.find((x) => x.name === name);
      if (found) {
        found.type = e.type;
        found.query = e.query || '';
        found.sort = e.sort || '';
        found.ts = e.ts || Date.now();
      } else {
        arr.push({
          id: 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
          name, type: e.type, query: e.query || '', sort: e.sort || '', ts: e.ts || Date.now(),
        });
      }
    });
    write(arr);
    return list();
  }
  return { list, add, remove, rename, importEntries };
}

// ================= src/config-io.js =================
// ===== config-io.js =====
// Export/import local configuration (history + saved presets) as JSON.

const CONFIG_APP = 'github-search-assistant';
const CONFIG_VERSION = 1;

function sanitizeSettings(s) {
  const out = {};
  if (!s || typeof s !== 'object') return out;
  if (s.theme === 'auto' || s.theme === 'light' || s.theme === 'dark') out.theme = s.theme;
  if (typeof s.lastType === 'string' && s.lastType) out.lastType = s.lastType;
  if (s.launcherPos && isFinite(s.launcherPos.x) && isFinite(s.launcherPos.y)) {
    out.launcherPos = { x: Number(s.launcherPos.x), y: Number(s.launcherPos.y) };
  }
  if (typeof s.launcherHidden === 'boolean') out.launcherHidden = s.launcherHidden;
  if (typeof s.historyCollapsed === 'boolean') out.historyCollapsed = s.historyCollapsed;
  if (s.sorts && typeof s.sorts === 'object' && !Array.isArray(s.sorts)) {
    const sorts = {};
    Object.keys(s.sorts).forEach((k) => { if (typeof s.sorts[k] === 'string') sorts[k] = s.sorts[k]; });
    out.sorts = sorts;
  }
  if (s.sortOrders && typeof s.sortOrders === 'object' && !Array.isArray(s.sortOrders)) {
    const so = {};
    Object.keys(s.sortOrders).forEach((k) => {
      if (s.sortOrders[k] === 'asc' || s.sortOrders[k] === 'desc') so[k] = s.sortOrders[k];
    });
    out.sortOrders = so;
  }
  if (s.groups && typeof s.groups === 'object' && !Array.isArray(s.groups)) {
    const groups = {};
    Object.keys(s.groups).forEach((k) => {
      const v = s.groups[k];
      if (v && typeof v === 'object' && !Array.isArray(v)) {
        const m = {};
        Object.keys(v).forEach((gid) => { if (typeof v[gid] === 'boolean') m[gid] = v[gid]; });
        groups[k] = m;
      }
    });
    out.groups = groups;
  }
  return out;
}

/** Build a portable config object from history, preset entries and settings. */
function buildConfig(history, presets, settings, exportedAt) {
  return {
    app: CONFIG_APP,
    configVersion: CONFIG_VERSION,
    exportedAt: exportedAt || new Date().toISOString(),
    history: Array.isArray(history) ? history : [],
    presets: Array.isArray(presets) ? presets : [],
    settings: sanitizeSettings(settings),
  };
}

/** Parse & validate a config JSON string. Returns { ok, history, presets } or { ok:false, error }. */
function parseConfig(text) {
  let obj;
  try {
    obj = JSON.parse(String(text || ''));
  } catch (e) {
    return { ok: false, error: '不是有效的 JSON 文件' };
  }
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
    return { ok: false, error: '配置文件格式不正确' };
  }
  if (obj.app !== CONFIG_APP) {
    return { ok: false, error: '这不是「GitHub 搜索助手」的配置文件' };
  }
  const history = (Array.isArray(obj.history) ? obj.history : [])
    .filter((e) => e && e.type)
    .map((e) => ({ type: e.type, query: e.query || '', sort: e.sort || '', ts: e.ts || Date.now(), pinned: !!e.pinned }));
  const presets = (Array.isArray(obj.presets) ? obj.presets : [])
    .filter((e) => e && e.name && e.type)
    .map((e) => ({ name: String(e.name), type: e.type, query: e.query || '', sort: e.sort || '', ts: e.ts || Date.now() }));
  return { ok: true, history, presets, settings: sanitizeSettings(obj.settings) };
}

/** Download a JSON file (browser only). */
function downloadJson(filename, data) {
  const text = JSON.stringify(data, null, 2);
  const blob = new Blob([text], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => { try { URL.revokeObjectURL(url); } catch (e) {} }, 1000);
}

// ================= src/validate.js =================
// ===== validate.js =====
// Detect contradictory filters and return human-readable warnings.
// Pure function: no DOM. Warnings never block the search.

function findConflicts(typeDef, state) {
  const out = [];
  if (!typeDef || !state || !state.quals) return out;
  const q = state.quals;
  const has = (k) => !!q[k];
  const id = typeDef.id;

  if (id === 'issues' || id === 'pullrequests') {
    if (has('isMerged') && has('isUnmerged')) out.push('「已合并」与「未合并」不能同时选择。');
    if (q.state === 'open' && has('isMerged')) out.push('「状态=打开」与「已合并」冲突。');
    if (has('isQueued') && has('isMerged')) out.push('「合并队列」与「已合并」冲突。');
    if (has('isDraft') && has('isMerged')) out.push('「草稿」与「已合并」冲突。');
    if (has('isLocked') && has('isUnlocked')) out.push('「已锁定」与「未锁定」不能同时选择。');
  }

  if (id === 'discussions') {
    if (has('answered') && has('unanswered')) out.push('「已回答」与「未回答」不能同时选择。');
    if (has('isLocked') && has('isUnlocked')) out.push('「已锁定」与「未锁定」不能同时选择。');
  }

  if (id === 'repositories') {
    // archived/mirror/template are booleans with a single "exclude" flag,
    // so they cannot contradict themselves. No rules needed here.
  }

  return out;
}

/** Non-blocking hints about query size/complexity (GitHub may truncate long queries). */
function findQueryWarnings(query) {
  const out = [];
  const s = String(query || '').trim();
  if (!s) return out;
  if (s.length > 256) out.push(`查询较长（${s.length} 字符），GitHub 可能会截断或返回错误。`);
  const quals = (s.match(/(^|\s)[a-z][a-z-]*:/g) || []).length;
  if (quals >= 20) out.push(`条件较多（约 ${quals} 个），建议精简，避免结果为空。`);
  return out;
}

/** Detect obviously malformed search syntax (e.g. an unclosed quote). */
function findSyntaxWarnings(query) {
  const out = [];
  const s = String(query || '');
  if (!s.trim()) return out;
  const quotes = (s.match(/"/g) || []).length;
  if (quotes % 2 !== 0) out.push('引号未闭合，GitHub 可能忽略该片段或报错。');
  return out;
}

/** Validate numeric/date field values (invalid numbers, reversed ranges). */
function findFieldWarnings(typeDef, state) {
  const out = [];
  if (!typeDef || !state || !state.quals) return out;
  (typeDef.groups || []).forEach((g) => {
    (g.items || []).forEach((it) => {
      const v = state.quals[it.key];
      if (!v || typeof v !== 'object') return;
      const isNum = it.kind === 'number';
      const isDate = it.kind === 'date';
      if (!isNum && !isDate) return;
      const name = it.label || it.qualifier || it.key;
      if (isNum) {
        if (v.v1 !== '' && v.v1 != null && isNaN(Number(v.v1))) out.push(name + ' 的数值不是有效数字。');
        if (v.op === 'range' && v.v2 !== '' && v.v2 != null && isNaN(Number(v.v2))) out.push(name + ' 的数值不是有效数字。');
        if (v.op === 'range' && v.v1 !== '' && v.v1 != null && v.v2 !== '' && v.v2 != null
          && Number(v.v1) > Number(v.v2)) out.push(name + ' 的区间起点大于终点。');
      } else if (v.op === 'range' && v.v1 && v.v2 && String(v.v1) > String(v.v2)) {
        out.push(name + ' 的日期区间起点晚于终点。');
      }
    });
  });
  return out;
}

// ================= src/highlight.js =================
// ===== highlight.js =====
// Tokenize a GitHub search query into safe HTML for syntax highlighting.
// Pure function: escapes all user text, never injects it as markup.

function escapeHtml(s) {
  return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}

function span(cls, text) {
  return '<span class="ghsa-hl-' + cls + '">' + escapeHtml(text) + '</span>';
}

function highlightQuery(text) {
  const src = String(text || '');
  if (!src) return '';
  // whitespace | key:"quoted value" | key:value | "quoted value" | bare token (may start with -)
  const re = /(\s+|[A-Za-z][A-Za-z-]*:"[^"]*"|[A-Za-z][A-Za-z-]*:\S+|"[^"]*"|-?[^\s]+)/g;
  const parts = src.match(re) || [];
  return parts.map((tok) => {
    if (/^\s+$/.test(tok)) return escapeHtml(tok);
    let neg = '';
    let t = tok;
    if (t.charAt(0) === '-') { neg = span('neg', '-'); t = t.slice(1); }

    if (/^"[^"]*"$/.test(t)) return neg + span('quote', t);
    if (t === 'AND' || t === 'OR' || t === 'NOT') return neg + span('bool', t);

    const m = t.match(/^([A-Za-z][A-Za-z-]*):([\s\S]*)$/);
    if (m) {
      const name = m[1];
      const rawVal = m[2];
      if (/^"[^"]*"$/.test(rawVal)) return neg + span('key', name + ':') + span('quote', rawVal);
      const vm = rawVal.match(/^(>=|<=|>|<|=|\.\.)?([\s\S]*)$/);
      const op = vm[1] || '';
      const val = vm[2] || '';
      return neg + span('key', name + ':') + (op ? span('op', op) : '') + (val ? span('val', val) : '');
    }

    if (/^(>=|<=|>|<|=|\.\.)$/.test(t)) return neg + span('op', t);
    return neg + escapeHtml(t);
  }).join('');
}

// ================= src/autocomplete.js =================
// ===== autocomplete.js =====
// Suggest qualifier names and common values for the raw query editor.
// Pure functions: no DOM, easy to unit-test.

/** Return the whitespace-delimited token that contains the caret. */
function getTokenAt(text, caret) {
  const s = String(text || '');
  let i = caret == null ? s.length : Math.max(0, Math.min(caret, s.length));
  let start = i;
  while (start > 0 && !/\s/.test(s.charAt(start - 1))) start -= 1;
  let end = i;
  while (end < s.length && !/\s/.test(s.charAt(end))) end += 1;
  return { start, end, token: s.slice(start, end) };
}

/**
 * Suggestions for a token. ctx = { qualifiers: string[], languages: string[], licenses: string[] }.
 * Returns full replacement tokens (including the leading '-' when negated).
 */
function getSuggestions(token, ctx) {
  ctx = ctx || {};
  const t = String(token || '');
  if (!t) return [];
  const neg = t.charAt(0) === '-';
  const body = neg ? t.slice(1) : t;
  const m = body.match(/^([A-Za-z][A-Za-z-]*):(.*)$/);

  if (!m) {
    const prefix = body.toLowerCase();
    return (ctx.qualifiers || [])
      .filter((n) => String(n).toLowerCase().indexOf(prefix) === 0)
      .slice(0, 8)
      .map((n) => (neg ? '-' : '') + n + ':');
  }

  const name = m[1];
  const value = m[2];
  const lower = value.toLowerCase();
  let pool = [];
  if (name === 'language') pool = ctx.languages || [];
  else if (name === 'license') pool = ctx.licenses || [];
  else return [];

  return pool
    .filter((v) => String(v).toLowerCase().indexOf(lower) === 0)
    .slice(0, 8)
    .map((v) => (neg ? '-' : '') + name + ':' + v);
}

/** Unique qualifier names across all search types (for name suggestions). */
function collectQualifiers(types) {
  const seen = {};
  const out = [];
  (types || []).forEach((t) => {
    (t.groups || []).forEach((g) => {
      (g.items || []).forEach((it) => {
        const q = it.qualifier;
        if (!q) return;
        const list = Array.isArray(q) ? q : [q];
        list.forEach((name) => {
          if (!seen[name]) { seen[name] = 1; out.push(name); }
        });
      });
    });
  });
  return out.sort();
}

// ================= src/changelog.js =================
// ===== changelog.js =====
// Version history used by the "what's new" dialog. Keep newest first.
// The running version comes from package.json (injected as APP_VERSION by
// build.mjs); this list is only the human-facing notes.

const CHANGELOG = [
  {
    version: '1.48.0',
    date: '2026-12-15',
    highlights: [
      '用户 / 组织主页自动识别当前范围：在 github.com/<user> 用户页打开面板自动带入 user:范围，组织主页自动带入 org:范围（通过页面 profile meta 标签确认，避免误判普通页面）。',
    ],
  },
  {
    version: '1.47.2',
    date: '2026-12-15',
    highlights: [
      'CI 稳定性加固：提交 package-lock.json，工作流改用 npm ci 与 .nvmrc（Node 22.24.0 固定），依赖不再随 npm install 漂移；未来 Node 要求变化会在 npm ci 阶段以明确的 engines 错误暴露。',
    ],
  },
  {
    version: '1.47.1',
    date: '2026-12-15',
    highlights: [
      '修复发布流水线：GitHub Actions 改用 Node 22（jsdom 31 要求 ≥22.22.2），此前固定 Node 20 导致 npm test 在加载 jsdom 时崩溃、Release 一直失败。',
      'package.json 增加 engines 约束并启用 engine-strict，README 补充开发环境 Node 版本要求。',
    ],
  },
  {
    version: '1.47.0',
    date: '2026-12-15',
    highlights: [
      '面板内按 ?（非输入状态）即可打开快捷键帮助弹层，不用去底部找链接；帮助里也补上了这条。',
    ],
  },
  {
    version: '1.46.1',
    date: '2026-12-15',
    highlights: [
      '文档：README「快捷操作」表补全近期快捷键（Ctrl/⌘+Shift+K、Shift+Enter、中键/新标签、摘要、模板、撤销、Esc 清筛选），并加 README 同步测试。',
    ],
  },
  {
    version: '1.46.0',
    date: '2026-12-15',
    highlights: [
      '「字段筛选」现在也匹配分组标题与说明：输入「时间」「标签」「许可」等词即可筛出对应分组下的全部字段。',
    ],
  },
  {
    version: '1.45.1',
    date: '2026-12-15',
    highlights: [
      '修复：切换搜索类型时清空「字段筛选」与「只看已选」视图，避免上一类型的筛选把新类型筛成「没有匹配的规则」。',
    ],
  },
  {
    version: '1.45.0',
    date: '2026-12-15',
    highlights: [
      '字段筛选框按 Esc 会先清空筛选，不会直接关闭面板；再按一次 Esc 才关闭。',
      '切换搜索类型时表单回到顶部（同类型内的规则勾选仍保留滚动位置）。',
    ],
  },
  {
    version: '1.44.0',
    date: '2026-12-14',
    highlights: [
      '配置导入/导出补齐「快速栏收起」状态：换设备/重装后快速栏的收起状态也能还原，导入时立即生效。',
    ],
  },
  {
    version: '1.43.0',
    date: '2026-12-14',
    highlights: [
      '历史/预设快速栏支持收起：点「收起」折叠成一个小按钮，再点「快速栏」展开；收起状态会记住，历史较多时更省空间。',
    ],
  },
  {
    version: '1.42.2',
    date: '2026-12-14',
    highlights: [
      '修复：导入配置后，分组展开状态与排序方向现在会立即应用到当前面板（此前仅写入本地存储，需刷新才生效）。',
    ],
  },
  {
    version: '1.42.1',
    date: '2026-12-14',
    highlights: [
      '修复：勾选规则、切换筛选等操作重渲染面板时，滚动位置不再跳回顶部。',
    ],
  },
  {
    version: '1.42.0',
    date: '2026-12-14',
    highlights: [
      '顶栏副标题随当前搜索类型显示该类型的官方提示（如代码搜索需登录、仓库搜索范围等）；类型标签也加上同样的悬浮说明。',
    ],
  },
  {
    version: '1.41.0',
    date: '2026-12-14',
    highlights: [
      '「查看官方语法文档」现在按当前搜索类型直达对应官方文档（仓库 / Issues / 用户 / 提交 / 讨论等），代码搜索仍指向专门的代码搜索语法页。',
    ],
  },
  {
    version: '1.40.0',
    date: '2026-12-14',
    highlights: [
      '代码搜索新增官方限定符 license:（按许可证过滤，常用 SPDX 可选、支持排除），覆盖文档同步。',
    ],
  },
  {
    version: '1.39.0',
    date: '2026-12-14',
    highlights: [
      'Issues / Pull requests 补齐官方限定符：has:status（有状态）、no:status（无状态）、review-involves:（参与审查）、team-review-requested-user:（团队成员待审）。',
    ],
  },
  {
    version: '1.38.0',
    date: '2026-12-14',
    highlights: [
      '底部新增可见的「新标签」按钮，一键在新标签打开搜索结果；关键词框 Shift+Enter 也可新标签打开（此前仅 Ctrl/⌘+Enter 与中键）。',
    ],
  },
  {
    version: '1.37.0',
    date: '2026-12-14',
    highlights: [
      '查询预览新增「摘要」按钮：一键复制包含搜索类型、关键词、查询语句与结果链接的文本，方便分享或记录。',
      '新增构建一致性测试：校验 dist 与根脚本一致、版本号一致、打包后无残留 import/export。',
    ],
  },
  {
    version: '1.36.0',
    date: '2026-12-14',
    highlights: [
      'PR 审查结论补上官方取值 review:none（无审查），可与 approved / changes_requested / required 一起选择。',
    ],
  },
  {
    version: '1.35.0',
    date: '2026-12-14',
    highlights: [
      '历史支持按类型清空：筛选到某个搜索类型时，清空按钮变为「清空该类型」，只删该类型的历史（仍保留收藏）。',
    ],
  },
  {
    version: '1.34.0',
    date: '2026-12-13',
    highlights: [
      '快捷键帮助弹层底部新增「官方覆盖对照」链接，方便查看每个搜索类型支持的限定符。',
      '覆盖对照文档同步补充代码 filename/extension 与 PR 团队/个人待审限定符，并新增文档一致性测试防遗漏。',
    ],
  },
  {
    version: '1.33.0',
    date: '2026-12-13',
    highlights: [
      '重置当前条件或清空某个分组后，顶部提示条会出现「撤销」，点一下即可恢复刚才的条件，避免误点丢失。',
    ],
  },
  {
    version: '1.32.0',
    date: '2026-12-13',
    highlights: [
      'Pull requests 补齐官方审查限定符：user-review-requested:（仅个人待审）与 team-review-requested:（团队待审）。',
    ],
  },
  {
    version: '1.31.0',
    date: '2026-12-13',
    highlights: [
      '代码搜索补齐官方限定符 filename:（按文件名，支持通配）与 extension:（按扩展名），并可解析/回填。',
    ],
  },
  {
    version: '1.30.0',
    date: '2026-12-13',
    highlights: [
      '配置导入/导出进一步包含：各类型的排序方向（升/降序）与分组展开/收起状态；换设备可完整还原。',
      '预设也会保存排序方向，套用预设时一并恢复。',
    ],
  },
  {
    version: '1.29.0',
    date: '2026-12-13',
    highlights: [
      '按页面路径选类型扩展：gist.github.com → Gist、/topics → 话题、/marketplace → Marketplace。',
      '历史记录会保存并恢复排序方向（升/降序），点历史即可回到当时的排序方式。',
    ],
  },
  {
    version: '1.28.0',
    date: '2026-12-13',
    highlights: [
      '排序支持升序/降序切换：排序选项旁新增「↓ 降序 / ↑ 升序」，按类型记住；URL 正确带上 o=desc / o=asc，也能从结果页 URL 读回。',
    ],
  },
  {
    version: '1.27.0',
    date: '2026-12-13',
    highlights: [
      '预设支持重命名：预设 chip 上点 ✎ 即可改名（与已有同名预设合并），不用删掉重建。',
      '移动端输入优化：关键词框回车键显示「搜索」、关闭自动大写/纠错；数字字段弹出数字键盘。',
    ],
  },
  {
    version: '1.26.0',
    date: '2026-12-13',
    highlights: [
      '记住分组展开/收起状态：你对每个搜索类型各分组的展开设置会保存，下次打开保持一致。',
      '应用历史/预设/模板后显示「已应用」轻提示，操作有反馈。',
    ],
  },
  {
    version: '1.25.0',
    date: '2026-12-13',
    highlights: [
      '新增数值/日期校验：数值非数字、区间起点大于终点、日期区间倒置时给出提示，避免搜出空结果。',
      '搜索类型标签显示已选条件数徽标，切换类型时一眼看出哪些类型已设置过滤。',
    ],
  },
  {
    version: '1.24.0',
    date: '2026-12-13',
    highlights: [
      '新增全局快捷键 Ctrl/⌘ + Shift + K：在 GitHub 任意页面直接打开搜索面板。',
      '规则分组支持「展开全部 / 收起全部」，长表单可一键铺开或收起。',
    ],
  },
  {
    version: '1.23.0',
    date: '2026-12-13',
    highlights: [
      '粘贴查询语句自动解析：把 `is:issue is:open label:bug` 之类查询粘到关键词框，自动拆成各字段，并根据 is:pr/is:issue/is:discussion 推断搜索类型。',
      '历史 chip 显示紧凑相对时间（刚刚 / 5m / 2h / 3d），一眼看出搜索新旧。',
    ],
  },
  {
    version: '1.22.0',
    date: '2026-12-12',
    highlights: [
      '配置导入/导出现在包含全部偏好设置：主题、上次搜索类型、悬浮图标位置与隐藏状态、各类型排序；换设备/重装可完整恢复。',
      '导入时会校验并过滤无效设置，避免损坏配置影响面板。',
    ],
  },
  {
    version: '1.21.0',
    date: '2026-12-12',
    highlights: [
      '新增「只看已选」视图：字段筛选栏一键只显示已设置的条件，复杂表单一目了然，再点恢复。',
      '历史支持关键词搜索：历史较多时出现搜索框，按内容即时过滤（输入时保持焦点）。',
    ],
  },
  {
    version: '1.20.0',
    date: '2026-12-12',
    highlights: [
      '搜索框识别更耐改版：新增 data-testid 系列选择器（global-nav / search-button / search-input），降低 GitHub 改版导致失效的概率。',
      '中键点击「搜索」按钮可直接在新标签打开结果（与 Ctrl/⌘+Enter 一致）。',
    ],
  },
  {
    version: '1.19.0',
    date: '2026-12-12',
    highlights: [
      '新增「快捷键」帮助面板：底部点「快捷键」查看键盘操作与悬浮图标手势。',
      '查询预览显示字符数（N 字符），超过 256 字符标红提醒可能被 GitHub 截断。',
    ],
  },
  {
    version: '1.18.0',
    date: '2026-12-12',
    highlights: [
      '粘贴 GitHub 搜索链接自动解析：在关键词框粘贴 `/search?q=...&type=...&s=...`，自动切换搜索类型并填入关键词、限定符与排序。',
    ],
  },
  {
    version: '1.17.0',
    date: '2026-12-12',
    highlights: [
      '面板底部新增「GitHub」「GreasyFork」链接，一键跳到项目仓库与油猴子安装/更新页；脚本元数据补充 homepage / source / website。',
    ],
  },
  {
    version: '1.16.0',
    date: '2026-12-12',
    highlights: [
      '新增「搜索模板库」：面板底部点「模板」，按 仓库 / Issues / Pull requests / 代码 / 讨论 / 用户 / 提交 分类，一键套用常见查询再微调。',
      '修复：使用「规则字段筛选」时，自动展开匹配到字段的分组，避免匹配项藏在折叠的分组里。',
    ],
  },
  {
    version: '1.15.0',
    date: '2026-12-12',
    highlights: [
      '按页面路径自动选类型：在仓库的 Issues / Pull requests / Discussions / Commits 页面打开面板时，自动切到对应搜索类型。',
      '记住每种类型的排序：你为某类型选择的排序会保存，下次打开该类型自动沿用。',
    ],
  },
  {
    version: '1.14.0',
    date: '2026-12-12',
    highlights: [
      '搜索类型标签支持 Home / End 键快速跳到第一个 / 最后一个类型（配合左右方向键）。',
      '新增未闭合引号提示：查询里有多余的引号时给出提示，避免被 GitHub 忽略或报错。',
    ],
  },
  {
    version: '1.13.0',
    date: '2026-12-12',
    highlights: [
      '分组已选计数与一键清空：每个规则分组标题右侧显示本组已选条件数，并可直接「清空」本组，其他分组不受影响。',
    ],
  },
  {
    version: '1.12.0',
    date: '2026-12-12',
    highlights: [
      '记住上次搜索类型：下次打开面板自动回到你上次用的类型（仓库/代码/Issues…），不用每次重选。',
      'Ctrl/⌘ + Enter 新标签打开搜索：在当前页按快捷键即可把结果在新标签打开，不离开当前页面。',
    ],
  },
  {
    version: '1.11.0',
    date: '2026-12-12',
    highlights: [
      '新增「规则字段筛选」：面板顶部搜索框输入关键词（如 stars、日期、license）即可过滤规则字段，无匹配时给出提示，点 × 清除。',
      '性能优化：缓存补全用的限定符列表，减少每次输入的全量遍历，打字更顺滑。',
    ],
  },
  {
    version: '1.10.0',
    date: '2026-12-12',
    highlights: [
      '主题可手动切换：面板底部「主题：自动 / 浅色 / 深色」，选择会保存；「自动」模式实时跟随 GitHub 页面主题变化。',
      '健壮性与兼容性加固：新增全类型空状态、异常/超长输入、URL 编码等测试，并加入 API 兼容守卫（不使用 :has 伪类、structuredClone、randomUUID）。',
    ],
  },
  {
    version: '1.9.0',
    date: '2026-12-11',
    highlights: [
      '手改框新增自动补全：输入 `rep` / `language:py` 等会弹出建议，↑↓ 选择、Tab/Enter 选中、Esc 关闭；支持限定符名称与语言/License 值。',
      'README 新增「常用示例」库（14 条场景化查询，可直接粘贴到手改框）。',
    ],
  },
  {
    version: '1.8.0',
    date: '2026-12-11',
    highlights: [
      '手改语法高亮：手改框下方新增只读高亮预览（限定符、AND/OR/NOT、否定、引号、比较符分色），顶部查询预览也升级为细粒度高亮。',
      '无障碍改进：打开面板时背景页面自动 inert / aria-hidden，关闭后恢复，键盘与读屏焦点不会跑到背景。',
    ],
  },
  {
    version: '1.7.0',
    date: '2026-12-11',
    highlights: [
      '搜索历史增强：顶部「快速」栏支持按类型筛选，超过 12 条时可用「更多 / 收起」展开全部（最多 30 条）。',
      '新增查询复杂度提示：查询超过 256 字符或条件过多时，面板顶部给出提示（不阻止搜索）。',
    ],
  },
  {
    version: '1.6.0',
    date: '2026-12-11',
    highlights: [
      '悬浮图标可拖动：按住鼠标/手指拖到任意位置，位置本地保存、刷新后恢复；窗口缩放自动约束不越界，拖动不会误打开面板。',
      '悬浮图标可隐藏/显示：右键（移动端长按）图标可选「隐藏图标 / 重置位置」；面板底部也有「隐藏图标 / 显示图标」切换，隐藏后仍可用搜索框或 `/` 打开。',
    ],
  },
  {
    version: '1.5.0',
    date: '2026-12-11',
    highlights: [
      '语言支持「多选 OR」：输入多个语言（回车添加），自动生成 `language:Python OR language:Go`；单选行为保持不变，并提供语言建议。',
      '新增「空状态引导」：没有历史/预设时，面板顶部显示 3 个可点击示例（热门 Python 仓库 / 待我审的 PR / 好上手的 issue）。',
    ],
  },
  {
    version: '1.4.0',
    date: '2026-12-11',
    highlights: [
      '新增「配置导入/导出」：把搜索历史与预设导出为 JSON，换设备/重装可一键导入（自动合并去重，损坏文件给出提示）。',
      '新增「冲突校验提示」：同时选择「已合并 + 未合并」「状态=打开 + 已合并」等矛盾条件时，面板顶部显示黄色警告（不阻止搜索）。',
    ],
  },
  {
    version: '1.3.0',
    date: '2026-12-11',
    highlights: [
      '新增「搜索预设」：把当前条件组合命名保存，顶部「快速」栏一键调出、可删除，重复搜索不用重新点。',
      '新增「数值快捷」：Star / Fork / 关注 / 评论 / 反应等数值旁提供 >100、>1000、>10000 等一键填充。',
    ],
  },
  {
    version: '1.2.0',
    date: '2026-12-11',
    highlights: [
      '新增「搜索历史」：自动记录最近搜索（本地保存），可一键复用、★收藏、删除、清空。',
      '新增日期「可视化快捷」：今天 / 昨天 / 最近7·30·90天 / 本月 / 上月 / 今年 / 去年，点一下就自动填好日期范围。',
      '新增「复制搜索链接」，并可点击底部「N 项条件」一键清空所有条件。',
    ],
  },
  {
    version: '1.1.1',
    date: '2026-12-11',
    highlights: [
      '新增自动更新配置：脚本内置 @updateURL/@downloadURL 指向 GitHub，从 GitHub 安装的用户可自动接收新版本。',
      '新增一键发版脚本（npm run release）与 GitHub Actions：打 tag 即自动构建、测试并生成 Release。',
    ],
  },
  {
    version: '1.1.0',
    date: '2026-12-11',
    highlights: [
      '新增「可视化正则编辑器」：切到「正则」自动展开，鼠标按「片段 + 次数」拼装，带常用正则预设与示例高亮测试，不懂正则也能用。',
      '搜索后再次点击搜索框会自动回填上次的搜索条件（关键词、限定符、排除项、排序均可还原）。',
      '新增「软件包」搜索类型（共 12 种），并补齐 Gist / 讨论 / 用户 / 提交 / Wiki 等官方限定符。',
      '在仓库页 / 组织页打开时自动带入当前范围（repo: / org:），底部显示「N 项条件」，新增移动端自适应布局。',
      '修复：面板内输入字母被 GitHub 快捷键吞掉、手改框输入即关闭/抢焦点、reason:"not planned" 缺引号、fullname 空格值等。',
    ],
  },
  {
    version: '1.0.0',
    date: '2026-11-26',
    highlights: [
      '首个版本：点击 GitHub 搜索框弹出可视化面板，覆盖仓库/代码/Issues/PR 等搜索类型。',
      '实时查询预览、普通/精确/正则关键词、AND/OR/NOT、规则排除、深浅色自适应、Shadow DOM 样式隔离。',
    ],
  },
];

/** Semver-ish compare. Returns 1 if a>b, -1 if a<b, 0 if equal. */
function compareVersions(a, b) {
  const pa = String(a || '0').replace(/^v/i, '').split('.').map((n) => parseInt(n, 10) || 0);
  const pb = String(b || '0').replace(/^v/i, '').split('.').map((n) => parseInt(n, 10) || 0);
  const len = Math.max(pa.length, pb.length);
  for (let i = 0; i < len; i += 1) {
    const x = pa[i] || 0;
    const y = pb[i] || 0;
    if (x > y) return 1;
    if (x < y) return -1;
  }
  return 0;
}

function currentVersion() {
  if (typeof APP_VERSION !== 'undefined' && APP_VERSION) return APP_VERSION;
  return (CHANGELOG[0] && CHANGELOG[0].version) || '0.0.0';
}

/**
 * Entries worth showing: when there's no previous version (first run of a
 * versioned build) show only the latest notes; otherwise every version newer
 * than lastVersion up to current.
 */
function entriesToShow(lastVersion, current) {
  const cur = current || currentVersion();
  if (!lastVersion) {
    const latest = CHANGELOG.find((e) => e.version === cur) || CHANGELOG[0];
    return latest ? [latest] : [];
  }
  return CHANGELOG.filter((e) => (
    compareVersions(e.version, lastVersion) > 0 && compareVersions(e.version, cur) <= 0
  ));
}

// ================= src/ui.js =================
// ===== ui.js =====
// Builds the modal UI inside a Shadow DOM and wires it to the query builder.
// Depends (after build concatenation) on: CSS, SEARCH_TYPES, SEARCH_TYPE_MAP,
// buildQuery, buildSearchUrl, createState.

const ICONS = {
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

function mountAssistant(options) {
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

// ================= src/main.js =================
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

})();
