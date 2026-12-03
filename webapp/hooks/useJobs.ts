import { useState, useEffect, useCallback } from "react";
import { Job } from "@/types";
import { jobService } from "@/services/jobService";

export function useJobs() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchJobs = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await jobService.getAllJobs();
      setJobs(data);
      return data;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Lỗi tải danh sách tác vụ";
      setError(msg);
      return [];
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  return {
    jobs,
    isLoading,
    error,
    refetchJobs: fetchJobs,
    setJobs,
  };
}
