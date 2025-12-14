"use client";

import { useState } from "react";
import { AlertTriangle, FilePlus, PlayCircle } from "lucide-react";
import { useAlerts, useAnalysis, useAnalyze, useFiles, useUpload } from "@/hooks/useApi";
import { ProcessTree } from "@/visualizations/ProcessTree";
import { NetworkGraph } from "@/visualizations/NetworkGraph";
import { MemoryFile } from "@/lib/api";

export default function DashboardPage() {
  const [selectedFile, setSelectedFile] = useState<MemoryFile | null>(null);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [caseId, setCaseId] = useState("");

  const { data: files } = useFiles();
  const { mutateAsync: upload, isPending: isUploading } = useUpload();
  const { data: analysis } = useAnalysis(selectedFile?.id);
  const { data: alerts } = useAlerts(selectedFile?.id);
  const { mutateAsync: runAnalysis, isPending: isAnalyzing } = useAnalyze(selectedFile?.id);

  const hasCriticalAlert =
    !!alerts && alerts.some((a) => a.anomaly_score > 0.7 || a.label === "malicious");
  const topAlert = alerts?.[0];

  async function handleUpload() {
    if (!uploadFile || !caseId) return;
    const mf = await upload({ file: uploadFile, caseId });
    setSelectedFile(mf);
    setUploadFile(null);
  }

  async function handleAnalyze() {
    if (!selectedFile) return;
    await runAnalysis();
  }

  return (
    <div className="space-y-6">
      {hasCriticalAlert && topAlert && (
        <div className="card border-danger bg-danger-soft/30 shadow-glow-danger">
          <div className="flex items-center gap-3">
            <AlertTriangle className="h-6 w-6 text-danger" />
            <div>
              <p className="text-sm font-semibold">
                ⚠ MALICIOUS PROCESS DETECTED: {topAlert.process_name} (PID{" "}
                {topAlert.pid})
              </p>
              <p className="text-xs text-slate-200">
                Anomaly score {topAlert.anomaly_score.toFixed(2)} · Confidence{" "}
                {(topAlert.ml_confidence ?? 0).toFixed(2)}
              </p>
            </div>
          </div>
        </div>
      )}

      <section className="grid gap-6 md:grid-cols-[1.4fr,1fr]">
        <div className="card p-4">
          <h2 className="mb-3 text-sm font-semibold text-slate-200">
            Evidence Upload & Selection
          </h2>
          <div className="grid gap-4 md:grid-cols-[1.2fr,1fr]">
            <div className="space-y-3">
              <label className="text-xs font-medium text-slate-300">
                Case ID
              </label>
              <input
                className="w-full rounded-md border border-border bg-black/40 px-3 py-2 text-sm outline-none focus:border-accent"
                placeholder="CASE-2025-001"
                value={caseId}
                onChange={(e) => setCaseId(e.target.value)}
              />
              <label className="mt-2 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-md border border-dashed border-slate-600 bg-black/40 px-4 py-6 text-xs text-slate-300 hover:border-accent/70">
                <FilePlus className="h-6 w-6 text-accent" />
                <span>Drop .raw / .vmem here or click to browse</span>
                <input
                  type="file"
                  className="hidden"
                  accept=".raw,.vmem"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) setUploadFile(f);
                  }}
                />
                {uploadFile && (
                  <span className="text-[11px] text-sky-300">
                    Selected: {uploadFile.name}
                  </span>
                )}
              </label>
              <button
                className="btn mt-2 w-full"
                onClick={handleUpload}
                disabled={!uploadFile || !caseId || isUploading}
              >
                {isUploading ? "Uploading..." : "Upload Evidence"}
              </button>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-medium text-slate-300">Recent Files</p>
              <div className="max-h-56 space-y-1 overflow-y-auto rounded-md border border-border/80 bg-black/40 p-2 text-xs">
                {files?.map((f) => {
                  const selected = selectedFile?.id === f.id;
                  return (
                    <button
                      key={f.id}
                      className={`flex w-full items-center justify-between rounded px-2 py-1 text-left transition-colors ${
                        selected
                          ? "bg-accent/20 text-accent"
                          : "hover:bg-slate-800/80"
                      }`}
                      onClick={() => setSelectedFile(f)}
                    >
                      <span className="truncate">
                        {f.filename}{" "}
                        <span className="text-[10px] text-slate-400">
                          ({(f.size_bytes / (1024 * 1024)).toFixed(1)} MB)
                        </span>
                      </span>
                    </button>
                  );
                })}
                {!files?.length && (
                  <p className="text-[11px] text-slate-500">
                    No files uploaded yet.
                  </p>
                )}
              </div>
              <button
                className="btn-outline mt-2 flex w-full items-center justify-center gap-2"
                disabled={!selectedFile || isAnalyzing}
                onClick={handleAnalyze}
              >
                <PlayCircle className="h-4 w-4" />
                {isAnalyzing ? "Running Analysis..." : "Run Analysis"}
              </button>
            </div>
          </div>
        </div>

        <div className="card flex flex-col justify-between p-4">
          <div>
            <h2 className="mb-2 text-sm font-semibold text-slate-200">
              AI Anomaly Summary
            </h2>
            {analysis ? (
              <div className="space-y-2 text-xs">
                <p>
                  <span className="text-slate-400">Status:</span>{" "}
                  <span className="font-medium">{analysis.status}</span>
                </p>
                <p>
                  <span className="text-slate-400">Max anomaly score:</span>{" "}
                  <span
                    className={
                      analysis.max_anomaly_score > 0.7
                        ? "font-semibold text-danger"
                        : "font-semibold text-emerald-400"
                    }
                  >
                    {analysis.max_anomaly_score.toFixed(2)}
                  </span>
                </p>
                <p>
                  <span className="text-slate-400">Processes analyzed:</span>{" "}
                  <span className="font-medium">
                    {analysis.processes?.length ?? 0}
                  </span>
                </p>
              </div>
            ) : (
              <p className="text-xs text-slate-500">
                Run analysis on a selected file to see AI results.
              </p>
            )}
          </div>

          {alerts && alerts.length > 0 && (
            <div className="mt-4 space-y-1 rounded-md border border-danger/40 bg-danger-soft/20 p-2 text-[11px]">
              <p className="mb-1 font-semibold text-danger">Active Alerts</p>
              {alerts.slice(0, 3).map((a) => (
                <p key={a.id} className="flex items-center justify-between gap-2">
                  <span className="truncate">
                    {a.process_name} (PID {a.pid})
                  </span>
                  <span className="badge-danger">
                    {a.anomaly_score.toFixed(2)}
                  </span>
                </p>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.4fr,1fr]">
        <div className="card p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-200">
              Process Tree
            </h2>
            <p className="text-[11px] text-slate-400">
              Red glow = high anomaly / malicious
            </p>
          </div>
          <div className="h-[360px]">
            <ProcessTree processes={analysis?.processes ?? []} />
          </div>
        </div>

        <div className="card p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-200">
              Network Activity
            </h2>
            <p className="text-[11px] text-slate-400">
              Visualizes connections from Volatility netscan.
            </p>
          </div>
          <div className="h-[360px]">
            <NetworkGraph volatilityOutput={analysis?.volatility_output} />
          </div>
        </div>
      </section>

      <section className="card p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-200">
            Suspicious Processes
          </h2>
          <p className="text-[11px] text-slate-400">
            Sorted by anomaly score descending.
          </p>
        </div>
        <div className="max-h-80 overflow-y-auto rounded-md border border-border/80 bg-black/40">
          <table className="min-w-full text-left text-xs">
            <thead className="border-b border-border bg-slate-900/80 text-[11px] uppercase tracking-wide text-slate-400">
              <tr>
                <th className="px-3 py-2">PID</th>
                <th className="px-3 py-2">Name</th>
                <th className="px-3 py-2">Anomaly</th>
                <th className="px-3 py-2">Confidence</th>
                <th className="px-3 py-2">Label</th>
              </tr>
            </thead>
            <tbody>
              {analysis?.processes &&
                [...analysis.processes]
                  .sort((a, b) => b.anomaly_score - a.anomaly_score)
                  .map((p) => {
                    const isAlert =
                      p.anomaly_score > 0.7 || p.label === "malicious";
                    return (
                      <tr
                        key={`${p.pid}-${p.name}`}
                        className={`border-b border-slate-800/60 text-[11px] ${
                          isAlert
                            ? "bg-danger-soft/20 text-danger shadow-glow-danger"
                            : "hover:bg-slate-900/60"
                        }`}
                      >
                        <td className="px-3 py-1.5">{p.pid}</td>
                        <td className="px-3 py-1.5">{p.name}</td>
                        <td className="px-3 py-1.5">
                          {p.anomaly_score.toFixed(2)}
                        </td>
                        <td className="px-3 py-1.5">
                          {p.confidence.toFixed(2)}
                        </td>
                        <td className="px-3 py-1.5 capitalize">{p.label}</td>
                      </tr>
                    );
                  })}
              {!analysis?.processes?.length && (
                <tr>
                  <td
                    colSpan={5}
                    className="px-3 py-3 text-center text-[11px] text-slate-500"
                  >
                    No process data yet. Run analysis to populate this table.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}


