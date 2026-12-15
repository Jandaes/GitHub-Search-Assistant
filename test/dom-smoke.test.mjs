import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { JSDOM } from 'jsdom';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const code = readFileSync(resolve(root, 'github-search-assistant.user.js'), 'utf8');
const CUR_VERSION = (code.match(/@version\s+([0-9.]+)/) || [])[1] || '0.0.0';

function makeDom(url = 'https://github.com/') {
  const html = `<!doctype html><html data-color-mode="light"><head></head><body>
    <header class="AppHeader"><div role="search"><button class="header-search-button" aria-label="Search GitHub">Search</button></div></header>
    <main id="main"><input name="q" id="search-input"><input name="q2" id="in-page-search"></main>
  </body></html>`;
  const dom = new JSDOM(html, { runScripts: 'outside-only', pretendToBeVisual: true, url });
  const w = dom.window;
  w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
  return dom;
}

function openViaHeader(window) {
  const shadow = window.document.getElementById('ghsa-host').shadowRoot;
  window.document.querySelector('.header-search-button')
    .dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  return shadow;
}

test('userscript mounts, launcher + modal open on header search click', () => {
  const dom = makeDom();
  const { window } = dom;
  window.eval(code);
  const host = window.document.getElementById('ghsa-host');
  assert.ok(host, 'host element created');
  const shadow = host.shadowRoot;
  assert.ok(shadow, 'shadow root attached');
  assert.ok(shadow.querySelector('.ghsa-launcher'), 'floating launcher exists');
  const overlay = openViaHeader(window).querySelector('.ghsa-overlay');
  assert.equal(overlay.style.display, 'flex', 'overlay opens');
  assert.ok(shadow.querySelectorAll('.ghsa-tab').length >= 8, 'tabs rendered');
  assert.ok(shadow.querySelector('.ghsa-preview-code'), 'preview rendered');
  assert.ok(shadow.querySelector('.ghsa-kw-input'), 'keyword input rendered');
});

test('keyword input updates live preview', () => {
  const dom = makeDom();
  const { window } = dom;
  window.eval(code);
  const shadow = openViaHeader(window);
  const kw = shadow.querySelector('.ghsa-kw-input');
  kw.value = 'machine learning';
  kw.dispatchEvent(new window.Event('input', { bubbles: true }));
  assert.match(shadow.querySelector('.ghsa-preview-code').textContent, /machine learning/);
});

test('repository in: chips add qualifier to preview', () => {
  const dom = makeDom();
  const { window } = dom;
  window.eval(code);
  const shadow = openViaHeader(window);
  const nameChip = [...shadow.querySelectorAll('.ghsa-chip')].find((c) => c.textContent === '名称');
  assert.ok(nameChip, 'name chip exists');
  nameChip.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  assert.match(shadow.querySelector('.ghsa-preview-code').textContent, /in:name/);
});

test('switching to code tab renders path/symbol fields', () => {
  const dom = makeDom();
  const { window } = dom;
  window.eval(code);
  const shadow = openViaHeader(window);
  const codeTab = [...shadow.querySelectorAll('.ghsa-tab')].find((t) => /代码/.test(t.textContent));
  assert.ok(codeTab, 'code tab exists');
  codeTab.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  const labels = [...shadow.querySelectorAll('.ghsa-field-label')].map((n) => n.textContent).join('|');
  assert.match(labels, /path:/);
  assert.match(labels, /symbol:/);
});

test('pressing / opens the modal when not editing', () => {
  const dom = makeDom();
  const { window } = dom;
  window.eval(code);
  const shadow = window.document.getElementById('ghsa-host').shadowRoot;
  window.document.body.dispatchEvent(new window.KeyboardEvent('keydown', { key: '/', bubbles: true, cancelable: true }));
  assert.equal(shadow.querySelector('.ghsa-overlay').style.display, 'flex');
});

test('clicks on in-page search inputs (incl. #search-input) are NOT hijacked', () => {
  const dom = makeDom();
  const { window } = dom;
  window.eval(code);
  const shadow = window.document.getElementById('ghsa-host').shadowRoot;
  // The real GitHub in-page field historically uses id="search-input"; it lives
  // in <main>, NOT the header, so it must keep native behaviour.
  const targets = [
    window.document.getElementById('search-input'),
    window.document.getElementById('in-page-search'),
  ];
  for (const t of targets) {
    const ev = new window.MouseEvent('click', { bubbles: true, cancelable: true });
    t.dispatchEvent(ev);
    const ov = shadow.querySelector('.ghsa-overlay');
    assert.ok(!ov || ov.style.display !== 'flex', 'in-page input must not open the modal');
    assert.equal(ev.defaultPrevented, false, 'in-page input click must not be prevented');
  }
});

test('a #search-input that IS inside the header is still hijacked', () => {
  const dom = makeDom();
  const { window } = dom;
  // add a header-scoped input with the classic id
  const hdr = window.document.querySelector('.AppHeader');
  const input = window.document.createElement('input');
  input.id = 'search-input';
  hdr.appendChild(input);
  window.eval(code);
  const shadow = window.document.getElementById('ghsa-host').shadowRoot;
  const ev = new window.MouseEvent('click', { bubbles: true, cancelable: true });
  input.dispatchEvent(ev);
  assert.equal(ev.defaultPrevented, true, 'header search input should be intercepted');
  assert.equal(shadow.querySelector('.ghsa-overlay').style.display, 'flex');
});

test('footer: copy button has a text label and docs link points to official syntax', () => {
  const dom = makeDom();
  const { window } = dom;
  window.eval(code);
  const shadow = openViaHeader(window);

  // 1) the copy button must have visible text (not icon-only)
  const copyBtn = [...shadow.querySelectorAll('.ghsa-toggle-raw')].find((b) => /复制/.test(b.textContent));
  assert.ok(copyBtn, 'copy button shows 复制 text');

  // 2) docs link is a real hyperlink to the official syntax page
  const link = shadow.querySelector('.ghsa-docs-link');
  assert.ok(link, 'docs link exists');
  assert.match(link.getAttribute('href'), /^https:\/\/docs\.github\.com\/zh\/search-github\//);

  // 3) on the code tab it points to the code-search syntax page
  const codeTab = [...shadow.querySelectorAll('.ghsa-tab')].find((t) => /代码/.test(t.textContent));
  codeTab.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  assert.equal(link.getAttribute('href'),
    'https://docs.github.com/zh/search-github/github-code-search/understanding-github-code-search-syntax');
});

test('手改 raw editor: typing (incl "/") keeps it open and keeps focus', () => {
  const dom = makeDom();
  const { window } = dom;
  window.eval(code);
  const shadow = openViaHeader(window);
  const hand = [...shadow.querySelectorAll('.ghsa-toggle-raw')].find((b) => b.textContent === '手改');
  hand.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  const rawWrap = shadow.querySelector('.ghsa-raw-wrap');
  const raw = shadow.querySelector('.ghsa-raw');
  assert.ok(rawWrap.classList.contains('show'), 'raw editor opened');
  raw.focus();
  for (const ch of ['a', 'b', '/', 'c']) {
    raw.value += ch;
    raw.dispatchEvent(new window.Event('input', { bubbles: true }));
    raw.dispatchEvent(new window.KeyboardEvent('keydown', { key: ch, bubbles: true, cancelable: true, composed: true }));
  }
  assert.ok(rawWrap.classList.contains('show'), 'raw editor still open after typing');
  assert.equal(shadow.querySelector('.ghsa-overlay').style.display, 'flex', 'modal still open');
  assert.equal(shadow.activeElement, raw, 'focus stays inside the raw editor');
  assert.match(shadow.querySelector('.ghsa-preview-code').textContent, /ab\/c/);
});

test('re-open while already open must not clear manual edit / close raw editor', () => {
  const dom = makeDom();
  const { window } = dom;
  window.eval(code);
  const shadow = openViaHeader(window);
  const hand = [...shadow.querySelectorAll('.ghsa-toggle-raw')].find((b) => b.textContent === '手改');
  hand.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  const raw = shadow.querySelector('.ghsa-raw');
  raw.value = 'my query';
  raw.dispatchEvent(new window.Event('input', { bubbles: true }));
  // simulate a stray/duplicate open while the panel is already open
  window.__GHSA__.open();
  assert.ok(shadow.querySelector('.ghsa-raw-wrap').classList.contains('show'), 'raw editor stays open');
  assert.match(shadow.querySelector('.ghsa-preview-code').textContent, /my query/);
  assert.equal(shadow.querySelector('.ghsa-overlay').style.display, 'flex', 'still open');
});

test('keystrokes inside the panel do not leak to document-level shortcuts (GitHub "s"/"t"/"g")', () => {
  const dom = makeDom();
  const { window } = dom;
  window.eval(code);
  const shadow = openViaHeader(window);
  let leaked = 0;
  // GitHub-style global shortcut listener (bubble phase on document)
  window.document.addEventListener('keydown', () => { leaked += 1; }, false);
  const kw = shadow.querySelector('.ghsa-kw-input');
  kw.focus();
  kw.dispatchEvent(new window.KeyboardEvent('keydown', { key: 's', bubbles: true, cancelable: true, composed: true }));
  assert.equal(leaked, 0, 'keydown inside the panel must not reach document (would let GitHub eat the letter)');
});

test('Escape still closes the panel from inside a field', () => {
  const dom = makeDom();
  const { window } = dom;
  window.eval(code);
  const shadow = openViaHeader(window);
  const kw = shadow.querySelector('.ghsa-kw-input');
  kw.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true, composed: true }));
  assert.equal(shadow.querySelector('.ghsa-overlay').style.display, 'none', 'Escape closes');
});

