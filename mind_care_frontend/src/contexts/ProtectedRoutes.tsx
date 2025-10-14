import { useEffect, useState, ReactNode } from "react";
import { Navigate } from "react-router-dom";
import axios from "axios";

interface ProtectedRouteProps {
  children: ReactNode;
  roles?: string[]; // optional, restrict to certain roles
}

const ProtectedRoute = ({ children, roles }: ProtectedRouteProps) => {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        // First check localStorage for token
        const token = localStorage.getItem('token');
        const userName = localStorage.getItem('userName');
        const userRole = localStorage.getItem('userRole');

        if (token && userName && userRole) {
          // If we have local storage data, use it
          setUser({ name: userName, role: userRole, token });
        } else {
          // Otherwise, verify with server
          const res = await axios.get("http://localhost:5000/auth/me", { 
            withCredentials: true,
            headers: {
              'Authorization': `Bearer ${token}`
            }
          });
          setUser(res.data.user);
        }
      } catch (error) {
        console.error('Auth check failed:', error);
        // Clear invalid tokens
        localStorage.removeItem('token');
        localStorage.removeItem('userName');
        localStorage.removeItem('userRole');
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    checkAuth();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="space-y-4 text-center">
          <div className="animate-pulse">
            <div className="w-8 h-8 bg-primary/20 rounded-full mx-auto mb-2" />
            <div className="text-muted-foreground">Checking authentication...</div>
          </div>
        </div>
      </div>
    );
  }

  if (!user || (roles && !roles.includes(user.role))) {
    return <Navigate to="/login" replace />;
  }

  // Render whatever children were passed (like Layout or a page)
  return <>{children}</>;
};

export default ProtectedRoute;
