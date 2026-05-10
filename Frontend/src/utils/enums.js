/**
 * Enum Constants for the application
 * All enum values are stored as integers in the database
 */

// Gender Enum
export const GENDER = {
  MALE: 0,
  FEMALE: 1,
  OTHER: 2,
};

// Gender Labels for display
export const GENDER_LABELS = {
  [GENDER.MALE]: 'Male',
  [GENDER.FEMALE]: 'Female',
  [GENDER.OTHER]: 'Other',
};

// Gender Options for select dropdowns
export const GENDER_OPTIONS = [
  { value: GENDER.MALE, label: 'Male' },
  { value: GENDER.FEMALE, label: 'Female' },
  { value: GENDER.OTHER, label: 'Other' },
];

/**
 * Convert gender code to display label
 * @param {number|string|null} genderCode - The gender code (0, 1, 2) or legacy text value
 * @returns {string} The display label
 */
export const getGenderLabel = (genderCode) => {
  if (genderCode === null || genderCode === undefined || genderCode === '') {
    return 'Not set';
  }
  
  // Handle numeric values
  const numericCode = parseInt(genderCode, 10);
  if (!isNaN(numericCode) && GENDER_LABELS[numericCode]) {
    return GENDER_LABELS[numericCode];
  }
  
  // Handle legacy text values (for backward compatibility)
  const textValue = String(genderCode).toLowerCase();
  if (textValue === 'male') return 'Male';
  if (textValue === 'female') return 'Female';
  if (textValue === 'other') return 'Other';
  
  return 'Not set';
};

/**
 * Convert gender value to numeric code for storage
 * @param {number|string} value - The gender value (can be numeric or text)
 * @returns {number|null} The numeric code for database storage
 */
export const getGenderCode = (value) => {
  if (value === null || value === undefined || value === '') {
    return null;
  }
  
  // Already numeric
  const numericValue = parseInt(value, 10);
  if (!isNaN(numericValue) && numericValue >= 0 && numericValue <= 2) {
    return numericValue;
  }
  
  // Convert text to numeric
  const textValue = String(value).toLowerCase();
  if (textValue === 'male') return GENDER.MALE;
  if (textValue === 'female') return GENDER.FEMALE;
  if (textValue === 'other') return GENDER.OTHER;
  
  return null;
};

// Card Status Enum
export const CARD_STATUS = {
  INACTIVE: 0,
  ACTIVE: 1,
};

export const CARD_STATUS_LABELS = {
  [CARD_STATUS.INACTIVE]: 'Inactive',
  [CARD_STATUS.ACTIVE]: 'Active',
};

/**
 * Convert card status code to display label
 * @param {number|string|null} statusCode - The status code (0, 1)
 * @returns {string} The display label
 */
export const getCardStatusLabel = (statusCode) => {
  const numericCode = parseInt(statusCode, 10);
  return CARD_STATUS_LABELS[numericCode] || 'Unknown';
};

// Verification Status Enum
export const VERIFICATION_STATUS = {
  PENDING: 0,
  APPROVED: 1,
  REJECTED: 2,
};

export const VERIFICATION_STATUS_LABELS = {
  [VERIFICATION_STATUS.PENDING]: 'Pending',
  [VERIFICATION_STATUS.APPROVED]: 'Approved',
  [VERIFICATION_STATUS.REJECTED]: 'Rejected',
};

export const VERIFICATION_STATUS_OPTIONS = [
  { value: VERIFICATION_STATUS.PENDING, label: 'Pending' },
  { value: VERIFICATION_STATUS.APPROVED, label: 'Approved' },
  { value: VERIFICATION_STATUS.REJECTED, label: 'Rejected' },
];

/**
 * Convert verification status code to display label
 * @param {number|string|null} statusCode - The status code (0, 1, 2) or legacy text value
 * @returns {string} The display label
 */
export const getVerificationStatusLabel = (statusCode) => {
  if (statusCode === null || statusCode === undefined || statusCode === '') {
    return 'Unknown';
  }
  
  const numericCode = parseInt(statusCode, 10);
  if (!isNaN(numericCode) && VERIFICATION_STATUS_LABELS[numericCode]) {
    return VERIFICATION_STATUS_LABELS[numericCode];
  }
  
  // Handle legacy text values
  const textValue = String(statusCode).toUpperCase();
  if (textValue === 'PENDING') return 'Pending';
  if (textValue === 'APPROVED' || textValue === 'VERIFIED') return 'Approved';
  if (textValue === 'REJECTED') return 'Rejected';
  
  return 'Unknown';
};

/**
 * Convert verification status to numeric code for storage
 * @param {number|string} value - The status value
 * @returns {number|null} The numeric code
 */
export const getVerificationStatusCode = (value) => {
  if (value === null || value === undefined || value === '') return null;
  
  const numericValue = parseInt(value, 10);
  if (!isNaN(numericValue) && numericValue >= 0 && numericValue <= 2) {
    return numericValue;
  }
  
  const textValue = String(value).toUpperCase();
  if (textValue === 'PENDING') return VERIFICATION_STATUS.PENDING;
  if (textValue === 'APPROVED' || textValue === 'VERIFIED') return VERIFICATION_STATUS.APPROVED;
  if (textValue === 'REJECTED') return VERIFICATION_STATUS.REJECTED;
  
  return null;
};

// Payment Status Enum  
export const PAYMENT_STATUS = {
  PENDING: 0,
  VERIFIED: 1,
  FAILED: 2,
};

export const PAYMENT_STATUS_LABELS = {
  [PAYMENT_STATUS.PENDING]: 'Pending',
  [PAYMENT_STATUS.VERIFIED]: 'Verified',
  [PAYMENT_STATUS.FAILED]: 'Failed',
};

