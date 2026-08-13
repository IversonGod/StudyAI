"use client";

import { useState } from "react";
import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import {
  Gamepad2,
  Code,
  Bug,
  Terminal,
  ArrowRight,
  RotateCcw,
  Lightbulb,
  Play,
  CheckCircle2,
  ArrowLeft,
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
        {hint >= 1 && <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 text-xs text-amber-400">
          <Lightbulb className="w-3 h-3 inline mr-1" /> Hint 1: Check the loop boundary condition
        </div>}
        {hint >= 2 && <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 text-xs text-amber-400">
          <Lightbulb className="w-3 h-3 inline mr-1" /> Hint 2: The loop should use &lt; not &lt;=
        </div>}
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
        {!submitted && <Button variant="secondary" size="sm" onClick={() => setHint(hint + 1)}>
          <Lightbulb className="w-3.5 h-3.5" /> Hint
        </Button>}
        {!submitted && <Button size="sm" onClick={() => setSubmitted(true)}>Submit</Button>}
        {submitted && <Button variant="secondary" size="sm" onClick={() => { setSubmitted(false); setHint(0); }}>
          <RotateCcw className="w-3.5 h-3.5" /> Try Another
        </Button>}
      </div>
    </div>
  );
}

// SQL Challenge
function SQLChallenge() {
  const [query, setQuery] = useState("");
  const [executed, setExecuted] = useState(false);

  const result = [
    { id: 1, name: "Alex Rivera", score: 92 },
    { id: 2, name: "Maria Santos", score: 88 },
    { id: 3, name: "James Cruz", score: 85 },
  ];

  return (
    <div className="space-y-4">
      <div className="p-3 rounded-lg bg-blue-500/10 border border-blue-500/20 text-xs text-blue-400">
        Write a query to select all students with score &gt; 85
      </div>
      <textarea
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="SELECT * FROM students WHERE score > 85;"
        className="w-full h-24 p-4 rounded-xl bg-[#0d0d1a] border border-white/[0.06] font-mono text-xs text-emerald-400 placeholder:text-white/20 focus:outline-none focus:ring-2 focus:ring-purple-500/30 resize-none"
      />
      <Button size="sm" onClick={() => setExecuted(true)}>
        <Play className="w-3.5 h-3.5" /> Execute
      </Button>
      {executed && (
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-white/[0.08]">
                <th className="text-left p-2 text-white/50">ID</th>
                <th className="text-left p-2 text-white/50">Name</th>
                <th className="text-left p-2 text-white/50">Score</th>
              </tr>
            </thead>
            <tbody>
              {result.map((r) => (
                <tr key={r.id} className="border-b border-white/[0.04]">
                  <td className="p-2 text-white/70">{r.id}</td>
                  <td className="p-2 text-white/70">{r.name}</td>
                  <td className="p-2 text-emerald-400">{r.score}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="text-xs text-emerald-400 mt-2">+100 XP earned!</p>
        </div>
      )}
    </div>
  );
}

const games = [
  { id: "typing", title: "Typing Challenge", icon: Gamepad2, desc: "Test your coding speed", color: "from-blue-600/20 to-cyan-600/20", iconColor: "text-blue-400" },
  { id: "quiz", title: "Quiz Battle", icon: Code, desc: "Compete in quiz battles", color: "from-purple-600/20 to-pink-600/20", iconColor: "text-purple-400" },
  { id: "debug", title: "Debugging Challenge", icon: Bug, desc: "Find bugs in code", color: "from-orange-600/20 to-amber-600/20", iconColor: "text-orange-400" },
  { id: "sql", title: "SQL Challenge", icon: Terminal, desc: "Write SQL queries", color: "from-emerald-600/20 to-teal-600/20", iconColor: "text-emerald-400" },
];

export default function GamesPage() {
  const [activeGame, setActiveGame] = useState<string | null>(null);

  const renderGame = () => {
    switch (activeGame) {
      case "debug": return <DebugChallenge />;
      case "sql": return <SQLChallenge />;
      default: return null;
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">IT Skills Arena</h1>
          <p className="text-sm text-white/40 mt-1">Challenge yourself and earn XP through gamified learning.</p>
        </div>
      </div>

      {!activeGame ? (
        <div className="grid md:grid-cols-2 gap-5">
          {games.map((game) => (
            <Link
              key={game.id}
              href={game.id === "typing" ? "/dashboard/games/menu" : game.id === "quiz" ? "/dashboard/games/quiz" : "#"}
              onClick={(e) => {
                if (game.id !== "typing" && game.id !== "quiz") {
                  e.preventDefault();
                  setActiveGame(game.id);
                }
              }}
              className="block"
            >
              <Card className="p-6 hover:bg-white/[0.06] cursor-pointer group">
                <div className="flex items-start gap-4">
                  <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${game.color} flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform`}>
                    <game.icon className={`w-7 h-7 ${game.iconColor}`} />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-base font-semibold text-white mb-1">{game.title}</h3>
                    <p className="text-xs text-white/40">{game.desc}</p>
                  </div>
                  <ArrowRight className="w-5 h-5 text-white/20 group-hover:text-white/50 transition-colors mt-1" />
                </div>
              </Card>
            </Link>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          <button onClick={() => setActiveGame(null)} className="flex items-center justify-center w-8 h-8 rounded-lg border border-white/[0.08] bg-white/[0.03] text-white/40 hover:bg-white/[0.06] hover:text-white/60 transition-all">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <Card className="p-6">
            <h2 className="text-lg font-semibold text-white mb-4">
              {games.find((g) => g.id === activeGame)?.title}
            </h2>
            {renderGame()}
          </Card>
        </div>
      )}
    </div>
  );
}
