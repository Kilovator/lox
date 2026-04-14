import React, { Suspense } from 'react';
import Terrain from './Terrain';
import { Grass } from './Grass';
import Tree from './Tree';
import Player from './Player';
import { RigidBody } from '@react-three/rapier';

export default function MainScene({ params }) {
  const numTrees = 15;
  const trees = [];
  
  // Deterministic-ish random for trees
  for(let i=0; i<numTrees; i++){
    const x = Math.sin(i * 12.5) * 15;
    const z = Math.cos(i * 18.2) * 15;
    trees.push({ key: i, position: [x, 0, z] }); // y will be calculated in Tree
  }

  return (
    <Suspense fallback={null}>
      <Terrain />
      <Grass count={params.grassDensity} bounds={40} params={params} />
      
      {trees.map((t) => (
        <Tree key={t.key} position={t.position} params={params} />
      ))}
      
      <Player position={[0, 10, 0]} />
      
      {/* Boundaries to avoid falling off world */}
      <RigidBody position={[0, -2, 21]} type="fixed" colliders="cuboid">
         <mesh><boxGeometry args={[40, 5, 2]} /><meshStandardMaterial transparent opacity={0} /></mesh>
      </RigidBody>
      <RigidBody position={[0, -2, -21]} type="fixed" colliders="cuboid">
         <mesh><boxGeometry args={[40, 5, 2]} /><meshStandardMaterial transparent opacity={0} /></mesh>
      </RigidBody>
      <RigidBody position={[21, -2, 0]} type="fixed" colliders="cuboid">
         <mesh><boxGeometry args={[2, 5, 40]} /><meshStandardMaterial transparent opacity={0} /></mesh>
      </RigidBody>
      <RigidBody position={[-21, -2, 0]} type="fixed" colliders="cuboid">
         <mesh><boxGeometry args={[2, 5, 40]} /><meshStandardMaterial transparent opacity={0} /></mesh>
      </RigidBody>

    </Suspense>
  );
}
