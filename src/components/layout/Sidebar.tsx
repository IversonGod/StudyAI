"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/ui/Avatar";
import { useAuth } from "@/components/AuthProvider";
import { useUserProfile } from "@/lib/useUserProfile";
import {
  LayoutDashboard,
  Bot,
  FileText,
  Layers,
  Calendar,
  Gamepad2,
  Code,
  Trophy,
  Award,
  User,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useState } from "react";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/assistant", label: "AI Assistant", icon: Bot },
  { href: "/dashboard/notes", label: "Notes", icon: FileText },
  { href: "/dashboard/flashcards", label: "Flashcards", icon: Layers },
  { href: "/dashboard/planner", label: "Study Planner", icon: Calendar },
  { href: "/dashboard/games", label: "Games", icon: Gamepad2 },
  { href: "/dashboard/code-review", label: "Code Review", icon: Code },
  { href: "/dashboard/leaderboard", label: "Leaderboard", icon: Trophy },
  { href: "/dashboard/achievements", label: "Achievements", icon: Award },
];

const bottomItems = [
  { href: "/dashboard/profile", label: "Profile", icon: User },
];

export function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const { user } = useAuth();
  const { profile } = useUserProfile();
  const userName = user?.user_metadata?.full_name || user?.email?.split("@")[0] || "Student";
  const userLevel = profile.level || 1;

  return (
    <aside
      className={cn(
        "hidden lg:flex flex-col h-screen sticky top-0 bg-[#0F172A] border-r border-[#475569]/30 transition-all duration-300 z-40",
        collapsed ? "w-[68px]" : "w-[240px]"
      )}
    >
      <div className={cn("flex items-center gap-3 px-4 h-16 border-b border-[#475569]/30", collapsed && "justify-center")}>
        <div className="w-8 h-8 rounded-xl bg-[#0047BB] flex items-center justify-center shrink-0">
          <Bot className="w-4 h-4 text-white" />
        </div>
        {!collapsed && (
          <div className="overflow-hidden">
            <h1 className="text-sm font-bold text-[#E2E8F0] truncate">StudyAI</h1>
            <p className="text-[10px] text-[#64748B] truncate">Wesleyan University</p>
          </div>
        )}
      </div>

      <nav className="flex-1 px-2 py-3 space-y-0.5 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all duration-200 group",
                collapsed && "justify-center px-2",
                isActive
                  ? "bg-[#0047BB]/20 text-[#E2E8F0] border border-[#0047BB]/30"
                  : "text-[#64748B] hover:text-[#E2E8F0] hover:bg-[#1E293B]"
              )}
              title={collapsed ? item.label : undefined}
            >
              <item.icon className={cn("w-[18px] h-[18px] shrink-0", isActive ? "text-[#0047BB]" : "text-[#64748B] group-hover:text-[#E2E8F0]")} />
              {!collapsed && <span className="truncate">{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      <div className="px-2 py-2 border-t border-[#475569]/30 space-y-0.5">
        {bottomItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all duration-200 group",
                collapsed && "justify-center px-2",
                isActive
                  ? "bg-[#0047BB]/20 text-[#E2E8F0] border border-[#0047BB]/30"
                  : "text-[#64748B] hover:text-[#E2E8F0] hover:bg-[#1E293B]"
              )}
              title={collapsed ? item.label : undefined}
            >
              <item.icon className={cn("w-[18px] h-[18px] shrink-0", isActive ? "text-[#0047BB]" : "text-[#64748B] group-hover:text-[#E2E8F0]")} />
              {!collapsed && <span className="truncate">{item.label}</span>}
            </Link>
          );
        })}
      </div>

      <div className={cn("px-3 py-3 border-t border-[#475569]/30", collapsed && "px-2")}>
        {!collapsed ? (
          <div className="flex items-center gap-3">
            <Avatar name={userName} size="sm" />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-[#E2E8F0] truncate">{userName}</p>
              <p className="text-[10px] text-[#64748B] truncate">Level {userLevel}</p>
            </div>
          </div>
        ) : (
          <Avatar name={userName} size="sm" className="mx-auto" />
        )}
      </div>

      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-20 w-6 h-6 rounded-full bg-[#0F172A] border border-[#475569] flex items-center justify-center text-[#64748B] hover:text-[#E2E8F0] hover:bg-[#1E293B] transition-all"
      >
        {collapsed ? <ChevronRight className="w-3 h-3" /> : <ChevronLeft className="w-3 h-3" />}
      </button>
    </aside>
  );
}
