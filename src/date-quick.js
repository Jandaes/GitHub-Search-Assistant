// ===== date-quick.js =====
// Turn "最近 7 天 / 本月 / 今年…" into concrete GitHub date filters.
// Pure function with an injected `now` so it is deterministic & testable.

export const DATE_QUICK_OPTIONS = [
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
export function quickDateRange(key, now) {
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
