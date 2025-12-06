/**
 * 피드백 생성 엔진 (TypeScript)
 * 룰베이스 자세 분석 및 피드백 생성
 * 정규화된 키포인트 좌표(0~1 범위)를 입력받아 자세 분석
 * 운동 타입별 피드백 로직 구현
 * 거리 차이 기반 임계값으로 자세 평가
 */

import type { Keypoint, Feedback, ExerciseType } from '../types';

export class FeedbackEngine {
  private exerciseType: ExerciseType | null = null;

  /**
   * 운동 타입 설정
   */
  setExerciseType(type: ExerciseType): void {
    this.exerciseType = type;
  }

  /**
   * 메인 피드백 생성 함수
   */
  generateFeedback(keypoints: Keypoint[]): Feedback {
    if (!keypoints || keypoints.length === 0) {
      return {
        status: 'error',
        messages: ['포즈를 감지할 수 없습니다. 카메라 앞으로 이동해주세요.'],
        corrections: {},
        angles: {},
        has_warnings: true
      };
    }

    // 운동 타입별로 다른 피드백 함수 호출
    switch (this.exerciseType) {
      case 'neck_left':
        return this.feedbackNeckLeft(keypoints);
      case 'neck_right':
        return this.feedbackNeckRight(keypoints);
      case 'shoulder_left':
        return this.feedbackShoulderLeft(keypoints);
      case 'shoulder_right':
        return this.feedbackShoulderRight(keypoints);
      default:
        return {
          status: 'error',
          messages: ['알 수 없는 운동 타입입니다.'],
          corrections: {},
          angles: {},
          has_warnings: true
        };
    }
  }

  /**
   * 목 왼쪽 스트레칭 피드백
   */
  private feedbackNeckLeft(keypoints: Keypoint[]): Feedback {
    const messages: string[] = [];
    let hasWarnings = false;

    // 필수 키포인트 추출
    const nose = this.findKeypoint(keypoints, 'nose');
    const leftShoulder = this.findKeypoint(keypoints, 'left_shoulder');
    const rightShoulder = this.findKeypoint(keypoints, 'right_shoulder');
    const leftEar = this.findKeypoint(keypoints, 'left_ear');
    const rightEar = this.findKeypoint(keypoints, 'right_ear');

    // 1단계: 필수 키포인트 확인
    if (!nose || !leftShoulder || !rightShoulder) {
      return {
        status: 'warning',
        messages: ['⚠️ 얼굴과 어깨가 잘 보이지 않습니다. 카메라를 조정해주세요.'],
        corrections: {},
        angles: {},
        has_warnings: true
      };
    }

    // 2단계: 어깨 수평도 확인
    const shoulderYDiff = Math.abs(leftShoulder.y - rightShoulder.y);
    if (shoulderYDiff > 0.15) {
      messages.push('⚠️ 어깨를 수평으로 유지하세요');
      hasWarnings = true;
    }

    // 3단계: 머리 왼쪽 기울기 계산
    const shoulderCenterX = (leftShoulder.x + rightShoulder.x) / 2;
    const noseOffset = nose.x - shoulderCenterX;

    // 4단계: 임계값 비교 및 피드백
    if (noseOffset < -0.04) {
      // 충분히 왼쪽으로 기울었음
      const tiltAmount = Math.abs(noseOffset);
      if (tiltAmount > 0.09) {
        messages.push('✓ 좋습니다! 목 스트레칭이 잘 되고 있습니다');
      } else if (tiltAmount > 0.06) {
        messages.push('✓ 조금 더 천천히 당겨보세요');
      } else {
        messages.push('→ 머리를 왼쪽으로 더 기울이세요');
      }
    } else if (noseOffset > 0.04) {
      // 반대 방향으로 기울어짐
      messages.push('⚠️ 반대 방향입니다. 머리를 왼쪽으로 기울이세요');
      hasWarnings = true;
    } else {
      // 거의 기울어지지 않음
      messages.push('→ 머리를 왼쪽 어깨 방향으로 천천히 기울이세요');
    }

    // 5단계: 과도한 기울기 방지
    if (leftEar && rightEar) {
      const earYDiff = leftEar.y - rightEar.y;
      if (earYDiff > 0.25) {
        messages.push('⚠️ 너무 많이 기울였습니다. 천천히 돌아오세요');
        hasWarnings = true;
      }
    }

    return {
      status: hasWarnings ? 'warning' : 'good',
      messages: messages.length > 0 ? messages : ['자세를 유지하세요'],
      corrections: {},
      angles: {
        nose_offset: parseFloat(noseOffset.toFixed(3)),
        shoulder_y_diff: parseFloat(shoulderYDiff.toFixed(3))
      },
      has_warnings: hasWarnings
    };
  }

