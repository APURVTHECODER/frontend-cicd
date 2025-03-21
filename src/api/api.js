const API_URL = import.meta.env.VITE_API_URL;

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
