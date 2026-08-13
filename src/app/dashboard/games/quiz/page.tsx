"use client";

import Link from "next/link";
import {
  Swords,
  Play,
  Users,
  ChevronRight,
  ArrowLeft,
  Zap,
  Trophy,
  Brain,
} from "lucide-react";

const MODES = [
  {
    id: "solo",
    title: "Start Game",
    tag: "SOLO DUEL",
    desc: "Jump straight into a solo duel against the clock",
    icon: Play,
    href: "/dashboard/games/quiz/solo",
  },
  {
    id: "match",
    title: "Find Match",
    tag: "ONLINE DUEL",
    desc: "Battle a real opponent in a ranked duel",
    icon: Users,
    href: "/dashboard/games/quiz/match",
  },
];

export default function QuizLobbyPage() {
  return (
    <div className="duel-bg relative w-full h-full flex items-center justify-center overflow-hidden">
      {/* dueling field grid */}
      <div className="duel-grid-overlay absolute inset-0" />

      {/* glow orbs */}
      <div className="absolute top-14 left-1/2 -translate-x-1/2 w-[440px] h-[440px] rounded-full bg-[#8b5cf6]/20 blur-[120px]" />
      <div className="absolute bottom-8 right-8 w-72 h-72 rounded-full bg-[#f5c542]/10 blur-[100px]" />

      {/* stars */}
      <div className="absolute top-10 left-12 w-1 h-1 bg-[#ffe9a8]/70 rounded-full shadow-[0_0_6px_#f5c542]" />
      <div className="absolute top-24 right-16 w-1 h-1 bg-[#ffe9a8]/60 rounded-full shadow-[0_0_6px_#f5c542]" />
      <div className="absolute bottom-20 left-1/4 w-1.5 h-1.5 bg-white/40 rounded-full shadow-[0_0_6px_#fff]" />
      <div className="absolute bottom-16 right-1/4 w-1 h-1 bg-[#ffe9a8]/50 rounded-full shadow-[0_0_6px_#f5c542]" />

      {/* back */}
      <Link
        href="/dashboard/games"
        className="absolute top-5 left-5 z-10 flex items-center justify-center w-11 h-11 rounded-lg border border-[#f5c542]/40 bg-[#160826]/80 text-[#f5c542] hover:bg-[#f5c542]/10 hover:shadow-[0_0_18px_rgba(245,197,66,0.25)] transition-all"
      >
        <ArrowLeft className="w-5 h-5" />
      </Link>

      <div className="relative w-full max-w-xl px-6 py-10 text-center space-y-10">
        {/* Header */}
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#f5c542]/50 bg-[#f5c542]/10">
            <Swords className="w-4 h-4 text-[#f5c542]" />
            <span className="text-[11px] font-black tracking-[0.3em] text-[#ffe9a8] uppercase">
              Duel Mode
            </span>
          </div>
          <h1 className="text-5xl font-black tracking-tight">
            <span className="duel-gold-text drop-shadow-[0_2px_0_rgba(20,8,40,0.9)]">
              QUIZ BATTLE
            </span>
          </h1>
          <p className="text-sm text-[#b9a0e0]">Duel your knowledge against rivals or bots</p>
        </div>

        {/* Mode Cards */}
        <div className="grid gap-5">
          {MODES.map((m) => (
            <Link
              key={m.id}
              href={m.href}
              className="group duel-frame block w-full overflow-hidden rounded-2xl px-7 py-6 text-left transition-all duration-300 hover:scale-[1.02] hover:shadow-[0_0_30px_rgba(245,197,66,0.18)] active:scale-[0.98]"
            >
              <div className="flex items-center gap-5">
                <div className="w-14 h-14 rounded-xl border border-[#f5c542]/40 bg-gradient-to-b from-[#f5c542]/20 to-[#b78a2a]/10 flex items-center justify-center shrink-0 group-hover:from-[#f5c542]/30 transition-colors">
                  <m.icon className="w-6 h-6 text-[#ffe9a8]" />
                </div>
                <div className="flex-1">
                  <p className="text-[10px] font-bold tracking-[0.25em] text-[#f5c542]/70 uppercase mb-1">
                    {m.tag}
                  </p>
                  <p className="text-lg font-black text-[#ffe9a8] group-hover:text-white transition-colors">
                    {m.title}
                  </p>
                  <p className="text-xs text-[#b9a0e0] group-hover:text-[#d9c8f5] transition-colors">
                    {m.desc}
                  </p>
                </div>
                <div className="w-9 h-9 rounded-lg border border-[#f5c542]/30 flex items-center justify-center shrink-0 group-hover:bg-[#f5c542]/15 transition-colors">
                  <ChevronRight className="w-4 h-4 text-[#f5c542]" />
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Feature teasers */}
        <div className="flex items-center justify-center gap-8">
          <span className="flex items-center gap-1.5 text-[10px] text-[#b9a0e0]/70 uppercase tracking-widest">
            <Zap className="w-3.5 h-3.5 text-[#f5c542]" /> LP Duels
          </span>
          <span className="flex items-center gap-1.5 text-[10px] text-[#b9a0e0]/70 uppercase tracking-widest">
            <Brain className="w-3.5 h-3.5 text-[#8b5cf6]" /> Card Power-ups
          </span>
          <span className="flex items-center gap-1.5 text-[10px] text-[#b9a0e0]/70 uppercase tracking-widest">
            <Trophy className="w-3.5 h-3.5 text-[#f5c542]" /> Ranked Ladder
          </span>
        </div>
      </div>
    </div>
  );
}