"use client";

import { Search, Bell, Menu, X, Bot } from "lucide-react";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { Avatar } from "@/components/ui/Avatar";
import { useAuth } from "@/components/AuthProvider";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useState } from "react";
import {
  LayoutDashboard,
  FileText,
  Layers,
  Calendar,
  Gamepad2,
  Code,
  Trophy,
  Award,
  User,
} from "lucide-react";

const mobileNavItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/assistant", label: "AI Assistant", icon: Bot },
  { href: "/dashboard/notes", label: "Notes", icon: FileText },
  { href: "/dashboard/flashcards", label: "Flashcards", icon: Layers },
  { href: "/dashboard/planner", label: "Planner", icon: Calendar },
  { href: "/dashboard/games", label: "Games", icon: Gamepad2 },
  { href: "/dashboard/code-review", label: "Code Review", icon: Code },
  { href: "/dashboard/leaderboard", label: "Leaderboard", icon: Trophy },
  { href: "/dashboard/achievements", label: "Badges", icon: Award },
  { href: "/dashboard/profile", label: "Profile", icon: User },
];

export function TopNav() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const { user } = useAuth();
  const userName = user?.user_metadata?.full_name || user?.email?.split("@")[0] || "Student";

  return (
    <>
      <header className="sticky top-0 z-30 h-16 flex items-center justify-between px-4 lg:px-6 border-b border-[#475569]/30 bg-[#0F172A]/80 backdrop-blur-xl">
        <div className="flex items-center gap-3 flex-1">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-xl hover:bg-[#1E293B] text-[#64748B]"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <div className="lg:hidden flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-[#0047BB] flex items-center justify-center">
              <Bot className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="text-sm font-bold text-[#E2E8F0]">StudyAI</span>
          </div>
          <div className="hidden md:flex items-center flex-1 max-w-md">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
              <input
                type="text"
                placeholder="Search notes, flashcards..."
                className="w-full h-9 pl-10 pr-4 rounded-xl bg-[#1E293B] border border-[#475569]/50 text-sm text-[#E2E8F0] placeholder:text-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#0047BB]/30 transition-all"
              />
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button className="md:hidden p-2 rounded-xl hover:bg-[#1E293B] text-[#64748B]">
            <Search className="w-5 h-5" />
          </button>
          <ThemeToggle />
          <button className="relative p-2 rounded-xl hover:bg-[#1E293B] text-[#64748B]">
            <Bell className="w-5 h-5" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
          </button>
          <Link href="/dashboard/profile">
            <Avatar name={userName} size="sm" />
          </Link>
        </div>
      </header>

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={() => setMobileMenuOpen(false)} />
          <div className="absolute left-0 top-0 bottom-0 w-72 bg-[#0F172A] border-r border-[#475569]/30 p-4 overflow-y-auto">
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-[#475569]/30">
              <div className="w-9 h-9 rounded-xl bg-[#0047BB] flex items-center justify-center">
                <Bot className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-sm font-bold text-[#E2E8F0]">StudyAI</h1>
                <p className="text-[10px] text-[#64748B]">Wesleyan University</p>
              </div>
            </div>
            <nav className="space-y-1">
              {mobileNavItems.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all",
                      isActive
                        ? "bg-[#0047BB]/20 text-[#E2E8F0]"
                        : "text-[#64748B] hover:text-[#E2E8F0] hover:bg-[#1E293B]"
                    )}
                  >
                    <item.icon className="w-4 h-4" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>
      )}
    </>
  );
}
