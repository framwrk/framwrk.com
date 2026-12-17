import { cn } from "cn"

function Section({ className, ...props }: React.ComponentProps<"section">) {
  return (
    <section
      data-slot="section"
      className={cn("mx-auto w-full max-w-6xl px-7 py-24", className)}
      {...props}
    />
  )
}

export { Section }
