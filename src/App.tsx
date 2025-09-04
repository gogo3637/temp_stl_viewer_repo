import React, { useState, useRef, useEffect } from 'react';
import { FileUpload } from './components/FileUpload';
import { STLViewer } from './components/STLViewer';
import { FileListSidebar } from './components/FileListSidebar';
import { STLLoader } from './utils/stlLoader';
import { STLFile } from './types/stl';
import './App.css';

const App: React.FC = () => {
  const [files, setFiles] = useState<STLFile[]>([]);
  const [selectedFileId, setSelectedFileId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showUpload, setShowUpload] = useState(false);
  const [meshTransforms, setMeshTransforms] = useState<{[key: string]: {position: [number, number, number], rotation: [number, number, number], scale: [number, number, number]}}>({});
  const fileInputRef = useRef<HTMLInputElement>(null);

  const selectedFile = files.find(file => file.id === selectedFileId) || null;

  const generateId = () => Math.random().toString(36).substr(2, 9);

  // Auto-load all STL files from data directory on startup  
  useEffect(() => {
    const loadDataFiles = async () => {
      setLoading(true);
      try {
        // Get list of STL files from server API
        const filesResponse = await fetch('/api/stl-files');
        if (!filesResponse.ok) {
          throw new Error('Failed to fetch STL file list');
        }
        
        const stlFileNames: string[] = await filesResponse.json();
        console.log('Available STL files:', stlFileNames);

        const loadedFiles: STLFile[] = [];
        let firstFileId: string | null = null;

        // Load each STL file found in the data directory
        for (const fileName of stlFileNames) {
          try {
            const response = await fetch(`/data/${fileName}`);
            if (response.ok) {
              const blob = await response.blob();
              const file = new File([blob], fileName, { type: 'application/octet-stream' });
              const data = await STLLoader.loadFromFile(file);
              
              const fileId = generateId();
              const newFile: STLFile = {
                id: fileId,
                name: fileName,
                size: blob.size,
                data,
                uploadedAt: new Date(),
                renderMode: 'surface'
              };
              
              loadedFiles.push(newFile);
              if (!firstFileId) {
                firstFileId = fileId;
              }
              console.log(`✅ Loaded: ${fileName}`);
            }
          } catch (fileError) {
            console.error(`Failed to load ${fileName}:`, fileError);
          }
        }

        // Set all files at once to avoid duplicates
        setFiles(loadedFiles);
        if (firstFileId) {
          setSelectedFileId(firstFileId);
        }
      } catch (error) {
        console.error('Error loading data files:', error);
      } finally {
        setLoading(false);
      }
    };

    // Only load files once on mount
    if (files.length === 0) {
      loadDataFiles();
    }
  }, []); // Empty dependency array ensures this runs only once

  const handleTransformUpdate = (fileId: string, position: [number, number, number], rotation: [number, number, number], scale: [number, number, number]) => {
    setMeshTransforms(prev => ({
      ...prev,
      [fileId]: { position, rotation, scale }
    }));
  };

  const handleFileSelect = async (file: File) => {
    setLoading(true);
    setError(null);
    
    try {
      const data = await STLLoader.loadFromFile(file);
      const newFile: STLFile = {
        id: generateId(),
        name: file.name,
        size: file.size,
        data,
        uploadedAt: new Date(),
        renderMode: 'surface'
      };
      
      setFiles(prev => [...prev, newFile]);
      setSelectedFileId(newFile.id);
      setShowUpload(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'STL 파일 로드 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const handleFileRemove = (fileId: string) => {
    setFiles(prev => prev.filter(file => file.id !== fileId));
    if (selectedFileId === fileId) {
      const remainingFiles = files.filter(file => file.id !== fileId);
      setSelectedFileId(remainingFiles.length > 0 ? remainingFiles[0].id : null);
    }
  };

  const handleAddFiles = () => {
    setShowUpload(true);
  };

  const handleCancelUpload = () => {
    setShowUpload(false);
    setError(null);
  };

  const handleRenderModeChange = (fileId: string, renderMode: 'surface' | 'edge') => {
    setFiles(prev => prev.map(file => 
      file.id === fileId ? { ...file, renderMode } : file
    ));
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>ZIZONE STL 뷰어</h1>
        <p>3D STL 파일을 업로드하고 확인하세요</p>
      </header>
      
      <div className="app-body">
        <FileListSidebar
          files={files}
          selectedFileId={selectedFileId}
          onFileSelect={setSelectedFileId}
          onFileRemove={handleFileRemove}
          onAddFiles={handleAddFiles}
          onRenderModeChange={handleRenderModeChange}
          meshTransforms={meshTransforms}
        />
        
        <main className="app-main">
          {showUpload && (
            <div className="upload-overlay">
              <div className="upload-modal">
                <div className="upload-header">
                  <h3>STL 파일 업로드</h3>
                  <button 
                    className="close-button"
                    onClick={handleCancelUpload}
                  >
                    ×
                  </button>
                </div>
                <FileUpload 
                  onFileSelect={handleFileSelect}
                  disabled={loading}
                />
                {loading && (
                  <div className="loading">
                    <p>STL 파일을 로드하는 중...</p>
                  </div>
                )}
                {error && (
                  <div className="error">
                    <p>{error}</p>
                  </div>
                )}
              </div>
            </div>
          )}
          
          {!selectedFile && files.length === 0 && !showUpload && (
            <div className="welcome-section">
              <div className="welcome-content">
                <svg width="64" height="64" fill="currentColor" viewBox="0 0 24 24" style={{ color: '#ccc', marginBottom: '1rem' }}>
                  <path d="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20Z"/>
                </svg>
                <h2>STL 뷰어에 오신 것을 환영합니다</h2>
                <p>왼쪽 사이드바에서 "추가" 버튼을 클릭하여 첫 번째 STL 파일을 업로드하세요.</p>
                <button 
                  className="primary-button"
                  onClick={handleAddFiles}
                >
                  파일 업로드 시작
                </button>
              </div>
            </div>
          )}
          
          {selectedFile && (
            <div className="viewer-section">
              <div className="viewer-header">
                <h2>{selectedFile.name}</h2>
                <div className="viewer-actions">
                  <span className="file-info-text">
                    {new Intl.NumberFormat().format(selectedFile.size)} bytes
                  </span>
                </div>
              </div>
              <STLViewer 
                stlData={selectedFile.data} 
                renderMode={selectedFile.renderMode}
                fileId={selectedFile.id}
                onTransformUpdate={handleTransformUpdate}
              />
              <div className="viewer-info">
                <p>
                  마우스로 드래그하여 회전, 휠로 확대/축소가 가능합니다.
                </p>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default App;