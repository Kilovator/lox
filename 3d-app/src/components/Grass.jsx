import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { noise2D } from '../utils/noise';

// Custom Shader for Grass
export const grassVertexShader = `
  uniform float uTime;
  uniform float uWindSpeed;
  uniform vec3 uPlayerPos;
  attribute float randomSeed;
  varying vec2 vUv;
  varying float vElevation;

  void main() {
    vUv = uv;
    
    // Instance Matrix transformations
    vec4 localPosition = vec4(position, 1.0);
    vec4 instanceLocalPosition = instanceMatrix * localPosition;
    vec4 worldPosition = modelMatrix * instanceLocalPosition;

    // Wind effect based on time, position and specific seed
    float windForce = sin(uTime * 1.5 + worldPosition.x * 0.5 + worldPosition.z * 0.5 + randomSeed) * uWindSpeed;
    
    // Only sway the top of the grass (y > 0)
    float swayMultiplier = pow(max(0.0, position.y), 1.5);
    worldPosition.x += windForce * swayMultiplier * 0.2;
    worldPosition.z += cos(uTime * 1.2 + randomSeed) * uWindSpeed * swayMultiplier * 0.15;
    
    // Interactive Physics: Bend aggressively away from player
    float dist = length(worldPosition.xz - uPlayerPos.xz);
    float radius = 3.5; // Massive interaction radius
    
    if (dist < radius) {
        float pushStrength = pow(1.0 - (dist / radius), 2.0); // smooth quadratical falloff
        vec2 dir = worldPosition.xz - uPlayerPos.xz;
        if (length(dir) == 0.0) {
            dir = vec2(1.0, 0.0);
        } else {
            dir = normalize(dir);
        }
        
        // Apply violent push away radially
        worldPosition.x += dir.x * pushStrength * swayMultiplier * 3.0;
        worldPosition.z += dir.y * pushStrength * swayMultiplier * 3.0;
        // Flatten it straight to earth when stepped directly
        worldPosition.y *= max(0.1, 1.0 - pushStrength * swayMultiplier * 0.9);
    }
    
    vElevation = worldPosition.y;

    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

export const grassFragmentShader = `
  varying vec2 vUv;
  varying float vElevation;
  
  void main() {
    // Richer, more realistic grass green gradient
    vec3 bottomColor = vec3(0.02, 0.15, 0.02); // Deep shadow green
    vec3 topColor = mix(vec3(0.2, 0.6, 0.1), vec3(0.4, 0.75, 0.15), vElevation * 0.2); // Vibrant sunlit green
    
    // Gradient based on UV Y
    vec3 color = mix(bottomColor, topColor, vUv.y);
    
    // Add subtle brownish dead grass tint sometimes using vElevation hash
    float noise = fract(sin(dot(vec2(vElevation, vElevation), vec2(12.9898,78.233))) * 43758.5453);
    if(noise > 0.8) {
       color = mix(color, vec3(0.4, 0.4, 0.1), 0.3 * vUv.y);
    }

    // Simulate ambient occlusion for grass base
    float ao = mix(0.1, 1.0, vUv.y);
    color *= ao;
    
    gl_FragColor = vec4(color, 1.0);
  }
`;

export function Grass({ count = 50000, bounds = 40, params }) {
  const meshRef = useRef();
  const materialRef = useRef();

  // Geometry: A more organic volumetric blade of grass using a tapered cone
  const geometry = useMemo(() => {
    // Top radius 0.01, Base radius 0.06, height 1.2
    const geo = new THREE.ConeGeometry(0.04, 1.2, 3, 4);
    geo.translate(0, 0.6, 0); // Move origin to bottom
    // We add random seed as custom attribute for wind variance
    const seeds = new Float32Array(count);
    for(let i=0; i<count; i++) seeds[i] = Math.random() * 100.0;
    geo.setAttribute('randomSeed', new THREE.InstancedBufferAttribute(seeds, 1));
    return geo;
  }, [count]);

  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uWindSpeed: { value: 1.0 },
    uPlayerPos: { value: new THREE.Vector3(0, -100, 0) }
  }), []);

  // Set up instances
  React.useLayoutEffect(() => {
    if (!meshRef.current) return;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < count; i++) {
        // Random position within bounds
        const x = (Math.random() - 0.5) * bounds;
        const z = (Math.random() - 0.5) * bounds;
        
        // Match height to procedural terrain height (assuming terrain is same logic)
        const scale = 2;
        const y = noise2D(x / 10, z / 10) * scale;
        
        // Random scale and rotation
        dummy.position.set(x, y, z);
        dummy.rotation.y = Math.random() * Math.PI * 2;
        
        // Randomly tilt
        dummy.rotation.x = (Math.random() - 0.5) * 0.2;
        dummy.rotation.z = (Math.random() - 0.5) * 0.2;
        
        const scaleRandom = 0.5 + Math.random() * 0.7;
        dummy.scale.set(scaleRandom, scaleRandom, scaleRandom);
        
        dummy.updateMatrix();
        meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  }, [count, bounds]);
  useFrame((state) => {
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value = state.clock.elapsedTime;
      materialRef.current.uniforms.uWindSpeed.value = params.windSpeed;
      if (window.globalPlayerPos) {
        materialRef.current.uniforms.uPlayerPos.value.set(
            window.globalPlayerPos.x, 
            window.globalPlayerPos.y, 
            window.globalPlayerPos.z
        );
      }
    }
  });

  return (
    <instancedMesh key={count} ref={meshRef} args={[geometry, null, count]} castShadow receiveShadow>
      <shaderMaterial
        ref={materialRef}
        vertexShader={grassVertexShader}
        fragmentShader={grassFragmentShader}
        uniforms={uniforms}
        side={THREE.DoubleSide}
      />
    </instancedMesh>
  );
}
