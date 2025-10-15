import { useState, useRef } from 'react';
import { Upload, FileText, CheckCircle, AlertCircle, Zap, Sparkles } from 'lucide-react';

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  isProcessing: boolean;
}

export function FileUpload({ onFileSelect, isProcessing }: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'uploading' | 'success' | 'error'>('idle');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const file = e.dataTransfer.files[0];
    if (file && file.name.endsWith('.csv')) {
      handleFileUpload(file);
    } else {
      setUploadStatus('error');
      setTimeout(() => setUploadStatus('idle'), 3000);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileUpload(file);
    }
  };

  const handleFileUpload = (file: File) => {
    setUploadStatus('uploading');
    setUploadProgress(0);

    // Simulate upload progress
    const progressInterval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 100) {
          clearInterval(progressInterval);
          setUploadStatus('success');
          setTimeout(() => {
            onFileSelect(file);
            setUploadStatus('idle');
            setUploadProgress(0);
          }, 1000);
          return 100;
        }
        return prev + 10;
      });
    }, 100);
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="relative">
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={handleClick}
        className={`relative border-2 border-dashed rounded-2xl p-12 text-center transition-all duration-500 cursor-pointer group ${
          isDragging
            ? 'border-blue-400 bg-blue-50/50 scale-105 shadow-2xl'
            : 'border-gray-300 hover:border-blue-400 hover:bg-blue-50/30 hover:scale-102'
        } ${isProcessing ? 'opacity-50 pointer-events-none' : ''} ${
          uploadStatus === 'success' ? 'border-green-400 bg-green-50/50' : ''
        } ${uploadStatus === 'error' ? 'border-red-400 bg-red-50/50' : ''}`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv"
          onChange={handleFileInput}
          disabled={isProcessing}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          id="file-upload"
        />

        {/* Animated Background */}
        <div className="absolute inset-0 rounded-2xl overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 via-purple-500/5 to-pink-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
          <div className="absolute inset-0 shimmer opacity-0 group-hover:opacity-100"></div>
        </div>

        <div className="relative z-10 flex flex-col items-center gap-6">
          {uploadStatus === 'uploading' ? (
            <>
              <div className="relative">
                <div className="w-20 h-20 border-4 border-blue-200 rounded-full"></div>
                <div 
                  className="absolute top-0 left-0 w-20 h-20 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"
                  style={{ animationDuration: '1s' }}
                ></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <Upload className="w-8 h-8 text-blue-500 animate-bounce" />
                </div>
              </div>
              <div className="space-y-3">
                <p className="text-xl font-semibold text-gray-800">Uploading...</p>
                <div className="w-64 bg-gray-200 rounded-full h-2 overflow-hidden">
                  <div 
                    className="progress-bar h-full transition-all duration-300 ease-out"
                    style={{ width: `${uploadProgress}%` }}
                  ></div>
                </div>
                <p className="text-sm text-gray-600">{uploadProgress}% complete</p>
              </div>
            </>
          ) : uploadStatus === 'success' ? (
            <>
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center bounce-in">
                <CheckCircle className="w-10 h-10 text-green-600" />
              </div>
              <div className="space-y-2">
                <p className="text-xl font-semibold text-green-800">File Uploaded!</p>
                <p className="text-sm text-green-600">Processing your data...</p>
              </div>
            </>
          ) : uploadStatus === 'error' ? (
            <>
              <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center bounce-in">
                <AlertCircle className="w-10 h-10 text-red-600" />
              </div>
              <div className="space-y-2">
                <p className="text-xl font-semibold text-red-800">Invalid File</p>
                <p className="text-sm text-red-600">Please upload a CSV file</p>
              </div>
            </>
          ) : isProcessing ? (
            <>
              <div className="relative">
                <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center pulse-glow">
                  <Sparkles className="w-10 h-10 text-white animate-pulse" />
                </div>
                <div className="absolute -top-2 -right-2 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                  <Zap className="w-3 h-3 text-white" />
                </div>
              </div>
              <div className="space-y-2">
                <p className="text-xl font-semibold text-gray-800">Processing your data...</p>
                <p className="text-sm text-gray-600">AI is discovering patterns...</p>
              </div>
            </>
          ) : (
            <>
              <div className="relative group-hover:scale-110 transition-transform duration-300">
                <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center shadow-lg group-hover:shadow-2xl transition-all duration-300">
                  <Upload className="w-10 h-10 text-white group-hover:animate-bounce" />
                </div>
                <div className="absolute -top-2 -right-2 w-6 h-6 bg-white rounded-full flex items-center justify-center shadow-md group-hover:scale-110 transition-transform duration-300">
                  <FileText className="w-3 h-3 text-blue-600" />
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <p className="text-2xl font-bold text-gray-800 mb-2 group-hover:text-blue-600 transition-colors">
                    Drop your CSV file here
                  </p>
                  <p className="text-lg text-gray-500 group-hover:text-gray-600 transition-colors">
                    or click to browse
                  </p>
                </div>

                <div className="flex items-center justify-center gap-3 text-sm text-gray-400 group-hover:text-gray-500 transition-colors">
                  <FileText className="w-4 h-4" />
                  <span>CSV files only</span>
                  <div className="w-1 h-1 bg-gray-400 rounded-full"></div>
                  <span>Max 10MB</span>
                </div>
              </div>

              {/* Features */}
              <div className="grid grid-cols-3 gap-4 mt-6 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                <div className="text-center space-y-2">
                  <div className="w-8 h-8 bg-blue-100 rounded-lg mx-auto flex items-center justify-center">
                    <Sparkles className="w-4 h-4 text-blue-600" />
                  </div>
                  <p className="text-xs text-gray-600">AI Analysis</p>
                </div>
                <div className="text-center space-y-2">
                  <div className="w-8 h-8 bg-green-100 rounded-lg mx-auto flex items-center justify-center">
                    <Zap className="w-4 h-4 text-green-600" />
                  </div>
                  <p className="text-xs text-gray-600">Real-time</p>
                </div>
                <div className="text-center space-y-2">
                  <div className="w-8 h-8 bg-purple-100 rounded-lg mx-auto flex items-center justify-center">
                    <FileText className="w-4 h-4 text-purple-600" />
                  </div>
                  <p className="text-xs text-gray-600">Secure</p>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Hover Effect Overlay */}
        <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-blue-500/10 via-purple-500/10 to-pink-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>
      </div>

      {/* Upload Tips */}
      {uploadStatus === 'idle' && !isProcessing && (
        <div className="mt-6 bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-xl p-4 slide-in-up delay-300">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
              <Zap className="w-4 h-4 text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-800 mb-2">Pro Tips:</h3>
              <ul className="space-y-1 text-sm text-gray-600">
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div>
                  <span>Ensure your CSV has headers in the first row</span>
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div>
                  <span>Include both numeric and categorical data for best results</span>
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div>
                  <span>Larger datasets provide more accurate pattern detection</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}