// ==============================================================================
// src/customization/index.js
// Master barrel export for FinTech Customization Engine
// ==============================================================================

'use strict';

const customFields = require('./custom-fields/index.js');
const ruleEngine = require('./rule-engine/index.js');
const tenantPlugins = require('./tenant-plugins/index.js');

module.exports = {
    ...customFields,
    ...ruleEngine,
    ...tenantPlugins
};
