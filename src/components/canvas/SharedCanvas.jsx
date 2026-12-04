import { Suspense, useEffect } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { Preload, View } from '@react-three/drei';
import * as THREE from 'three';

function CanvasVisibilityController({ active }) {
  const { gl, invalidate } = useThree();
  useEffect(() => {
    if (!active) {
      gl.setScissorTest(false);
      gl.clear();
    } else {
      invalidate();
    }
  }, [active, gl, invalidate]);
  return null;
}

export function SharedCanvas({ eventSource, dpr = [1, 1.75], active = true }) {
  return (
    <Canvas
      eventSource={eventSource}
      dpr={dpr}
      frameloop={active ? 'always' : 'never'}
      shadows="soft"
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.08,
      }}
      style={{
        position: 'fixed',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 20,
      }}
    >
      <Suspense fallback={null}>
        <CanvasVisibilityController active={active} />
        <View.Port />
        <Preload all />
      </Suspense>
    </Canvas>
  );
}
