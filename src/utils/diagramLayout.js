/**
 * Diagram Layout Algorithm
 * Modular knowledge diagram with columns and blocks
 */

import rough from 'roughjs';

// Layout constants
const PADDING = 40;
const BLOCK_PADDING = 16;
const COLUMN_GAP = 60;
const BLOCK_GAP = 30;
const ARROW_SIZE = 8;

// Color mapping for emphasis
export const EMPHASIS_COLORS = {
  red: '#ef4444',
  yellow: '#f59e0b',
  green: '#10b981'
};

// Background colors
export const BACKGROUND_COLOR = '#fef9f0'; // Cream paper

/**
 * Calculate diagram layout
 * @param {Object} diagramData - Parsed diagram structure from AI
 * @param {number} width - Canvas width
 * @param {number} height - Canvas height
 * @returns {Object} Layout with positions and sizes
 */
export function calculateLayout(diagramData, width, height) {
  const { sections = [], title = '', summary = '' } = diagramData;

  const contentWidth = width - PADDING * 2;
  const numColumns = Math.min(3, Math.ceil(sections.length / 2));
  const columnWidth = (contentWidth - (numColumns - 1) * COLUMN_GAP) / numColumns;

  const layout = {
    title: { x: PADDING, y: PADDING, width: contentWidth, height: 50 },
    summary: { x: PADDING, y: PADDING + 60, width: contentWidth, height: 40 },
    columns: [],
    arrows: []
  };

  // Distribute sections into columns
  const columnSections = Array.from({ length: numColumns }, () => []);
  sections.forEach((section, index) => {
    const columnIndex = index % numColumns;
    columnSections[columnIndex].push(section);
  });

  // Calculate column positions
  const startY = PADDING + 120;
  let currentX = PADDING;

  for (let col = 0; col < numColumns; col++) {
    const sectionsInColumn = columnSections[col];
    let currentY = startY;
    const blocks = [];

    sectionsInColumn.forEach((section) => {
      const blockHeight = calculateBlockHeight(section);
      blocks.push({
        section,
        x: currentX,
        y: currentY,
        width: columnWidth,
        height: blockHeight
      });
      currentY += blockHeight + BLOCK_GAP;
    });

    layout.columns.push({
      x: currentX,
      y: startY,
      width: columnWidth,
      height: currentY - startY,
      blocks
    });

    currentX += columnWidth + COLUMN_GAP;
  }

  return layout;
}

/**
 * Calculate block height based on content
 */
function calculateBlockHeight(section) {
  const headerHeight = 36;
  const pointHeight = 24;
  const minHeight = 80;

  const pointsHeight = (section.points || []).length * pointHeight;
  const subsectionsHeight = (section.subsections || []).reduce(
    (sum, sub) => sum + calculateBlockHeight(sub),
    0
  );

  return Math.max(minHeight, headerHeight + pointsHeight + subsectionsHeight + BLOCK_PADDING * 2);
}

/**
 * Create rough.js generator for hand-drawn style
 */
export function createDiagramGenerator(options = {}) {
  const defaultOptions = {
    roughness: 1.2,
    bowing: 3,
    stroke: '#333333',
    strokeWidth: 1.5
  };
  return rough.generator({ ...defaultOptions, ...options });
}

/**
 * Draw a hand-drawn rectangle block
 */
export function drawBlock(gen, x, y, width, height, options = {}) {
  const { fill = '#ffffff', fillStyle = 'hachure', stroke = '#333333', strokeWidth = 1.5 } = options;

  return gen.rectangle(x, y, width, height, {
    fill,
    fillStyle,
    stroke,
    strokeWidth
  });
}

/**
 * Draw hand-drawn text
 */
export function drawText(text, x, y, options = {}) {
  const { fontSize = 14, fontFamily = 'Comic Sans MS, cursive', fill = '#333333', bold = false } = options;

  return {
    type: 'text',
    x,
    y,
    text,
    style: {
      fontFamily,
      fontSize,
      fill,
      fontWeight: bold ? 'bold' : 'normal'
    }
  };
}

/**
 * Draw hand-drawn arrow
 */
export function drawArrow(gen, fromX, fromY, toX, toY, options = {}) {
  const { stroke = '#666666', strokeWidth = 1 } = options;

  // Draw line
  const path = gen.linearPath([
    [fromX, fromY],
    [toX, toY]
  ], { stroke, strokeWidth });

  // Draw arrowhead
  const angle = Math.atan2(toY - fromY, toX - fromX);
  const arrowAngle1 = angle + Math.PI / 6;
  const arrowAngle2 = angle - Math.PI / 6;
  const arrowPath = gen.linearPath([
    [toX, toY],
    [toX - ARROW_SIZE * Math.cos(arrowAngle1), toY - ARROW_SIZE * Math.sin(arrowAngle1)],
    [toX - ARROW_SIZE * Math.cos(arrowAngle2), toY - ARROW_SIZE * Math.sin(arrowAngle2)]
  ], { stroke, strokeWidth });

  return { path, arrowPath };
}

/**
 * Draw separator line (dashed)
 */
export function drawSeparator(gen, x1, y1, x2, y2) {
  return gen.linearPath([
    [x1, y1],
    [x2, y2]
  ], {
    stroke: '#cccccc',
    strokeWidth: 1,
    strokeLineDash: [5, 5]
  });
}

/**
 * Get color for emphasis level
 */
export function getEmphasisColor(level) {
  switch (level) {
    case 1: return EMPHASIS_COLORS.red;
    case 2: return EMPHASIS_COLORS.yellow;
    case 3: return EMPHASIS_COLORS.green;
    default: return EMPHASIS_COLORS.yellow;
  }
}

/**
 * Aspect ratio presets
 */
export const ASPECT_RATIOS = {
  '16:9': { width: 1920, height: 1080 },
  '4:3': { width: 1600, height: 1200 },
  '3:4': { width: 1200, height: 1600 },
  '9:16': { width: 1080, height: 1920 },
  '1:1': { width: 1200, height: 1200 }
};

/**
 * Convert SVG paths to renderable elements
 */
export function pathsToElements(paths) {
  return paths.map((path, index) => ({
    type: 'path',
    d: path,
    fill: 'none',
    stroke: '#333333',
    strokeWidth: 1.5
  }));
}