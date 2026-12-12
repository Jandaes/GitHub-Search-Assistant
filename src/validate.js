// ===== validate.js =====
// Detect contradictory filters and return human-readable warnings.
// Pure function: no DOM. Warnings never block the search.

export function findConflicts(typeDef, state) {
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
export function findQueryWarnings(query) {
  const out = [];
  const s = String(query || '').trim();
  if (!s) return out;
  if (s.length > 256) out.push(`查询较长（${s.length} 字符），GitHub 可能会截断或返回错误。`);
  const quals = (s.match(/(^|\s)[a-z][a-z-]*:/g) || []).length;
  if (quals >= 20) out.push(`条件较多（约 ${quals} 个），建议精简，避免结果为空。`);
  return out;
}

/** Detect obviously malformed search syntax (e.g. an unclosed quote). */
export function findSyntaxWarnings(query) {
  const out = [];
  const s = String(query || '');
  if (!s.trim()) return out;
  const quotes = (s.match(/"/g) || []).length;
  if (quotes % 2 !== 0) out.push('引号未闭合，GitHub 可能忽略该片段或报错。');
  return out;
}

/** Validate numeric/date field values (invalid numbers, reversed ranges). */
export function findFieldWarnings(typeDef, state) {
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
