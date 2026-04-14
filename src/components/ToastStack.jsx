export default function ToastStack({ toasts }) {
  return (
    <div id="toast-container">
      {toasts.map((t) => (
        <div key={t.id} className={'toast ' + t.type}>
          <span className="toast-icon" />
          <span>{t.msg}</span>
        </div>
      ))}
    </div>
  )
}
