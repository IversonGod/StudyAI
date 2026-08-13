"use client";

import { useState } from "react";
import Link from "next/link";
import { Swords, Crosshair, ChevronRight, ArrowLeft } from "lucide-react";

type Language = "python" | "javascript" | "java" | "csharp" | "cpp" | "typescript" | "php" | "sql" | "react" | "kotlin";
type Mode = "beginner" | "coding" | "advanced";

const LANGUAGES: { id: Language; label: string; icon: string }[] = [
  { id: "python", label: "Python", icon: "🐍" },
  { id: "javascript", label: "JavaScript", icon: "JS" },
  { id: "java", label: "Java", icon: "☕" },
  { id: "csharp", label: "C#", icon: "CS" },
  { id: "cpp", label: "C++", icon: "++" },
  { id: "typescript", label: "TypeScript", icon: "TS" },
  { id: "php", label: "PHP", icon: "PH" },
  { id: "sql", label: "SQL", icon: "SQ" },
  { id: "react", label: "React", icon: "⚛" },
  { id: "kotlin", label: "Kotlin", icon: "KT" },
];

const MODES = [
  { id: "beginner" as Mode, label: "BEGINNER", desc: "Short general words" },
  { id: "coding" as Mode, label: "CODING", desc: "Language keywords" },
  { id: "advanced" as Mode, label: "ADVANCED", desc: "Complex terms" },
];

export default function GameMenuPage() {
  const [language, setLanguage] = useState<Language>("python");
  const [mode, setMode] = useState<Mode>("coding");

  return (
    <div className="w-full h-full flex items-center justify-center bg-[#080c14] relative">
      <Link href="/dashboard/games"
        className="absolute top-4 left-4 flex items-center justify-center w-10 h-10 rounded-xl border border-white/[0.1] bg-white/[0.04] text-cyan-400/80 hover:bg-white/[0.08] hover:text-cyan-400 transition-all z-10">
        <ArrowLeft className="w-5 h-5" />
      </Link>
      <div className="text-center space-y-8 max-w-lg">
        <div className="space-y-2">
          <div className="flex items-center justify-center gap-3">
            <Swords className="w-10 h-10 text-cyan-400" />
            <h1 className="text-4xl font-black text-white tracking-tight">AI Typing <span className="text-cyan-400">Combat</span></h1>
          </div>
          <p className="text-sm text-white/30">Select language & difficulty to start</p>
        </div>

        {/* Language Selection */}
        <div>
          <p className="text-[10px] text-white/25 uppercase tracking-widest mb-3">Choose Language</p>
          <div className="grid grid-cols-5 gap-2">
            {LANGUAGES.map((l) => (
              <button key={l.id} onClick={() => setLanguage(l.id)}
                className={`p-3 rounded-xl border text-center transition-all ${
                  language === l.id
                    ? "bg-cyan-500/10 border-cyan-500/30 text-cyan-400"
                    : "bg-white/[0.03] border-white/[0.06] text-white/40 hover:bg-white/[0.06] hover:text-white/60"
                }`}>
                <div className="text-lg font-mono font-bold">{l.icon}</div>
                <p className="text-[10px] font-bold uppercase mt-1">{l.label}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Difficulty */}
        <div>
          <p className="text-[10px] text-white/25 uppercase tracking-widest mb-3">Difficulty</p>
          <div className="grid grid-cols-3 gap-3">
            {MODES.map((m) => (
              <button key={m.id} onClick={() => setMode(m.id)}
                className={`p-4 rounded-xl border transition-all group ${
                  mode === m.id
                    ? "bg-cyan-500/10 border-cyan-500/30 text-cyan-400"
                    : "bg-white/[0.03] border-white/[0.06] text-white/40 hover:bg-white/[0.06] hover:text-white/60"
                }`}>
                <p className="text-sm font-bold">{m.label}</p>
                <p className="text-[10px] text-white/30">{m.desc}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Enter the Arena */}
        <Link href={`/dashboard/games/arena?lang=${language}&mode=${mode}`}
          className="group relative block w-full overflow-hidden rounded-xl bg-gradient-to-b from-cyan-500 to-cyan-700 p-[1px] transition-all hover:scale-[1.02] active:scale-[0.98]">
          <div className="relative flex items-center justify-center gap-3 rounded-[11px] bg-[#080c14] px-8 py-4 transition-all group-hover:bg-transparent">
            <Crosshair className="w-5 h-5 text-cyan-400 group-hover:text-white transition-colors" />
            <span className="text-sm font-black text-cyan-400 uppercase tracking-[0.15em] group-hover:text-white transition-colors">
              Enter the Arena
            </span>
            <ChevronRight className="w-5 h-5 text-cyan-400 group-hover:text-white transition-colors" />
          </div>
        </Link>

        <p className="text-[10px] text-white/15 uppercase tracking-widest">Desktop Only · Press ESC to quit</p>
      </div>
    </div>
  );
}
