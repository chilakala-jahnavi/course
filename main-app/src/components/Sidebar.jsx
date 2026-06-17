import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Typography,
  Divider,
  IconButton,
  Box,
} from '@mui/material';
import {
  ChevronLeft,
  Dashboard as DashboardIcon,
  LooksOne as NumberingIcon,
  School as CoursesIcon,
  People as UsersIcon,
  Upload as UploadIcon,
  Logout,
  MenuBook as EnrollmentIcon,  // ✅ Already imported
  PlayLesson as MyCoursesIcon,
  LibraryBooks,
  Receipt,
  HowToReg as NewEnrollmentIcon,  // 👈 ADD THIS - for main Enrollment menu
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';

const drawerWidth = 240;

const Sidebar = ({ open, onToggle }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { logout, user } = useAuth();

  // Common menu items for all users
  const commonMenuItems = [
    { text: 'Dashboard', icon: <DashboardIcon />, path: '/dashboard' },
  ];

  // 👈 ADD THIS - New top-level Enrollment menu item
  const enrollmentMenuItem = [
    { text: 'Enrollment', icon: <NewEnrollmentIcon />, path: '/enrollment' },
  ];

  // Admin menu items
  const adminMenuItems = [
    { text: 'Course Master', icon: <CoursesIcon />, path: '/course-master' },
    { text: 'Number Patterns', icon: <NumberingIcon />, path: '/numbering' },
    { text: 'Users', icon: <UsersIcon />, path: '/users' },
    { text: 'Bulk Upload', icon: <UploadIcon />, path: '/users/bulk-upload' },
  ];

  // Student menu items
  const studentMenuItems = [
    { text: 'Browse Courses', icon: <LibraryBooks />, path: '/enrollment/courses' },
    { text: 'My Enrollments', icon: <MyCoursesIcon />, path: '/enrollment/my-enrollments' },
  ];

  // Operator menu items
  const operatorMenuItems = [
    { text: 'Enrollment Dashboard', icon: <Receipt />, path: '/enrollment/operator-dashboard' },
  ];

  const isStudent = user?.user_designation === 'STUDENT';
  const isOperator = user?.user_designation === 'ADMIN' || user?.user_designation === 'SUPER_ADMIN' || user?.user_designation === 'STAFF';

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: drawerWidth,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: drawerWidth,
          boxSizing: 'border-box',
          ...(!open && { transform: 'translateX(-240px)' }),
        },
      }}
    >
      <Toolbar sx={{ display: 'flex', justifyContent: 'space-between' }}>
        <Typography variant="h6" noWrap component="div">
          DigyTMS
        </Typography>
        <IconButton onClick={onToggle}>
          <ChevronLeft />
        </IconButton>
      </Toolbar>
      <Divider />
      
      {/* Common Menu */}
      <List>
        {commonMenuItems.map((item) => (
          <ListItem key={item.text} disablePadding>
            <ListItemButton
              selected={location.pathname === item.path}
              onClick={() => navigate(item.path)}
            >
              <ListItemIcon>{item.icon}</ListItemIcon>
              <ListItemText primary={item.text} />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
      
      {/* 👈 ADD THIS - Enrollment as separate top-level menu (for Operator/Admin) */}
      {isOperator && (
        <>
          <Divider />
          <List>
            <ListItem disablePadding>
              <ListItemButton disabled>
                <ListItemText primary="ENROLLMENT" sx={{ opacity: 0.7 }} />
              </ListItemButton>
            </ListItem>
            {enrollmentMenuItem.map((item) => (
              <ListItem key={item.text} disablePadding>
                <ListItemButton
                  selected={location.pathname === item.path}
                  onClick={() => navigate(item.path)}
                >
                  <ListItemIcon>{item.icon}</ListItemIcon>
                  <ListItemText primary={item.text} />
                </ListItemButton>
              </ListItem>
            ))}
          </List>
        </>
      )}
      
      {/* Admin/Operator Menu */}
      {isOperator && (
        <>
          <Divider />
          <List>
            <ListItem disablePadding>
              <ListItemButton disabled>
                <ListItemText primary="MANAGEMENT" sx={{ opacity: 0.7 }} />
              </ListItemButton>
            </ListItem>
            {adminMenuItems.map((item) => (
              <ListItem key={item.text} disablePadding>
                <ListItemButton
                  selected={location.pathname === item.path}
                  onClick={() => navigate(item.path)}
                >
                  <ListItemIcon>{item.icon}</ListItemIcon>
                  <ListItemText primary={item.text} />
                </ListItemButton>
              </ListItem>
            ))}
          </List>
        </>
      )}
      
      {/* Student Menu */}
      {isStudent && (
        <>
          <Divider />
          <List>
            <ListItem disablePadding>
              <ListItemButton disabled>
                <ListItemText primary="LEARNING" sx={{ opacity: 0.7 }} />
              </ListItemButton>
            </ListItem>
            {studentMenuItems.map((item) => (
              <ListItem key={item.text} disablePadding>
                <ListItemButton
                  selected={location.pathname === item.path}
                  onClick={() => navigate(item.path)}
                >
                  <ListItemIcon>{item.icon}</ListItemIcon>
                  <ListItemText primary={item.text} />
                </ListItemButton>
              </ListItem>
            ))}
          </List>
        </>
      )}
      
      {/* Operator Additional Menu */}
      {isOperator && (
        <>
          <Divider />
          <List>
            {operatorMenuItems.map((item) => (
              <ListItem key={item.text} disablePadding>
                <ListItemButton
                  selected={location.pathname === item.path}
                  onClick={() => navigate(item.path)}
                >
                  <ListItemIcon>{item.icon}</ListItemIcon>
                  <ListItemText primary={item.text} />
                </ListItemButton>
              </ListItem>
            ))}
          </List>
        </>
      )}
      
      <Box sx={{ flexGrow: 1 }} />
      <Divider />
      <List>
        <ListItem disablePadding>
          <ListItemButton onClick={logout}>
            <ListItemIcon>
              <Logout />
            </ListItemIcon>
            <ListItemText primary="Logout" />
          </ListItemButton>
        </ListItem>
      </List>
    </Drawer>
  );
};

export default Sidebar;