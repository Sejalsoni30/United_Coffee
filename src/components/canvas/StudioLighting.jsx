import { Environment, Lightformer } from '@react-three/drei';

export function StudioLighting({ intensity = 1.0 }) {
  return (
    <>
      <ambientLight intensity={0.28 * intensity} color="#f3e6d1" />
      <directionalLight
        position={[4.5, 6.5, 4.5]}
        intensity={1.65 * intensity}
        color="#fff1dc"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-bias={-0.0004}
      />
      {/* Warm caramel rim light */}
      <spotLight
        position={[-4.5, 4.2, -3.5]}
        angle={0.55}
        penumbra={0.9}
        intensity={2.2 * intensity}
        color="#e2b878"
      />
      {/* Soft espresso under-bounce */}
      <pointLight
        position={[0, -2.5, 2.5]}
        intensity={0.5 * intensity}
        color="#c07a3e"
      />

      <Environment resolution={256} frames={1}>
        <color attach="background" args={['#150c08']} />
        {/* Overhead warm studio softbox */}
        <Lightformer
          form="rect"
          intensity={2.4}
          color="#fff4e4"
          scale={[8, 4, 1]}
          position={[0, 5.5, 1]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        {/* Left warm rim strip */}
        <Lightformer
          form="rect"
          intensity={2.8}
          color="#e2b878"
          scale={[2.2, 6, 1]}
          position={[-5, 1.5, -2]}
          rotation={[0, Math.PI / 2.6, 0]}
        />
        {/* Right subtle cool-ivory key strip for steel/glass highlights */}
        <Lightformer
          form="rect"
          intensity={1.8}
          color="#f7efe5"
          scale={[2.5, 5, 1]}
          position={[5, 2, 2.5]}
          rotation={[0, -Math.PI / 2.8, 0]}
        />
        {/* Lower amber bounce */}
        <Lightformer
          form="ring"
          intensity={0.8}
          color="#c07a3e"
          scale={6}
          position={[0, -4, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        />
      </Environment>
    </>
  );
}
