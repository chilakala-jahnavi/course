import api from '../api/client';

export const dashboardService = {
  // Fetch all dashboard statistics
  async getDashboardStats(institutionId) {
    try {
      const [courseStats, patternStats, userStats] = await Promise.all([
        api.get(`/courses/courses/dashboard_stats/?institution_id=${institutionId}`),
        api.get(`/numbering/patterns/?institution_id=${institutionId}`),
        api.get('/v1/users/dashboard-stats/'),
      ]);
      
      return {
        courses: {
          total: courseStats.data.total_courses || 0,
          active: courseStats.data.active_courses || 0,
          draft: courseStats.data.draft_courses || 0,
          inactive: courseStats.data.inactive_courses || 0,
          featured: courseStats.data.featured_courses || 0,
        },
        patterns: {
          total: patternStats.data?.length || 0,
          active: patternStats.data?.filter(p => p.status === 'ACTIVE').length || 0,
          inactive: patternStats.data?.filter(p => p.status === 'INACTIVE').length || 0,
        },
        users: {
          total: userStats.data?.data?.total_users || 0,
          active: userStats.data?.data?.active_users || 0,
          admins: userStats.data?.data?.admin_count || 0,
          students: userStats.data?.data?.student_count || 0,
        },
      };
    } catch (error) {
      console.error('Failed to fetch dashboard stats:', error);
      return {
        courses: { total: 0, active: 0, draft: 0, inactive: 0, featured: 0 },
        patterns: { total: 0, active: 0, inactive: 0 },
        users: { total: 0, active: 0, admins: 0, students: 0 },
      };
    }
  },
};

export default dashboardService;