import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';

const Scene = () => {
  return (
    <Canvas camera={{ position: [0, 0, 1] }}>
      <Suspense fallback={null}>
        <ambientLight intensity={0.5} />
        <Stars  radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
      </Suspense>
      <OrbitControls />
    </Canvas>
  );
};

export default Scene;
