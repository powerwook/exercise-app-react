# 자세 교정 스트레칭 가이드 시스템

웹캠을 통한 실시간 포즈 감지로 올바른 스트레칭을 도와주는 React + TypeScript 애플리케이션입니다.

## 주요 기능

### 스트레칭 종류
- 목 스트레칭: 목 왼쪽 / 오른쪽
- 어깨 스트레칭: 어깨 왼쪽 / 오른쪽

### 실시간 포즈 감지
- TensorFlow.js + MoveNet THUNDER 모델 사용
- 17개 관절 좌표 실시간 추적
- 스켈레톤 시각화로 자세 확인

### 지능형 피드백
- 룰 기반 자세 분석 엔진
- 실시간 피드백 메시지 제공
- 3가지 상태 구분: 좋음 / 주의 / 오류

### 운동 통계
- 운동 시간 타이머
- 피드백 횟수 카운트
- 좋은 자세 유지 횟수
- 평균 자세 점수

## 시작하기

### 필수 요구사항
- Node.js 16 이상
- 웹캠이 있는 컴퓨터
- 최신 브라우저 (Chrome, Firefox, Safari)

### 설치 및 실행

```bash
# 의존성 설치
npm install

# 개발 서버 실행
npm start
```

브라우저에서 자동으로 `http://localhost:3000` 이 열립니다.

### 프로덕션 빌드

```bash
npm run build
```

빌드된 파일은 `build/` 폴더에 생성됩니다.


## 기술 스택

### Frontend
- React 19 - UI 라이브러리
- TypeScript 4.9 - 타입 안정성
- React Router 7 - 클라이언트 라우팅

### AI/ML
- TensorFlow.js 4.22 - 브라우저에서 실행되는 ML 프레임워크
- MoveNet THUNDER - 구글의 포즈 감지 모델
  - 17개 관절 포인트 감지
  - 높은 정확도 (THUNDER) / 빠른 속도 (LIGHTNING) 옵션

### 스타일링
- CSS3 - 순수 CSS (라이브러리 없음)

## 설정

### 모델 설정 변경

`src/assets/config/model.config.ts` 파일에서 설정을 변경할 수 있습니다:

```typescript
export const MODEL_CONFIG = {
  // 모델 타입 (THUNDER: 정확도 높음, LIGHTNING: 속도 빠름)
  modelType: 'SINGLEPOSE_THUNDER',

  // 포즈 스무딩 (떨림 감소)
  enableSmoothing: true,

  // 웹캠 해상도
  webcam: {
    width: 1280,
    height: 720
  },

  // 로컬 모델 사용 여부 (CDN 장애 대비)
  useLocalModel: false,
};
```

### 로컬 모델 사용

CDN이 작동하지 않을 때를 대비해 모델 파일이 `public/models/`에 저장되어 있습니다.

로컬 모델을 사용하려면:
1. `model.config.ts`에서 `useLocalModel: true`로 변경
2. 개발 서버 재시작

자세한 내용은 `public/models/README.md`를 참조하세요.


## 프라이버시 및 보안

- 모든 처리 로컬: 웹캠 영상이 서버로 전송되지 않음
- 데이터 저장 없음: 디스크에 어떤 데이터도 저장하지 않음
- 브라우저 전용: 모든 AI 추론이 브라우저에서 실행됨

## 주요 컴포넌트 설명

### PoseModelContext
전역 상태로 MoveNet 모델을 관리하여 페이지 전환 시 모델 재로딩을 방지합니다.

### PoseEngine
- 웹캠에서 비디오 스트림 가져오기
- MoveNet 모델로 포즈 감지
- 캔버스에 스켈레톤 그리기
- 키포인트 정규화

### FeedbackEngine
- 운동 타입별 자세 분석
- 관절 각도 및 위치 계산
- 실시간 피드백 메시지 생성

## 사용 팁

1. 밝은 조명: 포즈 감지 정확도를 높이려면 밝은 환경에서 사용하세요
2. 카메라 각도: 상체가 잘 보이도록 카메라를 조정하세요
3. 거리 유지: 카메라로부터 1-2m 거리를 유지하세요
4. 배경: 복잡하지 않은 배경에서 사용하면 더 좋습니다
