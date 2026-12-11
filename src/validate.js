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
