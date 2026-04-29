import { useMemo } from 'react';
import rough from 'roughjs';
import { fontStyle, labelStyle, defaultRoughOptions } from '../utils/roughStyle';

export default function FlowChart({
  data = [],
  width = 400,
  height = 300,
  roughOptions = {},
  direction = 'TB'
}) {
  const nodeWidth = 120;
  const nodeHeight = 50;
  const horizontalGap = 60;
  const verticalGap = 40;

  const mergedOptions = useMemo(() => ({
    ...defaultRoughOptions,
    ...roughOptions
  }), [roughOptions]);

  const gen = useMemo(() => {
    return rough.generator(mergedOptions);
  }, [mergedOptions]);

  const layout = useMemo(() => {
    if (!data || data.length === 0) return { nodes: [], links: [] };

    const nodes = [];
    const links = [];

    if (direction === 'TB') {
      const startX = width / 2;
      const startY = nodeHeight / 2 + 20;

      data.forEach((item, index) => {
        const x = startX;
        const y = startY + index * (nodeHeight + verticalGap);

        nodes.push({
          id: item.id || `node-${index}`,
          label: item.label || item.value || `Step ${index + 1}`,
          x,
          y,
          width: nodeWidth,
          height: nodeHeight,
          shape: item.shape || 'rectangle'
        });

        if (index > 0) {
          links.push({
            from: data[index - 1].id || `node-${index - 1}`,
            to: item.id || `node-${index}`,
            fromX: nodes[index - 1].x,
            fromY: nodes[index - 1].y + nodeHeight / 2,
            toX: x,
            toY: y - nodeHeight / 2
          });
        }
      });
    } else {
      const startX = nodeWidth / 2 + 20;
      const startY = height / 2;

      data.forEach((item, index) => {
        const x = startX + index * (nodeWidth + horizontalGap);
        const y = startY;

        nodes.push({
          id: item.id || `node-${index}`,
          label: item.label || item.value || `Step ${index + 1}`,
          x,
          y,
          width: nodeWidth,
          height: nodeHeight,
          shape: item.shape || 'rectangle'
        });

        if (index > 0) {
          links.push({
            from: data[index - 1].id || `node-${index - 1}`,
            to: item.id || `node-${index}`,
            fromX: nodes[index - 1].x + nodeWidth / 2,
            fromY: y,
            toX: x - nodeWidth / 2,
            toY: y
          });
        }
      });
    }

    return { nodes, links };
  }, [data, width, height, direction]);

  const svgElements = useMemo(() => {
    if (layout.nodes.length === 0) return [];

    const elements = [];

    // Draw links
    layout.links.forEach(link => {
      if (direction === 'TB') {
        const midY = (link.fromY + link.toY) / 2;
        const linkShape = gen.linearPath([
          [link.fromX, link.fromY],
          [link.fromX, midY],
          [link.toX, midY],
          [link.toX, link.toY]
        ], {
          stroke: '#333333',
          strokeWidth: 2
        });
        const linkPaths = gen.toPaths(linkShape);
        linkPaths.forEach(p => {
          elements.push({
            type: 'path',
            d: p.d,
            fill: p.fill || 'none',
            stroke: p.stroke,
            strokeWidth: p.strokeWidth
          });
        });

        // Arrow head
        const arrowShape = gen.linearPath([
          [link.toX - 6, link.toY - 8],
          [link.toX, link.toY],
          [link.toX + 6, link.toY - 8]
        ], {
          stroke: '#333333',
          strokeWidth: 2
        });
        const arrowPaths = gen.toPaths(arrowShape);
        arrowPaths.forEach(p => {
          elements.push({
            type: 'path',
            d: p.d,
            fill: p.fill || 'none',
            stroke: p.stroke,
            strokeWidth: p.strokeWidth
          });
        });
      } else {
        const midX = (link.fromX + link.toX) / 2;
        const linkShape = gen.linearPath([
          [link.fromX, link.fromY],
          [midX, link.fromY],
          [midX, link.toY],
          [link.toX, link.toY]
        ], {
          stroke: '#333333',
          strokeWidth: 2
        });
        const linkPaths = gen.toPaths(linkShape);
        linkPaths.forEach(p => {
          elements.push({
            type: 'path',
            d: p.d,
            fill: p.fill || 'none',
            stroke: p.stroke,
            strokeWidth: p.strokeWidth
          });
        });

        // Arrow head
        const arrowShape = gen.linearPath([
          [link.toX - 8, link.toY - 6],
          [link.toX, link.toY],
          [link.toX - 8, link.toY + 6]
        ], {
          stroke: '#333333',
          strokeWidth: 2
        });
        const arrowPaths = gen.toPaths(arrowShape);
        arrowPaths.forEach(p => {
          elements.push({
            type: 'path',
            d: p.d,
            fill: p.fill || 'none',
            stroke: p.stroke,
            strokeWidth: p.strokeWidth
          });
        });
      }
    });

    // Draw nodes
    layout.nodes.forEach(node => {
      let shape;

      switch (node.shape) {
        case 'diamond':
          shape = gen.polygon([
            [node.x, node.y - node.height / 2],
            [node.x + node.width / 2, node.y],
            [node.x, node.y + node.height / 2],
            [node.x - node.width / 2, node.y]
          ], {
            fill: '#f0f0f0',
            fillStyle: 'hachure',
            stroke: '#333333',
            strokeWidth: 2
          });
          break;
        case 'oval':
          shape = gen.ellipse(node.x, node.y, node.width, node.height * 0.6, {
            fill: '#f0f0f0',
            fillStyle: 'hachure',
            stroke: '#333333',
            strokeWidth: 2
          });
          break;
        default:
          shape = gen.rectangle(
            node.x - node.width / 2,
            node.y - node.height / 2,
            node.width,
            node.height,
            {
              fill: '#f0f0f0',
              fillStyle: 'hachure',
              stroke: '#333333',
              strokeWidth: 2
            }
          );
      }

      const paths = gen.toPaths(shape);
      paths.forEach(p => {
        elements.push({
          type: 'path',
          d: p.d,
          fill: p.fill || 'none',
          stroke: p.stroke,
          strokeWidth: p.strokeWidth
        });
      });

      // Node label
      elements.push({
        type: 'text',
        x: node.x,
        y: node.y + 4,
        text: node.label,
        anchor: 'middle',
        style: {
          ...labelStyle,
          fontSize: 12,
          fill: '#333333'
        }
      });
    });

    return elements;
  }, [layout, direction, gen]);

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

    return null;
  };

  return (
    <g>
      {svgElements.map((element, index) => renderElement(element, index))}
    </g>
  );
}