import { useMemo } from 'react';
import rough from 'roughjs';
import { fontStyle, labelStyle, getChartColor, defaultRoughOptions } from '../utils/roughStyle';
import { margins } from './base/BaseChart';

export default function LineChart({
  data = [],
  width = 400,
  height = 300,
  roughOptions = {},
  showGrid = true,
  showLabels = true,
  showPoints = true,
  xLabel = '',
  yLabel = '',
  fillArea = false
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

  const scaleX = (index) => (index / (data.length - 1 || 1)) * chartWidth;
  const scaleY = (value) => {
    const range = maxValue - minValue || 1;
    return chartHeight - ((value - minValue) / range) * chartHeight;
  };

  const pointRadius = 5;
  const mergedOptions = useMemo(() => ({
    ...defaultRoughOptions,
    ...roughOptions
  }), [roughOptions]);

  const gen = useMemo(() => {
    return rough.generator(mergedOptions);
  }, [mergedOptions]);

  const svgElements = useMemo(() => {
    if (!data || data.length === 0) return [];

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
      x1: 0, y1: 0, x2: 0, y2: chartHeight,
      stroke: '#666666', strokeWidth: 2
    });

    // Draw X-axis
    elements.push({
      type: 'line',
      x1: 0, y1: chartHeight, x2: chartWidth, y2: chartHeight,
      stroke: '#666666', strokeWidth: 2
    });

    // Generate points
    const points = data.map((item, index) => ({
      x: scaleX(index),
      y: scaleY(item.value),
      value: item.value,
      label: xLabels[index] || ''
    }));

    // Draw line
    if (points.length > 1) {
      const lineShape = gen.linearPath(points.map(p => [p.x, p.y]), {
        stroke: getChartColor(0),
        strokeWidth: 3
      });
      const linePaths = gen.toPaths(lineShape);
      linePaths.forEach(path => {
        elements.push({
          type: 'path',
          d: path.d,
          fill: path.fill || 'none',
          stroke: path.stroke,
          strokeWidth: path.strokeWidth
        });
      });

      // Fill area under line if enabled
      if (fillArea) {
        const areaPoints = [...points.map(p => [p.x, p.y]), [points[points.length - 1].x, chartHeight], [points[0].x, chartHeight]];
        const areaShape = gen.linearPath(areaPoints, {
          fill: 'rgba(99, 102, 241, 0.2)',
          fillStyle: 'solid'
        });
        const areaPaths = gen.toPaths(areaShape);
        areaPaths.forEach(path => {
          elements.push({
            type: 'path',
            d: path.d,
            fill: path.fill || 'none',
            stroke: path.stroke || 'none',
            strokeWidth: path.strokeWidth || 0
          });
        });
      }
    }

    // Draw points
    if (showPoints) {
      points.forEach((point, index) => {
        const circleShape = gen.circle(point.x, point.y, pointRadius * 2, {
          fill: getChartColor(0),
          stroke: '#333333',
          strokeWidth: 2
        });
        const circlePaths = gen.toPaths(circleShape);
        circlePaths.forEach(path => {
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
          x: point.x,
          y: point.y - 12,
          text: point.value.toString(),
          anchor: 'middle',
          style: { ...labelStyle, fontSize: 11, fill: '#333333' }
        });

        // X-axis label
        if (showLabels && point.label) {
          elements.push({
            type: 'text',
            x: point.x,
            y: chartHeight + 20,
            text: point.label,
            anchor: 'middle',
            style: { ...labelStyle, fontSize: 12 }
          });
        }
      });
    }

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
  }, [data, chartWidth, chartHeight, showGrid, showLabels, showPoints, fillArea, gen]);

  const renderElement = (element, index) => {
    if (element.type === 'text') {
      return (
        <text key={index} x={element.x} y={element.y} textAnchor={element.anchor} style={element.style}>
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

    return null;
  };

  return (
    <g>
      {svgElements.map((element, index) => renderElement(element, index))}
    </g>
  );
}
