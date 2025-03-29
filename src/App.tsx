import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import GithubLoginPage from "./pages/GithubLoginPage";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<GithubLoginPage />} />
        <Route path="/dashboard" element={<Dashboard />} />
      </Routes>
    </Router>
  );
}

export default App;
