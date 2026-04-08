/**
 * auditLogger.js – thin façade over adminDb for recording audit events.
 *
 * Re-exports appendAuditLog and listAuditLogs so callers only need to import
 * from this module without coupling directly to the storage layer.
 */
export { appendAuditLog, listAuditLogs } from '../storage/adminDb.js'
