import { useMemo } from 'react';
import { fontStyle, labelStyle, getChartColor, defaultRoughOptions } from '../utils/roughStyle';

export default function HeatMap({
  data = [],
  width = 400,
  height = 300,
  roughOptions = {},
  showLabels = true,
  showLegend = true
}) {
  const cellPadding = 2;
  const labelWidth = 80;
  const labelHeight = 40;
  const legendWidth = 40;

  const { rows, cols, maxValue, minValue } = useMemo(() => {
    if (!data || data.length === 0) {
      return { rows: [], cols: [], maxValue: 100, minValue: 0 };
    }

    const rowLabels = [...new Set(data.map(d => d.rowLabel || d.label || ''))].filter(Boolean);
    const colLabels = [...new Set(data.map(d => d.colLabel || d.label || ''))].filter(Boolean);
    const values = data.map(d => d.value);

    return {
      rows: rowLabels,
      cols: colLabels,
      maxValue: Math.max(...values, 1),
      minValue: Math.min(...values, 0)
    };
  }, [data]);

  const chartWidth = width - labelWidth - legendWidth;
  const chartHeight = height - labelHeight;

  const cellWidth = cols.length > 0 ? chartWidth / cols.length : 20;
  const cellHeight = rows.length > 0 ? chartHeight / rows.length : 20;

  const getColor = (value) => {
    const normalized = (value - minValue) / (maxValue - minValue || 1);
    const colorIndex = Math.min(Math.floor(normalized * 8), 7);
    return getChartColor(colorIndex);
  };

  const legendHeight = 150;
  const legendCellHeight = legendHeight / 10;

  const svgElements = useMemo(() => {
    if (!data || data.length === 0) return [];

    const elements = [];

    // Create data map for quick lookup
    const dataMap = new Map();
    data.forEach(item => {
      const key = `${item.rowLabel || item.label}-${item.colLabel || item.label}`;
      dataMap.set(key, item);
    });

    // Draw cells
    rows.forEach((rowLabel, rowIndex) => {
      cols.forEach((colLabel, colIndex) => {
        const key = `${rowLabel}-${colLabel}`;
        const item = dataMap.get(key) || { value: 0 };
        const value = item.value || 0;

        const x = colIndex * cellWidth;
        const y = rowIndex * cellHeight;

        // Cell rectangle
        elements.push({
          type: 'rect',
          x,
          y,
          width: cellWidth - cellPadding * 2,
          height: cellHeight - cellPadding * 2,
          fill: getColor(value),
          stroke: '#333333',
          strokeWidth: 1
        });

        // Cell value text
        elements.push({
          type: 'text',
          x: x + cellWidth / 2,
          y: y + cellHeight / 2 + 4,
          text: value.toString(),
          anchor: 'middle',
          style: {
            ...labelStyle,
            fontSize: 10,
            fill: value > (maxValue + minValue) / 2 ? '#ffffff' : '#333333'
          }
        });

        // Row labels
        if (showLabels && colIndex === 0) {
          elements.push({
            type: 'text',
            x: -10,
            y: y + cellHeight / 2 + 4,
            text: rowLabel,
            anchor: 'end',
            style: {
              ...labelStyle,
              fontSize: 11
            }
          });
        }

        // Column labels
        if (showLabels && rowIndex === rows.length - 1) {
          elements.push({
            type: 'text',
            x: colIndex * cellWidth + cellWidth / 2,
            y: chartHeight + 20,
            text: colLabel,
            anchor: 'middle',
            style: {
              ...labelStyle,
              fontSize: 11
            }
          });
        }
      });
    });

    return elements;
  }, [data, rows, cols, cellWidth, cellHeight, showLabels, maxValue, minValue]);

  const renderElement = (element, index) => {
    if (element.type === 'text') {
      return (
        <text key={index} x={element.x} y={element.y} textAnchor={element.anchor} style={element.style}>
          {element.text}
        </text>
      );
    }

    if (element.type === 'rect') {
      return (
        <rect
          key={index}
          x={element.x}
          y={element.y}
          width={element.width}
          height={element.height}
          fill={element.fill}
          stroke={element.stroke}
          strokeWidth={element.strokeWidth}
        />
      );
    }

    return null;
  };

  return (
    <g transform={`translate(${labelWidth}, 0)`}>
      {svgElements.map((element, index) => renderElement(element, index))}

      {/* Legend */}
      {showLegend && (
        <g transform={`translate(${chartWidth + 20}, ${chartHeight / 2 - legendHeight / 2})`}>
          {[...Array(10)].map((_, i) => {
            const value = maxValue - (i * (maxValue - minValue) / 9);
            return (
              <g key={i}>
                <rect
                  x={0}
                  y={i * legendCellHeight}
                  width={20}
                  height={legendCellHeight}
                  fill={getChartColor(9 - i)}
                  stroke="#333333"
                  strokeWidth={1}
                />
                <text
                  x={25}
                  y={i * legendCellHeight + legendCellHeight / 2 + 4}
                  style={{ ...labelStyle, fontSize: 10 }}
                >
                  {value.toFixed(0)}
                </text>
              </g>
            );
          })}
        </g>
      )}
    </g>
  );
}