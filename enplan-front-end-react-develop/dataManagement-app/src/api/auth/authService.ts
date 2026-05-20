import { apiRequest } from './apiRequest';

/**
 * Authenticate with NiFi directly (no proxy)
 * This now uses the apiRequest which handles direct authentication
 */
export const authenticate = async () => {
  try {
    // apiRequest will handle authentication internally
    const response = await apiRequest('/api/authenticate', 'GET');
    return response;
  } catch (error) {
    console.error('Frontend auth failed', error);
    throw error;
  }
};