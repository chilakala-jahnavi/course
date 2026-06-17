import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  BookOpen,
  Settings,
  Bell,
  LogOut,
  Upload,
  Crown,
  Hash,
  UserPlus,  // 👈 ADD THIS for Enrollment icon
} from "lucide-react";
import styles from "./Dashboard.module.css";

const Dashboard = ({ children }) => {
  const navigate = useNavigate();
  const userRole = localStorage.getItem('user_role');
  const userName = localStorage.getItem('user_name');
  const institutionId = localStorage.getItem('institution_id');

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  const handleNavigation = (path) => {
    navigate(path);
  };

  const currentPath = window.location.pathname;

  return (
    <div className={styles.dashboard}>
      {/* Sidebar */}
      <aside className={styles.sidebar}>
        <div>
          <div className={styles.logoSection}>
            <div className={styles.logo}>D</div>
            <div>
              <h2>DigyTMSPro</h2>
              <p>LMS Platform</p>
            </div>
          </div>

          <nav className={styles.navLinks}>
            <button 
              className={`${styles.navButton} ${currentPath === '/dashboard' ? styles.active : ''}`}
              onClick={() => handleNavigation('/dashboard')}
            >
              <LayoutDashboard size={20} />
              <span>Dashboard</span>
            </button>

            <button 
              className={`${styles.navButton} ${currentPath === '/users' ? styles.active : ''}`}
              onClick={() => handleNavigation('/users')}
            >
              <Users size={20} />
              <span>Users</span>
            </button>

            <button 
              className={`${styles.navButton} ${currentPath === '/courses' ? styles.active : ''}`}
              onClick={() => handleNavigation('/courses')}
            >
              <BookOpen size={20} />
              <span>Courses</span>
            </button>

            <button 
              className={`${styles.navButton} ${currentPath === '/numbering' ? styles.active : ''}`}
              onClick={() => handleNavigation('/numbering')}
            >
              <Hash size={20} />
              <span>Number Patterns</span>
            </button>

            {/* 👈 ADD THIS - Enrollment Sidebar Menu Item */}
            <button 
              className={`${styles.navButton} ${currentPath === '/enrollment' ? styles.active : ''}`}
              onClick={() => handleNavigation('/enrollment')}
            >
              <UserPlus size={20} />
              <span>Enrollment</span>
            </button>

            <button 
              className={`${styles.navButton} ${currentPath === '/notifications' ? styles.active : ''}`}
              onClick={() => handleNavigation('/notifications')}
            >
              <Bell size={20} />
              <span>Notifications</span>
            </button>

            <button 
              className={`${styles.navButton} ${currentPath === '/settings' ? styles.active : ''}`}
              onClick={() => handleNavigation('/settings')}
            >
              <Settings size={20} />
              <span>Settings</span>
            </button>
          </nav>
        </div>

        <button onClick={handleLogout} className={styles.logoutBtn}>
          <LogOut size={18} />
          <span>Logout</span>
        </button>
      </aside>

      {/* Main Content */}
      <main className={styles.mainContent}>
        {/* Navbar */}
        <header className={styles.topbar}>
          <div>
            <h1>Welcome Back, {userName || 'User'}! 👋</h1>
            <p>DigyTMSPro Learning Management System</p>
            {institutionId && <p className={styles.institution}>Institution: {institutionId}</p>}
          </div>

          <div className={styles.profile}>
            <div className={styles.avatar}>
              {userName ? userName.charAt(0).toUpperCase() : 'U'}
            </div>
            <div>
              <h4>{userRole === 'superadmin' ? 'Super Admin' : userRole || 'User'}</h4>
              <p>{institutionId || 'Platform'}</p>
            </div>
          </div>
        </header>

        {/* Show dashboard content only on /dashboard route */}
        {currentPath === '/dashboard' && (
          <>
            {/* Admin Actions Section */}
            {(userRole === 'admin' || userRole === 'superadmin') && (
              <section className={styles.adminSection}>
                <h2>Admin Actions</h2>
                <div className={styles.adminCards}>
                  <Link to="/admin/bulk-upload" className={styles.adminCard}>
                    <div className={styles.adminCardIcon}>
                      <Upload size={32} />
                    </div>
                    <h3>Bulk User Upload</h3>
                    <p>Upload multiple users at once using CSV/Excel file</p>
                    <span className={styles.adminBadge}>Admin Only</span>
                  </Link>

                  <Link to="/courses" className={styles.adminCard}>
                    <div className={styles.adminCardIcon}>
                      <BookOpen size={32} />
                    </div>
                    <h3>Course Master</h3>
                    <p>Manage courses offered to students</p>
                    <span className={styles.adminBadge}>Admin Only</span>
                  </Link>

                  <Link to="/numbering" className={styles.adminCard}>
                    <div className={styles.adminCardIcon}>
                      <Hash size={32} />
                    </div>
                    <h3>Number Patterns</h3>
                    <p>Configure and manage numbering patterns for documents</p>
                    <span className={styles.adminBadge}>Admin Only</span>
                  </Link>

                  {/* 👈 ADD THIS - Enrollment Card */}
                  <Link to="/enrollment" className={styles.adminCard}>
                    <div className={styles.adminCardIcon}>
                      <UserPlus size={32} />
                    </div>
                    <h3>Enrollment</h3>
                    <p>Manage student enrollments in courses</p>
                    <span className={styles.adminBadge}>Admin Only</span>
                  </Link>

                  {userRole === 'superadmin' && (
                    <Link to="/superadmin/create" className={styles.adminCard}>
                      <div className={styles.adminCardIcon}>
                        <Crown size={32} />
                      </div>
                      <h3>Create Super Admin</h3>
                      <p>Create new super admin for another institution</p>
                      <span className={styles.adminBadge}>Super Admin Only</span>
                    </Link>
                  )}
                </div>
              </section>
            )}

            {/* Hero Card */}
            <section className={styles.heroCard}>
              <div className={styles.heroContent}>
                <p className={styles.tag}>ENTERPRISE LMS PLATFORM</p>
                <h2>Welcome to DigyTMSPro</h2>
                <p>
                  DigyTMSPro is a modern Learning Management System developed for 
                  Talented Systems to manage users, courses, onboarding, learning 
                  workflows, and enterprise training operations efficiently.
                </p>
                <button>Explore Platform</button>
              </div>
              <div className={styles.heroCircle}></div>
            </section>

            {/* Info Cards */}
            <section className={styles.cards}>
              <div className={styles.card}>
                <h3>Total Users</h3>
                <h2>12,480</h2>
                <p>Active platform users</p>
              </div>
              <div className={styles.card}>
                <h3>Courses</h3>
                <h2>128</h2>
                <p>Published learning programs</p>
              </div>
              <div className={styles.card}>
                <h3>Departments</h3>
                <h2>24</h2>
                <p>Organization-wide access</p>
              </div>
            </section>

            {/* About Section */}
            <section className={styles.aboutCard}>
              <h2>About DigyTMSPro</h2>
              <p>
                DigyTMSPro provides an enterprise-ready digital learning ecosystem 
                for organizations to streamline training, employee onboarding, 
                certifications, and performance tracking.
              </p>
              <p>
                Built with scalability, security, and modern enterprise workflows in mind.
              </p>
            </section>
          </>
        )}

        {/* Render child components (for pages like numbering patterns, courses, etc.) */}
        {children}
      </main>
    </div>
  );
};

export default Dashboard;