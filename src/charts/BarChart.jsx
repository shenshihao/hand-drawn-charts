import { useMemo } from 'react';
import rough from 'roughjs';
import { fontStyle, labelStyle, getChartColor, defaultRoughOptions } from '../utils/roughStyle';
import { margins } from './base/BaseChart';

export default function BarChart({
  data = [],
  width = 400,
  height = 300,
  roughOptions = {},
  showGrid = true,
  showLabels = true,
  xLabel = '',
  yLabel = ''
}) {
  const chartHeight = height - margins.top - margins.bottom;
  const chartWidth = width - margins.left - margins.right;

  const { maxValue, minValue, yTicks, xLabels } = useMemo(() => {
    if (!data || data.length === 0) {
      return { maxValue: 100, minValue: 0, yTicks: [], xLabels: [] };
    }

    const values = data.map(d => d.value);
    const max = Math.max(...values, 1);
    const min = Math.min(0, ...values);
    const range = max - min || 1;

    const tickCount = 5;
    const tickStep = range / tickCount;
    const ticks = [];
    for (let i = 0; i <= tickCount; i++) {
      ticks.push(min + tickStep * i);
    }

    const labels = data.map(d => d.label || '');

    return { maxValue: max, minValue: min, yTicks: ticks, xLabels: labels };
  }, [data]);

  const scaleY = (value) => {
    const range = maxValue - minValue || 1;
    return chartHeight - ((value - minValue) / range) * chartHeight;
  };

  const barWidth = data.length > 0 ? (chartWidth / data.length) * 0.7 : 20;
  const barGap = data.length > 0 ? (chartWidth / data.length) * 0.3 : 10;

  const mergedOptions = useMemo(() => ({
    ...defaultRoughOptions,
    ...roughOptions
  }), [roughOptions]);

  const gen = useMemo(() => {
    return rough.generator(mergedOptions);
  }, [mergedOptions]);

  const svgElements = useMemo(() => {
    const elements = [];

    // Draw grid lines
    if (showGrid) {
      yTicks.forEach((tick) => {
        const y = scaleY(tick);
        elements.push({
          type: 'path',
          d: `M 0 ${y} L ${chartWidth} ${y}`,
          stroke: '#e0e0e0',
          strokeWidth: 1
        });
      });
    }

    // Draw Y-axis
    elements.push({
      type: 'line',
      x1: 0,
      y1: 0,
      x2: 0,
      y2: chartHeight,
      stroke: '#666666',
      strokeWidth: 2
    });

    // Draw X-axis
    elements.push({
      type: 'line',
      x1: 0,
      y1: chartHeight,
      x2: chartWidth,
      y2: chartHeight,
      stroke: '#666666',
      strokeWidth: 2
    });

    // Draw bars
    data.forEach((item, index) => {
      const x = index * (barWidth + barGap) + barGap / 2;
      const barHeight = Math.abs(scaleY(item.value) - scaleY(minValue));
      const y = item.value >= 0 ? scaleY(item.value) : scaleY(0);
      const fillColor = getChartColor(index);

      // Get rough rectangle paths
      const rectShape = gen.rectangle(x, y, barWidth, barHeight, {
        fill: fillColor,
        fillStyle: 'hachure',
        stroke: '#333333',
        strokeWidth: 2
      });
      const paths = gen.toPaths(rectShape);
      paths.forEach(path => {
        elements.push({
          type: 'path',
          d: path.d,
          fill: path.fill || 'none',
          stroke: path.stroke,
          strokeWidth: path.strokeWidth
        });
      });

      // Value label
      elements.push({
        type: 'text',
        x: x + barWidth / 2,
        y: y - 8,
        text: item.value.toString(),
        anchor: 'middle',
        style: { ...labelStyle, fontSize: 11, fill: '#333333' }
      });

      // X-axis label
      if (showLabels && xLabels[index]) {
        elements.push({
          type: 'text',
          x: x + barWidth / 2,
          y: chartHeight + 20,
          text: xLabels[index],
          anchor: 'middle',
          style: { ...labelStyle, fontSize: 12 }
        });
      }
    });

    // Y-axis tick labels
    yTicks.forEach((tick, i) => {
      elements.push({
        type: 'text',
        x: -10,
        y: scaleY(tick) + 4,
        text: tick.toFixed(0),
        anchor: 'end',
        style: { ...labelStyle, fontSize: 11 }
      });
    });

    return elements;
  }, [data, chartWidth, chartHeight, barWidth, barGap, yTicks, xLabels, showGrid, showLabels, minValue, gen]);

  const renderElement = (element, index) => {
    if (element.type === 'text') {
      return (
        <text
          key={index}
          x={element.x}
          y={element.y}
          textAnchor={element.anchor}
          style={element.style}
        >
          {element.text}
        </text>
      );
    }

    if (element.type === 'path') {
      return (
        <path
          key={index}
          d={element.d}
          fill={element.fill || 'none'}
          stroke={element.stroke}
          strokeWidth={element.strokeWidth}
        />
      );
    }

    if (element.type === 'line') {
      return (
        <line
          key={index}
          x1={element.x1}
          y1={element.y1}
          x2={element.x2}
          y2={element.y2}
          stroke={element.stroke}
          strokeWidth={element.strokeWidth}
        />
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
    <g>
      {svgElements.map((element, index) => renderElement(element, index))}
    </g>
  );
}
