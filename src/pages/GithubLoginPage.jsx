import React, { useState, useEffect } from 'react';
import { GithubIcon, CheckCircle } from 'lucide-react';

const GithubLoginPage = () => {
  // State to track authentication steps
  const [authSteps, setAuthSteps] = useState({
    github: false,
    slack: false
  });

  // Check if there are auth tokens in URL params when returning from OAuth
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const githubAuth = params.get('github_auth');
    const slackAuth = params.get('slack_auth');
    
    // Set GitHub authentication to true when successful
    if (githubAuth === 'success') {
      setAuthSteps(prev => ({ ...prev, github: true }));
    }
    
    // Set Slack authentication to true when successful
    if (slackAuth === 'success') {
      setAuthSteps(prev => ({ ...prev, slack: true }));
    }
    
    // If both authentications are complete, redirect to dashboard
    if (authSteps.github && authSteps.slack) {
      window.location.href = "/dashboard";
    }
  }, [authSteps]);

  // Handle GitHub authentication (Step 1)
  const handleGithubLogin = () => {
    window.location.href = "http://localhost:5000/auth/github";
  };

  // Handle Slack authentication (Step 2)
  const handleSlackLogin = () => {
    window.location.href = "http://localhost:5000/auth/slack";
  };
  
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <h2 className="text-center text-3xl font-extrabold text-gray-900">
          Two-Step Authentication
        </h2>
        <p className="mt-2 text-center text-sm text-gray-600">
          Complete both authentication steps to continue
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10 space-y-6">
          {/* Authentication Steps */}
          <div className="space-y-6">
            <h3 className="text-lg font-medium text-gray-900">Required Steps</h3>
            
            {/* Step 1: GitHub Authentication */}
            <div className="space-y-4">
              <div className={`flex items-center p-4 border rounded-lg 
                ${authSteps.github ? 'border-green-500 bg-green-50' : 'border-gray-200'}`}
              >
                <div className="mr-3">
                  <GithubIcon className={`h-6 w-6 ${authSteps.github ? 'text-green-500' : 'text-gray-800'}`} />
                </div>
                <div className="flex-1">
                  <div className="font-medium">Step 1: GitHub</div>
                  <div className="text-sm text-gray-500">Connect your GitHub account</div>
                </div>
                {authSteps.github ? (
                  <CheckCircle className="h-5 w-5 text-green-500 ml-2" />
                ) : (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                    Current Step
                  </span>
                )}
              </div>

              {!authSteps.github && (
                <button
                  onClick={handleGithubLogin}
                  className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-gray-800 hover:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
                >
                  <GithubIcon className="h-5 w-5 mr-2" />
                  Authenticate with GitHub
                </button>
              )}
            </div>
            
            {/* Step 2: Slack Authentication */}
            <div className="space-y-4">
              <div className={`flex items-center p-4 border rounded-lg 
                ${!authSteps.github ? 'border-gray-200 opacity-50' : authSteps.slack ? 'border-green-500 bg-green-50' : 'border-purple-500 bg-purple-50'}`}
              >
                <div className="mr-3">
                  <svg className={`h-6 w-6 
                    ${!authSteps.github ? 'text-gray-400' : authSteps.slack ? 'text-green-500' : 'text-purple-600'}`} 
                    viewBox="0 0 24 24" fill="currentColor">
                    {/* Slack Icon Path */}
                    <path d="M5.042 15.165a2.528 2.528 0 0 1-2.52 2.523A2.528 2.528 0 0 1 0 15.165a2.527 2.527 0 0 1 2.522-2.52h2.52v2.52zM6.313 15.165a2.527 2.527 0 0 1 2.521-2.52 2.527 2.527 0 0 1 2.521 2.52v6.313A2.528 2.528 0 0 1 8.834 24a2.528 2.528 0 0 1-2.521-2.522v-6.313zM8.834 5.042a2.528 2.528 0 0 1-2.521-2.52A2.528 2.528 0 0 1 8.834 0a2.528 2.528 0 0 1 2.521 2.522v2.52H8.834zM8.834 6.313a2.528 2.528 0 0 1 2.521 2.521 2.528 2.528 0 0 1-2.521 2.521H2.522A2.528 2.528 0 0 1 0 8.834a2.528 2.528 0 0 1 2.522-2..."/>
                  </svg>
                </div>
                <div className="flex-1">
                  <div className="font-medium">Step 2: Slack</div>
                  <div className="text-sm text-gray-500">Connect your Slack account</div>
                </div>
                {authSteps.slack ? (
                  <CheckCircle className="h-5 w-5 text-green-500 ml-2" />
                ) : (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                    Current Step
                  </span>
                )}
              </div>

              {authSteps.github && !authSteps.slack && (
                <button
                  onClick={handleSlackLogin}
                  className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500"
                >
                  Connect Slack
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GithubLoginPage;





// import React, { useState, useEffect } from 'react';
// import { CheckCircle } from 'lucide-react';

// const SlackLoginPage = () => {
//   // State to track Slack authentication step
//   const [authSteps, setAuthSteps] = useState({
//     slack: false
//   });

//   // Check if there are auth tokens in URL params when returning from OAuth
//   useEffect(() => {
//     const params = new URLSearchParams(window.location.search);
//     const slackAuth = params.get('slack_auth');
    
//     // Set Slack authentication to true when successful
//     if (slackAuth === 'success') {
//       setAuthSteps(prev => ({ ...prev, slack: true }));
//     }

//     // If Slack authentication is complete, redirect to dashboard
//     if (authSteps.slack) {
//       window.location.href = "/dashboard";
//     }
//   }, [authSteps]);

//   // Handle Slack authentication
//   const handleSlackLogin = () => {
//     window.location.href = "http://localhost:5000/auth/slack";
//   };

//   return (
//     <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
//       <div className="sm:mx-auto sm:w-full sm:max-w-md">
//         <h2 className="text-center text-3xl font-extrabold text-gray-900">
//           Slack Authentication
//         </h2>
//         <p className="mt-2 text-center text-sm text-gray-600">
//           Complete the authentication to continue
//         </p>
//       </div>

//       <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
//         <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10 space-y-6">
//           {/* Authentication Step */}
//           <div className="space-y-6">
//             <h3 className="text-lg font-medium text-gray-900">Authentication Step</h3>
            
//             {/* Step: Slack Authentication */}
//             <div className="space-y-4">
//               <div className={`flex items-center p-4 border rounded-lg 
//                 ${authSteps.slack ? 'border-green-500 bg-green-50' : 'border-purple-500 bg-purple-50'}`}
//               >
//                 <div className="mr-3">
//                   <svg className={`h-6 w-6 ${authSteps.slack ? 'text-green-500' : 'text-purple-600'}`} viewBox="0 0 24 24" fill="currentColor">
//                     {/* Slack Icon Path */}
//                     <path d="M5.042 15.165a2.528 2.528 0 0 1-2.52 2.523A2.528 2.528 0 0 1 0 15.165a2.527 2.527 0 0 1 2.522-2.52h2.52v2.52zM6.313 15.165a2.527 2.527 0 0 1 2.521-2.52 2.527 2.527 0 0 1 2.521 2.52v6.313A2.528 2.528 0 0 1 8.834 24a2.528 2.528 0 0 1-2.521-2.522v-6.313zM8.834 5.042a2.528 2.528 0 0 1-2.521-2.52A2.528 2.528 0 0 1 8.834 0a2.528 2.528 0 0 1 2.521 2.522v2.52H8.834zM8.834 6.313a2.528 2.528 0 0 1 2.521 2.521 2.528 2.528 0 0 1-2.521 2.521H2.522A2.528 2.528 0 0 1 0 8.834a2.528 2.528 0 0 1 2.522-2..."/>
//                   </svg>
//                 </div>
//                 <div className="flex-1">
//                   <div className="font-medium">Step 1: Slack</div>
//                   <div className="text-sm text-gray-500">Connect your Slack account</div>
//                 </div>
//                 {authSteps.slack ? (
//                   <CheckCircle className="h-5 w-5 text-green-500 ml-2" />
//                 ) : (
//                   <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
//                     Current Step
//                   </span>
//                 )}
//               </div>

//               {!authSteps.slack && (
//                 <button
//                   onClick={handleSlackLogin}
//                   className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500"
//                 >
//                   Connect Slack
//                 </button>
//               )}
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default SlackLoginPage;
