import { useRef, useEffect, useState, useMemo } from 'react';
import { useChart } from '../context/ChartContext';
import { useChartData } from '../hooks/useChartData';
import BarChart from '../charts/BarChart';
import LineChart from '../charts/LineChart';
import PieChart from '../charts/PieChart';
import HeatMap from '../charts/HeatMap';
import FlowChart from '../charts/FlowChart';
import MindMap from '../charts/MindMap';
import { defaultRoughOptions } from '../utils/roughStyle';

const margins = { top: 40, right: 40, bottom: 60, left: 70 };

export default function ChartRenderer() {
  const svgRef = useRef(null);
  const containerRef = useRef(null);
  const [dimensions, setDimensions] = useState({ width: 600, height: 400 });

  const { chartType, chartTitle, roughOptions } = useChart();
  const { chartData } = useChartData();

  useEffect(() => {
    if (containerRef.current) {
      const resizeObserver = new ResizeObserver(entries => {
        for (const entry of entries) {
          setDimensions({
            width: entry.contentRect.width,
            height: Math.max(300, entry.contentRect.height)
          });
        }
      });

      resizeObserver.observe(containerRef.current);
      return () => resizeObserver.disconnect();
    }
  }, []);

  const mergedOptions = useMemo(() => ({
    ...defaultRoughOptions,
    ...roughOptions
  }), [roughOptions]);

  const renderChart = () => {
    const commonProps = {
      width: dimensions.width,
      height: dimensions.height,
      roughOptions: mergedOptions
    };

    switch (chartType) {
      case 'bar':
        return <BarChart {...commonProps} data={chartData} showGrid showLabels />;

      case 'line':
        return <LineChart {...commonProps} data={chartData} showGrid showLabels showPoints fillArea />;

      case 'pie':
        return <PieChart {...commonProps} data={chartData} showLabels showPercentages />;

      case 'heatmap': {
        const heatmapData = chartData.map((d, i) => ({
          rowLabel: d.label,
          colLabel: 'Value',
          value: d.value
        }));
        return <HeatMap {...commonProps} data={heatmapData} showLabels showLegend />;
      }

      case 'flow': {
        const flowData = chartData.map((d, i) => ({
          id: `step-${i}`,
          label: d.label,
          value: d.value,
          shape: i === 0 ? 'oval' : i === chartData.length - 1 ? 'oval' : 'rectangle'
        }));
        return <FlowChart {...commonProps} data={flowData} direction="TB" />;
      }

      case 'mindmap': {
        const mindMapData = {
          rootLabel: chartTitle || 'Main Topic',
          children: chartData.map((d, i) => ({
            id: `topic-${i}`,
            label: d.label,
            value: d.value,
            children: d.value > 30 ? [{ label: 'Sub-topic A', value: 20 }, { label: 'Sub-topic B', value: 15 }] : []
          }))
        };
        return <MindMap {...commonProps} data={mindMapData} direction="TB" />;
      }

      default:
        return <BarChart {...commonProps} data={chartData} showGrid showLabels />;
    }
  };

  return (
    <div
      ref={containerRef}
      className="chart-container"
      style={{
        width: '100%',
        height: '100%',
        minHeight: '300px',
        position: 'relative'
      }}
    >
      <svg
        ref={svgRef}
        width={dimensions.width}
        height={dimensions.height}
        style={{ display: 'block' }}
      >
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Comic+Sans+MS&display=swap');
          text {
            font-family: 'Comic Sans MS', cursive, sans-serif;
          }
        `}</style>

        {/* Title */}
        <text
          x={dimensions.width / 2}
          y={20}
          textAnchor="middle"
          style={{
            fontFamily: "'Comic Sans MS', cursive, sans-serif",
            fontSize: 18,
            fontWeight: 'bold',
            fill: '#333333'
          }}
        >
          {chartTitle}
        </text>

        {/* Chart content with margins */}
        <g transform={`translate(${margins.left}, ${margins.top})`}>
          {renderChart()}
        </g>
      </svg>
    </div>
  );
}