test('clicking the search box on /search?q=... refills the panel fields', () => {
  const dom = makeDom();
  const { window } = dom;
  window.history.replaceState({}, '',
    '/search?q=' + encodeURIComponent('"machine learning" stars:>1000 language:Python -license:gpl-3.0 in:name,description')
    + '&type=repositories&s=stars&o=desc');
  window.eval(code);
  const shadow = openViaHeader(window);
  const preview = shadow.querySelector('.ghsa-preview-code').textContent;
  assert.match(preview, /machine learning/);
  assert.match(preview, /stars:>1000/);
  assert.match(preview, /language:Python/);
  assert.match(preview, /-license:gpl-3\.0/);
  // structured fields really are populated (not just raw text)
  assert.equal(shadow.querySelector('.ghsa-kw-input').value, 'machine learning');
  const lang = [...shadow.querySelectorAll('.ghsa-field')]
    .find((f) => /language:/.test(f.querySelector('.ghsa-field-label').textContent));
  assert.match(lang.textContent, /Python/, 'language value restored as a tag');
  assert.ok(shadow.querySelector('.ghsa-negate.on'), 'negation restored');
  assert.equal(shadow.querySelector('.ghsa-sort-row select').value, 'stars');
});

test('refill switches to the right tab from ?type=', () => {
  const dom = makeDom();
  const { window } = dom;
  window.history.replaceState({}, '', '/search?q=' + encodeURIComponent('useEffect repo:facebook/react') + '&type=code');
  window.eval(code);
  const shadow = openViaHeader(window);
  assert.match(shadow.querySelector('.ghsa-tab.active').textContent, /代码/);
  assert.match(shadow.querySelector('.ghsa-preview-code').textContent, /repo:facebook\/react/);
});

test('opening on a plain page (no ?q=) still starts empty', () => {
  const dom = makeDom();
  const { window } = dom;
  window.eval(code);
  const shadow = openViaHeader(window);
  assert.equal(shadow.querySelector('.ghsa-kw-input').value, '');
  assert.match(shadow.querySelector('.ghsa-preview-code').textContent, /在下方选择规则/);
});

test('after refill, editing a field keeps the parsed values and updates the query', () => {
  const dom = makeDom();
  const { window } = dom;
  window.history.replaceState({}, '', '/search?q=' + encodeURIComponent('cats stars:>100') + '&type=repositories');
  window.eval(code);
  const shadow = openViaHeader(window);
  const stars = [...shadow.querySelectorAll('.ghsa-field')]
    .find((f) => /stars:/.test(f.querySelector('.ghsa-field-label').textContent));
  const num = stars.querySelector('input[type="number"]');
  assert.equal(num.value, '100');
  num.value = '500';
  num.dispatchEvent(new window.Event('input', { bubbles: true }));
  const preview = shadow.querySelector('.ghsa-preview-code').textContent;
  assert.match(preview, /stars:>500/);
  assert.match(preview, /cats/, 'keyword from the URL is preserved');
});

test('opening on a repository page scopes the search to that repo', () => {
  const dom = makeDom('https://github.com/facebook/react');
  const { window } = dom;
  window.eval(code);
  const shadow = openViaHeader(window);
  assert.match(shadow.querySelector('.ghsa-preview-code').textContent, /repo:facebook\/react/);
  assert.notEqual(shadow.querySelector('.ghsa-scope').style.display, 'none', 'scope bar visible');
  assert.match(shadow.querySelector('.ghsa-scope-value').textContent, /repo:facebook\/react/);
  // removing the scope clears the qualifier
  shadow.querySelector('.ghsa-scope-clear').dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  assert.doesNotMatch(shadow.querySelector('.ghsa-preview-code').textContent, /repo:facebook\/react/);
  assert.equal(shadow.querySelector('.ghsa-scope').style.display, 'none');
});

test('opening on an organization page scopes the search to that org', () => {
  const dom = makeDom('https://github.com/orgs/github');
  const { window } = dom;
  window.eval(code);
  const shadow = openViaHeader(window);
  assert.match(shadow.querySelector('.ghsa-preview-code').textContent, /org:github/);
});

test('active-condition counter updates and resets', () => {
  const dom = makeDom();
  const { window } = dom;
  window.eval(code);
  const shadow = openViaHeader(window);
  const count = shadow.querySelector('.ghsa-count');
  assert.match(count.textContent, /未设条件/);
  const kw = shadow.querySelector('.ghsa-kw-input');
  kw.value = 'abc';
  kw.dispatchEvent(new window.Event('input', { bubbles: true }));
  assert.match(count.textContent, /1 项条件/);
  const reset = [...shadow.querySelectorAll('.ghsa-btn')].find((b) => b.textContent === '重置');
  reset.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  assert.match(shadow.querySelector('.ghsa-count').textContent, /未设条件/);
});

test('软件包 (Packages) tab renders its official qualifiers', () => {
  const dom = makeDom();
  const { window } = dom;
  window.eval(code);
  const shadow = openViaHeader(window);
  const tab = [...shadow.querySelectorAll('.ghsa-tab')].find((t) => /软件包/.test(t.textContent));
  assert.ok(tab, 'packages tab exists');
  tab.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  const labels = [...shadow.querySelectorAll('.ghsa-field-label')].map((n) => n.textContent).join('|');
  assert.match(labels, /user:/);
  assert.match(labels, /org:/);
  assert.match(labels, /可见性/);
});

test('switching a keyword to 正则 opens the visual regex builder', () => {
  const dom = makeDom();
  const { window } = dom;
  window.eval(code);
  const shadow = openViaHeader(window);
  const mode = shadow.querySelector('.ghsa-kw-row select.ghsa-select');
  mode.value = 'regex';
  mode.dispatchEvent(new window.Event('change', { bubbles: true }));
  assert.ok(shadow.querySelector('.ghsa-rb'), 'builder panel opens');
  assert.ok(shadow.querySelector('.ghsa-rb-step'), 'has at least one step');
  assert.ok(shadow.querySelector('.ghsa-rb-toggle.on'), 'toggle shows active');
});

test('building with the mouse writes the regex into the keyword input', () => {
  const dom = makeDom();
  const { window } = dom;
  window.eval(code);
  const shadow = openViaHeader(window);
  const mode = shadow.querySelector('.ghsa-kw-row select.ghsa-select');
  mode.value = 'regex';
  mode.dispatchEvent(new window.Event('change', { bubbles: true }));

  const typeSel = shadow.querySelector('.ghsa-rb-step .ghsa-rb-type');
  typeSel.value = 'digit';
  typeSel.dispatchEvent(new window.Event('change', { bubbles: true }));

  const quant = shadow.querySelector('.ghsa-rb-step .ghsa-rb-quant');
  quant.value = 'range';
  quant.dispatchEvent(new window.Event('change', { bubbles: true }));

  assert.equal(shadow.querySelector('.ghsa-kw-input').value, '\\d{1,3}');
  assert.match(shadow.querySelector('.ghsa-rb-desc').textContent, /数字（1到3次）/);
});

test('regex presets populate the input and the builder steps', () => {
  const dom = makeDom();
  const { window } = dom;
  window.eval(code);
  const shadow = openViaHeader(window);
  const mode = shadow.querySelector('.ghsa-kw-row select.ghsa-select');
  mode.value = 'regex';
  mode.dispatchEvent(new window.Event('change', { bubbles: true }));
  const preset = shadow.querySelector('.ghsa-rb-preset');
  preset.value = '[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}';
  preset.dispatchEvent(new window.Event('change', { bubbles: true }));
  assert.equal(shadow.querySelector('.ghsa-kw-input').value, '[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}');
  assert.ok(shadow.querySelectorAll('.ghsa-rb-step').length >= 3, 'preset parsed into multiple steps');
});

test('live tester highlights matches and escapes HTML', () => {
  const dom = makeDom();
  const { window } = dom;
  window.eval(code);
  const shadow = openViaHeader(window);
  const mode = shadow.querySelector('.ghsa-kw-row select.ghsa-select');
  mode.value = 'regex';
  mode.dispatchEvent(new window.Event('change', { bubbles: true }));
  const typeSel = shadow.querySelector('.ghsa-rb-step .ghsa-rb-type');
  typeSel.value = 'digit';
  typeSel.dispatchEvent(new window.Event('change', { bubbles: true }));
  const quant = shadow.querySelector('.ghsa-rb-step .ghsa-rb-quant');
  quant.value = '+';
  quant.dispatchEvent(new window.Event('change', { bubbles: true }));
  const ta = shadow.querySelector('.ghsa-rb-test');
  ta.value = 'a 12 <b> 345';
  ta.dispatchEvent(new window.Event('input', { bubbles: true }));
  const out = shadow.querySelector('.ghsa-rb-out');
  assert.match(out.textContent, /2 处匹配/);
  assert.equal(out.querySelectorAll('mark').length, 2);
  assert.match(out.innerHTML, /&lt;b&gt;/, 'sample HTML is escaped');
  assert.doesNotMatch(out.innerHTML, /<b>/);
});

test('showChangelog API renders a versioned changelog dialog', () => {
  const dom = makeDom();
  const { window } = dom;
  window.eval(code);
  window.__GHSA__.showChangelog(
    [{ version: '1.1.0', date: '2026-12-11', highlights: ['功能 A', '功能 B'] }],
    '更新日志'
  );
  const shadow = window.document.getElementById('ghsa-host').shadowRoot;
  const modal = shadow.querySelector('.ghsa-cl-modal');
  assert.ok(modal, 'changelog modal rendered');
  assert.match(modal.textContent, /v1\.1\.0/);
  assert.match(modal.textContent, /功能 A/);
  assert.equal(modal.querySelectorAll('.ghsa-cl-list li').length, 2);
});

test('footer version link opens the changelog', () => {
  const dom = makeDom();
  const { window } = dom;
  window.eval(code);
  const shadow = openViaHeader(window);
  const ver = [...shadow.querySelectorAll('.ghsa-version')].find((a) => /^v\d+\.\d+\.\d+/.test(a.textContent));
  assert.ok(ver, 'version link exists');
  assert.match(ver.textContent, /v\d+\.\d+\.\d+/);
  ver.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  assert.ok(shadow.querySelector('.ghsa-cl-modal'), 'changelog opens');
});

