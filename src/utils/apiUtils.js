/**
 * API Utility Functions for DigitalVidyaSaarthi Client
 * 
 * This file provides utility functions to help with API URL construction
 * and backward compatibility during the migration to centralized config.
 */

import { API_CONFIG } from '../config/apiConfig';

/**
 * Get the full API URL for an endpoint
 * @param {string} endpoint - The API endpoint (with or without leading slash)
 * @returns {string} - The complete API URL
 */
export const getApiUrl = (endpoint) => {
  return API_CONFIG.getFullUrl(endpoint);
};

/**
 * Get the base URL for an endpoint (without /api/v1)
 * @param {string} endpoint - The endpoint (with or without leading slash)
 * @returns {string} - The complete base URL
 */
export const getBaseUrl = (endpoint) => {
  return API_CONFIG.getBaseUrl(endpoint);
};

/**
 * Replace hardcoded URLs with environment-aware URLs
 * This function helps during migration by replacing hardcoded URLs
 * @param {string} url - The URL to process
 * @returns {string} - The processed URL
 */
export const processUrl = (url) => {
  // If it's already using environment variables, return as is
  if (url.includes('process.env') || url.includes('import.meta.env')) {
    return url;
  }
  
  // Replace hardcoded production URLs
  if (url.includes('https://api.digitalvidyasaarthi.in/api/v1')) {
    return url.replace('https://api.digitalvidyasaarthi.in/api/v1', API_CONFIG.API_URL);
  }
  
  if (url.includes('https://api.digitalvidyasaarthi.in')) {
    return url.replace('https://api.digitalvidyasaarthi.in', API_CONFIG.BASE_URL);
  }
  
  // Replace hardcoded localhost URLs
  if (url.includes('http://localhost:4000/api/v1')) {
    return url.replace('http://localhost:4000/api/v1', API_CONFIG.API_URL);
  }
  
  if (url.includes('http://localhost:4000')) {
    return url.replace('http://localhost:4000', API_CONFIG.BASE_URL);
  }
  
  return url;
};

/**
 * Build API URL with query parameters
 * @param {string} endpoint - The API endpoint
 * @param {object} params - Query parameters object
 * @returns {string} - The complete URL with query parameters
 */
export const buildApiUrl = (endpoint, params = {}) => {
  const baseUrl = getApiUrl(endpoint);
  const queryString = new URLSearchParams(params).toString();
  return queryString ? `${baseUrl}?${queryString}` : baseUrl;
};

/**
 * Legacy support function - returns the current API base URL
 * This helps with backward compatibility
 * @returns {string} - The current API base URL
 */
export const getApiBaseUrl = () => {
  return API_CONFIG.API_URL;
};

/**
 * Legacy support function - returns the current base URL
 * This helps with backward compatibility
 * @returns {string} - The current base URL
 */
export const getCurrentBaseUrl = () => {
  return API_CONFIG.BASE_URL;
};

// Export the config for direct access if needed
export { API_CONFIG };

// Default export
export default {
  getApiUrl,
  getBaseUrl,
  processUrl,
  buildApiUrl,
  getApiBaseUrl,
  getCurrentBaseUrl,
  API_CONFIG
};
