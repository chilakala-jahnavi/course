import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/client';
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  MenuItem,
  CircularProgress,
  Alert,
  Grid,
  Divider,
  Chip,
  FormControl,
  InputLabel,
  Select,
  FormHelperText,
  FormControlLabel,
} from '@mui/material';
import {
  Save,
  Cancel,
  AccessTime,
  AttachMoney,
  School,
} from '@mui/icons-material';
import { toast } from 'react-toastify';

const DURATION_UNITS = [
  { value: 'HOUR', label: 'Hours', description: 'Classroom hours' },
  { value: 'DAY', label: 'Days', description: 'Calendar days' },
  { value: 'WEEK', label: 'Weeks', description: 'Weeks' },
  { value: 'MONTH', label: 'Months', description: 'Months' },
];

const DIFFICULTY_LEVELS = [
  { value: 'BEGINNER', label: 'Beginner', color: '#4caf50' },
  { value: 'INTERMEDIATE', label: 'Intermediate', color: '#ff9800' },
  { value: 'ADVANCED', label: 'Advanced', color: '#f44336' },
];

const DELIVERY_MODES = [
  { value: 'ONLINE', label: 'Online', icon: '💻' },
  { value: 'OFFLINE', label: 'Offline', icon: '🏫' },
  { value: 'HYBRID', label: 'Hybrid', icon: '🔄' },
];

const STATUS_OPTIONS = [
  { value: 'ACTIVE', label: 'Active', color: 'success' },
  { value: 'INACTIVE', label: 'Inactive', color: 'default' },
  { value: 'DRAFT', label: 'Draft', color: 'warning' },
];

const CURRENCIES = [
  { code: 'INR', name: 'Indian Rupee', symbol: '₹' },
  { code: 'USD', name: 'US Dollar', symbol: '$' },
  { code: 'EUR', name: 'Euro', symbol: '€' },
  { code: 'GBP', name: 'British Pound', symbol: '£' },
];

const CourseMasterFormPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditing = !!id;
  const institutionId = localStorage.getItem('institution_id') || 'INST001';

  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(isEditing);
  const [error, setError] = useState('');
  const [previewId, setPreviewId] = useState('');

  const [formData, setFormData] = useState({
    institution_id: institutionId,
    course_name: '',
    course_short_name: '',
    description: '',
    difficulty_level: 'BEGINNER',
    delivery_mode: 'ONLINE',
    course_duration: '',
    duration_unit: 'MONTH',
    course_fee: 0,
    currency_code: 'INR',
    course_status: 'ACTIVE',
    has_certificate: true,
    has_exam: true,
    is_featured: false,
  });

  useEffect(() => {
    if (isEditing && id) {
      fetchCourse();
    }
    fetchPreviewId();
  }, [id, institutionId]);

  const fetchCourse = async () => {
    try {
      const response = await api.get(`/courses/courses/${id}/`);
      setFormData({
        ...response.data,
        course_duration: response.data.course_duration || '',
      });
    } catch (error) {
      console.error('Failed to fetch course:', error);
      toast.error('Failed to load course');
      navigate('/course-master');
    } finally {
      setFetching(false);
    }
  };

  const fetchPreviewId = async () => {
    try {
      setPreviewId('Auto-generated on save');
    } catch (error) {
      console.error('Failed to preview ID:', error);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    setError('');
  };
  const handleSubmit = async (e) => {
  e.preventDefault();
  setLoading(true);
  setError('');

  if (!formData.course_name.trim()) {
    setError('Course name is required');
    setLoading(false);
    return;
  }

  try {
    const submitData = {
      ...formData,
      course_duration: formData.course_duration ? parseInt(formData.course_duration) : null,
      course_fee: parseFloat(formData.course_fee),
    };

    if (isEditing) {
      await api.put(`/courses/courses/${id}/`, submitData);
      toast.success('Course updated successfully');
    } else {
      await api.post('/courses/courses/', submitData);
      toast.success('Course created successfully');
    }
    // Notify dashboard to refresh
    localStorage.setItem('courses_updated', Date.now().toString());
    navigate('/course-master');
  } catch (error) {
    console.error('Failed to save course:', error);
    const errorMsg = error.response?.data?.error || 'Failed to save course';
    setError(typeof errorMsg === 'object' ? JSON.stringify(errorMsg) : errorMsg);
    toast.error(errorMsg);
  } finally {
    setLoading(false);
  }
};
  
  
  const handleReset = () => {
    setFormData({
      institution_id: institutionId,
      course_name: '',
      course_short_name: '',
      description: '',
      difficulty_level: 'BEGINNER',
      delivery_mode: 'ONLINE',
      course_duration: '',
      duration_unit: 'MONTH',
      course_fee: 0,
      currency_code: 'INR',
      course_status: 'ACTIVE',
      has_certificate: true,
      has_exam: true,
      is_featured: false,
    });
  };

  if (fetching) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
      <Paper sx={{ p: 4 }}>
        <Typography variant="h4" gutterBottom>
          {isEditing ? 'Edit Course' : 'Create New Course'}
        </Typography>
        <Typography variant="body2" color="textSecondary" paragraph>
          {isEditing 
            ? 'Update the course information below.' 
            : 'Fill in the course details below. Course ID will be auto-generated.'}
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
            {error}
          </Alert>
        )}

        <form onSubmit={handleSubmit}>
          <Grid container spacing={3}>
            {/* Course ID Display */}
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Course ID"
                value={isEditing ? formData.course_id : previewId}
                disabled
                helperText={isEditing 
                  ? "Course ID is unique and cannot be changed" 
                  : "Course ID will be automatically generated using numbering pattern"}
                InputProps={{
                  readOnly: true,
                }}
              />
            </Grid>

            {/* Course Name */}
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Course Name"
                name="course_name"
                value={formData.course_name}
                onChange={handleChange}
                required
                placeholder="e.g., Python Programming Masterclass"
                helperText="Full name of the course"
              />
            </Grid>

            {/* Short Name */}
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Short Name"
                name="course_short_name"
                value={formData.course_short_name}
                onChange={handleChange}
                placeholder="e.g., PYTHON"
                helperText="Abbreviated name for display"
              />
            </Grid>

            {/* Description */}
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                multiline
                rows={3}
                placeholder="Course description and overview..."
                helperText="Brief description of the course"
              />
            </Grid>

            <Grid item xs={12}>
              <Divider>
                <Chip label="Course Classification" icon={<School />} />
              </Divider>
            </Grid>

            {/* Difficulty Level */}
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Difficulty Level</InputLabel>
                <Select
                  name="difficulty_level"
                  value={formData.difficulty_level}
                  onChange={handleChange}
                  label="Difficulty Level"
                >
                  {DIFFICULTY_LEVELS.map((level) => (
                    <MenuItem key={level.value} value={level.value}>
                      <Chip 
                        label={level.label} 
                        size="small" 
                        sx={{ bgcolor: level.color, color: 'white' }}
                      />
                    </MenuItem>
                  ))}
                </Select>
                <FormHelperText>Select the course difficulty level</FormHelperText>
              </FormControl>
            </Grid>

            {/* Delivery Mode */}
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Delivery Mode</InputLabel>
                <Select
                  name="delivery_mode"
                  value={formData.delivery_mode}
                  onChange={handleChange}
                  label="Delivery Mode"
                >
                  {DELIVERY_MODES.map((mode) => (
                    <MenuItem key={mode.value} value={mode.value}>
                      {mode.icon} {mode.label}
                    </MenuItem>
                  ))}
                </Select>
                <FormHelperText>How the course will be delivered</FormHelperText>
              </FormControl>
            </Grid>

            <Grid item xs={12}>
              <Divider>
                <Chip label="Duration" icon={<AccessTime />} />
              </Divider>
            </Grid>

            {/* Duration */}
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Duration"
                name="course_duration"
                type="number"
                value={formData.course_duration}
                onChange={handleChange}
                inputProps={{ min: 1 }}
                placeholder="e.g., 3"
                helperText="Enter the duration value"
              />
            </Grid>

            {/* Duration Unit */}
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Duration Unit</InputLabel>
                <Select
                  name="duration_unit"
                  value={formData.duration_unit}
                  onChange={handleChange}
                  label="Duration Unit"
                >
                  {DURATION_UNITS.map((unit) => (
                    <MenuItem key={unit.value} value={unit.value}>
                      <Box>
                        <strong>{unit.label}</strong>
                        <Typography variant="caption" color="textSecondary" display="block">
                          {unit.description}
                        </Typography>
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
                <FormHelperText>Select the time unit</FormHelperText>
              </FormControl>
            </Grid>

            <Grid item xs={12}>
              <Divider>
                <Chip label="Financial" icon={<AttachMoney />} />
              </Divider>
            </Grid>

            {/* Course Fee */}
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Course Fee"
                name="course_fee"
                type="number"
                value={formData.course_fee}
                onChange={handleChange}
                inputProps={{ min: 0, step: 0.01 }}
                placeholder="0.00"
                helperText="Enter the course fee amount"
              />
            </Grid>

            {/* Currency */}
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Currency</InputLabel>
                <Select
                  name="currency_code"
                  value={formData.currency_code}
                  onChange={handleChange}
                  label="Currency"
                >
                  {CURRENCIES.map((currency) => (
                    <MenuItem key={currency.code} value={currency.code}>
                      {currency.symbol} {currency.code} - {currency.name}
                    </MenuItem>
                  ))}
                </Select>
                <FormHelperText>Select currency for the fee</FormHelperText>
              </FormControl>
            </Grid>

            <Grid item xs={12}>
              <Divider>
                <Chip label="Status & Features" />
              </Divider>
            </Grid>

            {/* Course Status */}
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Course Status</InputLabel>
                <Select
                  name="course_status"
                  value={formData.course_status}
                  onChange={handleChange}
                  label="Course Status"
                >
                  {STATUS_OPTIONS.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
                <FormHelperText>
                  Active: Available for enrollment | Draft: Not visible | Inactive: Disabled
                </FormHelperText>
              </FormControl>
            </Grid>

            {/* Features */}
            <Grid item xs={12}>
              <Box display="flex" gap={3} flexWrap="wrap">
                <FormControlLabel
                  control={
                    <input
                      type="checkbox"
                      name="has_certificate"
                      checked={formData.has_certificate}
                      onChange={handleChange}
                      style={{ marginRight: 8 }}
                    />
                  }
                  label="Certificate upon completion"
                />
                <FormControlLabel
                  control={
                    <input
                      type="checkbox"
                      name="has_exam"
                      checked={formData.has_exam}
                      onChange={handleChange}
                      style={{ marginRight: 8 }}
                    />
                  }
                  label="Includes examination"
                />
                <FormControlLabel
                  control={
                    <input
                      type="checkbox"
                      name="is_featured"
                      checked={formData.is_featured}
                      onChange={handleChange}
                      style={{ marginRight: 8 }}
                    />
                  }
                  label="Featured course"
                />
              </Box>
            </Grid>
          </Grid>

          {/* Form Actions */}
          <Box display="flex" gap={2} mt={4}>
            <Button
              type="submit"
              variant="contained"
              disabled={loading}
              startIcon={<Save />}
              size="large"
            >
              {loading ? <CircularProgress size={24} /> : (isEditing ? 'Update Course' : 'Create Course')}
            </Button>
            <Button
              variant="outlined"
              onClick={handleReset}
              disabled={loading}
              startIcon={<Cancel />}
              size="large"
            >
              Reset
            </Button>
            <Button
              variant="outlined"
              onClick={() => navigate('/course-master')}
              size="large"
            >
              Cancel
            </Button>
          </Box>
        </form>

        {/* Fixed Alert - No curly braces inside string */}
        <Alert severity="info" sx={{ mt: 3 }}>
          <strong>Note:</strong> Course ID is automatically generated using the numbering pattern system.
          {' '}The pattern &quot;CRS&#123;SEQ:5&#125;&quot; will generate IDs like CRS00001, CRS00002, etc.
        </Alert>
      </Paper>
    </Container>
  );
};

export default CourseMasterFormPage;