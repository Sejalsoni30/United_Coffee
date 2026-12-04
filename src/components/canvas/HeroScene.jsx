import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { ContactShadows, Float } from '@react-three/drei';
import * as THREE from 'three';
import { CeramicCupModel } from './models/CeramicCupModel';
import { getCoffeeBeanGeometry } from './models/materialsAndTextures';
import { StudioLighting } from './StudioLighting';

export function HeroScene({ introProgress = 1, pointer = { x: 0, y: 0 }, particleScale = 1, reducedMotion = false }) {
  const rigRef = useRef();
  const beansRef = useRef();
  const beanGeo = useMemo(() => getCoffeeBeanGeometry(), []);
  const [splashProgress, setSplashProgress] = useState(0);

  const beanCount = Math.max(8, Math.round(16 * particleScale));
  const beanSeeds = useMemo(
    () =>
      Array.from({ length: beanCount }, (_, i) => {
        const angle = (i / beanCount) * Math.PI * 2;
        const radius = 1.32 + (i % 3) * 0.34;
        return {
          basePos: new THREE.Vector3(
            Math.cos(angle) * radius,
            ((i % 5) - 2) * 0.38 + 0.15,
            Math.sin(angle) * radius * 0.58 - (i % 2) * 0.25
          ),
          rot: [i * 0.6, i * 0.9, i * 0.3],
          scale: 0.1 + (i % 3) * 0.022,
          speed: 0.45 + (i % 4) * 0.12,
        };
      }),
    [beanCount]
  );

  useEffect(() => {
    if (reducedMotion) {
      setSplashProgress(0);
      return;
    }
    // Splash crests right after cup reveal (~0.5..0.82) and settles completely by 1.0
    const rise = THREE.MathUtils.smoothstep(introProgress, 0.42, 0.68);
    const settle = 1 - THREE.MathUtils.smoothstep(introProgress, 0.78, 0.98);
    setSplashProgress(rise * settle);
  }, [introProgress, reducedMotion]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();

    if (rigRef.current) {
      const targetRotY = reducedMotion ? -0.35 : -0.35 + pointer.x * 0.22 + Math.sin(t * 0.35) * 0.08;
      const targetRotX = reducedMotion ? 0.16 : 0.16 + pointer.y * 0.12;
      rigRef.current.rotation.y = THREE.MathUtils.lerp(rigRef.current.rotation.y, targetRotY, 0.06);
      rigRef.current.rotation.x = THREE.MathUtils.lerp(rigRef.current.rotation.x, targetRotX, 0.06);

      // Cup entrance reveal scale & vertical settle
      const cupReveal = reducedMotion ? 1 : THREE.MathUtils.smoothstep(introProgress, 0.22, 0.62);
      rigRef.current.scale.setScalar(0.84 + cupReveal * 0.16);
      rigRef.current.position.y = -0.18 - (1 - cupReveal) * 0.55;
    }

    if (beansRef.current && !reducedMotion) {
      const driftIn = THREE.MathUtils.smoothstep(introProgress, 0.08, 0.48);
      beansRef.current.children.forEach((child, idx) => {
        const s = beanSeeds[idx];
        if (!s) return;
        const floatY = Math.sin(t * s.speed + idx) * 0.14;
        child.position.set(
          s.basePos.x * (1.4 - 0.4 * driftIn) + pointer.x * (idx % 2 === 0 ? 0.18 : -0.1),
          s.basePos.y + floatY + (1 - driftIn) * 0.6,
          s.basePos.z
        );
        child.rotation.x = s.rot[0] + t * 0.25 * s.speed;
        child.rotation.y = s.rot[1] + t * 0.32 * s.speed;
      });
    }
  });

  return (
    <>
      <StudioLighting intensity={1.05} />
      <group ref={rigRef} position={[0, -0.35, 0]}>
        <Float
          speed={reducedMotion ? 0 : 1.4}
          rotationIntensity={reducedMotion ? 0 : 0.08}
          floatIntensity={reducedMotion ? 0 : 0.18}
        >
          <CeramicCupModel
            artProgress={1}
            artType={1}
            showSteam={!reducedMotion}
            steamOpacity={0.28}
            splashProgress={splashProgress}
            scale={1.18}
          />
        </Float>
      </group>

      {/* Multi-depth floating roasted coffee beans */}
      <group ref={beansRef}>
        {beanSeeds.map((s, idx) => (
          <mesh
            key={idx}
            geometry={beanGeo}
            position={[s.basePos.x, s.basePos.y, s.basePos.z]}
            rotation={s.rot}
            scale={s.scale}
            castShadow
          >
            <meshStandardMaterial
              color={idx % 3 === 0 ? '#4d2714' : '#32180c'}
              roughness={0.3}
              metalness={0.06}
            />
          </mesh>
        ))}
      </group>

      <ContactShadows
        position={[0, -1.25, 0]}
        opacity={0.55}
        scale={6}
        blur={2.4}
        far={3}
        color="#090402"
      />
    </>
  );
}
