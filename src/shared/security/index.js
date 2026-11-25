// ==============================================================================
// src/shared/security/index.js
// ==============================================================================

'use strict';

const DataMaskingService = require('./data-masking.js');
const RbacGuard = require('./rbac-guard.js');

module.exports = {
    DataMaskingService,
    RbacGuard
};
