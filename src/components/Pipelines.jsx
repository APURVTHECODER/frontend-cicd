import React from "react";
import StatusBadge from "./StatusBadge";

const Pipelines = ({ pipelines, loading }) => {
  return (
    <div className="bg-white shadow rounded-lg overflow-hidden">
      <div className="px-6 py-5 border-b border-gray-200 bg-gray-50 flex justify-between">
        <h3 className="text-lg font-medium text-gray-900">Active Pipelines</h3>
      </div>

      {/* Show Loader when filtering */}
      {loading ? (
        <div className="p-6 text-center">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-indigo-500 mx-auto"></div>
          <p className="mt-3 text-gray-500">Loading pipelines...</p>
        </div>
      ) : (
        <ul className="divide-y divide-gray-200">
          {pipelines.length > 0 ? (
            pipelines.map((pipeline) => (
              <li key={pipeline.id} className="px-4 py-4 sm:px-6 hover:bg-gray-50 cursor-pointer">
                <div className="flex items-center justify-between">
                  <span className="ml-2 text-sm font-medium text-gray-900">{pipeline.name}</span>
                  <StatusBadge status={pipeline.status || "running"} />
                </div>
              </li>
            ))
          ) : (
            <p className="p-6 text-center text-gray-500">No pipelines found.</p>
          )}
        </ul>
      )}
    </div>
  );
};

export default Pipelines;
