import { useEffect, useState } from "react"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel"

// A slide is one image, or a light and a dark image that follow the site theme.
export type Screenshot = { alt: string } & ({ src: string } | { light: string; dark: string })

// Screenshots are the app window on a backdrop, 1670 by 1130, and fill the slide edge to edge.
// How long each slide shows before the carousel moves on by itself.
const AUTOPLAY_MS = 5000

const imageProps = { width: 1670, height: 1130, loading: "lazy" } as const

function ScreenshotImage({ shot }: { shot: Screenshot }) {
  if ("src" in shot) return <img {...imageProps} src={shot.src} alt={shot.alt} className="size-full object-cover" />
  // Both images are lazy, so the hidden one for the other theme is not downloaded.
  return (
    <>
      <img {...imageProps} src={shot.light} alt={shot.alt} className="size-full object-cover dark:hidden" />
      <img {...imageProps} src={shot.dark} alt={shot.alt} className="hidden size-full object-cover dark:block" />
    </>
  )
}

export function ScreenshotCarousel({ shots, label, className }: { shots: Screenshot[]; label: string; className?: string }) {
  const [api, setApi] = useState<CarouselApi>()
  const [current, setCurrent] = useState(0)
  // Hovering or focusing the carousel pauses it. Using it (a click, a swipe, or a key) stops it for good.
  const [paused, setPaused] = useState(false)
  const [stopped, setStopped] = useState(false)

  useEffect(() => {
    if (!api) return
    const onSelect = () => setCurrent(api.selectedScrollSnap())
    onSelect()
    api.on("select", onSelect).on("reInit", onSelect)
    return () => {
      api.off("select", onSelect).off("reInit", onSelect)
    }
  }, [api])

  useEffect(() => {
    if (!api || paused || stopped || shots.length < 2) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    // `current` is a dependency so the timer restarts after every slide change. It skips ticks while the tab is hidden.
    const timer = window.setInterval(() => {
      if (!document.hidden) api.scrollNext()
    }, AUTOPLAY_MS)
    return () => window.clearInterval(timer)
  }, [api, paused, stopped, current, shots.length])

  const stop = () => setStopped(true)

  return (
    <Carousel
      setApi={setApi}
      opts={{ loop: true }}
      aria-label={label}
      className={className}
      onPointerDown={stop}
      onKeyDown={stop}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false)
      }}
    >
      <CarouselContent>
        {shots.map((shot, index) => (
          <CarouselItem key={shot.alt} aria-label={`${index + 1} of ${shots.length}`}>
            <div className="aspect-[167/113]">
              <ScreenshotImage shot={shot} />
            </div>
          </CarouselItem>
        ))}
      </CarouselContent>
      <CarouselPrevious className="left-3 rounded-full bg-background/80 backdrop-blur-sm" />
      <CarouselNext className="right-3 rounded-full bg-background/80 backdrop-blur-sm" />
      <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 rounded-full bg-background/80 px-1 backdrop-blur-sm">
        {shots.map((shot, index) => (
          <button
            key={shot.alt}
            type="button"
            aria-label={`Show screenshot ${index + 1}`}
            aria-current={index === current}
            onClick={() => api?.scrollTo(index)}
            className="group/dot p-1.5"
          >
            <span className="block size-1.5 rounded-full bg-foreground/25 transition-colors group-aria-current/dot:bg-foreground" />
          </button>
        ))}
      </div>
    </Carousel>
  )
}
