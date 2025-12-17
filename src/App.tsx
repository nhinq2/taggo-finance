import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { Loader2, Settings } from 'lucide-react';
import TaskManager from './components/TaskManager';
import { LoginPage } from './components/LoginPage';
import { ProtectedRoute } from './components/ProtectedRoute';

// import { useDatabase } from './hooks/useDatabase';
import { useAppContext } from './context/AppContext';
// import TaskReports from './components/TaskReports';
import { GanttChart } from './components/GanttChart';
import SelectAgent from './components/SelectAgent';

// Component to handle SSO authentication
function SSOHandler({ children }: { children: React.ReactNode }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const { resetUser } = useAppContext();
  const navigate = useNavigate();
  const [isProcessingSSO, setIsProcessingSSO] = useState(false);

  useEffect(() => {
    const handleSSOToken = async () => {
      const authToken = searchParams.get('auth');

      if (authToken && !isProcessingSSO) {
        setIsProcessingSSO(true);

        try {
          // Authenticate user with the token
          await resetUser(authToken);

          // Remove the auth token from URL
          searchParams.delete('auth');
          setSearchParams(searchParams, { replace: true });

          // Navigate to the main page
          navigate('/home', { replace: true });
        } catch (error) {
          console.error('SSO authentication failed:', error);
          // Remove the invalid token from URL
          searchParams.delete('auth');
          setSearchParams(searchParams, { replace: true });
          // Redirect to login page
          navigate('/login', { replace: true });
        } finally {
          setIsProcessingSSO(false);
        }
      }
    };

    handleSSOToken();
  }, [searchParams, resetUser, navigate, setSearchParams, isProcessingSSO]);

  if (isProcessingSSO) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 text-blue-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Authenticating...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

// Layout component with sidebar
function MainLayout() {
  return (
    <div className="flex bg-gray-50 min-h-screen">
      {/* <Sidebar /> */}
      <div className="flex-1">
        <main>
          <Routes>
            <Route path="/" element={<Navigate to="/home" replace />} />
            <Route path="/home" element={<TaskManager />} />
            <Route path="/gantt" element={<GanttChart />} />
            <Route path="/select-agent" element={<SelectAgent />} />
            {/* <Route path="/reports" element={<TaskReports />} /> */}
          </Routes>
        </main>
      </div>

    </div>
  );
}

// App content with authentication handling
function AppContent() {
  const { user, userLoading, isInitialized } = useAppContext();

  // Show loading screen while initializing
  if (!isInitialized || userLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 text-blue-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <SSOHandler>
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={!user ? <LoginPage /> : <Navigate to="/home" replace />} />

        {/* Protected Routes */}
        <Route path="/*" element={
          <ProtectedRoute>
            <MainLayout />
          </ProtectedRoute>
        } />
      </Routes>
    </SSOHandler>
  );
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;
