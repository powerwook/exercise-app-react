/**
 * TypeScript Type Definitions
 * 자세 교정 운동 시스템의 모든 타입 정의
 */

// 키포인트 (관절 좌표)
export interface Keypoint {
  name: string;
  x: number;      // 정규화된 X 좌표 (0~1)
  y: number;      // 정규화된 Y 좌표 (0~1)
  score: number;  // 신뢰도 (0~1)
}

// 피드백 객체
export interface Feedback {
  status: 'good' | 'warning' | 'error';
  messages: string[];
  corrections: Record<string, any>;
  angles: Record<string, number>;
  has_warnings: boolean;
}

// 운동 타입
export type ExerciseType = 'neck_left' | 'neck_right' | 'shoulder_left' | 'shoulder_right';

// 운동 통계
export interface ExerciseStats {
  feedbackCount: number;
  goodCount: number;
  warningCount: number;
  totalScore: number;
}

// 스켈레톤 연결 정보
export type SkeletonConnection = [number, number];

// 컴포넌트 Props
export interface WebcamPoseProps {
  exerciseType: ExerciseType;
  onPoseDetected?: (keypoints: Keypoint[]) => void;
  isRunning: boolean;
}

export interface ExerciseScreenProps {
  exerciseType: ExerciseType;
}
