// import React, { useState } from 'react';
// import axios from 'axios';

// function ChatBot() {
//   const [userInput, setUserInput] = useState('');
//   const [messages, setMessages] = useState([]);

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     const newMessages = [...messages, { sender: 'User', text: userInput }];
//     setMessages(newMessages);

//     try {
//       const response = await axios.post(
//         'http://localhost:5001/ai-create-repo',
//         { userInput },
//         { withCredentials: true } // Enable cookies if needed
//       );
      
//       const reply = response.data.message || '✅ Repository created successfully!';
//       setMessages([...newMessages, { sender: 'AI', text: reply }]);
//     } catch (error) {
//       console.error('❌ Error from AI API:', error.message);
//       setMessages([...newMessages, { sender: 'AI', text: '❌ Error creating repository. Please try again.' }]);
//     }

//     setUserInput('');
//   };

//   return (
//     <div className="p-4 bg-gray-100 rounded-md shadow-md">
//       <h2 className="text-xl font-semibold mb-4">AI GitHub Repo Creator</h2>
//       <div className="mb-4 p-2 bg-white rounded-md h-64 overflow-y-scroll">
//         {messages.map((msg, index) => (
//           <div key={index} className={msg.sender === 'User' ? 'text-blue-600' : 'text-green-600'}>
//             <strong>{msg.sender}:</strong> {msg.text}
//           </div>
//         ))}
//       </div>
//       <form onSubmit={handleSubmit} className="flex">
//         <input
//           type="text"
//           value={userInput}
//           onChange={(e) => setUserInput(e.target.value)}
//           className="flex-grow p-2 border rounded-md mr-2"
//           placeholder="Enter your request..."
//           required
//         />
//         <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700">
//           Send
//         </button>
//       </form>
//     </div>
//   );
// }

// export default ChatBot;



import React, { useState } from 'react';
import axios from 'axios';

function ChatBot() {
  const [userInput, setUserInput] = useState('');
  const [messages, setMessages] = useState([]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Add the user message to the chat history
    const newMessages = [...messages, { sender: 'User', text: userInput }];
    setMessages(newMessages);

    try {
      // Make the request to the backend for AI repo creation logic
      const response = await axios.post(
        'http://localhost:5000/ai-create-repo', // Update the backend URL here
        { userInput },
        { withCredentials: true } // Enable cookies for session management
      );

      // Handle AI response
      const reply = response.data.message || '✅ Repository created successfully!';
      setMessages([...newMessages, { sender: 'AI', text: reply }]);
    } catch (error) {
      console.error('❌ Error from AI API:', error.message);
      setMessages([
        ...newMessages,
        { sender: 'AI', text: '❌ Error creating repository. Please try again.' },
      ]);
    }

    // Clear input field
    setUserInput('');
  };

  return (
    <div className="p-4 bg-gray-100 rounded-md shadow-md">
      <h2 className="text-xl font-semibold mb-4">AI GitHub Repo Creator</h2>
      <div className="mb-4 p-2 bg-white rounded-md h-64 overflow-y-scroll">
        {messages.map((msg, index) => (
          <div
            key={index}
            className={msg.sender === 'User' ? 'text-blue-600' : 'text-green-600'}
          >
            <strong>{msg.sender}:</strong> {msg.text}
          </div>
        ))}
      </div>
      <form onSubmit={handleSubmit} className="flex">
        <input
          type="text"
          value={userInput}
          onChange={(e) => setUserInput(e.target.value)}
          className="flex-grow p-2 border rounded-md mr-2"
          placeholder="Enter your request..."
          required
        />
        <button
          type="submit"
          className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
        >
          Send
        </button>
      </form>
    </div>
  );
}

export default ChatBot;
