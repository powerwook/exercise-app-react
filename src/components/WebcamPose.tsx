/**
 * 웹캠 포즈 감지 컴포넌트
 * - PoseEngine을 사용하여 웹캠에서 실시간으로 포즈 감지
 */

import React, { useRef, useEffect, useState } from 'react';
import { PoseEngine } from '../assets/engines/PoseEngine';
import { usePoseModel } from '../assets/contexts/PoseModelContext';
import type { WebcamPoseProps, Keypoint, Feedback } from '../assets/types';
import '../assets/styles/WebcamPose.css';

interface WebcamPosePropsExtended extends WebcamPoseProps {
  feedback?: Feedback | null;
}

const WebcamPose: React.FC<WebcamPosePropsExtended> = ({ exerciseType, onPoseDetected, isRunning, feedback }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const poseEngineRef = useRef<PoseEngine | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 전역 모델 가져오기
  const { detector, isLoading: isModelLoading } = usePoseModel();

  // 포즈 엔진 초기화
  useEffect(() => {
    const initializePoseEngine = async () => {
      if (!videoRef.current || !canvasRef.current) return;

      // 모델이 로딩 중이면 대기
      if (isModelLoading) {
        setIsLoading(true);
        return;
      }

      try {
        setIsLoading(true);
        setError(null);

        const engine = new PoseEngine();
        // 전역 모델을 PoseEngine에 전달
        const success = await engine.initialize(videoRef.current, canvasRef.current, detector);

        if (!success) {
          setError('포즈 감지 초기화에 실패했습니다.');
          return;
        }

        poseEngineRef.current = engine;

        // 포즈 감지 시작
        engine.start((keypoints: Keypoint[]) => {
          if (onPoseDetected) {
            onPoseDetected(keypoints);
          }
        });

        setIsLoading(false);
      } catch (err) {
        console.error('포즈 엔진 초기화 에러:', err);
        setError('웹캠 접근에 실패했습니다. 브라우저 설정을 확인해주세요.');
        setIsLoading(false);
      }
    };

    initializePoseEngine();

    // 클린업
    return () => {
      if (poseEngineRef.current) {
        poseEngineRef.current.cleanup();
        poseEngineRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exerciseType, detector, isModelLoading]);

  return (
    <div className="webcam-container">
      <video ref={videoRef} autoPlay playsInline muted className="webcam-video" />
      <canvas ref={canvasRef} className="webcam-canvas" />

      {/* 실시간 피드백 오버레이 */}
      {feedback && feedback.messages && feedback.messages.length > 0 && !isLoading && (
        <div className="feedback-overlay">
          <div className={`feedback-status-badge ${
            feedback.status === 'good' ? 'status-good-badge' :
            feedback.status === 'warning' ? 'status-warning-badge' : 'status-error-badge'
          }`}>
            {feedback.status === 'good' ? '✓ 좋습니다!' :
             feedback.status === 'warning' ? '⚠ 교정이 필요합니다' : '❌ 확인 필요'}
          </div>
          <div className="feedback-messages-overlay">
            {feedback.messages.map((msg, idx) => (
              <div key={idx} className="feedback-message-item">{msg}</div>
            ))}
          </div>
        </div>
      )}

      {/* 로딩 및 에러 오버레이 */}
      {(isLoading || error) && (
        <div className="loading-overlay">
          {isLoading ? (
            <div>
              <div className="spinner"></div>
              <div>포즈 감지 모델 로딩 중...</div>
            </div>
          ) : error ? (
            <div className="error-message">{error}</div>
          ) : null}
        </div>
      )}
    </div>
  );
};

export default WebcamPose;
