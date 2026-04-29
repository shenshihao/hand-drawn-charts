/**
 * MiniMax API Integration
 * Text analysis for structured diagram generation
 */

const MINIMAX_API_BASE = 'https://api.minimax.chat/v1';

// System prompt for diagram generation
const SYSTEM_PROMPT = `你是一个知识图谱生成助手。请分析以下文本，提取结构化信息。

输出格式（必须严格是有效JSON）：
{
  "title": "主标题",
  "summary": "一句话总结",
  "sections": [
    {
      "heading": "章节标题",
      "level": 1,
      "points": ["要点1", "要点2"],
      "keywords": ["关键词1", "关键词2"],
      "color": "red",
      "subsections": []
    }
  ]
}

规则：
- title: 文档主标题，不超过20字
- summary: 一句话总结，不超过50字
- sections: 数组，每个元素是一个章节/模块
- level: 标题层级，1=最重要，2=次要，3=补充
- points: 要点数组，最多5个，每个不超过30字
- keywords: 关键词数组，最多3个
- color: 重点程度，red=重要，yellow=一般，green=补充
- subsections: 子章节数组，结构相同
- 生成的总内容不超过500字

只输出JSON，不要其他内容。`;

/**
 * Call MiniMax API for text analysis
 * @param {string} text - Input text to analyze
 * @param {string} apiKey - MiniMax API key
 * @param {string} groupId - MiniMax Group ID
 * @returns {Promise<Object>} Parsed diagram structure
 */
export async function analyzeText(text, apiKey, groupId) {
  if (!text || text.trim().length === 0) {
    throw new Error('文本内容不能为空');
  }

  if (!apiKey || !groupId) {
    throw new Error('请先配置 MiniMax API Key 和 Group ID');
  }

  const response = await fetch(`${MINIMAX_API_BASE}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: 'MiniMax-Text-01',
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: text }
      ],
      temperature: 0.3,
      max_tokens: 2000
    })
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || `API 调用失败: ${response.status}`);
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content;

  if (!content) {
    throw new Error('API 返回内容为空');
  }

  // Parse JSON from response
  try {
    // Extract JSON from potential markdown code block
    const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/) ||
                      content.match(/(\{[\s\S]*\})/);

    const jsonStr = jsonMatch ? jsonMatch[1] : content;
    return JSON.parse(jsonStr);
  } catch (parseError) {
    console.error('JSON parse error:', parseError, 'Content:', content);
    throw new Error('解析 AI 返回内容失败，请重试');
  }
}

/**
 * Validate API credentials
 * @param {string} apiKey
 * @param {string} groupId
 * @returns {Promise<boolean>}
 */
export async function validateCredentials(apiKey, groupId) {
  try {
    const response = await fetch(`${MINIMAX_API_BASE}/models`, {
      headers: {
        'Authorization': `Bearer ${apiKey}`
      }
    });
    return response.ok;
  } catch {
    return false;
  }
}

/**
 * Extract text from TXT file
 * @param {File} file
 * @returns {Promise<string>}
 */
export async function extractTextFromFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target.result);
    reader.onerror = () => reject(new Error('文件读取失败'));
    reader.readAsText(file);
  });
}

/**
 * Estimate token count (rough approximation)
 * @param {string} text
 * @returns {number}
 */
export function estimateTokens(text) {
  // Rough estimate: 1 token ≈ 2 characters for Chinese, 4 for English
  return Math.ceil(text.length / 2);
}

/**
 * Estimate cost in RMB
 * @param {string} text
 * @returns {number}
 */
export function estimateCost(text) {
  const tokens = estimateTokens(text);
  return tokens * 0.001 / 1000; // ~0.001元 per 1000 tokens
}