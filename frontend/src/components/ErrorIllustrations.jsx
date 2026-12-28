export function ErrorIllustration({ type }) {
  switch (type) {
    case '403':
      /* Sealed Shipping Container + Customs Lock */
      return (
        <svg viewBox="0 0 320 240" className="err-svg" aria-hidden="true">
          <defs>
            <linearGradient id="err403Cont" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#16355E" />
              <stop offset="100%" stopColor="#0A1B33" />
            </linearGradient>
          </defs>
          {/* Horizon grid */}
          <path d="M24 196H296" stroke="#2A8C8C" strokeOpacity="0.35" strokeWidth="1.5" />
          <path d="M48 212H272" stroke="#2A8C8C" strokeOpacity="0.18" strokeWidth="1" strokeDasharray="4 4" />
          {/* Container body */}
          <rect x="52" y="76" width="176" height="114" rx="6" fill="url(#err403Cont)" stroke="#2A8C8C" strokeWidth="1.6" />
          {/* Corrugated ribs */}
          {[78, 102, 126, 150, 174, 198].map((x) => (
            <line key={x} x1={x} y1="90" x2={x} y2="176" stroke="#2A8C8C" strokeOpacity="0.32" strokeWidth="2" />
          ))}
          {/* Green & teal stripe */}
          <rect x="52" y="158" width="176" height="6" fill="#3DAE49" />
          <rect x="52" y="166" width="176" height="3" fill="#2A8C8C" />
          {/* Customs Seal Padlock */}
          <g className="err-svg__float">
            <rect x="206" y="108" width="64" height="66" rx="10" fill="#0A1B33" stroke="#3DAE49" strokeWidth="2" />
            <path d="M222 108V92a16 16 0 0 1 32 0v16" fill="none" stroke="#3DAE49" strokeWidth="3.5" strokeLinecap="round" />
            <circle cx="238" cy="138" r="6" fill="#3DAE49" />
            <path d="M238 144v10" stroke="#3DAE49" strokeWidth="3" strokeLinecap="round" />
          </g>
        </svg>
      );

    case '500':
      /* Port Gantry Crane + Unhooked Container + Alert Pulse */
      return (
        <svg viewBox="0 0 320 240" className="err-svg" aria-hidden="true">
          {/* Quay deck */}
          <path d="M24 202H296" stroke="#2A8C8C" strokeOpacity="0.35" strokeWidth="1.5" />
          {/* Gantry tower */}
          <path d="M74 202V54h16v148M60 66h186" stroke="#2A8C8C" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <path d="M74 88l32-22M90 124l42-58" stroke="#2A8C8C" strokeOpacity="0.45" strokeWidth="1.5" fill="none" />
          {/* Trolley & cables */}
          <rect x="170" y="60" width="32" height="12" rx="3" fill="#3DAE49" />
          <line x1="180" y1="72" x2="180" y2="112" stroke="#DCE5DF" strokeWidth="1.5" strokeDasharray="3 3" />
          <line x1="192" y1="72" x2="192" y2="112" stroke="#DCE5DF" strokeWidth="1.5" strokeDasharray="3 3" />
          {/* Tilted container */}
          <g transform="translate(186, 152) rotate(-7)">
            <rect x="-56" y="-26" width="112" height="52" rx="4" fill="#132D52" stroke="#3DAE49" strokeWidth="1.8" />
            <line x1="-32" y1="-16" x2="-32" y2="16" stroke="#2A8C8C" strokeOpacity="0.45" strokeWidth="2" />
            <line x1="-8" y1="-16" x2="-8" y2="16" stroke="#2A8C8C" strokeOpacity="0.45" strokeWidth="2" />
            <line x1="16" y1="-16" x2="16" y2="16" stroke="#2A8C8C" strokeOpacity="0.45" strokeWidth="2" />
            <line x1="40" y1="-16" x2="40" y2="16" stroke="#2A8C8C" strokeOpacity="0.45" strokeWidth="2" />
          </g>
          {/* Diagnostic spark */}
          <circle cx="186" cy="116" r="10" fill="none" stroke="#3DAE49" strokeWidth="1.5" className="err-svg__pulse" />
          <circle cx="186" cy="116" r="3.5" fill="#3DAE49" />
        </svg>
      );

    case '503':
      /* Cargo Ship Docked for Terminal Calibration */
      return (
        <svg viewBox="0 0 320 240" className="err-svg" aria-hidden="true">
          {/* Calm sea waves */}
          <path d="M24 188q22-8 44 0t44 0 44 0 44 0 44 0 44 0" fill="none" stroke="#2A8C8C" strokeOpacity="0.45" strokeWidth="1.8" />
          <path d="M40 202q20-6 40 0t40 0 40 0 40 0 40 0" fill="none" stroke="#2A8C8C" strokeOpacity="0.22" strokeWidth="1.4" />
          {/* Vessel hull */}
          <path d="M54 152h208l-18 32H70L54 152z" fill="#132D52" stroke="#2A8C8C" strokeWidth="1.6" />
          <path d="M62 170h188" stroke="#3DAE49" strokeWidth="3" />
          {/* Containers on deck */}
          <rect x="86" y="128" width="42" height="24" rx="2" fill="#2A8C8C" />
          <rect x="132" y="128" width="42" height="24" rx="2" fill="#3DAE49" />
          <rect x="108" y="104" width="42" height="24" rx="2" fill="#1A4173" stroke="#2A8C8C" strokeWidth="1.2" />
          {/* Bridge */}
          <rect x="192" y="114" width="34" height="38" rx="3" fill="#FFFFFF" fillOpacity="0.92" />
          <rect x="198" y="122" width="22" height="8" rx="1.5" fill="#0A1B33" />
          {/* Calibration Beacon */}
          <g className="err-svg__float">
            <circle cx="242" cy="76" r="18" fill="#0A1B33" stroke="#3DAE49" strokeWidth="1.8" />
            <circle cx="242" cy="76" r="6" fill="none" stroke="#3DAE49" strokeWidth="2.2" strokeDasharray="4 3" />
            <circle cx="242" cy="76" r="2.5" fill="#3DAE49" />
          </g>
        </svg>
      );

    case 'network':
      /* Interrupted Signal Corridor Between Hub & Vessel */
      return (
        <svg viewBox="0 0 320 240" className="err-svg" aria-hidden="true">
          {/* Corridor arc (broken in middle) */}
          <path d="M68 164Q110 88 148 82" fill="none" stroke="#3DAE49" strokeWidth="2.2" strokeDasharray="5 5" />
          <path d="M174 82Q214 88 252 164" fill="none" stroke="#2A8C8C" strokeOpacity="0.45" strokeWidth="2.2" strokeDasharray="5 5" />
          {/* Signal break X */}
          <circle cx="161" cy="82" r="16" fill="#0A1B33" stroke="#3DAE49" strokeWidth="1.6" />
          <path d="M155 76l12 12M167 76l-12 12" stroke="#3DAE49" strokeWidth="2.2" strokeLinecap="round" />
          {/* Left Origin Hub */}
          <circle cx="68" cy="168" r="16" fill="#132D52" stroke="#3DAE49" strokeWidth="2" />
          <circle cx="68" cy="168" r="5" fill="#3DAE49" />
          {/* Right Destination Hub */}
          <circle cx="252" cy="168" r="16" fill="#132D52" stroke="#2A8C8C" strokeOpacity="0.6" strokeWidth="2" />
          <circle cx="252" cy="168" r="5" fill="#2A8C8C" />
          {/* Base horizon */}
          <path d="M36 202H284" stroke="#2A8C8C" strokeOpacity="0.25" strokeWidth="1.4" />
        </svg>
      );

    case '404':
    default:
      /* Freight Route Map with Missing Waypoint */
      return (
        <svg viewBox="0 0 320 240" className="err-svg" aria-hidden="true">
          {/* Grid lines */}
          <path d="M40 64H280M40 120H280M40 176H280M96 40V200M160 40V200M224 40V200" stroke="#2A8C8C" strokeOpacity="0.16" strokeWidth="1" />
          {/* Route path */}
          <path d="M56 172C96 172 104 96 154 96S196 146 236 122" fill="none" stroke="#3DAE49" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M236 122C254 112 264 90 268 72" fill="none" stroke="#3DAE49" strokeOpacity="0.45" strokeWidth="2" strokeDasharray="4 5" />
          {/* Origin pin */}
          <circle cx="56" cy="172" r="7" fill="#2A8C8C" stroke="#FFFFFF" strokeWidth="2" />
          {/* Missing Destination Pulse */}
          <circle cx="236" cy="122" r="18" fill="none" stroke="#3DAE49" strokeWidth="1.5" className="err-svg__pulse" />
          <circle cx="236" cy="122" r="8" fill="#0A1B33" stroke="#3DAE49" strokeWidth="2.5" />
          {/* Compass */}
          <g transform="translate(86, 74)">
            <circle cx="0" cy="0" r="18" fill="#0A1B33" stroke="#2A8C8C" strokeWidth="1.4" />
            <polygon points="0,-11 4,0 0,11 -4,0" fill="#3DAE49" />
          </g>
        </svg>
      );
  }
}
