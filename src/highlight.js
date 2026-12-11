// ===== highlight.js =====
// Tokenize a GitHub search query into safe HTML for syntax highlighting.
// Pure function: escapes all user text, never injects it as markup.

function escapeHtml(s) {
  return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}

function span(cls, text) {
  return '<span class="ghsa-hl-' + cls + '">' + escapeHtml(text) + '</span>';
}

export function highlightQuery(text) {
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
