import React, { useMemo, useRef, useState } from 'react'
import {
  Upload,
  Download,
  Save,
  FileText,
  User,
  Calendar as CalendarIcon,
  Globe,
  Loader2,
  Image as ImageIcon,
  Sparkles,
  AlertCircle,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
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

const COUNTRIES: readonly string[] = [
  'Austria', 'Belgium', 'Bulgaria', 'Croatia', 'Cyprus', 'Czechia',
  'Denmark', 'Estonia', 'Finland', 'France', 'Germany', 'Greece',
  'Hungary', 'Ireland', 'Italy', 'Latvia', 'Lithuania', 'Luxembourg',
  'Netherlands', 'Norway', 'Poland', 'Portugal', 'Romania', 'Slovakia',
  'Slovenia', 'Spain', 'Sweden', 'Switzerland', 'Ukraine',
  'United Kingdom',
  'Argentina', 'Bolivia', 'Brazil', 'Canada', 'Chile', 'Colombia',
  'Costa Rica', 'Cuba', 'Dominican Republic', 'Ecuador', 'El Salvador',
  'Guatemala', 'Honduras', 'Mexico', 'Nicaragua', 'Panama', 'Paraguay',
  'Peru', 'United States', 'Uruguay', 'Venezuela',
] as const

const MONTHS: readonly string[] = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
] as const

function formatLong(date: Date): string {
  return `${MONTHS[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`
}

