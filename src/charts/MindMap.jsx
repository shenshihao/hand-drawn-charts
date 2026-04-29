import { useMemo } from 'react';
import rough from 'roughjs';
import { fontStyle, labelStyle, getChartColor, defaultRoughOptions } from '../utils/roughStyle';

export default function MindMap({
  data = [],
  width = 500,
  height = 400,
  roughOptions = {},
  direction = 'TB'
}) {
  const centerX = width / 2;
  const centerY = height / 2;
  const branchLength = 100;
  const nodeRadius = 30;
  const angleSpread = Math.PI / 3;

  const mergedOptions = useMemo(() => ({
    ...defaultRoughOptions,
    ...roughOptions
  }), [roughOptions]);

  const gen = useMemo(() => {
    return rough.generator(mergedOptions);
  }, [mergedOptions]);

  const layout = useMemo(() => {
    const rootNode = {
      id: 'root',
      label: data.rootLabel || data.label || 'Central Topic',
      x: centerX,
      y: centerY,
      radius: nodeRadius * 1.2
    };

    const branches = [];
    const items = data.children || data.items || [];

    items.forEach((item, index) => {
      const totalItems = items.length;
      const angleOffset = -angleSpread / 2 + (angleSpread / (totalItems - 1 || 1)) * index;

      const branchX = direction === 'TB'
        ? centerX
        : centerX + branchLength * Math.cos(angleOffset - Math.PI / 2);
      const branchY = direction === 'TB'
        ? centerY + branchLength * Math.sin(angleOffset - Math.PI / 2) + branchLength
        : centerY;

      branches.push({
        id: item.id || `branch-${index}`,
        label: item.label || item.value || `Topic ${index + 1}`,
        x: branchX,
        y: branchY,
        radius: nodeRadius,
        color: getChartColor(index),
        children: item.children || []
      });
    });

    return { root: rootNode, branches };
  }, [data, width, height, centerX, centerY, direction]);

  const svgElements = useMemo(() => {
    const elements = [];

    // Draw branches from root to each topic
    layout.branches.forEach((branch, index) => {
      let lineShape;

      if (direction === 'TB') {
        lineShape = gen.linearPath([
          [layout.root.x, layout.root.y + layout.root.radius],
          [layout.root.x, layout.root.y + layout.root.radius + 30],
          [branch.x, branch.y - branch.radius - 30],
          [branch.x, branch.y - branch.radius]
        ], {
          stroke: branch.color,
          strokeWidth: 2
        });
      } else {
        lineShape = gen.linearPath([
          [layout.root.x + layout.root.radius, layout.root.y],
          [layout.root.x + layout.root.radius + 30, layout.root.y],
          [branch.x - branch.radius - 30, branch.y],
          [branch.x - branch.radius, branch.y]
        ], {
          stroke: branch.color,
          strokeWidth: 2
        });
      }

      const linePaths = gen.toPaths(lineShape);
      linePaths.forEach(p => {
        elements.push({
          type: 'path',
          d: p.d,
          fill: p.fill || 'none',
          stroke: p.stroke,
          strokeWidth: p.strokeWidth
        });
      });

      // Draw sub-branches (children)
      const subBranches = branch.children || [];
      if (subBranches.length > 0) {
        const subAngleSpread = Math.PI / 2;
        const subBranchLength = 60;

        subBranches.forEach((subItem, subIndex) => {
          const subAngle = -subAngleSpread / 2 + (subAngleSpread / (subBranches.length - 1 || 1)) * subIndex;

          const subBranchX = branch.x + subBranchLength * Math.cos(subAngle - Math.PI / 2);
          const subBranchY = direction === 'TB'
            ? branch.y + subBranchLength * Math.sin(subAngle - Math.PI / 2)
            : branch.y + subBranchLength * Math.sin(subAngle);

          // Sub-branch line
          let subShape;
          if (direction === 'TB') {
            subShape = gen.linearPath([
              [branch.x, branch.y - branch.radius],
              [branch.x, subBranchY],
              [subBranchX, subBranchY]
            ], {
              stroke: branch.color,
              strokeWidth: 1.5
            });
          } else {
            subShape = gen.linearPath([
              [branch.x, branch.y],
              [subBranchX, branch.y],
              [subBranchX, subBranchY]
            ], {
              stroke: branch.color,
              strokeWidth: 1.5
            });
          }

          const subPaths = gen.toPaths(subShape);
          subPaths.forEach(p => {
            elements.push({
              type: 'path',
              d: p.d,
              fill: p.fill || 'none',
              stroke: p.stroke,
              strokeWidth: p.strokeWidth
            });
          });

          // Sub-branch node
          const subNodeShape = gen.ellipse(subBranchX, subBranchY, 40, 20, {
            fill: branch.color,
            fillStyle: 'hachure',
            stroke: '#333333',
            strokeWidth: 1.5
          });
          const subNodePaths = gen.toPaths(subNodeShape);
          subNodePaths.forEach(p => {
            elements.push({
              type: 'path',
              d: p.d,
              fill: p.fill || 'none',
              stroke: p.stroke,
              strokeWidth: p.strokeWidth
            });
          });

          // Sub-branch label
          elements.push({
            type: 'text',
            x: subBranchX,
            y: subBranchY + 4,
            text: subItem.label || subItem.value || '',
            anchor: 'middle',
            style: {
              ...labelStyle,
              fontSize: 10,
              fill: '#333333'
            }
          });
        });
      }

      // Branch node
      const branchShape = gen.ellipse(branch.x, branch.y, branch.radius * 2, branch.radius, {
        fill: branch.color,
        fillStyle: 'hachure',
        stroke: '#333333',
        strokeWidth: 2
      });
      const branchPaths = gen.toPaths(branchShape);
      branchPaths.forEach(p => {
        elements.push({
          type: 'path',
          d: p.d,
          fill: p.fill || 'none',
          stroke: p.stroke,
          strokeWidth: p.strokeWidth
        });
      });

      // Branch label
      elements.push({
        type: 'text',
        x: branch.x,
        y: branch.y + 4,
        text: branch.label,
        anchor: 'middle',
        style: {
          ...labelStyle,
          fontSize: 12,
          fill: '#ffffff',
          fontWeight: 'bold'
        }
      });
    });

    // Draw root node
    const rootShape = gen.ellipse(layout.root.x, layout.root.y, layout.root.radius * 2, layout.root.radius, {
      fill: '#6366f1',
      fillStyle: 'hachure',
      stroke: '#333333',
      strokeWidth: 3
    });
    const rootPaths = gen.toPaths(rootShape);
    rootPaths.forEach(p => {
      elements.push({
        type: 'path',
        d: p.d,
        fill: p.fill || 'none',
        stroke: p.stroke,
        strokeWidth: p.strokeWidth
      });
    });

    // Root label
    elements.push({
      type: 'text',
      x: layout.root.x,
      y: layout.root.y + 5,
      text: layout.root.label,
      anchor: 'middle',
      style: {
        ...labelStyle,
        fontSize: 14,
        fill: '#ffffff',
        fontWeight: 'bold'
      }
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