// App header: brand + theme toggle + sample / copy / reset / save actions.
export default function Header({ dark, onToggleTheme, onSample, onCopy, onReset, onSavePdf }) {
  return (
    <div className="hdr">
      <div className="brand">
        <div className="brand-icon"><i className="ti ti-binary-tree" aria-hidden="true"></i></div>
        <div>
          <div className="brand-name">DSA Solver</div>
          <div className="brand-sub">problem-solving template</div>
        </div>
      </div>
      <div className="hdr-right">
        <button className="theme-toggle" onClick={onToggleTheme}>
          <i className={`ti ${dark ? 'ti-sun' : 'ti-moon'}`} aria-hidden="true"></i>
          <span>{dark ? 'Light' : 'Dark'}</span>
        </button>
        <button className="btn-ghost" onClick={onSample}><i className="ti ti-flask" aria-hidden="true"></i> Sample</button>
        <button className="btn-ghost" onClick={onCopy}><i className="ti ti-clipboard" aria-hidden="true"></i> Copy</button>
        <button className="btn-ghost" onClick={onReset}><i className="ti ti-refresh" aria-hidden="true"></i> Reset</button>
        <button className="btn-save" onClick={onSavePdf}><i className="ti ti-download" aria-hidden="true"></i> Save PDF</button>
      </div>
    </div>
  )
}
