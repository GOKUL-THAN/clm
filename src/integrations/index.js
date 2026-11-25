// ==============================================================================
// src/integrations/index.js
// ==============================================================================

'use strict';

const BaseAdapter = require('./adapters/base-adapter.js');
const ESignAdapter = require('./adapters/esign-adapter.js');
const ErpAdapter = require('./adapters/erp-adapter.js');
const KycAdapter = require('./adapters/kyc-adapter.js');
const { WebhookDispatcher, webhookDispatcher } = require('./webhooks/webhook-dispatcher.js');

module.exports = {
    BaseAdapter,
    ESignAdapter,
    ErpAdapter,
    KycAdapter,
    WebhookDispatcher,
    webhookDispatcher
};
