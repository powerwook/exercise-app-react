/**
 * 포즈 모델 전역 관리 Context
 * 메인 페이지에서 모델을 미리 로드하고 모든 페이지에서 재사용
 */

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import * as poseDetection from '@tensorflow-models/pose-detection';
import '@tensorflow/tfjs-backend-webgl';
import * as tf from '@tensorflow/tfjs-core';
import { MODEL_CONFIG } from '../config/model.config';

interface PoseModelContextType {
  detector: poseDetection.PoseDetector | null;
  isLoading: boolean;
  error: string | null;
}

const PoseModelContext = createContext<PoseModelContextType | undefined>(undefined);

export const PoseModelProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [detector, setDetector] = useState<poseDetection.PoseDetector | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadModel = async () => {
      try {
        console.log('[PoseModelContext] 모델 로딩 시작...');

        // TensorFlow.js 백엔드 초기화
        await tf.ready();
        await tf.setBackend('webgl');
        console.log('[PoseModelContext] 백엔드 초기화 완료:', tf.getBackend());

        // MoveNet 모델 로드 (config에서 설정 가져오기)
        const modelConfig: poseDetection.MoveNetModelConfig = {
          modelType: poseDetection.movenet.modelType[MODEL_CONFIG.modelType],
          enableSmoothing: MODEL_CONFIG.enableSmoothing,
          modelUrl: MODEL_CONFIG.useLocalModel
            ? MODEL_CONFIG.localModelPath[MODEL_CONFIG.modelType]
            : undefined // 기본 CDN 사용 (자동 캐싱)
        };

        console.log('[PoseModelContext] 모델 설정:', {
          type: MODEL_CONFIG.modelType,
          useLocal: MODEL_CONFIG.useLocalModel,
          url: modelConfig.modelUrl || 'CDN'
        });

        const loadedDetector = await poseDetection.createDetector(
          poseDetection.SupportedModels.MoveNet,
          modelConfig
        );

        setDetector(loadedDetector);
        setIsLoading(false);
        console.log('[PoseModelContext] 모델 로딩 완료!');
      } catch (err) {
        console.error('[PoseModelContext] 모델 로딩 실패:', err);
        setError(err instanceof Error ? err.message : 'Unknown error');
        setIsLoading(false);
      }
    };

    loadModel();
  }, []);

  return (
    <PoseModelContext.Provider value={{ detector, isLoading, error }}>
      {children}
    </PoseModelContext.Provider>
  );
};

export const usePoseModel = (): PoseModelContextType => {
  const context = useContext(PoseModelContext);
  if (context === undefined) {
    throw new Error('usePoseModel must be used within a PoseModelProvider');
  }
  return context;
};
