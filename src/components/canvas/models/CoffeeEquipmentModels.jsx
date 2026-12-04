import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  getBrushedMetalTexture,
  getCeramicRoughnessTexture,
  getCoffeeBeanGeometry,
} from './materialsAndTextures';
import {
  createFlameMaterial,
  createLatteSurfaceMaterial,
  createPourStreamMaterial,
  createSteamMaterial,
} from './CoffeeShaders';
import { sampleRoastAppearance } from './CoffeeBeanMesh';

/**
 * STAGE 2: Drum Roaster with tumbling color-changing beans, burner flames, glow, and smoke.
 */
export function DrumRoasterModel({ progress = 0, particleScale = 1 }) {
  const drumRef = useRef();
  const instancedRef = useRef();
  const smokeRef = useRef();
  const beanGeo = useMemo(() => getCoffeeBeanGeometry(), []);
  const metalTex = useMemo(() => getBrushedMetalTexture(), []);
  const flameMat = useMemo(() => createFlameMaterial(), []);
  const smokeMat = useMemo(() => createSteamMaterial(), []);

  const beanCount = Math.max(18, Math.round(42 * particleScale));
  const beanSeeds = useMemo(
    () =>
      Array.from({ length: beanCount }, (_, i) => ({
        angle: (i / beanCount) * Math.PI * 2,
        radius: 0.25 + (i % 5) * 0.085,
        z: ((i % 7) - 3) * 0.16,
        speed: 1.5 + (i % 4) * 0.35,
        rotOffset: i * 0.7,
      })),
    [beanCount]
  );

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const tempColor = useMemo(() => new THREE.Color(), []);

  useEffect(() => {
    return () => {
      flameMat.dispose();
      smokeMat.dispose();
    };
  }, [flameMat, smokeMat]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const localP = THREE.MathUtils.clamp(progress, 0, 1);

    if (drumRef.current) {
      drumRef.current.rotation.z = -t * 1.4 - localP * Math.PI * 4;
    }

    flameMat.uniforms.uTime.value = t;
    flameMat.uniforms.uIntensity.value = 0.55 + localP * 0.65;

    smokeMat.uniforms.uTime.value = t;
    smokeMat.uniforms.uOpacity.value = THREE.MathUtils.smoothstep(localP, 0.35, 0.95) * 0.36;

    if (instancedRef.current) {
      const appearance = sampleRoastAppearance(localP, tempColor);
      instancedRef.current.material.color.copy(appearance.color);
      instancedRef.current.material.roughness = appearance.roughness;

      const pourIn = 1 - THREE.MathUtils.smoothstep(localP, 0.0, 0.22);
      for (let i = 0; i < beanCount; i++) {
        const s = beanSeeds[i];
        const tumble = s.angle + t * s.speed + localP * 8.0;
        // Early progress: beans drop from top hopper into drum
        const dropY = pourIn * (1.2 + (i % 4) * 0.2);
        const x = Math.cos(tumble) * s.radius * (1 - pourIn * 0.7);
        const y = Math.sin(tumble) * s.radius * 0.85 + dropY;
        dummy.position.set(x, y, s.z * (1 - pourIn * 0.6));
        dummy.rotation.set(tumble, s.rotOffset + t, tumble * 0.5);
        dummy.scale.setScalar(0.085);
        dummy.updateMatrix();
        instancedRef.current.setMatrixAt(i, dummy.matrix);
      }
      instancedRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group position={[0, -0.15, 0]}>
      {/* Cast-iron base chassis */}
      <mesh position={[0, -0.92, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.1, 0.32, 1.8]} />
        <meshStandardMaterial color="#1a110d" roughness={0.65} metalness={0.5} />
      </mesh>

      {/* Drum housing frame */}
      <mesh position={[0, 0, -0.68]} castShadow>
        <cylinderGeometry args={[0.88, 0.88, 0.16, 40]} rotation={[Math.PI / 2, 0, 0]} />
        <meshStandardMaterial
          color="#2c1b12"
          metalness={0.78}
          roughness={0.35}
          roughnessMap={metalTex}
        />
      </mesh>

      {/* Rotating Brass & Iron Drum (translucent sight shell to reveal tumbling beans) */}
      <group ref={drumRef}>
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.78, 0.78, 1.25, 40, 1, true]} />
          <meshPhysicalMaterial
            color="#c07a3e"
            metalness={0.45}
            roughness={0.22}
            transparent
            opacity={0.32}
            side={THREE.DoubleSide}
          />
        </mesh>
        {/* Brass agitation ribs */}
        {[0, 1, 2, 3].map((idx) => (
          <mesh
            key={idx}
            rotation={[Math.PI / 2, 0, (idx * Math.PI) / 2]}
            position={[
              Math.cos((idx * Math.PI) / 2) * 0.7,
              Math.sin((idx * Math.PI) / 2) * 0.7,
              0,
            ]}
          >
            <boxGeometry args={[0.06, 1.22, 0.14]} />
            <meshStandardMaterial color="#e2b878" metalness={0.85} roughness={0.25} />
          </mesh>
        ))}
      </group>

      {/* Sight glass front rim */}
      <mesh position={[0, 0, 0.65]}>
        <torusGeometry args={[0.78, 0.055, 16, 48]} />
        <meshStandardMaterial color="#e2b878" metalness={0.88} roughness={0.22} />
      </mesh>

      {/* Top charging funnel hopper */}
      <mesh position={[0, 1.25, 0]} castShadow>
        <cylinderGeometry args={[0.52, 0.18, 0.68, 32]} />
        <meshStandardMaterial
          color="#c07a3e"
          metalness={0.82}
          roughness={0.26}
          roughnessMap={metalTex}
        />
      </mesh>

      {/* Tumbling & color-shifting coffee beans */}
      <instancedMesh
        ref={instancedRef}
        args={[beanGeo, undefined, beanCount]}
        castShadow
      >
        <meshStandardMaterial color="#7a8e5f" roughness={0.65} metalness={0.05} />
      </instancedMesh>

      {/* Gas burner flames & heat glow */}
      <group position={[0, -0.74, 0]}>
        {[-0.45, -0.15, 0.15, 0.45].map((x, i) => (
          <mesh key={i} position={[x, 0.14, 0.1]} material={flameMat}>
            <planeGeometry args={[0.22, 0.28, 4, 8]} />
          </mesh>
        ))}
        <pointLight
          position={[0, 0.18, 0.2]}
          intensity={1.5 + progress * 2.2}
          distance={3.8}
          color="#ff8a33"
        />
      </group>

      {/* Rising roast smoke wisps */}
      <mesh ref={smokeRef} position={[0, 1.65, -0.35]} material={smokeMat}>
        <planeGeometry args={[1.3, 1.6, 8, 12]} />
      </mesh>
    </group>
  );
}

