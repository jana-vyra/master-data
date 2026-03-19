import React, { createContext, useContext, useState } from 'react';

// ─────────────────────────────────────────────────────────────
// AuthContext provides login state and helpers to every component
// without prop-drilling through layers of parents
// ─────────────────────────────────────────────────────────────

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // Check sessionStorage on initial load — user may have already logged in
  const [token, setToken] = useState(() => sessionStorage.getItem('token'));

  /** Called after a successful login API response */
  const saveToken = (newToken) => {
    sessionStorage.setItem('token', newToken);
    setToken(newToken);
  };

  /** Called on logout — clears token everywhere */
  const clearToken = () => {
    sessionStorage.removeItem('token');
    setToken(null);
  };

  const isAuthenticated = !!token; // true if token exists and is not empty

  return (
    <AuthContext.Provider value={{ token, isAuthenticated, saveToken, clearToken }}>
      {children}
    </AuthContext.Provider>
  );
}

/** Custom hook — any component can call useAuth() to get auth state */
export function useAuth() {
  return useContext(AuthContext);
}