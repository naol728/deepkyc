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

/* ---------- date helpers (no date-fns) ---------- */
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]
function formatLong(date: Date) {
  return `${MONTHS[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`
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
    try {
      await new Promise((r) => setTimeout(r, 1500)) // replace with API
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
    <div className="flex min-h-full flex-1 flex-col gap-3 px-3 py-3">
      {/* ---------- TOP: TOGGLES + PREVIEW ---------- */}
      <div className="grid flex-1 grid-cols-2 gap-2.5">
        {/* LEFT: SELECTORS */}
        <div className="flex flex-col gap-3">
          {/* GENDER */}
          <Card className="border-border/60 bg-card/60">
            <CardContent className="flex flex-col gap-2 p-2.5">
              <Label className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                Select Gender
              </Label>
              <div className="flex items-center justify-between gap-1.5">
                <button
                  type="button"
                  onClick={() => setGender('male')}
                  className={`
                    flex flex-1 flex-col items-center gap-1 rounded-lg border py-2
                    text-[9px] font-semibold transition-all active:scale-95
                    ${
                      gender === 'male'
                        ? 'border-emerald-500/60 bg-emerald-500/10 text-emerald-500'
                        : 'border-border/60 text-muted-foreground'
                    }
                  `}
                >
                  <User className="h-5 w-5" />
                  Male
                </button>
                <button
                  type="button"
                  onClick={() => setGender('female')}
                  className={`
                    flex flex-1 flex-col items-center gap-1 rounded-lg border py-2
                    text-[9px] font-semibold transition-all active:scale-95
                    ${
                      gender === 'female'
                        ? 'border-emerald-500/60 bg-emerald-500/10 text-emerald-500'
                        : 'border-border/60 text-muted-foreground'
                    }
                  `}
                >
                  <User className="h-5 w-5" />
                  Female
                </button>
              </div>
            </CardContent>
          </Card>

          {/* ID TYPE */}
          <Card className="border-border/60 bg-card/60">
            <CardContent className="flex flex-col gap-2 p-2.5">
              <Label className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                Select ID Type
              </Label>
              <div className="flex items-center justify-between gap-1.5">
                <button
                  type="button"
                  onClick={() => setIdType('passport')}
                  className={`
                    flex flex-1 flex-col items-center gap-1 rounded-lg border py-2
                    text-[9px] font-semibold transition-all active:scale-95
                    ${
                      idType === 'passport'
                        ? 'border-emerald-500/60 bg-emerald-500/10 text-emerald-500'
                        : 'border-border/60 text-muted-foreground'
                    }
                  `}
                >
                  <Globe className="h-5 w-5" />
                  Passport
                </button>
                <button
                  type="button"
                  onClick={() => setIdType('idcard')}
                  className={`
                    flex flex-1 flex-col items-center gap-1 rounded-lg border py-2
                    text-[9px] font-semibold transition-all active:scale-95
                    ${
                      idType === 'idcard'
                        ? 'border-emerald-500/60 bg-emerald-500/10 text-emerald-500'
                        : 'border-border/60 text-muted-foreground'
                    }
                  `}
                >
                  <IdCard className="h-5 w-5" />
                  ID Card
                </button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* RIGHT: PREVIEW + DOWNLOAD */}
        <Card className="flex flex-col border-border/60 bg-card/60">
          <CardContent className="flex flex-1 flex-col gap-2 p-2.5">
            <div className="relative flex flex-1 min-h-[160px] items-center justify-center overflow-hidden rounded-lg bg-muted/40">
              {previewSrc ? (
                <img
                  src={previewSrc}
                  alt="preview"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex flex-col items-center gap-1 text-muted-foreground/60">
                  <ImageIcon className="h-6 w-6" strokeWidth={1.5} />
                  <span className="text-[9px] font-medium">Preview</span>
                </div>
              )}
              {isGenerated && (
                <Badge className="absolute right-1.5 top-1.5 h-4 bg-emerald-600/90 px-1.5 text-[8px] font-semibold text-white hover:bg-emerald-600/90">
                  <Check className="mr-0.5 h-2.5 w-2.5" />
                  Done
                </Badge>
              )}
            </div>

            <Button
              type="button"
              disabled={!isGenerated}
              className="
                h-8 w-full rounded-lg bg-emerald-600 text-[11px] font-semibold
                text-white hover:bg-emerald-600/90 active:scale-95
                disabled:opacity-50 transition-all
              "
            >
              <Download className="mr-1.5 h-3.5 w-3.5" />
              Download
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* ---------- UPLOADS ---------- */}
      <div className="grid grid-cols-2 gap-2.5">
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
                bg-background px-2 text-[10px] font-medium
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
              className="h-8 shrink-0 rounded-lg px-2.5 text-[10px] font-semibold active:scale-95"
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
            <p className="text-[9px] font-medium text-red-500">{errors.doc}</p>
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
                bg-background px-2 text-[10px] font-medium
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
              className="h-8 shrink-0 rounded-lg px-2.5 text-[10px] font-semibold active:scale-95"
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
            <p className="text-[9px] font-medium text-red-500">
              {errors.selfie}
            </p>
          )}
        </div>
      </div>

      <Separator className="my-0.5" />

      {/* ---------- DATE + GENERATE ---------- */}
      <div className="grid grid-cols-2 items-end gap-2.5">
        <div className="flex flex-col gap-1">
          <Label className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
            <CalendarIcon className="h-3 w-3" />
            Enter the date
          </Label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                type="button"
                variant="outline"
                className={`
                  h-8 w-full justify-start rounded-lg px-2.5
                  text-left text-[10px] font-normal
                  ${date ? '' : 'text-muted-foreground'}
                  ${errors.date ? 'border-red-500/60' : ''}
                `}
              >
                <CalendarIcon className="mr-1.5 h-3.5 w-3.5" />
                {date ? formatLong(date) : 'Pick a date'}
              </Button>
            </PopoverTrigger>
            <PopoverContent
              className="w-auto p-0"
              align="start"
              side="top"
              collisionPadding={12}
            >
              <Calendar
                mode="single"
                selected={date}
                onSelect={(d) => {
                  setDate(d)
                  setErrors((prev) => ({ ...prev, date: undefined }))
                  setIsGenerated(false)
                }}
                captionLayout="dropdown"
                fromYear={1950}
                toYear={new Date().getFullYear()}
                disabled={(d) =>
                  d > new Date() || d < new Date('1950-01-01')
                }
                initialFocus
              />
            </PopoverContent>
          </Popover>
          {errors.date && (
            <p className="text-[9px] font-medium text-red-500">{errors.date}</p>
          )}
        </div>

        <Button
          type="button"
          onClick={handleGenerateClick}
          disabled={!canGenerate || isGenerating}
          className="
            h-8 rounded-lg bg-blue-600 text-[11px] font-semibold
            text-white hover:bg-blue-600/90 active:scale-95
            disabled:opacity-50 transition-all
          "
        >
          {isGenerating ? (
            <span className="flex items-center gap-1.5">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Generating…
            </span>
          ) : (
            <span className="flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5" />
              Generate
            </span>
          )}
        </Button>
      </div>

      {/* ---------- WARNING BANNER ---------- */}
      <div className="flex items-start gap-2 rounded-lg border border-emerald-600/40 bg-emerald-600/5 px-2.5 py-2">
        <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
        <p className="text-[9px] font-medium leading-relaxed text-emerald-600">
          WARNING: Choose the appropriate type of documents, which is shown in
          the example window.
        </p>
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