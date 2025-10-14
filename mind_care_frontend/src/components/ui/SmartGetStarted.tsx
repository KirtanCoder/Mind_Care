import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useEffect, useState } from 'react';

interface SmartGetStartedProps {
  className?: string;
  variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link" | "hero";
}

const SmartGetStarted = ({ className, variant = "default" }: SmartGetStartedProps) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userRole, setUserRole] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const checkAuth = () => {
      const token = localStorage.getItem('token');
      const role = localStorage.getItem('userRole');
      
      if (token && role) {
        setIsAuthenticated(true);
        setUserRole(role);
      } else {
        setIsAuthenticated(false);
        setUserRole(null);
      }
    };

    // Check on mount
    checkAuth();

    // Listen for storage changes (when user logs in/out in another tab)
    window.addEventListener('storage', checkAuth);
    
    // Custom event for same-tab login/logout
    window.addEventListener('auth-change', checkAuth);

    return () => {
      window.removeEventListener('storage', checkAuth);
      window.removeEventListener('auth-change', checkAuth);
    };
  }, []);

  const handleClick = () => {
    if (isAuthenticated && userRole) {
      // Redirect to appropriate dashboard
      const dashboardPath = userRole === 'student' ? '/app/student-dashboard' : 
                           userRole === 'admin' ? '/app/admin-dashboard' : '/app';
      navigate(dashboardPath);
    } else {
      // Redirect to login
      navigate('/login');
    }
  };

  return (
    <Button 
      onClick={handleClick}
      variant={variant} 
      className={className}
    >
      {isAuthenticated ? 'Go to Dashboard' : 'Get Started'}
    </Button>
  );
};

export default SmartGetStarted;