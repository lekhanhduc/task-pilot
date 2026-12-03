import { useState, useEffect, useCallback } from "react";
import { Job, JobStep } from "@/types";
import { jobService } from "@/services/jobService";

export function useJobDetail(initialJobId?: number | null) {
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [jobSteps, setJobSteps] = useState<JobStep[]>([]);
  const [activeStepId, setActiveStepId] = useState<number | null>(null);
  const [isPolling, setIsPolling] = useState(false);
  const [isLoadingSteps, setIsLoadingSteps] = useState(false);

  // Fetch Steps of Job
  const fetchSteps = useCallback(async (jobId: number) => {
    setIsLoadingSteps(true);
    try {
      const steps = await jobService.getJobSteps(jobId);
      setJobSteps(steps);
      setActiveStepId((prev) => {
        if (prev !== null && steps.some((s) => s.id === prev)) {
          return prev;
        }
        return steps.length > 0 ? steps[steps.length - 1].id : null;
      });
      return steps;
    } catch (err) {
      console.error(`Failed to fetch steps for job ${jobId}:`, err);
      return [];
    } finally {
      setIsLoadingSteps(false);
    }
  }, []);

  // Fetch Latest Job Info
  const refreshJob = useCallback(async (jobId: number) => {
    try {
      const job = await jobService.getJobById(jobId);
      setSelectedJob(job);
      return job;
    } catch (err) {
      console.error(`Failed to refresh job ${jobId}:`, err);
      return null;
    }
  }, []);

  // Auto Polling when Job is RUNNING or PENDING
  useEffect(() => {
    if (!selectedJob) return;

    fetchSteps(selectedJob.id);

    const isRunning = selectedJob.status === "RUNNING" || selectedJob.status === "PENDING";
    if (!isRunning) {
      setIsPolling(false);
      return;
    }

    setIsPolling(true);
    const interval = setInterval(async () => {
      const updatedJob = await refreshJob(selectedJob.id);
      if (updatedJob) {
        await fetchSteps(updatedJob.id);
      }
    }, 3000);

    return () => {
      clearInterval(interval);
      setIsPolling(false);
    };
  }, [selectedJob?.id, selectedJob?.status, fetchSteps, refreshJob]);

  // Handle select new Job
  const selectJob = useCallback(
    (job: Job) => {
      setSelectedJob(job);
      setActiveStepId(null);
      fetchSteps(job.id);
    },
    [fetchSteps]
  );

  return {
    selectedJob,
    jobSteps,
    activeStepId,
    setActiveStepId,
    isPolling,
    isLoadingSteps,
    selectJob,
    setSelectedJob,
    refetchSteps: () => selectedJob && fetchSteps(selectedJob.id),
    refreshJob: () => selectedJob && refreshJob(selectedJob.id),
  };
}
