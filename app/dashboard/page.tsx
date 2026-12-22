"use client"

import MotionProvider from "@/components/providers/MotionProvider"
import dynamic from "next/dynamic"

// Client-only: o painel usa localStorage e datas locais, evitando divergência de hidratação.
const CapoeiraDashboard = dynamic(() => import("@/components/dashboard/capoeira-dashboard"), {
  ssr: false,
  loading: () => (
    <div className="grid min-h-svh place-items-center bg-[#070a08] text-sm text-[#98a49d]">
      Carregando painel…
    </div>
  ),
})

export default function DashboardPage() {
  return (
    <MotionProvider>
      <CapoeiraDashboard />
    </MotionProvider>
  )
}
