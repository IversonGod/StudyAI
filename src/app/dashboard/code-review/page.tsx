"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Modal } from "@/components/ui/Modal";
import { useAuth } from "@/components/AuthProvider";
import {
  Plus,
  Search,
  Code,
  Users,
  MessageSquare,
  Star,
  Globe,
  Lock,
  Loader2,
  X,
  ChevronDown,
  Mail,
  Check,
  Trash2,
  Upload,
  FileText,
} from "lucide-react";

interface ReviewRoom {
  id: string;
  host_id: string;
  title: string;
  description: string;
  language: string;
  code_content: string;
  ai_analysis: {
    score: number;
    correctness: string;
    issues: Array<{ line: number; description: string; severity: string }>;
    suggestions: Array<{ description: string; improved_code: string }>;
    bestPractices: string[];
    readability: string;
  } | null;
  status: "open" | "closed";
  visibility: "invite_only" | "public";
  member_count: number;
  review_count: number;
  created_at: string;
}

interface RoomInvite {
  id: string;
  room_id: string;
  inviter_id: string;
  status: string;
  created_at: string;
  room: {
    id: string;
    title: string;
    language: string;
    description: string;
  } | null;
  inviter: {
    first_name: string;
    last_name: string;
  } | null;
}

const languages = [
  { value: "python", label: "Python" },
  { value: "javascript", label: "JavaScript" },
  { value: "java", label: "Java" },
  { value: "c", label: "C" },
  { value: "cpp", label: "C++" },
  { value: "csharp", label: "C#" },
  { value: "typescript", label: "TypeScript" },
  { value: "php", label: "PHP" },
  { value: "sql", label: "SQL" },
  { value: "html", label: "HTML" },
  { value: "css", label: "CSS" },
  { value: "other", label: "Other" },
];

