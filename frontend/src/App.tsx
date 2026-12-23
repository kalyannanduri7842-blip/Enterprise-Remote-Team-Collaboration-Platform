import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { LoginPage } from './pages/LoginPage';
import { WorkSyncWorkspace } from './pages/WorkSyncWorkspace';

export const App: React.FC = () => {
  const token = useSelector((s: any) => s.auth.accessToken);
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={token ? <Navigate to="/" replace /> : <LoginPage />} />
        <Route path="/*" element={token ? <WorkSyncWorkspace /> : <Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
