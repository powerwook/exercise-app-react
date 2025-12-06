/**
 * 포즈 감지 모델 설정
 * 이 파일에서 모델 타입을 변경할 수 있습니다.
 */

export const MODEL_CONFIG = {
  /**
   * 모델 타입 선택
   * - SINGLEPOSE_LIGHTNING: 빠른 로딩, 빠른 추론 (정확도 약간 낮음)
   * - SINGLEPOSE_THUNDER: 느린 로딩, 높은 정확도 (권장)
   */
  modelType: 'SINGLEPOSE_THUNDER' as 'SINGLEPOSE_LIGHTNING' | 'SINGLEPOSE_THUNDER',

  /**
   * 스무딩 활성화 여부
   * true: 포즈 감지 결과를 부드럽게 처리 (떨림 감소)
   */
  enableSmoothing: true,

  /**
   * 웹캠 해상도 설정
   */
  webcam: {
    width: 1280,
    height: 720
  },

  /**
   * 로컬 모델 사용 설정
   * - useLocalModel: true로 설정하면 public/models 폴더의 로컬 모델 사용
   * - false면 CDN에서 자동으로 다운로드 (기본값)
   */
  useLocalModel: false,

  /**
   * 로컬 모델 경로 (useLocalModel이 true일 때만 사용)
   */
  localModelPath: {
    SINGLEPOSE_LIGHTNING: '/models/movenet/singlepose_lightning/model.json',
    SINGLEPOSE_THUNDER: '/models/movenet/singlepose_thunder/model.json'
  }
} as const;
