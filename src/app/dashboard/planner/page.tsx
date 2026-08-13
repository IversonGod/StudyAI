"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { useAuth } from "@/components/AuthProvider";
import {
  Calendar,
  Check,
  Plus,
  Trash2,
  Clock,
  BookOpen,
  Loader2,
  XCircle,
} from "lucide-react";

interface PlannerEntry {
  _id: string;
  user_id: string;
  user_email: string;
  title: string;
  date: string;
  time: string;
  period: "AM" | "PM";
  completed: boolean;
  created_at: string;
}

export default function PlannerPage() {
  const { user } = useAuth();
  const [entries, setEntries] = useState<PlannerEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [creating, setCreating] = useState(false);

  // Form state
  const [formDate, setFormDate] = useState("");
  const [formTime, setFormTime] = useState("09:00");
  const [formPeriod, setFormPeriod] = useState<"AM" | "PM">("AM");
  const [formTitle, setFormTitle] = useState("");

  useEffect(() => {
    fetchEntries();
  }, []);

  const isOlderThan24h = (dateStr: string, timeStr: string, period: string) => {
    const [h, m] = timeStr.split(":").map(Number);
    let hour24 = h;
    if (period === "PM" && h !== 12) hour24 = h + 12;
    if (period === "AM" && h === 12) hour24 = 0;
    const entryDate = new Date(`${dateStr}T${String(hour24).padStart(2, "0")}:${String(m).padStart(2, "0")}:00`);
    const now = new Date();
    return now.getTime() - entryDate.getTime() > 24 * 60 * 60 * 1000;
  };

  const autoDeleteOld = async (entriesList: PlannerEntry[]) => {
    if (!user) return;
    const toDelete = entriesList.filter(
      (e) => (e.completed || isPastDate(e.date)) && isOlderThan24h(e.date, e.time, e.period)
    );
    for (const entry of toDelete) {
      try {
        await fetch(`/api/planner?id=${entry._id}&user_id=${user.id}`, { method: "DELETE" });
      } catch {}
    }
    if (toDelete.length > 0) {
      setEntries((prev) => prev.filter((e) => !toDelete.find((d) => d._id === e._id)));
    }
  };

  const fetchEntries = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/planner?user_id=${user.id}`);
      const data = await res.json();
      if (data.entries) {
        setEntries(data.entries);
        autoDeleteOld(data.entries);
      }
    } catch {}
    setLoading(false);
  };

  const handleCreate = async () => {
    if (!formDate || !formTime || !formTitle || !user) return;
    if (formTitle.length > 100) return;
    setCreating(true);

    try {
      const res = await fetch("/api/planner", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: user.id,
          user_email: user.email || "",
          title: formTitle,
          date: formDate,
          time: formTime,
          period: formPeriod,
        }),
      });

      const data = await res.json();
      if (data.id) {
        const newEntry: PlannerEntry = {
          _id: data.id,
          user_id: user.id,
          user_email: user.email || "",
          title: formTitle,
          date: formDate,
          time: formTime,
          period: formPeriod,
          completed: false,
          created_at: new Date().toISOString(),
        };
        setEntries((prev) => [...prev, newEntry].sort((a, b) => {
          if (a.date === b.date) return a.time.localeCompare(b.time);
          return a.date.localeCompare(b.date);
        }));
        setShowCreateModal(false);
        setFormDate("");
        setFormTime("09:00");
        setFormPeriod("AM");
        setFormTitle("");
      }
    } catch (err) {
      console.error("Failed to create entry:", err);
    }
    setCreating(false);
  };

  const handleToggle = async (entry: PlannerEntry) => {
    if (!user) return;
    const newCompleted = !entry.completed;
    try {
      await fetch("/api/planner", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: entry._id, user_id: user.id, completed: newCompleted }),
      });
      setEntries((prev) =>
        prev.map((e) => (e._id === entry._id ? { ...e, completed: newCompleted } : e))
      );
    } catch (err) {
      console.error("Failed to toggle entry:", err);
    }
  };

  const handleDelete = async (id: string) => {
    if (!user?.id) return;
    if (!window.confirm("Are you sure you want to delete this study plan?")) return;
    try {
      const res = await fetch(`/api/planner?id=${id}&user_id=${user.id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        setEntries((prev) => prev.filter((e) => e._id !== id));
      }
    } catch (err) {
      console.error("Failed to delete entry:", err);
    }
  };

  const formatTime = (time: string, period: string) => {
    const [h, m] = time.split(":");
    const hour = parseInt(h);
    const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
    return `${displayHour}:${m || "00"} ${period}`;
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr + "T00:00:00");
    return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
  };

  const isToday = (dateStr: string) => {
    const today = new Date().toISOString().split("T")[0];
    return dateStr === today;
  };

  const isPastDate = (dateStr: string) => {
    const today = new Date().toISOString().split("T")[0];
    return dateStr < today;
  };

  const isTimePassed = (dateStr: string, timeStr: string, period: string) => {
    const [h, m] = timeStr.split(":").map(Number);
    let hour24 = h;
    if (period === "PM" && h !== 12) hour24 = h + 12;
    if (period === "AM" && h === 12) hour24 = 0;
    const entryDate = new Date(`${dateStr}T${String(hour24).padStart(2, "0")}:${String(m).padStart(2, "0")}:00`);
    return new Date().getTime() > entryDate.getTime();
  };

  const isMissed = (e: PlannerEntry) => !e.completed && (isPastDate(e.date) || (isToday(e.date) && isTimePassed(e.date, e.time, e.period)));

  const upcomingEntries = entries.filter((e) => !e.completed && !isPastDate(e.date) && !(isToday(e.date) && isTimePassed(e.date, e.time, e.period)));
  const todayEntries = entries.filter((e) => !e.completed && isToday(e.date) && !isTimePassed(e.date, e.time, e.period));
  const completedEntries = entries.filter((e) => e.completed);
  const missedEntries = entries.filter((e) => isMissed(e));

  const totalEntries = entries.length;
  const doneEntries = completedEntries.length;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Study Planner</h1>
          <p className="text-sm text-white/40 mt-1">Plan your study sessions with date and time.</p>
        </div>
        <Button size="sm" onClick={() => setShowCreateModal(true)}>
          <Plus className="w-3.5 h-3.5" /> Add Study Plan
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white/[0.03] border border-white/[0.06] rounded-2xl p-4 text-center">
          <Calendar className="w-5 h-5 text-purple-400 mx-auto mb-2" />
          <p className="text-lg font-bold text-white">{totalEntries}</p>
          <p className="text-xs text-white/40">Total Plans</p>
        </div>
        <div className="bg-white/[0.03] border border-white/[0.06] rounded-2xl p-4 text-center">
          <BookOpen className="w-5 h-5 text-blue-400 mx-auto mb-2" />
          <p className="text-lg font-bold text-white">{todayEntries.length}</p>
          <p className="text-xs text-white/40">Today</p>
        </div>
        <div className="bg-white/[0.03] border border-white/[0.06] rounded-2xl p-4 text-center">
          <Clock className="w-5 h-5 text-emerald-400 mx-auto mb-2" />
          <p className="text-lg font-bold text-white">{doneEntries}/{totalEntries}</p>
          <p className="text-xs text-white/40">Completed</p>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-8 h-8 border-2 border-white/20 border-t-purple-500 rounded-full animate-spin" />
        </div>
      ) : entries.length > 0 ? (
        <div className="space-y-6">
          {/* Today */}
          {todayEntries.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-white/70 mb-3">Today</h2>
              <div className="space-y-2">
                {todayEntries.map((entry) => (
                  <div
                    key={entry._id}
                    className={`flex items-center gap-3 p-4 rounded-xl border transition-all ${
                      entry.completed
                        ? "bg-emerald-500/5 border-emerald-500/20"
                        : "bg-white/[0.03] border-white/[0.06] hover:border-purple-500/30"
                    }`}
                  >
                    <button
                      onClick={() => handleToggle(entry)}
                      className={`w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 transition-all ${
                        entry.completed
                          ? "bg-emerald-500 border-emerald-500"
                          : "border-white/20 hover:border-purple-500/50"
                      }`}
                    >
                      {entry.completed && <Check className="w-3.5 h-3.5 text-white" />}
                    </button>
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-medium truncate ${entry.completed ? "text-emerald-400 line-through" : "text-white"}`}>
                        {entry.title}
                      </p>
                      <p className="text-xs text-white/40">{formatTime(entry.time, entry.period)}</p>
                    </div>
                    <span className="text-xs text-purple-400 font-medium shrink-0">{formatDate(entry.date)}</span>
                    <button
                      onClick={() => handleDelete(entry._id)}
                      className="p-1.5 rounded-lg hover:bg-red-500/10 transition-all shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5 text-red-400" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Upcoming */}
          {upcomingEntries.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-white/70 mb-3">Upcoming</h2>
              <div className="space-y-2">
                {upcomingEntries.filter((e) => !isToday(e.date)).map((entry) => (
                  <div
                    key={entry._id}
                    className="flex items-center gap-3 p-4 rounded-xl bg-white/[0.03] border border-white/[0.06] hover:border-purple-500/30 transition-all"
                  >
                    <button
                      onClick={() => handleToggle(entry)}
                      className="w-6 h-6 rounded-lg border border-white/20 flex items-center justify-center shrink-0 hover:border-purple-500/50 transition-all"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-white truncate">{entry.title}</p>
                      <p className="text-xs text-white/40">{formatTime(entry.time, entry.period)}</p>
                    </div>
                    <span className="text-xs text-purple-400 font-medium shrink-0">{formatDate(entry.date)}</span>
                    <button
                      onClick={() => handleDelete(entry._id)}
                      className="p-1.5 rounded-lg hover:bg-red-500/10 transition-all shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5 text-red-400" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Missed */}
          {missedEntries.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-red-400/70 mb-3">Missed</h2>
              <div className="space-y-2">
                {missedEntries.map((entry) => (
                  <div
                    key={entry._id}
                    className="flex items-center gap-3 p-4 rounded-xl bg-red-500/5 border border-red-500/20 transition-all"
                  >
                    <div className="w-6 h-6 rounded-lg bg-red-500/20 flex items-center justify-center shrink-0">
                      <XCircle className="w-3.5 h-3.5 text-red-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-red-400/80 truncate">{entry.title}</p>
                      <p className="text-xs text-white/30">{formatTime(entry.time, entry.period)}</p>
                    </div>
                    <span className="text-xs text-red-400/60 font-medium shrink-0">{formatDate(entry.date)}</span>
                    <button
                      onClick={() => handleDelete(entry._id)}
                      className="p-1.5 rounded-lg hover:bg-red-500/10 transition-all shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5 text-red-400" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Completed */}
          {completedEntries.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-white/70 mb-3">Completed</h2>
              <div className="space-y-2">
                {completedEntries.map((entry) => (
                  <div
                    key={entry._id}
                    className="flex items-center gap-3 p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/20 transition-all"
                  >
                    <button
                      onClick={() => handleToggle(entry)}
                      className="w-6 h-6 rounded-lg bg-emerald-500 border border-emerald-500 flex items-center justify-center shrink-0 transition-all"
                    >
                      <Check className="w-3.5 h-3.5 text-white" />
                    </button>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-emerald-400 line-through truncate">{entry.title}</p>
                      <p className="text-xs text-white/30">{formatTime(entry.time, entry.period)}</p>
                    </div>
                    <span className="text-xs text-emerald-400/60 font-medium shrink-0">{formatDate(entry.date)}</span>
                    <button
                      onClick={() => handleDelete(entry._id)}
                      className="p-1.5 rounded-lg hover:bg-red-500/10 transition-all shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5 text-red-400" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <EmptyState
          icon={<Calendar className="w-8 h-8 text-white/30" />}
          title="No study plans yet"
          description="Create your first study plan to organize your sessions."
          action={
            <Button size="sm" onClick={() => setShowCreateModal(true)}>
              <Plus className="w-3.5 h-3.5" /> Add Study Plan
            </Button>
          }
        />
      )}

      {/* Create Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowCreateModal(false)} />
          <div className="relative w-full max-w-md bg-[#0a0a12] border border-white/[0.08] rounded-2xl p-6 space-y-4">
            <h2 className="text-lg font-bold text-white">Add Study Plan</h2>

            <div>
              <label className="block text-sm font-medium text-white/70 mb-1.5">Study Date</label>
              <input
                type="date"
                value={formDate}
                onChange={(e) => setFormDate(e.target.value)}
                min={new Date().toISOString().split("T")[0]}
                className="w-full h-10 px-4 rounded-xl bg-white/[0.06] border border-white/[0.08] text-sm text-white focus:outline-none focus:ring-2 focus:ring-purple-500/30 transition-all"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-white/70 mb-1.5">Study Time</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="00:00"
                  maxLength={5}
                  value={formTime}
                  onChange={(e) => {
                    const raw = e.target.value.replace(/[^0-9]/g, "");
                    let formatted = "";
                    if (raw.length <= 2) {
                      formatted = raw;
                    } else {
                      formatted = raw.slice(0, 2) + ":" + raw.slice(2, 4);
                    }
                    setFormTime(formatted);
                  }}
                  onBlur={() => {
                    const parts = formTime.split(":");
                    if (parts.length === 2) {
                      const h = Math.min(Math.max(parseInt(parts[0]) || 1, 1), 12);
                      const m = Math.min(Math.max(parseInt(parts[1]) || 0, 0), 59);
                      setFormTime(`${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`);
                    }
                  }}
                  className="flex-1 h-10 px-4 rounded-xl bg-white/[0.06] border border-white/[0.08] text-sm text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-purple-500/30 transition-all"
                />
                <div className="flex">
                  <button
                    onClick={() => setFormPeriod("AM")}
                    className={`h-10 px-4 rounded-l-xl text-sm font-medium border transition-all ${
                      formPeriod === "AM"
                        ? "bg-purple-500/15 text-purple-400 border-purple-500/30"
                        : "bg-white/[0.04] text-white/40 border-white/[0.06] hover:bg-white/[0.06]"
                    }`}
                  >
                    AM
                  </button>
                  <button
                    onClick={() => setFormPeriod("PM")}
                    className={`h-10 px-4 rounded-r-xl text-sm font-medium border border-l-0 transition-all ${
                      formPeriod === "PM"
                        ? "bg-purple-500/15 text-purple-400 border-purple-500/30"
                        : "bg-white/[0.04] text-white/40 border-white/[0.06] hover:bg-white/[0.06]"
                    }`}
                  >
                    PM
                  </button>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-white/70 mb-1.5">What do you want to study?</label>
              <input
                type="text"
                maxLength={100}
                placeholder="e.g. Data Structures, SQL Queries, Networking Basics"
                value={formTitle}
                onChange={(e) => setFormTitle(e.target.value)}
                className="w-full h-10 px-4 rounded-xl bg-white/[0.06] border border-white/[0.08] text-sm text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-purple-500/30 transition-all"
              />
              <span className="text-[11px] text-white/30 mt-1 block">{formTitle.length}/100 characters</span>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="ghost" size="sm" onClick={() => setShowCreateModal(false)}>
                Cancel
              </Button>
              <Button size="sm" onClick={handleCreate} disabled={creating || !formDate || !formTime || !formTitle}>
                {creating ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <Plus className="w-3.5 h-3.5" /> Add Plan
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}