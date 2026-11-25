// ==============================================================================
// src/shared/events/event-bus.js
// Enterprise FinTech In-Process Domain Event Bus
// ==============================================================================

'use strict';

const EventEmitter = require('events');

class DomainEventBus extends EventEmitter {
    constructor() {
        super();
        this.setMaxListeners(100);
        this.eventHistory = [];
    }

    publish(eventName, payload, meta = {}) {
        const eventRecord = {
            id: `evt-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
            name: eventName,
            payload,
            meta: {
                timestamp: new Date().toISOString(),
                ...meta
            }
        };

        this.eventHistory.push(eventRecord);
        if (this.eventHistory.length > 500) {
            this.eventHistory.shift(); // Bound memory
        }

        this.emit(eventName, eventRecord);
        this.emit('*', eventRecord);
        return eventRecord;
    }

    getHistory(eventName = null) {
        if (eventName) {
            return this.eventHistory.filter(e => e.name === eventName);
        }
        return [...this.eventHistory];
    }
}

const eventBusInstance = new DomainEventBus();

module.exports = {
    DomainEventBus,
    eventBus: eventBusInstance
};