export default function CodeReviewPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [rooms, setRooms] = useState<ReviewRoom[]>([]);
  const [invites, setInvites] = useState<RoomInvite[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<"my" | "invited" | "public">("my");
  const [languageFilter, setLanguageFilter] = useState("all");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [creating, setCreating] = useState(false);

  const [newTitle, setNewTitle] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [newLanguage, setNewLanguage] = useState("python");
  const [newCode, setNewCode] = useState("");
  const [newVisibility, setNewVisibility] = useState<"invite_only" | "public">("invite_only");
  const codeFileInputRef = useRef<HTMLInputElement>(null);
  const codeFolderInputRef = useRef<HTMLInputElement>(null);

  const extToLang: Record<string, string> = {
    py: "python", js: "javascript", jsx: "javascript", ts: "typescript", tsx: "typescript",
    java: "java", c: "c", h: "c", cpp: "cpp", cc: "cpp", hpp: "cpp",
    cs: "csharp", php: "php", sql: "sql", html: "html", htm: "html",
    css: "css", json: "javascript", xml: "html", rb: "other", go: "other",
    rs: "other", swift: "other", kt: "other", sh: "other", bash: "other",
  };

  const isCodeFile = (name: string) => {
    const ext = name.split(".").pop()?.toLowerCase() || "";
    return ext in extToLang || ["txt", "md"].includes(ext);
  };

  const readFile = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsText(file);
    });

  const handleCodeFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    try {
      if (files.length === 1) {
        const file = files[0];
        if (file.size > 500 * 1024) { alert("File too large. Max 500KB."); return; }
        const content = await readFile(file);
        setNewCode(content);
        const ext = file.name.split(".").pop()?.toLowerCase() || "";
        if (extToLang[ext]) setNewLanguage(extToLang[ext]);
      } else {
        const parts: string[] = [];
        let firstLang = "";
        for (const file of Array.from(files)) {
          if (!isCodeFile(file.name)) continue;
          if (file.size > 500 * 1024) continue;
          const content = await readFile(file);
          const path = file.webkitRelativePath || file.name;
          parts.push(`// === ${path} ===\n${content}`);
          if (!firstLang) {
            const ext = file.name.split(".").pop()?.toLowerCase() || "";
            if (extToLang[ext]) firstLang = extToLang[ext];
          }
        }
        if (parts.length > 0) {
          setNewCode(parts.join("\n\n"));
          if (firstLang) setNewLanguage(firstLang);
        }
      }
    } catch {
      alert("Failed to read file.");
    }

    if (codeFileInputRef.current) codeFileInputRef.current.value = "";
    if (codeFolderInputRef.current) codeFolderInputRef.current.value = "";
  };

  useEffect(() => {
    fetchRooms();
    if (activeTab === "invited") {
      fetchInvites();
    }
  }, [activeTab, languageFilter]);

  const fetchRooms = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set("filter", activeTab);
      if (languageFilter !== "all") params.set("language", languageFilter);
      if (searchQuery) params.set("search", searchQuery);
      if (user?.id) params.set("user_id", user.id);

      const res = await fetch(`/api/review-rooms?${params.toString()}`);
      const data = await res.json();
      setRooms(data.rooms || []);
    } catch {
      setRooms([]);
    }
    setLoading(false);
  };

  const fetchInvites = async () => {
    if (!user) return;
    try {
      const res = await fetch(`/api/review-rooms/invites?user_id=${user.id}`);
      const data = await res.json();
      setInvites(data.invites || []);
    } catch {
      setInvites([]);
    }
  };

  const handleInviteAction = async (inviteId: string, action: "accept" | "reject") => {
    if (!user) return;
    try {
      await fetch("/api/review-rooms/invites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ invite_id: inviteId, user_id: user.id, action }),
      });
      fetchInvites();
    } catch {
      console.error("Failed to process invite");
    }
  };

  const handleCreate = async () => {
    if (!newTitle || !newCode || !user) return;
    setCreating(true);

    try {
      const res = await fetch("/api/review-rooms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          host_id: user.id,
          title: newTitle,
          description: newDescription,
          language: newLanguage,
          code_content: newCode,
          visibility: newVisibility,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setNewTitle("");
        setNewDescription("");
        setNewLanguage("python");
        setNewCode("");
        setNewVisibility("invite_only");
        setShowCreateModal(false);
        fetchRooms();
        router.push(`/dashboard/code-review/${data.room.id}`);
      }
    } catch {
      console.error("Failed to create room");
    }
    setCreating(false);
  };

  const filtered = rooms.filter(
    (r) =>
      r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getLanguageColor = (lang: string) => {
    const colors: Record<string, string> = {
      python: "bg-amber-500/15 text-amber-400",
      javascript: "bg-yellow-500/15 text-yellow-400",
      java: "bg-red-500/15 text-red-400",
      c: "bg-blue-500/15 text-blue-400",
      cpp: "bg-purple-500/15 text-purple-400",
      csharp: "bg-emerald-500/15 text-emerald-400",
      typescript: "bg-blue-500/15 text-blue-400",
      php: "bg-indigo-500/15 text-indigo-400",
      sql: "bg-cyan-500/15 text-cyan-400",
      html: "bg-orange-500/15 text-orange-400",
      css: "bg-sky-500/15 text-sky-400",
    };
    return colors[lang] || "bg-gray-500/15 text-gray-400";
  };

  const tabs = [
    { id: "my" as const, label: "My Rooms" },
    { id: "invited" as const, label: "Invited to Me" },
    { id: "public" as const, label: "Public" },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Code Review</h1>
          <p className="text-sm text-white/40 mt-1">
            Create rooms to get peer feedback on your code
          </p>
        </div>
        <Button size="sm" onClick={() => setShowCreateModal(true)}>
          <Plus className="w-3.5 h-3.5" /> Create Room
        </Button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 bg-white/[0.03] p-1 rounded-xl w-fit">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === tab.id
                ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white"
                : "text-white/50 hover:text-white/70 hover:bg-white/[0.06]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Search and Filters */}
      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
          <input
            type="text"
            placeholder="Search rooms..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && fetchRooms()}
            className="w-full h-10 pl-10 pr-4 rounded-xl bg-white/[0.06] border border-white/[0.08] text-sm text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-purple-500/30 transition-all"
          />
        </div>
        <div className="relative">
          <select
            value={languageFilter}
            onChange={(e) => setLanguageFilter(e.target.value)}
            className="h-10 pl-4 pr-8 rounded-xl bg-white/[0.06] border border-white/[0.08] text-sm text-white focus:outline-none focus:ring-2 focus:ring-purple-500/30 transition-all appearance-none"
          >
            <option value="all">All Languages</option>
            {languages.map((lang) => (
              <option key={lang.value} value={lang.value}>
                {lang.label}
              </option>
            ))}
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30 pointer-events-none" />
        </div>
      </div>

      {/* Rooms Grid */}
      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-8 h-8 text-white/30 animate-spin" />
        </div>
      ) : activeTab === "invited" ? (
        invites.length > 0 ? (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white">Pending Invitations</h3>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {invites.map((invite) => (
                <div
                  key={invite.id}
                  className="bg-white/[0.03] border border-amber-500/20 rounded-2xl p-5 hover:border-amber-500/40 transition-all flex flex-col"
                >
                  <div className="flex items-start justify-between mb-3">
                    <span className={`px-2.5 py-1 rounded-lg text-[11px] font-medium ${getLanguageColor(invite.room?.language || "other")}`}>
                      {languages.find((l) => l.value === invite.room?.language)?.label || invite.room?.language}
                    </span>
                    <Mail className="w-4 h-4 text-amber-400" />
                  </div>

                  <h3 className="text-base font-semibold text-white mb-1.5">
                    {invite.room?.title || "Unknown Room"}
                  </h3>
                  <p className="text-xs text-white/40 mb-3 line-clamp-2 flex-1">
                    {invite.room?.description || "No description"}
                  </p>

                  <div className="text-xs text-white/50 mb-3">
                    Invited by <span className="text-purple-400">{invite.inviter?.first_name} {invite.inviter?.last_name}</span>
                  </div>

                  <div className="pt-3 border-t border-white/[0.06] flex gap-2">
                    <Button
                      size="sm"
                      className="flex-1"
                      onClick={() => {
                        handleInviteAction(invite.id, "accept");
                        router.push(`/dashboard/code-review/${invite.room_id}`);
                      }}
                    >
                      <Check className="w-3.5 h-3.5" /> Accept
                    </Button>
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => handleInviteAction(invite.id, "reject")}
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Decline
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <EmptyState
            icon={<Mail className="w-8 h-8 text-white/30" />}
            title="No pending invitations"
            description="When someone invites you to review their code, it will appear here."
          />
        )
      ) : filtered.length > 0 ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((room) => (
            <div
              key={room.id}
              onClick={() => router.push(`/dashboard/code-review/${room.id}`)}
              className="bg-white/[0.03] border border-white/[0.06] rounded-2xl p-5 hover:border-purple-500/30 transition-all cursor-pointer group flex flex-col"
            >
              <div className="flex items-start justify-between mb-3">
                <span className={`px-2.5 py-1 rounded-lg text-[11px] font-medium ${getLanguageColor(room.language)}`}>
                  {languages.find((l) => l.value === room.language)?.label || room.language}
                </span>
                <div className="flex items-center gap-1.5">
                  {room.visibility === "public" ? (
                    <Globe className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Lock className="w-3.5 h-3.5 text-amber-400" />
                  )}
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${
                    room.status === "open"
                      ? "bg-emerald-500/15 text-emerald-400"
                      : "bg-white/10 text-white/50"
                  }`}>
                    {room.status}
                  </span>
                </div>
              </div>

              <h3 className="text-base font-semibold text-white mb-1.5 group-hover:text-purple-300 transition-colors">
                {room.title}
              </h3>
              <p className="text-xs text-white/40 mb-3 line-clamp-2 flex-1">
                {room.description || "No description"}
              </p>

              {room.ai_analysis && (
                <div className="flex items-center gap-2 mb-3">
                  <div className={`px-2 py-0.5 rounded-md text-[10px] font-medium ${
                    room.ai_analysis.score >= 7
                      ? "bg-emerald-500/15 text-emerald-400"
                      : room.ai_analysis.score >= 4
                      ? "bg-amber-500/15 text-amber-400"
                      : "bg-red-500/15 text-red-400"
                  }`}>
                    AI Score: {room.ai_analysis.score}/10
                  </div>
                </div>
              )}

              <div className="pt-3 border-t border-white/[0.06] flex items-center justify-between text-[11px] text-white/30">
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1">
                    <Users className="w-3 h-3" /> {room.member_count}
                  </span>
                  <span className="flex items-center gap-1">
                    <MessageSquare className="w-3 h-3" /> {room.review_count}
                  </span>
                </div>
                <span>
                  {new Date(room.created_at).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                  })}
                </span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<Code className="w-8 h-8 text-white/30" />}
          title="No review rooms yet"
          description="Create a room to share your code and get feedback from peers."
          action={
            <Button size="sm" onClick={() => setShowCreateModal(true)}>
              <Plus className="w-3.5 h-3.5" /> Create Room
            </Button>
          }
        />
      )}

      {/* Create Room Modal */}
      <Modal isOpen={showCreateModal} onClose={() => setShowCreateModal(false)} title="Create Review Room">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-white/70 mb-1.5">Title</label>
            <input
              type="text"
              placeholder="e.g. Review my sorting algorithm"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="w-full h-10 px-4 rounded-xl bg-white/[0.06] border border-white/[0.08] text-sm text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-purple-500/30 transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-white/70 mb-1.5">Description</label>
            <textarea
              rows={2}
              placeholder="What does this code do? What feedback are you looking for?"
              value={newDescription}
              onChange={(e) => setNewDescription(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-white/[0.06] border border-white/[0.08] text-sm text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-purple-500/30 resize-none transition-all"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-white/70 mb-1.5">Language</label>
              <div className="relative">
                <select
                  value={newLanguage}
                  onChange={(e) => setNewLanguage(e.target.value)}
                  className="w-full h-10 px-4 pr-8 rounded-xl bg-white/[0.06] border border-white/[0.08] text-sm text-white focus:outline-none focus:ring-2 focus:ring-purple-500/30 transition-all appearance-none"
                >
                  {languages.map((lang) => (
                    <option key={lang.value} value={lang.value}>
                      {lang.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30 pointer-events-none" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-white/70 mb-1.5">Visibility</label>
              <div className="relative">
                <select
                  value={newVisibility}
                  onChange={(e) => setNewVisibility(e.target.value as "invite_only" | "public")}
                  className="w-full h-10 px-4 pr-8 rounded-xl bg-white/[0.06] border border-white/[0.08] text-sm text-white focus:outline-none focus:ring-2 focus:ring-purple-500/30 transition-all appearance-none"
                >
                  <option value="invite_only">Invite Only</option>
                  <option value="public">Public</option>
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30 pointer-events-none" />
              </div>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-sm font-medium text-white/70">Code</label>
              <button
                type="button"
                onClick={() => codeFileInputRef.current?.click()}
                className="flex items-center gap-1.5 text-xs text-white/40 hover:text-purple-400 transition-colors"
              >
                <Upload className="w-3 h-3" /> File
              </button>
              <button
                type="button"
                onClick={() => codeFolderInputRef.current?.click()}
                className="flex items-center gap-1.5 text-xs text-white/40 hover:text-purple-400 transition-colors"
              >
                <FileText className="w-3 h-3" /> Folder
              </button>
              <input
                ref={codeFileInputRef}
                type="file"
                accept=".py,.js,.jsx,.ts,.tsx,.java,.c,.h,.cpp,.cc,.hpp,.cs,.php,.sql,.html,.htm,.css,.json,.xml,.rb,.go,.rs,.swift,.kt,.sh,.bash,.txt,.md"
                onChange={handleCodeFileUpload}
                className="hidden"
              />
              <input
                ref={codeFolderInputRef}
                type="file"
                // @ts-expect-error webkitdirectory is non-standard
                webkitdirectory=""
                directory=""
                multiple
                onChange={handleCodeFileUpload}
                className="hidden"
              />
            </div>
            <textarea
              rows={10}
              placeholder="Paste your code here, or upload a file/folder..."
              value={newCode}
              onChange={(e) => setNewCode(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-white/[0.06] border border-white/[0.08] text-sm text-white placeholder:text-white/30 font-mono focus:outline-none focus:ring-2 focus:ring-purple-500/30 resize-none transition-all"
            />
            <p className="text-[11px] text-white/30 mt-1.5">
              AI will analyze your code and provide initial feedback
            </p>
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={() => setShowCreateModal(false)}>
              Cancel
            </Button>
            <Button size="sm" onClick={handleCreate} disabled={creating || !newTitle || !newCode}>
              {creating ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <Code className="w-3.5 h-3.5" /> Create Room
                </>
              )}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
