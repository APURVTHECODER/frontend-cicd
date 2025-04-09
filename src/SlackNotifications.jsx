import { useState, useEffect } from "react";
import axios from "axios";
import { Clipboard, Bell, Github, Settings, CheckCircle, XCircle, Loader } from "lucide-react";

// Set the base URL globally for axios requests
axios.defaults.baseURL = "http://localhost:5000";

const SlackNotifications = () => {
  const [channelId, setChannelId] = useState("");
  const [webhookUrl, setWebhookUrl] = useState(""); 
  const [isLoading, setIsLoading] = useState(false);
  const [notification, setNotification] = useState({ show: false, type: "", message: "" });
  const [testStatus, setTestStatus] = useState(null);
  const [expandedSection, setExpandedSection] = useState("slack");

  useEffect(() => {
    fetchSlackConfig();
    fetchWebhookUrl(); 
  }, []);

  const fetchSlackConfig = async () => {
    setIsLoading(true);
    try {
      const res = await fetch(`http://localhost:5000/api/slack-config`, {
        credentials: "include", // ✅ Include session cookies
      });
  
      if (!response.ok) throw new Error("Failed to fetch repository details");
      setChannelId(res.data.slackChannelId || "");
      setIsLoading(false);
    } catch (err) {
      console.error("Error fetching Slack config:", err);
      showNotification("error", "Failed to load Slack configuration");
      setIsLoading(false);
    }
  };

  const fetchWebhookUrl = async () => {
    setIsLoading(true);
    try {
    const res = await fetch(`http://localhost:5000/api/webhook-url`, {
            credentials: "include", // ✅ Include session cookies
          });
      setWebhookUrl(res.data.url); 
      setIsLoading(false);
    } catch (err) {
      console.error("Error fetching Webhook URL:", err);
      showNotification("error", "Failed to load Webhook URL");
      setIsLoading(false);
    }
  };

  const updateSlackChannel = async () => {
    if (!channelId.trim()) {
      showNotification("error", "Please enter a valid Slack channel ID");
      return;
    }

    setIsLoading(true);
    try {
        await fetch(`http://localhost:5000/api/slack-config`, {
            method: "POST",
            credentials: "include", // ✅ Include session cookies
          });
      await axios.post("/api/slack-config", { slackChannelId: channelId });
      showNotification("success", "Slack channel updated successfully!");
      setIsLoading(false);
    } catch (error) {
      console.error("Error updating Slack channel:", error);
      showNotification("error", "Failed to update Slack channel");
      setIsLoading(false);
    }
  };

  const testSlackConnection = async () => {
    setTestStatus("testing");
    try {
        console.log("Sending channelId:", channelId);  // Debugging line
        const response = await fetch(`http://localhost:5000/api/test-slack`, {
            method: "POST",
            credentials: "include", // ✅ Include session cookies
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ channelId }), // Sending channelId in the request body
        });
        
        if (response.ok) {
            setTestStatus("success");
        } else {
            const errorData = await response.json();
            console.error("Error testing Slack connection:", errorData);
            setTestStatus("error");
        }

        setTimeout(() => setTestStatus(null), 3000);
    } catch (error) {
        console.error("Error testing Slack connection:", error);
        setTestStatus("error");
        setTimeout(() => setTestStatus(null), 3000);
    }
};


  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    showNotification("success", "Webhook URL copied to clipboard!");
  };

  const showNotification = (type, message) => {
    setNotification({ show: true, type, message });
    setTimeout(() => setNotification({ show: false, type: "", message: "" }), 3000);
  };

  const toggleSection = (section) => {
    setExpandedSection(section);
  };

  return (
    <div className="bg-gray-50 min-h-screen p-6">
      {/* Notification Toast */}
      {notification.show && (
        <div 
          className={`fixed top-4 right-4 p-4 rounded-lg shadow-lg flex items-center gap-2 z-50 transition-all duration-300 
            ${notification.type === "success" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}
        >
          {notification.type === "success" ? <CheckCircle size={20} /> : <XCircle size={20} />}
          <span>{notification.message}</span>
        </div>
      )}

      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-8">Notification Settings</h1>
        
        {/* Tabs */}
        <div className="flex mb-6 border-b border-gray-200">
          <button 
            onClick={() => toggleSection("slack")} 
            className={`py-3 px-6 flex items-center gap-2 transition-all ${expandedSection === "slack" 
              ? "border-b-2 border-blue-500 text-blue-600 font-medium" 
              : "text-gray-600 hover:text-blue-500"}`}
          >
            <Bell size={20} />
            <span>Slack Integration</span>
          </button>
          <button 
            onClick={() => toggleSection("github")} 
            className={`py-3 px-6 flex items-center gap-2 transition-all ${expandedSection === "github" 
              ? "border-b-2 border-blue-500 text-blue-600 font-medium" 
              : "text-gray-600 hover:text-blue-500"}`}
          >
            <Github size={20} />
            <span>GitHub Webhook</span>
          </button>
          <button 
            onClick={() => toggleSection("advanced")} 
            className={`py-3 px-6 flex items-center gap-2 transition-all ${expandedSection === "advanced" 
              ? "border-b-2 border-blue-500 text-blue-600 font-medium" 
              : "text-gray-600 hover:text-blue-500"}`}
          >
            <Settings size={20} />
            <span>Advanced Settings</span>
          </button>
        </div>
        
        {/* Content Sections */}
        {expandedSection === "slack" && (
          <div className="bg-white p-6 rounded-lg shadow-md mb-8 transition-all">
            <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <Bell size={20} className="text-blue-600" />
              Slack Notifications
            </h2>
            <p className="text-gray-600 mb-6">
              Configure your Slack integration to receive notifications about repository events.
            </p>
            
            <div className="mb-4">
              <label htmlFor="channelId" className="block text-sm font-medium text-gray-700 mb-2">
                Slack Channel ID
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  id="channelId"
                  value={channelId}
                  onChange={(e) => setChannelId(e.target.value)}
                  placeholder="C024BE91L"
                  className="flex-1 p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                <button
                  onClick={testSlackConnection}
                  disabled={isLoading || !channelId.trim() || testStatus === "testing"}
                  className="px-4 py-2 bg-gray-100 text-gray-800 rounded-lg hover:bg-gray-200 flex items-center gap-2 disabled:opacity-50"
                >
                  {testStatus === "testing" ? (
                    <Loader size={20} className="animate-spin" />
                  ) : testStatus === "success" ? (
                    <CheckCircle size={20} className="text-green-600" />
                  ) : testStatus === "error" ? (
                    <XCircle size={20} className="text-red-600" />
                  ) : (
                    "Test"
                  )}
                </button>
              </div>
              <p className="mt-2 text-sm text-gray-500">
                Enter the channel ID where notifications should be sent.
              </p>
            </div>
            
            <div className="flex justify-end mt-6">
              <button
                onClick={updateSlackChannel}
                disabled={isLoading}
                className="px-5 py-2 bg-blue-600 text-white rounded-lg shadow hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50 flex items-center gap-2 disabled:bg-blue-300"
              >
                {isLoading ? <Loader size={20} className="animate-spin" /> : null}
                Save Configuration
              </button>
            </div>
          </div>
        )}
        
        {expandedSection === "github" && (
          <div className="bg-white p-6 rounded-lg shadow-md mb-8 transition-all">
            <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <Github size={20} className="text-blue-600" />
              GitHub Webhook Setup
            </h2>
            <p className="text-gray-600 mb-6">
              Configure your GitHub repository to send webhook events to this application.
            </p>
            
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 mb-6">
              <div className="flex justify-between items-center mb-2">
                <label className="block text-sm font-medium text-gray-700">
                  Webhook URL
                </label>
                <button
                  onClick={() => copyToClipboard(webhookUrl)}
                  className="text-blue-600 hover:text-blue-800 flex items-center gap-1"
                >
                  <Clipboard size={16} />
                  <span className="text-sm">Copy</span>
                </button>
              </div>
              <code className="block p-3 bg-gray-800 text-green-400 rounded-md overflow-x-auto">
                {webhookUrl}
              </code>
            </div>
            
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-800">Setup Instructions</h3>
              <ol className="list-decimal ml-6 space-y-3 text-gray-700">
                <li>Go to your GitHub repository</li>
                <li>Navigate to <span className="font-medium">Settings &gt; Webhooks</span></li>
                <li>Click <span className="font-medium">Add webhook</span></li>
                <li>Paste the webhook URL above into the <span className="font-medium">Payload URL</span> field</li>
                <li>Set content type to <span className="font-medium">application/json</span></li>
                <li>Select the events you want to receive notifications for</li>
                <li>Click <span className="font-medium">Add webhook</span> to save</li>
              </ol>
            </div>
          </div>
        )}
        
        {expandedSection === "advanced" && (
          <div className="bg-white p-6 rounded-lg shadow-md mb-8 transition-all">
            <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <Settings size={20} className="text-blue-600" />
              Advanced Settings
            </h2>
            <p className="text-gray-600 mb-6">
              Customize the webhook and integration settings for your project.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SlackNotifications;
