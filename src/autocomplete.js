// ===== autocomplete.js =====
// Suggest qualifier names and common values for the raw query editor.
// Pure functions: no DOM, easy to unit-test.

/** Return the whitespace-delimited token that contains the caret. */
export function getTokenAt(text, caret) {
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
export function getSuggestions(token, ctx) {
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
export function collectQualifiers(types) {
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
