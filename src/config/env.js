// Validated Environment Configurations
'use strict';

const path = require('path');

const env = {
    NODE_ENV: process.env.NODE_ENV || 'development',
    PORT: parseInt(process.env.PORT || '3000', 10),
    GATEWAY_PORT: parseInt(process.env.GATEWAY_PORT || '8080', 10),
    USE_GO_API: process.env.CLM_DEMO_API === 'go',
    DATA_DIR: process.env.CLM_DATA_DIR || path.join(__dirname, '..', '..', 'data'),
    FRONTEND_DIR: path.join(__dirname, '..', '..', 'frontend', 'public'),
    PORTAL_CONTROL_PLANE: path.join(__dirname, '..', '..', 'frontend', 'portals', 'control-plane'),
    PORTAL_GATEWAY: path.join(__dirname, '..', '..', 'frontend', 'portals', 'gateway')
};

module.exports = env;
