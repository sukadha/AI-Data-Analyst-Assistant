import React, { useState, useRef } from 'react';
import { 
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, ScatterChart, Scatter,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';

function App() {
  const [csvData, setCsvData] = useState(null);
  const [filteredData, setFilteredData] = useState(null);
  const [fileName, setFileName] = useState('');
  const [currentView, setCurrentView] = useState('upload'); // upload, overview, preview, visualization, askAI
  
  // Filter states
  const [selectedGenre, setSelectedGenre] = useState([]);
  const [selectedCustomerIDRange, setSelectedCustomerIDRange] = useState([1, 200]);
  const [availableGenres, setAvailableGenres] = useState([]);
  const [selectedCategoricalColumn, setSelectedCategoricalColumn] = useState('Genre');
  const [selectedNumericColumnForFilter, setSelectedNumericColumnForFilter] = useState('CustomerID');
  const [showCategoricalDropdown, setShowCategoricalDropdown] = useState(false);
  const [showValuesDropdown, setShowValuesDropdown] = useState(false);
  const [showNumericDropdown, setShowNumericDropdown] = useState(false);
  
  // Visualization states
  const [selectedNumericColumn, setSelectedNumericColumn] = useState('CustomerID');
  const [chartType, setChartType] = useState('bar');
  const [showSummary, setShowSummary] = useState(false);
  const [selectedCategoricalForPie, setSelectedCategoricalForPie] = useState('Genre');
  const [selectedXAxis, setSelectedXAxis] = useState('Age');
  const [selectedYAxis, setSelectedYAxis] = useState('Spending Score (1-100)');
  
  // Ask AI states
  const [aiQuestion, setAiQuestion] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  
  const fileInputRef = useRef(null);

  // Colors for charts
  const COLORS = ['#3B82F6', '#EF4444', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899', '#14B8A6', '#F97316'];

  const parseCSV = (text) => {
    const lines = text.split('\n').filter(line => line.trim());
    const headers = lines[0].split(',').map(h => h.trim());
    
    const data = lines.slice(1).map((line, index) => {
      const values = line.split(',').map(v => v.trim());
      const row = { index };
      headers.forEach((header, i) => {
        row[header] = values[i];
      });
      return row;
    });
    
    return { headers, data };
  };

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (file && file.type === 'text/csv') {
      setFileName(file.name);
      const reader = new FileReader();
      reader.onload = (e) => {
        const text = e.target.result;
        const parsed = parseCSV(text);
        setCsvData(parsed);
        setFilteredData(parsed.data);
        
        // Extract unique genres
        const genres = [...new Set(parsed.data.map(row => row.Genre))].filter(Boolean);
        setAvailableGenres(genres);
        
        setCurrentView('overview');
      };
      reader.readAsText(file);
    }
  };

  const handleBrowseClick = () => {
    fileInputRef.current.click();
  };

  const handleRemoveFile = () => {
    setCsvData(null);
    setFilteredData(null);
    setFileName('');
    setCurrentView('upload');
    setSelectedGenre([]);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleGenreFilter = (genre) => {
    let newSelected;
    if (selectedGenre.includes(genre)) {
      newSelected = selectedGenre.filter(g => g !== genre);
    } else {
      newSelected = [...selectedGenre, genre];
    }
    setSelectedGenre(newSelected);
    applyFilters(newSelected, selectedCustomerIDRange);
  };

  const handleRangeChange = (values) => {
    setSelectedCustomerIDRange(values);
    applyFilters(selectedGenre, values);
  };

  const applyFilters = (genres, range) => {
    if (!csvData) return;
    
    let filtered = csvData.data;
    
    // Apply categorical filter
    if (genres.length > 0) {
      filtered = filtered.filter(row => genres.includes(row[selectedCategoricalColumn]));
    }
    
    // Apply numeric range filter
    filtered = filtered.filter(row => {
      const value = parseFloat(row[selectedNumericColumnForFilter]);
      return value >= range[0] && value <= range[1];
    });
    
    setFilteredData(filtered);
  };

  const getNumericColumns = () => {
    if (!csvData) return [];
    return csvData.headers.filter(header => 
      header !== 'Genre' && header !== 'index'
    );
  };

  const getCategoricalColumns = () => {
    if (!csvData) return [];
    return csvData.headers.filter(header => 
      header === 'Genre' || header === 'index'
    );
  };

  const getUniqueValuesForColumn = (columnName) => {
    if (!csvData) return [];
    return [...new Set(csvData.data.map(row => row[columnName]))].filter(Boolean);
  };

  const getStatistics = () => {
    if (!filteredData || filteredData.length === 0) return null;
    
    const numericCols = getNumericColumns();
    const stats = {};
    
    numericCols.forEach(col => {
      const values = filteredData.map(row => parseFloat(row[col])).filter(v => !isNaN(v));
      if (values.length > 0) {
        stats[col] = {
          min: Math.min(...values),
          max: Math.max(...values),
          avg: (values.reduce((a, b) => a + b, 0) / values.length).toFixed(2),
          count: values.length
        };
      }
    });
    
    return stats;
  };

  const getChartData = () => {
    if (!filteredData) return [];
    return filteredData.map(row => ({
      name: row.CustomerID,
      value: parseFloat(row[selectedNumericColumn]) || 0
    }));
  };

  const getPieChartData = () => {
    if (!filteredData) return [];
    const counts = {};
    filteredData.forEach(row => {
      const value = row[selectedCategoricalForPie];
      counts[value] = (counts[value] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  };

  const getHistogramData = () => {
    if (!filteredData) return [];
    const values = filteredData.map(row => parseFloat(row[selectedNumericColumn])).filter(v => !isNaN(v));
    const min = Math.min(...values);
    const max = Math.max(...values);
    const binCount = 10;
    const binSize = (max - min) / binCount;
    
    const bins = Array(binCount).fill(0).map((_, i) => ({
      range: `${(min + i * binSize).toFixed(0)}-${(min + (i + 1) * binSize).toFixed(0)}`,
      count: 0,
      min: min + i * binSize,
      max: min + (i + 1) * binSize
    }));
    
    values.forEach(value => {
      const binIndex = Math.min(Math.floor((value - min) / binSize), binCount - 1);
      bins[binIndex].count++;
    });
    
    return bins;
  };

  const getScatterData = () => {
    if (!filteredData) return [];
    return filteredData.map(row => ({
      x: parseFloat(row[selectedXAxis]) || 0,
      y: parseFloat(row[selectedYAxis]) || 0,
      name: row.CustomerID
    }));
  };

  const handleAskAI = async () => {
    if (!aiQuestion.trim() || !csvData) return;
    
    setIsAiLoading(true);
    
    // Simulate AI processing (in a real app, you'd call an AI API here)
    setTimeout(() => {
      const question = aiQuestion.toLowerCase();
      let response = '';
      
      // Simple rule-based responses for common questions
      if (question.includes('highest average') || question.includes('highest avg')) {
        const stats = getStatistics();
        const highestCol = Object.entries(stats).reduce((max, [col, stat]) => 
          parseFloat(stat.avg) > parseFloat(max[1].avg) ? [col, stat] : max
        );
        response = `The column with the highest average value is "${highestCol[0]}" with an average of ${highestCol[1].avg}.`;
      } 
      else if (question.includes('total rows') || question.includes('how many rows')) {
        response = `The dataset contains ${filteredData.length} total rows.`;
      }
      else if (question.includes('total columns') || question.includes('how many columns')) {
        response = `The dataset contains ${csvData.headers.length} total columns: ${csvData.headers.join(', ')}.`;
      }
      else if (question.includes('male') && question.includes('female')) {
        const genreCounts = {};
        filteredData.forEach(row => {
          const genre = row.Genre;
          genreCounts[genre] = (genreCounts[genre] || 0) + 1;
        });
        response = `Gender distribution: ${Object.entries(genreCounts).map(([g, c]) => `${g}: ${c}`).join(', ')}`;
      }
      else if (question.includes('average age')) {
        const ages = filteredData.map(row => parseFloat(row.Age)).filter(v => !isNaN(v));
        const avg = (ages.reduce((a, b) => a + b, 0) / ages.length).toFixed(2);
        response = `The average age is ${avg} years.`;
      }
      else if (question.includes('average income')) {
        const incomes = filteredData.map(row => parseFloat(row['Annual Income (k$)'])).filter(v => !isNaN(v));
        const avg = (incomes.reduce((a, b) => a + b, 0) / incomes.length).toFixed(2);
        response = `The average annual income is $${avg}k.`;
      }
      else if (question.includes('spending score')) {
        const scores = filteredData.map(row => parseFloat(row['Spending Score (1-100)'])).filter(v => !isNaN(v));
        const avg = (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(2);
        const min = Math.min(...scores);
        const max = Math.max(...scores);
        response = `Spending Score statistics: Average: ${avg}, Min: ${min}, Max: ${max}`;
      }
      else if (question.includes('correlation') || question.includes('relationship')) {
        response = `To see correlations between variables, try using the Scatter Plot visualization with different X and Y axes.`;
      }
      else {
        response = `I analyzed your question about the dataset. Here are some insights:
        
- Total Rows: ${filteredData.length}
- Total Columns: ${csvData.headers.length}
- Numeric Columns: ${getNumericColumns().join(', ')}
- Categorical Columns: ${getCategoricalColumns().join(', ')}

Try asking specific questions like:
• "Which column has the highest average value?"
• "What is the average age?"
• "What is the average income?"
• "How many males and females?"`;
      }
      
      setAiResponse(response);
      setIsAiLoading(false);
    }, 1500);
  };

  const FiltersSidebar = () => (
    <div className="w-80 bg-gray-900 p-6 overflow-y-auto">
      <h2 className="text-2xl font-bold text-white mb-6">Filters</h2>
      
      {/* Categorical column filter */}
      <div className="mb-6">
        <h3 className="text-white font-semibold mb-3">Categorical column</h3>
        <div className="bg-gray-800 rounded-lg p-3 mb-3 relative">
          <div 
            className="flex justify-between items-center cursor-pointer"
            onClick={() => setShowCategoricalDropdown(!showCategoricalDropdown)}
          >
            <span className="text-white">{selectedCategoricalColumn}</span>
            <svg 
              className={`w-5 h-5 text-white transition-transform ${showCategoricalDropdown ? 'rotate-180' : ''}`} 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </div>
          {showCategoricalDropdown && (
            <div className="absolute left-0 right-0 top-full mt-1 bg-gray-800 rounded-lg shadow-lg z-10 max-h-48 overflow-y-auto">
              {getCategoricalColumns().map(col => (
                <div
                  key={col}
                  onClick={() => {
                    setSelectedCategoricalColumn(col);
                    setShowCategoricalDropdown(false);
                    setSelectedGenre([]);
                  }}
                  className="px-3 py-2 hover:bg-gray-700 cursor-pointer text-white"
                >
                  {col}
                </div>
              ))}
            </div>
          )}
        </div>
        
        <h4 className="text-white font-semibold mb-3">Select values</h4>
        <div className="bg-gray-800 rounded-lg p-3 mb-3 relative">
          <div 
            className="flex justify-between items-center cursor-pointer"
            onClick={() => setShowValuesDropdown(!showValuesDropdown)}
          >
            <span className="text-gray-400">Choose options</span>
            <svg 
              className={`w-5 h-5 text-white transition-transform ${showValuesDropdown ? 'rotate-180' : ''}`} 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>
        
        {/* Show checkboxes only when dropdown is expanded */}
        {showValuesDropdown && (
          <div className="space-y-2 mb-4 bg-gray-800 rounded-lg p-3">
            {getUniqueValuesForColumn(selectedCategoricalColumn).map(value => (
              <label key={value} className="flex items-center text-white cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedGenre.includes(value)}
                  onChange={() => handleGenreFilter(value)}
                  className="mr-2 w-4 h-4 accent-blue-500"
                />
                {value}
              </label>
            ))}
          </div>
        )}
      </div>
      
      {/* Numeric column filter */}
      <div className="mb-6">
        <h3 className="text-white font-semibold mb-3">Numeric column</h3>
        <div className="bg-gray-800 rounded-lg p-3 mb-3 relative">
          <div 
            className="flex justify-between items-center cursor-pointer"
            onClick={() => setShowNumericDropdown(!showNumericDropdown)}
          >
            <span className="text-white">{selectedNumericColumnForFilter}</span>
            <svg 
              className={`w-5 h-5 text-white transition-transform ${showNumericDropdown ? 'rotate-180' : ''}`} 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </div>
          {showNumericDropdown && (
            <div className="absolute left-0 right-0 top-full mt-1 bg-gray-800 rounded-lg shadow-lg z-10 max-h-48 overflow-y-auto">
              {getNumericColumns().map(col => (
                <div
                  key={col}
                  onClick={() => {
                    setSelectedNumericColumnForFilter(col);
                    setShowNumericDropdown(false);
                    // Reset range based on new column
                    const values = csvData.data.map(row => parseFloat(row[col])).filter(v => !isNaN(v));
                    const min = Math.min(...values);
                    const max = Math.max(...values);
                    setSelectedCustomerIDRange([min, max]);
                  }}
                  className="px-3 py-2 hover:bg-gray-700 cursor-pointer text-white"
                >
                  {col}
                </div>
              ))}
            </div>
          )}
        </div>
        
        <h4 className="text-white font-semibold mb-3">Select range</h4>
        <div className="flex justify-between text-sm mb-2">
          <span className="text-red-500">{selectedCustomerIDRange[0].toFixed(2)}</span>
          <span className="text-red-500">{selectedCustomerIDRange[1].toFixed(2)}</span>
        </div>
        <input
          type="range"
          min={selectedCustomerIDRange[0]}
          max={Math.max(...csvData?.data.map(row => parseFloat(row[selectedNumericColumnForFilter])) || [200])}
          value={selectedCustomerIDRange[1]}
          onChange={(e) => handleRangeChange([selectedCustomerIDRange[0], parseFloat(e.target.value)])}
          className="w-full h-2 bg-red-500 rounded-lg appearance-none cursor-pointer"
          style={{
            background: `linear-gradient(to right, #ef4444 0%, #ef4444 ${((selectedCustomerIDRange[1] - selectedCustomerIDRange[0]) / (Math.max(...csvData?.data.map(row => parseFloat(row[selectedNumericColumnForFilter])) || [200]) - selectedCustomerIDRange[0])) * 100}%, #374151 ${((selectedCustomerIDRange[1] - selectedCustomerIDRange[0]) / (Math.max(...csvData?.data.map(row => parseFloat(row[selectedNumericColumnForFilter])) || [200]) - selectedCustomerIDRange[0])) * 100}%, #374151 100%)`
          }}
        />
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-black text-white">
      {currentView === 'upload' && (
        <div className="container mx-auto px-6 py-12">
          <div className="flex items-center mb-2">
            <h1 className="text-5xl font-bold">AI Data Analyst Assistant</h1>
            <svg className="w-8 h-8 ml-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
            </svg>
          </div>
          <p className="text-gray-400 text-lg mb-12">Upload CSV • Analyze columns • Visualize • Ask AI</p>
          
          <div className="border-t border-gray-800 mb-12"></div>
          
          <div>
            <h2 className="text-2xl font-semibold mb-6">Upload CSV file</h2>
            <div className="bg-gray-900 rounded-lg p-12 border-2 border-dashed border-gray-700">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <svg className="w-16 h-16 text-gray-600 mr-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                  <div>
                    <p className="text-xl text-white mb-1">Drag and drop file here</p>
                    <p className="text-gray-400">Limit 200MB per file • CSV</p>
                  </div>
                </div>
                <button
                  onClick={handleBrowseClick}
                  className="bg-gray-800 hover:bg-gray-700 text-white px-8 py-3 rounded-lg text-lg font-medium transition-colors"
                >
                  Browse files
                </button>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv"
                onChange={handleFileUpload}
                className="hidden"
              />
            </div>
          </div>
          
          <div className="border-t border-gray-800 mt-16 pt-6">
            <p className="text-gray-500">Built by Arsala • AI Data Analyst Project</p>
          </div>
        </div>
      )}

      {currentView === 'overview' && csvData && (
        <div className="flex h-screen">
          <FiltersSidebar />
          
          <div className="flex-1 overflow-y-auto">
            <div className="container mx-auto px-6 py-8">
              <div className="flex items-center mb-2">
                <h1 className="text-4xl font-bold">AI Data Analyst Assistant</h1>
              </div>
              <p className="text-gray-400 mb-8">Upload CSV • Analyze columns • Visualize • Ask AI</p>
              
              <div className="border-t border-gray-800 mb-8"></div>
              
              <div className="mb-8">
                <h2 className="text-2xl font-semibold mb-4">Upload CSV file</h2>
                <div className="bg-gray-900 rounded-lg p-8 border-2 border-dashed border-gray-700 mb-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <svg className="w-12 h-12 text-gray-600 mr-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                      </svg>
                      <div>
                        <p className="text-lg text-white">Drag and drop file here</p>
                        <p className="text-gray-400 text-sm">Limit 200MB per file • CSV</p>
                      </div>
                    </div>
                    <button
                      onClick={handleBrowseClick}
                      className="bg-gray-800 hover:bg-gray-700 text-white px-6 py-2 rounded-lg transition-colors"
                    >
                      Browse files
                    </button>
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".csv"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </div>
                
                <div className="flex items-center justify-between bg-gray-900 rounded-lg p-4">
                  <div className="flex items-center">
                    <svg className="w-8 h-8 text-gray-400 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <div>
                      <p className="text-white">{fileName}</p>
                      <p className="text-gray-400 text-sm">4.2KB</p>
                    </div>
                  </div>
                  <button
                    onClick={handleRemoveFile}
                    className="text-white hover:text-red-500"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>
              
              <div className="bg-gray-900 rounded-lg p-6">
                <h2 className="text-3xl font-bold mb-6">Dataset Overview</h2>
                <div className="grid grid-cols-3 gap-6">
                  <div>
                    <p className="text-gray-400 mb-2">Total Rows</p>
                    <p className="text-4xl font-bold">{filteredData?.length || 0}</p>
                  </div>
                  <div>
                    <p className="text-gray-400 mb-2">Total Columns</p>
                    <p className="text-4xl font-bold">{csvData?.headers?.length || 0}</p>
                  </div>
                  <div>
                    <p className="text-gray-400 mb-2">Numeric Columns</p>
                    <p className="text-4xl font-bold">{getNumericColumns().length}</p>
                  </div>
                </div>
                
                <div className="mt-6 flex gap-4">
                  <button
                    onClick={() => setCurrentView('preview')}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition-colors"
                  >
                    View Data Preview
                  </button>
                  <button
                    onClick={() => setCurrentView('visualization')}
                    className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg transition-colors"
                  >
                    Visualize Data
                  </button>
                  <button
                    onClick={() => setCurrentView('askAI')}
                    className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-2 rounded-lg transition-colors"
                  >
                    Ask AI
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {currentView === 'preview' && csvData && (
        <div className="flex h-screen">
          <FiltersSidebar />
          
          <div className="flex-1 overflow-y-auto">
            <div className="container mx-auto px-6 py-8">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-3xl font-bold">Data Preview</h2>
                <button
                  onClick={() => setCurrentView('overview')}
                  className="bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded-lg"
                >
                  Back to Overview
                </button>
              </div>
              
              <div className="bg-gray-900 rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-800">
                      <tr>
                        <th className="px-4 py-3 text-left text-gray-400 font-semibold"></th>
                        {csvData.headers.map((header, idx) => (
                          <th key={idx} className="px-4 py-3 text-left text-gray-400 font-semibold">
                            {header}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {filteredData?.slice(0, 10).map((row, idx) => (
                        <tr key={idx} className="border-b border-gray-800 hover:bg-gray-800">
                          <td className="px-4 py-3 text-gray-500">{idx}</td>
                          {csvData.headers.map((header, hIdx) => (
                            <td key={hIdx} className="px-4 py-3 text-white">
                              {row[header]}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
              
              <p className="text-gray-400 mt-4">
                Showing {Math.min(10, filteredData?.length || 0)} of {filteredData?.length || 0} rows
              </p>
            </div>
          </div>
        </div>
      )}

      {currentView === 'visualization' && csvData && (
        <div className="flex h-screen">
          <FiltersSidebar />
          
          <div className="flex-1 overflow-y-auto">
            <div className="container mx-auto px-6 py-8">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-3xl font-bold">Visualization</h2>
                <button
                  onClick={() => setCurrentView('overview')}
                  className="bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded-lg"
                >
                  Back to Overview
                </button>
              </div>
              
              <div className="bg-gray-900 rounded-lg p-6 mb-6">
                {/* Numeric column selector - for Bar, Line, Histogram */}
                {(chartType === 'bar' || chartType === 'line' || chartType === 'histogram') && (
                  <div className="mb-6">
                    <label className="block text-white font-semibold mb-3">Numeric column</label>
                    <select
                      value={selectedNumericColumn}
                      onChange={(e) => setSelectedNumericColumn(e.target.value)}
                      className="w-full bg-gray-800 text-white rounded-lg px-4 py-3 border border-gray-700 focus:border-blue-500 focus:outline-none"
                    >
                      {getNumericColumns().map(col => (
                        <option key={col} value={col}>{col}</option>
                      ))}
                    </select>
                  </div>
                )}

                {/* Categorical column selector - for Pie Chart */}
                {chartType === 'pie' && (
                  <div className="mb-6">
                    <label className="block text-white font-semibold mb-3">Categorical column</label>
                    <select
                      value={selectedCategoricalForPie}
                      onChange={(e) => setSelectedCategoricalForPie(e.target.value)}
                      className="w-full bg-gray-800 text-white rounded-lg px-4 py-3 border border-gray-700 focus:border-blue-500 focus:outline-none"
                    >
                      {getCategoricalColumns().map(col => (
                        <option key={col} value={col}>{col}</option>
                      ))}
                    </select>
                  </div>
                )}

                {/* X and Y axis selectors - for Scatter Plot */}
                {chartType === 'scatter' && (
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <div>
                      <label className="block text-white font-semibold mb-3">X-Axis</label>
                      <select
                        value={selectedXAxis}
                        onChange={(e) => setSelectedXAxis(e.target.value)}
                        className="w-full bg-gray-800 text-white rounded-lg px-4 py-3 border border-gray-700 focus:border-blue-500 focus:outline-none"
                      >
                        {getNumericColumns().map(col => (
                          <option key={col} value={col}>{col}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-white font-semibold mb-3">Y-Axis</label>
                      <select
                        value={selectedYAxis}
                        onChange={(e) => setSelectedYAxis(e.target.value)}
                        className="w-full bg-gray-800 text-white rounded-lg px-4 py-3 border border-gray-700 focus:border-blue-500 focus:outline-none"
                      >
                        {getNumericColumns().map(col => (
                          <option key={col} value={col}>{col}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}
                
                <div className="mb-6">
                  <label className="block text-white font-semibold mb-3">Chart type</label>
                  <div className="flex gap-4 flex-wrap">
                    <label className="flex items-center cursor-pointer">
                      <input
                        type="radio"
                        value="bar"
                        checked={chartType === 'bar'}
                        onChange={(e) => setChartType(e.target.value)}
                        className="mr-2 w-4 h-4 accent-blue-500"
                      />
                      <span className="text-white">Bar Chart</span>
                    </label>
                    <label className="flex items-center cursor-pointer">
                      <input
                        type="radio"
                        value="line"
                        checked={chartType === 'line'}
                        onChange={(e) => setChartType(e.target.value)}
                        className="mr-2 w-4 h-4 accent-blue-500"
                      />
                      <span className="text-white">Line Chart</span>
                    </label>
                    <label className="flex items-center cursor-pointer">
                      <input
                        type="radio"
                        value="pie"
                        checked={chartType === 'pie'}
                        onChange={(e) => setChartType(e.target.value)}
                        className="mr-2 w-4 h-4 accent-blue-500"
                      />
                      <span className="text-white">Pie Chart</span>
                    </label>
                    <label className="flex items-center cursor-pointer">
                      <input
                        type="radio"
                        value="histogram"
                        checked={chartType === 'histogram'}
                        onChange={(e) => setChartType(e.target.value)}
                        className="mr-2 w-4 h-4 accent-blue-500"
                      />
                      <span className="text-white">Histogram</span>
                    </label>
                    <label className="flex items-center cursor-pointer">
                      <input
                        type="radio"
                        value="scatter"
                        checked={chartType === 'scatter'}
                        onChange={(e) => setChartType(e.target.value)}
                        className="mr-2 w-4 h-4 accent-blue-500"
                      />
                      <span className="text-white">Scatter Plot</span>
                    </label>
                  </div>
                </div>
                
                <button
                  onClick={() => setShowSummary(!showSummary)}
                  className="flex items-center text-white font-semibold mb-4"
                >
                  <svg
                    className={`w-5 h-5 mr-2 transition-transform ${showSummary ? 'rotate-90' : ''}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                  Summary
                </button>
                
                {showSummary && (
                  <div className="bg-gray-800 rounded-lg p-4 mb-6">
                    <div className="grid grid-cols-2 gap-4">
                      {Object.entries(getStatistics() || {}).map(([col, stats]) => (
                        <div key={col} className="border border-gray-700 rounded p-3">
                          <p className="text-blue-400 font-semibold mb-2">{col}</p>
                          <p className="text-sm text-gray-300">Min: {stats.min}</p>
                          <p className="text-sm text-gray-300">Max: {stats.max}</p>
                          <p className="text-sm text-gray-300">Avg: {stats.avg}</p>
                          <p className="text-sm text-gray-300">Count: {stats.count}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                
                <div className="bg-gray-800 rounded-lg p-6" style={{ height: '500px' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    {chartType === 'bar' && (
                      <BarChart data={getChartData()}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                        <XAxis dataKey="name" stroke="#9CA3AF" />
                        <YAxis stroke="#9CA3AF" />
                        <Tooltip
                          contentStyle={{ backgroundColor: '#1F2937', border: 'none', borderRadius: '8px' }}
                          labelStyle={{ color: '#fff' }}
                        />
                        <Bar dataKey="value" fill="#3B82F6" />
                      </BarChart>
                    )}
                    
                    {chartType === 'line' && (
                      <LineChart data={getChartData()}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                        <XAxis dataKey="name" stroke="#9CA3AF" />
                        <YAxis stroke="#9CA3AF" />
                        <Tooltip
                          contentStyle={{ backgroundColor: '#1F2937', border: 'none', borderRadius: '8px' }}
                          labelStyle={{ color: '#fff' }}
                        />
                        <Line type="monotone" dataKey="value" stroke="#3B82F6" strokeWidth={2} />
                      </LineChart>
                    )}

                    {chartType === 'pie' && (
                      <PieChart>
                        <Pie
                          data={getPieChartData()}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                          outerRadius={150}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {getPieChartData().map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{ backgroundColor: '#1F2937', border: 'none', borderRadius: '8px' }}
                        />
                        <Legend />
                      </PieChart>
                    )}

                    {chartType === 'histogram' && (
                      <BarChart data={getHistogramData()}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                        <XAxis dataKey="range" stroke="#9CA3AF" />
                        <YAxis stroke="#9CA3AF" />
                        <Tooltip
                          contentStyle={{ backgroundColor: '#1F2937', border: 'none', borderRadius: '8px' }}
                          labelStyle={{ color: '#fff' }}
                        />
                        <Bar dataKey="count" fill="#10B981" />
                      </BarChart>
                    )}

                    {chartType === 'scatter' && (
                      <ScatterChart>
                        <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                        <XAxis 
                          type="number" 
                          dataKey="x" 
                          name={selectedXAxis}
                          stroke="#9CA3AF"
                          label={{ value: selectedXAxis, position: 'insideBottom', offset: -5, fill: '#9CA3AF' }}
                        />
                        <YAxis 
                          type="number" 
                          dataKey="y" 
                          name={selectedYAxis}
                          stroke="#9CA3AF"
                          label={{ value: selectedYAxis, angle: -90, position: 'insideLeft', fill: '#9CA3AF' }}
                        />
                        <Tooltip
                          contentStyle={{ backgroundColor: '#1F2937', border: 'none', borderRadius: '8px' }}
                          cursor={{ strokeDasharray: '3 3' }}
                        />
                        <Scatter name="Data Points" data={getScatterData()} fill="#8B5CF6" />
                      </ScatterChart>
                    )}
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {currentView === 'askAI' && csvData && (
        <div className="flex h-screen">
          <FiltersSidebar />
          
          <div className="flex-1 overflow-y-auto">
            <div className="container mx-auto px-6 py-8">
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center">
                  <h2 className="text-4xl font-bold">Ask AI</h2>
                  <svg className="w-8 h-8 ml-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                  </svg>
                </div>
                <button
                  onClick={() => setCurrentView('overview')}
                  className="bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded-lg"
                >
                  Back to Overview
                </button>
              </div>
              
              <div className="bg-gray-900 rounded-lg p-8 mb-6">
                <h3 className="text-2xl font-semibold text-white mb-6">Ask a question about the dataset</h3>
                
                <div className="relative mb-6">
                  <textarea
                    value={aiQuestion}
                    onChange={(e) => setAiQuestion(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleAskAI();
                      }
                    }}
                    placeholder="Which column has the highest average value?"
                    className="w-full bg-gray-800 text-white rounded-lg px-6 py-4 pr-20 border border-gray-700 focus:border-blue-500 focus:outline-none resize-none"
                    rows="3"
                  />
                  <button
                    onClick={handleAskAI}
                    disabled={isAiLoading || !aiQuestion.trim()}
                    className="absolute bottom-4 right-4 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white px-6 py-2 rounded-lg transition-colors flex items-center gap-2"
                  >
                    {isAiLoading ? (
                      <>
                        <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Analyzing...
                      </>
                    ) : (
                      <>
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                        </svg>
                        Ask
                      </>
                    )}
                  </button>
                </div>

                {aiResponse && (
                  <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
                    <div className="flex items-start gap-3">
                      <div className="bg-blue-600 rounded-lg p-2 mt-1">
                        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                        </svg>
                      </div>
                      <div className="flex-1">
                        <h4 className="text-blue-400 font-semibold mb-2">AI Response</h4>
                        <p className="text-white whitespace-pre-line leading-relaxed">{aiResponse}</p>
                      </div>
                    </div>
                  </div>
                )}

                {!aiResponse && !isAiLoading && (
                  <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
                    <p className="text-gray-400 text-center">Ask a question about your dataset to get AI-powered insights</p>
                    <div className="mt-4 grid grid-cols-2 gap-3">
                      {[
                        "Which column has the highest average value?",
                        "What is the average age?",
                        "How many males and females?",
                        "What is the average income?"
                      ].map((example, idx) => (
                        <button
                          key={idx}
                          onClick={() => setAiQuestion(example)}
                          className="bg-gray-700 hover:bg-gray-600 text-gray-300 px-4 py-2 rounded-lg text-sm text-left transition-colors"
                        >
                          {example}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Dataset Quick Stats */}
              <div className="bg-gray-900 rounded-lg p-6">
                <h3 className="text-xl font-semibold text-white mb-4">Dataset Quick Stats</h3>
                <div className="grid grid-cols-3 gap-4">
                  <div className="bg-gray-800 rounded-lg p-4">
                    <p className="text-gray-400 text-sm mb-1">Total Rows</p>
                    <p className="text-2xl font-bold text-white">{filteredData?.length || 0}</p>
                  </div>
                  <div className="bg-gray-800 rounded-lg p-4">
                    <p className="text-gray-400 text-sm mb-1">Total Columns</p>
                    <p className="text-2xl font-bold text-white">{csvData?.headers?.length || 0}</p>
                  </div>
                  <div className="bg-gray-800 rounded-lg p-4">
                    <p className="text-gray-400 text-sm mb-1">Numeric Columns</p>
                    <p className="text-2xl font-bold text-white">{getNumericColumns().length}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;