"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Modal } from "@/components/ui/Modal";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/components/AuthProvider";
import {
  Plus,
  Search,
  FileText,
  Upload,
  Sparkles,
  Layers,
  Calendar,
  MoreVertical,
  Grid3X3,
  List,
  FolderOpen,
  Trash2,
  X,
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
  { name: "Programming", icon: "💻" },
  { name: "Database", icon: "🗄️" },
  { name: "Networking", icon: "🌐" },
];

export default function NotesPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [viewNote, setViewNote] = useState<Note | null>(null);

  // AI modal state
  const [aiModal, setAiModal] = useState<{ open: boolean; type: "summary" | "flashcards"; note: Note | null }>({
    open: false,
    type: "summary",
    note: null,
  });
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState("");

  // Create form state
  const [newTitle, setNewTitle] = useState("");
  const [newSubject, setNewSubject] = useState("");
  const [newTopic, setNewTopic] = useState("");
  const [newContent, setNewContent] = useState("");
  const [newTags, setNewTags] = useState("");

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
    const wc = newContent.trim().split(/\s+/).filter((w: string) => w).length;
    if (wc > 1000) return;
    setCreating(true);

    const tagsArray = newTags
      .split(",")
      .map((t) => t.trim())
      .filter((t) => t);

    const { error } = await supabase.from("notes").insert({
      user_id: user.id,
      user_email: user.email,
      title: newTitle,
      subject: newSubject,
      topic: newTopic,
      content: newContent,
      tags: tagsArray,
    });

    if (!error) {
      setNewTitle("");
      setNewSubject("");
      setNewTopic("");
      setNewContent("");
      setNewTags("");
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

  const getNotesSummary = () => {
    return notes.slice(0, 10).map((n) => `[${n.subject}] ${n.title}: ${(n.content || "").substring(0, 100)}`).join("\n");
  };

  const handleAiAction = async (type: "summary" | "flashcards", note: Note) => {
    if (type === "summary") {
      const prompt = `Please summarize this note:\n\nTitle: ${note.title}\nSubject: ${note.subject}\nTopic: ${note.topic}\n\nContent:\n${note.content}`;
      router.push(`/dashboard/assistant?prompt=${encodeURIComponent(prompt)}`);
      return;
    }

    if (type === "flashcards") {
      router.push(`/dashboard/flashcards?noteId=${note.id}&noteTitle=${encodeURIComponent(note.title)}&noteSubject=${encodeURIComponent(note.subject)}&noteContent=${encodeURIComponent(note.content || "")}`);
      return;
    }
  };

  const filtered = notes.filter(
    (n) =>
      (selectedCategory === null || n.subject === selectedCategory) &&
      (n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        n.topic.toLowerCase().includes(searchQuery.toLowerCase()) ||
        n.content.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const getCategoryCount = (subject: string) => notes.filter((n) => n.subject === subject).length;

  return (
    <div className="flex h-[calc(100vh-4rem)]">
      {/* Left Sidebar - Categories */}
      <div className="w-64 shrink-0 border-r border-white/[0.06] p-4 flex flex-col">
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-1">
            <FolderOpen className="w-5 h-5 text-purple-400" />
            <h2 className="text-lg font-bold text-white">Materials</h2>
          </div>
          <p className="text-xs text-white/40 ml-7">{notes.length} documents</p>
        </div>

        <div className="space-y-1">
          <button
            onClick={() => setSelectedCategory(null)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all ${
              selectedCategory === null
                ? "bg-white/[0.08] text-white"
                : "text-white/50 hover:bg-white/[0.04] hover:text-white/70"
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>All Notes</span>
            <span className="ml-auto text-xs text-white/30">{notes.length}</span>
          </button>

          {categories.map((cat) => (
            <button
              key={cat.name}
              onClick={() => setSelectedCategory(cat.name)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all ${
                selectedCategory === cat.name
                  ? "bg-white/[0.08] text-white"
                  : "text-white/50 hover:bg-white/[0.04] hover:text-white/70"
              }`}
            >
              <span className="text-base">{cat.icon}</span>
              <span>{cat.name}</span>
              <span className="ml-auto text-xs text-white/30">{getCategoryCount(cat.name)}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="p-6 pb-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-white">
                {selectedCategory || "All Notes"}
              </h1>
              <span className="text-sm text-white/40">
                {filtered.length} document{filtered.length !== 1 ? "s" : ""} in this category
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center bg-white/[0.06] rounded-lg p-0.5">
                <button
                  onClick={() => setViewMode("grid")}
                  className={`p-1.5 rounded-md transition-all ${
                    viewMode === "grid" ? "bg-white/[0.1] text-white" : "text-white/40 hover:text-white/60"
                  }`}
                >
                  <Grid3X3 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode("list")}
                  className={`p-1.5 rounded-md transition-all ${
                    viewMode === "list" ? "bg-white/[0.1] text-white" : "text-white/40 hover:text-white/60"
                  }`}
                >
                  <List className="w-4 h-4" />
                </button>
              </div>
              <Button size="sm" onClick={() => setShowCreateModal(true)}>
                <Plus className="w-3.5 h-3.5" /> New Note
              </Button>
            </div>
          </div>

          {/* Search */}
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
            <input
              type="text"
              placeholder="Search notes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-10 pl-10 pr-4 rounded-xl bg-white/[0.06] border border-white/[0.08] text-sm text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-purple-500/30 transition-all"
            />
          </div>
        </div>

        {/* Notes Grid */}
        <div className="flex-1 overflow-y-auto px-6 pb-6">
          {loading ? (
            <div className="flex justify-center py-20">
              <div className="w-8 h-8 border-2 border-white/20 border-t-purple-500 rounded-full animate-spin" />
            </div>
          ) : filtered.length > 0 ? (
            <div className={viewMode === "grid" ? "grid md:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch" : "space-y-3"}>
              {filtered.map((note) => (
                <div
                  key={note.id}
                  onClick={() => setViewNote(note)}
                  className={`bg-white/[0.03] border border-white/[0.06] rounded-2xl overflow-hidden hover:border-purple-500/30 transition-all group cursor-pointer ${
                    viewMode === "list" ? "flex items-center p-4 gap-4" : "p-5 flex flex-col"
                  }`}
                >
                  {viewMode === "grid" ? (
                    <>
                      <div className="flex items-start justify-between mb-3">
                        <span
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-medium ${
                            note.subject === "Programming"
                              ? "bg-blue-500/15 text-blue-400"
                              : note.subject === "Database"
                              ? "bg-purple-500/15 text-purple-400"
                              : "bg-emerald-500/15 text-emerald-400"
                          }`}
                        >
                          {note.subject}
                        </span>
                        <div className="relative">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveMenu(activeMenu === note.id ? null : note.id);
                            }}
                            className="p-1 rounded-lg text-white/30 hover:text-white/60 hover:bg-white/[0.06] transition-all"
                          >
                            <MoreVertical className="w-4 h-4" />
                          </button>
                          {activeMenu === note.id && (
                            <div className="absolute right-0 top-8 z-10 w-36 bg-[#1a1a2e] border border-white/[0.1] rounded-xl shadow-xl p-1">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDelete(note.id);
                                }}
                                className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-red-400 hover:bg-red-500/10 transition-all"
                              >
                                <Trash2 className="w-3 h-3" /> Delete
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                      <h3 className="text-base font-semibold text-white mb-1.5">{note.title}</h3>
                      <p className="text-xs text-white/40 mb-3 line-clamp-2">{note.content}</p>
                      {note.tags.length > 0 && (
                        <div className="flex items-center gap-1.5 flex-wrap mb-4">
                          {note.tags.map((tag) => (
                            <span
                              key={tag}
                              className="px-2 py-0.5 rounded-md bg-white/[0.04] text-[10px] text-white/40"
                            >
                              #{tag}
                            </span>
                          ))}
                        </div>
                      )}
                      <div className="mt-auto pt-3 border-t border-white/[0.06]">
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-[10px] text-white/30 flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            Updated {new Date(note.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                          </span>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleAiAction("summary", note);
                            }}
                            className="flex-1 h-9 flex items-center justify-center gap-1.5 rounded-xl bg-white/[0.04] text-[11px] text-white/50 hover:bg-purple-500/10 hover:text-purple-400 border border-white/[0.04] transition-all"
                          >
                            <Sparkles className="w-3.5 h-3.5" /> Summarize
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleAiAction("flashcards", note);
                            }}
                            className="flex-1 h-9 flex items-center justify-center gap-1.5 rounded-xl bg-white/[0.04] text-[11px] text-white/50 hover:bg-blue-500/10 hover:text-blue-400 border border-white/[0.04] transition-all"
                          >
                            <Layers className="w-3.5 h-3.5" /> Flashcards
                          </button>
                        </div>
                      </div>
                    </>
                  ) : (
                    <>
                      <span
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-medium shrink-0 ${
                          note.subject === "Programming"
                            ? "bg-blue-500/15 text-blue-400"
                            : note.subject === "Database"
                            ? "bg-purple-500/15 text-purple-400"
                            : "bg-emerald-500/15 text-emerald-400"
                        }`}
                      >
                        {note.subject}
                      </span>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-sm font-semibold text-white truncate">{note.title}</h3>
                        <p className="text-xs text-white/40 truncate">{note.topic}</p>
                      </div>
                      <span className="text-[10px] text-white/30 shrink-0">
                        {new Date(note.created_at).toLocaleDateString()}
                      </span>
                      <div className="relative shrink-0">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveMenu(activeMenu === note.id ? null : note.id);
                          }}
                          className="p-1 rounded-lg text-white/30 hover:text-white/60 hover:bg-white/[0.06] transition-all"
                        >
                          <MoreVertical className="w-4 h-4" />
                        </button>
                        {activeMenu === note.id && (
                          <div className="absolute right-0 top-8 z-10 w-36 bg-[#1a1a2e] border border-white/[0.1] rounded-xl shadow-xl p-1">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDelete(note.id);
                              }}
                              className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-red-400 hover:bg-red-500/10 transition-all"
                            >
                              <Trash2 className="w-3 h-3" /> Delete
                            </button>
                          </div>
                        )}
                      </div>
                    </>
                  )}
                </div>
              ))}

              {viewMode === "grid" && (
                <div className="border-2 border-dashed border-white/[0.08] rounded-2xl p-6 flex flex-col items-center justify-center text-center hover:border-purple-500/30 transition-all cursor-pointer min-h-[200px]">
                  <div className="w-12 h-12 rounded-2xl bg-purple-500/10 flex items-center justify-center mb-3">
                    <Upload className="w-5 h-5 text-purple-400" />
                  </div>
                  <p className="text-sm font-medium text-white mb-1">Drop your files here</p>
                  <p className="text-xs text-white/40 mb-2">
                    Upload PDFs or text files to generate AI study materials instantly
                  </p>
                  <p className="text-xs text-purple-400">Or browse files</p>
                </div>
              )}
            </div>
          ) : (
            <EmptyState
              icon={<FileText className="w-8 h-8 text-white/30" />}
              title="No notes yet"
              description="Create your first note or upload a PDF to get started."
              action={
                <Button size="sm" onClick={() => setShowCreateModal(true)}>
                  <Plus className="w-3.5 h-3.5" /> Create Note
                </Button>
              }
            />
          )}
        </div>
      </div>

      {/* Create Modal */}
      <Modal isOpen={showCreateModal} onClose={() => setShowCreateModal(false)} title="Create New Note">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-white/70 mb-1.5">Title</label>
            <input
              type="text"
              placeholder="Note title"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="w-full h-10 px-4 rounded-xl bg-white/[0.06] border border-white/[0.08] text-sm text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-purple-500/30 transition-all"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-white/70 mb-1.5">Subject</label>
            <select
              value={newSubject}
              onChange={(e) => setNewSubject(e.target.value)}
              className="w-full h-10 px-4 rounded-xl bg-white/[0.06] border border-white/[0.08] text-sm text-white focus:outline-none focus:ring-2 focus:ring-purple-500/30 transition-all"
            >
              <option value="">Select subject</option>
              {categories.map((cat) => (
                <option key={cat.name} value={cat.name}>
                  {cat.icon} {cat.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-white/70 mb-1.5">Topic</label>
            <input
              type="text"
              placeholder="e.g. Arrays and Linked Lists"
              value={newTopic}
              onChange={(e) => setNewTopic(e.target.value)}
              className="w-full h-10 px-4 rounded-xl bg-white/[0.06] border border-white/[0.08] text-sm text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-purple-500/30 transition-all"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-white/70 mb-1.5">Content</label>
            <textarea
              rows={6}
              maxLength={15000}
              placeholder="Paste your lecture content or type your notes..."
              value={newContent}
              onChange={(e) => setNewContent(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-white/[0.06] border border-white/[0.08] text-sm text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-purple-500/30 resize-none transition-all"
            />
            <div className="flex items-center justify-between mt-1.5">
              <span className="text-[11px] text-white/30">{newContent.trim().split(/\s+/).filter((w: string) => w).length.toLocaleString()} / 1,000 words</span>
            </div>
            {newContent.trim().split(/\s+/).filter((w: string) => w).length > 1000 && (
              <p className="text-[11px] text-red-400 mt-1">Content exceeds 1,000 words. Please shorten it.</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-white/70 mb-1.5">Tags (comma separated)</label>
            <input
              type="text"
              placeholder="e.g. data-structures, fundamentals"
              value={newTags}
              onChange={(e) => setNewTags(e.target.value)}
              className="w-full h-10 px-4 rounded-xl bg-white/[0.06] border border-white/[0.08] text-sm text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-purple-500/30 transition-all"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={() => setShowCreateModal(false)}>
              Cancel
            </Button>
            <Button size="sm" onClick={handleCreate} disabled={creating || !newTitle || !newSubject || newContent.trim().split(/\s+/).filter((w: string) => w).length > 3000}>
              {creating ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5" /> Create Note
                </>
              )}
            </Button>
          </div>
        </div>
      </Modal>

      {/* View Note Modal */}
      <Modal isOpen={viewNote !== null} onClose={() => setViewNote(null)} title={viewNote?.title}>
        {viewNote && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-white/[0.06] text-white/70">
                {viewNote.subject}
              </span>
              {viewNote.topic && (
                <span className="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-white/[0.06] text-white/50">
                  {viewNote.topic}
                </span>
              )}
              {viewNote.tags.length > 0 && (
                <div className="flex items-center gap-1.5 flex-wrap">
                  {viewNote.tags.map((tag) => (
                    <span key={tag} className="px-2 py-0.5 rounded-md bg-purple-500/10 text-[10px] text-purple-400">
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
            <div className="max-h-[50vh] overflow-y-auto rounded-xl bg-white/[0.03] border border-white/[0.06] p-4">
              <p className="text-sm text-white/80 whitespace-pre-wrap leading-relaxed">
                {viewNote.content || "No content yet."}
              </p>
            </div>
            <div className="flex items-center justify-between text-[11px] text-white/30">
              <span>
                Created {new Date(viewNote.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
              </span>
              <button
                onClick={() => {
                  setViewNote(null);
                  handleAiAction("summary", viewNote);
                }}
                className="flex items-center gap-1.5 px-3 h-8 rounded-lg bg-white/[0.04] text-[11px] text-purple-400 hover:bg-purple-500/10 border border-white/[0.04] transition-all"
              >
                <Sparkles className="w-3.5 h-3.5" /> Summarize
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}