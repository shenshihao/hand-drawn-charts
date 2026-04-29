/**
 * Hand-drawn Diagram Generator
 * Main Application
 */

import { DiagramProvider, useDiagram } from './context/DiagramContext';
import AIInputPanel from './components/AIInputPanel';
import DiagramRenderer from './components/DiagramRenderer';
import SettingsPanel from './components/SettingsPanel';
import { useRef } from 'react';
import './App.css';

function AppContent() {
  const { diagramData, clearDiagram } = useDiagram();
  const svgContainerRef = useRef(null);

  const handleExportSVG = () => {
    if (!svgContainerRef.current) return;

    const svgElement = svgContainerRef.current.querySelector('svg');
    if (!svgElement) return;

    const svgData = `<svg xmlns="http://www.w3.org/2000/svg" width="${svgElement.width.baseVal.value}" height="${svgElement.height.baseVal.value}">${svgElement.innerHTML}</svg>`;
    const blob = new Blob([svgData], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = 'diagram.svg';
    a.click();

    URL.revokeObjectURL(url);
  };

  const handleExportPNG = () => {
    if (!svgContainerRef.current) return;

    const svgElement = svgContainerRef.current.querySelector('svg');
    if (!svgElement) return;

    const svgData = `<svg xmlns="http://www.w3.org/2000/svg" width="${svgElement.width.baseVal.value}" height="${svgElement.height.baseVal.value}">${svgElement.innerHTML}</svg>`;
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();

    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.fillStyle = '#fef9f0';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);

      canvas.toBlob((blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'diagram.png';
        a.click();
        URL.revokeObjectURL(url);
      });
    };

    img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgData)));
  };

  return (
    <div className="app">
      <header className="header">
        <div className="header-left">
          <h1 className="title">🎨 手绘图生成大师</h1>
        </div>
        <div className="header-center">
          <span className="subtitle">AI 驱动的可视化图表生成工具</span>
        </div>
        <div className="header-right">
          {diagramData && (
            <button onClick={clearDiagram} className="reset-btn">
              🔄 新建
            </button>
          )}
        </div>
      </header>

      <main className="main">
        <aside className="sidebar">
          <AIInputPanel />
          <div className="sidebar-divider" />
          <SettingsPanel />
        </aside>

        <section className="content">
          <div className="chart-area" ref={svgContainerRef}>
            <DiagramRenderer />
          </div>

          {diagramData && (
            <div className="export-buttons">
              <button onClick={handleExportSVG} className="export-btn">
                📥 导出 SVG
              </button>
              <button onClick={handleExportPNG} className="export-btn primary">
                📥 导出 PNG
              </button>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

function App() {
  return (
    <DiagramProvider>
      <AppContent />
    </DiagramProvider>
  );
}

export default App;