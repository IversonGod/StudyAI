"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";
import {
  Swords,
  ArrowLeft,
  RotateCcw,
  Home,
  Timer,
  Shield,
  Zap,
  Flame,
  Trophy,
  Skull,
  Sparkles,
  Layers,
} from "lucide-react";

// ─── Types & Constants ───────────────────────────────
interface QuizQuestion {
  language: string;
  question: string;
  options: string[];
  correct_index: number;
}

interface Monster {
  id: string;
  name: string;
  emoji: string;
  element: string;
  color: string;
  title: string;
}

const MONSTERS: Monster[] = [
  { id: "python", name: "Serpent Codex", emoji: "🐍", element: "Fire", color: "#f87171", title: "Python Master" },
  { id: "javascript", name: "Phantom Script", emoji: "👻", element: "Dark", color: "#fbbf24", title: "JavaScript Wraith" },
  { id: "java", name: "Coffee Golem", emoji: "☕", element: "Earth", color: "#c084fc", title: "Java Colossus" },
  { id: "csharp", name: "Sharp Sentinel", emoji: "🗡️", element: "Steel", color: "#818cf8", title: "C# Warden" },
  { id: "cpp", name: "Plus-Plus Titan", emoji: "💪", element: "Storm", color: "#38bdf8", title: "C++ Titan" },
  { id: "typescript", name: "Typed Specter", emoji: "🔷", element: "Crystal", color: "#60a5fa", title: "TypeScript Shade" },
  { id: "php", name: "Hypertext Lich", emoji: "🧙", element: "Arcane", color: "#a78bfa", title: "PHP Lich" },
  { id: "sql", name: "Query Hydra", emoji: "🐉", element: "Water", color: "#34d399", title: "SQL Hydra" },
  { id: "react", name: "Hooked Specter", emoji: "⚛️", element: "Atomic", color: "#22d3ee", title: "React Spirit" },
  { id: "kotlin", name: "Coroutine Cobra", emoji: "🤖", element: "Metal", color: "#f472b6", title: "Kotlin Cobra" },
];

const START_LP = 8000;
const BASE_DAMAGE = 800;
const QUESTION_TIME = 20;

type Phase = "intro" | "loading" | "duel" | "victory" | "defeat";

const LANGUAGE_COLORS: Record<string, string> = {
  Python: "#f87171",
  JavaScript: "#fbbf24",
  Java: "#c084fc",
  "C#": "#818cf8",
  "C++": "#38bdf8",
  TypeScript: "#60a5fa",
  PHP: "#a78bfa",
  SQL: "#34d399",
  React: "#22d3ee",
  Kotlin: "#f472b6",
};

