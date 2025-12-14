"use client";

import React, { useMemo } from "react";
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
} from "reactflow";

import "reactflow/dist/style.css";
import { ProcessPrediction } from "@/lib/api";

interface Props {
  processes: ProcessPrediction[];
}

export const ProcessTree: React.FC<Props> = ({ processes }) => {
  const { nodes: initialNodes, edges: initialEdges } = useMemo(() => {
    const nodes: any[] = [];
    const edges: any[] = [];

    const byPid = new Map<number, ProcessPrediction>();
    processes.forEach((p) => byPid.set(p.pid, p));

    processes.forEach((p, idx) => {
      const isAlert = p.anomaly_score > 0.7 || p.label === "malicious";

      nodes.push({
        id: String(p.pid),
        data: { label: `${p.name} (${p.pid})`, isAlert },
        position: {
          x: (idx % 5) * 160,
          y: Math.floor(idx / 5) * 100,
        },
        style: {
          borderRadius: 12,
          padding: 8,
          fontSize: 10,
          border: `1px solid ${isAlert ? "#ef4444" : "#4b5563"}`,
          background: isAlert ? "#1f2937" : "#020617",
          boxShadow: isAlert
            ? "0 0 25px rgba(239,68,68,0.8)"
            : "0 0 16px rgba(148,163,184,0.15)",
          color: isAlert ? "#fecaca" : "#e5e7eb",
        },
        draggable: false,
      });

      if (p.ppid && byPid.has(p.ppid)) {
        edges.push({
          id: `${p.ppid}-${p.pid}`,
          source: String(p.ppid),
          target: String(p.pid),
          animated: isAlert,
          style: { stroke: isAlert ? "#ef4444" : "#4b5563" },
        });
      }
    });

    return { nodes, edges };
  }, [processes]);

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  if (!processes.length) {
    return (
      <div className="flex h-full items-center justify-center text-xs text-slate-500">
        Process graph will appear here after analysis.
      </div>
    );
  }

  return (
    <ReactFlow
      nodes={nodes}
      edges={edges}
      fitView
      fitViewOptions={{ padding: 0.2 }}
      nodesDraggable={false}
      nodesConnectable={false}
      elementsSelectable={false}
      onNodesChange={onNodesChange}
      onEdgesChange={onEdgesChange}
    >
      <Background gap={16} color="#111827" />
      <MiniMap
        nodeColor={(node) =>
          (node.data?.isAlert as boolean) ? "#ef4444" : "#6366f1"
        }
        maskColor="rgba(15,23,42,0.9)"
      />
      <Controls />
    </ReactFlow>
  );
};
