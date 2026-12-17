import { H1, H2, P, Ul } from "@/components/typography"
import { Section } from "@/components/site"

export default function About() {
  return (
    <>
      <Section className="py-16">
        <H1>About Framwrk</H1>
        <P className="mt-4">
          Framwrk is a software company that builds free, open-source tools
          for people who work on the command line and care about their
          machines. Our projects are small and opinionated. Each one does a
          single job without getting in your way or phoning home.
        </P>
      </Section>

      <Section>
        <H2>Our mission</H2>
        <P className="mt-4">
          We build focused, honest software that respects the people who use
          it, without telemetry, lock-in, or bloat.
        </P>
      </Section>

      <Section>
        <H2>Our values</H2>
        <Ul className="mt-4">
          <li>
            Small, verified changes hold up better than big bets that break.
          </li>
          <li>
            We choose sensible defaults that are easy to override and avoid
            hidden behavior.
          </li>
          <li>
            Every project we release is open source, so you can read and audit
            the code or build it yourself.
          </li>
        </Ul>
      </Section>
    </>
  )
}
