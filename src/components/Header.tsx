import { useState } from 'react'
import { Crown, Sparkles } from 'lucide-react'
import { Button } from './ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import PayService from './PayService'

export default function Header() {
  const [payOpen, setPayOpen] = useState(false)

  return (
    <>
      <header
        className="
          sticky
          top-0
          z-40
          flex
          items-center
          justify-between
          gap-3
          border-b
          border-border/60
          bg-background/95
          px-3
          pb-2.5
          pt-[calc(env(safe-area-inset-top)+10px)]
          backdrop-blur-xl
        "
      >
        {/* BRAND */}
        <div className="flex min-w-0 items-center gap-2">
          <div
            className="
              flex h-8 w-8 shrink-0 items-center justify-center
              rounded-xl bg-gradient-to-br from-primary to-primary/60
              text-primary-foreground shadow-sm
            "
          >
            <Crown className="h-[18px] w-[18px]" strokeWidth={2.4} />
          </div>

          <div className="min-w-0">
            <h1 className="truncate text-lg font-bold leading-none tracking-tight">
              Deep KYC
            </h1>
            <p className="mt-1 truncate text-[10px] font-medium leading-none text-muted-foreground">
              Verification Suite
            </p>
          </div>
        </div>

        {/* ACTIVATE / SUBSCRIPTION BUTTON */}
        <Button
          size="sm"
          onClick={() => setPayOpen(true)}
          className="
            group relative shrink-0 overflow-hidden
            rounded-full
            bg-gradient-to-r from-primary via-primary to-primary/80
            px-4 py-2
            text-xs font-semibold
            text-primary-foreground
            shadow-[0_0_0_1px_hsl(var(--primary)/0.4),0_4px_14px_-4px_hsl(var(--primary)/0.7)]
            transition-all duration-300
            hover:shadow-[0_0_0_1px_hsl(var(--primary)/0.6),0_6px_20px_-4px_hsl(var(--primary)/0.9)]
            hover:brightness-110
            active:scale-95
          "
        >
          {/* animated shimmer */}
          <span
            className="
              pointer-events-none absolute inset-0 -translate-x-full
              bg-gradient-to-r from-transparent via-white/30 to-transparent
              transition-transform duration-700
              group-hover:translate-x-full
            "
          />

          <span className="relative flex items-center gap-1.5">
            <Sparkles
              className="h-3.5 w-3.5 transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110"
              strokeWidth={2.6}
            />
            Activate
          </span>
        </Button>
      </header>

      {/* ---------- PAYMENT DIALOG ---------- */}
      <Dialog open={payOpen} onOpenChange={setPayOpen}>
        <DialogContent className="max-w-[360px] rounded-2xl border-border/60 p-4">
          <DialogHeader>
            <DialogTitle className="text-sm font-semibold">
              Activate Subscription
            </DialogTitle>
            <DialogDescription className="text-[11px] text-muted-foreground">
              Pay with crypto to unlock all Deep KYC features.
            </DialogDescription>
          </DialogHeader>
          <PayService
            onPaid={() => {
              setPayOpen(false)
              // optionally: set global subscription state / toast
            }}
          />
        </DialogContent>
      </Dialog>
    </>
  )
}