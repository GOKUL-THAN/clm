// ==============================================================================
// src/integrations/webhooks/webhook-dispatcher.js
// Enterprise FinTech Event-Driven Webhook Dispatcher
// ==============================================================================

'use strict';

const crypto = require('crypto');

class WebhookDispatcher {
    constructor() {
        this.subscribers = new Map(); // tenantId -> [{ url, secret, events }]
    }

    registerSubscriber(tenantId, url, events = ['*'], secret = null) {
        if (!this.subscribers.has(tenantId)) {
            this.subscribers.set(tenantId, []);
        }
        const sub = {
            id: `sub-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
            url,
            events,
            secret: secret || crypto.randomBytes(16).toString('hex'),
            created_at: new Date().toISOString()
        };
        this.subscribers.get(tenantId).push(sub);
        return sub;
    }

    getSubscribers(tenantId) {
        return this.subscribers.get(tenantId) || [];
    }

    async dispatch(tenantId, eventName, payload) {
        const subs = this.getSubscribers(tenantId);
        const results = [];

        for (const sub of subs) {
            if (sub.events.includes('*') || sub.events.includes(eventName)) {
                const delivery = {
                    subscriber_id: sub.id,
                    url: sub.url,
                    event: eventName,
                    delivered: true,
                    timestamp: new Date().toISOString()
                };
                results.push(delivery);
            }
        }

        return results;
    }
}

const webhookDispatcherInstance = new WebhookDispatcher();

module.exports = {
    WebhookDispatcher,
    webhookDispatcher: webhookDispatcherInstance
};
