"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import axios from "axios";
import jsPDF from "jspdf";

import {
    ArrowLeft,
    Download,
    Check,
    X,
    FileText,
    Sparkles,
    AlertTriangle,
    Lightbulb,
} from "lucide-react";

import Navbar from "@/components/dashboard/Navbar";

import {
    getAnalysis,
    type AnalysisDetail,
} from "@/services/analysis.service";


// function convertColorToRgb(color: string): string {
//     if (
//         !color ||
//         color === "transparent" ||
//         color === "rgba(0, 0, 0, 0)"
//     ) {
//         return "transparent";
//     }

//     const temp = document.createElement("div");

//     temp.style.color = color;
//     document.body.appendChild(temp);

//     const computedColor =
//         window.getComputedStyle(temp).color;

//     document.body.removeChild(temp);

//     return computedColor;
// }
// const loadImageAsDataUrl = async (
//   src: string
// ): Promise<string> => {
//   const response = await fetch(src);

//   if (!response.ok) {
//     throw new Error("Unable to load logo");
//   }

//   const blob = await response.blob();

//   return await new Promise((resolve, reject) => {
//     const reader = new FileReader();

//     reader.onloadend = () => {
//       if (typeof reader.result === "string") {
//         resolve(reader.result);
//       } else {
//         reject(
//           new Error("Unable to convert logo")
//         );
//       }
//     };

//     reader.onerror = reject;
//     reader.readAsDataURL(blob);
//   });
// };

interface ATSAnalysis {
    ats_readiness_score: number;
    resume_skills: string[];
    job_skills: string[];
    matched_skills: string[];
    missing_skills: string[];
    skill_match_percentage: number;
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
    resume_skills: string[];
    job_skills: string[];
    overall_job_match: string;
    resume_strengths: string[];
    resume_weaknesses: string[];
    missing_or_weak_skills: string[];
    specific_improvements: string[];
    overall_summary: string;
}

