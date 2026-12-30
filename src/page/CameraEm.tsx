import React, { useState } from 'react'
import {
  Upload,
  Loader2,
  Video,
  Monitor,
  Camera,
  Settings2,
  Wrench,
  Construction,
  Lock,
  Image as ImageIcon,
  ChevronLeft,
  ChevronRight,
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

const PLATFORMS = [
  'Advcash',
  'Airbnb',
  'Argos KYC',
  'Astro Pay',
  'Amazon',
  'Binance',
  'Bybit',
  'Coinbase',
  'Kraken',
  'Payeer',
  'Revolut',
  'Wise',
]

export default function CameraEm() {
  const [platform, setPlatform] = useState('Argos KYC')
  const [isLoading, setIsLoading] = useState(false)

  const handleAction = () => {
    if (isLoading) return
    setIsLoading(true)
    setTimeout(() => setIsLoading(false), 1200)
  }

  return (
    <div className="flex flex-col gap-3 px-3 py-3">
      {/* ---------- UNDER DEVELOPMENT BANNER ---------- */}
      <Card className="relative overflow-hidden border-amber-500/30 bg-amber-500/5">
        <div className="pointer-events-none absolute inset-0 opacity-10">
          <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-amber-500 blur-2xl" />
        </div>
        <CardContent className="flex items-start gap-2.5 p-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-500/15 text-amber-500">
            <Construction className="h-4 w-4" strokeWidth={2.4} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <p className="text-[11px] font-bold leading-tight text-amber-500">
                Camera Emulator
              </p>
              <Badge className="h-4 bg-amber-500/20 px-1.5 text-[8px] font-semibold text-amber-500 hover:bg-amber-500/20">
                <Wrench className="mr-0.5 h-2.5 w-2.5" />
                Under Development
              </Badge>
            </div>
            <p className="mt-0.5 text-[10px] leading-relaxed text-muted-foreground">
              Virtual camera setup is currently in development. Preview the
              configuration below — full functionality will be available soon.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* ---------- TOP: PLATFORM + DOCUMENTS ---------- */}
      <div className="grid grid-cols-4 gap-2">
        {/* PLATFORM */}
        <Card className="border-border/60 bg-card/60">
          <CardContent className="flex flex-col gap-2 p-2">
            <Label className="text-[9px] font-semibold uppercase tracking-wide text-muted-foreground">
              Platform for KYC
            </Label>
            <Select value={platform} onValueChange={setPlatform}>
              <SelectTrigger className="h-8 w-full rounded-lg px-2 text-[10px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="max-h-56">
                {PLATFORMS.map((p) => (
                  <SelectItem key={p} value={p} className="text-[11px]">
                    {p}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        {/* DOCUMENT UPLOAD SLOTS */}
        {[
          { label: 'Selfie Document', icon: Camera },
          { label: 'Document (Front)', icon: ImageIcon },
          { label: 'Document (Back)', icon: ImageIcon },
        ].map(({ label, icon: Icon }) => (
          <Card key={label} className="border-border/60 bg-card/60 opacity-70">
            <CardContent className="flex flex-col gap-1.5 p-2">
              <Label className="truncate text-[9px] font-semibold uppercase tracking-wide text-muted-foreground">
                {label}
              </Label>

              <div className="relative flex aspect-[3/4] w-full items-center justify-center overflow-hidden rounded-md bg-muted/40">
                <div className="flex flex-col items-center gap-0.5 text-muted-foreground/60">
                  <Icon className="h-5 w-5" strokeWidth={1.5} />
                </div>
                <div className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-muted text-muted-foreground">
                  <Lock className="h-2.5 w-2.5" />
                </div>
              </div>

              <Button
                type="button"
                size="sm"
                variant="secondary"
                disabled
                className="h-6 w-full rounded-md text-[9px] font-semibold"
              >
                <Upload className="mr-1 h-2.5 w-2.5" />
                Upload
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* ---------- LOAD / SAVE CONFIG ---------- */}
      <div className="grid grid-cols-2 gap-2">
        <Button
          type="button"
          disabled
          className="
            h-8 rounded-lg bg-emerald-600 text-[11px] font-semibold
            text-white opacity-60
          "
        >
          <Upload className="mr-1.5 h-3.5 w-3.5" />
          Load Config
        </Button>
        <Button
          type="button"
          disabled
          className="
            h-8 rounded-lg bg-blue-600 text-[11px] font-semibold
            text-white opacity-60
          "
        >
          <Settings2 className="mr-1.5 h-3.5 w-3.5" />
          Save Config
        </Button>
      </div>

      <Separator className="my-0.5" />

      {/* ---------- CREATE A VIRTUAL CAMERA ---------- */}
      <Card className="border-border/60 bg-card/60 opacity-75">
        <CardContent className="flex flex-col gap-2.5 p-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Video className="h-3.5 w-3.5 text-muted-foreground" />
              <Label className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                Create a Virtual Camera
              </Label>
            </div>

            {/* OS indicator */}
            <div className="flex items-center gap-1 text-muted-foreground">
              <ChevronLeft className="h-3 w-3" />
              <Monitor className="h-4 w-4" />
              <ChevronRight className="h-3 w-3" />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <ReadOnlyField label="Name camera" value="MSI-580LP" />
            <ReadOnlyField label="Frame Rate" value="29.9 FPS" />
            <ReadOnlyField label="Resolution" value="1080p" />
            <ReadOnlyField label="Flow Type" value="Video" />
            <ReadOnlyField label="Megapixels" value="3.0" />
            <ReadOnlyField label="Picture Mode" value="RGB" />
          </div>

          {/* ACTIONS */}
          <div className="grid grid-cols-2 gap-2 pt-0.5">
            <Button
              type="button"
              onClick={handleAction}
              disabled={true}
              className="
                h-8 rounded-lg bg-blue-600 text-[11px] font-semibold
                text-white hover:bg-blue-600/90 active:scale-95
                disabled:opacity-60 transition-all
              "
            >
              {isLoading ? (
                <span className="flex items-center gap-1.5">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Generating…
                </span>
              ) : (
                'Generate'
              )}
            </Button>

            <Button
              type="button"
              disabled
              className="
                h-8 rounded-lg bg-emerald-600 text-[11px] font-semibold
                text-white opacity-60
              "
            >
              Connect
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* ---------- FOOTER NOTE ---------- */}
      <p className="text-center text-[9px] font-medium text-muted-foreground/80">
        🚧 Virtual camera integration is coming soon. Stay tuned for updates.
      </p>
    </div>
  )
}

/* ---------- small read-only field ---------- */

function ReadOnlyField({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-[9px] font-semibold uppercase tracking-wide text-muted-foreground">
        {label}
      </span>
      <div className="flex h-7 items-center rounded-md border border-border/50 bg-muted/40 px-2">
        <span className="truncate text-[10px] font-medium text-muted-foreground">
          {value}
        </span>
      </div>
    </div>
  )
}