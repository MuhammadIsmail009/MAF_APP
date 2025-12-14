"use client";

import "@/styles/globals.css";
import { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const queryClient = new QueryClient();

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <QueryClientProvider client={queryClient}>
          <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-foreground">
            <header className="border-b border-border/60 bg-black/40 backdrop-blur">
              <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
                <div>
                  <h1 className="text-lg font-semibold tracking-tight">
                    AI-Based Memory Forensics Analyzer
                  </h1>
                  <p className="text-xs text-slate-400">
                    Automated Volatility, ML anomaly detection & chain-of-custody.
                  </p>
                </div>
                <span className="rounded-full bg-accent/10 px-3 py-1 text-xs text-accent">
                  Live Anomaly Monitoring
                </span>
              </div>
            </header>
            <main className="mx-auto max-w-6xl px-6 py-6">{children}</main>
          </div>
        </QueryClientProvider>
      </body>
    </html>
  );
}


