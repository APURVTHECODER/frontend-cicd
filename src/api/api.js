const API_URL = import.meta.env.VITE_API_URL; // Make sure this is set correctly

// 🔥 Fetch GitHub Deployments
export const fetchGitHubDeployments = async () => {
  try {
    console.log(`📡 Fetching from: ${API_URL}/github-deployments`);
    const response = await fetch(`${API_URL}/github-deployments`, {
      credentials: "include", // ✅ Include session cookies
    });

    console.log("🛠 Raw Response:", response);

    if (!response.ok) {
      const errorText = await response.text();
      console.error("❌ Error Response:", errorText);
      throw new Error(`Failed to fetch deployments: ${response.statusText}`);
    }

    const data = await response.json();
    console.log("✅ Fetched Deployments:", data);
    return data;
  } catch (error) {
    console.error("❌ Error fetching deployments:", error);
    return [];
  }
};
// ✅ Delete Repository with 'credentials: include'
export const deleteRepo = async (repoName, patToken) => {
  try {
    const response = await fetch(`${API_URL}/delete-repo/${repoName}`, {
      method: 'DELETE',
      credentials: 'include', // ✅ Include session cookies
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ patToken }), // ✅ Pass PAT in body
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to delete repository: ${errorText}`);
    }

    const data = await response.json();
    console.log(`✅ Repository '${repoName}' deleted successfully.`);
    return data;
  } catch (error) {
    console.error("❌ Error deleting repository:", error);
    throw error;
  }
};

// Add this function to your existing api.js file

// Existing functions (fetchRepoDetails, fetchGitHubDeployments, fetchPipelines, deleteRepo) remain unchanged

// New function to fetch Slack channels
export const fetchSlackChannels = async () => {
  try {
    const response = await fetch(`${import.meta.env.VITE_API_URL}/api/slack/channels`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',  // ✅ Ensure session cookie is sent
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Failed to fetch Slack channels');
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching Slack channels:', error);
    throw error;
  }
};
// In api.js
export const createRepo = async (repoName, repoDescription, privateRepo = false) => {
  try {
    console.log(`📝 Creating repository: ${API_URL}/create-repo`);
    const response = await fetch(`${API_URL}/create-repo`, {
      method: "POST",
      credentials: "include", // Include session cookies
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ repoName, repoDescription, privateRepo }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("❌ Error Response:", errorText);
      throw new Error(`Failed to create repository: ${response.statusText}`);
    }

    const data = await response.json();
    console.log(`✅ Repository '${repoName}' created successfully:`, data);
    return data;
  } catch (error) {
    console.error("❌ Error creating repository:", error);
    throw error;
  }
};


export const fetchPipelines = async (branch) => {
  try {
    console.log(`📡 Fetching pipelines for branch: ${branch}`);
    const response = await fetch(`${API_URL}/deployments?branch=${branch}`, {
      method: "GET",
      credentials: "include", // ✅ Send cookies/session data
    });

    if (!response.ok) throw new Error(`Failed to fetch pipelines: ${response.statusText}`);

    const data = await response.json();
    console.log("✅ Pipelines Fetched:", data);
    return data;
  } catch (error) {
    console.error("❌ Error fetching pipelines:", error);
    return [];
  }
};

// 🔥 Trigger Deployment (Manual)
export const triggerDeployment = async (repoName, branch) => {
  try {
    const response = await fetch(`${API_URL}/deploy`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ repoName, branch }),
      credentials: "include", // ✅ Include session cookies
    });

    if (!response.ok) throw new Error("Failed to trigger deployment");

    console.log(`✅ Deployment triggered for ${repoName}:${branch}`);
    return true;
  } catch (error) {
    console.error("❌ Error triggering deployment:", error);
    return false;
  }
};

// 🔥 Fetch All Deployments (Workflow Runs)
export const fetchAllDeployments = async (branch = "all") => {
  try {
    console.log(`📡 Fetching from: ${API_URL}/deployments?branch=${branch}`); 
    const response = await fetch(`${API_URL}/deployments?branch=${branch}`, {
      credentials: "include", // ✅ Include session cookies
    });

    console.log("🛠 Raw Response:", response);

    if (!response.ok) {
      const errorText = await response.text();
      console.error("❌ Error Response:", errorText);
      throw new Error(`Failed to fetch deployments: ${response.statusText}`);
    }

    const data = await response.json();
    console.log("✅ Fetched Deployments:", data);
    return data;
  } catch (error) {
    console.error("❌ Error fetching all deployments:", error);
    return [];
  }
};

// 🔥 Fetch GitHub Repo Details
export const fetchRepoDetails = async () => {
  try {
    const response = await fetch(`${API_URL}/repo-details`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query: "..." }),
      credentials: "include"
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || `Request failed with status ${response.status}`);
    }

    if (!data.data?.repos) {
      throw new Error("Invalid data structure received from server");
    }

    return data.data.repos;

  } catch (error) {
    console.error("Fetch error details:", {
      message: error.message,
      name: error.name,
      stack: error.stack
    });
    
    // You can add user-friendly messages here
    const userMessage = error.message.includes("rate limit")
      ? "GitHub API rate limit exceeded. Please try again later."
      : error.message.includes("Authentication")
      ? "Please re-authenticate with GitHub"
      : "Failed to load repository data";
    
    throw new Error(userMessage);
  }
};


// 🔥 Fetch Debug Session (Useful for Debugging Auth)
export const fetchDebugSession = async () => {
  try {
    console.log("🐛 Fetching debug session...");
    const response = await fetch(`${API_URL}/debug-session`, {
      credentials: "include", // ✅ Include session cookies
    });

    if (!response.ok) throw new Error("Failed to fetch session data");

    const data = await response.json();
    console.log("🐞 Session Data:", data);
    return data;
  } catch (error) {
    console.error("❌ Error fetching session data:", error);
    return null;
  }
};

// 🔥 Logout Function (If Implemented)
export const logout = async () => {
  try {
    const response = await fetch(`${API_URL}/logout`, {
      method: "POST",
      credentials: "include", // ✅ Include session cookies
    });

    if (response.ok) {
      console.log("👋 Logged out successfully.");
      return true;
    } else {
      console.warn("⚠️ Logout failed.");
      return false;
    }
  } catch (error) {
    console.error("❌ Error during logout:", error);
    return false;
  }
};
