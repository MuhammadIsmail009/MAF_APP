"use client";

import React, { useMemo } from "react";

interface Props {
  volatilityOutput: any;
}

interface NetConn {
  remote_ip?: string;
  remote_port?: number;
  protocol?: string;
}

export const NetworkGraph: React.FC<Props> = ({ volatilityOutput }) => {
  const connections: NetConn[] = useMemo(() => {
    if (!volatilityOutput) return [];
    const netscan = volatilityOutput.netscan || [];
    return netscan as NetConn[];
  }, [volatilityOutput]);

  if (!connections.length) {
    return (
      <div className="flex h-full items-center justify-center text-xs text-slate-500">
        No network connections observed in netscan output.
      </div>
    );
  }

  return (
    <div className="relative flex h-full flex-wrap content-start gap-2 overflow-y-auto text-[11px]">
      {connections.map((c, idx) => (
        <div
          key={idx}
          className="rounded-lg border border-slate-700 bg-slate-900/70 px-3 py-2 shadow-sm"
        >
          <p className="font-mono text-xs text-sky-300">
            {c.protocol || "TCP"} {c.remote_ip}:{c.remote_port}
          </p>
        </div>
      ))}
    </div>
  );
};


