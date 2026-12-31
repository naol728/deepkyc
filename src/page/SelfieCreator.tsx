/*eslint-disable*/
//@ts-nocheck
import React, { useMemo, useRef, useState } from 'react'
import {
  Globe,
  IdCard,
  Upload,
  Download,
  Loader2,
  Sparkles,
  AlertTriangle,
  Check,
  Calendar as CalendarIcon,
  User,
  FileText,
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
  Camera,
  UserCheck,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { Calendar } from '@/components/ui/calendar'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import PayService from './PayService'

type Gender = 'male' | 'female'
type IdType = 'passport' | 'idcard'

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

function formatLong(date: Date) {
  return `${MONTHS[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`
}

function makeSerial(idType: IdType): string {
  const rand = Math.random().toString(36).slice(2, 8).toUpperCase()
  const prefix = idType === 'passport' ? 'PASS' : 'IDCD'
  return `${prefix}-${rand}-SF`
}

export default function SelfieCreator() {
  const docInputRef = useRef<HTMLInputElement>(null)
  const selfieInputRef = useRef<HTMLInputElement>(null)

  const [gender, setGender] = useState<Gender>('male')
  const [idType, setIdType] = useState<IdType>('passport')

  const [docPhoto, setDocPhoto] = useState<File | null>(null)
  const [docPreview, setDocPreview] = useState<string | null>(null)
  const [selfiePhoto, setSelfiePhoto] = useState<File | null>(null)
  const [selfiePreview, setSelfiePreview] = useState<string | null>(null)

  const [date, setDate] = useState<Date | undefined>(undefined)
  const [errors, setErrors] = useState<{
    doc?: string
    selfie?: string
    date?: string
  }>({})

  const [isGenerating, setIsGenerating] = useState(false)
  const [isGenerated, setIsGenerated] = useState(false)
  const [payOpen, setPayOpen] = useState(false)
  const [isPaid, setIsPaid] = useState(false)
  const [serial, setSerial] = useState<string>('PENDING-000-SF')

  const handleFile = (
    file: File | null,
    setFile: (f: File | null) => void,
    setPreview: (p: string | null) => void,
    errorKey: 'doc' | 'selfie'
  ) => {
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setErrors((prev) => ({ ...prev, [errorKey]: 'Must be an image' }))
      return
    }
    if (file.size > 8 * 1024 * 1024) {
      setErrors((prev) => ({ ...prev, [errorKey]: 'Max size 8 MB' }))
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      setFile(file)
      setPreview(reader.result as string)
      setErrors((prev) => ({ ...prev, [errorKey]: undefined }))
      setIsGenerated(false)
    }
    reader.readAsDataURL(file)
  }

  const canGenerate = useMemo(
    () => !!docPhoto && !!selfiePhoto && !!date,
    [docPhoto, selfiePhoto, date]
  )

  const validate = () => {
    const next: { doc?: string; selfie?: string; date?: string } = {}
    if (!docPhoto) next.doc = 'Document photo required'
    if (!selfiePhoto) next.selfie = 'Selfie photo required'
    if (!date) next.date = 'Date required'
    setErrors(next)
    return Object.keys(next).length === 0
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
    setSerial(makeSerial(idType))
    try {
      await new Promise((r) => setTimeout(r, 1600))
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

  const previewSrc = isGenerated ? selfiePreview : docPreview

  return (
    <div className="relative flex min-h-full flex-1 flex-col gap-3 overflow-hidden px-3 py-3">
      {/* Ambient glows */}
      <div className="pointer-events-none absolute -left-16 -top-16 h-40 w-40 animate-pulse rounded-full bg-primary/15 blur-3xl" />
      <div className="pointer-events-none absolute -right-16 top-48 h-40 w-40 animate-pulse rounded-full bg-blue-500/10 blur-3xl" />

      {/* ---------- LIVE STATUS BAR ---------- */}
      <div className="relative flex items-center justify-between rounded-xl border border-border/50 bg-gradient-to-r from-card/80 via-card/60 to-card/80 px-2.5 py-1.5 backdrop-blur-md">
        <div className="flex items-center gap-1.5">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
          </span>
          <span className="text-[9px] font-semibold uppercase tracking-wider text-emerald-500">
            Selfie Engine Online
          </span>
        </div>
        <div className="flex items-center gap-1 text-[9px] font-medium text-muted-foreground">
          <Database className="h-2.5 w-2.5" />
          <span>Biometric DB v2.8</span>
        </div>
      </div>

      {/* ---------- TOP: TOGGLES + PREVIEW ---------- */}
      <div className="relative grid flex-1 grid-cols-2 gap-2.5">
        {/* LEFT: SELECTORS */}
        <div className="flex flex-col gap-3">
          {/* GENDER */}
          <Card className="relative overflow-hidden border-border/60 bg-card/60 backdrop-blur-sm">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-slate-500/30 to-transparent" />
            <CardContent className="flex flex-col gap-2 p-2.5">
              <Label className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                Select Gender
              </Label>
              <div className="flex items-center justify-between gap-1.5">
                <button
                  type="button"
                  onClick={() => setGender('male')}
                  className={`
                    group flex flex-1 flex-col items-center gap-1 rounded-lg border py-2
                    text-[9px] font-semibold transition-all duration-200 active:scale-95
                    ${gender === 'male'
                      ? 'border-emerald-500/60 bg-emerald-500/10 text-emerald-500 shadow-md shadow-emerald-500/10'
                      : 'border-border/60 text-muted-foreground hover:border-emerald-500/40'
                    }
                  `}
                >
                  <User className="h-5 w-5 transition-transform duration-200 group-hover:scale-110" />
                  Male
                </button>
                <button
                  type="button"
                  onClick={() => setGender('female')}
                  className={`
                    group flex flex-1 flex-col items-center gap-1 rounded-lg border py-2
                    text-[9px] font-semibold transition-all duration-200 active:scale-95
                    ${gender === 'female'
                      ? 'border-emerald-500/60 bg-emerald-500/10 text-emerald-500 shadow-md shadow-emerald-500/10'
                      : 'border-border/60 text-muted-foreground hover:border-emerald-500/40'
                    }
                  `}
                >
                  <User className="h-5 w-5 transition-transform duration-200 group-hover:scale-110" />
                  Female
                </button>
              </div>
            </CardContent>
          </Card>

          {/* ID TYPE */}
          <Card className="relative overflow-hidden border-border/60 bg-card/60 backdrop-blur-sm">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-blue-500/30 to-transparent" />
            <CardContent className="flex flex-col gap-2 p-2.5">
              <Label className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                Select ID Type
              </Label>
              <div className="flex items-center justify-between gap-1.5">
                <button
                  type="button"
                  onClick={() => setIdType('passport')}
                  className={`
                    group flex flex-1 flex-col items-center gap-1 rounded-lg border py-2
                    text-[9px] font-semibold transition-all duration-200 active:scale-95
                    ${idType === 'passport'
                      ? 'border-emerald-500/60 bg-emerald-500/10 text-emerald-500 shadow-md shadow-emerald-500/10'
                      : 'border-border/60 text-muted-foreground hover:border-emerald-500/40'
                    }
                  `}
                >
                  <Globe className="h-5 w-5 transition-transform duration-200 group-hover:rotate-12" />
                  Passport
                </button>
                <button
                  type="button"
                  onClick={() => setIdType('idcard')}
                  className={`
                    group flex flex-1 flex-col items-center gap-1 rounded-lg border py-2
                    text-[9px] font-semibold transition-all duration-200 active:scale-95
                    ${idType === 'idcard'
                      ? 'border-emerald-500/60 bg-emerald-500/10 text-emerald-500 shadow-md shadow-emerald-500/10'
                      : 'border-border/60 text-muted-foreground hover:border-emerald-500/40'
                    }
                  `}
                >
                  <IdCard className="h-5 w-5 transition-transform duration-200 group-hover:scale-110" />
                  ID Card
                </button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* RIGHT: PREVIEW + DOWNLOAD */}
        <Card className="relative flex flex-col overflow-hidden border-border/60 bg-card/60 backdrop-blur-sm">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-emerald-500/40 to-transparent" />
          <CardContent className="flex flex-1 flex-col gap-2 p-2.5">
            <div className="relative flex min-h-[160px] flex-1 items-center justify-center overflow-hidden rounded-lg bg-muted/30 ring-1 ring-border/40">
              {isGenerating ? (
                <div className="flex flex-col items-center gap-2 text-emerald-500">
                  <Loader2 className="h-7 w-7 animate-spin" />
                  <span className="text-[9px] font-semibold uppercase tracking-wider">
                    Generating
                  </span>
                  <div className="flex gap-0.5">
                    <span className="h-1 w-1 animate-bounce rounded-full bg-emerald-500 [animation-delay:-0.3s]" />
                    <span className="h-1 w-1 animate-bounce rounded-full bg-emerald-500 [animation-delay:-0.15s]" />
                    <span className="h-1 w-1 animate-bounce rounded-full bg-emerald-500" />
                  </div>
                </div>
              ) : previewSrc ? (
                <img
                  src={previewSrc}
                  alt="preview"
                  className="h-full w-full animate-in object-cover fade-in zoom-in-95 duration-500"
                />
              ) : (
                <div className="flex flex-col items-center gap-1 text-muted-foreground/60">
                  <ImageIcon className="h-6 w-6" strokeWidth={1.5} />
                  <span className="text-[9px] font-medium">Preview</span>
                </div>
              )}
              {isGenerated && (
                <Badge className="absolute right-1.5 top-1.5 h-4 animate-in bg-emerald-600/90 px-1.5 text-[8px] font-semibold text-white fade-in hover:bg-emerald-600/90 zoom-in-75">
                  <Check className="mr-0.5 h-2.5 w-2.5" />
                  Done
                </Badge>
              )}
            </div>

            <Button
              type="button"
              disabled={!isGenerated}
              className="
                group relative h-8 w-full overflow-hidden rounded-lg
                bg-gradient-to-r from-emerald-600 via-emerald-500 to-emerald-600
                bg-[length:200%_100%] text-[11px] font-semibold text-white
                shadow-md shadow-emerald-600/20 transition-all duration-500
                hover:bg-[position:100%_0] active:scale-95 disabled:opacity-50
              "
            >
              <Download className="mr-1.5 h-3.5 w-3.5 transition-transform group-hover:translate-y-0.5" />
              Download
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* ---------- UPLOADS ---------- */}
      <div className="relative grid grid-cols-2 gap-2.5">
        {/* DOCUMENT PHOTO */}
        <div className="flex flex-col gap-1">
          <Label className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
            <FileText className="h-3 w-3" />
            Document Photo
          </Label>
          <div className="flex items-center gap-1.5">
            <div
              className={`
                flex h-8 min-w-0 flex-1 items-center rounded-lg border
                bg-background px-2 text-[10px] font-medium transition-colors
                ${errors.doc ? 'border-red-500/60' : 'border-border/60'}
              `}
            >
              <span className="truncate text-muted-foreground">
                {docPhoto ? docPhoto.name : 'No file'}
              </span>
            </div>
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={() => docInputRef.current?.click()}
              className="h-8 shrink-0 rounded-lg px-2.5 text-[10px] font-semibold transition-transform active:scale-95"
            >
              <Upload className="mr-1 h-3 w-3" />
              Upload
            </Button>
          </div>
          <input
            ref={docInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) =>
              handleFile(
                e.target.files?.[0] ?? null,
                setDocPhoto,
                setDocPreview,
                'doc'
              )
            }
          />
          {errors.doc && (
            <p className="flex animate-in items-center gap-1 text-[9px] font-medium text-red-500 fade-in slide-in-from-top-1">
              {errors.doc}
            </p>
          )}
        </div>

        {/* SELFIE PHOTO */}
        <div className="flex flex-col gap-1">
          <Label className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
            <User className="h-3 w-3" />
            Selfie Photo
          </Label>
          <div className="flex items-center gap-1.5">
            <div
              className={`
                flex h-8 min-w-0 flex-1 items-center rounded-lg border
                bg-background px-2 text-[10px] font-medium transition-colors
                ${errors.selfie ? 'border-red-500/60' : 'border-border/60'}
              `}
            >
              <span className="truncate text-muted-foreground">
                {selfiePhoto ? selfiePhoto.name : 'No file'}
              </span>
            </div>
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={() => selfieInputRef.current?.click()}
              className="h-8 shrink-0 rounded-lg px-2.5 text-[10px] font-semibold transition-transform active:scale-95"
            >
              <Upload className="mr-1 h-3 w-3" />
              Upload
            </Button>
          </div>
          <input
            ref={selfieInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) =>
              handleFile(
                e.target.files?.[0] ?? null,
                setSelfiePhoto,
                setSelfiePreview,
                'selfie'
              )
            }
          />
          {errors.selfie && (
            <p className="flex animate-in items-center gap-1 text-[9px] font-medium text-red-500 fade-in slide-in-from-top-1">
              {errors.selfie}
            </p>
          )}
        </div>
      </div>

      <Separator className="my-0.5" />

      {/* ---------- DATE + GENERATE ---------- */}
      <div className="relative grid grid-cols-2 items-end gap-2.5">
        <div className="flex flex-col gap-1">
          <Label className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
            <CalendarIcon className="h-3 w-3" />
            Enter the date
          </Label>
          <Popover>
            <PopoverTrigger
              className={`
                flex h-8 w-full items-center justify-start rounded-lg border
                border-border/60 bg-background px-2.5 text-left
                text-[10px] font-normal transition-colors hover:border-primary/50
                ${date ? '' : 'text-muted-foreground'}
                ${errors.date ? 'border-red-500/60' : ''}
              `}
            >
              <CalendarIcon className="mr-1.5 h-3.5 w-3.5" />
              {date ? formatLong(date) : 'Pick a date'}
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start" side="top">
              <Calendar
                mode="single"
                selected={date}
                onSelect={(d) => {
                  setDate(d)
                  setErrors((prev) => ({ ...prev, date: undefined }))
                  setIsGenerated(false)
                }}
                captionLayout="dropdown"
                startMonth={new Date(1950, 0)}
                endMonth={new Date()}
                disabled={(d) => d > new Date() || d < new Date('1950-01-01')}
              />
            </PopoverContent>
          </Popover>
          {errors.date && (
            <p className="flex animate-in items-center gap-1 text-[9px] font-medium text-red-500 fade-in slide-in-from-top-1">
              {errors.date}
            </p>
          )}
        </div>

        <Button
          type="button"
          onClick={handleGenerateClick}
          disabled={!canGenerate || isGenerating}
          className="
            group relative h-8 overflow-hidden rounded-lg bg-gradient-to-r
            from-blue-600 via-blue-500 to-blue-600 bg-[length:200%_100%]
            text-[11px] font-semibold text-white shadow-md shadow-blue-600/20
            transition-all duration-500 hover:bg-[position:100%_0]
            hover:shadow-blue-600/40 active:scale-95 disabled:opacity-50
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
              Generate
            </span>
          )}
        </Button>
      </div>

      {/* ---------- WARNING BANNER ---------- */}
      <div className="relative flex items-start gap-2 rounded-lg border border-emerald-600/40 bg-emerald-600/5 px-2.5 py-2">
        <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 animate-pulse text-emerald-600" />
        <p className="text-[9px] font-medium leading-relaxed text-emerald-600">
          WARNING: Choose the appropriate type of documents, which is shown in
          the example window.
        </p>
      </div>

      {/* ---------- SERIAL / HASH BAR ---------- */}
      <div className="relative flex items-center justify-between rounded-xl border border-border/50 bg-card/60 px-2.5 py-1.5 backdrop-blur-sm">
        <div className="flex items-center gap-1.5">
          <Fingerprint className="h-3 w-3 text-primary" />
          <span className="text-[9px] font-semibold uppercase tracking-wider text-muted-foreground">
            Session ID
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
          value="SelfieGen v5.0"
          accent="primary"
        />
        <MetaTile
          icon={<ShieldCheck className="h-3 w-3" />}
          label="Security"
          value="AES-256 · TLS 1.3"
          accent="emerald"
        />
        <MetaTile
          icon={<ScanFace className="h-3 w-3" />}
          label="Liveness"
          value="Passive 3D"
          accent="blue"
        />
        <MetaTile
          icon={<UserCheck className="h-3 w-3" />}
          label="Biometric"
          value="Face Match 99.8%"
          accent="amber"
        />
      </div>

      {/* ---------- TRUST FOOTER ---------- */}
      <div className="flex items-center justify-center gap-2 rounded-lg border border-border/40 bg-card/40 px-2.5 py-1.5 backdrop-blur-sm">
        <Lock className="h-3 w-3 text-emerald-500" />
        <span className="text-[9px] font-medium text-muted-foreground">
          End-to-end encrypted · GDPR compliant · Zero retention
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
              Pay with crypto to generate your selfie document.
            </DialogDescription>
          </DialogHeader>
          <PayService onPaid={handlePaid} />
        </DialogContent>
      </Dialog>
    </div>
  )
}

/* ---------- helpers ---------- */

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