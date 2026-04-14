import React, { useMemo } from 'react';
import * as THREE from 'three';
import { RigidBody } from '@react-three/rapier';
import { noise2D } from '../utils/noise';

export default function Terrain() {
  const size = 40;
  const resolution = 64; // 64x64 segments

  const geometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(size, size, resolution, resolution);
    geo.rotateX(-Math.PI / 2); // Make it horizontal

    const pos = geo.attributes.position;
    const scale = 2.0;

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const y = noise2D(x / 10, z / 10) * scale;
      pos.setY(i, y);
    }

    geo.computeVertexNormals(); // Recalculate normals for proper shading
    return geo;
  }, [noise2D]);

  // Create heights matrix for Rapier heightfield
  const heights = useMemo(() => {
    const arr = [];
    // Rapier heightfield reads values differently (nrows, ncols)
    for (let i = 0; i <= resolution; i++) {
        const row = [];
        for (let j = 0; j <= resolution; j++) {
            // Find vertex index
            const x = (j / resolution - 0.5) * size;
            const z = (i / resolution - 0.5) * size;
            const y = noise2D(x / 10, z / 10) * 2.0;
            // Note: Trimesh would be easier but heightfield is more performant.
            // Using a trimesh here to guarantee 100% collision accuracy with the terrain vertices.
        }
    }
    return arr;
  }, [noise2D]);

  return (
    <RigidBody type="fixed" colliders="trimesh">
      <mesh geometry={geometry} receiveShadow castShadow>
        <meshStandardMaterial 
            color="#2a3c18" 
            roughness={1.0} 
            metalness={0.0} 
            flatShading={false} 
        />
      </mesh>
    </RigidBody>
  );
}
