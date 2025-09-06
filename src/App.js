import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Dashboard from './components/Dashboard';
import Devotionals from './components/Devotionals';
import PrayerJournal from './components/PrayerJournal';
import BibleSearch from './components/BibleSearch';
import MeditationTimer from './components/MeditationTimer';
import Profile from './components/Profile';
import Admin from './components/Admin';
import EmailTest from './components/EmailTest';
import AuthForm from './components/Auth/AuthForm';
import Footer from './components/Footer';
import LandingPage from './components/LandingPage';
import UserProfile from './components/user/UserProfile';
import UserFavorites from './components/user/UserFavorites';
import { UserProvider } from './context/UserContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { DevotionsProvider } from './context/DevotionsContext';
import SettingsPage from './pages/SettingsPage';
import AdminDashboard from './pages/AdminDashboard';

// Protected Route Component
const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { currentUser, isAdmin, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }
  
  if (!currentUser) {
    return <Navigate to="/auth" replace />;
  }
  
  if (adminOnly && !isAdmin) {
    return <Navigate to="/" replace />;
  }
  
  return children;
};

// Main App Content Component
const AppContent = () => {
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    // Set document title
    document.title = 'Reverend Victor Chimere - Devotional App';
    
    // Load dark mode preference from localStorage
    const savedDarkMode = localStorage.getItem('darkMode') === 'true';
    setDarkMode(savedDarkMode);
    
    // Apply dark mode class to document
    if (savedDarkMode) {
      document.documentElement.classList.add('dark');
    }
  }, []);

  const toggleDarkMode = () => {
    const newDarkMode = !darkMode;
    setDarkMode(newDarkMode);
    localStorage.setItem('darkMode', newDarkMode.toString());
    
    if (newDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  return (
    <Router>
      <div className={`min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300 flex flex-col`}>
        <Navbar darkMode={darkMode} toggleDarkMode={toggleDarkMode} showNavLinks={false} />
        <main className="flex-grow">
          <Routes>
            <Route path="/" element={
              <>
                <LandingPage />
              </>
            } />
            <Route path="/auth" element={<AuthForm />} />
            
            {/* Protected Routes */}
            <Route path="/app/*" element={
              <ProtectedRoute>
                <Navbar darkMode={darkMode} toggleDarkMode={toggleDarkMode} showNavLinks={true} />
                <main className="pt-16 flex-1">
                  <Routes>
                    <Route path="/" element={<Navigate to="/app/dashboard" replace />} />
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/devotionals" element={<Devotionals />} />
                    <Route path="/devotionals/new" element={
                      <ProtectedRoute adminOnly>
                        <Devotionals />
                      </ProtectedRoute>
                    } />
                    <Route path="/devotionals/:id" element={<Devotionals />} />
                    <Route path="/devotionals/:id/edit" element={
                      <ProtectedRoute adminOnly>
                        <Devotionals />
                      </ProtectedRoute>
                    } />
                    <Route path="/prayer-journal" element={<PrayerJournal />} />
                    <Route path="/bible-search" element={<BibleSearch />} />
                    <Route path="/meditation" element={<MeditationTimer />} />
                    <Route path="/profile" element={<Profile />} />
                    <Route path="/user-profile" element={
                      <ProtectedRoute>
                        <UserProfile />
                      </ProtectedRoute>
                    } />
                    <Route path="/favorites" element={<UserFavorites />} />
                    <Route path="/admin" element={<Admin />} />
                    <Route 
                      path="/admin/dashboard"
                      element={
                        <ProtectedRoute adminOnly>
                          <AdminDashboard />
                        </ProtectedRoute>
                      }
                    />
                    <Route 
                      path="/settings" 
                      element={
                        <ProtectedRoute>
                          <SettingsPage />
                        </ProtectedRoute>
                      } 
                    />
                  </Routes>
                </main>
                <Footer />
              </ProtectedRoute>
            } />
            
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  );
};

function App() {
  return (
    <AuthProvider>
      <DevotionsProvider>
        <UserProvider>
          <AppContent />
        </UserProvider>
      </DevotionsProvider>
    </AuthProvider>
  );
}

export default App;
