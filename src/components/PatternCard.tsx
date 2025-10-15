import { TrendingUp, AlertTriangle, GitBranch, Activity, Eye, BarChart3, Zap, Sparkles } from 'lucide-react';
import { useState } from 'react';

interface PatternCardProps {
  type: string;
  confidence: number;
  variables: string[];
  insight: string;
  details: Record<string, any>;
}

export function PatternCard({ type, confidence, variables, insight, details }: PatternCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const getIcon = () => {
    switch (type) {
      case 'correlation':
        return <TrendingUp className="w-6 h-6" />;
      case 'outlier':
        return <AlertTriangle className="w-6 h-6" />;
      case 'clustering':
        return <GitBranch className="w-6 h-6" />;
      default:
        return <Activity className="w-6 h-6" />;
    }
  };

  const getTypeColor = () => {
    switch (type) {
      case 'correlation':
        return {
          bg: 'bg-gradient-to-br from-blue-500 to-blue-600',
          text: 'text-blue-700',
          border: 'border-blue-200',
          card: 'bg-gradient-to-br from-blue-50 to-blue-100',
          accent: 'bg-blue-500'
        };
      case 'outlier':
        return {
          bg: 'bg-gradient-to-br from-amber-500 to-orange-600',
          text: 'text-amber-700',
          border: 'border-amber-200',
          card: 'bg-gradient-to-br from-amber-50 to-orange-100',
          accent: 'bg-amber-500'
        };
      case 'clustering':
        return {
          bg: 'bg-gradient-to-br from-green-500 to-emerald-600',
          text: 'text-green-700',
          border: 'border-green-200',
          card: 'bg-gradient-to-br from-green-50 to-emerald-100',
          accent: 'bg-green-500'
        };
      default:
        return {
          bg: 'bg-gradient-to-br from-gray-500 to-gray-600',
          text: 'text-gray-700',
          border: 'border-gray-200',
          card: 'bg-gradient-to-br from-gray-50 to-gray-100',
          accent: 'bg-gray-500'
        };
    }
  };

  const getConfidenceColor = () => {
    if (confidence >= 0.8) return 'text-green-600';
    if (confidence >= 0.6) return 'text-blue-600';
    return 'text-amber-600';
  };

  const getConfidenceGradient = () => {
    if (confidence >= 0.8) return 'bg-gradient-to-r from-green-500 to-emerald-500';
    if (confidence >= 0.6) return 'bg-gradient-to-r from-blue-500 to-blue-600';
    return 'bg-gradient-to-r from-amber-500 to-orange-500';
  };

  const colors = getTypeColor();

  return (
    <div 
      className={`card-modern glass p-6 hover-lift transition-all duration-500 cursor-pointer group ${
        isHovered ? 'scale-105 shadow-2xl' : ''
      }`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={() => setIsExpanded(!isExpanded)}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div className={`w-16 h-16 ${colors.bg} rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300`}>
          {getIcon()}
        </div>

        <div className="text-right">
          <div className={`text-3xl font-bold ${getConfidenceColor()} mb-1`}>
            {(confidence * 100).toFixed(0)}%
          </div>
          <div className="text-xs text-gray-500 font-medium uppercase tracking-wide">Confidence</div>
          <div className={`w-16 h-2 ${getConfidenceGradient()} rounded-full mt-2`}></div>
        </div>
      </div>

      {/* Pattern Type */}
      <div className="mb-4">
        <div className="flex items-center gap-3 mb-3">
          <h3 className="text-xl font-bold text-gray-800 capitalize">
            {type} Pattern
          </h3>
          <div className={`px-3 py-1 ${colors.card} ${colors.border} border rounded-full text-xs font-semibold ${colors.text}`}>
            {type.toUpperCase()}
          </div>
        </div>
        
        {/* Variables */}
        <div className="flex flex-wrap gap-2 mb-4">
          {variables.map((variable, index) => (
            <span
              key={index}
              className="px-3 py-2 bg-white/80 backdrop-blur-sm text-gray-700 text-sm rounded-full font-medium border border-gray-200 hover:scale-105 transition-transform duration-200"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              {variable}
            </span>
          ))}
        </div>
      </div>

      {/* Insight */}
      <div className="mb-6">
        <p className="text-gray-700 leading-relaxed text-sm">{insight}</p>
      </div>

      {/* Expandable Details */}
      <div className={`transition-all duration-500 overflow-hidden ${
        isExpanded ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
      }`}>
        <div className="border-t border-gray-200 pt-4">
          {type === 'correlation' && (
            <div className="space-y-4">
              <div className="bg-white/60 backdrop-blur-sm rounded-xl p-4">
                <div className="flex items-center gap-2 mb-3">
                  <BarChart3 className="w-4 h-4 text-blue-600" />
                  <span className="font-semibold text-gray-800">Correlation Analysis</span>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-gray-600 text-sm">Strength:</span>
                    <span className="ml-2 font-semibold text-gray-800 capitalize">
                      {details.strength} {details.direction}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-600 text-sm">Value:</span>
                    <span className="ml-2 font-semibold text-gray-800">
                      {details.correlation?.toFixed(3)}
                    </span>
                  </div>
                </div>
                <div className="mt-3 w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full transition-all duration-1000 ${colors.accent}`}
                    style={{ width: `${Math.abs(details.correlation || 0) * 100}%` }}
                  ></div>
                </div>
              </div>
            </div>
          )}

          {type === 'outlier' && (
            <div className="space-y-4">
              <div className="bg-white/60 backdrop-blur-sm rounded-xl p-4">
                <div className="flex items-center gap-2 mb-3">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  <span className="font-semibold text-gray-800">Outlier Detection</span>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-gray-600 text-sm">Outliers Found:</span>
                    <span className="ml-2 font-semibold text-gray-800">
                      {details.outlierCount}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-600 text-sm">Total Records:</span>
                    <span className="ml-2 font-semibold text-gray-800">
                      {details.totalCount}
                    </span>
                  </div>
                </div>
                <div className="mt-3 w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-gradient-to-r from-amber-500 to-orange-500 h-2 rounded-full transition-all duration-1000"
                    style={{ width: `${(details.outlierCount / details.totalCount) * 100}%` }}
                  ></div>
                </div>
              </div>
            </div>
          )}

          {type === 'clustering' && details.groups && (
            <div className="space-y-4">
              <div className="bg-white/60 backdrop-blur-sm rounded-xl p-4">
                <div className="flex items-center gap-2 mb-3">
                  <GitBranch className="w-4 h-4 text-green-600" />
                  <span className="font-semibold text-gray-800">Category Analysis</span>
                </div>
                <div className="space-y-2">
                  {details.groups.slice(0, 3).map((group: any, index: number) => (
                    <div key={index} className="flex items-center justify-between py-2 px-3 bg-white/40 rounded-lg">
                      <span className="text-gray-700 font-medium">{group.category}</span>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-gray-800">
                          {group.mean.toFixed(2)}
                        </span>
                        <div className="w-16 bg-gray-200 rounded-full h-1.5">
                          <div 
                            className="bg-gradient-to-r from-green-500 to-emerald-500 h-1.5 rounded-full transition-all duration-1000"
                            style={{ width: `${(group.mean / Math.max(...details.groups.map((g: any) => g.mean))) * 100}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Action Button */}
      <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-200">
        <div className="flex items-center gap-2 text-gray-500 text-sm">
          <Eye className="w-4 h-4" />
          <span>{isExpanded ? 'Hide Details' : 'View Details'}</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-xs text-gray-500 font-medium">AI Verified</span>
        </div>
      </div>

      {/* Hover Effect Overlay */}
      <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-white/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>
    </div>
  );
}