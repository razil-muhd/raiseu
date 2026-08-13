"use client";

import { useEffect, useState } from "react";
import {
  ArrowUp,
  ChevronDown,
  FileText,
  ExternalLink,
} from "lucide-react";
import Link from "next/link";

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

interface ResumeWithAnalyses {
  resume: Resume;
  analyses: ResumeAnalysisSummary[];
  selectedAnalysisId: number | null;
  selectedAnalysis: AnalysisDetail | null;
}

function PDFIcon() {
  return (
    <div className="relative flex h-12 w-10 shrink-0 items-center justify-center rounded border border-[#E8E8E8] bg-white shadow-xs">
      <div className="flex flex-col items-center">
        <svg
          className="h-5 w-5 text-gray-400"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={1.8}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"
          />
        </svg>

        <span className="absolute bottom-1 rounded bg-[#E53E3E] px-1 text-[7px] font-bold uppercase tracking-wider text-white">
          PDF
        </span>
      </div>
    </div>
  );
}

function AnalysisDropdown({
  analyses,
  selectedId,
  loading,
  onChange,
}: {
  analyses: ResumeAnalysisSummary[];
  selectedId: number | null;
  loading: boolean;
  onChange: (analysisId: number) => void;
}) {
  const selectedAnalysis = analyses.find(
    (analysis) => analysis.id === selectedId
  );

  return (
    <div className="relative min-w-[220px]">
      <select
        value={selectedId ?? ""}
        onChange={(event) => {
          const analysisId = Number(event.target.value);

          if (analysisId) {
            onChange(analysisId);
          }
        }}
        disabled={loading || analyses.length === 0}
        className="
          w-full
          appearance-none
          rounded-full
          border
          border-[#E8E8E8]
          bg-white
          px-4
          py-2.5
          pr-9
          text-xs
          font-semibold
          text-[#555555]
          outline-none
          transition-colors
          hover:border-[#FFE13D]
          disabled:cursor-not-allowed
          disabled:opacity-60
        "
      >
        {analyses.length === 0 ? (
          <option value="">No analyses yet</option>
        ) : (
          analyses.map((analysis) => (
            <option key={analysis.id} value={analysis.id}>
              {analysis.company_name} • {analysis.job_name}
            </option>
          ))
        )}
      </select>

      <ChevronDown
        size={14}
        className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[#999999]"
      />

      {selectedAnalysis && loading && (
        <span className="absolute left-4 top-full mt-1 text-[10px] text-[#999999]">
          Loading analysis...
        </span>
      )}
    </div>
  );
}

function CVRow({
  item,
  onAnalysisChange,
}: {
  item: ResumeWithAnalyses;
  onAnalysisChange: (
    resumeId: number,
    analysisId: number
  ) => void;
}) {
  const [btnHovered, setBtnHovered] = useState(false);

  const {
    resume,
    analyses,
    selectedAnalysisId,
    selectedAnalysis,
  } = item;

  const atsScore =
    selectedAnalysis?.ats_readiness_score ?? null;

  const hasAnalysis = analyses.length > 0;

  const scoreColor =
    atsScore === null
      ? "#999999"
      : atsScore >= 80
        ? "#2E7D32"
        : atsScore >= 60
          ? "#B78103"
          : "#C62828";

  const scoreBg =
    atsScore === null
      ? "#F5F5F5"
      : atsScore >= 80
        ? "#EAF7EE"
        : atsScore >= 60
          ? "#FFF9E6"
          : "#FDECEC";

  return (
    <div
      className="
        flex
        flex-col
        gap-4
        rounded-3xl
        border
        border-[#F0F0F0]
        bg-white
        p-5
        transition-all
        duration-300
        hover:shadow-xs
        md:flex-row
        md:items-center
        md:justify-between
      "
      style={{
        boxShadow: "0 4px 15px rgba(0,0,0,0.01)",
      }}
    >
      {/* File details */}
      <div className="flex min-w-0 items-center gap-4 text-left">
        <PDFIcon />

        <div className="flex min-w-0 flex-col">
          <div className="flex items-center gap-2">
            <span className="max-w-[240px] truncate text-sm font-bold text-[#1F2022]">
              {resume.original_filename}
            </span>

            <span className="shrink-0 rounded-md bg-[#FFF9E6] px-1.5 py-0.5 text-[10px] font-bold text-[#E5C200]">
              V{resume.version}
            </span>
          </div>

          <span className="mt-1 text-xs text-[#999999]">
            Uploaded on{" "}
            {new Date(
              resume.created_at
            ).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })}
          </span>
        </div>
      </div>

      {/* Analysis selector */}
      <div className="flex items-center">
        <AnalysisDropdown
          analyses={analyses}
          selectedId={selectedAnalysisId}
          loading={false}
          onChange={(analysisId) =>
            onAnalysisChange(
              resume.id,
              analysisId
            )
          }
        />
      </div>

      {/* Score + actions */}
      <div className="flex items-center justify-between gap-5 md:justify-end">
        <div className="flex flex-col text-left">
          <span
            className="rounded-lg px-3 py-1.5 text-sm font-extrabold"
            style={{
              color: scoreColor,
              backgroundColor: scoreBg,
            }}
          >
            {atsScore !== null
              ? `${atsScore}%`
              : "—"}
          </span>

          <span className="mt-1 text-center text-[10px] font-bold uppercase tracking-wider text-[#999999]">
            ATS Score
          </span>
        </div>

        {selectedAnalysisId ? (
          <Link
            href={`/report/${selectedAnalysisId}`}
            className="
              flex
              cursor-pointer
              items-center
              justify-center
              gap-2
              rounded-2xl
              bg-[#111111]
              px-5
              py-2.5
              text-xs
              font-bold
              text-white
              transition-all
              duration-300
              hover:text-[#FFE13D]
              hover:shadow-xs
            "
            onMouseEnter={() =>
              setBtnHovered(true)
            }
            onMouseLeave={() =>
              setBtnHovered(false)
            }
          >
            {btnHovered && (
              <ExternalLink size={13} />
            )}
            View Report
          </Link>
        ) : (
          <Link
            href={`/dashboard/analyze?resumeId=${resume.id}`}
            className="
              flex
              cursor-pointer
              items-center
              justify-center
              rounded-2xl
              border
              border-[#111111]
              px-5
              py-2.5
              text-xs
              font-bold
              text-[#111111]
              transition-all
              duration-300
              hover:bg-[#111111]
              hover:text-[#FFE13D]
            "
          >
            Analyze
          </Link>
        )}

  
      </div>
    </div>
  );
}

export default function CVList() {
  const [items, setItems] = useState<
    ResumeWithAnalyses[]
  >([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const loadResumes = async () => {
    try {
      setLoading(true);
      setError("");

      const resumes = await getResumes();

      const resumeData =
        await Promise.all(
          resumes.map(async (resume) => {
            try {
              const analysisResponse =
                await getResumeAnalyses(
                  resume.id
                );

              const analyses =
                analysisResponse.analyses;

              const firstAnalysisId =
                analyses.length > 0
                  ? analyses[0].id
                  : null;

              let selectedAnalysis =
                null;

              if (firstAnalysisId) {
                try {
                  selectedAnalysis =
                    await getAnalysis(
                      firstAnalysisId
                    );
                } catch {
                  selectedAnalysis = null;
                }
              }

              return {
                resume,
                analyses,
                selectedAnalysisId:
                  firstAnalysisId,
                selectedAnalysis,
              };
            } catch {
              return {
                resume,
                analyses: [],
                selectedAnalysisId: null,
                selectedAnalysis: null,
              };
            }
          })
        );

      setItems(resumeData);
    } catch (err) {
      console.error(err);

      setError(
        "Unable to load your CVs. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadResumes();
  }, []);

  const handleAnalysisChange = async (
    resumeId: number,
    analysisId: number
  ) => {
    setItems((current) =>
      current.map((item) =>
        item.resume.id === resumeId
          ? {
              ...item,
              selectedAnalysisId:
                analysisId,
            }
          : item
      )
    );

    try {
      const analysis =
        await getAnalysis(analysisId);

      setItems((current) =>
        current.map((item) =>
          item.resume.id === resumeId
            ? {
                ...item,
                selectedAnalysis:
                  analysis,
              }
            : item
        )
      );
    } catch (err) {
      console.error(err);

      setError(
        "Unable to load the selected analysis."
      );
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <h2
            className="text-lg font-extrabold text-[#1F2022] sm:text-xl"
            style={{
              fontFamily:
                '"Nunito", sans-serif',
            }}
          >
            My CVs
          </h2>
        </div>

        <div className="rounded-3xl border border-[#F0F0F0] bg-white p-8 text-center">
          <div className="mx-auto h-6 w-6 animate-spin rounded-full border-2 border-[#E8E8E8] border-t-[#FFE13D]" />

          <p className="mt-3 text-sm font-medium text-[#777777]">
            Loading your CVs...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2
          className="text-lg font-extrabold text-[#1F2022] sm:text-xl"
          style={{
            fontFamily:
              '"Nunito", sans-serif',
          }}
        >
          My CVs
        </h2>

        <Link
          href="/dashboard/analyze"
          className="text-xs font-bold tracking-wide transition-colors hover:text-[#FFE13D]"
          style={{
            color: "#E5C200",
          }}
        >
          Analyze CV →
        </Link>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-medium text-red-500">
          {error}
        </div>
      )}

      {/* Empty state */}
      {items.length === 0 ? (
        <div
          className="
            flex
            flex-col
            gap-5
            rounded-3xl
            border-2
            border-dashed
            border-[#E8E8E8]
            bg-[#FAFBFB]/50
            p-8
            text-center
          "
        >
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-dashed border-gray-300 bg-white">
            <FileText
              size={22}
              className="text-gray-400"
            />
          </div>

          <div>
            <p className="text-sm font-bold text-[#1F2022]">
              No CVs yet
            </p>

            <p className="mt-1 text-xs text-[#777777]">
              Upload your first CV and let AI
              analyze it for you.
            </p>
          </div>

          <div>
            <Link href="/dashboard/analyze">
              <button
                type="button"
                className="
                  inline-flex
                  cursor-pointer
                  items-center
                  justify-center
                  gap-2
                  rounded-full
                  border
                  border-[#111111]
                  px-5
                  py-3
                  text-xs
                  font-bold
                  text-[#1F2022]
                  transition-all
                  duration-300
                  hover:bg-[#111111]
                  hover:text-[#FFE13D]
                "
              >
                <ArrowUp
                  size={14}
                  strokeWidth={2.5}
                />
                Upload CV
              </button>
            </Link>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {items.map((item) => (
            <CVRow
              key={item.resume.id}
              item={item}
              onAnalysisChange={
                handleAnalysisChange
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}