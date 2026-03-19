import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * ProtectedRoute wraps any page that requires a logged-in user.
 *
 * Usage in App.js:
 *   <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
 *
 * How it works:
 *   - If token exists in AuthContext → render the child page normally
 *   - If no token → redirect to /login immediately (no flash of protected content)
 */
function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    // replace={true} means the /login page replaces the history entry,
    // so pressing the browser back button doesn't loop back to /dashboard
    return <Navigate to="/login" replace />;
  }

  return children;
}

export default ProtectedRoute;