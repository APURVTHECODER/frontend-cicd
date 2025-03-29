import React, { useState } from "react";
import StatusBadge from "./StatusBadge";

const Pipelines = ({ pipelines, loading, onBranchChange }) => {
  const [selectedBranch, setSelectedBranch] = useState("all");

  const handleBranchChange = (e) => {
    const branch = e.target.value;
    setSelectedBranch(branch);
    onBranchChange(branch); // Notify parent (Dashboard) to fetch filtered data
  };

  return (
    <div className="bg-white shadow rounded-lg overflow-hidden">
      <div className="px-6 py-5 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
        <h3 className="text-lg font-medium text-gray-900">Active Pipelines</h3>

      </div>

      {/* Loading Indicator */}
      {loading ? (
        <div className="flex justify-center items-center py-6">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-indigo-600"></div>
          <p className="ml-3 text-gray-600">Loading Pipelines...</p>
        </div>
      ) : pipelines.length === 0 ? (
        <p className="text-center py-4 text-gray-500">No pipelines found.</p>
      ) : (
        <ul className="divide-y divide-gray-200">
          {pipelines.map((pipeline) => (
            <li key={pipeline.id} className="px-4 py-4 sm:px-6 hover:bg-gray-50 cursor-pointer">
              <div className="flex items-center justify-between">
                <span className="ml-2 text-sm font-medium text-gray-900">{pipeline.name}</span>
                <StatusBadge status={pipeline.status || "running"} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default Pipelines;
