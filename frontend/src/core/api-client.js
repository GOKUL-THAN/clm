// Enterprise CLM Frontend Modular REST Client
export class ClmApiClient {
    constructor(baseUrl = '') {
        this.baseUrl = baseUrl;
    }

    async request(endpoint, options = {}) {
        const headers = Object.assign({
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        }, options.headers || {});

        const token = localStorage.getItem('clm_auth_token');
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        const res = await fetch(`${this.baseUrl}${endpoint}`, Object.assign({}, options, { headers }));
        if (!res.ok) {
            const err = await res.json().catch(() => ({ message: res.statusText }));
            throw new Error(err.message || 'API request failed');
        }
        return res.json();
    }

    getHealth() { return this.request('/api/v1/health'); }
    getCertificates() { return this.request('/api/v1/certificates'); }
    getContracts() { return this.request('/api/v1/contracts'); }
    getVerifications() { return this.request('/api/v1/organization/verifications'); }
}

export const api = new ClmApiClient();
