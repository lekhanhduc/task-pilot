"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  RiMailLine,
  RiLockPasswordLine,
  RiEyeLine,
  RiEyeOffLine,
  RiLoginBoxLine,
  RiErrorWarningLine,
  RiCheckDoubleLine,
  RiLoader4Line,
} from "react-icons/ri";
import { useAuth } from "@/hooks";

export default function LoginPage() {
  const router = useRouter();
  const { authStatus, currentUser, login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (authStatus === "authenticated" && currentUser) {
      router.replace("/");
    }
  }, [authStatus, currentUser, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);
    try {
      const result = await login(email, password);
      if (result.ok) {
        router.replace("/");
      } else {
        setError(result.error || "Đăng nhập thất bại.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (authStatus === "loading" || currentUser) {
    return null;
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-zinc-50">
      {/* Left Brand Showcase */}
      <div
        className="lg:w-[46%] xl:w-[44%] p-8 lg:p-12 flex flex-col justify-between text-white relative overflow-hidden"
        style={{ background: "var(--sidebar-bg)" }}
      >
        <div
          className="absolute -top-24 -right-24 w-72 h-72 rounded-full blur-3xl opacity-20 pointer-events-none"
          style={{ background: "#6366f1" }}
        />
        <div
          className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full blur-3xl opacity-15 pointer-events-none"
          style={{ background: "#8b5cf6" }}
        />

        {/* Brand */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl overflow-hidden shrink-0 shadow-lg border border-zinc-700/70 bg-zinc-900">
            <Image
              src="/logos/agent.jpg"
              alt="TaskPilot Agent"
              width={40}
              height={40}
              className="w-full h-full object-cover"
            />
          </div>
          <div>
            <div className="font-bold text-lg tracking-tight text-white">
              TaskPilot
            </div>
            <div className="text-xs text-zinc-400">
              Autonomous Software Engineering Agent
            </div>
          </div>
        </div>

        {/* Hero Copy */}
        <div className="relative z-10 my-10 lg:my-0 space-y-6 max-w-md">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-medium border border-zinc-800 bg-zinc-900/80 text-indigo-300">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            Autonomous Engineering Pipeline
          </div>

          <h1
            className="text-2xl sm:text-3xl font-bold tracking-tight text-white leading-snug"
            style={{ color: "#ffffff" }}
          >
            Ship code from{" "}
            <span className="text-indigo-400">Jira Ticket</span> to{" "}
            <span className="text-indigo-400">Pull Request</span> autonomously.
          </h1>

          <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
            TaskPilot parses Jira requirements, implements changes inside an isolated
            sandbox, verifies builds and unit tests with self-healing retries, and
            opens review-ready GitHub Pull Requests.
          </p>

          <div className="space-y-2.5 pt-2">
            {[
              "Automated Jira ticket analysis & repository context mapping",
              "Isolated sandbox execution with self-healing test & build retries",
              "Clean feature branching, GitHub PR creation & real-time alerts",
            ].map((item) => (
              <div
                key={item}
                className="flex items-center gap-2.5 text-xs text-zinc-300"
              >
                <RiCheckDoubleLine className="w-4 h-4 text-indigo-400 shrink-0" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="relative z-10 text-[11px] text-zinc-500 flex items-center justify-between border-t border-zinc-800/80 pt-5">
          <span>TaskPilot · Autonomous Engineering Agent</span>
          <span>v1.0</span>
        </div>
      </div>

      {/* Right Login Card */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10 lg:p-12">
        <div className="w-full max-w-md space-y-6">
          <div className="bg-white border border-zinc-200 rounded-2xl p-6 sm:p-7 shadow-xs space-y-5">
            <div>
              <h2 className="text-lg font-bold text-zinc-900 tracking-tight">
                Đăng nhập hệ thống
              </h2>
              <p className="text-xs text-zinc-500 mt-1">
                Sử dụng tài khoản nội bộ được quản trị viên cấp cho bạn
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                  Email công việc
                </label>
                <div className="relative">
                  <RiMailLine className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@taskpilot.dev"
                    className="w-full pl-9 pr-3 py-2.5 text-xs rounded-lg border border-zinc-200 bg-zinc-50/70 hover:bg-white focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 outline-none transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                  Mật khẩu
                </label>
                <div className="relative">
                  <RiLockPasswordLine className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Nhập mật khẩu..."
                    className="w-full pl-9 pr-10 py-2.5 text-xs rounded-lg border border-zinc-200 bg-zinc-50/70 hover:bg-white focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 outline-none transition-all font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700"
                    aria-label="Hiện/ẩn mật khẩu"
                  >
                    {showPassword ? (
                      <RiEyeOffLine className="w-4 h-4" />
                    ) : (
                      <RiEyeLine className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {error && (
                <div className="flex items-start gap-2 p-2.5 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700">
                  <RiErrorWarningLine className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="btn btn-primary w-full py-2.5"
              >
                {isSubmitting ? (
                  <>
                    <RiLoader4Line className="w-4 h-4 animate-spin" />
                    <span>Đang đăng nhập...</span>
                  </>
                ) : (
                  <>
                    <RiLoginBoxLine className="w-4 h-4" />
                    <span>Đăng nhập</span>
                  </>
                )}
              </button>
            </form>

            <div className="pt-2 border-t border-zinc-100 text-[11px] text-zinc-400 text-center">
              Không có mục tự đăng ký — tài khoản mới do{" "}
              <span className="font-semibold text-zinc-600">Admin</span> cấp phát.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
