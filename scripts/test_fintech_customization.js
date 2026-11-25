// ==============================================================================
// scripts/test_fintech_customization.js
// Automated FinTech Architecture & Customization Engine Verification Suite
// ==============================================================================

'use strict';

const assert = require('assert');
const { auditTrail, AuditTrailService } = require('../src/core/audit/hash-chain-audit.js');
const { ContractLifecycleStateMachine, STAGES } = require('../src/core/state-machine/contract-lifecycle.js');
const { approvalRuleEngine, ApprovalRuleEngine } = require('../src/customization/rule-engine/policy-evaluator.js');
const { customFieldRegistry, CustomFieldRegistry } = require('../src/customization/custom-fields/field-registry.js');
const DataMaskingService = require('../src/shared/security/data-masking.js');
const { eventBus } = require('../src/shared/events/event-bus.js');
const { ESignAdapter, ErpAdapter, KycAdapter } = require('../src/integrations/index.js');
const devServer = require('../dev-server.js');
const EventEmitter = require('events');

console.log("==============================================================================");
console.log("ENTERPRISE FINTECH CLM ARCHITECTURE & CUSTOMIZATION VERIFICATION SUITE");
console.log("==============================================================================");

let passed = 0;
let total = 0;

function check(desc, fn) {
    total++;
    try {
        fn();
        console.log(`  âœ… PASS: ${desc}`);
        passed++;
    } catch (err) {
        console.error(`  âŒ FAIL: ${desc}`);
        console.error(`     Error: ${err.message}`);
    }
}

// 1. Audit Trail Hash Chain & WORM Verification
console.log("\nâ–¶ Section 1: Tamper-Evident SHA-256 Hash Chain Audit Trail");
{
    const auditService = new AuditTrailService();
    const entry1 = auditService.append('CONTRACT_CREATED', 'Contract', 'cnt-001', 'tenant-fintech', 'user-maker', { value: 150000 });
    const entry2 = auditService.append('REDLINE_PROPOSED', 'Contract', 'cnt-001', 'tenant-fintech', 'user-counterparty', { clause: 'liability' });
    const entry3 = auditService.append('APPROVAL_GRANTED', 'Contract', 'cnt-001', 'tenant-fintech', 'user-checker', { approved: true });

    check("Audit trail chain calculates valid SHA-256 blocks", () => {
        assert.strictEqual(auditService.chain.length, 3);
        assert.strictEqual(typeof entry1.hash, 'string');
        assert.strictEqual(entry1.hash.length, 64);
        assert.strictEqual(entry2.prev_hash, entry1.hash);
        assert.strictEqual(entry3.prev_hash, entry2.hash);
    });

    check("Audit trail chain verification succeeds on untampered history", () => {
        const result = auditService.verifyChain();
        assert.strictEqual(result.valid, true);
        assert.strictEqual(result.totalBlocks, 3);
    });

    check("Audit trail mathematically detects tampering in payload", () => {
        // Adversarial tampering with block 1 payload
        auditService.chain[1].details = { clause: 'tampered-unauthorized-liability' };
        const tamperedResult = auditService.verifyChain();
        assert.strictEqual(tamperedResult.valid, false);
        assert.strictEqual(tamperedResult.tamperedIndex, 1);
    });
}

// 2. 26-Stage Formal State Machine Verification
console.log("\nâ–¶ Section 2: Formal Contract Lifecycle State Machine");
{
    check("State machine defines all 26 lifecycle stages", () => {
        assert.strictEqual(Object.keys(STAGES).length, 26);
    });

    check("State machine permits valid sequential transitions", () => {
        assert.strictEqual(ContractLifecycleStateMachine.canTransition('STAGE-01', 'STAGE-02'), true);
        assert.strictEqual(ContractLifecycleStateMachine.canTransition('STAGE-11', 'STAGE-12'), true);
        assert.strictEqual(ContractLifecycleStateMachine.canTransition('STAGE-16', 'STAGE-17'), true);
    });

    check("State machine rejects invalid backward or skipping transitions (fail-closed)", () => {
        assert.strictEqual(ContractLifecycleStateMachine.canTransition('STAGE-01', 'STAGE-16'), false);
        assert.strictEqual(ContractLifecycleStateMachine.canTransition('STAGE-20', 'STAGE-05'), false);
    });
}

