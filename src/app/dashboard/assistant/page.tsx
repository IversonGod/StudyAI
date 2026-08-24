"use client";

import { useState, useEffect, useRef, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Send, Paperclip, Mic, Sparkles, Layers, Lightbulb, Trash2, X, FileText, ChevronDown } from "lucide-react";
import { generateChatResponse } from "@/lib/gemini";
import { useAuth } from "@/components/AuthProvider";
import { MarkdownMessage } from "@/components/MarkdownMessage";

const quickActions = [
  { icon: Sparkles, label: "Generate Summary", color: "text-purple-400" },
  { icon: Layers, label: "Create Flashcards", color: "text-cyan-400" },
];

const initialMessage = {
  id: "1",
  role: "ai" as const,
  content: "Hello! I'm your AI Study Assistant. I can help you understand concepts, create flashcards, and more. What would you like to learn about today?",
};

const STORAGE_KEY = "studyai_chat_history";

function loadMessages(): { id: string; role: "user" | "ai"; content: string }[] {
  if (typeof window === "undefined") return [initialMessage];
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {}
  return [initialMessage];
}

function saveMessages(messages: { id: string; role: string; content: string }[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
  } catch {}
}

function AssistantContent() {
  type Message = { id: string; role: "user" | "ai"; content: string };
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const [messages, setMessages] = useState<Message[]>(initialMessage ? [initialMessage] : []);
  const [loaded, setLoaded] = useState(false);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [attachedFile, setAttachedFile] = useState<{ name: string; content: string } | null>(null);
  const [fileError, setFileError] = useState("");
  const [selectedModel, setSelectedModel] = useState("deepseek-chat");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const promptSentRef = useRef(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load from localStorage on mount
  useEffect(() => {
    setMessages(loadMessages());
    setLoaded(true);
  }, []);

  // Save to localStorage whenever messages change
  useEffect(() => {
    if (loaded) {
      saveMessages(messages);
    }
  }, [messages, loaded]);

  // Auto-scroll to bottom on new messages or typing indicator
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  // Handle prompt from URL (e.g. summarize redirect)
  useEffect(() => {
    const prompt = searchParams.get("prompt");
    if (prompt && !promptSentRef.current && loaded) {
      promptSentRef.current = true;
      setInput("");
      setIsTyping(true);

      const userMsg = { id: Date.now().toString(), role: "user" as const, content: prompt };
      setMessages((prev) => {
        const updated = [...prev, userMsg];
        return updated;
      });

      const chatHistory = [{ role: "user" as const, content: prompt }];

      generateChatResponse(chatHistory, user?.id, user?.email, undefined, selectedModel)
        .then((response) => {
          const aiMsg = { id: (Date.now() + 1).toString(), role: "ai" as const, content: response };
          setMessages((prev) => [...prev, aiMsg]);
          setIsTyping(false);
        })
        .catch((err) => {
          const errorMsg = { id: (Date.now() + 1).toString(), role: "ai" as const, content: `Error: ${err instanceof Error ? err.message : "Failed to generate response"}` };
          setMessages((prev) => [...prev, errorMsg]);
          setIsTyping(false);
        });

      window.history.replaceState({}, "", "/dashboard/assistant");
    }
  }, [searchParams, user, loaded, selectedModel]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileError("");

    const maxSize = 500 * 1024; // 500KB
    if (file.size > maxSize) {
      setFileError("File too large. Max 500KB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const content = reader.result as string;
      setAttachedFile({ name: file.name, content });
    };
    reader.readAsText(file);

    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleRemoveFile = () => {
    setAttachedFile(null);
    setFileError("");
  };

  const handleSend = async () => {
    const messageText = input.trim();
    if ((!messageText && !attachedFile) || isTyping) return;

    let fullContent = messageText;
    if (attachedFile) {
      fullContent = messageText
        ? `${messageText}\n\n---\nAttached file (${attachedFile.name}):\n\`\`\`\n${attachedFile.content}\n\`\`\``
        : `Please analyze the following file (${attachedFile.name}):\n\`\`\`\n${attachedFile.content}\n\`\`\``;
    }

    const userMsg = { id: Date.now().toString(), role: "user" as const, content: fullContent };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput("");
    setAttachedFile(null);
    setIsTyping(true);

    try {
      const firstUserIndex = newMessages.findIndex((m) => m.role === "user");
      const relevantMessages = firstUserIndex >= 0 ? newMessages.slice(firstUserIndex) : [];
      const chatHistory = relevantMessages.map((m) => ({
        role: m.role === "user" ? "user" : "model",
        content: m.content,
      }));
      const response = await generateChatResponse(chatHistory, user?.id, user?.email, undefined, selectedModel);
      const aiMsg = { id: (Date.now() + 1).toString(), role: "ai" as const, content: response };
      setMessages((prev) => [...prev, aiMsg]);
    } catch (err) {
      const errorMsg = {
        id: (Date.now() + 1).toString(),
        role: "ai" as const,
        content: `Error: ${err instanceof Error ? err.message : "Failed to generate response"}`,
      };
      setMessages((prev) => [...prev, errorMsg]);
    }
    setIsTyping(false);
  };

  const handleClearChat = () => {
    setMessages([initialMessage]);
  };

  const handleQuickAction = (label: string) => {
    const prompts: Record<string, string> = {
      "Generate Summary": "Please summarize the key concepts from my recent notes",
      "Create Flashcards": "Create flashcards on networking fundamentals",
      "Explain Topic": "Explain the concept of polymorphism in OOP",
    };
    setInput(prompts[label] || label);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-white/[0.06]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-base font-semibold text-white">AI Study Assistant</h1>
            <p className="text-xs text-emerald-400 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Online
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {/* Model Selector */}
          <div className="relative">
            <select
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
              className="h-8 pl-3 pr-7 rounded-lg bg-white/[0.04] border border-white/[0.06] text-xs text-white/60 focus:outline-none focus:ring-2 focus:ring-purple-500/30 appearance-none cursor-pointer hover:text-white/80 hover:bg-white/[0.06] transition-all"
            >
              <option value="deepseek-chat">Chat (V3)</option>
              <option value="deepseek-v4-flash">V4 Flash</option>
              <option value="deepseek-v4-pro">V4 Pro</option>
            </select>
            <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-white/30 pointer-events-none" />
          </div>
          <button
            onClick={handleClearChat}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.04] border border-white/[0.06] text-xs text-white/40 hover:text-red-400 hover:bg-red-500/10 transition-all"
          >
            <Trash2 className="w-3 h-3" /> Clear Chat
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto py-4 space-y-4">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
            <div
              className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                msg.role === "user"
                  ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-br-md"
                  : "bg-white/[0.06] border border-white/[0.08] text-white/80 rounded-bl-md"
              }`}
            >
              <MarkdownMessage
                content={msg.content}
                variant={msg.role === "user" ? "user" : "ai"}
              />
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-white/[0.06] border border-white/[0.08] rounded-2xl rounded-bl-md px-4 py-3">
              <div className="flex gap-1">
                <span className="w-2 h-2 rounded-full bg-white/40 animate-bounce" style={{ animationDelay: "0ms" }} />
                <span className="w-2 h-2 rounded-full bg-white/40 animate-bounce" style={{ animationDelay: "150ms" }} />
                <span className="w-2 h-2 rounded-full bg-white/40 animate-bounce" style={{ animationDelay: "300ms" }} />
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Actions */}
      <div className="flex gap-2 pb-3 overflow-x-auto">
        {quickActions.map((action, i) => (
          <button
            key={i}
            onClick={() => handleQuickAction(action.label)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.04] border border-white/[0.06] text-xs text-white/60 hover:bg-white/[0.08] hover:text-white transition-all whitespace-nowrap shrink-0"
          >
            <action.icon className={`w-3 h-3 ${action.color}`} />
            {action.label}
          </button>
        ))}
      </div>

      {/* Attached File */}
      {attachedFile && (
        <div className="flex items-center gap-2 px-3 py-2 mb-1 rounded-xl bg-purple-500/10 border border-purple-500/20">
          <FileText className="w-4 h-4 text-purple-400 shrink-0" />
          <span className="text-xs text-purple-300 truncate flex-1">{attachedFile.name}</span>
          <button onClick={handleRemoveFile} className="text-white/40 hover:text-red-400 transition-colors shrink-0">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
      {fileError && (
        <p className="text-xs text-red-400 mb-1">{fileError}</p>
      )}

      {/* Input */}
      <div className="flex items-end gap-2 pb-2">
        <input
          ref={fileInputRef}
          type="file"
          accept=".txt,.md,.csv,.json,.js,.ts,.tsx,.jsx,.py,.java,.cpp,.c,.h,.html,.css,.sql,.xml,.yaml,.yml,.log,.pdf"
          onChange={handleFileSelect}
          className="hidden"
        />
        <button
          onClick={() => fileInputRef.current?.click()}
          className="p-2.5 rounded-xl bg-white/[0.06] border border-white/[0.08] text-white/40 hover:text-white/70 hover:bg-white/[0.1] transition-all shrink-0"
        >
          <Paperclip className="w-4 h-4" />
        </button>
        <div className="flex-1 relative">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
            placeholder={attachedFile ? "Add a message about the file..." : "Ask anything about your studies..."}
            rows={1}
            className="w-full min-h-[42px] max-h-32 px-4 py-2.5 rounded-xl bg-white/[0.06] border border-white/[0.08] text-sm text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-purple-500/30 resize-none transition-all"
          />
        </div>
        <button className="p-2.5 rounded-xl bg-white/[0.06] border border-white/[0.08] text-white/40 hover:text-white/70 hover:bg-white/[0.1] transition-all shrink-0">
          <Mic className="w-4 h-4" />
        </button>
        <button
          onClick={handleSend}
          disabled={(!input.trim() && !attachedFile) || isTyping}
          className="p-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 transition-all disabled:opacity-30 disabled:cursor-not-allowed shrink-0"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

export default function AssistantPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center h-[calc(100vh-8rem)]">
        <div className="w-8 h-8 border-2 border-white/20 border-t-purple-500 rounded-full animate-spin" />
      </div>
    }>
      <AssistantContent />
    </Suspense>
  );
}
