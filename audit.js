import { asc, desc, sql } from 'drizzle-orm';
import { getDb } from '../db/index.js';
import { auditLog } from '../db/schema.js';
import { sha256Hex } from '../utils/crypto.js';
function stableStringify(value) {
    if (value === null || typeof value !== 'object') {
        return JSON.stringify(value);
    }
    if (Array.isArray(value)) {
        return `[${value.map(stableStringify).join(',')}]`;
    }
    const entries = Object.entries(value)
        .filter(([, v]) => v !== undefined)
        .sort(([a], [b]) => a.localeCompare(b));
    return `{${entries.map(([k, v]) => `${JSON.stringify(k)}:${stableStringify(v)}`).join(',')}}`;
}
function canonicalPayload(params) {
    return stableStringify({
        seq: params.seq,
        actorId: params.actorId,
        action: params.action,
        resourceType: params.resourceType,
        resourceId: params.resourceId,
        detailsJson: params.detailsJson,
        prevHash: params.prevHash,
        createdAtIso: params.createdAtIso,
    });
}
/**
 * Appends an immutable, hash-chained entry to audit_log using a transaction advisory lock.
 */
export async function appendAuditLog(input) {
    const db = getDb();
    return db.transaction(async (tx) => {
        await tx.execute(sql `SELECT pg_advisory_xact_lock(998877)`);
        const [lastEntry] = await tx
            .select()
            .from(auditLog)
            .orderBy(desc(auditLog.seq))
            .limit(1);
        const seq = lastEntry ? lastEntry.seq + 1 : 1;
        const prevHash = lastEntry ? lastEntry.entryHash : 'GENESIS';
        const createdAt = new Date();
        // Truncate to milliseconds so PostgreSQL timestamptz round-trips identically
        const createdAtTrunc = new Date(Math.floor(createdAt.getTime() / 1000) * 1000);
        const detailsJson = input.details ?? {};
        const actorId = input.actorId ?? null;
        const resourceId = input.resourceId ?? null;
        const entryHash = sha256Hex(canonicalPayload({
            seq,
            actorId,
            action: input.action,
            resourceType: input.resourceType,
            resourceId,
            detailsJson,
            prevHash,
            createdAtIso: createdAtTrunc.toISOString(),
        }));
        const [inserted] = await tx
            .insert(auditLog)
            .values({
            seq,
            actorId,
            action: input.action,
            resourceType: input.resourceType,
            resourceId,
            detailsJson,
            prevHash,
            entryHash,
            createdAt: createdAtTrunc,
        })
            .returning();
        return inserted;
    });
}
/**
 * Verifies the entire audit_log hash chain on read to detect tampering or deletions.
 */
export async function verifyAuditChain() {
    const db = getDb();
    const rows = await db.select().from(auditLog).orderBy(asc(auditLog.seq));
    if (rows.length === 0) {
        return { valid: true, totalEntries: 0, brokenAtSeq: null, lastHash: null };
    }
    let expectedPrevHash = 'GENESIS';
    for (let i = 0; i < rows.length; i++) {
        const row = rows[i];
        const expectedSeq = i + 1;
        if (row.seq !== expectedSeq || row.prevHash !== expectedPrevHash) {
            return {
                valid: false,
                totalEntries: rows.length,
                brokenAtSeq: row.seq,
                lastHash: rows[rows.length - 1]?.entryHash ?? null,
            };
        }
        const recomputed = sha256Hex(canonicalPayload({
            seq: row.seq,
            actorId: row.actorId ?? null,
            action: row.action,
            resourceType: row.resourceType,
            resourceId: row.resourceId ?? null,
            detailsJson: (row.detailsJson ?? {}),
            prevHash: row.prevHash,
            createdAtIso: new Date(row.createdAt).toISOString(),
        }));
        if (recomputed !== row.entryHash) {
            return {
                valid: false,
                totalEntries: rows.length,
                brokenAtSeq: row.seq,
                lastHash: rows[rows.length - 1]?.entryHash ?? null,
            };
        }
        expectedPrevHash = row.entryHash;
    }
    return {
        valid: true,
        totalEntries: rows.length,
        brokenAtSeq: null,
        lastHash: expectedPrevHash,
    };
}
//# sourceMappingURL=audit.js.map