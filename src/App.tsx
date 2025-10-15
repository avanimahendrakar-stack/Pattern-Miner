import { useEffect, useState } from 'react';
import { Dataset, Pattern } from './types';
import { parseCSV } from './utils/csvParser';
import { analyzeDataset, PatternDiscovery } from './utils/statisticalAnalysis';
import { generateBatchInsights } from './utils/aiNarrator';
import { FileUpload } from './components/FileUpload';
import { DatasetInfo } from './components/DatasetInfo';
import { PatternCard } from './components/PatternCard';
import { Sparkles, Loader, Moon, Sun, Zap, BarChart3, TrendingUp, Brain } from 'lucide-react';

function App() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [dataset, setDataset] = useState<Dataset | null>(null);
  const [patterns, setPatterns] = useState<Pattern[]>([]);
  const [darkMode, setDarkMode] = useState(true);
  const [demoMode, setDemoMode] = useState(false);

  useEffect(() => {
    // Check if Supabase is properly configured
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
    
    // Always run in demo mode for now to avoid auth issues
    console.log('Running in demo mode - no authentication required');
    setDemoMode(true);
    setLoading(false);
    setUser({ id: 'demo-user', email: 'demo@example.com' });
    
    // Uncomment below if you want to use real Supabase authentication
    /*
    if (!supabaseUrl || !supabaseKey || supabaseUrl === 'your_supabase_url_here') {
      console.warn('Supabase not configured. Running in demo mode.');
      setDemoMode(true);
      setLoading(false);
      setUser({ id: 'demo-user', email: 'demo@example.com' });
      return;
    }

    supabase.auth.getSession().then(({ data: { session }, error }) => {
      if (error) {
        console.error('Error getting session:', error);
      }
      setUser(session?.user ?? null);
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null);
      if (event === 'SIGNED_IN') {
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
    */
  }, []);

  useEffect(() => {
    if (user) {
      loadLatestDataset();
    }
  }, [user]);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const loadLatestDataset = async () => {
    if (demoMode) {
      // Skip loading in demo mode
      return;
    }
    
    try {
      const { data: datasets, error } = await supabase
        .from('datasets')
        .select('*')
        .order('uploaded_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (error) throw error;

      if (datasets) {
        setDataset(datasets);
        loadPatterns(datasets.id);
      }
    } catch (error) {
      console.error('Error loading dataset:', error);
    }
  };

  const loadPatterns = async (datasetId: string) => {
    if (demoMode) {
      // Skip loading in demo mode
      return;
    }
    
    try {
      const { data, error } = await supabase
        .from('patterns')
        .select('*')
        .eq('dataset_id', datasetId)
        .order('confidence_score', { ascending: false });

      if (error) throw error;
      setPatterns(data || []);
    } catch (error) {
      console.error('Error loading patterns:', error);
    }
  };

  const handleFileSelect = async (file: File) => {
    if (!user && !demoMode) return;

    setProcessing(true);

    try {
      const text = await file.text();
      const { headers, rows, metadata } = parseCSV(text);

      // In demo mode, create a mock dataset
      let newDataset;
      if (demoMode) {
        newDataset = {
          id: 'demo-dataset-' + Date.now(),
          name: file.name,
          file_size: file.size,
          row_count: rows.length,
          column_count: headers.length,
          columns_metadata: metadata,
          uploaded_at: new Date().toISOString(),
          user_id: 'demo-user'
        };
      } else {
        const { data, error: datasetError } = await supabase
          .from('datasets')
          .insert({
            name: file.name,
            file_size: file.size,
            row_count: rows.length,
            column_count: headers.length,
            columns_metadata: metadata,
            user_id: user.id
          })
          .select()
          .single();

        if (datasetError) throw datasetError;
        newDataset = data;
      }

      // Skip database operations in demo mode
      if (!demoMode) {
        const dataRows = rows.map((row, index) => ({
          dataset_id: newDataset.id,
          row_data: row,
          row_index: index
        }));

        const batchSize = 100;
        for (let i = 0; i < dataRows.length; i += batchSize) {
          const batch = dataRows.slice(i, i + batchSize);
          const { error: insertError } = await supabase
            .from('dataset_data')
            .insert(batch);

          if (insertError) throw insertError;
        }
      }

      const discoveries = analyzeDataset(rows);

      const insights = await generateBatchInsights(discoveries, file.name);

      const patternsToInsert = discoveries.map((discovery) => {
        const key = `${discovery.type}_${discovery.variables.join('_')}`;
        const insight = insights.get(key) || discovery.description;

        return {
          dataset_id: newDataset.id,
          pattern_type: discovery.type,
          confidence_score: discovery.confidence,
          variables: discovery.variables,
          statistical_data: discovery.details,
          insight
        };
      });

      // Skip database operations in demo mode
      if (!demoMode) {
        const { error: patternsError } = await supabase
          .from('patterns')
          .insert(patternsToInsert);

        if (patternsError) throw patternsError;
      }

      setDataset(newDataset);
      
      // In demo mode, set patterns directly
      if (demoMode) {
        setPatterns(patternsToInsert);
      } else {
        await loadPatterns(newDataset.id);
      }
    } catch (error) {
      console.error('Error processing file:', error);
      alert('Error processing file. Please try again.');
    } finally {
      setProcessing(false);
    }
  };


  if (loading) {
    return (
      <div className="min-h-screen gradient-bg-animated flex items-center justify-center relative overflow-hidden">
        {/* Animated Background */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-white/10 rounded-full blur-3xl floating"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-white/10 rounded-full blur-3xl floating delay-200"></div>
        </div>
        
        <div className="relative z-10 text-center">
          <div className="w-20 h-20 gradient-bg rounded-3xl mx-auto mb-6 pulse-glow floating">
            <Sparkles className="w-10 h-10 text-white mx-auto mt-5" />
          </div>
          <div className="spinner-modern mx-auto mb-4"></div>
          <p className="text-white/90 text-lg font-medium">Loading AI Pattern Miner...</p>
        </div>
      </div>
    );
  }


  // Skip authentication completely - always show the main app

  return (
    <div className={`min-h-screen transition-all duration-500 ${
      darkMode 
        ? 'bg-gradient-to-br from-gray-900 via-black to-gray-900' 
        : 'gradient-bg-animated'
    }`}>
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className={`absolute -top-40 -right-40 w-80 h-80 rounded-full blur-3xl floating ${
          darkMode ? 'bg-blue-500/10' : 'bg-white/5'
        }`}></div>
        <div className={`absolute -bottom-40 -left-40 w-80 h-80 rounded-full blur-3xl floating delay-200 ${
          darkMode ? 'bg-purple-500/10' : 'bg-white/5'
        }`}></div>
        <div className={`absolute top-1/4 left-1/4 w-40 h-40 rounded-full blur-2xl floating delay-400 ${
          darkMode ? 'bg-blue-400/5' : 'bg-white/3'
        }`}></div>
        <div className={`absolute bottom-1/4 right-1/4 w-40 h-40 rounded-full blur-2xl floating delay-600 ${
          darkMode ? 'bg-purple-400/5' : 'bg-white/3'
        }`}></div>
      </div>

      {/* Header */}
      <header className="card-modern glass border-b border-white/10 sticky top-0 z-50 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 gradient-bg rounded-2xl flex items-center justify-center pulse-glow floating">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold gradient-text text-shadow">AI Pattern Miner</h1>
                <p className="text-sm text-gray-600 dark:text-gray-400 flex items-center gap-2">
                  <Brain className="w-3 h-3" />
                  Discover hidden insights
                  {demoMode && (
                    <span className="ml-2 px-2 py-1 bg-yellow-500/20 text-yellow-400 text-xs rounded-full border border-yellow-500/30">
                      DEMO MODE
                    </span>
                  )}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              {/* Dark Mode Toggle */}
              <button
                onClick={() => setDarkMode(!darkMode)}
                className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center hover:bg-white/20 transition-all duration-300 hover:scale-110"
              >
                {darkMode ? <Sun className="w-5 h-5 text-yellow-400" /> : <Moon className="w-5 h-5 text-gray-600" />}
              </button>

              {/* Demo Mode Indicator */}
              <div className="px-3 py-2 bg-green-500/20 backdrop-blur-sm border border-green-500/30 text-green-400 rounded-xl text-sm font-medium">
                DEMO MODE
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10">
        {!dataset ? (
          <div className="max-w-4xl mx-auto">
            {/* Hero Section */}
            <div className="text-center mb-12 slide-in-up">
              <div className="inline-flex items-center justify-center w-24 h-24 gradient-bg rounded-3xl mb-8 pulse-glow floating">
                <Zap className="w-12 h-12 text-white" />
              </div>
              <h2 className="text-5xl font-bold gradient-text mb-6 text-shadow">
                Upload Your Dataset
              </h2>
              <p className="text-xl text-gray-600 dark:text-gray-400 mb-8 max-w-2xl mx-auto">
                Upload a CSV file and let our advanced AI discover hidden patterns, correlations, and insights in your data
              </p>
            </div>

            {/* File Upload */}
            <div className="mb-12 slide-in-up delay-200">
              <FileUpload onFileSelect={handleFileSelect} isProcessing={processing} />
            </div>

            {/* Features Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12 slide-in-up delay-300">
              <div className="card-modern glass p-6 text-center hover-lift group">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl mx-auto mb-4 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                  <TrendingUp className="w-8 h-8 text-white" />
                </div>
                <h3 className="font-bold text-gray-800 dark:text-gray-200 mb-2">Correlation Analysis</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">Find relationships between variables</p>
              </div>

              <div className="card-modern glass p-6 text-center hover-lift group">
                <div className="w-16 h-16 bg-gradient-to-br from-amber-500 to-orange-600 rounded-2xl mx-auto mb-4 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                  <BarChart3 className="w-8 h-8 text-white" />
                </div>
                <h3 className="font-bold text-gray-800 dark:text-gray-200 mb-2">Outlier Detection</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">Identify unusual data points</p>
              </div>

              <div className="card-modern glass p-6 text-center hover-lift group">
                <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl mx-auto mb-4 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                  <Brain className="w-8 h-8 text-white" />
                </div>
                <h3 className="font-bold text-gray-800 dark:text-gray-200 mb-2">AI Insights</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">Plain English explanations</p>
              </div>

              <div className="card-modern glass p-6 text-center hover-lift group">
                <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-600 rounded-2xl mx-auto mb-4 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                  <Sparkles className="w-8 h-8 text-white" />
                </div>
                <h3 className="font-bold text-gray-800 dark:text-gray-200 mb-2">Real-time Processing</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">Instant pattern discovery</p>
              </div>
            </div>

            {/* Info Section */}
            <div className="card-modern glass p-8 slide-in-up delay-400">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center">
                  <Sparkles className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-gray-800 dark:text-gray-200">What This Tool Does</h3>
                  <p className="text-gray-600 dark:text-gray-400">Advanced AI-powered data analysis</p>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                      <TrendingUp className="w-4 h-4 text-blue-600" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-800 dark:text-gray-200 mb-1">Correlation Discovery</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Automatically finds relationships between variables using advanced statistical methods</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 bg-amber-100 dark:bg-amber-900/30 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                      <BarChart3 className="w-4 h-4 text-amber-600" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-800 dark:text-gray-200 mb-1">Outlier Detection</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Identifies unusual data points that might indicate errors or interesting patterns</p>
                    </div>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                      <Brain className="w-4 h-4 text-green-600" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-800 dark:text-gray-200 mb-1">Category Analysis</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Analyzes how different categories impact numeric values in your dataset</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                      <Zap className="w-4 h-4 text-purple-600" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-800 dark:text-gray-200 mb-1">AI Narrator</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Generates plain English insights and explanations for all discovered patterns</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Results Header */}
            <div className="flex justify-between items-center slide-in-up">
              <div>
                <h2 className="text-4xl font-bold gradient-text mb-3 text-shadow">Analysis Results</h2>
                <p className="text-xl text-gray-600 dark:text-gray-400 flex items-center gap-2">
                  <Sparkles className="w-5 h-5" />
                  {patterns.length} patterns discovered
                </p>
              </div>
              <button
                onClick={() => {
                  setDataset(null);
                  setPatterns([]);
                }}
                className="btn-primary px-6 py-3 text-lg font-semibold hover-lift"
              >
                Upload New Dataset
              </button>
            </div>

            {/* Dataset Info */}
            <div className="slide-in-up delay-200">
              <DatasetInfo dataset={dataset} />
            </div>

            {/* Patterns */}
            {patterns.length > 0 ? (
              <div className="slide-in-up delay-300">
                <div className="flex items-center gap-4 mb-8">
                  <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center">
                    <Brain className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-3xl font-bold text-gray-800 dark:text-gray-200">Discovered Patterns</h3>
                    <p className="text-gray-600 dark:text-gray-400">AI-powered insights from your data</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {patterns.map((pattern, index) => (
                    <div 
                      key={pattern.id}
                      className="slide-in-up"
                      style={{ animationDelay: `${index * 100}ms` }}
                    >
                      <PatternCard
                        type={pattern.pattern_type}
                        confidence={pattern.confidence_score}
                        variables={pattern.variables}
                        insight={pattern.insight}
                        details={pattern.statistical_data}
                      />
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="card-modern glass p-12 text-center slide-in-up delay-300">
                <div className="w-20 h-20 bg-gray-100 dark:bg-gray-800 rounded-full mx-auto mb-6 flex items-center justify-center">
                  <BarChart3 className="w-10 h-10 text-gray-400" />
                </div>
                <h3 className="text-2xl font-bold text-gray-800 dark:text-gray-200 mb-4">No Patterns Discovered</h3>
                <p className="text-gray-600 dark:text-gray-400 max-w-md mx-auto">
                  Try uploading a different dataset with more diverse data to discover interesting patterns.
                </p>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

export default App;