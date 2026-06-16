import React, { useState } from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Home } from './pages/Home';
import { Upload } from './pages/Upload';
import { Editor } from './pages/Editor';
import { Profile } from './pages/Profile';
import { Login } from './pages/Login';
import { History } from './pages/History';
import { AuthProvider } from './contexts/AuthContext';
import { AppRoute } from './types';

const App: React.FC = () => {
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);

  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path={AppRoute.HOME} element={<Home />} />
          <Route path={AppRoute.LOGIN} element={<Login />} />

          <Route
            path={AppRoute.UPLOAD}
            element={<Upload setOriginalImage={setOriginalImage} />}
          />

          <Route
            path={AppRoute.EDITOR}
            element={
              <Editor
                originalImage={originalImage}
                setGeneratedImage={setGeneratedImage}
                generatedImage={generatedImage}
              />
            }
          />

          <Route path={AppRoute.PROFILE} element={<Profile />} />
          <Route path={AppRoute.HISTORY} element={<History />} />

          <Route path="*" element={<Navigate to={AppRoute.HOME} replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
};

export default App;