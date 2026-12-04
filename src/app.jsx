// Starter shell: the start screen's frame in the DESIGN.md look. No features yet.
export default function App() {
  return (
    <main className="relative flex h-full flex-col bg-steep-1 p-edge">
      <div className="brush" aria-hidden="true" />

      <header className="relative z-10 t-name">
        <span className="block text-ink-muted">Tea steep</span>
        <span className="block text-ink">timer</span>
      </header>

      {/* where the teaware, tea list and sliders will go */}
      <section className="relative z-10 flex flex-1 items-center justify-center">
        <p className="t-note text-ink-muted">One steep at a time.</p>
      </section>
    </main>
  )
}
