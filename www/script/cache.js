/**
 * @param {string} storageName
 * @param {string} key
 * @param {number} maxAge
 * @return {?}
 */
export function readCache(storageName, key, maxAge) {
  try {
    const cached = JSON.parse(window[storageName].getItem(key));
    if (cached && Date.now() - cached.t < maxAge) {
      return cached.d;
    }
  } catch {
    // Storage may be unavailable or contain invalid JSON.
  }
  return undefined;
}

/**
 * @param {string} storageName
 * @param {string} key
 * @param {?} data
 */
export function writeCache(storageName, key, data) {
  try {
    window[storageName].setItem(
      key,
      JSON.stringify({ t: Date.now(), d: data }),
    );
  } catch {
    // The website can still work without persistent storage.
  }
}
