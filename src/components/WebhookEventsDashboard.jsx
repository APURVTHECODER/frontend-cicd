import React, { useState, useEffect } from 'react';
import { 
  ChevronDown, 
  ChevronUp, 
  RefreshCw, 
  Clock, 
  Search, 
  Filter, 
  Download, 
  X, 
  AlertCircle,
  CheckCircle,
  ExternalLink,
  MessageSquare
} from 'lucide-react';

const WebhookEventsDashboard = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedEvent, setExpandedEvent] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [sortOrder, setSortOrder] = useState('desc');
  const [refreshing, setRefreshing] = useState(false);
  const [eventTypes, setEventTypes] = useState([]);
  const [slackChannels, setSlackChannels] = useState([]);
  const [showSlackDropdown, setShowSlackDropdown] = useState(null);
  const [slackSearchTerm, setSlackSearchTerm] = useState('');
  const [sendingMessage, setSendingMessage] = useState(false);

  // Fetch webhook events from backend with credentials
  const fetchEvents = async () => {
    setRefreshing(true);
    try {
      const response = await fetch("http://localhost:5000/api/webhook-events", {
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
      });
  
      if (!response.ok) {
        throw new Error(`API responded with status: ${response.status}`);
      }
  
      const data = await response.json();
      setEvents(data);
  
      // Extract unique event types for filtering
      const types = [...new Set(data.map((event) => event.type))];
      setEventTypes(types);
  
      setError(null);
    } catch (err) {
      setError("Failed to fetch webhook events. Please try again later.");
      console.error("Error fetching webhook events:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Fetch slack channels using real API
  const fetchSlackChannels = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/slack/channels`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to fetch Slack channels');
      }
      
      const data = await response.json();
      // Extract channels array from response object
      setSlackChannels(data.channels || []);
    } catch (err) {
      console.error('Error fetching Slack channels:', err);
      setSlackChannels([]);
    }
  };

  // Initial data fetch
  useEffect(() => {
    fetchEvents();
    fetchSlackChannels();
    
    // Set up polling for real-time updates
    const interval = setInterval(fetchEvents, 30000);
    return () => clearInterval(interval);
  }, []);

  // Handle event expansion
  const toggleEventExpansion = (id) => {
    setExpandedEvent(expandedEvent === id ? null : id);
  };

  // Format timestamp
  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    }).format(date);
  };

  // Handle manual refresh
  const handleRefresh = () => {
    fetchEvents();
  };

  // Filter events based on search and filters
  const filteredEvents = events
    .filter(event => {
      return (
        (searchTerm === '' || 
          JSON.stringify(event).toLowerCase().includes(searchTerm.toLowerCase())) &&
        (statusFilter === 'all' || event.status === statusFilter) &&
        (typeFilter === 'all' || event.type === typeFilter)
      );
    })
    .sort((a, b) => {
      const dateA = new Date(a.timestamp);
      const dateB = new Date(b.timestamp);
      return sortOrder === 'desc' ? dateB - dateA : dateA - dateB;
    });

  // Handle export as JSON
  const handleExport = () => {
    const dataStr = JSON.stringify(filteredEvents, null, 2);
    const dataUri = `data:application/json;charset=utf-8,${encodeURIComponent(dataStr)}`;
    
    const exportFileName = `webhook-events-${new Date().toISOString()}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileName);
    linkElement.click();
  };

  // Reset all filters
  const resetFilters = () => {
    setSearchTerm('');
    setStatusFilter('all');
    setTypeFilter('all');
  };

  // Toggle Slack dropdown
  const toggleSlackDropdown = (eventId) => {
    setShowSlackDropdown(showSlackDropdown === eventId ? null : eventId);
    setSlackSearchTerm('');
  };

  // Close dropdown if clicked outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (showSlackDropdown && !event.target.closest('.slack-dropdown-container')) {
        setShowSlackDropdown(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showSlackDropdown]);

  // Filter slack channels based on search
  const filteredSlackChannels = Array.isArray(slackChannels) 
  ? slackChannels.filter(channel => 
      channel.name.toLowerCase().includes(slackSearchTerm.toLowerCase())
    )
  : [];

  // Send message to Slack
  const sendToSlackChannel = async (event, channelId) => {
    console.log("🔍 Debugging event data:", event);
  
    setSendingMessage(true);
    try {
      // Extract repository name
      const repoName = event.repoName || event.payload?.repository?.full_name || "Unknown Repo";
  
      // Extract runId correctly based on event type
      const runId = event.runId || (event.type === "check_run" ? event.payload?.check_run?.id : event.payload?.workflow_run?.id) || "";
  
      // Extract runType properly
      const runType = event.runType || event.type || "";
  
      if (!repoName || !runId || !runType) {
        throw new Error(`Missing required fields: repoName=${repoName}, runId=${runId}, runType=${runType}`);
      }
  
      console.log("🚀 Sending Slack message for event:", { repoName, runId, runType });
  
      const requestBody = {
        channelId,
        repoName,
        runId,
        runType,
        status: event.status,
        type: event.type,
        timestamp: event.timestamp,
        workflowName: event.payload?.workflow_run?.name || event.payload?.check_run?.name || "Unknown Workflow",
      };
  
      if (runType === "workflow_run") {
        requestBody.workflowRunUrl = `https://github.com/${repoName}/actions/runs/${runId}`;
      }
  
      const response = await fetch("http://localhost:5000/api/test-slack", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody),
      });
  
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || "Failed to send message");
      }
  
      setShowSlackDropdown(null);
      alert(`Event ${runId} sent to #${channelId} channel`);
    } catch (err) {
      console.error("Error sending to Slack:", err);
      alert("Failed to send to Slack. Please try again.");
    } finally {
      setSendingMessage(false);
    }
  };
  
  

  // Color scheme
  const getStatusColor = (status) => {
    switch(status) {
      case 'success': return {
        bg: 'bg-green-100',
        text: 'text-green-800',
        border: 'border-green-200',
        icon: <CheckCircle size={18} className="text-green-500" />
      };
      case 'failure': return {
        bg: 'bg-red-100',
        text: 'text-red-800',
        border: 'border-red-200',
        icon: <AlertCircle size={18} className="text-red-500" />
      };
      case 'pending': return {
        bg: 'bg-yellow-100',
        text: 'text-yellow-800',
        border: 'border-yellow-200',
        icon: <Clock size={18} className="text-yellow-500" />
      };
      default: return {
        bg: 'bg-blue-100',
        text: 'text-blue-800',
        border: 'border-blue-200',
        icon: <ExternalLink size={18} className="text-blue-500" />
      };
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-semibold text-gray-900">Webhook Events Dashboard</h1>
              <p className="text-sm text-gray-500 mt-1">Monitor and analyze incoming webhook events</p>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-500">Auto-refreshes every 30s</span>
              <button 
                onClick={handleRefresh}
                className="flex items-center px-3 py-2 rounded-md bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors"
                disabled={refreshing}
              >
                <RefreshCw size={16} className={`mr-2 ${refreshing ? 'animate-spin' : ''}`} />
                {refreshing ? 'Refreshing...' : 'Refresh Now'}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        
        {/* Filter and search bar */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-6 border border-gray-200">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Search */}
            <div className="col-span-1 md:col-span-2">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search size={16} className="text-gray-400" />
                </div>
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search webhook events..."
                  className="block w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>
            
            {/* Status filter */}
            <div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="block w-full pl-3 pr-10 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="all">All Statuses</option>
                <option value="success">Success</option>
                <option value="failure">Error</option>
                <option value="pending">Pending</option>
              </select>
            </div>
            
            {/* Type filter */}
            <div>
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="block w-full pl-3 pr-10 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="all">All Event Types</option>
                {eventTypes.map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>
          </div>
          
          <div className="flex justify-between mt-4">
            <div className="flex items-center text-sm text-gray-500">
              <Filter size={16} className="mr-1" />
              {filteredEvents.length} events found
            </div>
            <div className="flex space-x-2">
              <button 
                onClick={resetFilters}
                className="px-3 py-1 text-sm rounded-md border border-gray-300 hover:bg-gray-50 transition-colors flex items-center"
              >
                <X size={14} className="mr-1" /> Clear Filters
              </button>
              <button 
                onClick={handleExport}
                className="px-3 py-1 text-sm rounded-md border border-gray-300 hover:bg-gray-50 transition-colors flex items-center"
              >
                <Download size={14} className="mr-1" /> Export JSON
              </button>
              <button 
                onClick={() => setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc')}
                className="px-3 py-1 text-sm rounded-md border border-gray-300 hover:bg-gray-50 transition-colors flex items-center"
              >
                <Clock size={14} className="mr-1" />
                {sortOrder === 'desc' ? 'Newest First' : 'Oldest First'}
              </button>
            </div>
          </div>
        </div>
        
        {/* Stats overview */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {/* Total events */}
          <div className="bg-white rounded-lg shadow-sm p-4 border border-gray-200">
            <h2 className="text-sm font-medium text-gray-500 uppercase tracking-wider">Total Events</h2>
            <p className="mt-2 text-3xl font-semibold text-gray-900">{events.length}</p>
            <div className="mt-1 text-sm text-gray-500">In system</div>
          </div>
          
          {/* Success rate */}
          <div className="bg-white rounded-lg shadow-sm p-4 border border-gray-200">
            <h2 className="text-sm font-medium text-gray-500 uppercase tracking-wider">Success Rate</h2>
            <p className="mt-2 text-3xl font-semibold text-green-600">
              {events.length ? Math.round((events.filter(e => e.status === 'success').length / events.length) * 100) : 0}%
            </p>
            <div className="mt-1 text-sm text-gray-500">
              {events.filter(e => e.status === 'success').length} successful events
            </div>
          </div>
          
          {/* Error count */}
          <div className="bg-white rounded-lg shadow-sm p-4 border border-gray-200">
            <h2 className="text-sm font-medium text-gray-500 uppercase tracking-wider">Error Count</h2>
            <p className="mt-2 text-3xl font-semibold text-red-600">
              {events.filter(e => e.status === 'failure').length}
            </p>
            <div className="mt-1 text-sm text-gray-500">Require attention</div>
          </div>
          
          {/* Latest event */}
          <div className="bg-white rounded-lg shadow-sm p-4 border border-gray-200">
            <h2 className="text-sm font-medium text-gray-500 uppercase tracking-wider">Latest Event</h2>
            <p className="mt-2 text-xl font-semibold text-gray-900 truncate">
              {events.length > 0 ? 
                events.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))[0].type : 'N/A'}
            </p>
            <div className="mt-1 text-sm text-gray-500">
              {events.length > 0 ? 
                formatTimestamp(events.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))[0].timestamp) : 'No events yet'}
            </div>
          </div>
        </div>
        
        {/* Loading state */}
        {loading && (
          <div className="text-center py-12">
            <RefreshCw size={32} className="mx-auto animate-spin text-blue-500" />
            <p className="mt-2 text-gray-600">Loading webhook events...</p>
          </div>
        )}
        
        {/* Error state */}
        {error && (
          <div className="bg-red-50 rounded-lg p-4 mb-6 flex items-start border border-red-200">
            <AlertCircle size={20} className="text-red-500 mr-3 mt-0.5 flex-shrink-0" />
            <div>
              <h3 className="text-sm font-medium text-red-800">Error loading webhook events</h3>
              <p className="mt-1 text-sm text-red-700">{error}</p>
              <button 
                onClick={handleRefresh} 
                className="mt-2 text-sm text-red-700 underline hover:text-red-800"
              >
                Try again
              </button>
            </div>
          </div>
        )}
        
        {/* Empty state */}
        {!loading && !error && filteredEvents.length === 0 && (
          <div className="bg-white rounded-lg shadow-sm p-8 mb-6 text-center border border-gray-200">
            <AlertCircle size={40} className="mx-auto text-gray-400 mb-3" />
            <h3 className="text-lg font-medium text-gray-900">No webhook events found</h3>
            <p className="mt-1 text-gray-500">
              {events.length > 0 
                ? 'Try adjusting your filters to see more results.'
                : 'No webhook events have been received yet.'}
            </p>
            <button 
              onClick={handleRefresh}
              className="mt-4 px-4 py-2 rounded-md bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors inline-flex items-center"
            >
              <RefreshCw size={16} className="mr-2" /> Refresh
            </button>
          </div>
        )}
        
        {/* Events list */}
        {!loading && !error && filteredEvents.length > 0 && (
          <div className="space-y-4">
            {filteredEvents.map(event => {
              const statusStyles = getStatusColor(event.status);
              
              return (
                <div 
                  key={event.id}
                  className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:border-gray-300 transition-colors"
                >
                  {/* Event header */}
                  <div className="flex justify-between items-center p-4 hover:bg-gray-50 transition-colors">
                    <div 
                      className="flex items-center space-x-3 flex-grow cursor-pointer"
                      onClick={() => toggleEventExpansion(event.id)}
                    >
                      {statusStyles.icon}
                      
                      <div>
                        <h3 className="text-sm font-medium text-gray-900">{event.type}</h3>
                        <div className="flex items-center mt-1">
                          <span className="text-xs text-gray-500 flex items-center">
                            <Clock size={12} className="mr-1" />
                            {formatTimestamp(event.timestamp)}
                          </span>
                          <span className={`ml-2 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium
                            ${statusStyles.bg} ${statusStyles.text}
                          `}>
                            {event.status}
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      {/* Send to Slack button with dynamic dropdown positioning */}
                      <div className="relative slack-dropdown-container">
                        <button
                          onClick={() => toggleSlackDropdown(event.id)}
                          className="px-2 py-1 text-sm rounded-md border border-gray-300 hover:bg-gray-50 transition-colors flex items-center"
                        >
                          <MessageSquare size={14} className="mr-1" />
                          Send to Slack
                        </button>
                        
                        {/* Slack channel dropdown with dynamic positioning */}
                        {showSlackDropdown === event.id && (
                          <div 
                            className="fixed w-64 bg-white rounded-md shadow-lg z-50 border border-gray-200"
                            ref={(node) => {
                              if (node) {
                                const buttonRect = node.parentElement.querySelector('button').getBoundingClientRect();
                                const dropdownHeight = node.offsetHeight;
                                const viewportHeight = window.innerHeight;
                                const spaceBelow = viewportHeight - buttonRect.bottom;
                                
                                // Position dropdown based on available space
                                if (spaceBelow < dropdownHeight && buttonRect.top > dropdownHeight) {
                                  // Not enough space below, but enough space above - show above
                                  node.style.bottom = `${window.innerHeight - buttonRect.top}px`;
                                  node.style.right = `${window.innerWidth - buttonRect.right}px`;
                                } else {
                                  // Enough space below or not enough space above - show below
                                  node.style.top = `${buttonRect.bottom}px`;
                                  node.style.right = `${window.innerWidth - buttonRect.right}px`;
                                }
                              }
                            }}
                          >
                            <div className="p-2 border-b border-gray-200">
                              <div className="relative">
                                <Search size={14} className="absolute left-2 top-2 text-gray-400" />
                                <input
                                  type="text"
                                  placeholder="Search channels..."
                                  value={slackSearchTerm}
                                  onChange={(e) => setSlackSearchTerm(e.target.value)}
                                  className="w-full pl-8 pr-2 py-1 text-sm border border-gray-300 rounded-md"
                                />
                              </div>
                            </div>
                            <div className="max-h-48 overflow-y-auto py-1">
                              {filteredSlackChannels.length === 0 ? (
                                <div className="px-4 py-2 text-sm text-gray-500">No channels found</div>
                              ) : (
                                filteredSlackChannels.map((channel) => (
                                  <button
                                    key={channel.id}
                                    onClick={() => sendToSlackChannel(event, channel.id)}
                                    disabled={sendingMessage}
                                    className="w-full text-left px-4 py-2 text-sm hover:bg-gray-100 flex items-center"
                                  >
                                    # {channel.name}
                                  </button>
                                ))
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                      
                      {event.source && (
                        <span className="px-2 py-1 rounded-md bg-gray-100 text-xs text-gray-600">
                          {event.source}
                        </span>
                      )}
                      {expandedEvent === event.id ? (
                        <ChevronUp size={18} className="text-gray-400" />
                      ) : (
                        <ChevronDown size={18} className="text-gray-400" />
                      )}
                    </div>
                  </div>
                  
                  {/* Expanded content */}
                  {expandedEvent === event.id && (
                    <div className="border-t border-gray-200 p-4 bg-gray-50">
                      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                        <div className="lg:col-span-2">
                          <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">
                            Payload
                          </h4>
                          <div className="bg-gray-900 rounded-md p-4 overflow-auto max-h-96">
                            <pre className="text-sm text-gray-300">
                              {JSON.stringify(event.payload, null, 2)}
                            </pre>
                          </div>
                        </div>
                        
                        <div>
                          <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">
                            Event Details
                          </h4>
                          <div className="bg-white rounded-md border border-gray-200 p-4">
                            <dl className="space-y-2">
                              <div>
                                <dt className="text-xs text-gray-500">Event ID</dt>
                                <dd className="text-sm text-gray-900 mt-1">{event.id}</dd>
                              </div>
                              <div>
                                <dt className="text-xs text-gray-500">Source</dt>
                                <dd className="text-sm text-gray-900 mt-1">{event.source || 'Unknown'}</dd>
                              </div>
                              <div>
                                <dt className="text-xs text-gray-500">Type</dt>
                                <dd className="text-sm text-gray-900 mt-1">{event.type}</dd>
                              </div>
                              <div>
                                <dt className="text-xs text-gray-500">Status</dt>
                                <dd className={`text-sm mt-1 ${statusStyles.text}`}>{event.status}</dd>
                              </div>
                              <div>
                                <dt className="text-xs text-gray-500">Timestamp</dt>
                                <dd className="text-sm text-gray-900 mt-1">{formatTimestamp(event.timestamp)}</dd>
                              </div>
                              {event.processingTime && (
                                <div>
                                  <dt className="text-xs text-gray-500">Processing Time</dt>
                                  <dd className="text-sm text-gray-900 mt-1">{event.processingTime}ms</dd>
                                </div>
                              )}
                              {event.retryCount !== undefined && (
                                <div>
                                  <dt className="text-xs text-gray-500">Retry Count</dt>
                                  <dd className="text-sm text-gray-900 mt-1">{event.retryCount}</dd>
                                </div>
                              )}
                              {event.error && (
                                <div>
                                  <dt className="text-xs text-gray-500">Error</dt>
                                  <dd className="text-sm text-red-600 mt-1">{event.error}</dd>
                                </div>
                              )}
                            </dl>
                          </div>
                          
                          {event.headers && (
                            <div className="mt-4">
                              <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">
                                Headers
                              </h4>
                              <div className="bg-white rounded-md border border-gray-200 p-4 overflow-auto max-h-48">
                                <dl className="space-y-2">
                                  {Object.entries(event.headers).map(([key, value]) => (
                                    <div key={key}>
                                      <dt className="text-xs text-gray-500">{key}</dt>
                                      <dd className="text-sm text-gray-900 mt-1 break-all">{value}</dd>
                                    </div>
                                  ))}
                                </dl>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};

export default WebhookEventsDashboard;