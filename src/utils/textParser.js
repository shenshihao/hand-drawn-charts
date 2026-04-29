/**
 * Text to Chart Parser
 * Parses natural language text to extract chart data and determine chart type
 */

// Patterns for extracting label-value pairs
const patterns = [
  // Chinese: "苹果30个" / "苹果: 30" / "苹果 30"
  /([一-龥a-zA-Z][^\d,\s：:]*?)[\s：:]+(\d+(?:\.\d+)?)\s*(?:个|只|件|吨|kg|克|斤|台|部|次|人|元|万|%|\w+)?/g,
  // English: "Apple: 30" / "Apple 30"
  /([a-zA-Z][^\d,\s:]*?)[\s:]+(\d+(?:\.\d+)?)\s*(?:\w+)?/gi,
  // Numbers at start: "30 苹果" or "30个 苹果"
  /(\d+(?:\.\d+)?)\s*(?:个|只|件|吨|kg|克|斤|台|部|次|人|元|万|%|\w+)?[\s,，]*(.{1,20}?)(?=,|，|$)/g,
];

// Chart type keywords
const chartTypeKeywords = {
  pie: ['占比', '比例', '份额', 'percent', 'percentage', 'distribution', '组成', '构成', '饼', '圆'],
  bar: ['比较', '对比', '排名', 'compare', 'ranking', 'comparison', '柱', '条', '多少', '高低'],
  line: ['趋势', '变化', '增长', '下降', 'trend', 'over time', 'growth', '时间', '随着', '历年'],
  heatmap: ['分布', '密度', '热力', 'heatmap', '分布密度'],
  flow: ['流程', '步骤', 'flow', '过程', '顺序'],
  mindmap: ['思维', '导图', 'mind', '主题', '结构', '头脑'],
};

// Detect chart type from text
export function detectChartType(text) {
  const lowerText = text.toLowerCase();

  for (const [type, keywords] of Object.entries(chartTypeKeywords)) {
    for (const keyword of keywords) {
      if (lowerText.includes(keyword)) {
        return type;
      }
    }
  }

  // Default to bar chart
  return 'bar';
}

// Parse text to extract chart data
export function parseTextToChartData(text) {
  const results = [];
  const seen = new Set();

  // Try each pattern
  for (const pattern of patterns) {
    const regex = new RegExp(pattern.source, pattern.flags);
    let match;

    while ((match = regex.exec(text)) !== null) {
      let label, value;

      // Handle different match structures
      if (match[1] && match[2]) {
        // Check if match[1] is a number (reverse order)
        if (/^\d+(?:\.\d+)?$/.test(match[1].trim())) {
          value = parseFloat(match[1]);
          label = match[2].trim();
        } else {
          label = match[1].trim();
          value = parseFloat(match[2]);
        }
      }

      if (label && value && !isNaN(value) && value > 0) {
        // Normalize label
        label = label.replace(/[,，.。]+$/, '').trim();

        // Avoid duplicates
        const key = `${label}-${value}`;
        if (!seen.has(key) && label.length > 0 && label.length < 50) {
          seen.add(key);
          results.push({ label, value });
        }
      }
    }

    // If we found results, stop trying other patterns
    if (results.length > 0) break;
  }

  return results;
}

// Main parsing function
export function parseTextInput(text) {
  if (!text || text.trim().length === 0) {
    return { data: [], chartType: 'bar', error: null };
  }

  const chartType = detectChartType(text);
  const data = parseTextToChartData(text);

  if (data.length === 0) {
    return {
      data: [],
      chartType,
      error: '无法解析文本，请确保格式如"苹果30个，香蕉45个"或"Apple: 30, Banana: 45"'
    };
  }

  return { data, chartType, error: null };
}

// Format data for different chart types
export function formatDataForChart(data, chartType) {
  // For pie charts, calculate percentages
  if (chartType === 'pie') {
    const total = data.reduce((sum, item) => sum + item.value, 0);
    return data.map(item => ({
      ...item,
      percentage: (item.value / total * 100).toFixed(1)
    }));
  }

  // For bar and line charts, sort by value descending
  if (chartType === 'bar' || chartType === 'line') {
    return [...data].sort((a, b) => b.value - a.value);
  }

  return data;
}