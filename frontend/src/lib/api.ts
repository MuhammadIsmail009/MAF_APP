import axios from "axios";

const baseURL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000/api";

export const api = axios.create({
  baseURL
});

export interface MemoryFile {
  id: number;
  case_id: string;
  filename: string;
  size_bytes: number;
  sha256: string;
  stored_path: string;
  created_at: string;
}

export interface ProcessPrediction {
  pid: number;
  ppid: number;
  name: string;
  anomaly_score: number;
  confidence: number;
  label: "benign" | "malicious";
  features: Record<string, any>;
}

export interface AnalysisResult {
  id: number;
  file_id: number;
  status: string;
  summary?: string;
  volatility_output?: any;
  ml_output?: any;
  dl_output?: any;
  max_anomaly_score: number;
  created_at: string;
  processes?: ProcessPrediction[];
}

export interface Alert {
  id: number;
  file_id: number;
  process_name: string;
  pid: number;
  anomaly_score: number;
  ml_confidence?: number;
  label: "benign" | "malicious";
  message: string;
  created_at: string;
}


