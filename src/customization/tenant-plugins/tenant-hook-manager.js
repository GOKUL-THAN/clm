// ==============================================================================
// src/customization/tenant-plugins/tenant-hook-manager.js
// Enterprise FinTech Tenant Customization Hooks & Lifecycle Interceptors
// ==============================================================================

'use strict';

class TenantHookManager {
    constructor() {
        this.hooks = new Map();
    }

    registerHook(tenantId, lifecycleEvent, handler) {
        const key = `${tenantId}:${lifecycleEvent}`;
        if (!this.hooks.has(key)) {
            this.hooks.set(key, []);
        }
        this.hooks.get(key).push(handler);
    }

    async executeHooks(tenantId, lifecycleEvent, context) {
        const key = `${tenantId}:${lifecycleEvent}`;
        const handlers = this.hooks.get(key) || [];
        let currentContext = { ...context };

        for (const handler of handlers) {
            try {
                const result = await handler(currentContext);
                if (result && typeof result === 'object') {
                    currentContext = { ...currentContext, ...result };
                }
            } catch (err) {
                console.error(`Error executing hook ${key}:`, err.message);
            }
        }

        return currentContext;
    }
}

const tenantHookManagerInstance = new TenantHookManager();

module.exports = {
    TenantHookManager,
    tenantHookManager: tenantHookManagerInstance
};
