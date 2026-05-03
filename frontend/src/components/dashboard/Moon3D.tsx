import { useRef, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Sphere, useTexture, Stars } from '@react-three/drei';
import * as THREE from 'three';

const Moon = ({ scrollY }: { scrollY: number }) => {
  const moonGroupRef = useRef<THREE.Group>(null);
  const moonMeshRef = useRef<THREE.Mesh>(null);
  
  const moonTexture = useTexture('https://threejs.org/examples/textures/planets/moon_1024.jpg');

  const radius = 6;

  useFrame(() => {
    if (moonGroupRef.current) {
      // Scroll parallax logic: completes over 500px of scroll
      const scrollFactor = Math.min(scrollY / 500, 1);
      
      // Position Y from -radius * 0.6 to +radius * 0.3
      const startY = -radius * 0.6;
      const endY = radius * 0.3;
      moonGroupRef.current.position.y = startY + (endY - startY) * scrollFactor;
    }
    
    if (moonMeshRef.current) {
      moonMeshRef.current.rotation.y += 0.0008;
    }
  });

  return (
    <group ref={moonGroupRef} position={[0, -radius * 0.6, 0]}>
      {/* Moon Sphere */}
      <Sphere ref={moonMeshRef} args={[radius, 64, 64]}>
        <meshStandardMaterial 
          map={moonTexture} 
          bumpMap={moonTexture}
          bumpScale={0.05}
          roughness={0.8} 
          metalness={0.1}
        />
        {/* Atmosphere Glow */}
        <Sphere args={[radius * 1.02, 64, 64]}>
          <meshBasicMaterial 
            color="#c8d8ff" 
            transparent={true} 
            opacity={0.07} 
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </Sphere>
      </Sphere>
    </group>
  );
};

const Moon3D = ({ scrollY }: { scrollY: number }) => {
  return (
    <div className="fixed top-0 right-0 bottom-0 left-72 z-0 pointer-events-none" style={{ backgroundColor: '#050a18' }}>
      <Canvas camera={{ position: [0, 0, 20], fov: 45 }} dpr={[1, 2]}>
        <Suspense fallback={null}>
          <directionalLight position={[-10, 10, 5]} intensity={1.2} color="#ffffff" />
          <ambientLight intensity={0.05} color="#ffffff" />
          
          <Stars radius={400} depth={50} count={2000} factor={4} fade />
          <Moon scrollY={scrollY} />
        </Suspense>
      </Canvas>
      {/* Fade overlay for blending content at the bottom */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#050a18] pointer-events-none"></div>
    </div>
  );
};

export default Moon3D;