  /**
   * 목 오른쪽 스트레칭 피드백
   */
  private feedbackNeckRight(keypoints: Keypoint[]): Feedback {
    const messages: string[] = [];
    let hasWarnings = false;

    const nose = this.findKeypoint(keypoints, 'nose');
    const leftShoulder = this.findKeypoint(keypoints, 'left_shoulder');
    const rightShoulder = this.findKeypoint(keypoints, 'right_shoulder');
    const leftEar = this.findKeypoint(keypoints, 'left_ear');
    const rightEar = this.findKeypoint(keypoints, 'right_ear');

    if (!nose || !leftShoulder || !rightShoulder) {
      return {
        status: 'warning',
        messages: ['⚠️ 얼굴과 어깨가 잘 보이지 않습니다. 카메라를 조정해주세요.'],
        corrections: {},
        angles: {},
        has_warnings: true
      };
    }

    const shoulderYDiff = Math.abs(leftShoulder.y - rightShoulder.y);
    if (shoulderYDiff > 0.15) {
      messages.push('⚠️ 어깨를 수평으로 유지하세요');
      hasWarnings = true;
    }

    const shoulderCenterX = (leftShoulder.x + rightShoulder.x) / 2;
    const noseOffset = nose.x - shoulderCenterX;

    // 오른쪽 기울기는 양수
    if (noseOffset > 0.04) {
      // 충분히 오른쪽으로 기울었음
      const tiltAmount = Math.abs(noseOffset);
      if (tiltAmount > 0.09) {
        messages.push('✓ 좋습니다! 목 스트레칭이 잘 되고 있습니다');
      } else if (tiltAmount > 0.06) {
        messages.push('✓ 조금 더 천천히 당겨보세요');
      } else {
        messages.push('→ 머리를 오른쪽으로 더 기울이세요');
      }
    } else if (noseOffset < -0.04) {
      // 반대 방향으로 기울어짐
      messages.push('⚠️ 반대 방향입니다. 머리를 오른쪽으로 기울이세요');
      hasWarnings = true;
    } else {
      messages.push('→ 머리를 오른쪽 어깨 방향으로 천천히 기울이세요');
    }

    // 과도한 기울기 방지
    if (leftEar && rightEar) {
      const earYDiff = rightEar.y - leftEar.y;
      if (earYDiff > 0.25) {
        messages.push('⚠️ 너무 많이 기울였습니다. 천천히 돌아오세요');
        hasWarnings = true;
      }
    }

    return {
      status: hasWarnings ? 'warning' : 'good',
      messages: messages.length > 0 ? messages : ['자세를 유지하세요'],
      corrections: {},
      angles: {
        nose_offset: parseFloat(noseOffset.toFixed(3)),
        shoulder_y_diff: parseFloat(shoulderYDiff.toFixed(3))
      },
      has_warnings: hasWarnings
    };
  }

