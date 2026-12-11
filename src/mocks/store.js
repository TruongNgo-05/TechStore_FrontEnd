const memoryFallback = new Map();

function hasBrowserStorage() {
  try {
    return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
  } catch {
    return false;
  }
}

export const mockStorage = {
  getItem(key) {
    if (hasBrowserStorage()) {
      return window.localStorage.getItem(key);
    }
    return memoryFallback.has(key) ? memoryFallback.get(key) : null;
  },

  setItem(key, value) {
    if (hasBrowserStorage()) {
      window.localStorage.setItem(key, value);
    } else {
      memoryFallback.set(key, String(value));
    }
  },

  removeItem(key) {
    if (hasBrowserStorage()) {
      window.localStorage.removeItem(key);
    } else {
      memoryFallback.delete(key);
    }
  },

  getJSON(key, defaultValue = null) {
    try {
      const raw = this.getItem(key);
      if (!raw) return defaultValue;
      return JSON.parse(raw);
    } catch {
      return defaultValue;
    }
  },

  setJSON(key, value) {
    this.setItem(key, JSON.stringify(value));
  },
};
