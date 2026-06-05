// ── Shared user quota constants & helpers ─────────────────────────────────────

export const QUOTA_BY_ROLE = {
    guest: 1000,
    'user-free': 4000,
    'user-pro': 10000,
    admin: Infinity,
};

/** แสดงตัวเลข token อย่างสวยงาม */
export const fmtNum = (n) => {
    if (!isFinite(n)) return '∞';
    return n?.toLocaleString() ?? '—';
};

/**
 * คืน i18n label สำหรับ role
 * @param {string} role
 * @param {Function} t  - useTranslation().t
 */
export const getRoleLabel = (role, t) => {
    switch (role) {
        case 'user-free': return t('profile.role.userFree');
        case 'user-pro':  return t('profile.role.userPro');
        case 'admin':     return t('profile.role.admin');
        default:          return t('profile.role.userFree');
    }
};
