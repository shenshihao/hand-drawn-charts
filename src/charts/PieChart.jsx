import { useMemo } from 'react';
import rough from 'roughjs';
import { fontStyle, labelStyle, getChartColor, defaultRoughOptions } from '../utils/roughStyle';

export default function PieChart({
  data = [],
  width = 400,
  height = 300,
  roughOptions = {},
  showLabels = true,
  showPercentages = true
}) {
  const centerX = width / 2;
  const centerY = height / 2;
  const radius = Math.min(width, height) / 2 - 40;

  const total = useMemo(() => {
    return data.reduce((sum, item) => sum + Math.max(0, item.value), 0);
  }, [data]);

  const slices = useMemo(() => {
    if (total === 0) return [];

    let currentAngle = -Math.PI / 2;
    return data.map((item, index) => {
      const percentage = Math.max(0, item.value) / total;
      const angle = percentage * 2 * Math.PI;
      const startAngle = currentAngle;
      const endAngle = currentAngle + angle;
      currentAngle = endAngle;

      return {
        ...item,
        percentage,
        startAngle,
        endAngle,
        color: getChartColor(index)
      };
    });
  }, [data, total]);

  const describeArc = (cx, cy, r, startAngle, endAngle) => {
    const start = {
      x: cx + r * Math.cos(startAngle),
      y: cy + r * Math.sin(startAngle)
    };
    const end = {
      x: cx + r * Math.cos(endAngle),
      y: cy + r * Math.sin(endAngle)
    };
    const largeArcFlag = endAngle - startAngle > Math.PI ? 1 : 0;

    return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArcFlag} 1 ${end.x} ${end.y} Z`;
  };

  const mergedOptions = useMemo(() => ({
    ...defaultRoughOptions,
    ...roughOptions
  }), [roughOptions]);

  const gen = useMemo(() => {
    return rough.generator(mergedOptions);
  }, [mergedOptions]);

  const svgElements = useMemo(() => {
    if (slices.length === 0) return [];

    const elements = [];

    slices.forEach((slice, index) => {
      const path = describeArc(centerX, centerY, radius, slice.startAngle, slice.endAngle);

      const polygonShape = gen.polygon([
        [centerX, centerY],
        [centerX + radius * Math.cos(slice.startAngle), centerY + radius * Math.sin(slice.startAngle)],
        [centerX + radius * Math.cos(slice.endAngle), centerY + radius * Math.sin(slice.endAngle)]
      ], {
        fill: slice.color,
        fillStyle: 'hachure',
        stroke: '#333333',
        strokeWidth: 2
      });
      const paths = gen.toPaths(polygonShape);
      paths.forEach(p => {
        elements.push({
          type: 'path',
          d: p.d,
          fill: p.fill || 'none',
          stroke: p.stroke,
          strokeWidth: p.strokeWidth
        });
      });

      // Label line and text
      if (showLabels || showPercentages) {
        const midAngle = (slice.startAngle + slice.endAngle) / 2;
        const labelRadius = radius * 0.65;
        const labelX = centerX + labelRadius * Math.cos(midAngle);
        const labelY = centerY + labelRadius * Math.sin(midAngle);

        if (showLabels) {
          elements.push({
            type: 'text',
            x: labelX,
            y: labelY,
            text: slice.label || '',
            anchor: 'middle',
            style: {
              ...labelStyle,
              fontSize: 12,
              fill: '#ffffff',
              fontWeight: 'bold'
            }
          });
        }

        if (showPercentages) {
          elements.push({
            type: 'text',
            x: labelX,
            y: labelY + (showLabels ? 16 : 0),
            text: `${(slice.percentage * 100).toFixed(0)}%`,
            anchor: 'middle',
            style: {
              ...labelStyle,
              fontSize: 11,
              fill: '#ffffff'
            }
          });
        }
      }
    });

    return elements;
  }, [slices, centerX, centerY, radius, showLabels, showPercentages, gen]);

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