// ─── Component ───────────────────────────────────────
export default function QuizSoloPage() {
  const { user } = useAuth();

  const [phase, setPhase] = useState<Phase>("intro");
  const [monster] = useState<Monster>(() => MONSTERS[Math.floor(Math.random() * MONSTERS.length)]);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [playerLp, setPlayerLp] = useState(START_LP);
  const [monsterLp, setMonsterLp] = useState(START_LP);
  const [selected, setSelected] = useState<number | null>(null);
  const [combo, setCombo] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [timeLeft, setTimeLeft] = useState(QUESTION_TIME);
  const [playerHit, setPlayerHit] = useState(false);
  const [monsterHit, setMonsterHit] = useState(false);
  const [floatText, setFloatText] = useState<{ text: string; target: "player" | "monster"; id: number } | null>(null);
  const [aiError, setAiError] = useState("");

  const playerLpRef = useRef(START_LP);
  const monsterLpRef = useRef(START_LP);
  const answeredRef = useRef(false);

  const setBothLp = (p: number, m: number) => {
    playerLpRef.current = p;
    monsterLpRef.current = m;
    setPlayerLp(p);
    setMonsterLp(m);
  };

  const startDuel = async () => {
    if (!user?.id) return;
    setPhase("loading");
    setAiError("");
    try {
      const res = await fetch("/api/quiz/solo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: user.id, user_email: user.email }),
      });
      const data = await res.json();
      if (!res.ok || !data.questions || data.questions.length === 0) {
        throw new Error(data.error || "Failed to generate questions");
      }
      setQuestions(data.questions);
      setIndex(0);
      setBothLp(START_LP, START_LP);
      setCombo(0);
      setCorrectCount(0);
      setSelected(null);
      setTimeLeft(QUESTION_TIME);
      answeredRef.current = false;
      setFloatText(null);
      setPhase("duel");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Something went wrong";
      setAiError(msg);
      setPhase("intro");
    }
  };

  const finish = useCallback(() => {
    const p = playerLpRef.current;
    const m = monsterLpRef.current;
    if (m <= 0) setPhase("victory");
    else if (p <= 0) setPhase("defeat");
    else if (p >= m) setPhase("victory");
    else setPhase("defeat");
  }, []);

  const advance = useCallback(() => {
    const next = index + 1;
    if (next >= questions.length || playerLpRef.current <= 0 || monsterLpRef.current <= 0) {
      finish();
    } else {
      setIndex(next);
      setSelected(null);
      setTimeLeft(QUESTION_TIME);
      answeredRef.current = false;
      setFloatText(null);
    }
  }, [index, questions.length, finish]);

  const handleAnswer = useCallback(
    (choice: number) => {
      if (answeredRef.current || phase !== "duel") return;
      answeredRef.current = true;
      const q = questions[index];
      const correct = choice === q.correct_index;

      if (correct) {
        const newCombo = combo + 1;
        const dmg = BASE_DAMAGE + (newCombo - 1) * 200;
        setCombo(newCombo);
        setCorrectCount((c) => c + 1);
        const m = Math.max(0, monsterLpRef.current - dmg);
        monsterLpRef.current = m;
        setMonsterLp(m);
        setMonsterHit(true);
        setFloatText({ text: `-${dmg}`, target: "monster", id: Date.now() });
      } else {
        setCombo(0);
        const p = Math.max(0, playerLpRef.current - BASE_DAMAGE);
        playerLpRef.current = p;
        setPlayerLp(p);
        setPlayerHit(true);
        setFloatText({ text: `-${BASE_DAMAGE}`, target: "player", id: Date.now() });
      }
      setSelected(choice);
      setTimeout(advance, 1200);
    },
    [phase, questions, index, combo, advance]
  );

  // Countdown timer
  useEffect(() => {
    if (phase !== "duel" || answeredRef.current) return;
    if (timeLeft <= 0) {
      const t = setTimeout(() => handleAnswer(-1), 0);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setTimeLeft((tl) => tl - 1), 1000);
    return () => clearTimeout(t);
  }, [timeLeft, phase, handleAnswer]);

  // Clear hit flashes
  useEffect(() => {
    if (!playerHit && !monsterHit) return;
    const t = setTimeout(() => {
      setPlayerHit(false);
      setMonsterHit(false);
    }, 600);
    return () => clearTimeout(t);
  }, [playerHit, monsterHit]);

  const question = questions[index];
  const q = question;
  const accuracy = questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0;
  const playerName = user?.email?.split("@")[0] || "You";
  const lpPercent = (lp: number) => Math.max(0, Math.min(100, (lp / START_LP) * 100));
  const lpColor = (lp: number) => (lp > 50 ? "#34d399" : lp > 25 ? "#fbbf24" : "#f87171");
  const timerColor = timeLeft <= 5 ? "text-red-400" : "text-cyan-400";

  // ─── INTRO ─────────────────────────────────────────
  if (phase === "intro") {
    return (
      <div className="w-full h-full flex items-center justify-center bg-[#080c14] relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-[#1b1230] via-[#080c14] to-[#0a1120]" />
        <Link
          href="/dashboard/games/quiz"
          className="absolute top-4 left-4 flex items-center justify-center w-10 h-10 rounded-xl border border-white/[0.1] bg-white/[0.04] text-purple-400/80 hover:bg-white/[0.08] hover:text-purple-400 transition-all z-20"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>

        <div className="relative z-10 w-full max-w-3xl px-6 py-8 text-center space-y-8">
          <div className="space-y-2">
            <div className="flex items-center justify-center gap-3">
              <Swords className="w-8 h-8 text-purple-400" />
              <h1 className="text-3xl font-black text-white tracking-tight">
                Solo <span className="text-purple-400">Duel</span>
              </h1>
            </div>
            <p className="text-sm text-white/40">Defeat the monster by answering 10 AI-generated questions</p>
          </div>

          {/* VS Cards */}
          <div className="flex items-center justify-center gap-4 sm:gap-8">
            {/* Player card */}
            <div className="relative w-40 sm:w-52 p-[1px] rounded-2xl bg-gradient-to-b from-purple-500 to-purple-900/40">
              <div className="rounded-[15px] bg-[#0f1420] p-5 text-center">
                <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-purple-500/30 to-blue-500/30 border border-purple-400/30 flex items-center justify-center mb-3">
                  <span className="text-2xl font-black text-purple-300">{playerName.charAt(0).toUpperCase()}</span>
                </div>
                <p className="text-xs font-bold text-white uppercase tracking-wider">{playerName}</p>
                <p className="text-[10px] text-white/40 mt-1">You</p>
                <div className="mt-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-bold">
                  <Shield className="w-3 h-3" /> {START_LP.toLocaleString()} LP
                </div>
              </div>
            </div>

            {/* VS */}
            <div className="text-center">
              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-red-500 to-orange-600 flex items-center justify-center shadow-lg shadow-red-500/30">
                <Zap className="w-6 h-6 text-white" />
              </div>
              <p className="text-[10px] font-black text-red-400 tracking-[0.3em] mt-2">VS</p>
            </div>

            {/* Monster card */}
            <div
              className="relative w-40 sm:w-52 p-[1px] rounded-2xl bg-gradient-to-b from-red-500 to-red-900/40"
              style={{ background: `linear-gradient(to bottom, ${monster.color}, ${monster.color}44)` }}
            >
              <div className="rounded-[15px] bg-[#0f1420] p-5 text-center">
                <div
                  className="w-16 h-16 mx-auto rounded-2xl bg-white/[0.04] border border-white/[0.1] flex items-center justify-center mb-3 text-3xl"
                  style={{ boxShadow: `0 0 24px ${monster.color}33` }}
                >
                  {monster.emoji}
                </div>
                <p className="text-xs font-bold text-white uppercase tracking-wider">{monster.name}</p>
                <p className="text-[10px] mt-1" style={{ color: monster.color }}>
                  {monster.element} · {monster.title}
                </p>
                <div className="mt-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-[10px] font-bold">
                  <Flame className="w-3 h-3" /> {START_LP.toLocaleString()} LP
                </div>
              </div>
            </div>
          </div>

          {/* Rules */}
          <div className="flex flex-wrap items-center justify-center gap-3 text-[11px]">
            <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.04] border border-white/[0.08] text-white/50">
              <Layers className="w-3.5 h-3.5 text-purple-400" /> 10 Questions
            </span>
            <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.04] border border-white/[0.08] text-white/50">
              <Timer className="w-3.5 h-3.5 text-cyan-400" /> {QUESTION_TIME}s per question
            </span>
            <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.04] border border-white/[0.08] text-white/50">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Combo = Bonus damage
            </span>
          </div>

          {aiError && (
            <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 max-w-md mx-auto">
              {aiError}
            </p>
          )}

          <button
            onClick={startDuel}
            className="group relative inline-flex items-center gap-3 rounded-xl bg-gradient-to-r from-purple-500 to-purple-700 p-[1px] transition-all hover:scale-[1.03] active:scale-[0.97]"
          >
            <span className="relative flex items-center gap-3 rounded-[11px] bg-[#080c14] px-10 py-4 text-sm font-black uppercase tracking-[0.2em] text-purple-400 transition-all group-hover:bg-transparent group-hover:text-white">
              <Swords className="w-5 h-5" /> Start Duel
            </span>
          </button>
        </div>
      </div>
    );
  }

  // ─── LOADING ───────────────────────────────────────
  if (phase === "loading") {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-[#080c14] relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-[#1b1230] via-[#080c14] to-[#0a1120]" />
        <div className="relative z-10 text-center space-y-6">
          <div className="relative mx-auto w-24 h-24">
            <div className="absolute inset-0 rounded-full border-2 border-white/10" />
            <div className="absolute inset-0 rounded-full border-2 border-t-purple-500 animate-spin" />
            <span className="absolute inset-0 flex items-center justify-center text-3xl">🐉</span>
          </div>
          <div className="space-y-2">
            <h2 className="text-xl font-black text-white tracking-widest uppercase">Summoning Questions</h2>
            <p className="text-sm text-white/40">The AI is forging 10 challenges from the arcane code...</p>
          </div>
          <div className="flex items-center justify-center gap-1.5">
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className="w-2 h-2 rounded-full bg-purple-500 animate-bounce"
                style={{ animationDelay: `${i * 0.15}s` }}
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ─── DUEL ──────────────────────────────────────────
  if (phase === "duel" && q) {
    return (
      <div className="w-full h-full flex flex-col bg-[#080c14] relative overflow-hidden">
        <style jsx>{`
          @keyframes dmg-shake {
            0%, 100% { transform: translate(0, 0); }
            20% { transform: translate(-4px, 2px); }
            40% { transform: translate(4px, -2px); }
            60% { transform: translate(-3px, -1px); }
            80% { transform: translate(3px, 1px); }
          }
          @keyframes float-up {
            0% { opacity: 0; transform: translateY(6px) scale(0.8); }
            20% { opacity: 1; transform: translateY(0) scale(1.15); }
            100% { opacity: 0; transform: translateY(-34px) scale(1); }
          }
          @keyframes monster-pulse {
            0%, 100% { transform: translateY(0); }
            50% { transform: translateY(-6px); }
          }
          @keyframes ring-flash {
            0%, 100% { opacity: 0.4; }
            50% { opacity: 1; }
          }
        `}</style>

        {/* ─── TOP: Monster LP ─────────────────────── */}
        <div className="shrink-0 px-5 sm:px-8 pt-4">
          <div className={`flex items-center gap-3 sm:gap-4 ${monsterHit ? "dmg-shake" : ""}`} style={{ animation: monsterHit ? "dmg-shake 0.5s ease" : undefined }}>
            <div
              className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-white/[0.04] border border-white/[0.1] flex items-center justify-center text-2xl shrink-0"
              style={{ boxShadow: `0 0 20px ${monster.color}33`, animation: "monster-pulse 2s ease-in-out infinite" }}
            >
              {monster.emoji}
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs sm:text-sm font-bold text-white uppercase tracking-wider">
                  {monster.name}
                  <span className="ml-2 text-[10px] font-medium normal-case" style={{ color: monster.color }}>
                    {monster.element} · {monster.title}
                  </span>
                </span>
                <span className="text-sm sm:text-base font-black font-mono" style={{ color: lpColor(monsterLp) }}>
                  {monsterLp.toLocaleString()}
                </span>
              </div>
              <div className="relative h-3 rounded-full bg-white/[0.05] overflow-hidden border border-white/[0.06]">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${lpPercent(monsterLp)}%`, background: `linear-gradient(90deg, ${monster.color}66, ${monster.color})`, boxShadow: `0 0 12px ${monster.color}66` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* ─── CENTER: Monster + Question ───────────── */}
        <div className="flex-1 flex flex-col items-center justify-center px-4 py-4 min-h-0">
          {/* Monster sprite */}
          <div className="relative mb-4" style={{ animation: "monster-pulse 2.5s ease-in-out infinite" }}>
            <div className="absolute inset-0 rounded-full blur-2xl" style={{ background: `${monster.color}22` }} />
            <span
              className={`relative text-7xl sm:text-8xl drop-shadow-2xl ${monsterHit ? "dmg-shake" : ""}`}
              style={{ animation: monsterHit ? "dmg-shake 0.5s ease" : undefined }}
            >
              {monster.emoji}
            </span>
          </div>

          {/* Question card */}
          <div className="relative w-full max-w-2xl rounded-2xl p-[1px] bg-gradient-to-b from-purple-500/50 to-white/[0.06]">
            <div className="rounded-[15px] bg-[#0e1322]/95 p-5 sm:p-6">
              {/* Question meta */}
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider bg-white/[0.05] text-white/50">
                    Q{index + 1} / {questions.length}
                  </span>
                  <span
                    className="px-2 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider"
                    style={{ background: `${(LANGUAGE_COLORS[q.language] || "#a78bfa")}1f`, color: LANGUAGE_COLORS[q.language] || "#a78bfa" }}
                  >
                    {q.language}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {combo >= 2 && (
                    <span className="flex items-center gap-1 px-2 py-1 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-400 text-[10px] font-bold">
                      <Zap className="w-3 h-3" /> x{combo}
                    </span>
                  )}
                  <span className={`flex items-center gap-1 text-sm font-mono font-bold ${timerColor}`}>
                    <Timer className="w-3.5 h-3.5" /> {timeLeft}s
                  </span>
                </div>
              </div>

              <p className="text-base sm:text-lg font-semibold text-white leading-relaxed mb-5">{q.question}</p>

              {/* Options */}
              <div className="grid gap-2.5">
                {q.options.map((opt, i) => {
                  let style = "bg-white/[0.04] border-white/[0.08] hover:bg-white/[0.08] hover:border-purple-500/30 text-white/70";
                  if (selected !== null) {
                    if (i === q.correct_index) style = "bg-emerald-500/10 border-emerald-500/40 text-emerald-400";
                    else if (i === selected) style = "bg-red-500/10 border-red-500/40 text-red-400";
                    else style = "bg-white/[0.02] border-white/[0.05] text-white/25";
                  }
                  return (
                    <button
                      key={i}
                      onClick={() => handleAnswer(i)}
                      disabled={selected !== null}
                      className={`w-full flex items-center gap-3 p-3 sm:p-3.5 rounded-xl border text-left text-sm transition-all ${style}`}
                    >
                      <span className="w-7 h-7 shrink-0 rounded-lg bg-white/[0.06] flex items-center justify-center text-[11px] font-black font-mono">
                        {String.fromCharCode(65 + i)}
                      </span>
                      <span className="flex-1">{opt}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* ─── BOTTOM: Player LP ────────────────────── */}
        <div className="shrink-0 px-5 sm:px-8 pb-5">
          <div className={`flex items-center gap-3 sm:gap-4 ${playerHit ? "dmg-shake" : ""}`} style={{ animation: playerHit ? "dmg-shake 0.5s ease" : undefined }}>
            <div className="flex-1">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs sm:text-sm font-bold text-white uppercase tracking-wider">
                  {playerName}
                  <span className="ml-2 text-[10px] font-medium normal-case text-white/40">You</span>
                </span>
                <span className="text-sm sm:text-base font-black font-mono" style={{ color: lpColor(playerLp) }}>
                  {playerLp.toLocaleString()}
                </span>
              </div>
              <div className="relative h-3 rounded-full bg-white/[0.05] overflow-hidden border border-white/[0.06]">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${lpPercent(playerLp)}%`, background: `linear-gradient(90deg, ${lpColor(playerLp)}66, ${lpColor(playerLp)})`, boxShadow: `0 0 12px ${lpColor(playerLp)}66` }}
                />
              </div>
            </div>
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-br from-purple-500/30 to-blue-500/30 border border-purple-400/30 flex items-center justify-center shrink-0">
              <span className="text-lg sm:text-xl font-black text-purple-300">{playerName.charAt(0).toUpperCase()}</span>
            </div>
          </div>
        </div>

        {/* Damage float text */}
        {floatText && (
          <div
            key={floatText.id}
            className={`absolute pointer-events-none z-30 ${floatText.target === "monster" ? "top-12 right-8" : "bottom-16 left-8"} text-3xl font-black font-mono`}
            style={{ color: floatText.target === "monster" ? "#f87171" : "#f87171", textShadow: "0 0 16px rgba(248,113,113,0.6)", animation: "float-up 1s ease forwards" }}
          >
            {floatText.text}
          </div>
        )}
      </div>
    );
  }

  // ─── END SCREEN (victory / defeat) ─────────────────
  const isVictory = phase === "victory";
  return (
    <div className="w-full h-full flex items-center justify-center bg-[#080c14] relative overflow-hidden">
      <div className={`absolute inset-0 ${isVictory ? "bg-gradient-to-b from-emerald-900/20 via-[#080c14] to-[#0a1120]" : "bg-gradient-to-b from-red-950/30 via-[#080c14] to-[#0a1120]"}`} />
      <div className="relative z-10 w-full max-w-md px-6 text-center space-y-7">
        <div className="relative mx-auto w-24 h-24">
          {isVictory ? (
            <Trophy className="w-24 h-24 text-amber-400" style={{ filter: "drop-shadow(0 0 24px rgba(251,191,36,0.5))" }} />
          ) : (
            <Skull className="w-24 h-24 text-red-500" style={{ filter: "drop-shadow(0 0 24px rgba(239,68,68,0.5))" }} />
          )}
        </div>

        <div className="space-y-1">
          <h2 className="text-3xl font-black text-white tracking-wide">
            {isVictory ? "Victory!" : "Defeat"}
          </h2>
          <p className="text-sm text-white/40">
            {isVictory
              ? `You vanquished ${monster.name}!`
              : `${monster.name} overwhelmed you...`}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="p-4 rounded-xl bg-white/[0.04] border border-white/[0.06]">
            <p className="text-xl font-black text-emerald-400">{correctCount}/{questions.length}</p>
            <p className="text-[10px] text-white/30 uppercase mt-1">Correct</p>
          </div>
          <div className="p-4 rounded-xl bg-white/[0.04] border border-white/[0.06]">
            <p className="text-xl font-black text-cyan-400">{accuracy}%</p>
            <p className="text-[10px] text-white/30 uppercase mt-1">Accuracy</p>
          </div>
          <div className="p-4 rounded-xl bg-white/[0.04] border border-white/[0.06]">
            <p className="text-xl font-black text-amber-400">{monsterLp}</p>
            <p className="text-[10px] text-white/30 uppercase mt-1">Monster LP</p>
          </div>
        </div>

        <div className="flex items-center justify-center gap-3">
          <button
            onClick={startDuel}
            className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-purple-500 to-purple-700 text-white text-sm font-bold hover:from-purple-400 hover:to-purple-600 transition-all"
          >
            <RotateCcw className="w-4 h-4" /> Rematch
          </button>
          <Link
            href="/dashboard/games/quiz"
            className="flex items-center gap-2 px-6 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white/60 text-sm font-bold hover:bg-white/[0.08] transition-all"
          >
            <Home className="w-4 h-4" /> Lobby
          </Link>
        </div>
      </div>
    </div>
  );
}