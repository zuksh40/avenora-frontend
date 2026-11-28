export default function Brand() {
  return (
    <header className="pointer-events-none fixed top-4.5 left-5.5 select-none">
      <div className="flex items-center gap-2.25 text-[19px] font-semibold tracking-[0.16em] max-md:text-[15px]">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" className="stroke-accent" strokeWidth="1.6">
          <path d="M12 2.5l8.2 4.75v9.5L12 21.5l-8.2-4.75v-9.5z" />
          <circle cx="12" cy="12" r="2.6" className="fill-accent stroke-none" />
        </svg>
        <h1>
          TREESCURA 002 <span className="font-light text-soft">AGENT BRAIN</span>
        </h1>
      </div>
      <p className="mt-1.25 text-[13px] font-medium tracking-[0.08em] text-accent">
        REAL ESTATE · 9 AGENTS · ONE INTELLIGENT ORGANIZATION
      </p>
    </header>
  )
}
