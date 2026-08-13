"use client";

import {
  useEffect,
  useState,
} from "react";

import {
  Folder,
  TrendingUp,
  Trophy,
  Target,
} from "lucide-react";

import {
  getResumes,
  getResumeAnalyses,
  type Resume,
  type ResumeAnalysisSummary,
} from "@/services/resume.service";

import {
  getAnalysis,
  type AnalysisDetail,
} from "@/services/analysis.service";

interface StatCardProps {
  value: string;
  label: string;
  subtext: string;
  icon: React.ElementType;
  iconColor: string;
  bgColor: string;
}

function StatCard({
  value,
  label,
  subtext,
  icon: Icon,
  iconColor,
  bgColor,
}: StatCardProps) {
  return (
    <div
      className="
        flex
        items-center
        gap-4
        rounded-3xl
        border
        border-[#F0F0F0]
        bg-white
        p-5.5
        transition-all
        duration-300
        hover:shadow-sm
        sm:p-6
      "
      style={{
        boxShadow:
          "0 4px 15px rgba(0,0,0,0.01)",
      }}
    >
      <div
        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full"
        style={{
          backgroundColor: bgColor,
        }}
      >
        <Icon
          size={22}
          style={{
            color: iconColor,
          }}
          strokeWidth={2.2}
        />
      </div>

      <div className="flex min-w-0 flex-col text-left">
        <span
          className="text-2xl font-extrabold text-[#1F2022]"
          style={{
            fontFamily:
              '"Nunito", sans-serif',
          }}
        >
          {value}
        </span>

        <span className="mt-0.5 text-sm font-bold text-[#1F2022]">
          {label}
        </span>

        <span className="mt-0.5 text-xs text-[#999999]">
          {subtext}
        </span>
      </div>
    </div>
  );
}

interface BestResult {
  value: number;
  version: number;
}

interface DashboardStats {
  resumeCount: number;
  analysisCount: number;
  bestATS: BestResult | null;
  bestSkillMatch: BestResult | null;
}

export default function StatsRow() {
  const [stats, setStats] =
    useState<DashboardStats>({
      resumeCount: 0,
      analysisCount: 0,
      bestATS: null,
      bestSkillMatch: null,
    });

  const [loading, setLoading] =
    useState(true);

  useEffect(() => {
    const loadStats =
      async () => {
        try {
          setLoading(true);

          const resumes =
            await getResumes();

          let analysisCount = 0;
          let bestATS: BestResult | null =
            null;

          let bestSkillMatch:
            | BestResult
            | null = null;

          await Promise.all(
            resumes.map(
              async (resume: Resume) => {
                try {
                  const response =
                    await getResumeAnalyses(
                      resume.id
                    );

                  const analyses: ResumeAnalysisSummary[] =
                    response.analyses;

                  analysisCount +=
                    analyses.length;

                  await Promise.all(
                    analyses.map(
                      async (
                        analysis
                      ) => {
                        try {
                          const detail =
                            await getAnalysis(
                              analysis.id
                            );

                          const ats =
                            Number(
                              detail.ats_readiness_score
                            );

                          const skillMatch =
                            Number(
                              detail.skill_match_percentage
                            );

                          if (
                            bestATS ===
                              null ||
                            ats >
                              bestATS.value
                          ) {
                            bestATS = {
                              value: ats,
                              version:
                                resume.version,
                            };
                          }

                          if (
                            bestSkillMatch ===
                              null ||
                            skillMatch >
                              bestSkillMatch.value
                          ) {
                            bestSkillMatch =
                              {
                                value:
                                  skillMatch,
                                version:
                                  resume.version,
                              };
                          }
                        } catch (
                          analysisError
                        ) {
                          console.error(
                            "Failed to load analysis:",
                            analysisError
                          );
                        }
                      }
                    )
                  );
                } catch (
                  resumeError
                ) {
                  console.error(
                    "Failed to load resume analyses:",
                    resumeError
                  );
                }
              }
            )
          );

          setStats({
            resumeCount:
              resumes.length,
            analysisCount,
            bestATS,
            bestSkillMatch,
          });
        } catch (error) {
          console.error(
            "Failed to load dashboard stats:",
            error
          );

          setStats({
            resumeCount: 0,
            analysisCount: 0,
            bestATS: null,
            bestSkillMatch: null,
          });
        } finally {
          setLoading(false);
        }
      };

    loadStats();
  }, []);

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {/* CVs */}
      <StatCard
        value={
          loading
            ? "—"
            : String(stats.resumeCount)
        }
        label="My CVs"
        subtext="Total uploaded CVs"
        icon={Folder}
        iconColor="#E5C200"
        bgColor="#FFF9E6"
      />

      {/* Analyses */}
      <StatCard
        value={
          loading
            ? "—"
            : String(stats.analysisCount)
        }
        label="Analyses"
        subtext="Total analyses created"
        icon={TrendingUp}
        iconColor="#2E7D32"
        bgColor="#EAF7EE"
      />

      {/* Best ATS */}
      <StatCard
        value={
          loading
            ? "—"
            : stats.bestATS
              ? `${stats.bestATS.value}%`
              : "—"
        }
        label="Best ATS Score"
        subtext={
          loading
            ? "Loading..."
            : stats.bestATS
              ? `Highest score • V${stats.bestATS.version}`
              : "No analyses yet"
        }
        icon={Trophy}
        iconColor="#1565C0"
        bgColor="#EBF3FC"
      />

      {/* Best Skill Match */}
      <StatCard
        value={
          loading
            ? "—"
            : stats.bestSkillMatch
              ? `${stats.bestSkillMatch.value}%`
              : "—"
        }
        label="Best Skill Match"
        subtext={
          loading
            ? "Loading..."
            : stats.bestSkillMatch
              ? `Highest match • V${stats.bestSkillMatch.version}`
              : "No analyses yet"
        }
        icon={Target}
        iconColor="#7B1FA2"
        bgColor="#F5EEFC"
      />
    </div>
  );
}