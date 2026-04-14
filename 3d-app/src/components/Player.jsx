import React, { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { RigidBody, CapsuleCollider } from '@react-three/rapier';
import { useKeyboardControls } from '@react-three/drei';
import * as THREE from 'three';

export default function Player({ position }) {
  const rb = useRef();
  const { camera } = useThree();
  const [, getKeys] = useKeyboardControls();
  
  if (!window.globalPlayerPos) {
    window.globalPlayerPos = new THREE.Vector3();
  }
  
  const mouse = useRef({ x: 0, y: 0 });
  const euler = useRef(new THREE.Euler(0, 0, 0, 'YXZ'));
  const speed = 7.0;

  React.useEffect(() => {
    const onMouseMove = (e) => {
      if (document.pointerLockElement) {
        mouse.current.x -= e.movementX * 0.002;
        mouse.current.y -= e.movementY * 0.002;
        mouse.current.y = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, mouse.current.y));
      }
    };
    
    document.addEventListener('mousemove', onMouseMove);
    return () => document.removeEventListener('mousemove', onMouseMove);
  }, []);

  React.useEffect(() => {
    const onClick = () => document.body.requestPointerLock();
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  useFrame(() => {
    if (!rb.current) return;

    // Movement
    const keys = getKeys();
    const velocity = rb.current.linvel();
    const pos = rb.current.translation();

    // Camera Rotation
    euler.current.x = mouse.current.y;
    euler.current.y = mouse.current.x;
    camera.quaternion.setFromEuler(euler.current);
    camera.position.set(pos.x, pos.y + 0.8, pos.z); // Eye level

    // Share position with shaders
    window.globalPlayerPos.set(pos.x, pos.y, pos.z);

    // Physics movement direction
    const direction = new THREE.Vector3();
    const frontVector = new THREE.Vector3(
      0,
      0,
      (keys.backward ? 1 : 0) - (keys.forward ? 1 : 0)
    );
    const sideVector = new THREE.Vector3(
      (keys.left ? 1 : 0) - (keys.right ? 1 : 0),
      0,
      0
    );

    direction
      .subVectors(frontVector, sideVector)
      .normalize()
      .multiplyScalar(speed)
      .applyEuler(camera.rotation);

    // Apply movement
    rb.current.setLinvel({ x: direction.x, y: velocity.y, z: direction.z }, true);

    // Jump
    const ray = new THREE.Raycaster(new THREE.Vector3(pos.x, pos.y, pos.z), new THREE.Vector3(0, -1, 0), 0, 1.2);
    // Rough grounded check via velocity
    if (keys.jump && Math.abs(velocity.y) < 0.1) {
      rb.current.setLinvel({ x: velocity.x, y: 6.0, z: velocity.z }, true);
    }
  });

  return (
    <RigidBody 
      ref={rb} 
      position={position} 
      colliders={false} 
      enabledRotations={[false, false, false]} 
      linearDamping={1} 
      mass={1}
    >
      <CapsuleCollider args={[0.5, 0.5]} />
    </RigidBody>
  );
}
