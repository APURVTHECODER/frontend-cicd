import React from "react";
import { Activity } from "lucide-react";

const Navbar = () => {
  return (
    <nav className="bg-indigo-700 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Activity className="h-8 w-8 text-white" />
            <span className="ml-2 text-xl font-bold text-white">CI/CD Dashboard</span>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
