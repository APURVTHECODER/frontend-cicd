import React from "react";

const StatusBadge = ({ status }) => {
  const statusMap = {
    success: { bg: "bg-green-100", text: "text-green-800", label: "Success" },
    running: { bg: "bg-blue-100", text: "text-blue-800", label: "Running" },
    failed: { bg: "bg-red-100", text: "text-red-800", label: "Failed" },
    pending: { bg: "bg-yellow-100", text: "text-yellow-800", label: "Pending" },
  };

  const statusConfig = statusMap[status] || statusMap.running;

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusConfig.bg} ${statusConfig.text}`}>
      {statusConfig.label}
    </span>
  );
};

export default StatusBadge;
