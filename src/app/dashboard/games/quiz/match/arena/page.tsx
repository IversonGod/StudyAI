"use client";

import { useState, useRef, useEffect, useCallback, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Swords,
  Shield,
  Trophy,
  Skull,
  Crosshair,
  RotateCcw,
  Clock,
  Star,
  Flag,
  Loader2,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";

// ─── Constants ────────────────────────────────────────────

const START_HP = 8000;

type Difficulty = "basic" | "mild" | "hard";

const DIFF_CONFIG: Record<Difficulty, { color: string; damage: number; label: string }> = {
  basic: { color: "#34d399", damage: 400, label: "BASIC" },
  mild: { color: "#fbbf24", damage: 700, label: "MILD" },
  hard: { color: "#f87171", damage: 1200, label: "HARD" },
};

// ─── Types ────────────────────────────────────────────────

interface MyCard {
  cardId: string;
  content: string;
  difficulty: Difficulty;
  matched: boolean;
  wrong: boolean;
}

interface OppCard {
  cardId: string;
  matched: boolean;
  wrong: boolean;
}

interface DuelView {
  matchId: string;
  language: string;
  round: 1 | 2;
  phase: "question" | "answer" | "finished";
  winner: string | null | "draw";
  endedBy: "natural" | "surrender" | null;
  me: { id: string; name: string };
  opp: { id: string; name: string } | null;
  role: "questioner" | "answerer";
  hp: { me: number; opp: number };
  myCards: MyCard[];
  oppCards: OppCard[];
  currentQuestion: { cardId: string; content: string; difficulty: Difficulty } | null;
  currentWrongCardId: string | null;
}

type Screen = "loading" | "error" | "playing" | "finished";

interface CombatEntry {
  text: string;
  color: string;
}

type PlayerKey = "me" | "opp";

// ─── Component ────────────────────────────────────────────

function ArenaInner() {
  const searchParams = useSearchParams();
  const matchId = searchParams.get("matchId");
  const router = useRouter();
  const { user } = useAuth();

  const playerName = user?.user_metadata?.first_name || user?.email?.split("@")[0] || "You";

  const [view, setView] = useState<DuelView | null>(null);
  const [screen, setScreen] = useState<Screen>("loading");
  const [errorMsg, setErrorMsg] = useState("");
  const [combatLog, setCombatLog] = useState<CombatEntry[]>([]);
  const [showDamage, setShowDamage] = useState<{
    target: PlayerKey;
    amount: number;
    id: number;
  } | null>(null);
  const [roundBanner, setRoundBanner] = useState(false);
  const [connected, setConnected] = useState(true);
  const [surrenderArmed, setSurrenderArmed] = useState(false);

  const prevViewRef = useRef<DuelView | null>(null);
  const surrenderTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showDmgLocal = useCallback((target: PlayerKey, amount: number) => {
    const id = Date.now() + Math.random();
    setShowDamage({ target, amount, id });
    setTimeout(() => setShowDamage((s) => (s?.id === id ? null : s)), 1400);
  }, []);

  const applyView = useCallback(
    (next: DuelView) => {
      const prev = prevViewRef.current;
      prevViewRef.current = next;
      setView(next);

      if (!prev) {
        setCombatLog([
          { text: `═══ ROUND ${next.round} ═══`, color: "#f5c542" },
          { text: `${next.me.name} vs ${next.opp?.name ?? "Opponent"}`, color: "#b9a0e0" },
        ]);
        setScreen("playing");
        return;
      }

      // Match finished
      if (next.phase === "finished") {
        setScreen("finished");
        if (next.endedBy === "surrender") {
          const surrenderer =
            next.winner === next.me.id ? next.opp?.name ?? "Opponent" : next.me.name;
          setCombatLog((l) => [
            ...l.slice(-19),
            { text: `${surrenderer} surrendered the duel!`, color: "#f87171" },
          ]);
        }
      }

      // Round transition
      if (next.round !== prev.round) {
        setCombatLog((l) => [
          ...l.slice(-19),
          { text: `═══ ROUND ${next.round} — ROLES SWAP ═══`, color: "#8b5cf6" },
        ]);
        setRoundBanner(true);
        setTimeout(() => setRoundBanner(false), 2500);
      }

      // A question was revealed
      const revealed = next.currentQuestion;
      if (
        revealed &&
        (!prev.currentQuestion || prev.currentQuestion.cardId !== revealed.cardId)
      ) {
        const revealer = next.role === "questioner" ? next.me.name : next.opp?.name ?? "Opponent";
        setCombatLog((l) => [
          ...l.slice(-19),
          {
            text: `${revealer} revealed: "${revealed.content.slice(0, 42)}..."`,
            color: "#22d3ee",
          },
        ]);
      }

      // HP loss → wrong answer
      if (next.hp.me < prev.hp.me) {
        const dmg = prev.hp.me - next.hp.me;
        showDmgLocal("me", dmg);
        setCombatLog((l) => [
          ...l.slice(-19),
          { text: `${next.opp?.name ?? "Opponent"} answered wrong! -${dmg} HP`, color: "#f87171" },
        ]);
      } else if (next.hp.opp < prev.hp.opp) {
        const dmg = prev.hp.opp - next.hp.opp;
        showDmgLocal("opp", dmg);
        setCombatLog((l) => [
          ...l.slice(-19),
          { text: `${next.me.name} answered wrong! -${dmg} HP`, color: "#f87171" },
        ]);
      }

      // Correct match resolved
      if (
        prev.phase === "answer" &&
        (next.phase === "question" || next.phase === "finished") &&
        next.endedBy !== "surrender"
      ) {
        setCombatLog((l) => [...l.slice(-19), { text: "Correct match!", color: "#34d399" }]);
      }
    },
    [showDmgLocal]
  );

  // ─── Poll match state ────────────────────────────────────

  useEffect(() => {
    if (!matchId || !user || screen === "finished") return;
    let cancelled = false;

    const poll = async () => {
      try {
        const res = await fetch(`/api/quiz/match/${matchId}?user_id=${user.id}`);
        const data = await res.json();
        if (cancelled) return;
        if (data.error) {
          setErrorMsg(data.error);
          setScreen("error");
          return;
        }
        setConnected(true);
        applyView(data);
      } catch {
        if (cancelled) return;
        setConnected(false);
      }
    };

    poll();
    const t = setInterval(poll, 1500);
    return () => {
      cancelled = true;
      clearInterval(t);
    };
  }, [matchId, user, screen, applyView]);

  // ─── Cleanup finished match ──────────────────────────────

  useEffect(() => {
    if (screen !== "finished" || !matchId) return;
    const t = setTimeout(() => {
      fetch(`/api/quiz/match/${matchId}?user_id=${user?.id ?? ""}`, {
        method: "DELETE",
      }).catch(() => {});
    }, 6000);
    return () => clearTimeout(t);
  }, [screen, matchId, user]);

  // ─── Send a move ─────────────────────────────────────────

  const sendMove = useCallback(
    (type: "question" | "answer", card: { cardId: string; matched: boolean }) => {
      if (!view || !user || view.phase === "finished") return;
      const allowed =
        type === "question"
          ? view.role === "questioner" && view.phase === "question" && !card.matched
          : view.role === "answerer" &&
            view.phase === "answer" &&
            !!view.currentQuestion &&
            !card.matched;
      if (!allowed) return;

      fetch(`/api/quiz/match/${view.matchId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: user.id, type, cardId: card.cardId }),
      })
        .then((res) => res.json())
        .then((data) => {
          if (data && data.myCards) applyView(data);
        })
        .catch(() =>
          setCombatLog((l) => [...l.slice(-19), { text: "Move failed — retrying...", color: "#f87171" }])
        );
    },
    [view, user, applyView]
  );

  // ─── Surrender ───────────────────────────────────────────

  const armSurrender = useCallback(() => {
    setSurrenderArmed(true);
    if (surrenderTimerRef.current) clearTimeout(surrenderTimerRef.current);
    surrenderTimerRef.current = setTimeout(() => setSurrenderArmed(false), 3000);
  }, []);

  const doSurrender = useCallback(() => {
    if (!view || !user || view.phase === "finished") return;
    fetch(`/api/quiz/match/${view.matchId}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user_id: user.id, type: "surrender" }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data && data.myCards) applyView(data);
      })
      .catch(() =>
        setCombatLog((l) => [...l.slice(-19), { text: "Surrender failed — retrying...", color: "#f87171" }])
      );
  }, [view, user, applyView]);

  useEffect(() => {
    return () => {
      if (surrenderTimerRef.current) clearTimeout(surrenderTimerRef.current);
    };
  }, []);

  // ─── Loading / Error screens ─────────────────────────────

  if (screen === "loading") {
    return (
      <div className="duel-bg relative w-full h-full flex items-center justify-center">
        <div className="duel-grid-overlay absolute inset-0" />
        <div className="relative z-10 text-center space-y-4">
          <div className="relative mx-auto w-20 h-20">
            <div className="absolute inset-0 rounded-full border-2 border-white/10" />
            <div className="absolute inset-0 rounded-full border-2 border-t-[#f5c542] animate-spin" />
            <span className="absolute inset-0 flex items-center justify-center text-2xl">⚔️</span>
          </div>
          <p className="text-[11px] font-black tracking-[0.3em] text-[#ffe9a8] uppercase">
            <Loader2 className="w-3 h-3 inline mr-1 animate-spin" />
            Loading arena...
          </p>
        </div>
      </div>
    );
  }

  if (screen === "error") {
    return (
      <div className="duel-bg relative w-full h-full flex items-center justify-center overflow-hidden">
        <div className="duel-grid-overlay absolute inset-0" />
        <div className="relative z-10 w-full max-w-md px-6 text-center space-y-5">
          <div className="w-16 h-16 rounded-2xl bg-[#f87171]/10 border border-[#f87171]/30 flex items-center justify-center mx-auto">
            <Skull className="w-8 h-8 text-[#f87171]" />
          </div>
          <div className="space-y-1.5">
            <h2 className="text-2xl font-black tracking-wide duel-gold-text">
              DUEL NOT FOUND
            </h2>
            <p className="text-sm text-[#b9a0e0]">{errorMsg || "This match no longer exists."}</p>
          </div>
          <Link
            href="/dashboard/games/quiz/match"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#f5c542] to-[#b37f16] text-[#160826] text-sm font-bold hover:from-[#ffe9a8] hover:to-[#f5c542] transition-all"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Matchmaking
          </Link>
        </div>
      </div>
    );
  }

  const opponentName = view?.opp?.name ?? "Opponent";

  // ─── Final Result ────────────────────────────────────────

  if (screen === "finished") {
    const isVictory = !!user && view?.winner === user.id;
    const isDraw = view?.winner === "draw";

    return (
      <div className="duel-bg relative w-full h-full flex items-center justify-center overflow-hidden">
        <div className="duel-grid-overlay absolute inset-0" />
        <div
          className="absolute inset-0"
          style={{
            background: isDraw
              ? "radial-gradient(ellipse at center, rgba(139,92,246,0.15), transparent 70%)"
              : isVictory
                ? "radial-gradient(ellipse at center, rgba(52,211,153,0.15), transparent 70%)"
                : "radial-gradient(ellipse at center, rgba(248,113,113,0.15), transparent 70%)",
          }}
        />

        <div className="relative z-10 w-full max-w-md px-6 text-center space-y-7">
          <div className="relative mx-auto w-24 h-24">
            {isDraw ? (
              <Swords
                className="w-24 h-24 text-[#8b5cf6]"
                style={{ filter: "drop-shadow(0 0 24px rgba(139,92,246,0.5))" }}
              />
            ) : isVictory ? (
              <Trophy
                className="w-24 h-24 text-[#f5c542]"
                style={{ filter: "drop-shadow(0 0 24px rgba(245,197,66,0.5))" }}
              />
            ) : (
              <Skull
                className="w-24 h-24 text-[#f87171]"
                style={{ filter: "drop-shadow(0 0 24px rgba(248,113,113,0.5))" }}
              />
            )}
          </div>

          <div className="space-y-1">
            <h2 className="text-3xl font-black tracking-wide">
              <span className="duel-gold-text">
                {isDraw ? "DRAW" : isVictory ? "VICTORY!" : "DEFEAT"}
              </span>
            </h2>
            <p className="text-sm text-[#b9a0e0]">
              {isDraw
                ? "Both duelists gave it their all!"
                : isVictory
                  ? view?.endedBy === "surrender"
                    ? `${opponentName} surrendered — victory!`
                    : `${playerName} outplayed ${opponentName}!`
                  : view?.endedBy === "surrender"
                    ? "You surrendered the duel."
                    : `${opponentName} was too strong...`}
            </p>
          </div>

          {/* HP comparison */}
          <div className="flex items-center justify-center gap-6">
            <div
              className={`p-4 rounded-xl border ${
                isVictory ? "border-[#34d399]/40 bg-[#34d399]/10" : "border-white/[0.08] bg-white/[0.04]"
              }`}
            >
              <p className="text-[10px] text-[#b9a0e0] uppercase mb-1 truncate max-w-[80px]">
                {playerName}
              </p>
              <p
                className="text-2xl font-black"
                style={{ color: isVictory ? "#34d399" : "#b9a0e0" }}
              >
                {(view?.hp.me ?? 0).toLocaleString()}
              </p>
              <p className="text-[10px] text-[#b9a0e0]/60">HP</p>
            </div>
            <span className="text-[#f5c542] font-black text-lg">VS</span>
            <div
              className={`p-4 rounded-xl border ${
                !isVictory && !isDraw
                  ? "border-[#f87171]/40 bg-[#f87171]/10"
                  : "border-white/[0.08] bg-white/[0.04]"
              }`}
            >
              <p className="text-[10px] text-[#b9a0e0] uppercase mb-1 truncate max-w-[80px]">
                {opponentName}
              </p>
              <p
                className="text-2xl font-black"
                style={{ color: !isVictory && !isDraw ? "#f87171" : "#b9a0e0" }}
              >
                {(view?.hp.opp ?? 0).toLocaleString()}
              </p>
              <p className="text-[10px] text-[#b9a0e0]/60">HP</p>
            </div>
          </div>

          {/* Combat Log */}
          <div className="duel-frame rounded-2xl p-4 text-left max-h-40 overflow-y-auto">
            <p className="text-[10px] font-bold tracking-[0.25em] text-[#f5c542]/70 uppercase mb-2">
              Combat Log
            </p>
            {combatLog.map((entry, idx) => (
              <p key={idx} className="text-[11px] leading-relaxed" style={{ color: entry.color }}>
                {entry.text}
              </p>
            ))}
          </div>

          <div className="flex items-center justify-center gap-3">
            <button
              onClick={() => router.push("/dashboard/games/quiz/match")}
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#f5c542] to-[#b37f16] text-[#160826] text-sm font-bold hover:from-[#ffe9a8] hover:to-[#f5c542] transition-all"
            >
              <RotateCcw className="w-4 h-4" /> Duel Again
            </button>
            <Link
              href="/dashboard/games/quiz"
              className="flex items-center gap-2 px-6 py-3 rounded-xl border border-[#f5c542]/30 bg-[#160826]/60 text-[#f5c542] text-sm font-bold hover:bg-[#f5c542]/10 transition-all"
            >
              <ArrowLeft className="w-4 h-4" /> Lobby
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ─── Main Arena ──────────────────────────────────────────

  const isQuestioner = view?.role === "questioner";
  const isQuestionPhase = view?.phase === "question";
  const isAnswerPhase = view?.phase === "answer";
  const isFinished = view?.phase === "finished";
  const myHp = view?.hp.me ?? START_HP;
  const oppHp = view?.hp.opp ?? START_HP;
  const questionerName = isQuestioner ? playerName : opponentName;
  const answererName = isQuestioner ? opponentName : playerName;

  const myDeck = view?.myCards ?? [];
  const oppDeck = view?.oppCards ?? [];

  return (
    <div className="duel-bg relative w-full h-full flex flex-col overflow-hidden">
      <div className="duel-grid-overlay absolute inset-0 pointer-events-none" />

      {/* Back button */}
      <Link
        href="/dashboard/games/quiz/match"
        className="absolute top-4 left-4 z-20 flex items-center justify-center w-10 h-10 rounded-lg border border-[#f5c542]/40 bg-[#160826]/80 text-[#f5c542] hover:bg-[#f5c542]/10 transition-all"
      >
        <ArrowLeft className="w-5 h-5" />
      </Link>

      {!connected && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#f87171]/10 border border-[#f87171]/40">
          <Loader2 className="w-3 h-3 text-[#f87171] animate-spin" />
          <span className="text-[10px] font-bold text-[#f87171] uppercase tracking-wider">
            Reconnecting...
          </span>
        </div>
      )}

      {/* Round banner */}
      {roundBanner && (
        <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 z-30 flex justify-center pointer-events-none">
          <div className="flex items-center gap-2 px-6 py-3 rounded-xl bg-[#8b5cf6]/15 border border-[#8b5cf6]/40 backdrop-blur-sm">
            <RotateCcw className="w-5 h-5 text-[#8b5cf6] animate-spin" />
            <span className="text-lg font-black text-[#c4b5fd] uppercase tracking-widest">
              Roles swap — Round 2!
            </span>
          </div>
        </div>
      )}

      {/* Top: Opponent Info + HP */}
      <div className="relative z-10 shrink-0 flex items-center justify-between px-5 pt-4 pb-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#f87171]/15 border border-[#f87171]/30 flex items-center justify-center">
            <Skull className="w-5 h-5 text-[#f87171]" />
          </div>
          <div>
            <p className="text-xs font-bold text-white uppercase tracking-wider">{opponentName}</p>
            <div className="flex items-center gap-1.5 mt-0.5">
              <Shield className="w-3 h-3 text-[#f87171]" />
              <span className="text-sm font-black font-mono text-[#f87171]">
                {oppHp.toLocaleString()}
              </span>
              <span className="text-[10px] text-[#b9a0e0]/50">HP</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-lg bg-[#f5c542]/10 border border-[#f5c542]/30 text-[10px] font-bold text-[#f5c542] uppercase tracking-wider">
            Round {view?.round ?? 1}/2
          </span>
          <button
            onClick={() => (surrenderArmed ? doSurrender() : armSurrender())}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[10px] font-bold uppercase tracking-wider transition-all ${
              surrenderArmed
                ? "border-[#f87171] bg-[#f87171]/25 text-[#f87171] shadow-[0_0_14px_rgba(248,113,113,0.3)]"
                : "border-[#f87171]/40 bg-[#f87171]/10 text-[#f87171]/80 hover:bg-[#f87171]/20 hover:text-[#f87171]"
            }`}
          >
            <Flag className="w-3 h-3" />
            {surrenderArmed ? "Confirm?" : "Surrender"}
          </button>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right">
            <p className="text-xs font-bold text-white uppercase tracking-wider">{playerName}</p>
            <div className="flex items-center gap-1.5 mt-0.5 justify-end">
              <span className="text-[10px] text-[#b9a0e0]/50">HP</span>
              <span className="text-sm font-black font-mono text-[#22d3ee]">
                {myHp.toLocaleString()}
              </span>
              <Shield className="w-3 h-3 text-[#22d3ee]" />
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#22d3ee]/15 border border-[#22d3ee]/30 flex items-center justify-center">
            <Star className="w-5 h-5 text-[#22d3ee]" />
          </div>
        </div>
      </div>

      {/* HP Bars */}
      <div className="relative z-10 shrink-0 px-5 pb-2 space-y-1">
        <div className="h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-700"
            style={{
              width: `${(oppHp / START_HP) * 100}%`,
              background: "linear-gradient(90deg, #f87171, #ef4444)",
            }}
          />
        </div>
        <div className="h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-700"
            style={{
              width: `${(myHp / START_HP) * 100}%`,
              background: "linear-gradient(90deg, #22d3ee, #06b6d4)",
            }}
          />
        </div>
      </div>

      {/* Center: Play Area */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center min-h-0 px-4">
        {/* Phase indicator */}
        <div className="mb-4">
          {isQuestionPhase && (
            <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#22d3ee]/10 border border-[#22d3ee]/30">
              <Crosshair className="w-4 h-4 text-[#22d3ee]" />
              <span className="text-xs font-bold text-[#22d3ee] uppercase tracking-wider">
                {isQuestioner
                  ? "Your turn — pick a question card"
                  : `Waiting for ${questionerName} to pick a question...`}
              </span>
            </div>
          )}
          {isAnswerPhase && (
            <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#f5c542]/10 border border-[#f5c542]/30">
              <Clock className="w-4 h-4 text-[#f5c542] animate-pulse" />
              <span className="text-xs font-bold text-[#f5c542] uppercase tracking-wider">
                {!isQuestioner
                  ? "Your turn — find the matching answer!"
                  : `Waiting for ${answererName} to answer...`}
              </span>
            </div>
          )}
          {isFinished && (
            <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#8b5cf6]/10 border border-[#8b5cf6]/30">
              <Trophy className="w-4 h-4 text-[#8b5cf6]" />
              <span className="text-xs font-bold text-[#8b5cf6] uppercase tracking-wider">
                Duel complete!
              </span>
            </div>
          )}
        </div>

        {/* Opponent Cards Row (face-down) */}
        <div className="flex items-center justify-center gap-2 sm:gap-3 mb-6">
          {oppDeck.map((card) => {
            const isWrong = view?.currentWrongCardId === card.cardId;
            return (
              <div
                key={card.cardId}
                className={`
                  relative w-[100px] sm:w-[120px] h-[140px] sm:h-[170px] rounded-xl border-2 transition-all duration-300 shrink-0
                  ${card.matched
                    ? "opacity-30"
                    : isWrong
                      ? "border-[#f87171] bg-[#f87171]/10 shadow-[0_0_20px_rgba(248,113,113,0.3)]"
                      : "border-white/[0.12] bg-[#0e0520]/95"}
                `}
              >
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <div className="w-10 h-10 rounded-lg bg-[#8b5cf6]/20 border border-[#8b5cf6]/30 flex items-center justify-center mb-2">
                    <span className="text-lg">❓</span>
                  </div>
                  <p className="text-[9px] text-[#b9a0e0]/40 uppercase tracking-widest">Answer</p>
                </div>
                {card.matched && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-xl">
                    <span className="text-2xl">✓</span>
                  </div>
                )}
                {card.wrong && (
                  <div className="absolute inset-0 flex items-center justify-center bg-[#f87171]/20 rounded-xl animate-pulse">
                    <span className="text-2xl">✗</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* VS Divider */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-px bg-[#f5c542]/20" />
          <span className="text-[10px] font-black text-[#f5c542]/50 tracking-[0.3em]">VS</span>
          <div className="w-12 h-px bg-[#f5c542]/20" />
        </div>

        {/* Player Cards Row */}
        <div className="flex items-center justify-center gap-2 sm:gap-3">
          {myDeck.map((card) => {
            const isSelected =
              isQuestioner && isAnswerPhase && view?.currentQuestion?.cardId === card.cardId;
            const isWrong = view?.currentWrongCardId === card.cardId;
            const clickable = isQuestioner
              ? isQuestionPhase && !card.matched
              : isAnswerPhase && !!view?.currentQuestion && !card.matched;
            const diffCfg = DIFF_CONFIG[card.difficulty];

            return (
              <button
                key={card.cardId}
                onClick={() => sendMove(isQuestioner ? "question" : "answer", card)}
                disabled={!clickable || isFinished}
                className={`
                  relative w-[100px] sm:w-[120px] h-[140px] sm:h-[170px] rounded-xl border-2 transition-all duration-300 shrink-0
                  ${card.matched
                    ? "opacity-30 cursor-default"
                    : card.wrong
                      ? "border-[#f87171] bg-[#f87171]/10 shadow-[0_0_20px_rgba(248,113,113,0.3)]"
                      : isSelected
                        ? "border-[#f5c542] bg-[#f5c542]/10 shadow-[0_0_24px_rgba(245,197,66,0.3)] scale-105"
                        : isWrong
                          ? "border-[#f87171] bg-[#f87171]/10"
                          : "border-[#22d3ee]/40 bg-[#0e1528]/95 hover:border-[#22d3ee]/70 hover:shadow-[0_0_18px_rgba(34,211,238,0.15)]"
                  }
                  ${clickable ? "cursor-pointer" : ""}
                `}
              >
                <div className="absolute inset-0 flex flex-col items-center justify-center p-2.5 text-center">
                  {isQuestioner && (
                    <span
                      className="text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded-md mb-2"
                      style={{ background: `${diffCfg.color}20`, color: diffCfg.color }}
                    >
                      {diffCfg.label}
                    </span>
                  )}
                  <p className="text-[11px] sm:text-xs font-semibold text-[#ffe9a8] leading-snug line-clamp-5">
                    {card.content}
                  </p>
                  {card.matched && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-xl">
                      <span className="text-2xl">✓</span>
                    </div>
                  )}
                </div>
                {card.wrong && (
                  <div className="absolute inset-0 flex items-center justify-center bg-[#f87171]/20 rounded-xl animate-pulse">
                    <span className="text-2xl">✗</span>
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Floating Damage */}
        {showDamage && (
          <div
            key={showDamage.id}
            className={`absolute z-30 pointer-events-none text-3xl font-black font-mono ${
              showDamage.target === "me" ? "bottom-32 left-8" : "top-24 right-8"
            }`}
            style={{
              color: "#f87171",
              textShadow: "0 0 16px rgba(248,113,113,0.7)",
              animation: "float-up 1.2s ease forwards",
            }}
          >
            -{showDamage.amount}
          </div>
        )}
      </div>

      {/* Bottom: Combat Log */}
      <div className="relative z-10 shrink-0 px-4 pb-4">
        <div className="duel-frame rounded-xl px-4 py-3 max-h-28 overflow-y-auto">
          <p className="text-[9px] font-bold tracking-[0.25em] text-[#f5c542]/60 uppercase mb-1.5">
            Combat Log
          </p>
          {combatLog.map((entry, idx) => (
            <p key={idx} className="text-[11px] leading-relaxed" style={{ color: entry.color }}>
              {entry.text}
            </p>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function DuelArenaPage() {
  return (
    <Suspense
      fallback={
        <div className="duel-bg relative w-full h-full flex items-center justify-center">
          <div className="duel-grid-overlay absolute inset-0" />
          <div className="relative z-10 text-center space-y-4">
            <div className="relative mx-auto w-20 h-20">
              <div className="absolute inset-0 rounded-full border-2 border-white/10" />
              <div className="absolute inset-0 rounded-full border-2 border-t-[#f5c542] animate-spin" />
              <span className="absolute inset-0 flex items-center justify-center text-2xl">⚔️</span>
            </div>
            <p className="text-[11px] font-black tracking-[0.3em] text-[#ffe9a8] uppercase">
              Loading arena...
            </p>
          </div>
        </div>
      }
    >
      <ArenaInner />
    </Suspense>
  );
}