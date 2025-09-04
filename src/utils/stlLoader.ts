import * as THREE from 'three';

export interface STLGeometry {
  geometry: THREE.BufferGeometry;
  boundingBox: THREE.Box3;
}

export class STLLoader {
  private static parseASCII(data: string): THREE.BufferGeometry {
    const patternFace = /facet\s+normal\s+([-+]?\d*\.?\d+(?:[eE][-+]?\d+)?)\s+([-+]?\d*\.?\d+(?:[eE][-+]?\d+)?)\s+([-+]?\d*\.?\d+(?:[eE][-+]?\d+)?)\s+outer\s+loop\s+vertex\s+([-+]?\d*\.?\d+(?:[eE][-+]?\d+)?)\s+([-+]?\d*\.?\d+(?:[eE][-+]?\d+)?)\s+([-+]?\d*\.?\d+(?:[eE][-+]?\d+)?)\s+vertex\s+([-+]?\d*\.?\d+(?:[eE][-+]?\d+)?)\s+([-+]?\d*\.?\d+(?:[eE][-+]?\d+)?)\s+([-+]?\d*\.?\d+(?:[eE][-+]?\d+)?)\s+vertex\s+([-+]?\d*\.?\d+(?:[eE][-+]?\d+)?)\s+([-+]?\d*\.?\d+(?:[eE][-+]?\d+)?)\s+([-+]?\d*\.?\d+(?:[eE][-+]?\d+)?)\s+endloop\s+endfacet/g;
    
    const vertices: number[] = [];
    const normals: number[] = [];
    
    let result;
    while ((result = patternFace.exec(data)) !== null) {
      const normalX = parseFloat(result[1]);
      const normalY = parseFloat(result[2]);
      const normalZ = parseFloat(result[3]);
      
      const v1x = parseFloat(result[4]);
      const v1y = parseFloat(result[5]);
      const v1z = parseFloat(result[6]);
      
      const v2x = parseFloat(result[7]);
      const v2y = parseFloat(result[8]);
      const v2z = parseFloat(result[9]);
      
      const v3x = parseFloat(result[10]);
      const v3y = parseFloat(result[11]);
      const v3z = parseFloat(result[12]);
      
      vertices.push(v1x, v1y, v1z);
      vertices.push(v2x, v2y, v2z);
      vertices.push(v3x, v3y, v3z);
      
      normals.push(normalX, normalY, normalZ);
      normals.push(normalX, normalY, normalZ);
      normals.push(normalX, normalY, normalZ);
    }
    
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    
    return geometry;
  }
  
  private static parseBinary(buffer: ArrayBuffer): THREE.BufferGeometry {
    const reader = new DataView(buffer);
    const faces = reader.getUint32(80, true);
    
    let r = 84;
    const vertices: number[] = [];
    const normals: number[] = [];
    
    for (let face = 0; face < faces; face++) {
      const normalX = reader.getFloat32(r, true);
      const normalY = reader.getFloat32(r + 4, true);
      const normalZ = reader.getFloat32(r + 8, true);
      r += 12;
      
      for (let i = 1; i <= 3; i++) {
        const vertexX = reader.getFloat32(r, true);
        const vertexY = reader.getFloat32(r + 4, true);
        const vertexZ = reader.getFloat32(r + 8, true);
        r += 12;
        
        vertices.push(vertexX, vertexY, vertexZ);
        normals.push(normalX, normalY, normalZ);
      }
      
      r += 2; // attribute byte count
    }
    
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    
    return geometry;
  }
  
  static async loadFromFile(file: File): Promise<STLGeometry> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onload = () => {
        try {
          const result = reader.result;
          let geometry: THREE.BufferGeometry;
          
          if (typeof result === 'string') {
            geometry = this.parseASCII(result);
          } else if (result instanceof ArrayBuffer) {
            const view = new Uint8Array(result);
            const isBinary = view.slice(0, 5).every((byte, index) => 
              'solid'.charCodeAt(index) !== byte
            );
            
            if (isBinary) {
              geometry = this.parseBinary(result);
            } else {
              const text = new TextDecoder().decode(result);
              geometry = this.parseASCII(text);
            }
          } else {
            throw new Error('Unsupported file format');
          }
          
          geometry.computeBoundingBox();
          const boundingBox = geometry.boundingBox!;
          
          resolve({ geometry, boundingBox });
        } catch (error) {
          reject(error);
        }
      };
      
      reader.onerror = () => reject(new Error('File reading failed'));
      
      if (file.name.toLowerCase().endsWith('.stl')) {
        reader.readAsArrayBuffer(file);
      } else {
        reject(new Error('Invalid file format. Please select an STL file.'));
      }
    });
  }
}