test('changelog auto-pops once when the version changes', async () => {
  const dom = makeDom();
  const { window } = dom;
  window.localStorage.setItem('ghsa:lastVersion', '1.0.0');
  window.eval(code);
  await new Promise((r) => setTimeout(r, 800));
  const shadow = window.document.getElementById('ghsa-host').shadowRoot;
  assert.ok(shadow.querySelector('.ghsa-cl-modal'), 'auto changelog shown after update');
  assert.equal(window.localStorage.getItem('ghsa:lastVersion'), CUR_VERSION);
});

test('changelog does not pop when already on the current version', async () => {
  const dom = makeDom();
  const { window } = dom;
  // discover current version from the script itself
  window.eval(code);
  const cur = CUR_VERSION;
  window.localStorage.setItem('ghsa:lastVersion', cur);
  const dom2 = makeDom();
  dom2.window.localStorage.setItem('ghsa:lastVersion', cur);
  dom2.window.eval(code);
  await new Promise((r) => setTimeout(r, 800));
  const shadow = dom2.window.document.getElementById('ghsa-host').shadowRoot;
  assert.equal(shadow.querySelector('.ghsa-cl-modal'), null, 'no popup when version unchanged');
});

test('recent-search history chips render and apply a search', () => {
  const dom = makeDom();
  const { window } = dom;
  window.localStorage.setItem('ghsa:history', JSON.stringify([
    { key: 'repositories|cats stars:>10|', type: 'repositories', query: 'cats stars:>10', sort: '', ts: 1, pinned: false },
  ]));
  window.eval(code);
  const shadow = openViaHeader(window);
  const chip = shadow.querySelector('.ghsa-hist-chip');
  assert.ok(chip, 'history chip rendered');
  assert.match(chip.textContent, /cats stars:>10/);
  chip.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  assert.equal(shadow.querySelector('.ghsa-kw-input').value, 'cats');
  assert.match(shadow.querySelector('.ghsa-preview-code').textContent, /stars:>10/);
});

test('history can be pinned and cleared', () => {
  const dom = makeDom();
  const { window } = dom;
  window.localStorage.setItem('ghsa:history', JSON.stringify([
    { key: 'repositories|a|', type: 'repositories', query: 'a', sort: '', ts: 1, pinned: false },
    { key: 'code|b|', type: 'code', query: 'b', sort: '', ts: 2, pinned: false },
  ]));
  window.eval(code);
  const shadow = openViaHeader(window);
  const star = shadow.querySelector('.ghsa-hist-chip .ghsa-hist-star');
  star.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  assert.ok(shadow.querySelector('.ghsa-hist-chip.pinned'), 'chip pinned');
  // clear keeps pinned only
  shadow.querySelector('.ghsa-hist-clear').dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  assert.equal(shadow.querySelectorAll('.ghsa-hist-chip').length, 1);
  assert.ok(shadow.querySelector('.ghsa-hist-chip.pinned'));
});

test('date fields expose a visual quick-pick that fills a range', () => {
  const dom = makeDom();
  const { window } = dom;
  window.eval(code);
  const shadow = openViaHeader(window);
  // expand the "时间范围" group
  const heads = [...shadow.querySelectorAll('.ghsa-group-head')];
  const timeHead = heads.find((h) => /时间范围/.test(h.textContent));
  timeHead.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  const quick = [...shadow.querySelectorAll('.ghsa-date-quick')][0];
  assert.ok(quick, 'date quick select exists');
  quick.value = 'last7';
  quick.dispatchEvent(new window.Event('change', { bubbles: true }));
  assert.match(shadow.querySelector('.ghsa-preview-code').textContent, /created:\d{4}-\d{2}-\d{2}\.\.\d{4}-\d{2}-\d{2}/);
});

test('copy-link button and clickable condition count exist', () => {
  const dom = makeDom();
  const { window } = dom;
  window.eval(code);
  const shadow = openViaHeader(window);
  const linkBtn = [...shadow.querySelectorAll('.ghsa-toggle-raw')].find((b) => b.textContent === '链接');
  assert.ok(linkBtn, 'copy-link button exists');
  const count = shadow.querySelector('.ghsa-count');
  const kw = shadow.querySelector('.ghsa-kw-input');
  kw.value = 'hello'; kw.dispatchEvent(new window.Event('input', { bubbles: true }));
  assert.match(count.textContent, /1 项条件/);
  count.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  assert.equal(shadow.querySelector('.ghsa-kw-input').value, '', 'count click clears conditions');
});

test('saving the current search as a named preset and reapplying it', () => {
  const dom = makeDom();
  const { window } = dom;
  window.eval(code);
  const shadow = openViaHeader(window);
  const kw = shadow.querySelector('.ghsa-kw-input');
  kw.value = 'cats';
  kw.dispatchEvent(new window.Event('input', { bubbles: true }));
  // add a structured stars filter via the numeric quick chip
  const metrics = [...shadow.querySelectorAll('.ghsa-group-head')].find((h) => /数据指标/.test(h.textContent));
  metrics.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  [...shadow.querySelectorAll('.ghsa-num-chip')].find((c) => c.textContent === '>1000')
    .dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));

  const saveBtn = [...shadow.querySelectorAll('.ghsa-btn')].find((b) => b.textContent === '存为预设');
  saveBtn.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  const nameInput = shadow.querySelector('.ghsa-hist-name');
  assert.ok(nameInput, 'preset name input appears');
  nameInput.value = '我的收藏';
  shadow.querySelector('.ghsa-hist-save').dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));

  const presetChip = shadow.querySelector('.ghsa-hist-chip.preset');
  assert.ok(presetChip, 'preset chip rendered');
  assert.match(presetChip.textContent, /我的收藏/);

  // clear, then reapply the preset
  const reset = [...shadow.querySelectorAll('.ghsa-btn')].find((b) => b.textContent === '重置');
  reset.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  assert.equal(shadow.querySelector('.ghsa-kw-input').value, '');
  presetChip.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  assert.equal(shadow.querySelector('.ghsa-kw-input').value, 'cats');
  assert.match(shadow.querySelector('.ghsa-preview-code').textContent, /stars:>1000/);
});

test('numeric quick chips fill a comparison instantly', () => {
  const dom = makeDom();
  const { window } = dom;
  window.eval(code);
  const shadow = openViaHeader(window);
  const heads = [...shadow.querySelectorAll('.ghsa-group-head')];
  const metrics = heads.find((h) => /数据指标/.test(h.textContent));
  metrics.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  const chip = [...shadow.querySelectorAll('.ghsa-num-chip')].find((c) => c.textContent === '>1000');
  assert.ok(chip, 'numeric quick chip exists');
  chip.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  assert.match(shadow.querySelector('.ghsa-preview-code').textContent, /stars:>1000/);
});

test('conflicting issue filters show a warning and clear when resolved', () => {
  const dom = makeDom();
  const { window } = dom;
  window.eval(code);
  const shadow = openViaHeader(window);
  const issuesTab = [...shadow.querySelectorAll('.ghsa-tab')].find((t) => /Issues/.test(t.textContent));
  issuesTab.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  const field = (re) => [...shadow.querySelectorAll('.ghsa-field')].find((f) => re.test(f.querySelector('.ghsa-field-label').textContent));
  const mergedSw = field(/已合并/).querySelector('.ghsa-switch');
  const unmergedSw = field(/未合并/).querySelector('.ghsa-switch');
  mergedSw.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  unmergedSw.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  const conflict = shadow.querySelector('.ghsa-conflict');
  assert.equal(conflict.style.display, 'block');
  assert.match(conflict.textContent, /已合并.*未合并/);
  unmergedSw.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  assert.equal(shadow.querySelector('.ghsa-conflict').style.display, 'none');
});

test('importing a config JSON adds history and presets', () => {
  const dom = makeDom();
  const { window } = dom;
  window.eval(code);
  const shadow = openViaHeader(window);
  const res = window.__GHSA__.importConfigText(JSON.stringify({
    app: 'github-search-assistant',
    history: [{ type: 'repositories', query: 'cats', ts: 1 }],
    presets: [{ name: '导入预设', type: 'code', query: 'foo' }],
  }));
  assert.equal(res.ok, true);
  assert.match(shadow.querySelector('.ghsa-restored').textContent, /已导入/);
  const chips = [...shadow.querySelectorAll('.ghsa-hist-chip')];
  assert.ok(chips.some((c) => /导入预设/.test(c.textContent)));
  assert.ok(chips.some((c) => /cats/.test(c.textContent)));
});

test('export/import links exist and exportConfigJSON is valid', () => {
  const dom = makeDom();
  const { window } = dom;
  window.eval(code);
  const shadow = openViaHeader(window);
  const links = [...shadow.querySelectorAll('.ghsa-version')].map((a) => a.textContent);
  assert.ok(links.includes('导出配置'));
  assert.ok(links.includes('导入配置'));
  const json = JSON.parse(window.__GHSA__.exportConfigJSON());
  assert.equal(json.app, 'github-search-assistant');
  assert.ok(Array.isArray(json.history));
  assert.ok(Array.isArray(json.presets));
});

test('language multi-select builds OR and offers suggestions', () => {
  const dom = makeDom();
  const { window } = dom;
  window.eval(code);
  const shadow = openViaHeader(window);
  const langField = [...shadow.querySelectorAll('.ghsa-field')].find((f) => /language:/.test(f.querySelector('.ghsa-field-label').textContent));
  const input = langField.querySelector('.ghsa-taginput input');
  assert.ok(input.getAttribute('list'), 'datalist attached');
  assert.ok(shadow.querySelector('datalist option[value="Python"]'), 'language suggestions present');
  input.value = 'Python';
  input.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
  input.value = 'Go';
  input.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
  assert.match(shadow.querySelector('.ghsa-preview-code').textContent, /language:Python OR language:Go/);
});

