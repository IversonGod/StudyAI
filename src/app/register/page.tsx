"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import { supabase } from "@/lib/supabase";
import { Eye, EyeOff, Mail, Lock, User, AlertCircle, CheckCircle2 } from "lucide-react";
import { CritiQuestLogo } from "@/components/ui/CritiQuestLogo";

export default function RegisterPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const { signUp } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!firstName || !lastName || !email || !password) {
      setError("Please fill in all required fields.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (!agreed) {
      setError("You must agree to the Terms of Service.");
      return;
    }

    setLoading(true);

    const { data: signUpData, error: signUpError } = await signUp(email, password, {
      first_name: firstName,
      last_name: lastName,
      full_name: `${firstName} ${lastName}`,
    });

    if (signUpError) {
      setError(signUpError.message);
      setLoading(false);
      return;
    }

    const userId = signUpData?.user?.id;
    if (userId) {
      const { error: usersError } = await supabase.from("users").insert({
        id: userId,
        first_name: firstName,
        last_name: lastName,
        email: email,
        password: password,
      });
      if (usersError) console.error("Users table error:", usersError.message);

      const today = new Date();
      const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
      const { error: profileError } = await supabase.from("user_profiles").insert({
        id: userId,
        first_name: firstName,
        last_name: lastName,
        email: email,
        study_hours: 0,
        learning_streak: 1,
        xp_points: 0,
        level: 1,
        programming_progress: 0,
        database_progress: 0,
        networking_progress: 0,
        last_login_date: todayStr,
      });
      if (profileError) console.error("Profile table error:", profileError.message);
    }

    setSuccess("Account created! Please check your email and click the confirmation link before signing in.");
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-[#05040B] flex items-center justify-center p-6 relative overflow-hidden">
      {/* Background Radial Glows */}
      <div className="absolute top-1/2 left-1/3 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-purple-900/20 rounded-full blur-[160px] pointer-events-none" />
      <div className="absolute bottom-10 right-1/4 w-[500px] h-[500px] bg-pink-900/15 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-5xl w-full flex flex-col lg:flex-row items-center justify-between gap-12 lg:gap-16 z-10 py-12">
        {/* Left Side Branding Logo Symbol */}
        <div className="flex flex-col items-center lg:items-start text-center lg:text-left select-none">
          <Link href="/">
            <CritiQuestLogo size="xl" showText={true} />
          </Link>
        </div>

        {/* Right Side Form Card */}
        <div className="w-full flex justify-center lg:justify-end">
          <div className="w-full max-w-md">
            <div className="bg-[#0E0C1C]/80 border border-white/10 rounded-2xl p-8 sm:p-10 shadow-2xl backdrop-blur-2xl">
              <div className="text-center mb-8">
                <h1 className="text-2xl font-bold text-white tracking-tight mb-2">Create Account</h1>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Join CritiQuest and elevate your academic learning journey.
                </p>
              </div>

              {error && (
                <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 mb-4">
                  <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                  <p className="text-xs text-rose-400">{error}</p>
                </div>
              )}

              {success ? (
                <div className="text-center py-6">
                  <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mx-auto mb-4">
                    <CheckCircle2 className="w-7 h-7 text-emerald-400" />
                  </div>
                  <h2 className="text-lg font-bold text-white mb-2">Check your email</h2>
                  <p className="text-xs text-slate-400 mb-6 leading-relaxed">
                    We sent a confirmation link to <span className="text-white font-medium">{email}</span>.
                  </p>
                  <Link
                    href="/login"
                    className="inline-flex items-center justify-center h-11 px-6 text-xs font-bold text-white bg-gradient-to-r from-pink-500 via-purple-600 to-indigo-600 rounded-xl hover:from-pink-400 transition-all shadow-lg shadow-pink-500/25"
                  >
                    Go to Sign In
                  </Link>
                </div>
              ) : (
                <form className="space-y-4" onSubmit={handleSubmit}>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                        FIRST NAME
                      </label>
                      <input
                        type="text"
                        placeholder="Alex"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        className="w-full h-10 px-3.5 rounded-xl bg-[#06040F] border border-white/10 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-pink-500/70 transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                        LAST NAME
                      </label>
                      <input
                        type="text"
                        placeholder="Rivera"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        className="w-full h-10 px-3.5 rounded-xl bg-[#06040F] border border-white/10 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-pink-500/70 transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                      EMAIL ADDRESS
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                      <input
                        type="email"
                        placeholder="ada@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full h-10 pl-9 pr-4 rounded-xl bg-[#06040F] border border-white/10 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-pink-500/70 transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                      PASSWORD
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                      <input
                        type={showPassword ? "text" : "password"}
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full h-10 pl-9 pr-10 rounded-xl bg-[#06040F] border border-white/10 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-pink-500/70 transition-all"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                      CONFIRM PASSWORD
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                      <input
                        type={showConfirmPassword ? "text" : "password"}
                        placeholder="••••••••"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="w-full h-10 pl-9 pr-10 rounded-xl bg-[#06040F] border border-white/10 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-pink-500/70 transition-all"
                      />
                    </div>
                  </div>

                  <div className="flex items-start gap-2 pt-1">
                    <input
                      type="checkbox"
                      checked={agreed}
                      onChange={(e) => setAgreed(e.target.checked)}
                      className="mt-0.5 w-3.5 h-3.5 rounded border-white/20 bg-[#06040F] text-pink-500 focus:ring-pink-500/50"
                    />
                    <span className="text-[11px] text-slate-400 leading-tight">
                      I agree to the <a href="#" className="text-pink-400 hover:text-pink-300">Terms of Service</a> & <a href="#" className="text-pink-400 hover:text-pink-300">Privacy Policy</a>
                    </span>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full h-11 mt-2 flex items-center justify-center bg-gradient-to-r from-pink-500 via-purple-600 to-indigo-600 hover:from-pink-400 text-white text-xs font-bold rounded-xl transition-all shadow-lg shadow-pink-500/25 active:scale-[0.98] disabled:opacity-50"
                  >
                    {loading ? (
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      "Create Account"
                    )}
                  </button>
                </form>
              )}

              {!success && (
                <p className="text-center text-xs text-slate-400 mt-6">
                  Already have an account?{" "}
                  <Link href="/login" className="text-pink-400 hover:text-pink-300 font-semibold transition-colors">
                    Sign in
                  </Link>
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

