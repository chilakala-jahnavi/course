import React from 'react';

const SimpleTest = () => {
  return (
    <div style={{ padding: '50px', textAlign: 'center' }}>
      <h1 style={{ color: 'green' }}>✅ SUCCESS!</h1>
      <p>You have successfully logged in!</p>
      <p>Access Token: {localStorage.getItem('access_token')?.substring(0, 50)}...</p>
      <button 
        onClick={() => {
          localStorage.clear();
          window.location.href = '/login';
        }}
        style={{ padding: '10px 20px', marginTop: '20px' }}
      >
        Logout
      </button>
    </div>
  );
};

export default SimpleTest;