// ==============================================================================
// src/integrations/adapters/base-adapter.js
// Standardized Strategy Interface for External FinTech & Enterprise Adapters
// ==============================================================================

'use strict';

class BaseAdapter {
    constructor(name, config = {}) {
        this.name = name;
        this.config = config;
        this.initialized = false;
    }

    async initialize() {
        this.initialized = true;
        return { status: 'INITIALIZED', adapter: this.name };
    }

    async testConnection() {
        return { status: 'CONNECTED', adapter: this.name, timestamp: new Date().toISOString() };
    }

    async execute(action, payload = {}) {
        throw new Error(`execute() not implemented for adapter ${this.name}`);
    }

    async handleWebhook(headers, body) {
        return { received: true, adapter: this.name, timestamp: new Date().toISOString() };
    }
}

module.exports = BaseAdapter;
