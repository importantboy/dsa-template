// Small presentational form primitives shared across sections.

export function Lbl({ children, style }) {
  return <label className="lbl" style={style}>{children}</label>
}

export function TextInput({ value, onChange, placeholder, style }) {
  return (
    <input
      type="text"
      value={value}
      placeholder={placeholder}
      style={style}
      onChange={(e) => onChange(e.target.value)}
    />
  )
}

export function TextArea({ value, onChange, placeholder, rows = 2, style }) {
  return (
    <textarea
      value={value}
      rows={rows}
      placeholder={placeholder}
      style={style}
      onChange={(e) => onChange(e.target.value)}
    />
  )
}

// Label + field convenience wrapper.
export function Field({ label, children }) {
  return (
    <div>
      <Lbl>{label}</Lbl>
      {children}
    </div>
  )
}
