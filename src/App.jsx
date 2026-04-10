import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/layout/Layout';
import Dashboard from './pages/Dashboard';
import DailyCheckin from './pages/DailyCheckin';
import Journal from './pages/Journal';
import Reports from './pages/Reports';
import GratitudeArchive from './pages/GratitudeArchive';
import HealthAssistant from './pages/HealthAssistant';
import Login from './pages/Login';
import Landing from './pages/Landing';

// Protected Route Wrapper
function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900">
        <div className="w-8 h-8 border-3 border-primary-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" state={{ from: location }} replace />;
  }

  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <AppProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/auth" element={<Login />} />
            
            <Route path="/app" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
              <Route index        element={<Dashboard />}       />
              <Route path="checkin"  element={<DailyCheckin />}    />
              <Route path="journal"  element={<Journal />}         />
              <Route path="reports"  element={<Reports />}         />
              <Route path="gratitude"element={<GratitudeArchive />}/>
              <Route path="assistant" element={<HealthAssistant />} />
            </Route>
            
            {/* Catch-all redirect */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AppProvider>
    </AuthProvider>
  );
}