test('empty state offers clickable example searches', () => {
  const dom = makeDom();
  const { window } = dom;
  window.eval(code);
  const shadow = openViaHeader(window);
  const example = [...shadow.querySelectorAll('.ghsa-hist-chip')].find((c) => /热门 Python 仓库/.test(c.textContent));
  assert.ok(example, 'example chip shown');
  example.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  assert.match(shadow.querySelector('.ghsa-preview-code').textContent, /language:Python/);
  assert.match(shadow.querySelector('.ghsa-preview-code').textContent, /stars:>1000/);
});

test('launcher is draggable, persists position, and drag does not open the modal', async () => {
  const dom = makeDom();
  const { window } = dom;
  window.eval(code);
  const shadow = window.document.getElementById('ghsa-host').shadowRoot;
  const launcher = shadow.querySelector('.ghsa-launcher');
  const before = launcher.style.left;
  launcher.dispatchEvent(new window.MouseEvent('pointerdown', { bubbles: true, cancelable: true, clientX: 400, clientY: 300, button: 0 }));
  window.document.dispatchEvent(new window.MouseEvent('pointermove', { bubbles: true, cancelable: true, clientX: 300, clientY: 200 }));
  window.document.dispatchEvent(new window.MouseEvent('pointerup', { bubbles: true, cancelable: true, clientX: 300, clientY: 200 }));
  assert.ok(launcher.style.left, 'left position set');
  assert.notEqual(launcher.style.left, before, 'position changed');
  const saved = JSON.parse(window.localStorage.getItem('ghsa:launcherPos'));
  assert.equal(saved.x, parseFloat(launcher.style.left));

  launcher.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  assert.equal(window.__GHSA__.isOpen(), false, 'click right after drag is suppressed');

  await new Promise((r) => setTimeout(r, 120));
  launcher.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  assert.equal(window.__GHSA__.isOpen(), true, 'normal click still opens');
});

test('launcher context menu hides the icon; footer toggle restores it', () => {
  const dom = makeDom();
  const { window } = dom;
  window.eval(code);
  const shadow = window.document.getElementById('ghsa-host').shadowRoot;
  window.document.querySelector('.header-search-button')
    .dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  const launcher = shadow.querySelector('.ghsa-launcher');
  launcher.dispatchEvent(new window.MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 500, clientY: 500 }));
  const menu = shadow.querySelector('.ghsa-menu');
  assert.ok(menu, 'context menu opens');
  const hide = [...menu.querySelectorAll('.ghsa-menu-item')].find((b) => b.textContent === '隐藏图标');
  hide.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  assert.ok(launcher.classList.contains('ghsa-user-hidden'), 'launcher hidden');
  assert.equal(window.localStorage.getItem('ghsa:launcherHidden'), '1');
  assert.equal(shadow.querySelector('.ghsa-menu'), null, 'menu closed after action');

  const toggle = [...shadow.querySelectorAll('.ghsa-version')].find((a) => a.textContent === '显示图标');
  assert.ok(toggle, 'footer shows restore entry');
  toggle.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  assert.ok(!launcher.classList.contains('ghsa-user-hidden'), 'launcher restored');
  assert.equal(window.localStorage.getItem('ghsa:launcherHidden'), '0');
});

test('launcher restores saved position and hidden state on load', () => {
  const dom = makeDom();
  const { window } = dom;
  window.localStorage.setItem('ghsa:launcherPos', JSON.stringify({ x: 100, y: 200 }));
  window.localStorage.setItem('ghsa:launcherHidden', '1');
  window.eval(code);
  const shadow = window.document.getElementById('ghsa-host').shadowRoot;
  const launcher = shadow.querySelector('.ghsa-launcher');
  assert.equal(launcher.style.left, '100px');
  assert.equal(launcher.style.top, '200px');
  assert.ok(launcher.classList.contains('ghsa-user-hidden'), 'hidden state restored');
  assert.equal(shadow.querySelector('.ghsa-menu'), null);
});

test('history can be filtered by type and expanded', () => {
  const dom = makeDom();
  const { window } = dom;
  const entries = [];
  for (let i = 0; i < 10; i += 1) entries.push({ key: 'code|q' + i + '|', type: 'code', query: 'q' + i, sort: '', ts: i, pinned: false });
  for (let i = 0; i < 5; i += 1) entries.push({ key: 'repositories|r' + i + '|', type: 'repositories', query: 'r' + i, sort: '', ts: 100 + i, pinned: false });
  window.localStorage.setItem('ghsa:history', JSON.stringify(entries));
  window.eval(code);
  const shadow = openViaHeader(window);
  assert.equal(shadow.querySelectorAll('.ghsa-hist-chip').length, 12, 'collapsed to 12');
  const more = shadow.querySelector('.ghsa-hist-more');
  assert.ok(more, 'more button shown');
  more.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  assert.equal(shadow.querySelectorAll('.ghsa-hist-chip').length, 15, 'expanded to all');
  const filter = shadow.querySelector('.ghsa-hist-filter');
  assert.ok(filter, 'type filter shown');
  filter.value = 'code';
  filter.dispatchEvent(new window.Event('change', { bubbles: true }));
  assert.equal(shadow.querySelectorAll('.ghsa-hist-chip').length, 10, 'filtered to code only');
});

test('long query shows a non-blocking hint', () => {
  const dom = makeDom();
  const { window } = dom;
  window.eval(code);
  const shadow = openViaHeader(window);
  const kw = shadow.querySelector('.ghsa-kw-input');
  kw.value = 'a'.repeat(300);
  kw.dispatchEvent(new window.Event('input', { bubbles: true }));
  const bar = shadow.querySelector('.ghsa-conflict');
  assert.equal(bar.style.display, 'block');
  assert.match(bar.textContent, /较长/);
  assert.ok(bar.querySelector('.ghsa-conflict-item.info'), 'shown as an info hint, not an error');
});

test('raw editor shows a syntax-highlighted preview without changing the input', () => {
  const dom = makeDom();
  const { window } = dom;
  window.eval(code);
  const shadow = openViaHeader(window);
  const rawToggle = [...shadow.querySelectorAll('.ghsa-toggle-raw')].find((b) => b.textContent === '手改');
  rawToggle.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  const raw = shadow.querySelector('.ghsa-raw');
  raw.value = 'repo:a/b stars:>10 AND "machine learning" -language:go';
  raw.dispatchEvent(new window.Event('input', { bubbles: true }));
  const hl = shadow.querySelector('.ghsa-raw-highlight');
  assert.ok(hl, 'highlight preview exists');
  assert.match(hl.innerHTML, /ghsa-hl-key/);
  assert.match(hl.innerHTML, /ghsa-hl-bool/);
  assert.match(hl.innerHTML, /ghsa-hl-neg/);
  assert.match(hl.textContent, /machine learning/);
  assert.equal(raw.value, 'repo:a/b stars:>10 AND "machine learning" -language:go', 'textarea value unchanged');
});

test('opening the modal makes the page background inert and closing restores it', () => {
  const dom = makeDom();
  const { window } = dom;
  window.eval(code);
  const header = window.document.querySelector('header');
  const main = window.document.querySelector('main');
  const host = window.document.getElementById('ghsa-host');
  assert.equal(header.hasAttribute('inert'), false, 'background not inert initially');
  openViaHeader(window);
  assert.equal(header.getAttribute('inert'), '', 'header inert while open');
  assert.equal(header.getAttribute('aria-hidden'), 'true');
  assert.equal(main.getAttribute('inert'), '', 'main inert while open');
  assert.equal(host.hasAttribute('inert'), false, 'modal host stays interactive');
  window.__GHSA__.close();
  assert.equal(header.hasAttribute('inert'), false, 'header restored');
  assert.equal(header.hasAttribute('aria-hidden'), false, 'aria-hidden restored');
  assert.equal(main.hasAttribute('inert'), false, 'main restored');
});

test('raw editor autocompletes qualifier names and values', () => {
  const dom = makeDom();
  const { window } = dom;
  window.eval(code);
  const shadow = openViaHeader(window);
  const rawToggle = [...shadow.querySelectorAll('.ghsa-toggle-raw')].find((b) => b.textContent === '手改');
  rawToggle.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  const raw = shadow.querySelector('.ghsa-raw');
  raw.focus();

  raw.value = 'language:py';
  raw.setSelectionRange(11, 11);
  raw.dispatchEvent(new window.Event('input', { bubbles: true }));
  let items = [...shadow.querySelectorAll('.ghsa-ac-item')].map((b) => b.textContent);
  assert.ok(items.includes('language:Python'), 'language value suggested');
  raw.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
  assert.equal(raw.value, 'language:Python');

  raw.value = 'rep';
  raw.setSelectionRange(3, 3);
  raw.dispatchEvent(new window.Event('input', { bubbles: true }));
  items = [...shadow.querySelectorAll('.ghsa-ac-item')].map((b) => b.textContent);
  assert.ok(items.includes('repo:'), 'qualifier name suggested');
  raw.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true }));
  assert.equal(raw.value, 'repo:');

  raw.value = 'zzzz';
  raw.setSelectionRange(4, 4);
  raw.dispatchEvent(new window.Event('input', { bubbles: true }));
  assert.equal(shadow.querySelector('.ghsa-ac').style.display, 'none', 'no suggestions -> hidden');
});

test('theme can be forced and cycles auto/light/dark', () => {
  const dom = makeDom();
  const { window } = dom;
  window.localStorage.setItem('ghsa:theme', 'dark');
  window.eval(code);
  const shadow = window.document.getElementById('ghsa-host').shadowRoot;
  const rootEl = shadow.querySelector('.ghsa-root');
  openViaHeader(window); // footer (theme toggle) is built lazily
  assert.ok(rootEl.classList.contains('ghsa-dark'), 'forced dark on load');
  const link = [...shadow.querySelectorAll('.ghsa-version')].find((a) => /主题：/.test(a.textContent));
  assert.ok(link, 'theme toggle exists');
  assert.match(link.textContent, /深色/);

  link.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  assert.match(link.textContent, /自动/);
  assert.equal(rootEl.classList.contains('ghsa-dark'), false, 'auto follows light page');

  link.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  assert.match(link.textContent, /浅色/);
  assert.equal(rootEl.classList.contains('ghsa-dark'), false);

  link.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  assert.match(link.textContent, /深色/);
  assert.ok(rootEl.classList.contains('ghsa-dark'));
  assert.equal(window.localStorage.getItem('ghsa:theme'), 'dark');
});

