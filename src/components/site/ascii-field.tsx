import { useEffect, useRef } from "react"
import { mountAsciiField, type AsciiFieldMode } from "@/lib/ascii-field"
import { cn } from "cn"

type AsciiFieldProps = {
  mode: AsciiFieldMode
  /** Use the softer ink token, for fields that sit behind text. */
  soft?: boolean
  className?: string
}

/** Decorative ASCII shader that fills its positioned parent. */
function AsciiField({ mode, soft = false, className }: AsciiFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    return mountAsciiField(canvas, {
      mode,
      inkVar: soft ? "--field-ink-soft" : "--field-ink",
      glowVar: "--field-glow",
    })
  }, [mode, soft])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className={cn("pointer-events-none absolute inset-0 size-full", className)}
    />
  )
}

export { AsciiField }
