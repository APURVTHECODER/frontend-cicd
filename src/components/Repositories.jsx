import React from "react";
import { Trash2, Github } from "lucide-react";

const Repositories = ({ repos, handleDeleteRepo }) => {
  return (
    <div className="bg-white shadow rounded-lg overflow-hidden">
      <div className="px-6 py-5 border-b border-gray-200 bg-gray-50">
        <h3 className="text-lg font-medium text-gray-900">GitHub Repositories</h3>
      </div>
      <ul className="divide-y divide-gray-200">
        {repos.map((repo) => (
          <li key={repo.id} className="px-4 py-4 sm:px-6 flex justify-between items-center">
            <a href={repo.html_url} target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:underline">
              <Github className="h-5 w-5 inline-block mr-2" />
              {repo.name}
            </a>
            <button onClick={() => handleDeleteRepo(repo.name)} className="text-red-600 hover:text-red-900">
              <Trash2 className="h-5 w-5" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Repositories;
