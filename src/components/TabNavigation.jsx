import React from "react";
import { Activity, Github, Play, Share2, MessageSquare } from "lucide-react";

const TabNavigation = ({ activeTab, setActiveTab }) => {
  return (
    <div className="flex space-x-1 rounded-xl bg-indigo-100 p-1 mb-6">
      <button
        className={`w-full py-2.5 text-sm font-medium rounded-lg flex items-center justify-center ${
          activeTab === "pipelines" ? "bg-white text-indigo-700 shadow" : "text-indigo-600 hover:bg-white/[0.5]"
        }`}
        onClick={() => setActiveTab("pipelines")}
      >
        <Activity className="h-4 w-4 mr-2" />
        Pipelines
      </button>
      <button
        className={`w-full py-2.5 text-sm font-medium rounded-lg flex items-center justify-center ${
          activeTab === "repos" ? "bg-white text-indigo-700 shadow" : "text-indigo-600 hover:bg-white/[0.5]"
        }`}
        onClick={() => setActiveTab("repos")}
      >
        <Github className="h-4 w-4 mr-2" />
        Repositories
      </button>
      <button
        className={`w-full py-2.5 text-sm font-medium rounded-lg flex items-center justify-center ${
          activeTab === "deployments" ? "bg-white text-indigo-700 shadow" : "text-indigo-600 hover:bg-white/[0.5]"
        }`}
        onClick={() => setActiveTab("deployments")}
      >
        <Play className="h-4 w-4 mr-2" />
        Deployments
      </button>
      {/* <button
        className={`w-full py-2.5 text-sm font-medium rounded-lg flex items-center justify-center ${
          activeTab === "dependencyGraph" ? "bg-white text-indigo-700 shadow" : "text-indigo-600 hover:bg-white/[0.5]"
        }`}
        onClick={() => setActiveTab("dependencyGraph")}
      >
        <Share2 className="h-4 w-4 mr-2" />
        Dependency Graph
      </button> */}
      <button
        className={`w-full py-2.5 text-sm font-medium rounded-lg flex items-center justify-center ${
          activeTab === "githubai" ? "bg-white text-indigo-700 shadow" : "text-indigo-600 hover:bg-white/[0.5]"
        }`}
        onClick={() => setActiveTab("githubai")}
      >
        <MessageSquare className="h-4 w-4 mr-2" />
        GitHub AI
      </button>
    </div>
  );
};

export default TabNavigation;
