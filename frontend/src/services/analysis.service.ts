import api from "@/lib/axios";

export interface AnalyzePayload {
  resume_id: number;
  company_name: string;
  job_name: string;
  job_description: string;
}

export interface AnalysisResponse {
  message: string;
  analysis_id: number;
  resume: {
    id: number;
    version: number;
  };
  company_name: string;
  job_name: string;
  ats_analysis: Record<string, unknown>;
  ai_analysis: Record<string, unknown>;
}

export interface AnalysisDetail {
  id: number;

  resume: {
    id: number;
    version: number;
    original_filename: string;
  };

  company_name: string;
  job_name: string;
  job_description: string;

  ats_readiness_score: number;
  skill_match_percentage: number;

  ats_analysis: Record<string, unknown>;
  ai_analysis: Record<string, unknown>;

  created_at: string;
}

export const analyzeResume = async (
  payload: AnalyzePayload
): Promise<AnalysisResponse> => {
  const formData = new FormData();

  formData.append("resume_id", String(payload.resume_id));
  formData.append("company_name", payload.company_name);
  formData.append("job_name", payload.job_name);
  formData.append("job_description", payload.job_description);

  const response = await api.post<AnalysisResponse>(
    "/analyze",
    formData
  );

  return response.data;
};

export const getAnalysis = async (
  analysisId: number
): Promise<AnalysisDetail> => {
  const response = await api.get<AnalysisDetail>(
    `/analyses/${analysisId}`
  );

  return response.data;
};