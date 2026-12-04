import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { ContactShadows } from '@react-three/drei';
import * as THREE from 'three';
import { StudioLighting } from './StudioLighting';
import { CoffeeBean } from './models/CoffeeBeanMesh';
import { CeramicCupModel } from './models/CeramicCupModel';
import {
  BurrGrinderModel,
  DrumRoasterModel,
  EspressoMachineModel,
  MilkSteamingAndPourModel,
} from './models/CoffeeEquipmentModels';
import { getCoffeeBeanGeometry } from './models/materialsAndTextures';

const STAGE_SPAN = 1 / 6;

function stageWindow(progress, stageIndex) {
  const start = stageIndex * STAGE_SPAN;
  const end = (stageIndex + 1) * STAGE_SPAN;
  const local = THREE.MathUtils.clamp((progress - start) / STAGE_SPAN, 0, 1);

  // Tight, clean cross-transition right at stage boundaries with zero lingering overlap
  const fadeIn =
    stageIndex === 0
      ? 1
      : THREE.MathUtils.smoothstep(progress, start - 0.008, start + 0.012);
  const fadeOut =
    stageIndex === 5
      ? 1
      : 1 - THREE.MathUtils.smoothstep(progress, end - 0.012, end + 0.008);
  const presence = THREE.MathUtils.clamp(fadeIn * fadeOut, 0, 1);

  return { local, presence };
}

export function JourneyScene({ progress = 0, particleScale = 1, reducedMotion = false }) {
  const { camera } = useThree();
  const stage1Ref = useRef();
  const stage6Ref = useRef();
  const beanGeo = useMemo(() => getCoffeeBeanGeometry(), []);

  const s1 = stageWindow(progress, 0);
  const s2 = stageWindow(progress, 1);
  const s3 = stageWindow(progress, 2);
  const s4 = stageWindow(progress, 3);
  const s5 = stageWindow(progress, 4);
  const s6 = stageWindow(progress, 5);

  const orbitalBeans = useMemo(
    () =>
      Array.from({ length: 10 }, (_, i) => {
        const a = (i / 10) * Math.PI * 2;
        return {
          pos: [Math.cos(a) * 1.45, ((i % 3) - 1) * 0.45, Math.sin(a) * 1.05],
          rot: [i * 0.7, i * 1.1, i * 0.4],
          scale: 0.14 + (i % 3) * 0.03,
        };
      }),
    []
  );

  // Subtle camera motion synchronized with overall 0..1 progress
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const camAngle = (progress - 0.5) * 0.32;
    const targetX = Math.sin(camAngle) * 0.45;
    const targetY = 0.65 + Math.sin(progress * Math.PI * 3) * 0.14;
    const targetZ = 5.2 - Math.sin(progress * Math.PI) * 0.35;

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetX, 0.08);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, 0.08);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetZ, 0.08);
    camera.lookAt(0, 0.05, 0);

    if (stage1Ref.current) {
      stage1Ref.current.rotation.y = progress * Math.PI * 3 + (reducedMotion ? 0 : t * 0.35);
      stage1Ref.current.rotation.x = Math.sin(progress * Math.PI * 2) * 0.25 + 0.2;
    }

    if (stage6Ref.current) {
      // Stage 6: 360 degree showcase plinth rotation driven by scroll + slow ambient turn
      stage6Ref.current.rotation.y = s6.local * Math.PI * 2 + (reducedMotion ? 0 : t * 0.25);
    }
  });

  return (
    <>
      <StudioLighting intensity={1.1} />

      {/* STAGE 1: Coffee Bean Selection */}
      {s1.presence > 0.01 && (
        <group scale={s1.presence}>
          <group ref={stage1Ref}>
            <CoffeeBean scale={0.72} roastLevel={0.18 + s1.local * 0.4} />
            {orbitalBeans.map((b, i) => (
              <mesh
                key={i}
                geometry={beanGeo}
                position={b.pos}
                rotation={b.rot}
                scale={b.scale}
              >
                <meshStandardMaterial
                  color={i % 2 === 0 ? '#8c9665' : '#6f4222'}
                  roughness={0.46}
                  metalness={0.05}
                />
              </mesh>
            ))}
          </group>
        </group>
      )}

      {/* STAGE 2: Roasting */}
      {s2.presence > 0.01 && (
        <group scale={s2.presence * 0.92}>
          <DrumRoasterModel progress={s2.local} particleScale={particleScale} />
        </group>
      )}

      {/* STAGE 3: Grinding */}
      {s3.presence > 0.01 && (
        <group scale={s3.presence * 0.96}>
          <BurrGrinderModel progress={s3.local} particleScale={particleScale} />
        </group>
      )}

      {/* STAGE 4: Espresso Extraction */}
      {s4.presence > 0.01 && (
        <group scale={s4.presence * 0.95}>
          <EspressoMachineModel progress={s4.local} />
        </group>
      )}

      {/* STAGE 5: Milk Steaming & Latte Art */}
      {s5.presence > 0.01 && (
        <group scale={s5.presence * 1.02}>
          <MilkSteamingAndPourModel progress={s5.local} />
        </group>
      )}

      {/* STAGE 6: The Perfect Cup on rotating stone plinth */}
      {s6.presence > 0.01 && (
        <group scale={s6.presence}>
          <group ref={stage6Ref} position={[0, -0.35, 0]}>
            {/* Basalt stone plinth */}
            <mesh position={[0, -0.25, 0]} receiveShadow castShadow>
              <cylinderGeometry args={[1.38, 1.48, 0.36, 48]} />
              <meshStandardMaterial color="#1a100c" roughness={0.58} metalness={0.18} />
            </mesh>
            <mesh position={[0, -0.07, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[1.38, 0.014, 12, 48]} />
              <meshStandardMaterial color="#e2b878" metalness={0.85} roughness={0.22} />
            </mesh>
            <CeramicCupModel
              artProgress={1}
              artType={1}
              showSteam={!reducedMotion}
              steamOpacity={0.3}
              scale={1.08}
            />
            {/* Accent beans resting on plinth */}
            {[
              [0.95, 0.02, 0.65],
              [-0.98, 0.02, 0.55],
              [0.75, 0.02, -0.82],
            ].map((p, idx) => (
              <CoffeeBean
                key={idx}
                position={p}
                rotation={[0.2, idx * 1.2, 0.1]}
                scale={0.11}
                roastLevel={0.85}
              />
            ))}
          </group>
        </group>
      )}

      <ContactShadows
        position={[0, -1.25, 0]}
        opacity={0.5}
        scale={7}
        blur={2.4}
        far={3}
        color="#080302"
      />
    </>
  );
}
