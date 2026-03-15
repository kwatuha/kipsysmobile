/**
 * API Configuration
 *
 * Hosted backend: http://41.89.173.8 (login page at /login, API at /api/...)
 * For local backend on emulator: http://10.0.2.2:3003
 * For local backend on physical device: http://YOUR_COMPUTER_IP:3003
 */

export const API_BASE_URL = 'http://41.89.173.8';

export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/api/auth/login',
  },
  INPATIENT: {
    ADMISSIONS: '/api/inpatient/admissions',
    WARDS: '/api/inpatient/wards',
    BEDS: '/api/inpatient/beds',
    VITALS: '/api/inpatient/admissions',
    NURSING_CARE: '/api/inpatient/admissions',
  },
  ASSETS: {
    LIST: '/api/assets',
    CRITICAL: '/api/assets/critical/list',
    VERIFICATION_HISTORY: '/api/assets/critical/verification-history',
    BULK_VERIFY: '/api/assets/critical/bulk-verify',
    DAILY_LOG: '/api/assets/critical/daily-log',
  },
};

export const STORAGE_KEYS = {
  AUTH_TOKEN: '@kiplombe_auth_token',
  USER_DATA: '@kiplombe_user_data',
};
