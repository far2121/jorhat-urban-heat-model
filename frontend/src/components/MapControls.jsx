const icon = {
  plus: <path d="M12 5v14M5 12h14" />,
  minus: <path d="M5 12h14" />,
  home: <path d="M4 11l8-7 8 7M6 10v9h12v-9" />,
  tilt: <path d="M3 17l5-10h13l-5 10zM3 21h13" />,
  top: <path d="M4 4h16v16H4zM4 12h16M12 4v16" />,
}

function Icon({ name }) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {icon[name]}
    </svg>
  )
}

export default function MapControls({ map, heading, tilted }) {
  return (
    <div className="map-controls" role="group" aria-label="Map controls">
      <button type="button" title="Zoom in" aria-label="Zoom in" onClick={() => map.current?.zoomIn()}>
        <Icon name="plus" />
      </button>
      <button type="button" title="Zoom out" aria-label="Zoom out" onClick={() => map.current?.zoomOut()}>
        <Icon name="minus" />
      </button>
      <button type="button" title="Back to study area" aria-label="Back to study area"
        onClick={() => map.current?.goHome()}>
        <Icon name="home" />
      </button>
      <button type="button" title="Point north up" aria-label="Point north up"
        onClick={() => map.current?.resetNorth()}>
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"
          style={{ transform: `rotate(${-heading}deg)`, transition: 'transform 0.15s' }}>
          <path d="M12 3l4 9h-8z" fill="#b8322a" />
          <path d="M12 21l-4-9h8z" fill="currentColor" opacity="0.55" />
        </svg>
      </button>
      <button type="button" title={tilted ? 'View from above' : 'Tilt to 3D view'}
        aria-label={tilted ? 'View from above' : 'Tilt to 3D view'}
        onClick={() => map.current?.toggleTilt()}>
        <Icon name={tilted ? 'top' : 'tilt'} />
      </button>
    </div>
  )
}
