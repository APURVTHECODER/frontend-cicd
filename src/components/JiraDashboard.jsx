import React, { useState, useEffect } from 'react';
import { AlertCircle, Check, ChevronDown, Filter, Plus, RefreshCw, Search } from 'lucide-react';

// Main Jira Dashboard Component
const JiraDashboard = () => {
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState({ projects: false, issues: false });
  const [error, setError] = useState({ projects: null, issues: null });
  const [statusFilter, setStatusFilter] = useState('');
  const [showNewIssueForm, setShowNewIssueForm] = useState(false);
  const [issueTypes, setIssueTypes] = useState([]);
  const [newIssue, setNewIssue] = useState({
    summary: '',
    description: '',
    issueType: { name: 'Task' }  // Send as object
  });
  const [searchQuery, setSearchQuery] = useState('');
  
  // API base URL - Update this if needed
  const API_BASE_URL = 'http://localhost:5000/api';
  
  // Fetch projects on component mount
  useEffect(() => {
    fetchProjects();
  }, []);
  
  // Fetch issues when a project is selected or status filter changes
  useEffect(() => {
    if (selectedProject) {
      fetchIssues(selectedProject.key, statusFilter);
    }
  }, [selectedProject, statusFilter]);
  
  // Function to fetch Jira projects
  const fetchProjects = async () => {
    setLoading(prev => ({ ...prev, projects: true }));
    setError(prev => ({ ...prev, projects: null }));
    
    try {
      const response = await fetch(`${API_BASE_URL}/jira/projects`, {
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
        throw new Error(errorData.error || `Failed to fetch projects (${response.status})`);
      }
      
      const data = await response.json();
      setProjects(data);
      
      // Select first project by default if none selected
      if (data.length > 0 && !selectedProject) {
        setSelectedProject(data[0]);
      }
    } catch (err) {
      console.error('Error fetching projects:', err);
      setError(prev => ({ ...prev, projects: err.message }));
      
      // For debugging - log full error info
      if (process.env.NODE_ENV !== 'production') {
        console.debug('Full error details:', err);
      }
    } finally {
      setLoading(prev => ({ ...prev, projects: false }));
    }
  };
  
  // Function to fetch Jira issues
  const fetchIssues = async (projectKey, status = '') => {
    if (!projectKey) return;
    
    setLoading(prev => ({ ...prev, issues: true }));
    setError(prev => ({ ...prev, issues: null }));
    
    try {
      const url = `${API_BASE_URL}/jira/issues?projectKey=${projectKey}${status ? `&status=${encodeURIComponent(status)}` : ''}`;
      const response = await fetch(url, {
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
        throw new Error(errorData.error || `Failed to fetch issues (${response.status})`);
      }
      
      const data = await response.json();
      setIssues(data);
    } catch (err) {
      console.error('Error fetching issues:', err);
      setError(prev => ({ ...prev, issues: err.message }));
    } finally {
      setLoading(prev => ({ ...prev, issues: false }));
    }
  };
  
  // Function to create a new Jira issue
  const createIssue = async (e) => {
    e.preventDefault();
    
    if (!selectedProject || !newIssue.summary) return;
    
    setLoading(prev => ({ ...prev, issues: true }));
    setError(prev => ({ ...prev, issues: null }));
    try {
      const response = await fetch(`${API_BASE_URL}/jira/issues`, {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify({
          projectKey: selectedProject.key,
          summary: newIssue.summary,
          description: newIssue.description,
          issueType: newIssue.issueType
        }),
      });
      
      // Check if response is JSON
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        throw new Error('Server returned non-JSON response. Check API endpoint and server logs.');
      }
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `Failed to create issue (${response.status})`);
      }
      
      // Reset form and refresh issues
      setNewIssue({
        summary: '',
        description: '',
        issueType: { name: 'Task' }  // Correct format
      });
      setShowNewIssueForm(false);
      
      // Refresh issues list
      fetchIssues(selectedProject.key, statusFilter);
    } catch (err) {
      console.error('Error creating issue:', err);
      setError(prev => ({ ...prev, issues: err.message }));
    } finally {
      setLoading(prev => ({ ...prev, issues: false }));
    }
  };
  
  // Add mock data for development if needed
  const loadMockData = () => {
    setProjects([
      { id: 'PRJ1', key: 'PRJ', name: 'Sample Project', avatarUrls: { '48x48': '/api/placeholder/48/48' }, projectTypeKey: 'software' },
      { id: 'PRJ2', key: 'DEV', name: 'Development', avatarUrls: { '48x48': '/api/placeholder/48/48' }, projectTypeKey: 'software' }
    ]);
    setSelectedProject({ id: 'PRJ1', key: 'PRJ', name: 'Sample Project', avatarUrls: { '48x48': '/api/placeholder/48/48' }, projectTypeKey: 'software' });
    setIssues([
      { id: 'ISSUE-1', key: 'PRJ-1', summary: 'Fix login page', status: 'In Progress', priority: 'High', assignee: 'John Doe', created: '2025-03-15T10:00:00Z', updated: '2025-03-18T14:30:00Z' },
      { id: 'ISSUE-2', key: 'PRJ-2', summary: 'Update documentation', status: 'To Do', priority: 'Medium', assignee: null, created: '2025-03-16T09:15:00Z', updated: '2025-03-16T09:15:00Z' },
      { id: 'ISSUE-3', key: 'PRJ-3', summary: 'Bug in payment processing', status: 'Done', priority: 'Critical', assignee: 'Jane Smith', created: '2025-03-10T11:20:00Z', updated: '2025-03-17T16:45:00Z' }
    ]);
  };
  
  // Filter issues based on search query
  const filteredIssues = issues.filter(issue => 
    issue.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
    issue.key.toLowerCase().includes(searchQuery.toLowerCase())
  );
  
  // Get unique status values for dropdown
  const statusOptions = [...new Set(issues.map(issue => issue.status))];
  
  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-blue-600 text-white py-4 px-6 shadow-md">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Jira Dashboard</h1>
          <div className="flex items-center space-x-4">
            <button 
              onClick={fetchProjects}
              className="flex items-center px-3 py-1 bg-blue-500 rounded hover:bg-blue-400 transition"
            >
              <RefreshCw size={16} className="mr-1" /> Refresh
            </button>
            {process.env.NODE_ENV !== 'production' && (
              <button 
                onClick={loadMockData}
                className="flex items-center px-3 py-1 bg-purple-500 rounded hover:bg-purple-400 transition"
              >
                Load Mock Data
              </button>
            )}
          </div>
        </div>
      </header>
      
      {/* Connection Error Message */}
      {(error.projects && error.projects.includes('non-JSON response')) && (
        <div className="mx-6 mt-6 p-4 bg-yellow-100 border-l-4 border-yellow-400 text-yellow-800">
          <div className="flex items-start">
            <AlertCircle size={24} className="mr-3 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-medium">API Connection Error</h3>
              <p className="mt-1">Unable to connect to the Jira API. This could be due to:</p>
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
        {/* Projects Selection */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold mb-4">Projects</h2>
          
          {error.projects && !error.projects.includes('non-JSON response') && (
            <div className="mb-4 p-3 bg-red-100 text-red-700 rounded flex items-center">
              <AlertCircle size={20} className="mr-2" />
              {error.projects}
            </div>
          )}
          
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {loading.projects ? (
              <div className="animate-pulse bg-gray-200 h-24 rounded"></div>
            ) : projects.length === 0 ? (
              <div className="col-span-full p-8 text-center text-gray-500 bg-white rounded-lg shadow-sm">
                <p>No projects found. Ensure you're connected to the Jira API and have access to projects.</p>
              </div>
            ) : (
              projects.map(project => (
                <div 
                  key={project.id}
                  onClick={() => setSelectedProject(project)}
                  className={`p-4 rounded-lg shadow-sm cursor-pointer transition ${
                    selectedProject?.id === project.id 
                      ? 'bg-blue-100 border border-blue-300' 
                      : 'bg-white hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center">
                    {project.avatarUrls && (
                      <img 
                        src={project.avatarUrls['48x48']} 
                        alt={project.name} 
                        className="w-8 h-8 mr-3 rounded"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = '/api/placeholder/48/48';
                        }}
                      />
                    )}
                    <div>
                      <h3 className="font-medium">{project.name}</h3>
                      <div className="text-sm text-gray-500">
                        {project.key} · {project.projectTypeKey}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
        
        {/* Issues Section */}
        {selectedProject && (
          <div>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold">
                Issues for {selectedProject.name}
              </h2>
              
              <div className="flex space-x-2">
                <button
                  onClick={() => setShowNewIssueForm(!showNewIssueForm)}
                  className="flex items-center px-4 py-2 bg-green-600 text-white rounded hover:bg-green-500 transition"
                >
                  <Plus size={18} className="mr-1" /> New Issue
                </button>
              </div>
            </div>
            
            {/* New Issue Form */}
            {/* New Issue Form */}
{showNewIssueForm && (
  <div className="bg-white rounded-lg shadow-md p-6 mb-6">
    <h3 className="text-lg font-medium mb-4">Create New Issue</h3>

    <form onSubmit={createIssue}>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Issue Type
          </label>
          <select
            value={newIssue.issueType.name}
            onChange={(e) => {
              console.log("Selected issue type:", e.target.value);
              setNewIssue({ ...newIssue, issueType: { name: e.target.value } });
            }}
            className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="Task">Task</option>
          </select>
        </div>

        {/* Summary Input */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Summary *
          </label>
          <input
            type="text"
            value={newIssue.summary}
            onChange={(e) => setNewIssue({ ...newIssue, summary: e.target.value })}
            className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            required
          />
        </div>

        {/* Description Input */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Description
          </label>
          <textarea
            value={newIssue.description}
            onChange={(e) => setNewIssue({ ...newIssue, description: e.target.value })}
            rows={4}
            className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-500 transition"
          >
            Create
          </button>
        </div>
      </div>
    </form>
  </div>
)}

            
            {/* Issues Filters */}
            <div className="bg-white rounded-lg shadow-sm p-4 mb-4">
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
                    placeholder="Search issues by key or summary"
                    className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                
                {/* Status Filter */}
                <div className="flex items-center">
                  <div className="mr-2 flex items-center">
                    <Filter size={16} className="text-gray-500 mr-1" />
                    <span className="text-sm text-gray-600">Status:</span>
                  </div>
                  <div className="relative">
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="appearance-none bg-white border border-gray-300 rounded-md pl-3 pr-8 py-1.5 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="">All</option>
                      {statusOptions.map(status => (
                        <option key={status} value={status}>{status}</option>
                      ))}
                    </select>
                    <div className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none">
                      <ChevronDown size={16} className="text-gray-400" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            {error.issues && (
              <div className="mb-4 p-3 bg-red-100 text-red-700 rounded flex items-center">
                <AlertCircle size={20} className="mr-2" />
                {error.issues}
              </div>
            )}
            
            {/* Issues Table */}
            <div className="bg-white rounded-lg shadow-md overflow-hidden">
              {loading.issues ? (
                <div className="p-8 flex justify-center">
                  <div className="animate-spin h-8 w-8 border-4 border-blue-500 rounded-full border-t-transparent"></div>
                </div>
              ) : filteredIssues.length === 0 ? (
                <div className="p-8 text-center text-gray-500">
                  No issues found. {statusFilter && 'Try changing the status filter or '} Create a new issue to get started.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Key</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Summary</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Priority</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Assignee</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Updated</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {filteredIssues.map(issue => (
                        <tr key={issue.id} className="hover:bg-gray-50 cursor-pointer">
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-blue-600">{issue.key}</td>
                          <td className="px-6 py-4 text-sm text-gray-900">{issue.summary}</td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                              ${issue.status === 'Done' ? 'bg-green-100 text-green-800' : 
                                issue.status === 'In Progress' ? 'bg-blue-100 text-blue-800' :
                                issue.status === 'To Do' ? 'bg-gray-100 text-gray-800' :
                                'bg-yellow-100 text-yellow-800'}`}>
                              {issue.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{issue.priority || 'None'}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{issue.assignee || 'Unassigned'}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {new Date(issue.updated).toLocaleDateString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
        
        {!selectedProject && !loading.projects && projects.length > 0 && (
          <div className="text-center p-8 bg-white rounded-lg shadow">
            <h3 className="text-lg font-medium text-gray-700 mb-2">Select a project to view issues</h3>
            <p className="text-gray-500">Choose one of the projects above to view and manage its issues.</p>
          </div>
        )}
      </main>
      
      {/* Footer */}
      <footer className="bg-gray-100 border-t border-gray-200 py-4 px-6 text-center text-gray-600 text-sm">
        <p>Jira Dashboard · Powered by Atlassian API</p>
      </footer>
    </div>
  );
};

export default JiraDashboard;