// 3. Declarative Approval Rule Engine & Segregation of Duties
console.log("\nâ–¶ Section 3: Maker-Checker Approval Rule Engine");
{
    check("Rule engine evaluates high-value procurement contracts", () => {
        const evalResult = approvalRuleEngine.determineRequiredApprovals({ total_value: 250000, department: 'Procurement' });
        assert(evalResult.requiredRoles.includes('VP_Finance'));
        assert(evalResult.requiredRoles.includes('Legal_Counsel'));
        assert.strictEqual(evalResult.enforceSegregationOfDuties, true);
    });

    check("Segregation of duties blocks self-approval by requester (Maker-Checker)", () => {
        const checkResult = approvalRuleEngine.validateApprovalAction({}, 'user-maker', 'user-maker');
        assert.strictEqual(checkResult.allowed, false);
        assert(checkResult.reason.includes('Maker-Checker'));
    });

    check("Segregation of duties permits distinct authorized checker", () => {
        const checkResult = approvalRuleEngine.validateApprovalAction({}, 'user-maker', 'user-checker');
        assert.strictEqual(checkResult.allowed, true);
    });
}

// 4. Dynamic Custom Fields & Metadata Schema Registry
console.log("\nâ–¶ Section 4: Dynamic Custom Fields Registry");
{
    check("Custom field registry provides standard NDA & MSA schemas", () => {
        const ndaSchema = customFieldRegistry.getSchema('nda');
        assert(ndaSchema);
        assert.strictEqual(ndaSchema.type, 'nda');
        assert(ndaSchema.fields.length >= 8);
    });

    check("Custom field registry allows dynamic runtime field addition per tenant", () => {
        const customField = { name: 'fintech_risk_rating', label: 'FinTech Risk Tier', type: 'select', required: true, options: ['Tier-1', 'Tier-2'] };
        const updated = customFieldRegistry.addCustomField('msa', customField, 'tenant-apex');
        assert(updated.fields.some(f => f.name === 'fintech_risk_rating'));

        // Standard schema remains unaffected for other tenants
        const standardMsa = customFieldRegistry.getSchema('msa');
        assert(!standardMsa.fields.some(f => f.name === 'fintech_risk_rating'));
    });
}

// 5. FinTech Data Masking Service
console.log("\nâ–¶ Section 5: PII & Financial Data Masking");
{
    check("Data masking masks IBAN and Bank Account numbers", () => {
        const maskedIBAN = DataMaskingService.maskIBAN("GB29NWBK60161331926819");
        assert(maskedIBAN.startsWith("GB"));
        assert(maskedIBAN.endsWith("6819"));
        assert(maskedIBAN.includes("******"));

        const maskedAcc = DataMaskingService.maskBankAccount("9876543210");
        assert(maskedAcc.endsWith("3210"));
        assert(maskedAcc.startsWith("******"));
    });

    check("Data masking sanitizes nested financial payloads", () => {
        const input = {
            tenant: "tenant-bank",
            iban: "GB29NWBK60161331926819",
            tax_id: "12-3456789",
            user: { email: "treasury@bank.com" }
        };
        const sanitized = DataMaskingService.sanitizeObject(input);
        assert(!sanitized.iban.includes("NWBK"));
        assert(sanitized.tax_id.startsWith("***-**-"));
        assert(sanitized.user.email.includes("@bank.com"));
    });
}

