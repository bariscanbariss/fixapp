import Medusa from '@medusajs/js-sdk';
import { MEDUSA_BACKEND_URL, PUBLISHABLE_API_KEY } from '@env';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Trim whitespace from the URL to avoid connection issues
export const apiUrl = (MEDUSA_BACKEND_URL || 'http://localhost:9000').trim();

// Debug logging (remove in production)
if (__DEV__) {
  console.log('🔧 Medusa API Configuration:');
  console.log('  Backend URL:', apiUrl);
  console.log('  URL Length:', apiUrl.length);
  console.log('  Has API Key:', !!PUBLISHABLE_API_KEY);
}

const publishableKey = PUBLISHABLE_API_KEY || '';
export const AUTH_TOKEN_KEY = 'auth_token';

const apiClient = new Medusa({
  baseUrl: apiUrl,
  publishableKey: publishableKey,
  auth: {
    type: 'jwt',
    jwtTokenStorageMethod: 'custom',
    jwtTokenStorageKey: AUTH_TOKEN_KEY,
    storage: AsyncStorage,
  },
  fetchConfig: {
    timeout: 30000, // 30 second timeout
  },
});

// Force evaluation of SDK properties to ensure they're initialized
// This is done to address a race condition
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const _ = apiClient.store && apiClient.admin && apiClient.auth && apiClient.client;

export default apiClient;
