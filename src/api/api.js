const API_URL = import.meta.env.VITE_API_URL;

export const fetchGitHubDeployments = async () => {
  try {
    console.log(`📡 Fetching from: ${API_URL}/github-deployments`); 
    const response = await fetch(`${API_URL}/github-deployments`);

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

export const triggerDeployment = async (repoName, branch) => {
  try {
    const response = await fetch(`${API_URL}/deploy`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ repoName, branch }),
    });

    if (!response.ok) throw new Error("Failed to trigger deployment");

    console.log(`✅ Deployment triggered for ${repoName}:${branch}`);
    return true;
  } catch (error) {
    console.error("❌ Error triggering deployment:", error);
    return false;
  }
};


export const fetchDeployments = async () => {
  try {
    console.log(`Fetching from: ${API_URL}/deployments`); // ✅ Debug API URL
    const response = await fetch(`${API_URL}/deployments`);
    
    console.log("Raw Response:", response); // ✅ Debug full response

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Error Response:", errorText);
      throw new Error(`Failed to fetch deployments: ${response.statusText}`);
    }

    const data = await response.json();
    console.log("Fetched Data:", data); // ✅ Debug JSON data
    return data;
  } catch (error) {
    console.error("Error fetching deployments:", error);
    return [];
  }
};
export const fetchRepoDetails = async () => {
  try {
    console.log("🚀 Calling API: /repo-details"); // Debug log
    const response = await fetch("http://localhost:5000/repo-details");

    if (!response.ok) throw new Error("Failed to fetch repository details");

    const data = await response.json();
    console.log("✅ Repo Details Fetched:", data); // Debug log
    return data;
  } catch (error) {
    console.error("❌ Error fetching repository details:", error);
    return [];
  }
};





