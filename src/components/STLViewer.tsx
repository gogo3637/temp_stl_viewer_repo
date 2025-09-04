import React, { useRef, useEffect, useState } from 'react';
import { Canvas, useThree, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { STLGeometry } from '../utils/stlLoader';
import { ViewportGizmo } from './ViewportGizmo';

interface STLMeshProps {
  stlData: STLGeometry | null;
  renderMode: 'surface' | 'edge';
  fileId: string;
  onTransformUpdate: (fileId: string, position: [number, number, number], rotation: [number, number, number], scale: [number, number, number]) => void;
}

const STLMesh: React.FC<STLMeshProps> = ({ stlData, renderMode, fileId, onTransformUpdate }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const { camera, scene } = useThree();
  
  useEffect(() => {
    if (stlData && meshRef.current) {
      const { geometry, boundingBox } = stlData;
      
      // Center the geometry
      const center = boundingBox.getCenter(new THREE.Vector3());
      geometry.translate(-center.x, -center.y, -center.z);
      
      // Set up camera to view the entire object
      const size = boundingBox.getSize(new THREE.Vector3());
      const maxDim = Math.max(size.x, size.y, size.z);
      const distance = maxDim * 2;
      
      camera.position.set(distance, distance, distance);
      camera.lookAt(0, 0, 0);
      camera.updateProjectionMatrix();
    }
  }, [stlData, camera, scene]);

  // Real-time transformation tracking - track camera transform instead
  useFrame(({ camera }) => {
    if (onTransformUpdate) {
      const position: [number, number, number] = [camera.position.x, camera.position.y, camera.position.z];
      const rotation: [number, number, number] = [
        THREE.MathUtils.radToDeg(camera.rotation.x),
        THREE.MathUtils.radToDeg(camera.rotation.y), 
        THREE.MathUtils.radToDeg(camera.rotation.z)
      ];
      const scale: [number, number, number] = [1, 1, 1]; // Camera doesn't scale
      
      onTransformUpdate(fileId, position, rotation, scale);
    }
  });
  
  if (!stlData) return null;
  
  return (
    <mesh ref={meshRef} geometry={stlData.geometry}>
      <meshLambertMaterial 
        color="#474a4dff" 
        side={THREE.DoubleSide}
        wireframe={renderMode === 'edge'}
      />
    </mesh>
  );
};

interface STLViewerProps {
  stlData: STLGeometry | null;
  renderMode: 'surface' | 'edge';
  fileId: string;
  onTransformUpdate: (fileId: string, position: [number, number, number], rotation: [number, number, number], scale: [number, number, number]) => void;
  className?: string;
}

// 메인 뷰어에서 카메라 정보를 추출하는 컴포넌트
const CameraTracker: React.FC<{ onCameraUpdate: (camera: THREE.Camera) => void }> = ({ onCameraUpdate }) => {
  const { camera } = useThree();
  
  useFrame(() => {
    onCameraUpdate(camera);
  });
  
  return null;
};

// 완전히 고정된 기즈모 오버레이
const FixedGizmoOverlay: React.FC<{ 
  stlData: STLGeometry | null;
  mainCamera: THREE.Camera | null;
  onAxisClick?: (axis: string) => void;
}> = ({ stlData, mainCamera, onAxisClick }) => {
  if (!stlData) return null;
  
  return (
    <div style={{
      position: 'absolute',
      left: '20px',
      bottom: '20px',
      width: '200px',
      height: '200px',
      zIndex: 9999,
      pointerEvents: 'auto',
      backgroundColor: 'transparent'
    }}>
      <Canvas
        camera={{ 
          fov: 45, 
          near: 0.1, 
          far: 1000, 
          position: [0, 0, 5] 
        }}
        style={{ 
          width: '100%', 
          height: '100%',
          background: 'transparent'
        }}
      >
        <ambientLight intensity={0.6} />
        <ViewportGizmo onAxisClick={onAxisClick} mainCamera={mainCamera} />
      </Canvas>
    </div>
  );
};

export const STLViewer: React.FC<STLViewerProps> = ({ stlData, renderMode, fileId, onTransformUpdate, className = '' }) => {
  const [mainCamera, setMainCamera] = useState<THREE.Camera | null>(null);

  const handleAxisClick = (axis: string) => {
    console.log(`Axis clicked: ${axis}`);
    // You can add more sophisticated axis click handling here
  };

  const handleCameraUpdate = (camera: THREE.Camera) => {
    setMainCamera(camera);
  };

  return (
    <div className={`stl-viewer ${className}`} style={{ width: '100%', height: '600px', position: 'relative' }}>
      <Canvas
        camera={{ 
          fov: 45, 
          near: 0.1, 
          far: 1000, 
          position: [5, 5, 5] 
        }}
        style={{ background: '#f5f5f5' }}
      >
        <ambientLight intensity={0.4} />
        <directionalLight 
          position={[10, 10, 5]} 
          intensity={1}
          castShadow
        />
        <directionalLight 
          position={[-10, -10, -5]} 
          intensity={0.5}
        />
        
        <STLMesh stlData={stlData} renderMode={renderMode} fileId={fileId} onTransformUpdate={onTransformUpdate} />
        <CameraTracker onCameraUpdate={handleCameraUpdate} />
        
        <OrbitControls 
          enableDamping
          dampingFactor={0.05}
          screenSpacePanning={false}
          minDistance={1}
          maxDistance={1000}
          maxPolarAngle={Math.PI}
        />
      </Canvas>
      
      {/* 완전히 고정된 기즈모 오버레이 */}
      <FixedGizmoOverlay stlData={stlData} mainCamera={mainCamera} onAxisClick={handleAxisClick} />
    </div>
  );
};