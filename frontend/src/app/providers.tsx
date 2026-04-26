"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { Toaster } from "sonner";
import { AuthBootstrap } from "@/components/auth/AuthBootstrap";
import { SessionWatcher } from "@/components/auth/SessionWatcher";

export default function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000,
            retry: 1,
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      <AuthBootstrap />
      <SessionWatcher />
      {children}
      <Toaster
        position="bottom-right"
        theme="dark"
        toastOptions={{
          style: {
            background: "var(--bg-2)",
            border: "1px solid var(--line-strong)",
            color: "var(--fg-0)",
            borderRadius: "var(--r-3)",
            fontFamily: "var(--font-sans)",
            fontSize: "var(--t-sm)",
          },
        }}
      />
    </QueryClientProvider>
  );
}
