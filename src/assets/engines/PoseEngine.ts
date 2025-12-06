/**
 * 포즈 감지 엔진 (TypeScript)
 * MoveNet을 사용하여 실시간으로 사용자의 포즈를 감지합니다.
 * - 상체 주요 랜드마크만 감지 및 시각화
 * - 미러 모드 (좌우 반전) 지원
 * - 감지된 키포인트를 정규화된 좌표로 반환
 */

import * as poseDetection from '@tensorflow-models/pose-detection';
import '@tensorflow/tfjs-backend-webgl';
import * as tf from '@tensorflow/tfjs-core';
import { MODEL_CONFIG } from '../config/model.config';
import type { Keypoint, SkeletonConnection } from '../types';

export class PoseEngine {
  private detector: poseDetection.PoseDetector | null = null;
  private video: HTMLVideoElement | null = null;
  private canvas: HTMLCanvasElement | null = null;
  private ctx: CanvasRenderingContext2D | null = null;
  private isRunning: boolean = false;
  private detectionInterval: NodeJS.Timeout | null = null;
  private onPoseDetected: ((keypoints: Keypoint[]) => void) | null = null;

  // 상체 주요 랜드마크 (인덱스)
  private readonly upperBodyIndices = [0, 5, 6, 7, 8, 9, 10]; // nose, shoulders, elbows, wrists

  // 스켈레톤 연결 정보 (상체만)
  private readonly connections: SkeletonConnection[] = [
    [0, 5], [0, 6],        // nose → shoulders
    [5, 6],                // shoulder line
    [5, 7], [7, 9],        // left arm
    [6, 8], [8, 10]        // right arm
  ];

  // 키포인트 이름
  private readonly keypointNames: string[] = [
    'nose', 'left_eye', 'right_eye', 'left_ear', 'right_ear',
    'left_shoulder', 'right_shoulder', 'left_elbow', 'right_elbow',
    'left_wrist', 'right_wrist', 'left_hip', 'right_hip',
    'left_knee', 'right_knee', 'left_ankle', 'right_ankle'
  ];

