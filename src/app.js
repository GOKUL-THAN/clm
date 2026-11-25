// Master Application Factory & Unified API Dispatcher
// Enterprise FinTech CLM Architecture
'use strict';

const env = require('./config/env.js');
const platformSuiteRouter = require('./modules/pki/api/platform-suite-router.js');
const tasksRouter = require('./modules/contracts/api/tasks-router.js');
const core = require('./core/index.js');
const customization = require('./customization/index.js');
const integrations = require('./integrations/index.js');
const security = require('./shared/security/index.js');
const events = require('./shared/events/index.js');
const persistence = require('./shared/persistence/index.js');
const errors = require('./shared/errors/index.js');
const devServer = require('../dev-server.js');

function createApplication() {
    const handleRequest = (req, res) => {
        return devServer.handleMockAPI(req, res);
    };

    return {
        handleRequest,
        handleMockAPI: devServer.handleMockAPI,
        platformSuiteRouter,
        tasksRouter,
        core,
        customization,
        integrations,
        shared: {
            ...security,
            ...events,
            ...persistence,
            ...errors
        }
    };
}

module.exports = {
    createApplication,
    handleMockAPI: devServer.handleMockAPI,
    core,
    customization,
    integrations,
    shared: {
        ...security,
        ...events,
        ...persistence,
        ...errors
    }
};
