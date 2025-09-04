import React, { useRef, useState } from 'react';

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  accept?: string;
  disabled?: boolean;
  className?: string;
}

export const FileUpload: React.FC<FileUploadProps> = ({ 
  onFileSelect, 
  accept = '.stl', 
  disabled = false,
  className = ''
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onFileSelect(file);
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const handleDragOver = (event: React.DragEvent) => {
    event.preventDefault();
    if (!disabled) {
      setIsDragOver(true);
    }
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (event: React.DragEvent) => {
    event.preventDefault();
    setIsDragOver(false);
    
    if (disabled) return;
    
    const files = Array.from(event.dataTransfer.files);
    const stlFile = files.find(file => file.name.toLowerCase().endsWith('.stl'));
    
    if (stlFile) {
      onFileSelect(stlFile);
    }
  };

  const uploadAreaStyle: React.CSSProperties = {
    border: `2px dashed ${isDragOver ? '#4a90e2' : '#cccccc'}`,
    borderRadius: '8px',
    padding: '40px 20px',
    textAlign: 'center',
    cursor: disabled ? 'not-allowed' : 'pointer',
    backgroundColor: isDragOver ? '#f0f8ff' : '#fafafa',
    transition: 'all 0.3s ease',
    opacity: disabled ? 0.6 : 1
  };

  return (
    <div className={className}>
      <div
        style={uploadAreaStyle}
        onClick={handleClick}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <div>
          <svg 
            width="48" 
            height="48" 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24" 
            style={{ margin: '0 auto 16px', color: '#666' }}
          >
            <path 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              strokeWidth={2} 
              d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" 
            />
          </svg>
          <h3 style={{ margin: '0 0 8px', color: '#333', fontSize: '18px' }}>
            STL 파일 업로드
          </h3>
          <p style={{ margin: '0 0 16px', color: '#666', fontSize: '14px' }}>
            STL 파일을 드래그하거나 클릭하여 선택하세요
          </p>
          <button
            type="button"
            disabled={disabled}
            style={{
              padding: '12px 24px',
              backgroundColor: '#4a90e2',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: disabled ? 'not-allowed' : 'pointer',
              fontSize: '14px',
              fontWeight: 'bold'
            }}
          >
            파일 선택
          </button>
        </div>
      </div>
      <input
        ref={fileInputRef}
        type="file"
        accept={accept}
        onChange={handleFileChange}
        disabled={disabled}
        style={{ display: 'none' }}
      />
    </div>
  );
};