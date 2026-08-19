// src/components/ChatHistory.jsx
import { MessageSquare } from "lucide-react";

function ChatHistory({ history = [] }) {
  return (
    <div className="text-white text-sm space-y-2">
      {history.length === 0 ? (
        <div className="text-gray-500 text-sm mt-20 text-center">
          No chat history yet
        </div>
      ) : (
        history.map((item, index) => (
          <div
            key={index}
            className={`flex items-start gap-2 p-2 rounded-lg hover:bg-gray-700 transition ${
              item.role === "user" ? "text-blue-400" : "text-green-400"
            }`}
          >
            <MessageSquare className="w-4 h-4 mt-1" />
            <p className="text-xs break-words max-w-[180px]">
              {item.content.slice(0, 60)}...
            </p>
          </div>
        ))
      )}
    </div>
  );
}

export default ChatHistory;
