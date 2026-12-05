import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function latLngToVector3(lat, lng, radius = 1.42) {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  const x = -radius * Math.sin(phi) * Math.cos(theta);
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);
  return new THREE.Vector3(x, y, z);
}

export function OriginsGlobeModel({
  countries = [],
  activeId,
  reducedMotion = false,
  onSelect,
}) {
  const globeRef = useRef();

  const activeCountry = useMemo(
    () => countries.find((c) => c.id === activeId) || countries[0],
    [countries, activeId]
  );

  // Target rotation to face active country toward +Z camera
  const targetRot = useMemo(() => {
    if (!activeCountry) return { x: 0.2, y: 0 };
    const theta = (activeCountry.lng + 180) * (Math.PI / 180);
    return {
      x: THREE.MathUtils.degToRad(activeCountry.lat * 0.45),
      y: -theta + Math.PI / 2,
    };
  }, [activeCountry]);

  useFrame((_, delta) => {
    if (!globeRef.current) return;
    if (reducedMotion) {
      globeRef.current.rotation.x = targetRot.x;
      globeRef.current.rotation.y = targetRot.y;
      return;
    }
    const damp = Math.min(1, delta * 3.8);
    globeRef.current.rotation.x = THREE.MathUtils.lerp(
      globeRef.current.rotation.x,
      targetRot.x,
      damp
    );
    // Shortest-angle lerp on Y
    let diff = targetRot.y - globeRef.current.rotation.y;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    globeRef.current.rotation.y += diff * damp;
  });

  // Generate subtle stylized continent/latitude dots on the sphere surface
  const dotPositions = useMemo(() => {
    const pts = [];
    const latSteps = 22;
    for (let i = 2; i < latSteps - 1; i++) {
      const lat = -80 + (i / latSteps) * 160;
      const lngCount = Math.max(8, Math.round(Math.cos((lat * Math.PI) / 180) * 36));
      for (let j = 0; j < lngCount; j++) {
        const lng = -180 + (j / lngCount) * 360;
        const v = latLngToVector3(lat, lng, 1.405);
        pts.push(v);
      }
    }
    return pts;
  }, []);

  return (
    <group ref={globeRef}>
      {/* Deep roast ocean sphere */}
      <mesh>
        <sphereGeometry args={[1.38, 48, 48]} />
        <meshStandardMaterial color="#1a0f0a" roughness={0.55} metalness={0.22} />
      </mesh>

      {/* Subtle gold graticule wireframe */}
      <mesh>
        <sphereGeometry args={[1.392, 24, 18]} />
        <meshBasicMaterial color="#e2b878" wireframe transparent opacity={0.11} />
      </mesh>

      {/* Coffee Belt Equator Band (+/- 23.5 deg) */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.41, 0.008, 8, 72]} />
        <meshBasicMaterial color="#c07a3e" transparent opacity={0.42} />
      </mesh>

      {/* Surface coordinate dots */}
      {dotPositions.map((pos, idx) => (
        <mesh key={idx} position={pos}>
          <sphereGeometry args={[0.012, 6, 6]} />
          <meshBasicMaterial color="#e2b878" transparent opacity={0.22} />
        </mesh>
      ))}

      {/* Interactive Country Markers */}
      {countries.map((country) => {
        const pos = latLngToVector3(country.lat, country.lng, 1.43);
        const isActive = country.id === activeId;
        return (
          <group key={country.id} position={pos}>
            <mesh
              onClick={(e) => {
                e.stopPropagation();
                onSelect?.(country.id);
              }}
              onPointerOver={() => {
                document.body.style.cursor = 'pointer';
              }}
              onPointerOut={() => {
                document.body.style.cursor = 'auto';
              }}
            >
              <sphereGeometry args={[isActive ? 0.068 : 0.045, 16, 16]} />
              <meshStandardMaterial
                color={isActive ? '#e2b878' : '#c07a3e'}
                emissive={isActive ? '#e2b878' : '#c07a3e'}
                emissiveIntensity={isActive ? 1.4 : 0.45}
                roughness={0.2}
              />
            </mesh>
            {isActive && (
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <ringGeometry args={[0.085, 0.11, 24]} />
                <meshBasicMaterial color="#e2b878" side={THREE.DoubleSide} transparent opacity={0.85} />
              </mesh>
            )}
          </group>
        );
      })}
    </group>
  );
}