export const PAYMENT_STATUS_OPTIONS = [
  { value: PAYMENT_STATUS.PENDING, label: 'Pending' },
  { value: PAYMENT_STATUS.VERIFIED, label: 'Verified' },
  { value: PAYMENT_STATUS.FAILED, label: 'Failed' },
];

/**
 * Convert payment status code to display label
 * @param {number|string|null} statusCode - The status code (0, 1, 2) or legacy text value
 * @returns {string} The display label
 */
export const getPaymentStatusLabel = (statusCode) => {
  if (statusCode === null || statusCode === undefined || statusCode === '') {
    return 'Unknown';
  }
  
  const numericCode = parseInt(statusCode, 10);
  if (!isNaN(numericCode) && PAYMENT_STATUS_LABELS[numericCode]) {
    return PAYMENT_STATUS_LABELS[numericCode];
  }
  
  // Handle legacy text values
  const textValue = String(statusCode).toUpperCase();
  if (textValue === 'PENDING') return 'Pending';
  if (textValue === 'VERIFIED' || textValue === 'COMPLETED' || textValue === 'SUCCESS') return 'Verified';
  if (textValue === 'FAILED') return 'Failed';
  
  return 'Unknown';
};

/**
 * Convert payment status to numeric code for storage
 * @param {number|string} value - The status value
 * @returns {number|null} The numeric code
 */
export const getPaymentStatusCode = (value) => {
  if (value === null || value === undefined || value === '') return null;
  
  const numericValue = parseInt(value, 10);
  if (!isNaN(numericValue) && numericValue >= 0 && numericValue <= 2) {
    return numericValue;
  }
  
  const textValue = String(value).toUpperCase();
  if (textValue === 'PENDING') return PAYMENT_STATUS.PENDING;
  if (textValue === 'VERIFIED' || textValue === 'COMPLETED' || textValue === 'SUCCESS') return PAYMENT_STATUS.VERIFIED;
  if (textValue === 'FAILED') return PAYMENT_STATUS.FAILED;
  
  return null;
};

// Activation Status Enum
export const ACTIVATION_STATUS = {
  INACTIVE: 0,
  ACTIVE: 1,
  SUSPENDED: 2,
  DEACTIVATED: 3,
};

export const ACTIVATION_STATUS_LABELS = {
  [ACTIVATION_STATUS.INACTIVE]: 'Inactive',
  [ACTIVATION_STATUS.ACTIVE]: 'Active',
  [ACTIVATION_STATUS.SUSPENDED]: 'Suspended',
  [ACTIVATION_STATUS.DEACTIVATED]: 'Deactivated',
};

export const ACTIVATION_STATUS_OPTIONS = [
  { value: ACTIVATION_STATUS.INACTIVE, label: 'Inactive' },
  { value: ACTIVATION_STATUS.ACTIVE, label: 'Active' },
  { value: ACTIVATION_STATUS.SUSPENDED, label: 'Suspended' },
  { value: ACTIVATION_STATUS.DEACTIVATED, label: 'Deactivated' },
];

/**
 * Convert activation status code to display label
 * @param {number|string|null} statusCode - The status code (0, 1, 2, 3) or legacy text value
 * @returns {string} The display label
 */
export const getActivationStatusLabel = (statusCode) => {
  if (statusCode === null || statusCode === undefined || statusCode === '') {
    return 'Unknown';
  }
  
  const numericCode = parseInt(statusCode, 10);
  if (!isNaN(numericCode) && ACTIVATION_STATUS_LABELS[numericCode]) {
    return ACTIVATION_STATUS_LABELS[numericCode];
  }
  
  // Handle legacy text values
  const textValue = String(statusCode).toUpperCase();
  if (textValue === 'INACTIVE') return 'Inactive';
  if (textValue === 'ACTIVE') return 'Active';
  if (textValue === 'SUSPENDED') return 'Suspended';
  if (textValue === 'DEACTIVATED') return 'Deactivated';
  
  return 'Unknown';
};

/**
 * Convert activation status to numeric code for storage
 * @param {number|string} value - The status value
 * @returns {number|null} The numeric code
 */
export const getActivationStatusCode = (value) => {
  if (value === null || value === undefined || value === '') return null;
  
  const numericValue = parseInt(value, 10);
  if (!isNaN(numericValue) && numericValue >= 0 && numericValue <= 3) {
    return numericValue;
  }
  
  const textValue = String(value).toUpperCase();
  if (textValue === 'INACTIVE') return ACTIVATION_STATUS.INACTIVE;
  if (textValue === 'ACTIVE') return ACTIVATION_STATUS.ACTIVE;
  if (textValue === 'SUSPENDED') return ACTIVATION_STATUS.SUSPENDED;
  if (textValue === 'DEACTIVATED') return ACTIVATION_STATUS.DEACTIVATED;
  
  return null;
};

export default {
  GENDER,
  GENDER_LABELS,
  GENDER_OPTIONS,
  getGenderLabel,
  getGenderCode,
  CARD_STATUS,
  CARD_STATUS_LABELS,
  getCardStatusLabel,
  VERIFICATION_STATUS,
  VERIFICATION_STATUS_LABELS,
  VERIFICATION_STATUS_OPTIONS,
  getVerificationStatusLabel,
  getVerificationStatusCode,
  PAYMENT_STATUS,
  PAYMENT_STATUS_LABELS,
  PAYMENT_STATUS_OPTIONS,
  getPaymentStatusLabel,
  getPaymentStatusCode,
  ACTIVATION_STATUS,
  ACTIVATION_STATUS_LABELS,
  ACTIVATION_STATUS_OPTIONS,
  getActivationStatusLabel,
  getActivationStatusCode,
};
