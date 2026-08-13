"use client";

import { useState } from "react";
import { API_BASE_URL } from "@/config/api";
interface ATSAnalysis {
  ats_readiness_score: number;
  skill_match_percentage: number;
  job_skills: string[];
  matched_skills: string[];
  missing_skills: string[];
  section_analysis: {
    sections: Record<string, boolean>;
    present_sections: string[];
    missing_sections: string[];
    section_score: number;
  };
  pdf_analysis: {
    page_count: number;
    pages_with_text: number;
    total_words: number;
    text_extractable: boolean;
    fonts: string[];
    font_sizes: number[];
    colors: number[];
    image_count: number;
    readability_status: string;
    readability_issues: string[];
    layout_issues: string[];
    image_issues: string[];
  };
}

interface AIAnalysis {
  overall_job_match: string;
  resume_strengths: string[];
  resume_weaknesses: string[];
  missing_or_weak_skills: string[];
  specific_improvements: string[];
  overall_summary: string;
}

interface AnalysisResult {
  ats_analysis: ATSAnalysis;
  ai_analysis: AIAnalysis;
}

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [jobDescription, setJobDescription] = useState("");
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const analyzeResume = async () => {
    if (!file) {
      setError("Please upload a resume.");
      return;
    }

    if (file.type !== "application/pdf") {
      setError("Please upload a PDF resume.");
      return;
    }

    if (!jobDescription.trim()) {
      setError("Please enter a job description.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    const formData = new FormData();

    formData.append("file", file);
    formData.append("job_description", jobDescription);

    try {
      const response = await fetch(
  `${API_BASE_URL}/analyze`,
  {
    method: "POST",
    body: formData,
  }
);

      if (!response.ok) {
        throw new Error("Failed to analyze resume");
      }

      const data: AnalysisResult = await response.json();

      console.log("Analysis result:", data);

      setResult(data);
    } catch (error) {
      console.error(error);
      setError(
        "Unable to analyze the resume. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-10 text-white">
      <div className="mx-auto max-w-5xl">

        {/* Header */}
        <div className="mb-10 text-center">
          <h1 className="text-4xl font-bold">
            Mentgram AI
          </h1>

          <p className="mt-3 text-slate-400">
            AI-powered resume analysis and job matching
          </p>
        </div>


        {/* Input Section */}
        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-xl">

          <h2 className="mb-6 text-xl font-semibold">
            Analyze Your Resume
          </h2>


          {/* Resume Upload */}
          <div className="mb-6">

            <label className="mb-2 block text-sm font-medium text-slate-300">
              Resume
            </label>

            <input
              type="file"
              accept=".pdf,application/pdf"
              onChange={(event) => {
                const selectedFile =
                  event.target.files?.[0] || null;

                setFile(selectedFile);
                setError("");
              }}
              className="block w-full cursor-pointer rounded-lg border border-slate-700 bg-slate-800 p-3 text-sm text-slate-300"
            />

            {file && (
              <p className="mt-2 text-sm text-slate-400">
                Selected: {file.name}
              </p>
            )}

          </div>


          {/* Job Description */}
          <div className="mb-6">

            <label className="mb-2 block text-sm font-medium text-slate-300">
              Job Description
            </label>

            <textarea
              placeholder="Paste the job description here..."
              value={jobDescription}
              onChange={(event) => {
                setJobDescription(event.target.value);
                setError("");
              }}
              rows={8}
              className="w-full resize-none rounded-lg border border-slate-700 bg-slate-800 p-4 text-sm text-white outline-none placeholder:text-slate-500 focus:border-slate-500"
            />

          </div>


          {/* Error */}
          {error && (
            <div className="mb-5 rounded-lg border border-red-900 bg-red-950/40 p-3 text-sm text-red-300">
              {error}
            </div>
          )}


          {/* Analyze Button */}
          <button
            onClick={analyzeResume}
            disabled={loading}
            className="w-full rounded-lg bg-white px-5 py-3 font-semibold text-slate-950 transition hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading
              ? "Analyzing Resume..."
              : "Analyze Resume"}
          </button>

        </section>


        {/* Loading */}
        {loading && (
          <div className="mt-8 rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center">

            <p className="text-slate-300">
              Analyzing your resume...
            </p>

            <p className="mt-2 text-sm text-slate-500">
              Extracting resume data and comparing it with the job description.
            </p>

          </div>
        )}


        {/* Results */}
        {result && !loading && (
          <section className="mt-10 space-y-6">


            {/* ATS Readiness */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">

              <p className="text-xs uppercase tracking-widest text-slate-500">
                ATS Analysis
              </p>

              <div className="mt-4 flex items-center justify-between">

                <div>
                  <h2 className="text-2xl font-bold">
                    ATS Readiness
                  </h2>

                  <p className="mt-2 text-slate-400">
                    Based on Mentgram's ATS analysis.
                  </p>
                </div>

                <div className="text-right">

                  <p className="text-4xl font-bold">
                    {result.ats_analysis.ats_readiness_score}
                  </p>

                  <p className="text-sm text-slate-500">
                    / 100
                  </p>

                </div>

              </div>

            </div>


            {/* ATS Skill Analysis */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">

              <h3 className="text-xl font-semibold">
                Skill Match
              </h3>

              <p className="mt-2 text-3xl font-bold">
                {result.ats_analysis.skill_match_percentage}%
              </p>


              {/* Matched Skills */}
              <div className="mt-6">

                <h4 className="font-medium text-slate-300">
                  Matched Skills
                </h4>

                {result.ats_analysis.matched_skills.length > 0 ? (
                  <ul className="mt-3 space-y-2">

                    {result.ats_analysis.matched_skills.map(
                      (skill, index) => (
                        <li
                          key={index}
                          className="rounded-lg bg-slate-800 p-3 text-slate-300"
                        >
                          {skill}
                        </li>
                      )
                    )}

                  </ul>
                ) : (
                  <p className="mt-3 text-sm text-slate-500">
                    No matching skills detected.
                  </p>
                )}

              </div>


              {/* Missing Skills */}
              <div className="mt-6">

                <h4 className="font-medium text-slate-300">
                  Missing Skills
                </h4>

                {result.ats_analysis.missing_skills.length > 0 ? (
                  <ul className="mt-3 space-y-2">

                    {result.ats_analysis.missing_skills.map(
                      (skill, index) => (
                        <li
                          key={index}
                          className="rounded-lg bg-slate-800 p-3 text-slate-300"
                        >
                          {skill}
                        </li>
                      )
                    )}

                  </ul>
                ) : (
                  <p className="mt-3 text-sm text-slate-500">
                    No missing job skills detected.
                  </p>
                )}

              </div>

            </div>


            {/* Resume Structure */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">

              <h3 className="text-xl font-semibold">
                Resume Structure
              </h3>

              <p className="mt-2 text-3xl font-bold">
                {result.ats_analysis.section_analysis.section_score}%
              </p>

              <div className="mt-4 grid gap-2 sm:grid-cols-2">

                {Object.entries(
                  result.ats_analysis.section_analysis.sections
                ).map(([section, exists]) => (

                  <div
                    key={section}
                    className="rounded-lg bg-slate-800 p-3"
                  >
                    <span className="capitalize">
                      {section}
                    </span>

                    <span className="float-right">
                      {exists ? "✓" : "✗"}
                    </span>
                  </div>

                ))}

              </div>

            </div>


            {/* PDF Analysis */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">

              <h3 className="text-xl font-semibold">
                PDF Readability
              </h3>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">

                <div className="rounded-lg bg-slate-800 p-4">
                  <p className="text-sm text-slate-400">
                    Pages
                  </p>

                  <p className="mt-1 text-xl font-semibold">
                    {result.ats_analysis.pdf_analysis.page_count}
                  </p>
                </div>


                <div className="rounded-lg bg-slate-800 p-4">
                  <p className="text-sm text-slate-400">
                    Extractable Text
                  </p>

                  <p className="mt-1 text-xl font-semibold">
                    {result.ats_analysis.pdf_analysis.text_extractable
                      ? "Yes"
                      : "No"}
                  </p>
                </div>


                <div className="rounded-lg bg-slate-800 p-4">
                  <p className="text-sm text-slate-400">
                    Images
                  </p>

                  <p className="mt-1 text-xl font-semibold">
                    {result.ats_analysis.pdf_analysis.image_count}
                  </p>
                </div>


                <div className="rounded-lg bg-slate-800 p-4">
                  <p className="text-sm text-slate-400">
                    Readability
                  </p>

                  <p className="mt-1 text-xl font-semibold">
                    {result.ats_analysis.pdf_analysis.readability_status}
                  </p>
                </div>

              </div>

            </div>


            {/* AI Job Match */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">

              <div className="flex items-center justify-between gap-4">

                <div>

                  <p className="text-xs uppercase tracking-widest text-slate-500">
                    AI Analysis
                  </p>

                  <h2 className="mt-2 text-2xl font-bold">
                    Job Match
                  </h2>

                  <p className="mt-2 text-slate-400">
                    How well your resume matches this job description.
                  </p>

                </div>

                <div className="rounded-xl bg-slate-800 px-6 py-4">

                  <span className="text-xs uppercase tracking-widest text-slate-400">
                    Match
                  </span>

                  <p className="mt-1 text-2xl font-bold">
                    {result.ai_analysis.overall_job_match}
                  </p>

                </div>

              </div>

            </div>


            {/* Strengths */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">

              <h3 className="text-xl font-semibold">
                Strengths
              </h3>

              <ul className="mt-4 space-y-3">

                {result.ai_analysis.resume_strengths?.map(
                  (strength, index) => (

                    <li
                      key={index}
                      className="rounded-lg bg-slate-800 p-4 text-slate-300"
                    >
                      {strength}
                    </li>

                  )
                )}

              </ul>

            </div>


            {/* Weaknesses */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">

              <h3 className="text-xl font-semibold">
                Weaknesses
              </h3>

              <ul className="mt-4 space-y-3">

                {result.ai_analysis.resume_weaknesses?.map(
                  (weakness, index) => (

                    <li
                      key={index}
                      className="rounded-lg bg-slate-800 p-4 text-slate-300"
                    >
                      {weakness}
                    </li>

                  )
                )}

              </ul>

            </div>


            {/* AI Missing / Weak Skills */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">

              <h3 className="text-xl font-semibold">
                AI Missing / Weak Skills
              </h3>

              <ul className="mt-4 space-y-3">

                {result.ai_analysis.missing_or_weak_skills?.map(
                  (skill, index) => (

                    <li
                      key={index}
                      className="rounded-lg bg-slate-800 p-4 text-slate-300"
                    >
                      {skill}
                    </li>

                  )
                )}

              </ul>

            </div>


            {/* Improvements */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">

              <h3 className="text-xl font-semibold">
                Suggested Improvements
              </h3>

              <ol className="mt-4 space-y-3">

                {result.ai_analysis.specific_improvements?.map(
                  (improvement, index) => (

                    <li
                      key={index}
                      className="rounded-lg bg-slate-800 p-4 text-slate-300"
                    >

                      <span className="mr-3 font-bold text-white">
                        {index + 1}.
                      </span>

                      {improvement}

                    </li>

                  )
                )}

              </ol>

            </div>


            {/* Summary */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">

              <h3 className="text-xl font-semibold">
                Overall Summary
              </h3>

              <p className="mt-4 leading-7 text-slate-300">
                {result.ai_analysis.overall_summary}
              </p>

            </div>

          </section>
        )}

      </div>
    </main>
  );
}