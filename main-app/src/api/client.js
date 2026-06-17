import axios from 'axios';

// ==================== AXIOS INSTANCE CONFIGURATION ====================

const api = axios.create({
    baseURL: 'http://localhost:8000/api/',
    timeout: 30000,
    headers: {
        'Content-Type': 'application/json',
    },
});

// ==================== INTERCEPTORS ====================

// Request interceptor - Add auth token to every request
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('access_token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor - Handle token refresh on 401
api.interceptors.response.use(
    (response) => {
        return response;
    },
    async (error) => {
        const originalRequest = error.config;

        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;

            try {
                const refreshToken = localStorage.getItem('refresh_token');
                if (refreshToken) {
                    const response = await axios.post(
                        'http://localhost:8000/api/v1/auth/token/refresh',
                        { refresh: refreshToken }
                    );

                    if (response.data.access) {
                        localStorage.setItem('access_token', response.data.access);
                        originalRequest.headers.Authorization = `Bearer ${response.data.access}`;
                        return api(originalRequest);
                    }
                }
            } catch (refreshError) {
                console.error('Token refresh failed:', refreshError);
                localStorage.clear();
                window.location.href = '/login';
                return Promise.reject(refreshError);
            }
        }

        return Promise.reject(error);
    }
);

// ==================== HELPER FUNCTIONS ====================

export const uploadFile = (url, file, onProgress) => {
    const formData = new FormData();
    formData.append('file', file);
    
    return api.post(url, formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
            if (onProgress && progressEvent.total) {
                const percentCompleted = Math.round(
                    (progressEvent.loaded * 100) / progressEvent.total
                );
                onProgress(percentCompleted);
            }
        },
    });
};

export const downloadFile = async (url, filename) => {
    try {
        const response = await api.get(url, {
            responseType: 'blob',
        });
        
        const blob = new Blob([response.data]);
        const downloadUrl = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = downloadUrl;
        link.setAttribute('download', filename);
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(downloadUrl);
        
        return { success: true };
    } catch (error) {
        console.error('Download failed:', error);
        return { success: false, error: error.message };
    }
};

// ==================== AUTH FUNCTIONS ====================

export const login = async (username, password) => {
    try {
        const response = await api.post('/v1/auth/token', { username, password });
        return response;
    } catch (error) {
        throw error;
    }
};

export const logout = () => {
    localStorage.clear();
    window.location.href = '/login';
};

export const getProfile = async () => {
    try {
        // Use the correct endpoint for your backend
        const response = await api.get('/auth/users/me');
        return response;
    } catch (error) {
        console.error('Failed to get profile:', error);
        throw error;
    }
};
export const changePassword = async (oldPassword, newPassword) => {
    try {
        const response = await api.post('/v1/users/change-password', {
            old_password: oldPassword,
            new_password: newPassword
        });
        return response;
    } catch (error) {
        throw error;
    }
};

export const registerStudent = async (userData) => {
    try {
        const response = await api.post('/v1/auth/register-student', userData);
        return response;
    } catch (error) {
        throw error;
    }
};

// ==================== USER MANAGEMENT FUNCTIONS ====================

export const getUsers = async (params = {}) => {
    try {
        const response = await api.get('/v1/users', { params });
        return response;
    } catch (error) {
        throw error;
    }
};

export const createUser = async (userData) => {
    try {
        const response = await api.post('/v1/users', userData);
        return response;
    } catch (error) {
        throw error;
    }
};

export const updateUser = async (userId, userData) => {
    try {
        const response = await api.put(`/v1/users/${userId}`, userData);
        return response;
    } catch (error) {
        throw error;
    }
};

export const deleteUser = async (userId) => {
    try {
        const response = await api.delete(`/v1/users/${userId}`);
        return response;
    } catch (error) {
        throw error;
    }
};

export const getUserById = async (userId) => {
    try {
        const response = await api.get(`/v1/users/${userId}`);
        return response;
    } catch (error) {
        throw error;
    }
};

export const bulkUploadUsers = async (file, onProgress) => {
    return uploadFile('/v1/users/bulk-upload', file, onProgress);
};