test('field filter narrows visible rules and can be cleared', () => {
  const dom = makeDom();
  const { window } = dom;
  window.eval(code);
  const shadow = openViaHeader(window);
  const before = shadow.querySelectorAll('.ghsa-field').length;
  const input = shadow.querySelector('.ghsa-field-search');
  assert.ok(input, 'field filter input exists');

  input.value = 'stars';
  input.dispatchEvent(new window.Event('input', { bubbles: true }));
  const after = shadow.querySelectorAll('.ghsa-field').length;
  assert.ok(after > 0 && after < before, `filtered ${after} of ${before}`);
  assert.match(shadow.querySelector('.ghsa-body').textContent, /star/i);
  assert.doesNotMatch(shadow.querySelector('.ghsa-body').textContent, /语言/);

  input.value = 'zzzzzz';
  input.dispatchEvent(new window.Event('input', { bubbles: true }));
  assert.match(shadow.querySelector('.ghsa-body').textContent, /没有匹配的规则/);

  shadow.querySelector('.ghsa-field-clear').dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  assert.equal(shadow.querySelectorAll('.ghsa-field').length, before, 'cleared restores all rules');
});

test('remembers the last used search type', () => {
  const dom = makeDom();
  const { window } = dom;
  window.localStorage.setItem('ghsa:lastType', 'issues');
  window.eval(code);
  const shadow = openViaHeader(window);
  const active = shadow.querySelector('.ghsa-tab.active');
  assert.equal(active.getAttribute('data-type'), 'issues', 'restored last type');
  // switching persists
  const codeTab = [...shadow.querySelectorAll('.ghsa-tab')].find((t) => t.getAttribute('data-type') === 'code');
  codeTab.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  assert.equal(window.localStorage.getItem('ghsa:lastType'), 'code');
});

test('Ctrl/Cmd+Enter opens the search in a new tab', () => {
  const dom = makeDom();
  const { window } = dom;
  let opened = null;
  window.open = (u) => { opened = u; return null; };
  window.eval(code);
  const shadow = openViaHeader(window);
  const kw = shadow.querySelector('.ghsa-kw-input');
  kw.value = 'cats';
  kw.dispatchEvent(new window.Event('input', { bubbles: true }));
  kw.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Enter', ctrlKey: true, bubbles: true, cancelable: true }));
  assert.ok(opened, 'window.open called');
  assert.match(opened, /q=cats/);
  assert.match(opened, /type=repositories/);
});

test('each rule group shows an active count and can be cleared independently', () => {
  const dom = makeDom();
  const { window } = dom;
  window.eval(code);
  const shadow = openViaHeader(window);
  const groupByTitle = (t) => [...shadow.querySelectorAll('.ghsa-group')]
    .find((g) => g.querySelector('.ghsa-group-title').textContent.indexOf(t) !== -1);

  groupByTitle('数据指标').querySelector('.ghsa-group-head')
    .dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  [...shadow.querySelectorAll('.ghsa-num-chip')].find((c) => c.textContent === '>1000')
    .dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));

  const group = groupByTitle('数据指标');
  assert.equal(group.querySelector('.ghsa-group-count').textContent, '1', 'count badge shows 1');
  const clear = group.querySelector('.ghsa-group-clear');
  assert.ok(clear, 'clear button shown');
  clear.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));

  assert.doesNotMatch(shadow.querySelector('.ghsa-preview-code').textContent, /stars:/, 'stars cleared');
  assert.equal(groupByTitle('数据指标').querySelector('.ghsa-group-count'), null, 'badge hidden after clear');
});

test('tab list supports Home/End keyboard navigation', () => {
  const dom = makeDom();
  const { window } = dom;
  window.eval(code);
  const shadow = openViaHeader(window);
  const tabs = [...shadow.querySelectorAll('.ghsa-tab')];
  const bar = shadow.querySelector('.ghsa-tabs');
  bar.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'End', bubbles: true, cancelable: true }));
  assert.equal(shadow.querySelector('.ghsa-tab.active').getAttribute('data-type'), tabs[tabs.length - 1].getAttribute('data-type'));
  bar.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Home', bubbles: true, cancelable: true }));
  assert.equal(shadow.querySelector('.ghsa-tab.active').getAttribute('data-type'), tabs[0].getAttribute('data-type'));
});

test('unclosed quote in the raw query shows a hint', () => {
  const dom = makeDom();
  const { window } = dom;
  window.eval(code);
  const shadow = openViaHeader(window);
  const rawToggle = [...shadow.querySelectorAll('.ghsa-toggle-raw')].find((b) => b.textContent === '手改');
  rawToggle.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  const raw = shadow.querySelector('.ghsa-raw');
  raw.value = '"machine learning';
  raw.dispatchEvent(new window.Event('input', { bubbles: true }));
  const bar = shadow.querySelector('.ghsa-conflict');
  assert.equal(bar.style.display, 'block');
  assert.match(bar.textContent, /引号未闭合/);
});

test('infers the search type from the current page path', () => {
  const dom = makeDom('https://github.com/acme/widgets/issues');
  const { window } = dom;
  window.eval(code);
  const shadow = openViaHeader(window);
  assert.equal(shadow.querySelector('.ghsa-tab.active').getAttribute('data-type'), 'issues', 'issues page -> issues type');
});

test('remembers the sort choice per search type', () => {
  const dom = makeDom();
  const { window } = dom;
  window.localStorage.setItem('ghsa:sort:repositories', 'stars');
  window.eval(code);
  const shadow = openViaHeader(window);
  const sel = shadow.querySelector('.ghsa-sort-row select');
  assert.ok(sel, 'sort select rendered');
  assert.equal(sel.value, 'stars', 'restored saved sort');
  sel.value = 'forks';
  sel.dispatchEvent(new window.Event('change', { bubbles: true }));
  assert.equal(window.localStorage.getItem('ghsa:sort:repositories'), 'forks', 'persisted new sort');
});

test('template library opens and applies a template', () => {
  const dom = makeDom();
  const { window } = dom;
  window.eval(code);
  const shadow = openViaHeader(window);
  const tplLink = [...shadow.querySelectorAll('.ghsa-version')].find((a) => a.textContent === '模板');
  tplLink.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  const dialogs = [...shadow.querySelectorAll('.ghsa-cl-modal')];
  const dlg = dialogs[dialogs.length - 1];
  assert.ok(dlg, 'template dialog opens');
  assert.match(dlg.textContent, /热门 Python 仓库/);
  const item = [...dlg.querySelectorAll('.ghsa-tpl-item')].find((b) => /热门 Python 仓库/.test(b.textContent));
  item.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  const preview = shadow.querySelector('.ghsa-preview-code').textContent;
  assert.match(preview, /language:Python/);
  assert.match(preview, /stars:>1000/);
  assert.equal(window.__GHSA__.isOpen(), true, 'panel stays open after applying');
});

test('filtering rules auto-expands matching groups', () => {
  const dom = makeDom();
  const { window } = dom;
  window.eval(code);
  const shadow = openViaHeader(window);
  const input = shadow.querySelector('.ghsa-field-search');
  input.value = 'stars';
  input.dispatchEvent(new window.Event('input', { bubbles: true }));
  const group = [...shadow.querySelectorAll('.ghsa-group')]
    .find((g) => /数据指标|指标/.test(g.querySelector('.ghsa-group-title').textContent));
  assert.ok(group, 'metric group present');
  assert.ok(group.classList.contains('open'), 'matching group auto-expanded while filtering');
});

test('footer links point to the GitHub repo and GreasyFork page', () => {
  const dom = makeDom();
  const { window } = dom;
  window.eval(code);
  const shadow = openViaHeader(window);
  const links = [...shadow.querySelectorAll('.ghsa-hint a')];
  const repo = links.find((a) => a.textContent === 'GitHub');
  const gf = links.find((a) => a.textContent === 'GreasyFork');
  assert.ok(repo, 'GitHub link exists');
  assert.match(repo.getAttribute('href'), /github\.com\/Jandaes\/GitHub-Search-Assistant/);
  assert.equal(repo.getAttribute('target'), '_blank');
  assert.ok(gf, 'GreasyFork link exists');
  assert.match(gf.getAttribute('href'), /greasyfork\.org\/.*607419/);
});

test('pasting a GitHub search URL parses it into the panel', () => {
  const dom = makeDom();
  const { window } = dom;
  window.eval(code);
  const shadow = openViaHeader(window);
  const kw = shadow.querySelector('.ghsa-kw-input');
  const ev = new window.Event('paste', { bubbles: true, cancelable: true });
  Object.defineProperty(ev, 'clipboardData', {
    value: { getData: (t) => (t === 'text' ? 'https://github.com/search?q=cats%20stars:%3E10&type=issues&s=updated' : '') },
  });
  kw.dispatchEvent(ev);
  assert.equal(shadow.querySelector('.ghsa-tab.active').getAttribute('data-type'), 'issues', 'type parsed from URL');
  assert.equal(shadow.querySelector('.ghsa-kw-input').value, 'cats', 'keyword parsed from URL');
  assert.match(shadow.querySelector('.ghsa-preview-code').textContent, /stars:>10/);
  assert.match(shadow.querySelector('.ghsa-restored').textContent, /已从链接解析/);
});

