import React, { useEffect, useRef } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import CandidateLanding from './pages/CandidateLanding';
import InterviewPage from './pages/InterviewPage';
import CandidateProfile from './pages/CandidateProfile';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import InterviewEndPage from './pages/InterviewEndPage';

 
const useIdleTimer = (timeout = 30 * 60 * 1000) => {  
  const navigate = useNavigate();
  const timerRef = useRef(null);

  const logout = () => {
    localStorage.removeItem('token');
    navigate('/login', { replace: true });
  };

  const resetTimer = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(logout, timeout);
  };

  useEffect(() => {
    const events = ['mousemove', 'mousedown', 'keypress', 'scroll', 'touchstart'];

     
    events.forEach(event => window.addEventListener(event, resetTimer));
    resetTimer();

    return () => {
      events.forEach(event => window.removeEventListener(event, resetTimer));
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);
};

const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('token');
   
  useIdleTimer(15 * 60 * 1000);  

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

const App = () => {
  return (
    <BrowserRouter>
      <Routes>
        { }
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />

        { }
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/candidates/:id"
          element={
            <ProtectedRoute>
              <CandidateProfile />
            </ProtectedRoute>
          }
        />

        { }
        <Route path="/interview" element={<CandidateLanding />} />
        <Route path="/interview/:candidateId" element={<InterviewPage />} />
        <Route path="/interview-complete" element={<InterviewEndPage />} />

        { }
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;