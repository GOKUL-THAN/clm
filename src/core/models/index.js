// ==============================================================================
// src/core/models/index.js
// Barrel export for Core Domain Models
// ==============================================================================

'use strict';

const Contract = require('./contract.js');
const ApprovalRequest = require('./approval-request.js');

module.exports = {
    Contract,
    ApprovalRequest
};
