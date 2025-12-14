import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, AnalysisResult, Alert, MemoryFile } from "@/lib/api";

export function useFiles() {
  return useQuery<MemoryFile[]>({
    queryKey: ["files"],
    queryFn: async () => {
      const res = await api.get<MemoryFile[]>("/files");
      return res.data;
    }
  });
}

export function useUpload() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (params: { file: File; caseId: string }) => {
      const form = new FormData();
      form.append("case_id", params.caseId);
      form.append("file", params.file);
      const res = await api.post("/upload", form, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      return res.data as MemoryFile;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["files"] });
    }
  });
}

export function useAnalyze(fileId?: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      if (!fileId) throw new Error("fileId is required");
      const res = await api.post<AnalysisResult>(`/analyze/${fileId}`);
      return res.data;
    },
    onSuccess: () => {
      if (fileId) {
        queryClient.invalidateQueries({ queryKey: ["analysis", fileId] });
        queryClient.invalidateQueries({ queryKey: ["alerts", fileId] });
      }
    }
  });
}

export function useAnalysis(fileId?: number) {
  return useQuery<AnalysisResult | null>({
    queryKey: ["analysis", fileId],
    enabled: !!fileId,
    queryFn: async () => {
      if (!fileId) return null;
      const res = await api.get<AnalysisResult>(`/results/${fileId}`);
      return res.data;
    }
  });
}

export function useAlerts(fileId?: number) {
  return useQuery<Alert[]>({
    queryKey: ["alerts", fileId],
    enabled: !!fileId,
    queryFn: async () => {
      if (!fileId) return [];
      const res = await api.get<Alert[]>(`/alerts/by_file/${fileId}`);
      return res.data;
    }
  });
}


