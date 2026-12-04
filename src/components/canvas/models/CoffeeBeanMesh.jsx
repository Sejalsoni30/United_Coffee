import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { getCoffeeBeanGeometry } from './materialsAndTextures';

const ROAST_STOPS = [
  { t: 0.0, color: new THREE.Color('#7a8e5f'), roughness: 0.68 }, // Green bean
  { t: 0.35, color: new THREE.Color('#c89c56'), roughness: 0.58 }, // Yellowing / cinnamon
  { t: 0.68, color: new THREE.Color('#6a3a1e'), roughness: 0.44 }, // City / Medium brown
  { t: 1.0, color: new THREE.Color('#27120a'), roughness: 0.24 }, // Dark roast oily sheen
];

export function sampleRoastAppearance(roastLevel = 0.85, outColor = new THREE.Color()) {
  const t = Math.max(0, Math.min(1, roastLevel));
  for (let i = 0; i < ROAST_STOPS.length - 1; i++) {
    const a = ROAST_STOPS[i];
    const b = ROAST_STOPS[i + 1];
    if (t >= a.t && t <= b.t) {
      const local = (t - a.t) / (b.t - a.t);
      outColor.copy(a.color).lerp(b.color, local);
      return {
        color: outColor,
        roughness: THREE.MathUtils.lerp(a.roughness, b.roughness, local),
      };
    }
  }
  outColor.copy(ROAST_STOPS[ROAST_STOPS.length - 1].color);
  return { color: outColor, roughness: 0.24 };
}

export function CoffeeBean({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  roastLevel = 0.85,
  castShadow = true,
}) {
  const matRef = useRef();
  const geometry = useMemo(() => getCoffeeBeanGeometry(), []);

  const { color, roughness } = useMemo(() => {
    const c = new THREE.Color();
    const res = sampleRoastAppearance(roastLevel, c);
    return { color: res.color.clone(), roughness: res.roughness };
  }, [roastLevel]);

  return (
    <mesh
      geometry={geometry}
      position={position}
      rotation={rotation}
      scale={scale}
      castShadow={castShadow}
      receiveShadow
    >
      <meshStandardMaterial
        ref={matRef}
        color={color}
        roughness={roughness}
        metalness={0.05}
      />
    </mesh>
  );
}
