import { Button } from "@/components/ui/button"
import { AsciiField, Eyebrow, ScreenshotCarousel, Section, SectionHeading, type Screenshot } from "@/components/site"
import { projects } from "@/data/projects.generated"
import { cn } from "cn"
import craneDark from "@/assets/projects/crane-dark.jpg"
import craneLight from "@/assets/projects/crane-light.jpg"
import craneConnect from "@/assets/projects/crane-connect.jpg"
import craneTransfers from "@/assets/projects/crane-transfers.jpg"
import craneS3 from "@/assets/projects/crane-s3.jpg"
import craneTerminal from "@/assets/projects/crane-terminal.jpg"
import craneSettings from "@/assets/projects/crane-settings.jpg"

// Screenshots for the carousel on a product card, keyed by project name. Projects listed here get a wide
// card with the carousel beside the text. Every other project gets a compact text-only card.
const projectScreenshots: Record<string, Screenshot[]> = {
  Crane: [
    { light: craneLight, dark: craneDark, alt: "Crane with a local folder and an SFTP server side by side, uploading a file" },
    { src: craneConnect, alt: "The Connect to Server dialog, set up for an SFTP login" },
    { src: craneTransfers, alt: "Five files uploading to an S3 bucket in the transfers panel" },
    { src: craneS3, alt: "A local folder next to an S3 bucket" },
    { src: craneTerminal, alt: "A remote shell open next to the local folder" },
    { src: craneSettings, alt: "Crane's appearance settings" },
  ],
}

type Project = (typeof projects)[number]

function ProjectInfo({ project, className }: { project: Project; className?: string }) {
  return (
    <div className={cn("flex flex-col gap-2 p-6", className)}>
      <h3 className="text-xl font-semibold tracking-tight">{project.name}</h3>
      <p className="text-sm text-muted-foreground">{project.description}</p>
      {project.meta && <p className="font-mono text-xs text-muted-foreground">{project.meta}</p>}
      {(project.repoUrl || project.homepage) && (
        <div className="mt-auto flex flex-wrap gap-2 pt-4">
          {project.repoUrl && (
            <Button
              variant="outline"
              className="rounded-full px-4"
              nativeButton={false}
              render={<a href={project.repoUrl} target="_blank" rel="noreferrer" />}
            >
              View on GitHub
            </Button>
          )}
          {project.homepage && (
            <Button
              className="rounded-full px-4"
              nativeButton={false}
              render={<a href={project.homepage} target="_blank" rel="noreferrer" />}
            >
              Visit {new URL(project.homepage).host}
            </Button>
          )}
        </div>
      )}
    </div>
  )
}

export default function Home() {
  return (
    <>
      <div className="relative overflow-hidden border-b border-border">
        <AsciiField
          mode="drift"
          soft
          className="opacity-70 [mask-image:radial-gradient(ellipse_60%_60%_at_50%_50%,transparent_45%,black_95%)]"
        />
        <Section className="relative pt-32 pb-28 text-center">
          <Eyebrow>● framwrk · software company</Eyebrow>
          <h1 className="mx-auto mt-6 text-[clamp(40px,6.4vw,80px)] leading-[0.98] font-semibold tracking-[-0.05em] text-balance">
            We make software.
          </h1>
          <p className="mx-auto mt-7 max-w-xl text-lg text-pretty text-muted-foreground">
            Framwrk is a software company building apps and tools for macOS, iOS, and the web.
          </p>
        </Section>
      </div>

      <Section id="products" className="scroll-mt-4">
        <SectionHeading label="ls ~/framwrk" title="Our products." />
        <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => {
            const shots = projectScreenshots[project.name]
            return shots ? (
              <li
                key={project.name}
                className="grid overflow-hidden rounded-2xl border border-border bg-card grid-cols-1 sm:col-span-full lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]"
              >
                <ScreenshotCarousel shots={shots} label={`${project.name} screenshots`} />
                <ProjectInfo project={project} className="lg:justify-center lg:p-10 lg:[&>div]:mt-0" />
              </li>
            ) : (
              <li key={project.name} className="flex flex-col rounded-2xl border border-border bg-card">
                <ProjectInfo project={project} className="flex-1" />
              </li>
            )
          })}
        </ul>
      </Section>
    </>
  )
}
