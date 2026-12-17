import { Button } from "@/components/ui/button"
import { toggleTheme, useTheme } from "@/lib/theme"

/** Switches between light and dark for this visit. The label names the theme it switches to. */
function ThemeToggle() {
  const next = useTheme() === "dark" ? "light" : "dark"
  return (
    <Button
      variant="outline"
      size="sm"
      className="rounded-full px-3 font-mono"
      onClick={toggleTheme}
      aria-label={`Switch to ${next} theme`}
    >
      <span aria-hidden>◐</span> {next}
    </Button>
  )
}

export { ThemeToggle }
