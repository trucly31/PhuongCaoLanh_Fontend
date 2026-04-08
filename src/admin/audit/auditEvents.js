/**
 * auditEvents.js – lightweight event utility for broadcasting audit log changes
 * within the same browser tab.
 */

export const AUDIT_LOGS_CHANGED_EVENT = 'admin:auditLogsChanged'

/** Dispatch the audit-logs-changed event on window. */
export function emitAuditLogsChanged() {
  window.dispatchEvent(new Event(AUDIT_LOGS_CHANGED_EVENT))
}

/**
 * Attach a listener for audit-log changes and return a cleanup function.
 * @param {() => void} handler
 * @returns {() => void} cleanup
 */
export function onAuditLogsChanged(handler) {
  window.addEventListener(AUDIT_LOGS_CHANGED_EVENT, handler)
  return () => window.removeEventListener(AUDIT_LOGS_CHANGED_EVENT, handler)
}
