"use client"

import { QueryClientProvider } from "@tanstack/react-query"
import { getQueryClient } from "./get-query-client"
import { Toaster } from "sonner"
import { CookiesProvider } from "react-cookie" // 1. Ye import karein

export default function QueryProvider({ children }: { children: React.ReactNode }) {
    const queryClient = getQueryClient()
    
    return (
        <CookiesProvider> {/* 2. CookiesProvider ko sabse bahar rakhein */}
            <QueryClientProvider client={queryClient}>
                {children}
                <Toaster richColors closeButton position="top-right" />
            </QueryClientProvider>
        </CookiesProvider>
    )
}