/** Safely read a JSON value from localStorage; returns fallback on error or missing key. */
export function getJSON(key, fallback = null) {
  try {
    const raw = localStorage.getItem(key)
    return raw !== null ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

/** Safely write a JSON value to localStorage; silently ignores quota/security errors. */
export function setJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // storage full or unavailable — no-op
  }
}
