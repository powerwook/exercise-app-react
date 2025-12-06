/**
 * 목 오른쪽 스트레칭 페이지
 */

import React from 'react';
import Sidebar from '../components/Sidebar';
import ExerciseScreen from '../components/ExerciseScreen';

const NeckRightPage: React.FC = () => {
  return (
    <div style={{ display: 'flex' }}>
      <Sidebar />
      <div style={{ marginLeft: '220px', flex: 1 }}>
        <ExerciseScreen exerciseType="neck_right" />
      </div>
    </div>
  );
};

export default NeckRightPage;