/**
 * STAGE 3: Precision Burr Grinder with draining hopper, spinning burrs, vibration, falling grounds, and growing mound.
 */
export function BurrGrinderModel({ progress = 0, particleScale = 1 }) {
  const groupRef = useRef();
  const burrRef = useRef();
  const hopperBeansRef = useRef();
  const fallingRef = useRef();
  const beanGeo = useMemo(() => getCoffeeBeanGeometry(), []);
  const metalTex = useMemo(() => getBrushedMetalTexture(), []);

  const hopperCount = Math.max(14, Math.round(28 * particleScale));
  const dustCount = Math.max(20, Math.round(50 * particleScale));
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const dustSeeds = useMemo(
    () =>
      Array.from({ length: dustCount }, (_, i) => ({
        offset: (i / dustCount) * 1.0,
        rx: (Math.sin(i * 12.7) * 0.5) * 0.14,
        rz: (Math.cos(i * 9.3) * 0.5) * 0.14,
      })),
    [dustCount]
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const p = THREE.MathUtils.clamp(progress, 0, 1);

    // Subtle mechanical micro-vibration while grinding
    if (groupRef.current) {
      const vib = Math.sin(p * Math.PI) * 0.012;
      groupRef.current.position.x = Math.sin(t * 58) * vib;
      groupRef.current.position.z = Math.cos(t * 64) * vib;
    }

    // Spin 64mm flat steel burr
    if (burrRef.current) {
      burrRef.current.rotation.y = t * 14 + p * 28;
    }

    // Beans in hopper drain downward as p advances
    if (hopperBeansRef.current) {
      for (let i = 0; i < hopperCount; i++) {
        const layer = Math.floor(i / 6);
        const angle = (i % 6) * (Math.PI / 3) + layer * 0.4;
        const drainY = 1.38 - p * 0.72 + layer * 0.12;
        const radius = THREE.MathUtils.clamp((drainY - 0.55) * 0.48, 0.04, 0.42);
        const visible = drainY > 0.52 ? 1 : 0.001;
        dummy.position.set(
          Math.cos(angle) * radius,
          Math.max(0.55, drainY),
          Math.sin(angle) * radius
        );
        dummy.rotation.set(angle, i * 0.5, layer);
        dummy.scale.setScalar(0.08 * visible);
        dummy.updateMatrix();
        hopperBeansRef.current.setMatrixAt(i, dummy.matrix);
      }
      hopperBeansRef.current.instanceMatrix.needsUpdate = true;
    }

    // Falling espresso ground particles
    if (fallingRef.current) {
      const active = p > 0.08 && p < 0.96 ? 1 : 0.001;
      for (let i = 0; i < dustCount; i++) {
        const s = dustSeeds[i];
        const cycle = (s.offset + t * 1.9 + p * 2.5) % 1;
        const y = 0.08 - cycle * 0.92;
        dummy.position.set(s.rx, y, 0.46 + s.rz);
        dummy.scale.setScalar(0.022 * active);
        dummy.updateMatrix();
        fallingRef.current.setMatrixAt(i, dummy.matrix);
      }
      fallingRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  const moundScale = 0.15 + THREE.MathUtils.smoothstep(progress, 0.12, 0.95) * 0.85;

  return (
    <group ref={groupRef} position={[0, -0.1, 0]}>
      {/* Base plate */}
      <mesh position={[0, -1.05, 0.12]} castShadow receiveShadow>
        <boxGeometry args={[1.45, 0.18, 1.65]} />
        <meshStandardMaterial color="#180f0b" roughness={0.45} metalness={0.6} />
      </mesh>

      {/* Main anodized body */}
      <mesh position={[0, -0.25, -0.12]} castShadow receiveShadow>
        <cylinderGeometry args={[0.48, 0.56, 1.45, 36]} />
        <meshStandardMaterial
          color="#23140e"
          metalness={0.7}
          roughness={0.28}
          roughnessMap={metalTex}
        />
      </mesh>

      {/* Gold collar ring */}
      <mesh position={[0, 0.48, -0.12]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.49, 0.035, 14, 48]} />
        <meshStandardMaterial color="#e2b878" metalness={0.9} roughness={0.2} />
      </mesh>

      {/* Transparent glass bean hopper */}
      <mesh position={[0, 1.05, -0.12]}>
        <cylinderGeometry args={[0.62, 0.24, 1.08, 36, 1, true]} />
        <meshPhysicalMaterial
          color="#f3e6d1"
          transmission={0.82}
          transparent
          opacity={0.42}
          roughness={0.08}
          ior={1.48}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Draining roasted beans inside hopper */}
      <group position={[0, 0, -0.12]}>
        <instancedMesh ref={hopperBeansRef} args={[beanGeo, undefined, hopperCount]}>
          <meshStandardMaterial color="#3c2012" roughness={0.34} metalness={0.05} />
        </instancedMesh>
      </group>

      {/* Spinning 64mm steel burr disc visible inside throat */}
      <group ref={burrRef} position={[0, 0.42, -0.12]}>
        <mesh>
          <cylinderGeometry args={[0.26, 0.26, 0.08, 24]} />
          <meshStandardMaterial color="#d4d4d8" metalness={0.95} roughness={0.18} />
        </mesh>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <mesh
            key={i}
            rotation={[0, (i * Math.PI) / 3, 0]}
            position={[0, 0.05, 0]}
          >
            <boxGeometry args={[0.46, 0.025, 0.04]} />
            <meshStandardMaterial color="#e2b878" metalness={0.9} roughness={0.22} />
          </mesh>
        ))}
      </group>

      {/* Angled brass dosing chute */}
      <mesh position={[0, 0.14, 0.34]} rotation={[0.55, 0, 0]} castShadow>
        <cylinderGeometry args={[0.09, 0.11, 0.48, 20]} />
        <meshStandardMaterial color="#e2b878" metalness={0.88} roughness={0.22} />
      </mesh>

      {/* Falling ground coffee stream */}
      <instancedMesh ref={fallingRef} args={[undefined, undefined, dustCount]}>
        <sphereGeometry args={[1, 6, 6]} />
        <meshStandardMaterial color="#4b2815" roughness={0.85} />
      </instancedMesh>

      {/* Dosing cup + growing conical grounds mound */}
      <group position={[0, -0.92, 0.46]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.32, 0.28, 0.22, 32]} />
          <meshStandardMaterial color="#2a1911" metalness={0.65} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.08 + moundScale * 0.14, 0]} scale={[moundScale, moundScale, moundScale]}>
          <coneGeometry args={[0.29, 0.34, 28]} />
          <meshStandardMaterial color="#4a2614" roughness={0.92} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * STAGE 4: Espresso Extraction — grounds fill portafilter, locks into group head, golden espresso pours into glass with rising crema.
 */
