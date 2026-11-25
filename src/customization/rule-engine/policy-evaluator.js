// ==============================================================================
// src/customization/rule-engine/policy-evaluator.js
// Enterprise FinTech Declarative Approval Rule & Segregation of Duties Engine
// ==============================================================================

'use strict';

class ApprovalRuleEngine {
    constructor() {
        this.rules = [];
        this._initializeDefaultPolicies();
    }

    _initializeDefaultPolicies() {
        // 1. High-Value Financial Contract Threshold Policy
        this.registerRule({
            id: 'rule-high-value-procurement',
            name: 'High-Value Financial Contract Approval',
            description: 'Contracts with value >= $100,000 require VP Finance and Legal signoff',
            evaluate: (contract) => parseFloat(contract.total_value || 0) >= 100000,
            required_roles: ['Legal_Counsel', 'VP_Finance'],
            enforce_segregation_of_duties: true
        });

        // 2. High-Risk or Specialized Agreement Policy
        this.registerRule({
            id: 'rule-specialized-agreements',
            name: 'Specialized Agreement Governance',
            description: 'Derivatives, SLA, or Cross-border agreements require Compliance signoff',
            evaluate: (contract) => ['derivatives', 'cross_border', 'sla'].includes(String(contract.type).toLowerCase()),
            required_roles: ['Chief_Compliance_Officer'],
            enforce_segregation_of_duties: true
        });

        // 3. Baseline Delegation of Authority (DOA) Matrix Policy
        this.registerRule({
            id: 'rule-baseline-doa',
            name: 'Standard Delegation of Authority Policy',
            description: 'All contracts require at least one authorized reviewer',
            evaluate: () => true,
            required_roles: ['Department_Head'],
            enforce_segregation_of_duties: true
        });
    }

    registerRule(rule) {
        if (!rule.id || typeof rule.evaluate !== 'function') {
            throw new Error('Valid rule ID and evaluate function are required');
        }
        this.rules.unshift(rule); // Higher priority first
    }

    determineRequiredApprovals(contract) {
        const matchingRules = this.rules.filter(r => {
            try {
                return r.evaluate(contract);
            } catch (e) {
                return false;
            }
        });

        const requiredRoles = new Set();
        let enforceSoD = false;

        for (const rule of matchingRules) {
            if (rule.required_roles) {
                rule.required_roles.forEach(role => requiredRoles.add(role));
            }
            if (rule.enforce_segregation_of_duties) {
                enforceSoD = true;
            }
        }

        return {
            matchedRules: matchingRules.map(r => ({ id: r.id, name: r.name })),
            requiredRoles: Array.from(requiredRoles),
            enforceSegregationOfDuties: enforceSoD
        };
    }

    validateApprovalAction(contract, requesterId, approverId) {
        if (!approverId) {
            return { allowed: false, reason: 'Approver identity required' };
        }
        if (requesterId && requesterId === approverId) {
            return {
                allowed: false,
                reason: 'Maker-Checker Segregation of Duties violation: Requester cannot self-approve.'
            };
        }
        return { allowed: true };
    }
}

const approvalRuleEngineInstance = new ApprovalRuleEngine();

module.exports = {
    ApprovalRuleEngine,
    approvalRuleEngine: approvalRuleEngineInstance
};