  /**
   * 어깨 왼쪽 스트레칭 피드백
   */
  private feedbackShoulderLeft(keypoints: Keypoint[]): Feedback {
    const messages: string[] = [];
    let hasWarnings = false;

    const leftShoulder = this.findKeypoint(keypoints, 'left_shoulder');
    const rightShoulder = this.findKeypoint(keypoints, 'right_shoulder');
    const leftWrist = this.findKeypoint(keypoints, 'left_wrist');

    if (!leftShoulder || !rightShoulder) {
      return {
        status: 'warning',
        messages: ['⚠️ 어깨가 잘 보이지 않습니다. 카메라를 조정해주세요.'],
        corrections: {},
        angles: {},
        has_warnings: true
      };
    }

    const shoulderYDiff = Math.abs(leftShoulder.y - rightShoulder.y);
    if (shoulderYDiff > 0.15) {
      messages.push('⚠️ 어깨를 수평으로 유지하세요');
      hasWarnings = true;
    }

    if (leftWrist && rightShoulder) {
      const wristCross = rightShoulder.x - leftWrist.x;

      if (wristCross > 0.05) {
        messages.push('✓ 좋습니다! 팔이 충분히 교차되었습니다');
      } else if (wristCross > 0.02) {
        messages.push('→ 왼팔을 조금 더 가슴 앞으로 당기세요');
      } else {
        messages.push('→ 왼팔을 가슴 앞으로 교차시켜주세요');
      }

      return {
        status: hasWarnings ? 'warning' : 'good',
        messages: messages.length > 0 ? messages : ['자세를 유지하세요'],
        corrections: {},
        angles: {
          wrist_cross: parseFloat(wristCross.toFixed(3)),
          shoulder_y_diff: parseFloat(shoulderYDiff.toFixed(3))
        },
        has_warnings: hasWarnings
      };
    }

    messages.push('→ 왼팔이 보이지 않습니다. 카메라 앞으로 팔을 뻗어주세요');
    return {
      status: 'warning',
      messages: messages,
      corrections: {},
      angles: {},
      has_warnings: true
    };
  }

  /**
   * 어깨 오른쪽 스트레칭 피드백
   */
  private feedbackShoulderRight(keypoints: Keypoint[]): Feedback {
    const messages: string[] = [];
    let hasWarnings = false;

    const leftShoulder = this.findKeypoint(keypoints, 'left_shoulder');
    const rightShoulder = this.findKeypoint(keypoints, 'right_shoulder');
    const rightWrist = this.findKeypoint(keypoints, 'right_wrist');

    if (!leftShoulder || !rightShoulder) {
      return {
        status: 'warning',
        messages: ['⚠️ 어깨가 잘 보이지 않습니다. 카메라를 조정해주세요.'],
        corrections: {},
        angles: {},
        has_warnings: true
      };
    }

    const shoulderYDiff = Math.abs(leftShoulder.y - rightShoulder.y);
    if (shoulderYDiff > 0.15) {
      messages.push('⚠️ 어깨를 수평으로 유지하세요');
      hasWarnings = true;
    }

    if (rightWrist && leftShoulder) {
      const wristCross = rightWrist.x - leftShoulder.x;

      if (wristCross > 0.05) {
        messages.push('✓ 좋습니다! 팔이 충분히 교차되었습니다');
      } else if (wristCross > 0.02) {
        messages.push('→ 오른팔을 조금 더 가슴 앞으로 당기세요');
      } else {
        messages.push('→ 오른팔을 가슴 앞으로 교차시켜주세요');
      }

      return {
        status: hasWarnings ? 'warning' : 'good',
        messages: messages.length > 0 ? messages : ['자세를 유지하세요'],
        corrections: {},
        angles: {
          wrist_cross: parseFloat(wristCross.toFixed(3)),
          shoulder_y_diff: parseFloat(shoulderYDiff.toFixed(3))
        },
        has_warnings: hasWarnings
      };
    }

    messages.push('→ 오른팔이 보이지 않습니다. 카메라 앞으로 팔을 뻗어주세요');
    return {
      status: 'warning',
      messages: messages,
      corrections: {},
      angles: {},
      has_warnings: true
    };
  }

  /**
   * 키포인트 찾기 헬퍼
   */
  private findKeypoint(keypoints: Keypoint[], name: string): Keypoint | undefined {
    return keypoints.find(kp => kp.name === name);
  }
}
