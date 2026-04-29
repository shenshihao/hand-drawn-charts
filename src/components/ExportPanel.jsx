import { useRef } from 'react';
import { useChart } from '../context/ChartContext';
import { exportToPNG, exportToJPEG, exportToSVG } from '../utils/exportUtils';

export default function ExportPanel() {
  const { chartTitle } = useChart();
  const svgRef = useRef(null);

  const getSVGElement = () => {
    // Find the SVG element inside the chart container
    const container = document.querySelector('.chart-container svg');
    return container;
  };

  const handleExportPNG = async () => {
    const svg = getSVGElement();
    if (svg) {
      await exportToPNG(svg, 2, `${chartTitle || 'chart'}.png`);
    }
  };

  const handleExportJPEG = async () => {
    const svg = getSVGElement();
    if (svg) {
      await exportToJPEG(svg, 0.9, 2, `${chartTitle || 'chart'}.jpg`);
    }
  };

  const handleExportSVG = () => {
    const svg = getSVGElement();
    if (svg) {
      exportToSVG(svg, `${chartTitle || 'chart'}.svg`);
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
        导出图表
      </h3>

      <div style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '8px'
      }}>
        <button
          onClick={handleExportPNG}
          style={{
            padding: '10px 16px',
            background: '#10b981',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            fontSize: '13px',
            fontWeight: 'bold',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px'
          }}
        >
          <span>📷</span> 导出 PNG
        </button>

        <button
          onClick={handleExportJPEG}
          style={{
            padding: '10px 16px',
            background: '#f59e0b',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            fontSize: '13px',
            fontWeight: 'bold',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px'
          }}
        >
          <span>🖼️</span> 导出 JPEG
        </button>

        <button
          onClick={handleExportSVG}
          style={{
            padding: '10px 16px',
            background: '#6366f1',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            fontSize: '13px',
            fontWeight: 'bold',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px'
          }}
        >
          <span>📐</span> 导出 SVG
        </button>
      </div>
    </div>
  );
}