test('shortcuts help dialog opens and closes', () => {
  const dom = makeDom();
  const { window } = dom;
  window.eval(code);
  const shadow = openViaHeader(window);
  const helpLink = [...shadow.querySelectorAll('.ghsa-version')].find((a) => a.textContent === '快捷键');
  helpLink.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  const dialogs = [...shadow.querySelectorAll('.ghsa-cl-modal')];
  const dlg = dialogs[dialogs.length - 1];
  assert.ok(dlg, 'help dialog opens');
  assert.match(dlg.textContent, /Ctrl\/⌘ \+ Enter/);
  assert.match(dlg.textContent, /拖动图标/);
  const docs = [...dlg.querySelectorAll('a')].find((a) => /官方覆盖对照/.test(a.textContent));
  assert.ok(docs, 'coverage doc link in help');
  assert.match(docs.getAttribute('href'), /blob\/main\/docs\/coverage\.md/);
  const closeBtn = [...dlg.querySelectorAll('button')].find((b) => b.textContent === '我知道了');
  closeBtn.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  assert.equal(shadow.querySelector('.ghsa-cl-modal'), null, 'help dialog closed');
});

test('query character count shows and warns above 256 chars', () => {
  const dom = makeDom();
  const { window } = dom;
  window.eval(code);
  const shadow = openViaHeader(window);
  const kw = shadow.querySelector('.ghsa-kw-input');
  kw.value = 'cats';
  kw.dispatchEvent(new window.Event('input', { bubbles: true }));
  const lenEl = shadow.querySelector('.ghsa-query-len');
  assert.equal(lenEl.textContent, '4 字符');
  assert.equal(lenEl.classList.contains('warn'), false);
  kw.value = 'a'.repeat(300);
  kw.dispatchEvent(new window.Event('input', { bubbles: true }));
  assert.equal(lenEl.textContent, '300 字符');
  assert.equal(lenEl.classList.contains('warn'), true);
});

test('finds the search trigger by data-testid selectors', () => {
  const dom = makeDom();
  const { window } = dom;
  const header = window.document.querySelector('header');
  header.setAttribute('data-testid', 'global-nav');
  const btn = window.document.createElement('button');
  btn.setAttribute('data-testid', 'search-button');
  header.appendChild(btn);
  window.eval(code);
  btn.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  assert.equal(window.__GHSA__.isOpen(), true, 'panel opened from data-testid trigger');
});

test('middle-clicking the search button opens results in a new tab', () => {
  const dom = makeDom();
  const { window } = dom;
  let opened = null;
  window.open = (u) => { opened = u; return null; };
  window.eval(code);
  const shadow = openViaHeader(window);
  const kw = shadow.querySelector('.ghsa-kw-input');
  kw.value = 'cats';
  kw.dispatchEvent(new window.Event('input', { bubbles: true }));
  const searchBtn = [...shadow.querySelectorAll('.ghsa-btn')].find((b) => b.textContent === '搜索');
  searchBtn.dispatchEvent(new window.MouseEvent('auxclick', { button: 1, bubbles: true, cancelable: true }));
  assert.ok(opened, 'window.open called on middle click');
  assert.match(opened, /q=cats/);
});

test('only-active view hides empty groups and restores on toggle', () => {
  const dom = makeDom();
  const { window } = dom;
  window.eval(code);
  const shadow = openViaHeader(window);
  const groupByTitle = (t) => [...shadow.querySelectorAll('.ghsa-group')]
    .find((g) => g.querySelector('.ghsa-group-title').textContent.indexOf(t) !== -1);
  groupByTitle('数据指标').querySelector('.ghsa-group-head')
    .dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  [...shadow.querySelectorAll('.ghsa-num-chip')].find((c) => c.textContent === '>1000')
    .dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));

  const toggle = shadow.querySelector('.ghsa-filter-toggle');
  toggle.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  assert.ok(toggle.classList.contains('on'));
  const fields = shadow.querySelectorAll('.ghsa-field');
  assert.equal(fields.length, 1, 'only the active field is shown');
  assert.match(fields[0].textContent, /star/i);
  assert.equal(groupByTitle('数据指标').querySelector('.ghsa-field').textContent.length > 0, true);

  toggle.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  assert.ok(!toggle.classList.contains('on'));
  assert.ok(shadow.querySelectorAll('.ghsa-field').length > 1, 'all fields restored');
});

test('history can be searched by keyword', () => {
  const dom = makeDom();
  const { window } = dom;
  const entries = ['cats', 'dogs', 'birds', 'fish', 'lions', 'tigers'].map((q, i) => ({
    key: 'repositories|' + q + '|', type: 'repositories', query: q, sort: '', ts: i, pinned: false,
  }));
  window.localStorage.setItem('ghsa:history', JSON.stringify(entries));
  window.eval(code);
  const shadow = openViaHeader(window);
  const search = shadow.querySelector('.ghsa-hist-search');
  assert.ok(search, 'history search input appears for many entries');
  search.focus();
  search.value = 'cats';
  search.dispatchEvent(new window.Event('input', { bubbles: true }));
  const chips = [...shadow.querySelectorAll('.ghsa-hist-chip')];
  assert.equal(chips.length, 1, 'only matching history shown');
  assert.match(chips[0].textContent, /cats/);
  assert.ok(shadow.activeElement && shadow.activeElement.classList.contains('ghsa-hist-search'), 'focus restored after re-render');
});

test('export includes settings and import applies them', () => {
  const dom = makeDom();
  const { window } = dom;
  window.eval(code);
  const shadow = openViaHeader(window);

  window.localStorage.setItem('ghsa:theme', 'light');
  window.localStorage.setItem('ghsa:sort:repositories', 'forks');
  const json = JSON.parse(window.__GHSA__.exportConfigJSON());
  assert.equal(json.settings.theme, 'light');
  assert.equal(json.settings.sorts.repositories, 'forks');

  const res = window.__GHSA__.importConfigText(JSON.stringify({
    app: 'github-search-assistant',
    history: [],
    presets: [],
    settings: { theme: 'dark', launcherHidden: true },
  }));
  assert.equal(res.ok, true);
  assert.ok(shadow.querySelector('.ghsa-root').classList.contains('ghsa-dark'), 'theme applied');
  assert.ok(shadow.querySelector('.ghsa-launcher').classList.contains('ghsa-user-hidden'), 'launcher hidden applied');
  assert.equal(window.localStorage.getItem('ghsa:theme'), 'dark');
});

test('pasting a bare query string parses it and infers the type', () => {
  const dom = makeDom();
  const { window } = dom;
  window.eval(code);
  const shadow = openViaHeader(window);
  const kw = shadow.querySelector('.ghsa-kw-input');
  const ev = new window.Event('paste', { bubbles: true, cancelable: true });
  Object.defineProperty(ev, 'clipboardData', {
    value: { getData: (t) => (t === 'text' ? 'is:issue is:open label:bug' : '') },
  });
  kw.dispatchEvent(ev);
  assert.equal(shadow.querySelector('.ghsa-tab.active').getAttribute('data-type'), 'issues', 'type inferred');
  const preview = shadow.querySelector('.ghsa-preview-code').textContent;
  assert.match(preview, /label:bug/);
  assert.match(preview, /is:open/);
  assert.match(shadow.querySelector('.ghsa-restored').textContent, /解析粘贴的查询语句/);
});

test('history chips show a compact relative time', () => {
  const dom = makeDom();
  const { window } = dom;
  window.localStorage.setItem('ghsa:history', JSON.stringify([
    { key: 'repositories|cats|', type: 'repositories', query: 'cats', sort: '', ts: Date.now() - 7200 * 1000, pinned: false },
  ]));
  window.eval(code);
  const shadow = openViaHeader(window);
  const time = shadow.querySelector('.ghsa-hist-time');
  assert.ok(time, 'time element exists');
  assert.equal(time.textContent, '2h');
});

test('Ctrl/Shift+K opens the assistant globally', () => {
  const dom = makeDom();
  const { window } = dom;
  window.eval(code);
  assert.equal(window.__GHSA__.isOpen(), false);
  window.document.dispatchEvent(new window.KeyboardEvent('keydown', {
    key: 'k', ctrlKey: true, shiftKey: true, bubbles: true, cancelable: true,
  }));
  assert.equal(window.__GHSA__.isOpen(), true, 'panel opened by shortcut');
});

test('expand-all and collapse-all toggle every rule group', () => {
  const dom = makeDom();
  const { window } = dom;
  window.eval(code);
  const shadow = openViaHeader(window);
  const btn = (text) => [...shadow.querySelectorAll('.ghsa-filter-toggle')].find((b) => b.textContent === text);
  btn('展开全部').dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  const total = shadow.querySelectorAll('.ghsa-group').length;
  assert.equal(shadow.querySelectorAll('.ghsa-group.open').length, total, 'all groups expanded');
  btn('收起全部').dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  assert.equal(shadow.querySelectorAll('.ghsa-group.open').length, 0, 'all groups collapsed');
});

test('tabs show a badge with the active condition count', () => {
  const dom = makeDom();
  const { window } = dom;
  window.eval(code);
  const shadow = openViaHeader(window);
  const groupByTitle = (t) => [...shadow.querySelectorAll('.ghsa-group')]
    .find((g) => g.querySelector('.ghsa-group-title').textContent.indexOf(t) !== -1);
  groupByTitle('数据指标').querySelector('.ghsa-group-head')
    .dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  [...shadow.querySelectorAll('.ghsa-num-chip')].find((c) => c.textContent === '>1000')
    .dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));

  const issuesTab = [...shadow.querySelectorAll('.ghsa-tab')].find((t) => t.getAttribute('data-type') === 'issues');
  issuesTab.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  const repoTab = [...shadow.querySelectorAll('.ghsa-tab')].find((t) => t.getAttribute('data-type') === 'repositories');
  const badge = repoTab.querySelector('.ghsa-tab-badge');
  assert.ok(badge, 'repositories tab shows a badge');
  assert.equal(badge.textContent, '1');
  assert.equal(issuesTab.querySelector('.ghsa-tab-badge'), null, 'issues tab has no badge');
});