function formatISO(date: Date): string {
  const y: number = date.getFullYear()
  const m: string = String(date.getMonth() + 1).padStart(2, '0')
  const d: string = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

type Gender = 'man' | 'woman' | ''

type DocForm = {
  photo: File | null
  photoPreview: string | null
  firstName: string
  lastName: string
  birthDate: Date | undefined
  country: string
  gender: Gender
}

type FieldKey = keyof DocForm
type Errors = Partial<Record<FieldKey, string>>
type Touched = Partial<Record<FieldKey, boolean>>

export default function DocCreator(): React.ReactElement {
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const [form, setForm] = useState<DocForm>({
    photo: null,
    photoPreview: null,
    firstName: '',
    lastName: '',
    birthDate: undefined,
    country: '',
    gender: '',
  })

  const [errors, setErrors] = useState<Errors>({})
  const [touched, setTouched] = useState<Touched>({})

  const [isGenerating, setIsGenerating] = useState<boolean>(false)
  const [isGenerated, setIsGenerated] = useState<boolean>(false)
  const [payOpen, setPayOpen] = useState<boolean>(false)
  const [isPaid, setIsPaid] = useState<boolean>(false)

  /* ---------- validation ---------- */
  const validateField = <K extends FieldKey>(
    key: K,
    value: DocForm[K]
  ): string | undefined => {
    switch (key) {
      case 'photo':
        return value ? undefined : 'Photo is required'
      case 'firstName': {
        const v: string = (value as string).trim()
        if (!v) return 'First name is required'
        if (v.length < 2) return 'At least 2 characters'
        if (!/^[a-zA-Z\u00C0-\u024F\s'-]+$/.test(v)) return 'Letters only'
        return undefined
      }
      case 'lastName': {
        const v: string = (value as string).trim()
        if (!v) return 'Last name is required'
        if (v.length < 2) return 'At least 2 characters'
        if (!/^[a-zA-Z\u00C0-\u024F\s'-]+$/.test(v)) return 'Letters only'
        return undefined
      }
      case 'birthDate': {
        if (!value) return 'Birth date is required'
        const d: Date = value as Date
        const today: Date = new Date()
        if (d > today) return 'Cannot be in the future'
        const age: number = today.getFullYear() - d.getFullYear()
        if (age < 18) return 'Must be 18 or older'
        if (age > 120) return 'Invalid date'
        return undefined
      }
      case 'country':
        return value ? undefined : 'Country is required'
      case 'gender':
        return value ? undefined : 'Gender is required'
      default:
        return undefined
    }
  }

  const validateAll = (): Errors => {
    const next: Errors = {}
    ;(Object.keys(form) as FieldKey[]).forEach((k: FieldKey) => {
      if (k === 'photoPreview') return
      const err: string | undefined = validateField(k, form[k])
      if (err) next[k] = err
    })
    return next
  }

  const isValid: boolean = useMemo(
    () => Object.keys(validateAll()).length === 0,
    [form]
  )

  const update = <K extends FieldKey>(key: K, value: DocForm[K]): void => {
    setForm((prev: DocForm) => ({ ...prev, [key]: value }))
    if (key !== 'photo' && key !== 'photoPreview') setIsGenerated(false)
    if (touched[key]) {
      setErrors((prev: Errors) => ({
        ...prev,
        [key]: validateField(key, value),
      }))
    }
  }

  const markTouched = (key: FieldKey): void => {
    setTouched((prev: Touched) => ({ ...prev, [key]: true }))
    setErrors((prev: Errors) => ({
      ...prev,
      [key]: validateField(key, form[key]),
    }))
  }

  const handlePhoto = (file: File | null): void => {
    if (!file) {
      update('photo', null)
      update('photoPreview', null)
      markTouched('photo')
      return
    }
    if (!file.type.startsWith('image/')) {
      setErrors((prev: Errors) => ({
        ...prev,
        photo: 'Must be an image file',
      }))
      return
    }
    if (file.size > 8 * 1024 * 1024) {
      setErrors((prev: Errors) => ({ ...prev, photo: 'Max size 8 MB' }))
      return
    }
    const reader: FileReader = new FileReader()
    reader.onload = (): void => {
      setForm((prev: DocForm) => ({
        ...prev,
        photo: file,
        photoPreview: reader.result as string,
      }))
      setTouched((prev: Touched) => ({ ...prev, photo: true }))
      setErrors((prev: Errors) => ({ ...prev, photo: undefined }))
      setIsGenerated(false)
    }
    reader.readAsDataURL(file)
  }

  const handleStartClick = (): void => {
    const allTouched: Touched = {}
    ;(Object.keys(form) as FieldKey[]).forEach((k: FieldKey) => {
      if (k !== 'photoPreview') allTouched[k] = true
    })
    setTouched(allTouched)

    const nextErrors: Errors = validateAll()
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return
    if (isGenerating) return

    if (isPaid) {
      void runGenerate()
    } else {
      setPayOpen(true)
    }
  }

  const runGenerate = async (): Promise<void> => {
    setIsGenerating(true)
    setIsGenerated(false)
    try {
      await new Promise<void>((resolve) =>
        setTimeout(resolve, 1400)
      )
      setIsGenerated(true)
    } finally {
      setIsGenerating(false)
    }
  }

  const handlePaid = async (): Promise<void> => {
    setIsPaid(true)
    setPayOpen(false)
    await runGenerate()
  }

  const birthLabel: string = form.birthDate
    ? formatLong(form.birthDate)
    : 'Pick a date'

  return (
    <div className="flex flex-col gap-3 px-3 py-3">
      {/* ---------- PREVIEW GRID ---------- */}
      <div className="grid grid-cols-2 gap-2.5">
        <PreviewCard label="Template" badge="Input">
          <div
            onClick={() => fileInputRef.current?.click()}
            className={`
              relative flex aspect-[3/4] w-full cursor-pointer
              items-center justify-center overflow-hidden
              rounded-lg bg-muted/40 transition-colors
              hover:bg-muted/60 active:scale-[0.99]
              ${touched.photo && errors.photo ? 'ring-1 ring-red-500/60' : ''}
            `}
          >
            {form.photoPreview ? (
              <img
                src={form.photoPreview}
                alt="template"
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex flex-col items-center gap-1 text-muted-foreground/60">
                <ImageIcon className="h-7 w-7" strokeWidth={1.5} />
                <span className="text-[10px] font-medium">Tap to upload</span>
              </div>
            )}
            <div className="absolute bottom-1.5 right-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-md">
              <Upload className="h-3.5 w-3.5" strokeWidth={2.6} />
            </div>
          </div>
        </PreviewCard>

        <PreviewCard label="Finished" badge="Output">
          <div className="relative flex aspect-[3/4] w-full items-center justify-center overflow-hidden rounded-lg bg-muted/40">
            {isGenerated && form.photoPreview ? (
              <>
                <img
                  src={form.photoPreview}
                  alt="finished"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-1.5">
                  <p className="truncate text-[9px] font-bold leading-tight text-white">
                    {form.firstName} {form.lastName}
                  </p>
                  <p className="truncate text-[8px] leading-tight text-white/75">
                    {form.country} ·{' '}
                    {form.birthDate ? formatISO(form.birthDate) : ''}
                  </p>
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center gap-1 text-muted-foreground/60">
                <FileText className="h-7 w-7" strokeWidth={1.5} />
                <span className="text-[10px] font-medium">Not generated</span>
              </div>
            )}
          </div>
        </PreviewCard>
      </div>

      {/* ---------- ACTIONS ---------- */}
      <div className="grid grid-cols-2 gap-2">
        <Button
          onClick={handleStartClick}
          disabled={!isValid || isGenerating}
          className="
            h-9 rounded-lg bg-emerald-600 text-xs font-semibold
            text-white hover:bg-emerald-600/90 active:scale-95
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
              Start
            </span>
          )}
        </Button>

        <Button
          onClick={() => {}}
          disabled={!isGenerated}
          className="
            h-9 rounded-lg bg-blue-600 text-xs font-semibold
            text-white hover:bg-blue-600/90 active:scale-95
            disabled:opacity-50 transition-all
          "
        >
          <span className="flex items-center gap-1.5">
            <Download className="h-3.5 w-3.5" />
            Download
          </span>
        </Button>
      </div>

      <Button
        onClick={() => {}}
        disabled={!isGenerated}
        variant="outline"
        className="
          h-9 w-full rounded-lg border-emerald-600/40
          text-xs font-semibold text-emerald-600
          hover:bg-emerald-600/10 active:scale-95
          disabled:opacity-50 transition-all
        "
      >
        <span className="flex items-center gap-1.5">
          <Save className="h-3.5 w-3.5" />
          Save to
        </span>
      </Button>

      <Separator className="my-1" />

      {/* ---------- FORM ---------- */}
      <Card className="border-border/60 bg-card/60">
        <CardContent className="flex flex-col gap-2.5 p-3">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              handlePhoto(e.target.files?.[0] ?? null)
            }
          />

          {/* COUNTRY */}
          <div className="flex flex-col gap-1">
            <Label className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
              <Globe className="h-3 w-3" />
              Country
            </Label>
            <Select
              value={form.country}
              onValueChange={(v: string | null) => {
                if (!v) return
                update('country', v)
                markTouched('country')
              }}
            >
              <SelectTrigger
                onBlur={() => markTouched('country')}
                className={`
                  h-8 rounded-lg text-[11px]
                  ${
                    touched.country && errors.country
                      ? 'border-red-500/60'
                      : ''
                  }
                `}
              >
                <SelectValue placeholder="Select a country" />
              </SelectTrigger>
              <SelectContent className="max-h-56">
                {COUNTRIES.map((c: string) => (
                  <SelectItem key={c} value={c} className="text-[11px]">
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FieldError show={!!touched.country} message={errors.country} />
          </div>

          {/* PHOTO */}
          <div className="flex flex-col gap-1">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className={`
                flex items-center gap-2.5 rounded-lg border border-dashed
                px-2.5 py-2 text-left transition-colors
                hover:border-primary/60 active:scale-[0.99]
                ${
                  touched.photo && errors.photo
                    ? 'border-red-500/60'
                    : 'border-border/80'
                }
              `}
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
                <Upload className="h-3.5 w-3.5" strokeWidth={2.4} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[11px] font-semibold">
                  {form.photo ? form.photo.name : 'Upload photo'}
                </p>
                <p className="text-[9px] text-muted-foreground">
                  JPG / PNG · clear face
                </p>
              </div>
              {form.photo && (
                <Badge className="h-4 bg-emerald-600/15 px-1.5 text-[8px] font-semibold text-emerald-600 hover:bg-emerald-600/15">
                  Ready
                </Badge>
              )}
            </button>
            <FieldError show={!!touched.photo} message={errors.photo} />
          </div>

          {/* NAMES */}
          <div className="grid grid-cols-2 gap-2">
            <div className="flex flex-col gap-1">
              <Label className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                <User className="h-3 w-3" />
                First name
              </Label>
              <Input
                value={form.firstName}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  update('firstName', e.target.value)
                }
                onBlur={() => markTouched('firstName')}
                placeholder="John"
                className={`
                  h-8 rounded-lg text-[11px]
                  ${
                    touched.firstName && errors.firstName
                      ? 'border-red-500/60'
                      : ''
                  }
                `}
              />
              <FieldError
                show={!!touched.firstName}
                message={errors.firstName}
              />
            </div>
            <div className="flex flex-col gap-1">
              <Label className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                <User className="h-3 w-3" />
                Last name
              </Label>
              <Input
                value={form.lastName}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  update('lastName', e.target.value)
                }
                onBlur={() => markTouched('lastName')}
                placeholder="Doe"
                className={`
                  h-8 rounded-lg text-[11px]
                  ${
                    touched.lastName && errors.lastName
                      ? 'border-red-500/60'
                      : ''
                  }
                `}
              />
              <FieldError
                show={!!touched.lastName}
                message={errors.lastName}
              />
            </div>
          </div>

          {/* BIRTHDATE */}
          <div className="flex flex-col gap-1">
            <Label className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
              <CalendarIcon className="h-3 w-3" />
              Birth date
            </Label>
            <Popover>
              <PopoverTrigger
                onBlur={() => markTouched('birthDate')}
                className={`
                  flex h-8 w-full items-center justify-start rounded-lg border
                  border-border/60 bg-background px-2.5 text-left
                  text-[11px] font-normal
                  ${form.birthDate ? '' : 'text-muted-foreground'}
                  ${
                    touched.birthDate && errors.birthDate
                      ? 'border-red-500/60'
                      : ''
                  }
                `}
              >
                <CalendarIcon className="mr-1.5 h-3.5 w-3.5" />
                {birthLabel}
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start" side="top">
                <Calendar
                  mode="single"
                  selected={form.birthDate}
                  onSelect={(d: Date | undefined) => {
                    update('birthDate', d)
                    markTouched('birthDate')
                  }}
                  captionLayout="dropdown"
                  startMonth={new Date(1900, 0)}
                  endMonth={new Date()}
                  disabled={(date: Date) =>
                    date > new Date() || date < new Date('1900-01-01')
                  }
                  initialFocus
                />
              </PopoverContent>
            </Popover>
            <FieldError show={!!touched.birthDate} message={errors.birthDate} />
          </div>

          {/* GENDER */}
          <div className="flex flex-col gap-1">
            <Label className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
              Gender
            </Label>
            <div className="grid grid-cols-2 gap-2">
              {(['man', 'woman'] as const).map((g: 'man' | 'woman') => (
                <Button
                  key={g}
                  type="button"
                  variant={form.gender === g ? 'default' : 'outline'}
                  onClick={() => {
                    update('gender', g)
                    markTouched('gender')
                  }}
                  className={`
                    h-8 rounded-lg text-[11px] font-semibold
                    active:scale-95 transition-all
                    ${
                      form.gender === g
                        ? ''
                        : touched.gender && errors.gender
                        ? 'border-red-500/60 text-muted-foreground'
                        : 'border-border/60 text-muted-foreground'
                    }
                  `}
                >
                  {g === 'man' ? 'Man' : 'Woman'}
                </Button>
              ))}
            </div>
            <FieldError show={!!touched.gender} message={errors.gender} />
          </div>
        </CardContent>
      </Card>

      {/* ---------- CRYPTO PAYMENT DIALOG ---------- */}
      <Dialog open={payOpen} onOpenChange={setPayOpen}>
        <DialogContent className="max-w-[360px] rounded-2xl border-border/60 p-4">
          <DialogHeader>
            <DialogTitle className="text-sm font-semibold">
              Complete Payment
            </DialogTitle>
            <DialogDescription className="text-[11px] text-muted-foreground">
              Pay with crypto to generate your KYC document.
            </DialogDescription>
          </DialogHeader>
          <PayService onPaid={handlePaid} />
        </DialogContent>
      </Dialog>
    </div>
  )
}

/* ---------- small helpers ---------- */

function FieldError({
  show,
  message,
}: {
  show: boolean
  message?: string
}): React.ReactElement | null {
  if (!show || !message) return null
  return (
    <p className="flex items-center gap-1 text-[9px] font-medium leading-tight text-red-500">
      <AlertCircle className="h-3 w-3 shrink-0" />
      {message}
    </p>
  )
}

function PreviewCard({
  label,
  badge,
  children,
}: {
  label: string
  badge: string
  children: React.ReactNode
}): React.ReactElement {
  return (
    <Card className="overflow-hidden border-border/60 bg-card/60">
      <div className="flex items-center justify-between px-2 pt-2 pb-1.5">
        <span className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
          {label}
        </span>
        <Badge
          variant="secondary"
          className="h-4 px-1.5 text-[8px] font-semibold"
        >
          {badge}
        </Badge>
      </div>
      <CardContent className="p-2 pt-0">{children}</CardContent>
    </Card>
  )
}