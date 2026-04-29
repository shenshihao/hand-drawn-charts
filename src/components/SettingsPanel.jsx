/**
 * Settings Panel
 * Configure MiniMax API credentials and display preferences
 */

import { useState } from 'react';
import { useDiagram } from '../context/DiagramContext';
import { validateCredentials } from '../utils/minimaxApi';

export default function SettingsPanel() {
  const { settings, setApiCredentials, setAspectRatio, setRoughness } = useDiagram();

  const [apiKey, setApiKey] = useState(settings.apiKey || '');
  const [groupId, setGroupId] = useState(settings.groupId || '');
  const [aspectRatio, setAspectRatioLocal] = useState(settings.aspectRatio || '16:9');
  const [roughness, setRoughnessLocal] = useState(settings.roughness || 1.2);
  const [validating, setValidating] = useState(false);
  const [validationResult, setValidationResult] = useState(null);

  const handleSaveCredentials = async () => {
    if (!apiKey.trim() || !groupId.trim()) {
      setValidationResult({ valid: false, error: '请输入完整的 API Key 和 Group ID' });
      return;
    }

    setValidating(true);
    setValidationResult(null);

    try {
      const valid = await validateCredentials(apiKey, groupId);
      if (valid) {
        setApiCredentials(apiKey, groupId);
        setValidationResult({ valid: true });
      } else {
        setValidationResult({ valid: false, error: 'API 凭证验证失败，请检查' });
      }
    } catch (err) {
      setValidationResult({ valid: false, error: err.message });
    } finally {
      setValidating(false);
    }
  };

  const handleAspectRatioChange = (ratio) => {
    setAspectRatioLocal(ratio);
    setAspectRatio(ratio);
  };

  const handleRoughnessChange = (value) => {
    setRoughnessLocal(value);
    setRoughness(parseFloat(value));
  };

  return (
    <div style={{ padding: '16px' }}>
      <h3 style={{
        margin: '0 0 12px 0',
        fontSize: '14px',
        fontWeight: 'bold',
        color: '#333'
      }}>
        ⚙️ 设置
      </h3>

      {/* API Credentials */}
      <div style={{
        marginBottom: '16px',
        padding: '12px',
        background: '#f5f5f5',
        borderRadius: '8px'
      }}>
        <div style={{
          fontSize: '12px',
          fontWeight: 'bold',
          marginBottom: '8px',
          color: '#333'
        }}>
          MiniMax API 配置
        </div>

        <input
          type="text"
          value={apiKey}
          onChange={(e) => setApiKey(e.target.value)}
          placeholder="API Key"
          style={{
            width: '100%',
            padding: '8px',
            marginBottom: '8px',
            border: '1px solid #e0e0e0',
            borderRadius: '4px',
            fontSize: '11px',
            boxSizing: 'border-box'
          }}
        />

        <input
          type="text"
          value={groupId}
          onChange={(e) => setGroupId(e.target.value)}
          placeholder="Group ID"
          style={{
            width: '100%',
            padding: '8px',
            marginBottom: '8px',
            border: '1px solid #e0e0e0',
            borderRadius: '4px',
            fontSize: '11px',
            boxSizing: 'border-box'
          }}
        />

        <button
          onClick={handleSaveCredentials}
          disabled={validating}
          style={{
            width: '100%',
            padding: '8px',
            background: validating ? '#9ca3af' : '#10b981',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            fontSize: '11px',
            fontWeight: 'bold',
            cursor: validating ? 'not-allowed' : 'pointer'
          }}
        >
          {validating ? '验证中...' : '保存并验证'}
        </button>

        {validationResult && (
          <div style={{
            marginTop: '8px',
            padding: '6px',
            background: validationResult.valid ? '#f0fdf4' : '#fef2f2',
            borderRadius: '4px',
            fontSize: '11px',
            color: validationResult.valid ? '#166534' : '#dc2626'
          }}>
            {validationResult.valid ? '✓ 配置成功' : `✗ ${validationResult.error}`}
          </div>
        )}

        <div style={{
          marginTop: '8px',
          fontSize: '10px',
          color: '#999'
        }}>
          获取方式：访问 minimax.chat 注册并获取 API Key
        </div>
      </div>

      {/* Aspect Ratio */}
      <div style={{
        marginBottom: '16px',
        padding: '12px',
        background: '#f5f5f5',
        borderRadius: '8px'
      }}>
        <div style={{
          fontSize: '12px',
          fontWeight: 'bold',
          marginBottom: '8px',
          color: '#333'
        }}>
          输出尺寸
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '6px'
        }}>
          {['16:9', '4:3', '3:4', '9:16', '1:1'].map((ratio) => (
            <button
              key={ratio}
              onClick={() => handleAspectRatioChange(ratio)}
              style={{
                padding: '6px 8px',
                background: aspectRatio === ratio ? '#6366f1' : '#fff',
                color: aspectRatio === ratio ? '#fff' : '#333',
                border: '1px solid #e0e0e0',
                borderRadius: '4px',
                fontSize: '11px',
                cursor: 'pointer',
                fontWeight: aspectRatio === ratio ? 'bold' : 'normal'
              }}
            >
              {ratio}
            </button>
          ))}
        </div>
      </div>

      {/* Roughness */}
      <div style={{
        padding: '12px',
        background: '#f5f5f5',
        borderRadius: '8px'
      }}>
        <div style={{
          fontSize: '12px',
          fontWeight: 'bold',
          marginBottom: '8px',
          color: '#333'
        }}>
          手绘粗糙度: {roughness.toFixed(1)}
        </div>

        <input
          type="range"
          min="0.5"
          max="2.5"
          step="0.1"
          value={roughness}
          onChange={(e) => handleRoughnessChange(e.target.value)}
          style={{
            width: '100%',
            height: '6px',
            borderRadius: '3px',
            outline: 'none'
          }}
        />

        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          fontSize: '10px',
          color: '#999',
          marginTop: '4px'
        }}>
          <span>精细</span>
          <span>粗犷</span>
        </div>
      </div>
    </div>
  );
}