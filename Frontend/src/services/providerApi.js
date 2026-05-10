import api from '../utils/domain';

/**
 * Provider API Service
 * Handles all API calls related to provider functionality
 */

/**
 * Get auth headers for authenticated requests
 */
const getAuthHeaders = () => {
  const token = localStorage.getItem('access_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

/**
 * Handle API errors with specific provider-related messages
 */
const handleProviderError = (error) => {
  if (error.response?.status === 401) {
    throw new Error('Authentication failed. Please log in again.');
  } else if (error.response?.status === 403) {
    const errorData = error.response.data;
    if (errorData.activation_status === 'INACTIVE') {
      throw new Error('Your account is not activated. Please complete the activation process.');
    } else if (errorData.verification_status === 'PENDING') {
      throw new Error('Your account is pending admin verification.');
    } else if (errorData.verification_status === 'REJECTED') {
      throw new Error('Your account registration has been rejected.');
    } else {
      throw new Error('Access denied. Please check your account status.');
    }
  } else if (error.response?.status === 404) {
    throw new Error('Provider not found.');
  } else if (error.response?.data?.error) {
    throw new Error(error.response.data.error);
  } else {
    throw new Error('An unexpected error occurred. Please try again.');
  }
};

/**
 * Login provider with email or phone
 * @param {string} identifier - Email or phone number
 * @param {string} password - Password
 */
export const providerLogin = async (identifier, password) => {
  try {
    const response = await api.post('provider-login/', { identifier, password });
    return response.data;
  } catch (error) {
    handleProviderError(error);
  }
};

/**
 * Get provider profile details
 * @param {string} providerCode - Provider code
 */
export const getProviderProfile = async (providerCode) => {
  try {
    const response = await api.get(`provider/profile/${providerCode}/`, {
      headers: getAuthHeaders()
    });
    return response.data;
  } catch (error) {
    handleProviderError(error);
  }
};

/**
 * Get provider dashboard data
 * @param {string} providerCode - Provider code
 */
export const getProviderDashboard = async (providerCode) => {
  try {
    const response = await api.get(`provider/dashboard/${providerCode}/`, {
      headers: getAuthHeaders()
    });
    return response.data;
  } catch (error) {
    handleProviderError(error);
  }
};

/**
 * Update provider profile
 * @param {string} providerCode - Provider code
 * @param {Object} profileData - Updated profile data
 */
export const updateProviderProfile = async (providerCode, profileData) => {
  try {
    const response = await api.put(`providers/update/${providerCode}/`, profileData, {
      headers: getAuthHeaders()
    });
    return response.data;
  } catch (error) {
    handleProviderError(error);
  }
};

/**
 * Check provider authentication status
 * @param {string} providerCode - Provider code
 */
export const checkProviderAuth = async (providerCode) => {
  try {
    const response = await api.get(`provider/profile/${providerCode}/`, {
      headers: getAuthHeaders()
    });
    
    const provider = response.data;
    
    // Check if provider account is active
    if (provider.activation_status !== 'ACTIVE') {
      throw new Error('Provider account is not active');
    }
    
    if (provider.verification_status !== 'APPROVED') {
      throw new Error('Provider account is not verified');
    }
    
    return provider;
  } catch (error) {
    handleProviderError(error);
  }
};

/**
 * Validate provider session and return user data
 */
export const validateProviderSession = () => {
  const token = localStorage.getItem('access_token');
  const userRole = localStorage.getItem('user_role');
  const providerData = localStorage.getItem('provider_data');
  
  if (!token || userRole !== 'provider' || !providerData) {
    return null;
  }
  
  try {
    const provider = JSON.parse(providerData);
    return provider;
  } catch (error) {
    console.error('Error parsing provider data:', error);
    return null;
  }
};