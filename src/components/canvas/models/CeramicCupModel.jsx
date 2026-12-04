import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getCeramicRoughnessTexture } from './materialsAndTextures';
import {
  createLatteSurfaceMaterial,
  createSplashMaterial,
  createSteamMaterial,
} from './CoffeeShaders';

export function CeramicCupModel({
  artProgress = 1,
  artType = 1,
  showSteam = true,
  steamOpacity = 0.28,
  splashProgress = 0,
  liquidFill = 0.92,
  scale = 1,
}) {
  const surfaceRef = useRef();
  const steamRef1 = useRef();
  const steamRef2 = useRef();
  const splashRef = useRef();

  const ceramicTex = useMemo(() => getCeramicRoughnessTexture(), []);

  const { cupGeo, saucerGeo, handleGeo, splashGeo } = useMemo(() => {
    // Cup outer + inner lip lathe profile
    const cupPts = [
      new THREE.Vector2(0.001, 0.0),
      new THREE.Vector2(0.42, 0.0),
      new THREE.Vector2(0.46, 0.04),
      new THREE.Vector2(0.68, 0.42),
      new THREE.Vector2(0.76, 0.85),
      new THREE.Vector2(0.78, 0.98),
      new THREE.Vector2(0.75, 1.01),
      new THREE.Vector2(0.71, 0.98),
      new THREE.Vector2(0.66, 0.72),
      new THREE.Vector2(0.45, 0.14),
      new THREE.Vector2(0.001, 0.1),
    ];
    const cup = new THREE.LatheGeometry(cupPts, 56);

    // Saucer profile
    const saucerPts = [
      new THREE.Vector2(0.001, -0.07),
      new THREE.Vector2(0.48, -0.07),
      new THREE.Vector2(0.62, -0.04),
      new THREE.Vector2(1.16, 0.05),
      new THREE.Vector2(1.22, 0.09),
      new THREE.Vector2(1.19, 0.115),
      new THREE.Vector2(0.64, 0.015),
      new THREE.Vector2(0.45, -0.015),
      new THREE.Vector2(0.001, -0.015),
    ];
    const saucer = new THREE.LatheGeometry(saucerPts, 56);

    // Ergonomic curved handle
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.73, 0.82, 0),
      new THREE.Vector3(1.06, 0.8, 0),
      new THREE.Vector3(1.08, 0.46, 0),
      new THREE.Vector3(0.62, 0.28, 0),
    ]);
    const handle = new THREE.TubeGeometry(curve, 28, 0.068, 16, false);

    // Liquid splash crown cylinder
    const splash = new THREE.CylinderGeometry(0.76, 0.68, 0.48, 48, 8, true);

    return { cupGeo: cup, saucerGeo: saucer, handleGeo: handle, splashGeo: splash };
  }, []);

  const latteMat = useMemo(
    () => createLatteSurfaceMaterial({ artProgress, artType }),
    []
  );
  const steamMat1 = useMemo(() => createSteamMaterial(), []);
  const steamMat2 = useMemo(() => createSteamMaterial(), []);
  const splashMat = useMemo(() => createSplashMaterial(), []);

  useEffect(() => {
    return () => {
      cupGeo.dispose();
      saucerGeo.dispose();
      handleGeo.dispose();
      splashGeo.dispose();
      latteMat.dispose();
      steamMat1.dispose();
      steamMat2.dispose();
      splashMat.dispose();
    };
  }, [cupGeo, saucerGeo, handleGeo, splashGeo, latteMat, steamMat1, steamMat2, splashMat]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    latteMat.uniforms.uTime.value = t;
    latteMat.uniforms.uArtProgress.value = artProgress;
    latteMat.uniforms.uArtType.value = artType;

    if (showSteam) {
      steamMat1.uniforms.uTime.value = t;
      steamMat1.uniforms.uOpacity.value = steamOpacity;
      steamMat2.uniforms.uTime.value = t + 2.1;
      steamMat2.uniforms.uOpacity.value = steamOpacity * 0.78;
    }

    if (splashProgress > 0.01) {
      splashMat.uniforms.uTime.value = t;
      splashMat.uniforms.uProgress.value = splashProgress;
    }
  });

  const liquidY = 0.25 + liquidFill * 0.65;
  const liquidRadius = 0.48 + liquidFill * 0.23;

  return (
    <group scale={scale}>
      {/* Matte espresso stoneware saucer */}
      <mesh geometry={saucerGeo} receiveShadow castShadow>
        <meshStandardMaterial
          color="#1e120d"
          roughness={0.34}
          metalness={0.08}
          roughnessMap={ceramicTex}
        />
      </mesh>

      {/* Gold rim accent on saucer */}
      <mesh position={[0, 0.105, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.18, 1.215, 56]} />
        <meshStandardMaterial color="#e2b878" metalness={0.85} roughness={0.22} />
      </mesh>

      {/* Ceramic Cup */}
      <mesh geometry={cupGeo} castShadow receiveShadow>
        <meshStandardMaterial
          color="#23140e"
          roughness={0.28}
          metalness={0.07}
          roughnessMap={ceramicTex}
        />
      </mesh>

      {/* Subtle Crema Gold lip trim */}
      <mesh position={[0, 1.0, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.745, 0.014, 12, 56]} />
        <meshStandardMaterial color="#e2b878" metalness={0.88} roughness={0.22} />
      </mesh>

      {/* Cup Handle */}
      <mesh geometry={handleGeo} castShadow receiveShadow>
        <meshStandardMaterial
          color="#23140e"
          roughness={0.28}
          metalness={0.07}
          roughnessMap={ceramicTex}
        />
      </mesh>

      {/* Latte Crema & Art Surface */}
      <mesh
        ref={surfaceRef}
        position={[0, liquidY, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={latteMat}
      >
        <circleGeometry args={[liquidRadius, 48]} />
      </mesh>

      {/* Hero Splash Crown */}
      {splashProgress > 0.02 && (
        <mesh
          ref={splashRef}
          geometry={splashGeo}
          position={[0, 1.06, 0]}
          material={splashMat}
        />
      )}

      {/* Subtle Steam Ribbons */}
      {showSteam && (
        <group position={[0, 1.02, 0]}>
          <mesh ref={steamRef1} position={[-0.08, 0.65, 0]} material={steamMat1}>
            <planeGeometry args={[0.95, 1.35, 8, 16]} />
          </mesh>
          <mesh
            ref={steamRef2}
            position={[0.08, 0.72, 0.05]}
            rotation={[0, Math.PI / 3, 0]}
            material={steamMat2}
          >
            <planeGeometry args={[0.85, 1.4, 8, 16]} />
          </mesh>
        </group>
      )}
    </group>
  );
}
