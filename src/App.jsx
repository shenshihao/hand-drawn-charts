import { ChartProvider, useChart } from './context/ChartContext';
import ChartRenderer from './components/ChartRenderer';
import ChartTypeSelector from './components/ChartTypeSelector';
import TextInput from './components/TextInput';
import DataInput from './components/DataInput';
import FileImport from './components/FileImport';
import ExportPanel from './components/ExportPanel';
import './App.css';

function AppContent() {
  const { chartTitle, updateChartTitle, resetData } = useChart();

  return (
    <div className="app">
      <header className="header">
        <div className="header-left">
          <h1 className="title">🎨 手绘图表</h1>
        </div>
        <div className="header-center">
          <input
            type="text"
            value={chartTitle}
            onChange={(e) => updateChartTitle(e.target.value)}
            placeholder="输入图表标题..."
            className="title-input"
          />
        </div>
        <div className="header-right">
          <button onClick={resetData} className="reset-btn">
            🔄 重置数据
          </button>
        </div>
      </header>

      <main className="main">
        <aside className="sidebar">
          <ChartTypeSelector />
          <div className="sidebar-divider" />
          <TextInput />
          <div className="sidebar-divider" />
          <DataInput />
          <div className="sidebar-divider" />
          <FileImport />
          <div className="sidebar-divider" />
          <ExportPanel />
        </aside>

        <section className="content">
          <div className="chart-area">
            <ChartRenderer />
          </div>
        </section>
      </main>
    </div>
  );
}

function App() {
  return (
    <ChartProvider>
      <AppContent />
    </ChartProvider>
  );
}

export default App;
