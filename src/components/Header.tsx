import { useState, type ComponentProps } from 'react'
import { ShieldCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import PayService from '@/page/PayService'

type Order = Parameters<ComponentProps<typeof PayService>['verifyPayment']>[0]

// Change this to your real server endpoint. It must return { paid: true | false }.
const VERIFY_URL = '/api/payments/verify'

async function verifyPayment(order: Order) {
  const res = await fetch(VERIFY_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(order),
  })
  if (!res.ok) throw new Error(`Verification failed: ${res.status}`)
  const data = await res.json()
  return data.paid === true
}

export default function Header() {
  const [payOpen, setPayOpen] = useState(false)

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/90 pt-[env(safe-area-inset-top)] backdrop-blur-md">
        <div className="flex h-14 items-center justify-between gap-3 px-4">
          {/* BRAND */}
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h1 className="truncate text-[15px] font-semibold leading-tight tracking-tight">
                Deep KYC
              </h1>
              <p className="truncate text-[11px] leading-tight text-muted-foreground">
                Verification Suite
              </p>
            </div>
          </div>

          <Button
            type="button"
            size="sm"
            onClick={() => setPayOpen(true)}
            className="h-9 shrink-0 rounded-lg px-4 text-xs font-semibold"
          >Activate
          </Button>
        </div>
      </header>

      {/* PAYMENT DIALOG */}
      <Dialog open={payOpen} onOpenChange={setPayOpen}>
        <DialogContent
          // A tap outside must not close the dialog and lose the payment step
          className="max-h-[90dvh] w-[calc(100%-24px)] max-w-[400px] overflow-y-auto rounded-2xl p-5"
        >
          <DialogHeader className="space-y-1 text-left">
            <DialogTitle className="text-base font-semibold">
              Upgrade your plan
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Pay with USDT to unlock all Deep KYC features.
            </DialogDescription>
          </DialogHeader>

          <PayService verifyPayment={verifyPayment} onPaid={() => setPayOpen(false)} />

          <p className="text-center text-[10px] leading-relaxed text-muted-foreground">
            Crypto payments cannot be reversed. Check the network and address before sending.
          </p>
        </DialogContent>
      </Dialog>
    </>
  )
}