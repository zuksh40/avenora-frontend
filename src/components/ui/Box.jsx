/* The frosted panel surface used by every overlay. */
export default function Box({ as: Tag = 'div', className = '', ...props }) {
  return <Tag className={`rounded-[10px] border border-line bg-panel backdrop-blur-md ${className}`} {...props} />
}
