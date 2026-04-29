import { useState } from 'react';
import { useChart } from '../context/ChartContext';
import { useChartData } from '../hooks/useChartData';
import { parseTextInput, formatDataForChart } from '../utils/textParser';

export default function TextInput() {
  const { updateData, setChartType, chartType } = useChart();
  const { updateChartData } = useChartData();

  const [textInput, setTextInput] = useState('');
  const [error, setError] = useState(null);
  const [parsedPreview, setParsedPreview] = useState([]);

  const handleTextChange = (e) => {
    const text = e.target.value;
    setTextInput(text);
    setError(null);

    // Live preview of parsed data
    if (text.trim().length > 0) {
      const result = parseTextInput(text);
      if (result.data.length > 0) {
        setParsedPreview(result.data);
      } else {
        setParsedPreview([]);
      }
    } else {
      setParsedPreview([]);
    }
  };

  const handleGenerate = () => {
    const result = parseTextInput(textInput);

    if (result.error) {
      setError(result.error);
      return;
    }

    if (result.data.length === 0) {
      setError('请输入有效的数据，例如：苹果30个，香蕉45个');
      return;
    }

    // Format data for chart
    const formattedData = formatDataForChart(result.data, result.chartType);

    // Update chart data
    updateChartData(formattedData);

    // Update chart type if different
    if (result.chartType !== chartType) {
      setChartType(result.chartType);
    }

    setError(null);
    setTextInput('');
    setParsedPreview([]);
  };

  const handleKeyDown = (e) => {
    // Ctrl+Enter or Cmd+Enter to generate
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      handleGenerate();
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
        📝 文字转图表
      </h3>

      <p style={{
        margin: '0 0 12px 0',
        fontSize: '11px',
        color: '#666',
        lineHeight: '1.4'
      }}>
        输入描述文字，自动提取数据生成图表
      </p>

      <textarea
        value={textInput}
        onChange={handleTextChange}
        onKeyDown={handleKeyDown}
        placeholder="例如：苹果30个，香蕉45个，樱桃25个&#10;或：Apple: 30, Banana: 45, Cherry: 25"
        style={{
          width: '100%',
          height: '80px',
          padding: '10px',
          border: '1px solid #e0e0e0',
          borderRadius: '8px',
          fontSize: '12px',
          fontFamily: 'inherit',
          resize: 'none',
          outline: 'none',
          boxSizing: 'border-box'
        }}
      />

      {/* Parsed preview */}
      {parsedPreview.length > 0 && (
        <div style={{
          marginTop: '8px',
          padding: '8px',
          background: '#f0fdf4',
          borderRadius: '6px',
          fontSize: '11px'
        }}>
          <div style={{ fontWeight: 'bold', marginBottom: '4px', color: '#166534' }}>
            预览解析结果：
          </div>
          {parsedPreview.map((item, i) => (
            <div key={i} style={{ color: '#166534' }}>
              • {item.label}: {item.value}
            </div>
          ))}
        </div>
      )}

      {/* Error message */}
      {error && (
        <div style={{
          marginTop: '8px',
          padding: '8px',
          background: '#fef2f2',
          borderRadius: '6px',
          fontSize: '11px',
          color: '#dc2626'
        }}>
          {error}
        </div>
      )}

      <button
        onClick={handleGenerate}
        style={{
          marginTop: '12px',
          width: '100%',
          padding: '10px 16px',
          background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
          color: 'white',
          border: 'none',
          borderRadius: '8px',
          fontSize: '13px',
          fontWeight: 'bold',
          cursor: 'pointer',
          transition: 'transform 0.2s'
        }}
        onMouseEnter={(e) => e.target.style.transform = 'scale(1.02)'}
        onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
      >
        生成图表
      </button>

      <div style={{
        marginTop: '8px',
        fontSize: '10px',
        color: '#999',
        textAlign: 'center'
      }}>
        支持 Ctrl+Enter 快捷生成
      </div>
    </div>
  );
}