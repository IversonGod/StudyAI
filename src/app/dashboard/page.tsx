"use client";

import { useAuth } from "@/components/AuthProvider";
import { useUserProfile } from "@/lib/useUserProfile";
import { Brain, Calendar, FileText, Zap, ArrowRight, Clock, Gamepad2 } from "lucide-react";
import Link from "next/link";

/* ─── Game data (static display) ─── */
const games = [
  {
    id: "byterush",
    winRate: 73,
    xp: 398,
    xpMax: 500,
    gradient: "from-[#1a0a3a] to-[#2d1060]",
    border: "border-purple-600/40",
    logo: (
      <div className="flex flex-col items-center select-none mb-4 h-36 justify-center w-full px-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/byte-rush.png"
          alt="BYTE RUSH"
          className="h-32 w-auto max-w-full object-contain drop-shadow-[0_0_25px_rgba(59,130,246,0.65)] transition-transform duration-300 hover:scale-105"
        />
      </div>
    ),
  },
  {
    id: "bugbuster",
    winRate: 60,
    xp: 126,
    xpMax: 500,
    gradient: "from-[#0d1a0d] to-[#0f2d1a]",
    border: "border-green-600/30",
    logo: (
      <div className="flex flex-col items-center select-none mb-4 h-36 justify-center w-full px-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/bug-buster.png"
          alt="BUG BUSTER"
          className="h-32 w-auto max-w-full object-contain drop-shadow-[0_0_25px_rgba(34,197,94,0.65)] transition-transform duration-300 hover:scale-105"
        />
      </div>
    ),
  },
  {
    id: "cardrivals",
    winRate: 34,
    xp: 126,
    xpMax: 500,
    gradient: "from-[#1a0a00] to-[#3d1a00]",
    border: "border-yellow-500/40",
    logo: (
      <div className="flex flex-col items-center select-none mb-4 h-36 justify-center w-full px-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/card-rivals.png"
          alt="CARD RIVALS"
          className="h-32 w-auto max-w-full object-contain drop-shadow-[0_0_25px_rgba(234,179,8,0.65)] transition-transform duration-300 hover:scale-105"
        />
      </div>
    ),
  },
];

function StatBar({
  label,
  value,
  max,
  displayValue,
  color,
}: {
  label: string;
  value: number;
  max: number;
  displayValue: string;
  color: string;
}) {
  const pct = Math.min(100, Math.round((value / max) * 100));
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs">
        <span className="text-white/50">{label}</span>
        <span className="text-white/70 font-medium">{displayValue}</span>
      </div>
      <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{ width: `${pct}%`, background: color }}
        />
      </div>
    </div>
  );
}

function GameCard({ game }: { game: (typeof games)[0] }) {
  return (
    <div
      className={`relative rounded-3xl border ${game.border} bg-gradient-to-b ${game.gradient} p-8 py-10 min-h-[380px] flex flex-col justify-between items-center overflow-hidden shadow-xl hover:border-white/30 transition-all duration-300`}
    >
      {game.logo}
      <div className="w-full space-y-4">
        <p className="text-xs font-semibold text-white/50 uppercase tracking-widest text-center">
          Gaming Progress
        </p>
        <div className="w-full space-y-4">
          <StatBar
            label="Win Rate"
            value={game.winRate}
            max={100}
            displayValue={`${game.winRate}%`}
            color="linear-gradient(90deg,#22c55e,#4ade80)"
          />
          <StatBar
            label="XP Progress"
            value={game.xp}
            max={game.xpMax}
            displayValue={`${game.xp}/${game.xpMax}`}
            color="linear-gradient(90deg,#eab308,#fde047)"
          />
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const { profile, loading } = useUserProfile();
  const firstName =
    user?.user_metadata?.first_name ||
    user?.email?.split("@")[0] ||
    "Student";

  if (loading) {
    return (
      <div className="space-y-6 max-w-7xl mx-auto animate-pulse">
        <div className="h-10 w-72 bg-white/5 rounded-xl" />
        <div className="grid grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-56 bg-white/5 rounded-2xl" />
          ))}
        </div>
        <div className="h-24 bg-white/5 rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-7xl mx-auto">

      {/* Welcome */}
      <div>
        <h1 className="text-3xl font-bold text-white">
          Welcome back, {firstName} 👋
        </h1>
        <p className="text-sm text-white/40 mt-1">
          Here&apos;s your progress overview for today.
        </p>
      </div>

      {/* Game Progress Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {games.map((game) => (
          <GameCard key={game.id} game={game} />
        ))}
      </div>

      {/* Bottom Row: Screen Time + CTA */}
      <div className="grid grid-cols-1 md:grid-cols-[220px_1fr] gap-4">
        {/* Screen Time */}
        <div className="rounded-2xl border border-white/[0.07] bg-[#0f1117] flex flex-col items-center justify-center gap-1 p-6">
          <Clock className="w-7 h-7 text-purple-400 mb-1" />
          <p className="text-4xl font-extrabold text-white">
            {profile.study_hours > 0 ? `${profile.study_hours}h` : "0h"}
          </p>
          <p className="text-xs text-white/40 font-medium tracking-wide uppercase">
            Screen Time
          </p>
        </div>

        {/* Earn Points CTA */}
        <div className="rounded-2xl border border-purple-600/30 bg-gradient-to-r from-[#1a0a3a] to-[#120828] flex items-center gap-6 p-6">
          <div className="w-14 h-14 rounded-2xl bg-yellow-500/10 border border-yellow-500/20 flex items-center justify-center shrink-0 text-3xl">
            🏆
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-base font-bold text-white mb-1">
              Do you want to earn points?
            </p>
            <p className="text-sm text-white/50 leading-snug">
              Play our{" "}
              <span className="text-purple-400 font-medium">Debugging challenges</span>{" "}
              and improve your skills.
              <br />
              Solve problems,{" "}
              <span className="text-yellow-400 font-medium">earn points</span>
              , and climb the leaderboard!
            </p>
          </div>
          <Link
            href="/dashboard/games"
            className="shrink-0 flex items-center gap-2 px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 transition-all text-white text-sm font-semibold shadow-lg shadow-purple-900/40"
          >
            <Gamepad2 className="w-4 h-4" />
            Play Games <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-base font-semibold text-white/80 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            {
              href: "/dashboard/assistant",
              icon: Brain,
              label: "Bitto AI",
              accent: "from-purple-600/20 to-purple-800/10",
              border: "border-purple-600/30",
              iconColor: "text-purple-400",
            },
            {
              href: "/dashboard/planner",
              icon: Calendar,
              label: "Study Planner",
              accent: "from-emerald-600/20 to-teal-800/10",
              border: "border-emerald-600/30",
              iconColor: "text-emerald-400",
            },
            {
              href: "/dashboard/notes",
              icon: FileText,
              label: "My Notes",
              accent: "from-blue-600/20 to-blue-800/10",
              border: "border-blue-600/30",
              iconColor: "text-blue-400",
            },
            {
              href: "/dashboard/games",
              icon: Zap,
              label: "Play Games",
              accent: "from-yellow-500/20 to-orange-800/10",
              border: "border-yellow-500/30",
              iconColor: "text-yellow-400",
            },
          ].map((action, i) => (
            <Link key={i} href={action.href}>
              <div
                className={`rounded-2xl border ${action.border} bg-gradient-to-br ${action.accent} p-5 text-center hover:scale-[1.03] transition-transform cursor-pointer group`}
              >
                <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
                  <action.icon className={`w-5 h-5 ${action.iconColor}`} />
                </div>
                <p className="text-sm font-semibold text-white/80">{action.label}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

