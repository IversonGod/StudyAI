"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/components/AuthProvider";
import {
  Plus,
  Search,
  FileText,
  UploadCloud,
  Sparkles,
  Calendar,
  MoreVertical,
  Grid3X3,
  List,
  Trash2,
  ChevronDown,
  Wand2,
} from "lucide-react";

interface Note {
  id: string;
  user_id: string;
  user_email: string;
  title: string;
  subject: string;
  topic: string;
  content: string;
  tags: string[];
  created_at: string;
  updated_at: string;
}

const categories = [
  { name: "Programming", color: "bg-blue-500/20 text-blue-400 border-blue-500/30" },
  { name: "Database", color: "bg-purple-500/20 text-purple-400 border-purple-500/30" },
  { name: "Networking", color: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30" },
];

export default function NotesPage() {
  const { user } = useAuth();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  // Dropdown & Menu state
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [viewNote, setViewNote] = useState<Note | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Form state
  const [newTitle, setNewTitle] = useState("");
  const [newSubject, setNewSubject] = useState("Programming");
  const [newTopic, setNewTopic] = useState("");
  const [newContent, setNewContent] = useState("");
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    fetchNotes();
  }, []);

  const fetchNotes = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("notes")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error && data) {
      setNotes(data);
    }
    setLoading(false);
  };

  const handleCreate = async () => {
    if (!newTitle || !newSubject || !user) return;
    setCreating(true);

    const { error } = await supabase.from("notes").insert({
      user_id: user.id,
      user_email: user.email,
      title: newTitle,
      subject: newSubject,
      topic: newTopic || newSubject,
      content: newContent,
      tags: [newSubject.toLowerCase()],
    });

    if (!error) {
      setNewTitle("");
      setNewSubject("Programming");
      setNewTopic("");
      setNewContent("");
      setShowCreateModal(false);
      fetchNotes();
    }
    setCreating(false);
  };

  const handleDelete = async (id: string) => {
    await supabase.from("notes").delete().eq("id", id);
    setActiveMenu(null);
    fetchNotes();
  };

  const handleSummarize = (note: Note) => {
    const prompt = `Please summarize this note:\n\nTitle: ${note.title}\nSubject: ${note.subject}\n\nContent:\n${note.content}`;
    router.push(`/dashboard/assistant?prompt=${encodeURIComponent(prompt)}`);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      const content = (event.target?.result as string) || "";
      const title = file.name.replace(/\.[^/.]+$/, "");

      if (user) {
        await supabase.from("notes").insert({
          user_id: user.id,
          user_email: user.email,
          title: title,
          subject: "Programming",
          topic: "Uploaded Document",
          content: content.substring(0, 5000),
          tags: ["upload"],
        });
        fetchNotes();
      }
    };
    reader.readAsText(file);
  };

  const filteredNotes = notes.filter((n) => {
    const matchesCategory = selectedCategory === null || n.subject === selectedCategory;
    const matchesSearch =
      n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      n.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (n.subject && n.subject.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Title & Document Count */}
        <div className="flex items-baseline gap-3">
          <h1 className="text-2xl font-extrabold text-white tracking-tight">
            {selectedCategory || "All Notes"}
          </h1>
          <span className="text-sm text-slate-400 font-normal">
            {filteredNotes.length} document{filteredNotes.length !== 1 ? "s" : ""} in this category
          </span>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-3 shrink-0">
          {/* View Mode Toggle */}
          <div className="flex items-center bg-[#18182b] border border-white/10 rounded-xl p-1">
            <button
              onClick={() => setViewMode("grid")}
              className={`p-2 rounded-lg transition-all ${
                viewMode === "grid"
                  ? "bg-white/10 text-white"
                  : "text-slate-400 hover:text-white"
              }`}
              title="Grid View"
            >
              <Grid3X3 className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={`p-2 rounded-lg transition-all ${
                viewMode === "list"
                  ? "bg-white/10 text-white"
                  : "text-slate-400 hover:text-white"
              }`}
              title="List View"
            >
              <List className="w-4 h-4" />
            </button>
          </div>

          {/* New Note Button */}
          <button
            onClick={() => setShowCreateModal(true)}
            className="px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-sm font-semibold flex items-center gap-1.5 shadow-lg shadow-purple-950/50 transition-all active:scale-95"
          >
            <Plus className="w-4 h-4" />
            New Note
          </button>

          {/* Category Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowCategoryDropdown(!showCategoryDropdown)}
              className="px-4 py-2.5 rounded-xl bg-purple-600/90 hover:bg-purple-600 text-white text-sm font-semibold flex items-center gap-2 transition-all"
            >
              <span>{selectedCategory ? selectedCategory : "All Notes"}</span>
              <ChevronDown className="w-4 h-4" />
            </button>

            {showCategoryDropdown && (
              <div className="absolute right-0 top-12 z-20 w-44 bg-[#18182b] border border-white/10 rounded-xl shadow-2xl p-1.5">
                <button
                  onClick={() => {
                    setSelectedCategory(null);
                    setShowCategoryDropdown(false);
                  }}
                  className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                    selectedCategory === null
                      ? "bg-purple-600 text-white"
                      : "text-slate-300 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  All Notes
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.name}
                    onClick={() => {
                      setSelectedCategory(cat.name);
                      setShowCategoryDropdown(false);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                      selectedCategory === cat.name
                        ? "bg-purple-600 text-white"
                        : "text-slate-300 hover:bg-white/5 hover:text-white"
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Notes Display */}
      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-8 h-8 border-2 border-white/20 border-t-purple-500 rounded-full animate-spin" />
        </div>
      ) : filteredNotes.length > 0 ? (
        <div
          className={
            viewMode === "grid"
              ? "grid grid-cols-1 md:grid-cols-3 gap-5"
              : "space-y-3"
          }
        >
          {filteredNotes.map((note) => {
            const catMeta = categories.find((c) => c.name === note.subject) || {
              color: "bg-blue-500/20 text-blue-400 border-blue-500/30",
            };

            return (
              <div
                key={note.id}
                onClick={() => setViewNote(note)}
                className={`bg-[#18182b] border border-white/[0.08] rounded-2xl p-5 flex flex-col justify-between hover:border-purple-500/40 transition-all duration-200 shadow-xl cursor-pointer group relative ${
                  viewMode === "list" ? "md:flex-row md:items-center gap-4 min-h-0" : "min-h-[220px]"
                }`}
              >
                {/* Top Row: Category Badge + Options Menu */}
                <div className="flex items-center justify-between mb-4">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium border ${catMeta.color}`}
                  >
                    {note.subject || "Programming"}
                  </span>

                  <div className="relative">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveMenu(activeMenu === note.id ? null : note.id);
                      }}
                      className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-all"
                    >
                      <MoreVertical className="w-4 h-4" />
                    </button>

                    {activeMenu === note.id && (
                      <div className="absolute right-0 top-8 z-20 w-36 bg-[#1f1f38] border border-white/10 rounded-xl shadow-2xl p-1">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(note.id);
                          }}
                          className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-red-400 hover:bg-red-500/10 transition-all"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Delete
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Content */}
                <div className="flex-1 mb-6">
                  <h3 className="text-base font-bold text-white mb-1.5 tracking-tight group-hover:text-purple-300 transition-colors">
                    {note.title}
                  </h3>
                  <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                    {note.content || "No content summary available."}
                  </p>
                </div>

                {/* Bottom Row: Date + Summarize Button */}
                <div className="flex items-center justify-between pt-3 border-t border-white/[0.06] text-xs">
                  <span className="text-slate-400 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-slate-500" />
                    Updated{" "}
                    {new Date(note.created_at).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </span>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSummarize(note);
                    }}
                    className="px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-medium flex items-center gap-1.5 transition-all text-xs"
                  >
                    <Wand2 className="w-3.5 h-3.5 text-purple-300" />
                    Summarize
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-12 text-slate-400 text-sm">
          No notes found in this category.
        </div>
      )}

      {/* Drag & Drop Files Section */}
      <div
        onClick={() => fileInputRef.current?.click()}
        className="mt-8 border-2 border-dashed border-purple-500/30 bg-[#121225]/60 hover:bg-[#15152c]/80 hover:border-purple-500/50 rounded-2xl p-10 flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-300"
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileUpload}
          accept=".txt,.md,.pdf,.doc,.docx"
          className="hidden"
        />
        <div className="w-12 h-12 rounded-2xl bg-purple-600/30 border border-purple-500/40 flex items-center justify-center text-purple-400 mb-3 shadow-lg shadow-purple-950/50">
          <UploadCloud className="w-6 h-6" />
        </div>
        <h3 className="text-lg font-bold text-white mb-1">Drop your files here</h3>
        <p className="text-xs text-slate-400 mb-4 max-w-sm">
          Upload PDFs or text files to generate AI study materials instantly
        </p>
        <span className="text-xs text-purple-400 font-semibold hover:underline">
          or Browse Files
        </span>
      </div>

      {/* Modal: Create Note */}
      <Modal isOpen={showCreateModal} onClose={() => setShowCreateModal(false)} title="Create New Note">
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Title</label>
            <input
              type="text"
              placeholder="e.g. Data Structures & Algorithms"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="w-full h-10 px-4 rounded-xl bg-white/5 border border-white/10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-purple-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Category</label>
            <select
              value={newSubject}
              onChange={(e) => setNewSubject(e.target.value)}
              className="w-full h-10 px-4 rounded-xl bg-[#18182b] border border-white/10 text-sm text-white focus:outline-none focus:border-purple-500"
            >
              {categories.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Content</label>
            <textarea
              rows={5}
              placeholder="Enter note contents..."
              value={newContent}
              onChange={(e) => setNewContent(e.target.value)}
              className="w-full p-4 rounded-xl bg-white/5 border border-white/10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-purple-500 resize-none"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" size="sm" onClick={() => setShowCreateModal(false)}>
              Cancel
            </Button>
            <Button size="sm" onClick={handleCreate} disabled={creating || !newTitle}>
              {creating ? "Saving..." : "Create Note"}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Modal: View Note */}
      <Modal isOpen={viewNote !== null} onClose={() => setViewNote(null)} title={viewNote?.title}>
        {viewNote && (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-medium bg-purple-500/20 text-purple-300 border border-purple-500/30">
                {viewNote.subject}
              </span>
            </div>
            <div className="max-h-[50vh] overflow-y-auto rounded-xl bg-white/5 border border-white/10 p-4 text-sm text-slate-200 leading-relaxed whitespace-pre-wrap font-sans">
              {viewNote.content || "No content."}
            </div>
            <div className="flex items-center justify-between pt-2">
              <span className="text-xs text-slate-400">
                Updated {new Date(viewNote.created_at).toLocaleDateString()}
              </span>
              <Button size="sm" onClick={() => handleSummarize(viewNote)}>
                <Wand2 className="w-3.5 h-3.5" /> Summarize with AI
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}