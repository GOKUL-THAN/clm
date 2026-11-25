// Contracts Domain Module
'use strict';
module.exports = {
    counterpartyService: require('./services/counterparty.js'),
    documentService: require('./services/document.js'),
    domainService: require('./services/domain.js'),
    riskService: require('./services/risk.js'),
    sourcingService: require('./services/sourcing.js'),
    terminationService: require('./services/termination.js'),
    tasksRouter: require('./api/tasks-router.js')
};
