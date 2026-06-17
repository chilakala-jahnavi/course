/**
 * Samcomm Platform — Super Admin API Module
 *
 * All HTTP calls related to Super Admin creation, validation,
 * and bulk user upload functionality.
 */

import axiosClient from "./axiosClient";

/**
 * Creates a new Super Admin user.
 *
 * @param {Object} payload
 * @param {string} setupToken - The setup token for authentication (passed via header)
 * @returns {Promise<Object>} API response data
 */
export async function createSuperAdmin(payload, setupToken) {
  const response = await axiosClient.post("/users/super-admin", payload, {
    headers: {
      "X-Setup-Token": setupToken,
    },
  });
  return response.data;
}

/**
 * Checks if an Institution ID is available (on blur).
 *
 * @param {string} institutionId
 * @returns {Promise<{ available: boolean, message?: string }>}
 */
export async function checkInstitutionId(institutionId) {
  const response = await axiosClient.get(
    `/validate/institution/${encodeURIComponent(institutionId)}`
  );
  return response.data;
}

/**
 * Login user
 * @param {Object} credentials - { user_id, password, institution_id }
 * @returns {Promise<Object>} Login response with tokens
 */
export async function login(credentials) {
  const response = await axiosClient.post("/auth/token", credentials);
  return response.data;
}

/**
 * Refresh access token
 * @param {string} refreshToken 
 * @returns {Promise<Object>} New access token
 */
export async function refreshToken(refreshToken) {
  const response = await axiosClient.post("/auth/token/refresh", { refresh: refreshToken });
  return response.data;
}

/**
 * Register a new student
 * @param {Object} data - Student registration data
 * @returns {Promise<Object>} Registration response
 */
export async function registerStudent(data) {
  const response = await axiosClient.post("/auth/register-student", data);
  return response.data;
}

/**
 * Bulk upload users (Admin only)
 * @param {FormData} formData - FormData containing CSV/Excel file
 * @returns {Promise<Object>} Upload results
 */
export async function bulkUploadUsers(formData) {
  const response = await axiosClient.post("/users/bulk-upload", formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
}

/**
 * Get upload history (Admin only)
 * @returns {Promise<Object>} List of previous uploads
 */
export async function getUploadHistory() {
  const response = await axiosClient.get("/users/upload-history");
  return response.data;
}

/**
 * Download CSV template (Admin only)
 * @returns {Promise<Blob>} CSV file blob
 */
export async function downloadTemplate() {
  const response = await axiosClient.get("/users/download-template", {
    responseType: 'blob'
  });
  return response.data;
}

/**
 * Get list of users (Admin only)
 * @param {Object} params - Query parameters (role, status, search)
 * @returns {Promise<Object>} List of users
 */
export async function getUsers(params) {
  const response = await axiosClient.get("/users", { params });
  return response.data;
}

/**
 * Change user password
 * @param {Object} data - { current_password, new_password, confirm_password }
 * @returns {Promise<Object>} Password change response
 */
export async function changePassword(data) {
  const response = await axiosClient.post("/users/change-password", data);
  return response.data;
}

/**
 * Get dashboard statistics (Admin only)
 * @returns {Promise<Object>} Dashboard stats
 */
export async function getDashboardStats() {
  const response = await axiosClient.get("/users/dashboard-stats");
  return response.data;
}

// Export all functions as a single object for convenience
export const superAdminAPI = {
  createSuperAdmin,
  checkInstitutionId,
  login,
  refreshToken,
  registerStudent,
  bulkUploadUsers,
  getUploadHistory,
  downloadTemplate,
  getUsers,
  changePassword,
  getDashboardStats,
};

// Default export for convenience
export default superAdminAPI;