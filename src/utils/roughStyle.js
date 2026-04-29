export const defaultRoughOptions = {
  roughness: 0.5,
  bowing: 1,
  stroke: '#333333',
  strokeWidth: 2,
  fill: '#f5f5f5',
  fillStyle: 'hachure',
  fillWeight: 1,
  curveFitting: 0.5,
  dashOffset: 0,
  dashGap: 0,
  zigzagOffset: 0
};

export const lineStyle = {
  stroke: '#333333',
  strokeWidth: 2,
  roughness: 0.5,
  bowing: 1
};

export const axisStyle = {
  stroke: '#666666',
  strokeWidth: 2,
  roughness: 0.3,
  bowing: 0.5
};

export const gridStyle = {
  stroke: '#e0e0e0',
  strokeWidth: 1,
  roughness: 0.2,
  bowing: 0.3
};

export const fontStyle = {
  fontFamily: 'Comic Sans MS, cursive, sans-serif',
  fontSize: 14
};

export const labelStyle = {
  fontFamily: 'Comic Sans MS, cursive, sans-serif',
  fontSize: 12,
  fill: '#333333'
};

export const titleStyle = {
  fontFamily: 'Comic Sans MS, cursive, sans-serif',
  fontSize: 18,
  fill: '#333333',
  bold: true
};

export const colors = {
  primary: '#6366f1',
  secondary: '#8b5cf6',
  accent: '#ec4899',
  success: '#10b981',
  warning: '#f59e0b',
  error: '#ef4444',
  chartColors: [
    '#6366f1',
    '#8b5cf6',
    '#ec4899',
    '#f97316',
    '#10b981',
    '#06b6d4',
    '#f59e0b',
    '#ef4444'
  ]
};

export const getChartColor = (index) => {
  return colors.chartColors[index % colors.chartColors.length];
};

export const createRoughOptions = (overrides = {}) => {
  return { ...defaultRoughOptions, ...overrides };
};

export const createBarStyle = (fillColor) => {
  return createRoughOptions({
    fill: fillColor,
    fillStyle: 'hachure'
  });
};

export const createLineStyle = (strokeColor) => {
  return createRoughOptions({
    stroke: strokeColor,
    strokeWidth: 2.5,
    fill: 'transparent'
  });
};

export const createPieStyle = (fillColor) => {
  return createRoughOptions({
    fill: fillColor,
    fillStyle: 'solid'
  });
};
