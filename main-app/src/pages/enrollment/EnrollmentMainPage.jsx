import React from 'react';
import { Container, Typography, Grid, Card, CardContent, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';

const EnrollmentMainPage = () => {
  const navigate = useNavigate();

  return (
    <Container>
      <Typography variant="h4" gutterBottom>
        Enrollment Center
      </Typography>
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6">Browse Courses</Typography>
              <Typography>View all available courses and enroll students</Typography>
              <Button onClick={() => navigate('/enrollment/courses')}>Go</Button>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6">Enrollment Dashboard</Typography>
              <Typography>Manage and track all enrollments</Typography>
              <Button onClick={() => navigate('/enrollment/operator-dashboard')}>Go</Button>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
};

export default EnrollmentMainPage;