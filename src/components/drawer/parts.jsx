export const Section = ({ title, children }) => (
  <section className="mt-3.5 border-t border-line pt-3">
    <h3 className="mb-1.75 text-[12px] font-semibold tracking-[0.14em] text-mute uppercase">{title}</h3>
    {children}
  </section>
)

export const Chips = ({ items }) => (
  <ul className="flex flex-wrap gap-1.25">
    {items.map((item) => (
      <li key={item} className="rounded-[5px] border border-line bg-card px-2 py-0.75 text-[14px] text-[#d3d6e6]">
        {item}
      </li>
    ))}
  </ul>
)

export const Note = ({ className = '', children }) => (
  <p className={`text-[13px] leading-[1.4] text-mute ${className}`}>{children}</p>
)

export const Badge = ({ ok, children }) => (
  <span className={`rounded border px-1.75 py-0.75 text-[12px] font-semibold tracking-[0.1em] ${ok ? 'border-live/35 text-live' : 'border-line text-soft'}`}>
    {children}
  </span>
)

export const Title = ({ color, mark, children }) => (
  <h2 className="flex items-center gap-2.25 text-[22px] font-semibold">
    <span className="inline-flex size-8 flex-none items-center justify-center rounded-full text-[15px] font-bold text-[#0b0c12]" style={{ background: color }}>
      {mark}
    </span>
    {children}
  </h2>
)
