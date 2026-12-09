// Move only this project's prior tab session. No unrelated keys are copied or cleared.
export function authStorage(browser, key) {
  try {
    const local = browser.localStorage;
    const probe = key + '-availability';
    local.setItem(probe, '1'); local.removeItem(probe);
    try {
      const previous = browser.sessionStorage.getItem(key);
      if (!local.getItem(key) && previous) local.setItem(key, previous);
      browser.sessionStorage.removeItem(key);
    } catch { /* A blocked legacy tab store must not break durable auth. */ }
    return { storage: local, temporary: false };
  } catch {
    return { storage: browser.sessionStorage, temporary: true };
  }
}
