import React, { useRef, useMemo } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { noise2D, getHeight } from '../utils/noise';
import { RigidBody } from '@react-three/rapier';

export default function Tree({ position, params }) {
  const trunkRef = useRef();
  const leavesRef = useRef();
  const defaultY = position[1];

  // Determine actual Y position on the terrain
  const x = position[0];
  const z = position[2];
  const y = getHeight(x, z);

  // Bark Geometry with displacement
  const trunkGeometry = useMemo(() => {
    const geo = new THREE.CylinderGeometry(0.3, 0.5, 4, 8, 4);
    geo.translate(0, 2, 0); // move base to 0
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
        const px = pos.getX(i);
        const py = pos.getY(i);
        const pz = pos.getZ(i);
        const noise = noise2D(px * 5, py * 5);
        // distort bark slightly
        pos.setX(i, px + noise * 0.05);
        pos.setZ(i, pz + noise * 0.05);
    }
    geo.computeVertexNormals();
    return geo;
  }, [noise2D]);

  // Generate a procedural leaf branch texture using Canvas
  const leafTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    
    // Base shape (ellipse)
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(64, 64, 50, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Add jagged leaf edges by cutting out circles
    ctx.globalCompositeOperation = 'destination-out';
    for(let i = 0; i < 20; i++) {
       const theta = Math.random() * Math.PI * 2;
       const r = 40 + Math.random() * 20;
       ctx.beginPath();
       ctx.arc(64 + Math.cos(theta) * r, 64 + Math.sin(theta) * r, 8 + Math.random() * 15, 0, Math.PI * 2);
       ctx.fill();
    }
    
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }, []);

  // Instances for leaves: planar branches
  const leavesCount = 150; 
  const leavesGeometry = useMemo(() => {
      // Use double-sided planes for true leafy look
      const geo = new THREE.PlaneGeometry(3.5, 3.5); 
      // Translate so origin is at base of branch
      geo.translate(1.0, 0, 0);
      return geo;
  }, []);

  React.useLayoutEffect(() => {
    if (!leavesRef.current) return;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < leavesCount; i++) {
        // Distribute to simulate a tall, organic layered canopy
        const r = Math.random() * 2.5; 
        const theta = Math.random() * Math.PI * 2.0;
        const heightNorm = Math.pow(Math.random(), 0.6); // bias towards bottom
        
        // Shape: wider at bottom, narrower at top (like a cone/egg)
        const radiusAtHeight = r * (1.0 - heightNorm * 0.7); 
        
        const lx = radiusAtHeight * Math.cos(theta);
        const ly = 3.0 + heightNorm * 5.5; // Spread vertically across trunk length
        const lz = radiusAtHeight * Math.sin(theta);

        dummy.position.set(lx, ly, lz);
        
        // Point branches outward and slightly upward
        dummy.rotation.set(
           Math.random() * 0.4, // slight pitch
           theta + Math.PI,     // face outward
           (Math.random() - 0.5) * 0.2 // roll
        );
        
        // Random scale
        const scale = 0.8 + Math.random() * 0.6;
        dummy.scale.set(scale, scale, scale);
        
        dummy.updateMatrix();
        leavesRef.current.setMatrixAt(i, dummy.matrix);
    }
    leavesRef.current.instanceMatrix.needsUpdate = true;
  }, []);

  return (
    <group position={[x, y, z]}>
      <RigidBody type="fixed" colliders="hull">
        <mesh ref={trunkRef} geometry={trunkGeometry} castShadow receiveShadow>
          <meshStandardMaterial color="#3E2723" roughness={0.9} />
        </mesh>
      </RigidBody>
      
      <instancedMesh ref={leavesRef} args={[leavesGeometry, null, leavesCount]} castShadow receiveShadow>
        <meshStandardMaterial 
          alphaMap={leafTexture}
          alphaTest={0.4}
          color="#1e7b23"
          roughness={0.6}
          side={THREE.DoubleSide}
        />
      </instancedMesh>
    </group>
  );
}
