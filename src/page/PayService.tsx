/*eslint-disable*/
//@ts-nocheck
import React, { useState } from 'react'
import { Copy, Check, Wallet, Loader2, ShieldCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'

const WALLET_ADDRESS = 'TXk9v2Qm7pL3nR8sW4yB6cD1eF5gH0jK2mN'
const AMOUNT_USDT = '15.00'

type Props = {
    onPaid: () => void
}

export default function PayService({ onPaid }: Props) {
    const [copied, setCopied] = useState(false)
    const [checking, setChecking] = useState(false)

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(WALLET_ADDRESS)
            setCopied(true)
            setTimeout(() => setCopied(false), 1800)
        } catch {
            // clipboard unavailable in some webviews
        }
    }

    const handleConfirm = async () => {
        if (checking) return
        setChecking(true)
        try {
            // Simulate verifying the transaction — replace with real check
            await new Promise((r) => setTimeout(r, 1500))
            onPaid()
        } finally {
            setChecking(false)
        }
    }

    return (
        <div className="flex flex-col gap-3">
            {/* AMOUNT */}
            <div className="flex items-center justify-between rounded-xl border border-border/60 bg-muted/40 px-3 py-2.5">
                <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                        Amount
                    </p>
                    <p className="text-lg font-bold leading-tight">
                        {AMOUNT_USDT}{' '}
                        <span className="text-xs font-semibold text-muted-foreground">
                            USDT
                        </span>
                    </p>
                </div>
                <Badge className="h-5 bg-emerald-600/15 px-2 text-[9px] font-semibold text-emerald-600 hover:bg-emerald-600/15">
                    <ShieldCheck className="mr-1 h-3 w-3" />
                    Secure
                </Badge>
            </div>

            {/* NETWORK */}
            <div className="flex items-center justify-between text-[11px]">
                <span className="font-medium text-muted-foreground">Network</span>
                <span className="font-semibold">TRC-20 (Tron)</span>
            </div>

            <Separator />

            {/* WALLET */}
            <div className="flex flex-col gap-1.5">
                <p className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                    <Wallet className="h-3 w-3" />
                    Wallet address
                </p>
                <div className="flex items-center gap-2 rounded-xl border border-border/60 bg-muted/40 px-2.5 py-2">
                    <code className="min-w-0 flex-1 truncate text-[10px] font-medium">
                        {WALLET_ADDRESS}
                    </code>
                    <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={handleCopy}
                        className="h-7 shrink-0 rounded-lg px-2 text-[10px] font-semibold"
                    >
                        {copied ? (
                            <span className="flex items-center gap-1 text-emerald-600">
                                <Check className="h-3 w-3" />
                                Copied
                            </span>
                        ) : (
                            <span className="flex items-center gap-1">
                                <Copy className="h-3 w-3" />
                                Copy
                            </span>
                        )}
                    </Button>
                </div>
                <p className="text-[9px] leading-relaxed text-muted-foreground">
                    Send exactly {AMOUNT_USDT} USDT on TRC-20 to the address above, then
                    tap confirm. Your document will generate automatically after
                    verification.
                </p>
            </div>

            {/* CONFIRM */}
            <Button
                onClick={handleConfirm}
                disabled={checking}
                className="
          h-9 w-full rounded-xl bg-emerald-600 text-xs font-semibold
          text-white hover:bg-emerald-600/90 active:scale-95
          disabled:opacity-60 transition-all
        "
            >
                {checking ? (
                    <span className="flex items-center gap-1.5">
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        Verifying payment…
                    </span>
                ) : (
                    <span className="flex items-center gap-1.5">
                        <Check className="h-3.5 w-3.5" />
                        I've Paid — Confirm
                    </span>
                )}
            </Button>
        </div>
    )
}