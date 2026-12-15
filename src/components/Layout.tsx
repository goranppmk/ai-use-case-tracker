import type { ReactNode } from 'react'

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="bg-white border-b border-slate-200">
        <div className="container-inner flex items-center gap-3 py-5 font-semibold">
          <svg aria-hidden="true" width="36" height="36" viewBox="0 0 36 36" className="shrink-0">
            <rect width="36" height="36" rx="10" fill="#1D4ED8" />
            <path d="M7 14l11-6 11 6-11 6zM7 19l11 6 11-6M7 24l11 6 11-6"
              fill="none" stroke="white" strokeWidth="2" strokeLinejoin="round" />
          </svg>
          AI Implementers Academy
        </div>
      </header>
      <main className="py-10 container-inner my-auto text-center">
        {children}
      </main>
      <footer className="bg-white border-t border-slate-200">
        <div className="container-inner flex justify-center py-6">
          <a href="https://github.com/goranppmk/ai-use-case-tracker">
            AI Use-Case Tracker on GitHub
            <span aria-hidden="true"> ↗</span>
          </a>
        </div>
      </footer>
    </div>
  )
}
