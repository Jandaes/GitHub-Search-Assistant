// ===== regex-builder.js =====
// A mouse-friendly regex builder for people who don't know regex.
// Produces GitHub-code-search-compatible regex (no look-around).
//
// A "step" is one fragment of the pattern, e.g.:
//   { type: 'digit', quant: 'range', n: 1, m: 3 }  ->  \d{1,3}
//   { type: 'text', value: 'error', quant: '1' }   ->  error
//   { type: 'start' }                              ->  ^

export const REGEX_TYPES = [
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

export const REGEX_QUANTS = [
  { value: '1', label: '1 次' },
  { value: '?', label: '0 或 1 次' },
  { value: '*', label: '0 次或更多' },
  { value: '+', label: '1 次或更多' },
  { value: 'n', label: '正好 N 次' },
  { value: 'range', label: 'N 到 M 次' },
];

// Ready-made patterns for common needs (kept GitHub-regex compatible).
export const REGEX_PRESETS = [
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
export function escapeRegex(s) {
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
export function buildRegexFromSteps(steps) {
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
export function describeSteps(steps) {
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
export function parseRegexToSteps(pattern) {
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
export function testRegex(pattern, text) {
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
