/**
 * FaceMouseCursor.js
 *
 * Visual cursor overlay rendered at the current facial tracking position.
 * Features:
 *  - Smooth position CSS transition
 *  - SVG dwell progress ring
 *  - Click flash animation
 *  - Mouth scroll indicator
 *  - Face lost warning banner
 *  - High-contrast WCAG AA compliant design
 */
import { useFaceMouse } from '../../context/FaceMouseContext';

const CURSOR_SIZE = 48; // px

export default function FaceMouseCursor() {
  const { isActive, cursorPos, isClicking, dwellProgress, isMouthOpen, faceLost } = useFaceMouse();

  if (!isActive) return null;

  const { x, y } = cursorPos;
  const r = (CURSOR_SIZE / 2) - 4;
  const circumference = 2 * Math.PI * r;
  const strokeDash = circumference * (1 - dwellProgress);

  return (
    <>
      {/* Main cursor */}
      <div
        aria-hidden="true"
        role="presentation"
        style={{
          position: 'fixed',
          left: x - CURSOR_SIZE / 2,
          top:  y - CURSOR_SIZE / 2,
          width: CURSOR_SIZE,
          height: CURSOR_SIZE,
          pointerEvents: 'none',
          zIndex: 99999,
          transition: 'left 50ms linear, top 50ms linear',
        }}
      >
        <svg width={CURSOR_SIZE} height={CURSOR_SIZE} viewBox={`0 0 ${CURSOR_SIZE} ${CURSOR_SIZE}`}>
          {/* White ring (high contrast) */}
          <circle
            cx={CURSOR_SIZE / 2}
            cy={CURSOR_SIZE / 2}
            r={r + 2}
            fill="none"
            stroke="white"
            strokeWidth="4"
            opacity="0.7"
          />
          {/* Dwell progress arc (teal) */}
          <circle
            cx={CURSOR_SIZE / 2}
            cy={CURSOR_SIZE / 2}
            r={r}
            fill="none"
            stroke={isClicking ? '#22c55e' : '#0d9488'}
            strokeWidth="4"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDash}
            strokeLinecap="round"
            transform={`rotate(-90 ${CURSOR_SIZE / 2} ${CURSOR_SIZE / 2})`}
            style={{ transition: 'stroke-dashoffset 80ms linear, stroke 0.15s ease' }}
          />
          {/* Inner dot */}
          <circle
            cx={CURSOR_SIZE / 2}
            cy={CURSOR_SIZE / 2}
            r={isClicking ? 10 : 5}
            fill={isClicking ? '#22c55e' : '#0d9488'}
            style={{ transition: 'r 0.15s ease, fill 0.15s ease' }}
          />
        </svg>
      </div>

      {/* Mouth scroll indicator */}
      {isMouthOpen && (
        <div
          aria-live="polite"
          aria-label="Scrolling down via mouth gesture"
          style={{
            position: 'fixed',
            bottom: '7rem',
            left: '50%',
            transform: 'translateX(-50%)',
            background: 'rgba(13,148,136,0.9)',
            color: '#fff',
            padding: '6px 18px',
            borderRadius: '9999px',
            fontSize: '0.85rem',
            fontWeight: '600',
            zIndex: 99999,
            pointerEvents: 'none',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            boxShadow: '0 4px 20px rgba(0,0,0,0.25)',
          }}
        >
          ↓ Scrolling
        </div>
      )}

      {/* Face Lost Warning Banner */}
      {faceLost && (
        <div
          role="alert"
          aria-live="assertive"
          style={{
            position: 'fixed',
            top: '1rem',
            left: '50%',
            transform: 'translateX(-50%)',
            background: 'rgba(239,68,68,0.95)',
            color: '#fff',
            padding: '10px 22px',
            borderRadius: '12px',
            fontSize: '0.9rem',
            fontWeight: '700',
            zIndex: 99999,
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
          }}
        >
          ⚠️ Face tracking lost &mdash; please adjust lighting or move closer.
        </div>
      )}
    </>
  );
}
