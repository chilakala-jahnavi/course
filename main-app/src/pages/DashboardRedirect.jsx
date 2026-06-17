import React, { useEffect } from 'react';

const DashboardRedirect = () => {
  useEffect(() => {
    console.log('Dashboard loaded!');
    console.log('Access Token:', localStorage.getItem('access_token'));
    console.log('User Name:', localStorage.getItem('user_name'));
    console.log('User Role:', localStorage.getItem('user_role'));
  }, []);

  return (
    <div style={{ 
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    }}>
      <div style={{ 
        background: 'white', 
        padding: '40px',
        borderRadius: '10px',
        textAlign: 'center',
        boxShadow: '0 10px 40px rgba(0,0,0,0.2)'
      }}>
        <div style={{ fontSize: '50px', marginBottom: '20px' }}>🎉</div>
        <h1 style={{ color: '#333', marginBottom: '10px' }}>Login Successful!</h1>
        <p style={{ color: '#666', marginBottom: '20px' }}>You have successfully logged in to DigyTMSPro.</p>
        
        <div style={{ 
          background: '#f5f5f5', 
          padding: '15px', 
          borderRadius: '5px',
          textAlign: 'left',
          marginBottom: '20px'
        }}>
          <p><strong>Username:</strong> {localStorage.getItem('user_name')}</p>
          <p><strong>Role:</strong> {localStorage.getItem('user_role')}</p>
          <p><strong>Institution ID:</strong> {localStorage.getItem('institution_id')}</p>
        </div>
        
        <button 
          onClick={() => window.location.href = '/login'}
          style={{ 
            padding: '10px 20px', 
            background: '#dc3545', 
            color: 'white', 
            border: 'none', 
            borderRadius: '5px',
            cursor: 'pointer'
          }}
        >
          Logout
        </button>
      </div>
    </div>
  );
};

export default DashboardRedirect;