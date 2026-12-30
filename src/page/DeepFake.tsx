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
import PayService from './PayService'

const DURATIONS = ['8 sec', '16 sec', '24 sec', '30 sec']
const ASPECT_RATIOS = ['16:9', '9:16', '1:1', '4:3']
const QUALITIES = ['HD (720p)', 'FHD (1080p)', '4K']
const CHARACTERS = ['New Character', 'Character A', 'Character B']

type DeepFakeForm = {
  photo: File | null
  photoPreview: string | null
  duration: string
  aspectRatio: string
  quality: string
  character: string
  prompt: string
}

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
      // Replace with your real generation API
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

  return (
    <div className="flex flex-col gap-3 px-3 py-3">
      {/* ---------- TOP: PHOTO + SETTINGS ---------- */}
      <div className="grid grid-cols-2 gap-2.5">
        {/* UPLOAD PHOTO */}
        <Card className="border-border/60 bg-card/60">
          <CardContent className="flex flex-col gap-2 p-2.5">
            <Label className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
              Upload a photo
            </Label>

            <div
              onClick={() => fileInputRef.current?.click()}
              className={`
                relative flex aspect-[3/4] w-full cursor-pointer
                items-center justify-center overflow-hidden
                rounded-lg bg-muted/40 transition-colors
                hover:bg-muted/60 active:scale-[0.99]
                ${errors.photo ? 'ring-1 ring-red-500/60' : ''}
              `}
            >
              {form.photoPreview ? (
                <img
                  src={form.photoPreview}
                  alt="upload"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex flex-col items-center gap-1 text-muted-foreground/60">
                  <ImageIcon className="h-7 w-7" strokeWidth={1.5} />
                  <span className="text-[10px] font-medium">Tap to upload</span>
                </div>
              )}
              <div className="absolute bottom-1.5 right-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-md">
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
                className="h-7 rounded-lg text-[10px] font-semibold"
              >
                Add
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={clearPhoto}
                disabled={!form.photo}
                className="h-7 rounded-lg text-[10px] font-semibold text-red-500 hover:text-red-500"
              >
                <Trash2 className="mr-1 h-3 w-3" />
                Clear
              </Button>
            </div>

            <Button
              type="button"
              size="sm"
              disabled={!form.photo}
              className="h-7 w-full rounded-lg bg-blue-600 text-[10px] font-semibold text-white hover:bg-blue-600/90 active:scale-95"
            >
              <Save className="mr-1 h-3 w-3" />
              Save Character
            </Button>

            {errors.photo && (
              <p className="flex items-center gap-1 text-[9px] font-medium text-red-500">
                <AlertCircle className="h-3 w-3" />
                {errors.photo}
              </p>
            )}
          </CardContent>
        </Card>

        {/* SETTINGS */}
        <Card className="border-border/60 bg-card/60">
          <CardContent className="flex flex-col gap-2 p-2.5">
            <Label className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
              Settings
            </Label>

            <SettingRow label="Duration">
              <Select
                value={form.duration}
                onValueChange={(v) => update('duration', v)}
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

            <SettingRow label="Aspect Ratio">
              <Select
                value={form.aspectRatio}
                onValueChange={(v) => update('aspectRatio', v)}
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

            <SettingRow label="Video quality">
              <Select
                value={form.quality}
                onValueChange={(v) => update('quality', v)}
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

            <SettingRow label="Character">
              <Select
                value={form.character}
                onValueChange={(v) => update('character', v)}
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
      <Card className="border-border/60 bg-card/60">
        <CardContent className="flex flex-col gap-1.5 p-2.5">
          <Label className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
            Prompt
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
            <p className="flex items-center gap-1 text-[9px] font-medium text-red-500">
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
      <div className="grid grid-cols-2 gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => setIsGenerated(false)}
          disabled={!isGenerated}
          className="h-9 rounded-lg text-xs font-semibold active:scale-95"
        >
          <Wand2 className="mr-1.5 h-3.5 w-3.5" />
          Remake
        </Button>

        <Button
          type="button"
          onClick={handleGenerateClick}
          disabled={!canGenerate || isGenerating}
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
              Generate AI
            </span>
          )}
        </Button>
      </div>

      {/* ---------- RESULT PLACEHOLDER ---------- */}
      {isGenerated && (
        <>
          <Separator />
          <Card className="border-emerald-600/30 bg-emerald-600/5">
            <CardContent className="flex items-center justify-between gap-2 p-3">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600/15 text-emerald-600">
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
              <Badge className="h-5 bg-emerald-600/15 text-[9px] font-semibold text-emerald-600 hover:bg-emerald-600/15">
                Ready
              </Badge>
            </CardContent>
          </Card>
        </>
      )}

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
          <PayService onPaid={handlePaid} />
        </DialogContent>
      </Dialog>
    </div>
  )
}

/* ---------- small row helper ---------- */

function SettingRow({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="text-[10px] font-medium text-muted-foreground">
        {label}
      </span>
      {children}
    </div>
  )
} 