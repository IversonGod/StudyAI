"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Avatar } from "@/components/ui/Avatar";
import { useAuth } from "@/components/AuthProvider";
import { Trophy, Medal, Crown, User, Loader2 } from "lucide-react";

type Difficulty = "beginner" | "coding" | "advanced";

interface LeaderboardEntry {
  id: string;
  emailadd: string;
  language: string;
  points: number;
}

const DIFFICULTIES: { id: Difficulty; label: string; icon: string }[] = [
  { id: "beginner", label: "Beginner", icon: "🌱" },
  { id: "coding", label: "Coding", icon: "💻" },
  { id: "advanced", label: "Advanced", icon: "⚡" },
];

export default function LeaderboardPage() {
  const { user } = useAuth();
  const [difficulty, setDifficulty] = useState<Difficulty>("beginner");
  const [data, setData] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/leaderboard?difficulty=${difficulty}`)
      .then((r) => r.ok ? r.json() : [])
      .then((d) => setData(d))
      .catch(() => setData([]))
      .finally(() => setLoading(false));
  }, [difficulty]);

  const top3 = data.slice(0, 3);
  const rest = data.slice(3);

  const getMedal = (i: number) => {
    if (i === 0) return { icon: Crown, color: "text-amber-400", bg: "from-amber-500/20 to-orange-500/20", border: "border-amber-400/30" };
    if (i === 1) return { icon: Medal, color: "text-gray-300", bg: "from-gray-400/20 to-gray-500/20", border: "border-gray-400/20" };
    return { icon: Medal, color: "text-orange-400", bg: "from-orange-500/20 to-amber-500/20", border: "border-orange-400/20" };
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Leaderboard</h1>
        <p className="text-sm text-white/40 mt-1">Typing combat rankings — only players who have played appear here.</p>
      </div>

      <div className="flex gap-2">
        {DIFFICULTIES.map((d) => (
          <button key={d.id} onClick={() => setDifficulty(d.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all ${
              difficulty === d.id
                ? "bg-cyan-500/20 border border-cyan-500/30 text-cyan-400"
                : "bg-white/[0.04] border border-white/[0.06] text-white/40 hover:text-white/60 hover:bg-white/[0.06]"
            }`}>
            <span>{d.icon}</span>
            <span>{d.label}</span>
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-6 h-6 text-white/30 animate-spin" />
        </div>
      ) : data.length === 0 ? (
        <Card className="p-10 text-center">
          <User className="w-10 h-10 text-white/20 mx-auto mb-3" />
          <p className="text-white/40 text-sm">No players yet in {difficulty} mode.</p>
          <p className="text-white/20 text-xs mt-1">Play a game to appear on the leaderboard!</p>
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-3 gap-4">
            {top3.length === 3
              ? [top3[1], top3[0], top3[2]].map((entry, i) => {
                  const m = getMedal(i);
                  const displayName = entry.emailadd.split("@")[0];
                  const isYou = entry.emailadd === user?.email;
                  return (
                    <Card key={entry.id} className={`p-5 text-center ${i === 1 ? "border-amber-400/20" : ""} ${isYou ? "ring-1 ring-cyan-500/30" : ""}`}>
                      <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${m.bg} flex items-center justify-center mx-auto mb-2`}>
                        <m.icon className={`w-6 h-6 ${m.color}`} />
                      </div>
                      <p className="text-xs text-white/40 mb-1">#{i === 0 ? 2 : i === 1 ? 1 : 3}</p>
                      <Avatar name={isYou ? "You" : displayName} size="sm" className="mx-auto mb-2" />
                      <p className="text-sm font-semibold text-white">{isYou ? "You" : displayName}</p>
                      <p className="text-lg font-bold text-amber-400">{entry.points} pts</p>
                      <Badge variant="info" size="sm" className="mt-1">{entry.language}</Badge>
                    </Card>
                  );
                })
              : top3.map((entry, i) => {
                  const m = getMedal(i);
                  const displayName = entry.emailadd.split("@")[0];
                  const isYou = entry.emailadd === user?.email;
                  return (
                    <Card key={entry.id} className={`p-5 text-center ${i === 0 ? "border-amber-400/20" : ""} ${isYou ? "ring-1 ring-cyan-500/30" : ""}`}>
                      <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${m.bg} flex items-center justify-center mx-auto mb-2`}>
                        <m.icon className={`w-6 h-6 ${m.color}`} />
                      </div>
                      <p className="text-xs text-white/40 mb-1">#{i + 1}</p>
                      <Avatar name={isYou ? "You" : displayName} size="sm" className="mx-auto mb-2" />
                      <p className="text-sm font-semibold text-white">{isYou ? "You" : displayName}</p>
                      <p className="text-lg font-bold text-amber-400">{entry.points} pts</p>
                      <Badge variant="info" size="sm" className="mt-1">{entry.language}</Badge>
                    </Card>
                  );
                })}
          </div>

          {rest.length > 0 && (
            <Card className="overflow-hidden">
              <div className="p-4 border-b border-white/[0.06]">
                <h2 className="text-sm font-semibold text-white">All Rankings</h2>
              </div>
              <div>
                {rest.map((entry, i) => {
                  const rank = i + 4;
                  const displayName = entry.emailadd.split("@")[0];
                  const isYou = entry.emailadd === user?.email;
                  return (
                    <div key={entry.id}
                      className={`flex items-center gap-4 px-4 py-3 border-b border-white/[0.04] last:border-0 transition-colors ${isYou ? "bg-cyan-500/5" : "hover:bg-white/[0.02]"}`}>
                      <span className={`text-sm font-bold w-8 ${rank === 1 ? "text-amber-400" : rank === 2 ? "text-gray-300" : rank === 3 ? "text-orange-400" : "text-white/40"}`}>
                        #{rank}
                      </span>
                      <Avatar name={isYou ? "You" : displayName} size="sm" />
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm font-medium truncate ${isYou ? "text-cyan-400" : "text-white"}`}>
                          {isYou ? "You" : displayName}
                        </p>
                        <p className="text-[10px] text-white/30">{entry.language}</p>
                      </div>
                      <span className="text-sm font-bold text-amber-400">{entry.points} pts</span>
                    </div>
                  );
                })}
              </div>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
