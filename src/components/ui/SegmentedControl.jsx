export default function SegmentedControl({ label, options, value, onChange }) {
  return (
    <div role="group" aria-label={label} className="grid auto-cols-fr grid-flow-col gap-1 has-[>:nth-child(4)]:grid-flow-row has-[>:nth-child(4)]:grid-cols-3">
      {options.map(([id, text]) => (
        <button
          key={id}
          type="button"
          aria-pressed={value === id}
          onClick={() => onChange(id)}
          className="cursor-pointer rounded-md border border-line bg-field py-1.5 text-[14px] font-medium text-soft hover:text-white aria-pressed:border-[#f1f2f8] aria-pressed:bg-[#f1f2f8] aria-pressed:text-[#0b0c12]"
        >
          {text}
        </button>
      ))}
    </div>
  )
}
