/**
 * Production-Ready REST API Service & Web Server for 400 CLM Features & Workflows
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');
const registry = require('./registry.js');
const WorkflowEngine = require('./workflow-engine.js');

const PORT = process.env.PORT || 4000;
const engine = new WorkflowEngine(__dirname);
const publicDir = path.join(__dirname, 'frontend', 'public');

const server = http.createServer((req, res) => {
    const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    const pathname = parsedUrl.pathname;
    const method = req.method;

    // CORS & Common Headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Tenant-ID');

    if (method === 'OPTIONS') {
        res.writeHead(200);
        res.end();
        return;
    }

    // 1. Health Endpoint
    if (pathname === '/api/v1/health' && method === 'GET') {
        res.setHeader('Content-Type', 'application/json');
        res.writeHead(200);
        res.end(JSON.stringify({
            status: "HEALTHY",
            platform: "Enterprise Contract Lifecycle Management (CLM)",
            version: "4.0.0-Enterprise",
            features_loaded: registry.count(),
            domains_loaded: 20,
            uptime_seconds: process.uptime(),
            timestamp: new Date().toISOString()
        }));
        return;
    }

    // 2. Domains Listing
    if (pathname === '/api/v1/domains' && method === 'GET') {
        res.setHeader('Content-Type', 'application/json');
        const domains = [
            { id: "domain-01-core-contract-repository", name: "Core Contract Repository & Lifecycle", range: "1-47", count: 47 },
            { id: "domain-02-specialized-agreements", name: "Specialized Agreement Portfolio", range: "48-63", count: 16 },
            { id: "domain-03-legal-operations-financial-terms", name: "Legal Operations & Financial Terms", range: "64-83", count: 20 },
            { id: "domain-04-document-intelligence-infrastructure", name: "Document Intelligence & System Integration", range: "84-100", count: 17 },
            { id: "domain-05-advanced-enterprise-clm-capabilities", name: "Advanced Enterprise CLM Capabilities", range: "101-120", count: 20 },
            { id: "domain-06-section-a-contract-intake-request-management", name: "Section A: Contract Intake & Request Management", range: "121-138", count: 18 },
            { id: "domain-07-section-b-advanced-contract-authoring", name: "Section B: Advanced Contract Authoring", range: "139-154", count: 16 },
            { id: "domain-08-section-c-advanced-negotiation-management", name: "Section C: Advanced Negotiation Management", range: "155-168", count: 14 },
            { id: "domain-09-section-d-advanced-legal-operations", name: "Section D: Advanced Legal Operations", range: "169-182", count: 14 },
            { id: "domain-10-section-e-corporate-procurement-management", name: "Section E: Corporate Procurement Management", range: "183-201", count: 19 },
            { id: "domain-11-section-f-financial-commercial-management", name: "Section F: Financial & Commercial Management", range: "202-220", count: 19 },
            { id: "domain-12-section-g-advanced-obligation-performance-management", name: "Section G: Advanced Obligation & Performance Management", range: "221-239", count: 19 },
            { id: "domain-13-section-h-advanced-risk-compliance", name: "Section H: Advanced Risk & Compliance", range: "240-259", count: 20 },
            { id: "domain-14-section-i-advanced-contract-intelligence-ai", name: "Section I: Advanced Contract Intelligence & AI", range: "260-284", count: 25 },
            { id: "domain-15-section-j-corporate-governance-enterprise-administration", name: "Section J: Corporate Governance & Enterprise Administration", range: "285-300", count: 16 },
            { id: "domain-16-section-k-digital-signature-certificate-management", name: "Section K: Digital Signature & Certificate Management", range: "301-320", count: 20 },
            { id: "domain-17-section-l-advanced-repository-document-intelligence", name: "Section L: Advanced Repository & Document Intelligence", range: "321-340", count: 20 },
            { id: "domain-18-section-m-enterprise-integration-automation", name: "Section M: Enterprise Integration & Automation", range: "341-360", count: 20 },
            { id: "domain-19-section-n-advanced-enterprise-reporting", name: "Section N: Advanced Enterprise Reporting", range: "361-375", count: 15 },
            { id: "domain-20-section-o-enterprise-security-technical-administration", name: "Section O: Enterprise Security & Technical Administration", range: "376-400", count: 25 }
        ];
        res.writeHead(200);
        res.end(JSON.stringify({ total: domains.length, domains }));
        return;
    }

    // 3. Features Listing (filterable)
    if (pathname === '/api/v1/features' && method === 'GET') {
        res.setHeader('Content-Type', 'application/json');
        const domainId = parsedUrl.searchParams.get('domain');
        const query = (parsedUrl.searchParams.get('q') || '').toLowerCase().trim();
        let list = domainId ? registry.getByDomain(domainId) : registry.getAll();
        if (query) {
            list = list.filter(f => f.name.toLowerCase().includes(query) || String(f.id).includes(query) || f.domain.toLowerCase().includes(query));
        }
        res.writeHead(200);
        res.end(JSON.stringify({ total: list.length, features: list }));
        return;
    }

    // 4. Feature Details & Spec
    const featureMatch = pathname.match(/^\/api\/v1\/features\/(\d+)$/);
    if (featureMatch && method === 'GET') {
        res.setHeader('Content-Type', 'application/json');
        const id = parseInt(featureMatch[1], 10);
        const feat = registry.getById(id);
        if (!feat) {
            res.writeHead(404);
            res.end(JSON.stringify({ error: `Feature ${id} not found` }));
            return;
        }
        res.writeHead(200);
        res.end(JSON.stringify({
            id: feat.id,
            code: feat.code,
            name: feat.name,
            domain: feat.domain,
            domainId: feat.domainId,
            status: feat.status
        }));
        return;
    }

    // 5. Feature Execution
    const executeMatch = pathname.match(/^\/api\/v1\/features\/(\d+)\/execute$/);
    if (executeMatch && method === 'POST') {
        res.setHeader('Content-Type', 'application/json');
        const id = parseInt(executeMatch[1], 10);
        let body = '';
        req.on('data', chunk => { body += chunk; });
        req.on('end', () => {
            try {
                const payload = body ? JSON.parse(body) : {};
                const tenantId = req.headers['x-tenant-id'] || payload.tenant_id || "default-tenant";
                payload.tenant_id = tenantId;
                const result = registry.execute(id, payload);
                res.writeHead(200);
                res.end(JSON.stringify(result));
            } catch (err) {
                res.writeHead(400);
                res.end(JSON.stringify({ error: err.message }));
            }
        });
        return;
    }

    // 6. Workflow Triggers: /api/v1/workflows/:type
    const workflowMatch = pathname.match(/^\/api\/v1\/workflows\/(feature|bugfix|spec)$/);
    if (workflowMatch && method === 'POST') {
        res.setHeader('Content-Type', 'application/json');
        const wfType = workflowMatch[1];
        let body = '';
        req.on('data', chunk => { body += chunk; });
        req.on('end', () => {
            try {
                const payload = body ? JSON.parse(body) : {};
                let result = null;
                if (wfType === 'feature') {
                    result = engine.runFeatureDev({
                        name: payload.name || "Dynamic Multitenant Clause Assembly",
                        component: payload.component || "saas-control-plane",
                        clmStage: payload.stage || 3
                    });
                } else if (wfType === 'bugfix') {
                    result = engine.runBugFix({
                        report: payload.report || "Tenant boundary check failure on contract export",
                        component: payload.component || "saas-control-plane",
                        clmStage: payload.stage || 11
                    });
                } else if (wfType === 'spec') {
                    result = engine.runSpecFast({
                        idea: payload.idea || "Autonomous cross-border regulatory compliance auditor",
                        component: payload.component || "saas-control-plane"
                    });
                }
                res.writeHead(200);
                res.end(JSON.stringify(result));
            } catch (err) {
                res.writeHead(500);
                res.end(JSON.stringify({ error: err.message }));
            }
        });
        return;
    }

    // 7. Workflow Audit Logs
    if (pathname === '/api/v1/workflows/audit-log' && method === 'GET') {
        res.setHeader('Content-Type', 'application/json');
        const auditFile = path.join(__dirname, '.agents', 'tasks', 'workflow-audit-log.json');
        let logs = [];
        if (fs.existsSync(auditFile)) {
            try { logs = JSON.parse(fs.readFileSync(auditFile, 'utf8')); } catch(e) {}
        }
        res.writeHead(200);
        res.end(JSON.stringify({ total: logs.length, logs }));
        return;
    }

    // 8. Static Web UI Server
    let filePath = pathname === '/' ? path.join(publicDir, 'index.html') : path.join(publicDir, pathname);
    if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
        const ext = path.extname(filePath);
        let contentType = 'text/html';
        if (ext === '.js') contentType = 'application/javascript';
        else if (ext === '.css') contentType = 'text/css';
        else if (ext === '.json') contentType = 'application/json';

        res.setHeader('Content-Type', contentType);
        res.writeHead(200);
        fs.createReadStream(filePath).pipe(res);
        return;
    }

    // 404 Fallback
    res.setHeader('Content-Type', 'application/json');
    res.writeHead(404);
    res.end(JSON.stringify({ error: "Endpoint not found", documentation: "GET /api/v1/features" }));
});

if (require.main === module) {
    server.listen(PORT, () => {
        console.log(`Enterprise CLM 400-Feature Service listening on port ${PORT}`);
    });
}

module.exports = server;
