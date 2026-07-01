/**
 * Network Debugging Script
 * Run this to test connectivity to your Medusa backend
 */

import { MEDUSA_BACKEND_URL, PUBLISHABLE_API_KEY } from '@env';

console.log('==== NETWORK DEBUG INFO ====');
console.log('Backend URL:', MEDUSA_BACKEND_URL);
console.log('API Key:', PUBLISHABLE_API_KEY ? 'Present' : 'Missing');
console.log('URL Length:', MEDUSA_BACKEND_URL?.length);
console.log('Trimmed URL:', MEDUSA_BACKEND_URL?.trim());
console.log('============================');

// Test basic fetch
const testConnection = async () => {
  console.log('\n🔍 Testing connection to:', MEDUSA_BACKEND_URL);

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    const response = await fetch(`${MEDUSA_BACKEND_URL?.trim()}/health`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    console.log('✅ Connection successful!');
    console.log('Status:', response.status);
    console.log('Headers:', JSON.stringify([...response.headers.entries()]));

    const data = await response.text();
    console.log('Response:', data);

  } catch (error) {
    console.error('❌ Connection failed!');
    console.error('Error name:', error.name);
    console.error('Error message:', error.message);
    console.error('Full error:', JSON.stringify(error, null, 2));

    if (error.name === 'AbortError') {
      console.error('⏱️  Request timed out after 10 seconds');
    } else if (error.message.includes('Network request failed')) {
      console.error('🌐 Network request failed - possible causes:');
      console.error('  1. Backend server is down or unreachable');
      console.error('  2. SSL certificate issues');
      console.error('  3. Firewall blocking the connection');
      console.error('  4. CORS issues (less likely for React Native)');
      console.error('  5. Invalid URL format');
    }
  }
};

testConnection();

export default testConnection;
