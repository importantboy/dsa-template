// Bottom-center transient notification.
export default function Toast({ toast }) {
  return (
    <div className={`toast${toast ? ' show' : ''}`}>
      {toast && (
        <>
          <i className={`ti ${toast.icon || 'ti-check'}`} aria-hidden="true"></i>
          {toast.msg}
        </>
      )}
    </div>
  )
}
