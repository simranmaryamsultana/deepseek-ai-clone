import axios from "axios";
import { ArrowUp, Bot, Globe, Paperclip } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark as codeTheme } from "react-syntax-highlighter/dist/esm/styles/prism";
import remarkGfm from "remark-gfm";
import logo from "../../public/logo.png";

function Prompt() {
  const [inputValue, setInputValue] = useState("");
  const [typeMessage, setTypeMessage] = useState("");
  const promptEndRef = useRef();

  const [prompt, setPrompt] = useState([]);
  const [loading, setLoading] = useState(false);


useEffect(() => {
    const user=JSON.parse(localStorage.getItem("user"));
  const storedPrompt = localStorage.getItem(`promptHistory_${user._id}`);
  if (storedPrompt) {
    setPrompt(JSON.parse(storedPrompt));
  }
}, []); // <-- run only once on mount

useEffect(() => {
    const user=JSON.parse(localStorage.getItem("user"));
    localStorage.setItem(`promptHistory_${user._id}`, JSON.stringify(prompt));
}, [prompt]);

  useEffect(()=>{
    promptEndRef.current?.scrollIntoView({behavior:"smooth"});
  },[prompt,loading])

  const handleSend = async () => {
    const trimmed = inputValue.trim();
    if (!trimmed) return;

    setTypeMessage(trimmed);
    setInputValue("");
    setLoading(true);

    try {
      const token = localStorage.getItem("token");

      const { data } = await axios.post(
        "http://localhost:4002/api/v1/deepseekai/prompt",
        { content: trimmed },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          withCredentials: true,
        }
      );

      setPrompt((prev) => [
        ...prev,
        { role: "user", content: trimmed },
        { role: "assistant", content: data.reply },
      ]);
    } catch (error) {
      console.error("AI Error:", error);
      setPrompt((prev) => [
        ...prev,
        { role: "user", content: trimmed },
        { role: "assistant", content: "Something went wrong in the AI response." },
      ]);
    } finally {
      setLoading(false);
      setTypeMessage("");
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      handleSend();
    }
  };

  return (
    <div className="flex flex-col items-center justify-between flex-1 w-full px-4 pb-4">
      {/* Greeting */}
      <div className="mt-16 text-center">
        <div className="flex items-center justify-center gap-2">
          <img src={logo} alt="DeepSeek Logo" className="h-8" />
          <h1 className="text-3xl font-semibold text-white mb-2">Hi, I'm DeepSeek</h1>
        </div>
        <p className="text-gray-400 text-base mt-2">💬 How can I help you today?</p>
      </div>

      {/* Prompt Chat Area */}
      <div className="w-full max-w-4xl flex-1 overflow-y-auto mt-6 mb-4 space-y-4 max-h-[60vh] px-1">
        {prompt.map((msg, index) => (
          <div
            key={index}
            className={`w-full flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
          >
            {msg.role === "assistant" ? (
              <div className="w-full bg-[#232323] text-white rounded-xl px-4 py-2 text-sm whitespace-pre-wrap">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    code({ node, inline, className, children, ...props }) {
                      const match = /language-(\w+)/.exec(className || "");
                      return !inline && match ? (
                        <SyntaxHighlighter
                          style={codeTheme}
                          language={match[1]}
                          PreTag="div"
                          className="rounded-lg mt-2"
                          {...props}
                        >
                          {String(children).replace(/\n$/, "")}
                        </SyntaxHighlighter>
                      ) : (
                        <code className="bg-gray-800 px-1 py-0.5 rounded" {...props}>
                          {children}
                        </code>
                      );
                    },
                  }}
                >
                  {msg.content}
                </ReactMarkdown>
              </div>
            ) : (
              <div className="w-[50%] bg-blue-700 text-white rounded-xl px-4 py-2 text-sm whitespace-pre-wrap">
                {msg.content}
              </div>
            )}
          </div>
        ))}

        {loading && typeMessage && (
            <div className="justify-end self-end ml-auto break-words w-[30%] bg-blue-700 text-white rounded-xl px-4 py-2 text-sm whitespace-pre-wrap">{typeMessage}</div>
        )}
        {loading && (
            <div className="flex justify-start w-full">
                {" "}
            <div className="bg-[#232323] text-white px-4 py-2 rounded-xl text-sm animate-pulse">Loading....</div>
            </div>
        )}
        <div ref={promptEndRef}/>
      </div>

      {/* Input Box */}
      <div className="w-full max-w-4xl relative mt-auto">
        <div className="bg-[#2f2f2f] rounded-[2rem] px-6 py-8 shadow-md">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="💬 Message DeepSeek"
            className="bg-transparent w-full text-white placeholder-gray-400 text-lg outline-none"
          />
          <div className="flex items-center justify-between mt-4 gap-4">
            <div className="flex gap-2">
              <button className="flex items-center gap-2 border border-gray-500 text-white text-base px-3 py-1.5 rounded-full hover:bg-gray-600 transition">
                <Bot className="w-4 h-4" />
                DeepThink (R1)
              </button>
              <button className="flex items-center gap-2 border border-gray-500 text-white text-base px-3 py-1.5 rounded-full hover:bg-gray-600 transition">
                <Globe className="w-4 h-4" /> Search
              </button>
            </div>
            <div className="flex items-center gap-2">
              <button className="text-gray-400 hover:text-white transition">
                <Paperclip className="w-5 h-5" />
              </button>
              <button
                onClick={handleSend}
                className="bg-gray-500 hover:bg-blue-900 p-2 rounded-full text-white transition"
              >
                <ArrowUp className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Prompt;