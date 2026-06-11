const store = (() => {
  const state = {};
  const listeners = {};

  function lsKey(k) { return CFG.LS_PREFIX + k; }

  function get(key, def = null) {
    if (key in state) return state[key];
    try {
      const v = localStorage.getItem(lsKey(key)) || localStorage.getItem(key);
      if (v === null) return def;
      return JSON.parse(v);
    } catch { return def; }
  }

  function set(key, val) {
    state[key] = val;
    try { localStorage.setItem(lsKey(key), JSON.stringify(val)); } catch {}
    _notify(key, val);
  }

  function del(key) {
    delete state[key];
    localStorage.removeItem(lsKey(key));
    localStorage.removeItem(key);
    _notify(key, undefined);
  }

  function _notify(key, val) {
    (listeners[key] || []).forEach(fn => {
      try { fn(val); } catch {}
    });
    (listeners['*'] || []).forEach(fn => {
      try { fn(key, val); } catch {}
    });
  }

  function on(key, fn) {
    (listeners[key] = listeners[key] || []).push(fn);
    return () => {
      listeners[key] = (listeners[key] || []).filter(f => f !== fn);
    };
  }

  function clear() {
    Object.keys(state).forEach(k => delete state[k]);
    const toRemove = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && (k.startsWith(CFG.LS_PREFIX) || ['token', 'user', 'done', 'appStats', 'speakHistory', 'cl', 'xp', 'achievements'].includes(k))) {
        toRemove.push(k);
      }
    }
    toRemove.forEach(k => localStorage.removeItem(k));
    _notify('*', undefined);
  }

  return { get, set, del, on, clear };
})();
