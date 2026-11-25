// ==============================================================================
// src/core/index.js
// Master barrel export for Core Domain
// ==============================================================================

'use strict';

const models = require('./models/index.js');
const stateMachine = require('./state-machine/index.js');
const audit = require('./audit/index.js');

module.exports = {
    ...models,
    ...stateMachine,
    ...audit
};
