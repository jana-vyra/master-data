import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import Dashboard from './pages/Dashboard';

/**
 * App.js wires everything together:
 *
 *   AuthProvider  — wraps the entire app so every component can call useAuth()
 *   BrowserRouter — enables React Router (URL-based navigation)
 *   Routes        — decides which page to render based on the URL
 *
 * Route breakdown:
 *   /             → redirect to /login (root URL has no content)
 *   /login        → LoginPage (public — no token needed)
 *   /dashboard    → Dashboard wrapped in ProtectedRoute (token required)
 *   *             → redirect anything unknown back to /login
 */
function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Root → go to login */}
          <Route path="/" element={<Navigate to="/login" replace />} />

          {/* Public: login page */}
          <Route path="/login" element={<LoginPage />} />

          {/* Protected: dashboard — ProtectedRoute checks for token */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />

          {/* Catch-all → redirect to login */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;