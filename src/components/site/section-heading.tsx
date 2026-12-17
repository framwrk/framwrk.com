import { cn } from "cn"

type SectionHeadingProps = {
  label: string
  title: string
  /** A second line, shown in the faint color. */
  subtitle?: string
  as?: "h1" | "h2"
  className?: string
}

function SectionHeading({ label, title, subtitle, as: Heading = "h2", className }: SectionHeadingProps) {
  return (
    <div className={className}>
      <p className="font-mono text-xs text-muted-foreground">{label}</p>
      <Heading className="mt-4 text-[clamp(32px,4.4vw,52px)] leading-[1.02] font-semibold tracking-[-0.04em] text-balance">
        {title}
        {subtitle && (
          <>
            <br />
            <span className="text-faint">{subtitle}</span>
          </>
        )}
      </Heading>
    </div>
  )
}

function Eyebrow({ className, ...props }: React.ComponentProps<"p">) {
  return <p className={cn("font-mono text-xs text-muted-foreground", className)} {...props} />
}

export { Eyebrow, SectionHeading }
