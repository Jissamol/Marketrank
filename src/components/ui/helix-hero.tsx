'use client';

import { Canvas, useFrame } from "@react-three/fiber";
import { Bloom, EffectComposer } from "@react-three/postprocessing";
import { KernelSize } from "postprocessing";
import React, { useMemo, useRef, type ReactNode } from "react";
import * as THREE from "three";
import BlurEffect from "react-progressive-blur";

interface HelixRingsProps {
  levelsUp?: number;
  levelsDown?: number;
  stepY?: number;
  rotationStep?: number;
}

const HelixRings: React.FC<HelixRingsProps> = ({
  levelsUp = 12,
  levelsDown = 12,
  stepY = 0.85,
  rotationStep = Math.PI / 16,
}) => {
  const groupRef = useRef<THREE.Group>(null!);

  useFrame((state) => {
    if (groupRef.current) {
      // Smooth continuous rotation
      groupRef.current.rotation.y += 0.005;
      // Slight floating motion
      groupRef.current.position.y = Math.sin(state.clock.elapsedTime) * 0.2;
    }
  });

  const ringGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    const radius = 0.35;
    shape.absarc(0, 0, radius, 0, Math.PI * 2, false);
    const depth = 10;
    const extrudeSettings = {
      depth,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.05,
      bevelSegments: 4,
      curveSegments: 64,
    };
    const geometry = new THREE.ExtrudeGeometry(shape, extrudeSettings);
    geometry.translate(0, 0, -depth / 2);
    return geometry;
  }, []);

  const elements = useMemo(() => {
    const items = [];
    for (let i = -levelsDown; i <= levelsUp; i++) {
      items.push({ id: `ring-${i}`, y: i * stepY, rotation: i * rotationStep });
    }
    return items;
  }, [levelsUp, levelsDown, stepY, rotationStep]);

  return (
    <group scale={1.2} position={[6, 0, 0]} ref={groupRef}>
      {elements.map((el) => (
        <mesh 
          key={el.id} 
          geometry={ringGeometry} 
          position={[0, el.y, 0]} 
          rotation={[0, Math.PI / 2 + el.rotation, 0]}
        >
          <meshPhysicalMaterial 
            color="#6c3ff5" // Matched to your UI Purple
            metalness={0.8} 
            roughness={0.2} 
            emissive="#6c3ff5"
            emissiveIntensity={0.5}
            iridescence={1} 
          />
        </mesh>
      ))}
    </group>
  );
};

export const HeroWrapper: React.FC<{ children: ReactNode }> = ({ children }) => {
  return (
    <section className="relative min-h-screen w-full bg-[#0a0a0a] overflow-x-hidden">
      {/* Background Layer */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <Canvas 
          orthographic 
          shadows 
          camera={{ zoom: 60, position: [0, 0, 7], near: 0.1, far: 1000 }} 
          gl={{ antialias: true }} 
          style={{ background: "#0a0a0a" }}
        >
          <hemisphereLight color={"#6c3ff5"} groundColor={"#0a0a0a"} intensity={1.5} />
          <directionalLight position={[10, 10, 5]} intensity={2} color={"#ffffff"} />
          <HelixRings />
          <EffectComposer multisampling={8}>
            <Bloom kernelSize={3} luminanceThreshold={0.1} luminanceSmoothing={0.4} intensity={0.8} />
            <Bloom kernelSize={KernelSize.HUGE} luminanceThreshold={0.1} intensity={0.4} />
          </EffectComposer>
        </Canvas>
      </div>

      {/* Content Layer */}
      <div className="relative z-10 w-full">
        {children}
      </div>

      {/* Blend Overlays */}
      <BlurEffect className="fixed inset-x-0 bottom-0 h-1/4 bg-gradient-to-t from-[#0a0a0a] to-transparent pointer-events-none z-20" position="bottom" intensity={40} />
      <BlurEffect className="fixed inset-x-0 top-0 h-1/4 bg-gradient-to-b from-[#0a0a0a] to-transparent pointer-events-none z-20" position="top" intensity={40} />
    </section>
  );
};