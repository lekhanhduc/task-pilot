export type JobStatus = "PENDING" | "RUNNING" | "SUCCESS" | "FAILED" | "CANCELLED";

export interface Job {
  id: number;
  ticketKey: string;
  ticketTitle?: string;
  ticketType?: string;
  ticketDescription?: string;
  userPrompt?: string;
  status: JobStatus;
  branchName?: string;
  pullRequestUrl?: string;
  errorMessage?: string;
  totalTokens: number;
  totalInput: number;
  totalOutput: number;
  startedAt?: string;
  finishedAt?: string;
  createdAt?: string;
}

export interface CreateJobRequest {
  ticket: string;
  prompt?: string;
}

export interface CreateJobResponse {
  id: number;
  ticketKey: string;
  ticketTitle?: string;
  status: JobStatus;
}
