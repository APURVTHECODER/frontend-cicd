import React, { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import TabNavigation from "../components/TabNavigation";
import Pipelines from "../components/Pipelines";
import Repositories from "../components/Repositories";
import ChatBot from "../components/Chatbot";

const Dashboard = () => {
  const [activeTab, setActiveTab] = useState("pipelines");
  const [pipelines, setPipelines] = useState([]);
  const [loading, setLoading] = useState(false); // ⬅️ Added loading state
  const [repos, setRepos] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState("all");

  useEffect(() => {
    fetchRepos();
    fetchPipelines();
  }, []);

  const fetchPipelines = async (branch = "all") => {
    setLoading(true); // ⬅️ Show loader while fetching
    try {
      const response = await fetch(`http://localhost:5000/deployments?branch=${branch}`);
      if (!response.ok) throw new Error("Failed to fetch pipelines");
      const data = await response.json();
      setPipelines(data);
    } catch (error) {
      console.error("Error fetching pipelines:", error);
    } finally {
      setLoading(false); // ⬅️ Hide loader after fetching
    }
  };

  const fetchRepos = async () => {
    try {
      const response = await fetch("http://localhost:5000/repos");
      if (!response.ok) throw new Error("Failed to fetch repositories");
      const data = await response.json();
      setRepos(data);
    } catch (error) {
      console.error("Error fetching repositories:", error);
    }
  };

  const handleDeleteRepo = async (repoName) => {
    try {
      await fetch(`http://localhost:5000/delete-repo/${repoName}`, { method: "DELETE" });
      fetchRepos();
    } catch (error) {
      console.error("Error deleting repository:", error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <TabNavigation activeTab={activeTab} setActiveTab={setActiveTab} />
        
        {/* Branch Filter Dropdown */}
        {activeTab === "pipelines" && (
          <div className="mb-4 flex items-center space-x-4">
            <label className="text-sm font-medium text-gray-700">Filter by Branch:</label>
            <select
              className="px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring focus:ring-indigo-300"
              value={selectedBranch}
              onChange={(e) => {
                setSelectedBranch(e.target.value);
                fetchPipelines(e.target.value);
              }}
            >
              <option value="all">All Branches</option>
              <option value="main">Main</option>
              <option value="dev">Development</option>
              <option value="feature">Feature</option>
            </select>
          </div>
        )}

        {activeTab === "pipelines" && <Pipelines pipelines={pipelines} loading={loading} />}
        {activeTab === "repos" && <Repositories repos={repos} handleDeleteRepo={handleDeleteRepo} />}
        {activeTab === "githubai" && <ChatBot />}
      </div>
    </div>
  );
};

export default Dashboard;
