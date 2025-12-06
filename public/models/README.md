# 로컬 모델 다운로드 가이드

## MoveNet 모델을 로컬에 저장하는 방법

CDN이 작동하지 않을 때를 대비하여 모델 파일을 로컬에 저장할 수 있습니다.

### 1. 모델 다운로드

다음 스크립트를 사용하여 모델을 다운로드하세요:

#### SINGLEPOSE_THUNDER (권장)
```bash
# Thunder 모델 디렉토리 생성
mkdir -p public/models/movenet/singlepose_thunder

# 모델 파일 다운로드
cd public/models/movenet/singlepose_thunder
wget https://tfhub.dev/google/tfjs-model/movenet/singlepose/thunder/4/model.json
wget https://tfhub.dev/google/tfjs-model/movenet/singlepose/thunder/4/group1-shard1of2.bin
wget https://tfhub.dev/google/tfjs-model/movenet/singlepose/thunder/4/group1-shard2of2.bin
```

#### SINGLEPOSE_LIGHTNING (빠른 모델)
```bash
# Lightning 모델 디렉토리 생성
mkdir -p public/models/movenet/singlepose_lightning

# 모델 파일 다운로드
cd public/models/movenet/singlepose_lightning
wget https://tfhub.dev/google/tfjs-model/movenet/singlepose/lightning/4/model.json
wget https://tfhub.dev/google/tfjs-model/movenet/singlepose/lightning/4/group1-shard1of1.bin
```

### 2. 로컬 모델 사용 설정

`src/assets/config/model.config.ts` 파일에서 다음 설정을 변경하세요:

```typescript
export const MODEL_CONFIG = {
  // ... 다른 설정들 ...

  useLocalModel: true,  // false → true로 변경

  // ... 나머지 설정들 ...
};
```

### 3. 확인

- 브라우저 개발자 도구 콘솔에서 다음 메시지를 확인하세요:
  ```
  [PoseModelContext] 모델 설정: { type: 'SINGLEPOSE_THUNDER', useLocal: true, url: '/models/movenet/...' }
  ```

### 디렉토리 구조

```
public/
└── models/
    └── movenet/
        ├── singlepose_thunder/
        │   ├── model.json
        │   ├── group1-shard1of2.bin
        │   └── group1-shard2of2.bin
        └── singlepose_lightning/
            ├── model.json
            └── group1-shard1of1.bin
```

### 주의사항

1. **파일 크기**: Thunder 모델은 약 12MB, Lightning 모델은 약 3MB입니다.
2. **CDN 대비 장점**:
   - 오프라인에서도 작동
   - CDN 장애 시 백업
   - 더 빠른 로딩 가능 (로컬 네트워크)
3. **CDN 대비 단점**:
   - 저장소 공간 사용
   - 수동 업데이트 필요
