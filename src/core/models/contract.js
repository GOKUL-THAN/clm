// ==============================================================================
// src/core/models/contract.js
// Enterprise FinTech CLM Contract Aggregate Root & Domain Invariants
// ==============================================================================

'use strict';

class Contract {
    constructor(data = {}) {
        this.id = data.id || `cnt-${Date.now()}`;
        this.tenant_id = data.tenant_id || 'default-tenant';
        this.contract_number = data.contract_number || `CNT-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;
        this.title = data.title || 'Untitled Agreement';
        this.type = data.type || 'General';
        this.department = data.department || 'Legal';
        this.status = data.status || 'draft';
        this.stage = data.stage || 'intake_requested';
        this.counterparty_name = data.counterparty_name || '';
        this.counterparty_email = data.counterparty_email || '';
        this.effective_date = data.effective_date || new Date().toISOString();
        this.expiration_date = data.expiration_date || new Date(Date.now() + 365 * 86400000).toISOString();
        this.total_value = parseFloat(data.total_value || 0);
        this.currency = data.currency || 'USD';
        this.payment_terms = data.payment_terms || 'Net 30';
        this.current_version = parseInt(data.current_version || 1, 10);
        this.custom_fields = data.custom_fields || {};
        this.metadata = data.metadata || {};
        this.created_at = data.created_at || new Date().toISOString();
        this.updated_at = data.updated_at || new Date().toISOString();
    }

    validateInvariants() {
        const errors = [];
        if (!this.title || this.title.trim() === '') errors.push('Contract title is required');
        if (!this.tenant_id) errors.push('Tenant ID is required for multi-tenant isolation');
        if (isNaN(this.total_value) || this.total_value < 0) errors.push('Total value must be a non-negative number');
        if (!this.currency || this.currency.length !== 3) errors.push('Valid 3-letter currency code required');
        return { isValid: errors.length === 0, errors };
    }

    toJSON() {
        return { ...this };
    }
}

module.exports = Contract;
