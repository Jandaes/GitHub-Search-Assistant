// ===== config-io.js =====
// Export/import local configuration (history + saved presets) as JSON.

export const CONFIG_APP = 'github-search-assistant';
export const CONFIG_VERSION = 1;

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
export function buildConfig(history, presets, settings, exportedAt) {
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
export function parseConfig(text) {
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
export function downloadJson(filename, data) {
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
