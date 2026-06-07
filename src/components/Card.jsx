// Collapsible section card. Clicking the header toggles collapse, except when the
// click lands on an interactive control (select / the difficulty pills) in `right`.
export default function Card({ pillClass, pillText, right, collapsed, onToggle, children }) {
  function handleHeaderClick(e) {
    const tag = e.target.tagName.toLowerCase()
    if (['select', 'input', 'option'].includes(tag)) return
    if (e.target.closest('[data-no-collapse]')) return
    onToggle()
  }

  return (
    <div className={`card${collapsed ? ' collapsed' : ''}`}>
      <div className="ch" onClick={handleHeaderClick}>
        <span className={`pill ${pillClass}`}>{pillText}</span>
        {right}
        <i className="ti ti-chevron-down card-chevron" aria-hidden="true"></i>
      </div>
      <div className="card-body">{children}</div>
    </div>
  )
}
