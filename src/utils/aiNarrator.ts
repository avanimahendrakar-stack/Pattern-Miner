import { PatternDiscovery } from './statisticalAnalysis';

const OPENAI_API_KEY = import.meta.env.VITE_OPENAI_API_KEY;

export async function generateInsight(pattern: PatternDiscovery, datasetName: string): Promise<string> {
  // Check if OpenAI API key is available
  if (!OPENAI_API_KEY || OPENAI_API_KEY === 'your_openai_api_key_here') {
    console.warn('OpenAI API key not configured. Using fallback insight.');
    return generateFallbackInsight(pattern);
  }

  const prompt = buildPrompt(pattern, datasetName);

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: 'gpt-4',
        messages: [
          {
            role: 'system',
            content: 'You are a data scientist AI that explains statistical patterns in simple, actionable language. Focus on business insights and practical implications. Keep responses concise (2-3 sentences).'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.7,
        max_tokens: 150
      })
    });

    if (!response.ok) {
      throw new Error(`OpenAI API error: ${response.statusText}`);
    }

    const data = await response.json();
    return data.choices[0].message.content.trim();
  } catch (error) {
    console.error('Error generating insight:', error);
    return generateFallbackInsight(pattern);
  }
}

function buildPrompt(pattern: PatternDiscovery, datasetName: string): string {
  const { type, variables, details, confidence } = pattern;

  let prompt = `Dataset: ${datasetName}\n`;
  prompt += `Pattern Type: ${type}\n`;
  prompt += `Confidence: ${(confidence * 100).toFixed(0)}%\n`;
  prompt += `Variables: ${variables.join(', ')}\n`;

  switch (type) {
    case 'correlation':
      prompt += `Correlation: ${details.correlation.toFixed(3)}\n`;
      prompt += `Direction: ${details.direction}\n`;
      prompt += `Strength: ${details.strength}\n`;
      prompt += 'Explain what this correlation means and suggest potential actions.';
      break;

    case 'outlier':
      prompt += `Outliers detected: ${details.outlierCount} out of ${details.totalCount}\n`;
      prompt += `Sample outliers: ${details.outlierValues.join(', ')}\n`;
      prompt += 'Explain what these outliers might indicate and why they matter.';
      break;

    case 'clustering':
      prompt += `Category variable: ${details.categoryColumn}\n`;
      prompt += `Numeric variable: ${details.numericColumn}\n`;
      prompt += `Top groups: ${details.groups.slice(0, 3).map((g: any) => `${g.category} (avg: ${g.mean.toFixed(2)})`).join(', ')}\n`;
      prompt += 'Explain how the category affects the numeric values and what this means.';
      break;

    case 'trend':
      prompt += 'Explain the trend and its implications.';
      break;
  }

  return prompt;
}

function generateFallbackInsight(pattern: PatternDiscovery): string {
  const { type, variables, details, confidence } = pattern;

  switch (type) {
    case 'correlation':
      return `A ${details.strength} ${details.direction} relationship exists between ${variables[0]} and ${variables[1]} (correlation: ${details.correlation.toFixed(2)}). This suggests these variables move together and may be causally related or influenced by a common factor.`;

    case 'outlier':
      return `Detected ${details.outlierCount} unusual values in ${variables[0]} that differ significantly from the norm. These outliers may represent data entry errors, exceptional cases, or important anomalies worth investigating.`;

    case 'clustering':
      return `${details.categoryColumn} has a significant impact on ${details.numericColumn} values. Different categories show distinct average values, suggesting ${details.categoryColumn} is an important factor to consider when analyzing ${details.numericColumn}.`;

    case 'trend':
      return `A notable trend has been identified in the data with ${(confidence * 100).toFixed(0)}% confidence. This pattern may indicate underlying changes or relationships worth further investigation.`;

    default:
      return `An interesting pattern has been discovered involving ${variables.join(' and ')} with ${(confidence * 100).toFixed(0)}% confidence.`;
  }
}

export async function generateBatchInsights(patterns: PatternDiscovery[], datasetName: string): Promise<Map<string, string>> {
  const insights = new Map<string, string>();
  
  // Check if OpenAI API key is available
  if (!OPENAI_API_KEY || OPENAI_API_KEY === 'your_openai_api_key_here') {
    console.warn('OpenAI API key not configured. Using fallback insights.');
    patterns.forEach(pattern => {
      const key = `${pattern.type}_${pattern.variables.join('_')}`;
      insights.set(key, generateFallbackInsight(pattern));
    });
    return insights;
  }

  for (const pattern of patterns.slice(0, 10)) {
    const key = `${pattern.type}_${pattern.variables.join('_')}`;
    try {
      const insight = await generateInsight(pattern, datasetName);
      insights.set(key, insight);
      await new Promise(resolve => setTimeout(resolve, 500));
    } catch (error) {
      insights.set(key, generateFallbackInsight(pattern));
    }
  }

  return insights;
}
