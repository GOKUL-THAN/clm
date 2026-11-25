// ==============================================================================
// src/integrations/adapters/erp-adapter.js
// ERP & Ledger Reconciliation Strategy Adapter (SAP, Coupa, Oracle)
// ==============================================================================

'use strict';

const BaseAdapter = require('./base-adapter.js');

class ErpAdapter extends BaseAdapter {
    constructor(provider = 'SAP', config = {}) {
        super(`ERP:${provider}`, config);
        this.provider = provider;
    }

    async execute(action, payload = {}) {
        if (action === 'three_way_match') {
            const poAmount = parseFloat(payload.po_amount || 0);
            const invoiceAmount = parseFloat(payload.invoice_amount || 0);
            const contractValue = parseFloat(payload.contract_value || 0);
            const tolerance = 0.05; // 5% tolerance

            const diff = Math.abs(poAmount - invoiceAmount);
            const matches = diff <= (poAmount * tolerance);

            return {
                provider: this.provider,
                reconciliation_id: `rec-${Date.now()}`,
                status: matches ? 'matched' : 'variance_flagged',
                po_amount: poAmount,
                invoice_amount: invoiceAmount,
                variance_amount: diff,
                tolerance_pct: tolerance * 100,
                auto_approved: matches && invoiceAmount <= 50000,
                timestamp: new Date().toISOString()
            };
        }

        if (action === 'sync_contract') {
            return {
                provider: this.provider,
                external_ref: `ERP-CNT-${Date.now()}`,
                sync_status: 'SUCCESS',
                synced_at: new Date().toISOString()
            };
        }

        throw new Error(`Unsupported ERP action: ${action}`);
    }
}

module.exports = ErpAdapter;
