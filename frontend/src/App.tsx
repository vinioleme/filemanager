import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import FilesPage from './pages/FilesPage';
import PrivateRoute from './components/PrivateRoute';
import Header from './components/Header';

const AuthenticatedLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuth();

  const handleUploadClick = () => {
    window.dispatchEvent(new CustomEvent('trigger-file-select'));
  };

  if (!isAuthenticated) {
    return <div className="min-h-screen bg-bg-deep">{children}</div>;
  }

  return (
    <div className="min-h-screen bg-bg-deep flex flex-col">
      <Header onUploadClick={handleUploadClick} />
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  );
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <AuthenticatedLayout>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route
              path="/"
              element={
                <PrivateRoute>
                  <FilesPage />
                </PrivateRoute>
              }
            />
          </Routes>
        </AuthenticatedLayout>
      </AuthProvider>
    </Router>
  );
}

export default App;
