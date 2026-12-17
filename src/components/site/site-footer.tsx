import { useState } from "react"
import { cn } from "cn"

const LETTERS = [..."framwrk"]

function SiteFooter({ className, ...props }: React.ComponentProps<"footer">) {
  // The "w" starts lifted.
  const [lifted, setLifted] = useState(() => new Set([4]))

  function toggle(index: number) {
    setLifted((current) => {
      const next = new Set(current)
      if (!next.delete(index)) next.add(index)
      return next
    })
  }

  return (
    <footer
      data-slot="site-footer"
      className={cn("border-t border-border", className)}
      {...props}
    >
      <div className="mx-auto w-full max-w-6xl px-7 pt-16 pb-8">
        <div
          role="group"
          aria-label="framwrk"
          className="flex justify-center pt-8 text-[clamp(64px,15vw,200px)] leading-none font-semibold tracking-[-0.06em] select-none"
        >
          {LETTERS.map((letter, index) => (
            <button
              key={index}
              type="button"
              aria-pressed={lifted.has(index)}
              aria-label={`Lift letter ${letter}`}
              onClick={() => toggle(index)}
              className="text-wordmark transition-[translate,color] duration-300 ease-out outline-none hover:text-border focus-visible:text-border aria-pressed:-translate-y-7 aria-pressed:text-signal motion-reduce:transition-none"
            >
              {letter}
            </button>
          ))}
        </div>
        <p className="mt-6 text-center font-mono text-xs text-muted-foreground">
          Click a letter to lift it. Click again to drop it.
        </p>
        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 font-mono text-xs text-muted-foreground">
          <span>&copy; {new Date().getFullYear()} Framwrk</span>
          <div className="flex gap-5">
            <a
              href="https://github.com/framwrk"
              target="_blank"
              rel="noreferrer"
              className="hover:text-foreground"
            >
              github
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}

export { SiteFooter }
