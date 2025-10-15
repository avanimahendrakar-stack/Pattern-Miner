export interface CorrelationResult {
  variable1: string;
  variable2: string;
  correlation: number;
  pValue: number;
  sampleSize: number;
}

export interface StatisticalSummary {
  mean: number;
  median: number;
  stdDev: number;
  min: number;
  max: number;
  q1: number;
  q3: number;
}

export interface PatternDiscovery {
  type: 'correlation' | 'outlier' | 'trend' | 'clustering';
  confidence: number;
  variables: string[];
  details: Record<string, any>;
  description: string;
}

export function analyzeDataset(data: Record<string, any>[]): PatternDiscovery[] {
  const patterns: PatternDiscovery[] = [];

  const numericColumns = identifyNumericColumns(data);

  if (numericColumns.length >= 2) {
    const correlations = findCorrelations(data, numericColumns);
    patterns.push(...correlations);
  }

  const outliers = detectOutliers(data, numericColumns);
  patterns.push(...outliers);

  const categoricalColumns = identifyCategoricalColumns(data);
  if (categoricalColumns.length > 0 && numericColumns.length > 0) {
    const categoryPatterns = analyzeCategoricalImpact(data, categoricalColumns, numericColumns);
    patterns.push(...categoryPatterns);
  }

  return patterns.sort((a, b) => b.confidence - a.confidence);
}

function identifyNumericColumns(data: Record<string, any>[]): string[] {
  if (data.length === 0) return [];

  const columns = Object.keys(data[0]);
  return columns.filter(col => {
    const values = data.map(row => row[col]).filter(v => v !== null && v !== '');
    const numericValues = values.filter(v => typeof v === 'number' || !isNaN(Number(v)));
    return numericValues.length / values.length > 0.8;
  });
}

function identifyCategoricalColumns(data: Record<string, any>[]): string[] {
  if (data.length === 0) return [];

  const columns = Object.keys(data[0]);
  return columns.filter(col => {
    const uniqueValues = new Set(data.map(row => row[col]));
    return uniqueValues.size < data.length * 0.5 && uniqueValues.size > 1 && uniqueValues.size < 20;
  });
}

function findCorrelations(data: Record<string, any>[], numericColumns: string[]): PatternDiscovery[] {
  const patterns: PatternDiscovery[] = [];

  for (let i = 0; i < numericColumns.length; i++) {
    for (let j = i + 1; j < numericColumns.length; j++) {
      const col1 = numericColumns[i];
      const col2 = numericColumns[j];

      const correlation = calculatePearsonCorrelation(data, col1, col2);

      if (Math.abs(correlation) > 0.5) {
        const strength = Math.abs(correlation) > 0.7 ? 'strong' : 'moderate';
        const direction = correlation > 0 ? 'positive' : 'negative';

        patterns.push({
          type: 'correlation',
          confidence: Math.abs(correlation),
          variables: [col1, col2],
          details: {
            correlation,
            strength,
            direction
          },
          description: `${strength} ${direction} correlation between ${col1} and ${col2}`
        });
      }
    }
  }

  return patterns;
}

function calculatePearsonCorrelation(data: Record<string, any>[], col1: string, col2: string): number {
  const pairs = data
    .map(row => ({
      x: Number(row[col1]),
      y: Number(row[col2])
    }))
    .filter(pair => !isNaN(pair.x) && !isNaN(pair.y));

  if (pairs.length < 2) return 0;

  const n = pairs.length;
  const sumX = pairs.reduce((sum, p) => sum + p.x, 0);
  const sumY = pairs.reduce((sum, p) => sum + p.y, 0);
  const sumXY = pairs.reduce((sum, p) => sum + p.x * p.y, 0);
  const sumX2 = pairs.reduce((sum, p) => sum + p.x * p.x, 0);
  const sumY2 = pairs.reduce((sum, p) => sum + p.y * p.y, 0);

  const numerator = n * sumXY - sumX * sumY;
  const denominator = Math.sqrt((n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY));

  if (denominator === 0) return 0;

  return numerator / denominator;
}

