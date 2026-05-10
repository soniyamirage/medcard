import axios from "axios";
import { get_domain } from "../utils/domain";

/**
 * Real-time validation API service
 * Checks for email and phone uniqueness without requiring authentication
 */

const api = axios.create({
  baseURL: `${get_domain()}/api/`,
  headers: { "Content-Type": "application/json" },
  timeout: 10000,
});

/**
 * Check if email already exists for subscriber
 * @param {string} email - Email address to check
 * @returns {Promise<boolean>} - True if email exists, false otherwise
 */
export const checkSubscriberEmailExists = async (email) => {
  try {
    const response = await api.post("subscribers/check-email/", {
      email: email.trim().toLowerCase(),
    });
    return response.data.exists || false;
  } catch (error) {
    console.error("Error checking subscriber email:", error);
    // Return false on error to allow user to proceed
    return false;
  }
};

/**
 * Check if phone number already exists for subscriber
 * @param {string} phone - Phone number to check
 * @returns {Promise<boolean>} - True if phone exists, false otherwise
 */
export const checkSubscriberPhoneExists = async (phone) => {
  try {
    const response = await api.post("subscribers/check-phone/", {
      phone: phone.trim(),
    });
    return response.data.exists || false;
  } catch (error) {
    console.error("Error checking subscriber phone:", error);
    // Return false on error to allow user to proceed
    return false;
  }
};

/**
 * Check if email already exists for provider
 * @param {string} email - Email address to check
 * @returns {Promise<boolean>} - True if email exists, false otherwise
 */
export const checkProviderEmailExists = async (email) => {
  try {
    const response = await api.post("providers/check-email/", {
      email: email.trim().toLowerCase(),
    });
    return response.data.exists || false;
  } catch (error) {
    console.error("Error checking provider email:", error);
    // Return false on error to allow user to proceed
    return false;
  }
};

/**
 * Check if phone number already exists for provider
 * @param {string} phone - Phone number to check
 * @returns {Promise<boolean>} - True if phone exists, false otherwise
 */
export const checkProviderPhoneExists = async (phone) => {
  try {
    const response = await api.post("providers/check-phone/", {
      phone: phone.trim(),
    });
    return response.data.exists || false;
  } catch (error) {
    console.error("Error checking provider phone:", error);
    // Return false on error to allow user to proceed
    return false;
  }
};