export const getUploadHistory = async () => {
    try {
        const response = await api.get('/v1/users/upload-history');
        return response;
    } catch (error) {
        throw error;
    }
};

export const downloadUserTemplate = async () => {
    return downloadFile('/v1/users/download-template', 'user_upload_template.csv');
};

export const getDashboardStats = async () => {
    try {
        const response = await api.get('/v1/users/dashboard-stats');
        return response;
    } catch (error) {
        throw error;
    }
};

// ==================== BULK UPLOAD FUNCTIONS ====================

export const bulkUpload = async (file, onProgress) => {
    const formData = new FormData();
    formData.append('file', file);
    
    try {
        const response = await api.post('/v1/users/bulk-upload', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
            onUploadProgress: (progressEvent) => {
                if (onProgress && progressEvent.total) {
                    const percentCompleted = Math.round(
                        (progressEvent.loaded * 100) / progressEvent.total
                    );
                    onProgress(percentCompleted);
                }
            },
        });
        return response;
    } catch (error) {
        console.error('Bulk upload error:', error);
        throw error;
    }
};

export const getBulkUploadHistory = async () => {
    try {
        const response = await api.get('/v1/users/upload-history');
        return response;
    } catch (error) {
        throw error;
    }
};

export const downloadBulkTemplate = async () => {
    return downloadFile('/v1/users/download-template', 'bulk_upload_template.csv');
};

// ==================== ROLES & PERMISSIONS FUNCTIONS ====================

export const getRoles = async () => {
    try {
        const response = await api.get('/v1/users/roles/');
        return response;
    } catch (error) {
        console.error('Failed to get roles:', error);
        return {
            data: [
                { id: 1, name: 'ADMIN', display_name: 'Administrator' },
                { id: 2, name: 'STAFF', display_name: 'Staff' },
                { id: 3, name: 'STUDENT', display_name: 'Student' },
                { id: 4, name: 'INSTRUCTOR', display_name: 'Instructor' },
            ]
        };
    }
};

export const getPermissions = async () => {
    try {
        const response = await api.get('/v1/users/permissions/');
        return response;
    } catch (error) {
        console.error('Failed to get permissions:', error);
        return { data: [] };
    }
};

export const assignRole = async (userId, roleId) => {
    try {
        const response = await api.post(`/v1/users/${userId}/assign-role/`, { role_id: roleId });
        return response;
    } catch (error) {
        throw error;
    }
};

export const getUserStats = async () => {
    try {
        const response = await api.get('/v1/users/stats/');
        return response;
    } catch (error) {
        console.error('Failed to get user stats:', error);
        return { data: { total: 0, active: 0, inactive: 0 } };
    }
};

export const activateUser = async (userId) => {
    try {
        const response = await api.post(`/v1/users/${userId}/activate/`);
        return response;
    } catch (error) {
        throw error;
    }
};

export const deactivateUser = async (userId) => {
    try {
        const response = await api.post(`/v1/users/${userId}/deactivate/`);
        return response;
    } catch (error) {
        throw error;
    }
};

export const resetUserPassword = async (userId) => {
    try {
        const response = await api.post(`/v1/users/${userId}/reset-password/`);
        return response;
    } catch (error) {
        throw error;
    }
};

// ==================== COURSE FUNCTIONS ====================

export const getCourses = async (params = {}) => {
    try {
        const response = await api.get('/courses/courses/', { params });
        return response;
    } catch (error) {
        throw error;
    }
};

export const getCourse = async (courseId) => {
    try {
        const response = await api.get(`/courses/courses/${courseId}/`);
        return response;
    } catch (error) {
        throw error;
    }
};

export const createCourse = async (courseData) => {
    try {
        const response = await api.post('/courses/courses/', courseData);
        return response;
    } catch (error) {
        throw error;
    }
};

export const updateCourse = async (courseId, courseData) => {
    try {
        const response = await api.put(`/courses/courses/${courseId}/`, courseData);
        return response;
    } catch (error) {
        throw error;
    }
};

export const deleteCourse = async (courseId) => {
    try {
        const response = await api.delete(`/courses/courses/${courseId}/`);
        return response;
    } catch (error) {
        throw error;
    }
};

