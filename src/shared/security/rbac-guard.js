// ==============================================================================
// src/shared/security/rbac-guard.js
// Enterprise FinTech Role-Based & Attribute-Based Access Control Guard
// ==============================================================================

'use strict';

class RbacGuard {
    static hasRole(userRoles = [], requiredRole) {
        if (!requiredRole) return true;
        if (!Array.isArray(userRoles)) userRoles = [userRoles];
        if (userRoles.includes('Platform_Admin') || userRoles.includes('SuperAdmin')) return true;
        return userRoles.includes(requiredRole);
    }

    static checkPermission(user, resource, action, context = {}) {
        if (!user) return { allowed: false, reason: 'Authentication required' };
        const roles = user.roles || [user.role || 'Viewer'];

        // Platform Admin override
        if (roles.includes('Platform_Admin') || roles.includes('SuperAdmin')) {
            return { allowed: true };
        }

        // Multi-Tenant Isolation boundary
        if (context.tenantId && user.tenant_id && user.tenant_id !== context.tenantId) {
            return {
                allowed: false,
                reason: 'Cross-tenant boundary violation (BOLA): Access denied'
            };
        }

        return { allowed: true };
    }
}

module.exports = RbacGuard;
