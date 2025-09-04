import { STLGeometry } from '../utils/stlLoader';

export interface STLFile {
  id: string;
  name: string;
  size: number;
  data: STLGeometry;
  uploadedAt: Date;
  renderMode: 'surface' | 'edge';
}