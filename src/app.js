// Master Application Factory & Unified API Dispatcher
'use strict';

const http = require('http');
const path = require('path');
const url = require('url');
const env = require('./config/env.js');
const platformSuiteRouter = require('./modules/pki/api/platform-suite-router.js');
const tasksRouter = require('./modules/contracts/api/tasks-router.js');
const devServer = require('../dev-server.js');

function createApplication() {
    const handleRequest = (req, res) => {
        return devServer.handleMockAPI(req, res);
    };

    return {
        handleRequest,
        handleMockAPI: devServer.handleMockAPI,
        platformSuiteRouter,
        tasksRouter
    };
}

module.exports = {
    createApplication,
    handleMockAPI: devServer.handleMockAPI
};
