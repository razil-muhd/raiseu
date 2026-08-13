"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  useRouter,
  useSearchParams,
} from "next/navigation";
import axios from "axios";

import {
  ArrowLeft,
  Building2,
  Briefcase,
  FileText,
  Sparkles,
  ChevronDown,
  Upload,
  Check,
} from "lucide-react";

import {
  getResumes,
  uploadResume,
  type Resume,
} from "@/services/resume.service";

import { analyzeResume } from "@/services/analysis.service";

export default function AnalyzeCVPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const requestedResumeId =
    searchParams.get("resumeId");

  const [resumes, setResumes] = useState<Resume[]>([]);
  const [selectedResumeId, setSelectedResumeId] =
    useState<number | null>(null);

  const [dropdownOpen, setDropdownOpen] =
    useState(false);

  const [loadingResumes, setLoadingResumes] =
    useState(true);

  const [uploading, setUploading] =
    useState(false);

  const [analyzing, setAnalyzing] =
    useState(false);

  const [error, setError] = useState("");

  const [companyName, setCompanyName] =
    useState("");

  const [jobTitle, setJobTitle] =
    useState("");

  const [jobDescription, setJobDescription] =
    useState("");

  const [companyFocused, setCompanyFocused] =
    useState(false);

  const [jobFocused, setJobFocused] =
    useState(false);

  const [descFocused, setDescFocused] =
    useState(false);

  const [submitHovered, setSubmitHovered] =
    useState(false);

  const [backHovered, setBackHovered] =
    useState(false);

  const charLimit = 5000;

  /*
   * Load resumes
   */
  useEffect(() => {
    const loadResumes = async () => {
      try {
        setLoadingResumes(true);
        setError("");

        const data = await getResumes();

        setResumes(data);

        if (requestedResumeId) {
          const requestedId = Number(
            requestedResumeId
          );

          const requestedResume = data.find(
            (resume) =>
              resume.id === requestedId
          );

          if (requestedResume) {
            setSelectedResumeId(
              requestedResume.id
            );

            return;
          }
        }

        if (data.length > 0) {
          setSelectedResumeId(data[0].id);
        }
      } catch (err) {
        console.error(err);

        setError(
          "Unable to load your CVs. Please try again."
        );
      } finally {
        setLoadingResumes(false);
      }
    };

    loadResumes();
  }, [requestedResumeId]);

  const selectedResume = resumes.find(
    (resume) =>
      resume.id === selectedResumeId
  );

  /*
   * Upload new CV
   */
  const handleFileSelected = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    event.target.value = "";

    if (!file) {
      return;
    }

    setError("");

    if (file.type !== "application/pdf") {
      setError(
        "Only PDF files are allowed."
      );
      return;
    }

    if (
      file.size >
      5 * 1024 * 1024
    ) {
      setError(
        "PDF file must be 5MB or smaller."
      );
      return;
    }

    try {
      setUploading(true);

      const response =
        await uploadResume(file);

      const newResume =
        response.resume;

      setResumes((current) => {
        const exists = current.some(
          (resume) =>
            resume.id === newResume.id
        );

        if (exists) {
          return current;
        }

        return [
          newResume,
          ...current,
        ];
      });

      setSelectedResumeId(
        newResume.id
      );

      setDropdownOpen(false);
    } catch (err) {
      console.error(err);

      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.detail ||
            "Unable to upload your CV. Please try again."
        );
      } else {
        setError(
          "Unable to upload your CV. Please try again."
        );
      }
    } finally {
      setUploading(false);
    }
  };

  /*
   * Analyze CV
   */
  const handleSubmit = async (
    event: React.FormEvent
  ) => {
    event.preventDefault();

    setError("");

    if (!selectedResumeId) {
      setError(
        "Please select a CV."
      );
      return;
    }

    if (!companyName.trim()) {
      setError(
        "Please enter the company name."
      );
      return;
    }

    if (!jobTitle.trim()) {
      setError(
        "Please enter the job title."
      );
      return;
    }

    if (!jobDescription.trim()) {
      setError(
        "Please enter the job description."
      );
      return;
    }

    try {
      setAnalyzing(true);

      const response =
        await analyzeResume({
          resume_id:
            selectedResumeId,
          company_name:
            companyName.trim(),
          job_name:
            jobTitle.trim(),
          job_description:
            jobDescription.trim(),
        });

      router.push(
        `/report/${response.analysis_id}`
      );
    } catch (err) {
      console.error(err);

      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.detail ||
            err.response?.data?.message ||
            "Unable to analyze the CV. Please try again."
        );
      } else {
        setError(
          "Unable to analyze the CV. Please try again."
        );
      }
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#FAFBFB] flex flex-col">
      <main className="flex-1 w-full max-w-7xl mx-auto px-6 py-6 sm:px-10 flex flex-col gap-6">

        {/* BACK */}
        <div className="flex items-center">
          <Link href="/dashboard">
            <span
              onMouseEnter={() =>
                setBackHovered(true)
              }
              onMouseLeave={() =>
                setBackHovered(false)
              }
              className="flex cursor-pointer items-center gap-2 text-sm font-bold transition-colors"
              style={{
                color: backHovered
                  ? "#E5C200"
                  : "#777777",
              }}
            >
              <ArrowLeft
                size={16}
                strokeWidth={2.5}
              />

              <span>
                Back to Dashboard
              </span>
            </span>
          </Link>
        </div>

        {/* HEADER */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-12 md:items-center">
          <div className="flex flex-col text-left md:col-span-8">
            <h1
              className="text-2xl font-extrabold tracking-tight text-[#1F2022] sm:text-3xl"
              style={{
                fontFamily:
                  '"Nunito", sans-serif',
              }}
            >
              Analyze Your CV
            </h1>

            <p className="mt-2 max-w-[500px] text-sm text-[#777777] sm:text-base">
              Select your CV, add job details,
              and let AI analyze the match for you.
            </p>
          </div>

          <div className="relative hidden h-[100px] items-center justify-end md:col-span-4 md:flex">
            <div className="pointer-events-none absolute right-4 top-2 grid grid-cols-4 gap-2 opacity-[0.07]">
              {Array.from({
                length: 8,
              }).map((_, index) => (
                <div
                  key={index}
                  className="h-1.5 w-1.5 rounded-full bg-[#1F2022]"
                />
              ))}
            </div>

            <div className="absolute right-6 top-1 h-20 w-20 rounded-full bg-[#FFE13D]" />

            <div
              className="absolute right-12 top-4 flex w-32 flex-col gap-1.5 rounded-xl border border-white/60 bg-white/40 p-3 shadow-md backdrop-blur-md"
              style={{
                boxShadow:
                  "0 6px 20px rgba(0,0,0,0.04)",
              }}
            >
              <div className="h-1.5 w-12 rounded bg-gray-300/60" />
              <div className="h-1 w-full rounded bg-gray-200/50" />
              <div className="h-1 w-5/6 rounded bg-gray-200/50" />
              <div className="h-1 w-2/3 rounded bg-gray-200/50" />
            </div>

            <div className="absolute right-4 top-10 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-gray-100 bg-white text-[#E5C200] shadow-lg">
              <svg
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2.5}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>
          </div>
        </div>

        {/* ERROR */}
        {error && (
          <div className="rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-semibold text-red-500">
            {error}
          </div>
        )}

        {/* FORM */}
        <form
          onSubmit={handleSubmit}
          className="flex w-full flex-col gap-8 rounded-3xl border border-[#F0F0F0] bg-white p-6 text-left sm:p-10"
          style={{
            boxShadow:
              "0 4px 20px rgba(0,0,0,0.02)",
          }}
        >
          {/* CV SELECTOR */}
          <div className="flex flex-col gap-2">
            <label
              className="text-sm font-extrabold text-[#1F2022]"
              style={{
                fontFamily:
                  '"Nunito", sans-serif',
              }}
            >
              Select CV
              <span className="ml-1 text-red-500">
                *
              </span>
            </label>

            <span className="text-xs text-[#999999]">
              Choose an existing CV or upload a
              new one.
            </span>

            <div className="relative">

              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,application/pdf"
                className="hidden"
                onChange={
                  handleFileSelected
                }
              />

              <button
                type="button"
                disabled={
                  loadingResumes ||
                  uploading ||
                  analyzing
                }
                onClick={() =>
                  setDropdownOpen(
                    (current) => !current
                  )
                }
                className="
                  flex
                  w-full
                  items-center
                  justify-between
                  rounded-2xl
                  border
                  border-[#E8E8E8]
                  bg-white
                  px-4
                  py-3.5
                  shadow-2xs
                  transition-colors
                  hover:border-[#FFE13D]
                  disabled:cursor-not-allowed
                  disabled:opacity-60
                "
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="relative flex h-8 w-6 shrink-0 items-center justify-center rounded border border-[#E8E8E8] bg-[#FAFBFB]">
                    <span className="text-[6px] font-black uppercase text-[#E53E3E]">
                      PDF
                    </span>
                  </div>

                  <span className="truncate text-sm font-bold text-[#1F2022]">
                    {loadingResumes
                      ? "Loading CVs..."
                      : selectedResume
                        ? selectedResume.original_filename
                        : "Select a CV"}
                  </span>

                  {selectedResume && (
                    <span className="shrink-0 rounded-md bg-[#FFF9E6] px-1.5 py-0.5 text-[9px] font-bold text-[#E5C200]">
                      V
                      {
                        selectedResume.version
                      }
                    </span>
                  )}
                </div>

                <ChevronDown
                  size={16}
                  className={`shrink-0 text-[#999999] transition-transform duration-200 ${
                    dropdownOpen
                      ? "rotate-180"
                      : ""
                  }`}
                />
              </button>

              {dropdownOpen && (
                <div
                  className="
                    absolute
                    left-0
                    right-0
                    top-full
                    z-50
                    mt-2
                    overflow-hidden
                    rounded-2xl
                    border
                    border-[#E8E8E8]
                    bg-white
                    shadow-xl
                  "
                >
                  {/* UPLOAD */}
                  <button
                    type="button"
                    disabled={uploading}
                    onClick={() =>
                      fileInputRef.current?.click()
                    }
                    className="
                      flex
                      w-full
                      cursor-pointer
                      items-center
                      gap-3
                      border-b
                      border-[#F2F2F2]
                      px-4
                      py-3.5
                      text-left
                      transition-colors
                      hover:bg-[#FFFCED]
                      disabled:cursor-not-allowed
                      disabled:opacity-60
                    "
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FFF9E6] text-[#E5C200]">
                      <Upload
                        size={17}
                        strokeWidth={2}
                      />
                    </div>

                    <div className="flex flex-col">
                      <span className="text-sm font-bold text-[#1F2022]">
                        {uploading
                          ? "Uploading CV..."
                          : "Upload New CV"}
                      </span>

                      <span className="mt-0.5 text-[10px] text-[#999999]">
                        PDF format, max 5MB
                      </span>
                    </div>
                  </button>

                  {/* CV LIST */}
                  <div className="max-h-64 overflow-y-auto p-2">
                    <p className="px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-[#999999]">
                      My CVs
                    </p>

                    {resumes.length === 0 ? (
                      <div className="px-3 py-4 text-xs text-[#999999]">
                        No CVs uploaded yet.
                      </div>
                    ) : (
                      resumes.map(
                        (resume) => {
                          const isSelected =
                            resume.id ===
                            selectedResumeId;

                          return (
                            <button
                              key={resume.id}
                              type="button"
                              onClick={() => {
                                setSelectedResumeId(
                                  resume.id
                                );
                                setDropdownOpen(
                                  false
                                );
                              }}
                              className={`
                                flex
                                w-full
                                cursor-pointer
                                items-center
                                justify-between
                                rounded-xl
                                px-3
                                py-3
                                text-left
                                transition-colors
                                ${
                                  isSelected
                                    ? "bg-[#FFF9E6]"
                                    : "hover:bg-[#FAFBFB]"
                                }
                              `}
                            >
                              <div className="flex min-w-0 items-center gap-3">
                                <div className="relative flex h-8 w-6 shrink-0 items-center justify-center rounded border border-[#E8E8E8] bg-white">
                                  <span className="text-[6px] font-black uppercase text-[#E53E3E]">
                                    PDF
                                  </span>
                                </div>

                                <div className="flex min-w-0 flex-col">
                                  <div className="flex items-center gap-2">
                                    <span className="truncate text-xs font-bold text-[#1F2022]">
                                      {
                                        resume.original_filename
                                      }
                                    </span>

                                    <span className="shrink-0 rounded-md bg-white px-1.5 py-0.5 text-[9px] font-bold text-[#E5C200]">
                                      V
                                      {
                                        resume.version
                                      }
                                    </span>
                                  </div>

                                  <span className="mt-0.5 text-[10px] text-[#999999]">
                                    Uploaded{" "}
                                    {new Date(
                                      resume.created_at
                                    ).toLocaleDateString(
                                      "en-US",
                                      {
                                        month:
                                          "short",
                                        day: "numeric",
                                        year:
                                          "numeric",
                                      }
                                    )}
                                  </span>
                                </div>
                              </div>

                              {isSelected && (
                                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#FFE13D] text-[#111111]">
                                  <Check
                                    size={14}
                                    strokeWidth={
                                      2.5
                                    }
                                  />
                                </div>
                              )}
                            </button>
                          );
                        }
                      )
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* COMPANY + JOB */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">

            {/* COMPANY */}
            <div className="flex flex-col gap-2">
              <label
                htmlFor="companyName"
                className="text-sm font-extrabold text-[#1F2022]"
                style={{
                  fontFamily:
                    '"Nunito", sans-serif',
                }}
              >
                Company Name
                <span className="ml-1 text-red-500">
                  *
                </span>
              </label>

              <span className="text-xs text-[#999999]">
                Enter the company you are applying for.
              </span>

              <div className="relative w-full">
                <div
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 transition-colors duration-200"
                  style={{
                    color: companyFocused
                      ? "#1F2022"
                      : "#AAAAAA",
                  }}
                >
                  <Building2
                    size={18}
                    strokeWidth={1.8}
                  />
                </div>

                <input
                  id="companyName"
                  type="text"
                  placeholder="e.g. Google"
                  value={companyName}
                  onChange={(event) =>
                    setCompanyName(
                      event.target.value
                    )
                  }
                  onFocus={() =>
                    setCompanyFocused(true)
                  }
                  onBlur={() =>
                    setCompanyFocused(false)
                  }
                  className="w-full rounded-2xl border bg-white py-3.5 pl-11 pr-4 text-sm text-[#1F2022] outline-none transition-all duration-300 placeholder:text-[#BBBBBB]"
                  style={{
                    borderColor:
                      companyFocused
                        ? "#FFE13D"
                        : "#E8E8E8",
                    boxShadow:
                      companyFocused
                        ? "0 0 0 3px rgba(255,225,61,0.15)"
                        : "none",
                  }}
                />
              </div>
            </div>

            {/* JOB */}
            <div className="flex flex-col gap-2">
              <label
                htmlFor="jobTitle"
                className="text-sm font-extrabold text-[#1F2022]"
                style={{
                  fontFamily:
                    '"Nunito", sans-serif',
                }}
              >
                Job Title
                <span className="ml-1 text-red-500">
                  *
                </span>
              </label>

              <span className="text-xs text-[#999999]">
                Enter the job role you are applying for.
              </span>

              <div className="relative w-full">
                <div
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 transition-colors duration-200"
                  style={{
                    color: jobFocused
                      ? "#1F2022"
                      : "#AAAAAA",
                  }}
                >
                  <Briefcase
                    size={18}
                    strokeWidth={1.8}
                  />
                </div>

                <input
                  id="jobTitle"
                  type="text"
                  placeholder="e.g. Frontend Developer"
                  value={jobTitle}
                  onChange={(event) =>
                    setJobTitle(
                      event.target.value
                    )
                  }
                  onFocus={() =>
                    setJobFocused(true)
                  }
                  onBlur={() =>
                    setJobFocused(false)
                  }
                  className="w-full rounded-2xl border bg-white py-3.5 pl-11 pr-4 text-sm text-[#1F2022] outline-none transition-all duration-300 placeholder:text-[#BBBBBB]"
                  style={{
                    borderColor:
                      jobFocused
                        ? "#FFE13D"
                        : "#E8E8E8",
                    boxShadow:
                      jobFocused
                        ? "0 0 0 3px rgba(255,225,61,0.15)"
                        : "none",
                  }}
                />
              </div>
            </div>
          </div>

          {/* JOB DESCRIPTION */}
          <div className="flex flex-col gap-2">
            <label
              htmlFor="jobDescription"
              className="text-sm font-extrabold text-[#1F2022]"
              style={{
                fontFamily:
                  '"Nunito", sans-serif',
              }}
            >
              Job Description
              <span className="ml-1 text-red-500">
                *
              </span>
            </label>

            <span className="text-xs text-[#999999]">
              Paste the job description to get
              better analysis.
            </span>

            <div className="relative w-full">
              <div
                className="pointer-events-none absolute left-4 top-4 transition-colors duration-200"
                style={{
                  color: descFocused
                    ? "#1F2022"
                    : "#AAAAAA",
                }}
              >
                <FileText
                  size={18}
                  strokeWidth={1.8}
                />
              </div>

              <textarea
                id="jobDescription"
                placeholder="Paste the job description here..."
                value={jobDescription}
                maxLength={charLimit}
                onChange={(event) =>
                  setJobDescription(
                    event.target.value
                  )
                }
                onFocus={() =>
                  setDescFocused(true)
                }
                onBlur={() =>
                  setDescFocused(false)
                }
                className="min-h-[160px] w-full resize-y rounded-2xl border bg-white py-3.5 pl-11 pr-4 text-sm text-[#1F2022] outline-none transition-all duration-300 placeholder:text-[#BBBBBB]"
                style={{
                  borderColor:
                    descFocused
                      ? "#FFE13D"
                      : "#E8E8E8",
                  boxShadow:
                    descFocused
                      ? "0 0 0 3px rgba(255,225,61,0.15)"
                      : "none",
                }}
              />

              <span className="absolute bottom-4 right-4 text-[10px] font-semibold text-[#999999]">
                {jobDescription.length} /{" "}
                {charLimit}
              </span>
            </div>
          </div>

          {/* SUBMIT */}
          <button
            type="submit"
            disabled={
              loadingResumes ||
              uploading ||
              analyzing
            }
            onMouseEnter={() =>
              setSubmitHovered(true)
            }
            onMouseLeave={() =>
              setSubmitHovered(false)
            }
            className="
              flex
              w-full
              cursor-pointer
              items-center
              justify-center
              gap-2
              rounded-full
              py-4
              text-sm
              font-bold
              tracking-wide
              shadow-sm
              transition-all
              duration-300
              hover:shadow-md
              disabled:cursor-not-allowed
              disabled:opacity-60
            "
            style={{
              backgroundColor: "#111111",
              color:
                submitHovered
                  ? "#FFE13D"
                  : "#FFFFFF",
            }}
          >
            <Sparkles
              size={16}
              strokeWidth={2.2}
            />

            <span>
              {analyzing
                ? "ANALYZING..."
                : "ANALYZE CV"}
            </span>
          </button>
        </form>
      </main>
    </div>
  );
}