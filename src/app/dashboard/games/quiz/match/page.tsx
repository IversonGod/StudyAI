"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Swords,
  Users,
  ArrowLeft,
  Loader2,
  Crosshair,
  ChevronRight,
  Shield,
  Trophy,
  Brain,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";

type Language =
  | "python"
  | "javascript"
  | "java"
  | "csharp"
  | "cpp"
  | "typescript"
  | "php"
  | "sql"
  | "react"
  | "kotlin";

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

type Phase = "select" | "searching";

export default function QuizMatchPage() {
  const { user } = useAuth();
  const [language, setLanguage] = useState<Language | null>(null);
  const [phase, setPhase] = useState<Phase>("select");
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const selectedLang = LANGUAGES.find((l) => l.id === language);

  const clearPoll = () => {
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
  };

  useEffect(() => {
    if (phase !== "searching" || !language || !user) return;

    let cancelled = false;

    const goToArena = (matchId: string) => {
      clearPoll();
      router.push(`/dashboard/games/quiz/match/arena?matchId=${matchId}`);
    };

    const join = async () => {
      try {
        const res = await fetch("/api/quiz/match/queue", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            user_id: user.id,
            user_email: user.email,
            user_name:
              user.user_metadata?.first_name ||
              user.email?.split("@")[0] ||
              "Player",
            language,
          }),
        });
        const data = await res.json();
        if (cancelled) return;
        if (data.status === "matched" && data.matchId) {
          goToArena(data.matchId);
          return;
        }
        if (data.status !== "waiting") {
          setError(data.error || "Failed to join the queue");
        }
      } catch {
        if (!cancelled) setError("Network error while joining the queue");
      }
    };

    join();

    pollRef.current = setInterval(async () => {
      try {
        const res = await fetch(
          `/api/quiz/match/queue?user_id=${user.id}&language=${language}`
        );
        const data = await res.json();
        if (cancelled) return;
        if (data.status === "matched" && data.matchId) {
          goToArena(data.matchId);
        }
      } catch {
        // transient poll errors are ignored; next tick will retry
      }
    }, 2000);

    return () => {
      cancelled = true;
      clearPoll();
    };
  }, [phase, language, user, router]);

  const cancel = () => {
    clearPoll();
    setPhase("select");
    if (user && language) {
      fetch(
        `/api/quiz/match/queue?user_id=${user.id}&language=${language}`,
        { method: "DELETE" }
      ).catch(() => {});
    }
  };

  return (
    <div className="duel-bg relative w-full h-full flex items-center justify-center overflow-hidden">
      <div className="duel-grid-overlay absolute inset-0" />

      <div className="absolute top-14 left-1/2 -translate-x-1/2 w-[440px] h-[440px] rounded-full bg-[#8b5cf6]/20 blur-[120px]" />
      <div className="absolute bottom-8 right-8 w-72 h-72 rounded-full bg-[#f5c542]/10 blur-[100px]" />

      {/* back */}
      <Link
        href="/dashboard/games/quiz"
        className="absolute top-5 left-5 z-10 flex items-center justify-center w-11 h-11 rounded-lg border border-[#f5c542]/40 bg-[#160826]/80 text-[#f5c542] hover:bg-[#f5c542]/10 hover:shadow-[0_0_18px_rgba(245,197,66,0.25)] transition-all"
      >
        <ArrowLeft className="w-5 h-5" />
      </Link>

      {phase === "select" ? (
        <div className="relative w-full max-w-xl px-6 py-10 text-center space-y-8">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#f5c542]/50 bg-[#f5c542]/10">
              <Users className="w-4 h-4 text-[#f5c542]" />
              <span className="text-[11px] font-black tracking-[0.3em] text-[#ffe9a8] uppercase">
                Online Duel
              </span>
            </div>
            <h1 className="text-4xl font-black tracking-tight">
              <span className="duel-gold-text drop-shadow-[0_2px_0_rgba(20,8,40,0.9)]">
                CHOOSE YOUR LANGUAGE
              </span>
            </h1>
            <p className="text-sm text-[#b9a0e0]">
              Select a language first, then find a ranked opponent
            </p>
          </div>

          {/* Language Selection */}
          <div className="duel-frame rounded-2xl p-5">
            <p className="text-[10px] font-bold tracking-[0.25em] text-[#f5c542]/70 uppercase mb-4 text-left">
              Choose Language
            </p>
            <div className="grid grid-cols-5 gap-2">
              {LANGUAGES.map((l) => (
                <button
                  key={l.id}
                  onClick={() => setLanguage(l.id)}
                  className={`p-3 rounded-xl border text-center transition-all ${
                    language === l.id
                      ? "bg-[#f5c542]/10 border-[#f5c542]/40 text-[#ffe9a8] shadow-[0_0_16px_rgba(245,197,66,0.15)]"
                      : "bg-white/[0.03] border-white/[0.06] text-[#b9a0e0]/60 hover:bg-white/[0.06] hover:text-[#e6d9ff]"
                  }`}
                >
                  <div className="text-lg font-mono font-bold">{l.icon}</div>
                  <p className="text-[10px] font-bold uppercase mt-1">{l.label}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Find Match */}
          <button
            onClick={() => {
              setError(null);
              setPhase("searching");
            }}
            disabled={!language}
            className="group relative block w-full overflow-hidden rounded-xl bg-gradient-to-b from-[#f5c542] to-[#b37f16] p-[1px] transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none"
          >
            <div className="relative flex items-center justify-center gap-3 rounded-[11px] bg-[#160826] px-8 py-4 transition-all group-hover:bg-transparent">
              <Crosshair className="w-5 h-5 text-[#f5c542] group-hover:text-[#160826] transition-colors" />
              <span className="text-sm font-black text-[#f5c542] uppercase tracking-[0.15em] group-hover:text-[#160826] transition-colors">
                {language ? `Find Match · ${selectedLang?.label}` : "Find Match"}
              </span>
              <ChevronRight className="w-5 h-5 text-[#f5c542] group-hover:text-[#160826] transition-colors" />
            </div>
          </button>

          {!language && (
            <p className="text-[10px] text-[#f5c542]/60 uppercase tracking-widest">
              Select a language to find a match
            </p>
          )}

          {/* Feature teasers */}
          <div className="flex items-center justify-center gap-8">
            <span className="flex items-center gap-1.5 text-[10px] text-[#b9a0e0]/70 uppercase tracking-widest">
              <Swords className="w-3.5 h-3.5 text-[#f5c542]" /> LP Duels
            </span>
            <span className="flex items-center gap-1.5 text-[10px] text-[#b9a0e0]/70 uppercase tracking-widest">
              <Brain className="w-3.5 h-3.5 text-[#8b5cf6]" /> Card Power-ups
            </span>
            <span className="flex items-center gap-1.5 text-[10px] text-[#b9a0e0]/70 uppercase tracking-widest">
              <Trophy className="w-3.5 h-3.5 text-[#f5c542]" /> Ranked Ladder
            </span>
          </div>
        </div>
      ) : (
        <div className="relative z-10 w-full max-w-md px-6 text-center space-y-8">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#f5c542]/50 bg-[#f5c542]/10">
            <Users className="w-4 h-4 text-[#f5c542]" />
            <span className="text-[11px] font-black tracking-[0.3em] text-[#ffe9a8] uppercase">
              Online Duel
            </span>
          </div>

          <div className="relative mx-auto w-24 h-24">
            <div className="absolute inset-0 rounded-full border-2 border-white/10" />
            <div className="absolute inset-0 rounded-full border-2 border-t-[#f5c542] animate-spin" />
            <span className="absolute inset-0 flex items-center justify-center text-3xl">
              {selectedLang?.icon || "🎯"}
            </span>
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl font-black tracking-tight">
              <span className="duel-gold-text drop-shadow-[0_2px_0_rgba(20,8,40,0.9)]">
                SEARCHING FOR OPPONENT
              </span>
            </h1>
            <p className="text-sm text-[#b9a0e0]">
              Finding a ranked duel in{" "}
              <span className="text-[#ffe9a8] font-semibold">
                {selectedLang?.label}
              </span>
              ...
            </p>
          </div>

          <div className="flex items-center justify-center gap-1.5">
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className="w-2 h-2 rounded-full bg-[#f5c542] animate-bounce"
                style={{ animationDelay: `${i * 0.15}s` }}
              />
            ))}
          </div>

          {error && (
            <p className="text-xs text-[#f87171] bg-[#f87171]/10 border border-[#f87171]/30 rounded-lg px-4 py-2.5">
              {error}
            </p>
          )}

          <div className="flex items-center justify-center gap-2 text-[10px] text-[#b9a0e0]/70 uppercase tracking-widest">
            <Shield className="w-3.5 h-3.5 text-[#f5c542]" /> Ranked · Best of 10
          </div>

          <button
            onClick={cancel}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-[#f5c542]/40 bg-[#160826]/80 text-[#f5c542] text-sm font-bold hover:bg-[#f5c542]/10 transition-all"
          >
            <ArrowLeft className="w-4 h-4" /> Cancel
          </button>

          <p className="text-[10px] text-[#b9a0e0]/40 uppercase tracking-widest">
            <Loader2 className="w-3 h-3 inline mr-1 animate-spin" />
            Matching you with an opponent...
          </p>
        </div>
      )}
    </div>
  );
}