// ==============================================================================
// src/shared/security/data-masking.js
// Enterprise FinTech PII, IBAN & Sensitive Financial Data Masking Service
// ==============================================================================

'use strict';

class DataMaskingService {
    static maskBankAccount(acc) {
        if (!acc || typeof acc !== 'string') return acc;
        const trimmed = acc.trim();
        if (trimmed.length <= 4) return '****';
        return '*'.repeat(trimmed.length - 4) + trimmed.slice(-4);
    }

    static maskIBAN(iban) {
        if (!iban || typeof iban !== 'string') return iban;
        const cleaned = iban.replace(/\s+/g, '');
        if (cleaned.length <= 6) return '******';
        return cleaned.slice(0, 2) + '*'.repeat(cleaned.length - 6) + cleaned.slice(-4);
    }

    static maskCreditCard(num) {
        if (!num || typeof num !== 'string') return num;
        const cleaned = num.replace(/\D/g, '');
        if (cleaned.length < 12) return '************';
        return cleaned.slice(0, 4) + ' **** **** ' + cleaned.slice(-4);
    }

    static maskTaxId(taxId) {
        if (!taxId || typeof taxId !== 'string') return taxId;
        const trimmed = taxId.trim();
        if (trimmed.length <= 4) return '***';
        return '***-**-' + trimmed.slice(-4);
    }

    static maskEmail(email) {
        if (!email || typeof email !== 'string') return email;
        const parts = email.split('@');
        if (parts.length !== 2) return '***@***';
        const user = parts[0];
        const maskedUser = user.length <= 2 ? user[0] + '*' : user[0] + '*'.repeat(user.length - 2) + user.slice(-1);
        return `${maskedUser}@${parts[1]}`;
    }

    static sanitizeObject(obj) {
        if (!obj || typeof obj !== 'object') return obj;
        if (Array.isArray(obj)) {
            return obj.map(item => this.sanitizeObject(item));
        }

        const copy = {};
        for (const [key, value] of Object.entries(obj)) {
            const lowerKey = key.toLowerCase();
            if (typeof value === 'object' && value !== null) {
                copy[key] = this.sanitizeObject(value);
            } else if (typeof value === 'string') {
                if (lowerKey.includes('iban')) {
                    copy[key] = this.maskIBAN(value);
                } else if (lowerKey.includes('bank_account') || lowerKey.includes('account_number')) {
                    copy[key] = this.maskBankAccount(value);
                } else if (lowerKey.includes('credit_card') || lowerKey.includes('card_number')) {
                    copy[key] = this.maskCreditCard(value);
                } else if (lowerKey.includes('ssn') || lowerKey.includes('tax_id')) {
                    copy[key] = this.maskTaxId(value);
                } else if (lowerKey.includes('email') && !lowerKey.includes('notification')) {
                    copy[key] = this.maskEmail(value);
                } else {
                    copy[key] = value;
                }
            } else {
                copy[key] = value;
            }
        }
        return copy;
    }
}

module.exports = DataMaskingService;
