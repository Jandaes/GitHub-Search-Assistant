// ===== styles.js =====
// CSS injected into the shadow root. Scoped, theme-aware (light/dark).

export const CSS = `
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
