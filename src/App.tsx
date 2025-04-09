// import React from "react";
// import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
// import Dashboard from "./pages/Dashboard";
// import GithubLoginPage from "./pages/GithubLoginPage";

// function App() {
//   return (
//     <Router>
//       <Routes>
//         <Route path="/" element={<GithubLoginPage />} />
//         <Route path="/dashboard" element={<Dashboard />} />
//       </Routes>
//     </Router>
//   );
// }

// export default App;

import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Dashboard from "./Dashboard";
import UnifiedSignIn from "./pages/UnifiedSignIn"; // Import the Unified Sign-In Page
import GithubLoginPage from "./pages/GithubLoginPage"; // Import your GitHub login page
import SlackNotifications from "./SlackNotifications"
import WebhookEventsDashboard from "./components/WebhookEventsDashboard"
import JiraDashboard from "./components/JiraDashboard"
import TaskPrioritizationDashboard from "./components/TaskPrioritizationDashboard"

function App() {
  return (
    <Router>
      <Routes>
        {/* Route to Unified Sign-In Page */}
        <Route path="/" element={<UnifiedSignIn />} />
        
        {/* Route to GitHub login page */}
        <Route path="/github-login" element={<GithubLoginPage />} />
        
        {/* Route to the main dashboard */}
        <Route path="/dashboard" element={<Dashboard />} />
      </Routes>
    </Router>
  );
}

export default App;

