import { useChart } from '../context/ChartContext';

const chartTypes = [
  { type: 'bar', label: '柱状图', icon: '📊' },
  { type: 'line', label: '折线图', icon: '📈' },
  { type: 'pie', label: '饼图', icon: '🥧' },
  { type: 'heatmap', label: '热力图', icon: '🗺️' },
  { type: 'flow', label: '流程图', icon: '🔄' },
  { type: 'mindmap', label: '思维导图', icon: '🧠' }
];

export default function ChartTypeSelector() {
  const { chartType, updateChartType } = useChart();

  return (
    <div style={{ padding: '16px' }}>
      <h3 style={{
        margin: '0 0 12px 0',
        fontSize: '14px',
        fontWeight: 'bold',
        color: '#333'
      }}>
        图表类型
      </h3>
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(2, 1fr)',
        gap: '8px'
      }}>
        {chartTypes.map((chart) => (
          <button
            key={chart.type}
            onClick={() => updateChartType(chart.type)}
            style={{
              padding: '12px 8px',
              border: chartType === chart.type ? '2px solid #6366f1' : '2px solid #e0e0e0',
              borderRadius: '8px',
              background: chartType === chart.type ? '#f0f0ff' : '#ffffff',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '4px',
              transition: 'all 0.2s ease'
            }}
          >
            <span style={{ fontSize: '24px' }}>{chart.icon}</span>
            <span style={{
              fontSize: '12px',
              color: chartType === chart.type ? '#6366f1' : '#666'
            }}>
              {chart.label}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
