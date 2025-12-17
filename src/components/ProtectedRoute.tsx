import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { Loader2 } from 'lucide-react';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { user, userLoading, chatbots, chatbotLoading, isInitialized } = useAppContext();
  const location = useLocation();

  // Show loading while checking authentication
  if (!isInitialized || userLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 text-blue-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Checking authentication...</p>
        </div>
      </div>
    );
  }

  // Redirect to login if not authenticated
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Show loading while checking for agents
  if (chatbotLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 text-blue-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Setting up your workspace...</p>
        </div>
      </div>
    );
  }

  // Redirect to agent setup if no agents exist and not already on setup page
  if (chatbots.length === 0 && location.pathname !== '/select-agent') {
    return <Navigate to="/select-agent" replace />;
  }

  // Redirect from setup page if agents exist
  // if (chatbots.length > 0 && location.pathname === '/select-agent') {
  //   return <Navigate to="/home" replace />;
  // }

  return <>{children}</>;
};