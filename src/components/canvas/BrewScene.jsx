import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { ContactShadows, OrbitControls } from '@react-three/drei';
import { StudioLighting } from './StudioLighting';
import { GlassBrewCupModel } from './models/CoffeeEquipmentModels';

export function BrewScene({ drink, brewProgress = 1, canOrbit = true, reducedMotion = false }) {
  const cupGroupRef = useRef();

  useFrame(({ clock }) => {
    if (!cupGroupRef.current || reducedMotion) return;
    // Gentle showcase float when idle/brewing
    cupGroupRef.current.position.y = Math.sin(clock.getElapsedTime() * 1.1) * 0.03;
  });

  return (
    <>
      <StudioLighting intensity={1.08} />
      <group ref={cupGroupRef}>
        <GlassBrewCupModel layers={drink.layers} stepProgress={brewProgress} />
      </group>

      <OrbitControls
        enabled={canOrbit}
        enableZoom={false}
        enablePan={false}
        minPolarAngle={Math.PI / 4}
        maxPolarAngle={Math.PI / 2.05}
        rotateSpeed={0.75}
      />

      <ContactShadows
        position={[0, -0.78, 0]}
        opacity={0.55}
        scale={4.5}
        blur={2.2}
        far={2}
        color="#080302"
      />
    </>
  );
}