export function EspressoMachineModel({ progress = 0 }) {
  const metalTex = useMemo(() => getBrushedMetalTexture(), []);
  const pourMat = useMemo(() => createPourStreamMaterial('#9b5222', '#e8b976'), []);
  const cremaMat = useMemo(() => createLatteSurfaceMaterial({ artProgress: 0, artType: 0 }), []);

  useEffect(() => {
    return () => {
      pourMat.dispose();
      cremaMat.dispose();
    };
  }, [pourMat, cremaMat]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    pourMat.uniforms.uTime.value = t;
    const isPouring = progress > 0.32 && progress < 0.92;
    pourMat.uniforms.uOpacity.value = isPouring ? 1 : 0;
    cremaMat.uniforms.uTime.value = t;
  });

  // Sub-phases inside Stage 4:
  // 0.0..0.18: grounds fill basket; 0.18..0.38: portafilter rotates/locks in; 0.35..0.95: extraction pour & rising crema
  const groundsFill = THREE.MathUtils.smoothstep(progress, 0.0, 0.18);
  const lockRotation = THREE.MathUtils.lerp(-0.95, 0, THREE.MathUtils.smoothstep(progress, 0.15, 0.36));
  const portafilterLift = THREE.MathUtils.lerp(-0.14, 0.0, THREE.MathUtils.smoothstep(progress, 0.15, 0.36));
  const shotRise = THREE.MathUtils.smoothstep(progress, 0.34, 0.94);

  return (
    <group position={[0, -0.1, 0]}>
      {/* Stainless chassis with warm bronze/champagne panel */}
      <mesh position={[0, 0.15, -0.55]} castShadow receiveShadow>
        <boxGeometry args={[2.1, 2.2, 1.1]} />
        <meshStandardMaterial
          color="#4a2e1f"
          metalness={0.76}
          roughness={0.26}
          roughnessMap={metalTex}
        />
      </mesh>
      {/* Brushed brass front fascia trim */}
      <mesh position={[0, 1.02, 0.01]}>
        <boxGeometry args={[2.12, 0.24, 0.04]} />
        <meshStandardMaterial color="#e2b878" metalness={0.88} roughness={0.22} />
      </mesh>
      {/* Subtle warm back-illumination on group head */}
      <pointLight position={[0, 0.1, 1.2]} intensity={1.4} distance={4} color="#ffe3ba" />

      {/* Chrome E61 Group Head */}
      <mesh position={[0, 0.62, 0.25]} castShadow>
        <cylinderGeometry args={[0.38, 0.34, 0.45, 36]} />
        <meshStandardMaterial
          color="#e5e0d8"
          metalness={0.94}
          roughness={0.16}
          roughnessMap={metalTex}
        />
      </mesh>

      {/* Drip tray base */}
      <mesh position={[0, -0.92, 0.28]} receiveShadow>
        <boxGeometry args={[1.9, 0.18, 0.9]} />
        <meshStandardMaterial color="#1f140f" metalness={0.8} roughness={0.25} />
      </mesh>

      {/* Locking Portafilter assembly */}
      <group position={[0, 0.34 + portafilterLift, 0.25]} rotation={[0, lockRotation, 0]}>
        {/* Basket */}
        <mesh castShadow>
          <cylinderGeometry args={[0.33, 0.29, 0.2, 32]} />
          <meshStandardMaterial color="#d8d4cd" metalness={0.95} roughness={0.18} />
        </mesh>
        {/* Grounds puck inside basket */}
        <mesh position={[0, 0.04, 0]} scale={[1, Math.max(0.05, groundsFill), 1]}>
          <cylinderGeometry args={[0.3, 0.3, 0.12, 28]} />
          <meshStandardMaterial color="#422110" roughness={0.9} />
        </mesh>
        {/* Walnut handle */}
        <mesh position={[0, -0.02, 0.65]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.065, 0.085, 0.92, 20]} />
          <meshStandardMaterial color="#4c2816" roughness={0.42} />
        </mesh>
        {/* Twin spouts */}
        <mesh position={[0, -0.15, 0]}>
          <cylinderGeometry args={[0.04, 0.03, 0.14, 16]} />
          <meshStandardMaterial color="#d8d4cd" metalness={0.95} roughness={0.2} />
        </mesh>
      </group>

      {/* Golden espresso pour stream */}
      {progress > 0.32 && progress < 0.92 && (
        <mesh position={[0, -0.18, 0.25]} material={pourMat}>
          <cylinderGeometry args={[0.024, 0.016, 0.88, 16]} />
        </mesh>
      )}

      {/* Transparent Shot Glass + Rising Espresso & Crema */}
      <group position={[0, -0.82, 0.25]}>
        <mesh position={[0, 0.3, 0]}>
          <cylinderGeometry args={[0.34, 0.27, 0.62, 36, 1, true]} />
          <meshPhysicalMaterial
            color="#fff8ee"
            transmission={0.86}
            transparent
            opacity={0.38}
            roughness={0.05}
            ior={1.5}
            side={THREE.DoubleSide}
          />
        </mesh>
        {/* Glass base */}
        <mesh position={[0, 0.02, 0]}>
          <cylinderGeometry args={[0.27, 0.27, 0.06, 32]} />
          <meshPhysicalMaterial color="#fff8ee" transmission={0.75} transparent opacity={0.48} roughness={0.08} />
        </mesh>

        {/* Rising dark espresso body */}
        {shotRise > 0.02 && (
          <group>
            <mesh position={[0, 0.05 + shotRise * 0.21, 0]}>
              <cylinderGeometry
                args={[0.26 + shotRise * 0.04, 0.25, shotRise * 0.42, 32]}
              />
              <meshStandardMaterial color="#2a1106" roughness={0.18} />
            </mesh>
            {/* Golden crema top layer */}
            <mesh
              position={[0, 0.06 + shotRise * 0.44, 0]}
              rotation={[-Math.PI / 2, 0, 0]}
              material={cremaMat}
            >
              <circleGeometry args={[0.26 + shotRise * 0.04, 32]} />
            </mesh>
          </group>
        )}
      </group>
    </group>
  );
}

