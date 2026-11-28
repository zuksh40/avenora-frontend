export default function Slider({ label, display, onChange, ...props }) {
  return (
    <label className="block">
      <span className="mt-2.25 mb-0.5 flex items-center justify-between text-[14px] text-soft">
        {label}
        {display && <b className="font-medium text-accent tabular-nums">{display}</b>}
      </span>
      <input
        type="range"
        className="mt-1 h-3.5 w-full accent-accent"
        onChange={(e) => onChange(Number(e.target.value))}
        {...props}
      />
    </label>
  )
}
