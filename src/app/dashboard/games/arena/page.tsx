"use client";

import { useSearchParams } from "next/navigation";
import TypingArena from "@/components/games/TypingArena";

export default function ArenaPage() {
  const searchParams = useSearchParams();
  const lang = searchParams.get("lang") || "python";
  const mode = searchParams.get("mode") || "coding";

  return (
    <div className="h-full">
      <TypingArena initialLanguage={lang} initialMode={mode} />
    </div>
  );
}