  /**
   * 포즈 감지 모델 초기화
   */
  async initialize(
    videoElement: HTMLVideoElement,
    canvasElement: HTMLCanvasElement,
    preloadedDetector?: poseDetection.PoseDetector | null
  ): Promise<boolean> {
    try {
      this.video = videoElement;
      this.canvas = canvasElement;
      this.ctx = this.canvas.getContext('2d');

      if (!this.ctx) {
        throw new Error('Canvas context를 가져올 수 없습니다.');
      }

      // 웹캠 시작 (config에서 설정 가져오기)
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: MODEL_CONFIG.webcam.width },
          height: { ideal: MODEL_CONFIG.webcam.height },
          facingMode: 'user'
        },
        audio: false
      });

      this.video.srcObject = stream;

      // 비디오 메타데이터 로드 대기
      await new Promise<void>((resolve) => {
        this.video!.onloadedmetadata = () => {
          resolve();
        };
      });

      // Canvas 크기 설정
      this.canvas.width = this.video.videoWidth;
      this.canvas.height = this.video.videoHeight;

      // 모델 설정 (전역에서 로드된 모델 사용 또는 새로 로드)
      if (preloadedDetector) {
        console.log('[PoseEngine] 전역 모델 사용');
        this.detector = preloadedDetector;
      } else {
        console.log('[PoseEngine] 새 모델 로딩 중...');

        // TensorFlow.js 백엔드 초기화
        await tf.ready();
        await tf.setBackend('webgl');

        const modelConfig: poseDetection.MoveNetModelConfig = {
          modelType: poseDetection.movenet.modelType[MODEL_CONFIG.modelType],
          enableSmoothing: MODEL_CONFIG.enableSmoothing,
          modelUrl: MODEL_CONFIG.useLocalModel
            ? MODEL_CONFIG.localModelPath[MODEL_CONFIG.modelType]
            : undefined // 기본 CDN 사용 (자동 캐싱)
        };

        this.detector = await poseDetection.createDetector(
          poseDetection.SupportedModels.MoveNet,
          modelConfig
        );
        console.log('[PoseEngine] 모델 로딩 완료!');
      }

      return true;
    } catch (error) {
      console.error('포즈 감지 초기화 실패:', error);
      return false;
    }
  }

  /**
   * 포즈 감지 시작
   */
  start(callback: (keypoints: Keypoint[]) => void): void {
    if (!this.detector) {
      console.error('모델이 초기화되지 않았습니다.');
      return;
    }

    this.isRunning = true;
    this.onPoseDetected = callback;

    // 100ms마다 포즈 감지 및 시각화
    this.detectionInterval = setInterval(async () => {
      if (!this.isRunning || !this.video) return;

      try {
        // 포즈 감지
        const poses = await this.detector!.estimatePoses(this.video);

        if (poses && poses.length > 0) {
          const pose = poses[0];

          // 캔버스에 스켈레톤 그리기
          this.drawSkeleton(pose.keypoints);

          // 정규화된 키포인트 생성
          const normalizedKeypoints = this.normalizeKeypoints(pose.keypoints);

          // 콜백 함수 호출
          if (this.onPoseDetected) {
            this.onPoseDetected(normalizedKeypoints);
          }
        }
      } catch (error) {
        console.error('포즈 감지 에러:', error);
      }
    }, 100);
  }

  /**
   * 포즈 감지 중지
   */
  stop(): void {
    this.isRunning = false;
    if (this.detectionInterval) {
      clearInterval(this.detectionInterval);
      this.detectionInterval = null;
    }

    // 캔버스 클리어
    if (this.ctx && this.canvas) {
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }
  }

  /**
   * 키포인트 정규화 (0~1 범위로)
   */
  private normalizeKeypoints(keypoints: poseDetection.Keypoint[]): Keypoint[] {
    if (!this.video) return [];

    const width = this.video.videoWidth;
    const height = this.video.videoHeight;

    return keypoints
      .filter(kp => kp.score !== undefined && kp.score > 0.3) // 신뢰도 필터링
      .map((kp, index) => ({
        name: this.keypointNames[index],
        x: parseFloat((1 - kp.x / width).toFixed(4)),  // 좌우 반전 (미러 모드)
        y: parseFloat((kp.y / height).toFixed(4)),
        score: parseFloat((kp.score ?? 0).toFixed(3))
      }));
  }

  /**
   * 스켈레톤 그리기
   */
  private drawSkeleton(keypoints: poseDetection.Keypoint[]): void {
    if (!this.ctx || !this.canvas) return;

    const width = this.canvas.width;
    const height = this.canvas.height;

    // 캔버스 클리어
    this.ctx.clearRect(0, 0, width, height);

    // 연결선 그리기 (진한 초록색)
    this.ctx.strokeStyle = 'rgba(50, 205, 50, 0.9)'; // 진한 초록색
    this.ctx.lineWidth = 2;

    this.connections.forEach(([i, j]) => {
      const kp1 = keypoints[i];
      const kp2 = keypoints[j];

      if (kp1.score && kp2.score && kp1.score > 0.3 && kp2.score > 0.3) {
        this.ctx!.beginPath();
        // CSS에서 scaleX(-1) 처리하므로 직접 그림
        this.ctx!.moveTo(kp1.x, kp1.y);
        this.ctx!.lineTo(kp2.x, kp2.y);
        this.ctx!.stroke();
      }
    });

    // 관절 포인트 그리기 (상체만, 진한 파란색)
    this.upperBodyIndices.forEach((index) => {
      const kp = keypoints[index];
      if (kp && kp.score && kp.score > 0.3) {
        this.ctx!.beginPath();
        this.ctx!.arc(kp.x, kp.y, 5, 0, 2 * Math.PI);
        this.ctx!.fillStyle = 'rgba(100, 149, 237, 0.95)'; // 진한 파란색
        this.ctx!.fill();
        this.ctx!.strokeStyle = 'rgba(255, 255, 255, 0.9)';
        this.ctx!.lineWidth = 1.5;
        this.ctx!.stroke();
      }
    });
  }

  /**
   * 웹캠 중지 및 리소스 정리
   */
  cleanup(): void {
    this.stop();

    if (this.video && this.video.srcObject) {
      const tracks = (this.video.srcObject as MediaStream).getTracks();
      tracks.forEach(track => track.stop());
      this.video.srcObject = null;
    }
  }
}
