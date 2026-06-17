import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';
import {
  Container,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  IconButton,
  Chip,
  Typography,
  Box,
  CircularProgress,
  Alert,
  TextField,
  InputAdornment,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Tooltip,
  Card,
  CardContent,
  Grid,
} from '@mui/material';
import {
  Add,
  Edit,
  Delete,
  Visibility,
  Search,
  Refresh,
  AccessTime,
  AttachMoney,
  School,
  CheckCircle,
  Cancel,
  TrendingUp,
} from '@mui/icons-material';
import { toast } from 'react-toastify';

const CourseMasterListPage = () => {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    draft: 0,
    inactive: 0,
  });
  
  const institutionId = localStorage.getItem('institution_id') || 'INST001';

  useEffect(() => {
    fetchCourses();
    fetchStats();
  }, []);

  const fetchCourses = async () => {
    setLoading(true);
    try {
      const response = await api.get(`/courses/courses/?institution_id=${institutionId}`);
      setCourses(response.data);
    } catch (error) {
      console.error('Failed to fetch courses:', error);
      toast.error('Failed to load courses');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await api.get(`/courses/courses/dashboard_stats/?institution_id=${institutionId}`);
      setStats({
        total: response.data.total_courses || 0,
        active: response.data.active_courses || 0,
        draft: response.data.draft_courses || 0,
        inactive: response.data.inactive_courses || 0,
      });
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
  };

  const handleDelete = async () => {
  if (!selectedCourse) return;
  
  try {
    await api.delete(`/courses/courses/${selectedCourse.id}/`);
    toast.success('Course deleted successfully');
    await Promise.all([fetchCourses(), fetchStats()]);
    // Notify dashboard to refresh
    localStorage.setItem('courses_updated', Date.now().toString());
    setDeleteDialogOpen(false);
    setSelectedCourse(null);
  } catch (error) {
    console.error('Failed to delete course:', error);
    toast.error('Failed to delete course');
  }
};

const handleStatusToggle = async (course) => {
  const newStatus = course.course_status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
  try {
    await api.patch(`/courses/courses/${course.id}/status/`, {
      course_status: newStatus
    });
    toast.success(`Course ${newStatus.toLowerCase()}`);
    await Promise.all([fetchCourses(), fetchStats()]);
    // Notify dashboard to refresh
    localStorage.setItem('courses_updated', Date.now().toString());
  } catch (error) {
    console.error('Failed to update status:', error);
    toast.error('Failed to update status');
  }
};

  const getStatusChip = (status) => {
    const config = {
      ACTIVE: { color: 'success', icon: <CheckCircle fontSize="small" />, label: 'Active' },
      INACTIVE: { color: 'default', icon: <Cancel fontSize="small" />, label: 'Inactive' },
      DRAFT: { color: 'warning', icon: <Cancel fontSize="small" />, label: 'Draft' },
    };
    const { color, icon, label } = config[status] || config.DRAFT;
    return <Chip label={label} color={color} size="small" icon={icon} />;
  };

  const formatCurrency = (amount, currency) => {
    const cur = currency || 'INR';
    const amt = parseFloat(amount || 0);
    return `${cur} ${amt.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const formatDuration = (duration, unit) => {
    if (!duration) return 'Not specified';
    const unitLabels = {
      HOUR: 'Hour',
      DAY: 'Day',
      WEEK: 'Week',
      MONTH: 'Month',
    };
    const label = unitLabels[unit] || unit;
    if (duration === 1) {
      return `${duration} ${label}`;
    }
    return `${duration} ${label}s`;
  };

  const filteredCourses = courses.filter(course => {
    const matchesSearch = 
      course.course_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      course.course_id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      course.course_short_name?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || course.course_status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const StatCard = ({ title, value, color, icon }) => (
    <Card sx={{ bgcolor: color, color: 'white', height: '100%' }}>
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Box>
            <Typography variant="h4" component="div" fontWeight="bold">
              {value}
            </Typography>
            <Typography variant="body2">{title}</Typography>
          </Box>
          <Box sx={{ fontSize: 40, opacity: 0.8 }}>{icon}</Box>
        </Box>
      </CardContent>
    </Card>
  );

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" fontWeight="bold">
          Course Master
        </Typography>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => navigate('/course-master/new')}
        >
          Create Course
        </Button>
      </Box>

      {/* Statistics Cards */}
      <Grid container spacing={2} mb={3}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Total Courses" value={stats.total} color="#1976d2" icon={<School />} />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Active Courses" value={stats.active} color="#2e7d32" icon={<CheckCircle />} />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Draft Courses" value={stats.draft} color="#ed6c02" icon={<Cancel />} />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Inactive Courses" value={stats.inactive} color="#9c27b0" icon={<TrendingUp />} />
        </Grid>
      </Grid>

      {/* Search and Filters */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Box display="flex" gap={2} flexWrap="wrap" alignItems="center">
          <TextField
            size="small"
            placeholder="Search by name, ID, or short name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search />
                </InputAdornment>
              ),
            }}
            sx={{ minWidth: 250, flex: 1 }}
          />
          
          <Box display="flex" gap={1} alignItems="center">
            <Typography variant="body2" color="textSecondary">
              Status:
            </Typography>
            <Button
              size="small"
              variant={statusFilter === 'all' ? 'contained' : 'outlined'}
              onClick={() => setStatusFilter('all')}
            >
              All
            </Button>
            <Button
              size="small"
              variant={statusFilter === 'ACTIVE' ? 'contained' : 'outlined'}
              onClick={() => setStatusFilter('ACTIVE')}
              color="success"
            >
              Active
            </Button>
            <Button
              size="small"
              variant={statusFilter === 'DRAFT' ? 'contained' : 'outlined'}
              onClick={() => setStatusFilter('DRAFT')}
              color="warning"
            >
              Draft
            </Button>
            <Button
              size="small"
              variant={statusFilter === 'INACTIVE' ? 'contained' : 'outlined'}
              onClick={() => setStatusFilter('INACTIVE')}
              color="error"
            >
              Inactive
            </Button>
          </Box>
          
          <Button variant="outlined" onClick={fetchCourses} startIcon={<Refresh />}>
            Refresh
          </Button>
        </Box>
      </Paper>

      {/* Courses Table */}
      {filteredCourses.length === 0 ? (
        <Alert severity="info" sx={{ mt: 2 }}>
          No courses found. Click "Create Course" to add your first course.
        </Alert>
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead sx={{ bgcolor: '#1976d2' }}>
              <TableRow>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Course ID</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Course Name</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Duration</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Fee</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Status</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }} align="center">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredCourses.map((course) => (
                <TableRow key={course.id} hover>
                  <TableCell>
                    <Typography variant="body2" fontFamily="monospace" fontWeight="medium">
                      {course.course_id}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body1" fontWeight="bold">
                      {course.course_name}
                    </Typography>
                    {course.course_short_name && (
                      <Typography variant="caption" color="textSecondary" display="block">
                        {course.course_short_name}
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell>
                    <Box display="flex" alignItems="center" gap={0.5}>
                      <AccessTime fontSize="small" color="action" />
                      <Typography variant="body2">
                        {formatDuration(course.course_duration, course.duration_unit)}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" fontWeight="bold" color="primary">
                      {formatCurrency(course.course_fee, course.currency_code)}
                    </Typography>
                  </TableCell>
                  <TableCell>{getStatusChip(course.course_status)}</TableCell>
                  <TableCell align="center">
                    <Tooltip title="Edit Course">
                      <IconButton
                        size="small"
                        color="secondary"
                        onClick={() => navigate(`/course-master/${course.id}/edit`)}
                      >
                        <Edit />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title={course.course_status === 'ACTIVE' ? 'Deactivate' : 'Activate'}>
                      <IconButton
                        size="small"
                        color={course.course_status === 'ACTIVE' ? 'warning' : 'success'}
                        onClick={() => handleStatusToggle(course)}
                      >
                        {course.course_status === 'ACTIVE' ? <Cancel /> : <CheckCircle />}
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete Course">
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => {
                          setSelectedCourse(course);
                          setDeleteDialogOpen(true);
                        }}
                      >
                        <Delete />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete the course <strong>"{selectedCourse?.course_name}"</strong>?
          </Typography>
          <Typography variant="caption" color="error" sx={{ mt: 1, display: 'block' }}>
            Warning: This action cannot be undone. All enrollments will be affected.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleDelete} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default CourseMasterListPage;