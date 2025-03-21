import React, { useState, useEffect } from 'react';
import { 
  Activity, 
  RefreshCw, 
  Trash2, 
  CheckCircle, 
  Clock, 
  AlertCircle, 
  AlertTriangle,
  GitBranch,
  Github,
  Inbox,
  MessageSquare
} from 'lucide-react';
import ChatBot from './ChatBot';
import { fetchDeployments } from "./api/api";

function App() {
  const [pipelines, setPipelines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [repos, setRepos] = useState([]);
  const [repoLoading, setRepoLoading] = useState(true);
  const [repoError, setRepoError] = useState("");
  const [activeTab, setActiveTab] = useState("pipelines");

  useEffect(() => {
    async function getData() {
      try {
        const data = await fetchDeployments();
        if (data.length > 0) {
          setPipelines(data);
        } else {
          setError("No pipelines found.");
        }
      } catch (err) {
        setError("Error fetching pipelines.");
      } finally {
        setLoading(false);
      }
    }
    getData();
    fetchRepos();
  }, []);

  const fetchRepos = async () => {
    setRepoLoading(true);
    setRepoError("");

    try {
      const response = await fetch("http://localhost:5000/repos");
      if (!response.ok) {
        throw new Error("Failed to fetch repositories.");
      }

      const data = await response.json();
      setRepos(data);
    } catch (error) {
      setRepoError("❌ Error fetching repositories.");
    } finally {
      setRepoLoading(false);
    }
  };

  const handleDeleteRepo = async (repoName) => {
    if (!window.confirm(`Are you sure you want to delete the repository: ${repoName}?`)) {
      return;
    }

    try {
      const response = await fetch(`http://localhost:5000/delete-repo/${repoName}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
      });

      if (!response.ok) {
        throw new Error("Failed to delete repository.");
      }

      alert(`✅ Repository '${repoName}' deleted successfully!`);
      fetchRepos();
    } catch (error) {
      alert("❌ Error deleting repository. Please try again.");
    }
  };

  const StatusBadge = ({ status }) => {
    const statusMap = {
      success: { bg: "bg-green-100", text: "text-green-800", label: "Success" },
      running: { bg: "bg-blue-100", text: "text-blue-800", label: "Running" },
      failed: { bg: "bg-red-100", text: "text-red-800", label: "Failed" },
      pending: { bg: "bg-yellow-100", text: "text-yellow-800", label: "Pending" },
    };
    
    const statusConfig = statusMap[status] || statusMap.running;
    
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusConfig.bg} ${statusConfig.text}`}>
        {statusConfig.label}
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Navigation */}
      <nav className="bg-indigo-700 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <Activity className="h-8 w-8 text-white" />
              <span className="ml-2 text-xl font-bold text-white">CI/CD Dashboard</span>
            </div>
            <div className="flex items-center">
              <button
                className="ml-4 px-4 py-2 bg-indigo-800 text-white rounded-md hover:bg-indigo-900 transition-colors duration-200 flex items-center"
                onClick={() => window.location.reload()}
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-grow">
        {/* Tab Navigation */}
        <div className="flex space-x-1 rounded-xl bg-indigo-100 p-1 mb-6">
          <button
            className={`w-full py-2.5 text-sm font-medium rounded-lg flex items-center justify-center ${
              activeTab === "pipelines" ? "bg-white text-indigo-700 shadow" : "text-indigo-600 hover:bg-white/[0.5]"
            }`}
            onClick={() => setActiveTab("pipelines")}
          >
            <Activity className="h-4 w-4 mr-2" />
            Active Pipelines
          </button>
          <button
            className={`w-full py-2.5 text-sm font-medium rounded-lg flex items-center justify-center ${
              activeTab === "repos" ? "bg-white text-indigo-700 shadow" : "text-indigo-600 hover:bg-white/[0.5]"
            }`}
            onClick={() => setActiveTab("repos")}
          >
            <Github className="h-4 w-4 mr-2" />
            GitHub Repositories
          </button>
          <button
            className={`w-full py-2.5 text-sm font-medium rounded-lg flex items-center justify-center ${
              activeTab === "githubai" ? "bg-white text-indigo-700 shadow" : "text-indigo-600 hover:bg-white/[0.5]"
            }`}
            onClick={() => setActiveTab("githubai")}
          >
            <MessageSquare className="h-4 w-4 mr-2" />
            GithubAI
          </button>
        </div>

        {/* Pipelines Tab */}
        {activeTab === "pipelines" && (
          <>
            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center">
                  <div className="p-3 rounded-full bg-green-100 text-green-800">
                    <CheckCircle className="h-6 w-6" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500">Successful</p>
                    <h3 className="text-lg font-semibold text-gray-900">{pipelines.filter(p => p.status === "success").length || 0}</h3>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center">
                  <div className="p-3 rounded-full bg-blue-100 text-blue-800">
                    <Clock className="h-6 w-6" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500">Running</p>
                    <h3 className="text-lg font-semibold text-gray-900">{pipelines.filter(p => p.status === "running").length || 0}</h3>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center">
                  <div className="p-3 rounded-full bg-red-100 text-red-800">
                    <AlertCircle className="h-6 w-6" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500">Failed</p>
                    <h3 className="text-lg font-semibold text-gray-900">{pipelines.filter(p => p.status === "failed").length || 0}</h3>
                  </div>
                </div>
              </div>
            </div>

            {/* Loading & Error Handling */}
            {loading && (
              <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
              </div>
            )}
            {error && (
              <div className="bg-red-50 border-l-4 border-red-400 p-4 mb-6">
                <div className="flex items-center">
                  <AlertTriangle className="h-5 w-5 text-red-400" />
                  <p className="ml-3 text-red-700">{error}</p>
                </div>
              </div>
            )}

            {/* Pipelines List */}
            {!loading && !error && (
              <div className="bg-white shadow rounded-lg mb-6 overflow-hidden">
                <div className="px-6 py-5 border-b border-gray-200 bg-gray-50">
                  <h3 className="text-lg font-medium text-gray-900">Active Pipelines</h3>
                </div>
                {pipelines.length === 0 ? (
                  <div className="p-10 text-center text-gray-500">
                    <Inbox className="h-12 w-12 mx-auto text-gray-400" />
                    <p className="mt-2">No pipelines found</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Pipeline
                          </th>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Status
                          </th>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Updated
                          </th>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Branch
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {pipelines.map((pipeline) => (
                          <tr key={pipeline.id} className="hover:bg-gray-50 cursor-pointer">
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center">
                                <div className="text-sm font-medium text-gray-900">{pipeline.name}</div>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <StatusBadge status={pipeline.status || "running"} />
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {pipeline.updated_at}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {pipeline.branch || "main"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </>
        )}

        {/* Repositories Tab */}
        {activeTab === "repos" && (
          <div className="bg-white shadow rounded-lg overflow-hidden">
            <div className="px-6 py-5 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
              <h3 className="text-lg font-medium text-gray-900">GitHub Repositories</h3>
              <button 
                className="px-3 py-1 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors flex items-center"
                onClick={fetchRepos}
              >
                <RefreshCw className="h-4 w-4 mr-1" />
                Refresh
              </button>
            </div>
            
            {/* Loading & Error States */}
            {repoLoading && (
              <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
              </div>
            )}
            {repoError && (
              <div className="p-6">
                <div className="bg-red-50 border-l-4 border-red-400 p-4">
                  <div className="flex items-center">
                    <AlertTriangle className="h-5 w-5 text-red-400" />
                    <p className="ml-3 text-red-700">{repoError}</p>
                  </div>
                </div>
              </div>
            )}
            
            {/* Repositories List */}
            {!repoLoading && !repoError && (
              repos.length === 0 ? (
                <div className="p-10 text-center text-gray-500">
                  <GitBranch className="h-12 w-12 mx-auto text-gray-400" />
                  <p className="mt-2">No repositories found</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Repository
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Description
                        </th>
                        <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {repos.map((repo) => (
                        <tr key={repo.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <Github className="h-5 w-5 text-gray-400 mr-2" />
                              <a
                                href={repo.html_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-indigo-600 hover:text-indigo-900 font-medium"
                              >
                                {repo.name}
                              </a>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="text-sm text-gray-500 line-clamp-2">
                              {repo.description || "No description available"}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                            <button
                              onClick={() => handleDeleteRepo(repo.name)}
                              className="text-red-600 hover:text-red-900 bg-red-50 hover:bg-red-100 rounded-md px-3 py-1.5 transition-colors flex items-center ml-auto"
                            >
                              <Trash2 className="h-4 w-4 mr-1" />
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )
            )}
          </div>
        )}

        {/* GithubAI Tab */}
        {activeTab === "githubai" && (
          <div className="bg-white shadow rounded-lg overflow-hidden">
            <div className="px-6 py-5 border-b border-gray-200 bg-gray-50">
              <h3 className="text-lg font-medium text-gray-900">GithubAI Assistant</h3>
            </div>
            <div className="p-6">
              <ChatBot />
            </div>
          </div>
        )}
      </main>
      
      {/* Footer */}
      <footer className="bg-white border-t border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <p className="text-sm text-gray-500 text-center">CI/CD Dashboard — {new Date().getFullYear()}</p>
        </div>
      </footer>
    </div>
  );
}

export default App;