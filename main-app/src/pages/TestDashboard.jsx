import React, { useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

const TestDashboard = () => {
  const { user, logout } = useAuth();
  
  useEffect(() => {
    console.log('TestDashboard mounted');
    console.log('User from context:', user);
    console.log('localStorage access_token:', localStorage.getItem('access_token'));
    console.log('localStorage user_name:', localStorage.getItem('user_name'));
  }, [user]);
  
  return (
    <div style={{ 
      padding: '40px', 
      fontFamily: 'Arial, sans-serif',
      maxWidth: '600px',
      margin: '0 auto',
      textAlign: 'center'
    }}>
      <div style={{ 
        background: '#4CAF50', 
        color: 'white', 
        padding: '20px',
        borderRadius: '10px',
        marginBottom: '20px'
      }}>
        <h1>✅ Login Successful!</h1>
        <p>You are now logged in to DigyTMSPro</p>
      </div>
      
      <div style={{ 
        background: '#f5f5f5', 
        padding: '20px', 
        borderRadius: '10px',
        textAlign: 'left'
      }}>
        <h3>User Information:</h3>
        <p><strong>Username:</strong> {user?.user_name || localStorage.getItem('user_name')}</p>
        <p><strong>Role:</strong> {user?.user_designation || localStorage.getItem('user_role')}</p>
        <p><strong>Institution ID:</strong> {user?.institution_id || localStorage.getItem('institution_id')}</p>
        <p><strong>Access Token:</strong> {localStorage.getItem('access_token')?.substring(0, 50)}...</p>
      </div>
      
      <button 
        onClick={logout}
        style={{ 
          marginTop: '30px',
          padding: '12px 30px', 
          background: '#dc3545', 
          color: 'white', 
          border: 'none', 
          borderRadius: '5px',
          cursor: 'pointer',
          fontSize: '16px'
        }}
      >
        Logout
      </button>
    </div>
  );
};

export default TestDashboard;