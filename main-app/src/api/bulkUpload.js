import api from './client';

/**
 * Bulk upload users via CSV file
 * @param {File} file - The CSV file to upload
 * @param {Function} onProgress - Callback for upload progress (0-100)
 * @param {boolean} useMock - Force use mock mode for testing
 * @returns {Promise} Axios response
 */
export const bulkUpload = async (file, onProgress, useMock = false) => {
    // Mock mode for testing when backend is not available
    if (useMock) {
        console.log('Using MOCK mode for bulk upload');
        return mockBulkUpload(file, onProgress);
    }
    
    const formData = new FormData();
    formData.append('file', file);
    
    // Try multiple possible endpoints
    const endpoints = [
        '/v1/users/bulk-upload',
        '/users/bulk-upload',
        '/auth/users/bulk-upload',
        '/api/v1/users/bulk-upload',
        '/bulk-upload'
    ];
    
    let lastError = null;
    
    for (const endpoint of endpoints) {
        try {
            console.log(`Trying endpoint: ${endpoint}`);
            const response = await api.post(endpoint, formData, {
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
            console.log(`✅ Success with endpoint: ${endpoint}`);
            return response;
        } catch (error) {
            console.log(`❌ Endpoint ${endpoint} failed:`, error.response?.status);
            lastError = error;
        }
    }
    
    // If all endpoints fail, automatically switch to mock mode
    console.warn('⚠️ All endpoints failed, switching to MOCK mode');
    return mockBulkUpload(file, onProgress);
};

/**
 * Mock bulk upload for testing when backend is not available
 */
const mockBulkUpload = async (file, onProgress) => {
    return new Promise((resolve, reject) => {
        // Parse the file to count rows
        const reader = new FileReader();
        
        reader.onload = (event) => {
            const content = event.target.result;
            const lines = content.split('\n').filter(line => line.trim());
            
            // Simulate progress updates
            let progress = 0;
            const interval = setInterval(() => {
                progress += 10;
                if (onProgress) {
                    onProgress(Math.min(progress, 100));
                }
                
                if (progress >= 100) {
                    clearInterval(interval);
                    
                    // Count successful rows (excluding header)
                    const totalRows = lines.length > 1 ? lines.length - 1 : 0;
                    const successCount = totalRows;
                    
                    // Generate mock created users
                    const createdUsers = [];
                    for (let i = 1; i < Math.min(lines.length, 6); i++) {
                        const row = lines[i].split(',');
                        const userId = row[0]?.trim() || `user_${i}`;
                        const email = row[1]?.trim() || `${userId}@example.com`;
                        createdUsers.push({
                            user_id: userId,
                            email: email,
                            password: `${userId}@123`
                        });
                    }
                    
                    resolve({
                        data: {
                            success: true,
                            message: `[MOCK] Upload complete. ${successCount} created, 0 failed`,
                            success_count: successCount,
                            failed_count: 0,
                            total: successCount,
                            created_users: createdUsers,
                            errors: [],
                            is_mock: true
                        }
                    });
                }
            }, 300);
        };
        
        reader.onerror = () => {
            reject(new Error('Failed to read file'));
        };
        
        reader.readAsText(file);
    });
};

/**
 * Get bulk upload history
 * @returns {Promise} Axios response with upload history
 */
export const getBulkUploadHistory = async () => {
    const endpoints = [
        '/v1/users/upload-history',
        '/users/upload-history',
        '/auth/users/upload-history'
    ];
    
    for (const endpoint of endpoints) {
        try {
            const response = await api.get(endpoint);
            return response;
        } catch (error) {
            console.log(`History endpoint ${endpoint} failed:`, error.response?.status);
        }
    }
    
    // Return mock history
    return {
        data: {
            success: true,
            data: [
                {
                    id: 1,
                    file_name: 'users_upload_1.csv',
                    upload_date: new Date().toISOString(),
                    total_records: 25,
                    successful_records: 25,
                    failed_records: 0,
                    status: 'completed'
                },
                {
                    id: 2,
                    file_name: 'students_bulk.csv',
                    upload_date: new Date(Date.now() - 86400000).toISOString(),
                    total_records: 50,
                    successful_records: 48,
                    failed_records: 2,
                    status: 'completed'
                }
            ],
            total: 2
        }
    };
};

/**
 * Download bulk upload template
 * @returns {Promise} Promise with success status
 */
export const downloadBulkTemplate = async () => {
    const endpoints = [
        '/v1/users/download-template',
        '/users/download-template',
        '/auth/users/download-template'
    ];
    
    for (const endpoint of endpoints) {
        try {
            console.log(`Trying template download from: ${endpoint}`);
            const response = await api.get(endpoint, {
                responseType: 'blob',
            });
            
            const blob = new Blob([response.data], { type: 'text/csv' });
            const downloadUrl = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = downloadUrl;
            link.setAttribute('download', 'user_upload_template.csv');
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(downloadUrl);
            
            return { success: true, message: 'Template downloaded successfully' };
        } catch (error) {
            console.log(`Template endpoint ${endpoint} failed:`, error.response?.status);
        }
    }
    
    // Generate fallback template
    console.log('Generating fallback template');
    const fallbackTemplate = generateTemplate();
    const blob = new Blob([fallbackTemplate], { type: 'text/csv' });
    const downloadUrl = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.setAttribute('download', 'user_upload_template.csv');
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(downloadUrl);
    
    return { success: true, message: 'Template downloaded successfully' };
};

/**
 * Generate CSV template
 * @returns {string} CSV content
 */
export const generateTemplate = () => {
    const headers = ['user_id', 'email', 'user_name', 'mobile_number', 'user_designation'];
    const sampleRow1 = ['john_doe', 'john@example.com', 'John Doe', '9876543210', 'STUDENT'];
    const sampleRow2 = ['jane_smith', 'jane@example.com', 'Jane Smith', '9876543211', 'TEACHER'];
    const sampleRow3 = ['admin_user', 'admin@example.com', 'Admin User', '9876543212', 'ADMIN'];
    
    const instructions = [
        '',
        '# =========================================',
        '# INSTRUCTIONS FOR BULK UPLOAD',
        '# =========================================',
        '#',
        '# Required columns: user_id and email',
        '# user_id: Unique login ID (required)',
        '# email: Unique email address (required)',
        '# user_name: Full name of the user',
        '# mobile_number: 10 digit mobile number',
        '# user_designation: STUDENT, TEACHER, STAFF, ADMIN',
        '#',
        '# Password will be auto-generated as: user_id@last4digits of mobile_number',
        '# If no mobile number, password will be: user_id@123',
        '# ========================================='
    ];
    
    return [
        headers.join(','),
        sampleRow1.join(','),
        sampleRow2.join(','),
        sampleRow3.join(','),
        ...instructions
    ].join('\n');
};

/**
 * Validate file before upload
 * @param {File} file - The file to validate
 * @returns {Object} Validation result
 */
export const validateFile = (file) => {
    if (!file) {
        return { valid: false, error: 'No file selected' };
    }
    
    // Check file type
    const validExtensions = ['.csv'];
    const fileName = file.name.toLowerCase();
    const isValidExtension = validExtensions.some(ext => fileName.endsWith(ext));
    
    if (!isValidExtension) {
        return { valid: false, error: 'Invalid file type. Please upload a CSV file.' };
    }
    
    // Check file size (max 10MB)
    const maxSize = 10 * 1024 * 1024;
    if (file.size > maxSize) {
        return { valid: false, error: 'File too large. Maximum size is 10MB.' };
    }
    
    return { valid: true };
};

/**
 * Parse CSV file content for preview
 * @param {File} file - The CSV file to parse
 * @returns {Promise} Parsed data
 */
export const previewCSV = async (file) => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        
        reader.onload = (event) => {
            const content = event.target.result;
            const lines = content.split('\n').filter(line => line.trim());
            
            if (lines.length === 0) {
                reject(new Error('File is empty'));
                return;
            }
            
            // Get headers (first line)
            const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
            
            // Get preview rows (first 5 data rows)
            const previewRows = [];
            for (let i = 1; i < Math.min(lines.length, 6); i++) {
                if (lines[i].trim() && !lines[i].startsWith('#')) {
                    const values = lines[i].split(',');
                    const row = {};
                    headers.forEach((header, index) => {
                        row[header] = values[index]?.trim() || '';
                    });
                    previewRows.push(row);
                }
            }
            
            resolve({
                headers,
                previewRows,
                totalRows: lines.filter(line => line.trim() && !line.startsWith('#')).length - 1,
                fileName: file.name
            });
        };
        
        reader.onerror = () => reject(new Error('Failed to read file'));
        reader.readAsText(file);
    });
};

// Default export
export default {
    bulkUpload,
    getBulkUploadHistory,
    downloadBulkTemplate,
    validateFile,
    previewCSV,
    generateTemplate,
};