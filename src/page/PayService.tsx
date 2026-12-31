import React, { useState } from 'react'
import { Copy, Check, Loader2, ArrowLeft, AlertTriangle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'

const DISCOUNT_PERCENT = 20

const PLANS = [
    { id: 'monthly', label: 'Monthly', price: 50 },
    { id: 'yearly', label: 'Yearly', price: 500 },
    { id: 'lifetime', label: 'Lifetime', price: 1000 },
] as const

const CHAINS = [
    { chain: 'TRC20', address: 'TKVTCaPgE3AeSspx5GfFittiTpDgqg47hc', img: 'https://raw.githubusercontent.com/trustwallet/assets/master/blockchains/tron/info/logo.png' },
    { chain: 'ERC20', address: '0xa9c1f23d916c0ba094aabf1288416a0c4d4e228b', img: 'https://raw.githubusercontent.com/trustwallet/assets/master/blockchains/ethereum/info/logo.png' },
    { chain: 'BEP20', address: '0xa9c1f23d916c0ba094aabf1288416a0c4d4e228b', img: 'https://raw.githubusercontent.com/trustwallet/assets/master/blockchains/smartchain/info/logo.png' },
    { chain: 'SOL', address: 'GzuQNShYq4fymejV3kGuaXWASY7AvS4k5N6V6RQAW3bt', img: 'https://raw.githubusercontent.com/trustwallet/assets/master/blockchains/solana/info/logo.png' },
    { chain: 'APTOS', address: '0x499dbd3a08eafe397ad06d1c77fa9f81c1c6cc1ee6c9659c758db63edde51c01', img: 'https://raw.githubusercontent.com/trustwallet/assets/master/blockchains/aptos/info/logo.png' },
    { chain: 'POLYGON POS', address: '0xa9c1f23d916c0ba094aabf1288416a0c4d4e228b', img: 'https://raw.githubusercontent.com/trustwallet/assets/master/blockchains/polygon/info/logo.png' },
    { chain: 'USDT0', address: '0xa9c1f23d916c0ba094aabf1288416a0c4d4e228b', img: 'https://raw.githubusercontent.com/trustwallet/assets/master/blockchains/ethereum/assets/0xdAC17F958D2ee523a2206206994597C13D831ec7/logo.png' },
] as const

type PlanId = (typeof PLANS)[number]['id']
type ChainName = (typeof CHAINS)[number]['chain']

const finalPrice = (price: number) => (price * (100 - DISCOUNT_PERCENT)) / 100

type Props = {
    /** Must check the transaction on your SERVER. Resolve true only if it is really paid. */
    verifyPayment: (order: {
        plan: PlanId
        chain: ChainName
        amount: number
        txHash: string
    }) => Promise<boolean>
    onPaid: () => void
}

const optionClass = (active: boolean) =>
    `rounded-xl border px-2 py-2 text-center transition-all active:scale-95 ${active
        ? 'border-emerald-600 bg-emerald-600/10 text-emerald-600'
        : 'border-border/60 bg-muted/40'
    }`

const labelClass = 'text-[10px] font-semibold uppercase tracking-wide text-muted-foreground'

export default function PayService({ verifyPayment, onPaid }: Props) {
    const [planId, setPlanId] = useState<PlanId | null>(null)
    const [chainName, setChainName] = useState<ChainName | null>(null)
    const [confirmed, setConfirmed] = useState(false)
    const [copied, setCopied] = useState(false)
    const [waiting, setWaiting] = useState(false)
    const [txHash, setTxHash] = useState('')
    const [checking, setChecking] = useState(false)
    const [error, setError] = useState('')

    const plan = PLANS.find((p) => p.id === planId)
    const selected = CHAINS.find((c) => c.chain === chainName)
    const amount = plan ? finalPrice(plan.price) : 0

    const handleCopy = async () => {
        if (!selected) return
        setWaiting(true)
        try {
            await navigator.clipboard.writeText(selected.address)
            setCopied(true)
            setError('')
            setTimeout(() => setCopied(false), 1800)
        } catch {
            setError('Could not copy. Press and hold the address to copy it.')
        }
    }

    const handleBack = () => {
        setConfirmed(false)
        setWaiting(false)
        setCopied(false)
        setTxHash('')
        setError('')
    }

    const handleVerify = async () => {
        if (checking || !plan || !selected || !txHash.trim()) return
        setChecking(true)
        setError('')
        try {
            const paid = await verifyPayment({
                plan: plan.id,
                chain: selected.chain,
                amount,
                txHash: txHash.trim(),
            })
            if (paid) onPaid()
            else setError('Payment not found yet. Check the transaction hash and amount, then try again.')
        } catch {
            setError('Could not check the payment. Please try again.')
        } finally {
            setChecking(false)
        }
    }

    return (
        <div className="flex flex-col gap-3">
            {/* DISCOUNT BANNER */}
            <div className="rounded-xl bg-emerald-600 px-3 py-2 text-center text-xs font-bold text-white">
                🎉 {DISCOUNT_PERCENT}% DISCOUNT on all plans
            </div>

            {!confirmed ? (
                <>
                    {/* STEP 1: PLAN */}
                    <p className={labelClass}>1. Select your plan</p>
                    <div className="grid grid-cols-3 gap-2">
                        {PLANS.map((p) => (
                            <button
                                key={p.id}
                                type="button"
                                aria-pressed={planId === p.id}
                                onClick={() => setPlanId(p.id)}
                                className={optionClass(planId === p.id)}
                            >
                                <span className="block text-[11px] font-semibold">{p.label}</span>
                                <span className="block text-[10px] text-muted-foreground line-through">
                                    {p.price} USDT
                                </span>
                                <span className="block text-sm font-bold">{finalPrice(p.price)} USDT</span>
                            </button>
                        ))}
                    </div>

                    {/* STEP 2: CHAIN (only after a plan is selected) */}
                    {plan && (
                        <>
                            <Separator />
                            <p className={labelClass}>2. Select your network</p>
                            <div className="grid grid-cols-2 gap-2">
                                {CHAINS.map((c) => (
                                    <button
                                        key={c.chain}
                                        type="button"
                                        aria-pressed={chainName === c.chain}
                                        onClick={() => setChainName(c.chain)}
                                        className={`${optionClass(chainName === c.chain)} flex items-center justify-center gap-2 text-[11px] font-semibold`}
                                    >
                                        <img src={c.img} alt="" className="h-5 w-5 shrink-0 rounded-full" />
                                        {c.chain}
                                    </button>
                                ))}
                            </div>
                        </>
                    )}

                    <Button
                        type="button"
                        onClick={() => setConfirmed(true)}
                        disabled={!plan || !selected}
                        className="h-9 w-full rounded-xl bg-emerald-600 text-xs font-semibold text-white hover:bg-emerald-600/90 disabled:opacity-60"
                    >
                        {!plan ? 'Select a plan' : !selected ? 'Select a network' : 'Confirm'}
                    </Button>
                </>
            ) : (
                plan &&
                selected && (
                    <>
                        <button
                            type="button"
                            onClick={handleBack}
                            disabled={checking}
                            className="flex items-center gap-1 self-start text-[11px] text-muted-foreground"
                        >
                            <ArrowLeft className="h-3 w-3" />
                            Change plan or network
                        </button>

                        {/* AMOUNT */}
                        <div className="flex items-center justify-between rounded-xl border border-border/60 bg-muted/40 px-3 py-2.5">
                            <div>
                                <p className={labelClass}>{plan.label} plan</p>
                                <p className="text-lg font-bold leading-tight">
                                    {amount}{' '}
                                    <span className="text-xs font-semibold text-muted-foreground">USDT</span>
                                </p>
                            </div>
                            <Badge className="h-5 bg-emerald-600/15 px-2 text-[9px] font-semibold text-emerald-600 hover:bg-emerald-600/15">
                                <img src={selected.img} alt="" className="mr-1 h-3 w-3 rounded-full" />
                                {selected.chain}
                            </Badge>
                        </div>

                        {/* ADDRESS */}
                        <div className="flex flex-col gap-1.5">
                            <p className={`flex items-center gap-1 ${labelClass}`}>
                                <img src={selected.img} alt="" className="h-4 w-4 rounded-full" />
                                {selected.chain} wallet address
                            </p>
                            <div className="flex items-center gap-2 rounded-xl border border-border/60 bg-muted/40 px-2.5 py-2">
                                <code className="min-w-0 flex-1 select-all break-all text-[11px] font-medium">
                                    {selected.address}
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
                        </div>

                        {/* EXACT AMOUNT WARNING */}
                        <div className="flex gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-[11px] leading-relaxed">
                            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-500" />
                            <p>
                                Pay <b>exactly {amount} USDT</b> on <b>{selected.chain}</b>. An amount above or
                                below this will <b>not be accepted</b>. The amount received must be {amount} USDT,
                                so check your wallet or exchange fee.
                            </p>
                        </div>

                        {/* WAITING + VERIFY (after copy) */}
                        {waiting && (
                            <>
                                <div className="flex items-center justify-center gap-2 text-xs font-semibold text-muted-foreground">
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                    Waiting for your payment…
                                </div>
                                <input
                                    value={txHash}
                                    onChange={(e) => setTxHash(e.target.value)}
                                    placeholder="After paying, paste the transaction hash (TXID)"
                                    aria-label="Transaction hash"
                                    className="h-9 w-full rounded-xl border border-border/60 bg-muted/40 px-3 text-[11px] outline-none focus:border-emerald-600"
                                />
                                <Button
                                    type="button"
                                    onClick={handleVerify}
                                    disabled={checking || !txHash.trim()}
                                    className="h-9 w-full rounded-xl bg-emerald-600 text-xs font-semibold text-white hover:bg-emerald-600/90 disabled:opacity-60"
                                >
                                    {checking ? (
                                        <span className="flex items-center gap-1.5">
                                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                            Verifying payment…
                                        </span>
                                    ) : (
                                        <span className="flex items-center gap-1.5">
                                            <Check className="h-3.5 w-3.5" />
                                            I've Paid — Verify
                                        </span>
                                    )}
                                </Button>
                            </>
                        )}

                        {error && <p role="alert" className="text-[11px] text-red-500">{error}</p>}
                    </>
                )
            )}
        </div>
    )
}