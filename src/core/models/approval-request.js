// ==============================================================================
// src/core/models/approval-request.js
// Enterprise FinTech Approval Request & Maker-Checker Segregation of Duties
// ==============================================================================

'use strict';

class ApprovalRequest {
    constructor(data = {}) {
        this.id = data.id || `appr-${Date.now()}`;
        this.contract_id = data.contract_id;
        this.tenant_id = data.tenant_id || 'default-tenant';
        this.requester_id = data.requester_id;
        this.approver_id = data.approver_id;
        this.stage = data.stage || 'Legal_Review';
        this.status = data.status || 'pending'; // pending, approved, rejected
        this.comments = data.comments || '';
        this.created_at = data.created_at || new Date().toISOString();
        this.decided_at = data.decided_at || null;
    }

    validateSegregationOfDuties(actorId) {
        if (this.requester_id && actorId && this.requester_id === actorId) {
            return {
                allowed: false,
                reason: 'Maker-Checker Segregation of Duties violation: Contract creator/requester cannot approve their own request.'
            };
        }
        return { allowed: true };
    }

    approve(approverId, comments = '') {
        const check = this.validateSegregationOfDuties(approverId);
        if (!check.allowed) {
            throw new Error(check.reason);
        }
        this.status = 'approved';
        this.approver_id = approverId;
        this.comments = comments;
        this.decided_at = new Date().toISOString();
        return this;
    }

    reject(approverId, comments = '') {
        this.status = 'rejected';
        this.approver_id = approverId;
        this.comments = comments;
        this.decided_at = new Date().toISOString();
        return this;
    }
}

module.exports = ApprovalRequest;
