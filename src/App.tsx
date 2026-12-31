import { useEffect, useState } from "react"
import { Route, Routes } from "react-router"
import { ShieldCheck, Loader2 } from "lucide-react"

import MainLayout from "./layout/MainLayout"
import DocCreator from "./page/DocCreator"
import DeepFake from "./page/DeepFake"
import SelfieCreator from "./page/SelfieCreator"
import CameraEm from "./page/CameraEm"

function App() {
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 3000)
    return () => clearTimeout(timer)
  }, [])

  if (isLoading) {
    return <LoadingScreen />
  }

  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<DocCreator />} />
        <Route path="/deepfake" element={<DeepFake />} />
        <Route path="/selfiecreator" element={<SelfieCreator />} />
        <Route path="/cameraem" element={<CameraEm />} />
      </Route>
    </Routes>
  )
}

/* ---------- Loading screen ---------- */

function LoadingScreen() {
  return (
    <div
      className="
        relative flex h-[100dvh] w-full flex-col items-center justify-center
        overflow-hidden bg-background px-6
      "
    >
      {/* Ambient glows */}
      <div className="pointer-events-none absolute -left-20 -top-20 h-56 w-56 animate-pulse rounded-full bg-primary/20 blur-3xl" />
      <div className="pointer-events-none absolute -right-20 bottom-0 h-56 w-56 animate-pulse rounded-full bg-blue-500/15 blur-3xl" />

      {/* Center stack */}
      <div className="relative flex flex-col items-center gap-5">
        {/* Logo with rotating ring */}
        <div className="relative flex h-20 w-20 items-center justify-center">
          <span className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-primary border-r-primary/40" />
          <span className="absolute inset-1.5 animate-spin rounded-full border-2 border-transparent border-b-blue-500/60 [animation-duration:1.6s]" />
          <div
            className="
              flex h-14 w-14 items-center justify-center rounded-2xl
              bg-gradient-to-br from-primary to-primary/60
              text-primary-foreground shadow-lg shadow-primary/30
            "
          >
            <ShieldCheck className="h-7 w-7" strokeWidth={2.2} />
          </div>
        </div>

        {/* Title */}
        <div className="flex flex-col items-center gap-1">
          <h1 className="text-lg font-bold tracking-tight">Deep KYC</h1>
          <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
            Verification
          </p>
        </div>

        {/* Progress bar */}
        <div className="h-1 w-44 overflow-hidden rounded-full bg-muted/60">
          <div className="h-full w-1/2 animate-[loading_1.2s_ease-in-out_infinite] rounded-full bg-gradient-to-r from-primary via-emerald-500 to-primary" />
        </div>

        {/* Status */}
        <div className="flex items-center gap-1.5 text-[10px] font-medium text-muted-foreground">
          <Loader2 className="h-3 w-3 animate-spin" />
          Initializing secure session…
        </div>
      </div>

      {/* Inline keyframe for progress bar */}
      <style>{`
        @keyframes loading {
          0%   { transform: translateX(-100%); }
          50%  { transform: translateX(100%); }
          100% { transform: translateX(200%); }
        }
      `}</style>
    </div>
  )
}

export default App