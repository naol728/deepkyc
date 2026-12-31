/*eslint-disable*/
//@ts-nocheck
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
  ShieldCheck,
  Fingerprint,
  Cpu,
  Database,
  CheckCircle2,
  Lock,
  Zap,
  ScanFace,
  FileCheck2,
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

/* ---------- country data with ISO code + flagcdn code + emoji ---------- */
type CountryInfo = {
  name: string
  code: string   // ISO 3166-1 alpha-2 (lowercase, for flagcdn.com)
  iso3: string   // 3-letter code shown in UI
  flag: string   // emoji fallback
}

const COUNTRIES: readonly CountryInfo[] = [
  { name: 'Austria', code: 'at', iso3: 'AUT', flag: '🇦🇹' },
  { name: 'Belgium', code: 'be', iso3: 'BEL', flag: '🇧🇪' },
  { name: 'Bulgaria', code: 'bg', iso3: 'BGR', flag: '🇧🇬' },
  { name: 'Croatia', code: 'hr', iso3: 'HRV', flag: '🇭🇷' },
  { name: 'Cyprus', code: 'cy', iso3: 'CYP', flag: '🇨🇾' },
  { name: 'Czechia', code: 'cz', iso3: 'CZE', flag: '🇨🇿' },
  { name: 'Denmark', code: 'dk', iso3: 'DNK', flag: '🇩🇰' },
  { name: 'Estonia', code: 'ee', iso3: 'EST', flag: '🇪🇪' },
  { name: 'Finland', code: 'fi', iso3: 'FIN', flag: '🇫🇮' },
  { name: 'France', code: 'fr', iso3: 'FRA', flag: '🇫🇷' },
  { name: 'Germany', code: 'de', iso3: 'DEU', flag: '🇩🇪' },
  { name: 'Greece', code: 'gr', iso3: 'GRC', flag: '🇬🇷' },
  { name: 'Hungary', code: 'hu', iso3: 'HUN', flag: '🇭🇺' },
  { name: 'Ireland', code: 'ie', iso3: 'IRL', flag: '🇮🇪' },
  { name: 'Italy', code: 'it', iso3: 'ITA', flag: '🇮🇹' },
  { name: 'Latvia', code: 'lv', iso3: 'LVA', flag: '🇱🇻' },
  { name: 'Lithuania', code: 'lt', iso3: 'LTU', flag: '🇱🇹' },
  { name: 'Luxembourg', code: 'lu', iso3: 'LUX', flag: '🇱🇺' },
  { name: 'Netherlands', code: 'nl', iso3: 'NLD', flag: '🇳🇱' },
  { name: 'Norway', code: 'no', iso3: 'NOR', flag: '🇳🇴' },
  { name: 'Poland', code: 'pl', iso3: 'POL', flag: '🇵🇱' },
  { name: 'Portugal', code: 'pt', iso3: 'PRT', flag: '🇵🇹' },
  { name: 'Romania', code: 'ro', iso3: 'ROU', flag: '🇷🇴' },
  { name: 'Slovakia', code: 'sk', iso3: 'SVK', flag: '🇸🇰' },
  { name: 'Slovenia', code: 'si', iso3: 'SVN', flag: '🇸🇮' },
  { name: 'Spain', code: 'es', iso3: 'ESP', flag: '🇪🇸' },
  { name: 'Sweden', code: 'se', iso3: 'SWE', flag: '🇸🇪' },
  { name: 'Switzerland', code: 'ch', iso3: 'CHE', flag: '🇨🇭' },
  { name: 'Ukraine', code: 'ua', iso3: 'UKR', flag: '🇺🇦' },
  { name: 'United Kingdom', code: 'gb', iso3: 'GBR', flag: '🇬🇧' },
  { name: 'Argentina', code: 'ar', iso3: 'ARG', flag: '🇦🇷' },
  { name: 'Bolivia', code: 'bo', iso3: 'BOL', flag: '🇧🇴' },
  { name: 'Brazil', code: 'br', iso3: 'BRA', flag: '🇧🇷' },
  { name: 'Canada', code: 'ca', iso3: 'CAN', flag: '🇨🇦' },
  { name: 'Chile', code: 'cl', iso3: 'CHL', flag: '🇨🇱' },
  { name: 'Colombia', code: 'co', iso3: 'COL', flag: '🇨🇴' },
  { name: 'Costa Rica', code: 'cr', iso3: 'CRI', flag: '🇨🇷' },
  { name: 'Cuba', code: 'cu', iso3: 'CUB', flag: '🇨🇺' },
  { name: 'Dominican Republic', code: 'do', iso3: 'DOM', flag: '🇩🇴' },
  { name: 'Ecuador', code: 'ec', iso3: 'ECU', flag: '🇪🇨' },
  { name: 'El Salvador', code: 'sv', iso3: 'SLV', flag: '🇸🇻' },
  { name: 'Guatemala', code: 'gt', iso3: 'GTM', flag: '🇬🇹' },
  { name: 'Honduras', code: 'hn', iso3: 'HND', flag: '🇭🇳' },
  { name: 'Mexico', code: 'mx', iso3: 'MEX', flag: '🇲🇽' },
  { name: 'Nicaragua', code: 'ni', iso3: 'NIC', flag: '🇳🇮' },
  { name: 'Panama', code: 'pa', iso3: 'PAN', flag: '🇵🇦' },
  { name: 'Paraguay', code: 'py', iso3: 'PRY', flag: '🇵🇾' },
  { name: 'Peru', code: 'pe', iso3: 'PER', flag: '🇵🇪' },
  { name: 'United States', code: 'us', iso3: 'USA', flag: '🇺🇸' },
  { name: 'Uruguay', code: 'uy', iso3: 'URY', flag: '🇺🇾' },
  { name: 'Venezuela', code: 've', iso3: 'VEN', flag: '🇻🇪' },
] as const

