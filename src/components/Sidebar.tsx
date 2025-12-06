/**
 * 사이드바 네비게이션 컴포넌트
 */

import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import '../assets/styles/Sidebar.css';

const Sidebar: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    { path: '/', label: '홈' },
    { path: '/neck-left', label: '목 왼쪽' },
    { path: '/neck-right', label: '목 오른쪽' },
    { path: '/shoulder-left', label: '어깨 왼쪽' },
    { path: '/shoulder-right', label: '어깨 오른쪽' },
  ];

  return (
    <div className="sidebar">
      <nav className="sidebar-nav">
        {menuItems.map((item) => (
          <button
            key={item.path}
            className={`sidebar-button ${location.pathname === item.path ? 'active' : ''}`}
            onClick={() => navigate(item.path)}
          >
            {item.label}
          </button>
        ))}
      </nav>
    </div>
  );
};

export default Sidebar;
