import { useState, useRef } from 'react';
import { useChart } from '../context/ChartContext';
import { parseExcel, parseCSV, validateData } from '../utils/dataParser';

export default function FileImport() {
  const { updateData } = useChart();
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  const handleFile = async (file) => {
    if (!file) return;

    setIsLoading(true);
    setError('');

    try {
      let parsed;
      const fileName = file.name.toLowerCase();

      if (fileName.endsWith('.xlsx') || fileName.endsWith('.xls')) {
        parsed = await parseExcel(file);
      } else if (fileName.endsWith('.csv')) {
        parsed = await parseCSV(file);
      } else {
        throw new Error('不支持的文件格式，请上传 .xlsx, .xls 或 .csv 文件');
      }

      const validation = validateData(parsed);
      if (!validation.valid) {
        throw new Error(validation.error);
      }

      updateData(parsed);
    } catch (err) {
      setError(err.message || '文件解析失败');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);

    const file = e.dataTransfer.files[0];
    if (file) {
      handleFile(file);
    }
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      handleFile(file);
    }
  };

  return (
    <div style={{ padding: '16px' }}>
      <h3 style={{
        margin: '0 0 12px 0',
        fontSize: '14px',
        fontWeight: 'bold',
        color: '#333'
      }}>
        文件导入
      </h3>

      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        style={{
          padding: '24px',
          border: `2px dashed ${isDragging ? '#6366f1' : '#e0e0e0'}`,
          borderRadius: '8px',
          background: isDragging ? '#f0f0ff' : '#fafafa',
          cursor: 'pointer',
          textAlign: 'center',
          transition: 'all 0.2s ease'
        }}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".xlsx,.xls,.csv"
          onChange={handleFileSelect}
          style={{ display: 'none' }}
        />

        {isLoading ? (
          <div style={{ color: '#666' }}>
            <div style={{ fontSize: '24px', marginBottom: '8px' }}>⏳</div>
            <div>解析中...</div>
          </div>
        ) : (
          <div style={{ color: '#666' }}>
            <div style={{ fontSize: '32px', marginBottom: '8px' }}>📁</div>
            <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>
              拖拽文件到这里
            </div>
            <div style={{ fontSize: '12px' }}>
              或点击选择文件
            </div>
            <div style={{ fontSize: '11px', color: '#999', marginTop: '8px' }}>
              支持 .xlsx, .xls, .csv
            </div>
          </div>
        )}
      </div>

      {error && (
        <div style={{
          marginTop: '8px',
          padding: '8px 12px',
          background: '#fee',
          border: '1px solid #fcc',
          borderRadius: '4px',
          color: '#c00',
          fontSize: '12px'
        }}>
          {error}
        </div>
      )}
    </div>
  );
}
