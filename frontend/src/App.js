import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';

import Login        from './pages/Login';
import Register     from './pages/Register';
import Dashboard    from './pages/Dashboard';
import HealthData   from './pages/HealthData';
import MyPlan       from './pages/MyPlan';
import FoodScanner  from './pages/FoodScanner';
import RecipeGen    from './pages/RecipeGen';
import Progress     from './pages/Progress';
import Tracker      from './pages/Tracker';
import ChatBot      from './pages/ChatBot';
import Profile      from './pages/Profile';
import Navbar       from './components/Navbar';

const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="spinner" style={{ marginTop: '200px' }} />;
  return user ? children : <Navigate to="/login" />;
};

const Layout = ({ children }) => {
  const { user } = useAuth();
  return (
    <>
      {user && <Navbar />}
      <div style={{ paddingTop: user ? '64px' : '0' }}>
        {children}
      </div>
    </>
  );
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
        <Layout>
          <Routes>
            <Route path="/login"    element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/"         element={<PrivateRoute><Dashboard /></PrivateRoute>} />
            <Route path="/health"   element={<PrivateRoute><HealthData /></PrivateRoute>} />
            <Route path="/plan"     element={<PrivateRoute><MyPlan /></PrivateRoute>} />
            <Route path="/scanner"  element={<PrivateRoute><FoodScanner /></PrivateRoute>} />
            <Route path="/recipe"   element={<PrivateRoute><RecipeGen /></PrivateRoute>} />
            <Route path="/progress" element={<PrivateRoute><Progress /></PrivateRoute>} />
            <Route path="/tracker"  element={<PrivateRoute><Tracker /></PrivateRoute>} />
            <Route path="/chat"     element={<PrivateRoute><ChatBot /></PrivateRoute>} />
            <Route path="/profile"  element={<PrivateRoute><Profile /></PrivateRoute>} />
          </Routes>
        </Layout>
      </Router>
    </AuthProvider>
  );
}

export default App;
