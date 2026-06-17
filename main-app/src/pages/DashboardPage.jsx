import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';
import {
  Container,
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Button,
  Paper,
  CircularProgress,
} from '@mui/material';
import {
  LooksOne as NumberingIcon,
  School as CoursesIcon,
  People as UsersIcon,
  Upload as UploadIcon,
  TrendingUp as StatsIcon,
  CheckCircle as ActiveIcon,
  HowToReg as EnrollmentIcon,
} from '@mui/icons-material';
import { toast } from 'react-toastify';

const DashboardPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [stats, setStats] = useState({
    courses: { total: 0, active: 0, draft: 0, inactive: 0 },
    patterns: { total: 0, active: 0, inactive: 0 },
    users: { total: 0, active: 0, students: 0 },
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  
  const institutionId = localStorage.getItem('institution_id') || 'INST001';

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    setLoading(true);
    try {
      // Try to fetch course stats - don't show error if fails
      try {
        const courseResponse = await api.get(`/courses/dashboard_stats/?institution_id=${institutionId}`);
        setStats(prev => ({
          ...prev,
          courses: {
            total: courseResponse.data.total_courses || 0,
            active: courseResponse.data.active_courses || 0,
            draft: courseResponse.data.draft_courses || 0,
            inactive: courseResponse.data.inactive_courses || 0,
          },
        }));
      } catch (e) {
        console.log('Course stats not available yet');
      }
      
      // Try to fetch patterns
      try {
        const patternResponse = await api.get(`/numbering/patterns/?institution_id=${institutionId}`);
        setStats(prev => ({
          ...prev,
          patterns: {
            total: patternResponse.data?.length || 0,
            active: patternResponse.data?.filter(p => p.status === 'ACTIVE').length || 0,
            inactive: patternResponse.data?.filter(p => p.status === 'INACTIVE').length || 0,
          },
        }));
      } catch (e) {
        console.log('Pattern stats not available yet');
      }
      
      // Try to fetch user stats
      try {
        const userResponse = await api.get('/users/dashboard-stats/');
        setStats(prev => ({
          ...prev,
          users: {
            total: userResponse.data?.total_users || 0,
            active: userResponse.data?.active_users || 0,
            students: userResponse.data?.student_count || 0,
          },
        }));
      } catch (e) {
        console.log('User stats not available yet');
      }
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchDashboardStats();
    setRefreshing(false);
    toast.success('Dashboard refreshed');
  };

  const adminModules = [
    {
      title: 'Bulk User Upload',
      description: 'Upload multiple users at once using CSV/Excel file',
      icon: <UploadIcon sx={{ fontSize: 48 }} />,
      path: '/users/bulk-upload',
      color: '#9c27b0',
    },
    {
      title: 'Course Master',
      description: 'Manage courses offered to students',
      icon: <CoursesIcon sx={{ fontSize: 48 }} />,
      path: '/course-master',
      color: '#2e7d32',
    },
    {
      title: 'Number Patterns',
      description: 'Configure and manage numbering patterns for documents',
      icon: <NumberingIcon sx={{ fontSize: 48 }} />,
      path: '/numbering',
      color: '#1976d2',
    },
    {
      title: 'Enrollment',
      description: 'Manage student enrollments in courses',
      icon: <EnrollmentIcon sx={{ fontSize: 48 }} />,
      path: '/enrollment',
      color: '#4caf50',
    },
    {
      title: 'User Management',
      description: 'Manage all users in the system',
      icon: <UsersIcon sx={{ fontSize: 48 }} />,
      path: '/users',
      color: '#ed6c02',
    },
  ];

  const statCards = [
    { 
      label: 'Total Courses', 
      value: stats.courses.total, 
      icon: <CoursesIcon />, 
      color: '#1976d2',
      subValue: `${stats.courses.active} Active`,
      onClick: () => navigate('/course-master')
    },
    { 
      label: 'Active Courses', 
      value: stats.courses.active, 
      icon: <ActiveIcon />, 
      color: '#2e7d32',
      subValue: `${stats.courses.draft} Draft`,
      onClick: () => navigate('/course-master?status=ACTIVE')
    },
    { 
      label: 'Number Patterns', 
      value: stats.patterns.total, 
      icon: <NumberingIcon />, 
      color: '#9c27b0',
      subValue: `${stats.patterns.active} Active`,
      onClick: () => navigate('/numbering')
    },
    { 
      label: 'Total Users', 
      value: stats.users.total, 
      icon: <UsersIcon />, 
      color: '#ed6c02',
      subValue: `${stats.users.students} Students`,
      onClick: () => navigate('/users')
    },
  ];

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      {/* Welcome Section */}
      <Paper sx={{ p: 3, mb: 4, bgcolor: '#1976d2', color: 'white' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box>
            <Typography variant="h4" gutterBottom>
              Welcome, {user?.user_name || localStorage.getItem('user_name') || 'User'}! 👋
            </Typography>
            <Typography variant="body1">
              Manage your learning platform from this dashboard. Statistics update in real-time.
            </Typography>
          </Box>
          <Button 
            variant="contained" 
            color="secondary" 
            onClick={handleRefresh}
            disabled={refreshing}
            startIcon={refreshing ? <CircularProgress size={20} color="inherit" /> : <StatsIcon />}
          >
            {refreshing ? 'Refreshing...' : 'Refresh Stats'}
          </Button>
        </Box>
      </Paper>

      {/* Statistics Cards */}
      <Typography variant="h5" gutterBottom sx={{ mb: 2 }}>
        Statistics
      </Typography>
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {statCards.map((stat, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <Paper
              sx={{
                p: 2,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                borderTop: `4px solid ${stat.color}`,
                cursor: 'pointer',
                transition: 'transform 0.2s',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: 3,
                },
              }}
              onClick={stat.onClick}
            >
              <Box>
                <Typography variant="h3" component="div" fontWeight="bold">
                  {stat.value}
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  {stat.label}
                </Typography>
                {stat.subValue && (
                  <Typography variant="caption" color="textSecondary">
                    {stat.subValue}
                  </Typography>
                )}
              </Box>
              <Box sx={{ color: stat.color, fontSize: 40 }}>{stat.icon}</Box>
            </Paper>
          </Grid>
        ))}
      </Grid>

      {/* Admin Modules Section */}
      <Typography variant="h5" gutterBottom sx={{ mb: 2 }}>
        Admin Actions
      </Typography>
      <Grid container spacing={3}>
        {adminModules.map((module) => (
          <Grid item xs={12} sm={6} md={3} key={module.title}>
            <Card
              sx={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                cursor: 'pointer',
                transition: 'transform 0.2s, boxShadow 0.2s',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: 6,
                },
              }}
              onClick={() => navigate(module.path)}
            >
              <CardContent sx={{ textAlign: 'center', py: 4 }}>
                <Box sx={{ color: module.color, mb: 2 }}>{module.icon}</Box>
                <Typography variant="h6" gutterBottom>
                  {module.title}
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  {module.description}
                </Typography>
                <Button
                  variant="outlined"
                  size="small"
                  sx={{ mt: 2 }}
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(module.path);
                  }}
                >
                  Access
                </Button>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Quick Actions */}
      <Typography variant="h5" gutterBottom sx={{ mt: 4, mb: 2 }}>
        Quick Actions
      </Typography>
      <Grid container spacing={2}>
        <Grid item xs={12} sm={6} md={3}>
          <Button
            fullWidth
            variant="outlined"
            startIcon={<CoursesIcon />}
            onClick={() => navigate('/course-master/new')}
            sx={{ py: 2 }}
          >
            Create New Course
          </Button>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Button
            fullWidth
            variant="outlined"
            startIcon={<NumberingIcon />}
            onClick={() => navigate('/numbering/new')}
            sx={{ py: 2 }}
          >
            Create Number Pattern
          </Button>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Button
            fullWidth
            variant="outlined"
            startIcon={<UploadIcon />}
            onClick={() => navigate('/users/bulk-upload')}
            sx={{ py: 2 }}
          >
            Bulk Upload Users
          </Button>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Button
            fullWidth
            variant="outlined"
            startIcon={<EnrollmentIcon />}
            onClick={() => navigate('/enrollment')}
            sx={{ py: 2 }}
          >
            Manage Enrollments
          </Button>
        </Grid>
      </Grid>
    </Container>
  );
};

export default DashboardPage;