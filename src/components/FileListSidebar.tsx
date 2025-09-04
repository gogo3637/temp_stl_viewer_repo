import React from 'react';
import { STLFile } from '../types/stl';

interface FileListSidebarProps {
  files: STLFile[];
  selectedFileId: string | null;
  onFileSelect: (fileId: string) => void;
  onFileRemove: (fileId: string) => void;
  onAddFiles: () => void;
  onRenderModeChange: (fileId: string, renderMode: 'surface' | 'edge') => void;
  meshTransforms: {[key: string]: {position: [number, number, number], rotation: [number, number, number], scale: [number, number, number]}};
}

export const FileListSidebar: React.FC<FileListSidebarProps> = ({
  files,
  selectedFileId,
  onFileSelect,
  onFileRemove,
  onAddFiles,
  onRenderModeChange,
  meshTransforms
}) => {
  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (date: Date): string => {
    return date.toLocaleDateString('ko-KR', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const selectedFile = files.find(file => file.id === selectedFileId);
  const currentTransform = selectedFileId ? meshTransforms[selectedFileId] : null;

  const handleRenderModeChange = (renderMode: 'surface' | 'edge') => {
    if (selectedFileId) {
      onRenderModeChange(selectedFileId, renderMode);
    }
  };

  const formatNumber = (num: number): string => {
    return num.toFixed(2);
  };

  return (
    <div className="file-list-sidebar">
      <div className="sidebar-header">
        <h3>STL 파일 목록</h3>
        <button 
          className="add-files-button"
          onClick={onAddFiles}
          title="새 파일 추가"
        >
          <svg width="16" height="16" fill="currentColor" viewBox="0 0 24 24">
            <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/>
          </svg>
          추가
        </button>
      </div>
      
      <div className="file-list">
        {files.length === 0 ? (
          <div className="empty-state">
            <p>업로드된 파일이 없습니다</p>
            <button 
              className="upload-first-button"
              onClick={onAddFiles}
            >
              첫 번째 파일 업로드
            </button>
          </div>
        ) : (
          files.map((file) => (
            <div
              key={file.id}
              className={`file-item ${selectedFileId === file.id ? 'selected' : ''}`}
              onClick={() => onFileSelect(file.id)}
            >
              <div className="file-info">
                <div className="file-name" title={file.name}>
                  {file.name}
                </div>
                <div className="file-details">
                  <span className="file-size">{formatFileSize(file.size)}</span>
                  <span className="file-date">{formatDate(file.uploadedAt)}</span>
                </div>
              </div>
              <button
                className="remove-file-button"
                onClick={(e) => {
                  e.stopPropagation();
                  onFileRemove(file.id);
                }}
                title="파일 제거"
              >
                <svg width="14" height="14" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
                </svg>
              </button>
            </div>
          ))
        )}
      </div>
      
      {selectedFileId && (
        <div className="file-properties">
          <div className="properties-header">
            <h4>속성</h4>
          </div>
          <div className="property-section">
            <h5>Transformation</h5>
            <div className="transform-controls">
              <div className="transform-row">
                <label>Position:</label>
                <span>
                  X: {currentTransform ? formatNumber(currentTransform.position[0]) : '0.00'}, 
                  Y: {currentTransform ? formatNumber(currentTransform.position[1]) : '0.00'}, 
                  Z: {currentTransform ? formatNumber(currentTransform.position[2]) : '0.00'}
                </span>
              </div>
              <div className="transform-row">
                <label>Rotation:</label>
                <span>
                  X: {currentTransform ? formatNumber(currentTransform.rotation[0]) : '0.00'}°, 
                  Y: {currentTransform ? formatNumber(currentTransform.rotation[1]) : '0.00'}°, 
                  Z: {currentTransform ? formatNumber(currentTransform.rotation[2]) : '0.00'}°
                </span>
              </div>
              <div className="transform-row">
                <label>Scale:</label>
                <span>
                  X: {currentTransform ? formatNumber(currentTransform.scale[0]) : '1.00'}, 
                  Y: {currentTransform ? formatNumber(currentTransform.scale[1]) : '1.00'}, 
                  Z: {currentTransform ? formatNumber(currentTransform.scale[2]) : '1.00'}
                </span>
              </div>
            </div>
          </div>
          <div className="property-section">
            <h5>렌더링</h5>
            <div className="render-controls">
              <div className="render-type">
                <label>
                  <input 
                    type="radio" 
                    name="renderType" 
                    value="surface" 
                    checked={selectedFile?.renderMode === 'surface'}
                    onChange={() => handleRenderModeChange('surface')}
                  />
                  Surface
                </label>
              </div>
              <div className="render-type">
                <label>
                  <input 
                    type="radio" 
                    name="renderType" 
                    value="edge" 
                    checked={selectedFile?.renderMode === 'edge'}
                    onChange={() => handleRenderModeChange('edge')}
                  />
                  Edge
                </label>
              </div>
            </div>
          </div>
        </div>
      )}

      {files.length > 0 && (
        <div className="sidebar-footer">
          <p className="file-count">
            총 {files.length}개 파일
          </p>
        </div>
      )}
    </div>
  );
};