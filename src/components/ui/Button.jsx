export default function Button({ className = '', ...props }) {
  return (
    <button
      type="button"
      className={`cursor-pointer rounded-md border border-line bg-field py-1.75 text-[14px] font-medium hover:border-white/25 ${className}`}
      {...props}
    />
  )
}
