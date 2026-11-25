// ==============================================================================
// src/customization/custom-fields/field-registry.js
// Enterprise FinTech Dynamic Custom Fields & Metadata Schema Registry
// ==============================================================================

'use strict';

class CustomFieldRegistry {
    constructor() {
        this.schemas = new Map();
        this.tenantOverrides = new Map();
        this._initializeDefaults();
    }

    _initializeDefaults() {
        // Standard NDA Form Definition
        this.registerSchema('nda', {
            type: 'nda',
            label: 'Non-Disclosure Agreement (NDA)',
            fields: [
                { name: 'title', label: 'Agreement Title', type: 'text', required: true, placeholder: 'e.g. Mutual NDA with Partner X' },
                { name: 'counterparty_name', label: 'Counterparty Name', type: 'text', required: true },
                { name: 'counterparty_email', label: 'Counterparty Email', type: 'email', required: true },
                { name: 'nda_type', label: 'NDA Type', type: 'select', required: true, options: ['Mutual', 'One-Way'] },
                { name: 'effective_date', label: 'Effective Date', type: 'date', required: true },
                { name: 'term_months', label: 'Term (Months)', type: 'number', required: true, default: 36 },
                { name: 'purpose', label: 'Purpose of Disclosure', type: 'textarea', required: true },
                { name: 'jurisdiction', label: 'Governing Law Jurisdiction', type: 'text', required: false }
            ]
        });

        // Standard MSA Form Definition
        this.registerSchema('msa', {
            type: 'msa',
            label: 'Master Services Agreement (MSA)',
            fields: [
                { name: 'title', label: 'Agreement Title', type: 'text', required: true },
                { name: 'counterparty_name', label: 'Counterparty Name', type: 'text', required: true },
                { name: 'counterparty_email', label: 'Counterparty Email', type: 'email', required: true },
                { name: 'estimated_value', label: 'Estimated Annual Value (USD)', type: 'number', required: true },
                { name: 'term_months', label: 'Term (Months)', type: 'number', required: true, default: 12 },
                { name: 'payment_terms', label: 'Payment Terms', type: 'text', required: true, default: 'Net 30' },
                { name: 'service_scope', label: 'Scope of Services', type: 'textarea', required: true },
                { name: 'liability_cap', label: 'Liability Cap (Months of Fees)', type: 'number', required: false, default: 12 },
                { name: 'jurisdiction', label: 'Governing Law Jurisdiction', type: 'text', required: false }
            ]
        });

        // Standard SOW Form Definition
        this.registerSchema('sowa', {
            type: 'sowa',
            label: 'Statement of Work (SOW)',
            fields: [
                { name: 'title', label: 'SOW Title', type: 'text', required: true },
                { name: 'counterparty_name', label: 'Counterparty Name', type: 'text', required: true },
                { name: 'parent_msa', label: 'Parent MSA Reference', type: 'text', required: false },
                { name: 'estimated_value', label: 'Estimated Value (USD)', type: 'number', required: true },
                { name: 'start_date', label: 'Start Date', type: 'date', required: true },
                { name: 'end_date', label: 'End Date', type: 'date', required: true },
                { name: 'deliverables', label: 'Key Deliverables', type: 'textarea', required: true },
                { name: 'milestones', label: 'Milestone Schedule', type: 'textarea', required: false }
            ]
        });

        // Standard SLA Form Definition
        this.registerSchema('sla', {
            type: 'sla',
            label: 'Service Level Agreement (SLA)',
            fields: [
                { name: 'title', label: 'SLA Title', type: 'text', required: true },
                { name: 'counterparty_name', label: 'Counterparty Name', type: 'text', required: true },
                { name: 'service_description', label: 'Service Description', type: 'textarea', required: true },
                { name: 'uptime_target', label: 'Uptime Target (%)', type: 'number', required: true, default: 99.9 },
                { name: 'response_time_critical', label: 'Response Time - Critical (mins)', type: 'number', required: true, default: 15 },
                { name: 'resolution_time_critical', label: 'Resolution Time - Critical (hrs)', type: 'number', required: true, default: 4 },
                { name: 'penalty_clause', label: 'Service Credit / Penalty Clause', type: 'textarea', required: false }
            ]
        });

        // Standard Vendor Agreement Form Definition
        this.registerSchema('vendor', {
            type: 'vendor',
            label: 'Vendor / Supplier Agreement',
            fields: [
                { name: 'title', label: 'Agreement Title', type: 'text', required: true },
                { name: 'counterparty_name', label: 'Vendor Name', type: 'text', required: true },
                { name: 'counterparty_email', label: 'Vendor Contact Email', type: 'email', required: true },
                { name: 'estimated_value', label: 'Estimated Value (USD)', type: 'number', required: true },
                { name: 'goods_services', label: 'Goods / Services Description', type: 'textarea', required: true },
                { name: 'insurance_required', label: 'Insurance Required', type: 'select', required: true, options: ['Yes', 'No'] },
                { name: 'background_check', label: 'Background Check Required', type: 'select', required: false, options: ['Yes', 'No'] },
                { name: 'term_months', label: 'Term (Months)', type: 'number', required: false, default: 12 }
            ]
        });
    }

    registerSchema(type, schema) {
        this.schemas.set(type.toLowerCase(), schema);
    }

    getSchema(type, tenantId = null) {
        const key = type.toLowerCase();
        if (tenantId && this.tenantOverrides.has(`${tenantId}:${key}`)) {
            return this.tenantOverrides.get(`${tenantId}:${key}`);
        }
        return this.schemas.get(key) || null;
    }

    getAllSchemas(tenantId = null) {
        const result = {};
        for (const [key, schema] of this.schemas.entries()) {
            result[key] = this.getSchema(key, tenantId);
        }
        return result;
    }

    addCustomField(type, fieldDefinition, tenantId = null) {
        const schema = this.getSchema(type, tenantId) || { type, label: type.toUpperCase(), fields: [] };
        const updatedFields = [...schema.fields.filter(f => f.name !== fieldDefinition.name), fieldDefinition];
        const updatedSchema = { ...schema, fields: updatedFields };

        if (tenantId) {
            this.tenantOverrides.set(`${tenantId}:${type.toLowerCase()}`, updatedSchema);
        } else {
            this.schemas.set(type.toLowerCase(), updatedSchema);
        }
        return updatedSchema;
    }

    validatePayload(type, payload = {}, tenantId = null) {
        const schema = this.getSchema(type, tenantId);
        if (!schema) return { valid: true };

        const missing = [];
        for (const field of schema.fields) {
            if (field.required) {
                const val = payload[field.name];
                if (val === undefined || val === null || val === '') {
                    missing.push(field.name);
                }
            }
        }

        return {
            valid: missing.length === 0,
            missingFields: missing
        };
    }
}

const customFieldRegistryInstance = new CustomFieldRegistry();

module.exports = {
    CustomFieldRegistry,
    customFieldRegistry: customFieldRegistryInstance
};