// 6. Pluggable Integration Adapters
console.log("\nâ–¶ Section 6: Pluggable Integration Adapters");
{
    check("ESign adapter generates signing envelope", async () => {
        const adapter = new ESignAdapter('DocuSign');
        const res = await adapter.execute('send_envelope', { document_id: 'doc-101', signers: ['ceo@enterprise.com'] });
        assert.strictEqual(res.provider, 'DocuSign');
        assert.strictEqual(res.status, 'sent');
        assert(res.envelope_id);
    });

    check("ERP adapter executes 3-way match variance analysis", async () => {
        const adapter = new ErpAdapter('SAP');
        const matchRes = await adapter.execute('three_way_match', { po_amount: 10000, invoice_amount: 10100 });
        assert.strictEqual(matchRes.status, 'matched');
        assert.strictEqual(matchRes.auto_approved, true);

        const varianceRes = await adapter.execute('three_way_match', { po_amount: 10000, invoice_amount: 12500 });
        assert.strictEqual(varianceRes.status, 'variance_flagged');
    });

    check("KYC adapter executes sanctions screening", async () => {
        const adapter = new KycAdapter();
        const clearRes = await adapter.execute('screen_counterparty', { counterparty_name: 'Apex Global FinTech Ltd' });
        assert.strictEqual(clearRes.sanctions_check, 'CLEARED');

        const blockRes = await adapter.execute('screen_counterparty', { counterparty_name: 'Blocked Entity Corp' });
        assert.strictEqual(blockRes.sanctions_check, 'FLAGGED_RESTRICTED');
    });
}

// 7. Event Bus Verification
console.log("\nâ–¶ Section 7: Domain Event Bus");
{
    check("Event bus publishes and receives domain events", () => {
        let received = null;
        eventBus.once('ContractDrafted', (evt) => { received = evt; });
        eventBus.publish('ContractDrafted', { contract_id: 'cnt-999', title: 'Test NDA' });
        assert(received);
        assert.strictEqual(received.payload.contract_id, 'cnt-999');
    });
}

// 8. REST API Endpoints Verification
console.log("\nâ–¶ Section 8: REST API Customization Endpoints");
{
    function mockRequest(method, pathname, body = null) {
        return new Promise((resolve) => {
            const req = new EventEmitter();
            req.method = method;
            req.url = pathname;
            req.headers = { host: 'localhost:4000', 'content-type': 'application/json' };

            let statusCode = 200;
            let headers = {};
            let responseBody = '';

            const res = {
                writeHead: (code, hdrs) => { statusCode = code; headers = hdrs || {}; },
                setHeader: (k, v) => { headers[k] = v; },
                getHeader: (k) => headers[k],
                end: (chunk) => {
                    if (chunk) responseBody += chunk;
                    resolve({ statusCode, body: responseBody ? JSON.parse(responseBody) : null });
                }
            };

            devServer.handleMockAPI(req, res);
            if (body) {
                req.emit('data', JSON.stringify(body));
            }
            req.emit('end');
        });
    }

    check("REST: GET /api/v1/customization/schemas returns schemas", async () => {
        const res = await mockRequest('GET', '/api/v1/customization/schemas');
        assert.strictEqual(res.statusCode, 200);
        assert(res.body.schemas.nda);
    });

    check("REST: GET /api/v1/customization/rules returns approval rules", async () => {
        const res = await mockRequest('GET', '/api/v1/customization/rules');
        assert.strictEqual(res.statusCode, 200);
        assert(res.body.rules.length > 0);
    });

    check("REST: GET /api/v1/audit/verify returns valid hash chain state", async () => {
        const res = await mockRequest('GET', '/api/v1/audit/verify');
        assert.strictEqual(res.statusCode, 200);
        assert.strictEqual(res.body.audit_verification.valid, true);
    });

    check("REST: GET /api/v1/security/masking-demo returns sanitized data", async () => {
        const res = await mockRequest('GET', '/api/v1/security/masking-demo');
        assert.strictEqual(res.statusCode, 200);
        assert(res.body.masked.iban.includes("******"));
    });
}

console.log("\n==============================================================================");
console.log(`FINTECH VERIFICATION SUMMARY: ${passed}/${total} CHECKS PASSED`);
console.log("==============================================================================");

if (passed !== total) {
    process.exit(1);
}