export const getCourseDashboardStats = async (institutionId) => {
    try {
        const response = await api.get('/courses/dashboard_stats/', { 
            params: { institution_id: institutionId } 
        });
        return response;
    } catch (error) {
        throw error;
    }
};

// ==================== ENROLLMENT FUNCTIONS ====================

// Operator specific functions
export const operatorApprove = async (enrollmentId, action, data = {}) => {
    try {
        const response = await api.post(`/enrollment/operator/enrollments/${enrollmentId}/approve/`, { action, ...data });
        return response;
    } catch (error) {
        console.error('Operator approve error:', error);
        throw error;
    }
};

export const operatorAll = async (status = null) => {
    try {
        const params = status ? { status } : {};
        const response = await api.get('/enrollment/operator/enrollments/all/', { params });
        return response;
    } catch (error) {
        console.error('Get all enrollments (operator) error:', error);
        throw error;
    }
};

export const operatorPending = async () => {
    try {
        const response = await api.get('/enrollment/operator/enrollments/pending/');
        return response;
    } catch (error) {
        console.error('Get pending enrollments error:', error);
        throw error;
    }
};

export const enrollmentLogs = async (enrollmentId) => {
    try {
        const response = await api.get(`/enrollment/operator/enrollments/${enrollmentId}/logs/`);
        return response;
    } catch (error) {
        console.error('Get enrollment logs error:', error);
        throw error;
    }
};

// Student specific functions
export const myEnrollments = async () => {
    try {
        const response = await api.get('/enrollment/enrollments/my/');
        return response;
    } catch (error) {
        console.error('Get my enrollments error:', error);
        throw error;
    }
};

export const enroll = async (courseId) => {
    try {
        const response = await api.post('/enrollment/enrollments/enroll/', { course_id: courseId });
        return response;
    } catch (error) {
        console.error('Enrollment error:', error);
        throw error;
    }
};

