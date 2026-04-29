/**
 * Diagram Renderer
 * Renders modular knowledge diagrams with hand-drawn style
 */

import { useMemo } from 'react';
import { useDiagram } from '../context/DiagramContext';
import {
  calculateLayout,
  createDiagramGenerator,
  drawBlock,
  drawText,
  drawArrow,
  drawSeparator,
  getEmphasisColor,
  ASPECT_RATIOS,
  BACKGROUND_COLOR
} from '../utils/diagramLayout';

export default function DiagramRenderer() {
  const { settings, diagramData, isGenerating } = useDiagram();
  const { aspectRatio = '16:9' } = settings;

  const { width, height } = ASPECT_RATIOS[aspectRatio] || ASPECT_RATIOS['16:9'];

  const mergedOptions = useMemo(() => ({
    roughness: settings.roughness || 1.2,
    bowing: settings.bowing || 2
  }), [settings.roughness, settings.bowing]);

  const gen = useMemo(() => createDiagramGenerator(mergedOptions), [mergedOptions]);

  const layout = useMemo(() => {
    if (!diagramData) return null;
    return calculateLayout(diagramData, width, height);
  }, [diagramData, width, height]);

  const svgElements = useMemo(() => {
    if (!layout || !diagramData) return [];

    const elements = [];
    const { title, summary, sections = [] } = diagramData;

    // Background
    elements.push({
      type: 'rect',
      x: 0,
      y: 0,
      width,
      height,
      fill: BACKGROUND_COLOR,
      stroke: 'none'
    });

    // Title block
    const titleBlock = gen.rectangle(
      layout.title.x,
      layout.title.y,
      layout.title.width,
      layout.title.height,
      { fill: '#6366f1', fillStyle: 'hachure', stroke: '#333', strokeWidth: 2 }
    );
    elements.push({
      type: 'path',
      d: gen.toPaths(titleBlock)[0]?.d || '',
      fill: '#6366f1',
      stroke: '#333',
      strokeWidth: 2
    });

    // Title text
    elements.push({
      type: 'text',
      x: width / 2,
      y: layout.title.y + 32,
      text: title,
      anchor: 'middle',
      style: { fontSize: 24, fontFamily: 'Comic Sans MS, cursive', fill: '#fff', fontWeight: 'bold' }
    });

    // Summary text
    if (summary) {
      elements.push({
        type: 'text',
        x: width / 2,
        y: layout.summary.y + 25,
        text: summary,
        anchor: 'middle',
        style: { fontSize: 14, fontFamily: 'Comic Sans MS, cursive', fill: '#666', italic: true }
      });
    }

    // Render columns and blocks
    layout.columns.forEach((column, colIndex) => {
      // Column header line
      if (colIndex > 0) {
        const sepPath = drawSeparator(gen, column.x - COLUMN_GAP / 2, column.y, column.x - COLUMN_GAP / 2, column.y + column.height);
        const sepPaths = gen.toPaths(sepPath);
        sepPaths.forEach(p => {
          elements.push({
            type: 'path',
            d: p.d,
            fill: 'none',
            stroke: '#e0e0e0',
            strokeWidth: 1
          });
        });
      }

      // Blocks
      column.blocks.forEach((block, blockIndex) => {
        const { section } = block;
        const emphasisColor = getEmphasisColor(section.level || 2);
        const fillColor = section.color === 'red' ? '#fef2f2' :
                          section.color === 'yellow' ? '#fefbeb' :
                          section.color === 'green' ? '#f0fdf4' : '#ffffff';

        // Block background
        const blockPath = drawBlock(gen, block.x, block.y, block.width, block.height, {
          fill: fillColor,
          fillStyle: 'hachure',
          stroke: emphasisColor,
          strokeWidth: 2
        });
        const blockPaths = gen.toPaths(blockPath);
        blockPaths.forEach(p => {
          elements.push({
            type: 'path',
            d: p.d,
            fill: p.fill || fillColor,
            stroke: emphasisColor,
            strokeWidth: 2
          });
        });

        // Left accent bar
        const accentPath = gen.rectangle(
          block.x,
          block.y,
          4,
          block.height,
          { fill: emphasisColor, stroke: 'none' }
        );
        elements.push({
          type: 'path',
          d: gen.toPaths(accentPath)[0]?.d || '',
          fill: emphasisColor,
          stroke: 'none'
        });

        // Section heading
        elements.push({
          type: 'text',
          x: block.x + 16,
          y: block.y + 24,
          text: section.heading || '无标题',
          anchor: 'start',
          style: {
            fontSize: 16,
            fontFamily: 'Comic Sans MS, cursive',
            fill: '#333',
            fontWeight: 'bold'
          }
        });

        // Keywords
        if (section.keywords && section.keywords.length > 0) {
          const keywordText = section.keywords.join(' · ');
          elements.push({
            type: 'text',
            x: block.x + 16,
            y: block.y + 42,
            text: keywordText,
            anchor: 'start',
            style: {
              fontSize: 11,
              fontFamily: 'Comic Sans MS, cursive',
              fill: emphasisColor
            }
          });
        }

        // Points
        const points = section.points || [];
        points.forEach((point, pointIndex) => {
          const pointY = block.y + 60 + pointIndex * 22;

          // Bullet point (small circle)
          const bulletPath = gen.circle(block.x + 20, pointY - 4, 4, {
            fill: emphasisColor,
            stroke: 'none'
          });
          elements.push({
            type: 'path',
            d: gen.toPaths(bulletPath)[0]?.d || '',
            fill: emphasisColor,
            stroke: 'none'
          });

          // Point text
          elements.push({
            type: 'text',
            x: block.x + 32,
            y: pointY,
            text: point,
            anchor: 'start',
            style: {
              fontSize: 12,
              fontFamily: 'Comic Sans MS, cursive',
              fill: '#444'
            }
          });
        });

        // Subsections (nested)
        const subsections = section.subsections || [];
        if (subsections.length > 0) {
          let subY = block.y + 60 + points.length * 22 + 10;

          subsections.forEach((sub) => {
            const subColor = getEmphasisColor(sub.level || 3);
            const subFill = sub.color === 'red' ? '#fef2f2' :
                           sub.color === 'yellow' ? '#fefbeb' :
                           sub.color === 'green' ? '#f0fdf4' : '#fafafa';

            const subPath = gen.rectangle(
              block.x + 16,
              subY,
              block.width - 32,
              40,
              { fill: subFill, fillStyle: 'cross-hatch', stroke: subColor, strokeWidth: 1 }
            );
            const subPaths = gen.toPaths(subPath);
            subPaths.forEach(p => {
              elements.push({
                type: 'path',
                d: p.d,
                fill: p.fill || subFill,
                stroke: subColor,
                strokeWidth: 1
              });
            });

            elements.push({
              type: 'text',
              x: block.x + 24,
              y: subY + 16,
              text: sub.heading || '',
              anchor: 'start',
              style: {
                fontSize: 11,
                fontFamily: 'Comic Sans MS, cursive',
                fill: '#666',
                fontWeight: 'bold'
              }
            });

            elements.push({
              type: 'text',
              x: block.x + 24,
              y: subY + 30,
              text: (sub.points || []).join(', '),
              anchor: 'start',
              style: {
                fontSize: 10,
                fontFamily: 'Comic Sans MS, cursive',
                fill: '#666'
              }
            });

            subY += 50;
          });
        }
      });
    });

    return elements;
  }, [layout, diagramData, gen, width, height]);

  const renderElement = (element, index) => {
    if (element.type === 'text') {
      return (
        <text
          key={index}
          x={element.x}
          y={element.y}
          textAnchor={element.anchor || 'start'}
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
          stroke={element.stroke || '#333'}
          strokeWidth={element.strokeWidth || 1}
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
          fill={element.fill || '#fff'}
          stroke={element.stroke || 'none'}
        />
      );
    }

    return null;
  };

  if (isGenerating) {
    return (
      <div style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: BACKGROUND_COLOR,
        borderRadius: '12px'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '32px', marginBottom: '16px' }}>🎨</div>
          <div style={{ fontSize: '16px', color: '#666' }}>AI 正在分析文本...</div>
          <div style={{ fontSize: '12px', color: '#999', marginTop: '8px' }}>
            这可能需要几秒钟
          </div>
        </div>
      </div>
    );
  }

  if (!diagramData) {
    return (
      <div style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: BACKGROUND_COLOR,
        borderRadius: '12px',
        flexDirection: 'column'
      }}>
        <div style={{ fontSize: '48px', marginBottom: '16px' }}>📋</div>
        <div style={{ fontSize: '16px', color: '#666' }}>输入文本，AI 将生成信息图</div>
        <div style={{ fontSize: '12px', color: '#999', marginTop: '8px' }}>
          支持 TXT 文件和图片 OCR
        </div>
      </div>
    );
  }

  return (
    <div style={{
      width: '100%',
      height: '100%',
      overflow: 'auto',
      background: '#f5f5f5',
      borderRadius: '12px',
      padding: '20px'
    }}>
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        style={{
          background: BACKGROUND_COLOR,
          borderRadius: '8px',
          boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
        }}
      >
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Comic+Sans+MS&display=swap');
        `}</style>
        {svgElements.map((element, index) => renderElement(element, index))}
      </svg>
    </div>
  );
}