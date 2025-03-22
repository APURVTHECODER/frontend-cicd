import React, { useState, useEffect } from "react";
import { RefreshCw, Play, RotateCcw, Loader } from "lucide-react";
import { fetchGitHubDeployments, triggerDeployment } from "../api/api"; // 🔥 Import API functions

const Deployments = () => {
  const [deployments, setDeployments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDeployments();
  }, []);

  const loadDeployments = async () => {
    setLoading(true);
    const data = await fetchGitHubDeployments();
    setDeployments(data);
    setLoading(false);
  };

  const handleDeploy = async (repoName, branch) => {
    const success = await triggerDeployment(repoName, branch);
    if (success) {
      alert(`✅ Deployment triggered for ${repoName}:${branch}`);
      loadDeployments(); // Refresh deployments
    } else {
      alert("❌ Error triggering deployment");
    }
  };

  return (
    <div className="bg-white shadow rounded-lg overflow-hidden">
      <div className="px-6 py-5 border-b border-gray-200 bg-gray-50 flex justify-between">
        <h3 className="text-lg font-medium text-gray-900">GitHub Deployments</h3>
        <button
          className="px-3 py-1 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 flex items-center"
          onClick={loadDeployments}
        >
          <RefreshCw className="h-4 w-4 mr-1" />
          Refresh
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-10">
          <Loader className="h-10 w-10 animate-spin text-indigo-500" />
          <p className="ml-3 text-gray-600">Loading deployments...</p>
        </div>
      ) : deployments.length === 0 ? (
        <p className="text-center p-4 text-gray-500">No deployments found.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Repository</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Branch</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Environment</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Status</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {deployments.map((deployment) => (
                <tr key={deployment.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">{deployment.repo_name}</td>
                  <td className="px-6 py-4">{deployment.branch || "main"}</td>
                  <td className="px-6 py-4">{deployment.environment || "unknown"}</td>
                  <td className="px-6 py-4">
                    <span
                      className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        deployment.status === "success"
                          ? "bg-green-100 text-green-800"
                          : deployment.status === "failure"
                          ? "bg-red-100 text-red-800"
                          : "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {deployment.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => handleDeploy(deployment.repo_name, deployment.branch)}
                      className="text-green-600 hover:text-green-900 bg-green-50 hover:bg-green-100 rounded-md px-3 py-1.5 transition-colors flex items-center"
                    >
                      <Play className="h-4 w-4 mr-1" />
                      Deploy
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Deployments;
