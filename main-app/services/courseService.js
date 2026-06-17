import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL?.replace('/numbering', '') || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const courseService = {
  // Course CRUD
  async getCourses(params = {}) {
    const response = await api.get('/courses/courses/', { params });
    return response.data;
  },

  async getCourse(id) {
    const response = await api.get(`/courses/courses/${id}/`);
    return response.data;
  },

  async createCourse(data) {
    const response = await api.post('/courses/courses/', data);
    return response.data;
  },

  async updateCourse(id, data) {
    const response = await api.put(`/courses/courses/${id}/`, data);
    return response.data;
  },

  async deleteCourse(id) {
    const response = await api.delete(`/courses/courses/${id}/`);
    return response.data;
  },

  async updateStatus(id, status) {
    const response = await api.patch(`/courses/courses/${id}/status/`, { course_status: status });
    return response.data;
  },

  // Categories
  async getCategories(institutionId) {
    const response = await api.get('/courses/categories/', {
      params: { institution_id: institutionId }
    });
    return response.data;
  },

  async createCategory(data) {
    const response = await api.post('/courses/categories/', data);
    return response.data;
  },

  // Dashboard Stats
  async getDashboardStats(institutionId) {
    const response = await api.get('/courses/courses/dashboard_stats/', {
      params: { institution_id: institutionId }
    });
    return response.data;
  },

  // Enrollments
  async enrollStudent(courseId, studentId) {
    const response = await api.post(`/courses/courses/${courseId}/enroll/`, { student_id: studentId });
    return response.data;
  },

  async getEnrollments(courseId) {
    const response = await api.get(`/courses/courses/${courseId}/enrollments/`);
    return response.data;
  },

  // Preview Course ID
  async previewCourseId(institutionId) {
    const response = await api.get('/courses/courses/preview_id/', {
      params: { institution_id: institutionId }
    });
    return response.data;
  },

  // Bulk Create
  async bulkCreateCourses(institutionId, courses) {
    const response = await api.post('/courses/courses/bulk_create/', {
      institution_id: institutionId,
      courses: courses
    });
    return response.data;
  },
};

export default courseService;