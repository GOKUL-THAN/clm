// ==============================================================================
// src/core/audit/hash-chain-audit.js
// Enterprise FinTech Cryptographic SHA-256 Hash-Chained Audit Trail Service (WORM)
// ==============================================================================

'use strict';

const crypto = require('crypto');

class AuditTrailService {
    constructor() {
        this.genesisHash = '0000000000000000000000000000000000000000000000000000000000000000';
        this.chain = [];
    }

    calculateHash(prevHash, payload, timestamp) {
        const content = `${prevHash}|${timestamp}|${JSON.stringify(payload)}`;
        return crypto.createHash('sha256').update(content, 'utf8').digest('hex');
    }

    append(action, entityType, entityId, tenantId, actor, details = {}) {
        const timestamp = new Date().toISOString();
        const prevHash = this.chain.length > 0 ? this.chain[this.chain.length - 1].hash : this.genesisHash;
        const payload = { action, entityType, entityId, tenantId, actor, details };
        const hash = this.calculateHash(prevHash, payload, timestamp);

        const entry = {
            index: this.chain.length,
            timestamp,
            action,
            entity_type: entityType,
            entity_id: entityId,
            tenant_id: tenantId,
            actor,
            details,
            prev_hash: prevHash,
            hash
        };

        this.chain.push(entry);
        return entry;
    }

    verifyChain() {
        for (let i = 0; i < this.chain.length; i++) {
            const entry = this.chain[i];
            const expectedPrevHash = i === 0 ? this.genesisHash : this.chain[i - 1].hash;

            if (entry.prev_hash !== expectedPrevHash) {
                return {
                    valid: false,
                    tamperedIndex: i,
                    reason: `Broken hash chain at block #${i}: previous hash mismatch`
                };
            }

            const payload = {
                action: entry.action,
                entityType: entry.entity_type,
                entityId: entry.entity_id,
                tenantId: entry.tenant_id,
                actor: entry.actor,
                details: entry.details
            };
            const recalculation = this.calculateHash(entry.prev_hash, payload, entry.timestamp);

            if (recalculation !== entry.hash) {
                return {
                    valid: false,
                    tamperedIndex: i,
                    reason: `Tampered block payload at block #${i}: SHA-256 digest failed verification`
                };
            }
        }

        return {
            valid: true,
            totalBlocks: this.chain.length,
            latestHash: this.chain.length > 0 ? this.chain[this.chain.length - 1].hash : this.genesisHash
        };
    }

    getEntries(tenantId = null, entityId = null) {
        let results = this.chain;
        if (tenantId) results = results.filter(e => e.tenant_id === tenantId);
        if (entityId) results = results.filter(e => e.entity_id === entityId);
        return results;
    }
}

// Global singleton instance for in-process runtime audit logging
const auditTrailInstance = new AuditTrailService();

module.exports = {
    AuditTrailService,
    auditTrail: auditTrailInstance
};
