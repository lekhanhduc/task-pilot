import axiosClient from "@/api/axiosClient";
import { API_ENDPOINTS } from "@/api/apiEndPoint";
import { Job, JobStep, CreateJobRequest, CreateJobResponse } from "@/types";

export const jobService = {
  /**
   * Lấy danh sách toàn bộ các Jobs (trả về DTO JobDetailResponse)
   */
  async getAllJobs(): Promise<Job[]> {
    const data = await axiosClient.get<unknown, Job[]>(API_ENDPOINTS.JOBS);
    return data || [];
  },

  /**
   * Lấy chi tiết thông tin 1 Job theo ID (trả về DTO JobDetailResponse)
   */
  async getJobById(id: number | string): Promise<Job> {
    return await axiosClient.get<unknown, Job>(API_ENDPOINTS.JOB_BY_ID(id));
  },

  /**
   * Lấy danh sách toàn bộ các bước JobStep của 1 Job qua JobStepController (trả về DTO JobStepResponse)
   */
  async getJobSteps(jobId: number | string): Promise<JobStep[]> {
    const data = await axiosClient.get<unknown, JobStep[]>(API_ENDPOINTS.JOB_STEPS(jobId));
    return data || [];
  },

  /**
   * Lấy chi tiết 1 JobStep theo ID qua JobStepController (trả về DTO JobStepResponse)
   */
  async getJobStepById(stepId: number | string): Promise<JobStep> {
    return await axiosClient.get<unknown, JobStep>(API_ENDPOINTS.JOB_STEP_DETAIL(stepId));
  },

  /**
   * Tạo và khởi chạy một Job mới từ Jira Ticket
   */
  async createJob(request: CreateJobRequest): Promise<CreateJobResponse> {
    return await axiosClient.post<unknown, CreateJobResponse>(API_ENDPOINTS.JOBS, request);
  },
};
