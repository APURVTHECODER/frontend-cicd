import React, { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import TabNavigation from "../components/TabNavigation";
import Pipelines from "../components/Pipelines";
import Repositories from "../components/Repositories";
import Deployments from "../components/Deployments";
import ChatBot from "../components/Chatbot";
import { fetchRepoDetails, fetchGitHubDeployments } from "../api/api"; // ✅ Import Deployment API

const Dashboard = () => {
  const [activeTab, setActiveTab] = useState("pipelines");
  const [pipelines, setPipelines] = useState([]);
  const [deployments, setDeployments] = useState([]);
  const [repos, setRepos] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState("all");
  const [loading, setLoading] = useState(false); // ✅ Added loading state
  
  

  useEffect(() => {
    fetchRepoDetailsData();
    fetchPipelines(selectedBranch); // ✅ Explicitly pass selectedBranch
    fetchDeploymentsData();
  }, []);

  const fetchPipelines = async (branch) => {
    console.log(`🟢 Fetching pipelines for branch: ${branch}`); // ✅ Confirm correct branch
  
    setLoading(true);
    try {
      const response = await fetch(`http://localhost:5000/deployments?branch=${branch}`);
      if (!response.ok) throw new Error("Failed to fetch pipelines");
  
      const data = await response.json();
      console.log("✅ All Pipelines Fetched:", data);
  
      // 🔥 Apply Client-Side Filtering
      const filteredPipelines =
        branch === "all" ? data : data.filter((pipeline) => pipeline.branch === branch);
  
      console.log("✅ Filtered Pipelines:", filteredPipelines);
      setPipelines(filteredPipelines); // ✅ Update state with filtered pipelines
    } catch (error) {
      console.error("❌ Error fetching pipelines:", error);
    } finally {
      setLoading(false);
    }
  };
  const handleDeleteRepo = async (repoName) => {
    try {
      console.log(`🗑️ Deleting repository: ${repoName}`);
      const response = await fetch(`http://localhost:5000/delete-repo/${repoName}`, { method: "DELETE" });
      if (!response.ok) throw new Error("Failed to delete repository");
      console.log(`✅ Repository '${repoName}' deleted successfully.`);
      fetchRepoDetailsData();
    } catch (error) {
      console.error("❌ Error deleting repository:", error);
    }
  };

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
                fetchPipelines(branch);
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
          <Pipelines pipelines={pipelines} loading={loading} onBranchChange={fetchPipelines} />
        )}
        {activeTab === "deployments" && <Deployments deployments={deployments} />}
        {activeTab === "repos" && <Repositories repos={repos}  handleDeleteRepo={handleDeleteRepo} />}
        {activeTab === "githubai" && <ChatBot />}
      </div>
    </div>
  );
};

export default Dashboard;
