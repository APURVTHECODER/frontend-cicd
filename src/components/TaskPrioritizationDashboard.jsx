import React, { useState, useEffect } from 'react';
import { AlertCircle, ArrowUp, ArrowDown, Github, MessageSquare, Clock, RefreshCw, Search, Filter, ChevronDown } from 'lucide-react';

const TaskPrioritizationDashboard = () => {
  const [prioritizedItems, setPrioritizedItems] = useState([]);
  const [slackSentiment, setSlackSentiment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sortField, setSortField] = useState('score');
  const [sortDirection, setSortDirection] = useState('desc');
  const [typeFilter, setTypeFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  
  // API base URL - Update this if needed
  const API_BASE_URL = 'http://localhost:5000';
  
  // Fetch data from our API endpoint
  const fetchPrioritizedData = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch(`${API_BASE_URL}/prioritize`, {
        method: 'GET',
        credentials: 'include',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        }
      });
      
      // Check if response is JSON
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        throw new Error('Server returned non-JSON response. Check API endpoint and server logs.');
      }
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `Failed to fetch prioritized data (${response.status})`);
      }
      
      const data = await response.json();
      setPrioritizedItems(data.prioritized || []);
      setSlackSentiment(data.slackSentiment || null);
    } catch (err) {
      console.error('Error fetching prioritized data:', err);
      setError(err.message);
      
      // For debugging - log full error info
      if (process.env.NODE_ENV !== 'production') {
        console.debug('Full error details:', err);
      }
    } finally {
      setLoading(false);
    }
  };
  
  // Load data on component mount
  useEffect(() => {
    fetchPrioritizedData();
  }, []);
  
  // Sort handler
  const handleSort = (field) => {
    if (sortField === field) {
      // Toggle direction if clicking the same field
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      // Default to descending for a new field
      setSortField(field);
      setSortDirection('desc');
    }
  };
  
  // Load mock data for development
  const loadMockData = () => {
    setPrioritizedItems([
      {
        type: 'jira',
        key: 'PROJ-123',
        summary: 'Fix authentication issue in login page',
        status: 'In Progress',
        priority: 'High',
        score: 19,
        updated: '2025-04-03T14:30:00Z'
      },
      {
        type: 'pull_request',
        number: 45,
        title: 'Add new dashboard features',
        state: 'open',
        score: 15,
        updated: '2025-04-04T09:15:00Z'
      },
      {
        type: 'jira',
        key: 'PROJ-118',
        summary: 'Update API documentation',
        status: 'To Do',
        priority: 'Medium',
        score: 10,
        updated: '2025-04-01T11:20:00Z'
      },
      {
        type: 'pull_request',
        number: 42,
        title: 'Fix CSS issues on mobile',
        state: 'open',
        score: 9,
        updated: '2025-04-02T16:45:00Z'
      },
      {
        type: 'jira',
        key: 'PROJ-110',
        summary: 'Database optimization',
        status: 'Done',
        priority: 'Low',
        score: 5,
        updated: '2025-03-28T10:30:00Z'
      }
    ]);
    
    setSlackSentiment({
      overall: 'Neutral',
      score: 0.2,
      messageCount: 156,
      topPhrases: ['release deadline', 'meeting tomorrow', 'need help']
    });
  };
  
  // Get all item types (jira, pull_request, etc.)
  const itemTypes = [...new Set(prioritizedItems.map(item => item.type))];
  
  // Filter items based on search query and type filter
  const filteredItems = prioritizedItems.filter(item => {
    const matchesSearch = (
      (item.title && item.title.toLowerCase().includes(searchQuery.toLowerCase())) || 
      (item.summary && item.summary.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (item.key && item.key.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (item.number && String(item.number).includes(searchQuery))
    );
    
    const matchesType = !typeFilter || item.type === typeFilter;
    
    return matchesSearch && matchesType;
  });
  
  // Apply sorting
  const sortedItems = [...filteredItems].sort((a, b) => {
    let valA = a[sortField];
    let valB = b[sortField];
    
    // Handle dates
    if (sortField === 'updated') {
      valA = new Date(valA).getTime();
      valB = new Date(valB).getTime();
    }
    
    // Handle missing values
    if (valA === undefined) return 1;
    if (valB === undefined) return -1;
    
    // String comparisons
    if (typeof valA === 'string' && typeof valB === 'string') {
      return sortDirection === 'asc' 
        ? valA.localeCompare(valB) 
        : valB.localeCompare(valA);
    }
    
    // Number comparisons
    return sortDirection === 'asc' ? valA - valB : valB - valA;
  });
  
  // Get sentiment icon
  const getSentimentIcon = (sentiment) => {
    if (!sentiment) return <span className="text-gray-500">😐</span>;
    
    switch(sentiment.toLowerCase()) {
      case 'positive':
        return <span className="text-green-500">😊</span>;
      case 'negative':
        return <span className="text-red-500">😞</span>;
      default:
        return <span className="text-gray-500">😐</span>;
    }
  };
  
  // Render priority level with color
  const renderPriority = (priority) => {
    if (!priority) return null;
    
    const priorityLower = priority.toLowerCase();
    let bgColor = "bg-gray-200";
    
    if (priorityLower === 'high') {
      bgColor = "bg-red-200 text-red-800";
    } else if (priorityLower === 'medium') {
      bgColor = "bg-yellow-200 text-yellow-800";
    } else if (priorityLower === 'low') {
      bgColor = "bg-green-200 text-green-800";
    }
    
    return (
      <span className={`px-2 py-1 rounded text-xs font-medium ${bgColor}`}>
        {priority}
      </span>
    );
  };
  
  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-indigo-700 text-white py-4 px-6 shadow-md">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Task Prioritization Dashboard</h1>
          <div className="flex items-center space-x-4">
            <button 
              onClick={fetchPrioritizedData}
              className="flex items-center px-3 py-1 bg-indigo-600 rounded hover:bg-indigo-500 transition"
            >
              <RefreshCw size={16} className="mr-1" /> Refresh
            </button>
            {process.env.NODE_ENV !== 'production' && (
              <button 
                onClick={loadMockData}
                className="flex items-center px-3 py-1 bg-purple-600 rounded hover:bg-purple-500 transition"
              >
                Load Mock Data
              </button>
            )}
          </div>
        </div>
      </header>
      
      {/* Connection Error Message */}
      {(error && error.includes('non-JSON response')) && (
        <div className="mx-6 mt-6 p-4 bg-yellow-100 border-l-4 border-yellow-400 text-yellow-800">
          <div className="flex items-start">
            <AlertCircle size={24} className="mr-3 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-medium">API Connection Error</h3>
              <p className="mt-1">Unable to connect to the prioritization API. This could be due to:</p>
              <ul className="list-disc ml-6 mt-2">
                <li>Server is not running</li>
                <li>CORS issues - check if your API allows requests from this origin</li>
                <li>Authentication issues - you might need to log in first</li>
                <li>Incorrect API base URL (current: {API_BASE_URL})</li>
              </ul>
              <p className="mt-2">Check browser console for more details.</p>
              {process.env.NODE_ENV !== 'production' && (
                <p className="mt-2 text-sm">For development, you can use the "Load Mock Data" button above.</p>
              )}
            </div>
          </div>
        </div>
      )}
      
      {/* Main Content */}
      <main className="flex-1 p-6">
        {/* Slack Sentiment Card */}
        <div className="bg-white shadow rounded-lg p-4 mb-6">
          <h2 className="text-xl font-semibold mb-4 flex items-center">
            <MessageSquare className="mr-2" size={24} />
            Team Sentiment Analysis
          </h2>
          
          {loading ? (
            <div className="flex items-center justify-center h-24">
              <div className="animate-spin h-8 w-8 border-4 border-indigo-500 rounded-full border-t-transparent"></div>
            </div>
          ) : error && !error.includes('non-JSON response') ? (
            <div className="p-3 bg-red-100 text-red-700 rounded flex items-center">
              <AlertCircle size={20} className="mr-2" />
              {error}
            </div>
          ) : (
            slackSentiment ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex items-center border rounded p-3">
                  <div className="mr-3 text-2xl">
                    {getSentimentIcon(slackSentiment.overall)}
                  </div>
                  <div>
                    <div className="text-sm text-gray-600">Overall Team Sentiment</div>
                    <div className="font-medium">{slackSentiment.overall || 'Neutral'}</div>
                  </div>
                </div>
                
                <div className="border rounded p-3">
                  <div className="text-sm text-gray-600">Sentiment Score</div>
                  <div className="font-medium">{typeof slackSentiment.score === 'number' ? slackSentiment.score.toFixed(2) : '0'}</div>
                </div>

                {slackSentiment.topPhrases && (
                  <div className="border rounded p-3 md:col-span-3">
                    <div className="text-sm text-gray-600 mb-1">Top Mentioned Phrases</div>
                    <div className="flex flex-wrap gap-2">
                      {slackSentiment.topPhrases.map((phrase, idx) => (
                        <span key={idx} className="px-2 py-1 bg-gray-100 rounded-full text-sm">
                          {phrase}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-gray-500 italic">No sentiment data available</div>
            )
          )}
        </div>
        
        {/* Tasks Filters */}
        <div className="bg-white shadow rounded-lg p-4 mb-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            {/* Search */}
            <div className="relative flex-grow max-w-md">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search size={18} className="text-gray-400" />
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search tasks by ID or title"
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
            
            {/* Type Filter */}
            <div className="flex items-center">
              <div className="mr-2 flex items-center">
                <Filter size={16} className="text-gray-500 mr-1" />
                <span className="text-sm text-gray-600">Type:</span>
              </div>
              <div className="relative">
                <select
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                  className="appearance-none bg-white border border-gray-300 rounded-md pl-3 pr-8 py-1.5 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                >
                  <option value="">All</option>
                  {itemTypes.map(type => (
                    <option key={type} value={type}>
                      {type === 'jira' ? 'Jira Issue' : type === 'pull_request' ? 'Pull Request' : type}
                    </option>
                  ))}
                </select>
                <div className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none">
                  <ChevronDown size={16} className="text-gray-400" />
                </div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Prioritized Tasks Table */}
        <div className="bg-white shadow rounded-lg overflow-hidden">
          <div className="px-4 py-5 border-b border-gray-200">
            <h2 className="text-xl font-semibold">Prioritized Tasks</h2>
            <p className="text-gray-600 mt-1">Tasks are prioritized based on priority, recency, comments, and team sentiment</p>
          </div>
          
          {loading ? (
            <div className="p-8 flex justify-center">
              <div className="animate-spin h-8 w-8 border-4 border-indigo-500 rounded-full border-t-transparent"></div>
            </div>
          ) : error && !error.includes('non-JSON response') ? (
            <div className="p-6">
              <div className="p-3 bg-red-100 text-red-700 rounded flex items-center">
                <AlertCircle size={20} className="mr-2" />
                {error}
              </div>
            </div>
          ) : sortedItems.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              No prioritized tasks found. {typeFilter && 'Try changing the type filter or '} Check your data sources.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th 
                      onClick={() => handleSort('score')}
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                    >
                      <div className="flex items-center">
                        Score
                        {sortField === 'score' && (
                          sortDirection === 'asc' ? <ArrowUp size={14} className="ml-1" /> : <ArrowDown size={14} className="ml-1" />
                        )}
                      </div>
                    </th>
                    <th 
                      onClick={() => handleSort('type')}
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                    >
                      <div className="flex items-center">
                        Type
                        {sortField === 'type' && (
                          sortDirection === 'asc' ? <ArrowUp size={14} className="ml-1" /> : <ArrowDown size={14} className="ml-1" />
                        )}
                      </div>
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      ID
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Title/Summary
                    </th>
                    <th 
                      onClick={() => handleSort('updated')}
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                    >
                      <div className="flex items-center">
                        Updated
                        {sortField === 'updated' && (
                          sortDirection === 'asc' ? <ArrowUp size={14} className="ml-1" /> : <ArrowDown size={14} className="ml-1" />
                        )}
                      </div>
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status/State
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Priority
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {sortedItems.map((item, index) => (
                    <tr key={`${item.type}-${item.key || item.number}`} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-lg font-bold">{item.score}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          {item.type === 'jira' ? (
                            <div className="flex items-center">
                              <span className="w-8 h-8 flex items-center justify-center rounded-full bg-blue-100 text-blue-600">J</span>
                              <span className="ml-2">Jira</span>
                            </div>
                          ) : (
                            <div className="flex items-center">
                              <Github size={20} className="text-gray-700" />
                              <span className="ml-2">PR</span>
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap font-mono">
                        {item.type === 'jira' ? item.key : `#${item.number}`}
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-900">{item.title || item.summary}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center text-sm text-gray-500">
                          <Clock size={14} className="mr-1" />
                          {new Date(item.updated).toLocaleString()}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 text-xs rounded-full ${
                          item.status === 'Done' || item.state === 'closed' 
                            ? 'bg-green-100 text-green-800' 
                            : item.status === 'In Progress' || item.state === 'open'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {item.status || item.state}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {item.type === 'jira' ? renderPriority(item.priority) : '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
        
        {/* Weight Explanation Card */}
        <div className="mt-6 bg-white rounded-lg shadow-md p-4">
          <h3 className="text-lg font-medium mb-3">How Items Are Prioritized</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="border rounded p-3">
              <div className="font-medium">High Priority</div>
              <div className="text-sm text-gray-600">+10 points for high priority Jira issues</div>
            </div>
            <div className="border rounded p-3">
              <div className="font-medium">Recent Updates</div>
              <div className="text-sm text-gray-600">+5 points for items updated in the last 48 hours</div>
            </div>
            <div className="border rounded p-3">
              <div className="font-medium">Slack Sentiment</div>
              <div className="text-sm text-gray-600">+5 points when team sentiment is negative</div>
            </div>
            <div className="border rounded p-3">
              <div className="font-medium">Many Comments</div>
              <div className="text-sm text-gray-600">+4 points for PRs with more than 5 comments</div>
            </div>
          </div>
        </div>
      </main>
      
      {/* Footer */}
      <footer className="bg-gray-100 border-t border-gray-200 py-4 px-6 text-center text-gray-600 text-sm">
        <p>Task Prioritization Dashboard · Integrating Jira, GitHub, and Slack</p>
      </footer>
    </div>
  );
};

export default TaskPrioritizationDashboard;