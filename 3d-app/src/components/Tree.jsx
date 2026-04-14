import React, { useRef, useMemo } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { noise2D } from '../utils/noise';
import { RigidBody } from '@react-three/rapier';

const leafVertexShader = `
  uniform float uTime;
  uniform float uWindSpeed;
  attribute float randomSeed;
  varying vec2 vUv;
  
  void main() {
    vUv = uv;
    vec4 localPosition = vec4(position, 1.0);
    // Apply instance offset relative to mesh
    vec4 instanceLocalPosition = instanceMatrix * localPosition;
    // Apply group/mesh world position
    vec4 worldPosition = modelMatrix * instanceLocalPosition;

    // Wind sway 
    float wind = sin(uTime * 2.0 + worldPosition.x + worldPosition.y + randomSeed) * uWindSpeed;
    
    // Deform leaves
    worldPosition.x += wind * 0.1;
    worldPosition.y += cos(uTime * 1.5 + randomSeed) * uWindSpeed * 0.05;

    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const leafFragmentShader = `
  varying vec2 vUv;
  void main() {
    // Photorealistic green variations
    vec3 color1 = vec3(0.05, 0.25, 0.05); // dark edge
    vec3 color2 = vec3(0.15, 0.55, 0.08); // vibrant green center
    vec3 color = mix(color1, color2, vUv.y);
    
    // Fake SSS (Subsurface scattering) / sunlight glow
    float glow = pow(vUv.y, 2.0) * 0.15;
    color += vec3(0.1, 0.2, 0.0) * glow;
    
    gl_FragColor = vec4(color, 1.0);
  }
`;

export default function Tree({ position, params }) {
  const trunkRef = useRef();
  const leavesRef = useRef();
  const materialRef = useRef();
  const defaultY = position[1];

  // Determine actual Y position on the terrain
  const x = position[0];
  const z = position[2];
  const y = useMemo(() => noise2D(x / 10, z / 10) * 2.0, [x, z]);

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

  // Instances for leaves: realistic scattered branches looking
  const leavesCount = 200; 
  const leavesGeometry = useMemo(() => {
      const geo = new THREE.SphereGeometry(1.0, 8, 8); 
      const seeds = new Float32Array(leavesCount);
      for(let i=0; i<leavesCount; i++) seeds[i] = Math.random() * 100.0;
      geo.setAttribute('randomSeed', new THREE.InstancedBufferAttribute(seeds, 1));
      return geo;
  }, []);

  const uniforms = useMemo(() => ({
      uTime: { value: 0 },
      uWindSpeed: { value: 1.0 }
  }), []);

  React.useLayoutEffect(() => {
    if (!leavesRef.current) return;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < leavesCount; i++) {
        // Distribute to simulate a tall, organic layered canopy
        const r = Math.random() * 2.2; 
        const theta = Math.random() * Math.PI * 2.0;
        const heightNorm = Math.random(); // 0 to 1
        
        // Shape: wider at bottom, narrower at top (like a cone/egg)
        const radiusAtHeight = r * (1.0 - heightNorm * 0.4); 
        
        const lx = radiusAtHeight * Math.cos(theta);
        const ly = 2.5 + heightNorm * 3.5; // Spread vertically across trunk length
        const lz = radiusAtHeight * Math.sin(theta);

        dummy.position.set(lx, ly, lz);
        
        // Random organic rotation
        dummy.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
        
        // Flatten the individual spheres to look like leaf clusters
        dummy.scale.set(0.6 + Math.random() * 0.4, 0.2 + Math.random() * 0.2, 0.6 + Math.random() * 0.4);
        
        dummy.updateMatrix();
        leavesRef.current.setMatrixAt(i, dummy.matrix);
    }
    leavesRef.current.instanceMatrix.needsUpdate = true;
  }, []);

  useFrame((state) => {
      if (materialRef.current) {
          materialRef.current.uniforms.uTime.value = state.clock.elapsedTime;
          materialRef.current.uniforms.uWindSpeed.value = params.windSpeed;
      }
  });

  return (
    <group position={[x, y, z]}>
      {/* Bark Rigidbody (so player can bump into trees) */}
      <RigidBody type="fixed" colliders="hull">
        <mesh ref={trunkRef} geometry={trunkGeometry} castShadow receiveShadow>
          <meshStandardMaterial color="#4A3B2C" roughness={0.9} />
        </mesh>
      </RigidBody>

      {/* Leaves */}
      <instancedMesh ref={leavesRef} args={[leavesGeometry, null, leavesCount]} castShadow receiveShadow>
         <shaderMaterial
            ref={materialRef}
            vertexShader={leafVertexShader}
            fragmentShader={leafFragmentShader}
            uniforms={uniforms}
            side={THREE.DoubleSide}
          />
      </instancedMesh>
    </group>
  );
}
