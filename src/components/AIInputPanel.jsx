/**
 * AI Input Panel
 * Text input + file upload for diagram generation
 */

import { useState, useRef } from 'react';
import { useDiagram } from '../context/DiagramContext';
import { analyzeText, extractTextFromFile, estimateCost } from '../utils/minimaxApi';
import { extractTextFromImage, validateImageFile, isImageFile } from '../utils/ocrParser';

export default function AIInputPanel() {
  const { settings, generateDiagram, setGenerating, setError, isGenerating } = useDiagram();

  const [inputText, setInputText] = useState('');
  const [fileName, setFileName] = useState('');
  const [ocrProgress, setOcrProgress] = useState(0);
  const fileInputRef = useRef(null);
  const imageInputRef = useRef(null);

  const handleTextChange = (e) => {
    setInputText(e.target.value);
    setFileName('');
  };

  const handleFileSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const text = await extractTextFromFile(file);
      setInputText(text);
      setFileName(file.name);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleImageSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validation = validateImageFile(file);
    if (!validation.valid) {
      setError(validation.error);
      return;
    }

    setIsGenerating(true);
    setOcrProgress(0);

    try {
      const text = await extractTextFromImage(file, setOcrProgress);
      setInputText(text);
      setFileName(file.name);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsGenerating(false);
      setOcrProgress(0);
    }
  };

  const handleGenerate = async () => {
    if (!inputText.trim()) {
      setError('请输入内容');
      return;
    }

    if (!settings.apiKey || !settings.groupId) {
      setError('请先配置 MiniMax API Key 和 Group ID');
      return;
    }

    setGenerating(true);
    setError(null);

    try {
      const data = await analyzeText(inputText, settings.apiKey, settings.groupId);
      generateDiagram(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setGenerating(false);
    }
  };

  const handleKeyDown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      handleGenerate();
    }
  };

  const handleClear = () => {
    setInputText('');
    setFileName('');
  };

  const estimatedCostText = inputText ? `${estimateCost(inputText).toFixed(4)} 元` : '';

  return (
    <div style={{ padding: '16px' }}>
      <h3 style={{
        margin: '0 0 12px 0',
        fontSize: '14px',
        fontWeight: 'bold',
        color: '#333'
      }}>
        📝 AI 智能生成
      </h3>

      <p style={{
        margin: '0 0 12px 0',
        fontSize: '11px',
        color: '#666',
        lineHeight: '1.4'
      }}>
        输入文本或上传文件，AI 自动分析结构生成手绘风格信息图
      </p>

      {/* Text input */}
      <textarea
        value={inputText}
        onChange={handleTextChange}
        onKeyDown={handleKeyDown}
        placeholder="在此输入文本内容，或上传文档...&#10;&#10;例如：&#10;产品概述：手绘图生成大师是一款 AI 驱动的可视化工具。&#10;核心功能：支持多种图表类型、自动布局、手绘风格。&#10;适用场景：学习笔记、会议记录、PPT 制作。"
        disabled={isGenerating}
        style={{
          width: '100%',
          height: '160px',
          padding: '10px',
          border: '1px solid #e0e0e0',
          borderRadius: '8px',
          fontSize: '12px',
          fontFamily: 'inherit',
          resize: 'none',
          outline: 'none',
          boxSizing: 'border-box',
          backgroundColor: isGenerating ? '#f5f5f5' : '#fff'
        }}
      />

      {/* File info */}
      {fileName && (
        <div style={{
          marginTop: '8px',
          padding: '6px 10px',
          background: '#f0fdf4',
          borderRadius: '6px',
          fontSize: '11px',
          color: '#166534',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <span>📄 {fileName}</span>
          <button
            onClick={handleClear}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: '#166534',
              fontSize: '14px'
            }}
          >
            ×
          </button>
        </div>
      )}

      {/* OCR Progress */}
      {isGenerating && ocrProgress > 0 && ocrProgress < 100 && (
        <div style={{
          marginTop: '8px',
          padding: '8px',
          background: '#fef3c7',
          borderRadius: '6px',
          fontSize: '11px'
        }}>
          <div>图片识别中... {ocrProgress}%</div>
          <div style={{
            marginTop: '4px',
            height: '4px',
            background: '#e5e5e5',
            borderRadius: '2px',
            overflow: 'hidden'
          }}>
            <div style={{
              width: `${ocrProgress}%`,
              height: '100%',
              background: '#f59e0b',
              transition: 'width 0.2s'
            }} />
          </div>
        </div>
      )}

      {/* Upload buttons */}
      <div style={{
        marginTop: '12px',
        display: 'flex',
        gap: '8px'
      }}>
        <label style={{
          flex: 1,
          padding: '8px 12px',
          background: '#f5f5f5',
          border: '1px dashed #ccc',
          borderRadius: '6px',
          fontSize: '11px',
          textAlign: 'center',
          cursor: 'pointer',
          color: '#666'
        }}>
          📄 TXT 文件
          <input
            ref={fileInputRef}
            type="file"
            accept=".txt,.md"
            onChange={handleFileSelect}
            style={{ display: 'none' }}
          />
        </label>

        <label style={{
          flex: 1,
          padding: '8px 12px',
          background: '#f5f5f5',
          border: '1px dashed #ccc',
          borderRadius: '6px',
          fontSize: '11px',
          textAlign: 'center',
          cursor: 'pointer',
          color: '#666'
        }}>
          🖼️ 图片 OCR
          <input
            ref={imageInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageSelect}
            style={{ display: 'none' }}
          />
        </label>
      </div>

      {/* Generate button */}
      <button
        onClick={handleGenerate}
        disabled={isGenerating || !inputText.trim()}
        style={{
          marginTop: '12px',
          width: '100%',
          padding: '12px 16px',
          background: isGenerating
            ? '#9ca3af'
            : 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
          color: 'white',
          border: 'none',
          borderRadius: '8px',
          fontSize: '13px',
          fontWeight: 'bold',
          cursor: isGenerating ? 'not-allowed' : 'pointer',
          transition: 'transform 0.2s, opacity 0.2s'
        }}
        onMouseEnter={(e) => {
          if (!isGenerating) e.target.style.transform = 'scale(1.02)';
        }}
        onMouseLeave={(e) => {
          e.target.style.transform = 'scale(1)';
        }}
      >
        {isGenerating ? '分析中...' : '🚀 生成信息图'}
      </button>

      {/* Cost estimate */}
      {estimatedCostText && (
        <div style={{
          marginTop: '8px',
          fontSize: '10px',
          color: '#999',
          textAlign: 'center'
        }}>
          预估费用: {estimatedCostText}
        </div>
      )}

      {/* Tips */}
      <div style={{
        marginTop: '12px',
        padding: '8px',
        background: '#fef9f0',
        borderRadius: '6px',
        fontSize: '10px',
        color: '#92400e'
      }}>
        💡 提示：建议文本控制在 500 字以内，效果更佳。支持 Ctrl+Enter 快捷生成。
      </div>
    </div>
  );
}