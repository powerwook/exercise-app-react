/**
 * 운동 실행 화면 컴포넌트
 * - 운동 타입에 따른 운동 정보 표시
 * - 피드백 메시지 렌더링
 * 
 */

import React, { useState, useEffect, useRef } from 'react';
import WebcamPose from './WebcamPose';
import { FeedbackEngine } from '../assets/engines/FeedbackEngine';
import type { ExerciseScreenProps, Keypoint, Feedback } from '../assets/types';
import '../assets/styles/ExerciseScreen.css';

const exerciseInfo = {
  neck_left: '목 왼쪽 스트레칭',
  neck_right: '목 오른쪽 스트레칭',
  shoulder_left: '어깨 왼쪽 스트레칭',
  shoulder_right: '어깨 오른쪽 스트레칭'
};

const ExerciseScreen: React.FC<ExerciseScreenProps> = ({ exerciseType }) => {
  const [isExercising, setIsExercising] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  const latestKeypointsRef = useRef<Keypoint[]>([]);
  const feedbackEngineRef = useRef<FeedbackEngine | null>(null);
  const feedbackIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // 피드백 엔진 초기화 및 자동 시작
  useEffect(() => {
    const engine = new FeedbackEngine();
    engine.setExerciseType(exerciseType);
    feedbackEngineRef.current = engine;

    // 페이지 진입 시 자동으로 운동 시작
    const startExercise = () => {
      setIsExercising(true);

      // 피드백 루프 시작 (0.5초마다)
      feedbackIntervalRef.current = setInterval(() => {
        if (latestKeypointsRef.current.length > 0 && feedbackEngineRef.current) {
          const newFeedback = feedbackEngineRef.current.generateFeedback(latestKeypointsRef.current);
          setFeedback(newFeedback);
        }
      }, 500);
    };

    startExercise();

    return () => {
      if (feedbackIntervalRef.current) {
        clearInterval(feedbackIntervalRef.current);
      }
    };
  }, [exerciseType]);

  // 포즈 감지 콜백
  const handlePoseDetected = (keypoints: Keypoint[]) => {
    latestKeypointsRef.current = keypoints;
  };

  return (
    <div className="exercise-screen">
      <div className="screen-header">
        <div className="exercise-info">
          <h2>{exerciseInfo[exerciseType]}</h2>
        </div>
      </div>

      <div className="main-content">
        <WebcamPose
          exerciseType={exerciseType}
          onPoseDetected={handlePoseDetected}
          isRunning={isExercising}
          feedback={feedback}
        />
      </div>
    </div>
  );
};

export default ExerciseScreen;
