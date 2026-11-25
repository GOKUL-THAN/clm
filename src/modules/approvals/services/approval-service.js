// ==============================================================================
// src/modules/approvals/services/approval-service.js
// Enterprise FinTech Maker-Checker Approval Workflow Service
// ==============================================================================

'use strict';

const { approvalRuleEngine } = require('../../../customization/rule-engine/policy-evaluator.js');
const { auditTrail } = require('../../../core/audit/hash-chain-audit.js');
const { eventBus } = require('../../../shared/events/event-bus.js');

class ApprovalWorkflowService {
    constructor() {
        this.activeApprovals = [];
    }

    createApprovalRequest(contract, requesterId) {
        const policyResolution = approvalRuleEngine.determineRequiredApprovals(contract);
        const req = {
            id: `appr-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
            contract_id: contract.id,
            tenant_id: contract.tenant_id,
            requester_id: requesterId,
            status: 'pending',
            required_roles: policyResolution.requiredRoles,
            matched_rules: policyResolution.matchedRules,
            created_at: new Date().toISOString()
        };

        this.activeApprovals.push(req);

        // Audit Trail Block Creation
        auditTrail.append('APPROVAL_REQUEST_CREATED', 'Contract', contract.id, contract.tenant_id, requesterId, {
            approval_id: req.id,
            required_roles: req.required_roles
        });

        // Publish Domain Event
        eventBus.publish('ApprovalRequested', { approval_id: req.id, contract_id: contract.id, tenant_id: contract.tenant_id });

        return req;
    }

    processDecision(approvalId, approverId, decision, comments = '') {
        const item = this.activeApprovals.find(a => a.id === approvalId);
        if (!item) {
            throw new Error(`Approval request ${approvalId} not found`);
        }

        // Segregation of Duties Enforcement (Maker-Checker)
        const check = approvalRuleEngine.validateApprovalAction(item, item.requester_id, approverId);
        if (!check.allowed) {
            throw new Error(check.reason);
        }

        item.status = decision === 'approve' ? 'approved' : 'rejected';
        item.approver_id = approverId;
        item.comments = comments;
        item.decided_at = new Date().toISOString();

        // Audit Trail Block Creation
        auditTrail.append(`APPROVAL_${decision.toUpperCase()}D`, 'Contract', item.contract_id, item.tenant_id, approverId, {
            approval_id: item.id,
            decision,
            comments
        });

        // Publish Domain Event
        eventBus.publish('ApprovalDecided', { approval_id: item.id, decision, contract_id: item.contract_id });

        return item;
    }
}

const approvalServiceInstance = new ApprovalWorkflowService();

module.exports = {
    ApprovalWorkflowService,
    approvalService: approvalServiceInstance
};
