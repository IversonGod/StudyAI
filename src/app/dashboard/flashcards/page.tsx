"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { EmptyState } from "@/components/ui/EmptyState";
import { useAuth } from "@/components/AuthProvider";
import { generateFlashcards } from "@/lib/gemini";
import {
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2,
  Brain,
  ThumbsUp,
  ThumbsDown,
  Minus,
  Loader2,
  FileText,
} from "lucide-react";

interface Flashcard {
  front: string;
  back: string;
}

interface FlashcardSet {
  _id: string;
  user_id: string;
  user_email: string;
  title: string;
  subject: string;
  difficulty: "easy" | "medium" | "hard";
  note_id?: string;
  cards: Flashcard[];
  created_at: string;
}

interface Note {
  id: string;
  title: string;
  subject: string;
  content: string;
}

export default function FlashcardsPage() {
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const noteId = searchParams.get("noteId");
  const noteTitle = searchParams.get("noteTitle");
  const noteSubject = searchParams.get("noteSubject");
  const noteContent = searchParams.get("noteContent");

  const [flashcardSets, setFlashcardSets] = useState<FlashcardSet[]>([]);
  const [selectedSet, setSelectedSet] = useState<FlashcardSet | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [studiedCount, setStudiedCount] = useState(0);
  const [difficulty, setDifficulty] = useState<"easy" | "medium" | "hard" | null>(null);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  // Create modal
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [notes, setNotes] = useState<Note[]>([]);
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);
  const [customTitle, setCustomTitle] = useState("");
  const [customSubject, setCustomSubject] = useState("");
  const [customContent, setCustomContent] = useState("");
  const [customDifficulty, setCustomDifficulty] = useState<"easy" | "medium" | "hard">("medium");

  useEffect(() => {
    fetchFlashcards();
    fetchNotes();

    // If redirected from notes page with note data
    if (noteId && noteTitle && noteSubject && noteContent) {
      const note: Note = {
        id: noteId,
        title: decodeURIComponent(noteTitle),
        subject: decodeURIComponent(noteSubject),
        content: decodeURIComponent(noteContent),
      };
      setSelectedNote(note);
      setCustomTitle(`Flashcards: ${note.title}`);
      setCustomSubject(note.subject);
      setCustomContent(note.content);
      setShowCreateModal(true);
      window.history.replaceState({}, "", "/dashboard/flashcards");
    }
  }, []);

  const fetchFlashcards = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/flashcards?user_id=${user.id}`);
      const data = await res.json();
      if (data.flashcards) {
        setFlashcardSets(data.flashcards);
      }
    } catch {}
    setLoading(false);
  };

  const fetchNotes = async () => {
    try {
      const res = await fetch("/api/notes", {
        headers: { "x-user-id": user?.id || "" },
      });
      const data = await res.json();
      if (data.notes) {
        setNotes(data.notes);
      }
    } catch {}
  };

  const handleCreate = async () => {
    if (!customTitle || !customContent || !user) return;
    const wc = customContent.trim().split(/\s+/).filter((w: string) => w).length;
    if (wc > 3000) return;
    setCreating(true);

    try {
      const cards = await generateFlashcards(
        customContent,
        user.email,
        "",
        customDifficulty
      );

      if (!cards || cards.length === 0) {
        setCreating(false);
        return;
      }

      const res = await fetch("/api/flashcards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: user.id,
          user_email: user.email || "",
          title: customTitle,
          subject: customSubject,
          difficulty: customDifficulty,
          note_id: selectedNote?.id,
          cards,
        }),
      });

      const data = await res.json();
      if (data.id) {
        const newSet: FlashcardSet = {
          _id: data.id,
          user_id: user.id,
          user_email: user.email || "",
          title: customTitle,
          subject: customSubject,
          difficulty: customDifficulty,
          note_id: selectedNote?.id,
          cards,
          created_at: new Date().toISOString(),
        };
        setFlashcardSets((prev) => [newSet, ...prev]);
        setSelectedSet(newSet);
        setCurrentIndex(0);
        setFlipped(false);
        setStudiedCount(0);
      }

      setShowCreateModal(false);
      setCustomTitle("");
      setCustomContent("");
      setSelectedNote(null);
    } catch {}
    setCreating(false);
  };

  const handleDelete = async (id: string) => {
    if (!user?.id) return;
    if (!window.confirm("Are you sure you want to delete this flashcard set?")) return;
    try {
      const res = await fetch(`/api/flashcards?id=${id}&user_id=${user.id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        setFlashcardSets((prev) => prev.filter((s) => s._id !== id));
        if (selectedSet?._id === id) {
          setSelectedSet(null);
        }
      }
    } catch (err) {
      console.error("Failed to delete flashcard:", err);
    }
  };

  const handleSelectNote = (note: Note) => {
    setSelectedNote(note);
    setCustomTitle(`Flashcards: ${note.title}`);
    setCustomSubject(note.subject);
    setCustomContent(note.content);
  };

  const wordCount = customContent ? customContent.trim().split(/\s+/).filter((w: string) => w).length : 0;
  const getExpectedCards = (wc: number): string => {
    if (wc <= 100) return "5";
    if (wc <= 500) return "10–15";
    if (wc <= 1000) return "15–30";
    return "30–50";
  };

  const handleNext = () => {
    if (!selectedSet) return;
    setFlipped(false);
    setDifficulty(null);
    if (currentIndex < selectedSet.cards.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setStudiedCount((p) => p + 1);
    }
  };

  const handlePrev = () => {
    setFlipped(false);
    setDifficulty(null);
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const handleDifficulty = (d: "easy" | "medium" | "hard") => {
    setDifficulty(d);
    setTimeout(handleNext, 400);
  };

  const startStudying = (set: FlashcardSet) => {
    setSelectedSet(set);
    setCurrentIndex(0);
    setFlipped(false);
    setStudiedCount(0);
    setDifficulty(null);
  };

  // Study mode
  if (selectedSet && selectedSet.cards.length > 0) {
    const card = selectedSet.cards[currentIndex];
    const progress = ((currentIndex + 1) / selectedSet.cards.length) * 100;

    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <button onClick={() => setSelectedSet(null)} className="text-sm text-purple-400 hover:text-purple-300 mb-1">
              ← Back to all sets
            </button>
            <h1 className="text-2xl font-bold text-white">{selectedSet.title}</h1>
            <p className="text-sm text-white/40 mt-1">{selectedSet.subject}</p>
          </div>
          <Button variant="secondary" size="sm" onClick={() => { setCurrentIndex(0); setStudiedCount(0); }}>
            <RotateCcw className="w-3.5 h-3.5" /> Restart
          </Button>
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-white/40">Card {currentIndex + 1} of {selectedSet.cards.length}</span>
            <span className="text-xs text-white/40">{Math.round(progress)}% complete</span>
          </div>
          <div className="h-1.5 bg-white/[0.06] rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-blue-600 to-purple-600 rounded-full transition-all" style={{ width: `${progress}%` }} />
          </div>
        </div>

        <div className="cursor-pointer" onClick={() => setFlipped(!flipped)} style={{ perspective: "1000px" }}>
          <div className="relative w-full min-h-[350px] transition-transform duration-500" style={{ transformStyle: "preserve-3d", transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)" }}>
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-blue-600/10 to-purple-600/10 border border-white/[0.08] p-8 flex flex-col items-center justify-center text-center" style={{ backfaceVisibility: "hidden" }}>
              <span className="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-purple-500/15 text-purple-400 mb-4">{selectedSet.subject}</span>
              <h2 className="text-xl font-bold text-white mb-4">{card.front}</h2>
              <p className="text-xs text-white/30">Click to reveal answer</p>
            </div>
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-purple-600/10 to-pink-600/10 border border-purple-500/20 p-8 flex flex-col items-center justify-center text-center" style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}>
              <span className="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-blue-500/15 text-blue-400 mb-4">Answer</span>
              <p className="text-base text-white/80 leading-relaxed">{card.back}</p>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-center gap-3">
          <button onClick={() => handleDifficulty("hard")} disabled={!flipped} className={`flex items-center gap-2 h-10 px-5 rounded-xl text-sm font-medium transition-all ${difficulty === "hard" ? "bg-red-500/20 text-red-400 border border-red-500/30" : flipped ? "bg-white/[0.06] text-white/50 border border-white/[0.08] hover:bg-red-500/10 hover:text-red-400" : "bg-white/[0.03] text-white/20 border border-white/[0.04] cursor-not-allowed"}`}>
            <ThumbsDown className="w-4 h-4" /> Hard
          </button>
          <button onClick={() => handleDifficulty("medium")} disabled={!flipped} className={`flex items-center gap-2 h-10 px-5 rounded-xl text-sm font-medium transition-all ${difficulty === "medium" ? "bg-amber-500/20 text-amber-400 border border-amber-500/30" : flipped ? "bg-white/[0.06] text-white/50 border border-white/[0.08] hover:bg-amber-500/10 hover:text-amber-400" : "bg-white/[0.03] text-white/20 border border-white/[0.04] cursor-not-allowed"}`}>
            <Minus className="w-4 h-4" /> Good
          </button>
          <button onClick={() => handleDifficulty("easy")} disabled={!flipped} className={`flex items-center gap-2 h-10 px-5 rounded-xl text-sm font-medium transition-all ${difficulty === "easy" ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30" : flipped ? "bg-white/[0.06] text-white/50 border border-white/[0.08] hover:bg-emerald-500/10 hover:text-emerald-400" : "bg-white/[0.03] text-white/20 border border-white/[0.04] cursor-not-allowed"}`}>
            <ThumbsUp className="w-4 h-4" /> Easy
          </button>
        </div>

        <div className="flex items-center justify-between">
          <button onClick={handlePrev} disabled={currentIndex === 0} className="flex items-center gap-2 h-10 px-4 rounded-xl bg-white/[0.06] border border-white/[0.08] text-sm text-white/50 hover:bg-white/[0.1] transition-all disabled:opacity-30">
            <ChevronLeft className="w-4 h-4" /> Previous
          </button>
          <div className="flex items-center gap-1.5">
            {selectedSet.cards.map((_, i) => (
              <div key={i} className={`w-2 h-2 rounded-full transition-all ${i === currentIndex ? "bg-purple-500" : i < currentIndex ? "bg-purple-500/40" : "bg-white/10"}`} />
            ))}
          </div>
          <button onClick={handleNext} disabled={currentIndex === selectedSet.cards.length - 1} className="flex items-center gap-2 h-10 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-sm text-white font-medium hover:from-blue-700 hover:to-purple-700 transition-all disabled:opacity-30">
            Next <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  // List mode
  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Flashcards</h1>
          <p className="text-sm text-white/40 mt-1">Study and memorize key concepts effectively.</p>
        </div>
        <Button size="sm" onClick={() => setShowCreateModal(true)}>
          <Plus className="w-3.5 h-3.5" /> Create Flashcards
        </Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-8 h-8 border-2 border-white/20 border-t-purple-500 rounded-full animate-spin" />
        </div>
      ) : flashcardSets.length > 0 ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {flashcardSets.map((set) => (
            <div key={set._id} className="bg-white/[0.03] border border-white/[0.06] rounded-2xl p-5 hover:border-purple-500/30 transition-all group flex flex-col">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-1.5">
                  <span className={`px-2.5 py-1 rounded-lg text-[11px] font-medium ${set.subject === "Programming" ? "bg-blue-500/15 text-blue-400" : set.subject === "Database" ? "bg-purple-500/15 text-purple-400" : "bg-emerald-500/15 text-emerald-400"}`}>
                    {set.subject}
                  </span>
                  <span className={`px-2 py-1 rounded-lg text-[10px] font-medium ${set.difficulty === "easy" ? "bg-emerald-500/10 text-emerald-400" : set.difficulty === "hard" ? "bg-red-500/10 text-red-400" : "bg-amber-500/10 text-amber-400"}`}>
                    {set.difficulty || "medium"}
                  </span>
                </div>
                <button onClick={() => handleDelete(set._id)} className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded-lg hover:bg-red-500/10">
                  <Trash2 className="w-3 h-3 text-red-400" />
                </button>
              </div>
              <h3 className="text-sm font-semibold text-white mb-1">{set.title}</h3>
              <p className="text-xs text-white/40 mb-3">{set.cards.length} cards</p>
              <p className="text-[10px] text-white/30 mb-4">{set.user_email}</p>
              <div className="mt-auto pt-3 border-t border-white/[0.06]">
                <button onClick={() => startStudying(set)} className="w-full h-9 flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-[11px] text-white font-medium hover:from-blue-700 hover:to-purple-700 transition-all">
                  <Brain className="w-3.5 h-3.5" /> Study Now
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<Brain className="w-8 h-8 text-white/30" />}
          title="No flashcard sets yet"
          description="Create your first flashcard set from a note or write your own."
          action={
            <Button size="sm" onClick={() => setShowCreateModal(true)}>
              <Plus className="w-3.5 h-3.5" /> Create Flashcards
            </Button>
          }
        />
      )}

      {/* Create Modal */}
      <Modal isOpen={showCreateModal} onClose={() => setShowCreateModal(false)} title="Create Flashcards">
        <div className="space-y-4">
          {notes.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-white/70 mb-1.5">Choose from your notes</label>
              <div className="max-h-40 overflow-y-auto space-y-2">
                {notes.map((note) => (
                  <button
                    key={note.id}
                    onClick={() => handleSelectNote(note)}
                    className={`w-full text-left p-3 rounded-xl border transition-all ${selectedNote?.id === note.id ? "bg-purple-500/10 border-purple-500/30" : "bg-white/[0.04] border-white/[0.06] hover:bg-white/[0.06]"}`}
                  >
                    <div className="flex items-center gap-2">
                      <FileText className="w-3.5 h-3.5 text-white/40" />
                      <span className="text-xs text-white font-medium">{note.title}</span>
                      <span className="text-[10px] text-white/30">• {note.subject}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-white/70 mb-1.5">Title</label>
            <input
              type="text"
              placeholder="Flashcard set title"
              value={customTitle}
              onChange={(e) => setCustomTitle(e.target.value)}
              className="w-full h-10 px-4 rounded-xl bg-white/[0.06] border border-white/[0.08] text-sm text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-purple-500/30 transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-white/70 mb-1.5">Subject</label>
            <select
              value={customSubject}
              onChange={(e) => setCustomSubject(e.target.value)}
              className="w-full h-10 px-4 rounded-xl bg-white/[0.06] border border-white/[0.08] text-sm text-white focus:outline-none focus:ring-2 focus:ring-purple-500/30 transition-all"
            >
              <option value="">Select subject</option>
              <option value="Programming">Programming</option>
              <option value="Database">Database</option>
              <option value="Networking">Networking</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-white/70 mb-1.5">Difficulty</label>
            <div className="flex gap-2">
              {(["easy", "medium", "hard"] as const).map((d) => (
                <button
                  key={d}
                  onClick={() => setCustomDifficulty(d)}
                  className={`flex-1 h-10 rounded-xl text-sm font-medium capitalize transition-all border ${
                    customDifficulty === d
                      ? d === "easy"
                        ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                        : d === "medium"
                        ? "bg-amber-500/15 text-amber-400 border-amber-500/30"
                        : "bg-red-500/15 text-red-400 border-red-500/30"
                      : "bg-white/[0.04] text-white/40 border-white/[0.06] hover:bg-white/[0.06]"
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-white/70 mb-1.5">Content (paste note content)</label>
            <textarea
              rows={4}
              maxLength={15000}
              placeholder="Paste your note content here..."
              value={customContent}
              onChange={(e) => setCustomContent(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-white/[0.06] border border-white/[0.08] text-sm text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-purple-500/30 resize-none transition-all"
            />
            <div className="flex items-center justify-between mt-1.5">
              <span className="text-[11px] text-white/30">{wordCount.toLocaleString()} / 3,000 words</span>
              {wordCount > 0 && (
                <span className="text-[11px] text-purple-400">Generates {getExpectedCards(wordCount)} flashcards</span>
              )}
            </div>
            {wordCount > 3000 && (
              <p className="text-[11px] text-red-400 mt-1">Content exceeds 3,000 words. Please shorten it.</p>
            )}
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={() => { setShowCreateModal(false); setSelectedNote(null); }}>
              Cancel
            </Button>
            <Button size="sm" onClick={handleCreate} disabled={creating || !customTitle || !customContent || wordCount > 3000}>
              {creating ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <Brain className="w-3.5 h-3.5" /> Generate Flashcards
                </>
              )}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}