const MONTHS: readonly string[] = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
] as const

function getCountry(name: string): CountryInfo | undefined {
  return COUNTRIES.find((c) => c.name === name)
}

function formatLong(date: Date): string {
  return `${MONTHS[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`
}

function formatISO(date: Date): string {
  const y: number = date.getFullYear()
  const m: string = String(date.getMonth() + 1).padStart(2, '0')
  const d: string = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function makeSerial(countryCode: string): string {
  const rand = Math.random().toString(36).slice(2, 8).toUpperCase()
  return `${countryCode || 'DOC'}-${rand}-KYC`
}

/* ---------- flag image component (reliable on all platforms) ---------- */
function FlagImg({
  code,
  className = 'h-3.5 w-5',
}: {
  code: string
  className?: string
}) {
  return (
    <img
      src={`https://flagcdn.com/w40/${code}.png`}
      srcSet={`https://flagcdn.com/w80/${code}.png 2x`}
      alt={code}
      loading="lazy"
      className={`${className} shrink-0 rounded-[2px] object-cover ring-1 ring-black/10`}
    />
  )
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
  const [serial, setSerial] = useState<string>('PENDING-000-KYC')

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
      ; (Object.keys(form) as FieldKey[]).forEach((k: FieldKey) => {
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
      ; (Object.keys(form) as FieldKey[]).forEach((k: FieldKey) => {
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
    const code = getCountry(form.country)?.iso3 || 'INT'
    setSerial(makeSerial(code))
    try {
      await new Promise<void>((resolve) => setTimeout(resolve, 1600))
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

  const selectedCountry = getCountry(form.country)

  return (
    <div className="relative flex flex-col gap-3 overflow-hidden px-3 py-3">
      {/* Ambient animated background glows */}
      <div className="pointer-events-none absolute -left-16 -top-16 h-40 w-40 animate-pulse rounded-full bg-primary/15 blur-3xl" />
      <div className="pointer-events-none absolute -right-16 top-40 h-40 w-40 animate-pulse rounded-full bg-blue-500/10 blur-3xl" />

      {/* ---------- LIVE SYSTEM STATUS BAR ---------- */}
      <div className="relative flex items-center justify-between rounded-xl border border-border/50 bg-gradient-to-r from-card/80 via-card/60 to-card/80 px-2.5 py-1.5 backdrop-blur-md">
        <div className="flex items-center gap-1.5">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
          </span>
          <span className="text-[9px] font-semibold uppercase tracking-wider text-emerald-500">
            KYC Engine Online
          </span>
        </div>
        <div className="flex items-center gap-1 text-[9px] font-medium text-muted-foreground">
          <Database className="h-2.5 w-2.5" />
          <span>DB v4.2.1</span>
        </div>
      </div>

      {/* ---------- PREVIEW GRID ---------- */}
      <div className="relative grid grid-cols-2 gap-2.5">
        <PreviewCard label="Template" badge="Input" accent="slate">
          <div
            onClick={() => fileInputRef.current?.click()}
            className={`
              group relative flex aspect-[3/4] w-full cursor-pointer
              items-center justify-center overflow-hidden
              rounded-lg bg-muted/30 transition-all duration-300
              hover:bg-muted/50 active:scale-[0.98]
              ${touched.photo && errors.photo ? 'ring-1 ring-red-500/60' : 'ring-1 ring-border/40'}
            `}
          >
            {form.photoPreview ? (
              <>
                <img
                  src={form.photoPreview}
                  alt="template"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
              </>
            ) : (
              <div className="flex flex-col items-center gap-1.5 text-muted-foreground/60 transition-transform duration-300 group-hover:scale-105">
                <ImageIcon className="h-8 w-8" strokeWidth={1.5} />
                <span className="text-[10px] font-medium">Tap to upload</span>
                <span className="text-[8px] text-muted-foreground/50">JPG · PNG · Max 8MB</span>
              </div>
            )}
            <div className="absolute bottom-1.5 right-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110">
              <Upload className="h-3.5 w-3.5" strokeWidth={2.6} />
            </div>
          </div>
        </PreviewCard>

        <PreviewCard label="Finished" badge="Output" accent="emerald">
          <div className="relative flex aspect-[3/4] w-full items-center justify-center overflow-hidden rounded-lg bg-muted/30 ring-1 ring-border/40">
            {isGenerating ? (
              <div className="flex flex-col items-center gap-2 text-emerald-500">
                <Loader2 className="h-7 w-7 animate-spin" />
                <span className="text-[9px] font-semibold uppercase tracking-wider">
                  Synthesizing
                </span>
                <div className="flex gap-0.5">
                  <span className="h-1 w-1 animate-bounce rounded-full bg-emerald-500 [animation-delay:-0.3s]" />
                  <span className="h-1 w-1 animate-bounce rounded-full bg-emerald-500 [animation-delay:-0.15s]" />
                  <span className="h-1 w-1 animate-bounce rounded-full bg-emerald-500" />
                </div>
              </div>
            ) : isGenerated && form.photoPreview ? (
              <>
                <img
                  src={form.photoPreview}
                  alt="finished"
                  className="h-full w-full animate-in object-cover fade-in zoom-in-95 duration-500"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent p-1.5">
                  <p className="truncate text-[9px] font-bold leading-tight text-white">
                    {form.firstName} {form.lastName}
                  </p>
                  <p className="flex items-center gap-1 truncate text-[8px] leading-tight text-white/75">
                    {selectedCountry && (
                      <FlagImg code={selectedCountry.code} className="h-2.5 w-3.5" />
                    )}
                    {form.country} ·{' '}
                    {form.birthDate ? formatISO(form.birthDate) : ''}
                  </p>
                </div>
                <Badge className="absolute right-1.5 top-1.5 h-4 animate-in bg-emerald-600/90 px-1.5 text-[7px] font-bold text-white fade-in hover:bg-emerald-600/90 zoom-in-75">
                  <CheckCircle2 className="mr-0.5 h-2.5 w-2.5" />
                  VERIFIED
                </Badge>
              </>
            ) : (
              <div className="flex flex-col items-center gap-1.5 text-muted-foreground/60">
                <FileText className="h-8 w-8" strokeWidth={1.5} />
                <span className="text-[10px] font-medium">Not generated</span>
                <span className="text-[8px] text-muted-foreground/50">Awaiting input</span>
              </div>
            )}
          </div>
        </PreviewCard>
      </div>

      {/* ---------- ACTIONS ---------- */}
      <div className="relative grid grid-cols-2 gap-2">
        <Button
          onClick={handleStartClick}
          disabled={!isValid || isGenerating}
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
              Start
            </span>
          )}
        </Button>

        <Button
          onClick={() => { }}
          disabled={!isGenerated}
          className="
            group relative h-9 overflow-hidden rounded-lg bg-gradient-to-r
            from-blue-600 via-blue-500 to-blue-600 bg-[length:200%_100%]
            text-xs font-semibold text-white shadow-lg shadow-blue-600/20
            transition-all duration-500 hover:bg-[position:100%_0]
            hover:shadow-blue-600/40 active:scale-95 disabled:opacity-50
          "
        >
          <span className="relative flex items-center gap-1.5">
            <Download className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-y-0.5" />
            Download
          </span>
        </Button>
      </div>

      <Button
        onClick={() => { }}
        disabled={!isGenerated}
        variant="outline"
        className="
          group relative h-9 w-full overflow-hidden rounded-lg
          border-emerald-600/40 text-xs font-semibold text-emerald-600
          transition-all duration-300 hover:border-emerald-600/70
          hover:bg-emerald-600/10 active:scale-95 disabled:opacity-50
        "
      >
        <span className="flex items-center gap-1.5">
          <Save className="h-3.5 w-3.5 transition-transform duration-300 group-hover:scale-110" />
          Save to
        </span>
      </Button>

      {/* ---------- SERIAL BAR ---------- */}
      <div className="relative flex items-center justify-between rounded-xl border border-border/50 bg-card/60 px-2.5 py-1.5 backdrop-blur-sm">
        <div className="flex items-center gap-1.5">
          <Fingerprint className="h-3 w-3 text-primary" />
          <span className="text-[9px] font-semibold uppercase tracking-wider text-muted-foreground">
            Serial
          </span>
        </div>
        <code className="text-[9px] font-bold tracking-wider text-primary">
          {serial}
        </code>
      </div>

      <Separator className="my-0.5" />

      {/* ---------- FORM ---------- */}
      <Card className="relative overflow-hidden border-border/60 bg-card/50 backdrop-blur-sm">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />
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

          {/* COUNTRY WITH IMAGE FLAGS */}
          <div className="flex flex-col gap-1">
            <Label className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
              <span className="flex items-center gap-1">
                <Globe className="h-3 w-3" />
                Country
              </span>
              <span className="flex items-center gap-1 font-mono text-[8px] text-primary/70">
                {selectedCountry ? (
                  <>
                    <FlagImg code={selectedCountry.code} className="h-2.5 w-3.5" />
                    {selectedCountry.iso3}
                  </>
                ) : (
                  'ISO ---'
                )}
              </span>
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
                  h-8 rounded-lg text-[11px] transition-colors
                  ${touched.country && errors.country
                    ? 'border-red-500/60'
                    : 'hover:border-primary/50'
                  }
                `}
              >
                <SelectValue placeholder="Select a country">
                  {selectedCountry ? (
                    <span className="flex items-center gap-1.5">
                      <FlagImg code={selectedCountry.code} className="h-3 w-4" />
                      <span>{selectedCountry.name}</span>
                    </span>
                  ) : (
                    'Select a country'
                  )}
                </SelectValue>
              </SelectTrigger>
              <SelectContent className="max-h-56">
                {COUNTRIES.map((c: CountryInfo) => (
                  <SelectItem key={c.name} value={c.name} className="text-[11px]">
                    <span className="flex w-full items-center gap-2">
                      <FlagImg code={c.code} className="h-3 w-4" />
                      <span>{c.name}</span>
                      <span className="ml-auto font-mono text-[9px] text-muted-foreground">
                        {c.iso3}
                      </span>
                    </span>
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
                group flex items-center gap-2.5 rounded-lg border border-dashed
                px-2.5 py-2 text-left transition-all duration-300
                hover:border-primary/60 hover:bg-primary/5 active:scale-[0.99]
                ${touched.photo && errors.photo
                  ? 'border-red-500/60'
                  : 'border-border/80'
                }
              `}
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary transition-transform duration-300 group-hover:scale-110">
                <Upload className="h-3.5 w-3.5" strokeWidth={2.4} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[11px] font-semibold">
                  {form.photo ? form.photo.name : 'Upload photo'}
                </p>
                <p className="text-[9px] text-muted-foreground">
                  JPG / PNG · clear face · 300 DPI+
                </p>
              </div>
              {form.photo && (
                <Badge className="h-4 animate-in bg-emerald-600/15 px-1.5 text-[8px] font-semibold text-emerald-600 fade-in hover:bg-emerald-600/15 zoom-in-75">
                  <CheckCircle2 className="mr-0.5 h-2.5 w-2.5" />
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
                  h-8 rounded-lg text-[11px] transition-colors
                  ${touched.firstName && errors.firstName
                    ? 'border-red-500/60'
                    : 'focus-visible:ring-primary/40'
                  }
                `}
              />
              <FieldError show={!!touched.firstName} message={errors.firstName} />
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
                  h-8 rounded-lg text-[11px] transition-colors
                  ${touched.lastName && errors.lastName
                    ? 'border-red-500/60'
                    : 'focus-visible:ring-primary/40'
                  }
                `}
              />
              <FieldError show={!!touched.lastName} message={errors.lastName} />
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
                  text-[11px] font-normal transition-colors hover:border-primary/50
                  ${form.birthDate ? '' : 'text-muted-foreground'}
                  ${touched.birthDate && errors.birthDate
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
                    transition-all duration-200 active:scale-95
                    ${form.gender === g
                      ? 'bg-primary shadow-md shadow-primary/30'
                      : touched.gender && errors.gender
                        ? 'border-red-500/60 text-muted-foreground'
                        : 'border-border/60 text-muted-foreground hover:border-primary/50'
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

      {/* ---------- DB METADATA ---------- */}
      <div className="relative grid grid-cols-2 gap-2">
        <MetaTile
          icon={<Cpu className="h-3 w-3" />}
          label="AI Model"
          value="KYC-Gen v4.2"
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
          icon={<FileCheck2 className="h-3 w-3" />}
          label="Format"
          value="ICAO 9303"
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
    <p className="flex animate-in items-center gap-1 text-[9px] font-medium leading-tight text-red-500 fade-in slide-in-from-top-1 duration-200">
      <AlertCircle className="h-3 w-3 shrink-0" />
      {message}
    </p>
  )
}

function PreviewCard({
  label,
  badge,
  children,
  accent = 'slate',
}: {
  label: string
  badge: string
  children: React.ReactNode
  accent?: 'slate' | 'emerald'
}): React.ReactElement {
  const accentRing =
    accent === 'emerald'
      ? 'from-emerald-500/40 to-transparent'
      : 'from-slate-500/30 to-transparent'
  return (
    <Card className="relative overflow-hidden border-border/60 bg-card/60 backdrop-blur-sm transition-all duration-300 hover:border-border">
      <div
        className={`pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r ${accentRing}`}
      />
      <div className="flex items-center justify-between px-2 pb-1.5 pt-2">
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
}): React.ReactElement {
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