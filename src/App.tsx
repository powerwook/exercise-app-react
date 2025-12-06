/**
 * 메인 App 컴포넌트
 */

import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { PoseModelProvider } from './assets/contexts/PoseModelContext';
import MainPage from './pages/MainPage';
import NeckLeftPage from './pages/NeckLeftPage';
import NeckRightPage from './pages/NeckRightPage';
import ShoulderLeftPage from './pages/ShoulderLeftPage';
import ShoulderRightPage from './pages/ShoulderRightPage';
import './App.css';

const App: React.FC = () => {
  return (
    <PoseModelProvider>
      <Router>
        <Routes>
          <Route path="/" element={<MainPage />} />
          <Route path="/neck-left" element={<NeckLeftPage />} />
          <Route path="/neck-right" element={<NeckRightPage />} />
          <Route path="/shoulder-left" element={<ShoulderLeftPage />} />
          <Route path="/shoulder-right" element={<ShoulderRightPage />} />
        </Routes>
      </Router>
    </PoseModelProvider>
  );
};

export default App;
