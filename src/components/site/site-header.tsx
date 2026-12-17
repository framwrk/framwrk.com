import { ThemeToggle } from "./theme-toggle"
import { Link } from "react-router"
import { cn } from "cn"

const linkClass =
  "text-muted-foreground transition-colors hover:text-foreground focus-visible:text-foreground focus-visible:outline-none"

function SiteHeader({ className, ...props }: React.ComponentProps<"header">) {
  return (
    <header
      data-slot="site-header"
      className={cn("border-b border-border", className)}
      {...props}
    >
      <div className="mx-auto flex h-[68px] w-full max-w-6xl items-center justify-between gap-4 px-7 font-mono text-sm">
        <Link to="/" className="font-medium tracking-tight">
          [framwrk]
        </Link>
        <nav aria-label="Main" className="flex items-center gap-5">
          <a href="/#products" className={linkClass}>
            products
          </a>
          <a
            href="https://github.com/framwrk"
            target="_blank"
            rel="noreferrer"
            className={cn(linkClass, "max-sm:hidden")}
          >
            github ↗
          </a>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  )
}

export { SiteHeader }