/**
 * STAGE 5: Milk Steaming & Latte Art — pitcher fills, steam wand lowers, vortex foams, pitcher tilts & pours rosetta.
 */
export function MilkSteamingAndPourModel({ progress = 0 }) {
  const metalTex = useMemo(() => getBrushedMetalTexture(), []);
  const ceramicTex = useMemo(() => getCeramicRoughnessTexture(), []);
  const streamMat = useMemo(() => createPourStreamMaterial('#f6ede0', '#ffffff'), []);
  const steamMat = useMemo(() => createSteamMaterial(), []);
  const latteMat = useMemo(
    () => createLatteSurfaceMaterial({ artProgress: 0, artType: 1 }),
    []
  );

  useEffect(() => {
    return () => {
      streamMat.dispose();
      steamMat.dispose();
      latteMat.dispose();
    };
  }, [streamMat, steamMat, latteMat]);

  const artProgress = THREE.MathUtils.smoothstep(progress, 0.52, 0.96);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    streamMat.uniforms.uTime.value = t;
    steamMat.uniforms.uTime.value = t;
    steamMat.uniforms.uOpacity.value = progress < 0.55 ? 0.35 : 0.15;
    latteMat.uniforms.uTime.value = t;
    latteMat.uniforms.uArtProgress.value = artProgress;
    latteMat.uniforms.uArtType.value = 1;
  });

  // Sub-phases:
  // 0.0..0.48: Pitcher on left/center under steam wand -> steam wand lowers, milk swirls
  // 0.48..1.0: Pitcher lifts & tilts right toward ceramic cup -> pours rosetta art
  const pourBlend = THREE.MathUtils.smoothstep(progress, 0.44, 0.62);
  const pitcherX = THREE.MathUtils.lerp(-0.55, -0.32, pourBlend);
  const pitcherY = THREE.MathUtils.lerp(-0.35, 0.58, pourBlend);
  const pitcherTilt = THREE.MathUtils.lerp(0, -0.78, THREE.MathUtils.smoothstep(progress, 0.48, 0.85));

  const wandDrop = THREE.MathUtils.smoothstep(progress, 0.08, 0.25) * (1 - pourBlend);
  const swirlSpeed = progress > 0.15 && progress < 0.52 ? 1 : 0;

  return (
    <group position={[0, -0.1, 0]}>
      {/* Steam wand arm */}
      <group position={[-0.55, 0.85 - wandDrop * 0.42, 0]} rotation={[0, 0, -0.22]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.032, 0.025, 0.95, 16]} />
          <meshStandardMaterial color="#e4dfd7" metalness={0.95} roughness={0.14} />
        </mesh>
        {swirlSpeed > 0 && (
          <mesh position={[0, -0.5, 0]} material={steamMat}>
            <planeGeometry args={[0.45, 0.5, 6, 8]} />
          </mesh>
        )}
      </group>

      {/* Brushed Steel Milk Pitcher */}
      <group position={[pitcherX, pitcherY, 0]} rotation={[0, 0, pitcherTilt]}>
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[0.38, 0.46, 0.82, 36, 1, true]} />
          <meshStandardMaterial
            color="#d8d3cc"
            metalness={0.92}
            roughness={0.22}
            roughnessMap={metalTex}
            side={THREE.DoubleSide}
          />
        </mesh>
        <mesh position={[0, -0.4, 0]}>
          <cylinderGeometry args={[0.46, 0.46, 0.04, 32]} />
          <meshStandardMaterial color="#cfcac2" metalness={0.9} roughness={0.24} />
        </mesh>
        {/* Pitcher handle */}
        <mesh position={[-0.44, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <torusGeometry args={[0.24, 0.035, 12, 24, Math.PI]} />
          <meshStandardMaterial color="#d8d3cc" metalness={0.92} roughness={0.22} />
        </mesh>
        {/* Swirling foam level inside pitcher */}
        <mesh position={[0, 0.18 - pourBlend * 0.14, 0]}>
          <cylinderGeometry args={[0.37, 0.42, 0.48, 32]} />
          <meshStandardMaterial color="#f6efe5" roughness={0.35} />
        </mesh>
      </group>

      {/* Silky Milk Pour Stream into Cup */}
      {progress > 0.5 && progress < 0.95 && (
        <mesh position={[0.24, 0.05, 0]} rotation={[0, 0, -0.22]} material={streamMat}>
          <cylinderGeometry args={[0.025, 0.036, 0.85, 16]} />
        </mesh>
      )}

      {/* Receiving Ceramic Cup with progressive Rosetta Latte Art */}
      <group position={[0.45, -0.78, 0]}>
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[0.56, 0.36, 0.58, 40]} />
          <meshStandardMaterial
            color="#23140e"
            roughness={0.28}
            roughnessMap={ceramicTex}
          />
        </mesh>
        <mesh
          position={[0, 0.295, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          material={latteMat}
        >
          <circleGeometry args={[0.53, 40]} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * CREATE YOUR PERFECT CUP: Transparent glass cup showing animated multi-layer drink sequence.
 */
export function GlassBrewCupModel({
  layers = { chocolate: 0, espresso: 0.28, water: 0, milk: 0.45, foam: 0.15, art: 'rosetta' },
  stepProgress = 1,
}) {
  const artTypeNum = layers.art === 'rosetta' ? 1 : layers.art === 'heart' ? 2 : 0;
  const surfaceMat = useMemo(
    () => createLatteSurfaceMaterial({ artProgress: 0, artType: artTypeNum }),
    []
  );
  const steamMat = useMemo(() => createSteamMaterial(), []);

  useEffect(() => {
    return () => {
      surfaceMat.dispose();
      steamMat.dispose();
    };
  }, [surfaceMat, steamMat]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    surfaceMat.uniforms.uTime.value = t;
    surfaceMat.uniforms.uArtType.value = artTypeNum;
    surfaceMat.uniforms.uArtProgress.value = THREE.MathUtils.smoothstep(stepProgress, 0.72, 1.0);
    steamMat.uniforms.uTime.value = t;
    steamMat.uniforms.uOpacity.value = stepProgress > 0.35 ? 0.24 : 0.06;
  });

  // Compute stacked liquid layers sequentially across stepProgress (0..1)
  const totalHeight = 1.18;
  const segments = [
    { key: 'chocolate', height: layers.chocolate * totalHeight, color: '#2b1208' },
    { key: 'espresso', height: layers.espresso * totalHeight, color: '#451d0b' },
    { key: 'water', height: layers.water * totalHeight, color: '#5b2b13' },
    { key: 'milk', height: layers.milk * totalHeight, color: '#eadbc8' },
    { key: 'foam', height: layers.foam * totalHeight, color: '#faf3ea' },
  ].filter((s) => s.height > 0.001);

  const count = segments.length;
  let runningY = -0.52;
  let topLiquidY = runningY;

  return (
    <group>
      {/* Glass outer vessel */}
      <mesh position={[0, 0.08, 0]} castShadow>
        <cylinderGeometry args={[0.68, 0.48, 1.38, 48, 1, true]} />
        <meshPhysicalMaterial
          color="#fff7eb"
          transmission={0.86}
          transparent
          opacity={0.36}
          roughness={0.06}
          ior={1.5}
          thickness={0.12}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* Heavy glass base */}
      <mesh position={[0, -0.62, 0]}>
        <cylinderGeometry args={[0.48, 0.44, 0.14, 48]} />
        <meshPhysicalMaterial
          color="#fff7eb"
          transmission={0.78}
          transparent
          opacity={0.5}
          roughness={0.08}
        />
      </mesh>
      {/* Glass rim highlight */}
      <mesh position={[0, 0.77, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.68, 0.016, 12, 48]} />
        <meshStandardMaterial color="#f3e6d1" metalness={0.2} roughness={0.15} />
      </mesh>

      {/* Sequential Liquid Layers */}
      {segments.map((seg, idx) => {
        const start = idx / Math.max(1, count);
        const end = (idx + 0.9) / Math.max(1, count);
        const fill = THREE.MathUtils.smoothstep(stepProgress, start, end);
        const h = seg.height * fill;
        const centerY = runningY + h / 2;
        const rBottom = THREE.MathUtils.lerp(0.45, 0.63, (runningY + 0.56) / 1.3);
        const rTop = THREE.MathUtils.lerp(0.45, 0.63, (runningY + h + 0.56) / 1.3);
        runningY += h;
        if (fill > 0.02) topLiquidY = runningY;

        if (h <= 0.004) return null;
        return (
          <mesh key={seg.key} position={[0, centerY, 0]}>
            <cylinderGeometry args={[rTop, rBottom, h, 40]} />
            <meshStandardMaterial color={seg.color} roughness={0.24} />
          </mesh>
        );
      })}

      {/* Top Crema / Latte Art Surface */}
      {stepProgress > 0.08 && (
        <mesh
          position={[0, topLiquidY + 0.003, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          material={surfaceMat}
        >
          <circleGeometry
            args={[THREE.MathUtils.lerp(0.45, 0.63, (topLiquidY + 0.56) / 1.3), 40]}
          />
        </mesh>
      )}

      {/* Delicate Steam */}
      <mesh position={[0, 1.32, 0]} material={steamMat}>
        <planeGeometry args={[0.85, 1.15, 8, 12]} />
      </mesh>
    </group>
  );
}