test('group open/closed state persists across reload', () => {
  const dom = makeDom();
  const { window } = dom;
  window.eval(code);
  const shadow = openViaHeader(window);
  const groupByTitle = (s) => [...s.querySelectorAll('.ghsa-group')]
    .find((g) => g.querySelector('.ghsa-group-title').textContent.indexOf('数据指标') !== -1);
  const g1 = groupByTitle(shadow);
  const initiallyOpen = g1.classList.contains('open');
  g1.querySelector('.ghsa-group-head').dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  const nowOpen = groupByTitle(shadow).classList.contains('open');
  assert.notEqual(nowOpen, initiallyOpen, 'toggled');
  const raw = window.localStorage.getItem('ghsa:groups:repositories');
  assert.ok(raw && Object.keys(JSON.parse(raw)).length > 0, 'state persisted');

  const dom2 = makeDom();
  dom2.window.localStorage.setItem('ghsa:groups:repositories', raw);
  dom2.window.eval(code);
  const shadow2 = openViaHeader(dom2.window);
  assert.equal(groupByTitle(shadow2).classList.contains('open'), nowOpen, 'restored after reload');
});

test('applying a history item shows a confirmation note', () => {
  const dom = makeDom();
  const { window } = dom;
  window.localStorage.setItem('ghsa:history', JSON.stringify([
    { key: 'repositories|cats|', type: 'repositories', query: 'cats', sort: '', ts: Date.now(), pinned: false },
  ]));
  window.eval(code);
  const shadow = openViaHeader(window);
  shadow.querySelector('.ghsa-hist-chip').dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  assert.match(shadow.querySelector('.ghsa-restored').textContent, /已应用/);
});

test('a preset can be renamed inline', () => {
  const dom = makeDom();
  const { window } = dom;
  window.localStorage.setItem('ghsa:presets', JSON.stringify([
    { id: 'p1', name: '旧名字', type: 'repositories', query: 'cats', sort: '', ts: 1 },
  ]));
  window.eval(code);
  const shadow = openViaHeader(window);
  const edit = shadow.querySelector('.ghsa-hist-edit');
  assert.ok(edit, 'rename button exists');
  edit.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  const nameInput = shadow.querySelector('.ghsa-hist-name');
  assert.equal(nameInput.value, '旧名字', 'input prefilled');
  nameInput.value = '新名字';
  shadow.querySelector('.ghsa-hist-save').dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  const chip = shadow.querySelector('.ghsa-hist-chip.preset');
  assert.match(chip.textContent, /新名字/);
  const stored = JSON.parse(window.localStorage.getItem('ghsa:presets'));
  assert.equal(stored[0].name, '新名字');
});

test('inputs carry mobile keyboard hints', () => {
  const dom = makeDom();
  const { window } = dom;
  window.eval(code);
  const shadow = openViaHeader(window);
  const kw = shadow.querySelector('.ghsa-kw-input');
  assert.equal(kw.getAttribute('enterkeyhint'), 'search');
  assert.equal(kw.getAttribute('autocapitalize'), 'off');
});

test('sort direction can be toggled asc/desc', () => {
  const dom = makeDom();
  const { window } = dom;
  window.eval(code);
  const shadow = openViaHeader(window);
  const sel = shadow.querySelector('.ghsa-sort-row select');
  sel.value = 'stars';
  sel.dispatchEvent(new window.Event('change', { bubbles: true }));
  const orderBtn = shadow.querySelector('.ghsa-sort-order');
  assert.ok(orderBtn, 'order toggle appears for sortable option');
  assert.match(orderBtn.textContent, /降序/);
  assert.match(window.__GHSA__.getSearchUrl(), /o=desc/);
  orderBtn.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  assert.match(shadow.querySelector('.ghsa-sort-order').textContent, /升序/);
  assert.match(window.__GHSA__.getSearchUrl(), /s=stars&o=asc/);
  assert.equal(window.localStorage.getItem('ghsa:sortOrder:repositories'), 'asc');
});

test('infers type from gist / topics / marketplace pages', () => {
  const cases = [
    ['https://gist.github.com/foo/bar', 'gists'],
    ['https://github.com/topics/javascript', 'topics'],
    ['https://github.com/marketplace', 'marketplace'],
  ];
  for (const [url, type] of cases) {
    const dom = makeDom(url);
    dom.window.eval(code);
    const shadow = openViaHeader(dom.window);
    assert.equal(shadow.querySelector('.ghsa-tab.active').getAttribute('data-type'), type, url);
  }
});

test('history restores saved sort and sort order', () => {
  const dom = makeDom();
  const { window } = dom;
  window.localStorage.setItem('ghsa:history', JSON.stringify([
    { key: 'repositories|cats|stars|', type: 'repositories', query: 'cats', sort: 'stars', sortOrder: 'asc', ts: Date.now(), pinned: false },
  ]));
  window.eval(code);
  const shadow = openViaHeader(window);
  shadow.querySelector('.ghsa-hist-chip').dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  assert.equal(shadow.querySelector('.ghsa-sort-row select').value, 'stars');
  assert.match(window.__GHSA__.getSearchUrl(), /o=asc/);
});

test('preset restores saved sort and sort order', () => {
  const dom = makeDom();
  const { window } = dom;
  window.localStorage.setItem('ghsa:presets', JSON.stringify([
    { id: 'p1', name: 'asc preset', type: 'repositories', query: 'cats', sort: 'stars', sortOrder: 'asc', ts: 1 },
  ]));
  window.eval(code);
  const shadow = openViaHeader(window);
  shadow.querySelector('.ghsa-hist-chip.preset').dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  assert.equal(shadow.querySelector('.ghsa-sort-row select').value, 'stars');
  assert.match(window.__GHSA__.getSearchUrl(), /o=asc/);
});

test('importing settings applies sort order and group state', () => {
  const dom = makeDom();
  const { window } = dom;
  window.eval(code);
  const shadow = openViaHeader(window);
  const res = window.__GHSA__.importConfigText(JSON.stringify({
    app: 'github-search-assistant',
    history: [],
    presets: [],
    settings: {
      sortOrders: { repositories: 'asc' },
      groups: { repositories: { metrics: true } },
    },
  }));
  assert.equal(res.ok, true);
  assert.equal(window.localStorage.getItem('ghsa:sortOrder:repositories'), 'asc');
  assert.deepEqual(JSON.parse(window.localStorage.getItem('ghsa:groups:repositories')), { metrics: true });
  const group = [...shadow.querySelectorAll('.ghsa-group')]
    .find((g) => g.querySelector('.ghsa-group-title').textContent.indexOf('数据指标') !== -1);
  assert.ok(group.classList.contains('open'), 'imported group state applies immediately');
});

test('reset can be undone', () => {
  const dom = makeDom();
  const { window } = dom;
  window.eval(code);
  const shadow = openViaHeader(window);
  const groupByTitle = (t) => [...shadow.querySelectorAll('.ghsa-group')]
    .find((g) => g.querySelector('.ghsa-group-title').textContent.indexOf(t) !== -1);
  groupByTitle('数据指标').querySelector('.ghsa-group-head')
    .dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  [...shadow.querySelectorAll('.ghsa-num-chip')].find((c) => c.textContent === '>1000')
    .dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  assert.equal(shadow.querySelector('.ghsa-count').textContent, '1 项条件');
  shadow.querySelector('.ghsa-count').dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  assert.equal(shadow.querySelector('.ghsa-count').textContent, '未设条件');
  const undo = shadow.querySelector('.ghsa-note-action');
  assert.ok(undo, 'undo link shown');
  undo.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  assert.equal(shadow.querySelector('.ghsa-count').textContent, '1 项条件');
  assert.match(shadow.querySelector('.ghsa-preview-code').textContent, /stars:>1000/);
});

test('clearing a group can be undone', () => {
  const dom = makeDom();
  const { window } = dom;
  window.eval(code);
  const shadow = openViaHeader(window);
  const group = [...shadow.querySelectorAll('.ghsa-group')]
    .find((g) => g.querySelector('.ghsa-group-title').textContent.indexOf('数据指标') !== -1);
  group.querySelector('.ghsa-group-head').dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  [...shadow.querySelectorAll('.ghsa-num-chip')].find((c) => c.textContent === '>1000')
    .dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  [...shadow.querySelectorAll('.ghsa-group')]
    .find((g) => g.querySelector('.ghsa-group-title').textContent.indexOf('数据指标') !== -1)
    .querySelector('.ghsa-group-clear').dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  assert.equal(shadow.querySelector('.ghsa-count').textContent, '未设条件');
  shadow.querySelector('.ghsa-note-action').dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  assert.equal(shadow.querySelector('.ghsa-count').textContent, '1 项条件');
});

test('clearing history respects the current type filter', () => {
  const dom = makeDom();
  const { window } = dom;
  window.localStorage.setItem('ghsa:history', JSON.stringify([
    { key: 'repositories|a|', type: 'repositories', query: 'a', sort: '', ts: 1, pinned: false },
    { key: 'issues|b|', type: 'issues', query: 'b', sort: '', ts: 2, pinned: false },
  ]));
  window.eval(code);
  const shadow = openViaHeader(window);
  const filter = shadow.querySelector('.ghsa-hist-filter');
  filter.value = 'repositories';
  filter.dispatchEvent(new window.Event('change', { bubbles: true }));
  const clearBtn = shadow.querySelector('.ghsa-hist-clear');
  assert.equal(clearBtn.textContent, '清空该类型');
  clearBtn.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  const left = JSON.parse(window.localStorage.getItem('ghsa:history'));
  assert.equal(left.length, 1);
  assert.equal(left[0].type, 'issues');
});

test('copy summary includes type, keyword and link', () => {
  const dom = makeDom();
  const { window } = dom;
  let copied = '';
  window.navigator.clipboard = { writeText: (t) => { copied = t; return Promise.resolve(); } };
  window.eval(code);
  const shadow = openViaHeader(window);
  const kw = shadow.querySelector('.ghsa-kw-input');
  kw.value = 'cats';
  kw.dispatchEvent(new window.Event('input', { bubbles: true }));
  const btn = [...shadow.querySelectorAll('.ghsa-toggle-raw')].find((b) => b.textContent === '摘要');
  btn.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  assert.match(copied, /类型：仓库/);
  assert.match(copied, /关键词：cats/);
  assert.match(copied, /链接：https:\/\/github\.com\/search\?q=cats/);
});

