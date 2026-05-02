import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { UserRole } from '../types';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRole?: UserRole;
}

export default function ProtectedRoute({ children, allowedRole }: ProtectedRouteProps) {
  const { user, profile, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // If user is logged in but profile is still null (and loading is false), 
  // it might be a new user where the Firestore doc hasn't been created yet 
  // or it failed to fetch.
  if (!profile && location.pathname !== '/onboarding') {
    // If we're not on onboarding and profile is missing, try to go to onboarding
    // but give it a bit of time to resolve in case of race conditions.
    console.warn("User authenticated but profile missing. User ID:", user.uid);
    return (
      <div className="min-h-screen flex items-center justify-center flex-col gap-4">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        <p className="text-slate-500 font-medium">Synchronizing with MedVault...</p>
      </div>
    );
  }

  if (!profile && location.pathname === '/onboarding') {
    // Allow onboarding to render its custom loading state or error
    return <>{children}</>;
  }

  if (allowedRole && profile && profile.role !== allowedRole) {
    const redirectPath = profile.role === 'patient' ? '/patient/dashboard' : '/doctor/dashboard';
    return <Navigate to={redirectPath} replace />;
  }

  if (profile && !profile.onboarded && location.pathname !== '/onboarding') {
    return <Navigate to="/onboarding" replace />;
  }

  return <>{children}</>;
}
