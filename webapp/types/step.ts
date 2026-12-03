export type StepStatus = "PENDING" | "RUNNING" | "SUCCESS" | "FAILED";

export type JobStepType =
  | "FETCH_JIRA"
  | "SETUP_SANDBOX"
  | "CALL_AGENT"
  | "RUN_TEST"
  | "COMMIT_PUSH"
  | "CREATE_PR"
  | "UPDATE_JIRA"
  | "SEND_NOTIFICATION"
  | string;

export interface JobStep {
  id: number;
  jobStepType: JobStepType;
  summary: string;
  detail: string | null;
  status: StepStatus;
  startedAt: string;
  finishedAt: string | null;
}

export interface StepMeta {
  label: string;
  desc: string;
  icon: string; // Lucide icon name
}

export const STEP_METAS: Record<string, StepMeta> = {
  FETCH_JIRA: { 
    label: "Lấy Jira Issue", 
    desc: "Fetch ticket details từ Jira API", 
    icon: "FileText" 
  },
  SETUP_SANDBOX: { 
    label: "Setup Sandbox", 
    desc: "Clone repo & tạo branch", 
    icon: "FolderGit2" 
  },
  CALL_AGENT: { 
    label: "AI Agent Loop", 
    desc: "ReAct reasoning & tool calling", 
    icon: "Bot" 
  },
  RUN_TEST: { 
    label: "Run Tests", 
    desc: "Execute unit tests & verify", 
    icon: "FlaskConical" 
  },
  COMMIT_PUSH: { 
    label: "Git Commit", 
    desc: "Commit & push changes", 
    icon: "GitCommit" 
  },
  CREATE_PR: { 
    label: "Create PR", 
    desc: "Open Pull Request", 
    icon: "GitPullRequest" 
  },
  UPDATE_JIRA: { 
    label: "Update Jira", 
    desc: "Add comment to ticket", 
    icon: "MessageSquare" 
  },
  SEND_NOTIFICATION: {
    label: "Gửi thông báo",
    desc: "Send Email / Discord notification",
    icon: "Bell"
  },
};
