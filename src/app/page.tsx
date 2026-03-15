import Link from "next/link";

const features = [
  {
    title: "Job Management",
    description:
      "Create, update, and manage job postings with required skills, experience level, and descriptions. Control job status and role-based visibility with candidate-job mapping.",
    icon: (
      <svg className="size-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
      </svg>
    ),
  },
  {
    title: "Candidate Management",
    description:
      "Manage candidate profiles, upload and parse resumes, and track hiring progress. Keep interview history and status in one place.",
    icon: (
      <svg className="size-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
      </svg>
    ),
  },
  {
    title: "Interview Scheduling",
    description:
      "Schedule time slots, assign interviewers, and reschedule with ease. Automated notifications keep everyone aligned.",
    icon: (
      <svg className="size-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </svg>
    ),
  },
  {
    title: "Video Interview System",
    description:
      "WebRTC-based video interviews with peer-to-peer calls, screen sharing, in-call chat, and optional recording support.",
    icon: (
      <svg className="size-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
      </svg>
    ),
  },
  {
    title: "Assessment & Evaluation",
    description:
      "Coding assessments, multiple-choice and subjective questions. Interviewers evaluate candidates with real-time answer tracking.",
    icon: (
      <svg className="size-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
      </svg>
    ),
  },
  {
    title: "Role-Based Access Control",
    description:
      "Secure RBAC for Admin, Recruiter, Interviewer, and Candidate. Each role has specific permissions across the platform.",
    icon: (
      <svg className="size-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
      </svg>
    ),
  },
];

const highlights = [
  {
    title: "Microservices architecture",
    text: "Services communicate via REST and discover each other with Eureka. Independently deployable and scalable.",
  },
  {
    title: "Security first",
    text: "JWT-based stateless authentication and role-based access across all services.",
  },
  {
    title: "Built for scale",
    text: "Horizontal scaling and fault isolation so the system stays resilient as you grow.",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link
            href="/"
            className="font-display text-xl font-bold tracking-tight text-white hover:text-cyan-400 transition-colors"
          >
            HireFlow
          </Link>
          <nav className="flex items-center gap-6">
            <a
              href="#features"
              className="text-sm text-slate-400 hover:text-white transition-colors"
            >
              Features
            </a>
            <a
              href="#architecture"
              className="text-sm text-slate-400 hover:text-white transition-colors"
            >
              Architecture
            </a>
            <Link
              href="/login"
              className="rounded-full bg-cyan-500 px-4 py-2 text-sm font-medium text-slate-950 hover:bg-cyan-400 transition-colors"
            >
              Get started
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="relative pt-32 pb-24 sm:pt-40 sm:pb-32">
        <div
          className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_-20%,rgba(34,211,238,0.15),transparent)]"
          aria-hidden
        />
        <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
          <p className="font-display text-sm font-semibold uppercase tracking-widest text-cyan-400">
            Talent Acquisition & Interview Management
          </p>
          <h1 className="mt-4 font-display text-4xl font-bold tracking-tight text-white sm:text-5xl md:text-6xl">
            Streamline hiring from job post to offer.
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-slate-400 leading-relaxed">
            Manage job postings, candidates, interview scheduling, and assessments in one platform.
            WebRTC video interviews, RBAC, and a microservices backend built for scale.
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            <Link
              href="/login"
              className="inline-flex items-center rounded-full bg-cyan-500 px-6 py-3 text-base font-medium text-slate-950 hover:bg-cyan-400 transition-colors"
            >
              Get started
            </Link>
            <a
              href="#features"
              className="inline-flex items-center rounded-full border border-slate-600 px-6 py-3 text-base font-medium text-slate-300 hover:border-slate-500 hover:text-white transition-colors"
            >
              See features
            </a>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="border-t border-slate-800/80 py-24 sm:py-32">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="text-center">
            <h2 className="font-display text-3xl font-bold text-white sm:text-4xl">
              Everything you need to hire better
            </h2>
            <p className="mt-4 max-w-2xl mx-auto text-slate-400 leading-relaxed">
              From job creation to candidate evaluation—all in a single, secure platform.
            </p>
          </div>
          <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6 transition-colors hover:border-slate-700 hover:bg-slate-900/80"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-400">
                  {feature.icon}
                </div>
                <h3 className="mt-4 font-display text-lg font-semibold text-white">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm text-slate-400 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Architecture */}
      <section id="architecture" className="border-t border-slate-800/80 py-24 sm:py-32">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
            <div>
              <h2 className="font-display text-3xl font-bold text-white sm:text-4xl">
                Built for scale and reliability
              </h2>
              <p className="mt-4 text-slate-400 leading-relaxed">
                HireFlow uses a microservices architecture with an API gateway, discovery service, and
                dedicated services for auth, jobs, candidates, and interviews. Each service can be
                deployed and scaled independently.
              </p>
              <ul className="mt-8 space-y-6 list-none p-0">
                {highlights.map((item) => (
                  <li key={item.title} className="flex gap-4">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-cyan-500/20 text-cyan-400">
                      <svg
                        className="size-3.5"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                        aria-hidden
                      >
                        <path
                          fillRule="evenodd"
                          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </span>
                    <div>
                      <span className="font-medium text-white">{item.title}</span>
                      <span className="mt-1 block text-sm text-slate-400 leading-relaxed">
                        {item.text}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6 sm:p-8">
              <h3 className="font-display text-lg font-semibold text-white">
                Technology stack
              </h3>
              <dl className="mt-4 space-y-3 text-sm">
                {[
                  { term: "Backend", value: "Java, Spring Boot, Spring Cloud, REST" },
                  { term: "Frontend", value: "Next.js, React, Tailwind CSS" },
                  { term: "Database", value: "PostgreSQL" },
                  { term: "Auth", value: "JWT, RBAC" },
                  { term: "Deployment", value: "Docker, AWS EC2, Netlify" },
                ].map(({ term, value }) => (
                  <div
                    key={term}
                    className="flex justify-between gap-4 border-b border-slate-800 pb-2 last:border-0 last:pb-0 last:mb-0"
                  >
                    <dt className="text-slate-400 m-0">{term}</dt>
                    <dd className="text-slate-200 m-0">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="border-t border-slate-800/80 py-24 sm:py-32">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
          <h2 className="font-display text-3xl font-bold text-white sm:text-4xl">
            Ready to simplify your hiring?
          </h2>
          <p className="mt-4 text-slate-400">
            Centralize candidates, run remote interviews, and scale your recruitment with HireFlow.
          </p>
          <div className="mt-10">
            <Link
              href="/login"
              className="inline-flex items-center rounded-full bg-cyan-500 px-8 py-4 text-base font-medium text-slate-950 hover:bg-cyan-400 transition-colors"
            >
              Get started
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 py-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <span className="font-display text-sm font-semibold text-slate-400">
              HireFlow
            </span>
            <p className="text-sm text-slate-500 m-0">
              Talent Acquisition & Interview Management Platform
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
