/*eslint-disable*/
//@ts-nocheck
import React, { useMemo, useRef, useState } from 'react'
import {
  Upload,
  Trash2,
  Save,
  Loader2,
  Sparkles,
  Video,
  AlertCircle,
  Wand2,
  Image as ImageIcon,
  Cpu,
  Database,
  ShieldCheck,
  ScanFace,
  FileCheck2,
  Fingerprint,
  CheckCircle2,
  Lock,
  Zap,
  Clapperboard,
  Timer,
  Ratio,
  MonitorPlay,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import PayService from '@/page/PayService'

const DURATIONS = ['8 sec', '16 sec', '24 sec', '30 sec']
const ASPECT_RATIOS = ['16:9', '9:16', '1:1', '4:3']
const QUALITIES = ['HD (720p)', 'FHD (1080p)', '4K']
const CHARACTERS = ['New Character', 'Character A', 'Character B']

function makeSerial(): string {
  const rand = Math.random().toString(36).slice(2, 8).toUpperCase()
  return `DF-${rand}-AI`
}

type DeepFakeForm = {
  photo: File | null
  photoPreview: string | null
  duration: string
  aspectRatio: string
  quality: string
  character: string
  prompt: string
}

type Order = Parameters<
  React.ComponentProps<typeof PayService>['verifyPayment']
>[0]

export default function DeepFake() {
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [form, setForm] = useState<DeepFakeForm>({
    photo: null,
    photoPreview: null,
    duration: '16 sec',
    aspectRatio: '16:9',
    quality: 'FHD (1080p)',
    character: 'New Character',
    prompt: '',
  })

  const [errors, setErrors] = useState<{ photo?: string; prompt?: string }>({})
  const [isGenerating, setIsGenerating] = useState(false)
  const [isGenerated, setIsGenerated] = useState(false)
  const [payOpen, setPayOpen] = useState(false)
  const [isPaid, setIsPaid] = useState(false)
  const [serial, setSerial] = useState<string>('PENDING-000-AI')

  const update = <K extends keyof DeepFakeForm>(
    key: K,
    value: DeepFakeForm[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    if (key !== 'photo' && key !== 'photoPreview') setIsGenerated(false)
  }

  const handlePhoto = (file: File | null) => {
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setErrors((prev) => ({ ...prev, photo: 'Must be an image file' }))
      return
    }
    if (file.size > 8 * 1024 * 1024) {
      setErrors((prev) => ({ ...prev, photo: 'Max size 8 MB' }))
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      setForm((prev) => ({
        ...prev,
        photo: file,
        photoPreview: reader.result as string,
      }))
      setErrors((prev) => ({ ...prev, photo: undefined }))
      setIsGenerated(false)
    }
    reader.readAsDataURL(file)
  }

  const clearPhoto = () => {
    setForm((prev) => ({ ...prev, photo: null, photoPreview: null }))
    setIsGenerated(false)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const canGenerate = useMemo(
    () => !!form.photo && form.prompt.trim().length >= 10,
    [form.photo, form.prompt]
  )

  const validate = () => {
    const next: { photo?: string; prompt?: string } = {}
    if (!form.photo) next.photo = 'Upload a photo first'
    if (form.prompt.trim().length < 10)
      next.prompt = 'Describe the video (min 10 characters)'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const VERIFY_URL = '/api/varfy'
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

  const handleGenerateClick = () => {
    if (!validate() || isGenerating) return
    if (isPaid) {
      void runGenerate()
    } else {
      setPayOpen(true)
    }
  }

  const runGenerate = async () => {
    setIsGenerating(true)
    setIsGenerated(false)
    setSerial(makeSerial())
    try {
      await new Promise((r) => setTimeout(r, 1800))
      setIsGenerated(true)
    } finally {
      setIsGenerating(false)
    }
  }

  const handlePaid = async () => {
    setIsPaid(true)
    setPayOpen(false)
    await runGenerate()
  }

  return (
    <div className="relative flex flex-col gap-3 overflow-hidden px-3 py-3">
      {/* Ambient glows */}
      <div className="pointer-events-none absolute -left-16 -top-16 h-40 w-40 animate-pulse rounded-full bg-emerald-500/15 blur-3xl" />
      <div className="pointer-events-none absolute -right-16 top-48 h-40 w-40 animate-pulse rounded-full bg-blue-500/10 blur-3xl" />

      {/* ---------- LIVE STATUS BAR ---------- */}
      <div className="relative flex items-center justify-between rounded-xl border border-border/50 bg-gradient-to-r from-card/80 via-card/60 to-card/80 px-2.5 py-1.5 backdrop-blur-md">
        <div className="flex items-center gap-1.5">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
          </span>
          <span className="text-[9px] font-semibold uppercase tracking-wider text-emerald-500">
            AI Video Engine Online
          </span>
        </div>
        <div className="flex items-center gap-1 text-[9px] font-medium text-muted-foreground">
          <Database className="h-2.5 w-2.5" />
          <span>GPU Cluster · 4×A100</span>
        </div>
      </div>

      {/* ---------- TOP: PHOTO + SETTINGS ---------- */}
      <div className="relative grid grid-cols-2 gap-2.5">
        {/* UPLOAD PHOTO */}
        <Card className="relative overflow-hidden border-border/60 bg-card/60 backdrop-blur-sm">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-slate-500/30 to-transparent" />
          <CardContent className="flex flex-col gap-2 p-2.5">
            <Label className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
              Upload a photo
            </Label>

            <div
              onClick={() => fileInputRef.current?.click()}
              className={`
                group relative flex aspect-[3/4] w-full cursor-pointer
                items-center justify-center overflow-hidden
                rounded-lg bg-muted/30 transition-all duration-300
                hover:bg-muted/50 active:scale-[0.98]
                ${errors.photo
                  ? 'ring-1 ring-red-500/60'
                  : 'ring-1 ring-border/40'
                }
              `}
            >
              {form.photoPreview ? (
                <>
                  <img
                    src={form.photoPreview}
                    alt="upload"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                </>
              ) : (
                <div className="flex flex-col items-center gap-1.5 text-muted-foreground/60 transition-transform duration-300 group-hover:scale-105">
                  <ImageIcon className="h-8 w-8" strokeWidth={1.5} />
                  <span className="text-[10px] font-medium">Tap to upload</span>
                  <span className="text-[8px] text-muted-foreground/50">
                    JPG · PNG · Max 8MB
                  </span>
                </div>
              )}
              <div className="absolute bottom-1.5 right-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110">
                <Upload className="h-3 w-3" strokeWidth={2.6} />
              </div>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handlePhoto(e.target.files?.[0] ?? null)}
            />

            <div className="grid grid-cols-2 gap-1.5">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                className="h-7 rounded-lg text-[10px] font-semibold transition-transform active:scale-95"
              >
                Add
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={clearPhoto}
                disabled={!form.photo}
                className="h-7 rounded-lg text-[10px] font-semibold text-red-500 transition-transform hover:text-red-500 active:scale-95"
              >
                <Trash2 className="mr-1 h-3 w-3" />
                Clear
              </Button>
            </div>

            <Button
              type="button"
              size="sm"
              disabled={!form.photo}
              className="
                group h-7 w-full rounded-lg bg-gradient-to-r
                from-blue-600 via-blue-500 to-blue-600 bg-[length:200%_100%]
                text-[10px] font-semibold text-white shadow-md shadow-blue-600/20
                transition-all duration-500 hover:bg-[position:100%_0]
                active:scale-95 disabled:opacity-50
              "
            >
              <Save className="mr-1 h-3 w-3 transition-transform group-hover:scale-110" />
              Save Character
            </Button>

            {errors.photo && (
              <p className="flex animate-in items-center gap-1 text-[9px] font-medium text-red-500 fade-in slide-in-from-top-1">
                <AlertCircle className="h-3 w-3" />
                {errors.photo}
              </p>
            )}
          </CardContent>
        </Card>

        {/* SETTINGS */}
        <Card className="relative overflow-hidden border-border/60 bg-card/60 backdrop-blur-sm">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-emerald-500/40 to-transparent" />
          <CardContent className="flex flex-col gap-2 p-2.5">
            <Label className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
              Settings
            </Label>

            <SettingRow label="Duration" icon={<Timer className="h-2.5 w-2.5" />}>
              <Select
                value={form.duration}
                onValueChange={(v) => {
                  if (v) update('duration', v)
                }}
              >
                <SelectTrigger className="h-7 w-[90px] rounded-lg text-[10px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {DURATIONS.map((d) => (
                    <SelectItem key={d} value={d} className="text-[11px]">
                      {d}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </SettingRow>

            <SettingRow
              label="Aspect Ratio"
              icon={<Ratio className="h-2.5 w-2.5" />}
            >
              <Select
                value={form.aspectRatio}
                onValueChange={(v) => {
                  if (v) update('aspectRatio', v)
                }}
              >
                <SelectTrigger className="h-7 w-[90px] rounded-lg text-[10px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ASPECT_RATIOS.map((r) => (
                    <SelectItem key={r} value={r} className="text-[11px]">
                      {r}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </SettingRow>

            <SettingRow
              label="Video quality"
              icon={<MonitorPlay className="h-2.5 w-2.5" />}
            >
              <Select
                value={form.quality}
                onValueChange={(v) => {
                  if (v) update('quality', v)
                }}
              >
                <SelectTrigger className="h-7 w-[90px] rounded-lg text-[10px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {QUALITIES.map((q) => (
                    <SelectItem key={q} value={q} className="text-[11px]">
                      {q}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </SettingRow>

            <SettingRow
              label="Character"
              icon={<Clapperboard className="h-2.5 w-2.5" />}
            >
              <Select
                value={form.character}
                onValueChange={(v) => {
                  if (v) update('character', v)
                }}
              >
                <SelectTrigger className="h-7 w-[90px] rounded-lg text-[10px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CHARACTERS.map((c) => (
                    <SelectItem key={c} value={c} className="text-[11px]">
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </SettingRow>
          </CardContent>
        </Card>
      </div>

      {/* ---------- PROMPT ---------- */}
      <Card className="relative overflow-hidden border-border/60 bg-card/50 backdrop-blur-sm">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />
        <CardContent className="flex flex-col gap-1.5 p-2.5">
          <Label className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
            <span>Prompt</span>
            <span className="font-mono text-[8px] text-primary/70">
              {form.prompt.trim().length}/500
            </span>
          </Label>
          <textarea
            value={form.prompt}
            onChange={(e) => update('prompt', e.target.value)}
            placeholder="If you just need an animation for the platform, write its name, for example: Sumbul."
            rows={4}
            className={`
              w-full resize-none rounded-lg border bg-background px-2.5 py-2
              text-[11px] leading-relaxed outline-none transition-colors
              placeholder:text-muted-foreground/70 focus:border-primary
              ${errors.prompt ? 'border-red-500/60' : 'border-border/60'}
            `}
          />
          {errors.prompt ? (
            <p className="flex animate-in items-center gap-1 text-[9px] font-medium text-red-500 fade-in slide-in-from-top-1">
              <AlertCircle className="h-3 w-3" />
              {errors.prompt}
            </p>
          ) : (
            <p className="text-[9px] leading-relaxed text-muted-foreground">
              *Provide detailed and specific instructions about what you want to
              see in the video. Longer transcripts tend to work better.
            </p>
          )}
        </CardContent>
      </Card>

      {/* ---------- ACTIONS ---------- */}
      <div className="relative grid grid-cols-2 gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => setIsGenerated(false)}
          disabled={!isGenerated}
          className="
            group h-9 rounded-lg text-xs font-semibold
            transition-all duration-200 active:scale-95
          "
        >
          <Wand2 className="mr-1.5 h-3.5 w-3.5 transition-transform group-hover:rotate-12" />
          Remake
        </Button>

        <Button
          type="button"
          onClick={handleGenerateClick}
          disabled={!canGenerate || isGenerating}
          className="
            group relative h-9 overflow-hidden rounded-lg bg-gradient-to-r
            from-emerald-600 via-emerald-500 to-emerald-600 bg-[length:200%_100%]
            text-xs font-semibold text-white shadow-lg shadow-emerald-600/20
            transition-all duration-500 hover:bg-[position:100%_0]
            hover:shadow-emerald-600/40 active:scale-95 disabled:opacity-50
          "
        >
          <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
          {isGenerating ? (
            <span className="relative flex items-center gap-1.5">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Generating…
            </span>
          ) : (
            <span className="relative flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110" />
              Generate AI
            </span>
          )}
        </Button>
      </div>

      {/* ---------- GENERATING / RESULT ---------- */}
      {isGenerating && (
        <>
          <Separator />
          <Card className="relative overflow-hidden border-emerald-600/30 bg-emerald-600/5 backdrop-blur-sm">
            <CardContent className="flex items-center justify-between gap-2 p-3">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600/15 text-emerald-500">
                  <Loader2 className="h-4 w-4 animate-spin" />
                </div>
                <div>
                  <p className="text-[11px] font-semibold leading-tight">
                    Synthesizing video…
                  </p>
                  <p className="text-[9px] text-muted-foreground">
                    {form.duration} · {form.aspectRatio} · {form.quality}
                  </p>
                </div>
              </div>
              <div className="flex gap-0.5">
                <span className="h-1 w-1 animate-bounce rounded-full bg-emerald-500 [animation-delay:-0.3s]" />
                <span className="h-1 w-1 animate-bounce rounded-full bg-emerald-500 [animation-delay:-0.15s]" />
                <span className="h-1 w-1 animate-bounce rounded-full bg-emerald-500" />
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {isGenerated && (
        <>
          <Separator />
          <Card className="relative overflow-hidden border-emerald-600/30 bg-emerald-600/5 backdrop-blur-sm">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-emerald-500/60 via-emerald-500/20 to-transparent" />
            <CardContent className="flex items-center justify-between gap-2 p-3">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600/15 text-emerald-500">
                  <Video className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-[11px] font-semibold leading-tight">
                    Deepfake video ready
                  </p>
                  <p className="text-[9px] text-muted-foreground">
                    {form.duration} · {form.aspectRatio} · {form.quality}
                  </p>
                </div>
              </div>
              <Badge className="h-5 animate-in bg-emerald-600/15 text-[9px] font-semibold text-emerald-600 fade-in hover:bg-emerald-600/15 zoom-in-75">
                <CheckCircle2 className="mr-1 h-3 w-3" />
                Ready
              </Badge>
            </CardContent>
          </Card>
        </>
      )}

      {/* ---------- SERIAL / HASH BAR ---------- */}
      <div className="relative flex items-center justify-between rounded-xl border border-border/50 bg-card/60 px-2.5 py-1.5 backdrop-blur-sm">
        <div className="flex items-center gap-1.5">
          <Fingerprint className="h-3 w-3 text-primary" />
          <span className="text-[9px] font-semibold uppercase tracking-wider text-muted-foreground">
            Render ID
          </span>
        </div>
        <code className="text-[9px] font-bold tracking-wider text-primary">
          {serial}
        </code>
      </div>

      {/* ---------- DB METADATA ---------- */}
      <div className="relative grid grid-cols-2 gap-2">
        <MetaTile
          icon={<Cpu className="h-3 w-3" />}
          label="AI Model"
          value="DeepFake-X v7.1"
          accent="primary"
        />
        <MetaTile
          icon={<ShieldCheck className="h-3 w-3" />}
          label="Security"
          value="AES-256 · Watermarked"
          accent="emerald"
        />
        <MetaTile
          icon={<ScanFace className="h-3 w-3" />}
          label="Liveness"
          value="Neural 3D Sync"
          accent="blue"
        />
        <MetaTile
          icon={<FileCheck2 className="h-3 w-3" />}
          label="Output"
          value="MP4 · H.265"
          accent="amber"
        />
      </div>

      {/* ---------- TRUST FOOTER ---------- */}
      <div className="flex items-center justify-center gap-2 rounded-lg border border-border/40 bg-card/40 px-2.5 py-1.5 backdrop-blur-sm">
        <Lock className="h-3 w-3 text-emerald-500" />
        <span className="text-[9px] font-medium text-muted-foreground">
          End-to-end encrypted · GPU accelerated · Zero retention
        </span>
        <Zap className="h-3 w-3 text-amber-500" />
      </div>

      {/* ---------- PAYMENT DIALOG ---------- */}
      <Dialog open={payOpen} onOpenChange={setPayOpen}>
        <DialogContent className="max-w-[360px] rounded-2xl border-border/60 p-4">
          <DialogHeader>
            <DialogTitle className="text-sm font-semibold">
              Complete Payment
            </DialogTitle>
            <DialogDescription className="text-[11px] text-muted-foreground">
              Pay with crypto to generate your deepfake video.
            </DialogDescription>
          </DialogHeader>
          <PayService onPaid={handlePaid} verifyPayment={verifyPayment} />
        </DialogContent>
      </Dialog>
    </div>
  )
}

/* ---------- helpers ---------- */

function SettingRow({
  label,
  icon,
  children,
}: {
  label: string
  icon?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="flex items-center gap-1 text-[10px] font-medium text-muted-foreground">
        {icon}
        {label}
      </span>
      {children}
    </div>
  )
}

function MetaTile({
  icon,
  label,
  value,
  accent = 'primary',
}: {
  icon: React.ReactNode
  label: string
  value: string
  accent?: 'primary' | 'emerald' | 'blue' | 'amber'
}) {
  const colorMap: Record<string, string> = {
    primary: 'text-primary bg-primary/10',
    emerald: 'text-emerald-500 bg-emerald-500/10',
    blue: 'text-blue-500 bg-blue-500/10',
    amber: 'text-amber-500 bg-amber-500/10',
  }
  return (
    <div className="flex items-center gap-2 rounded-lg border border-border/50 bg-card/50 px-2 py-1.5 backdrop-blur-sm transition-colors hover:border-border">
      <div
        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md ${colorMap[accent]}`}
      >
        {icon}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[8px] font-semibold uppercase tracking-wider text-muted-foreground">
          {label}
        </p>
        <p className="truncate text-[10px] font-bold leading-tight">{value}</p>
      </div>
    </div>
  )
}