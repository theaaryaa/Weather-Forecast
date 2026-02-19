const store = new Map();

function setCacheEntry(key, value) {
  store.set(key, {
    value,
    createdAt: Date.now()
  });
}

function getCacheEntry(key, ttlMs) {
  const cached = store.get(key);
  if (!cached) {
    return { hit: false, stale: false, value: null };
  }

  const age = Date.now() - cached.createdAt;
  if (age <= ttlMs) {
    return { hit: true, stale: false, value: cached.value };
  }

  return { hit: false, stale: true, value: cached.value };
}

module.exports = {
  setCacheEntry,
  getCacheEntry
};