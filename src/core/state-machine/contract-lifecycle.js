// ==============================================================================
// src/core/state-machine/contract-lifecycle.js
// 26-Stage Formal Lifecycle State Machine & Transition Guards
// ==============================================================================

'use strict';

const STAGES = {
    // 1. Intake
    STAGE_01: { id: 'STAGE-01', name: 'Intake Request Submission', macro: 'Intake', next: ['STAGE-02'] },
    STAGE_02: { id: 'STAGE-02', name: 'Triage & Qualification', macro: 'Intake', next: ['STAGE-03'] },
    // 2. Authoring
    STAGE_03: { id: 'STAGE-03', name: 'Template & Clause Selection', macro: 'Authoring', next: ['STAGE-04'] },
    STAGE_04: { id: 'STAGE-04', name: 'Dynamic Drafting & Assembly', macro: 'Authoring', next: ['STAGE-05'] },
    STAGE_05: { id: 'STAGE-05', name: 'AI Semantic Risk Evaluation', macro: 'Authoring', next: ['STAGE-06'] },
    STAGE_06: { id: 'STAGE-06', name: 'Version Seal & Baseline Lock', macro: 'Authoring', next: ['STAGE-07', 'STAGE-11'] },
    // 3. Negotiation
    STAGE_07: { id: 'STAGE-07', name: 'Negotiation Workspace Setup', macro: 'Negotiation', next: ['STAGE-08'] },
    STAGE_08: { id: 'STAGE-08', name: 'External Redlining', macro: 'Negotiation', next: ['STAGE-09'] },
    STAGE_09: { id: 'STAGE-09', name: 'Redline Reconciliation', macro: 'Negotiation', next: ['STAGE-10'] },
    STAGE_10: { id: 'STAGE-10', name: 'Clean Draft Finalization', macro: 'Negotiation', next: ['STAGE-11'] },
    // 4. Approval
    STAGE_11: { id: 'STAGE-11', name: 'DOA Threshold & Routing', macro: 'Approval', next: ['STAGE-12'] },
    STAGE_12: { id: 'STAGE-12', name: 'Segregation of Duties Enforcement', macro: 'Approval', next: ['STAGE-13'] },
    STAGE_13: { id: 'STAGE-13', name: 'Multi-Tier Approval Execution', macro: 'Approval', next: ['STAGE-14'] },
    // 5. Signature
    STAGE_14: { id: 'STAGE-14', name: 'Signing Route Configuration', macro: 'Signature', next: ['STAGE-15'] },
    STAGE_15: { id: 'STAGE-15', name: 'Signer Identity Authentication', macro: 'Signature', next: ['STAGE-16'] },
    STAGE_16: { id: 'STAGE-16', name: 'Cryptographic Signature Execution', macro: 'Signature', next: ['STAGE-17'] },
    STAGE_17: { id: 'STAGE-17', name: 'Evidence Packet Packaging & Seal', macro: 'Signature', next: ['STAGE-18'] },
    // 6. Post-Execution & Governance
    STAGE_18: { id: 'STAGE-18', name: 'Executed Repository Ingestion', macro: 'PostExecution', next: ['STAGE-19'] },
    STAGE_19: { id: 'STAGE-19', name: 'Obligation Extraction & Assignment', macro: 'PostExecution', next: ['STAGE-20'] },
    STAGE_20: { id: 'STAGE-20', name: 'Milestone Tracking & SLA Radar', macro: 'PostExecution', next: ['STAGE-21'] },
    STAGE_21: { id: 'STAGE-21', name: 'ERP & Billing Integration Sync', macro: 'PostExecution', next: ['STAGE-22'] },
    STAGE_22: { id: 'STAGE-22', name: 'Three-Way Invoice Reconciliation', macro: 'PostExecution', next: ['STAGE-23'] },
    STAGE_23: { id: 'STAGE-23', name: 'Amendment & Addendum Processing', macro: 'PostExecution', next: ['STAGE-24', 'STAGE-25'] },
    STAGE_24: { id: 'STAGE-24', name: 'Renewal Window Evaluation', macro: 'PostExecution', next: ['STAGE-25', 'STAGE-01'] },
    STAGE_25: { id: 'STAGE-25', name: 'Termination & Runbook Governance', macro: 'PostExecution', next: ['STAGE-26'] },
    STAGE_26: { id: 'STAGE-26', name: 'Immutable WORM Archive & Retention', macro: 'PostExecution', next: [] }
};

class ContractLifecycleStateMachine {
    static getStages() {
        return STAGES;
    }

    static getStage(stageId) {
        if (!stageId) return null;
        const normalized = String(stageId).toUpperCase().replace('-', '_');
        return STAGES[normalized] || STAGES[stageId] || null;
    }

    static canTransition(fromStageId, toStageId) {
        if (!fromStageId || !toStageId) return false;
        if (fromStageId === toStageId) return true; // Idempotent
        const stage = this.getStage(fromStageId);
        if (!stage) return false;
        const targetHyphen = String(toStageId).toUpperCase().replace('_', '-');
        const targetUnderscore = String(toStageId).toUpperCase().replace('-', '_');
        return stage.next.includes(targetHyphen) || stage.next.includes(targetUnderscore) || stage.next.includes(toStageId);
    }

    static validateTransition(contract, targetStageId, context = {}) {
        const currentStageId = contract.stage_id || 'STAGE-01';
        if (!this.canTransition(currentStageId, targetStageId)) {
            return {
                allowed: false,
                reason: `Invalid transition from stage ${currentStageId} to ${targetStageId}`
            };
        }
        return { allowed: true };
    }
}

module.exports = {
    ContractLifecycleStateMachine,
    STAGES
};
