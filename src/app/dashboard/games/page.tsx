"use client";

import { useState } from "react";
import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import {
  Lightbulb,
  Play,
  CheckCircle2,
  ArrowLeft,
  RotateCcw,
} from "lucide-react";

// Debugging Challenge
function DebugChallenge() {
  const [hint, setHint] = useState(0);
  const [submitted, setSubmitted] = useState(false);

  return (
    <div className="space-y-4">
      <p className="text-xs text-white/60">Find the bug in this code:</p>
      <div className="p-4 rounded-xl bg-[#0d0d1a] border border-white/[0.06] font-mono text-xs">
        <pre className="text-red-400/80 whitespace-pre-wrap">{`function calculateAverage(arr) {
  let sum = 0;
  for (let i = 0; i <= arr.length; i++) {
    sum += arr[i];
  }
  return sum / arr.length;
}`}</pre>
      </div>
      <div className="space-y-2">
        {hint >= 1 && (
          <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 text-xs text-amber-400">
            <Lightbulb className="w-3.5 h-3.5 inline mr-1" /> Hint 1: Check the loop boundary condition
          </div>
        )}
        {hint >= 2 && (
          <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 text-xs text-amber-400">
            <Lightbulb className="w-3.5 h-3.5 inline mr-1" /> Hint 2: The loop should use &lt; not &lt;=
          </div>
        )}
      </div>
      <input
        placeholder="Your answer (e.g., 'i <= arr.length should be i < arr.length')"
        className="w-full h-10 px-4 rounded-xl bg-white/[0.06] border border-white/[0.08] text-xs text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-purple-500/30"
        disabled={submitted}
      />
      {submitted && (
        <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-400 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" /> Correct! The loop should use i &lt; arr.length. +150 XP
        </div>
      )}
      <div className="flex gap-2">
        {!submitted && (
          <Button variant="secondary" size="sm" onClick={() => setHint(hint + 1)}>
            <Lightbulb className="w-3.5 h-3.5" /> Hint
          </Button>
        )}
        {!submitted && <Button size="sm" onClick={() => setSubmitted(true)}>Submit</Button>}
        {submitted && (
          <Button variant="secondary" size="sm" onClick={() => { setSubmitted(false); setHint(0); }}>
            <RotateCcw className="w-3.5 h-3.5" /> Try Another
          </Button>
        )}
      </div>
    </div>
  );
}

const gameCards = [
  {
    id: "typing",
    title: "Byte Rush",
    desc: "Test your coding speed with timed typing challenge",
    image: "/images/byte-rush-card.png",
    href: "/dashboard/games/menu",
  },
  {
    id: "debug",
    title: "Bug Buster",
    desc: "Spot syntax error and logic flows before time runs out",
    image: "/images/bug-buster-card.png",
    href: "#",
  },
  {
    id: "quiz",
    title: "Card Rivals",
    desc: "Compete in real-time 1v1 quiz battles and climb rankings",
    image: "/images/card-rivals-card.png",
    href: "/dashboard/games/quiz",
  },
];

export default function GamesPage() {
  const [activeGame, setActiveGame] = useState<string | null>(null);

  return (
    <div className="max-w-6xl mx-auto py-6 space-y-10">
      {!activeGame ? (
        <>
          {/* Header Section */}
          <div className="text-center space-y-2">
            <h1 className="text-4xl md:text-5xl font-black text-white tracking-tight">
              Welcome to CodeZone!
            </h1>
            <p className="text-sm md:text-base text-slate-400 font-medium">
              Challenge yourself and earn XP through gamified learning.
            </p>
          </div>

          {/* 3 Game Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
            {gameCards.map((game) => (
              <div
                key={game.id}
                className="bg-[#131326] border-2 border-purple-500/60 hover:border-purple-400 shadow-[0_0_25px_rgba(168,85,247,0.3)] hover:shadow-[0_0_35px_rgba(168,85,247,0.5)] rounded-3xl p-5 flex flex-col justify-between transition-all duration-300 group"
              >
                {/* Banner Image with Gold Border */}
                <div className="w-full aspect-[16/10] rounded-2xl border-2 border-yellow-400/90 overflow-hidden mb-5 bg-black/50 shadow-md">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={game.image}
                    alt={game.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>

                {/* Text Content & Action Button */}
                <div className="flex flex-col flex-1 justify-between">
                  <div className="space-y-1.5 mb-6">
                    <h3 className="text-lg font-bold text-white tracking-wide">
                      {game.title}
                    </h3>
                    <p className="text-xs text-slate-300 leading-relaxed min-h-[36px]">
                      {game.desc}
                    </p>
                  </div>

                  {game.id === "debug" ? (
                    <button
                      onClick={() => setActiveGame("debug")}
                      className="bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 text-white font-extrabold text-xs uppercase tracking-wider px-6 py-2.5 rounded-full shadow-[0_0_15px_rgba(34,197,94,0.6)] hover:shadow-[0_0_25px_rgba(34,197,94,0.8)] transition-all hover:scale-105 active:scale-95 text-center block w-fit"
                    >
                      PLAY NOW
                    </button>
                  ) : (
                    <Link
                      href={game.href}
                      className="bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 text-white font-extrabold text-xs uppercase tracking-wider px-6 py-2.5 rounded-full shadow-[0_0_15px_rgba(34,197,94,0.6)] hover:shadow-[0_0_25px_rgba(34,197,94,0.8)] transition-all hover:scale-105 active:scale-95 text-center block w-fit"
                    >
                      PLAY NOW
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="space-y-4">
          <button
            onClick={() => setActiveGame(null)}
            className="flex items-center justify-center w-9 h-9 rounded-xl border border-white/10 bg-white/5 text-white/60 hover:bg-white/10 hover:text-white transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <Card className="p-6 bg-[#131326] border border-purple-500/30">
            <h2 className="text-lg font-bold text-white mb-4">Bug Buster Challenge</h2>
            <DebugChallenge />
          </Card>
        </div>
      )}
    </div>
  );
}