function detectOutliers(data: Record<string, any>[], numericColumns: string[]): PatternDiscovery[] {
  const patterns: PatternDiscovery[] = [];

  numericColumns.forEach(col => {
    const values = data
      .map(row => Number(row[col]))
      .filter(v => !isNaN(v))
      .sort((a, b) => a - b);

    if (values.length < 4) return;

    const q1 = quantile(values, 0.25);
    const q3 = quantile(values, 0.75);
    const iqr = q3 - q1;
    const lowerBound = q1 - 1.5 * iqr;
    const upperBound = q3 + 1.5 * iqr;

    const outliers = values.filter(v => v < lowerBound || v > upperBound);

    if (outliers.length > 0 && outliers.length < values.length * 0.1) {
      const outlierPercent = (outliers.length / values.length * 100).toFixed(1);

      patterns.push({
        type: 'outlier',
        confidence: Math.min(0.9, outliers.length / values.length * 10),
        variables: [col],
        details: {
          outlierCount: outliers.length,
          totalCount: values.length,
          outlierValues: outliers.slice(0, 5),
          lowerBound,
          upperBound
        },
        description: `${outliers.length} outliers detected in ${col} (${outlierPercent}% of data)`
      });
    }
  });

  return patterns;
}

function analyzeCategoricalImpact(
  data: Record<string, any>[],
  categoricalColumns: string[],
  numericColumns: string[]
): PatternDiscovery[] {
  const patterns: PatternDiscovery[] = [];

  categoricalColumns.forEach(catCol => {
    numericColumns.forEach(numCol => {
      const groupStats = new Map<string, number[]>();

      data.forEach(row => {
        const category = String(row[catCol]);
        const value = Number(row[numCol]);

        if (category && !isNaN(value)) {
          if (!groupStats.has(category)) {
            groupStats.set(category, []);
          }
          groupStats.get(category)!.push(value);
        }
      });

      if (groupStats.size < 2) return;

      const means = Array.from(groupStats.entries()).map(([cat, values]) => ({
        category: cat,
        mean: values.reduce((a, b) => a + b, 0) / values.length,
        count: values.length
      }));

      means.sort((a, b) => b.mean - a.mean);

      if (means.length >= 2) {
        const maxMean = means[0].mean;
        const minMean = means[means.length - 1].mean;
        const range = maxMean - minMean;
        const avgMean = means.reduce((sum, m) => sum + m.mean, 0) / means.length;

        if (range / avgMean > 0.3) {
          patterns.push({
            type: 'clustering',
            confidence: Math.min(0.85, range / avgMean),
            variables: [catCol, numCol],
            details: {
              categoryColumn: catCol,
              numericColumn: numCol,
              groups: means,
              range,
              avgMean
            },
            description: `${catCol} shows significant impact on ${numCol} values`
          });
        }
      }
    });
  });

  return patterns;
}

function quantile(sorted: number[], q: number): number {
  const pos = (sorted.length - 1) * q;
  const base = Math.floor(pos);
  const rest = pos - base;

  if (sorted[base + 1] !== undefined) {
    return sorted[base] + rest * (sorted[base + 1] - sorted[base]);
  }
  return sorted[base];
}

export function generateStatisticalSummary(data: Record<string, any>[], column: string): StatisticalSummary | null {
  const values = data
    .map(row => Number(row[column]))
    .filter(v => !isNaN(v))
    .sort((a, b) => a - b);

  if (values.length === 0) return null;

  const sum = values.reduce((a, b) => a + b, 0);
  const mean = sum / values.length;

  const squaredDiffs = values.map(v => Math.pow(v - mean, 2));
  const variance = squaredDiffs.reduce((a, b) => a + b, 0) / values.length;
  const stdDev = Math.sqrt(variance);

  return {
    mean,
    median: quantile(values, 0.5),
    stdDev,
    min: values[0],
    max: values[values.length - 1],
    q1: quantile(values, 0.25),
    q3: quantile(values, 0.75)
  };
}
