import React, { createContext, useContext, useState } from 'react';

// Create context for global auth state
const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  // Check if user is already logged in (token in localStorage)
  const [user, setUser] = useState(() => {
    const token = localStorage.getItem('token');
    const username = localStorage.getItem('username');
    const role = localStorage.getItem('role');
    return token ? { token, username, role } : null;
  });

  // Login: save token and username
  const login = (token, username, role) => {
    localStorage.setItem('token', token);
    localStorage.setItem('username', username);
    localStorage.setItem('role', role);
    setUser({ token, username, role });
  };

  // Logout: clear storage and state
  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    localStorage.removeItem('role');
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
        // Changed: expose role helpers so pages can enforce fine-grained access consistently.
        isAdmin: user?.role === 'ADMIN',
        canAddData: ['ADMIN', 'SALES'].includes(user?.role),
        canEditData: user?.role === 'ADMIN',
        canDeleteData: user?.role === 'ADMIN',
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook for easy access
export const useAuth = () => useContext(AuthContext);
