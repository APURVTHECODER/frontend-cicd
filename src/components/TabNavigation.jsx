import React from "react";

const TabNavigation = ({ activeTab, setActiveTab }) => {
  const tabs = [
    { id: "pipelines", label: "Pipelines" },
    { id: "deployments", label: "Deployments" },
    { id: "repos", label: "Repositories" },
    { id: "webhooks", label: "Webhook Events" }, // Add the new tab
    { id: "jira", label: "Jira" }, // Added Jira tab
    { id: "AI analysis", label: "AI analysis" }, // Added Jira tab
    { id: "slack", label: "Slack Channels" },
    { id: "githubai", label: "GitHub AI" },
  ];

  return (
    <div className="border-b border-gray-200 mb-6">
      <nav className="-mb-px flex space-x-8">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={`
              whitespace-nowrap pb-4 px-1 border-b-2 font-medium text-sm
              ${
                activeTab === tab.id
                  ? "border-indigo-500 text-indigo-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }
            `}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </nav>
    </div>
  );
};

export default TabNavigation;