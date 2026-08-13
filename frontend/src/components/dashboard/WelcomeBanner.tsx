"use client";

import { useState } from "react";
import { ArrowUp } from "lucide-react";
import Link from "next/link";

import { useAuth } from "@/context/AuthContext";

export default function WelcomeBanner() {
  const [btnHovered, setBtnHovered] =
    useState(false);

  const { user } = useAuth();

  const fullName =
    user?.name?.trim() || "User";

  const firstName =
    fullName.split(" ")[0] || fullName;

  return (
    <div
      className="relative w-full rounded-3xl border border-[#F0F0F0] bg-white px-8 py-8 sm:px-10 sm:py-10"
      style={{
        boxShadow:
          "0 4px 20px rgba(0,0,0,0.02)",
      }}
    >
      <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:items-center">
        {/* LEFT */}
        <div className="flex flex-col items-start text-left md:col-span-7">
          <h1
            className="text-2xl font-extrabold tracking-tight text-[#1F2022] sm:text-3xl"
            style={{
              fontFamily:
                '"Nunito", sans-serif',
            }}
          >
            Welcome back,{" "}
            {firstName}! 👋
          </h1>

          <p className="mt-2 max-w-[420px] text-sm leading-relaxed text-[#777777] sm:text-base">
            Analyze your CV and get
            AI-powered insights to land
            your dream job.
          </p>

          <Link href="/dashboard/analyze">
            <button
              type="button"
              onMouseEnter={() =>
                setBtnHovered(true)
              }
              onMouseLeave={() =>
                setBtnHovered(false)
              }
              className="
                group
                mt-6
                flex
                cursor-pointer
                items-center
                justify-center
                gap-2.5
                rounded-full
                px-6
                py-3.5
                text-sm
                font-bold
                tracking-wide
                shadow-sm
                transition-all
                duration-300
                hover:shadow-md
              "
              style={{
                backgroundColor:
                  "#111111",
                color: btnHovered
                  ? "#FFE13D"
                  : "#FFFFFF",
              }}
            >
              <ArrowUp
                size={16}
                strokeWidth={2.5}
              />
              <span>
                ANALYZE MY CV
              </span>
            </button>
          </Link>
        </div>

        {/* RIGHT VISUAL */}
        <div className="relative flex h-[180px] items-center justify-center overflow-hidden md:col-span-5 md:h-[220px] md:overflow-visible">
          <div className="pointer-events-none absolute inset-0 grid grid-cols-6 gap-3 p-4 opacity-[0.07]">
            {Array.from({
              length: 24,
            }).map((_, i) => (
              <div
                key={i}
                className="h-1.5 w-1.5 rounded-full bg-[#1F2022]"
              />
            ))}
          </div>

          <div
            className="absolute right-6 top-6 h-28 w-28 rounded-full bg-[#FFE13D] opacity-90 sm:right-10 sm:top-10 sm:h-32 sm:w-32"
            style={{
              filter: "blur(2px)",
            }}
          />

          <div
            className="
              absolute
              bottom-4
              left-6
              z-10
              w-44
              rounded-2xl
              border
              border-white/50
              bg-white/40
              p-4
              shadow-lg
              backdrop-blur-md
              sm:left-8
              sm:w-52
            "
            style={{
              boxShadow:
                "0 8px 32px rgba(0,0,0,0.05)",
            }}
          >
            <div className="mb-3 flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/70 text-gray-400">
                <svg
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                  />
                </svg>
              </div>

              <div className="flex flex-1 flex-col gap-1.5">
                <div className="h-2 w-16 rounded bg-gray-300/60" />
                <div className="h-1.5 w-10 rounded bg-gray-200/50" />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <div className="h-1.5 w-full rounded bg-gray-200/50" />
              <div className="h-1.5 w-full rounded bg-gray-200/50" />
              <div className="h-1.5 w-3/4 rounded bg-gray-200/50" />
              <div className="h-1.5 w-1/2 rounded bg-gray-200/50" />
            </div>
          </div>

          <div
            className="
              absolute
              bottom-8
              right-4
              z-20
              w-36
              rounded-xl
              border
              border-gray-100
              bg-white
              p-3.5
              shadow-xl
              sm:right-6
              sm:w-40
            "
            style={{
              boxShadow:
                "0 12px 30px rgba(0,0,0,0.08)",
            }}
          >
            <span className="block text-[10px] font-bold uppercase tracking-wider text-[#777777]">
              ATS Score
            </span>

            <span
              className="mt-1 block text-2xl font-black"
              style={{
                fontFamily:
                  '"Nunito", sans-serif',
                color: "#E5C200",
              }}
            >
              88%
            </span>

            <div className="mt-2 h-10 w-full">
              <svg
                className="h-full w-full"
                viewBox="0 0 100 40"
                fill="none"
              >
                <path
                  d="M 5 35 Q 25 30 40 20 T 75 10 T 95 18"
                  fill="none"
                  stroke="#FFE13D"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />

                <circle
                  cx="5"
                  cy="35"
                  r="2.5"
                  fill="#FFE13D"
                />

                <circle
                  cx="40"
                  cy="20"
                  r="2.5"
                  fill="#FFE13D"
                />

                <circle
                  cx="75"
                  cy="10"
                  r="2.5"
                  fill="#FFE13D"
                />

                <circle
                  cx="95"
                  cy="18"
                  r="2.5"
                  fill="#FFE13D"
                  stroke="#FFFFFF"
                  strokeWidth="1"
                />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}