const SENSITIVE_KEYS = new Set([
  "passwordHash",
  "password",
  "evidenceSummary",
  "evidenceStorageKey",
  "storageRef",
  "claimEvidence",
  "documentPayload",
  "applicantNotes",
]);

/** Redact sensitive fields before persistence or display in the audit UI. */
export function sanitizeForAudit(value: unknown, depth = 0): unknown {
  if (depth > 6) return "[truncated]";
  if (value === null || value === undefined) return value;
  if (typeof value === "string") {
    if (value.length > 500) return `${value.slice(0, 500)}…`;
    return value;
  }
  if (typeof value !== "object") return value;
  if (Array.isArray(value)) {
    return value.slice(0, 30).map((v) => sanitizeForAudit(v, depth + 1));
  }
  const out: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
    if (SENSITIVE_KEYS.has(key)) {
      out[key] = "[redacted]";
      continue;
    }
    if (key.toLowerCase().includes("password")) {
      out[key] = "[redacted]";
      continue;
    }
    out[key] = sanitizeForAudit(val, depth + 1);
  }
  return out;
}

export function auditStateSnapshot(value: unknown): string | undefined {
  if (value === undefined) return undefined;
  try {
    return JSON.stringify(sanitizeForAudit(value), null, 0);
  } catch {
    return undefined;
  }
}

/** Strip sensitive fragments from free-text audit detail. */
export function sanitizeAuditDetail(detail: string | undefined): string | undefined {
  if (!detail) return detail;
  if (/password|hash|evidence/i.test(detail) && detail.length > 80) {
    return detail.slice(0, 80) + "…";
  }
  return detail.length > 600 ? detail.slice(0, 600) + "…" : detail;
}