export const uploadPayment = async (enrollmentId, paymentData) => {
    try {
        const formData = new FormData();
        formData.append('payment_reference_number', paymentData.payment_reference_number);
        formData.append('payment_date', paymentData.payment_date);
        if (paymentData.transaction_image) {
            formData.append('transaction_image', paymentData.transaction_image);
        }
        
        const response = await api.post(`/enrollment/enrollments/${enrollmentId}/upload-payment/`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response;
    } catch (error) {
        console.error('Upload payment error:', error);
        throw error;
    }
};

// Additional enrollment functions
export const getMyEnrollments = async () => {
    try {
        const response = await api.get('/enrollment/enrollments/my/');
        return response;
    } catch (error) {
        throw error;
    }
};

export const enrollInCourse = async (courseId) => {
    try {
        const response = await api.post('/enrollment/enrollments/enroll/', { course_id: courseId });
        return response;
    } catch (error) {
        throw error;
    }
};

export const uploadPaymentProof = async (enrollmentId, paymentData) => {
    try {
        const response = await api.post(`/enrollment/enrollments/${enrollmentId}/upload-payment/`, paymentData);
        return response;
    } catch (error) {
        throw error;
    }
};

export const getPendingEnrollments = async () => {
    try {
        const response = await api.get('/enrollment/operator/enrollments/pending/');
        return response;
    } catch (error) {
        throw error;
    }
};

export const getAllEnrollments = async (status = null) => {
    try {
        const params = status ? { status } : {};
        const response = await api.get('/enrollment/operator/enrollments/all/', { params });
        return response;
    } catch (error) {
        throw error;
    }
};

export const approveEnrollment = async (enrollmentId, action, data = {}) => {
    try {
        const response = await api.post(`/enrollment/operator/enrollments/${enrollmentId}/approve/`, { action, ...data });
        return response;
    } catch (error) {
        throw error;
    }
};

export const getEnrollmentStats = async () => {
    try {
        const response = await api.get('/enrollment/stats/');
        return response;
    } catch (error) {
        throw error;
    }
};

export const getRecentEnrollments = async () => {
    try {
        const response = await api.get('/enrollment/recent/');
        return response;
    } catch (error) {
        throw error;
    }
};

// ==================== COURSE PREVIEW FUNCTIONS ====================

export const getCoursePreview = async (courseId) => {
    try {
        const response = await api.get(`/enrollment/courses/${courseId}/preview/`);
        return response;
    } catch (error) {
        console.error('Get course preview error:', error);
        throw error;
    }
};

export const getCourseCurriculum = async (courseId) => {
    try {
        const response = await api.get(`/enrollment/courses/${courseId}/curriculum/`);
        return response;
    } catch (error) {
        console.error('Get course curriculum error:', error);
        throw error;
    }
};

export const getCourseDetail = async (courseId) => {
    try {
        const response = await api.get(`/enrollment/courses/${courseId}/`);
        return response;
    } catch (error) {
        console.error('Get course detail error:', error);
        throw error;
    }
};

export const getCourseList = async (params = {}) => {
    try {
        const response = await api.get('/enrollment/courses/', { params });
        return response;
    } catch (error) {
        console.error('Get course list error:', error);
        throw error;
    }
};

// ==================== NUMBERING PATTERN FUNCTIONS ====================

export const getPatterns = async (params = {}) => {
    try {
        const response = await api.get('/numbering/patterns/', { params });
        return response;
    } catch (error) {
        throw error;
    }
};

export const createPattern = async (patternData) => {
    try {
        const response = await api.post('/numbering/patterns/', patternData);
        return response;
    } catch (error) {
        throw error;
    }
};

export const updatePattern = async (patternId, patternData) => {
    try {
        const response = await api.put(`/numbering/patterns/${patternId}/`, patternData);
        return response;
    } catch (error) {
        throw error;
    }
};

export const deletePattern = async (patternId) => {
    try {
        const response = await api.delete(`/numbering/patterns/${patternId}/`);
        return response;
    } catch (error) {
        throw error;
    }
};

// ==================== SUPER ADMIN FUNCTIONS ====================

export const createSuperAdmin = async (adminData) => {
    try {
        const response = await api.post('/v1/users/super-admin', adminData);
        return response;
    } catch (error) {
        throw error;
    }
};

export const validateInstitutionId = async (institutionId) => {
    try {
        const response = await api.get(`/v1/validate/institution/${institutionId}`);
        return response;
    } catch (error) {
        throw error;
    }
};

// ==================== API OBJECTS FOR NAMED IMPORTS ====================

export const authAPI = {
    login,
    logout,
    getProfile: () => api.get('/auth/users/me'),  // Updated endpoint
    changePassword,
    register: registerStudent,
};

export const userAPI = {
    getUsers,
    createUser,
    updateUser,
    deleteUser,
    getUserById,
    getProfile,
    bulkUpload: bulkUploadUsers,
    getUploadHistory,
    downloadTemplate: downloadUserTemplate,
    getDashboardStats,
    changePassword,
    getRoles,
    getPermissions,
    assignRole,
    getUserStats,
    activateUser,
    deactivateUser,
    resetUserPassword,
};

export const courseAPI = {
    getCourses,
    getCourse,
    createCourse,
    updateCourse,
    deleteCourse,
    getDashboardStats: getCourseDashboardStats,
};

export const enrollmentAPI = {
    operatorApprove,
    operatorAll,
    operatorPending,
    enrollmentLogs,
    myEnrollments,
    uploadPayment,
    enroll,
    getMyEnrollments,
    enrollInCourse,
    uploadPaymentProof,
    getPendingEnrollments,
    getAllEnrollments,
    approveEnrollment,
    getStats: getEnrollmentStats,
    getRecent: getRecentEnrollments,
    getCoursePreview,
    getCourseCurriculum,
    getCourseDetail,
    getCourseList,
};

export const numberingAPI = {
    getPatterns,
    createPattern,
    updatePattern,
    deletePattern,
};

export const superAdminAPI = {
    createSuperAdmin,
    validateInstitutionId,
};

export const bulkUploadAPI = {
    bulkUpload,
    getBulkUploadHistory,
    downloadBulkTemplate,
};
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('access_token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);


// ==================== DEFAULT EXPORT ====================

export default api;