export default function ReportPage() {
    const params = useParams();
    const router = useRouter();

    const reportRef = useRef<HTMLDivElement>(null);

    const analysisId = Number(params.id);

    const [analysis, setAnalysis] =
        useState<AnalysisDetail | null>(null);

    const [loading, setLoading] =
        useState(true);

    const [error, setError] =
        useState("");

    const [downloading, setDownloading] =
        useState(false);

    const [downloadError, setDownloadError] =
        useState("");

    useEffect(() => {
        const loadAnalysis = async () => {
            if (!analysisId || Number.isNaN(analysisId)) {
                setError("Invalid analysis.");
                setLoading(false);
                return;
            }

            try {
                setLoading(true);
                setError("");

                const data =
                    await getAnalysis(analysisId);

                setAnalysis(data);
            } catch (err) {
                console.error(err);

                if (axios.isAxiosError(err)) {
                    setError(
                        err.response?.data?.detail ||
                        "Unable to load the analysis."
                    );
                } else {
                    setError(
                        "Unable to load the analysis."
                    );
                }
            } finally {
                setLoading(false);
            }
        };

        loadAnalysis();
    }, [analysisId]);

    const handleDownload = async () => {
        if (!analysis) return;

        try {
            setDownloading(true);
            setDownloadError("");

            const pdf = new jsPDF({
                orientation: "portrait",
                unit: "mm",
                format: "a4",
                compress: true,
            });

            const ats =
                analysis.ats_analysis as unknown as ATSAnalysis;

            const ai =
                analysis.ai_analysis as unknown as AIAnalysis;

            const PAGE_WIDTH = 210;
            const PAGE_HEIGHT = 297;

            const MARGIN = 16;
            const CONTENT_WIDTH = PAGE_WIDTH - MARGIN * 2;

            const BLACK = [24, 24, 24] as [
                number,
                number,
                number
            ];

            const DARK_GRAY = [70, 70, 70] as [
                number,
                number,
                number
            ];

            const GRAY = [120, 120, 120] as [
                number,
                number,
                number
            ];

            const LIGHT_GRAY = [220, 220, 220] as [
                number,
                number,
                number
            ];

            const YELLOW = [255, 225, 61] as [
                number,
                number,
                number
            ];

            let y = MARGIN;

            const drawFooter = (pageNumber: number) => {
                pdf.setDrawColor(...LIGHT_GRAY);
                pdf.setLineWidth(0.25);

                pdf.line(
                    MARGIN,
                    PAGE_HEIGHT - 13,
                    PAGE_WIDTH - MARGIN,
                    PAGE_HEIGHT - 13
                );

                pdf.setFont("helvetica", "normal");
                pdf.setFontSize(7.5);
                pdf.setTextColor(...GRAY);

                pdf.text(
                    "RAISEU",
                    MARGIN,
                    PAGE_HEIGHT - 7
                );

                pdf.text(
                    "raiseyou.vercel.app",
                    PAGE_WIDTH / 2,
                    PAGE_HEIGHT - 7,
                    { align: "center" }
                );

                pdf.text(
                    `${pageNumber} / 2`,
                    PAGE_WIDTH - MARGIN,
                    PAGE_HEIGHT - 7,
                    { align: "right" }
                );
            };

            const drawTopHeader = async () => {
                try {
                    const response = await fetch(
                        "/images/logo-main.png"
                    );

                    const blob = await response.blob();

                    const logoData =
                        await new Promise<string>(
                            (resolve, reject) => {
                                const reader =
                                    new FileReader();

                                reader.onloadend = () => {
                                    if (
                                        typeof reader.result ===
                                        "string"
                                    ) {
                                        resolve(reader.result);
                                    } else {
                                        reject(
                                            new Error(
                                                "Unable to load logo"
                                            )
                                        );
                                    }
                                };

                                reader.onerror = reject;
                                reader.readAsDataURL(blob);
                            }
                        );

                    pdf.addImage(
                        logoData,
                        "PNG",
                        MARGIN,
                        y - 3,
                        36,
                        13
                    );
                } catch {
                    pdf.setFont(
                        "helvetica",
                        "bold"
                    );

                    pdf.setFontSize(13);
                    pdf.setTextColor(...BLACK);

                    pdf.text(
                        "RAISEU",
                        MARGIN,
                        y + 6
                    );
                }

                pdf.setFont(
                    "helvetica",
                    "bold"
                );

                pdf.setFontSize(8.5);
                pdf.setTextColor(...GRAY);

                pdf.text(
                    "RESUME ANALYSIS REPORT",
                    PAGE_WIDTH - MARGIN,
                    y + 4,
                    { align: "right" }
                );

                pdf.setFont(
                    "helvetica",
                    "normal"
                );

                pdf.setFontSize(7.5);

                pdf.text(
                    "AI-powered CV analysis",
                    PAGE_WIDTH - MARGIN,
                    y + 9,
                    { align: "right" }
                );

                y += 17;

                pdf.setDrawColor(...LIGHT_GRAY);
                pdf.setLineWidth(0.35);

                pdf.line(
                    MARGIN,
                    y,
                    PAGE_WIDTH - MARGIN,
                    y
                );

                y += 11;
            };

            const sectionHeading = (
                title: string,
                subtitle?: string
            ) => {
                pdf.setFont(
                    "helvetica",
                    "bold"
                );

                pdf.setFontSize(10);

                pdf.setTextColor(...BLACK);

                pdf.text(
                    title.toUpperCase(),
                    MARGIN,
                    y
                );

                y += 4;

                if (subtitle) {
                    pdf.setFont(
                        "helvetica",
                        "normal"
                    );

                    pdf.setFontSize(7.5);

                    pdf.setTextColor(...GRAY);

                    pdf.text(
                        subtitle,
                        MARGIN,
                        y
                    );

                    y += 4;
                }

                pdf.setDrawColor(...LIGHT_GRAY);
                pdf.setLineWidth(0.25);

                pdf.line(
                    MARGIN,
                    y,
                    PAGE_WIDTH - MARGIN,
                    y
                );

                y += 7;
            };

            const paragraph = (
                text: string,
                width = CONTENT_WIDTH,
                fontSize = 8.8,
                lineHeight = 4.6
            ) => {
                pdf.setFont(
                    "helvetica",
                    "normal"
                );

                pdf.setFontSize(fontSize);
                pdf.setTextColor(...DARK_GRAY);

                const lines =
                    pdf.splitTextToSize(
                        text,
                        width
                    );

                pdf.text(
                    lines,
                    MARGIN,
                    y
                );

                y +=
                    lines.length * lineHeight +
                    3;
            };

            const bulletList = (
                items: string[]
            ) => {
                pdf.setFont(
                    "helvetica",
                    "normal"
                );

                pdf.setFontSize(8.5);
                pdf.setTextColor(...DARK_GRAY);

                for (const item of items) {
                    const lines =
                        pdf.splitTextToSize(
                            item,
                            CONTENT_WIDTH - 8
                        );

                    pdf.setFillColor(...YELLOW);

                    pdf.circle(
                        MARGIN + 1.5,
                        y - 1.4,
                        0.9,
                        "F"
                    );

                    pdf.text(
                        lines,
                        MARGIN + 5,
                        y
                    );

                    y +=
                        lines.length * 4.5 + 2.5;
                }

                y += 2;
            };

            const skillLine = (
                label: string,
                skills: string[]
            ) => {
                pdf.setFont(
                    "helvetica",
                    "bold"
                );

                pdf.setFontSize(8.5);
                pdf.setTextColor(...BLACK);

                pdf.text(
                    label,
                    MARGIN,
                    y
                );

                const labelWidth =
                    pdf.getTextWidth(label) + 4;

                pdf.setFont(
                    "helvetica",
                    "normal"
                );

                pdf.setTextColor(...DARK_GRAY);

                const skillText =
                    skills.length
                        ? skills.join("  •  ")
                        : "None identified";

                const lines =
                    pdf.splitTextToSize(
                        skillText,
                        CONTENT_WIDTH - labelWidth
                    );

                pdf.text(
                    lines,
                    MARGIN + labelWidth,
                    y
                );

                y +=
                    Math.max(
                        4.5,
                        lines.length * 4.5
                    ) + 3;
            };

            const statCard = (
                x: number,
                width: number,
                title: string,
                value: string,
                highlighted: boolean
            ) => {
                pdf.setFillColor(
                    highlighted
                        ? YELLOW[0]
                        : 248,
                    highlighted
                        ? YELLOW[1]
                        : 248,
                    highlighted
                        ? YELLOW[2]
                        : 248
                );

                pdf.roundedRect(
                    x,
                    y,
                    width,
                    24,
                    2,
                    2,
                    "F"
                );

                pdf.setFont(
                    "helvetica",
                    "bold"
                );

                pdf.setFontSize(7.5);

                pdf.setTextColor(...GRAY);

                pdf.text(
                    title.toUpperCase(),
                    x + 6,
                    y + 7
                );

                pdf.setFontSize(20);

                pdf.setTextColor(...BLACK);

                pdf.text(
                    value,
                    x + 6,
                    y + 18
                );
            };

            // ==================================================
            // PAGE 1
            // ==================================================

            await drawTopHeader();

            // Main title
            pdf.setFont(
                "helvetica",
                "bold"
            );

            pdf.setFontSize(22);

            pdf.setTextColor(...BLACK);

            pdf.text(
                analysis.job_name,
                MARGIN,
                y
            );

            y += 7;

            pdf.setFont(
                "helvetica",
                "normal"
            );

            pdf.setFontSize(10);

            pdf.setTextColor(...DARK_GRAY);

            pdf.text(
                analysis.company_name,
                MARGIN,
                y
            );

            y += 6;

            pdf.setFontSize(7.8);

            pdf.setTextColor(...GRAY);

            pdf.text(
                `CV V${analysis.resume.version}  •  ${analysis.resume.original_filename}`,
                MARGIN,
                y
            );

            pdf.text(
                new Date(
                    analysis.created_at
                ).toLocaleDateString(
                    "en-US",
                    {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                    }
                ),
                PAGE_WIDTH - MARGIN,
                y,
                { align: "right" }
            );

            y += 11;

            // Score overview
            sectionHeading(
                "Score Overview",
                "How closely the CV matches the selected position."
            );

            const gap = 7;
            const cardWidth =
                (CONTENT_WIDTH - gap) / 2;

            statCard(
                MARGIN,
                cardWidth,
                "ATS Readiness",
                `${analysis.ats_readiness_score}%`,
                true
            );

            statCard(
                MARGIN + cardWidth + gap,
                cardWidth,
                "Skill Match",
                `${analysis.skill_match_percentage}%`,
                false
            );

            y += 32;

            // Job Description
            sectionHeading(
                "Job Description"
            );

            paragraph(
                analysis.job_description
            );

            // Skill Analysis
            sectionHeading(
                "Skill Analysis"
            );

            skillLine(
                "Matched:",
                ats.matched_skills
            );

            skillLine(
                "Missing:",
                ats.missing_skills
            );

            // Resume Sections + PDF Analysis
            const leftX = MARGIN;
            const rightX =
                MARGIN +
                CONTENT_WIDTH / 2 +
                4;

            const columnWidth =
                CONTENT_WIDTH / 2 - 4;

            pdf.setFont(
                "helvetica",
                "bold"
            );

            pdf.setFontSize(10);
            pdf.setTextColor(...BLACK);

            pdf.text(
                "RESUME SECTIONS",
                leftX,
                y
            );

            pdf.text(
                "PDF ANALYSIS",
                rightX,
                y
            );

            y += 5;

            pdf.setDrawColor(...LIGHT_GRAY);

            pdf.line(
                leftX,
                y,
                leftX + columnWidth,
                y
            );

            pdf.line(
                rightX,
                y,
                rightX + columnWidth,
                y
            );

            y += 6;

            const sections =
                Object.entries(
                    ats.section_analysis.sections ||
                    {}
                );

            let sectionY = y;

            sections.forEach(
                ([name, present]) => {
                    pdf.setFont(
                        "helvetica",
                        "normal"
                    );

                    pdf.setFontSize(8);

                    pdf.setTextColor(
                        ...DARK_GRAY
                    );

                    pdf.text(
                        name
                            .charAt(0)
                            .toUpperCase() +
                        name.slice(1),
                        leftX,
                        sectionY
                    );

                    pdf.setFont(
                        "helvetica",
                        "bold"
                    );

                    if (present) {
                        pdf.setTextColor(
                            ...BLACK
                        );

                        pdf.text(
                            "✓",
                            leftX +
                            columnWidth -
                            5,
                            sectionY
                        );
                    } else {
                        pdf.setTextColor(
                            ...GRAY
                        );

                        pdf.text(
                            "—",
                            leftX +
                            columnWidth -
                            5,
                            sectionY
                        );
                    }

                    sectionY += 6.5;
                }
            );

            pdf.setFont(
                "helvetica",
                "normal"
            );

            pdf.setFontSize(8);

            pdf.setTextColor(...DARK_GRAY);

            const pdfRows = [
                [
                    "Pages",
                    String(
                        ats.pdf_analysis.page_count
                    ),
                ],
                [
                    "Words",
                    String(
                        ats.pdf_analysis.total_words
                    ),
                ],
                [
                    "Images",
                    String(
                        ats.pdf_analysis.image_count
                    ),
                ],
                [
                    "Readability",
                    ats.pdf_analysis
                        .readability_status,
                ],
            ];

            let pdfY = y;

            pdfRows.forEach(
                ([label, value]) => {
                    pdf.setTextColor(...GRAY);

                    pdf.text(
                        label,
                        rightX,
                        pdfY
                    );

                    pdf.setTextColor(...BLACK);

                    pdf.setFont(
                        "helvetica",
                        "bold"
                    );

                    pdf.text(
                        value,
                        rightX +
                        columnWidth -
                        3,
                        pdfY,
                        { align: "right" }
                    );

                    pdf.setFont(
                        "helvetica",
                        "normal"
                    );

                    pdfY += 6.5;
                }
            );

            y =
                Math.max(
                    sectionY,
                    pdfY
                ) + 7;

            if (
                ats.pdf_analysis
                    .layout_issues?.length
            ) {
                pdf.setFont(
                    "helvetica",
                    "normal"
                );

                pdf.setFontSize(7.5);

                pdf.setTextColor(...GRAY);

                pdf.text(
                    `Layout note: ${ats.pdf_analysis.layout_issues.join(
                        " "
                    )}`,
                    MARGIN,
                    y
                );

                y += 8;
            }

            drawFooter(1);

            // ==================================================
            // PAGE 2
            // ==================================================

            pdf.addPage();
            y = MARGIN;

            await drawTopHeader();

            // AI MATCH
            sectionHeading(
                "AI Job Match"
            );

            pdf.setFillColor(
                ...YELLOW
            );

            pdf.roundedRect(
                MARGIN,
                y,
                CONTENT_WIDTH,
                20,
                2,
                2,
                "F"
            );

            pdf.setFont(
                "helvetica",
                "bold"
            );

            pdf.setFontSize(8);

            pdf.setTextColor(...BLACK);

            pdf.text(
                "OVERALL MATCH",
                MARGIN + 6,
                y + 8
            );

            pdf.setFontSize(16);

            pdf.text(
                ai.overall_job_match,
                PAGE_WIDTH - MARGIN - 6,
                y + 13,
                { align: "right" }
            );

            y += 29;

            // Strengths
            sectionHeading(
                "Strengths"
            );

            bulletList(
                ai.resume_strengths
            );

            // Weaknesses
            sectionHeading(
                "Weaknesses"
            );

            bulletList(
                ai.resume_weaknesses
            );

            // Missing / weak
            sectionHeading(
                "Missing / Weak Skills"
            );

            bulletList(
                ai.missing_or_weak_skills
            );

            // Improvements
            sectionHeading(
                "Suggested Improvements"
            );

            ai.specific_improvements.forEach(
                (item, index) => {
                    const NUMBER_X = MARGIN + 3;
                    const TEXT_X = MARGIN + 13;
                    const TEXT_WIDTH =
                        PAGE_WIDTH - MARGIN - TEXT_X;

                    const lines =
                        pdf.splitTextToSize(
                            item,
                            TEXT_WIDTH
                        );

                    pdf.setFillColor(
                        ...YELLOW
                    );

                    pdf.circle(
                        NUMBER_X,
                        y - 1.5,
                        3.2,
                        "F"
                    );

                    pdf.setFont(
                        "helvetica",
                        "bold"
                    );

                    pdf.setFontSize(7.5);

                    pdf.setTextColor(...BLACK);

                    pdf.text(
                        String(index + 1),
                        NUMBER_X,
                        y + 1.3,
                        { align: "center" }
                    );

                    pdf.setFont(
                        "helvetica",
                        "normal"
                    );

                    pdf.setFontSize(8.5);

                    pdf.setTextColor(
                        ...DARK_GRAY
                    );

                    pdf.text(
                        lines,
                        TEXT_X,
                        y
                    );

                    y +=
                        lines.length * 4.5 + 6;
                }
            );

            // Overall summary
            sectionHeading(
                "Overall Summary"
            );

            pdf.setFont(
                "helvetica",
                "normal"
            );

            pdf.setFontSize(9);

            pdf.setTextColor(...DARK_GRAY);

            const summaryLines =
                pdf.splitTextToSize(
                    ai.overall_summary,
                    CONTENT_WIDTH
                );

            pdf.text(
                summaryLines,
                MARGIN,
                y
            );

            drawFooter(2);

            // ==================================================
            // DOWNLOAD
            // ==================================================

            const safeCompany =
                analysis.company_name
                    .replace(
                        /[^a-z0-9]+/gi,
                        "-"
                    )
                    .replace(
                        /^-+|-+$/g,
                        ""
                    );

            const safeJob =
                analysis.job_name
                    .replace(
                        /[^a-z0-9]+/gi,
                        "-"
                    )
                    .replace(
                        /^-+|-+$/g,
                        ""
                    );

            pdf.save(
                `RAISEU_${safeCompany}_${safeJob}_Report.pdf`
            );
        } catch (error) {
            console.error(
                "PDF generation failed:",
                error
            );

            setDownloadError(
                "Unable to download the PDF. Please try again."
            );
        } finally {
            setDownloading(false);
        }
    };
    if (loading) {
        return (
            <div className="min-h-screen bg-[#FAFBFB]">
                <Navbar />

                <div className="flex min-h-[70vh] items-center justify-center">
                    <div className="flex flex-col items-center">
                        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#E8E8E8] border-t-[#FFE13D]" />

                        <p className="mt-4 text-sm font-medium text-[#777777]">
                            Loading your report...
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    if (error || !analysis) {
        return (
            <div className="min-h-screen bg-[#FAFBFB]">
                <Navbar />

                <main className="mx-auto flex min-h-[70vh] max-w-3xl items-center justify-center px-6">
                    <div className="w-full rounded-3xl border border-red-100 bg-white p-8 text-center shadow-sm">
                        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-500">
                            <AlertTriangle size={22} />
                        </div>

                        <h1 className="mt-4 text-xl font-extrabold text-[#1F2022]">
                            Unable to load report
                        </h1>

                        <p className="mt-2 text-sm text-[#777777]">
                            {error ||
                                "The requested analysis could not be found."}
                        </p>

                        <button
                            type="button"
                            onClick={() =>
                                router.push("/dashboard")
                            }
                            className="mt-6 rounded-full bg-[#111111] px-6 py-3 text-sm font-bold text-white transition hover:text-[#FFE13D]"
                        >
                            Back to Dashboard
                        </button>
                    </div>
                </main>
            </div>
        );
    }

    const ats =
        analysis.ats_analysis as unknown as ATSAnalysis;

    const ai =
        analysis.ai_analysis as unknown as AIAnalysis;

    const atsScore =
        analysis.ats_readiness_score;

    const skillMatch =
        analysis.skill_match_percentage;

    const scoreColor =
        atsScore >= 80
            ? "#2E7D32"
            : atsScore >= 60
                ? "#B78103"
                : "#C62828";

    const scoreBg =
        atsScore >= 80
            ? "#EAF7EE"
            : atsScore >= 60
                ? "#FFF9E6"
                : "#FDECEC";

    return (
        <div className="min-h-screen bg-[#FAFBFB]">
            <Navbar />

            <main className="mx-auto w-full max-w-7xl px-6 py-8 sm:px-10">

                {/* ACTIONS */}
                <div className="mb-6 flex items-center justify-between gap-4">
                    <Link
                        href="/dashboard"
                        className="flex items-center gap-2 text-sm font-bold text-[#777777] transition hover:text-[#E5C200]"
                    >
                        <ArrowLeft size={16} />
                        Back to Dashboard
                    </Link>

                    <button
                        type="button"
                        onClick={handleDownload}
                        disabled={downloading}
                        className="
              flex
              items-center
              gap-2
              rounded-full
              bg-[#111111]
              px-5
              py-3
              text-sm
              font-bold
              text-white
              transition
              hover:text-[#FFE13D]
              disabled:cursor-not-allowed
              disabled:opacity-60
            "
                    >
                        <Download size={16} />

                        {downloading
                            ? "Preparing PDF..."
                            : "Download PDF"}
                    </button>
                </div>

                {downloadError && (
                    <div className="mb-6 rounded-2xl border border-red-100 bg-red-50 p-4 text-sm font-semibold text-red-600 shadow-sm flex items-center gap-2">
                        <AlertTriangle size={16} className="shrink-0" />
                        <span>{downloadError}</span>
                    </div>
                )}

                {/* EVERYTHING INSIDE THIS ELEMENT
            IS WHAT GETS EXPORTED TO PDF */}
                <div
                    ref={reportRef}
                    className="space-y-6 bg-white pb-6"
                >
                    {/* HEADER */}
                    <section className="rounded-3xl border border-[#F0F0F0] bg-white p-6 shadow-[0_4px_20px_rgba(0,0,0,0.02)] sm:p-8">
                        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">

                            <div>
                                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#E5C200]">
                                    Resume Analysis Report
                                </p>

                                <h1
                                    className="mt-2 text-3xl font-extrabold tracking-tight text-[#1F2022] sm:text-4xl"
                                    style={{
                                        fontFamily:
                                            '"Nunito", sans-serif',
                                    }}
                                >
                                    {analysis.job_name}
                                </h1>

                                <p className="mt-2 text-base font-semibold text-[#555555]">
                                    {analysis.company_name}
                                </p>

                                <div className="mt-4 flex flex-wrap gap-2">
                                    <span className="rounded-full bg-[#FFF9E6] px-3 py-1.5 text-xs font-bold text-[#E5C200]">
                                        V{analysis.resume.version}
                                    </span>

                                    <span className="rounded-full bg-[#F7F7F7] px-3 py-1.5 text-xs font-semibold text-[#777777]">
                                        {
                                            analysis.resume
                                                .original_filename
                                        }
                                    </span>

                                    <span className="rounded-full bg-[#F7F7F7] px-3 py-1.5 text-xs font-semibold text-[#777777]">
                                        {new Date(
                                            analysis.created_at
                                        ).toLocaleDateString(
                                            "en-US",
                                            {
                                                month: "short",
                                                day: "numeric",
                                                year: "numeric",
                                            }
                                        )}
                                    </span>
                                </div>
                            </div>

                            <div className="flex shrink-0 flex-col items-center rounded-3xl border border-[#F0F0F0] bg-[#FAFBFB] px-7 py-6">
                                <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#999999]">
                                    ATS Readiness
                                </span>

                                <span
                                    className="mt-2 text-5xl font-black"
                                    style={{
                                        color: scoreColor,
                                    }}
                                >
                                    {atsScore}
                                </span>

                                <span className="text-xs font-semibold text-[#999999]">
                                    / 100
                                </span>
                            </div>
                        </div>
                    </section>

                    {/* JOB DESCRIPTION */}
                    <section className="rounded-3xl border border-[#F0F0F0] bg-white p-6 shadow-[0_4px_20px_rgba(0,0,0,0.02)] sm:p-8">
                        <h2 className="text-lg font-extrabold text-[#1F2022]">
                            Job Description
                        </h2>

                        <p className="mt-4 whitespace-pre-line text-sm leading-7 text-[#666666]">
                            {analysis.job_description}
                        </p>
                    </section>

                    {/* SCORE OVERVIEW */}
                    <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <div className="rounded-3xl border border-[#F0F0F0] bg-white p-6 shadow-[0_4px_20px_rgba(0,0,0,0.02)]">
                            <p className="text-xs font-bold uppercase tracking-wider text-[#999999]">
                                ATS Readiness
                            </p>

                            <div className="mt-3 flex items-end justify-between">
                                <span
                                    className="text-4xl font-black"
                                    style={{
                                        color: scoreColor,
                                    }}
                                >
                                    {atsScore}%
                                </span>

                                <span
                                    className="rounded-lg px-3 py-1.5 text-xs font-bold"
                                    style={{
                                        color: scoreColor,
                                        backgroundColor: scoreBg,
                                    }}
                                >
                                    ATS Score
                                </span>
                            </div>
                        </div>

                        <div className="rounded-3xl border border-[#F0F0F0] bg-white p-6 shadow-[0_4px_20px_rgba(0,0,0,0.02)]">
                            <p className="text-xs font-bold uppercase tracking-wider text-[#999999]">
                                Skill Match
                            </p>

                            <div className="mt-3 flex items-end justify-between">
                                <span className="text-4xl font-black text-[#7B1FA2]">
                                    {skillMatch}%
                                </span>

                                <span className="rounded-lg bg-[#F5EEFC] px-3 py-1.5 text-xs font-bold text-[#7B1FA2]">
                                    Job Match
                                </span>
                            </div>
                        </div>
                    </section>

                    {/* MATCHED + MISSING */}
                    <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">

                        <div className="rounded-3xl border border-[#E7F4E9] bg-white p-6 shadow-[0_4px_20px_rgba(0,0,0,0.02)] sm:p-8">
                            <div className="flex items-center gap-3">
                                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-green-50 text-green-600">
                                    <Check size={18} />
                                </div>

                                <div>
                                    <h2 className="text-lg font-extrabold text-[#1F2022]">
                                        Matched Skills
                                    </h2>

                                    <p className="text-xs text-[#999999]">
                                        Skills found in your CV
                                    </p>
                                </div>
                            </div>

                            <div className="mt-5 flex flex-wrap gap-2">
                                {ats.matched_skills?.map(
                                    (skill) => (
                                        <span
                                            key={skill}
                                            className="rounded-full bg-[#EAF7EE] px-3 py-2 text-xs font-bold text-[#2E7D32]"
                                        >
                                            {skill}
                                        </span>
                                    )
                                )}
                            </div>
                        </div>

                        <div className="rounded-3xl border border-[#FCE9E9] bg-white p-6 shadow-[0_4px_20px_rgba(0,0,0,0.02)] sm:p-8">
                            <div className="flex items-center gap-3">
                                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-red-50 text-red-500">
                                    <X size={18} />
                                </div>

                                <div>
                                    <h2 className="text-lg font-extrabold text-[#1F2022]">
                                        Missing Skills
                                    </h2>

                                    <p className="text-xs text-[#999999]">
                                        Skills requested but not detected
                                    </p>
                                </div>
                            </div>

                            <div className="mt-5 flex flex-wrap gap-2">
                                {ats.missing_skills?.length ? (
                                    ats.missing_skills.map(
                                        (skill) => (
                                            <span
                                                key={skill}
                                                className="rounded-full bg-[#FDECEC] px-3 py-2 text-xs font-bold text-[#C62828]"
                                            >
                                                {skill}
                                            </span>
                                        )
                                    )
                                ) : (
                                    <p className="text-sm text-[#777777]">
                                        No missing skills detected.
                                    </p>
                                )}
                            </div>
                        </div>
                    </section>

                    {/* SECTIONS */}
                    <section className="rounded-3xl border border-[#F0F0F0] bg-white p-6 shadow-[0_4px_20px_rgba(0,0,0,0.02)] sm:p-8">
                        <div className="flex items-center justify-between gap-4">
                            <div>
                                <h2 className="text-lg font-extrabold text-[#1F2022]">
                                    Resume Sections
                                </h2>

                                <p className="mt-1 text-xs text-[#999999]">
                                    Structure and section completeness
                                </p>
                            </div>

                            <span className="rounded-full bg-[#FFF9E6] px-3 py-1.5 text-xs font-bold text-[#E5C200]">
                                {ats.section_analysis.section_score}%
                            </span>
                        </div>

                        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                            {Object.entries(
                                ats.section_analysis.sections || {}
                            ).map(
                                ([section, present]) => (
                                    <div
                                        key={section}
                                        className="flex items-center justify-between rounded-2xl bg-[#FAFBFB] px-4 py-3"
                                    >
                                        <span className="text-sm font-semibold capitalize text-[#444444]">
                                            {section}
                                        </span>

                                        {present ? (
                                            <Check
                                                size={18}
                                                className="text-green-600"
                                            />
                                        ) : (
                                            <X
                                                size={18}
                                                className="text-red-500"
                                            />
                                        )}
                                    </div>
                                )
                            )}
                        </div>
                    </section>

                    {/* PDF ANALYSIS */}
                    <section className="rounded-3xl border border-[#F0F0F0] bg-white p-6 shadow-[0_4px_20px_rgba(0,0,0,0.02)] sm:p-8">
                        <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FFF9E6] text-[#E5C200]">
                                <FileText size={18} />
                            </div>

                            <div>
                                <h2 className="text-lg font-extrabold text-[#1F2022]">
                                    PDF Analysis
                                </h2>

                                <p className="text-xs text-[#999999]">
                                    Document readability and structure
                                </p>
                            </div>
                        </div>

                        <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
                            <div className="rounded-2xl bg-[#FAFBFB] p-4">
                                <p className="text-xs font-semibold text-[#999999]">
                                    Pages
                                </p>

                                <p className="mt-1 text-xl font-black text-[#1F2022]">
                                    {
                                        ats.pdf_analysis
                                            .page_count
                                    }
                                </p>
                            </div>

                            <div className="rounded-2xl bg-[#FAFBFB] p-4">
                                <p className="text-xs font-semibold text-[#999999]">
                                    Words
                                </p>

                                <p className="mt-1 text-xl font-black text-[#1F2022]">
                                    {
                                        ats.pdf_analysis
                                            .total_words
                                    }
                                </p>
                            </div>

                            <div className="rounded-2xl bg-[#FAFBFB] p-4">
                                <p className="text-xs font-semibold text-[#999999]">
                                    Images
                                </p>

                                <p className="mt-1 text-xl font-black text-[#1F2022]">
                                    {
                                        ats.pdf_analysis
                                            .image_count
                                    }
                                </p>
                            </div>

                            <div className="rounded-2xl bg-[#FAFBFB] p-4">
                                <p className="text-xs font-semibold text-[#999999]">
                                    Readability
                                </p>

                                <p className="mt-1 text-xl font-black text-[#2E7D32]">
                                    {
                                        ats.pdf_analysis
                                            .readability_status
                                    }
                                </p>
                            </div>
                        </div>

                        {ats.pdf_analysis
                            .layout_issues?.length >
                            0 && (
                                <div className="mt-5 rounded-2xl border border-[#FFF0CC] bg-[#FFFBF1] p-4">
                                    <p className="text-sm font-bold text-[#8A6500]">
                                        Layout Notes
                                    </p>

                                    <ul className="mt-2 space-y-1">
                                        {ats.pdf_analysis.layout_issues.map(
                                            (issue) => (
                                                <li
                                                    key={issue}
                                                    className="text-xs leading-5 text-[#776333]"
                                                >
                                                    {issue}
                                                </li>
                                            )
                                        )}
                                    </ul>
                                </div>
                            )}
                    </section>

                    {/* AI MATCH */}
                    <section className="rounded-3xl border border-[#F0F0F0] bg-white p-6 shadow-[0_4px_20px_rgba(0,0,0,0.02)] sm:p-8">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex items-center gap-3">
                                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FFF9E6] text-[#E5C200]">
                                    <Sparkles size={18} />
                                </div>

                                <div>
                                    <h2 className="text-lg font-extrabold text-[#1F2022]">
                                        AI Job Match
                                    </h2>

                                    <p className="text-xs text-[#999999]">
                                        AI assessment of your overall fit
                                    </p>
                                </div>
                            </div>

                            <span className="rounded-full bg-[#FFF9E6] px-4 py-2 text-sm font-black text-[#E5C200]">
                                {ai.overall_job_match}
                            </span>
                        </div>
                    </section>

                    {/* STRENGTHS + WEAKNESSES */}
                    <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">

                        <div className="rounded-3xl border border-[#E7F4E9] bg-white p-6 shadow-[0_4px_20px_rgba(0,0,0,0.02)] sm:p-8">
                            <div className="flex items-center gap-3">
                                <Check
                                    size={20}
                                    className="text-green-600"
                                />

                                <h2 className="text-lg font-extrabold text-[#1F2022]">
                                    Strengths
                                </h2>
                            </div>

                            <div className="mt-5 space-y-3">
                                {ai.resume_strengths?.map(
                                    (item, index) => (
                                        <div
                                            key={index}
                                            className="rounded-2xl bg-[#FAFBFB] p-4 text-sm leading-6 text-[#555555]"
                                        >
                                            {item}
                                        </div>
                                    )
                                )}
                            </div>
                        </div>

                        <div className="rounded-3xl border border-[#FCE9E9] bg-white p-6 shadow-[0_4px_20px_rgba(0,0,0,0.02)] sm:p-8">
                            <div className="flex items-center gap-3">
                                <AlertTriangle
                                    size={20}
                                    className="text-red-500"
                                />

                                <h2 className="text-lg font-extrabold text-[#1F2022]">
                                    Weaknesses
                                </h2>
                            </div>

                            <div className="mt-5 space-y-3">
                                {ai.resume_weaknesses?.map(
                                    (item, index) => (
                                        <div
                                            key={index}
                                            className="rounded-2xl bg-[#FAFBFB] p-4 text-sm leading-6 text-[#555555]"
                                        >
                                            {item}
                                        </div>
                                    )
                                )}
                            </div>
                        </div>
                    </section>

                    {/* MISSING / WEAK */}
                    <section className="rounded-3xl border border-[#F0F0F0] bg-white p-6 shadow-[0_4px_20px_rgba(0,0,0,0.02)] sm:p-8">
                        <div className="flex items-center gap-3">
                            <X
                                size={20}
                                className="text-red-500"
                            />

                            <h2 className="text-lg font-extrabold text-[#1F2022]">
                                Missing / Weak Skills
                            </h2>
                        </div>

                        <div className="mt-5 flex flex-wrap gap-2">
                            {ai.missing_or_weak_skills?.length ? (
                                ai.missing_or_weak_skills.map(
                                    (skill) => (
                                        <span
                                            key={skill}
                                            className="rounded-full bg-[#FDECEC] px-3 py-2 text-xs font-bold text-[#C62828]"
                                        >
                                            {skill}
                                        </span>
                                    )
                                )
                            ) : (
                                <p className="text-sm text-[#777777]">
                                    No weak skills identified.
                                </p>
                            )}
                        </div>
                    </section>

                    {/* IMPROVEMENTS */}
                    <section className="rounded-3xl border border-[#F0F0F0] bg-white p-6 shadow-[0_4px_20px_rgba(0,0,0,0.02)] sm:p-8">
                        <div className="flex items-center gap-3">
                            <Lightbulb
                                size={20}
                                className="text-[#E5C200]"
                            />

                            <h2 className="text-lg font-extrabold text-[#1F2022]">
                                Suggested Improvements
                            </h2>
                        </div>

                        <div className="mt-5 space-y-3">
                            {ai.specific_improvements?.map(
                                (item, index) => (
                                    <div
                                        key={index}
                                        className="flex gap-3 rounded-2xl bg-[#FAFBFB] p-4"
                                    >
                                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#FFE13D] text-xs font-black text-[#111111]">
                                            {index + 1}
                                        </span>

                                        <p className="text-sm leading-6 text-[#555555]">
                                            {item}
                                        </p>
                                    </div>
                                )
                            )}
                        </div>
                    </section>

                    {/* SUMMARY */}
                    <section className="rounded-3xl border border-[#F0F0F0] bg-white p-6 shadow-[0_4px_20px_rgba(0,0,0,0.02)] sm:p-8">
                        <h2 className="text-lg font-extrabold text-[#1F2022]">
                            Overall Summary
                        </h2>

                        <p className="mt-4 text-sm leading-7 text-[#555555]">
                            {ai.overall_summary}
                        </p>
                    </section>
                </div>
            </main>
        </div>
    );
}