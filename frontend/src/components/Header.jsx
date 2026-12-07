const LABELS = {
  checking: 'Checking backend',
  online: 'Backend connected',
  offline: 'Backend offline',
  'no-raster': 'Prediction raster missing',
}

export default function Header({ status, onRetry }) {
  return (
    <header className="topbar">
      <div className="brand">
        <span className="brand-mark" aria-hidden="true">J</span>
        <div>
          <h1>JORHAT</h1>
          <p>Urban Heat Intelligence</p>
        </div>
      </div>

      <div className="header-status" role="status" aria-live="polite">
        <span className={`status-dot status-${status}`} aria-hidden="true" />
        {LABELS[status]}
        {(status === 'offline' || status === 'no-raster') && (
          <button type="button" className="link-button" onClick={onRetry}>Retry</button>
        )}
      </div>
    </header>
  )
}
