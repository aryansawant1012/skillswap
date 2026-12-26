import React from 'react';
import { Navigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { UserRole } from '../types/auth';
import { Skeleton } from '../components/common/Skeleton';
import { ShieldAlert, ArrowLeft } from 'lucide-react';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  allowedRoles,
}) => {
  const { user, isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 space-y-6">
        <Skeleton height={40} width="60%" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Skeleton height={140} />
          <Skeleton height={140} />
          <Skeleton height={140} />
        </div>
        <Skeleton height={300} />
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center px-4 py-16">
        <div className="max-w-md w-full p-8 rounded-2xl border-[3px] border-black dark:border-slate-700 bg-white dark:bg-slate-900 text-center space-y-4 shadow-[8px_8px_0px_0px_#000] dark:shadow-[8px_8px_0px_0px_#1e293b]">
          <div className="w-14 h-14 rounded-2xl bg-[#FF5722] text-white flex items-center justify-center mx-auto border-2 border-black shadow-[3px_3px_0px_0px_#000]">
            <ShieldAlert className="w-7 h-7 stroke-[2.5]" />
          </div>
          <h2 className="text-2xl font-black uppercase tracking-tight text-black dark:text-white">
            Access Restricted
          </h2>
          <p className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300 leading-relaxed">
            Your current account role (<span className="font-mono font-black uppercase text-black dark:text-amber-400">{user.role}</span>) does not possess authorization to view this section.
          </p>
          <div className="pt-2">
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#FFDE59] text-black border-2 border-black font-black text-xs uppercase tracking-wider shadow-[3px_3px_0px_0px_#000] hover:translate-x-[-1px] hover:translate-y-[-1px] transition-all"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Return to Dashboard</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
