"use client";

import { useState, useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { useAuth } from "@/components/AuthProvider";
import {
  ArrowLeft,
  Code,
  Users,
  MessageSquare,
  Star,
  Send,
  Loader2,
  Check,
  AlertTriangle,
  Lightbulb,
  BookOpen,
  Copy,
  CheckCircle,
  UserPlus,
  Trash2,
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
  created_at: string;
}

interface RoomMember {
  id: string;
  user_id: string;
  role: string;
  user_profiles: {
    first_name: string;
    last_name: string;
    email: string;
  };
}

interface RoomReview {
  id: string;
  reviewer_id: string;
  rating: number;
  comment: string;
  line_number: number | null;
  suggestion: string | null;
  created_at: string;
  user_profiles: {
    first_name: string;
    last_name: string;
  };
}

interface RoomMessage {
  id: string;
  user_id: string;
  message: string;
  created_at: string;
  user_profiles: {
    first_name: string;
    last_name: string;
  };
}

interface PendingInvite {
  id: string;
  invitee_id: string;
  status: string;
  created_at: string;
  user_profiles: {
    first_name: string;
    last_name: string;
    email: string;
  } | null;
}

interface User {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
}

export default function RoomDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const router = useRouter();

  const [room, setRoom] = useState<ReviewRoom | null>(null);
  const [members, setMembers] = useState<RoomMember[]>([]);
  const [pendingInvites, setPendingInvites] = useState<PendingInvite[]>([]);
  const [reviews, setReviews] = useState<RoomReview[]>([]);
  const [messages, setMessages] = useState<RoomMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"code" | "reviews" | "chat">("code");

  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [inviteSearch, setInviteSearch] = useState("");
  const [searchResults, setSearchResults] = useState<User[]>([]);
  const [searching, setSearching] = useState(false);

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewLineNumber, setReviewLineNumber] = useState("");
  const [reviewSuggestion, setReviewSuggestion] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  const [newMessage, setNewMessage] = useState("");
  const [sendingMessage, setSendingMessage] = useState(false);

  const [copiedCode, setCopiedCode] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const isHost = user?.id === room?.host_id;
  const isMember = members.some((m) => m.user_id === user?.id);

  useEffect(() => {
    fetchRoom();
  }, [id]);

  useEffect(() => {
    if (isMember) {
      const interval = setInterval(fetchMessages, 5000);
      return () => clearInterval(interval);
    }
  }, [isMember, id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const fetchRoom = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/review-rooms/${id}`);
      const data = await res.json();
      setRoom(data.room);
      setMembers(data.members || []);
      setReviews(data.reviews || []);
      setMessages(data.messages || []);

      if (user && data.room) {
        const isHost = data.room.host_id === user.id;
        const isMember = data.members?.some((m: { user_id: string }) => m.user_id === user.id);
        const isPublic = data.room.visibility === "public";

        if (!isHost && !isMember && !isPublic) {
          router.push("/dashboard/code-review");
          return;
        }

        if (isHost) {
          fetchPendingInvites();
        }
      }
    } catch {
      router.push("/dashboard/code-review");
    }
    setLoading(false);
  };

  const fetchPendingInvites = async () => {
    try {
      const res = await fetch(`/api/review-rooms/${id}/members?pending=true`);
      const data = await res.json();
      setPendingInvites(data.pending_invites || []);
    } catch {
      console.error("Failed to fetch pending invites");
    }
  };

  const fetchMessages = async () => {
    try {
      const res = await fetch(`/api/review-rooms/${id}/messages`);
      const data = await res.json();
      setMessages(data.messages || []);
    } catch {
      console.error("Failed to fetch messages");
    }
  };

  const handleSearchUsers = async (query: string) => {
    setInviteSearch(query);
    if (query.length < 2) {
      setSearchResults([]);
      return;
    }

    setSearching(true);
    try {
      const res = await fetch(`/api/review-rooms/search-users?q=${encodeURIComponent(query)}&exclude_room=${id}`);
      const data = await res.json();
      setSearchResults(data.users || []);
    } catch {
      setSearchResults([]);
    }
    setSearching(false);
  };

  const handleInviteUser = async (userId: string) => {
    if (!user) return;
    try {
      await fetch(`/api/review-rooms/${id}/members`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: userId, host_id: user.id }),
      });
      fetchRoom();
      setShowInviteModal(false);
      setInviteSearch("");
      setSearchResults([]);
    } catch {
      console.error("Failed to invite user");
    }
  };

  const handleSubmitReview = async () => {
    if (!user || !reviewComment) return;
    setSubmittingReview(true);

    try {
      const res = await fetch(`/api/review-rooms/${id}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reviewer_id: user.id,
          rating: reviewRating,
          comment: reviewComment,
          line_number: reviewLineNumber ? parseInt(reviewLineNumber) : null,
          suggestion: reviewSuggestion || null,
        }),
      });

      if (res.ok) {
        setReviewRating(5);
        setReviewComment("");
        setReviewLineNumber("");
        setReviewSuggestion("");
        setShowReviewModal(false);
        fetchRoom();
      }
    } catch {
      console.error("Failed to submit review");
    }
    setSubmittingReview(false);
  };

  const handleSendMessage = async () => {
    if (!user || !newMessage.trim()) return;
    setSendingMessage(true);

    try {
      const res = await fetch(`/api/review-rooms/${id}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: user.id, message: newMessage.trim() }),
      });

      if (res.ok) {
        setNewMessage("");
        fetchMessages();
      }
    } catch {
      console.error("Failed to send message");
    }
    setSendingMessage(false);
  };

  const handleCloseRoom = async () => {
    if (!user || !isHost) return;
    try {
      await fetch(`/api/review-rooms/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "closed", user_id: user.id }),
      });
      fetchRoom();
    } catch {
      console.error("Failed to close room");
    }
  };

  const handleDeleteRoom = async () => {
    if (!user || !isHost) return;
    if (!confirm("Are you sure you want to delete this room?")) return;
    try {
      await fetch(`/api/review-rooms/${id}?user_id=${user.id}`, { method: "DELETE" });
      router.push("/dashboard/code-review");
    } catch {
      console.error("Failed to delete room");
    }
  };

  const handleCopyCode = () => {
    if (room) {
      navigator.clipboard.writeText(room.code_content);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "error":
        return "bg-red-500/15 text-red-400 border-red-500/30";
      case "warning":
        return "bg-amber-500/15 text-amber-400 border-amber-500/30";
      default:
        return "bg-blue-500/15 text-blue-400 border-blue-500/30";
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 7) return "text-emerald-400";
    if (score >= 4) return "text-amber-400";
    return "text-red-400";
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-4rem)]">
        <Loader2 className="w-8 h-8 text-white/30 animate-spin" />
      </div>
    );
  }

  if (!room) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-4rem)]">
        <p className="text-white/50">Room not found</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto h-[calc(100vh-4rem)] flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between py-4 border-b border-white/[0.06]">
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.push("/dashboard/code-review")}
            className="p-2 rounded-lg hover:bg-white/[0.06] text-white/50 hover:text-white transition-all"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-xl font-bold text-white">{room.title}</h1>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${
                room.status === "open"
                  ? "bg-emerald-500/15 text-emerald-400"
                  : "bg-white/10 text-white/50"
              }`}>
                {room.status}
              </span>
            </div>
            <p className="text-sm text-white/40 mt-0.5">{room.description}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isMember && !showReviewModal && room.status === "open" && (
            <Button size="sm" onClick={() => setShowReviewModal(true)}>
              <Star className="w-3.5 h-3.5" /> Write Review
            </Button>
          )}
          {isHost && room.status === "open" && (
            <>
              <Button size="sm" variant="secondary" onClick={() => setShowInviteModal(true)} disabled={members.length >= 30}>
                <UserPlus className="w-3.5 h-3.5" /> Invite {members.length >= 30 && "(Full)"}
              </Button>
              <Button size="sm" variant="danger" onClick={handleDeleteRoom}>
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Main Area */}
      <div className="flex-1 flex overflow-hidden">

        {/* Left side: tabs + content */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Page Tabs */}
          <div className="flex items-center gap-1 px-4 py-2 border-b border-white/[0.06] bg-white/[0.02] shrink-0">
            <button
              onClick={() => setActiveTab("code")}
              className={`px-5 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === "code"
                  ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg shadow-purple-500/20"
                  : "text-white/50 hover:text-white/70 hover:bg-white/[0.06]"
              }`}
            >
              <Code className="w-4 h-4 inline mr-1.5" /> Code
            </button>
            <button
              onClick={() => setActiveTab("reviews")}
              className={`px-5 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === "reviews"
                  ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg shadow-purple-500/20"
                  : "text-white/50 hover:text-white/70 hover:bg-white/[0.06]"
              }`}
            >
              <Star className="w-4 h-4 inline mr-1.5" /> Reviews ({reviews.length})
            </button>
            <button
              onClick={() => setActiveTab("chat")}
              className={`px-5 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === "chat"
                  ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg shadow-purple-500/20"
                  : "text-white/50 hover:text-white/70 hover:bg-white/[0.06]"
              }`}
            >
              <MessageSquare className="w-4 h-4 inline mr-1.5" /> Chat ({messages.length})
            </button>
          </div>

          {/* Tab Content */}
          <div className="flex-1 overflow-y-auto p-6">
            <div className="max-w-5xl mx-auto">
          {/* Code Tab */}
          {activeTab === "code" && (
            <div className="space-y-6">
              <div className="bg-[#0a0a14] rounded-xl border border-white/[0.06] overflow-hidden">
                <div className="flex items-center justify-between px-4 py-2 bg-white/[0.03] border-b border-white/[0.06]">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-white/40">{room.language}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${
                      room.status === "open"
                        ? "bg-emerald-500/15 text-emerald-400"
                        : "bg-white/10 text-white/50"
                    }`}>{room.status}</span>
                  </div>
                  <button onClick={handleCopyCode} className="flex items-center gap-1.5 text-xs text-white/40 hover:text-white transition-all">
                    {copiedCode ? <><CheckCircle className="w-3.5 h-3.5" /> Copied!</> : <><Copy className="w-3.5 h-3.5" /> Copy</>}
                  </button>
                </div>
                <div className="overflow-auto max-h-[60vh]">
                  <pre className="p-6">
                    <code className="text-sm text-white/80 font-mono leading-relaxed">
                      {room.code_content.split("\n").map((line, i) => (
                        <div key={i} className="flex hover:bg-white/[0.02]">
                          <span className="w-10 text-right text-white/15 mr-4 select-none text-xs">{i + 1}</span>
                          <span>{line}</span>
                        </div>
                      ))}
                    </code>
                  </pre>
                </div>
              </div>

              {room.ai_analysis && (
                <div className="space-y-4">
                  <div className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-5">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                        <Code className="w-4 h-4 text-purple-400" /> AI Code Analysis
                      </h3>
                      <span className={`text-2xl font-bold ${getScoreColor(room.ai_analysis.score)}`}>
                        {room.ai_analysis.score}/10
                      </span>
                    </div>
                    <p className="text-sm text-white/60">{room.ai_analysis.correctness}</p>
                  </div>

                  {room.ai_analysis.issues.length > 0 && (
                    <div className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-5">
                      <h3 className="text-sm font-semibold text-white flex items-center gap-2 mb-3">
                        <AlertTriangle className="w-4 h-4 text-amber-400" /> Issues Found
                      </h3>
                      <div className="space-y-2">
                        {room.ai_analysis.issues.map((issue, i) => (
                          <div key={i} className={`p-3 rounded-lg border ${getSeverityColor(issue.severity)}`}>
                            <span className="text-xs font-medium">Line {issue.line}</span>
                            <p className="text-sm mt-1">{issue.description}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {room.ai_analysis.suggestions.length > 0 && (
                    <div className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-5">
                      <h3 className="text-sm font-semibold text-white flex items-center gap-2 mb-3">
                        <Lightbulb className="w-4 h-4 text-blue-400" /> Suggestions
                      </h3>
                      <div className="space-y-3">
                        {room.ai_analysis.suggestions.map((suggestion, i) => (
                          <div key={i} className="p-3 rounded-lg bg-blue-500/5 border border-blue-500/10">
                            <p className="text-sm text-white/70">{suggestion.description}</p>
                            {suggestion.improved_code && (
                              <pre className="mt-2 p-3 rounded bg-black/30 text-xs text-white/60 overflow-x-auto">{suggestion.improved_code}</pre>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {room.ai_analysis.bestPractices.length > 0 && (
                    <div className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-5">
                      <h3 className="text-sm font-semibold text-white flex items-center gap-2 mb-3">
                        <BookOpen className="w-4 h-4 text-emerald-400" /> Best Practices
                      </h3>
                      <ul className="space-y-2">
                        {room.ai_analysis.bestPractices.map((practice, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm text-white/60">
                            <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" /> {practice}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-5">
                    <h3 className="text-sm font-semibold text-white flex items-center gap-2 mb-2">
                      <BookOpen className="w-4 h-4 text-purple-400" /> Readability
                    </h3>
                    <p className="text-sm text-white/60">{room.ai_analysis.readability}</p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Reviews Tab */}
          {activeTab === "reviews" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-white">Peer Reviews</h2>
                {isMember && room.status === "open" && (
                  <Button size="sm" onClick={() => setShowReviewModal(true)}>
                    <Star className="w-3.5 h-3.5" /> Write Review
                  </Button>
                )}
              </div>

              {reviews.length > 0 ? (
                <div className="space-y-4">
                  {reviews.map((review) => (
                    <div key={review.id} className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-5">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-xs font-bold text-white shrink-0">
                            {review.user_profiles?.first_name?.[0]}{review.user_profiles?.last_name?.[0]}
                          </div>
                          <div>
                            {(() => {
                              const isAiReview = review.comment?.startsWith("🤖");
                              return (
                                <>
                                  <p className="text-sm font-medium text-white">
                                    {isAiReview ? "AI Code Review" : `${review.user_profiles?.first_name} ${review.user_profiles?.last_name}`}
                                  </p>
                                  <div className="flex items-center gap-2 mt-0.5">
                                    {isAiReview ? (
                                      <span className="px-1.5 py-0.5 rounded bg-purple-500/15 text-purple-400 text-[10px] font-medium">AI</span>
                                    ) : (
                                      <div className="flex items-center gap-0.5">
                                        {[1, 2, 3, 4, 5].map((star) => (
                                          <Star key={star} className={`w-3.5 h-3.5 ${star <= review.rating ? "fill-amber-400 text-amber-400" : "text-white/20"}`} />
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                </>
                              );
                            })()}
                          </div>
                        </div>
                        <span className="text-xs text-white/30 shrink-0">{new Date(review.created_at).toLocaleDateString()}</span>
                      </div>
                        <p className="text-sm text-white/70 whitespace-pre-line">{review.comment}</p>
                        {review.line_number && (
                          <p className="text-xs text-white/40 mt-2">Line {review.line_number}</p>
                        )}
                        {review.suggestion && (
                          <div className="mt-3 p-3 rounded-lg bg-emerald-500/5 border border-emerald-500/10">
                            <p className="text-xs text-emerald-400 font-medium mb-1">Suggestion:</p>
                            <p className="text-sm text-white/60">{review.suggestion}</p>
                          </div>
                        )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-16 bg-white/[0.02] border border-white/[0.06] rounded-xl">
                  <MessageSquare className="w-12 h-12 text-white/20 mx-auto mb-4" />
                  <p className="text-base text-white/40">No reviews yet</p>
                  <p className="text-sm text-white/30 mt-1">Be the first to review this code!</p>
                </div>
              )}
            </div>
          )}

          {/* Chat Tab */}
          {activeTab === "chat" && (
            <div className="flex flex-col h-[calc(100vh-20rem)]">
              <h2 className="text-lg font-semibold text-white mb-4">Discussion</h2>
              <div className="flex-1 overflow-y-auto space-y-3 mb-4 pr-2">
                {messages.length > 0 ? (
                  messages.map((msg) => (
                    <div key={msg.id} className={`flex gap-3 ${msg.user_id === user?.id ? "flex-row-reverse" : ""}`}>
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-xs font-bold text-white shrink-0">
                        {msg.user_profiles?.first_name?.[0]}{msg.user_profiles?.last_name?.[0]}
                      </div>
                      <div className={`max-w-[70%] rounded-xl px-4 py-2 ${msg.user_id === user?.id ? "bg-gradient-to-r from-blue-600 to-purple-600" : "bg-white/[0.06]"}`}>
                        <p className="text-xs text-white/50 mb-0.5">{msg.user_profiles?.first_name} {msg.user_profiles?.last_name}</p>
                        <p className="text-sm text-white/80">{msg.message}</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-16 bg-white/[0.02] border border-white/[0.06] rounded-xl">
                    <MessageSquare className="w-12 h-12 text-white/20 mx-auto mb-4" />
                    <p className="text-base text-white/40">No messages yet</p>
                    <p className="text-sm text-white/30 mt-1">Start the conversation!</p>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              <div className="flex items-center gap-2 bg-white/[0.03] border border-white/[0.06] rounded-xl p-3">
                <input
                  type="text"
                  placeholder="Type a message..."
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
                  className="flex-1 h-10 px-4 rounded-xl bg-white/[0.06] border border-white/[0.08] text-sm text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-purple-500/30 transition-all"
                  disabled={sendingMessage || !isMember}
                />
                <Button size="sm" onClick={handleSendMessage} disabled={!newMessage.trim() || sendingMessage || !isMember}>
                  {sendingMessage ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                </Button>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>

    {/* Right side: Members panel */}
    <div className="w-60 shrink-0 border-l border-white/[0.06] bg-white/[0.02] flex flex-col overflow-hidden">
      <div className="px-4 py-3 border-b border-white/[0.06] shrink-0">
        <h3 className="text-sm font-semibold text-white/70 flex items-center gap-2">
          <Users className="w-4 h-4" /> Members ({members.length + 1})
        </h3>
      </div>
      <div className="flex-1 overflow-y-auto p-3 space-y-1">
        {(() => {
          const hostMember = members.find(m => m.role === "host");
          const hostName = hostMember?.user_profiles?.first_name 
            ? `${hostMember.user_profiles.first_name} ${hostMember.user_profiles.last_name}`
            : "Host";
          const hostInitial = hostMember?.user_profiles?.first_name?.[0] || "H";
          return (
            <div className="flex items-center gap-2.5 px-3 py-2 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-yellow-500 to-orange-500 flex items-center justify-center text-[10px] font-bold text-white shrink-0">
                {hostInitial}
              </div>
              <div className="min-w-0">
                <p className="text-sm text-white/80 font-medium truncate">{hostName}</p>
                <p className="text-[10px] text-yellow-400/70">Host</p>
              </div>
            </div>
          );
        })()}
        {members.filter(m => m.role !== "host").map((member) => (
          <div key={member.id} className="flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-white/[0.04] transition-all">
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-[10px] font-bold text-white shrink-0">
              {member.user_profiles?.first_name?.[0]}{member.user_profiles?.last_name?.[0]}
            </div>
            <div className="min-w-0">
              <p className="text-sm text-white/70 truncate">{member.user_profiles?.first_name} {member.user_profiles?.last_name}</p>
              <p className="text-[10px] text-white/30">Member</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>

      {/* Invite Modal */}
      <Modal isOpen={showInviteModal} onClose={() => setShowInviteModal(false)} title="Invite User">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-white/70 mb-1.5">Search by email or name</label>
            <input
              type="text"
              placeholder="Search users..."
              value={inviteSearch}
              onChange={(e) => handleSearchUsers(e.target.value)}
              className="w-full h-10 px-4 rounded-xl bg-white/[0.06] border border-white/[0.08] text-sm text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-purple-500/30 transition-all"
            />
          </div>

          {searching && (
            <div className="flex justify-center py-4">
              <Loader2 className="w-6 h-6 text-white/30 animate-spin" />
            </div>
          )}

          {searchResults.length > 0 && (
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {searchResults.map((u) => (
                <div
                  key={u.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-white/[0.03] border border-white/[0.06]"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-xs font-bold text-white">
                      {u.first_name?.[0]}{u.last_name?.[0]}
                    </div>
                    <div>
                      <p className="text-sm text-white">{u.first_name} {u.last_name}</p>
                      <p className="text-xs text-white/40">{u.email}</p>
                    </div>
                  </div>
                  <Button size="sm" onClick={() => handleInviteUser(u.id)}>
                    Invite
                  </Button>
                </div>
              ))}
            </div>
          )}

          {inviteSearch.length >= 2 && !searching && searchResults.length === 0 && (
            <p className="text-center text-sm text-white/40 py-4">No users found</p>
          )}

          <div className="flex justify-end">
            <Button variant="ghost" size="sm" onClick={() => setShowInviteModal(false)}>
              Close
            </Button>
          </div>
        </div>
      </Modal>

      {/* Review Modal */}
      <Modal isOpen={showReviewModal} onClose={() => setShowReviewModal(false)} title="Write Review">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-white/70 mb-1.5">Rating</label>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  onClick={() => setReviewRating(star)}
                  className="p-1"
                >
                  <Star
                    className={`w-6 h-6 ${
                      star <= reviewRating
                        ? "fill-amber-400 text-amber-400"
                        : "text-white/20 hover:text-white/40"
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-white/70 mb-1.5">Comment *</label>
            <textarea
              rows={4}
              placeholder="Share your feedback on this code..."
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-white/[0.06] border border-white/[0.08] text-sm text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-purple-500/30 resize-none transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-white/70 mb-1.5">Line Number (optional)</label>
            <input
              type="number"
              placeholder="e.g. 15"
              value={reviewLineNumber}
              onChange={(e) => setReviewLineNumber(e.target.value)}
              className="w-full h-10 px-4 rounded-xl bg-white/[0.06] border border-white/[0.08] text-sm text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-purple-500/30 transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-white/70 mb-1.5">Suggestion (optional)</label>
            <textarea
              rows={2}
              placeholder="Suggest an improvement..."
              value={reviewSuggestion}
              onChange={(e) => setReviewSuggestion(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-white/[0.06] border border-white/[0.08] text-sm text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-purple-500/30 resize-none transition-all"
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={() => setShowReviewModal(false)}>
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={handleSubmitReview}
              disabled={submittingReview || !reviewComment}
            >
              {submittingReview ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <Check className="w-3.5 h-3.5" /> Submit Review
                </>
              )}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
