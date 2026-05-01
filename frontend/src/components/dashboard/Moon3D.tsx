import { useRef, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Sphere, useTexture, Stars, Float } from '@react-three/drei';
import * as THREE from 'three';

const Moon = ({ scrollY }: { scrollY: number }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  
  // High quality moon textures
  const colorMap = useTexture('https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/planets/moon_1024.jpg');

  useFrame((state) => {
    if (meshRef.current) {
      // scrollFactor normalized between 0 and 1 (completes over 800px of scroll)
      const scrollFactor = Math.min(scrollY / 800, 1);
      
      // Position: starts low to create a "surface horizon" effect, then centers
      // y: -10 (horizon) -> 0 (orbital)
      meshRef.current.position.y = -10.5 + (scrollFactor * 10.5);
      
      // Scale: Starts massive (to cover the screen width as an arc) -> shrinks to a sphere
      // scale: 6.5 -> 1
      const scale = 7 - (scrollFactor * 6);
      meshRef.current.scale.set(scale, scale, scale);

      // Rotation: slow idle + scroll-driven
      meshRef.current.rotation.y = state.clock.getElapsedTime() * 0.05 + scrollY * 0.001;
      meshRef.current.rotation.x = -Math.PI / 8 + (scrollFactor * Math.PI / 8);
    }
  });

  return (
    <Float speed={1.2} rotationIntensity={0.1} floatIntensity={0.2}>
      <Sphere ref={meshRef} args={[1, 64, 64]} position={[0, 0, 0]}>
        <meshStandardMaterial 
          map={colorMap} 
          roughness={1} 
          metalness={0.05}
        />
      </Sphere>
    </Float>
  );
};

const Moon3D = ({ scrollY }: { scrollY: number }) => {
  return (
    <div className="fixed inset-0 z-0 pointer-events-none">
      <Suspense fallback={
        <div className="absolute inset-0 flex items-center justify-center bg-slate-950">
          <div className="text-blue-400/30 text-xs font-mono tracking-widest uppercase animate-pulse">
            Establishing Lunar Link...
          </div>
        </div>
      }>
        <Canvas camera={{ position: [0, 0, 8], fov: 45 }} dpr={[1, 2]}>
          <ambientLight intensity={0.5} />
          <pointLight position={[10, 10, 10]} intensity={3} color="#ffffff" />
          <spotLight position={[-15, 20, 10]} angle={0.3} penumbra={1} intensity={2} color="#6366f1" />
          
          <Stars 
            radius={100} 
            depth={50} 
            count={6000} 
            factor={4} 
            saturation={0} 
            fade 
            speed={1} 
          />
          
          <Moon scrollY={scrollY} />
        </Canvas>
      </Suspense>
      {/* Dynamic Overlay to help the moon blend with content */}
      <div className="absolute inset-0 bg-gradient-to-b from-slate-950/10 via-transparent to-slate-950/80 pointer-events-none"></div>
    </div>
  );
};

export default Moon3D;
