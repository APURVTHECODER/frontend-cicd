import React, { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import TabNavigation from "../components/TabNavigation";
import Pipelines from "../components/Pipelines";
import Repositories from "../components/Repositories";
import Deployments from "../components/Deployments";
import ChatBot from "../components/Chatbot";
import { fetchRepoDetails, fetchGitHubDeployments, fetchPipelines, deleteRepo } from "../api/api"; // ✅ Import all APIs

const Dashboard = () => {
  const API_URL = import.meta.env.VITE_API_URL;
  const [activeTab, setActiveTab] = useState("pipelines");
  const [pipelines, setPipelines] = useState([]);
  const [deployments, setDeployments] = useState([]);
  const [repos, setRepos] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState("all");
  const [loading, setLoading] = useState(false); 

  useEffect(() => {
    fetchRepoDetailsData();
    fetchPipelinesData(selectedBranch); 
    fetchDeploymentsData();
  }, []);

  // Fetch Pipelines via API.js
  const fetchPipelinesData = async (branch) => {
    console.log(`🔍 Fetching pipelines for branch: ${branch}`);
    setLoading(true);
    try {
      const data = await fetchPipelines(branch); // ✅ Call from api.js
      console.log("✅ Pipelines Data:", data);

      // 🔥 Filter pipelines by branch
      const filteredPipelines =
        branch === "all" ? data : data.filter((pipeline) => pipeline.branch === branch);

      setPipelines(filteredPipelines);
    } catch (error) {
      console.error("❌ Error fetching pipelines:", error);
    } finally {
      setLoading(false);
    }
  };

  // Delete Repo Handler
  const handleDeleteRepo = async (repoName, patToken) => {
    try {
      console.log(`🗑️ Deleting repository: ${repoName} with PAT`);
      await deleteRepo(repoName, patToken); // ✅ Pass PAT to deleteRepo
      fetchRepoDetailsData(); // Refresh the repo list
    } catch (error) {
      console.error("❌ Error deleting repository:", error);
    }
  };
  

  // Fetch Repo Details via API.js
  const fetchRepoDetailsData = async () => {
    try {
      console.log("📡 Fetching /repo-details...");
      const data = await fetchRepoDetails();
      if (data.length > 0) {
        setRepos(data);
      } else {
        console.warn("⚠️ No repo data found");
      }
    } catch (error) {
      console.error("❌ Error fetching repo details:", error);
    }
  };

  // Fetch Deployments via API.js
  const fetchDeploymentsData = async () => {
    try {
      console.log("📡 Fetching GitHub Deployments...");
      const data = await fetchGitHubDeployments();
      setDeployments(data);
    } catch (error) {
      console.error("❌ Error fetching deployments:", error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <TabNavigation activeTab={activeTab} setActiveTab={setActiveTab} />

        {/* Branch Selection for Pipelines */}
        {activeTab === "pipelines" && (
          <div className="mb-4 flex items-center space-x-4">
            <label className="text-sm font-medium text-gray-700">Filter by Branch:</label>
            <select
              className="px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring focus:ring-indigo-300"
              value={selectedBranch}
              onChange={(e) => {
                const branch = e.target.value;
                setSelectedBranch(branch);
                fetchPipelinesData(branch);
              }}
            >
              <option value="all">All Branches</option>
              <option value="main">Main</option>
              <option value="dev">Development</option>
              <option value="feature">Feature</option>
            </select>
          </div>
        )}

        {/* Render Components Based on Active Tab */}
        {activeTab === "pipelines" && (
          <Pipelines pipelines={pipelines} loading={loading} onBranchChange={fetchPipelinesData} />
        )}
        {activeTab === "deployments" && <Deployments deployments={deployments} />}
        {activeTab === "repos" && <Repositories repos={repos} handleDeleteRepo={handleDeleteRepo} />}
        {activeTab === "githubai" && <ChatBot />}
      </div>
    </div>
  );
};

export default Dashboard;
