"use client";

import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { mockAdminStats } from "@/lib/mock-data";
import {
  Users,
  Activity,
  BookOpen,
  Clock,
  BarChart3,
  TrendingUp,
  Search,
  MoreVertical,
  Brain,
  HelpCircle,
  Layers,
  FileText,
  Calendar,
} from "lucide-react";

export default function AdminPage() {
  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Admin Dashboard</h1>
        <p className="text-sm text-white/40 mt-1">Monitor platform usage and student performance.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon: Users, label: "Total Students", value: mockAdminStats.totalStudents, color: "text-blue-400" },
          { icon: Activity, label: "Active Today", value: mockAdminStats.activeToday, color: "text-emerald-400" },
          { icon: BookOpen, label: "Avg Score", value: `${mockAdminStats.avgScore}%`, color: "text-purple-400" },
          { icon: Clock, label: "Total Study Hours", value: mockAdminStats.totalStudyHours.toLocaleString(), color: "text-amber-400" },
        ].map((stat, i) => (
          <Card key={i} className="p-4">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl bg-white/[0.06] flex items-center justify-center ${stat.color}`}>
                <stat.icon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xl font-bold text-white">{stat.value}</p>
                <p className="text-xs text-white/40">{stat.label}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Subject Difficulty */}
        <Card className="p-6">
          <h2 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-purple-400" /> Most Difficult Subjects
          </h2>
          <div className="space-y-4">
            {mockAdminStats.subjectDifficulty.map((item, i) => (
              <div key={i}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs text-white/60">{item.subject}</span>
                  <span className="text-xs font-medium text-white/70">{item.difficulty}%</span>
                </div>
                <div className="h-2 rounded-full bg-white/[0.06] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${item.difficulty}%`,
                      background: `linear-gradient(90deg, ${item.difficulty > 70 ? "#ef4444" : item.difficulty > 50 ? "#f59e0b" : "#10b981"}, ${item.difficulty > 70 ? "#ef4444cc" : item.difficulty > 50 ? "#f59e0bcc" : "#10b981cc"})`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* AI Tool Usage */}
        <Card className="p-6">
          <h2 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
            <Brain className="w-4 h-4 text-blue-400" /> Most Used AI Tools
          </h2>
          <div className="space-y-3">
            {mockAdminStats.aiToolUsage.map((item, i) => {
              const icons = [Brain, HelpCircle, Layers, FileText, Calendar];
              const Icon = icons[i];
              const maxUsage = Math.max(...mockAdminStats.aiToolUsage.map((a) => a.usage));
              return (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-white/[0.06] flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4 text-white/50" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs text-white/60">{item.tool}</span>
                      <span className="text-xs text-white/40">{item.usage} uses</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-blue-600 to-purple-600"
                        style={{ width: `${(item.usage / maxUsage) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Recent Activity & User Management */}
      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <h2 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-emerald-400" /> Recent Activity
          </h2>
          <div className="space-y-3">
            {mockAdminStats.recentActivity.map((item, i) => (
              <div key={i} className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/[0.04] transition-colors">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-[10px] font-bold text-white shrink-0">
                  {item.student.split(" ").map((n) => n[0]).join("")}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-white/70 truncate">{item.student} <span className="text-white/40">{item.action}</span></p>
                  <p className="text-[10px] text-white/30">{item.time}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-white flex items-center gap-2">
              <Users className="w-4 h-4 text-blue-400" /> User Management
            </h2>
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-white/30" />
              <input
                placeholder="Search..."
                className="h-8 pl-8 pr-3 rounded-lg bg-white/[0.06] border border-white/[0.08] text-xs text-white placeholder:text-white/30 focus:outline-none focus:ring-1 focus:ring-purple-500/30"
              />
            </div>
          </div>
          <div className="space-y-2">
            {["Alex Rivera", "Maria Santos", "James Cruz", "Sarah Lim", "Daniel Reyes"].map((name, i) => (
              <div key={i} className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/[0.04] transition-colors">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-[10px] font-bold text-white shrink-0">
                  {name.split(" ").map((n) => n[0]).join("")}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-white">{name}</p>
                  <p className="text-[10px] text-white/30">Level {12 - i} | {2400 - i * 300} XP</p>
                </div>
                <Badge variant={i < 2 ? "success" : "default"} size="sm">
                  {i < 2 ? "Active" : "Idle"}
                </Badge>
                <button className="p-1 rounded hover:bg-white/[0.08] text-white/30">
                  <MoreVertical className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
