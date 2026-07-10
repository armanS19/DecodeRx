import Link from "next/link";
import HeroDemo from "@/components/marketing/HeroDemo";

function Wordmark() {
  return (
    <span className="flex items-center gap-2 font-display text-xl font-bold tracking-tight">
      <span
        aria-hidden
        className="inline-block h-3 w-3 rotate-45 rounded-[3px] bg-signal"
      />
      Decode&nbsp;Rx
    </span>
  );
}

const STEPS = [
  {
    n: "1",
    title: "Listen",
    body: "Set your phone or laptop on the table and press start. Decode Rx listens through the microphone — nothing is recorded or stored.",
  },
  {
    n: "2",
    title: "Caption",
    body: "Every sentence appears as live text within a couple of seconds, in large, hyperlegible type built for reading at a glance.",
  },
  {
    n: "3",
    title: "Decode",
    body: "Medical jargon is spotted as it’s spoken and translated into one plain-English sentence — while your doctor is still talking.",
  },
];

export default function Home() {
  return (
    <>
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <Wordmark />
        <nav className="flex items-center gap-6">
          <a
            href="#how-it-works"
            className="hidden text-sm font-bold text-spruce/80 hover:text-spruce sm:block"
          >
            How it works
          </a>
          <Link
            href="/session"
            className="rounded-full bg-verdigris px-5 py-2.5 text-sm font-bold text-chalk transition-colors hover:bg-verdigris-deep"
          >
            Try it live
          </Link>
        </nav>
      </header>

      <main>
        {/* Hero */}
        <section className="mx-auto grid max-w-6xl items-center gap-12 px-6 pb-20 pt-10 lg:grid-cols-2 lg:gap-16 lg:pt-16">
          <div>
            <h1 className="font-display text-5xl font-bold leading-[1.05] tracking-tight sm:text-6xl">
              Your appointment, in{" "}
              <span className="text-verdigris">plain English</span>.
            </h1>
            <p className="mt-6 max-w-xl text-xl leading-relaxed text-spruce/85">
              Live captions for medical visits that catch clinical jargon and
              translate it on the spot — so you can follow every word instead
              of nodding along and googling in the parking lot.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/session"
                className="rounded-full bg-verdigris px-7 py-3.5 text-lg font-bold text-chalk shadow-lg shadow-verdigris/25 transition-colors hover:bg-verdigris-deep"
              >
                Start a live session
              </Link>
              <a
                href="#how-it-works"
                className="text-lg font-bold text-verdigris underline decoration-2 underline-offset-4 hover:text-verdigris-deep"
              >
                See how it works
              </a>
            </div>
            <p className="mt-6 text-sm text-spruce/60">
              Free prototype · works in your browser · no account needed
            </p>
          </div>
          <HeroDemo />
        </section>

        {/* How it works */}
        <section
          id="how-it-works"
          className="bg-eucalyptus/60 py-20"
          aria-labelledby="how-heading"
        >
          <div className="mx-auto max-w-6xl px-6">
            <h2
              id="how-heading"
              className="font-display text-3xl font-bold tracking-tight sm:text-4xl"
            >
              How it works
            </h2>
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {STEPS.map((s) => (
                <div
                  key={s.n}
                  className="rounded-2xl bg-chalk p-7 ring-1 ring-spruce/10"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-spruce font-display text-lg font-bold text-chalk">
                    {s.n}
                  </div>
                  <h3 className="mt-4 font-display text-2xl font-bold">
                    {s.title}
                  </h3>
                  <p className="mt-2 leading-relaxed text-spruce/85">{s.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Honesty / access strip */}
        <section className="bg-spruce py-16 text-chalk">
          <div className="mx-auto grid max-w-6xl gap-10 px-6 md:grid-cols-3">
            <div>
              <h3 className="font-display text-xl font-bold text-eucalyptus">
                Built for access
              </h3>
              <p className="mt-2 leading-relaxed text-chalk/85">
                Designed with Deaf and hard-of-hearing patients in mind: large
                hyperlegible type, high contrast, and full keyboard support.
              </p>
            </div>
            <div>
              <h3 className="font-display text-xl font-bold text-eucalyptus">
                Nothing is stored
              </h3>
              <p className="mt-2 leading-relaxed text-chalk/85">
                Audio is processed in memory and discarded the moment it’s
                transcribed. No recordings, no accounts, no history kept.
              </p>
            </div>
            <div>
              <h3 className="font-display text-xl font-bold text-eucalyptus">
                Not medical advice
              </h3>
              <p className="mt-2 leading-relaxed text-chalk/85">
                Decode Rx helps you follow the conversation. It never
                diagnoses, recommends, or replaces what your clinician tells
                you.
              </p>
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="mx-auto max-w-6xl px-6 py-20 text-center">
          <h2 className="mx-auto max-w-2xl font-display text-3xl font-bold tracking-tight sm:text-4xl">
            The next thing your doctor says shouldn’t need a translator.
            <span className="text-verdigris"> Until it doesn’t, use this one.</span>
          </h2>
          <Link
            href="/session"
            className="mt-8 inline-block rounded-full bg-verdigris px-8 py-4 text-lg font-bold text-chalk shadow-lg shadow-verdigris/25 transition-colors hover:bg-verdigris-deep"
          >
            Start a live session
          </Link>
        </section>
      </main>

      <footer className="bg-spruce py-10 text-sm text-chalk/70">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-6 sm:flex-row sm:items-center sm:justify-between">
          <Wordmark />
          <p className="max-w-xl leading-relaxed">
            Decode Rx is a student prototype, not a medical device. It is not
            HIPAA-compliant — please don’t use it with real patient
            information. Transcriptions can contain errors.
          </p>
        </div>
      </footer>
    </>
  );
}
