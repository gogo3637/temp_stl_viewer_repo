import React, { useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';

interface GizmoAxisProps {
  direction: THREE.Vector3;
  color: string;
  label: string;
  onAxisClick?: (axis: string) => void;
}

const GizmoAxis: React.FC<GizmoAxisProps> = ({ direction, color, label, onAxisClick }) => {
  const [hovered, setHovered] = useState(false);
  const meshRef = useRef<THREE.Group>(null);

  // Calculate proper rotation for cylinder to align with direction
  const getShaftRotation = () => {
    if (direction.x !== 0) return [0, 0, Math.PI / 2] as const; // X-axis
    if (direction.z !== 0) return [Math.PI / 2, 0, 0] as const; // Z-axis
    return [0, 0, 0] as const; // Y-axis (default orientation)
  };

  const getTipRotation = () => {
    if (direction.x !== 0) return [0, 0, -Math.PI / 2] as const; // X-axis
    if (direction.y !== 0) return [0, 0, 0] as const; // Y-axis (default)
    return [Math.PI / 2, 0, 0] as const; // Z-axis
  };

  return (
    <group 
      ref={meshRef}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onClick={() => onAxisClick?.(label)}
    >
      {/* Axis shaft - cylinder instead of box for better look */}
      <mesh 
        position={direction.clone().multiplyScalar(0.4)}
        rotation={getShaftRotation()}
      >
        <cylinderGeometry args={[0.02, 0.02, 0.8, 8]} />
        <meshLambertMaterial color={hovered ? '#ffffff' : color} />
      </mesh>
      
      {/* Axis tip - cone */}
      <mesh 
        position={direction.clone().multiplyScalar(0.9)}
        rotation={getTipRotation()}
      >
        <coneGeometry args={[0.05, 0.2, 8]} />
        <meshLambertMaterial color={hovered ? '#ffffff' : color} />
      </mesh>
      
      {/* Axis label */}
      <Text
        position={direction.clone().multiplyScalar(1.15)}
        fontSize={0.12}
        color={hovered ? '#ffffff' : color}
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.01}
        outlineColor="#000000"
      >
        {label}
      </Text>
    </group>
  );
};

interface ViewportGizmoProps {
  onAxisClick?: (axis: string) => void;
  mainCamera?: THREE.Camera | null;
}

export const ViewportGizmo: React.FC<ViewportGizmoProps> = ({ onAxisClick, mainCamera }) => {
  const gizmoRef = useRef<THREE.Group>(null);
  const axesRef = useRef<THREE.Group>(null);
  const centerRef = useRef<THREE.Mesh>(null);
  const { camera, size } = useThree();
  const [centerHovered, setCenterHovered] = useState(false);
  const [fixedPosition, setFixedPosition] = useState(new THREE.Vector3());
  
  const handleAxisClick = (axis: string) => {
    onAxisClick?.(axis);
    
    // Animate camera to axis view
    if (camera && gizmoRef.current) {
      const distance = camera.position.distanceTo(new THREE.Vector3(0, 0, 0));
      let targetPosition: THREE.Vector3;
      
      switch(axis) {
        case 'X':
          targetPosition = new THREE.Vector3(distance, 0, 0);
          break;
        case 'Y':
          targetPosition = new THREE.Vector3(0, distance, 0);
          break;
        case 'Z':
          targetPosition = new THREE.Vector3(0, 0, distance);
          break;
        default:
          targetPosition = new THREE.Vector3(distance, distance, distance);
      }
      
      // Smooth camera transition (basic implementation)
      camera.position.lerp(targetPosition, 0.1);
      camera.lookAt(0, 0, 0);
      camera.updateProjectionMatrix();
    }
  };

  const handleCenterClick = () => {
    onAxisClick?.('center');
    
    // Reset to isometric view
    if (camera) {
      const distance = 10; // Fixed distance for consistency
      camera.position.set(distance, distance, distance);
      camera.lookAt(0, 0, 0);
      camera.updateProjectionMatrix();
    }
  };
  
  useFrame(() => {
    if (axesRef.current && mainCamera) {
      // 메인 카메라 방향에 따라 축만 회전
      axesRef.current.quaternion.copy(mainCamera.quaternion).invert();
    }
  });

  return (
    <group position={[0, 0, 0]} scale={1.5}>
      {/* Fixed center sphere - NEVER MOVES */}
      <mesh 
        ref={centerRef}
        position={[0, 0, 0]}
        onPointerEnter={() => setCenterHovered(true)}
        onPointerLeave={() => setCenterHovered(false)}
        onClick={handleCenterClick}
      >
        <sphereGeometry args={[0.08, 16, 16]} />
        <meshLambertMaterial 
          color={centerHovered ? '#ffffff' : '#666666'}
        />
      </mesh>
      
      {/* Rotating axes - ONLY THESE ROTATE */}
      <group ref={axesRef}>
        <GizmoAxis
          direction={new THREE.Vector3(1, 0, 0)}
          color="#ffaaaa"
          label="X"
          onAxisClick={handleAxisClick}
        />
        <GizmoAxis
          direction={new THREE.Vector3(0, 1, 0)}
          color="#00ff00"
          label="Y"
          onAxisClick={handleAxisClick}
        />
        <GizmoAxis
          direction={new THREE.Vector3(0, 0, 1)}
          color="#0000ff"
          label="Z"
          onAxisClick={handleAxisClick}
        />
      </group>
    </group>
  );
};