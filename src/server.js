// Enterprise Server Bootstrapper
'use strict';

const http = require('http');
const env = require('./config/env.js');
const { createApplication } = require('./app.js');

const app = createApplication();
const server = http.createServer((req, res) => {
    app.handleRequest(req, res);
});

if (require.main === module) {
    server.listen(env.PORT, '0.0.0.0', () => {
        console.log(`Enterprise CLM Platform running on http://localhost:${env.PORT}`);
    });
}

module.exports = server;
