import { Database, Calendar, Grid3x3, BarChart3, TrendingUp, FileText, Clock, Users } from 'lucide-react';
import { Dataset } from '../types';

interface DatasetInfoProps {
  dataset: Dataset;
}

export function DatasetInfo({ dataset }: DatasetInfoProps) {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const getColumnTypeColor = (type: string) => {
    switch (type.toLowerCase()) {
      case 'number':
      case 'numeric':
        return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'string':
      case 'text':
        return 'bg-green-100 text-green-700 border-green-200';
      case 'date':
      case 'datetime':
        return 'bg-purple-100 text-purple-700 border-purple-200';
      case 'boolean':
        return 'bg-orange-100 text-orange-700 border-orange-200';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const getColumnTypeIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'number':
      case 'numeric':
        return <BarChart3 className="w-3 h-3" />;
      case 'string':
      case 'text':
        return <FileText className="w-3 h-3" />;
      case 'date':
      case 'datetime':
        return <Calendar className="w-3 h-3" />;
      case 'boolean':
        return <TrendingUp className="w-3 h-3" />;
      default:
        return <Grid3x3 className="w-3 h-3" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="card-modern glass p-8 slide-in-up">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 gradient-bg rounded-2xl flex items-center justify-center pulse-glow">
            <Database className="w-8 h-8 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold gradient-text mb-2">{dataset.name}</h2>
            <p className="text-gray-600 flex items-center gap-2">
              <Clock className="w-4 h-4" />
              Uploaded {formatDate(dataset.uploaded_at)}
            </p>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="card-modern p-6 hover-lift group">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                <Grid3x3 className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Rows</p>
                <p className="text-2xl font-bold text-gray-800">{dataset.row_count.toLocaleString()}</p>
              </div>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-gradient-to-r from-blue-500 to-blue-600 h-2 rounded-full transition-all duration-1000"
                style={{ width: `${Math.min((dataset.row_count / 10000) * 100, 100)}%` }}
              ></div>
            </div>
          </div>

          <div className="card-modern p-6 hover-lift group">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                <BarChart3 className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Columns</p>
                <p className="text-2xl font-bold text-gray-800">{dataset.column_count}</p>
              </div>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-gradient-to-r from-green-500 to-green-600 h-2 rounded-full transition-all duration-1000 delay-200"
                style={{ width: `${Math.min((dataset.column_count / 20) * 100, 100)}%` }}
              ></div>
            </div>
          </div>

          <div className="card-modern p-6 hover-lift group">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                <FileText className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Size</p>
                <p className="text-2xl font-bold text-gray-800">{formatFileSize(dataset.file_size)}</p>
              </div>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-gradient-to-r from-purple-500 to-purple-600 h-2 rounded-full transition-all duration-1000 delay-400"
                style={{ width: `${Math.min((dataset.file_size / (1024 * 1024)) * 100, 100)}%` }}
              ></div>
            </div>
          </div>

          <div className="card-modern p-6 hover-lift group">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                <Users className="w-5 h-5 text-orange-600" />
              </div>
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Density</p>
                <p className="text-2xl font-bold text-gray-800">
                  {((dataset.row_count * dataset.column_count) / 1000).toFixed(1)}K
                </p>
              </div>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-gradient-to-r from-orange-500 to-orange-600 h-2 rounded-full transition-all duration-1000 delay-600"
                style={{ width: `${Math.min(((dataset.row_count * dataset.column_count) / 100000) * 100, 100)}%` }}
              ></div>
            </div>
          </div>
        </div>
      </div>

      {/* Columns Overview */}
      <div className="card-modern glass p-8 slide-in-up delay-200">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center">
            <BarChart3 className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-800">Data Structure</h3>
            <p className="text-gray-600">Column types and metadata</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {dataset.columns_metadata.map((col, index) => (
            <div
              key={index}
              className={`p-4 rounded-xl border-2 transition-all duration-300 hover:scale-105 hover:shadow-lg ${getColumnTypeColor(col.type)}`}
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="flex items-center gap-3 mb-2">
                {getColumnTypeIcon(col.type)}
                <span className="font-semibold text-sm">{col.name}</span>
              </div>
              <div className="text-xs opacity-75 capitalize">{col.type}</div>
              {col.description && (
                <div className="text-xs mt-2 opacity-60">{col.description}</div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Data Quality Insights */}
      <div className="card-modern glass p-8 slide-in-up delay-300">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center">
            <TrendingUp className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-800">Data Quality</h3>
            <p className="text-gray-600">Analysis readiness indicators</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center p-6 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl">
            <div className="w-16 h-16 bg-blue-500 rounded-full mx-auto mb-4 flex items-center justify-center">
              <span className="text-white font-bold text-lg">
                {dataset.row_count > 1000 ? 'A+' : dataset.row_count > 500 ? 'A' : 'B'}
              </span>
            </div>
            <h4 className="font-semibold text-gray-800 mb-2">Sample Size</h4>
            <p className="text-sm text-gray-600">
              {dataset.row_count > 1000 ? 'Excellent for analysis' : 
               dataset.row_count > 500 ? 'Good for analysis' : 'Consider more data'}
            </p>
          </div>

          <div className="text-center p-6 bg-gradient-to-br from-green-50 to-green-100 rounded-xl">
            <div className="w-16 h-16 bg-green-500 rounded-full mx-auto mb-4 flex items-center justify-center">
              <span className="text-white font-bold text-lg">
                {dataset.column_count > 5 ? 'A+' : dataset.column_count > 3 ? 'A' : 'B'}
              </span>
            </div>
            <h4 className="font-semibold text-gray-800 mb-2">Feature Richness</h4>
            <p className="text-sm text-gray-600">
              {dataset.column_count > 5 ? 'Rich feature set' : 
               dataset.column_count > 3 ? 'Good features' : 'Limited features'}
            </p>
          </div>

          <div className="text-center p-6 bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl">
            <div className="w-16 h-16 bg-purple-500 rounded-full mx-auto mb-4 flex items-center justify-center">
              <span className="text-white font-bold text-lg">
                {dataset.file_size < 1024 * 1024 ? 'A+' : 'A'}
              </span>
            </div>
            <h4 className="font-semibold text-gray-800 mb-2">Performance</h4>
            <p className="text-sm text-gray-600">
              {dataset.file_size < 1024 * 1024 ? 'Fast processing' : 'Good performance'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}