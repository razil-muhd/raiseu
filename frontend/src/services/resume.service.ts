import api from "@/lib/axios";

export interface Resume {
  id: number;
  version: number;
  original_filename: string;
  created_at: string;
}

export interface ResumeListResponse {
  resumes: Resume[];
}

export interface ResumeUploadResponse {
  message: string;
  resume: Resume;
}

export interface ResumeAnalysisSummary {
  id: number;
  company_name: string;
  job_name: string;
  created_at: string;
}

export interface ResumeAnalysesResponse {
  resume: {
    id: number;
    version: number;
  };
  analyses: ResumeAnalysisSummary[];
}

export const getResumes = async (): Promise<Resume[]> => {
  const response = await api.get<ResumeListResponse>("/resumes");

  return response.data.resumes;
};

export const uploadResume = async (
  file: File
): Promise<ResumeUploadResponse> => {
  const formData = new FormData();

  formData.append("file", file);

  const response = await api.post<ResumeUploadResponse>(
    "/resumes/upload",
    formData
  );

  return response.data;
};

export const getResumeAnalyses = async (
  resumeId: number
): Promise<ResumeAnalysesResponse> => {
  const response = await api.get<ResumeAnalysesResponse>(
    `/resumes/${resumeId}/analyses`
  );

  return response.data;
};