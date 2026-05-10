import api from '../utils/domain';

/**
 * Subscriber API Service
 * Handles all API calls related to subscriber functionality
 */

/**
 * Login subscriber with email or phone
 * @param {string} identifier - Email or phone number
 * @param {string} password - Password
 */
export const subscriberLogin = async (identifier, password) => {
  const response = await api.post('subscriber-login/', { identifier, password });
  return response.data;
};

/**
 * Get subscriber profile details
 * @param {string} subscriberCode - Subscriber code
 */
export const getSubscriberProfile = async (subscriberCode) => {
  const response = await api.get(`subscriber/profile/${subscriberCode}/`);
  return response.data;
};

/**
 * Get subscriber dashboard data
 * @param {string} subscriberCode - Subscriber code
 */
export const getSubscriberDashboard = async (subscriberCode) => {
  const response = await api.get(`subscriber/dashboard/${subscriberCode}/`);
  return response.data;
};

/**
 * Get list of providers (public API)
 * @param {object} filters - Optional filters including location-based params
 * @param {string} filters.provider_type - Provider type code
 * @param {string} filters.category - Category code
 * @param {string} filters.subcategory - Subcategory code
 * @param {string} filters.city - City code
 * @param {string} filters.state - State code
 * @param {string} filters.search - Search query
 * @param {number} filters.lat - User latitude for location-based search
 * @param {number} filters.lng - User longitude for location-based search
 * @param {number} filters.radius - Search radius in kilometers (2, 5, 10, 20)
 * @param {number} filters.page - Page number for pagination
 * @param {number} filters.page_size - Number of results per page
 */
export const getProviders = async (filters = {}) => {
  const params = new URLSearchParams();
  
  // Standard filters
  if (filters.provider_type) params.append('provider_type', filters.provider_type);
  if (filters.category) params.append('category', filters.category);
  if (filters.subcategory) params.append('subcategory', filters.subcategory);
  if (filters.city) params.append('city', filters.city);
  if (filters.state) params.append('state', filters.state);
  if (filters.search) params.append('search', filters.search);
  
  // Location-based filters
  if (filters.lat !== undefined && filters.lat !== null) params.append('lat', filters.lat);
  if (filters.lng !== undefined && filters.lng !== null) params.append('lng', filters.lng);
  if (filters.radius !== undefined && filters.radius !== null) params.append('radius', filters.radius);
  
  // Pagination
  if (filters.page) params.append('page', filters.page);
  if (filters.page_size) params.append('page_size', filters.page_size);

  const queryString = params.toString();
  const url = queryString ? `public/providers/?${queryString}` : 'public/providers/';
  
  const response = await api.get(url);
  return response.data;
};

/**
 * Get provider categories for filtering
 */
export const getProviderCategories = async () => {
  const response = await api.get('public/provider-categories/');
  return response.data;
};

/**
 * Get public profile of a single provider
 * @param {string} providerCode - Provider code
 */
export const getPublicProviderProfile = async (providerCode) => {
  const response = await api.get(`public/providers/${providerCode}/`);
  return response.data;
};

/**
 * Get list of cities for location filtering
 * @param {object} options - Optional filters
 * @param {string} options.state_code - Filter cities by state
 * @param {boolean} options.only_with_providers - Only return cities with active providers (default: true)
 */
export const getCities = async (options = {}) => {
  const params = new URLSearchParams();
  
  if (options.state_code) params.append('state_code', options.state_code);
  if (options.only_with_providers !== undefined) {
    params.append('only_with_providers', options.only_with_providers ? 'true' : 'false');
  }
  
  const queryString = params.toString();
  const url = queryString ? `public/cities/?${queryString}` : 'public/cities/';
  
  const response = await api.get(url);
  return response.data;
};

/**
 * Update subscriber profile
 * @param {string} subscriberCode - Subscriber code
 * @param {object} data - Profile data to update
 */
export const updateSubscriberProfile = async (subscriberCode, data) => {
  const response = await api.put(`subscribers/update/${subscriberCode}/`, data);
  return response.data;
};

/**
 * Get subscriber activation/payment status
 * @param {string} subscriberCode - Subscriber code
 */
export const getSubscriberActivationStatus = async (subscriberCode) => {
  const response = await api.get(`subscriber/activation/status/${subscriberCode}/`);
  return response.data;
};

/**
 * Validate a secure subscriber payment token
 * @param {string} token - Secure payment token from email link
 */
export const validateSubscriberPaymentToken = async (token) => {
  const response = await api.get('subscriber/payment/validate-token/', {
    params: { token },
  });
  return response.data;
};

/**
 * Consume (mark as used) a subscriber payment token
 * @param {string} token - Secure payment token
 */
export const consumeSubscriberPaymentToken = async (token) => {
  const response = await api.post('subscriber/payment/consume-token/', { token });
  return response.data;
};

/**
 * Create payment order for subscriber (after admin approval)
 * @param {string} subscriberCode - Subscriber code
 * @param {string} planCode - Subscription plan code
 */
export const createSubscriberPaymentOrder = async (subscriberCode, planCode) => {
  const response = await api.post('subscriber/payment/create-order/', {
    subscriber_code: subscriberCode,
    plan_code: planCode,
  });
  return response.data;
};

/**
 * Verify subscriber payment after Razorpay checkout
 * @param {object} paymentData - { razorpay_order_id, razorpay_payment_id, razorpay_signature, subscriber_code }
 */
export const verifySubscriberPayment = async (paymentData) => {
  const response = await api.post('subscriber/payment/verify/', paymentData);
  return response.data;
};

export default {
  subscriberLogin,
  getSubscriberProfile,
  getSubscriberDashboard,
  getProviders,
  getProviderCategories,
  getCities,
  updateSubscriberProfile,
  getSubscriberActivationStatus,
  validateSubscriberPaymentToken,
  consumeSubscriberPaymentToken,
  createSubscriberPaymentOrder,
  verifySubscriberPayment,
};
