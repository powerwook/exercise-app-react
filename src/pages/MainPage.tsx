/**
 * 메인 페이지 - 홈
 */

import React from 'react';
import Sidebar from '../components/Sidebar';
import { usePoseModel } from '../assets/contexts/PoseModelContext';
import '../assets/styles/MainPage.css';

const MainPage: React.FC = () => {
  const { isLoading, error } = usePoseModel();

  return (
    <div className="main-page-wrapper">
      <Sidebar />
      <div className="main-page">
        <div className="main-container">
          <header className="main-header">
            <h1>AI 기반 스트레칭 자세 교정 시스템</h1>
            <p className="subtitle">실시간 포즈 감지로 올바른 스트레칭을 도와드립니다</p>
            <p className="model-status">
              {isLoading
                ? '⏳ 포즈 감지 모델 로딩 중... 잠시만 기다려주세요'
                : error
                ? '❌ 모델 로딩 실패: ' + error
                : '✓ 포즈 감지 모델 준비 완료'}
            </p>
          </header>

          <div className="info-section">
            <div className="info-card">
              <h2>시작하기 전에</h2>
              <ul>
                <li>웹캠이 정상적으로 작동하는지 확인하세요</li>
                <li>상체 전체가 화면에 보이도록 카메라 위치를 조정하세요</li>
                <li>충분한 조명이 있는 곳에서 운동하세요</li>
                <li>편안한 복장으로 준비하세요</li>
              </ul>
            </div>

            <div className="info-card">
              <h2>운동 방법</h2>
              <ol>
                <li>왼쪽 사이드바에서 원하는 스트레칭 운동을 선택하세요</li>
                <li>웹캠 권한을 허용하고 화면에 상체가 보이도록 위치하세요</li>
                <li>화면의 실시간 피드백을 보며 올바른 자세를 유지하세요</li>
              </ol>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MainPage;
