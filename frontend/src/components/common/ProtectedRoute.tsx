import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { UserRole } from '../../types';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from './Button';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  allowedRoles,
}) => {
  const { isAuthenticated, role, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-[#53564E] border-t-transparent animate-spin" />
      </div>
    );
  }

  // 1. Not authenticated -> redirect to login with message & return path
  if (!isAuthenticated) {
    const returnUrl = encodeURIComponent(location.pathname + location.search);
    return (
      <Navigate
        to={`/login?redirect=${returnUrl}&message=${encodeURIComponent('Please log in or create an account to continue.')}`}
        replace
      />
    );
  }

  // 2. Role check -> if user role not allowed, show Unauthorized page
  if (allowedRoles && role && !allowedRoles.includes(role)) {
    return (
      <div className="max-w-md mx-auto my-16 p-8 bg-white rounded-3xl border border-[#E2E5DC] text-center space-y-4 shadow-sm">
        <div className="w-16 h-16 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center mx-auto">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-[#242721]">Access Restricted</h2>
        <p className="text-xs text-[#64685E] leading-relaxed">
          Your current account type (<strong className="capitalize">{role}</strong>) does not have permission to view this section.
        </p>
        <div className="pt-2 flex flex-col gap-2">
          <Link to="/">
            <Button variant="primary" className="w-full">
              Return Home
            </Button>
          </Link>
          <Link to={role === 'repairer' ? '/repairer/dashboard' : role === 'admin' ? '/admin/dashboard' : '/customer/dashboard'}>
            <Button variant="outline" className="w-full">
              Go to My Dashboard
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
