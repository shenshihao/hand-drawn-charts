import { useRef, useEffect, useState, useMemo } from 'react';
import rough from 'roughjs';
import { defaultRoughOptions, fontStyle } from '../../utils/roughStyle';

const margins = { top: 40, right: 40, bottom: 60, left: 70 };

export default function BaseChart({
  children,
  width = 600,
  height = 400,
  roughOptions = {},
  showGrid = true,
  title = '',
  xLabel = '',
  yLabel = ''
}) {
  const svgRef = useRef(null);
  const [dimensions, setDimensions] = useState({ width, height });

  useEffect(() => {
    if (svgRef.current) {
      const resizeObserver = new ResizeObserver(entries => {
        for (const entry of entries) {
          setDimensions({
            width: entry.contentRect.width,
            height: entry.contentRect.height
          });
        }
      });

      resizeObserver.observe(svgRef.current.parentElement);
      return () => resizeObserver.disconnect();
    }
  }, []);

  const chartWidth = dimensions.width - margins.left - margins.right;
  const chartHeight = dimensions.height - margins.top - margins.bottom;

  const mergedOptions = useMemo(() => ({
    ...defaultRoughOptions,
    ...roughOptions
  }), [roughOptions]);

  const roughCanvas = useMemo(() => {
    if (!svgRef.current) return null;
    return rough.svg(svgRef.current, {
      options: mergedOptions
    });
  }, [mergedOptions]);

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      <svg
        ref={svgRef}
        width={dimensions.width}
        height={dimensions.height}
        style={{ display: 'block' }}
      >
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Comic+Sans+MS&display=swap');
        `}</style>

        {title && (
          <text
            x={dimensions.width / 2}
            y={20}
            textAnchor="middle"
            style={{ ...fontStyle, fontSize: 18, fontWeight: 'bold', fill: '#333333' }}
          >
            {title}
          </text>
        )}

        <g className="chart-content" transform={`translate(${margins.left}, ${margins.top})`}>
          {children({
            width: chartWidth,
            height: chartHeight,
            roughCanvas,
            roughOptions: mergedOptions
          })}
        </g>

        {xLabel && (
          <text
            x={dimensions.width / 2}
            y={dimensions.height - 10}
            textAnchor="middle"
            style={{ ...fontStyle, fontSize: 14, fill: '#666666' }}
          >
            {xLabel}
          </text>
        )}

        {yLabel && (
          <text
            x={15}
            y={dimensions.height / 2}
            textAnchor="middle"
            transform={`rotate(-90, 15, ${dimensions.height / 2})`}
            style={{ ...fontStyle, fontSize: 14, fill: '#666666' }}
          >
            {yLabel}
          </text>
        )}
      </svg>
    </div>
  );
}

export { margins };
