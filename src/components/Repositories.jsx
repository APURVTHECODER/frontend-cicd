import React, { useState } from "react";
import { Trash2, Star, Eye, GitBranch, Search, Key } from "lucide-react";

const Repositories = ({ repos, fetchRepoDetailsData, handleDeleteRepo }) => {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [repoToDelete, setRepoToDelete] = useState(null);
  const [searchQuery, setSearchQuery] = useState(""); // 🔍 Search Query
  const [patToken, setPatToken] = useState(""); // New state for PAT token

  const confirmDelete = (repoName) => {
    setRepoToDelete(repoName);
    setPatToken(""); // Reset token input when opening dialog
    setDialogOpen(true);
  };

  const handleConfirmDelete = () => {
    if (repoToDelete && patToken) {
      handleDeleteRepo(repoToDelete, patToken); // Pass token to delete function
      setDialogOpen(false);
    }
  };

  // 🔥 Filter repositories based on search query
  const filteredRepos = repos.filter((repo) =>
    repo.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="bg-white shadow-lg rounded-lg overflow-hidden border border-gray-100">
      <div className="px-6 py-5 border-b border-gray-200 bg-gradient-to-r from-indigo-50 to-blue-50 flex justify-between items-center">
        <h3 className="text-lg font-semibold text-gray-900 flex items-center">
          <GitBranch className="h-5 w-5 text-indigo-600 mr-2" />
          GitHub Repositories
        </h3>

        {/* 🔍 Search Bar */}
        <div className="relative">
          <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search repositories..."
            className="pl-10 pr-4 py-2 border rounded-md text-sm focus:ring-indigo-300 focus:border-indigo-500"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {filteredRepos.length === 0 ? (
        <div className="p-16 text-center text-gray-500">
          <div className="bg-gray-50 rounded-full p-6 w-24 h-24 mx-auto flex items-center justify-center">
            <GitBranch className="h-12 w-12 text-gray-400" />
          </div>
          <p className="mt-4 text-lg font-medium">No repositories found</p>
          <p className="text-sm text-gray-400 mt-2">Try searching for another repo</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Repository
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Visibility
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  <div className="flex items-center justify-center">
                    <Star className="h-4 w-4 text-yellow-500 mr-1" />
                    <span>Stars</span>
                  </div>
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  <div className="flex items-center justify-center">
                    <Eye className="h-4 w-4 text-blue-500 mr-1" />
                    <span>Watchers</span>
                  </div>
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  <div className="flex items-center justify-center">
                    <GitBranch className="h-4 w-4 text-green-500 mr-1" />
                    <span>Forks</span>
                  </div>
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredRepos.map((repo) => (
                <tr key={repo.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <a
                      href={repo.html_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-indigo-600 hover:text-indigo-900 font-medium flex items-center"
                    >
                      <GitBranch className="h-4 w-4 mr-2 text-gray-400" />
                      {repo.name}
                    </a>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      repo.visibility === "public"
                        ? "bg-green-100 text-green-800"
                        : "bg-gray-100 text-gray-800"
                    }`}>
                      {repo.visibility}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-center">
                    <span className="font-medium">{repo.stars || 0}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-center">
                    <span className="font-medium">{repo.watchers || 0}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-center">
                    <span className="font-medium">{repo.forks || 0}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button
                      onClick={() => confirmDelete(repo.name)}
                      className="text-red-600 hover:text-red-900 bg-red-50 hover:bg-red-100 rounded-md px-3 py-1.5 transition-colors flex items-center ml-auto"
                      aria-label={`Delete ${repo.name}`}
                    >
                      <Trash2 className="h-4 w-4 mr-1" />
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Custom PAT Token Dialog */}
      {dialogOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md mx-4">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900 flex items-center">
                <Key className="h-5 w-5 text-indigo-600 mr-2" />
                PAT Token Required
              </h3>
            </div>
            
            <div className="px-6 py-4">
              <p className="text-sm text-gray-600 mb-4">
                Please enter your Personal Access Token to delete repository "{repoToDelete}".
              </p>
              
              <div className="mt-4">
                <label htmlFor="pat-token" className="block text-sm font-medium text-gray-700 mb-1">
                  PAT Token
                </label>
                <input
                  type="password"
                  id="pat-token"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  placeholder="Enter your GitHub PAT token"
                  value={patToken}
                  onChange={(e) => setPatToken(e.target.value)}
                />
              </div>
            </div>
            
            <div className="px-6 py-4 bg-gray-50 flex justify-end space-x-3 rounded-b-lg">
              <button
                type="button"
                className="inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:text-sm"
                onClick={() => setDialogOpen(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-red-600 text-base font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 sm:text-sm"
                onClick={handleConfirmDelete}
                disabled={!patToken}
              >
                Delete Repository
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Repositories;