test('visible new-tab button and Shift+Enter open a new tab', () => {
  const dom = makeDom();
  const { window } = dom;
  const opened = [];
  window.open = (u) => { opened.push(u); return null; };
  window.eval(code);
  const shadow = openViaHeader(window);
  const kw = shadow.querySelector('.ghsa-kw-input');
  kw.value = 'cats';
  kw.dispatchEvent(new window.Event('input', { bubbles: true }));
  const newTabBtn = [...shadow.querySelectorAll('.ghsa-btn')].find((b) => b.textContent === '新标签');
  assert.ok(newTabBtn, 'visible new tab button');
  newTabBtn.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  assert.match(opened[0] || '', /q=cats/);
  const ev = new window.KeyboardEvent('keydown', { key: 'Enter', shiftKey: true, bubbles: true, cancelable: true });
  kw.dispatchEvent(ev);
  assert.match(opened[1] || '', /q=cats/);
});

test('footer docs link follows the selected search type', () => {
  const dom = makeDom();
  const { window } = dom;
  window.eval(code);
  const shadow = openViaHeader(window);
  const docs = shadow.querySelector('.ghsa-docs-link');
  assert.match(docs.getAttribute('href'), /repositories|understanding-the-search-syntax|searching-for-repositories/);
  const issuesTab = [...shadow.querySelectorAll('.ghsa-tab')].find((t) => t.getAttribute('data-type') === 'issues');
  issuesTab.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  assert.match(shadow.querySelector('.ghsa-docs-link').getAttribute('href'), /searching-issues-and-pull-requests/);
  const codeTab = [...shadow.querySelectorAll('.ghsa-tab')].find((t) => t.getAttribute('data-type') === 'code');
  codeTab.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  assert.match(shadow.querySelector('.ghsa-docs-link').getAttribute('href'), /understanding-github-code-search-syntax/);
});

test('header subtitle and tab tooltip follow the selected type', () => {
  const dom = makeDom();
  const { window } = dom;
  window.eval(code);
  const shadow = openViaHeader(window);
  const codeTab = [...shadow.querySelectorAll('.ghsa-tab')].find((t) => t.getAttribute('data-type') === 'code');
  assert.ok(codeTab.getAttribute('title'), 'tab tooltip present');
  codeTab.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  assert.equal(shadow.querySelector('.ghsa-subtitle').textContent, codeTab.getAttribute('title'));
  const repoTab = [...shadow.querySelectorAll('.ghsa-tab')].find((t) => t.getAttribute('data-type') === 'repositories');
  repoTab.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  assert.equal(shadow.querySelector('.ghsa-subtitle').textContent, repoTab.getAttribute('title'));
});

test('body keeps its scroll position when rules re-render', () => {
  const dom = makeDom();
  const { window } = dom;
  window.eval(code);
  const shadow = openViaHeader(window);
  const bodyEl = shadow.querySelector('.ghsa-body');
  bodyEl.scrollTop = 180;
  const group = [...shadow.querySelectorAll('.ghsa-group')]
    .find((g) => g.querySelector('.ghsa-group-title').textContent.indexOf('数据指标') !== -1);
  group.querySelector('.ghsa-group-head').dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  assert.equal(bodyEl.scrollTop, 180, 'scroll preserved after re-render');
});

test('quick bar can be collapsed and restored', () => {
  const dom = makeDom();
  const { window } = dom;
  window.localStorage.setItem('ghsa:history', JSON.stringify([
    { key: 'repositories|cats|', type: 'repositories', query: 'cats', sort: '', ts: Date.now(), pinned: false },
  ]));
  window.eval(code);
  const shadow = openViaHeader(window);
  const collapse = [...shadow.querySelectorAll('.ghsa-hist-collapse')].find((b) => b.textContent === '收起');
  assert.ok(collapse, 'collapse button shown');
  collapse.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  assert.equal(window.localStorage.getItem('ghsa:historyCollapsed'), '1');
  assert.equal(shadow.querySelector('.ghsa-hist-chip'), null, 'chips hidden');

  const dom2 = makeDom();
  dom2.window.localStorage.setItem('ghsa:history', window.localStorage.getItem('ghsa:history'));
  dom2.window.localStorage.setItem('ghsa:historyCollapsed', '1');
  dom2.window.eval(code);
  const shadow2 = openViaHeader(dom2.window);
  const expand = [...shadow2.querySelectorAll('.ghsa-hist-collapse')].find((b) => /快速栏/.test(b.textContent));
  assert.ok(expand, 'collapsed state restored');
  expand.dispatchEvent(new dom2.window.MouseEvent('click', { bubbles: true, cancelable: true }));
  assert.ok(shadow2.querySelector('.ghsa-hist-chip'), 'chips restored');
  assert.equal(dom2.window.localStorage.getItem('ghsa:historyCollapsed'), null);
});

test('importing settings applies collapsed quick bar', () => {
  const dom = makeDom();
  const { window } = dom;
  window.localStorage.setItem('ghsa:history', JSON.stringify([
    { key: 'repositories|cats|', type: 'repositories', query: 'cats', sort: '', ts: Date.now(), pinned: false },
  ]));
  window.eval(code);
  const shadow = openViaHeader(window);
  const res = window.__GHSA__.importConfigText(JSON.stringify({
    app: 'github-search-assistant',
    history: [],
    presets: [],
    settings: { historyCollapsed: true },
  }));
  assert.equal(res.ok, true);
  assert.equal(window.localStorage.getItem('ghsa:historyCollapsed'), '1');
  const btn = [...shadow.querySelectorAll('.ghsa-hist-collapse')].find((b) => /快速栏/.test(b.textContent));
  assert.ok(btn, 'collapsed bar shown immediately');
});

test('Escape clears the field filter before closing the panel', () => {
  const dom = makeDom();
  const { window } = dom;
  window.eval(code);
  const shadow = openViaHeader(window);
  const filter = shadow.querySelector('.ghsa-field-search');
  filter.focus();
  filter.value = 'stars';
  filter.dispatchEvent(new window.Event('input', { bubbles: true }));
  filter.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
  assert.equal(window.__GHSA__.isOpen(), true, 'panel stays open');
  assert.equal(shadow.querySelector('.ghsa-field-search').value, '');
  assert.ok(shadow.querySelectorAll('.ghsa-field').length > 1, 'filter cleared');
});

test('switching search type scrolls the form back to the top', () => {
  const dom = makeDom();
  const { window } = dom;
  window.eval(code);
  const shadow = openViaHeader(window);
  const body = shadow.querySelector('.ghsa-body');
  body.scrollTop = 200;
  const usersTab = [...shadow.querySelectorAll('.ghsa-tab')].find((t) => t.getAttribute('data-type') === 'users');
  usersTab.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  assert.equal(body.scrollTop, 0);
});

test('switching type clears the field filter and only-active view', () => {
  const dom = makeDom();
  const { window } = dom;
  window.eval(code);
  const shadow = openViaHeader(window);
  const filter = shadow.querySelector('.ghsa-field-search');
  filter.value = 'stars';
  filter.dispatchEvent(new window.Event('input', { bubbles: true }));
  assert.ok(shadow.querySelectorAll('.ghsa-field').length < 30, 'filter applied');
  const toggle = shadow.querySelector('.ghsa-filter-toggle');
  toggle.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  const usersTab = [...shadow.querySelectorAll('.ghsa-tab')].find((t) => t.getAttribute('data-type') === 'users');
  usersTab.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  assert.equal(shadow.querySelector('.ghsa-field-search').value, '');
  assert.equal(shadow.querySelector('.ghsa-filter-toggle').classList.contains('on'), false);
  assert.ok(shadow.querySelectorAll('.ghsa-field').length > 10, 'new type shows its fields');
});

test('field filter also matches group titles', () => {
  const dom = makeDom();
  const { window } = dom;
  window.eval(code);
  const shadow = openViaHeader(window);
  const filter = shadow.querySelector('.ghsa-field-search');
  filter.value = '时间';
  filter.dispatchEvent(new window.Event('input', { bubbles: true }));
  const texts = [...shadow.querySelectorAll('.ghsa-field')].map((f) => f.textContent).join(' ');
  assert.match(texts, /created:/);
  assert.ok(shadow.querySelectorAll('.ghsa-field').length > 0);
});

test('pressing ? inside the panel opens the shortcuts help', () => {
  const dom = makeDom();
  const { window } = dom;
  window.eval(code);
  openViaHeader(window);
  window.document.dispatchEvent(new window.KeyboardEvent('keydown', { key: '?', bubbles: true, cancelable: true }));
  const dialogs = [...window.document.querySelector('#ghsa-host').shadowRoot.querySelectorAll('.ghsa-cl-modal')];
  assert.ok(dialogs.length > 0, 'help dialog opened');
  assert.match(dialogs[dialogs.length - 1].textContent, /快捷键/);
});

test('detects user and organization profile scopes from profile meta tags', () => {
  const userDom = makeDom('https://github.com/octocat');
  const m1 = userDom.window.document.createElement('meta');
  m1.setAttribute('property', 'profile:username');
  m1.setAttribute('content', 'octocat');
  userDom.window.document.head.appendChild(m1);
  userDom.window.eval(code);
  const s1 = openViaHeader(userDom.window);
  assert.equal(s1.querySelector('.ghsa-scope-value').textContent, 'user:octocat');

  const orgDom = makeDom('https://github.com/vercel');
  const m2 = orgDom.window.document.createElement('meta');
  m2.setAttribute('property', 'profile:username');
  m2.setAttribute('content', 'vercel');
  orgDom.window.document.head.appendChild(m2);
  const m3 = orgDom.window.document.createElement('meta');
  m3.setAttribute('name', 'hovercard-subject-tag');
  m3.setAttribute('content', 'organization:14985020');
  orgDom.window.document.head.appendChild(m3);
  orgDom.window.eval(code);
  const s2 = openViaHeader(orgDom.window);
  assert.equal(s2.querySelector('.ghsa-scope-value').textContent, 'org:vercel');
});
