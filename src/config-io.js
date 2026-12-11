// ===== config-io.js =====
// Export/import local configuration (history + saved presets) as JSON.

export const CONFIG_APP = 'github-search-assistant';
export const CONFIG_VERSION = 1;

/** Build a portable config object from history & preset entries. */
export function buildConfig(history, presets, exportedAt) {
  return {
    app: CONFIG_APP,
    configVersion: CONFIG_VERSION,
    exportedAt: exportedAt || new Date().toISOString(),
    history: Array.isArray(history) ? history : [],
    presets: Array.isArray(presets) ? presets : [],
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
  return { ok: true, history, presets };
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
