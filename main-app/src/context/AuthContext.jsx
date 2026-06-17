import React, { createContext, useState, useContext, useEffect } from 'react';
import api from '../api/client';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('access_token');
        if (token) {
            fetchUserProfile();
        } else {
            setLoading(false);
        }
    }, []);

    const fetchUserProfile = async () => {
        try {
            // ✅ FIXED: Use correct endpoint /v1/users/me
            const response = await api.get('/v1/users/me');
            setUser(response.data);
        } catch (error) {
            console.error('Failed to fetch user profile:', error);
            // Fallback to localStorage data
            const userName = localStorage.getItem('user_name');
            const userRole = localStorage.getItem('user_role');
            const institutionId = localStorage.getItem('institution_id');
            
            if (userName) {
                setUser({
                    user_name: userName,
                    user_designation: userRole,
                    institution_id: institutionId,
                });
            } else {
                localStorage.clear();
                window.location.href = '/login';
            }
        } finally {
            setLoading(false);
        }
    };

    const login = (authData) => {
        if (authData.access) {
            localStorage.setItem('access_token', authData.access);
        }
        if (authData.refresh) {
            localStorage.setItem('refresh_token', authData.refresh);
        }
        
        if (authData.user) {
            setUser(authData.user);
            localStorage.setItem('user_name', authData.user.user_name || authData.user.username);
            localStorage.setItem('user_role', authData.user.user_designation || 'ADMIN');
            localStorage.setItem('institution_id', authData.user.institution_id || 'INST001');
        }
    };

    const saveSession = (userData, accessToken, refreshToken) => {
        setUser(userData);
        localStorage.setItem('access_token', accessToken);
        localStorage.setItem('refresh_token', refreshToken);
        localStorage.setItem('user_name', userData.user_name || userData.username);
        localStorage.setItem('user_role', userData.user_designation || 'ADMIN');
        localStorage.setItem('institution_id', userData.institution_id || 'INST001');
    };

    const logout = () => {
        localStorage.clear();
        setUser(null);
        window.location.href = '/login';
    };

    const value = {
        user,
        login,
        saveSession,
        logout,
        loading,
        isAuthenticated: !!localStorage.getItem('access_token'),
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};

export default AuthContext;