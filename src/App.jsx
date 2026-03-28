import { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import useStore from './store/useStore';
import Header from './components/Header';
import TabBar from './components/TabBar';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import AddExpensePage from './pages/AddExpensePage';
import ScanPage from './pages/ScanPage';
import HistoryPage from './pages/HistoryPage';
import ObligationsPage from './pages/ObligationsPage';

function ProtectedRoute({ children }) {
  const isAuthenticated = useStore((s) => s.isAuthenticated);
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return children;
}

function AuthRoute({ children }) {
  const isAuthenticated = useStore((s) => s.isAuthenticated);
  if (isAuthenticated) return <Navigate to="/" replace />;
  return children;
}

function AppLayout({ children }) {
  return (
    <div
      className="flex flex-col min-h-[100dvh] mx-auto relative"
      style={{ maxWidth: 430 }}
    >
      <Header />
      <main className="flex-1 overflow-y-auto px-4 pb-[100px]">
        {children}
      </main>
      <TabBar />
    </div>
  );
}

export default function App() {
  const theme = useStore((s) => s.theme);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  return (
    <div style={{ background: 'transparent', minHeight: '100dvh' }}>
      <Routes>
        <Route
          path="/login"
          element={
            <AuthRoute>
              <LoginPage />
            </AuthRoute>
          }
        />
        <Route
          path="/register"
          element={
            <AuthRoute>
              <RegisterPage />
            </AuthRoute>
          }
        />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <AppLayout>
                <DashboardPage />
              </AppLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/add"
          element={
            <ProtectedRoute>
              <AppLayout>
                <AddExpensePage />
              </AppLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/scan"
          element={
            <ProtectedRoute>
              <AppLayout>
                <ScanPage />
              </AppLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/obligations"
          element={
            <ProtectedRoute>
              <AppLayout>
                <ObligationsPage />
              </AppLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/history"
          element={
            <ProtectedRoute>
              <AppLayout>
                <HistoryPage />
              </AppLayout>
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}
