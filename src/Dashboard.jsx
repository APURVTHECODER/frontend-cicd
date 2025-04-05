import React, { useState, useEffect } from "react";
import Navbar from "./components/Navbar";
import TabNavigation from "./components/TabNavigation";
import Pipelines from "./components/Pipelines";
import Repositories from "./components/Repositories";
import Deployments from "./components/Deployments";
import ChatBot from "./components/Chatbot";
import SlackChannels from "./components/SlackChannels";
import WebhookEventsDashboard from "./components/WebhookEventsDashboard";
import JiraDashboard from "./components/JiraDashboard"; // Import the JiraDashboard component
import { 
  fetchRepoDetails, 
  fetchGitHubDeployments, 
  fetchPipelines, 
  deleteRepo,
  fetchSlackChannels
} from "./api/api";
import TaskPrioritizationDashboard from "./components/TaskPrioritizationDashboard";

const Dashboard = () => {
  const API_URL = import.meta.env.VITE_API_URL;
  const [activeTab, setActiveTab] = useState("pipelines");
  const [pipelines, setPipelines] = useState([]);
  const [deployments, setDeployments] = useState([]);
  const [repos, setRepos] = useState([]);
  const [slackChannels, setSlackChannels] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState("all");
  const [loading, setLoading] = useState(false);
  const [slackLoading, setSlackLoading] = useState(false);

  useEffect(() => {
    fetchRepoDetailsData();
    fetchPipelinesData(selectedBranch); 
    fetchDeploymentsData();
    fetchSlackChannelsData();
  }, []);

  // Fetch Pipelines via API.js
  const fetchPipelinesData = async (branch) => {
    console.log(`🔍 Fetching pipelines for branch: ${branch}`);
    setLoading(true);
    try {
      const data = await fetchPipelines(branch);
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
      await deleteRepo(repoName, patToken);
      fetchRepoDetailsData();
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

  // Function to fetch Slack channels via API.js
  const fetchSlackChannelsData = async () => {
    setSlackLoading(true);
    try {
      console.log("📡 Fetching Slack Channels...");
      const data = await fetchSlackChannels();
      setSlackChannels(data);
      console.log("✅ Slack Channels Data:", data);
    } catch (error) {
      console.error("❌ Error fetching Slack channels:", error);
    } finally {
      setSlackLoading(false);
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
        {activeTab === "slack" && (
          <SlackChannels channels={slackChannels} loading={slackLoading} refreshChannels={fetchSlackChannelsData} />
        )}
        {activeTab === "webhooks" && <WebhookEventsDashboard />}
        {activeTab === "jira" && <JiraDashboard />} {/* Add the JiraDashboard component */}
        {activeTab === "AI analysis" && <TaskPrioritizationDashboard/>}
      </div>
    </div>
  );
};

export default Dashboard;